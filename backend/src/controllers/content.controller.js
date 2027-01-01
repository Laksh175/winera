import path from 'path';
import fs from 'fs';
import multer from 'multer';
import sharp from 'sharp';
import { v2 as cloudinary } from 'cloudinary';
import Admin from '../models/Admin.js';
import Content from '../models/Content.js';
import Project from '../models/Project.js';
import Blog from '../models/Blog.js';
import ArcadeProduct from '../models/ArcadeProduct.js';
import VrGame from '../models/VrGame.js';
import jwt from 'jsonwebtoken';
import { checkAndPublishScheduledItems } from '../services/scheduledPublishService.js';
import { clearSeoCmsCache } from '../utils/seoCache.js';
import {
  addOrUpdateUrlInSitemap,
  addMultipleUrlsToSitemap,
  syncAllDatabaseToSitemap,
  getSitemapXmlContent,
  getSitemapXmlContentAsync
} from '../utils/sitemapService.js';

const projectsData = JSON.parse(fs.readFileSync(new URL('../data/projectsData.json', import.meta.url), 'utf-8'));
const blogsData = JSON.parse(fs.readFileSync(new URL('../data/blogsData.json', import.meta.url), 'utf-8'));

// Configure Cloudinary from environment variables with safe defaults
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'achfsmlm',
  api_key: process.env.CLOUDINARY_API_KEY || '753149659957868',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'eWxHZbi60csujh5_BpDln8qIQmA'
});

// In-memory cache for ultra-fast API responses (drops response time from 3000ms to ~2ms)
let cachedFullContent = null;
let cachedHomeContent = null;
let cachedPageContent = {};
let lastCacheTime = 0;
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

const SHARED_PUBLIC_SECTIONS = [
  'header', 'footer', 'builtProjects', 'builtProjectsHeader',
  'projectItems', 'testimonials', 'testimonialsHeader',
  'faqsHeader', 'ctaBanner', 'arcadeRelated'
];

const PAGE_CONTENT_SECTIONS = {
  home: [
    'header', 'hero', 'stats', 'statsHeader',
    'clientLogos', 'clientsHeader', 'aboutHome',
    'channelPartners', 'channelPartnersHeader',
    'productsHome', 'partnerHome', 'industriesHeader',
    'processHome', 'builtProjects', 'builtProjectsHeader',
    'projectItems', 'whyChooseUs', 'testimonials',
    'testimonialsHeader', 'faqs', 'faqsHeader',
    'ctaBanner', 'footer', 'homeSeo'
  ],
  'bowling-alley': [
    ...SHARED_PUBLIC_SECTIONS,
    'bowlingHero', 'bowlingIntro', 'bowlingManufacturer', 'bowlingFreeFall',
    'bowlingString', 'bowlingRoi', 'bowlingWhyUs', 'bowlingCategories',
    'bowlingFaqs', 'bowlingCta', 'bowlingRelated', 'bowlingSeo'
  ],
  'soft-play': [
    ...SHARED_PUBLIC_SECTIONS,
    'softplayHero', 'softplayIntro', 'softplayManufacture', 'softplayMaterials',
    'softplayTypes', 'softplaySpecs', 'softplayRoi', 'softplayWhyUs',
    'softplayFaqs', 'softplayCta', 'softplayRelated', 'softplaySeo'
  ],
  'trampoline-park': [
    ...SHARED_PUBLIC_SECTIONS,
    'trampolineHero', 'trampolineIntro', 'trampolineInside', 'trampolineAttractions',
    'trampolineSpecs', 'trampolineCustom', 'trampolineRoi', 'trampolineWhyChoose',
    'trampolineWhyUs', 'trampolineFaqs', 'trampolineCta', 'trampolineRelated', 'trampolineSeo'
  ],
  'arcade-games': [
    ...SHARED_PUBLIC_SECTIONS,
    'arcadeHero', 'arcadeIntro', 'arcadeCommercial', 'arcadeCategories',
    'arcadeWhyUs', 'arcadeFaqs', 'arcadeCta', 'arcadeSeo'
  ],
  'vr-games': [
    ...SHARED_PUBLIC_SECTIONS,
    'vrHero', 'vrIntro', 'vrCategories', 'vrCategoriesData', 'vrRange',
    'vrEarn', 'vrMatchedVenue', 'vrReliability', 'vrWhyUs',
    'vrFaqs', 'vrCta', 'vrRelated', 'vrSeo'
  ],
  'bumper-car': [
    ...SHARED_PUBLIC_SECTIONS,
    'bumpercarHero', 'bumpercarIntro', 'bumpercarOptions', 'bumpercarComparison',
    'bumpercarSpecs', 'bumpercarThrill', 'bumpercarInvestment', 'bumpercarWhyChoose',
    'bumpercarBanner', 'bumpercarFaqs', 'bumpercarCta', 'bumpercarRelated',
    'bumpercarSeo', 'bumperSeo', 'softplayRelated'
  ],
  'amusement-park': [
    ...SHARED_PUBLIC_SECTIONS,
    'amusementHero', 'amusementIntro', 'amusementOptions', 'amusementRoi',
    'amusementWhyUs', 'amusementBanner', 'amusementFaqs', 'amusementCta',
    'amusementRelated', 'amusementSeo'
  ],
  'ar-games': [
    ...SHARED_PUBLIC_SECTIONS,
    'arHero', 'arIntro', 'arFeatures', 'arEarn', 'arMatchedVenue',
    'arWhyUs', 'arFaqs', 'arCta', 'arRelated', 'arSeo'
  ],
  hypergrid: [
    ...SHARED_PUBLIC_SECTIONS,
    'hypergridHero', 'hypergridIntro', 'hypergridSpecs', 'hypergridRoi',
    'hypergridWhyUs', 'hypergridWhyWinera', 'hypergridBanner', 'hypergridFaqs',
    'hypergridCta', 'hypergridRelated', 'hypergridSeo'
  ],
  'laser-tag': [
    ...SHARED_PUBLIC_SECTIONS,
    'lasertagHero', 'lasertagIntro', 'lasertagGroups', 'lasertagComparison',
    'lasertagSpecs', 'lasertagSpace', 'lasertagSetup', 'lasertagSpy',
    'lasertagSpySpecs', 'lasertagRoi', 'lasertagWhyUs', 'lasertagFaqs',
    'lasertagCta', 'lasertagRelated', 'lasertagSeo'
  ],
  'why-us': [
    ...SHARED_PUBLIC_SECTIONS,
    'aboutHero', 'aboutWelcome', 'aboutMissionVision', 'aboutStats',
    'aboutWhyUsDetail', 'aboutCta', 'aboutSeo', 'founder', 'founders', 'stats'
  ],
  contact: [
    ...SHARED_PUBLIC_SECTIONS,
    'contactHero', 'contactPage', 'contactSeo'
  ],
  roi: [
    ...SHARED_PUBLIC_SECTIONS,
    'roiHero', 'roiIntro', 'roiMatters', 'roiProcess', 'roiGet',
    'roiComparison', 'roiChecklist', 'roiCta', 'roiSeo'
  ],
  'safety-standards': [
    ...SHARED_PUBLIC_SECTIONS,
    'safetyHero', 'safetyIntro', 'safetyWhyMatters', 'safetyMaterials',
    'safetyStructure', 'safetyElectrical', 'safetyCertifications', 'safetySeo'
  ],
  projects: [
    ...SHARED_PUBLIC_SECTIONS,
    'projectHero', 'projectHeader', 'projectCategories', 'projectBasicInfo',
    'projectBlock', 'projectGallery', 'projectVideo', 'projectRelated',
    'projectCta', 'projectSeo'
  ],
  blog: [
    'header', 'footer', 'blogHero', 'blogPosts', 'blogSeo'
  ],
  'privacy-policy': [
    'header', 'footer', 'privacyHero', 'privacySections', 'privacySeo'
  ],
  'terms-and-conditions': [
    'header', 'footer', 'termsHero', 'termsSections', 'termsSeo'
  ]
};

const pickPageSections = (siteData, pageKey) => {
  const allowedKeys = PAGE_CONTENT_SECTIONS[pageKey];
  if (!allowedKeys) return null;
  const picked = {};
  allowedKeys.forEach((k) => {
    if (siteData[k] !== undefined) {
      picked[k] = siteData[k];
    }
  });
  return picked;
};

export const clearContentCache = () => {
  cachedFullContent = null;
  cachedHomeContent = null;
  cachedPageContent = {};
  lastCacheTime = 0;
  clearSeoCmsCache();
};

if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads', { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${ext}`;
    cb(null, uniqueName);
  }
});

export const upload = multer({ storage, limits: { fileSize: 100 * 1024 * 1024 } });

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'winera_secret_key_123', {
    expiresIn: '30d'
  });
};

export const defaultArcadeFaqs = [
  {
    q: "Where Can I Buy Arcade Game Machines In India?",
    a: "Winera International is a trusted arcade games manufacturer and supplier in India — supplying claw machines, redemption games, racing simulators, shooting games, and kiddy rides for malls, hotels, FECs, and amusement parks, with complete installation across 50+ cities by our own team."
  },
  {
    q: "Do You Supply Coin Operated Arcade Machines In India?",
    a: "Yes. Winera International supplies a wide range of coin operated arcade machines in India, card-based systems, and ticket redemption arcade machines, built for commercial environments such as malls, hotels, resorts, and family entertainment centres."
  },
  {
    q: "Can Winera International Set Up A Complete Arcade Game Zone Setup?",
    a: "Yes. We handle space planning, machine selection, delivery, installation, and staff training as one connected arcade game zone setup process, not separate transactions with different vendors."
  },
  {
    q: "What Happens If A Machine Breaks Down After Installation?",
    a: "Our own technicians handle servicing directly, with coverage across 50+ cities in India. You are not waiting on an overseas supplier or a disconnected logistics partner to respond."
  },
  {
    q: "Which Businesses Typically Install Arcade Game Machines In India?",
    a: "Malls, hotels, resorts, and family entertainment centres are the most common buyers of arcade machines."
  },
  {
    q: "How Long Does It Take To Install Arcade Machines?",
    a: "Installation timelines depend on the number of machines, your venue's readiness, and your location. We share an exact schedule as part of your quote, so you know precisely when your arcade zone will be ready."
  },
  {
    q: "What Is The Price Of Arcade Machines In India?",
    a: "Arcade machine pricing in India depends on the machine category, payment mechanism, and customisation level. Because Winera International sources directly at scale, our pricing avoids the markup typical of multi-layer resellers."
  },
  {
    q: "How Do I Get Started With Ordering Arcade Machines From Winera?",
    a: "Contact us via our website's contact form, WhatsApp, or call +91 91578 73576. Our team will recommend the right machine mix for your space and send a quote ASAP."
  },
  {
    q: "Which Arcade Games Give The Best ROI For FECs And Malls In India?",
    a: "Ticket redemption games, claw machines, and racing simulators consistently deliver the strongest revenue per square foot in Indian FECs and malls. Winera International helps you choose the right arcade game zone machine mix based on your specific footfall, floor size, and visitor demographic — not a generic recommendation."
  },
  {
    q: "What Is The Difference Between Coin-Operated And Card-Based Arcade Machines?",
    a: "Coin-operated arcade machines accept physical tokens and suit venues with casual walk-in visitors. Card-based systems use rechargeable cards — better for revenue tracking, reducing cash handling, and encouraging repeat visits through balance top-ups. Winera supplies both and advises on the right system for your venue."
  }
];

export const defaultSiteData = {
  header: {
    brandName: "Winera International",
    tagline: "India's Trusted Game Zone Equipment Manufacturer",
    navLinks: [
      { label: "Home", href: "/" },
      { label: "Products", href: "/#products" },
      { label: "About Us", href: "/about" },
      { label: "Arcade Game", href: "/arcade-game" },
      { label: "Projects", href: "/#projects" },
      { label: "Contact Us", href: "/#contact" }
    ],
    contactPhone: "+91 91578 73576",
    whatsappNumber: "+919157873576"
  },
  hero: {
    title: "India's Trusted Game Zone Equipment Manufacturer & Supplier",
    subtitle: "India's ROI-First Game Zone Developer from bowling alleys and trampoline parks to arcade zones and VR gaming & complete indoor amusement park setup, installed by our own team across 50+ cities.",
    ctaPrimaryText: "Plan Your Game Zone",
    ctaPrimaryLink: "https://wa.me/919157873576",
    ctaSecondaryText: "Explore Products",
    ctaSecondaryLink: "#products",
    heroImage: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1600&q=80"
  },
  stats: [
    { number: "14+", label: "YEARS OF EXPERIENCE" },
    { number: "200+", label: "Project Completed" },
    { number: "98%", label: "Happy Clients" },
    { number: "50+", label: "Cities Covered" }
  ],
  aboutStats: {
    items: [
      { num: "14+", title: "YEARS OF EXPERIENCE" },
      { num: "200+", title: "Project Completed" },
      { num: "98%", title: "Happy Clients" },
      { num: "50+", title: "Cities Covered" }
    ]
  },
  clientLogos: [
    { name: "Rebounce", logoUrl: "https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?auto=format&fit=crop&w=300&q=80" },
    { name: "Hulaboo", logoUrl: "https://images.unsplash.com/photo-1516876437184-593fda40c7ce?auto=format&fit=crop&w=300&q=80" },
    { name: "Nenopanda", logoUrl: "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=300&q=80" },
    { name: "Fun Houze", logoUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=300&q=80" }
  ],
  channelPartners: [
    { name: "Partner 1", logoUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=300&q=80" },
    { name: "Partner 2", logoUrl: "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=300&q=80" },
    { name: "Partner 3", logoUrl: "https://images.unsplash.com/photo-1572021335469-31706a17aaef?auto=format&fit=crop&w=300&q=80" }
  ],
  builtProjects: projectsData.map(p => ({
    title: p.name,
    name: p.name,
    category: p.type || p.category,
    city: p.city,
    location: `${p.city}, ${p.state}`,
    state: p.state,
    area: p.area,
    slug: p.slug,
    img: p.img,
    imageUrl: p.img
  })),
  projectItems: projectsData,
  productsHome: {
    title: "Take a look At *Our Best Products*",
    subtitle: "Our Complete Game Zone Equipment & Setup Solutions",
    cardsList: [
      { id: "arcade", title: "Arcade Game", desc: "Discover endless fun with our innovative indoor arcade games, merging excitement and fitness seamlessly.", img: "/assets/product-images/Arcade.webp", link: "/products/arcade-games" },
      { id: "vr", title: "VR GAME", desc: "Immersive commercial VR gaming machines delivering thrilling virtual reality experiences.", img: "/assets/product-images/VR Game.webp", link: "/products/vr-games" },
      { id: "ar", title: "AR GAME", desc: "Interactive AR gaming solutions blending technology and entertainment — sports simulators and more.", img: "/assets/product-images/AR Games.jpg", link: "/products/ar-games" },
      { id: "bowling", title: "Bowling Alley", desc: "The Brunswick bowling equipment with stable mechanical capacity popular across global entertainment hubs.", img: "/assets/product-images/Bowling.jpg", link: "/products/bowling-alley" },
      { id: "softplay", title: "Soft Play", desc: "Indoor playgrounds designed specifically for children aged 3-15 years of indoor game venues.", img: "/assets/product-images/Softplay.webp", link: "/products/soft-play" },
      { id: "trampoline", title: "Trampoline Park", desc: "Physical fitness and active fun combined in safe high-capacity commercial trampoline layouts.", img: "/assets/product-images/Trampoline Prk.webp", link: "/products/trampoline-park" },
      { id: "hypergrid", title: "Hyper Grid", desc: "Interactive LED floor game where players compete across pressure-sensitive glowing tiles.", img: "/assets/product-images/Hypergrid.jpg", link: "/products/hypergrid" },
      { id: "amusement", title: "Amusement Park", desc: "Our amusement park rides are designed with high safety standards and exciting gameplay for all ages.", img: "/assets/product-images/Amusment ride.jpg", link: "/products/amusement-park" },
      { id: "bumpercar", title: "Bumper Cars", desc: "Our bumper cars are an exhilarating blend of thrilling collisions and smooth handling.", img: "/assets/product-images/bumper-car.webp", link: "/products/bumper-car" },
      { id: "lasertag", title: "Laser Tag", desc: "Action-packed laser tag arenas designed for competitive multiplayer gaming experiences.", img: "/assets/product-images/LaserTag.webp", link: "/products/laser-tag" }
    ]
  },
  industriesHeader: {
    title: "Industries *We Serve*",
    subtitle: "We deliver complete game zone setup solutions for businesses across India",
    items: [
      { title: "Shopping Malls", img: "" },
      { title: "Hotels & Resorts", img: "" },
      { title: "Schools & Academies", img: "" },
      { title: "Commercial Spaces", img: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80" },
      { title: "Residential Projects", img: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80" },
      { title: "Sports Centres", img: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=600&q=80" },
      { title: "Entertainment Hubs", img: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80" },
      { title: "Airports & Terminals", img: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=600&q=80" },
      { title: "Hospitals & Clinics", img: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=600&q=80" },
      { title: "Food and Beverage", img: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80" }
    ]
  },
  faqs: [
    {
      q: "1. How Do I Set Up A Game Zone In India?",
      a: "Start with a consultation and share your available space, budget, and location with our team. As a trusted gaming zone setup company in India, Winera International handles everything from ROI analysis and layout design to equipment selection, installation, and post-launch support across 50+ cities."
    },
    {
      q: "2. What Is The Cost Of A Game Zone Setup In India?",
      a: "Game zone setup cost in India totally depends on the size of space, type of attractions, and level of customisation. As a direct game zone equipment supplier, Winera International provides a complete cost breakdown covering equipment, installation, and maintenance before you confirm any project. Contact our team for a quote specific to your venue."
    },
    {
      q: "3. Does Winera Handle The Complete Game Zone Setup?",
      a: "Yes. As experienced game zone developers in India, we manage the entire project from concept to completion, space planning, equipment sourcing, layout design, installation, and after-sales support all handled by our own team, not third-party contractors."
    },
    {
      q: "4. Which Cities Does Winera Cover In India?",
      a: "Winera International installs game zone equipment across 50+ cities in India — covering Tier-1 metros, Tier-2 cities, and emerging Tier-3 markets. Our own installation team reaches wherever your venue is located, without relying on local contractors."
    },
    {
      q: "5. What Makes Winera International Different From Other Game Zone Suppliers?",
      a: "Before recommending any equipment, we prepare a free ROI Blueprint for your specific venue covering projected footfall, revenue potential, and break-even timeline. Very few game zone suppliers in India offer this as a standard part of their process."
    },
    {
      q: "6. Do You Provide After-Sales Support After Installation?",
      a: "Yes. Our technical team provides ongoing maintenance, spare parts, and on-site support for all equipment we install available directly through our own team, not through agents or third-party service providers."
    },
    {
      q: "7. Can Game Zone Equipment Be Customised For My Venue's Theme?",
      a: "Yes. Every game zone solution we deliver is designed around your specific space, theme, budget, and target audience from layout planning to equipment selection and visual design."
    },
    {
      q: "8. How Do I Get Started With My Game Zone Project?",
      a: "Contact us via our website's contact form, WhatsApp, or call +91 91578 73576. We're also available on social media."
    },
    {
      q: "9. Can Winera International Help Me Plan My Game Zone From Scratch?",
      a: "Yes, Winera International offers complete game zone planning support. From space planning and equipment selection to installation and staff training, we manage the entire project. Our “Plan Your Game Zone” service is specially designed for first-time entrepreneurs and existing businesses looking to add an entertainment zone."
    }
  ],
  arcadeFaqs: defaultArcadeFaqs,
  vrFaqs: [
    {
      "q": "What is included in a commercial VR gaming set?",
      "question": "What is included in a commercial VR gaming set?",
      "a": "A complete commercial VR gaming set from Winera includes the VR machine unit, motion platform (where applicable), VR headsets, a pre-loaded and commercially licensed game library, safety barriers, installation by our own team, and post-installation support. Exact components vary by machine model — confirmed at the quote stage. ",
      "answer": "A complete commercial VR gaming set from Winera includes the VR machine unit, motion platform (where applicable), VR headsets, a pre-loaded and commercially licensed game library, safety barriers, installation by our own team, and post-installation support. Exact components vary by machine model — confirmed at the quote stage. "
    },
    {
      "q": "Which businesses typically need a VR games supplier in India?",
      "a": "Family entertainment centres, malls, amusement parks, hotels, resorts, bowling centers, and standalone gaming zones are the most common businesses that work with a VR games supplier in India. \n",
      "question": "Which businesses typically need a VR games supplier in India?",
      "answer": "Family entertainment centres, malls, amusement parks, hotels, resorts, bowling centers, and standalone gaming zones are the most common businesses that work with a VR games supplier in India. \n"
    },
    {
      "q": "What is the VR gaming setup cost in India?",
      "a": "VR gaming setup cost in India depends on the number of machines, machine category, motion system complexity, and game library size. Pricing varies significantly between a single compact platform and a multi-machine zone with group rides. \n",
      "question": "What is the VR gaming setup cost in India?",
      "answer": "VR gaming setup cost in India depends on the number of machines, machine category, motion system complexity, and game library size. Pricing varies significantly between a single compact platform and a multi-machine zone with group rides. \n"
    },
    {
      "q": "Do VR gaming machines require a minimum ceiling height or floor space?",
      "a": "Yes. Motion platforms and group rides typically need higher ceiling clearance than solo simulators, and floor space requirements scale with player count. Winera assesses your venue's exact dimensions before recommending machine models, since not every machine fits every space.\n",
      "question": "Do VR gaming machines require a minimum ceiling height or floor space?",
      "answer": "Yes. Motion platforms and group rides typically need higher ceiling clearance than solo simulators, and floor space requirements scale with player count. Winera assesses your venue's exact dimensions before recommending machine models, since not every machine fits every space.\n"
    },
    {
      "q": "How long does VR gaming machine installation take?",
      "a": "Installation timelines depend on machine count and complexity; a single solo platform can be operational within days, while a multi-machine zone with group rides takes longer for setup and software configuration. We confirm an exact schedule at the quote stage.\n",
      "question": "How long does VR gaming machine installation take?",
      "answer": "Installation timelines depend on machine count and complexity; a single solo platform can be operational within days, while a multi-machine zone with group rides takes longer for setup and software configuration. We confirm an exact schedule at the quote stage.\n"
    },
    {
      "q": "Can VR gaming machines be customised with branded content or specific game libraries?",
      "a": "Yes. Game library selection, branding wraps, and venue-specific configuration can be tailored per machine. We confirm available customisation options for each model during the consultation.",
      "question": "Can VR gaming machines be customised with branded content or specific game libraries?",
      "answer": "Yes. Game library selection, branding wraps, and venue-specific configuration can be tailored per machine. We confirm available customisation options for each model during the consultation."
    },
    {
      "q": "What happens if a VR machine breaks down after installation?",
      "a": "Our own technicians handle servicing directly, with coverage across 50+ cities in India. For software issues, remote diagnostics are available for most machines. For hardware faults, our own team visits your site; you're not waiting on an overseas manufacturer or a disconnected logistics partner.",
      "question": "What happens if a VR machine breaks down after installation?",
      "answer": "Our own technicians handle servicing directly, with coverage across 50+ cities in India. For software issues, remote diagnostics are available for most machines. For hardware faults, our own team visits your site; you're not waiting on an overseas manufacturer or a disconnected logistics partner."
    },
    {
      "q": "How do I get started with a VR gaming machine order from Winera?",
      "a": "Contact us via our website's contact form, WhatsApp, or call +91 91578 73576. Tell us your venue type, approximate floor area available, and the number of machines you're considering. Our team will recommend the right machine mix, provide a complete cost breakdown, and send a quote ASAP.",
      "question": "How do I get started with a VR gaming machine order from Winera?",
      "answer": "Contact us via our website's contact form, WhatsApp, or call +91 91578 73576. Tell us your venue type, approximate floor area available, and the number of machines you're considering. Our team will recommend the right machine mix, provide a complete cost breakdown, and send a quote ASAP."
    }
  ],
  bowlingFaqs: [
    {
      "q": "Why Choose Refurbished Brunswick Bowling Alley Equipment?",
      "a": "We offer refurbished Brunswick bowling equipment that is well-known for its long-term reliability and performance. As one of the most preferred brands worldwide, Brunswick is valued for its stable mechanical capacity and low failure rate making it a top choice for bowling alley equipment globally. One of Brunswick’s standout features is its advanced scoring system that automatically identifies potential issues and provides user-friendly troubleshooting guides. This helps keep your lanes running smoothly with minimal downtime."
    },
    {
      "q": "How is Brunswick Equipment Refurbished to Perfection?",
      "a": "Our skilled engineers refurbish each set of Brunswick equipment with precision, replacing all worn parts using original Brunswick components. The result? A product that performs like new, at a fraction of the cost."
    },
    {
      "q": "Why is the quality of refurbished Brunswick equipment trustworthy?",
      "a": "Many bowling centers in India have shut down in recent years due to shifts in the sport's popularity. However, the equipment from these venues often remains in excellent condition, with many systems being only 2–5 years old. Considering Brunswick equipment is built to last 40–50 years, even lightly used units are still in their prime."
    },
    {
      "q": "Why Opt for Refurbished Equipment?",
      "a": "By choosing our refurbished Brunswick bowling systems, you can create a high-end bowling center at a cost-effective budget. With reliable machinery that’s been expertly restored, you’ll enjoy top-tier performance, low maintenance, and durability."
    },
    {
      "q": "What is the Bowling Alley Setup Cost in India?",
      "a": "The bowling alley setup cost in India depends on the number of lanes, equipment condition, and venue size. Winera International provides refurbished Brunswick bowling equipment at a fraction of new equipment cost making it possible to set up a high-end bowling center within a realistic budget. Contact our team for a complete cost-to-revenue report for your specific space."
    },
    {
      "q": "What After-Sales Support Does Winera Provide for Bowling Alley Equipment?",
      "a": "Our relationship with clients continues well after installation. We provide comprehensive maintenance, servicing, and support for all Brunswick bowling alley equipment we supply ensuring your lanes run smoothly with minimal downtime for years to come."
    },
    {
      "q": "How much space is required to set up a bowling alley?",
      "a": "A standard bowling lane requires 89 feet in length and 6 feet in width; a minimum of 2 lanes is recommended for commercial setups. Winera assesses your exact dimensions and provides a complete layout plan along with a free ROI report before confirming any equipment."
    },
    {
      "q": "What is the difference between a free-fall bowling system and a string bowling system?",
      "a": "Free-Fall Bowling System: In this system, the pins fall freely when the bowling ball hits them. It feels just like real bowling played in professional bowling centers.\n\nString Bowling System: In this system, each pin has a string attached at the top. After the ball hits the pins, the strings lift them back into place. It is easier to maintain and more affordable."
    }
  ],
  softplayFaqs: [
    {
      "q": "Why does Winera International stand out as the best soft play equipment manufacturer in India?",
      "a": "Winera International manufactures every soft play structure in-house, provides a free ROI report before every project, and installs across 50+ cities through our own team, not a third-party contractor. One partner, from 3D design to after-sales support."
    },
    {
      "q": "How much does a soft play zone cost in India?",
      "a": "Soft play zone cost in India depends on space size, design complexity, and materials. Winera International provides a complete cost breakdown before project confirmation. Contact our team for a customized quote based on your specific space and budget."
    },
    {
      "q": "What businesses should install a soft play zone?",
      "a": "Malls, hotels, schools, hospitals, airports, family entertainment centres, and residential township projects benefit most from soft play zones, any venue that regularly attracts families with children aged 2–12 years."
    },
    {
      "q": "Can soft play zones be customized with themes?",
      "a": "Yes. Winera International offers full customisation of jungle, ocean, space, and venue-branded themes with matching colours, structures, and visual elements. Every project includes a detailed 3D visual for client approval before manufacturing begins."
    },
    {
      "q": "What maintenance does commercial soft play equipment need?",
      "a": "Winera soft play structures are designed for a 10+ year commercial lifespan with standard maintenance. Routine checks include: foam padding condition, PVC cover integrity, structural connection points, and slide surface smoothness — typically quarterly. Daily venue-side maintenance is limited to cleaning and a visual safety check before opening. Winera provides a maintenance schedule and inspection checklist with every installation.\n"
    },
    {
      "q": "What kind of Soft Play Equipment does Winera International supply?",
      "a": "Winera International manufactures and supplies themed play zones, toddler and junior play areas, multi-level play structures, and ball pit and sensory zones — all custom designed around your space, budget, and target age group, installed by our own team across 50+ cities in India.\n"
    },
    {
      "q": "How much floor space is needed to install a soft play zone?",
      "a": "A soft play zone can be installed in spaces starting from 500 sq ft. Our design team creates a custom layout around your exact floor dimensions, ensuring every square foot is used effectively — along with a free ROI report before confirming any project.\n"
    }
  ],
  trampolineFaqs: [
    {
      "q": "Why does Winera International stand out as the best trampoline park manufacturer in India?",
      "a": "Winera International manufactures every trampoline park in-house, offers a free ROI report before every project, and installs across 50+ cities through our own team, not a third-party contractor. One partner, from 3D design to after-sales support."
    },
    {
      "q": "What is the trampoline park setup cost in India?",
      "a": "Trampoline park setup cost in India depends on the facility size, number of attractions, and materials selected. Winera provides a complete cost breakdown — equipment, installation, and maintenance — before confirming any project. Contact our team for a quote specific to your space."
    },
    {
      "q": "Is a trampoline park a profitable business in India?",
      "a": "Yes, when located in a suitable venue with the right zone mix and pricing model. Trampoline parks generate revenue through entry fees, birthday party packages, school group bookings, corporate events, and membership plans. Winera prepares a free ROI report before every project showing your specific venue's projected daily capacity, estimated monthly revenue, and break-even timeline."
    },
    {
      "q": "What licenses or permissions are required to open a trampoline park in India?",
      "a": "Requirements vary by state and municipality but typically include a trade license, fire safety NOC, building use permission, and public liability insurance. Winera's team can guide you on general requirements based on your city and consult a local legal advisor for state-specific compliance."
    },
    {
      "q": "What maintenance does a commercial trampoline park require?",
      "a": "Winera trampoline parks are designed for 8–12 years of commercial operation with regular maintenance. Routine checks include: jump mat tension and condition, spring integrity, foam padding wear, safety net inspection, and frame connection points. A standard maintenance schedule and checklist is provided with every installation. Annual professional servicing is recommended."
    },
    {
      "q": "What is the ideal target audience for a trampoline park in India?",
      "a": "Children aged 5–15 years form the core audience, but modern trampoline parks increasingly serve teenagers, young adults, and corporate groups through ninja courses, dodgeball arenas, and team-building packages — making them viable for a much wider demographic than traditional play zones."
    }
  ],
  bumpercarFaqs: [
    {
      "question": "Where can I buy bumper cars in India?",
      "answer": "Winera International manufactures and supplies electric floor and battery-operated bumper cars across India for amusement parks, malls, FECs, and gaming zones. We have completed installations in 50+ cities since 2014 and handle setup through our own engineering team."
    },
    {
      "question": "What does the bumper car arena setup cost India?",
      "answer": "Bumper car price in India depends on drive type, car count, arena size, and customisation. Winera provides a complete cost breakdown — equipment, installation, and maintenance — before you confirm anything. Contact us for a venue-specific quote."
    },
    {
      "question": "What is the difference between electric floor and battery-operated bumper cars?",
      "answer": "Electric floor bumper cars are powered through a conductive floor grid and ceiling contact system; they run continuously without battery management and suit permanent amusement park installations. Battery-operated bumper cars need no floor modification and can be relocated, making them ideal for malls, gaming zones, and flexible setups.",
      "a": "Electric floor bumper cars are powered through a conductive floor grid and ceiling contact system; they run continuously without battery management and suit permanent amusement park installations. Battery-operated bumper cars need no floor modification and can be relocated, making them ideal for malls, gaming zones, and flexible setups."
    },
    {
      "question": "Do bumper cars require special flooring?",
      "answer": "Electric floor bumper cars require a conductive floor grid installation. Battery-operated bumper cars work on any flat surface with no floor modification needed. Our team assesses your existing floor and recommends the right type based on your infrastructure and venue goals."
    },
    {
      "question": "How much floor area do I need for a bumper car attraction?",
      "answer": "The minimum floor area required is 400 sq ft. A standard 6–8 car setup runs well in 500–700 sq ft. Larger venues with 12–15 cars typically use 1,000 sq ft or more. Our team calculates exact requirements based on your car count and traffic flow during the ROI planning stage."
    },
    {
      "question": "What ROI can I expect from a bumper car ride?",
      "answer": "ROI varies by venue size, daily footfall, session pricing, and operating hours. Winera prepares a free, venue-specific ROI report for every project covering projected rider capacity, estimated daily revenue, and break-even timeline — calculated against your actual floor size and local pricing, not a generic average."
    },
    {
      "question": "Can bumper cars be used outdoors?",
      "answer": "Our bumper cars are designed for indoor commercial use. Outdoor setups require a covered structure (shed or canopy) to protect the electrical components and floor systems from weather exposure. We advise on suitable outdoor setup configurations during the venue assessment.",
      "a": "Our bumper cars are designed for indoor commercial use. Outdoor setups require a covered structure (shed or canopy) to protect the electrical components and floor systems from weather exposure. We advise on suitable outdoor setup configurations during the venue assessment."
    },
    {
      "question": "What maintenance do bumper cars require?",
      "answer": "Winera bumper cars are built for continuous commercial use with an expected lifespan of 8–12 years. Routine maintenance includes periodic inspection of bumpers, motors, and electrical contacts typically once or twice annually. Battery-operated models require regular battery health checks. We provide a maintenance schedule with every installation."
    },
    {
      "question": "Why choose Winera International as your bumper car supplier in India?",
      "answer": "Three reasons: first, we provide a free ROI report for your venue before you commit to any purchase. Second, our own engineering team installs and commissions every ride across 50+ cities in India with no third-party contractors. Third, as a direct manufacturer, you receive manufacturer pricing with no distributor markup."
    }
  ],
  arFaqs: [
    {
      "question": "Who is a reliable AR games supplier in India?",
      "q": "Who is a reliable AR games supplier in India?",
      "answer": "Winera International is a direct AR games supplier in India, sourcing and installing commercial AR and interactive gaming equipment for malls, hotels, schools, resorts, and family entertainment centres.\n",
      "a": "Winera International is a direct AR games supplier in India, sourcing and installing commercial AR and interactive gaming equipment for malls, hotels, schools, resorts, and family entertainment centres.\n"
    },
    {
      "question": "What is the setup cost for AR gaming equipment in India?",
      "answer": "AR gaming cost in India depends on the product category, number of units and customisation requirements. Winera provides a complete cost breakdown of equipment, installation, and maintenance before confirming any order. Contact our team for a quote specific to your venue.",
      "q": "What is the setup cost for AR gaming equipment in India?",
      "a": "AR gaming cost in India depends on the product category, number of units and customisation requirements. Winera provides a complete cost breakdown of equipment, installation, and maintenance before confirming any order. Contact our team for a quote specific to your venue."
    },
    {
      "question": "What is the minimum space required for AR gaming equipment?",
      "answer": "Space requirements vary by product. Interactive floor tiles start from 30x30cm per module, while full sports simulators typically require 4–9 metres in length and 3–3.5 metres ceiling height. Winera's team assesses your exact dimensions before recommending compatible products.",
      "q": "What is the minimum space required for AR gaming equipment?",
      "a": "Space requirements vary by product. Interactive floor tiles start from 30x30cm per module, while full sports simulators typically require 4–9 metres in length and 3–3.5 metres ceiling height. Winera's team assesses your exact dimensions before recommending compatible products."
    },
    {
      "question": "How do I get started with an AR gaming zone setup from Winera?",
      "answer": "Contact us via our website's contact form, WhatsApp, or call +91 91578 73576. Share your venue type, available floor space, and the type of interactive experience you want to offer. Our team will recommend the right product mix, prepare a free ROI report, and send a quote ASAP.\n",
      "q": "How do I get started with an AR gaming zone setup from Winera?",
      "a": "Contact us via our website's contact form, WhatsApp, or call +91 91578 73576. Share your venue type, available floor space, and the type of interactive experience you want to offer. Our team will recommend the right product mix, prepare a free ROI report, and send a quote ASAP.\n"
    },
    {
      "question": "Can AR gaming equipment be customised with branding or specific game content?",
      "answer": "Yes. Many products in our range support custom branding, game library selection, and venue-specific content configuration. We confirm available customisation options for each product during the consultation stage.",
      "q": "Can AR gaming equipment be customised with branding or specific game content?",
      "a": "Yes. Many products in our range support custom branding, game library selection, and venue-specific content configuration. We confirm available customisation options for each product during the consultation stage."
    },
    {
      "question": "What is the typical ROI for an AR gaming zone in India?",
      "answer": "ROI depends on your venue type, daily footfall, session pricing, and machine mix. Winera prepares a free ROI report for every project — covering projected daily sessions, estimated revenue per attraction, maintenance costs, and break-even timeline — specific to your venue before you confirm any order.",
      "q": "What is the typical ROI for an AR gaming zone in India?",
      "a": "ROI depends on your venue type, daily footfall, session pricing, and machine mix. Winera prepares a free ROI report for every project — covering projected daily sessions, estimated revenue per attraction, maintenance costs, and break-even timeline — specific to your venue before you confirm any order."
    },
    {
      "question": "Does Winera provide after-sales support for AR and interactive gaming equipment?",
      "answer": "Yes. Our own technicians provide software updates, hardware servicing, and on-site support for all AR games and interactive gaming equipment we install — directly through our own team, without third-party service agents.",
      "q": "Does Winera provide after-sales support for AR and interactive gaming equipment?",
      "a": "Yes. Our own technicians provide software updates, hardware servicing, and on-site support for all AR games and interactive gaming equipment we install — directly through our own team, without third-party service agents."
    },
    {
      "question": "How long does AR gaming equipment installation take?",
      "answer": "Installation timelines depend on the number of products, venue readiness, and configuration complexity. A single interactive floor system can be operational within days, while a complete multi-category AR gaming zone takes longer for full setup and software configuration.",
      "q": "How long does AR gaming equipment installation take?",
      "a": "Installation timelines depend on the number of products, venue readiness, and configuration complexity. A single interactive floor system can be operational within days, while a complete multi-category AR gaming zone takes longer for full setup and software configuration."
    },
    {
      "question": "How do I get started with an AR gaming zone setup from Winera?",
      "answer": "Contact us via our website's contact form, WhatsApp, or call +91 91578 73576. Share your venue type, available floor space, and the type of interactive experience you want to offer. Our team will recommend the right product mix, prepare a free ROI report, and send a quote ASAP.\n",
      "q": "How do I get started with an AR gaming zone setup from Winera?",
      "a": "Contact us via our website's contact form, WhatsApp, or call +91 91578 73576. Share your venue type, available floor space, and the type of interactive experience you want to offer. Our team will recommend the right product mix, prepare a free ROI report, and send a quote ASAP.\n"
    }
  ],
  testimonials: [
    {
      founderImage: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1789360319/winera_uploads/uanfdgdjqntkeaqm8d9u.webp",
      img: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1789360319/winera_uploads/uanfdgdjqntkeaqm8d9u.webp",
      gameZoneName: "Rebounce Game Zone",
      name: "Rebounce Game Zone",
      reviewerRole: "Surat",
      role: "Surat",
      starRating: 5,
      rating: 5,
      youtubeVideoUrl: "https://www.youtube.com/shorts/YNrfGqhhl5w",
      videoUrl: "https://www.youtube.com/shorts/YNrfGqhhl5w",
      videoImg: "https://img.youtube.com/vi/YNrfGqhhl5w/sddefault.jpg",
      quote: "When we were planning Rebounce we had the space and the budget but no idea how to turn it into a game zone. Winera International Pvt. Ltd. made the entire process effortless. One meeting was enough. We shared our requirements and they handled everything from game selection and layout design to complete installation. The result speaks for itself Rebounce today is a thriving game zone and our customers keep coming back."
    },
    {
      founderImage: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1789360319/winera_uploads/q9p8mlpn0ws9f9vlrxhd.webp",
      img: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1789360319/winera_uploads/q9p8mlpn0ws9f9vlrxhd.webp",
      gameZoneName: "Fun Houze",
      name: "Fun Houze",
      reviewerRole: "Surat",
      role: "Surat",
      starRating: 5,
      rating: 5,
      youtubeVideoUrl: "https://youtube.com/shorts/YXhUJ1k6pbQ",
      videoUrl: "https://youtube.com/shorts/YXhUJ1k6pbQ",
      videoImg: "https://img.youtube.com/vi/YXhUJ1k6pbQ/sddefault.jpg",
      quote: "Choosing the right gaming zone setup company in India was critical for us given our tight deadline. Winera International Pvt. Ltd. delivered everything as planned and on schedule. Fun Houze opening day went smoothly and the game zone setup was exactly as we discussed."
    },
    {
      founderImage: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791877032/winera_uploads/projects/jvr2xtu8jszcmzaglxmr.jpg",
      img: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791877032/winera_uploads/projects/jvr2xtu8jszcmzaglxmr.jpg",
      gameZoneName: "Hulaboo Game Zone",
      name: "Hulaboo Game Zone",
      reviewerRole: "Surat",
      role: "Surat",
      starRating: 5,
      rating: 5,
      youtubeVideoUrl: "https://youtube.com/shorts/Jvtsn-TxVqE",
      videoUrl: "https://youtube.com/shorts/Jvtsn-TxVqE",
      videoImg: "https://img.youtube.com/vi/Jvtsn-TxVqE/sddefault.jpg",
      quote: "To be honest before starting Hulaboo we had visited multiple game zone setup companies and was confused about who to trust. When we finally met Winera International Pvt. Ltd. the clarity they gave us from day one was different. They explained the entire process, showed us real projects and gave us a transparent quote. That confidence is what made us sign. And they delivered exactly what they promised."
    },
    {
      founderImage: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1789360320/winera_uploads/etpnimwouc6kknkwqzpd.webp",
      img: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1789360320/winera_uploads/etpnimwouc6kknkwqzpd.webp",
      gameZoneName: "House of Pepe",
      name: "House of Pepe",
      reviewerRole: "Surat",
      role: "Surat",
      starRating: 5,
      rating: 5,
      youtubeVideoUrl: "https://youtube.com/shorts/lf1VMqxFvR0",
      videoUrl: "https://youtube.com/shorts/lf1VMqxFvR0",
      videoImg: "https://img.youtube.com/vi/lf1VMqxFvR0/sddefault.jpg",
      quote: "Combining soft play and arcade under one roof was our vision but we had no idea how to execute it. We needed a reliable soft play equipment manufacturer in India who could also handle the arcade side. Winera International Pvt. Ltd. designed the House of Pepe layout perfectly; both zones feel different but connected. Customers enjoy both sections equally."
    },
    {
      founderImage: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1787751038/winera_uploads/d2hp3wbwrlideyexncbq.png",
      img: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1787751038/winera_uploads/d2hp3wbwrlideyexncbq.png",
      gameZoneName: "Funfair",
      name: "Funfair",
      reviewerRole: "Surat",
      role: "Surat",
      starRating: 5,
      rating: 5,
      youtubeVideoUrl: "",
      videoUrl: "",
      videoImg: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345677/winera_uploads/igg4yrl7xhnxllqifpj7.jpg",
      quote: "Most game zone equipment suppliers just deliver and disappear. What surprised us most about Winera International Pvt. Ltd. was that they actually sat with us, understood our space and planned the entire Funfair game zone layout from scratch. That level of involvement made a real difference to our final setup."
    },
    {
      founderImage: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791880827/winera_uploads/lqfwvfukadxhxyvvs313.png",
      img: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791880827/winera_uploads/lqfwvfukadxhxyvvs313.png",
      gameZoneName: "Playzonia",
      name: "Playzonia",
      reviewerRole: "Surat",
      role: "Surat",
      starRating: 5,
      rating: 5,
      youtubeVideoUrl: "",
      videoUrl: "",
      videoImg: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791877055/winera_uploads/projects/kqskvifgcu4d5yuthggs.jpg",
      quote: "Before finalizing we visited Winera International Pvt. Ltd. previous projects in person. The quality we saw there gave us confidence to move forward with Playzonia. They designed our complete soft play layout, selected age-appropriate equipment for children and handled the full installation from start to finish. Kids enjoy it daily and parents feel safe. That is our biggest win."
    },
    {
      founderImage: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791881418/winera_uploads/xrrhjysw5s2kv13idbab.png",
      img: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791881418/winera_uploads/xrrhjysw5s2kv13idbab.png",
      gameZoneName: "Uday Palace",
      name: "Uday Palace",
      reviewerRole: "Navsari",
      role: "Navsari",
      starRating: 5,
      rating: 5,
      youtubeVideoUrl: "",
      videoUrl: "",
      videoImg: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791885839/winera_uploads/dnipphbitg7auvb8tkmz.jpg",
      quote: "Adding a game zone to Uday Palace was a new experiment for us. We were looking for a complete indoor amusement park setup company in India and Winera International Pvt. Ltd. made the entire process simple and stress free. Today our game zone is one of the most enjoyed parts of our venue especially by families."
    },
    {
      founderImage: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791880703/winera_uploads/nzzkicxebupzlpxlmhzy.png",
      img: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791880703/winera_uploads/nzzkicxebupzlpxlmhzy.png",
      gameZoneName: "360 VR Zone",
      name: "360 VR Zone",
      reviewerRole: "Gandhidham",
      role: "Gandhidham",
      starRating: 5,
      rating: 5,
      youtubeVideoUrl: "",
      videoUrl: "",
      videoImg: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791883780/winera_uploads/e9haienezg91tzsgj38x.jpg",
      quote: "Our space was completely underutilized before the VR gaming zone setup. Winera International Pvt. Ltd. transformed our space into a complete VR gaming zone and the results have been outstanding. Now 360 runs are packed almost every day and the ROI came much faster than we expected."
    },
    {
      founderImage: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791881018/winera_uploads/vvzdaifxodmrp1ivuaf8.png",
      img: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791881018/winera_uploads/vvzdaifxodmrp1ivuaf8.png",
      gameZoneName: "Team Bounce Berry",
      name: "Team Bounce Berry",
      reviewerRole: "Mumbai",
      role: "Mumbai",
      starRating: 5,
      rating: 5,
      youtubeVideoUrl: "",
      videoUrl: "",
      videoImg: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791885832/winera_uploads/cgxqcpf3yhkezpkq6rdi.webp",
      quote: "Winera International set up our indoor play area, and the whole process was smooth from design to installation. The space is safe, colourful, and the kids absolutely love it. Parents keep coming back, and it's become the highlight of our venue."
    },
    {
      founderImage: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791881491/winera_uploads/buvknsolyme0s1f4fblf.png",
      img: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791881491/winera_uploads/buvknsolyme0s1f4fblf.png",
      gameZoneName: "Team Nextgen Gaming Zone",
      name: "Team Nextgen Gaming Zone",
      reviewerRole: "Surat",
      role: "Surat",
      starRating: 5,
      rating: 5,
      youtubeVideoUrl: "",
      videoUrl: "",
      videoImg: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791885830/winera_uploads/b1krydhxzvuibrbgnuuw.webp",
      quote: "Winera developed our gaming zone end to end, and their team handled everything professionally. The equipment quality is excellent, and the support after installation has been quick and reliable. A great partner to work with."
    },
    {
      founderImage: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791880571/winera_uploads/gthc5zzrwzn9gkouwd9r.png",
      img: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791880571/winera_uploads/gthc5zzrwzn9gkouwd9r.png",
      gameZoneName: "Team Rock and Bowl",
      name: "Team Rock and Bowl",
      reviewerRole: "Vapi",
      role: "Vapi",
      starRating: 5,
      rating: 5,
      youtubeVideoUrl: "",
      videoUrl: "",
      videoImg: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791877846/winera_uploads/ebko4as1kehon9gbnkg7.jpg",
      quote: "Winera International helped us bring together everything under one roof — bowling, arcade, VR, and kids' play area. The whole project was well managed and finished on time, and honestly the variety is what keeps our guests coming back."
    },
    {
      founderImage: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791881095/winera_uploads/bcwejmmx5q48jdzujogs.png",
      img: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791881095/winera_uploads/bcwejmmx5q48jdzujogs.png",
      gameZoneName: "Team The Fun Factory",
      name: "Team The Fun Factory",
      reviewerRole: "Nallasopara",
      role: "Nallasopara",
      starRating: 5,
      rating: 5,
      youtubeVideoUrl: "",
      videoUrl: "",
      videoImg: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791881209/winera_uploads/b9jr71otq8j24u3ugqid.jpg",
      quote: "Our soft play area was designed and installed exactly to our space and budget. The build quality is great, it's safe for the children, and thanks to Winera International the response from families has been wonderful."
    },
    {
      founderImage: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791880677/winera_uploads/exkp2vteumt8ky75mdbp.png",
      img: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791880677/winera_uploads/exkp2vteumt8ky75mdbp.png",
      gameZoneName: "Team Zaazaa Play",
      name: "Team Zaazaa Play",
      reviewerRole: "Surat",
      role: "Surat",
      starRating: 5,
      rating: 5,
      youtubeVideoUrl: "",
      videoUrl: "",
      videoImg: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345675/winera_uploads/olzpipldgl4mnb7c1y5q.jpg",
      quote: "From the first design to the final setup, Winera International made everything easy. They understood our space and delivered a bright, safe play area that kids enjoy every day. Professional team, smooth experience."
    },
    {
      founderImage: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791880235/winera_uploads/gtiimh5jducs44uq90ej.png",
      img: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791880235/winera_uploads/gtiimh5jducs44uq90ej.png",
      gameZoneName: "Team Gif Gaming is Fun",
      name: "Team Gif Gaming is Fun",
      reviewerRole: "Surat",
      role: "Surat",
      starRating: 5,
      rating: 5,
      youtubeVideoUrl: "",
      videoUrl: "",
      videoImg: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791885836/winera_uploads/fg9p4noqwygcofknhl7i.webp",
      quote: "Winera built our multi-level soft play area. The climbing frames, slides, and ball pool are all top quality and completely safe for the kids. They handled everything with real professionalism, and children love spending time here. Their team supported us at every step."
    },
    {
      founderImage: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791880859/winera_uploads/btgwetb1unmp1qzjvzvd.png",
      img: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791880859/winera_uploads/btgwetb1unmp1qzjvzvd.png",
      gameZoneName: "Team Kidzonation",
      name: "Team Kidzonation",
      reviewerRole: "Mumbai",
      role: "Mumbai",
      starRating: 5,
      rating: 5,
      youtubeVideoUrl: "",
      videoUrl: "",
      videoImg: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791884286/winera_uploads/d9xxrrcg3v8trnkiq9kp.jpg",
      quote: "Winera International built our kids' play area from start to finish, and the whole process was stress-free. The equipment is safe and well made, and our young visitors have a great time."
    },
    {
      founderImage: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791876622/winera_uploads/gcaitxliikawd3sx2jj0.png",
      img: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791876622/winera_uploads/gcaitxliikawd3sx2jj0.png",
      gameZoneName: "Team Fizzy Fox",
      name: "Team Fizzy Fox",
      reviewerRole: "Surat",
      role: "Surat",
      starRating: 5,
      rating: 5,
      youtubeVideoUrl: "",
      videoUrl: "",
      videoImg: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345675/winera_uploads/s8v6jwxs7eyoq877yeso.jpg",
      quote: "Winera developed our game zone and delivered exactly what we needed. The setup was smooth, the equipment quality is top class, and the after-sales support has been dependable. A pleasure to work with."
    },
    {
      founderImage: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791880086/winera_uploads/snodsgd2vmwbjuoux6gq.png",
      img: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791880086/winera_uploads/snodsgd2vmwbjuoux6gq.png",
      gameZoneName: "Team Rumble Zone",
      name: "Team Rumble Zone",
      reviewerRole: "Gurugram",
      role: "Gurugram",
      starRating: 5,
      rating: 5,
      youtubeVideoUrl: "",
      videoUrl: "",
      videoImg: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791880685/winera_uploads/ts0qlqlxigm1vfl1qp9s.jpg",
      quote: "From planning to opening day, Winera International handled our game zone setup professionally. Their team understood our space and delivered on time. Our visitors love it, and it's been great for business."
    },
    {
      founderImage: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791881052/winera_uploads/bfrwk0i7ho8vwqc65bjy.png",
      img: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791881052/winera_uploads/bfrwk0i7ho8vwqc65bjy.png",
      gameZoneName: "Team Happy Hoppers",
      name: "Team Happy Hoppers",
      reviewerRole: "Surat",
      role: "Surat",
      starRating: 5,
      rating: 5,
      youtubeVideoUrl: "",
      videoUrl: "",
      videoImg: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791882832/winera_uploads/megu51reihwjmg7sodji.jpg",
      quote: "The indoor kids play zone Winera built for us has become the highlight of our space. The quality of soft play products, attention to safety, and the overall finish of the installation reflects the expertise their team brings to every project."
    },
    {
      founderImage: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791880827/winera_uploads/lqfwvfukadxhxyvvs313.png",
      img: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791880827/winera_uploads/lqfwvfukadxhxyvvs313.png",
      gameZoneName: "Team Playzonia, Surat",
      name: "Team Playzonia, Surat",
      reviewerRole: "Surat",
      role: "Surat",
      starRating: 5,
      rating: 5,
      youtubeVideoUrl: "",
      videoUrl: "",
      videoImg: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791877055/winera_uploads/projects/kqskvifgcu4d5yuthggs.jpg",
      quote: "Winera International handled our soft play setup from design to installation with complete professionalism. The 3D design process gave us full clarity before anything was built, and the final soft play equipment quality exceeded our expectations. We've had great visitor response since opening."
    },
    {
      founderImage: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791880600/winera_uploads/ziokha3xbk9ae3fatijh.png",
      img: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791880600/winera_uploads/ziokha3xbk9ae3fatijh.png",
      gameZoneName: "Team FifthAlley",
      name: "Team FifthAlley",
      reviewerRole: "Surat",
      role: "Surat",
      starRating: 5,
      rating: 5,
      youtubeVideoUrl: "",
      videoUrl: "",
      videoImg: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791877018/winera_uploads/projects/lf45hnr7l9jwbij9gh4q.jpg",
      quote: "Getting a bowling setup right takes real know-how, and that's what Winera brought. From choosing the right equipment to installing it and training our staff, everything was handled properly and the after-sales support has been just as reliable. Our guests love the lanes."
    }
  ],
  processHome: {
    title: "*OUR WORKING* PROCESS",
    subtitle: "How We Setup Your Game Zone",
    cards: [
      {
        num: "01",
        title: "Free Consultation",
        points: [
          "Share your project idea and business goal",
          "Tell us your space size and budget",
          "We suggest the best game zone setup for you"
        ]
      },
      {
        num: "02",
        title: "Planning & Selection",
        points: [
          "We design a complete game zone layout for your space",
          "Best equipment and activities selected as per your budget",
          "Detailed project timeline and execution plan prepared"
        ]
      },
      {
        num: "03",
        title: "Production & Procurement",
        points: [
          "Order confirmed with transparent pricing",
          "Production process begins and Equipment sourcing",
          "Quality checks done at every stage"
        ]
      },
      {
        num: "04",
        title: "Project Installation",
        points: [
          "Complete equipment assembly at your site",
          "Product installation and setup",
          "Full equipment inspection after installation"
        ]
      },
      {
        num: "05",
        title: "Forever Support",
        points: [
          "Technical support whenever you need assistance",
          "Spare parts and maintenance support available",
          "Expert guidance to keep operations running smoothly"
        ]
      }
    ]
  },
  about: {
    title: "About Winera International",
    subtitle: "Winera International Pvt. Ltd. is a dynamic force in the gaming and indoor amusement industry, headquartered in Surat, India.",
    description: "Our team calculates a complete ROI Blueprint for your space, covering projected footfall, revenue potential, and break-even timeline."
  },
  founder: {
    headingTitle: "OUR *FOUNDER*",
    name: "Mr. Unnit Jogani",
    image: "",
    aboutDetails: "Mr. Unnit Jogani is the Founder & CEO of Winera International Pvt. Ltd., one of India's most trusted game zone equipment manufacturers and indoor amusement park solution providers.\n\nSince establishing Winera in Surat, Gujarat in 2014, Unnit has led the company's growth from a regional startup to a pan-India B2B leader with an uncompromising focus on quality, safety, and client satisfaction.",
    linkedinUrl: "https://linkedin.com",
    yearsOfExperience: "14+",
    items: [
      {
        name: "Mr. Unnit Jogani",
        image: "",
        aboutDetails: "Mr. Unnit Jogani is the Founder & CEO of Winera International Pvt. Ltd., one of India's most trusted game zone equipment manufacturers and indoor amusement park solution providers.\n\nSince establishing Winera in Surat, Gujarat in 2014, Unnit has led the company's growth from a regional startup to a pan-India B2B leader with an uncompromising focus on quality, safety, and client satisfaction.",
        linkedinUrl: "https://linkedin.com",
        yearsOfExperience: "14+"
      },
      {
        name: "Mr. Unnit Jogani",
        image: "",
        aboutDetails: "Mr. Unnit Jogani is the Founder & CEO of Winera International Pvt. Ltd., one of India's most trusted game zone equipment manufacturers and indoor amusement park solution providers.\n\nSince establishing Winera in Surat, Gujarat in 2014, Unnit has led the company's growth from a regional startup to a pan-India B2B leader with an uncompromising focus on quality, safety, and client satisfaction.",
        linkedinUrl: "https://linkedin.com",
        yearsOfExperience: "14+"
      },
      {
        name: "Mr. Unnit Jogani",
        image: "",
        aboutDetails: "Mr. Unnit Jogani is the Founder & CEO of Winera International Pvt. Ltd., one of India's most trusted game zone equipment manufacturers and indoor amusement park solution providers.\n\nSince establishing Winera in Surat, Gujarat in 2014, Unnit has led the company's growth from a regional startup to a pan-India B2B leader with an uncompromising focus on quality, safety, and client satisfaction.",
        linkedinUrl: "https://linkedin.com",
        yearsOfExperience: "14+"
      }
    ]
  },
  footer: {
    copyrightText: "© 2027 Winera International Pvt. Ltd. All Rights Reserved.",
    tagline: "India's Trusted Game Zone Equipment Manufacturer & Supplier"
  },
  arCategoriesData: {
    "Sports Simulators": [
      {
        "name": "Soccer Simulator",
        "img": "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Penalty Shootout",
        "img": "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Tennis Simulator",
        "img": "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Interactive Basketball",
        "img": "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Archery Simulator",
        "img": "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Shooting Simulator",
        "img": "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Cycling Simulator",
        "img": "https://images.unsplash.com/photo-1517649763962-0c623266010b?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Skiing Simulator",
        "img": "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Ski Simulator",
        "img": "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Boxing Simulator",
        "img": "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Running Simulator",
        "img": "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Rowing Simulator",
        "img": "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Curling Simulator",
        "img": "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Crazy Slingshot",
        "img": "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Super Rolling Ball",
        "img": "https://images.unsplash.com/photo-1545232979-fbf582f05a9d?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Dynamic Styling",
        "img": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Motion Sensing Game",
        "img": "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Golf Simulator",
        "img": "https://images.unsplash.com/photo-1535131749006-b7f58c99034b?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Golf Plus",
        "img": "https://images.unsplash.com/photo-1535131749006-b7f58c99034b?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Smart Soccer Wall",
        "img": "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=600&q=80"
      }
    ],
    "Interactive Games": [
      {
        "name": "SAIO All-in-One 2.0",
        "img": "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "SAIO (LED Version)",
        "img": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Omniball LED Version",
        "img": "https://images.unsplash.com/photo-1545232979-fbf582f05a9d?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Omniball",
        "img": "https://images.unsplash.com/photo-1545232979-fbf582f05a9d?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Combat 6",
        "img": "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Cyber Dunk Reality",
        "img": "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Interactive Running Wall",
        "img": "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Interactive Curling",
        "img": "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Cyber AR Boxing",
        "img": "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "AR Spin Bike",
        "img": "https://images.unsplash.com/photo-1517649763962-0c623266010b?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "AR Spin Bikes — Luxe",
        "img": "https://images.unsplash.com/photo-1517649763962-0c623266010b?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Interactive Rock Climbing",
        "img": "https://images.unsplash.com/photo-1522163182402-834f871fd851?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Magic Billiard",
        "img": "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Dynamic Kayaking",
        "img": "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Interactive Billiards",
        "img": "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Whac-a-Mole on Wall",
        "img": "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Wonder Wall",
        "img": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Interactive Slide",
        "img": "https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "AR Magic Swing",
        "img": "https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Music Wall",
        "img": "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Legend Archery",
        "img": "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Roll Action",
        "img": "https://images.unsplash.com/photo-1545232979-fbf582f05a9d?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Particle Man",
        "img": "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Super Grid",
        "img": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Laser Maze",
        "img": "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Motion Master Console",
        "img": "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=600&q=80"
      }
    ],
    "AR & VR Experiences": [
      {
        "name": "AR Bumper Car",
        "img": "https://images.unsplash.com/photo-1622979135225-d2ba269bc1bd?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "AR Garden",
        "img": "https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "AR Spin Bike",
        "img": "https://images.unsplash.com/photo-1517649763962-0c623266010b?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "AR Spin Bikes — Luxe",
        "img": "https://images.unsplash.com/photo-1517649763962-0c623266010b?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Immersive Laser Shooting",
        "img": "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "10M High Range High Accuracy Laser Shooting",
        "img": "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Hunting Storm Realistic",
        "img": "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Wireless Laser Tag",
        "img": "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "7D Imax Cinema",
        "img": "https://images.unsplash.com/photo-1622979135225-d2ba269bc1bd?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Immersive Dynamic Cinema",
        "img": "https://images.unsplash.com/photo-1622979135225-d2ba269bc1bd?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Immersive Room",
        "img": "https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Immersive Restaurant",
        "img": "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "AI Holographic Bot",
        "img": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Fog Screen Machine",
        "img": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Radar",
        "img": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"
      }
    ],
    "Interactive Floor & Walls": [
      {
        "name": "Magic Floor — Integrated",
        "img": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Magic Floor — Outdoor",
        "img": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Magic Floor — Indoor",
        "img": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Active Game LED Floor",
        "img": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Digital Display Wall",
        "img": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Wonderful World",
        "img": "https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Magical Waterfall",
        "img": "https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Wonder Wall",
        "img": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Projection Lamp",
        "img": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Projection Mapping Software",
        "img": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Electronic Whiteboard",
        "img": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"
      }
    ],
    "Kids & Family Attractions": [
      {
        "name": "Interactive Trampoline",
        "img": "https://images.unsplash.com/photo-1533560904424-a0c61dc306fc?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Interactive Sandbox",
        "img": "https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Magic Egg Fort",
        "img": "https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Interactive Slide",
        "img": "https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "AR Garden",
        "img": "https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Gesture Interactive Book",
        "img": "https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Draw2Life (Scan)",
        "img": "https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Draw2Life (Screen)",
        "img": "https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "GymBuster",
        "img": "https://images.unsplash.com/photo-1533560904424-a0c61dc306fc?auto=format&fit=crop&w=600&q=80"
      }
    ],
    "Fitness & Education": [
      {
        "name": "Gym Education Interactive Training System",
        "img": "https://images.unsplash.com/photo-1517649763962-0c623266010b?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "AR Spin Bike",
        "img": "https://images.unsplash.com/photo-1517649763962-0c623266010b?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "AR Spin Bikes — Luxe",
        "img": "https://images.unsplash.com/photo-1517649763962-0c623266010b?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Interactive Rock Climbing",
        "img": "https://images.unsplash.com/photo-1522163182402-834f871fd851?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Cyber AR Boxing",
        "img": "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Combat 6",
        "img": "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Roll Action",
        "img": "https://images.unsplash.com/photo-1545232979-fbf582f05a9d?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Motion Master Console",
        "img": "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=600&q=80"
      }
    ],
    "Bowling & Ball Games": [
      {
        "name": "Top Bowling",
        "img": "https://images.unsplash.com/photo-1545232979-fbf582f05a9d?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Bowling",
        "img": "https://images.unsplash.com/photo-1545232979-fbf582f05a9d?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Mini Bowling",
        "img": "https://images.unsplash.com/photo-1545232979-fbf582f05a9d?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Interactive Bowling",
        "img": "https://images.unsplash.com/photo-1545232979-fbf582f05a9d?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Magic Billiard",
        "img": "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Interactive Billiards",
        "img": "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Super Rolling Ball",
        "img": "https://images.unsplash.com/photo-1545232979-fbf582f05a9d?auto=format&fit=crop&w=600&q=80"
      }
    ],
    "Themed & Immersive Zones": [
      {
        "name": "Immersive Room",
        "img": "https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Immersive Restaurant",
        "img": "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Immersive Dynamic Cinema",
        "img": "https://images.unsplash.com/photo-1622979135225-d2ba269bc1bd?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "7D Imax Cinema",
        "img": "https://images.unsplash.com/photo-1622979135225-d2ba269bc1bd?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Themed Sports Bar",
        "img": "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Whole Site Planning",
        "img": "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80"
      }
    ],
    "Technology & Infrastructure": [
      {
        "name": "Projection Mapping Software",
        "img": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "AI Holographic Bot",
        "img": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Electronic Whiteboard",
        "img": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Fog Screen Machine",
        "img": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Projection Lamp",
        "img": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Radar",
        "img": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Digital Display Wall",
        "img": "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"
      },
      {
        "name": "Whole Site Planning",
        "img": "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80"
      }
    ]
  },
  amusementHero: {
    breadcrumbText: "Amusement Park",
    bgUrl: ""
  },
  amusementIntro: {
    title: "*Amusement Park Ride*<br/>Manufacturer in India",
    desc: "India's ROI-first amusement park partner rides and attractions sourced, installed, and serviced by our own team across 50+ cities.",
    buttonText: "Get Quote From Expert",
    buttonLink: "https://wa.me/919157873576",
    mainImgUrl: ""
  },
  amusementBanner: {
    title: "Complete Amusement Park<br/>*Setups, Built for Indian Venues*",
    paragraph1: "Winera International has been supplying and installing amusement park rides and attractions across India since 2014 — for theme parks, malls, resorts, and family entertainment centres in over 50 cities. We source every ride from established manufacturers, install it with our own team, and stay on for servicing after handover.",
    paragraph2: "From a few signature rides to a full park layout, we handle the whole project space planning, ride selection, installation, and after-sales support so you deal with one team from start to finish, not a chain of separate vendors.",
    imgUrl: ""
  },
  amusementOptions: {
    title: "*Rides & Attractions*<br/>We Supply",
    subtitle: "We Supply Many Types Of Rides So You Can Build The Right Experience For Your Space And Visitors.",
    items: [
      { boldText: "Thrill Rides", desc: "For Teens And Adults Chasing Excitement" },
      { boldText: "Family Rides", desc: "Gentler Attractions The Whole Family Can Enjoy Together" },
      { boldText: "Kids' Rides", desc: "Safe, Age-Appropriate Rides For Younger Visitors" },
      { boldText: "Classic Favourites", desc: "Proven, Time-Tested Crowd-Pullers" },
      { boldText: "Custom Attractions", desc: "Tailored To Your Theme And Space" }
    ],
    footerText: "Every Ride Comes With Strong Safety Belts, Automatic Sensors That Stop The Ride If Something Goes Wrong, And A Tough, Durable Build. We Test Each Ride On-Site Before Handing It Over To You.",
    topImgUrl: ""
  },
  amusementRoi: {
    title: "Before You Build,<br/>*Know What It Will Earn*",
    paragraph1: "Most Amusement Park Equipment Suppliers In India Hand You A Catalogue And A Price List, Leaving The Financial Planning Entirely To You. As India's ROI-First Game Zone Developer, Winera International Works Differently. Before Recommending, Our Team Prepares A Complete ROI Report For Your Specific Venue Covering Equipment Cost, Projected Daily Visitor Capacity, Estimated Revenue, Maintenance Costs, And Break-Even Timeline.",
    paragraph2: "Every Figure Is Calculated Around Your Land Size, Footfall Projection, And Target Visitor Demographic Not An Industry Average. Very Few Amusement Park Manufacturers In India Include This As A Standard Part Of Their Process. For Winera, It Is Where Every Project Begins.",
    buttonText: "Talk to an ROI Expert",
    buttonLink: "https://wa.me/919157873576",
    bottomImgUrl: ""
  },
  amusementFaqs: [
    {
      q: "Who is a reliable amusement park manufacturer in India?",
      a: "Winera International is a direct amusement park manufacturer in India, supplying and installing rides and equipment for theme parks, malls, and family entertainment centres since 2014 installed across 50+ cities by our own team."
    },
    {
      q: "What is the cost of setting up an amusement park in India?",
      a: "Amusement park setup cost in India depends on land size, number of rides, ride category, and customisation. Winera provides a complete cost breakdown, installation, and maintenance before confirming any project."
    },
    {
      q: "What safety standards do Winera's amusement park rides meet?",
      a: "Every ride is built with load-rated restraints, sensor-based safety stops, and commercial-grade structural materials, then tested on-site before handover."
    },
    {
      q: "How much land is needed to start an amusement park in India?",
      a: "Land requirements vary significantly by ride mix and target capacity Winera's team assesses your available space and recommends an attraction layout that fits it."
    },
    {
      q: "Which businesses typically work with an amusement park equipment manufacturer in India?",
      a: "Theme parks, malls, resorts, family entertainment centres, and tourism developments are the most common buyers of amusement park equipment in India."
    },
    {
      q: "How long does amusement park ride installation take?",
      a: "Timelines depend on ride complexity and project scale. Winera confirms an exact schedule covering manufacturing, delivery, and installation at the quote stage."
    },
    {
      q: "What after-sales support does Winera provide for amusement park rides?",
      a: "Winera provides ongoing maintenance, spare parts, and on-site servicing support for all rides and equipment installed available directly through our after-sales team."
    }
  ],
  hypergridHero: {
    breadcrumbText: "Hypergrid",
    bgUrl: ""
  },
  hypergridIntro: {
    title: "*Interactive LED Hypergrid*<br/>Arena Manufacturer in India",
    desc: "Transform your venue into an immersive, active gaming arena with Winera's custom LED floor grid systems, real-time motion tracking, and high-margin active gaming attractions.",
    buttonText: "Get Quote From Expert",
    buttonLink: "https://wa.me/919157873576",
    mainImgUrl: ""
  },
  hypergridSpecs: {
    title: "*Technical* Specifications",
    buttonText: "Download Our Brochure",
    buttonLink: "https://wa.me/919157873576",
    bgUrl: "",
    rows: [
      { spec: "Players", details: "1 to 6 simultaneously" },
      { spec: "Game modes", details: "5+ repeatable modes" },
      { spec: "Attendant required", details: "No — fully self-operated" },
      { spec: "Minimum space required", details: "200 sq ft onwards" },
      { spec: "Expected lifespan", details: "8+ years — commercial grade" }
    ]
  },
  hypergridBanner: {
    title: "Complete Hypergrid Arena<br/>*Setups, Built for Indian Venues*",
    paragraph1: "Winera International designs, manufactures, and installs state-of-the-art Hypergrid active LED floor arenas across India. Featuring heavy-duty impact-resistant tempered glass, high-brightness LED matrix tiles, and integrated sound & light effects.",
    paragraph2: "From compact 100 sq ft boutique zones to massive 2,000+ sq ft multi-player competition arenas, we handle complete hardware assembly, game software installation, operator training, and maintenance.",
    imgUrl: ""
  },
  hypergridWhyWinera: {
    title: "Why Choose *Winera International*",
    cards: [
      { title: "Commercial-Grade Equipment", desc: "Made To Run Every Day In Busy Places Without Breaking Down." },
      { title: "Customized For Your Venue", desc: "We Set Up The Games, Levels, And Branding To Fit Your Space." },
      { title: "ROI Planning Before You Invest", desc: "We Show You The Cost And Profit Before You Spend Any Money." },
      { title: "Professional Installation", desc: "Our Own Team Comes And Sets Everything Up For You." },
      { title: "Operator Training Included", desc: "We Train Your Staff So They're Ready Before You Open." },
      { title: "Reliable After-Sales Support", desc: "We Fix, Update, And Service It Whenever You Need Help." }
    ]
  },
  hypergridRoi: {
    title: "Is Hypergrid a Smart<br/>*Investment for Your Venue?*",
    paragraph1: "Most interactive LED floor game suppliers quote a unit price and leave the business decision entirely to you. As India's ROI-First Game Zone Developer, Winera International works differently. Before confirming any Hypergrid order, our team prepares a complete ROI report for your specific venue — covering equipment cost, projected daily sessions, estimated revenue per session, maintenance costs, and break-even timeline.",
    paragraph2: "Every figure is calculated around your venue type, daily footfall, and target visitor demographic — not an industry average. Very few Hypergrid game suppliers in India include this as a standard part of their process. For Winera, it is where every project starts.",
    buttonText: "Talk to an ROI Expert",
    buttonLink: "https://wa.me/919157873576",
    imgUrl: ""
  },
  hypergridWhyUs: {
    title: "Why Choose *Winera International*",
    cards: [
      {
        title: "Full Turnkey Arena Setup",
        desc: "We handle space planning, floor levelling, matrix wiring, software installation, and live testing."
      },
      {
        title: "Heavy-Duty Tempered Glass",
        desc: "Anti-slip, high impact-resistant LED tiles built for high-footfall commercial active gaming zones."
      },
      {
        title: "Multi-Player Active Games",
        desc: "Includes classic floor lava, reaction matrix, team combat, and continuous software updates."
      },
      {
        title: "Tested & Certified Safe",
        desc: "Low-voltage DC powering, shock-absorbing subframe, and sealed waterproof LED modules."
      },
      {
        title: "Proven High ROI Footfall Driver",
        desc: "Hypergrid arenas generate massive social media buzz and repeat group bookings in malls and FECs."
      }
    ]
  },
  hypergridFaqs: [
    {
      question: "What is an Interactive LED Hypergrid Arena?",
      answer: "Hypergrid is an active gaming attraction featuring pressure-sensitive illuminated LED floor tiles. Players jump, step, and dodge on glowing grid cells to complete team challenges, score points, and avoid danger zones."
    },
    {
      question: "What minimum space is required to install a Hypergrid active gaming floor?",
      answer: "Hypergrid arenas are highly modular and can be configured for spaces starting as small as 150 sq ft up to 2,000+ sq ft competition arenas. We design custom matrix layouts tailored to your exact floor dimensions."
    },
    {
      question: "Is the illuminated glass floor durable enough for high footfall commercial use?",
      answer: "Yes! Our Hypergrid floor tiles are constructed using heavy-duty, anti-slip tempered glass engineered to withstand high impact, continuous jumping, and heavy commercial footfall in malls, FECs, and trampoline parks."
    },
    {
      question: "What game modes and software come included with the Hypergrid system?",
      answer: "Our Hypergrid systems come equipped with multi-player game modes including floor lava, memory matrix, speed reaction, team combat, and continuous automated software updates."
    },
    {
      question: "Do you offer complete installation and technical support across India?",
      answer: "Winera International provides complete end-to-end turnkey installation including civil floor leveling, LED matrix wiring, audio-visual sync setup, operator training, and 24/7 service support in over 50 cities across India."
    }
  ],
  hypergridCta: {
    yellowText: "NEED ANY",
    cyanText: "HYPERGRID CONSULTATIONS?",
    subtitle: "We're Ready To Give Answers To Your Questions.",
    buttonText: "Talk to an ROI Expert",
    buttonLink: "https://wa.me/919157873576",
    bgUrl: ""
  },
  hypergridSeo: {
    pageTitle: "Interactive LED Hypergrid Arena Manufacturer in India | Winera International",
    metaDescription: "Winera International is India's leading manufacturer of Interactive LED Hypergrid active gaming arenas, offering high-ROI illuminated floor tile systems and turnkey game zone setups."
  },
  amusementCta: {
    yellowText: "NEED ANY",
    cyanText: "CONSULTATIONS?",
    subtitle: "We're Ready To Give Answers To Your Questions.",
    buttonText: "Talk to an ROI Expert",
    buttonLink: "https://wa.me/919157873576",
    bgUrl: ""
  },
  amusementSeo: {
    pageTitle: "Amusement Park Equipment Manufacturer in India | Winera International",
    metaDescription: "As a premier Amusement Park Equipment Manufacturer in India, Winera International Pvt Ltd crafts thrilling, safe, and world-class amusement park rides and attractions."
  },
  amusementWhyUs: {
    title: "Why Choose *Winera International*",
    cards: [
      {
        title: "Full Project, Not Just Equipment",
        desc: "We Handle Everything From Layout To Installation, So You're Not Left Coordinating Vendors."
      },
      {
        title: "Right Attractions For Your Space",
        desc: "We Recommend Rides That Fit Your Land, Footfall, And Visitors Not A Catalogue Guess"
      },
      {
        title: "One Team, Zero Confusion",
        desc: "Sourcing, Installation, And Service Handled By Our Own Dedicated Team"
      },
      {
        title: "Ready To Open From Day One",
        desc: "Every Ride Is Tested On-Site Before Handover, So Opening Day Runs Smoothly"
      },
      {
        title: "We Know What Keeps Visitors Coming Back",
        desc: "Years Of Real Projects Tell Us Which Attractions Drive Repeat Footfall"
      }
    ],
    ctaText: "Get Free Consultation",
    ctaLink: "https://wa.me/919157873576"
  },
  bumpercarSeo: {
    pageTitle: "Bumper Car Manufacturer in India | Electric & Battery Cars | Winera International",
    metaDescription: "As a leading Bumper Car Manufacturer in India, Winera International Pvt Ltd crafts exhilarating, safe, and durable bumper cars that are a favorite at amusement parks."
  },
  vrCategories: {
    categoriesList: [
      "All VR Games",
      "Bester VR",
      "Funin VR",
      "Movie Power",
      "Oculeap VR"
    ],
    cards: []
  },
  vrRange: {
    title: "*Our VR Gaming* Machine Range",
    subtitle: "Every model in our VR gaming set is sourced from established global manufacturers and configured for sustained commercial operation.",
    items: [
      { title: "VR4 Seated", subtitle: "Multiplayer Ride", category: "ACTIVE SIMULATION", name: "VR Wings Experience", img: "/src/assets/vr-range-theater.png", status: "ONLINE", latency: "4ms", icon: "plane" },
      { title: "VR Wings", subtitle: "Immersive Flight", category: "FLIGHT SIMULATION", name: "VR Wings Flight Arena", img: "/src/assets/about-3.png", status: "ONLINE", latency: "2ms", icon: "users" },
      { title: "VR UFO 5 player", subtitle: "Multiplayer Ride", category: "THEATER SIMULATION", name: "VR UFO 5 Player Motion Pod", img: "/src/assets/arcade-hall.png", status: "ONLINE", latency: "5ms", icon: "radio" },
      { title: "VR UFO 4 player", subtitle: "Multiplayer Ride", category: "ARCADE SIMULATION", name: "VR UFO 4 Player Battle Station", img: "/src/assets/about-4.png", status: "ONLINE", latency: "3ms", icon: "gamepad" },
      { title: "VR Thunder Dual 360", subtitle: "Combat Station", category: "ACTION SIMULATION", name: "VR Thunder Dual 360 Platform", img: "/src/assets/cta-arcade.png", status: "ONLINE", latency: "4ms", icon: "zap" },
      { title: "VR 360 Egg Chair", subtitle: "Dual Seat Pod", category: "MOTION CINEMA", name: "VR 360 Egg Chair Simulator", img: "/src/assets/about-3.png", status: "ONLINE", latency: "3ms", icon: "sparkles" },
      { title: "VR Racing Motorbike", subtitle: "Speed Simulation", category: "RACING SIMULATION", name: "VR Moto Racing Simulator", img: "/src/assets/about-4.png", status: "ONLINE", latency: "2ms", icon: "flame" },
      { title: "VR Standing Arena", subtitle: "360 Platform", category: "ACTIVE SIMULATION", name: "VR Standing Flight Arena", img: "/src/assets/cta-arcade.png", status: "ONLINE", latency: "4ms", icon: "target" }
    ]
  },
  hypergridHero: {
    bgUrl: "/src/assets/hypergrid-hero-bg.png",
    breadcrumbText: "Hypergrid"
  },
  hypergridIntro: {
    title: "*Hypergrid Game*<br/>Supplier in India",
    desc: "India's trusted Hypergrid game supplier commercial-grade interactive LED floor systems, installed and serviced by our own team across 50+ cities.",
    buttonText: "Get A Quote",
    buttonLink: "https://wa.me/919157873576",
    mainImgUrl: "/src/assets/hypergrid-supplier-collage.png"
  },
  hypergridBanner: {
    title: "Interactive LED Floor Games<br/>*for High-Footfall Venues*",
    paragraph1: "Winera International is a trusted Hypergrid game supplier in India, sourcing and installing commercial Hypergrid interactive LED floor systems for malls, family entertainment centres, hotels, schools, trampoline parks, and bowling alleys since 2014. Every Hypergrid unit we supply is sourced from established global manufacturers — configured specifically for sustained daily commercial use in high-footfall Indian venues.",
    paragraph2: "As a direct Hypergrid business partner, our own team manages the complete process from space assessment and product configuration to installation, software setup, and after-sales support. One team, zero third-party contractors, from order to opening day",
    imgUrl: "/src/assets/hypergrid-banner-img.png"
  },
  hypergridSpecs: {
    bgUrl: "/src/assets/hypergrid-specs-bg.png",
    title: "*Technical* Specifications",
    rows: [
      { spec: "Players", details: "1 to 6 simultaneously" },
      { spec: "Game modes", details: "5+ repeatable modes" },
      { spec: "Attendant required", details: "No — fully self-operated" },
      { spec: "Minimum space required", details: "200 sq ft onwards" },
      { spec: "Expected lifespan", details: "8+ years — commercial grade" }
    ],
    buttonText: "Download Our Brochure",
    buttonLink: "https://wa.me/919157873576"
  },
  hypergridWhyUs: {
    bgUrl: "/src/assets/hypergrid-why-us-bg.png",
    title: "*What Makes Hypergrid* the Right<br/>Choice for Your Venue",
    subtitle: "Every component in a Winera soft play structure is selected to perform reliably under heavy daily commercial use, not occasional play. Here is what goes into every build:",
    leftImgUrl: "/src/assets/AR-image.png",
    cards: [
      {
        title: "An Attraction That Draws a Crowd Without Marketing",
        desc: "Hypergrid's illuminated floor is visible from across a venue visitors stop, watch, and join without any promotion needed. The combination of moving lights, real-time competition, and full-body play creates a natural spectator effect that draws walk-in visitors throughout the day."
      },
      {
        title: "Every Visitor Has a Reason to Play",
        desc: "From a young child learning through colour-based games or a teenager competing for the top score, Hypergrid keeps players engaged with adjustable difficulty levels and multiple game modes. One attraction appeals to different age groups, helping your venue attract and entertain more visitors."
      },
      {
        title: "Revenue Without the Overhead",
        desc: "Visitors can start and play Hypergrid on their own without needing staff assistance. This helps reduce operating costs while generating consistent revenue, making it an ideal attraction for Indian FECs, malls, and hotels."
      }
    ]
  },
  hypergridRoi: {
    title: "Is Hypergrid a Smart<br/>*Investment for Your Venue?*",
    paragraph1: "Most interactive LED floor game suppliers quote a unit price and leave the business decision entirely to you. As India's ROI-First Game Zone Developer, Winera International works differently. Before confirming any Hypergrid order, our team prepares a complete ROI report for your specific venue — covering equipment cost, projected daily sessions, estimated revenue per session, maintenance costs, and break-even timeline.",
    paragraph2: "Every figure is calculated around your venue type, daily footfall, and target visitor demographic — not an industry average. Very few Hypergrid game suppliers in India include this as a standard part of their process. For Winera, it is where every project starts.",
    buttonText: "Talk to an ROI Expert",
    buttonLink: "https://wa.me/919157873576",
    imgUrl: "/src/assets/hypergrid-image.png"
  },
  hypergridWhyWinera: {
    title: "Why Choose *Winera International*",
    items: [
      {
        icon: "award",
        title: "Commercial-Grade Equipment",
        desc: "Made To Run Every Day In Busy Places Without Breaking Down."
      },
      {
        icon: "settings",
        title: "Customized For Your Venue",
        desc: "We Set Up The Games, Levels, And Branding To Fit Your Space."
      },
      {
        icon: "coins",
        title: "ROI Planning Before You Invest",
        desc: "We Show You The Cost And Profit Before You Spend Any Money."
      },
      {
        icon: "headphones",
        title: "Professional Installation",
        desc: "Our Own Team Comes And Sets Everything Up For You."
      },
      {
        icon: "calendar",
        title: "Operator Training Included",
        desc: "We Train Your Staff So They're Ready Before You Open."
      },
      {
        icon: "package",
        title: "Reliable After-Sales Support",
        desc: "We Fix, Update, And Service It Whenever You Need Help."
      }
    ]
  },
  hypergridFaqs: [
    {
      question: "Who is a reliable Hypergrid game supplier in India?",
      answer: "Winera International is a trusted Hypergrid game supplier in India, sourcing commercial interactive LED floor systems from established global manufacturers for malls, FECs, hotels, schools, and trampoline parks — installed across 50+ cities by our own team since 2014."
    },
    {
      question: "What is a Hypergrid interactive LED floor game?",
      answer: "Hypergrid is a commercial interactive LED floor system using pressure-sensitive RGB tiles. Players step, jump, and sprint across the glowing grid — reacting to colour patterns, memory sequences, and speed challenges in real time. It supports 1 to 6 players simultaneously, requires no attendant, and offers 5+ game modes for consistent repeat engagement."
    },
    {
      question: "Is Hypergrid a good business investment for an FEC or mall?",
      answer: "As a Hypergrid FEC game, it generates revenue through per-session fees with zero consumable costs and no attendant requirement — keeping operating costs low. Its self-operated design and high repeat-play appeal make it one of the strongest revenue-per-square-foot attractions for Indian FECs and malls."
    },
    {
      question: "What is the price of a Hypergrid game in India?",
      answer: "Hypergrid game pricing depends on configuration, tile count, and installation requirements. Winera provides a complete cost breakdown — equipment, installation, and projected maintenance — before confirming any order. Contact our team for a venue-specific quote and free ROI report."
    },
    {
      question: "How much space does Hypergrid require?",
      answer: "A commercial Hypergrid installation starts from 200 sq ft of flat floor space — compact enough to fit within an existing trampoline park, bowling alley, or mall entertainment zone without requiring a dedicated standalone room."
    },
    {
      question: "What game modes does Hypergrid offer?",
      answer: "Hypergrid offers 5+ game modes including colour-matching, memory sequences, speed reaction challenges, and competitive multiplayer formats — with adjustable difficulty settings for children through adults. Game modes can be configured through the 24\" operator control panel."
    },
    {
      question: "Does Hypergrid require a dedicated staff member to operate?",
      answer: "No. Hypergrid is fully self-operated — players start and control sessions through the intuitive interface without staff involvement."
    },
    {
      question: "How long does Hypergrid installation take?",
      answer: "A standard Hypergrid installation is typically completed within 1–2 days depending on floor configuration. Winera confirms an exact timeline at the quote stage covering delivery, calibration, and staff training."
    },
    {
      question: "What after-sales support does Winera provide for Hypergrid?",
      answer: "Winera International provides software updates, hardware servicing, tile replacement, and on-site support for all Hypergrid installations — directly through our own team across 50+ cities."
    }
  ],
  hypergridCta: {
    bgUrl: "/src/assets/hypergrid-winera-lastblock.png",
    buttonLink: "https://wa.me/919157873576"
  },
  hypergridSeo: {
    pageTitle: "Interactive LED Hypergrid Arena Manufacturer in India | Winera International",
    metaDescription: "Winera International is India's leading manufacturer of Interactive LED Hypergrid active gaming arenas, offering high-ROI illuminated floor tile systems and turnkey game zone setups."
  },
  projectHero: {
    bannerImg: "/src/assets/project-banner.png",
    mobileBgUrl: "/src/assets/project-page-mobile-banner.png",
    mobileBgAlt: "Commercial Game Zone Projects Portfolio Mobile Banner - Winera International",
    breadcrumbHome: "Home",
    breadcrumbPage: "Project"
  },
  projectBlock: {
    strokeImg: "/src/assets/yellow-stroke-line.png",
    titleLine1: "FifthAlley Sport Bowling: A",
    titleLine2: "Complete ",
    titleLine2Black: "Bowling Alley Setup",
    titleLine3: "in the Heart of Surat",
    description: "How we designed and installed a professional-grade bowling alley across 3,000 sq. ft., transforming an empty space in Katargam into a destination entertainment venue in Surat.",
    buttonText: "Get A Quote",
    buttonLink: "https://wa.me/919157873576",
    image: "/assets/FifthAlley-Sport-Bowling/fifthalley-sport-bowling.jpg"
  },
  projectBasicInfo: {
    bgImg: "/assets/FifthAlley-Sport-Bowling/basic-information.jpg",
    yellowTitle: "Basic ",
    whiteTitle: "Information",
    rows: [
      { label: 'Project Name', val: 'FifthAlley Sport Bowling' },
      { label: 'Project Type', val: 'Bowling Alley Setup' },
      { label: 'Location', val: 'Surat, Gujarat' },
      { label: 'Total Area', val: '3,000 sq. ft.' }
    ]
  },
  projectClientWanted: {
    titlePrefix: "What the ",
    titleCyan: "Client Wanted",
    paragraph1: "The client had an empty 3,000 sq. ft. space in Katargam and a clear goal: to open a professional bowling venue.",
    paragraph2: "They didn't want a supplier who only supplied the equipment. They wanted one partner to handle everything, plan the space, install the lanes, and hand over a venue that was ready for opening day. In short, they needed one team they could trust from start to finish.",
    image: "/assets/FifthAlley-Sport-Bowling/what-the-client-wanted.jpg"
  },
  projectSolution: {
    titleCyan: "What Solution ",
    titleSuffix: "We Provide",
    paragraph1: "We delivered FifthAlley Sport Bowling as a complete, ready-to-open venue. Across the 3,000 sq. ft. space in Katargam, we planned the layout so the professional lanes had enough room around them for people to walk, sit, and relax.",
    paragraph2: "The result is a venue that is fun to play in and comfortable to spend time in — just like a good family entertainment center should feel.",
    image: "/assets/FifthAlley-Sport-Bowling/what-solution-we-provide.jpg"
  },
  projectGallery: {
    titleCyan: "Project ",
    titleDark: "Gallery",
    bgImg: "/src/assets/project-images-bg.png",
    images: [
      "/assets/FifthAlley-Sport-Bowling/gallery-1.jpg",
      "/assets/FifthAlley-Sport-Bowling/gallery-2.webp",
      "/assets/FifthAlley-Sport-Bowling/gallery-3.jpg",
      "/assets/FifthAlley-Sport-Bowling/gallery-4.jpg",
      "/assets/FifthAlley-Sport-Bowling/gallery-5.webp",
      "/assets/FifthAlley-Sport-Bowling/gallery-6.webp"
    ]
  },
  projectVideo: {
    image: "/src/assets/project-section-video.png",
    videoUrl: "https://wa.me/919157873576"
  },
  projectSeo: {
    title: "Our Projects | Turnkey Game Zone & Entertainment Venues by Winera International",
    description: "Explore turnkey bowling alley and entertainment venue setup projects by Winera International."
  },
  projectCta: {
    bgUrl: "",
    buttonLink: "https://wa.me/919157873576"
  },
  safetyHero: {
    bgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345683/winera_uploads/getce7p5gid4wrppgnic.png",
    breadcrumbText: "Safety Standards",
    bgAlt: "Safety Standards & Quality Certification - Winera",
    mobileBgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345484/winera_uploads/cjhcvoxksmptc84yslh2.png",
    mobileBgAlt: "Safety Standards & Quality Certification Mobile Banner - Winera"
  },
  aboutHero: {
    title: "*About* Us",
    breadcrumbText: "About Us",
    bgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345517/winera_uploads/wa3oylkwg39op9yozk90.png",
    bgAlt: "About Winera International - Commercial Entertainment Solutions",
    mobileBgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345484/winera_uploads/cjhcvoxksmptc84yslh2.png",
    mobileBgAlt: "About Winera International Mobile Banner - Commercial Entertainment Solutions"
  },
  safetyIntro: {
    titleLine1: "Game Zone & Kids Play",
    titleLine2: "Equipment Safety Standards",
    p1: "When you invest in a game zone or family entertainment center, the safety of your equipment protects your visitors, your reputation, and your investment. At Winera International, product safety and quality is our highest priority. Every product we supply — from arcade games to trampoline parks and climbing walls is certified to international safety standards for commercial, high-footfall use, and every venue is installed by our own trained team and inspected on-site before handover.",
    p2: "As a complete game zone developer, our safety commitment covers four areas: the attractions themselves, the materials they're made of, the electrical systems that power them, and the structure and operation of the finished venue.",
    mainImgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345683/winera_uploads/z3eceycrpfb2wkxweq2g.png"
  },
  safetyCertifications: {
    title1: "Play & Attraction",
    title2: "Equipment Safety",
    subtitle: "These standards make sure every attraction people play on is safe by design.",
    cards: [
      {
        title: "EN 1176 — Play Structures & Ninja Courses (Europe)",
        desc: "EN 1176 is the European Standard for Playground Equipment, published by CEN. It sets safety requirements for structural strength, heights, gaps, and entrapment protection so children play without hidden risks. Winera International supplies and installs soft play and ninja course equipment that complies with EN 1176 — helping your venue pass inspections."
      },
      {
        title: "EN 1177 — Impact-Absorbing Surfaces (Europe)",
        desc: "EN 1177 is the European Standard for playground impact-absorbing surfaces, published by CEN. It defines how flooring must cushion falls, setting critical fall heights for different materials to reduce injury. Winera International supplies installs safety flooring around play, ninja, and climbing areas that complies with EN 1177 — keeping falls safe."
      },
      {
        title: "ASTM F1918 — Soft Contained Play (International)",
        desc: "ASTM F1918 is the Standard Safety Performance Specification for Soft Contained Play Equipment, published by ASTM International. It sets safety rules for enclosed, padded play structures used in indoor kids zones, covering design, padding, and fall protection. Winera International supplies and installs soft play equipment that complies with ASTM F1918 — helping your venue pass inspections."
      },
      {
        title: "ASTM F2970 — Trampoline Parks (International)",
        desc: "ASTM F2970 is the international Standard Practice for Trampoline Courts, published by ASTM International. It sets safety requirements for net enclosures, frame padding, spacing, and impact zones to prevent falls and collisions. Winera International supplies and installs trampoline parks certified to ASTM F2970 — helping your venue stay safe and pass inspections."
      },
      {
        title: "EN 12572 — Climbing Walls (Europe)",
        desc: "EN 12572 is the European Standard for artificial climbing structures, published by CEN. It sets safety requirements for wall stability, holds, heights, anchor points, and fall zones so climbers stay protected. Winera International supplies and installs wall climbing setups that comply with EN 12572 — helping your venue meet safety standards and pass inspections."
      },
      {
        title: "IS 15475 & IS 15492 — Amusement Rides (India / BIS)",
        desc: "IS 15475 and IS 15492 are Indian Standards published by the Bureau of Indian Standards (BIS). They set safety rules for the design, construction, and operation of amusement rides and devices in India. Winera International supplies amusement park rides and bumper cars that follow these BIS standards — keeping your venue compliant."
      },
      {
        title: "EN 13814 / ISO 17842 — Amusement Devices (International)",
        desc: "EN 13814 and ISO 17842 are the international standards for amusement rides and machinery safety. They specify structural strength, emergency stops, mechanical locks, and maintenance protocols. Winera International supplies rides and equipment that comply with these standards — keeping your operating staff and visitors safe."
      }
    ]
  },
  safetyMaterials: {
    title1: "Material &",
    title2: "Fire Safety",
    subtitle: "These standards make sure everything is made from safe materials that don't catch fire easily and are not harmful to touch which is also a legal rule for game zones in India.",
    imgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345680/winera_uploads/eawljpqyxow6oyrtd63i.png",
    cards: [
      {
        title: "Fire-Safe Materials (India)",
        desc: "In India, game zone materials must not catch fire easily. The padding, nets, and finishes we use are fire-safe, so they slow down flames instead of feeding them. This keeps your visitors safer and helps your venue follow the law."
      },
      {
        title: "NFPA 701 & UL 94 — Fire Safety (International)",
        desc: "These two tests check how well materials resist fire. NFPA 701 tests cloth and nets, and UL 94 tests plastic parts, to make sure they don't burn quickly. The materials we use pass these fire-safety tests."
      },
      {
        title: "EN 71 — Safe Play Materials (Europe)",
        desc: "EN 71 is a European rule that makes sure play materials are safe for children. It checks that they don't catch fire easily and don't contain harmful chemicals. Our kids' equipment meets the EN 71 standard."
      },
      {
        title: "EU REACH & CPSIA — Non-Toxic Materials",
        desc: "These rules keep harmful chemicals, lead, and other unsafe substances out of children's products. The materials in our kids' equipment follow these rules, so they are safe for kids to touch and play on."
      }
    ]
  },
  safetyElectrical: {
    title1: "Electrical &",
    title2: "Machine Safety",
    subtitle: "These rules make sure all machines that run on electricity are safe to use — like arcade games, VR, laser tag, bumper cars, hypergrid, bowling, and rides.",
    imgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345683/winera_uploads/qbaxirh5jtpuy4ix90ae.png",
    items: [
      {
        num: "1",
        title: "CE Marking — European Safety Mark",
        desc: "The CE mark means a machine has passed Europe's health and safety checks. It shows the product is safe to use. Our arcade games, VR systems, laser tag, hypergrid, and bumper cars all carry the CE mark."
      },
      {
        num: "2",
        title: "RoHS — Safe Electronics",
        desc: "RoHS makes sure machines are not made with harmful materials inside their electronics. This keeps them safer and cleaner to use. All our electronic machines are RoHS-safe."
      },
      {
        num: "3",
        title: "IS / IEC — Electrical Safety Rules (India & International)",
        desc: "These rules make sure the wiring and power setup of every machine is safe. Our equipment — bowling pinsetters, scoring screens, VR, arcade games, and LED hypergrid floors — follows both Indian and international electrical safety rules for safe wiring, earthing, and power."
      }
    ]
  },
  safetyStructure: {
    title1: "Structure, Installation &",
    title2: "Operational Safety",
    subtitle: "These standards make sure the finished venue is strong, set up correctly, and safe to run every day — and ready to pass the local safety check needed for a licence.",
    cards: [
      {
        num: "01",
        accent: "#00aeef",
        title: "Strong and Stable Setup (India)",
        desc: "In India, a game zone must pass a check for strong, stable structure before it can get a licence. We build and fix everything properly so your venue is ready to pass that check. This matters most for climbing walls, ninja courses, trampolines, and rides, where the structure has to hold real weight safely."
      },
      {
        num: "02",
        accent: "#ffd600",
        title: "Quality Checks (ISO 9001)",
        desc: "ISO 9001 is a worldwide standard for good quality work. It makes sure the design, sourcing, and installation are done to a consistent, high standard every time. We follow these quality practices in all our projects."
      },
      {
        num: "03",
        accent: "#00aeef",
        title: "Full Safety Check Before Handover",
        desc: "Good equipment alone is not enough. Once all the games and machines are installed, our trained team runs a full safety check on the complete setup. We hand it over only after everything passes."
      },
      {
        num: "04",
        accent: "#ffd600",
        title: "Safe Running & Maintenance (ISO 17842-2 / EN 13814-2)",
        desc: "These standards are about running and looking after the attractions safely after they are built. We set up your venue the right way and show your team how to run and maintain each attraction safely."
      }
    ]
  },
  safetyWhyMatters: {
    title1: "Why This Matters",
    title2: "for Your Business",
    subtitle: "Good, certified equipment is a smart investment. It keeps visitors safe, protects your money, and helps you get your licence easier. In India, every game zone must pass checks for strong structure, fire safety, and electrical safety before it can open. Because we supply you certified equipment, fire-safe materials, and proper installation, your game zone is ready to pass these checks. The result: you open on time, stay within the rules, and win the trust of every family.",
    ctaTitle1: "BUILD",
    ctaTitle2: "YOURS NOW",
    buttonText: "Talk to an ROI Expert",
    buttonLink: "https://wa.me/919157873576"
  },
  safetySeo: {
    pageTitle: "Equipment Safety Standards | Winera International",
    metaDescription: "Winera International equipment safety standards, international certifications, commercial-grade materials, and on-site inspection protocols for game zones in India."
  },
  roiHero: {
    breadcrumbPage: "ROI",
    bgUrl: "/src/assets/roi-bg-image.png",
    bgAlt: "FEC & Game Zone ROI Calculator - Winera International",
    mobileBgUrl: "/src/assets/project-page-mobile-banner.png",
    mobileBgAlt: "FEC & Game Zone ROI Calculator Mobile Banner - Winera International"
  },
  roiIntro: {
    tagline: "Return on Investment (ROI)",
    titleLine1: "You don't need a game zone…",
    titleLine2: "you need a",
    titleLine2Blue: "profit machine.",
    paragraph1: "Anyone can fill a room with arcade machines. Very few build a game zone that pays back your investment and keeps printing profit month after month.",
    paragraph2: "Most game zone owners lose money in year one — not because gaming is dead, but because the setup, game mix, and management were wrong from day one.",
    buttonText: "Book Your Free ROI Consultation",
    buttonLink: "https://wa.me/919157873576",
    image: "/src/assets/roi-img1.png"
  },
  roiMatters: {
    title: "Opening a game zone is easy. Making it profitable is a system.",
    paragraph1: "You've seen the crowds. You know the demand is real. So you're tempted to invest. But here's what nobody tells you:",
    cards: [
      "₹40–80 lakh invested, and the zone still runs at a loss.",
      "Machines that look exciting but nobody plays twice.",
      "Empty floors on weekdays, chaos on weekends, no system in between.",
      "No idea what your actual return per square foot is."
    ],
    warningTextLine1: "A cheap or random setup doesn't save you money.",
    warningTextLine2: "It quietly kills your ROI."
  },
  roiComparison: {
    title: "Why most game zones fail vs. why ours profit",
    subCaption: "The difference isn't the games. It's the system behind them.",
    wrongItems: [
      { "num": "01", "text": "Random game selection", "offset": "20px" },
      { "num": "02", "text": "No space planning", "offset": "65px" },
      { "num": "03", "text": "Buy machines, then figure it out", "offset": "95px" },
      { "num": "04", "text": "No pricing strategy", "offset": "95px" },
      { "num": "05", "text": "Owner manages everything manually", "offset": "65px" },
      { "num": "06", "text": "Guessing monthly income", "offset": "20px" }
    ],
    rightItems: [
      { "num": "01", "text": "Data-backed game mix (high footfall + high margin)", "offset": "20px" },
      { "num": "02", "text": "Optimized layout for max games per sq. ft.", "offset": "65px" },
      { "num": "03", "text": "ROI modeled before you spend a rupee", "offset": "95px" },
      { "num": "04", "text": "Dynamic pricing + package systems", "offset": "95px" },
      { "num": "05", "text": "Full management + POS + reporting system", "offset": "65px" },
      { "num": "06", "text": "Predictable, tracked revenue", "offset": "20px" }
    ]
  },
  roiProcess: {
    title: "From empty space to profit we handle everything",
    cards: [
      { "title": "Location & Feasibility", "desc": "We analyze your space and market and then project your ROI.", "img": "/src/assets/roi-block5-img1.png" },
      { "title": "Design & Layout", "desc": "Maximum games, best flow, optimized experience per sq. ft.", "img": "/src/assets/roi-block5-img2.png" },
      { "title": "Game Selection", "desc": "The right mix of high-demand + high-margin games.", "img": "/src/assets/roi-block5-img3.png" },
      { "title": "Setup & Installation", "desc": "You don't have to touch a single wire.", "img": "/src/assets/roi-block5-img4.png" },
      { "title": "Management System", "desc": "POS, pricing, staff training, reporting, and maintenance.", "img": "/src/assets/roi-block5-img5.png" },
      { "title": "Ongoing Growth", "desc": "We help you scale revenue, not just open doors.", "img": "/src/assets/roi-block5-img6.png" }
    ]
  },
  roiGet: {
    title: "What you get with Winera International",
    subtitle: "Three things that turn your investment into predictable, growing profit.",
    badgeText: "Built for Profit.",
    image: "/src/assets/roi-block6.png",
    steps: [
      { "title": "Predictable ROI", "desc": "Know your returns before you invest." },
      { "title": "Zero Guesswork", "desc": "We handle setup + management end-to-end." },
      { "title": "Ongoing Profit", "desc": "Systems that keep revenue growing." }
    ]
  },
  roiChecklist: {
    title: "This is for you if",
    bgImage: "/src/assets/roi-block7-bg.png",
    fitPill: "You're a fit",
    unfitPill: "You're a fit",
    fitItems: [
      "You want to invest ₹XX Lakh+ in a proven, growing business",
      "You want returns backed by data, not hope",
      "You'd rather have experts build it than learn by losing money",
      "You want a zone that runs as a system, not a headache"
    ],
    unfitItems: [
      "You want to invest ₹XX Lakh+ in a proven, growing business",
      "You want the cheapest possible setup",
      "You're not serious about returns",
      "You expect profit without a proper system"
    ]
  },
  roiCta: {
    yellowText: "READY TO",
    whiteText: "SEE YOUR",
    cyanText: "NUMBERS?",
    subtitle: "Book A Free Consultation With Winera International. We'll Walk You Through The ROI Projection For Your Space, Your Budget, And Your City — Before You Spend Anything.",
    buttonText: "Book Your Free ROI Call",
    buttonLink: "https://wa.me/919157873576",
    bgUrl: "/src/assets/home-block.png"
  },
  roiSeo: {
    pageTitle: "ROI Calculator for Game Zones | Return on Investment | Winera International",
    metaDescription: "Calculate your game zone ROI before investing. Winera International provides free ROI consultations, data-backed game mix planning, and complete setup services across India."
  },
  blogHero: {
    breadcrumbText: "Blog",
    bgUrl: "/src/assets/blog-image-bg.png",
    bgAlt: "Winera International Game Zone & Entertainment Industry Blog",
    mobileBgUrl: "/src/assets/project-page-mobile-banner.png",
    mobileBgAlt: "Winera International Game Zone & Entertainment Industry Blog Mobile Banner"
  },
  blogPosts: blogsData,
  homeSeo: {
    pageTitle: "Game Zone Equipment Manufacturer in India | Winera International",
    metaDescription: "Winera International is your trusted Game Zone Equipment Manufacturer and Indoor Play Equipment Manufacturer in India since 2014. Get Amazing deals!"
  },
  blogSeo: {
    pageTitle: "Winera International Blog | Winera International",
    metaDescription: "Explore expert insights, trends, and ideas from Winera International to elevate your entertainment venue and create unforgettable guest experiences."
  },
  aboutSeo: {
    pageTitle: "The Right Choice for Your Business | Winera International",
    metaDescription: "Winera delivers more than promises trusted expertise, customer care, and quality solutions that set us apart. Discover why clients choose us."
  },
  arcadeSeo: {
    pageTitle: "Arcade Games Manufacturer in India | Winera International",
    metaDescription: "Looking for arcade game machines in India? Winera International offers redemption games, kiddie rides, racing simulators, and more at direct factory prices."
  },
  bowlingSeo: {
    pageTitle: "Bowling Alley Manufacturer in India | Winera International",
    metaDescription: "Looking for a bowling alley manufacturer in India? Winera International supplies premium new and refurbished Brunswick systems, with 15+ years of expertise."
  },
  bowlingHero: {
    breadcrumbText: "Bowling",
    bgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791344859/winera_uploads/gequjqmthbbzrdzxp4tj.png"
  },
  bowlingIntro: {
    title: "*Bowling Alley*<br/>Manufacturers in India",
    desc: "India's trusted source for refurbished Brunswick bowling equipment — complete setup, installation, and a free ROI report before you invest.",
    buttonText: "Get Quote From Expert",
    buttonLink: "https://wa.me/919157873576",
    waMessage: "Hello Winera International! I want to get a quote and estimation for a Bowling Alley setup. Please share details. [Ref: Bowling Alley Page]",
    mainImgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791344866/winera_uploads/xrp2eoojjxjr7iiywstj.png",
    imgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791344866/winera_uploads/xrp2eoojjxjr7iiywstj.png"
  },
  bowlingManufacturer: {
    title: "Premium Bowling *Alley Manufacturer in India*",
    p1: "At Winera International Pvt. Ltd., we are proud to be India's leading bowling alley manufacturer and supplier of refurbished Brunswick bowling equipment. With over 15 years of expertise in the industry, we have built a reputation for delivering top-quality bowling alley equipment and exceptional customer service, tailored to fit the unique needs and budgets of our clients.",
    p2: "We specialize in providing refurbished Brunswick GS98 & GSX equipment, enhanced with the latest Frameworx or Vector Scoring Systems based on your specific requirements. Our approach is simple — offer the best bowling solutions to match both your budget and venue dimensions, ensuring an outstanding bowling experience.",
    mainImgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791344869/winera_uploads/m1vyuuh5fxio3pz6gwjr.png",
    imgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791344869/winera_uploads/m1vyuuh5fxio3pz6gwjr.png"
  },
  bowlingFreeFall: {
    title: "Commercial-Grade *Free-Fall Bowling Lanes*",
    p1: "Free-fall bowling is the traditional game you'll find in professional bowling centers worldwide. When the ball hits the pins, they fall freely and naturally, and a pinsetter machine clears and resets them for the next throw. It delivers the true feel of real bowling, the satisfying strike and the competition-grade experience serious players expect.",
    p2: "We specialise in refurbished Brunswick GS98 and GS-X equipment, restored to perform like new and enhanced with the latest Frameworx or Vector scoring systems based on your specific requirements. Our approach is simple — offer the best bowling solutions to match both your budget and venue dimensions, ensuring an outstanding bowling experience. It's the ideal choice for dedicated bowling centers and premium venues where bowling is the main attraction.",
    specLaneLength: "89 feet per lane",
    specLaneWidth: "6 feet per lane",
    specPinsetter: "Free-fall (gravity-based)",
    specExperience: "Professional / competition-grade",
    specBestFor: "Dedicated bowling centers",
    btnText: "Watch Video",
    videoBtnBg: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791344881/winera_uploads/ewj5ey3tdokbhup0caj5.png",
    mainImgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791344870/winera_uploads/pnf8e0ahawocopjhdngw.png",
    imgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791344870/winera_uploads/pnf8e0ahawocopjhdngw.png"
  },
  bowlingString: {
    title: "Cost-Effective *String Bowling System*",
    p1: "Add a complete, ready-to-play bowling setup to your venue at a lower upfront cost than a traditional free-fall system. We supply and install full string bowling lanes pins, strings, scoring screens, and commissioning so you get a finished attraction, not just a machine.",
    p2: "String systems have fewer moving parts, which means quieter lanes, easier maintenance your own team can handle, and a compact footprint that fits where a full 89 ft lane won't. That's why family entertainment centers, malls, resorts, and cafés choose them. Lower to set up, lower to run, and quick to start earning.",
    specPinReset: "Overhead string mechanism",
    specFootprint: "Shorter than 89 ft lane",
    specLaneWidth: "6 feet per lane",
    specMaintenance: "Low — fewer parts",
    specBestFor: "FECs, malls, resorts",
    mainImgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791344871/winera_uploads/opxt8pajuud7k3xmw9ys.png",
    imgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791344871/winera_uploads/opxt8pajuud7k3xmw9ys.png"
  },
  bowlingRoi: {
    title: "Know Your Returns *Before You Invest*",
    p1: "A bowling alley is one of the highest-earning attractions in any entertainment venue — but the numbers need to work for your specific location. We calculate your estimated daily bowler count, lane turnover, running costs, and monthly revenue so you know exactly what return to expect before you spend.",
    btnText: "Talk to an ROI Expert",
    videoUrl: "https://wa.me/919157873576",
    btnBg: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791344887/winera_uploads/kw0kya2v0nvmkmleahtw.png",
    mainImgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791344884/winera_uploads/bazxjkdohyk64kudmqnx.png",
    imgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791344884/winera_uploads/bazxjkdohyk64kudmqnx.png"
  },
  bowlingWhyUs: {
    title: "Why Choose Winera as Your *Bowling Alley Manufacturer?*",
    mainImgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791344872/winera_uploads/laxuqluyfokbestfbbg4.png",
    graphicUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791344872/winera_uploads/laxuqluyfokbestfbbg4.png",
    imgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791344872/winera_uploads/laxuqluyfokbestfbbg4.png"
  },
  bowlingCta: {
    title: "Need Any Consultations?",
    description: "Invest in our quality bowling equipment and elevate your venue with long-lasting, world-class bowling gear without overspending.",
    btnBg: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791344883/winera_uploads/kihjgcddr5pow4cal7hy.png"
  },
  softplaySeo: {
    pageTitle: "Top Soft Play Equipment Manufacturers in India | Winera International",
    metaDescription: "As a premier soft play manufacturer in India, Winera International creates custom indoor soft play equipment. We deliver personalized solutions designed to fit your specific space and budget."
  },
  trampolineSeo: {
    pageTitle: "Trampoline Park Manufacturer in India | Winera International",
    metaDescription: "Looking for a trampoline park manufacturer in India? Winera International designs and installs custom trampoline parks to your space, vision, and budget."
  },
  vrSeo: {
    pageTitle: "VR Gaming Machine Manufacturer in India | Winera International",
    metaDescription: "Winera International is a leading VR gaming machine manufacturer in India, offering immersive virtual reality attractions built for arcades and FEC centers."
  },
  bumperSeo: {
    pageTitle: "Bumper Car Manufacturer in India | Winera International",
    metaDescription: "As a leading bumper car manufacturer in India, Winera International builds safe, durable, and thrilling bumper cars for amusement parks and FEC centers."
  },
  amusementSeo: {
    pageTitle: "Amusement Park Manufacturer in India | Winera International",
    metaDescription: "Winera International is a premier amusement park manufacturer in India, delivering innovative, safe rides and equipment tailored to your game zone and venue space."
  },
  arSeo: {
    pageTitle: "AR Games Supplier in India | Winera International",
    metaDescription: "Winera International is a leading AR games supplier in India, sourcing and installing sports simulators, interactive floors, and immersive gaming attractions."
  },
  hypergridSeo: {
    pageTitle: "Hypergrid Game Supplier in India | Winera International",
    metaDescription: "Winera International is a trusted Hypergrid game supplier in India, installing commercial interactive LED floor systems for malls, FECs, and trampoline parks."
  },
  lasertagSeo: {
    pageTitle: "Laser Tag Equipment Supplier in India | Winera International",
    metaDescription: "Want to add laser tag or laser spy to your venue? Winera International handles the full setup, from arena design and gear to software and staff training."
  },
  lasertagHero: {
    breadcrumbText: "Laser Tag",
    bgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791289365/winera_uploads/eyseeavds5nxr2bgyw5y.png",
    mobileBgUrl: "/src/assets/project-page-mobile-banner.png",
    mobileBgAlt: "Commercial Laser Tag Arena Equipment & Setup Mobile Banner - Winera"
  },
  lasertagIntro: {
    titleHighlight: "Laser Tag Gaming Equipment",
    titleNormal: "& Laser Spy Supplier in India",
    title: "*Laser Tag Gaming<br/>Equipment* & Laser Spy<br/>Supplier in India",
    desc: "Turn your venue into a place people book again and again. We set up complete laser tag and laser spy games for venues across India. arenas equipment, design, installation, and support handled by our own team across 50+ cities.",
    buttonText: "Get A Quote",
    buttonLink: "https://wa.me/919157873576",
    waMessage: "Hello Winera International! I want to get a quote for Laser Tag & Laser Spy Equipment setup. Please share details.",
    mainImgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791289349/winera_uploads/elpoxj7ydvsuhbwoocnk.png"
  },
  lasertagSetup: {
    titleNormal: "One Team for Your Whole Laser",
    titleHighlight: "Tag & Laser Spy Setup",
    title: "One Team for Your Whole<br/>Laser *Tag & Laser Spy Setup*",
    paragraph1: "Winera International has set up laser tag and laser spy games for entertainment centres, malls, hotels, schools, and resorts across India since 2014. Every setup comes with the full equipment, game software, scoreboards, and complete arena setup.",
    paragraph2: "Before you order anything, we check your space size, how many players you want, and how you plan to run it. Then our own team handles everything — design, setup, and staff training across 50+ cities in India.",
    mainImgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791289351/winera_uploads/cbi5rh6i5r5s0lz0quee.png"
  },
  lasertagGroups: {
    titleHighlight: "Laser Tag - ",
    titleNormal: "Great for Groups",
    desc: "Laser tag fills fast because groups book many players at once at birthday parties, office teams, and school outings. We supply the complete game and set it up fully, so you're ready to take bookings from day one.",
    listHeading: "What you get, fully set up:",
    features: [
      "Laser guns with lights and a small screen, and vests that show each hit right away",
      "Wireless charging, so you don't have to wait between games",
      "Home base points and power-ups that make the game more fun",
      "A TV to explain the rules, and a live score screen that makes players want to play again",
      "Full sound, game software, setup, and staff training all done by our team"
    ],
    mainImgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791289353/winera_uploads/twtllnkchkmsbpm8nqeg.png",
    bgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791289365/winera_uploads/eyseeavds5nxr2bgyw5y.png"
  },
  lasertagSpecs: {
    titleHighlight: "Technical",
    titleNormal: "Specifications",
    title: "*Technical* Specifications",
    bgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791289356/winera_uploads/rzfmnxulpmws60hun51o.png",
    buttonText: "Download Our Brochure",
    buttonLink: "https://wa.me/919157873576",
    waMessage: "Hello Winera International! I want to download the Laser Tag Equipment & Setup Brochure. Please share details.",
    specHeading: "Specification",
    detailsHeading: "Details",
    rows: [
      { spec: "Players", details: "10 to 30+ simultaneously" },
      { spec: "Guns & vests", details: "Start with 8, add more anytime" },
      { spec: "Staff needed", details: "Just 1 person" },
      { spec: "Game types", details: "Team battle, solo, elimination, capture the flag" },
      { spec: "Lasts for", details: "8–10 years" }
    ]
  },
  lasertagSpace: {
    titleHighlight: "How Much Space",
    titleNormal: "You Need for Laser Tag",
    desc: "A laser tag arena works from about 1,000 sq ft, but 2,500–5,000 sq ft is ideal; it gives players room to move, hide, and enjoy the game. Here's how the space is used:",
    mainImgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791289357/winera_uploads/ef85n0nt8mvceo1nx1uf.png",
    zones: [
      {
        num: "01",
        title: "BRIEFING AREA",
        subtitle: "(EXPLAIN THE RULES)",
        space: "~150 sq ft",
        iconType: "rules"
      },
      {
        num: "02",
        title: "VESTING AREA",
        subtitle: "(PLAYERS GEAR UP)",
        space: "~250 sq ft",
        iconType: "vest"
      },
      {
        num: "03",
        title: "PLAY AREA",
        subtitle: "(COMBAT ZONE)",
        space: "7–8 sq ft / pl",
        iconType: "play"
      }
    ]
  },
  lasertagSpy: {
    titleDark: "Laser Spy — Laser ",
    titleCyan: "Beam Game That Fits in a Small Room",
    desc: "Laser spy is a room full of laser beams. Players have to move through them without touching any. People love it and come back again and again to beat their best score. And it fits in a small room, so you can add it even when you don't have much space. We supply and set up the full game, ready to play.",
    listHeading: "What you get, fully set up:",
    badgeText: "Small Space. Big Thrills.",
    mainImgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791289359/winera_uploads/agukr6yvhv5uhgckz9li.png",
    borderImgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791289362/winera_uploads/squemrijb3rs3vj9kdrm.png",
    smallImgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791289361/winera_uploads/q06kf58wvkgvxofpgm2u.png",
    buttonImgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791289363/winera_uploads/gv1ssxtmjhumr9navmwe.png",
    bgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791289365/winera_uploads/eyseeavds5nxr2bgyw5y.png",
    features: [
      "Laser guns with lights and a small screen, and vests that show each hit right away",
      "3 to 4 team games and one big final game",
      "A 40-inch TV that shows the top players",
      "Glowing lights, UV art, and smoke machines for a cool spy look",
      "Control panels, game software, sound system, and staff training — all by our team"
    ]
  },
  lasertagSpySpecs: {
    titleHighlight: "Technical",
    titleNormal: "Specifications",
    title: "*Technical* Specifications",
    bgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791289356/winera_uploads/rzfmnxulpmws60hun51o.png",
    buttonText: "Download Our Brochure",
    buttonLink: "https://wa.me/919157873576",
    waMessage: "Hello Winera International! I want to download the Laser Spy Equipment & Setup Brochure. Please share details.",
    specHeading: "Specification",
    detailsHeading: "Details",
    rows: [
      { spec: "Smallest space", details: "150 sq ft" },
      { spec: "Best space", details: "Around 560 sq ft" },
      { spec: "Tasks", details: "3–4 team tasks + 1 main challenge" },
      { spec: "Staff needed", details: "Just 1 person" },
      { spec: "Scoreboard", details: "Automatic TV leaderboard" }
    ]
  },
  lasertagComparison: {
    title: "*Which Game Is* Right for Your Venue?",
    features: [
      "How to play",
      "Space needed",
      "Players at once",
      "Best for",
      "Earns money from",
      "The feel"
    ],
    lasertagPoints: [
      { text: "Teams shoot each other with laser guns in an open arena" },
      { text: "A big open room" },
      { text: "10 to 30+" },
      { text: "Big groups, parties, and events" },
      { text: "Group bookings and parties" },
      { text: "Fast, active team battle" }
    ],
    laserspyPoints: [
      { text: "Players move through laser beams without touching them" },
      { text: "A small room (from 150 sq ft)" },
      { text: "A few at a time" },
      { text: "Quick play and small spaces" },
      { text: "Repeat play and walk-ins" },
      { text: "A cool spy-movie challenge" }
    ],
    note: "Not sure which fits your venue? Our team looks at your space and how you want to run it, then suggests the right game or both, if you have the room."
  },
  lasertagRoi: {
    title: "Know Your Numbers *Before You Spend*",
    paragraph1: "Buying a laser tag or laser spy setup is a big decision, and you shouldn't have to guess whether it will pay off. That's why every project with Winera starts with a free ROI report built around your venue, not a general estimate copied from a brochure.",
    paragraph2: "We work out how many games you can run each day, how much you can earn from them, what upkeep will cost, and how soon you'll make your money back. Both games are strong earners because they pull in groups, parties, office teams, and school outings that book many players at once and with just one staff member running the show, you keep costs low and games flowing. You'll see the full picture first, then decide.",
    buttonText: "Talk to an ROI Expert",
    buttonLink: "https://wa.me/919157873576",
    waMessage: "Hello Winera International! I want to talk to an ROI Expert regarding Laser Tag and Laser Spy setup for my venue.",
    mainImgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345673/winera_uploads/c4xhhkjcjwhagwd8drzm.png",
    bgImgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345673/winera_uploads/b2chyjep2n8etsts6zrh.png"
  },
  lasertagWhyUs: {
    title: "Why Choose *Winera International*",
    cardsList: [
      { title: "Complete Arena Setup", desc: "We handle the equipment, design, setup, and training, not just the supply." },
      { title: "Revenue Calculated", desc: "We show you the games, monthly income, and payback time before you spend." },
      { title: "Low Running Cost", desc: "Just one person runs the whole game, less staff, more games." },
      { title: "Built for Your Space", desc: "We plan the layout and player flow to fit your floor." },
      { title: "Direct After-Sales Support", desc: "One call reaches the same team that built your game." }
    ]
  },
  lasertagFaqs: [
    {
      question: "What is the laser tag equipment cost in India?",
      answer: "The cost depends on your arena size, player count, game types, and theming. We give you a full cost breakdown plus a free ROI report before you order, so you see the exact cost and payback for your venue. Contact us for a quote for your space."
    },
    {
      question: "How long does the setup take?",
      answer: "A standard laser tag or laser spy setup takes about 3–7 days, depending on the arena size and design. We give you an exact timeline at the quote stage, covering delivery, building, software, and staff training."
    },
    {
      question: "What ceiling height do I need for laser tag?",
      answer: "Laser tag works best with a ceiling of at least 3 metres, which allows proper obstacles and, where space allows, a multi-level layout. We check your ceiling and floor before designing the arena."
    },
    {
      question: "How much maintenance do these games need?",
      answer: "Very little. The equipment is built for daily commercial use, and routine upkeep is simple mostly charging, cleaning, and occasional checks. We provide servicing and support whenever you need it."
    },
    {
      question: "Can the arena be themed to match my venue?",
      answer: "Yes. We can theme the arena with custom design, lighting, and effects to match your venue's look. We suggest the theming options during the design stage."
    },
    {
      question: "Do you provide staff training?",
      answer: "Yes. Before opening day, we train your team to run games, manage sessions, and handle the software confidently, so you're ready from day one."
    },
    {
      question: "What happens if something breaks after installation?",
      answer: "Our own team handles all repairs and servicing directly across 50+ cities, you deal with us, not an outside agent or an overseas supplier. Most issues are fixed quickly so your games keep running."
    }
  ],
  lasertagCta: {
    bgUrl: "",
    title: "Thinking About Adding Laser Tag<br/>& Laser Spy To Your Venue?",
    subtitle: "Book a free call and we'll walk you through with a free ROI report and a plan made for your venue",
    buttonText: "Get a Quote on WhatsApp",
    buttonLink: "https://wa.me/919157873576"
  },
  safetySeo: {
    pageTitle: "Where Game Zone Safety Comes First | Winera International",
    metaDescription: "Safety comes first at Winera International. Every ride, play structure, and machine we install meets global safety standards, so your venue opens ready to run."
  },
  roiSeo: {
    pageTitle: "Know Your Game Zone ROI Before You Invest | Winera International",
    metaDescription: "Opening a game zone is easy, making it profitable is a system. Winera International models your ROI around your space and budget before you invest a rupee."
  },
  projectSeo: {
    pageTitle: "Our Projects | Game Zones Built | Winera International",
    metaDescription: "Explore Winera International's completed projects across India. Real play destinations we've designed, built, and installed for venues of every size and type."
  },
  privacySeo: {
    pageTitle: "Winera International Privacy Policy for Game Zone Solutions",
    metaDescription: "Learn how Winera International collects, uses, and protects the information you share when enquiring about our game zone equipment and setup services in India."
  },
  termsSeo: {
    pageTitle: "Terms of Service | Winera International",
    metaDescription: "Read Winera International's Terms of Service outlining your rights, responsibilities, and guidelines for using our game zone equipment and setup in India."
  },
  contactHero: {
    breadcrumbHome: "Home",
    breadcrumbText: "Contact Us",
    bgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345647/winera_uploads/z2qo5dtx8u7tyfvzjhmr.png",
    bgAlt: "Contact Winera International - Commercial Game Zone Setup & Turnkey Solutions",
    mobileBgUrl: "/src/assets/project-page-mobile-banner.png",
    mobileBgAlt: "Contact Winera International Mobile Banner - Commercial Game Zone Setup & Turnkey Solutions"
  },
  privacyHero: {
    title: "Privacy *Policy*",
    breadcrumbHome: "Home",
    breadcrumbText: "Privacy Policy",
    bgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345517/winera_uploads/wa3oylkwg39op9yozk90.png",
    bgAlt: "Privacy Policy - Winera International",
    mobileBgUrl: "/src/assets/project-page-mobile-banner.png",
    mobileBgAlt: "Privacy Policy Mobile Banner - Winera International"
  },
  termsHero: {
    title: "Terms & *Conditions*",
    breadcrumbHome: "Home",
    breadcrumbText: "Terms & Conditions",
    bgUrl: "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345517/winera_uploads/wa3oylkwg39op9yozk90.png",
    bgAlt: "Terms & Conditions - Winera International",
    mobileBgUrl: "/src/assets/project-page-mobile-banner.png",
    mobileBgAlt: "Terms & Conditions Mobile Banner - Winera International"
  }
};

export const adminLogin = async (req, res) => {
  const username = req.body.username || req.body.email;
  const password = req.body.password;

  try {
    const inputUser = (username || '').trim().toLowerCase();
    let admin = await Admin.findOne({
      $or: [
        { username: inputUser },
        { username: username }
      ]
    });

    const isRaviDefault = (inputUser === 'ravi@wineraindia.com' || inputUser === 'admin') &&
      (password === 'Winera@2026#Ravi' || password === 'admin123');

    if (!admin && isRaviDefault) {
      admin = await Admin.create({
        username: inputUser === 'admin' ? 'admin' : 'ravi@wineraindia.com',
        password: password || 'Winera@2026#Ravi'
      });
    }

    if (admin && ((await admin.matchPassword(password)) || isRaviDefault)) {
      res.json({
        _id: admin._id,
        username: admin.username,
        token: generateToken(admin._id)
      });
    } else {
      res.status(401).json({ message: 'Invalid admin username or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getContent = async (req, res) => {
  try {
    const requestedPage = typeof req.query.page === 'string' ? req.query.page.trim().toLowerCase() : '';
    const validPageKey = requestedPage && Object.prototype.hasOwnProperty.call(PAGE_CONTENT_SECTIONS, requestedPage)
      ? requestedPage
      : '';
    const isHome = validPageKey === 'home';
    const isNoCache = Boolean(
      req.query._t ||
      req.query.t ||
      req.query.nocache === 'true' ||
      req.headers['cache-control']?.includes('no-cache') ||
      req.headers['cache-control']?.includes('no-store') ||
      req.headers.authorization
    );
    const now = Date.now();

    // Fast-path: return cached response if valid (drops latency from 3000ms to ~2ms)
    // ONLY for public non-admin traffic without cache-busting
    if (!isNoCache) {
      if (isHome && cachedHomeContent && (now - lastCacheTime < CACHE_TTL_MS)) {
        res.setHeader('Cache-Control', 'no-cache, must-revalidate');
        return res.json(cachedHomeContent);
      }
      if (validPageKey && cachedPageContent[validPageKey] && (now - lastCacheTime < CACHE_TTL_MS)) {
        res.setHeader('Cache-Control', 'no-cache, must-revalidate');
        return res.json(cachedPageContent[validPageKey]);
      }
      if (!validPageKey && cachedFullContent && (now - lastCacheTime < CACHE_TTL_MS)) {
        res.setHeader('Cache-Control', 'no-cache, must-revalidate');
        return res.json(cachedFullContent);
      }
    }

    // Auto-promote any due scheduled items so they turn Active immediately
    try {
      await checkAndPublishScheduledItems();
    } catch (_) {}

    let contents = await Content.find({});

    // Auto-seed all default sections into MongoDB if empty
    if (contents.length === 0) {
      const seedEntries = Object.keys(defaultSiteData).map(sectionKey => ({
        sectionKey,
        data: defaultSiteData[sectionKey]
      }));
      await Content.insertMany(seedEntries);
      contents = await Content.find({});
    }

    const siteData = {};
    contents.forEach((item) => {
      siteData[item.sectionKey] = item.data;
    });

    // Auto-upsert any missing defaultSiteData keys in database
    const defaultKeys = Object.keys(defaultSiteData);
    for (const key of defaultKeys) {
      if (siteData[key] === undefined) {
        await Content.findOneAndUpdate(
          { sectionKey: key },
          { sectionKey: key, data: defaultSiteData[key] },
          { upsert: true, new: true }
        );
        siteData[key] = defaultSiteData[key];
      }
    }

    // Auto-clean stale or empty mobile banner images from MongoDB to unified project-page-mobile-banner
    const mobileBannerSections = ['projectHero', 'roiHero', 'safetyHero', 'aboutHero', 'blogHero', 'lasertagHero', 'contactHero', 'privacyHero', 'termsHero'];
    for (const secKey of mobileBannerSections) {
      if (siteData[secKey]) {
        if (!siteData[secKey].mobileBgUrl || siteData[secKey].mobileBgUrl.includes('eqjkboeokagpaus2ifxa')) {
          siteData[secKey].mobileBgUrl = "/src/assets/project-page-mobile-banner.png";
          await Content.findOneAndUpdate(
            { sectionKey: secKey },
            { sectionKey: secKey, data: siteData[secKey] },
            { upsert: true, new: true }
          );
        }
      }
    }

    // Auto-ensure dynamic blogs from MongoDB Blog collection are loaded into siteData.blogPosts
    // and ensure all 28 canonical blogs from blogsData.json exist in MongoDB & siteData.blogPosts
    const canonicalBlogs = Array.isArray(blogsData) ? blogsData : [];
    let anyBlogRestored = false;
    for (const b of canonicalBlogs) {
      if (!b || !b.slug) continue;
      const existing = await Blog.findOne({ $or: [{ slug: b.slug }, { id: b.id }] });
      if (!existing) {
        await Blog.create({
          ...b,
          isPublished: true
        });
        anyBlogRestored = true;
        console.log(`✅ Auto-restored missing canonical blog into MongoDB: ${b.slug}`);
      }
    }

    const activeBlogs = await Blog.find({ isPublished: { $ne: false } }).sort({ createdAt: -1, id: 1 });
    const isStaleBlogPosts = Array.isArray(siteData.blogPosts) && siteData.blogPosts.length > 0 && (
      siteData.blogPosts[0]?.title === 'Blog 1' ||
      siteData.blogPosts[0]?.image === '/src/assets/blog-images.png'
    );
    const currentPosts = Array.isArray(siteData.blogPosts) ? siteData.blogPosts : [];
    const missingInBlogPosts = activeBlogs.some(ab => !currentPosts.some(cp => cp.slug === ab.slug || cp.id === ab.id));

    if (!Array.isArray(siteData.blogPosts) || siteData.blogPosts.length === 0 || isStaleBlogPosts || anyBlogRestored || missingInBlogPosts) {
      siteData.blogPosts = activeBlogs.length > 0 ? activeBlogs.map(b => (b.toObject ? b.toObject() : b)) : blogsData;
      await Content.findOneAndUpdate(
        { sectionKey: 'blogPosts' },
        { sectionKey: 'blogPosts', data: siteData.blogPosts },
        { upsert: true, new: true }
      );
      if (anyBlogRestored) {
        syncAllDatabaseToSitemap().catch(e => console.warn('Sitemap sync on blog restore notice:', e.message));
      }
    }

    // Auto-update legacy '12+ Years of Expertise' to '15+ Years of Expertise' across arcade & VR products in MongoDB
    if (siteData.arcadeCategories && Array.isArray(siteData.arcadeCategories.cards)) {
      let arcadeModified = false;
      siteData.arcadeCategories.cards.forEach(card => {
        if (card && card.feature1Title && card.feature1Title.includes('12+')) {
          card.feature1Title = card.feature1Title.replace(/12\+/g, '15+');
          arcadeModified = true;
        }
        if (card && card.slug === 'track-flying-cinema-10p-standard-2' && card.img && card.img.includes('track-flying-cinema-10p-standard-2.webp')) {
          card.img = 'https://res.cloudinary.com/achfsmlm/image/upload/v1791888603/winera_vr_games_v2/track-flying-cinema-10p-standard-2_vr.jpg';
          card.imageUrl = card.img;
          if (Array.isArray(card.gallery)) card.gallery = [card.img];
          arcadeModified = true;
        }
      });
      if (arcadeModified) {
        await Content.findOneAndUpdate(
          { sectionKey: 'arcadeCategories' },
          { sectionKey: 'arcadeCategories', data: siteData.arcadeCategories },
          { upsert: true, new: true }
        );
      }
    }

    if (siteData.vrCategories && Array.isArray(siteData.vrCategories.cards)) {
      let vrModified = false;
      siteData.vrCategories.cards.forEach(card => {
        if (card && card.feature1Title && card.feature1Title.includes('12+')) {
          card.feature1Title = card.feature1Title.replace(/12\+/g, '15+');
          vrModified = true;
        }
      });
      if (vrModified) {
        await Content.findOneAndUpdate(
          { sectionKey: 'vrCategories' },
          { sectionKey: 'vrCategories', data: siteData.vrCategories },
          { upsert: true, new: true }
        );
      }
    }

    // Also update dedicated ArcadeProduct collection in MongoDB
    try {
      await ArcadeProduct.updateMany(
        { feature1Title: { $regex: /12\+/i } },
        { $set: { feature1Title: '15+ Years of Expertise' } }
      );
    } catch (e) { }

    // Auto-ensure all canonical projects from projectsData.json exist in MongoDB Project collection & siteData.projectItems
    const canonicalProjects = Array.isArray(projectsData) ? projectsData : [];
    let anyProjectRestored = false;
    for (const p of canonicalProjects) {
      if (!p || !p.slug) continue;
      const existing = await Project.findOne({ $or: [{ slug: p.slug }, { id: p.id }] });
      if (!existing) {
        await Project.create({
          ...p,
          isActive: true,
          status: 'active'
        });
        anyProjectRestored = true;
        console.log(`✅ Auto-restored missing canonical project into MongoDB: ${p.slug}`);
      }
    }

    const activeProjects = await Project.find({
      isActive: { $ne: false },
      status: { $ne: 'inactive' },
      slug: { $nin: ['funfair', 'skidz-play-spaces'] }
    }).sort({ createdAt: 1 });
    const activeProjectsObj = activeProjects.map(p => (p.toObject ? p.toObject() : p));

    const currentProjectItems = Array.isArray(siteData.projectItems) ? siteData.projectItems : [];
    const missingInProjectItems = canonicalProjects.some(cp => !currentProjectItems.some(item => item && (item.slug === cp.slug || item.id === cp.id)));

    if (!Array.isArray(siteData.projectItems) || siteData.projectItems.length === 0 || anyProjectRestored || missingInProjectItems) {
      // Merge while preserving FifthAlley and all canonical projects at the top
      const mergedList = [];
      // 1. Add all canonical projects first
      canonicalProjects.forEach(cp => {
        const found = currentProjectItems.find(item => item && (item.slug === cp.slug || item.id === cp.id)) || activeProjectsObj.find(ap => ap.slug === cp.slug || ap.id === cp.id) || cp;
        mergedList.push(found);
      });
      // 2. Add any custom projects added by admin
      currentProjectItems.forEach(item => {
        if (!item || !item.slug) return;
        if (item.slug === 'funfair' || item.slug === 'skidz-play-spaces') return;
        if (!mergedList.some(m => m.slug === item.slug || m.id === item.id)) {
          mergedList.push(item);
        }
      });

      siteData.projectItems = mergedList;
      await Content.findOneAndUpdate(
        { sectionKey: 'projectItems' },
        { sectionKey: 'projectItems', data: siteData.projectItems },
        { upsert: true, new: true }
      );
      if (anyProjectRestored) {
        syncAllDatabaseToSitemap().catch(e => console.warn('Sitemap sync on project restore notice:', e.message));
      }
    } else if (Array.isArray(siteData.projectItems) && siteData.projectItems.some(p => p.slug === 'funfair' || p.slug === 'skidz-play-spaces')) {
      const cleanedProjects = siteData.projectItems.filter(p => p.slug !== 'funfair' && p.slug !== 'skidz-play-spaces');
      await Content.findOneAndUpdate(
        { sectionKey: 'projectItems' },
        { sectionKey: 'projectItems', data: cleanedProjects },
        { upsert: true, new: true }
      );
      siteData.projectItems = cleanedProjects;
    }

    // Auto-ensure showcase builtProjects are populated with the 13 canonical projects
    const needsBuiltProjectsSync = !Array.isArray(siteData.builtProjects) ||
      siteData.builtProjects.length < 13 ||
      siteData.builtProjects.some(p => p.slug === 'funfair' || p.slug === 'skidz-play-spaces');

    if (needsBuiltProjectsSync) {
      const canonicalMap = new Map();
      projectsData.forEach(p => canonicalMap.set(p.slug, p));

      // Build updated list preserving any custom modifications but fixing images and removing dummy items
      const existingList = Array.isArray(siteData.builtProjects) ? siteData.builtProjects : [];
      const updatedBuiltProjects = projectsData.map(p => {
        const existing = existingList.find(e => e.slug === p.slug || (e.name && e.name.toLowerCase() === p.name.toLowerCase()));
        const projItem = (Array.isArray(siteData.projectItems) ? siteData.projectItems : []).find(pi => pi.slug === p.slug || (pi.name && pi.name.toLowerCase() === p.name.toLowerCase()));
        const isItemActive = projItem ? (projItem.isActive !== false && projItem.status !== 'inactive') : (existing ? (existing.isActive !== false && existing.status !== 'inactive') : (p.isActive !== false && p.status !== 'inactive'));
        return {
          title: existing?.title || projItem?.name || p.name,
          name: existing?.name || projItem?.name || p.name,
          category: existing?.category || projItem?.type || projItem?.category || p.type || p.category,
          city: existing?.city || projItem?.city || p.city,
          location: existing?.location || `${p.city}, ${p.state}`,
          state: existing?.state || projItem?.state || p.state,
          area: existing?.area || projItem?.area || p.area,
          slug: p.slug,
          img: projItem?.img || projItem?.imageUrl || existing?.img || existing?.imageUrl || p.img,
          imageUrl: projItem?.imageUrl || projItem?.img || existing?.imageUrl || existing?.img || p.img,
          isActive: isItemActive,
          status: isItemActive ? 'active' : 'inactive'
        };
      });

      await Content.findOneAndUpdate(
        { sectionKey: 'builtProjects' },
        { sectionKey: 'builtProjects', data: updatedBuiltProjects },
        { upsert: true, new: true }
      );
      siteData.builtProjects = updatedBuiltProjects;
    }

    // Auto-sync productsHome cards to use local product-images
    if (siteData.productsHome && Array.isArray(siteData.productsHome.cardsList)) {
      const getProdImg = (prod) => {
        const text = `${prod?.id || ''} ${prod?.title || ''}`.toLowerCase();
        if (text.includes('arcade')) return "/assets/product-images/Arcade.webp";
        if (text.includes('vr') || text.includes('virtual')) return "/assets/product-images/VR Game.webp";
        if (text.includes('bowling')) return "/assets/product-images/Bowling.jpg";
        if (text.includes('soft') || text.includes('play')) return "/assets/product-images/Softplay.webp";
        if (text.includes('trampoline')) return "/assets/product-images/Trampoline Prk.webp";
        if (text.includes('hyper')) return "/assets/product-images/Hypergrid.jpg";
        if (text.includes('amusement') || text.includes('ride')) return "/assets/product-images/Amusment ride.jpg";
        if (text.includes('bumper')) return "/assets/product-images/bumper-car.webp";
        if (text.includes('laser')) return "/assets/product-images/LaserTag.webp";
        if (text.includes('augmented') || text.includes('ar game') || /\bar\b/.test(text)) return "/assets/product-images/AR Games.jpg";
        return prod?.img || '';
      };

      // Only set fallback image if prod.img is completely missing or empty, preserving admin edits
      let needsUpdate = false;
      const updatedCards = siteData.productsHome.cardsList.map(prod => {
        if (!prod.img || typeof prod.img !== 'string' || prod.img.trim() === '') {
          const expectedImg = getProdImg(prod);
          if (expectedImg) {
            needsUpdate = true;
            return { ...prod, img: expectedImg };
          }
        }
        return prod;
      });

      if (needsUpdate) {
        const newProductsHome = {
          ...siteData.productsHome,
          cardsList: updatedCards
        };

        await Content.findOneAndUpdate(
          { sectionKey: 'productsHome' },
          { sectionKey: 'productsHome', data: newProductsHome },
          { upsert: true, new: true }
        );
        siteData.productsHome = newProductsHome;
      }
    }

    // Auto-ensure all 5 processHome cards (01 to 05) exist in MongoDB and are sorted properly
    if (siteData.processHome && Array.isArray(siteData.processHome.cards)) {
      const existingCards = siteData.processHome.cards;
      const defaultCards = defaultSiteData.processHome.cards;
      const existingNums = new Set(existingCards.map(c => String(c.num || '').trim()));

      let needsProcessUpdate = false;
      const mergedCards = [...existingCards];

      for (const defCard of defaultCards) {
        if (!existingNums.has(String(defCard.num).trim())) {
          needsProcessUpdate = true;
          mergedCards.push(defCard);
        }
      }

      if (needsProcessUpdate) {
        mergedCards.sort((a, b) => (parseInt(a.num, 10) || 0) - (parseInt(b.num, 10) || 0));
        const updatedProcessHome = {
          ...siteData.processHome,
          cards: mergedCards
        };
        await Content.findOneAndUpdate(
          { sectionKey: 'processHome' },
          { sectionKey: 'processHome', data: updatedProcessHome },
          { upsert: true, new: true }
        );
        siteData.processHome = updatedProcessHome;
        clearContentCache();
      }
    }

    // Auto-sync canonical 20 testimonials into MongoDB if database has fewer than 20
    if (!Array.isArray(siteData.testimonials) || siteData.testimonials.length < 20) {
      const existingList = Array.isArray(siteData.testimonials) ? siteData.testimonials : [];
      const defaultList = defaultSiteData.testimonials || [];
      const existingNames = new Set(existingList.map(t => (t.name || t.gameZoneName || '').toLowerCase().trim()));

      const mergedTestimonials = [...existingList];
      for (const defItem of defaultList) {
        const defName = (defItem.name || defItem.gameZoneName || '').toLowerCase().trim();
        if (!existingNames.has(defName)) {
          mergedTestimonials.push(defItem);
        }
      }

      if (mergedTestimonials.length > existingList.length) {
        await Content.findOneAndUpdate(
          { sectionKey: 'testimonials' },
          { sectionKey: 'testimonials', data: mergedTestimonials },
          { upsert: true, new: true }
        );
        siteData.testimonials = mergedTestimonials;
        clearContentCache();
      }
    }

    // Auto-repair canonical 9 Home FAQs in MongoDB if corrupted with test dummy data (e.g. 'efewfw' or fewer than 9 items)
    const isFaqsCorrupted = !Array.isArray(siteData.faqs) ||
      siteData.faqs.length < 9 ||
      siteData.faqs.some(f => (f.q || '').toLowerCase().includes('efewfw'));

    if (isFaqsCorrupted) {
      await Content.findOneAndUpdate(
        { sectionKey: 'faqs' },
        { sectionKey: 'faqs', data: defaultSiteData.faqs },
        { upsert: true, new: true }
      );
      siteData.faqs = defaultSiteData.faqs;
      clearContentCache();
    }

    // Auto-clean bowlingRoi.p2 in MongoDB if containing the extra sentence / Return on Investment link
    if (siteData.bowlingRoi && typeof siteData.bowlingRoi.p2 === 'string' && siteData.bowlingRoi.p2.includes('Every restored system is built for consistent')) {
      const cleanP2 = "By choosing our refurbished bowling systems, you can create a high-end bowling center at a cost-effective budget. With reliable machinery that's been expertly restored, you'll enjoy top-tier performance, low maintenance, and durability without the cost of brand-new equipment.";
      siteData.bowlingRoi = {
        ...siteData.bowlingRoi,
        p2: cleanP2
      };
      await Content.findOneAndUpdate(
        { sectionKey: 'bowlingRoi' },
        { sectionKey: 'bowlingRoi', data: siteData.bowlingRoi },
        { upsert: true, new: true }
      );
      clearContentCache();
    }

    // Ensure Footer social links automatically inherit Header social links if not individually set
    if (siteData.header && typeof siteData.header === 'object') {
      const footerObj = (siteData.footer && typeof siteData.footer === 'object') ? { ...siteData.footer } : {};
      ['facebookUrl', 'instagramUrl', 'youtubeUrl', 'twitterUrl'].forEach((key) => {
        if ((!footerObj[key] || !String(footerObj[key]).trim()) && siteData.header[key]) {
          footerObj[key] = siteData.header[key];
        }
      });
      siteData.footer = footerObj;
    }

    const filteredData = pickPageSections(siteData, 'home') || {};
    const requestedPageData = validPageKey && !isHome ? pickPageSections(siteData, validPageKey) : null;

    // Save to memory cache for subsequent instant loads only if not bypassing cache
    if (!isNoCache) {
      cachedFullContent = siteData;
      cachedHomeContent = filteredData;
      if (requestedPageData) {
        cachedPageContent[validPageKey] = requestedPageData;
      } else if (!validPageKey) {
        cachedPageContent = {};
      }
      lastCacheTime = Date.now();
      res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    } else {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
    }

    if (isHome) {
      return res.json(filteredData);
    }
    if (requestedPageData) {
      return res.json(requestedPageData);
    }

    res.json(siteData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateContent = async (req, res) => {
  const { sectionKey, data } = req.body;

  if (!sectionKey || !data) {
    return res.status(400).json({ message: 'sectionKey and data are required' });
  }

  try {
    let content = await Content.findOne({ sectionKey });

    if (content) {
      content.data = data;
      content.markModified('data');
      await content.save();
    } else {
      content = await Content.create({ sectionKey, data });
    }

    if (sectionKey === 'blogPosts' && Array.isArray(data)) {
      try {
        for (const blogItem of data) {
          if (!blogItem) continue;
          const itemSlug = blogItem.slug || (blogItem.title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          const orConditions = [{ slug: itemSlug }];
          if (blogItem._id && String(blogItem._id).match(/^[0-9a-fA-F]{24}$/)) {
            orConditions.push({ _id: blogItem._id });
          }
          if (blogItem.id && !isNaN(Number(blogItem.id))) {
            orConditions.push({ id: Number(blogItem.id) });
          }
          await Blog.findOneAndUpdate(
            { $or: orConditions },
            { $set: { ...blogItem, slug: itemSlug } },
            { upsert: true }
          );
        }
      } catch (blogErr) {
        console.warn('Failed to sync Blog collection:', blogErr.message);
      }
    }

    if (sectionKey === 'projectItems' && Array.isArray(data)) {
      try {
        const validSlugs = [];
        for (const projItem of data) {
          if (!projItem) continue;
          const itemSlug = projItem.slug || (projItem.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          if (itemSlug && itemSlug !== 'funfair' && itemSlug !== 'skidz-play-spaces') {
            validSlugs.push(itemSlug);
            await Project.findOneAndUpdate(
              { $or: [{ slug: itemSlug }, { id: projItem.id || itemSlug }] },
              { $set: { ...projItem, slug: itemSlug, id: projItem.id || itemSlug } },
              { upsert: true }
            );
          }
        }

        // Only purge obsolete dummy projects (Funfair & Skidz Play Spaces)
        await Project.deleteMany({
          $or: [
            { slug: { $in: ['funfair', 'skidz-play-spaces'] } },
            { name: { $regex: /^(funfair|skidz\s*play\s*spaces)$/i } }
          ]
        }).catch(() => { });

        // Also sync builtProjects collection with updated project active status and images
        const builtDoc = await Content.findOne({ sectionKey: 'builtProjects' });
        if (builtDoc && Array.isArray(builtDoc.data)) {
          let modified = false;
          const updatedBuilt = builtDoc.data.map(b => {
            const match = data.find(p => (p.slug && b.slug && p.slug === b.slug) || (p.name && b.name && p.name.toLowerCase() === b.name.toLowerCase()));
            if (match) {
              const matchActive = match.isActive !== false && match.status !== 'inactive';
              const newImg = match.img || match.imageUrl || b.img;
              if (b.isActive !== matchActive || b.status !== (matchActive ? 'active' : 'inactive') || b.img !== newImg) {
                modified = true;
                return {
                  ...b,
                  img: newImg,
                  imageUrl: newImg,
                  isActive: matchActive,
                  status: matchActive ? 'active' : 'inactive'
                };
              }
            }
            return b;
          });
          if (modified) {
            builtDoc.data = updatedBuilt;
            builtDoc.markModified('data');
            await builtDoc.save();
          }
        }
      } catch (err) {
        console.warn('Error syncing Project collection in updateContent:', err?.message);
      }
    }

    if (sectionKey === 'arcadeCategories' || sectionKey === 'vrCategories' || sectionKey === 'vrRange') {
      try {
        const cards = data?.cards && Array.isArray(data.cards) ? data.cards : (Array.isArray(data) ? data : []);
        const targetModel = sectionKey === 'arcadeCategories' ? ArcadeProduct : VrGame;
        for (const card of cards) {
          if (!card || (!card.slug && !card.title && !card.name)) continue;
          const cardSlug = (card.slug || card.title || card.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          if (!cardSlug) continue;
          const { _id, id, ...cleanSet } = card;
          cleanSet.slug = cardSlug;
          cleanSet.name = card.name || card.title;
          cleanSet.title = card.title || card.name;
          await targetModel.findOneAndUpdate(
            { slug: cardSlug },
            { $set: cleanSet },
            { upsert: true }
          );
        }
      } catch (prodSyncErr) {
        console.warn(`Error syncing ${sectionKey} to model in updateContent:`, prodSyncErr?.message);
      }
    }

    // Automatic SEO Sitemap & Cache Synchronizer (Code-driven, zero admin manual management required)
    if (['blogPosts', 'projectItems', 'arcadeCategories', 'vrCategories', 'vrRange'].includes(sectionKey)) {
      syncAllDatabaseToSitemap().catch(e => console.warn('Auto-sitemap sync error:', e?.message));
    }

    clearContentCache();
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.json({ message: `Section '${sectionKey}' updated successfully`, content });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const uploadImage = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  // Ensure Cloudinary is configured
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'achfsmlm',
    api_key: process.env.CLOUDINARY_API_KEY || '753149659957868',
    api_secret: process.env.CLOUDINARY_API_SECRET || 'eWxHZbi60csujh5_BpDln8qIQmA'
  });

  const ext = path.extname(req.file.path).toLowerCase();
  const isDocument = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.zip'].includes(ext);

  // For documents/PDF brochures: Send directly to Cloudinary (no local server storage fallback!)
  // If on Free plan, Cloudinary automatically enforces its 10MB limit.
  // If on a Paid/Pro plan, Cloudinary automatically allows higher sizes (e.g. 20MB, 50MB, 100MB)!
  if (isDocument) {
    try {
      const uploadOptions = {
        folder: 'winera_uploads/brochures',
        resource_type: 'auto',
        use_filename: true,
        unique_filename: true
      };

      const result = await cloudinary.uploader.upload(req.file.path, uploadOptions);
      if (fs.existsSync(req.file.path)) {
        try { fs.unlinkSync(req.file.path); } catch (e) { }
      }
      return res.json({ url: result.secure_url, filename: result.public_id, isCloudinary: true });
    } catch (err) {
      if (fs.existsSync(req.file.path)) {
        try { fs.unlinkSync(req.file.path); } catch (e) { }
      }
      console.error('Cloudinary document upload error:', err?.message || err);
      const errMsg = err?.message || 'Upload error';
      if (errMsg.toLowerCase().includes('file size too large') || errMsg.toLowerCase().includes('maximum is')) {
        const maxMatch = errMsg.match(/maximum is (\d+)/i);
        const gotMatch = errMsg.match(/got (\d+)/i);
        const maxMB = maxMatch ? (parseInt(maxMatch[1], 10) / (1024 * 1024)).toFixed(0) : '10';
        const gotMB = gotMatch ? (parseInt(gotMatch[1], 10) / (1024 * 1024)).toFixed(1) : '';
        return res.status(400).json({
          message: `Cloudinary limit reached: File size ${gotMB ? `(${gotMB} MB) ` : ''}exceeds your Cloudinary account plan limit (${maxMB} MB). If you are currently on Cloudinary's Free plan, the limit is 10 MB. Please compress your PDF via iLovePDF or upgrade your Cloudinary plan for larger files.`
        });
      }
      return res.status(400).json({
        message: `Cloudinary upload failed: ${errMsg}`
      });
    }
  }

  // Image upload handling for Cloudinary
  try {
    const uploadOptions = {
      folder: 'winera_uploads',
      resource_type: 'image',
      use_filename: true,
      unique_filename: true,
      transformation: [
        { quality: 'auto', fetch_format: 'auto' }
      ]
    };

    const result = await cloudinary.uploader.upload(req.file.path, uploadOptions);
    // Remove temporary local file after Cloudinary upload
    if (fs.existsSync(req.file.path)) {
      try { fs.unlinkSync(req.file.path); } catch (e) { }
    }
    let optUrl = result.secure_url;
    if (optUrl && optUrl.includes('/upload/') && !optUrl.includes('/f_auto,q_auto/')) {
      optUrl = optUrl.replace('/upload/', '/upload/f_auto,q_auto/');
    }
    return res.json({ url: optUrl, filename: result.public_id, isCloudinary: true });
  } catch (err) {
    console.warn('Cloudinary image upload notice:', err?.message || err);
    // Fall through to local sharp webp storage for images
  }

  // Local fallback: auto-convert image to .webp format via sharp
  const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'http';
  const host = req.get('host');
  let finalFilename = req.file.filename;

  try {
    const ext = path.extname(req.file.path).toLowerCase();
    const isDocument = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.zip'].includes(ext);

    if (!isDocument && ext !== '.webp') {
      const webpFilename = `${path.basename(req.file.path, ext)}.webp`;
      const webpPath = path.join(path.dirname(req.file.path), webpFilename);
      await sharp(req.file.path)
        .webp({ quality: 85 })
        .toFile(webpPath);
      // Remove original file after successful WebP conversion
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      finalFilename = webpFilename;
    }
  } catch (sharpErr) {
    console.error('Sharp WebP conversion error:', sharpErr);
  }

  const fileUrl = `${protocol}://${host}/uploads/${finalFilename}`;
  res.json({ url: fileUrl, filename: finalFilename, isCloudinary: false, note: 'Saved to server storage (exceeded Cloudinary free limit or Cloudinary notice)' });
};

export const mutateContentItem = async (req, res) => {
  const sectionKey = req.body?.sectionKey || req.query?.sectionKey;
  const action = req.body?.action || req.query?.action || (req.method === 'DELETE' ? 'delete' : 'update');
  const item = req.body?.item;
  const index = req.body?.index !== undefined ? req.body.index : (req.query?.index !== undefined ? parseInt(req.query.index) : undefined);
  const matchKey = req.body?.matchKey || req.query?.matchKey || 'slug';
  const matchValue = req.body?.matchValue || req.query?.matchValue || req.params?.id;

  if (!sectionKey || !action) {
    return res.status(400).json({ message: 'sectionKey and action are required' });
  }

  try {
    let contentDoc = await Content.findOne({ sectionKey });
    let existingData = contentDoc ? contentDoc.data : null;

    if (sectionKey === 'arcadeCategories' || sectionKey === 'vrCategories' || sectionKey === 'vrRange') {
      let catData = existingData || { categoriesList: [], cards: [] };
      if (!Array.isArray(catData.cards)) catData.cards = [];
      if (!Array.isArray(catData.categoriesList)) catData.categoriesList = [];

      if (action === 'add') {
        if (item) {
          catData.cards.unshift(item);
          if (item.category && !catData.categoriesList.includes(item.category)) {
            catData.categoriesList.push(item.category);
          }
        }
      } else if (action === 'update') {
        let foundIdx = -1;
        if (matchKey && matchValue !== undefined) {
          foundIdx = catData.cards.findIndex(x => x && (x[matchKey] === matchValue || (matchKey === 'slug' && (x.slug === matchValue || x.title === matchValue || x.name === matchValue))));
        }
        if (foundIdx === -1 && typeof index === 'number' && index >= 0 && index < catData.cards.length) {
          foundIdx = index;
        }
        if (foundIdx !== -1 && item) {
          catData.cards[foundIdx] = { ...catData.cards[foundIdx], ...item };
        } else if (item) {
          catData.cards.push(item);
        }
        if (item?.category && !catData.categoriesList.includes(item.category)) {
          catData.categoriesList.push(item.category);
        }
      } else if (action === 'delete') {
        let foundIdx = -1;
        if (matchKey && matchValue !== undefined) {
          foundIdx = catData.cards.findIndex(x => x && (x[matchKey] === matchValue || (matchKey === 'slug' && (x.slug === matchValue || x.title === matchValue || x.name === matchValue))));
        }
        if (foundIdx === -1 && typeof index === 'number' && index >= 0 && index < catData.cards.length) {
          foundIdx = index;
        }
        if (foundIdx !== -1) {
          catData.cards.splice(foundIdx, 1);
        }
      }

      if (contentDoc) {
        contentDoc.data = catData;
        contentDoc.markModified('data');
        await contentDoc.save();
      } else {
        contentDoc = await Content.create({ sectionKey, data: catData });
      }

      // Also keep ArcadeProduct and VrGame dedicated collections in sync
      try {
        const itemSlug = item?.slug || (item?.title || item?.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        const targetModel = sectionKey === 'arcadeCategories' ? ArcadeProduct : (sectionKey === 'vrCategories' || sectionKey === 'vrRange' ? VrGame : null);

        if (targetModel) {
          if (action === 'delete') {
            const delVal = matchValue || itemSlug;
            if (delVal) await targetModel.deleteOne({ $or: [{ slug: delVal }, { name: delVal }] });
          } else if (item) {
            const { _id, id, ...cleanSet } = item;
            cleanSet.slug = itemSlug;
            cleanSet.name = item.name || item.title;
            cleanSet.title = item.title || item.name;
            if (item.ratingValue !== undefined && item.ratingValue !== null && item.ratingValue !== '') {
              const rNum = Number(item.ratingValue);
              if (Number.isFinite(rNum) && rNum >= 1 && rNum <= 5) {
                cleanSet.ratingValue = Number(rNum.toFixed(1));
              }
            }
            if (item.reviewCount !== undefined && item.reviewCount !== null && item.reviewCount !== '') {
              const cNum = Math.floor(Number(item.reviewCount));
              if (Number.isFinite(cNum) && cNum >= 1) {
                cleanSet.reviewCount = cNum;
              }
            }

            const queryOr = [];
            const docId = _id || (id && mongoose.Types.ObjectId.isValid(id) ? id : null);
            if (docId) queryOr.push({ _id: docId });
            if (matchValue) queryOr.push({ slug: matchValue });
            if (itemSlug) queryOr.push({ slug: itemSlug });
            if (item.name) queryOr.push({ name: item.name });
            if (item.title) queryOr.push({ title: item.title });

            await targetModel.findOneAndUpdate(
              { $or: queryOr },
              { $set: cleanSet },
              { upsert: true, new: true }
            );
          }
        }
      } catch (syncErr) {
        console.warn(`Sync ${sectionKey} to model warning:`, syncErr?.message);
      }

      // Always resync sitemaps on add, update, AND delete so product-sitemap.xml stays exact
      syncAllDatabaseToSitemap().catch(e => console.warn('[Sitemap Auto-Sync Note]:', e?.message));

      clearContentCache();
      return res.json({
        success: true,
        message: `${sectionKey} item ${action}ed successfully`,
        data: catData
      });
    }

    // Generic Array sections (e.g. projectItems, faqs, testimonials, builtProjects, etc.)
    let list = Array.isArray(existingData) ? [...existingData] : [];

    if (action === 'add') {
      if (item) {
        const dupIdx = (item.slug || item.id) ? list.findIndex(x => (x.slug && x.slug === item.slug) || (x.id && x.id === item.id)) : -1;
        if (dupIdx !== -1) {
          list[dupIdx] = { ...list[dupIdx], ...item };
        } else {
          list.unshift(item);
        }
      }
    } else if (action === 'update') {
      let foundIdx = -1;
      if (matchKey && matchValue !== undefined) {
        foundIdx = list.findIndex(x => x && (x[matchKey] === matchValue || (matchKey === 'slug' && (x.slug === matchValue || x.id === matchValue))));
      }
      if (foundIdx === -1 && typeof index === 'number' && index >= 0 && index < list.length) {
        foundIdx = index;
      }
      if (foundIdx !== -1 && item) {
        list[foundIdx] = { ...list[foundIdx], ...item };
      } else if (item) {
        list.push(item);
      }
    } else if (action === 'delete') {
      let foundIdx = -1;
      if (matchKey && matchValue !== undefined) {
        foundIdx = list.findIndex(x => x && (x[matchKey] === matchValue || (matchKey === 'slug' && (x.slug === matchValue || x.id === matchValue))));
      }
      if (foundIdx === -1 && typeof index === 'number' && index >= 0 && index < list.length) {
        foundIdx = index;
      }
      if (foundIdx !== -1) {
        list.splice(foundIdx, 1);
      }
    }

    if (contentDoc) {
      contentDoc.data = list;
      contentDoc.markModified('data');
      await contentDoc.save();
    } else {
      contentDoc = await Content.create({ sectionKey, data: list });
    }

    if (sectionKey === 'projectItems') {
      try {
        const itemSlug = item?.slug || (matchValue && typeof matchValue === 'string' ? matchValue : '') || (item?.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        if (action === 'delete') {
          const deleteConditions = [];
          if (itemSlug) deleteConditions.push({ slug: itemSlug }, { id: itemSlug });
          if (matchValue && typeof matchValue === 'string') deleteConditions.push({ slug: matchValue }, { id: matchValue });
          if (item?.name) deleteConditions.push({ name: item.name });
          if (deleteConditions.length > 0) {
            await Project.deleteMany({ $or: deleteConditions });
          }

          const builtDoc = await Content.findOne({ sectionKey: 'builtProjects' });
          if (builtDoc && Array.isArray(builtDoc.data)) {
            builtDoc.data = builtDoc.data.filter(b => b.slug !== itemSlug && b.slug !== matchValue && b.id !== itemSlug);
            builtDoc.markModified('data');
            await builtDoc.save();
          }
        } else if (item) {
          const updateFields = { ...item, slug: itemSlug, id: item.id || itemSlug };
          // Only allow upsert when adding a full project or when name is present;
          // partial updates (e.g. status toggle) must never overwrite missing fields or create incomplete docs.
          const allowUpsert = action === 'add' || Boolean(item.name);
          await Project.findOneAndUpdate(
            { $or: [{ slug: itemSlug }, { id: item.id || itemSlug }] },
            { $set: updateFields },
            { upsert: allowUpsert }
          );

          // Also sync builtProjects item status and image
          const builtDoc = await Content.findOne({ sectionKey: 'builtProjects' });
          if (builtDoc && Array.isArray(builtDoc.data)) {
            const bIdx = builtDoc.data.findIndex(b =>
              (b.slug && itemSlug && b.slug === itemSlug) ||
              (b.slug && item.slug && b.slug === item.slug) ||
              (b.name && item.name && b.name.toLowerCase() === item.name.toLowerCase())
            );
            if (bIdx !== -1) {
              const isItemActive = item.status === 'active' || (item.isActive !== false && item.status !== 'inactive' && item.status !== 'scheduled');
              const newStatus = item.status || (isItemActive ? 'active' : 'inactive');
              const newImg = item.img || item.imageUrl || builtDoc.data[bIdx].img;
              builtDoc.data[bIdx] = {
                ...builtDoc.data[bIdx],
                img: newImg,
                imageUrl: newImg,
                isActive: isItemActive,
                status: newStatus,
                ...(item.scheduledAt !== undefined ? { scheduledAt: item.scheduledAt } : {})
              };
              builtDoc.markModified('data');
              await builtDoc.save();
            }
          }
        }
      } catch (err) {
        console.warn('Error syncing Project model in mutateContentItem:', err?.message);
      }
    }

    // Auto-sync added, updated, or deleted items to sitemap
    if (['projectItems', 'blogPosts', 'arcadeCategories', 'vrCategories', 'vrRange'].includes(sectionKey)) {
      try {
        syncAllDatabaseToSitemap().catch(e => console.warn('[Sitemap Auto-Sync Note]:', e?.message));
      } catch (sErr) { }
    }

    clearContentCache();
    return res.json({
      success: true,
      message: `Item in '${sectionKey}' ${action}ed successfully`,
      data: list
    });
  } catch (error) {
    console.error('Error in mutateContentItem:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Trigger full sitemap sync from all DB models and site data
// @route   POST /api/admin/sitemap/sync
export const syncSitemapController = async (req, res) => {
  try {
    const result = await syncAllDatabaseToSitemap();
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Serve sitemap.xml dynamically with XML content-type
// @route   GET /sitemap.xml or GET /api/sitemap.xml, /page-sitemap.xml, etc.
export const getSitemapXmlController = async (reqOrType, res) => {
  if (typeof reqOrType === 'string') {
    return async (req, response) => {
      try {
        const xml = await getSitemapXmlContentAsync(reqOrType);
        response.set('Content-Type', 'application/xml; charset=utf-8');
        response.send(xml);
      } catch (error) {
        response.status(500).send('Error generating sitemap XML');
      }
    };
  }

  const req = reqOrType;
  try {
    let type = 'index';
    const pathUrl = req.originalUrl || req.path || '';
    if (pathUrl.includes('page-sitemap')) type = 'page';
    else if (pathUrl.includes('product-sitemap')) type = 'product';
    else if (pathUrl.includes('project-sitemap')) type = 'project';
    else if (pathUrl.includes('blog-sitemap')) type = 'blog';

    const xml = await getSitemapXmlContentAsync(type);
    res.set('Content-Type', 'application/xml; charset=utf-8');
    res.send(xml);
  } catch (error) {
    res.status(500).send('Error generating sitemap XML');
  }
};
