import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Project from '../models/Project.js';
import Content from '../models/Content.js';
import { clearContentCache } from './content.controller.js';
import { addOrUpdateUrlInSitemap, syncAllDatabaseToSitemap } from '../utils/sitemapService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let isSeedingProjects = false;

// Auto-seed Project collection from backup JSON and ensure all canonical projects exist
export const ensureProjectsSeeded = async () => {
  try {
    const backupPath = path.join(__dirname, '../data/projectsData.json');
    let canonicalProjects = [];
    if (fs.existsSync(backupPath)) {
      const raw = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
      canonicalProjects = Array.isArray(raw) ? raw : (raw.projects || []);
    }

    let anyRestored = false;
    for (const p of canonicalProjects) {
      if (!p || !p.slug) continue;
      const existing = await Project.findOne({ $or: [{ slug: p.slug }, { id: p.id }] });
      if (!existing) {
        await Project.create({
          ...p,
          isActive: true,
          status: 'active'
        });
        anyRestored = true;
        console.log(`✅ Auto-restored missing canonical project: ${p.slug}`);
      }
    }

    // Also verify Content collection's projectItems section
    const contentDoc = await Content.findOne({ sectionKey: 'projectItems' });
    let contentItems = Array.isArray(contentDoc?.data) ? contentDoc.data : [];
    let contentNeedsUpdate = false;

    for (const p of canonicalProjects) {
      if (!p || !p.slug) continue;
      const foundInContent = contentItems.some(ci => ci && (ci.slug === p.slug || ci.id === p.id));
      if (!foundInContent) {
        contentItems.unshift(p);
        contentNeedsUpdate = true;
        console.log(`✅ Auto-restored project to Content.projectItems: ${p.slug}`);
      }
    }

    if (contentNeedsUpdate) {
      await Content.findOneAndUpdate(
        { sectionKey: 'projectItems' },
        { sectionKey: 'projectItems', data: contentItems },
        { upsert: true, new: true }
      );
    }

    if (anyRestored) {
      syncAllDatabaseToSitemap().catch(e => console.warn('Sitemap auto-update notice on project restore:', e.message));
    }
  } catch (err) {
    console.warn('Auto-seed projects notice:', err?.message);
  } finally {
    isSeedingProjects = false;
  }
};

// @desc    Get all active projects with category filter, search & pagination
// @route   GET /api/projects
export const getProjects = async (req, res) => {
  try {
    await ensureProjectsSeeded();

    // 1. Purge legacy dummy projects (Funfair & Skidz Play Spaces)
    try {
      await Project.deleteMany({
        $or: [
          { slug: { $in: ['funfair', 'skidz-play-spaces'] } },
          { name: { $regex: /^(funfair|skidz\s*play\s*spaces)$/i } }
        ]
      });
    } catch (purgeErr) {
      console.warn('Purge legacy projects warning:', purgeErr?.message);
    }

    // 2. Automatically synchronize Project collection with Content.projectItems (Admin source of truth)
    try {
      const contentDoc = await Content.findOne({ sectionKey: 'projectItems' });
      if (Array.isArray(contentDoc?.data) && contentDoc.data.length > 0) {
        const validItems = contentDoc.data.filter(p => {
          if (!p) return false;
          const s = (p.slug || '').toLowerCase();
          const n = (p.name || '').toLowerCase();
          return s !== 'funfair' && n !== 'funfair' && s !== 'skidz-play-spaces' && n !== 'skidz play spaces';
        });

        const validSlugs = validItems
          .map(p => p.slug || (p.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))
          .filter(Boolean);

        // Only remove obsolete dummy projects (Funfair & Skidz Play Spaces)
        await Project.deleteMany({
          $or: [
            { slug: { $in: ['funfair', 'skidz-play-spaces'] } },
            { name: { $regex: /^(funfair|skidz\s*play\s*spaces)$/i } }
          ]
        }).catch(() => {});

        // Upsert items from Content.projectItems to Project collection
        for (const item of validItems) {
          const itemSlug = item.slug || (item.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          if (!itemSlug) continue;
          await Project.findOneAndUpdate(
            { $or: [{ slug: itemSlug }, { id: item.id || itemSlug }] },
            { $set: { ...item, slug: itemSlug, id: item.id || itemSlug } },
            { upsert: true }
          );
        }
      }
    } catch (syncErr) {
      console.warn('Sync Project with Content model notice:', syncErr?.message);
    }

    // Auto-promote any scheduled projects whose scheduledAt time has arrived
    const now = new Date();
    try {
      await Project.updateMany(
        { status: 'scheduled', scheduledAt: { $lte: now } },
        { $set: { status: 'active', isActive: true } }
      );
    } catch (_) {}

    const { category, search, includeInactive } = req.query;
    const query = {};

    if (includeInactive !== 'true' && includeInactive !== true) {
      query.isActive = { $ne: false };
      query.status = { $ne: 'inactive' };
      const visibilityCondition = {
        $or: [
          { status: { $ne: 'scheduled' } },
          { scheduledAt: { $lte: now } }
        ]
      };
      query.$and = [visibilityCondition];
    }

    if (category && category !== 'All' && category !== 'All Categories') {
      query.category = { $regex: new RegExp(category, 'i') };
    }

    if (search && search.trim() !== '') {
      const q = search.trim();
      const searchCondition = {
        $or: [
          { name: { $regex: q, $options: 'i' } },
          { city: { $regex: q, $options: 'i' } },
          { state: { $regex: q, $options: 'i' } },
          { type: { $regex: q, $options: 'i' } },
          { category: { $regex: q, $options: 'i' } },
          { description: { $regex: q, $options: 'i' } }
        ]
      };
      query.$and = query.$and ? [...query.$and, searchCondition] : [searchCondition];
    }

    let projects = await Project.find(query).sort({ createdAt: -1 });

    if (!projects || projects.length === 0) {
      const contentDoc = await Content.findOne({ sectionKey: 'projectItems' });
      if (Array.isArray(contentDoc?.data) && contentDoc.data.length > 0) {
        const filteredFallback = includeInactive === 'true'
          ? contentDoc.data
          : contentDoc.data.filter(p => p.isActive !== false && p.status !== 'inactive' && (p.status !== 'scheduled' || (p.scheduledAt && new Date(p.scheduledAt) <= now)));
        return res.json(filteredFallback);
      }
    }

    res.json(projects);
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single project by slug or ID
// @route   GET /api/projects/:slug
export const getProjectBySlug = async (req, res) => {
  try {
    await ensureProjectsSeeded();

    const { slug } = req.params;
    let project = await Project.findOne({
      $or: [
        { slug },
        { id: slug },
        { name: { $regex: new RegExp(`^${slug.replace(/-/g, ' ')}$`, 'i') } }
      ]
    });

    if (!project) {
      const contentDoc = await Content.findOne({ sectionKey: 'projectItems' });
      if (Array.isArray(contentDoc?.data)) {
        project = contentDoc.data.find(p => p.slug === slug || p.id === slug || p.name?.toLowerCase() === slug.replace(/-/g, ' ').toLowerCase());
      }
    }

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    if (req.query?.preview !== 'true' && req.query?.includeInactive !== 'true') {
      const isPastScheduled = project.status === 'scheduled' && project.scheduledAt && new Date(project.scheduledAt) <= new Date();
      if (isPastScheduled) {
        if (project.save) {
          project.status = 'active';
          project.isActive = true;
          await project.save().catch(() => {});
        }
      } else if (project.isActive === false || project.status === 'inactive' || (project.status === 'scheduled' && project.scheduledAt && new Date(project.scheduledAt) > new Date())) {
        return res.status(404).json({ success: false, message: 'Project is scheduled or hidden' });
      }
    }

    res.json(project);
  } catch (error) {
    console.error('Error fetching project by slug:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new project
// @route   POST /api/admin/projects
export const createProject = async (req, res) => {
  try {
    const data = { ...req.body };
    if (!data.slug) {
      data.slug = (data.name || `project-${Date.now()}`).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    }
    if (!data.id) {
      data.id = data.slug;
    }

    const created = await Project.create(data);

    // Sync to Content model projectItems
    try {
      const contentDoc = await Content.findOne({ sectionKey: 'projectItems' });
      if (contentDoc && Array.isArray(contentDoc.data)) {
        contentDoc.data = [created.toObject(), ...contentDoc.data];
        contentDoc.markModified('data');
        await contentDoc.save();
      }
    } catch (syncErr) {
      console.warn('Content model sync warning on project create:', syncErr.message);
    }

    // Auto-update sitemap with new project
    if (created.slug) {
      addOrUpdateUrlInSitemap({
        url: `https://winera.in/project/${created.slug}`,
        priority: '0.8',
        changefreq: 'weekly'
      }).catch(e => console.warn('Sitemap auto-update notice on project create:', e.message));
    }

    clearContentCache();
    res.json({ success: true, project: created });
  } catch (error) {
    console.error('Error creating project:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update project
// @route   PUT /api/admin/projects/:id
export const updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const data = { ...req.body };

    let updated = await Project.findOneAndUpdate(
      {
        $or: [
          ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : []),
          { slug: id },
          { id }
        ]
      },
      { $set: data },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Project not found to update' });
    }

    // Sync to Content model projectItems
    try {
      const contentDoc = await Content.findOne({ sectionKey: 'projectItems' });
      if (contentDoc && Array.isArray(contentDoc.data)) {
        const idx = contentDoc.data.findIndex(p =>
          String(p._id) === String(updated._id) ||
          String(p.id) === String(updated.id) ||
          p.slug === updated.slug
        );
        if (idx !== -1) {
          contentDoc.data[idx] = updated.toObject();
        } else {
          contentDoc.data.push(updated.toObject());
        }
        contentDoc.markModified('data');
        await contentDoc.save();
      }
    } catch (syncErr) {
      console.warn('Content model sync warning on project update:', syncErr.message);
    }

    // Auto-update sitemap with updated project
    if (updated.slug) {
      addOrUpdateUrlInSitemap({
        url: `https://winera.in/project/${updated.slug}`,
        priority: '0.8',
        changefreq: 'weekly'
      }).catch(e => console.warn('Sitemap auto-update notice on project update:', e.message));
    }

    clearContentCache();
    res.json({ success: true, project: updated });
  } catch (error) {
    console.error('Error updating project:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete project
// @route   DELETE /api/admin/projects/:id
export const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Project.findOneAndDelete({
      $or: [
        ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : []),
        { slug: id },
        { id }
      ]
    });

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Project not found to delete' });
    }

    // Sync to Content model projectItems
    try {
      const contentDoc = await Content.findOne({ sectionKey: 'projectItems' });
      if (contentDoc && Array.isArray(contentDoc.data)) {
        contentDoc.data = contentDoc.data.filter(p =>
          String(p._id) !== String(deleted._id) &&
          String(p.id) !== String(deleted.id) &&
          p.slug !== deleted.slug
        );
        contentDoc.markModified('data');
        await contentDoc.save();
      }
    } catch (syncErr) {
      console.warn('Content model sync warning on project delete:', syncErr.message);
    }

    // Resync sitemap
    syncAllDatabaseToSitemap().catch(e => console.warn('Sitemap notice on project delete:', e.message));

    clearContentCache();
    res.json({ success: true, message: 'Project deleted successfully' });
  } catch (error) {
    console.error('Error deleting project:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
