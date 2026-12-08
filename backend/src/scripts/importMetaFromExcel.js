import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Blog from '../models/Blog.js';
import Content from '../models/Content.js';
import ArcadeProduct from '../models/ArcadeProduct.js';
import VrGame from '../models/VrGame.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const isDryRun = process.argv.includes('--dry-run');

const SLUG_ALIASES = {
  'start-a-game-zone-in-surat': 'how-to-start-a-game-zone-in-surat',
  'luxury-nba-basketball-machhine': 'luxury-nba-basketball-machine',
  'how-fec-parks-are-redefining-family-entertainment-in-india': 'fec-parks-redefining-family-entertainment-in-india',
  'przie-galaxy': 'prize-galaxy'
};

function escapeRegex(str) {
  return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function run() {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!mongoUri) {
    console.error('❌ MONGODB_URI or MONGO_URI not found in backend/.env');
    process.exit(1);
  }

  const dataPath = path.resolve(__dirname, '../data/newMetaData.json');
  const items = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  console.log(`📄 Loaded ${items.length} meta entries from newMetaData.json (dryRun=${isDryRun})`);

  await mongoose.connect(mongoUri);
  console.log('✅ Connected to MongoDB');

  let blogDbUpdated = 0;
  let blogCmsUpdated = 0;
  let arcadeUpdated = 0;
  let vrUpdated = 0;
  const unmatched = [];

  const contentDoc = await Content.findOne({ sectionKey: 'blogPosts' });
  const cmsPosts = Array.isArray(contentDoc?.data)
    ? contentDoc.data
    : (Array.isArray(contentDoc?.data?.posts) ? contentDoc.data.posts : null);
  let cmsModified = false;

  for (const item of items) {
    const { kind, metaTitle, metaDescription, url } = item;
    const slug = SLUG_ALIASES[item.slug] || item.slug;
    if (!slug || (!metaTitle && !metaDescription)) continue;

    const slugRegex = new RegExp(`^${escapeRegex(slug)}$`, 'i');
    const updateFields = {};
    if (metaTitle) updateFields.metaTitle = metaTitle;
    if (metaDescription) updateFields.metaDescription = metaDescription;

    let matched = false;

    if (kind === 'blog') {
      const blogRes = isDryRun
        ? await Blog.countDocuments({ slug: slugRegex })
        : (await Blog.updateMany({ slug: slugRegex }, { $set: updateFields })).matchedCount;
      if (blogRes > 0) {
        blogDbUpdated += blogRes;
        matched = true;
      }

      if (cmsPosts) {
        for (const post of cmsPosts) {
          if (post && (post.slug || '').toLowerCase().trim() === slug) {
            if (!isDryRun) {
              if (metaTitle) post.metaTitle = metaTitle;
              if (metaDescription) post.metaDescription = metaDescription;
              cmsModified = true;
            }
            blogCmsUpdated += 1;
            matched = true;
          }
        }
      }
    } else if (kind === 'product') {
      const arcRes = isDryRun
        ? await ArcadeProduct.countDocuments({ slug: slugRegex })
        : (await ArcadeProduct.updateMany({ slug: slugRegex }, { $set: updateFields })).matchedCount;
      if (arcRes > 0) {
        arcadeUpdated += arcRes;
        matched = true;
      }

      const vrRes = isDryRun
        ? await VrGame.countDocuments({ slug: slugRegex })
        : (await VrGame.updateMany({ slug: slugRegex }, { $set: updateFields })).matchedCount;
      if (vrRes > 0) {
        vrUpdated += vrRes;
        matched = true;
      }
    }

    if (!matched) {
      unmatched.push({ kind, slug, url });
    }
  }

  if (!isDryRun && cmsModified && contentDoc) {
    contentDoc.markModified('data');
    await contentDoc.save();
  }

  console.log('\n📊 Summary:');
  console.log(`- Blog collection matched/updated: ${blogDbUpdated}`);
  console.log(`- Content.blogPosts matched/updated: ${blogCmsUpdated}`);
  console.log(`- ArcadeProduct matched/updated: ${arcadeUpdated}`);
  console.log(`- VrGame matched/updated: ${vrUpdated}`);
  console.log(`- Unmatched URLs: ${unmatched.length}`);
  if (unmatched.length > 0) {
    console.log('Sample unmatched (first 10):', unmatched.slice(0, 10));
  }

  await mongoose.disconnect();
  console.log('✅ Done!');
}

run().catch(err => {
  console.error('❌ Error:', err);
  process.exit(1);
});
