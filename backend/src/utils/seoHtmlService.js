import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import Blog from '../models/Blog.js';
import ArcadeProduct from '../models/ArcadeProduct.js';
import VrGame from '../models/VrGame.js';
import Project from '../models/Project.js';
import Content from '../models/Content.js';
import { SEO_SCHEMAS } from '../data/seoSchemas.js';
import { defaultSiteData } from '../controllers/content.controller.js';
import { resolveProductRating } from './productRating.js';
import { getCmsCacheEntry, setCmsCacheEntry, clearSeoCmsCache } from './seoCache.js';

export { clearSeoCmsCache };

// Clean markdown (*bold*) and HTML tags (<br/>) from headings
function cleanHeading(raw) {
  if (!raw) return '';
  return String(raw)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function getCmsSection(sectionKey) {
  const cached = getCmsCacheEntry(sectionKey, 10000);
  if (cached !== undefined) {
    return cached;
  }

  let data = null;
  if (mongoose.connection && mongoose.connection.readyState === 1) {
    try {
      const doc = await Content.findOne({ sectionKey }).maxTimeMS(2000).lean();
      if (doc && doc.data) {
        data = doc.data;
      }
    } catch (e) {
      console.warn(`[SeoHtml] Mongo query warning for ${sectionKey}:`, e.message);
    }
  }

  if (!data && defaultSiteData && defaultSiteData[sectionKey]) {
    data = defaultSiteData[sectionKey];
  }

  if (data) {
    setCmsCacheEntry(sectionKey, data);
  }
  return data;
}

const CATEGORY_CMS_CONFIG = {
  'laser-tag': {
    seoKey: 'lasertagSeo',
    introKey: 'lasertagIntro',
    getHeading: (intro) => {
      if (intro?.titleHighlight || intro?.titleNormal) {
        return cleanHeading(`${intro.titleHighlight || ''} ${intro.titleNormal || ''}`);
      }
      return cleanHeading(intro?.title) || 'Laser Tag Gaming Equipment & Laser Spy Supplier in India';
    },
    defaultTitle: 'Laser Tag Equipment Supplier in India | Winera International',
    defaultDesc: 'Want to add laser tag or laser spy to your venue? Winera International handles the full setup, from arena design and gear to software and staff training.'
  },
  'bumper-car': {
    seoKey: 'bumpercarSeo',
    fallbackSeoKey: 'bumperSeo',
    introKey: 'bumpercarIntro',
    getHeading: (intro) => cleanHeading(intro?.title) || 'Bumper Car Manufacturer in India',
    defaultTitle: 'Bumper Car Manufacturer in India | Electric & Battery Cars | Winera International',
    defaultDesc: 'As a leading Bumper Car Manufacturer in India, Winera International Pvt Ltd crafts exhilarating, safe, and durable bumper cars that are a favorite at amusement parks.'
  },
  'soft-play': {
    seoKey: 'softplaySeo',
    introKey: 'softplayIntro',
    getHeading: (intro) => cleanHeading(intro?.title) || 'Indoor Soft Play Equipment Manufacturer in India',
    defaultTitle: 'Top Soft Play Equipment Manufacturers in India | Winera International',
    defaultDesc: 'As a premier soft play manufacturer in India, Winera International creates custom indoor soft play equipment. We deliver personalized solutions designed to fit your specific space and budget.'
  },
  'trampoline-park': {
    seoKey: 'trampolineSeo',
    introKey: 'trampolineIntro',
    getHeading: (intro) => cleanHeading(intro?.title) || 'Trampoline Park Manufacturer in India',
    defaultTitle: 'Trampoline Park Manufacturer in India | Winera International',
    defaultDesc: 'Looking for a trampoline park manufacturer in India? Winera International designs and installs custom trampoline parks to your space, vision, and budget.'
  },
  'bowling-alley': {
    seoKey: 'bowlingSeo',
    introKey: 'bowlingIntro',
    getHeading: (intro) => cleanHeading(intro?.title) || 'Bowling Alley Manufacturers in India',
    defaultTitle: 'Bowling Alley Manufacturer in India | Winera International',
    defaultDesc: 'Looking for a bowling alley manufacturer in India? Winera International supplies premium new and refurbished Brunswick systems, with 15+ years of expertise.'
  },
  'arcade-games': {
    seoKey: 'arcadeSeo',
    introKey: 'arcadeIntro',
    getHeading: (intro) => cleanHeading(intro?.title) || 'Arcade Game Machines in India',
    defaultTitle: 'Arcade Games Manufacturer in India | Winera International',
    defaultDesc: 'Looking for arcade game machines in India? Winera International offers redemption games, kiddie rides, racing simulators, and more at direct factory prices.'
  },
  'vr-games': {
    seoKey: 'vrSeo',
    introKey: 'vrIntro',
    getHeading: (intro) => cleanHeading(intro?.title) || 'VR Gaming Machine Supplier in India',
    defaultTitle: 'VR Gaming Machine Manufacturer in India | Winera International',
    defaultDesc: 'Winera International is a leading VR gaming machine manufacturer in India, offering immersive virtual reality attractions built for arcades and FEC centers.'
  },
  'amusement-park': {
    seoKey: 'amusementSeo',
    introKey: 'amusementIntro',
    getHeading: (intro) => cleanHeading(intro?.title) || 'Amusement Park Ride Manufacturer in India',
    defaultTitle: 'Amusement Park Manufacturer in India | Winera International',
    defaultDesc: 'Winera International is a premier amusement park manufacturer in India, delivering innovative, safe rides and equipment tailored to your game zone and venue space.'
  },
  'hypergrid': {
    seoKey: 'hypergridSeo',
    introKey: 'hypergridIntro',
    getHeading: (intro) => cleanHeading(intro?.title) || 'Hypergrid Game Supplier in India',
    defaultTitle: 'Hypergrid Game Supplier in India | Winera International',
    defaultDesc: 'Winera International is a trusted Hypergrid game supplier in India, installing commercial interactive LED floor systems for malls, FECs, and trampoline parks.'
  },
  'ar-games': {
    seoKey: 'arSeo',
    introKey: 'arIntro',
    getHeading: (intro) => cleanHeading(intro?.title) || 'AR Games Supplier in India',
    defaultTitle: 'AR Games Supplier in India | Winera International',
    defaultDesc: 'Winera International is a leading AR games supplier in India, sourcing and installing sports simulators, interactive floors, and immersive gaming attractions.'
  }
};

const STATIC_PAGE_CMS_MAP = {
  '/': {
    seoKey: 'homeSeo',
    heroKey: 'hero',
    getHeading: (hero) => {
      const rawTitle = hero?.title || "Game Zone Equipment *Manufacturer* & Supplier";
      return cleanHeading(rawTitle) || 'Game Zone Equipment Manufacturer & Supplier in India';
    },
    defaultTitle: 'Game Zone Equipment Manufacturer in India | Winera International',
    defaultDesc: 'Winera International is your trusted Game Zone Equipment Manufacturer and Indoor Play Equipment Manufacturer in India since 2014. Get Amazing deals!'
  },
  '/why-us': {
    seoKey: 'aboutSeo',
    heroKey: 'aboutWelcome',
    getHeading: (sec) => cleanHeading(sec?.title) || 'Welcome to Winera International',
    defaultTitle: 'The Right Choice for Your Business | Winera International',
    defaultDesc: 'Winera delivers more than promises trusted expertise, customer care, and quality solutions that set us apart. Discover why clients choose us.'
  },
  '/contact': {
    seoKey: 'contactSeo',
    heroKey: 'contactPage',
    getHeading: (sec) => cleanHeading(sec?.title) || 'Get in Touch with Winera International',
    defaultTitle: 'Contact Winera International | Game Zone Equipment Setup',
    defaultDesc: 'Get in touch with Winera International for game zone setup inquiries, equipment pricing, ROI consultations, and customer support across India.'
  },
  '/blog': {
    seoKey: 'blogSeo',
    heroKey: 'blogHero',
    getHeading: (hero) => cleanHeading(hero?.title) || 'Winera International Blogs',
    defaultTitle: 'Winera International Blog | Winera International',
    defaultDesc: 'Explore expert insights, trends, and ideas from Winera International to elevate your entertainment venue and create unforgettable guest experiences.'
  },
  '/project': {
    seoKey: 'projectSeo',
    heroKey: 'projectHero',
    getHeading: (hero) => cleanHeading(hero?.title) || "Crafting India's Best Play Destinations",
    defaultTitle: 'Our Projects | Game Zones Built | Winera International',
    defaultDesc: "Explore Winera International's completed projects across India. Real play destinations we've designed, built, and installed for venues of every size and type."
  },
  '/resource/roi': {
    seoKey: 'roiSeo',
    heroKey: 'roiIntro',
    getHeading: (hero) => {
      const full = `${hero?.titleLine1 || ''} ${hero?.titleLine2 || ''} ${hero?.titleLine2Blue || ''}`.trim();
      return cleanHeading(full) || "You don't need a game zone… you need a profit machine.";
    },
    defaultTitle: 'Know Your Game Zone ROI Before You Invest | Winera International',
    defaultDesc: 'Opening a game zone is easy, making it profitable is a system. Winera International models your ROI around your space and budget before you invest a rupee.'
  },
  '/resource/safety-standards': {
    seoKey: 'safetySeo',
    heroKey: 'safetyIntro',
    getHeading: (hero) => {
      if (hero?.titleLine1 || hero?.titleLine2) {
        return cleanHeading(`${hero.titleLine1 || ''} ${hero.titleLine2 || ''}`);
      }
      return 'Where Game Zone Safety Comes First';
    },
    defaultTitle: 'Where Game Zone Safety Comes First | Winera International',
    defaultDesc: 'Safety comes first at Winera International. Every ride, play structure, and machine we install meets global safety standards, so your venue opens ready to run.'
  },
  '/privacy-policy': {
    seoKey: 'privacySeo',
    heroKey: null,
    getHeading: () => 'Winera International Privacy Policy for Game Zone Solutions',
    defaultTitle: 'Winera International Privacy Policy for Game Zone Solutions',
    defaultDesc: 'Learn how Winera International collects, uses, and protects the information you share when enquiring about our game zone equipment and setup services in India.'
  },
  '/terms-and-conditions': {
    seoKey: 'termsSeo',
    heroKey: null,
    getHeading: () => 'Terms of Service | Winera International',
    defaultTitle: 'Terms of Service | Winera International',
    defaultDesc: "Read Winera International's Terms of Service outlining your rights, responsibilities, and guidelines for using our game zone equipment and setup in India."
  }
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = process.env.SITE_URL || 'https://winera.in';
const DEFAULT_IMAGE = 'https://winera.in/winera-favicon.jpeg';
const DEFAULT_TITLE = "Winera International | India's Trusted Game Zone Equipment Manufacturer";
const DEFAULT_DESC = "Winera International Pvt Ltd is India's leading manufacturer and supplier of Bumper Cars, Soft Play, VR/AR Games, Arcade Machines, and Bowling Alleys.";

// Escape utility to prevent broken HTML attributes
function escapeAttr(text) {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function cleanPlainText(text, maxLength = 160) {
  if (!text) return '';
  const cleaned = String(text)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length <= maxLength) return cleaned;
  return cleaned.substring(0, maxLength).trim() + '...';
}

// Cached index.html template
let cachedIndexHtml = null;
let lastIndexReadTime = 0;

export function getBaseIndexHtml() {
  const now = Date.now();
  // Cache for 10 seconds in case dist/index.html is re-built
  if (cachedIndexHtml && (now - lastIndexReadTime) < 10000) {
    return cachedIndexHtml;
  }

  const candidatePaths = [
    '/var/www/winera/frontend/dist/index.html',
    path.resolve(__dirname, '../../../frontend/dist/index.html'),
    path.resolve(__dirname, '../../../frontend/public/index.html'),
    path.resolve(__dirname, '../../../frontend/index.html'),
    path.resolve(process.cwd(), '../frontend/dist/index.html'),
    path.resolve(process.cwd(), 'frontend/dist/index.html'),
    path.resolve(process.cwd(), 'dist/index.html'),
    path.resolve(process.cwd(), '../frontend/index.html'),
    path.resolve(process.cwd(), 'frontend/index.html')
  ];

  for (const p of candidatePaths) {
    if (fs.existsSync(p)) {
      try {
        cachedIndexHtml = fs.readFileSync(p, 'utf8');
        lastIndexReadTime = now;
        return cachedIndexHtml;
      } catch (e) {
        console.warn('[SeoHtml] Failed to read template at', p, e.message);
      }
    }
  }

  return null;
}

// Read fallback blogs JSON if database is slow or offline
let cachedBlogsJson = null;
function getBlogsFromJson() {
  if (cachedBlogsJson) return cachedBlogsJson;
  const candidatePaths = [
    path.resolve(__dirname, '../data/blogsData.json'),
    path.resolve(process.cwd(), 'backend/src/data/blogsData.json'),
    path.resolve(process.cwd(), 'src/data/blogsData.json')
  ];
  for (const jsonPath of candidatePaths) {
    if (fs.existsSync(jsonPath)) {
      try {
        cachedBlogsJson = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
        return cachedBlogsJson;
      } catch (e) {
        console.warn('[SeoHtml] Could not parse blogsData.json', e.message);
      }
    }
  }
  return [];
}

let cachedProjectsJson = null;
function getProjectsFromJson() {
  if (cachedProjectsJson) return cachedProjectsJson;
  const candidatePaths = [
    path.resolve(__dirname, '../data/projectsData.json'),
    path.resolve(process.cwd(), 'backend/src/data/projectsData.json'),
    path.resolve(process.cwd(), 'src/data/projectsData.json')
  ];
  for (const jsonPath of candidatePaths) {
    if (fs.existsSync(jsonPath)) {
      try {
        cachedProjectsJson = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
        return cachedProjectsJson;
      } catch (e) {
        console.warn('[SeoHtml] Could not parse projectsData.json', e.message);
      }
    }
  }
  return [];
}

function isLiveVisibleItem(item, requirePublished = false) {
  if (!item || item.isActive === false || item.status === 'inactive') return false;
  if (requirePublished && item.isPublished === false) return false;
  if (item.status === 'scheduled') {
    return Boolean(item.scheduledAt && new Date(item.scheduledAt) <= new Date());
  }
  return true;
}

function normalizeSlugText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function isJunkSlug(slug) {
  if (!slug || slug.length < 2) return true;
  if (/^to(-\d+)?$/i.test(slug)) return true;
  if (/^invoice/i.test(slug) || slug.includes('invoice-wi')) return true;
  if (/^(example|test)(-\d+)?$/i.test(slug)) return true;
  return false;
}

function toAbsoluteUrl(rawUrl, fallback = DEFAULT_IMAGE) {
  let out = rawUrl || fallback;
  if (out && !out.startsWith('http://') && !out.startsWith('https://')) {
    out = `${BASE_URL}${out.startsWith('/') ? '' : '/'}${out}`;
  }
  return out;
}

async function getMergedPublishedBlogs() {
  const bySlug = new Map();
  const dbConnected = Boolean(mongoose.connection && mongoose.connection.readyState === 1);

  if (dbConnected) {
    try {
      const [dbBlogs, contentDoc] = await Promise.all([
        Blog.find({ isPublished: { $ne: false }, isActive: { $ne: false }, status: { $ne: 'inactive' } })
          .sort({ createdAt: -1, id: 1 })
          .maxTimeMS(2000)
          .lean(),
        Content.findOne({ sectionKey: 'blogPosts' }).maxTimeMS(2000).lean()
      ]);

      for (const b of dbBlogs || []) {
        if (!isLiveVisibleItem(b, true)) continue;
        const s = (b.slug || normalizeSlugText(b.title)).toLowerCase().trim();
        if (s && !bySlug.has(s)) bySlug.set(s, { ...b, slug: s });
      }

      const contentPosts = Array.isArray(contentDoc?.data)
        ? contentDoc.data
        : (Array.isArray(contentDoc?.data?.posts) ? contentDoc.data.posts : []);
      for (const b of contentPosts) {
        if (!isLiveVisibleItem(b, true)) continue;
        const s = (b.slug || normalizeSlugText(b.title)).toLowerCase().trim();
        if (s && !bySlug.has(s)) bySlug.set(s, { ...b, slug: s });
      }
    } catch (e) {
      console.warn('[SeoHtml] Merged blogs query warning:', e.message);
    }
  }

  if (bySlug.size === 0) {
    for (const b of getBlogsFromJson()) {
      if (!isLiveVisibleItem(b, true)) continue;
      const s = (b.slug || normalizeSlugText(b.title)).toLowerCase().trim();
      if (s && !bySlug.has(s)) bySlug.set(s, { ...b, slug: s });
    }
  }

  return Array.from(bySlug.values());
}

async function getMergedActiveProjects() {
  const bySlug = new Map();
  const dbConnected = Boolean(mongoose.connection && mongoose.connection.readyState === 1);

  const isLegacyDummy = (p) => {
    const s = (p?.slug || '').toLowerCase();
    const n = (p?.name || '').toLowerCase();
    return s === 'funfair' || n === 'funfair' || s === 'skidz-play-spaces' || n === 'skidz play spaces';
  };

  if (dbConnected) {
    try {
      const [dbProjects, contentDoc] = await Promise.all([
        Project.find({ isActive: { $ne: false }, status: { $ne: 'inactive' } })
          .sort({ createdAt: -1 })
          .maxTimeMS(2000)
          .lean(),
        Content.findOne({ sectionKey: 'projectItems' }).maxTimeMS(2000).lean()
      ]);

      for (const p of dbProjects || []) {
        if (!isLiveVisibleItem(p) || isLegacyDummy(p)) continue;
        const s = (p.slug || normalizeSlugText(p.name)).toLowerCase().trim();
        if (s && !bySlug.has(s)) bySlug.set(s, { ...p, slug: s });
      }

      if (Array.isArray(contentDoc?.data)) {
        for (const p of contentDoc.data) {
          if (!isLiveVisibleItem(p) || isLegacyDummy(p)) continue;
          const s = (p.slug || normalizeSlugText(p.name)).toLowerCase().trim();
          if (s && !bySlug.has(s)) bySlug.set(s, { ...p, slug: s });
        }
      }
    } catch (e) {
      console.warn('[SeoHtml] Merged projects query warning:', e.message);
    }
  }

  if (bySlug.size === 0) {
    for (const p of getProjectsFromJson()) {
      if (!isLiveVisibleItem(p) || isLegacyDummy(p)) continue;
      const s = (p.slug || normalizeSlugText(p.name)).toLowerCase().trim();
      if (s && !bySlug.has(s)) bySlug.set(s, { ...p, slug: s });
    }
  }

  return Array.from(bySlug.values());
}

async function getMergedCategoryProducts(type) {
  const bySlug = new Map();
  const dbConnected = Boolean(mongoose.connection && mongoose.connection.readyState === 1);
  const Model = type === 'vr' ? VrGame : ArcadeProduct;
  const contentKeys = type === 'vr' ? ['vrCategories', 'vrRange'] : ['arcadeCategories'];

  if (dbConnected) {
    try {
      const [dbItems, contentDocs] = await Promise.all([
        Model.find({ isActive: { $ne: false }, status: { $ne: 'inactive' } })
          .select('slug name title isActive status')
          .maxTimeMS(2000)
          .lean(),
        Content.find({ sectionKey: { $in: contentKeys } }).maxTimeMS(2000).lean()
      ]);

      for (const item of dbItems || []) {
        if (!isLiveVisibleItem(item)) continue;
        const s = (item.slug || normalizeSlugText(item.title || item.name)).toLowerCase().trim();
        if (s && !isJunkSlug(s) && !bySlug.has(s)) bySlug.set(s, { ...item, slug: s });
      }

      for (const doc of contentDocs || []) {
        const cards = Array.isArray(doc?.data?.cards) ? doc.data.cards : (Array.isArray(doc?.data) ? doc.data : []);
        for (const card of cards) {
          if (!isLiveVisibleItem(card)) continue;
          const s = (card.slug || normalizeSlugText(card.title || card.name)).toLowerCase().trim();
          if (s && !isJunkSlug(s) && !bySlug.has(s)) bySlug.set(s, { ...card, slug: s });
        }
      }
    } catch (e) {
      console.warn(`[SeoHtml] Merged ${type} products query warning:`, e.message);
    }
  }

  if (bySlug.size === 0) {
    try {
      const fallbackFile = type === 'vr' ? '../data/allVrGames.json' : '../data/allArcadeProducts.json';
      const raw = JSON.parse(fs.readFileSync(new URL(fallbackFile, import.meta.url), 'utf-8'));
      for (const c of (raw?.cards || [])) {
        const s = (c.slug || normalizeSlugText(c.title || c.name)).toLowerCase().trim();
        if (s && !isJunkSlug(s) && !bySlug.has(s)) bySlug.set(s, { ...c, slug: s });
      }
    } catch (e) {
      console.warn(`[SeoHtml] Fallback ${type} JSON warning:`, e.message);
    }
  }

  return Array.from(bySlug.values());
}

function buildNotFoundResponse(canonicalUrl, heading, message, backHref, backLabel) {
  return {
    statusCode: 404,
    noindex: true,
    title: `${heading} | Winera International`,
    description: message,
    image: DEFAULT_IMAGE,
    canonicalUrl,
    ogType: 'website',
    schema: null,
    bodyHtml: `
      <main style="max-width:1200px;margin:0 auto;padding:24px;">
        <h1>${escapeAttr(heading)}</h1>
        <p>${escapeAttr(message)}</p>
        <p><a href="${escapeAttr(backHref)}">&larr; ${escapeAttr(backLabel)}</a></p>
      </main>
    `
  };
}

function withDynamicItemList(baseSchema, itemListIdSuffix, items, mapper) {
  if (!baseSchema || !Array.isArray(baseSchema['@graph']) || !Array.isArray(items) || items.length === 0) {
    return baseSchema;
  }
  const cloned = JSON.parse(JSON.stringify(baseSchema));
  const listNode = cloned['@graph'].find(node =>
    node && node['@type'] === 'ItemList' && (!itemListIdSuffix || String(node['@id'] || '').endsWith(itemListIdSuffix))
  );
  if (listNode) {
    listNode.numberOfItems = items.length;
    listNode.itemListElement = items.map((item, idx) => mapper(item, idx));
  }
  return cloned;
}

function buildDynamicBlogSchema(blog, canonicalUrl, title, desc, image) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        'url': canonicalUrl,
        'name': title,
        'description': desc,
        'inLanguage': 'en-IN',
        'isPartOf': {
          '@type': 'WebSite',
          '@id': `${BASE_URL}/#website`,
          'name': 'Winera International',
          'url': `${BASE_URL}/`
        },
        'breadcrumb': { '@id': `${canonicalUrl}#breadcrumb` },
        'mainEntity': { '@id': `${canonicalUrl}#article` },
        'primaryImageOfPage': { '@id': `${canonicalUrl}#primaryimage` }
      },
      {
        '@type': 'ImageObject',
        '@id': `${canonicalUrl}#primaryimage`,
        'url': image,
        'caption': `${blog.title || ''} ${blog.subtitle || ''}`.trim() || title
      },
      {
        '@type': 'BlogPosting',
        '@id': `${canonicalUrl}#article`,
        'headline': `${blog.title || ''} ${blog.subtitle || ''}`.trim() || title,
        'description': desc,
        'image': { '@id': `${canonicalUrl}#primaryimage` },
        'datePublished': blog.createdAt || blog.date || '2026-01-01',
        'dateModified': blog.updatedAt || blog.createdAt || '2026-01-01',
        'author': {
          '@type': 'Person',
          'name': blog.author || 'Divyang Mandani',
          'worksFor': { '@id': `${BASE_URL}/#organization` }
        },
        'publisher': {
          '@type': 'Organization',
          '@id': `${BASE_URL}/#organization`,
          'name': 'Winera International Pvt. Ltd.',
          'url': `${BASE_URL}/`,
          'logo': {
            '@type': 'ImageObject',
            'url': 'https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345673/winera_uploads/dqjnjhybdtibqy4soznu.png'
          }
        },
        'mainEntityOfPage': { '@id': `${canonicalUrl}#webpage` },
        'isPartOf': {
          '@type': 'Blog',
          '@id': `${BASE_URL}/blog#blog`,
          'name': 'Winera International Blog',
          'url': `${BASE_URL}/blog`
        },
        'articleSection': blog.category || 'Insights',
        'inLanguage': 'en-IN'
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonicalUrl}#breadcrumb`,
        'itemListElement': [
          { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': `${BASE_URL}/` },
          { '@type': 'ListItem', 'position': 2, 'name': 'Blog', 'item': `${BASE_URL}/blog` },
          { '@type': 'ListItem', 'position': 3, 'name': blog.title || title, 'item': canonicalUrl }
        ]
      }
    ]
  };
}

function buildDynamicProjectSchema(project, canonicalUrl, title, desc, image) {
  const images = [
    image,
    ...(Array.isArray(project.galleryImages) ? project.galleryImages : []),
    project.clientImg,
    project.solutionImg
  ].filter(Boolean).map(u => toAbsoluteUrl(u, DEFAULT_IMAGE));
  const uniqueImages = Array.from(new Set(images));

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ItemPage',
        '@id': `${canonicalUrl}#webpage`,
        'url': canonicalUrl,
        'name': title,
        'description': desc,
        'inLanguage': 'en-IN',
        'isPartOf': {
          '@type': 'WebSite',
          'name': 'Winera International',
          'url': `${BASE_URL}/`
        },
        'breadcrumb': { '@id': `${canonicalUrl}#breadcrumb` },
        'mainEntity': { '@id': `${canonicalUrl}#project` },
        'primaryImageOfPage': {
          '@type': 'ImageObject',
          'url': image
        }
      },
      {
        '@type': 'CreativeWork',
        '@id': `${canonicalUrl}#project`,
        'name': project.name || title,
        'headline': title,
        'description': desc,
        'genre': project.category || project.type || 'Game Zone Setup',
        ...(project.city || project.state ? {
          'locationCreated': {
            '@type': 'Place',
            'name': project.name || title,
            'address': {
              '@type': 'PostalAddress',
              ...(project.city ? { 'addressLocality': project.city } : {}),
              ...(project.state ? { 'addressRegion': project.state } : {}),
              'addressCountry': 'IN'
            }
          }
        } : {}),
        'creator': {
          '@type': 'Organization',
          'name': 'Winera International Pvt. Ltd.',
          'url': `${BASE_URL}/`,
          'logo': 'https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345673/winera_uploads/dqjnjhybdtibqy4soznu.png'
        },
        'image': uniqueImages.length > 0 ? uniqueImages : [image]
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonicalUrl}#breadcrumb`,
        'itemListElement': [
          { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': `${BASE_URL}/` },
          { '@type': 'ListItem', 'position': 2, 'name': 'Project', 'item': `${BASE_URL}/project` },
          { '@type': 'ListItem', 'position': 3, 'name': project.name || title, 'item': canonicalUrl }
        ]
      }
    ]
  };
}

/**
 * Metadata resolver for Blog posts
 */
export async function getBlogSeoData(slug) {
  const normalizedSlug = (slug || '').toLowerCase().trim();
  let blog = null;

  if (mongoose.connection && mongoose.connection.readyState === 1) {
    try {
      blog = await Blog.findOne({ slug: normalizedSlug }).maxTimeMS(2000).lean();
    } catch (e) {
      console.warn('[SeoHtml] Blog.findOne warning:', e.message);
    }
  }

  if (!blog) {
    const list = getBlogsFromJson();
    blog = list.find(b => (b.slug || '').toLowerCase() === normalizedSlug);
  }

  // Fallback 1: If slug has trailing '-roi' (e.g. legacy/crawled URL), match base slug
  if (!blog && normalizedSlug.endsWith('-roi')) {
    const stripped = normalizedSlug.replace(/-roi$/, '');
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      try {
        blog = await Blog.findOne({ slug: stripped }).maxTimeMS(2000).lean();
      } catch (e) {}
    }
    if (!blog) {
      const list = getBlogsFromJson();
      blog = list.find(b => (b.slug || '').toLowerCase() === stripped);
    }
  }

  // Fallback 2: Check Content collection sectionKey: 'blogPosts'
  if (!blog && mongoose.connection && mongoose.connection.readyState === 1) {
    try {
      const contentDoc = await Content.findOne({ sectionKey: 'blogPosts' }).maxTimeMS(2000).lean();
      if (contentDoc && contentDoc.data) {
        const posts = Array.isArray(contentDoc.data) ? contentDoc.data : (contentDoc.data.posts || []);
        blog = posts.find(b => {
          const s = (b.slug || '').toLowerCase().trim();
          return s === normalizedSlug || (normalizedSlug.endsWith('-roi') && s === normalizedSlug.replace(/-roi$/, ''));
        });
      }
    } catch (e) {}
  }

  if (!blog || !isLiveVisibleItem(blog, true)) {
    const dbConnected = Boolean(mongoose.connection && mongoose.connection.readyState === 1);
    if (dbConnected) {
      return buildNotFoundResponse(
        `${BASE_URL}/blog/${normalizedSlug}`,
        'Blog Post Not Found',
        'The requested blog post could not be found on Winera International.',
        '/blog',
        'Browse all blogs'
      );
    }
    return null;
  }

  // Title formatting
  let title = blog.metaTitle && blog.metaTitle.trim();
  if (!title) {
    const full = `${blog.title || ''} ${blog.subtitle || ''}`.trim();
    title = full ? `${full} | Winera International` : DEFAULT_TITLE;
  }

  // Description formatting
  let desc = blog.metaDescription && blog.metaDescription.trim();
  if (!desc) {
    desc = cleanPlainText(blog.excerpt || blog.description || blog.fullContent, 160);
  }
  if (!desc) {
    desc = DEFAULT_DESC;
  }

  // Image formatting
  let image = blog.imageUrl || blog.image || DEFAULT_IMAGE;
  if (image && !image.startsWith('http://') && !image.startsWith('https://')) {
    image = `${BASE_URL}${image.startsWith('/') ? '' : '/'}${image}`;
  }

  const canonicalUrl = `${BASE_URL}/blog/${blog.slug}`;

  // Pre-rendered clean crawler content for Googlebot and non-JS crawlers
  const bodyHtml = `
    <article style="max-width:900px;margin:0 auto;padding:20px;">
      <h1>${escapeAttr(blog.title)} ${escapeAttr(blog.subtitle || '')}</h1>
      <p><strong>Published:</strong> ${escapeAttr(blog.date || '2024')}</p>
      <p><strong>Author:</strong> ${escapeAttr(blog.author || 'Divyang Mandani')}</p>
      <div>${blog.fullContent || blog.content || `<p>${escapeAttr(desc)}</p>`}</div>
      <p><a href="/blog">&larr; Back to all blogs</a></p>
    </article>
  `;

  // Route Schema check (from SEO_SCHEMAS) or fallback to full dynamic BlogPosting Graph Schema
  const blogRoute = `/blog/${normalizedSlug}`;
  const schema = SEO_SCHEMAS[blogRoute] || buildDynamicBlogSchema(blog, canonicalUrl, title, desc, image);

  return {
    title,
    description: desc,
    image,
    canonicalUrl,
    ogType: 'article',
    schema,
    bodyHtml
  };
}

// Extract human-readable text from Admin CMS section objects for non-JS crawlers (Semrush / AI bots).
// Skips URLs, images, IDs, colors, booleans, and SEO meta keys so only genuine page content is rendered.
const CMS_SKIP_KEY_RE = /(img|image|logo|icon|url|link|slug|alt|color|bg|background|video|brochure|pdf|canonical|meta|seo|waMessage|waText|btn|button|target|theme|id$|_id)/i;
const CMS_VALUE_SKIP_RE = /^(https?:\/\/|\/assets\/|\/uploads\/|data:|#[0-9a-f]{3,8}$)/i;

function renderCmsValueToHtml(value, depth = 0) {
  if (depth > 4 || value === null || value === undefined) return '';
  if (typeof value === 'string') {
    const clean = cleanHeading(value);
    if (!clean || clean.length < 3 || CMS_VALUE_SKIP_RE.test(clean)) return '';
    return `<p>${escapeAttr(clean)}</p>`;
  }
  if (Array.isArray(value)) {
    const items = value
      .filter(item => item !== null && item !== undefined && (typeof item !== 'object' || (item.isActive !== false && item.status !== 'inactive')))
      .map(item => {
        if (typeof item === 'string') {
          const clean = cleanHeading(item);
          return clean && clean.length >= 2 && !CMS_VALUE_SKIP_RE.test(clean) ? `<li>${escapeAttr(clean)}</li>` : '';
        }
        if (typeof item === 'object') {
          const q = cleanHeading(item.q || item.question || '');
          const a = cleanHeading(item.a || item.answer || '');
          if (q && a) {
            return `<article><h3>${escapeAttr(q)}</h3><p>${escapeAttr(a)}</p></article>`;
          }
          const heading = cleanHeading(item.title || item.name || item.heading || item.label || '');
          const bodyParts = Object.entries(item)
            .filter(([k, v]) => !CMS_SKIP_KEY_RE.test(k) && !['title', 'name', 'heading', 'label', 'q', 'question', 'a', 'answer', 'isActive', 'status', 'scheduledAt'].includes(k) && v)
            .map(([, v]) => renderCmsValueToHtml(v, depth + 1))
            .filter(Boolean)
            .join('');
          if (heading || bodyParts) {
            return `<article>${heading ? `<h3>${escapeAttr(heading)}</h3>` : ''}${bodyParts}</article>`;
          }
        }
        return '';
      })
      .filter(Boolean);
    if (items.length === 0) return '';
    const isList = items.every(x => x.startsWith('<li>'));
    return isList ? `<ul>${items.join('')}</ul>` : items.join('');
  }
  if (typeof value === 'object') {
    if (value.isActive === false || value.status === 'inactive') return '';
    const heading = cleanHeading(value.title || value.heading || value.titleHighlight || value.titleNormal ? `${value.titleHighlight || ''} ${value.titleNormal || ''} ${value.title || value.heading || ''}` : '');
    const rest = Object.entries(value)
      .filter(([k, v]) => !CMS_SKIP_KEY_RE.test(k) && !['title', 'heading', 'titleHighlight', 'titleNormal', 'isActive', 'status', 'scheduledAt'].includes(k) && v)
      .map(([, v]) => renderCmsValueToHtml(v, depth + 1))
      .filter(Boolean)
      .join('');
    return `${heading ? `<h2>${escapeAttr(heading)}</h2>` : ''}${rest}`;
  }
  return '';
}

// Shared dynamic HTML blocks (Our Recent Projects, Client Testimonials, Related Products)
// injected into raw HTML of /product/... and /project/... pages so Googlebot, Semrush, and AI tools
// see real internal <a href="/project/..."> & <a href="/product/..."> links and content without JS.
async function buildSharedSeoSectionsHtml({ excludeProjectSlug = '', includeTestimonials = true } = {}) {
  const parts = [];

  try {
    const [projects, testimonialsHeaderRaw, testimonialsRaw] = await Promise.all([
      getMergedActiveProjects(),
      includeTestimonials ? getCmsSection('testimonialsHeader') : Promise.resolve(null),
      includeTestimonials ? getCmsSection('testimonials') : Promise.resolve(null)
    ]);

    const filteredProjects = (Array.isArray(projects) ? projects : [])
      .filter(p => p && p.slug && p.slug.toLowerCase() !== excludeProjectSlug.toLowerCase());

    if (filteredProjects.length > 0) {
      const projectItemsHtml = filteredProjects.map(p => {
        const pName = escapeAttr(cleanHeading(p.name || p.titleLine1 || p.slug));
        const pCity = p.city ? ` — ${escapeAttr(cleanHeading(p.city))}${p.state ? `, ${escapeAttr(cleanHeading(p.state))}` : ''}` : '';
        const pType = p.type ? ` (${escapeAttr(cleanHeading(p.type))})` : '';
        return `<li><a href="/project/${escapeAttr(p.slug)}">${pName}</a>${pCity}${pType}</li>`;
      }).join('\n');
      parts.push(`
        <section>
          <h2>Our Recent Projects</h2>
          <ul>
            ${projectItemsHtml}
          </ul>
          <p><a href="/project">View All Projects</a></p>
        </section>
      `);
    }

    if (includeTestimonials) {
      const tHeader = testimonialsHeaderRaw || {};
      const tList = (Array.isArray(testimonialsRaw) && testimonialsRaw.length > 0)
        ? testimonialsRaw.filter(t => t && t.isActive !== false && t.status !== 'inactive')
        : [];
      if (tList.length > 0) {
        const tHtml = tList.map(t => {
          const quote = escapeAttr(cleanHeading(t.quote || t.text || t.review || ''));
          const who = escapeAttr(cleanHeading(t.gameZoneName || t.name || ''));
          const role = escapeAttr(cleanHeading(t.reviewerRole || t.role || ''));
          if (!quote) return '';
          return `<article><blockquote><p>${quote}</p></blockquote>${(who || role) ? `<p><strong>${who}</strong>${role ? ` — ${role}` : ''}</p>` : ''}</article>`;
        }).filter(Boolean).join('');
        if (tHtml) {
          parts.push(`
            <section>
              <h2>${escapeAttr(cleanHeading(tHeader.title || 'What Our Clients Say'))}</h2>
              ${tHeader.subtitle ? `<p>${escapeAttr(cleanHeading(tHeader.subtitle))}</p>` : ''}
              ${tHtml}
            </section>
          `);
        }
      }
    }
  } catch (err) {
    console.warn('[SeoHtml] Shared sections load warning:', err.message);
  }

  parts.push(`
    <section>
      <h2>Explore Our Products</h2>
      <ul>
        <li><a href="/product/arcade-games">Arcade Games</a></li>
        <li><a href="/product/vr-games">VR Games</a></li>
        <li><a href="/product/ar-games">AR Games</a></li>
        <li><a href="/product/bowling-alley">Bowling Alley</a></li>
        <li><a href="/product/trampoline-park">Trampoline Park</a></li>
        <li><a href="/product/soft-play">Soft Play</a></li>
        <li><a href="/product/bumper-car">Bumper Cars</a></li>
        <li><a href="/product/hypergrid">Hypergrid</a></li>
        <li><a href="/product/laser-tag">Laser Tag</a></li>
        <li><a href="/product/amusement-park">Amusement Park Rides</a></li>
      </ul>
    </section>
  `);

  return parts.join('\n');
}

async function buildCategorySectionsHtml(slug) {
  const prefixMap = {
    'soft-play': 'softplay',
    'trampoline-park': 'trampoline',
    'bowling-alley': 'bowling',
    'arcade-games': 'arcade',
    'vr-games': 'vr',
    'bumper-car': 'bumpercar',
    'amusement-park': 'amusement',
    'ar-games': 'ar',
    'hypergrid': 'hypergrid',
    'laser-tag': 'lasertag'
  };
  const prefix = prefixMap[slug];
  if (!prefix) return '';

  const dbConnected = Boolean(mongoose.connection && mongoose.connection.readyState === 1);
  if (!dbConnected) return '';

  try {
    const docs = await Content.find({
      sectionKey: { $regex: new RegExp(`^${prefix}`, 'i') }
    }).maxTimeMS(2500).lean();

    const sections = docs
      .filter(doc => doc && doc.sectionKey && !/(Seo|Related|Categories|Range)$/i.test(doc.sectionKey))
      .map(doc => {
        const html = renderCmsValueToHtml(doc.data);
        return html ? `<section>${html}</section>` : '';
      })
      .filter(Boolean);

    return sections.join('\n');
  } catch (err) {
    console.warn(`[SeoHtml] Category sections load warning (${slug}):`, err.message);
    return '';
  }
}

/**
 * Metadata resolver for Products (Arcade, VR, Categories)
 */
export async function getProductSeoData(slug) {
  const normalizedSlug = (slug || '').toLowerCase().trim();

  // Category page lookup from dynamic CMS
  if (CATEGORY_CMS_CONFIG[normalizedSlug]) {
    const cfg = CATEGORY_CMS_CONFIG[normalizedSlug];
    const seo = (await getCmsSection(cfg.seoKey)) || (cfg.fallbackSeoKey ? await getCmsSection(cfg.fallbackSeoKey) : null) || {};
    const intro = (await getCmsSection(cfg.introKey)) || {};

    const title = seo.pageTitle && seo.pageTitle.trim() ? seo.pageTitle.trim() : cfg.defaultTitle;
    const desc = seo.metaDescription && seo.metaDescription.trim() ? seo.metaDescription.trim() : cfg.defaultDesc;
    const h1 = cfg.getHeading(intro, seo);

    const [dynamicSectionsHtml, sharedSectionsHtml] = await Promise.all([
      buildCategorySectionsHtml(normalizedSlug),
      buildSharedSeoSectionsHtml({ includeTestimonials: true })
    ]);
    let bodyHtml = null;

    if (normalizedSlug === 'arcade-games' || normalizedSlug === 'vr-games') {
      try {
        const cards = await getMergedCategoryProducts(normalizedSlug === 'vr-games' ? 'vr' : 'arcade');
        const links = cards
          .map(c => `<li><a href="/product/${escapeAttr(c.slug)}">${escapeAttr(c.name || c.title)}</a></li>`)
          .join('\n');
        bodyHtml = `
          <main style="max-width:1200px;margin:0 auto;padding:24px;">
            <h1>${escapeAttr(h1)}</h1>
            <p>${escapeAttr(desc)}</p>
            ${dynamicSectionsHtml}
            <section>
              <h2>All ${escapeAttr(h1)}</h2>
              <ul>
                ${links}
              </ul>
            </section>
            ${sharedSectionsHtml}
          </main>
        `;
      } catch (e) {
        console.warn(`Error pre-rendering ${normalizedSlug}:`, e.message);
      }
    }

    if (!bodyHtml) {
      bodyHtml = `
        <main style="max-width:1200px;margin:0 auto;padding:24px;">
          <h1>${escapeAttr(h1)}</h1>
          <p>${escapeAttr(desc)}</p>
          ${dynamicSectionsHtml}
          ${sharedSectionsHtml}
          <nav aria-label="breadcrumb">
            <a href="/">Home</a> / <span>${escapeAttr(h1)}</span>
          </nav>
        </main>
      `;
    }

    const catRoute = `/product/${normalizedSlug}`;
    const schema = SEO_SCHEMAS[catRoute] || null;

    return {
      title,
      description: desc,
      image: DEFAULT_IMAGE,
      canonicalUrl: `${BASE_URL}/product/${normalizedSlug}`,
      ogType: 'website',
      schema,
      bodyHtml
    };
  }

const PRESET_PRODUCT_SLUGS = new Set([
  'parkour-motor-2-dx',
  'manx-tt-32',
  'super-air-hockey',
  'puck-carnival-air-hockey',
  'dazzling-air-hockey-multi-puck',
  'aurora-air-hockey',
  'ocha-air-hockey',
  'aero-x-air-hockey',
  'astrology-cointopia',
  'astrology-capsule-version',
  'basketball-star',
  'pinball-storm',
  'larva-kids-ride',
  'toy-story-plush-claw-machine',
  'lucky-catcher-crane-machine',
  'happy-carousel-kiddy-ride',
  'super-speed-mini-racer',
  'speed-driver-5-twin-motion',
  'outrun-2-supercar-simulator',
  'scarlet-dawn-dual-gun-shooter',
  'jurassic-motion-arcade-shooter',
  'dragon-boxer-punching-machine',
  'ultimate-hammer-king-pro'
]);

  // Individual Product lookup (ArcadeProduct, VrGame, and CMS overrides)
  let product = null;
  const dbConnected = Boolean(mongoose.connection && mongoose.connection.readyState === 1);
  if (dbConnected) {
    try {
      const escapedSlug = normalizedSlug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const exactSlugRegex = new RegExp(`^${escapedSlug}$`, 'i');

      product = await ArcadeProduct.findOne({ slug: normalizedSlug }).maxTimeMS(2000).lean();
      if (!product) {
        product = await ArcadeProduct.findOne({ slug: { $regex: exactSlugRegex } }).maxTimeMS(2000).lean();
      }
      if (!product) {
        product = await VrGame.findOne({ slug: normalizedSlug }).maxTimeMS(2000).lean();
      }
      if (!product) {
        product = await VrGame.findOne({ slug: { $regex: exactSlugRegex } }).maxTimeMS(2000).lean();
      }

      const [arcadeCms, vrCms] = await Promise.all([
        Content.findOne({ sectionKey: 'arcadeCategories' }).maxTimeMS(2000).lean(),
        Content.findOne({ sectionKey: 'vrCategories' }).maxTimeMS(2000).lean()
      ]);
      const cmsPool = [
        ...(Array.isArray(arcadeCms?.data?.cards) ? arcadeCms.data.cards : []),
        ...(Array.isArray(vrCms?.data?.cards) ? vrCms.data.cards : [])
      ];
      const cmsOverride = cmsPool.find(c => c && (c.slug || '').toLowerCase().trim() === normalizedSlug);
      if (cmsOverride) {
        product = product ? { ...product, ...cmsOverride } : cmsOverride;
      }

      // If not found by active slug, check if the product was renamed (originalSlug)
      if (!product) {
        const renamed =
          await ArcadeProduct.collection.findOne({ originalSlug: { $regex: exactSlugRegex } }) ||
          await VrGame.collection.findOne({ originalSlug: { $regex: exactSlugRegex } });
        if (renamed && renamed.slug && renamed.slug.toLowerCase().trim() !== normalizedSlug) {
          return { redirectTo: `/product/${renamed.slug}` };
        }
      }
    } catch (e) {
      console.warn('[SeoHtml] Product query warning:', e.message);
    }
  }

  if (!product) {
    const isPresetOrOffline =
      !dbConnected ||
      PRESET_PRODUCT_SLUGS.has(normalizedSlug) ||
      Boolean(SEO_SCHEMAS[`/product/${normalizedSlug}`]);

    if (!isPresetOrOffline) {
      return {
        statusCode: 404,
        noindex: true,
        title: 'Product Not Found | Winera International',
        description: 'The requested product is no longer available on Winera International.',
        image: DEFAULT_IMAGE,
        canonicalUrl: `${BASE_URL}/product/${normalizedSlug}`,
        ogType: 'website',
        schema: null,
        bodyHtml: `
          <main style="max-width:1200px;margin:0 auto;padding:24px;">
            <h1>Product Not Found</h1>
            <p>This product is no longer available.</p>
            <p><a href="/product/arcade-games">&larr; Browse all products</a></p>
          </main>
        `
      };
    }

    const readable = normalizedSlug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    const canonicalUrl = `${BASE_URL}/product/${normalizedSlug}`;
    const { ratingValue, reviewCount } = resolveProductRating(normalizedSlug);
    const fallbackSchema = SEO_SCHEMAS[`/product/${normalizedSlug}`] || {
      '@context': 'https://schema.org',
      '@type': 'Product',
      'name': readable,
      'description': `Commercial game zone equipment: ${readable}. Turnkey manufacturing, setup, and supply across 50+ cities in India by Winera International.`,
      'image': [DEFAULT_IMAGE],
      'brand': {
        '@type': 'Brand',
        'name': 'Winera International'
      },
      'aggregateRating': {
        '@type': 'AggregateRating',
        'ratingValue': ratingValue,
        'reviewCount': reviewCount,
        'bestRating': '5',
        'worstRating': '1'
      }
    };

    const fallbackBodyHtml = `
      <main style="max-width:1200px;margin:0 auto;padding:24px;">
        <h1>${escapeAttr(readable)}</h1>
        <p><strong>Customer Rating:</strong> ${escapeAttr(ratingValue)} / 5 (${escapeAttr(reviewCount)} Verified Client Reviews)</p>
        <p>Commercial game zone equipment: ${escapeAttr(readable)}. Turnkey manufacturing, setup, and supply across 50+ cities in India by Winera International.</p>
        <p><a href="/product/arcade-games">&larr; Back to all products</a></p>
      </main>
    `;

    return {
      title: `${readable} | Commercial Game Zone Equipment | Winera International`,
      description: `Commercial game zone equipment: ${readable}. Turnkey manufacturing, setup, and supply across 50+ cities in India by Winera International.`,
      image: DEFAULT_IMAGE,
      canonicalUrl,
      ogType: 'product',
      schema: fallbackSchema,
      bodyHtml: fallbackBodyHtml
    };
  }

  let title = product.metaTitle && product.metaTitle.trim();
  if (!title) {
    title = `${product.name || product.title || 'Game Zone Equipment'} | Winera International`;
  }

  let desc = product.metaDescription && product.metaDescription.trim();
  if (!desc) {
    desc = cleanPlainText(product.desc || product.description, 160);
  }
  if (!desc) {
    desc = `Commercial ${product.category || 'Arcade'} equipment manufactured and supplied by Winera International across 50+ cities in India.`;
  }

  let image =
    product.imageUrl ||
    product.img ||
    (Array.isArray(product.gallery) && product.gallery.find(Boolean)) ||
    DEFAULT_IMAGE;
  if (image && !image.startsWith('http://') && !image.startsWith('https://')) {
    image = `${BASE_URL}${image.startsWith('/') ? '' : '/'}${image}`;
  }
  // Ensure WhatsApp/Facebook/LinkedIn social crawlers receive a universally supported JPEG preview
  if (image && image.includes('res.cloudinary.com') && image.includes('/image/upload/')) {
    image = image
      .replace('/image/upload/f_auto,', '/image/upload/f_jpg,')
      .replace(/\.webp(\?.*)?$/i, '.jpg$1');
  }

  const canonicalUrl = `${BASE_URL}/product/${product.slug || normalizedSlug}`;
  const productH1 = (product.name || product.title || 'Game Zone Equipment').trim();
  const { ratingValue, reviewCount } = resolveProductRating(
    product.slug || normalizedSlug,
    product.ratingValue ?? product.rating,
    product.reviewCount
  );

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    'name': product.name || product.title,
    'description': desc,
    'image': [image],
    'brand': {
      '@type': 'Brand',
      'name': 'Winera International'
    },
    'aggregateRating': {
      '@type': 'AggregateRating',
      'ratingValue': ratingValue,
      'reviewCount': reviewCount,
      'bestRating': '5',
      'worstRating': '1'
    }
  };

  const fullDesc = cleanHeading(product.desc || product.description || '') || desc;
  const taglineText = cleanHeading(product.tagline || '');
  const dimensionsVal = cleanHeading(
    product.dimensions ||
    [product.width, product.depth, product.height].filter(Boolean).join(' × ')
  );
  const specRows = [
    ['Category', product.specsCategory || product.category],
    ['Players', product.players],
    ['Power', product.power],
    ['Voltage', product.voltage],
    ['Dimensions', dimensionsVal],
    ['Weight', product.weight],
    ['Material', product.material],
    ['Max Load', product.maxLoad],
    ['Games Included', product.games],
    ['VR Helmet', product.helmet]
  ]
    .filter(([, val]) => val && String(val).trim())
    .map(([label, val]) => `<li><strong>${escapeAttr(label)}:</strong> ${escapeAttr(cleanHeading(String(val)))}</li>`)
    .join('');

  const featureBlocks = [1, 2, 3, 4]
    .map(n => {
      const fTitle = cleanHeading(product[`feature${n}Title`] || '');
      const fDesc = cleanHeading(product[`feature${n}Desc`] || '');
      return fTitle || fDesc
        ? `<article><h3>${escapeAttr(fTitle)}</h3>${fDesc ? `<p>${escapeAttr(fDesc)}</p>` : ''}</article>`
        : '';
    })
    .filter(Boolean)
    .join('');

  const bodyHtml = `
    <article style="max-width:1200px;margin:0 auto;padding:24px;">
      <h1>${escapeAttr(productH1)}</h1>
      ${taglineText ? `<p><strong>${escapeAttr(taglineText)}</strong></p>` : ''}
      <p><strong>Customer Rating:</strong> ${escapeAttr(ratingValue)} / 5 (${escapeAttr(reviewCount)} Verified Client Reviews)</p>
      <p><strong>Category:</strong> ${escapeAttr(product.category || 'Commercial Arcade & VR Equipment')}</p>
      <p>${escapeAttr(fullDesc)}</p>
      ${specRows ? `<section><h2>Technical Specifications</h2><ul>${specRows}</ul></section>` : ''}
      ${featureBlocks ? `<section><h2>Why Choose Winera International</h2>${featureBlocks}</section>` : ''}
      ${image ? `<img src="${escapeAttr(image)}" alt="${escapeAttr(productH1)}" style="max-width:100%;height:auto;" />` : ''}
      <p><a href="/product/arcade-games">&larr; Back to all products</a></p>
    </article>
  `;

  return {
    title,
    description: desc,
    image,
    canonicalUrl,
    ogType: 'product',
    schema,
    bodyHtml
  };
}

/**
 * Metadata resolver for Projects
 */
export async function getProjectSeoData(slug) {
  const normalizedSlug = (slug || '').toLowerCase().trim();
  let project = null;
  const dbConnected = Boolean(mongoose.connection && mongoose.connection.readyState === 1);

  if (dbConnected) {
    try {
      const slugRegex = new RegExp(`^${normalizedSlug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
      const dbProject = await Project.findOne({ slug: slugRegex }).maxTimeMS(2000).lean();
      if (dbProject && isLiveVisibleItem(dbProject)) {
        project = dbProject;
      }
      if (!project) {
        const contentDoc = await Content.findOne({ sectionKey: 'projectItems' }).maxTimeMS(2000).lean();
        if (Array.isArray(contentDoc?.data)) {
          project = contentDoc.data.find(p => {
            if (!isLiveVisibleItem(p)) return false;
            const pSlug = (p?.slug || '').toLowerCase().trim();
            const pId = String(p?.id || '').toLowerCase().trim();
            const pNameSlug = normalizeSlugText(p?.name);
            return pSlug === normalizedSlug || pId === normalizedSlug || pNameSlug === normalizedSlug;
          }) || null;
        }
      }
    } catch (e) {
      console.warn('[SeoHtml] Project query warning:', e.message);
    }
  }

  if (!project) {
    const list = getProjectsFromJson();
    project = list.find(p => {
      if (!isLiveVisibleItem(p)) return false;
      const pSlug = (p?.slug || '').toLowerCase().trim();
      const pId = String(p?.id || '').toLowerCase().trim();
      const pNameSlug = normalizeSlugText(p?.name);
      return pSlug === normalizedSlug || pId === normalizedSlug || pNameSlug === normalizedSlug;
    }) || null;
  }

  const projectRoute = `/project/${normalizedSlug}`;
  const hasPresetSchema = Boolean(SEO_SCHEMAS[projectRoute]);

  if (!project || !isLiveVisibleItem(project)) {
    if (dbConnected && !hasPresetSchema) {
      return buildNotFoundResponse(
        `${BASE_URL}/project/${normalizedSlug}`,
        'Project Not Found',
        'The requested project could not be found on Winera International.',
        '/project',
        'Back to all projects'
      );
    }

    const readable = normalizedSlug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    const schema = SEO_SCHEMAS[projectRoute] || null;
    const fallbackProjectBody = `
      <main style="max-width:1200px;margin:0 auto;padding:24px;">
        <h1>${escapeAttr(readable)} | Game Zone Project</h1>
        <p>Explore ${escapeAttr(readable)} game zone setup and installation project by Winera International across India.</p>
        <p><a href="/project">&larr; Back to all projects</a></p>
      </main>
    `;
    return {
      title: `${readable} | Game Zone Project Setup | Winera International`,
      description: `Explore ${readable} game zone setup and installation project by Winera International across India.`,
      image: DEFAULT_IMAGE,
      canonicalUrl: `${BASE_URL}/project/${normalizedSlug}`,
      ogType: 'website',
      schema,
      bodyHtml: fallbackProjectBody
    };
  }

  let title = project.metaTitle && project.metaTitle.trim();
  if (!title) {
    title = `${project.name || project.titleLine1 || 'Game Zone Project'} | Winera International`;
  }

  let desc = project.metaDescription && project.metaDescription.trim();
  if (!desc) {
    desc = cleanPlainText(project.description || `${project.name} turnkey game zone installation in ${project.city || 'India'} by Winera International.`, 160);
  }

  const image = toAbsoluteUrl(project.img || project.clientImg, DEFAULT_IMAGE);

  const canonicalUrl = `${BASE_URL}/project/${project.slug || normalizedSlug}`;
  const resolvedRoute = `/project/${project.slug || normalizedSlug}`;
  const schema = SEO_SCHEMAS[resolvedRoute] || SEO_SCHEMAS[projectRoute] || buildDynamicProjectSchema(project, canonicalUrl, title, desc, image);

  const projectH1 = [
    project.titleLine1,
    project.titleLine2,
    project.titleLine2Black,
    project.titleLine3
  ].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim() || project.name || title;

  const fullProjectDesc = cleanHeading(project.description || '') || desc;
  const projectLocation = [project.city, project.state].filter(Boolean).join(', ') || 'India';
  const basicInfoRows = [
    ['Project Name', project.name],
    ['Project Type', project.type],
    ['Category', project.category],
    ['Location', projectLocation],
    ['Total Area', project.area]
  ]
    .filter(([, val]) => val && String(val).trim())
    .map(([label, val]) => `<li><strong>${escapeAttr(label)}:</strong> ${escapeAttr(cleanHeading(String(val)))}</li>`)
    .join('');

  const clientWantedHtml = [project.clientWanted1, project.clientWanted2]
    .map(p => cleanHeading(p || ''))
    .filter(Boolean)
    .map(p => `<p>${escapeAttr(p)}</p>`)
    .join('');

  const solutionHtml = [project.solution1, project.solution2]
    .map(p => cleanHeading(p || ''))
    .filter(Boolean)
    .map(p => `<p>${escapeAttr(p)}</p>`)
    .join('');

  const sharedProjectSectionsHtml = await buildSharedSeoSectionsHtml({
    excludeProjectSlug: project.slug || normalizedSlug,
    includeTestimonials: false
  });

  const projectBodyHtml = `
    <article style="max-width:1200px;margin:0 auto;padding:24px;">
      <nav aria-label="breadcrumb">
        <a href="/">Home</a> / <a href="/project">Project</a> / <span>${escapeAttr(project.name || projectH1)}</span>
      </nav>
      <h1>${escapeAttr(projectH1)}</h1>
      <p>${escapeAttr(fullProjectDesc)}</p>
      ${basicInfoRows ? `<section><h2>Basic Information</h2><ul>${basicInfoRows}</ul></section>` : ''}
      ${clientWantedHtml ? `<section><h2>What the Client Wanted</h2>${clientWantedHtml}</section>` : ''}
      ${solutionHtml ? `<section><h2>What Solution We Provide</h2>${solutionHtml}</section>` : ''}
      ${sharedProjectSectionsHtml}
    </article>
  `;

  return {
    title,
    description: desc,
    image,
    canonicalUrl,
    ogType: 'website',
    schema,
    bodyHtml: projectBodyHtml
  };
}

/**
 * Metadata resolver for Static Pages
 */
export async function getStaticPageSeoData(rawPath) {
  const p = (rawPath || '/').toLowerCase().replace(/\/+$/, '') || '/';

  if (STATIC_PAGE_CMS_MAP[p]) {
    const cfg = STATIC_PAGE_CMS_MAP[p];
    const seo = (await getCmsSection(cfg.seoKey)) || {};
    const hero = cfg.heroKey ? ((await getCmsSection(cfg.heroKey)) || {}) : {};

    const title = seo.pageTitle && seo.pageTitle.trim() ? seo.pageTitle.trim() : cfg.defaultTitle;
    const desc = seo.metaDescription && seo.metaDescription.trim() ? seo.metaDescription.trim() : cfg.defaultDesc;
    const h1 = cfg.getHeading(hero, seo);

    let bodyHtml = null;
    const pRoute = p === '/' ? '/' : p;
    let schema = SEO_SCHEMAS[pRoute] || null;

    if (p === '/blog') {
      const blogs = await getMergedPublishedBlogs();
      const blogLinks = blogs.map(b => `
        <article style="margin-bottom:24px;">
          <h2><a href="/blog/${escapeAttr(b.slug)}">${escapeAttr(b.title)} ${escapeAttr(b.subtitle || '')}</a></h2>
          <p>${escapeAttr(b.excerpt || '')}</p>
        </article>
      `).join('');

      bodyHtml = `
        <main style="max-width:1200px;margin:0 auto;padding:24px;">
          <h1>${escapeAttr(h1)}</h1>
          <p>${escapeAttr(desc)}</p>
          <section>
            ${blogLinks}
          </section>
        </main>
      `;

      schema = withDynamicItemList(schema, '#posts', blogs, (b, idx) => ({
        '@type': 'ListItem',
        'position': idx + 1,
        'name': `${b.title || ''} ${b.subtitle || ''}`.trim() || b.slug,
        'url': `${BASE_URL}/blog/${b.slug}`,
        'image': toAbsoluteUrl(b.imageUrl || b.image, DEFAULT_IMAGE)
      }));
    } else if (p === '/') {
      const [
        heroSecRaw,
        statsHeaderRaw,
        statsRaw,
        aboutHomeRaw,
        productsHomeRaw,
        partnerHomeRaw,
        industriesHeaderRaw,
        processHomeRaw,
        whyChooseUsRaw,
        faqsHeaderRaw,
        faqsRaw
      ] = await Promise.all([
        getCmsSection('hero'),
        getCmsSection('statsHeader'),
        getCmsSection('stats'),
        getCmsSection('aboutHome'),
        getCmsSection('productsHome'),
        getCmsSection('partnerHome'),
        getCmsSection('industriesHeader'),
        getCmsSection('processHome'),
        getCmsSection('whyChooseUs'),
        getCmsSection('faqsHeader'),
        getCmsSection('faqs')
      ]);

      const heroSec = heroSecRaw || defaultSiteData?.hero || {};
      const statsHeader = statsHeaderRaw || defaultSiteData?.statsHeader || {};
      const statsList = Array.isArray(statsRaw) && statsRaw.length > 0 ? statsRaw : (Array.isArray(defaultSiteData?.stats) ? defaultSiteData.stats : []);
      const aboutHome = aboutHomeRaw || defaultSiteData?.aboutHome || {};
      const productsHome = productsHomeRaw || defaultSiteData?.productsHome || {};
      const partnerHome = partnerHomeRaw || defaultSiteData?.partnerHome || {};
      const industriesHeader = industriesHeaderRaw || defaultSiteData?.industriesHeader || {};
      const processHome = processHomeRaw || defaultSiteData?.processHome || {};
      const whyChooseUs = whyChooseUsRaw || defaultSiteData?.whyChooseUs || {};
      const faqsHeader = faqsHeaderRaw || defaultSiteData?.faqsHeader || {};
      const faqsList = Array.isArray(faqsRaw) && faqsRaw.length > 0
        ? faqsRaw
        : (Array.isArray(defaultSiteData?.faqs) ? defaultSiteData.faqs : []);

      const cleanText = (val) => escapeAttr(cleanHeading(val || ''));
      const activeOnly = (arr) => (Array.isArray(arr) ? arr.filter(x => x && x.isActive !== false && x.status !== 'inactive') : []);

      // Hero text
      const heroDesc = cleanHeading(heroSec.description || heroSec.subtitle || desc);

      // Stats HTML
      const statsItemsHtml = activeOnly(statsList).map(s => {
        const num = cleanText(s.number || s.value || '');
        const label = cleanText(s.label || s.title || '');
        return num || label ? `<li><strong>${num}</strong> ${label}</li>` : '';
      }).filter(Boolean).join('');

      // About HTML
      const aboutFeatsHtml = activeOnly(aboutHome.features).map(f => {
        const label = typeof f === 'string' ? f : (f.title || f.text || f.label || '');
        return label ? `<li>${cleanText(label)}</li>` : '';
      }).filter(Boolean).join('');

      // Products HTML
      const productCardsHtml = activeOnly(productsHome.cardsList).map(card => {
        const cTitle = cleanText(card.title || card.name || '');
        const cDesc = cleanText(card.desc || card.description || '');
        const rawLink = (card.link || card.url || '').trim();
        const cLink = rawLink.startsWith('/products/') ? rawLink.replace('/products/', '/product/') : rawLink;
        return cTitle
          ? `<article><h3>${cLink ? `<a href="${escapeAttr(cLink)}">${cTitle}</a>` : cTitle}</h3>${cDesc ? `<p>${cDesc}</p>` : ''}</article>`
          : '';
      }).filter(Boolean).join('');

      // Partner boxes HTML
      const partnerBoxesHtml = [
        partnerHome.box1Title || partnerHome.box1Desc
          ? `<article><h3>${cleanText(partnerHome.box1Title)}</h3><p>${cleanText(partnerHome.box1Desc)}</p></article>`
          : '',
        partnerHome.box2Title || partnerHome.box2Desc
          ? `<article><h3>${cleanText(partnerHome.box2Title)}</h3><p>${cleanText(partnerHome.box2Desc)}</p></article>`
          : ''
      ].filter(Boolean).join('');

      // Industries HTML
      const industriesHtml = activeOnly(industriesHeader.items).map(ind => {
        const iTitle = typeof ind === 'string' ? ind : (ind.title || ind.name || '');
        const iDesc = typeof ind === 'object' ? (ind.desc || ind.description || '') : '';
        return iTitle ? `<li><strong>${cleanText(iTitle)}</strong>${iDesc ? ` — ${cleanText(iDesc)}` : ''}</li>` : '';
      }).filter(Boolean).join('');

      // Process HTML
      const processHtml = activeOnly(processHome.cards).map(step => {
        const sTitle = cleanText(step.title || step.name || '');
        const sDesc = cleanText(step.desc || step.description || '');
        return sTitle ? `<article><h3>${sTitle}</h3>${sDesc ? `<p>${sDesc}</p>` : ''}</article>` : '';
      }).filter(Boolean).join('');

      // Why Choose Us HTML
      const whyHtml = activeOnly(whyChooseUs.items).map(item => {
        const wTitle = cleanText(item.title || item.name || '');
        const wDesc = cleanText(item.desc || item.description || '');
        return wTitle ? `<article><h3>${wTitle}</h3>${wDesc ? `<p>${wDesc}</p>` : ''}</article>` : '';
      }).filter(Boolean).join('');

      // Live FAQs HTML (exact same data from MongoDB Admin Panel)
      const normalizedFaqs = activeOnly(faqsList)
        .map(f => ({
          q: cleanHeading(f.q || f.question || ''),
          a: cleanHeading(f.a || f.answer || '')
        }))
        .filter(f => f.q && f.a);

      const faqsHtml = normalizedFaqs.map(f => `
        <article>
          <h3>${escapeAttr(f.q)}</h3>
          <p>${escapeAttr(f.a)}</p>
        </article>
      `).join('');

      // Keep FAQPage JSON-LD schema dynamically synced with the exact same live FAQs from MongoDB
      if (schema && Array.isArray(schema['@graph']) && normalizedFaqs.length > 0) {
        const clonedSchema = JSON.parse(JSON.stringify(schema));
        const faqNode = clonedSchema['@graph'].find(node =>
          node && (node['@type'] === 'FAQPage' || (typeof node['@id'] === 'string' && node['@id'].endsWith('#faq')))
        );
        if (faqNode) {
          faqNode.mainEntity = normalizedFaqs.map(f => ({
            '@type': 'Question',
            'name': f.q,
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': f.a
            }
          }));
        }
        schema = clonedSchema;
      }

      const activeProjects = await getMergedActiveProjects();
      const homeProjectsHtml = (Array.isArray(activeProjects) ? activeProjects : [])
        .filter(proj => proj && proj.slug)
        .map(proj => {
          const pName = escapeAttr(cleanHeading(proj.name || proj.titleLine1 || proj.slug));
          const pCity = proj.city ? ` — ${escapeAttr(cleanHeading(proj.city))}${proj.state ? `, ${escapeAttr(cleanHeading(proj.state))}` : ''}` : '';
          const pType = proj.type ? ` (${escapeAttr(cleanHeading(proj.type))})` : '';
          return `<li><a href="/project/${escapeAttr(proj.slug)}">${pName}</a>${pCity}${pType}</li>`;
        })
        .join('\n');

      bodyHtml = `
        <header style="padding:24px;max-width:1200px;margin:0 auto;">
          <h1>${escapeAttr(h1)}</h1>
          <p>${escapeAttr(heroDesc)}</p>
          <nav aria-label="Primary Navigation">
            <ul>
              <li><a href="/">Home</a></li>
              <li><a href="/why-us">About Us</a></li>
              <li><a href="/contact">Contact Us</a></li>
              <li><a href="/blog">Blogs &amp; Insights</a></li>
              <li><a href="/project">Projects</a></li>
              <li><a href="/resource/roi">ROI Blueprint</a></li>
              <li><a href="/resource/safety-standards">Safety Standards</a></li>
              <li><a href="/product/arcade-games">Arcade Games</a></li>
              <li><a href="/product/vr-games">VR Games</a></li>
              <li><a href="/product/soft-play">Soft Play</a></li>
              <li><a href="/product/trampoline-park">Trampoline Park</a></li>
              <li><a href="/product/bowling-alley">Bowling Alley</a></li>
              <li><a href="/product/bumper-car">Bumper Cars</a></li>
              <li><a href="/product/amusement-park">Amusement Park Rides</a></li>
              <li><a href="/product/hypergrid">Hypergrid</a></li>
              <li><a href="/product/laser-tag">Laser Tag</a></li>
              <li><a href="/product/ar-games">AR Games</a></li>
            </ul>
          </nav>
        </header>
        <main style="padding:24px;max-width:1200px;margin:0 auto;">
          ${statsItemsHtml ? `<section><h2>${cleanText(statsHeader.title || 'Company Stats')}</h2>${statsHeader.description ? `<p>${cleanText(statsHeader.description)}</p>` : ''}<ul>${statsItemsHtml}</ul></section>` : ''}
          ${(aboutHome.title || aboutHome.paragraph1) ? `<section><h2>${cleanText(aboutHome.title || 'About Winera International')}</h2>${aboutHome.paragraph1 ? `<p>${cleanText(aboutHome.paragraph1)}</p>` : ''}${aboutHome.paragraph2 ? `<p>${cleanText(aboutHome.paragraph2)}</p>` : ''}${aboutFeatsHtml ? `<ul>${aboutFeatsHtml}</ul>` : ''}</section>` : ''}
          ${productCardsHtml ? `<section><h2>${cleanText(productsHome.title || 'Our Best Products')}</h2>${productsHome.subtitle ? `<p>${cleanText(productsHome.subtitle)}</p>` : ''}${productCardsHtml}</section>` : ''}
          ${partnerBoxesHtml ? `<section><h2>${cleanText(partnerHome.title || 'Your Partner in Building a Profitable Game Zone')}</h2>${partnerHome.subtitle ? `<p>${cleanText(partnerHome.subtitle)}</p>` : ''}${partnerBoxesHtml}</section>` : ''}
          ${industriesHtml ? `<section><h2>${cleanText(industriesHeader.title || 'Industries We Serve')}</h2>${industriesHeader.subtitle ? `<p>${cleanText(industriesHeader.subtitle)}</p>` : ''}<ul>${industriesHtml}</ul></section>` : ''}
          ${processHtml ? `<section><h2>${cleanText(processHome.title || 'Our Working Process')}</h2>${processHome.subtitle ? `<p>${cleanText(processHome.subtitle)}</p>` : ''}${processHtml}</section>` : ''}
          ${homeProjectsHtml ? `<section><h2>Our Recent Projects</h2><ul>${homeProjectsHtml}</ul><p><a href="/project">View All Projects</a></p></section>` : ''}
          ${whyHtml ? `<section><h2>${cleanText(whyChooseUs.title || 'Why Choose Us')}</h2>${whyChooseUs.subtitle ? `<p>${cleanText(whyChooseUs.subtitle)}</p>` : ''}${whyHtml}</section>` : ''}
          ${faqsHtml ? `<section><h2>${cleanText(faqsHeader.title || 'Frequently Asked Questions')}</h2>${faqsHtml}</section>` : ''}
        </main>
      `;
    } else if (p === '/project') {
      const projects = await getMergedActiveProjects();
      const projectLinks = projects.map(proj => `
        <article style="margin-bottom:20px;">
          <h2><a href="/project/${escapeAttr(proj.slug)}">${escapeAttr(proj.name || proj.titleLine1 || 'Game Zone Project')}</a></h2>
          <p>${escapeAttr(proj.desc || proj.description || '')}</p>
        </article>
      `).join('');

      bodyHtml = `
        <main style="max-width:1200px;margin:0 auto;padding:24px;">
          <h1>${escapeAttr(h1)}</h1>
          <p>${escapeAttr(desc)}</p>
          <section>
            ${projectLinks}
          </section>
        </main>
      `;

      schema = withDynamicItemList(schema, '#projects', projects, (proj, idx) => ({
        '@type': 'ListItem',
        'position': idx + 1,
        'name': proj.city ? `${proj.name || proj.slug} – ${proj.city}` : (proj.name || proj.slug),
        'url': `${BASE_URL}/project/${proj.slug}`,
        'image': toAbsoluteUrl(proj.img || proj.clientImg, DEFAULT_IMAGE)
      }));
    } else {
      const staticPrefixMap = {
        '/why-us': 'about',
        '/contact': 'contact',
        '/resource/roi': 'roi',
        '/resource/safety-standards': 'safety',
        '/privacy-policy': 'privacy',
        '/terms-and-conditions': 'terms'
      };
      const prefix = staticPrefixMap[p];
      let dynamicStaticSectionsHtml = '';
      const dbConnected = Boolean(mongoose.connection && mongoose.connection.readyState === 1);

      if (prefix && dbConnected) {
        try {
          const docs = await Content.find({
            sectionKey: { $regex: new RegExp(`^${prefix}`, 'i') }
          }).maxTimeMS(2500).lean();

          dynamicStaticSectionsHtml = docs
            .filter(doc => doc && doc.sectionKey && !/(Seo|Related)$/i.test(doc.sectionKey))
            .map(doc => {
              const html = renderCmsValueToHtml(doc.data);
              return html ? `<section>${html}</section>` : '';
            })
            .filter(Boolean)
            .join('\n');
        } catch (err) {
          console.warn(`[SeoHtml] Static page sections load warning (${p}):`, err.message);
        }
      }

      if (prefix && !dynamicStaticSectionsHtml && defaultSiteData) {
        const prefixRe = new RegExp(`^${prefix}`, 'i');
        dynamicStaticSectionsHtml = Object.keys(defaultSiteData)
          .filter(key => prefixRe.test(key) && !/(Seo|Related)$/i.test(key))
          .map(key => {
            const html = renderCmsValueToHtml(defaultSiteData[key]);
            return html ? `<section>${html}</section>` : '';
          })
          .filter(Boolean)
          .join('\n');
      }

      const includeSharedLinks = ['/why-us', '/contact', '/resource/roi', '/resource/safety-standards'].includes(p);
      const sharedHtml = includeSharedLinks
        ? await buildSharedSeoSectionsHtml({ includeTestimonials: p === '/why-us' })
        : '';

      bodyHtml = `
        <main style="max-width:1200px;margin:0 auto;padding:24px;">
          <nav aria-label="breadcrumb">
            <a href="/">Home</a> / <span>${escapeAttr(h1)}</span>
          </nav>
          <h1>${escapeAttr(h1)}</h1>
          <p>${escapeAttr(desc)}</p>
          ${dynamicStaticSectionsHtml}
          ${sharedHtml}
        </main>
      `;
    }

    return {
      title,
      description: desc,
      image: DEFAULT_IMAGE,
      canonicalUrl: `${BASE_URL}${p === '/' ? '/' : p}`,
      ogType: 'website',
      schema,
      bodyHtml
    };
  }

  // Keep Admin dashboard & known legacy alias routes working cleanly without indexing
  if (p === '/admin' || p === '/admin/login') {
    return {
      noindex: true,
      title: 'Admin Dashboard | Winera International',
      description: DEFAULT_DESC,
      image: DEFAULT_IMAGE,
      canonicalUrl: `${BASE_URL}${p}`,
      ogType: 'website',
      schema: null
    };
  }

  const KNOWN_ALIAS_ROUTES = new Set([
    '/home',
    '/contact-us',
    '/auth/privacy-policy',
    '/roi',
    '/safety-standards',
    '/faq',
    '/arcade-game',
    '/products'
  ]);
  if (KNOWN_ALIAS_ROUTES.has(p) || p.startsWith('/products/')) {
    return {
      noindex: true,
      title: DEFAULT_TITLE,
      description: DEFAULT_DESC,
      image: DEFAULT_IMAGE,
      canonicalUrl: `${BASE_URL}${p}`,
      ogType: 'website',
      schema: null
    };
  }

  // Strictly return 404 + noindex for unknown non-existent routes (prevents Soft 404 in Google Search Console)
  return buildNotFoundResponse(
    `${BASE_URL}${p}`,
    '404 - Page Not Found',
    'The requested page could not be found on Winera International.',
    '/',
    'Back to Home'
  );
}

/**
 * Injects SEO tags into index.html
 */
export function injectSeoTags(baseHtml, meta) {
  if (!baseHtml || !meta) return baseHtml;

  const {
    title = DEFAULT_TITLE,
    description = DEFAULT_DESC,
    image = DEFAULT_IMAGE,
    canonicalUrl = BASE_URL,
    ogType = 'website',
    schema = null,
    noindex = false
  } = meta;

  const safeTitle = escapeAttr(title);
  const safeDesc = escapeAttr(description);
  const safeImage = escapeAttr(image);
  const safeCanonical = escapeAttr(canonicalUrl);

  let html = baseHtml;

  // 0a. Only preload homepage hero banners on the homepage to avoid unused-preload warnings on inner pages
  const normalizedCanonical = String(canonicalUrl || '').trim().replace(/\/+$/, '');
  const isHomePage = !normalizedCanonical || normalizedCanonical === BASE_URL.replace(/\/+$/, '');
  if (!isHomePage) {
    html = html
      .replace(/^\s*<link\s+rel=["']preload["'][^>]*mobile-hero-banner\.webp[^>]*\/?>\r?\n?/gim, '')
      .replace(/^\s*<link\s+rel=["']preload["'][^>]*jszelnb45kglcliprty7\.png[^>]*\/?>\r?\n?/gim, '');
  }

  // 0. Robots meta tag for 404 / non-indexed pages
  const robotsRegex = /<meta\s+name=["']robots["'][^>]*\/?>/i;
  if (noindex) {
    const robotsTag = `<meta name="robots" content="noindex, nofollow" />`;
    if (robotsRegex.test(html)) {
      html = html.replace(robotsRegex, robotsTag);
    } else {
      html = html.replace(/<\/head>/i, `  ${robotsTag}\n</head>`);
    }
  }

  // 1. Replace Title
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);

  // 2. Replace Meta Description
  html = html.replace(
    /<meta\s+name=["']description["'][^>]*\/?>/i,
    `<meta name="description" content="${safeDesc}" />`
  );

  // 3. Replace Canonical
  html = html.replace(
    /<link\s+rel=["']canonical["'][^>]*\/?>/i,
    `<link rel="canonical" href="${safeCanonical}" />`
  );

  // 4. OpenGraph Tags
  html = html.replace(
    /<meta\s+property=["']og:title["'][^>]*\/?>/i,
    `<meta property="og:title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta\s+property=["']og:description["'][^>]*\/?>/i,
    `<meta property="og:description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<meta\s+property=["']og:url["'][^>]*\/?>/i,
    `<meta property="og:url" content="${safeCanonical}" />`
  );
  html = html.replace(
    /<meta\s+property=["']og:image["'][^>]*\/?>/i,
    `<meta property="og:image" content="${safeImage}" />`
  );
  html = html.replace(
    /<meta\s+property=["']og:image:secure_url["'][^>]*\/?>/i,
    `<meta property="og:image:secure_url" content="${safeImage}" />`
  );
  html = html.replace(
    /<meta\s+property=["']og:type["'][^>]*\/?>/i,
    `<meta property="og:type" content="${ogType}" />`
  );

  // 5. Twitter Tags
  html = html.replace(
    /<meta\s+name=["']twitter:title["'][^>]*\/?>/i,
    `<meta name="twitter:title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta\s+name=["']twitter:description["'][^>]*\/?>/i,
    `<meta name="twitter:description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<meta\s+name=["']twitter:image["'][^>]*\/?>/i,
    `<meta name="twitter:image" content="${safeImage}" />`
  );

  // If blog or featured image exists, use summary_large_image for social previews
  if (ogType === 'article' || (image && image !== DEFAULT_IMAGE)) {
    html = html.replace(
      /<meta\s+name=["']twitter:card["'][^>]*\/?>/i,
      `<meta name="twitter:card" content="summary_large_image" />`
    );
  }

  // 6. Schema Injection
  // Always replace the static winera-dynamic-ld-json script in baseHtml so that
  // inner pages never accidentally carry the Homepage schema / Homepage FAQs!
  const dynamicScriptRegex = /<script\s+id=["']winera-dynamic-ld-json["'][^>]*>[\s\S]*?<\/script>/i;

  if (schema) {
    const schemaJson = JSON.stringify(schema, null, 2);
    const schemaTag = `<script id="winera-dynamic-ld-json" type="application/ld+json">\n${schemaJson}\n  </script>`;

    if (dynamicScriptRegex.test(html)) {
      html = html.replace(dynamicScriptRegex, schemaTag);
    } else {
      html = html.replace(/<\/head>/i, `  ${schemaTag}\n</head>`);
    }
  } else {
    // If this inner page has no schema, strip the homepage schema script tag
    // to prevent Google or Schema.org from seeing wrong homepage FAQs on this URL.
    if (dynamicScriptRegex.test(html) && canonicalUrl !== BASE_URL && canonicalUrl !== `${BASE_URL}/`) {
      html = html.replace(dynamicScriptRegex, '');
    }
  }

  // 7. Inject Crawler-friendly HTML into <div id="root"> for non-JS crawlers & Screaming Frog
  // If a specific bodyHtml is provided, use it; otherwise generate a clean fallback so
  // no inner page ever accidentally inherits the Homepage <h1> from index.html!
  const effectiveBodyHtml = meta.bodyHtml || `
    <main style="max-width:1200px;margin:0 auto;padding:24px;">
      <h1>${safeTitle}</h1>
      <p>${safeDesc}</p>
    </main>
  `;

  html = html.replace(
    /<div\s+id=["']root["'][^>]*>[\s\S]*?<\/div>/i,
    `<div id="root">\n${effectiveBodyHtml}\n</div>`
  );

  return html;
}
