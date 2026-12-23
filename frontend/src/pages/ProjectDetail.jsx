import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import RelatedProductsSection from '../components/RelatedProductsSection';
import ProjectsMarqueeSection from '../components/ProjectsMarqueeSection';
import MobileExpandableText from '../components/MobileExpandableText';
import projectPageMobileBanner from '../assets/project-page-mobile-banner.png';
const projectBanner = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345675/winera_uploads/pdvhuaaasj3iyex07yql.png";
const gameZoneMobileBanner = projectPageMobileBanner;
const projectImage01 = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345677/winera_uploads/igg4yrl7xhnxllqifpj7.jpg";
const projectImage2Bg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345677/winera_uploads/hjfo9tsk0tmkxgz1x2ab.png";
const projectImage3 = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345677/winera_uploads/hifdo3jiuvbvu4cxkgq4.jpg";
const projectImage4 = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345677/winera_uploads/nt4puaf87gc83fawddbc.jpg";
const projectImagesBg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345677/winera_uploads/kp4vrfwgnohju6x2hlae.png";
const projectGalleryTopCut = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345678/winera_uploads/mbslvxbxfelwdaand4ws.png";
const projectGalleryBottomCut = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345677/winera_uploads/hwh78614omdrozwjtyn2.png";
const projectBlock1 = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345675/winera_uploads/vxfee3fxtxt09nu04bd8.png";
const projectBlock2 = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345675/winera_uploads/vqhjjj1ruclhqyadhdso.png";
const projectBlock3 = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345675/winera_uploads/w47edsuankt5lteq3ghx.png";
const projectSectionVideo = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345677/winera_uploads/nd79kzv2qshsmkkeeun3.png";
const yellowStrokeLine = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345696/winera_uploads/kllqvzchxecftuxi6zdn.png";
import CtaBanner from '../components/CtaBanner';
import { fetchProjectBySlug, fetchProjects } from '../services/api';
import { sanitizeAndFormatHtml } from './BlogDetail';
import { isValidVideoUrl } from '../utils/videoUtils';
import { setNoIndexRobots, setDynamicJsonLd } from '../utils/seoDom';
import SEO_SCHEMAS from '../data/seoSchemas';
const bumpercarCtaBannerBg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345647/winera_uploads/ncvfqvtbv4zdvf9cd4n7.jpg";
const projectCtaBg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345675/winera_uploads/jk3i8dno06b01dvjhwvi.png";

const renderProjectCtaTitle = (titleText, fallbackMarkup, accentColor = '#38bdf8') => {
  const text = titleText !== undefined && titleText !== null && titleText !== '' ? titleText : fallbackMarkup;
  if (typeof text !== 'string') return text;

  const processed = text
    .replace(/<cyan>(.*?)<\/cyan>/gi, `<span style="color: ${accentColor};">$1</span>`)
    .replace(/\*(.*?)\*/g, '<span style="color: #ffcd00;">$1</span>')
    .replace(/\n/g, '<br />');

  return <span dangerouslySetInnerHTML={{ __html: processed }} />;
};
const projHulaboo = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345673/winera_uploads/a52mbp31belkkslptdal.jpg";
const projNeon1 = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345675/winera_uploads/s8v6jwxs7eyoq877yeso.jpg";
const projSoft1 = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345675/winera_uploads/olzpipldgl4mnb7c1y5q.jpg";

const getValidImageUrl = (url, fallback) => {
  if (!url || typeof url !== 'string' || url.trim() === '' || url.includes('/src/assets/') || url.includes('eqjkboeokagpaus2ifxa')) {
    return fallback;
  }
  if (url.startsWith('https://res.cloudinary.com/') || url.startsWith('https://images.unsplash.com/') || url.startsWith('data:')) {
    return url;
  }
  if (url.startsWith('/assets/Skadoosh ( Bengaluru )/')) {
    return url;
  }
  if (url.startsWith('/assets/Pop A Puddle ( Bengaluru )/')) {
    return url;
  }
  if (url.includes('FifthAlley') || url.includes('fifthalley')) {
    const lower = url.toLowerCase();
    if (lower.includes('basic') || lower.includes('information')) {
      return '/assets/FifthAlley-Sport-Bowling/basic-information.jpg';
    }
    if (lower.includes('client') || lower.includes('wanted')) {
      return '/assets/FifthAlley-Sport-Bowling/what-the-client-wanted.jpg';
    }
    if (lower.includes('solution') || lower.includes('provide')) {
      return '/assets/FifthAlley-Sport-Bowling/what-solution-we-provide.jpg';
    }
    const galMatch = url.match(/gallery[-_\s]*(\d)\.(jpg|webp)/i);
    if (galMatch) {
      return `/assets/FifthAlley-Sport-Bowling/gallery-${galMatch[1]}.${galMatch[2].toLowerCase()}`;
    }
    return '/assets/FifthAlley-Sport-Bowling/fifthalley-sport-bowling.jpg';
  }
  if (url.includes('Hulaboo') || url.includes('hulaboo')) {
    const lower = url.toLowerCase();
    if (lower.includes('basic') || lower.includes('information')) {
      return '/assets/Hulaboo ( Surat )/Basic Information.jpg';
    }
    if (lower.includes('client') || lower.includes('wanted')) {
      return '/assets/Hulaboo ( Surat )/What the Client Wanted.jpg';
    }
    if (lower.includes('solution') || lower.includes('provide')) {
      return '/assets/Hulaboo ( Surat )/What Solution We Provide.webp';
    }
    const galMatch = url.match(/gallery[-_\s]*(\d)\.(jpg|webp)/i);
    if (galMatch) {
      const ext = galMatch[1] === '2' ? 'webp' : 'jpg';
      return `/assets/Hulaboo ( Surat )/Gallery ${galMatch[1]}.${ext}`;
    }
    return '/assets/Hulaboo ( Surat )/1st Image.jpg';
  }
  if (url.includes('LaneX') || url.includes('lanex')) {
    const lower = url.toLowerCase();
    if (lower.includes('basic') || lower.includes('information')) {
      return '/assets/LaneX Bowling Alley ( Surat )/Basic Information.jpg';
    }
    if (lower.includes('client') || lower.includes('wanted')) {
      return '/assets/LaneX Bowling Alley ( Surat )/What the Client Wanted.jpg';
    }
    if (lower.includes('solution') || lower.includes('provide')) {
      return '/assets/LaneX Bowling Alley ( Surat )/What Solution We Provide.webp';
    }
    const galMatch = url.match(/gallery[-_\s]*(\d)\.(jpg|webp)/i);
    if (galMatch) {
      const idx = galMatch[1];
      const ext = ['2', '3', '4', '5', '6'].includes(idx) ? 'webp' : 'jpg';
      const spaces = ['2', '3'].includes(idx) ? '  ' : ' ';
      return `/assets/LaneX Bowling Alley ( Surat )/Gallery${spaces}${idx}.${ext}`;
    }
    return '/assets/LaneX Bowling Alley ( Surat )/1st Image.jpg';
  }
  if (url.includes('Playzonia') || url.includes('playzonia')) {
    const lower = url.toLowerCase();
    if (lower.includes('basic') || lower.includes('information')) {
      return '/assets/Playzonia Kids Play Area ( Surat )/Basic Information.jpg';
    }
    if (lower.includes('client') || lower.includes('wanted')) {
      return '/assets/Playzonia Kids Play Area ( Surat )/What the Client Wanted.jpg';
    }
    if (lower.includes('solution') || lower.includes('provide')) {
      return '/assets/Playzonia Kids Play Area ( Surat )/What Solution We Provide.jpg';
    }
    const galMatch = url.match(/gallery[-_\s]*(\d)\.(jpg|webp)/i);
    if (galMatch) {
      const idx = galMatch[1];
      const spaces = ['2', '3', '4', '6'].includes(idx) ? '  ' : ' ';
      return `/assets/Playzonia Kids Play Area ( Surat )/Gallery${spaces}${idx}.jpg`;
    }
    return '/assets/Playzonia Kids Play Area ( Surat )/1st Image.jpg';
  }
  if (url.includes('Rebounce') || url.includes('rebounce')) {
    const lower = url.toLowerCase();
    if (lower.includes('basic') || lower.includes('information')) {
      return '/assets/Rebounce Game Zone ( Surat )/Basic Information.jpg';
    }
    if (lower.includes('client') || lower.includes('wanted')) {
      return '/assets/Rebounce Game Zone ( Surat )/What the Client Wanted.jpg';
    }
    if (lower.includes('solution') || lower.includes('provide')) {
      return '/assets/Rebounce Game Zone ( Surat )/What Solution We Provide.jpg';
    }
    const galMatch = url.match(/gallery[-_\s]*(\d)\.(jpg|webp)/i);
    if (galMatch) {
      const idx = galMatch[1];
      const ext = idx === '6' ? 'webp' : 'jpg';
      return `/assets/Rebounce Game Zone ( Surat )/Gallery ${idx}.${ext}`;
    }
    return '/assets/Rebounce Game Zone ( Surat )/1st Image.jpg';
  }
  if (url.includes('Rock And Bowl') || url.includes('rock-and-bowl') || url.includes('rock and bowl')) {
    const lower = url.toLowerCase();
    if (lower.includes('basic') || lower.includes('information')) {
      return '/assets/Rock And Bowl ( Vapi )/Basic Information.jpg';
    }
    if (lower.includes('client') || lower.includes('wanted')) {
      return '/assets/Rock And Bowl ( Vapi )/What the Client Wanted.webp';
    }
    if (lower.includes('solution') || lower.includes('provide')) {
      return '/assets/Rock And Bowl ( Vapi )/What Solution We Provide.jpg';
    }
    const galMatch = url.match(/gall?e?ry[-_\s]*(\d)\.(jpg|webp)/i);
    if (galMatch) {
      const idx = galMatch[1];
      if (idx === '2') return '/assets/Rock And Bowl ( Vapi )/Gallery 2.webp';
      if (idx === '3') return '/assets/Rock And Bowl ( Vapi )/Galley 3.jpg';
      if (idx === '6') return '/assets/Rock And Bowl ( Vapi )/Gallery 6.webp';
      if (idx === '7') return '/assets/Rock And Bowl ( Vapi )/galley 7.jpg';
      return `/assets/Rock And Bowl ( Vapi )/Gallery ${idx}.jpg`;
    }
    return '/assets/Rock And Bowl ( Vapi )/1st Image.jpg';
  }
  if (url.includes('Level Up') || url.includes('level-up') || url.includes('level up') || url.includes('Morbi') || url.includes('morbi')) {
    const lower = url.toLowerCase();
    if (lower.includes('basic') || lower.includes('information')) {
      return '/assets/Level Up ( Morbi )/Basic Information.jpg';
    }
    if (lower.includes('client') || lower.includes('wanted')) {
      return '/assets/Level Up ( Morbi )/What the Client Wanted.jpg';
    }
    if (lower.includes('solution') || lower.includes('provide')) {
      return '/assets/Level Up ( Morbi )/What Solution We Provide.webp';
    }
    const galMatch = url.match(/gall?e?ry[-_\s]*(\d)\.(jpg|webp)/i);
    if (galMatch) {
      const idx = galMatch[1];
      if (idx === '1') return '/assets/Level Up ( Morbi )/gallery 1.jpg';
      if (idx === '2') return '/assets/Level Up ( Morbi )/Gallery 2.jpg';
      return `/assets/Level Up ( Morbi )/Gallery ${idx}.webp`;
    }
    return '/assets/Level Up ( Morbi )/1st Image.jpg';
  }
  if (url.includes('Rumble Zone') || url.includes('rumble-zone') || url.includes('rumble zone') || url.includes('Gurugram') || url.includes('gurugram')) {
    const lower = url.toLowerCase();
    if (lower.includes('basic') || lower.includes('information')) {
      return '/assets/Rumble Zone ( Gurugram )/Basic information.jpg';
    }
    if (lower.includes('client') || lower.includes('wanted')) {
      return '/assets/Rumble Zone ( Gurugram )/What the Client Wanted.jpg';
    }
    if (lower.includes('solution') || lower.includes('provide')) {
      return '/assets/Rumble Zone ( Gurugram )/What Solution We Provide.jpg';
    }
    const galMatch = url.match(/gall?e?ry[-_\s]*(\d)\.(jpg|webp)/i);
    if (galMatch) {
      const idx = galMatch[1];
      if (['1', '2', '4'].includes(idx)) return `/assets/Rumble Zone ( Gurugram )/gallery ${idx}.webp`;
      return `/assets/Rumble Zone ( Gurugram )/Gallery ${idx}.webp`;
    }
    return '/assets/Rumble Zone ( Gurugram )/1st Image.jpg';
  }
  if (url.includes('Fun Factory') || url.includes('the-fun-factory') || url.includes('fun-factory') || url.includes('Nallasopara') || url.includes('Nalasopara') || url.includes('nalasopara')) {
    const lower = url.toLowerCase();
    if (lower.includes('basic') || lower.includes('information')) {
      return '/assets/The Fun Factory ( Nalasopara )/Basic Information.jpg';
    }
    if (lower.includes('client') || lower.includes('wanted')) {
      return '/assets/The Fun Factory ( Nalasopara )/what the client wanted.jpg';
    }
    if (lower.includes('solution') || lower.includes('provide')) {
      return '/assets/The Fun Factory ( Nalasopara )/What Solution We Provide.jpg';
    }
    const galMatch = url.match(/gall?e?ry[-_\s]*(\d)\.(jpg|webp|jpeg)/i);
    if (galMatch) {
      const idx = galMatch[1];
      if (idx === '2') return '/assets/The Fun Factory ( Nalasopara )/Gallery 2.jpeg';
      return `/assets/The Fun Factory ( Nalasopara )/Gallery ${idx}.jpg`;
    }
    return '/assets/The Fun Factory ( Nalasopara )/1st image.jpg';
  }
  if (url.includes('Skadoosh') || url.includes('skadoosh-play-area') || url.includes('skadoosh')) {
    const lower = url.toLowerCase();
    if (lower.includes('basic') || lower.includes('detail') || lower.includes('information')) {
      return '/assets/Skadoosh ( Bengaluru )/Basic Information.jpg';
    }
    if (lower.includes('client') || lower.includes('wanted')) {
      return '/assets/Skadoosh ( Bengaluru )/What the Client Wanted.jpg';
    }
    if (lower.includes('solution') || lower.includes('provide')) {
      return '/assets/Skadoosh ( Bengaluru )/What Solution We Provide.webp';
    }
    const galMatch = url.match(/gall?[ea]ry[-_\s]*(\d+)\.(jpg|webp|jpeg)/i);
    if (galMatch) {
      const idx = galMatch[1];
      if (['1', '2', '3', '5', '6'].includes(idx)) return `/assets/Skadoosh ( Bengaluru )/Gallery ${idx}.jpg`;
      return `/assets/Skadoosh ( Bengaluru )/Gallery ${idx}.webp`;
    }
    return '/assets/Skadoosh ( Bengaluru )/1st image.jpg';
  }
  if (url.includes('Pop A Puddle') || url.includes('pop-a-puddle') || url.includes('pop a puddle')) {
    const lower = url.toLowerCase();
    if (lower.includes('basic') || lower.includes('detail') || lower.includes('information')) {
      return '/assets/Pop A Puddle ( Bengaluru )/Basic Detail.jpg';
    }
    if (lower.includes('client') || lower.includes('wanted')) {
      return '/assets/Pop A Puddle ( Bengaluru )/What the client Wanted.webp';
    }
    if (lower.includes('solution') || lower.includes('provide')) {
      return '/assets/Pop A Puddle ( Bengaluru )/What Solution We Provide.jpg';
    }
    const galMatch = url.match(/gall?[ea]ry[-_\s]*(\d+)\.(jpg|webp|jpeg)/i);
    if (galMatch) {
      const idx = galMatch[1];
      if (idx === '1') return '/assets/Pop A Puddle ( Bengaluru )/Gallery 1.webp';
      if (idx === '2') return '/assets/Pop A Puddle ( Bengaluru )/Gallery 2.jpg';
      if (idx === '3') return '/assets/Pop A Puddle ( Bengaluru )/gallery 3.jpg';
      if (idx === '4') return '/assets/Pop A Puddle ( Bengaluru )/Gallery 4.jpg';
      if (idx === '5') return '/assets/Pop A Puddle ( Bengaluru )/Gallery 5.jpg';
      if (idx === '6') return '/assets/Pop A Puddle ( Bengaluru )/gallery 6.jpg';
      if (idx === '7') return '/assets/Pop A Puddle ( Bengaluru )/Gallery 7.webp';
      if (idx === '8') return '/assets/Pop A Puddle ( Bengaluru )/Gallary 8.webp';
      if (idx === '9') return '/assets/Pop A Puddle ( Bengaluru )/Gallery 9.webp';
      if (idx === '10') return '/assets/Pop A Puddle ( Bengaluru )/Gallery 10.webp';
      if (idx === '11') return '/assets/Pop A Puddle ( Bengaluru )/gallery 11.webp';
      return `/assets/Pop A Puddle ( Bengaluru )/Gallery ${idx}.webp`;
    }
    return '/assets/Pop A Puddle ( Bengaluru )/1st image.jpg';
  }
  if (url.includes('VR 360') || url.includes('vr-360') || url.includes('vr 360') || url.includes('Gandhidham') || url.includes('gandhidham')) {
    const lower = url.toLowerCase();
    if (lower.includes('basic') || lower.includes('detail') || lower.includes('information')) {
      return '/assets/VR 360 Game  Zone ( Gandhidham )/Basic Information.jpg';
    }
    if (lower.includes('client') || lower.includes('wanted')) {
      return '/assets/VR 360 Game  Zone ( Gandhidham )/What the Client Wanted.webp';
    }
    if (lower.includes('solution') || lower.includes('provide')) {
      return '/assets/VR 360 Game  Zone ( Gandhidham )/What Solution We Provide.jpg';
    }
    const galMatch = url.match(/gall?[ea]ry[-_\s]*(\d+)\.(jpg|webp|jpeg)/i);
    if (galMatch) {
      const idx = galMatch[1];
      if (idx === '1' || idx === '6') return `/assets/VR 360 Game  Zone ( Gandhidham )/Gallery ${idx}.jpg`;
      return `/assets/VR 360 Game  Zone ( Gandhidham )/Gallery ${idx}.webp`;
    }
    return '/assets/VR 360 Game  Zone ( Gandhidham )/1st image.png';
  }
  if (url.includes('Altitude') || url.includes('altitude') || url.includes('ball in ball out') || url.includes('ball-in-ball-out')) {
    const lower = url.toLowerCase();
    if (lower.includes('basic') || lower.includes('detail') || lower.includes('information')) {
      return '/assets/Altitude ball in ball out ( Mumbai )/Basic Information.jpg';
    }
    if (lower.includes('client') || lower.includes('wanted')) {
      return '/assets/Altitude ball in ball out ( Mumbai )/What the Client Wanted.jpg';
    }
    if (lower.includes('solution') || lower.includes('provide')) {
      return '/assets/Altitude ball in ball out ( Mumbai )/What Solution We Provide.jpg';
    }
    const galMatch = url.match(/gall?[ea]ry[-_\s]*(\d+)\.(jpg|webp|jpeg)/i);
    if (galMatch) {
      const idx = galMatch[1];
      if (['4', '5', '7'].includes(idx)) return `/assets/Altitude ball in ball out ( Mumbai )/Gallery ${idx}.webp`;
      return `/assets/Altitude ball in ball out ( Mumbai )/Gallery ${idx}.jpg`;
    }
    return '/assets/Altitude ball in ball out ( Mumbai )/1st Image.png';
  }
  if (url.startsWith('/assets/') || url.startsWith('assets/')) {
    return url;
  }
  if (url.startsWith('https://res.cloudinary.com/') || url.startsWith('https://images.unsplash.com/') || url.startsWith('data:')) {
    return url;
  }
  const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  if (url.startsWith('http://localhost:5001/uploads/') || url.startsWith('/uploads') || url.includes('/uploads/')) {
    const uploadPath = url.substring(url.indexOf('/uploads/'));
    if (isLocal) {
      return `http://localhost:5001${uploadPath}`;
    }
    const apiUrl = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '').replace(/\/$/, '') : '';
    if (apiUrl) return `${apiUrl}${uploadPath}`;
    return typeof window !== 'undefined' ? `${window.location.origin}${uploadPath}` : uploadPath;
  }
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  return fallback;
};

import { useVideoModal } from '../context/VideoModalContext';

export default function ProjectDetail({ siteData }) {
  const [isPhone, setIsPhone] = React.useState(
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );

  useEffect(() => {
    const handleResize = () => {
      setIsPhone(window.innerWidth <= 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const { openVideoModal } = useVideoModal();
  const { slug } = useParams();
  const [apiProject, setApiProject] = useState(null);
  const [projectLookupDone, setProjectLookupDone] = useState(false);
  const [dynamicProjects, setDynamicProjects] = useState([]);
  const [visibleGalleryCount, setVisibleGalleryCount] = useState(9);

  useEffect(() => {
    let isMounted = true;
    setProjectLookupDone(false);
    setApiProject(null);
    setVisibleGalleryCount(9);
    if (slug) {
      fetchProjectBySlug(slug)
        .then(res => {
          const proj = res?.project || res;
          if (isMounted && proj && (proj.name || proj.slug)) {
            setApiProject(proj);
          }
        })
        .catch(err => console.warn('Dynamic project by slug fetch notice:', err))
        .finally(() => {
          if (isMounted) setProjectLookupDone(true);
        });
    } else {
      setProjectLookupDone(true);
    }
    return () => { isMounted = false; };
  }, [slug]);

  useEffect(() => {
    let isMounted = true;
    fetchProjects()
      .then(res => {
        const list = Array.isArray(res) ? res : (res?.projects || res?.data || []);
        if (isMounted && list.length > 0) {
          setDynamicProjects(list);
        }
      })
      .catch(err => console.warn('Dynamic projects fetch notice:', err));
    return () => { isMounted = false; };
  }, []);

  const header = siteData?.header || null;
  const footer = siteData?.footer || null;


  const normalizeSlug = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const cleanAlpha = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');

  const targetSlug = normalizeSlug(slug);
  const targetAlpha = cleanAlpha(slug);

  const rawList = (dynamicProjects.length > 0)
    ? dynamicProjects
    : (Array.isArray(siteData?.projectItems) && siteData.projectItems.length > 0)
      ? siteData.projectItems
      : [];

  const allProjectsList = rawList.filter(p => {
    if (!p) return false;
    if (p.isActive === false || p.status === 'inactive') return false;
    if (p.status === 'scheduled' && (!p.scheduledAt || new Date(p.scheduledAt) > new Date())) return false;
    const cleanSlug = (p.slug || '').toLowerCase();
    const cleanName = (p.name || '').toLowerCase();
    if (cleanSlug === 'funfair' || cleanName === 'funfair' || cleanSlug.includes('funfair')) return false;
    if (cleanSlug === 'skidz-play-spaces' || cleanName === 'skidz play spaces' || cleanSlug.includes('skidz')) return false;
    return true;
  });

  const cmsItem = allProjectsList.find(p => {
        const itemSlug = (p.slug && p.slug !== 'new-turnkey-project') ? normalizeSlug(p.slug) : normalizeSlug(p.name);
        const itemAlpha = cleanAlpha(p.slug || p.name);
        const nameAlpha = cleanAlpha(p.name);
        const idAlpha = cleanAlpha(p.id);

        // 1. Direct exact matches
        if (
          itemSlug === targetSlug ||
          itemAlpha === targetAlpha ||
          nameAlpha === targetAlpha ||
          idAlpha === targetAlpha
        ) {
          return true;
        }

        // 2. Prefix & substring fuzzy matches (e.g. rebounce <-> rebounce-game-zone, fizzyfox <-> fizzy-fox)
        if (targetAlpha && targetAlpha.length >= 3) {
          if (itemAlpha.startsWith(targetAlpha) || targetAlpha.startsWith(itemAlpha)) return true;
          if (nameAlpha.startsWith(targetAlpha) || targetAlpha.startsWith(nameAlpha)) return true;
          if (itemAlpha.includes(targetAlpha) || targetAlpha.includes(itemAlpha)) return true;
          if (nameAlpha.includes(targetAlpha) || targetAlpha.includes(nameAlpha)) return true;
        }

        if (targetSlug === 'new-turnkey-project' && normalizeSlug(p.slug) === 'new-turnkey-project') {
          return true;
        }
        return false;
      }) || null;

  const builtItem = Array.isArray(siteData?.builtProjects)
    ? siteData.builtProjects.find(p => {
        const itemSlug = normalizeSlug(p.slug || p.name);
        const itemAlpha = cleanAlpha(p.slug || p.name);
        const nameAlpha = cleanAlpha(p.name);
        const idAlpha = cleanAlpha(p.id);
        return itemSlug === targetSlug || itemAlpha === targetAlpha || nameAlpha === targetAlpha || idAlpha === targetAlpha;
      })
    : null;

  const resolvedItem = apiProject || cmsItem || (builtItem ? {
    name: builtItem.name,
    titleLine1: `${builtItem.name}: A`,
    titleLine2: "Turnkey ",
    titleLine2Black: "Entertainment Setup",
    titleLine3: `in ${builtItem.city || 'India'}`,
    description: `How Winera International designed, manufactured, and installed a complete turnkey game zone setup for ${builtItem.name} in ${builtItem.city || 'India'}, delivering a high-revenue entertainment venue from 3D planning to opening day.`,
    metaTitle: `${builtItem.name} Game Zone Setup in ${builtItem.city || 'India'} | Winera International`,
    metaDescription: `Explore how Winera International designed and built ${builtItem.name} in ${builtItem.city || 'India'}. Turnkey entertainment venue execution from empty space to opening day.`,
    type: builtItem.type || builtItem.category || "Game Zone Setup",
    location: builtItem.city ? `${builtItem.city}${builtItem.state ? `, ${builtItem.state}` : ''}` : "India",
    area: builtItem.area || "Turnkey Facility",
    clientWanted1: `The client wanted to create an unforgettable game zone destination in ${builtItem.city || 'India'} featuring multi-age amusement attractions for families and kids.`,
    clientWanted2: `They trusted Winera International as their single turnkey partner for 3D layout planning, equipment sourcing, installation, and complete venue execution.`,
    solution1: `At Winera International, we planned the complete space layout for ${builtItem.name} in ${builtItem.city || 'India'}, organizing attractions and seating for maximum footfall and smooth visitor flow.`,
    solution2: `The resulting venue delivers top-tier entertainment, reliable high-uptime equipment, and strong revenue performance from day one.`,
    imageUrl: builtItem.imageUrl || builtItem.img,
    img: builtItem.imageUrl || builtItem.img,
    clientImg: builtItem.clientImg || builtItem.imageUrl || builtItem.img,
    solutionImg: builtItem.solutionImg || builtItem.imageUrl || builtItem.img
  } : null);

  const staticDocProject = allProjectsList.find(p => {
    const itemSlug = normalizeSlug(p.slug || p.name);
    const itemAlpha = cleanAlpha(p.slug || p.name);
    return itemSlug === targetSlug || itemAlpha === targetAlpha;
  });

  const defaultProject = staticDocProject || {
    name: slug ? slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : "Featured Winera Project",
    titleLine1: `${slug ? slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : "Winera Project"}: A`,
    titleLine2: "Turnkey ",
    titleLine2Black: "Entertainment Setup",
    titleLine3: "by Winera International",
    description: "Designed, manufactured, and installed by Winera International — delivering a complete, high-revenue game zone setup from 3D planning to opening day.",
    metaTitle: `${slug ? slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : "Featured Winera Project"} Setup | Winera International`,
    metaDescription: `Explore how Winera International designed and built ${slug ? slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : "this project"}. Turnkey venue execution from empty floor to opening day.`,
    type: "Game Zone & Amusement Setup",
    location: "India",
    area: "Turnkey Facility",
    clientWanted1: "The client wanted to create an unforgettable entertainment space for families, gamers, and visitors of all ages.",
    clientWanted2: "They trusted Winera International as their single turnkey partner for 3D layout design, equipment sourcing, installation, and complete venue execution.",
    solution1: "Winera International executed the end-to-end setup — organizing high-energy attractions, VR simulators, and comfortable visitor areas for maximum footfall and smooth flow.",
    solution2: "The resulting venue delivers top-tier entertainment and strong revenue performance from day one.",
    mainImg: projHulaboo,
    bannerImg: projectBanner,
    clientImg: projectImage3,
    solutionImg: projectImage4,
    basicInfoBg: projectImage2Bg
  };

  const currentProject = resolvedItem ? {
    name: resolvedItem.name || defaultProject.name,
    titleLine1: resolvedItem.titleLine1 || defaultProject.titleLine1,
    titleLine2: resolvedItem.titleLine2 || defaultProject.titleLine2,
    titleLine2Black: resolvedItem.titleLine2Black || defaultProject.titleLine2Black,
    titleLine3: resolvedItem.titleLine3 || defaultProject.titleLine3,
    description: resolvedItem.description || defaultProject.description,
    metaTitle: resolvedItem.metaTitle || resolvedItem.seoTitle || defaultProject.metaTitle,
    metaDescription: resolvedItem.metaDescription || resolvedItem.seoDescription || defaultProject.metaDescription,
    type: resolvedItem.type || defaultProject.type,
    location: resolvedItem.city ? `${resolvedItem.city}${resolvedItem.state ? `, ${resolvedItem.state}` : ''}` : (resolvedItem.location || defaultProject.location),
    area: resolvedItem.area || defaultProject.area,
    clientWanted1: resolvedItem.clientWanted1 || defaultProject.clientWanted1,
    clientWanted2: resolvedItem.clientWanted2 || defaultProject.clientWanted2,
    solution1: resolvedItem.solution1 || defaultProject.solution1,
    solution2: resolvedItem.solution2 || defaultProject.solution2,
    mainImg: getValidImageUrl(resolvedItem.img || resolvedItem.imageUrl, defaultProject.mainImg),
    bannerImg: getValidImageUrl(resolvedItem.bannerImg || resolvedItem.coverImg, defaultProject.bannerImg || defaultProject.mainImg),
    clientImg: getValidImageUrl(resolvedItem.clientImg || resolvedItem.clientImageUrl, defaultProject.clientImg),
    solutionImg: getValidImageUrl(resolvedItem.solutionImg || resolvedItem.solutionImageUrl, defaultProject.solutionImg),
    galleryImages: (Array.isArray(resolvedItem.galleryImages) && resolvedItem.galleryImages.length > 0)
      ? resolvedItem.galleryImages.map(img => getValidImageUrl(img, img))
      : (Array.isArray(defaultProject.galleryImages) && defaultProject.galleryImages.length > 0)
        ? defaultProject.galleryImages
        : [
          resolvedItem.galleryImage1,
          resolvedItem.galleryImage2,
          resolvedItem.galleryImage3,
          resolvedItem.galleryImage4,
          resolvedItem.galleryImage5,
          resolvedItem.galleryImage6
        ].filter(Boolean),
    videoImg: resolvedItem.videoImg || resolvedItem.videoCoverUrl || defaultProject.videoImg,
    videoUrl: resolvedItem.videoUrl || resolvedItem.videoLink || '',
    basicInfoBg: getValidImageUrl(resolvedItem.basicInfoBg || resolvedItem.basicBg, defaultProject.basicInfoBg || ''),
    buttonText: resolvedItem.buttonText,
    buttonLink: resolvedItem.buttonLink,
    waMessage: resolvedItem.waMessage
  } : defaultProject;

  // Dynamic content sections from CMS siteData
  const heroData = siteData?.projectHero || {};
  const basicData = siteData?.projectBasicInfo || {};
  const galleryData = siteData?.projectGallery || {};
  const videoData = siteData?.projectVideo || {};

  const isFifthAlley = targetSlug === 'fifthalley-sport-bowling' || cleanAlpha(currentProject?.name || '').includes('fifthalley');
  const isHulaboo = targetSlug === 'hulaboo' || cleanAlpha(currentProject?.name || '').includes('hulaboo');
  const isLaneX = targetSlug === 'lanex-bowling-alley' || cleanAlpha(currentProject?.name || '').includes('lanex');
  const isPlayzonia = targetSlug === 'playzonia' || cleanAlpha(currentProject?.name || '').includes('playzonia');
  const isRebounce = targetSlug === 'rebounce' || cleanAlpha(currentProject?.name || '').includes('rebounce');
  const isSkadoosh = targetSlug === 'skadoosh-play-area' || cleanAlpha(currentProject?.name || '').includes('skadoosh');
  const isPopAPuddle = targetSlug === 'pop-a-puddle' || cleanAlpha(currentProject?.name || '').includes('popapuddle') || cleanAlpha(currentProject?.name || '').includes('pop a puddle');
  const bannerImg = getValidImageUrl(heroData.bannerImg, projectBanner);
  const mobileBannerImg = getValidImageUrl(heroData.mobileBgUrl, gameZoneMobileBanner);
  const breadcrumbHome = heroData.breadcrumbHome || 'Home';

  const strokeImg = yellowStrokeLine;
  const titleLine1 = currentProject.titleLine1;
  const titleLine2 = currentProject.titleLine2;
  const titleLine2Black = currentProject.titleLine2Black;
  const titleLine3 = currentProject.titleLine3;
  const description = currentProject.description;

  const buttonText = currentProject?.buttonText || siteData?.projectBlock?.buttonText || 'Get A Quote';

  let rawLink = currentProject?.buttonLink || siteData?.projectBlock?.buttonLink || 'https://wa.me/919157873576';
  let waMsg = currentProject?.waMessage || siteData?.projectBlock?.waMessage;

  // Extract base WhatsApp URL
  const baseLink = rawLink.split('?')[0];

  // If waMsg is not explicitly set, try extracting text from rawLink
  if (!waMsg && rawLink.includes('text=')) {
    try {
      const match = rawLink.match(/text=([^&]+)/);
      if (match && match[1]) {
        waMsg = decodeURIComponent(match[1]);
      }
    } catch (e) { }
  }

  // If waMsg is empty or generic without project reference, include the current project name
  if (!waMsg || waMsg.trim() === 'Hello Winera International! I want to get a project quote. Please share details. [Ref: Project Detail Page]') {
    const projName = currentProject?.name || 'this project';
    waMsg = `Hello Winera International! I want to get a project quote for ${projName}. Please share details. [Ref: Project Detail Page]`;
  }

  const buttonLink = `${baseLink}?text=${encodeURIComponent(waMsg)}`;
  const caseStudy = resolvedItem;

  const mainImage = isHulaboo
    ? "/assets/Hulaboo ( Surat )/1st Image.jpg"
    : (isLaneX
        ? (currentProject.mainImg && !currentProject.mainImg.includes('ix7eepjul52fmdfii3nf') ? currentProject.mainImg : "/assets/LaneX Bowling Alley ( Surat )/1st Image.jpg")
        : (isPlayzonia
            ? (currentProject.mainImg && !currentProject.mainImg.includes('ymswdjzfwqi5z7ksv7zd') ? currentProject.mainImg : "/assets/Playzonia Kids Play Area ( Surat )/1st Image.jpg")
            : (isRebounce
                ? (currentProject.mainImg && !currentProject.mainImg.includes('nri2vtjcndonajowvvqw') ? currentProject.mainImg : "/assets/Rebounce Game Zone ( Surat )/1st Image.jpg")
                : (isSkadoosh
                    ? (currentProject.mainImg || caseStudy?.mainImg || "/assets/Skadoosh ( Bengaluru )/1st image.jpg")
                    : (isPopAPuddle
                        ? (currentProject.mainImg || caseStudy?.mainImg || "/assets/Pop A Puddle ( Bengaluru )/1st image.jpg")
                        : (currentProject.mainImg || caseStudy?.mainImg))))));

  const basicBg = isFifthAlley
    ? "/assets/FifthAlley-Sport-Bowling/basic-information.jpg"
    : (isHulaboo
        ? "/assets/Hulaboo ( Surat )/Basic Information.jpg"
        : (isLaneX
            ? "/assets/LaneX Bowling Alley ( Surat )/Basic Information.jpg"
            : (isPlayzonia
                ? "/assets/Playzonia Kids Play Area ( Surat )/Basic Information.jpg"
                : (isRebounce
                    ? "/assets/Rebounce Game Zone ( Surat )/Basic Information.jpg"
                    : (isSkadoosh
                        ? (currentProject.basicInfoBg || caseStudy?.basicInfoBg || "/assets/Skadoosh ( Bengaluru )/Basic Information.jpg")
                        : (isPopAPuddle
                            ? (currentProject.basicInfoBg || caseStudy?.basicInfoBg || "/assets/Pop A Puddle ( Bengaluru )/Basic Detail.jpg")
                            : (currentProject.basicInfoBg || caseStudy?.basicInfoBg || getValidImageUrl(basicData.bgImg, projectImage2Bg))))))));
  const basicRows = [
    { label: 'Project Name', val: currentProject.name },
    { label: 'Project Type', val: currentProject.type },
    { label: 'Location', val: currentProject.location },
    { label: 'Total Area', val: currentProject.area }
  ];

  const clientTitlePrefix = 'What the ';
  const clientTitleCyan = 'Client Wanted';
  const clientP1 = currentProject.clientWanted1;
  const clientP2 = currentProject.clientWanted2;
  const clientImg = isHulaboo
    ? "/assets/Hulaboo ( Surat )/What the Client Wanted.jpg"
    : (isLaneX
        ? (currentProject.clientImg && !currentProject.clientImg.includes('igg4yrl7xhnxllqifpj7') ? currentProject.clientImg : "/assets/LaneX Bowling Alley ( Surat )/What the Client Wanted.jpg")
        : (isPlayzonia
            ? (currentProject.clientImg && !currentProject.clientImg.includes('olzpipldgl4mnb7c1y5q') ? currentProject.clientImg : "/assets/Playzonia Kids Play Area ( Surat )/What the Client Wanted.jpg")
            : (isRebounce
                ? (currentProject.clientImg && !currentProject.clientImg.includes('gy34ivaldlm7ia55iwci') ? currentProject.clientImg : "/assets/Rebounce Game Zone ( Surat )/What the Client Wanted.jpg")
                : (isSkadoosh
                    ? (currentProject.clientImg || caseStudy?.clientImg || "/assets/Skadoosh ( Bengaluru )/What the Client Wanted.jpg")
                    : (isPopAPuddle
                        ? (currentProject.clientImg || caseStudy?.clientImg || "/assets/Pop A Puddle ( Bengaluru )/What the client Wanted.webp")
                        : (currentProject.clientImg || caseStudy?.clientImg))))));

  const solutionTitleCyan = 'What Solution ';
  const solutionTitleSuffix = 'We Provide';
  const solutionP1 = currentProject.solution1;
  const solutionP2 = currentProject.solution2;
  const solutionImg = isHulaboo
    ? "/assets/Hulaboo ( Surat )/What Solution We Provide.webp"
    : (isLaneX
        ? (currentProject.solutionImg && !currentProject.solutionImg.includes('hifdo3jiuvbvu4cxkgq4') ? currentProject.solutionImg : "/assets/LaneX Bowling Alley ( Surat )/What Solution We Provide.webp")
        : (isPlayzonia
            ? (currentProject.solutionImg && !currentProject.solutionImg.includes('vxfee3fxtxt09nu04bd8') ? currentProject.solutionImg : "/assets/Playzonia Kids Play Area ( Surat )/What Solution We Provide.jpg")
            : (isRebounce
                ? (currentProject.solutionImg && !currentProject.solutionImg.includes('za8k8euyryqqt3r7xsbw') ? currentProject.solutionImg : "/assets/Rebounce Game Zone ( Surat )/What Solution We Provide.jpg")
                : (isSkadoosh
                    ? (currentProject.solutionImg || caseStudy?.solutionImg || "/assets/Skadoosh ( Bengaluru )/What Solution We Provide.webp")
                    : (isPopAPuddle
                        ? (currentProject.solutionImg || caseStudy?.solutionImg || "/assets/Pop A Puddle ( Bengaluru )/What Solution We Provide.jpg")
                        : (currentProject.solutionImg || caseStudy?.solutionImg))))));

  const galleryTitleCyan = 'Project ';
  const galleryTitleDark = 'Gallery';
  const galleryBg = getValidImageUrl(galleryData.bgImg, projectImagesBg);
  const defaultGalleryList = [
    projectBlock1,
    projectBlock2,
    projectBlock3,
    projectBlock1,
    projectBlock2,
    projectBlock3
  ];

  const cmsGalleryImages = isHulaboo
    ? [
        "/assets/Hulaboo ( Surat )/Gallery 1.jpg",
        "/assets/Hulaboo ( Surat )/Gallery 2.webp",
        "/assets/Hulaboo ( Surat )/Gallery 3.jpg",
        "/assets/Hulaboo ( Surat )/Gallery 4.jpg",
        "/assets/Hulaboo ( Surat )/Gallery 5.jpg",
        "/assets/Hulaboo ( Surat )/Gallery 6.jpg"
      ]
    : (isLaneX
        ? [
            "/assets/LaneX Bowling Alley ( Surat )/Gallery 1.jpg",
            "/assets/LaneX Bowling Alley ( Surat )/Gallery  2.webp",
            "/assets/LaneX Bowling Alley ( Surat )/Gallery  3.webp",
            "/assets/LaneX Bowling Alley ( Surat )/Gallery 4.webp",
            "/assets/LaneX Bowling Alley ( Surat )/Gallery 5.webp",
            "/assets/LaneX Bowling Alley ( Surat )/Gallery 6.webp"
          ]
        : (isPlayzonia
            ? [
                "/assets/Playzonia Kids Play Area ( Surat )/Gallery 1.jpg",
                "/assets/Playzonia Kids Play Area ( Surat )/Gallery  2.jpg",
                "/assets/Playzonia Kids Play Area ( Surat )/Gallery  3.jpg",
                "/assets/Playzonia Kids Play Area ( Surat )/Gallery  4.jpg",
                "/assets/Playzonia Kids Play Area ( Surat )/Gallery 5.jpg",
                "/assets/Playzonia Kids Play Area ( Surat )/Gallery  6.jpg"
              ]
            : (isRebounce
                ? [
                    "/assets/Rebounce Game Zone ( Surat )/Gallery 1.jpg",
                    "/assets/Rebounce Game Zone ( Surat )/Gallery 2.jpg",
                    "/assets/Rebounce Game Zone ( Surat )/Gallery 3.jpg",
                    "/assets/Rebounce Game Zone ( Surat )/Gallery 4.jpg",
                    "/assets/Rebounce Game Zone ( Surat )/Gallery 5.jpg",
                    "/assets/Rebounce Game Zone ( Surat )/Gallery 6.webp"
                  ]
                : (isSkadoosh
                    ? ((Array.isArray(currentProject.galleryImages) && currentProject.galleryImages.length > 0)
                        ? currentProject.galleryImages
                        : (caseStudy?.galleryImages || [
                            "/assets/Skadoosh ( Bengaluru )/Gallery 1.jpg",
                            "/assets/Skadoosh ( Bengaluru )/Gallery 2.jpg",
                            "/assets/Skadoosh ( Bengaluru )/Gallery 3.jpg",
                            "/assets/Skadoosh ( Bengaluru )/Gallery 4.webp",
                            "/assets/Skadoosh ( Bengaluru )/Gallery 5.jpg",
                            "/assets/Skadoosh ( Bengaluru )/Gallery 6.jpg",
                            "/assets/Skadoosh ( Bengaluru )/Gallery 7.webp",
                            "/assets/Skadoosh ( Bengaluru )/Gallery 8.webp",
                            "/assets/Skadoosh ( Bengaluru )/Gallery 9.webp",
                            "/assets/Skadoosh ( Bengaluru )/Gallery 10.webp",
                            "/assets/Skadoosh ( Bengaluru )/Gallery 11.webp",
                            "/assets/Skadoosh ( Bengaluru )/Gallery 12.webp"
                          ]))
                    : (isPopAPuddle
                        ? ((Array.isArray(currentProject.galleryImages) && currentProject.galleryImages.length > 0)
                            ? currentProject.galleryImages
                            : (caseStudy?.galleryImages || [
                                "/assets/Pop A Puddle ( Bengaluru )/Gallery 1.webp",
                                "/assets/Pop A Puddle ( Bengaluru )/Gallery 2.jpg",
                                "/assets/Pop A Puddle ( Bengaluru )/gallery 3.jpg",
                                "/assets/Pop A Puddle ( Bengaluru )/Gallery 4.jpg",
                                "/assets/Pop A Puddle ( Bengaluru )/Gallery 5.jpg",
                                "/assets/Pop A Puddle ( Bengaluru )/gallery 6.jpg",
                                "/assets/Pop A Puddle ( Bengaluru )/Gallery 7.webp",
                                "/assets/Pop A Puddle ( Bengaluru )/Gallary 8.webp",
                                "/assets/Pop A Puddle ( Bengaluru )/Gallery 9.webp",
                                "/assets/Pop A Puddle ( Bengaluru )/Gallery 10.webp",
                                "/assets/Pop A Puddle ( Bengaluru )/gallery 11.webp"
                              ]))
                        : ((Array.isArray(currentProject.galleryImages) && currentProject.galleryImages.length > 0)
                            ? currentProject.galleryImages
                            : ((caseStudy?.galleryImages && caseStudy.galleryImages.length > 0)
                                ? caseStudy.galleryImages
                                : (Array.isArray(galleryData.images) && galleryData.images.length > 0 ? galleryData.images : defaultGalleryList))))))));

  const galleryImages = cmsGalleryImages.map((imgUrl, idx) => {
    return getValidImageUrl(imgUrl, defaultGalleryList[idx % defaultGalleryList.length]);
  });

  const videoImg = getValidImageUrl(currentProject.videoImg || videoData.image, projectSectionVideo);
  const videoLink = currentProject.videoUrl || '';

  // Set page title, meta description, canonical, and dynamic JSON-LD for SEO
  const isMissingProject = Boolean(slug && projectLookupDone && !resolvedItem && !SEO_SCHEMAS[`/project/${targetSlug}`]);

  useEffect(() => {
    window.scrollTo(0, 0);

    if (isMissingProject) {
      setDynamicJsonLd(null);
      return;
    }

    setNoIndexRobots(false);
    const pageTitle = currentProject.metaTitle || `${currentProject.name} | Case Study | Winera International`;
    const metaDesc = currentProject.metaDescription || `Explore how Winera International designed and built ${currentProject.name} in ${currentProject.location}. Turnkey setup across ${currentProject.area}.`;
    document.title = pageTitle;

    let metaDesc_el = document.querySelector('meta[name="description"]');
    if (!metaDesc_el) {
      metaDesc_el = document.createElement('meta');
      metaDesc_el.setAttribute('name', 'description');
      document.head.appendChild(metaDesc_el);
    }
    metaDesc_el.setAttribute('content', metaDesc);

    // Canonical & OpenGraph URL Tag for Project
    const resolvedCanonical = currentProject.canonicalUrl && currentProject.canonicalUrl.trim()
      ? currentProject.canonicalUrl.trim()
      : `https://winera.in/project/${slug}`;

    let canonicalTag = document.querySelector("link[rel='canonical']");
    if (!canonicalTag) {
      canonicalTag = document.createElement('link');
      canonicalTag.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalTag);
    }
    canonicalTag.setAttribute('href', resolvedCanonical);

    let ogUrlTag = document.querySelector("meta[property='og:url']");
    if (!ogUrlTag) {
      ogUrlTag = document.createElement('meta');
      ogUrlTag.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrlTag);
    }
    ogUrlTag.setAttribute('content', resolvedCanonical);

    if (!SEO_SCHEMAS[`/project/${slug}`] && resolvedItem) {
      setDynamicJsonLd({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'ItemPage',
            '@id': `${resolvedCanonical}#webpage`,
            url: resolvedCanonical,
            name: pageTitle,
            description: metaDesc,
            inLanguage: 'en-IN',
            isPartOf: { '@type': 'WebSite', name: 'Winera International', url: 'https://winera.in/' },
            breadcrumb: { '@id': `${resolvedCanonical}#breadcrumb` },
            mainEntity: { '@id': `${resolvedCanonical}#project` }
          },
          {
            '@type': 'CreativeWork',
            '@id': `${resolvedCanonical}#project`,
            name: currentProject.name,
            headline: pageTitle,
            description: metaDesc,
            genre: currentProject.type || 'Game Zone Setup',
            image: currentProject.mainImg ? [currentProject.mainImg] : []
          },
          {
            '@type': 'BreadcrumbList',
            '@id': `${resolvedCanonical}#breadcrumb`,
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://winera.in/' },
              { '@type': 'ListItem', position: 2, name: 'Project', item: 'https://winera.in/project' },
              { '@type': 'ListItem', position: 3, name: currentProject.name, item: resolvedCanonical }
            ]
          }
        ]
      });
    }
  }, [slug, currentProject, isMissingProject, resolvedItem]);

  return (
    <div style={{ fontFamily: "'Open Sans', sans-serif", color: '#0f172a', background: '#F5F5F9', minHeight: '100vh', overflowX: 'hidden' }}>
      {/* HEADER */}
      <Header headerData={header} />

      {/* 1. HERO BANNER SECTION */}
      <section className="winera-project-hero-section" style={{
        position: 'relative',
        width: '100%',
        minHeight: 'auto',
        paddingTop: isPhone ? '55px' : '175px',
        paddingBottom: isPhone ? '0px' : '95px',
        aspectRatio: isPhone ? '941 / 550' : 'auto',
        background: isPhone ? `url(${mobileBannerImg}) center top / 100% 100% no-repeat` : `url(${bannerImg}) center top / 100% 100% no-repeat`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        color: '#ffffff',
        overflow: 'hidden'
      }}>
        <div style={{ maxWidth: '850px', margin: '0 auto', padding: '0 20px', zIndex: 2 }}>
          {/* Breadcrumb: Home › Project › Name */}
          <span className="winera-project-hero-h1" style={{
            fontSize: isPhone ? '1.05rem' : '21px',
            fontWeight: '900',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: isPhone ? '6px' : '8px',
            margin: 0,
            lineHeight: 1.3,
            textAlign: 'center',
            opacity: 0.95,
            textShadow: '0 2px 8px rgba(0, 0, 0, 0.6)'
          }}>
            <Link to="/" style={{ color: '#ffffff', textDecoration: 'none' }}>{breadcrumbHome}</Link>
            <span style={{ color: '#ffffff', fontWeight: '400' }}>&rsaquo;</span>
            <Link to="/project" style={{ color: '#ffffff', textDecoration: 'none' }}>Project</Link>
            <span style={{ color: '#ffffff', fontWeight: '400' }}>&rsaquo;</span>
            <span style={{ color: '#ffcd00', fontWeight: '900' }}>{currentProject.name}</span>
          </span>
        </div>
      </section>

      {/* 2. PROJECT BLOCK SECTION */}
      <section className="winera-project-block-section" style={{ padding: '40px 4vw 100px', maxWidth: '1240px', margin: '0 auto' }}>
        <div className="winera-project-block-grid" style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.35fr) minmax(0, 1fr)',
          gap: '40px 50px',
          alignItems: 'center'
        }}>
          {/* Content Side */}
          <div className="winera-project-block-text">
            <span
              aria-hidden="true"
              className="winera-section-heading-accent"
              style={{
                display: 'block',
                maxWidth: '100%',
                width: '300px',
                height: '8px',
                marginBottom: '12px',
                backgroundImage: `url(${strokeImg})`,
                backgroundSize: '100% 100%',
                backgroundRepeat: 'no-repeat'
              }}
            />

            <h1 style={{
              fontFamily: "'Black Han Sans', sans-serif",
              fontSize: '35px',
              fontWeight: '400',
              fontStyle: 'normal',
              letterSpacing: '0px',
              color: '#0f172a',
              lineHeight: 1.2,
              marginBottom: '14px',
              maxWidth: '680px',
              wordBreak: 'normal',
              overflowWrap: 'break-word'
            }}>
              {(() => {
                const cyanPart = [titleLine1, titleLine2].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
                const blackPart = [titleLine2Black, titleLine3].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
                return (
                  <>
                    <span style={{ color: '#00a8ff' }}>{cyanPart} </span>
                    <span style={{ color: '#0f172a' }}>{blackPart}</span>
                  </>
                );
              })()}
            </h1>

            <p
              style={{
                fontSize: '15px',
                color: '#475569',
                lineHeight: 1.65,
                fontWeight: '500',
                marginBottom: '16px',
                maxWidth: '700px'
              }}
              dangerouslySetInnerHTML={{ __html: sanitizeAndFormatHtml((description || '').replace(/\n/g, '<br/>')) }}
            />

            {/* Offset Yellow Backing + Cyan Pill Button */}
            <div className="winera-cyan-cta-wrapper winera-cyan-cta-wrapper-sm">
              <a
                href={buttonLink}
                target="_blank"
                rel="noreferrer"
                className="winera-cyan-cta-btn winera-cyan-cta-btn-sm">
                {buttonText}
              </a>
            </div>
          </div>

          {/* Image Side with Offset Cyan Border Frame */}
          <div className="winera-project-block-img" style={{ position: 'relative', display: 'flex', justifyContent: 'center', padding: '40px' }}>
            <div style={{
              position: 'relative',
              maxWidth: '340px',
              width: '100%',
              aspectRatio: '1 / 1'
            }}>
              <div className="winera-project-frame-bg" style={{
                position: 'absolute',
                inset: '-18px -20px -18px 22px',
                border: '2px solid #38bdf8',
                borderRadius: '10px',
                background: 'transparent',
                zIndex: 1,
                pointerEvents: 'none'
              }}></div>

              <img
                src={mainImage}
                alt={currentProject?.imgAlt || `${currentProject?.name || 'Commercial Game Zone Project'} Setup & Installation - Winera International`}
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '0px',
                  display: 'block',
                  position: 'relative',
                  zIndex: 2,
                  boxShadow: '0 15px 35px rgba(0,0,0,0.12)',
                  objectFit: 'cover'
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. BASIC INFORMATION CARD BLOCK */}
      <section className="winera-project-basic-section" style={{ padding: '0 4vw 45px', maxWidth: '1240px', margin: '0 auto' }}>
        <div className="winera-project-basic-card" style={{
          position: 'relative',
          width: '100%',
          backgroundImage: `url("${basicBg}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          borderRadius: '50px',
          padding: '38px 50px',
          boxShadow: '0 20px 50px rgba(0,0,0,0.18)',
          overflow: 'hidden',
          minHeight: 'auto',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center'
        }}>
          <div style={{ marginBottom: '20px' }}>
            <span
              aria-hidden="true"
              className="winera-section-heading-accent"
              style={{
                display: 'block',
                maxWidth: '100%',
                width: '240px',
                height: '8px',
                marginBottom: '10px',
                backgroundImage: `url(${strokeImg})`,
                backgroundSize: '100% 100%',
                backgroundRepeat: 'no-repeat'
              }}
            />
            <h2 style={{
              fontSize: '35px',
              fontWeight: '900',
              margin: 0,
              lineHeight: 1.15,
              textShadow: '0 4px 15px rgba(0,0,0,0.4)'
            }}>
              <span style={{ color: '#ffcd00' }}>Basic </span>
              <span style={{ color: '#ffffff' }}>Information</span>
            </h2>
          </div>

          <div className="winera-project-basic-table-box" style={{
            maxWidth: '520px',
            width: '100%',
            background: '#ffffff',
            borderRadius: '10px',
            border: '2px solid #ffcd00',
            boxShadow: '0 20px 45px rgba(0,0,0,0.25)',
            overflow: 'hidden',
            paddingBottom: '0px',
            marginTop: '15px',
            marginBottom: '15px'
          }}>
            {basicRows.map((row, rIdx) => (
              <div
                key={row.label || rIdx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '11px 30px',
                  borderBottom: rIdx === basicRows.length - 1 ? 'none' : '1px solid #e2e8f0'
                }}
              >
                <span style={{ fontSize: '14.5px', fontWeight: '800', color: '#0f172a', textAlign: 'left' }}>
                  {row.label}
                </span>
                <span style={{ fontSize: '14.5px', fontWeight: '500', color: '#334155', textAlign: 'right' }}>
                  {row.val}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. WHAT THE CLIENT WANTED BLOCK */}
      <section className="winera-project-client-section" style={{ padding: '30px 4vw 20px', maxWidth: '1240px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <span
            aria-hidden="true"
            className="winera-section-heading-accent"
            style={{
              display: 'inline-block',
              maxWidth: '100%',
              width: '280px',
              height: '8px',
              margin: '0 auto 8px',
              backgroundImage: `url(${strokeImg})`,
              backgroundSize: '100% 100%',
              backgroundRepeat: 'no-repeat'
            }}
          />
          <h2 style={{
            fontSize: '35px',
            fontWeight: '900',
            color: '#0f172a',
            margin: 0,
            lineHeight: 1.15
          }}>
            <span>{clientTitlePrefix}</span>
            <span style={{ color: '#00a8ff' }}>{clientTitleCyan}</span>
          </h2>
        </div>

        <div className="winera-project-client-grid" style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.1fr) minmax(0, 1fr)',
          gap: '20px',
          alignItems: 'center'
        }}>
          <div className="winera-project-client-text">
            {clientP2 ? (
              <MobileExpandableText
                preview={
                  <p
                    style={{ fontSize: '15px', color: '#475569', lineHeight: 1.65, fontWeight: '500', marginBottom: '16px' }}
                    dangerouslySetInnerHTML={{ __html: sanitizeAndFormatHtml((clientP1 || '').replace(/\n/g, '<br/>')) }}
                  />
                }
                expandedContent={
                  <p
                    style={{ fontSize: '15px', color: '#475569', lineHeight: 1.65, fontWeight: '500', margin: 0 }}
                    dangerouslySetInnerHTML={{ __html: sanitizeAndFormatHtml((clientP2 || '').replace(/\n/g, '<br/>')) }}
                  />
                }
              />
            ) : (
              <p
                style={{ fontSize: '15px', color: '#475569', lineHeight: 1.65, fontWeight: '500', margin: 0 }}
                dangerouslySetInnerHTML={{ __html: sanitizeAndFormatHtml((clientP1 || '').replace(/\n/g, '<br/>')) }}
              />
            )}
          </div>

          <div className="winera-project-client-img" style={{ display: 'flex', justifyContent: 'flex-start', padding: '16px 20px 16px 0' }}>
            <div style={{ position: 'relative', maxWidth: '430px', width: '100%', aspectRatio: '16 / 10' }}>
              <div style={{
                position: 'absolute',
                inset: '-16px -20px -16px 44px',
                border: '2px solid #38bdf8',
                zIndex: 1,
                pointerEvents: 'none'
              }}></div>
              <img
                src={clientImg}
                alt={currentProject?.clientImgAlt || `${currentProject?.name || 'Game Zone'} Client Requirements & Space Planning - Winera`}
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '0px',
                  display: 'block',
                  position: 'relative',
                  zIndex: 2,
                  boxShadow: '0 12px 30px rgba(0,0,0,0.1)',
                  objectFit: 'cover'
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. WHAT SOLUTION WE PROVIDE BLOCK */}
      <section className="winera-project-solution-section" style={{ padding: '20px 4vw 50px', maxWidth: '1240px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <span
            aria-hidden="true"
            className="winera-section-heading-accent"
            style={{
              display: 'inline-block',
              maxWidth: '100%',
              width: '280px',
              height: '8px',
              margin: '0 auto 8px',
              backgroundImage: `url(${strokeImg})`,
              backgroundSize: '100% 100%',
              backgroundRepeat: 'no-repeat'
            }}
          />
          <h2 style={{
            fontSize: '35px',
            fontWeight: '900',
            color: '#0f172a',
            margin: 0,
            lineHeight: 1.15
          }}>
            <span style={{ color: '#00a8ff' }}>{solutionTitleCyan}</span>
            <span>{solutionTitleSuffix}</span>
          </h2>
        </div>

        <div className="winera-project-solution-grid" style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.1fr)',
          gap: '50px',
          alignItems: 'center'
        }}>
          <div className="winera-project-solution-img" style={{ display: 'flex', justifyContent: 'flex-end', padding: '16px 0' }}>
            <div style={{ position: 'relative', maxWidth: '430px', width: '100%', aspectRatio: '16 / 10' }}>
              <div style={{
                position: 'absolute',
                inset: '-16px 44px -16px -20px',
                border: '2px solid #38bdf8',
                zIndex: 1,
                pointerEvents: 'none'
              }}></div>
              <img
                src={solutionImg}
                alt={currentProject?.solutionImgAlt || `${currentProject?.name || 'Game Zone'} Turnkey Setup Solution & Execution - Winera International`}
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '0px',
                  display: 'block',
                  position: 'relative',
                  zIndex: 2,
                  boxShadow: '0 12px 30px rgba(0,0,0,0.1)',
                  objectFit: 'cover'
                }}
              />
            </div>
          </div>

          <div className="winera-project-solution-text">
            {solutionP2 ? (
              <MobileExpandableText
                preview={
                  <p
                    style={{ fontSize: '15px', color: '#475569', lineHeight: 1.65, fontWeight: '500', marginBottom: '16px' }}
                    dangerouslySetInnerHTML={{ __html: sanitizeAndFormatHtml((solutionP1 || '').replace(/\n/g, '<br/>')) }}
                  />
                }
                expandedContent={
                  <p
                    style={{ fontSize: '15px', color: '#475569', lineHeight: 1.65, fontWeight: '500', margin: 0 }}
                    dangerouslySetInnerHTML={{ __html: sanitizeAndFormatHtml((solutionP2 || '').replace(/\n/g, '<br/>')) }}
                  />
                }
              />
            ) : (
              <p
                style={{ fontSize: '15px', color: '#475569', lineHeight: 1.65, fontWeight: '500', margin: 0 }}
                dangerouslySetInnerHTML={{ __html: sanitizeAndFormatHtml((solutionP1 || '').replace(/\n/g, '<br/>')) }}
              />
            )}
          </div>
        </div>
      </section>

      {/* 6. PROJECT GALLERY SECTION */}
      <section className="winera-project-gallery-section" style={{
        position: 'relative',
        width: '100%',
        padding: '105px 4vw 120px',
        background: 'linear-gradient(180deg, #c1edfc 0%, #dff4fe 20%, #f4faff 50%, #d8f1fe 80%, #ade9fe 100%)',
        margin: '20px 0 0',
        overflow: 'hidden'
      }}>
        {/* Top Decorative Cut Shape (Exact Original Asset Notch Cut) */}
        <div
          className="winera-project-gallery-top-cut"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            width: '100%',
            height: '80px',
            background: `url(${projectGalleryTopCut}) center top / 100% 100% no-repeat`,
            pointerEvents: 'none',
            zIndex: 3
          }}
        />

        {/* Bottom Decorative Cut Shape (Exact Original Asset Stepped Yellow Cut Matching Image 2) */}
        <div
          className="winera-project-gallery-bottom-cut"
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            width: '100%',
            height: '100px',
            background: `url(${projectGalleryBottomCut}) center bottom / 100% 100% no-repeat`,
            pointerEvents: 'none',
            zIndex: 3
          }}
        />

        <div style={{ maxWidth: '1240px', margin: '0 auto', textAlign: 'center', position: 'relative', zIndex: 2 }}>
          <motion.div
            className="winera-project-gallery-heading"
            initial={{ opacity: 0, y: -25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
            style={{ marginBottom: '45px' }}
          >
            <span
              aria-hidden="true"
              className="winera-section-heading-accent"
              style={{
                display: 'inline-block',
                maxWidth: '100%',
                width: '280px',
                height: '8px',
                margin: '0 auto 8px',
                backgroundImage: `url(${strokeImg})`,
                backgroundSize: '100% 100%',
                backgroundRepeat: 'no-repeat'
              }}
            />
            <h2 style={{ fontSize: '42px', fontWeight: '900', color: '#0f172a', margin: 0, lineHeight: 1.15 }}>
              <span style={{ color: '#00a8ff' }}>{galleryTitleCyan}</span>
              <span>{galleryTitleDark}</span>
            </h2>
          </motion.div>

          <div className="winera-project-gallery-grid" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '24px',
            maxWidth: '1000px',
            margin: '0 auto'
          }}>
            {galleryImages.slice(0, visibleGalleryCount).map((imgSrc, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 45, scale: 0.94 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{
                  duration: 0.55,
                  delay: (idx % 6) * 0.08,
                  ease: [0.22, 1, 0.36, 1]
                }}
                whileHover={{
                  y: -8,
                  scale: 1.025,
                  boxShadow: '0 20px 35px rgba(56, 189, 248, 0.25), 0 10px 20px rgba(0,0,0,0.12)'
                }}
                whileTap={{ scale: 0.98 }}
                style={{
                  borderRadius: '24px',
                  overflow: 'hidden',
                  boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                  cursor: 'pointer',
                  background: '#ffffff',
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  aspectRatio: '6 / 5'
                }}
              >
                <img
                  src={imgSrc}
                  alt={Array.isArray(currentProject?.galleryImagesAlt) && currentProject.galleryImagesAlt[idx] ? currentProject.galleryImagesAlt[idx] : `${currentProject?.name || 'Commercial Game Zone'} Installation Gallery Photo ${idx + 1} - Winera`}
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: '24px',
                    display: 'block',
                    objectFit: 'cover'
                  }}
                />
              </motion.div>
            ))}
          </div>

          {galleryImages.length > visibleGalleryCount && (
            <div style={{ textAlign: 'center', marginTop: '36px' }}>
              <motion.button
                type="button"
                onClick={() => setVisibleGalleryCount((prev) => prev + 9)}
                whileHover={{ y: -2, scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                style={{
                  background: '#00a8ff',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '13px 34px',
                  fontFamily: "'Montserrat', sans-serif",
                  fontSize: '15px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '4px 4px 0px #ffcd00',
                  transition: 'all 0.2s ease'
                }}
              >
                Load More
              </motion.button>
            </div>
          )}
        </div>
      </section>

      {/* 7. PROJECT VIDEO SHOWCASE SECTION - Only rendered when genuine video exists */}
      {isValidVideoUrl(videoLink) && (
        <section className="winera-project-video-section" style={{ padding: '60px 4vw 90px', maxWidth: '1060px', margin: '0 auto', textAlign: 'center' }}>
          <motion.button
            className="winera-project-video-btn"
            onClick={() => openVideoModal(videoLink, `${currentProject.name} Showcase`)}
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.6 }}
            whileHover={{ y: -8, scale: 1.02, boxShadow: '0 25px 50px rgba(0,0,0,0.25)' }}
            whileTap={{ scale: 0.98 }}
            aria-label="Play Project Showcase Video"
            style={{
              display: 'block',
              position: 'relative',
              width: '100%',
              borderRadius: '28px',
              overflow: 'hidden',
              boxShadow: '0 12px 35px rgba(0,0,0,0.12)',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              background: '#0f172a',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden'
            }}
          >
            <img
              className="winera-project-video-img"
              src={videoImg}
              alt={currentProject?.videoAlt || `${currentProject?.name || 'Commercial Game Zone'} Video Walkthrough & Tour - Winera`}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = projectSectionVideo;
              }}
              style={{ width: '100%', height: 'auto', display: 'block', borderRadius: '28px' }}
            />

            {/* Subtle Video Vignette Overlay for Crisp Contrast */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'radial-gradient(circle at center, rgba(15, 23, 42, 0.2) 0%, rgba(15, 23, 42, 0.45) 100%)',
                borderRadius: '28px',
                pointerEvents: 'none'
              }}
            />

            {/* Central Pulsing Play Button Badge */}
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                pointerEvents: 'none',
                zIndex: 3
              }}
            >
              {/* Outer Expanding Pulse Ring */}
              <motion.div
                animate={{
                  scale: [1, 1.45, 1],
                  opacity: [0.7, 0, 0.7]
                }}
                transition={{
                  duration: 2.2,
                  repeat: Infinity,
                  ease: 'easeInOut'
                }}
                style={{
                  position: 'absolute',
                  width: isPhone ? '75px' : '96px',
                  height: isPhone ? '75px' : '96px',
                  borderRadius: '50%',
                  background: 'rgba(56, 189, 248, 0.35)',
                  border: '2px solid rgba(56, 189, 248, 0.7)'
                }}
              />

              {/* Glowing Brand Play Button */}
              <div
                style={{
                  position: 'relative',
                  width: isPhone ? '58px' : '76px',
                  height: isPhone ? '58px' : '76px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
                  boxShadow: '0 8px 30px rgba(56, 189, 248, 0.6), 0 0 25px rgba(255, 255, 255, 0.5)',
                  border: '3px solid #ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'transform 0.3s ease'
                }}
              >
                <Play
                  style={{
                    width: isPhone ? '24px' : '30px',
                    height: isPhone ? '24px' : '30px',
                    color: '#ffffff',
                    fill: '#ffffff',
                    marginLeft: '4px'
                  }}
                />
              </div>
            </div>
          </motion.button>
        </section>
      )}

      {/* 8. OUR RECENT PROJECTS MARQUEE */}
      <ProjectsMarqueeSection
        siteData={siteData}
        projects={siteData?.builtProjects}
        showTopHeader={false}
        simpleTitle="Our *Recent Projects*"
        showBottomButton={true}
        buttonText="View All Projects"
      />

      {/* 9. RELATED PRODUCTS SECTION */}
      <RelatedProductsSection sectionData={siteData?.projectRelated} />

      {/* 10. CTA BANNER SECTION (Synced with Admin Panel → Projects Page → 3. Bottom CTA Graphic Banner) */}
      <CtaBanner
        showOverlay={false}
        align="center"
        buttonTheme="yellow"
        titleFontSize="38px"
        sectionPadding="40px 4vw 60px"
        containerPadding="25px 40px"
        showTextShadow={false}
        bgUrl={
          siteData?.projectCta?.bgUrl && !siteData.projectCta.bgUrl.includes('project-lastbg')
            ? getValidImageUrl(siteData.projectCta.bgUrl, projectCtaBg)
            : null
        }
        bgAlt={siteData?.projectCta?.bgAlt || "Planning a Game Zone of Your Own? Commercial Game Zone Setup Consultation - Winera"}
        bg={projectCtaBg}
        tagline={null}
        title={
          siteData?.projectCta?.title ? (
            renderProjectCtaTitle(siteData.projectCta.title, "*Planning a Game Zone* <cyan>of Your Own?</cyan>", "#38bdf8")
          ) : (
            <>
              <span style={{ color: '#ffcd00' }}>
                Planning a Game Zone{' '}
              </span>
              <span style={{ color: '#38bdf8' }}>
                of Your Own?
              </span>
            </>
          )
        }
        subtitle={null}
        description={
          siteData?.projectCta?.description !== undefined
            ? siteData.projectCta.description
            : "Give us the space, and we'll deliver a complete game zone — planned, built, and ready to play. Your only job is to open the doors."
        }
        descriptionFontSize="19px"
        buttonText={
          siteData?.projectCta?.buttonText !== undefined
            ? siteData.projectCta.buttonText
            : "Get a Free Consultation"
        }
        buttonLink={
          siteData?.projectCta?.buttonLink !== undefined
            ? siteData.projectCta.buttonLink
            : "https://wa.me/919157873576"
        }
      />

      {/* FOOTER */}
      <Footer footerData={footer} />
    </div>
  );
}
