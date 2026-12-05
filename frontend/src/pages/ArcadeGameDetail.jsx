import React, { useEffect, useState, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import CtaBanner from '../components/CtaBanner';
import YellowStrokeLine from '../components/YellowStrokeLine';
const arcadegame1Bg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345630/winera_uploads/uxyfn86dept4hu7geyyq.png";
const arcadegamesImg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345630/winera_uploads/bwrkmv2tzczs7ciayqn5.png";
const bikeArcade = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345630/winera_uploads/schxkoaxrvkg5cdfqatw.jpg";
const yellowBrushAccent = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345696/winera_uploads/kllqvzchxecftuxi6zdn.png";
const superAirHockeyImg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345686/winera_uploads/r9ri8fdp1zn23qijsqbb.jpg";
const puckCarnivalAirHockeyImg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345678/winera_uploads/hgufw9unaxafrouason3.jpg";
const dazzlingAirHockeyImg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345647/winera_uploads/powuv61epkppbuxyouph.jpg";
const auroraAirHockeyImg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345631/winera_uploads/dy0jbj6daxse0hxazo8t.jpg";
const ochaAirHockeyImg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345673/winera_uploads/xhpnlwznawws0pul4qqh.jpg";
const aeroXAirHockeyImg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345525/winera_uploads/lchcicvnp2rz8bplwljd.jpg";
const arcadeCtaBg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345623/winera_uploads/gqyx5q0t4y7o8lereesb.png";
const ctaArcade = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345647/winera_uploads/wrwlxquyxiiygubzvzlx.jpg";
const arcadeHall = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345623/winera_uploads/ctowdzk3h7ee5rxb2vpn.jpg";
const arcadeBoy = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345623/winera_uploads/lxgyufz5gdfquteol0qq.jpg";
const arcadeBtn1 = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345623/winera_uploads/xtjd65gysrqdivf2r7dr.png";
const arcadeBtn2 = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345623/winera_uploads/fodpz7ahy3ykljl8tfy9.png";

import { 
  ChevronUp, ChevronDown, ChevronLeft, ChevronRight, MoveHorizontal, Box, Ruler, MessageCircle, ArrowRight, Star 
} from 'lucide-react';
import { fetchArcadeProductBySlug, fetchVrGameBySlug } from '../services/api';
import { isValidVideoUrl } from '../utils/videoUtils';
import { resolveProductRating } from '../utils/productRating';
import NotFoundPage from './NotFoundPage';

const getValidImageUrl = (url, fallback) => {
  if (!url || typeof url !== 'string' || url.trim() === '') {
    return fallback;
  }
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:') || url.startsWith('/uploads')) {
    return url;
  }
  return url;
};

// Helper to extract canonical image signature without extensions, folder differences or _vr suffixes
const getImageSignature = (url) => {
  if (!url || typeof url !== 'string') return '';
  const clean = url.split('?')[0].split('#')[0];
  const filename = clean.split('/').pop() || '';
  return filename
    .toLowerCase()
    .replace(/\.(webp|jpg|jpeg|png|gif|svg|avif)$/i, '')
    .replace(/(_vr|-vr)$/i, '')
    .replace(/[-_]v\d+$/i, '')
    .trim();
};

// Deduplicate image URLs to eliminate any identical photos regardless of folder or file format
const dedupeImageUrls = (urls, baseImg = null) => {
  if (!Array.isArray(urls)) return [];
  const result = [];
  const seenUrls = new Set();
  const seenSigs = new Set();

  if (baseImg && typeof baseImg === 'string' && baseImg.trim() !== '') {
    const cleanBase = baseImg.replace(/\/f_auto,q_auto\//g, '/').replace(/\/+$/, '').trim().toLowerCase();
    const baseSig = getImageSignature(baseImg);
    seenUrls.add(cleanBase);
    if (baseSig) seenSigs.add(baseSig);
    result.push(baseImg);
  }

  for (const u of urls) {
    if (!u || typeof u !== 'string' || u.trim() === '') continue;
    const clean = u.replace(/\/f_auto,q_auto\//g, '/').replace(/\/+$/, '').trim().toLowerCase();
    const sig = getImageSignature(u);
    const isDup = seenUrls.has(clean) || (sig && seenSigs.has(sig));
    if (!isDup) {
      seenUrls.add(clean);
      if (sig) seenSigs.add(sig);
      result.push(u);
    }
  }

  return result;
};

// Arcade Products Database Mapping all dynamic game detail content
export const arcadeProductsData = {
  'parkour-motor-2-dx': {
    slug: 'parkour-motor-2-dx',
    name: 'Parkour Motor II (DX)',
    nameBase: 'Parkour Motor ',
    nameHighlight: 'II (DX)',
    category: 'Bike Racing Game',
    tagline: 'High-Performance Dual Player Commercial Motorbike Racing Simulator',
    img: arcadegamesImg,
    heroBg: arcadegame1Bg,
    gallery: [arcadegamesImg],
    specs: {
      power: '880 W',
      voltage: '220v',
      category: 'Bike Racing Game',
      players: '2 Player',
      material: 'Imported',
      width: '2140 mm',
      depth: '2310 mm',
      height: '2490 mm'
    },
    videoUrl: '',
    quoteUrl: 'https://wa.me/919157873576?text=Hello%20Winera,%20I%20want%20a%20quote%20for%20Parkour%20Motor%20II%20(DX)'
  },
  'manx-tt-32': {
    slug: 'manx-tt-32',
    name: 'MANX TT 32"',
    nameBase: 'MANX TT ',
    nameHighlight: '32"',
    category: 'Bike Racing Game',
    tagline: 'Classic High-Velocity Arcade Motorcycle Simulator',
    img: bikeArcade,
    heroBg: arcadegame1Bg,
    gallery: [bikeArcade],
    specs: {
      power: '500 W',
      voltage: '220v',
      category: 'Bike Racing Game',
      players: '2 Player',
      material: 'Imported',
      width: '2150 mm',
      depth: '1900 mm',
      height: '1700 mm'
    },
    videoUrl: '',
    quoteUrl: 'https://wa.me/919157873576?text=Hello%20Winera,%20I%20want%20a%20quote%20for%20MANX%20TT%2032"'
  },
  'super-air-hockey': {
    slug: 'super-air-hockey',
    name: 'Super Air Hockey',
    nameBase: 'Super Air ',
    nameHighlight: 'Hockey',
    category: 'Arcade Games',
    tagline: 'Commercial Grade Heavy-Duty Air Hockey Table',
    img: superAirHockeyImg,
    heroBg: arcadegame1Bg,
    gallery: [superAirHockeyImg, puckCarnivalAirHockeyImg, dazzlingAirHockeyImg, aeroXAirHockeyImg],
    specs: {
      power: '450 W',
      voltage: '220v',
      category: 'Air Hockey',
      players: '2 Player',
      material: 'Stainless Steel & Aluminum',
      width: '2100 mm',
      depth: '1200 mm',
      height: '820 mm'
    },
    videoUrl: '',
    quoteUrl: 'https://wa.me/919157873576?text=Hello%20Winera,%20I%20want%20a%20quote%20for%20Super%20Air%20Hockey'
  },
  'puck-carnival-air-hockey': {
    slug: 'puck-carnival-air-hockey',
    name: 'Puck Carnival Air Hockey',
    nameBase: 'Puck Carnival ',
    nameHighlight: 'Air Hockey',
    category: 'Arcade Games',
    tagline: 'Multi-Puck Carnival Style Arcade Air Hockey Machine',
    img: puckCarnivalAirHockeyImg,
    heroBg: arcadegame1Bg,
    gallery: [puckCarnivalAirHockeyImg, superAirHockeyImg, dazzlingAirHockeyImg, auroraAirHockeyImg],
    specs: {
      power: '600 W',
      voltage: '220v',
      category: 'Air Hockey',
      players: '2-4 Player',
      material: 'Heavy Commercial Polycarbonate',
      width: '2200 mm',
      depth: '1350 mm',
      height: '850 mm'
    },
    videoUrl: '',
    quoteUrl: 'https://wa.me/919157873576?text=Hello%20Winera,%20I%20want%20a%20quote%20for%20Puck%20Carnival%20Air%20Hockey'
  },
  'dazzling-air-hockey-multi-puck': {
    slug: 'dazzling-air-hockey-multi-puck',
    name: 'Dazzling Air Hockey - Multi Puck',
    nameBase: 'Dazzling Air Hockey ',
    nameHighlight: 'Multi Puck',
    category: 'Arcade Games',
    tagline: 'LED Illuminated Multi-Puck Arcade Air Hockey Table',
    img: dazzlingAirHockeyImg,
    heroBg: arcadegame1Bg,
    gallery: [dazzlingAirHockeyImg, puckCarnivalAirHockeyImg, superAirHockeyImg, auroraAirHockeyImg],
    specs: {
      power: '700 W',
      voltage: '220v',
      category: 'Air Hockey',
      players: '2-4 Player',
      material: 'Tempered Glass & Steel Frame',
      width: '2250 mm',
      depth: '1400 mm',
      height: '900 mm'
    },
    videoUrl: '',
    quoteUrl: 'https://wa.me/919157873576?text=Hello%20Winera,%20I%20want%20a%20quote%20for%20Dazzling%20Air%20Hockey'
  },
  'aurora-air-hockey': {
    slug: 'aurora-air-hockey',
    name: 'Aurora Air Hockey',
    nameBase: 'Aurora Air ',
    nameHighlight: 'Hockey',
    category: 'Arcade Games',
    tagline: 'High-Power Blower Tournament Air Hockey Table',
    img: auroraAirHockeyImg,
    heroBg: arcadegame1Bg,
    gallery: [auroraAirHockeyImg, dazzlingAirHockeyImg, superAirHockeyImg, ochaAirHockeyImg],
    specs: {
      power: '500 W',
      voltage: '220v',
      category: 'Air Hockey',
      players: '2 Player',
      material: 'Aluminum Railing & High-Grade MDF',
      width: '2150 mm',
      depth: '1250 mm',
      height: '830 mm'
    },
    videoUrl: '',
    quoteUrl: 'https://wa.me/919157873576?text=Hello%20Winera,%20I%20want%20a%20quote%20for%20Aurora%20Air%20Hockey'
  },
  'ocha-air-hockey': {
    slug: 'ocha-air-hockey',
    name: 'Ocha Air Hockey',
    nameBase: 'Ocha Air ',
    nameHighlight: 'Hockey',
    category: 'Arcade Games',
    tagline: 'Compact & Stylish Arcade Air Hockey Machine',
    img: ochaAirHockeyImg,
    heroBg: arcadegame1Bg,
    gallery: [ochaAirHockeyImg, auroraAirHockeyImg, superAirHockeyImg, aeroXAirHockeyImg],
    specs: {
      power: '400 W',
      voltage: '220v',
      category: 'Air Hockey',
      players: '2 Player',
      material: 'Imported Acrylic Top',
      width: '1980 mm',
      depth: '1100 mm',
      height: '800 mm'
    },
    videoUrl: '',
    quoteUrl: 'https://wa.me/919157873576?text=Hello%20Winera,%20I%20want%20a%20quote%20for%20Ocha%20Air%20Hockey'
  },
  'aero-x-air-hockey': {
    slug: 'aero-x-air-hockey',
    name: 'Aero X Air Hockey',
    nameBase: 'Aero X Air ',
    nameHighlight: 'Hockey',
    category: 'Arcade Games',
    tagline: 'Next-Gen Arcade Air Hockey Table with Ticket Dispenser',
    img: aeroXAirHockeyImg,
    heroBg: arcadegame1Bg,
    gallery: [aeroXAirHockeyImg, ochaAirHockeyImg, puckCarnivalAirHockeyImg, superAirHockeyImg],
    specs: {
      power: '550 W',
      voltage: '220v',
      category: 'Air Hockey',
      players: '2 Player',
      material: 'Stainless Steel Construction',
      width: '2180 mm',
      depth: '1280 mm',
      height: '860 mm'
    },
    videoUrl: '',
    quoteUrl: 'https://wa.me/919157873576?text=Hello%20Winera,%20I%20want%20a%20quote%20for%20Aero%20X%20Air%20Hockey'
  },
  'astrology-cointopia': {
    slug: 'astrology-cointopia',
    name: 'Astrology Cointopia',
    nameBase: 'Astrology ',
    nameHighlight: 'Cointopia',
    category: 'Claw Machine',
    tagline: 'Commercial High-Earning Astrology Cointopia Coin & Prize Machine',
    img: arcadegamesImg,
    heroBg: arcadegame1Bg,
    gallery: [arcadegamesImg],
    specs: {
      power: '280 W',
      voltage: '220v',
      category: 'Claw Machine',
      players: '1 Player',
      material: 'High-Strength Acrylic & Steel',
      width: '950 mm',
      depth: '900 mm',
      height: '2100 mm'
    },
    videoUrl: '',
    quoteUrl: 'https://wa.me/919157873576?text=Hello%20Winera,%20I%20want%20a%20quote%20for%20Astrology%20Cointopia'
  },
  'astrology-capsule-version': {
    slug: 'astrology-capsule-version',
    name: 'Astrology Capsule Version',
    nameBase: 'Astrology Capsule ',
    nameHighlight: 'Version',
    category: 'Claw Machine',
    tagline: 'Interactive Capsule Prize & Gashapon Vending Arcade Machine',
    img: arcadegamesImg,
    heroBg: arcadegame1Bg,
    gallery: [arcadegamesImg],
    specs: {
      power: '220 W',
      voltage: '220v',
      category: 'Capsule Machine',
      players: '1 Player',
      material: 'Imported ABS & Steel Structure',
      width: '880 mm',
      depth: '850 mm',
      height: '1950 mm'
    },
    videoUrl: '',
    quoteUrl: 'https://wa.me/919157873576?text=Hello%20Winera,%20I%20want%20a%20quote%20for%20Astrology%20Capsule%20Version'
  },
  'basketball-star': {
    slug: 'basketball-star',
    name: 'Basketball Star',
    nameBase: 'Basketball ',
    nameHighlight: 'Star',
    category: 'Redemption Game',
    tagline: 'Commercial LED Moving Hoop Arcade Basketball Simulator',
    img: superAirHockeyImg,
    heroBg: arcadegame1Bg,
    gallery: [superAirHockeyImg],
    specs: {
      power: '350 W',
      voltage: '220v',
      category: 'Sports Simulator',
      players: '1-2 Player',
      material: 'Heavy Duty Steel & Polycarbonate',
      width: '1050 mm',
      depth: '2500 mm',
      height: '2400 mm'
    },
    videoUrl: '',
    quoteUrl: 'https://wa.me/919157873576?text=Hello%20Winera,%20I%20want%20a%20quote%20for%20Basketball%20Star'
  },
  'pinball-storm': {
    slug: 'pinball-storm',
    name: 'Pinball Storm',
    nameBase: 'Pinball ',
    nameHighlight: 'Storm',
    category: 'Arcade Games',
    tagline: 'Dynamic Digital Arcade Pinball Simulator with High-Score Display',
    img: aeroXAirHockeyImg,
    heroBg: arcadegame1Bg,
    gallery: [aeroXAirHockeyImg],
    specs: {
      power: '400 W',
      voltage: '220v',
      category: 'Pinball Arcade',
      players: '1 Player',
      material: 'Tempered Glass & Solid Timber Frame',
      width: '800 mm',
      depth: '1400 mm',
      height: '1900 mm'
    },
    videoUrl: '',
    quoteUrl: 'https://wa.me/919157873576?text=Hello%20Winera,%20I%20want%20a%20quote%20for%20Pinball%20Storm'
  },
  'larva-kids-ride': {
    slug: 'larva-kids-ride',
    name: 'Larva Kids Ride',
    nameBase: 'Larva ',
    nameHighlight: 'Kids Ride',
    category: 'Kiddy Ride',
    tagline: 'Animated Coin-Operated Dynamic Motion Ride for Children',
    img: arcadegamesImg,
    heroBg: arcadegame1Bg,
    gallery: [arcadegamesImg],
    specs: {
      power: '180 W',
      voltage: '220v',
      category: 'Kiddy Ride',
      players: '1-2 Kids',
      material: 'Eco-friendly Fiberglass & Non-toxic Paint',
      width: '1200 mm',
      depth: '850 mm',
      height: '1100 mm'
    },
    videoUrl: '',
    quoteUrl: 'https://wa.me/919157873576?text=Hello%20Winera,%20I%20want%20a%20quote%20for%20Larva%20Kids%20Ride'
  },
  'toy-story-plush-claw-machine': {
    slug: 'toy-story-plush-claw-machine',
    name: 'Toy Story Plush Claw Machine',
    nameBase: 'Toy Story Plush ',
    nameHighlight: 'Claw Machine',
    category: 'Claw Machine',
    tagline: 'Commercial Grade Plush Prize Claw Crane Game',
    img: arcadegamesImg,
    heroBg: arcadegame1Bg,
    gallery: [arcadegamesImg],
    specs: {
      power: '250 W',
      voltage: '220v',
      category: 'Claw Machine',
      players: '1 Player',
      material: 'Reinforced Metal & Acrylic',
      width: '900 mm',
      depth: '880 mm',
      height: '2000 mm'
    },
    videoUrl: '',
    quoteUrl: 'https://wa.me/919157873576?text=Hello%20Winera,%20I%20want%20a%20quote%20for%20Toy%20Story%20Plush%20Claw%20Machine'
  },
  'lucky-catcher-crane-machine': {
    slug: 'lucky-catcher-crane-machine',
    name: 'Lucky Catcher Crane Machine',
    nameBase: 'Lucky Catcher ',
    nameHighlight: 'Crane Machine',
    category: 'Claw Machine',
    tagline: 'High Earning LED Claw Machine for Malls and Gaming Zones',
    img: arcadegamesImg,
    heroBg: arcadegame1Bg,
    gallery: [arcadegamesImg],
    specs: {
      power: '260 W',
      voltage: '220v',
      category: 'Claw Machine',
      players: '1 Player',
      material: 'High-Gloss Steel & LED Strips',
      width: '920 mm',
      depth: '890 mm',
      height: '2050 mm'
    },
    videoUrl: '',
    quoteUrl: 'https://wa.me/919157873576?text=Hello%20Winera,%20I%20want%20a%20quote%20for%20Lucky%20Catcher%20Crane%20Machine'
  },
  'happy-carousel-kiddy-ride': {
    slug: 'happy-carousel-kiddy-ride',
    name: 'Happy Carousel Kiddy Ride',
    nameBase: 'Happy Carousel ',
    nameHighlight: 'Kiddy Ride',
    category: 'Kiddy Ride',
    tagline: 'Interactive Coin-Operated Carousel Ride for Kids and Toddlers',
    img: arcadegamesImg,
    heroBg: arcadegame1Bg,
    gallery: [arcadegamesImg],
    specs: {
      power: '350 W',
      voltage: '220v',
      category: 'Kiddy Ride',
      players: '3 Kids',
      material: 'Reinforced Fiberglass & Steel Frame',
      width: '1400 mm',
      depth: '1400 mm',
      height: '1800 mm'
    },
    videoUrl: '',
    quoteUrl: 'https://wa.me/919157873576?text=Hello%20Winera,%20I%20want%20a%20quote%20for%20Happy%20Carousel%20Kiddy%20Ride'
  },
  'super-speed-mini-racer': {
    slug: 'super-speed-mini-racer',
    name: 'Super Speed Mini Racer',
    nameBase: 'Super Speed ',
    nameHighlight: 'Mini Racer',
    category: 'Kiddy Ride',
    tagline: 'Safe, Colorful Mini Racing Motion Ride for Children',
    img: bikeArcade,
    heroBg: arcadegame1Bg,
    gallery: [bikeArcade],
    specs: {
      power: '220 W',
      voltage: '220v',
      category: 'Kiddy Ride',
      players: '1 Kid',
      material: 'Commercial Grade ABS & Steel Chassis',
      width: '1100 mm',
      depth: '800 mm',
      height: '1050 mm'
    },
    videoUrl: '',
    quoteUrl: 'https://wa.me/919157873576?text=Hello%20Winera,%20I%20want%20a%20quote%20for%20Super%20Speed%20Mini%20Racer'
  },
  'speed-driver-5-twin-motion': {
    slug: 'speed-driver-5-twin-motion',
    name: 'Speed Driver 5 Twin Motion',
    nameBase: 'Speed Driver 5 ',
    nameHighlight: 'Twin Motion',
    category: 'Car Racing Game',
    tagline: 'Motion Force-Feedback Twin Car Racing Arcade Machine with HD Screen',
    img: arcadegamesImg,
    heroBg: arcadegame1Bg,
    gallery: [arcadegamesImg],
    specs: {
      power: '900 W',
      voltage: '220v',
      category: 'Car Racing Simulator',
      players: '2 Players',
      material: 'Commercial Steel Chassis & Motion Base',
      width: '2100 mm',
      depth: '1750 mm',
      height: '2100 mm'
    },
    videoUrl: '',
    quoteUrl: 'https://wa.me/919157873576?text=Hello%20Winera,%20I%20want%20a%20quote%20for%20Speed%20Driver%205%20Twin%20Motion'
  },
  'outrun-2-supercar-simulator': {
    slug: 'outrun-2-supercar-simulator',
    name: 'OutRun 2 Supercar Simulator',
    nameBase: 'OutRun 2 ',
    nameHighlight: 'Supercar Simulator',
    category: 'Car Racing Game',
    tagline: 'Ultra-Dynamic Force Feedback Supercar Racing Simulator',
    img: bikeArcade,
    heroBg: arcadegame1Bg,
    gallery: [bikeArcade],
    specs: {
      power: '850 W',
      voltage: '220v',
      category: 'Car Racing Simulator',
      players: '1-2 Players',
      material: 'Imported Steel & Dual HD Displays',
      width: '2000 mm',
      depth: '1650 mm',
      height: '2050 mm'
    },
    videoUrl: '',
    quoteUrl: 'https://wa.me/919157873576?text=Hello%20Winera,%20I%20want%20a%20quote%20for%20OutRun%202%20Supercar%20Simulator'
  },
  'scarlet-dawn-dual-gun-shooter': {
    slug: 'scarlet-dawn-dual-gun-shooter',
    name: 'Scarlet Dawn Dual Gun Shooter',
    nameBase: 'Scarlet Dawn ',
    nameHighlight: 'Dual Gun Shooter',
    category: 'Shooting Games',
    tagline: 'Two-Player Recoil Force Arcade Gun Shooter with Immersive Sound',
    img: arcadegamesImg,
    heroBg: arcadegame1Bg,
    gallery: [arcadegamesImg],
    specs: {
      power: '650 W',
      voltage: '220v',
      category: 'Shooting Game',
      players: '2 Players',
      material: 'Heavy Duty Steel & 55" HD Screen',
      width: '1600 mm',
      depth: '1800 mm',
      height: '2250 mm'
    },
    videoUrl: '',
    quoteUrl: 'https://wa.me/919157873576?text=Hello%20Winera,%20I%20want%20a%20quote%20for%20Scarlet%20Dawn%20Dual%20Gun%20Shooter'
  },
  'jurassic-motion-arcade-shooter': {
    slug: 'jurassic-motion-arcade-shooter',
    name: 'Jurassic Motion Arcade Shooter',
    nameBase: 'Jurassic Motion ',
    nameHighlight: 'Arcade Shooter',
    category: 'Shooting Games',
    tagline: 'Full Motion Theater Arcade Shooting Game Machine',
    img: arcadegamesImg,
    heroBg: arcadegame1Bg,
    gallery: [arcadegamesImg],
    specs: {
      power: '950 W',
      voltage: '220v',
      category: 'Shooting Simulator',
      players: '2 Players',
      material: 'Enclosed Motion Theater & Surround Sound',
      width: '1850 mm',
      depth: '2200 mm',
      height: '2300 mm'
    },
    videoUrl: '',
    quoteUrl: 'https://wa.me/919157873576?text=Hello%20Winera,%20I%20want%20a%20quote%20for%20Jurassic%20Motion%20Arcade%20Shooter'
  },
  'dragon-boxer-punching-machine': {
    slug: 'dragon-boxer-punching-machine',
    name: 'Dragon Boxer Punching Machine',
    nameBase: 'Dragon Boxer ',
    nameHighlight: 'Punching Machine',
    category: 'Strength Based Games',
    tagline: 'Commercial Boxing Punch Strength Tester Arcade Game',
    img: arcadegamesImg,
    heroBg: arcadegame1Bg,
    gallery: [arcadegamesImg],
    specs: {
      power: '120 W',
      voltage: '220v',
      category: 'Strength Game',
      players: '1 Player',
      material: 'Industrial Grade Reinforced Steel',
      width: '750 mm',
      depth: '1150 mm',
      height: '2200 mm'
    },
    videoUrl: '',
    quoteUrl: 'https://wa.me/919157873576?text=Hello%20Winera,%20I%20want%20a%20quote%20for%20Dragon%20Boxer%20Punching%20Machine'
  },
  'ultimate-hammer-king-pro': {
    slug: 'ultimate-hammer-king-pro',
    name: 'Ultimate Hammer King Pro',
    nameBase: 'Ultimate Hammer King ',
    nameHighlight: 'Pro',
    category: 'Strength Based Games',
    tagline: 'High Power Hammer Strike Carnival Arcade Machine',
    img: arcadegamesImg,
    heroBg: arcadegame1Bg,
    gallery: [arcadegamesImg],
    specs: {
      power: '150 W',
      voltage: '220v',
      category: 'Strength Game',
      players: '1 Player',
      material: 'Heavy Gauge Steel Tower & Padded Anvil',
      width: '800 mm',
      depth: '1200 mm',
      height: '2450 mm'
    },
    videoUrl: '',
    quoteUrl: 'https://wa.me/919157873576?text=Hello%20Winera,%20I%20want%20a%20quote%20for%20Ultimate%20Hammer%20King%20Pro'
  }
};

import { useVideoModal } from '../context/VideoModalContext';

export default function ArcadeGameDetail({ siteData }) {
  const { openVideoModal } = useVideoModal();
  const { slug } = useParams();
  const header = siteData?.header || null;
  const footer = siteData?.footer || null;

  // Selected image index for gallery thumbnails
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [apiProduct, setApiProduct] = useState(null);
  const [apiFetchDone, setApiFetchDone] = useState(false);
  const [productConfirmedNotFound, setProductConfirmedNotFound] = useState(false);

  useEffect(() => {
    setSelectedImageIndex(0);
  }, [slug]);

  useEffect(() => {
    let isMounted = true;
    setApiProduct(null);
    setApiFetchDone(false);
    setProductConfirmedNotFound(false);
    if (slug) {
      const isVrSlug = slug.toLowerCase().startsWith('vr-') || slug.toLowerCase().includes('vr');
      const primaryFetch = isVrSlug ? fetchVrGameBySlug(slug) : fetchArcadeProductBySlug(slug);
      const secondaryFetch = isVrSlug ? fetchArcadeProductBySlug(slug) : fetchVrGameBySlug(slug);

      primaryFetch.then(res => {
        const prod = res?.product || res?.game;
        if (isMounted && prod) {
          setApiProduct(prod);
          setApiFetchDone(true);
          const gal = dedupeImageUrls(Array.isArray(prod.gallery) ? prod.gallery.filter(Boolean) : [], prod.img || prod.imageUrl);
          if (gal.length <= 1) {
            secondaryFetch.then(secRes => {
              const secProd = secRes?.product || secRes?.game;
              if (isMounted && secProd) {
                const secGal = dedupeImageUrls(Array.isArray(secProd.gallery) ? secProd.gallery.filter(Boolean) : [], secProd.img || secProd.imageUrl);
                if (secGal.length > gal.length) {
                  setApiProduct(prev => ({
                    ...(prev || {}),
                    ...secProd,
                    gallery: secGal
                  }));
                }
              }
            }).catch(() => {});
          }
        } else {
          secondaryFetch.then(secRes => {
            const secProd = secRes?.product || secRes?.game;
            if (isMounted && secProd) {
              setApiProduct(secProd);
              setProductConfirmedNotFound(false);
            } else if (isMounted && res && res.success === false && secRes && secRes.success === false) {
              setProductConfirmedNotFound(true);
            }
          }).catch((secErr) => {
            if (isMounted && res && res.success === false && secErr?.response?.status === 404) {
              setProductConfirmedNotFound(true);
            }
          }).finally(() => {
            if (isMounted) setApiFetchDone(true);
          });
        }
      }).catch((primErr) => {
        secondaryFetch.then(secRes => {
          const secProd = secRes?.product || secRes?.game;
          if (isMounted && secProd) {
            setApiProduct(secProd);
            setProductConfirmedNotFound(false);
          } else if (isMounted && primErr?.response?.status === 404 && secRes && secRes.success === false) {
            setProductConfirmedNotFound(true);
          }
        }).catch((secErr) => {
          if (isMounted && primErr?.response?.status === 404 && secErr?.response?.status === 404) {
            setProductConfirmedNotFound(true);
          }
        }).finally(() => {
          if (isMounted) setApiFetchDone(true);
        });
      });
    } else {
      setApiFetchDone(true);
    }
    return () => { isMounted = false; };
  }, [slug]);

  // Helper to slugify text
  const slugify = (text) => (text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  // Image lookup map for preset products (strictly genuine machine visuals, never generic arcade hall photos)
  const categoryDefaultImages = {
    "Claw Machine": arcadegamesImg,
    "Redemption Game": superAirHockeyImg,
    "Bike & Car Racing Games": bikeArcade,
    "Bike Racing Game": bikeArcade,
    "Car Racing Game": arcadegamesImg,
    "Shooting Games": arcadegamesImg,
    "VR Games": arcadegamesImg,
    "Kiddy Ride": arcadegamesImg,
    "Strength Based Games": arcadegamesImg,
    "Arcade Games": arcadegamesImg
  };

  const defaultImageMap = {
    'parkour-motor-2-dx': arcadegamesImg,
    'manx-tt-32': bikeArcade,
    'super-air-hockey': superAirHockeyImg,
    'puck-carnival-air-hockey': puckCarnivalAirHockeyImg,
    'dazzling-air-hockey-multi-puck': dazzlingAirHockeyImg,
    'aurora-air-hockey': auroraAirHockeyImg,
    'ocha-air-hockey': ochaAirHockeyImg,
    'aero-x-air-hockey': aeroXAirHockeyImg,
    'astrology-cointopia': arcadegamesImg,
    'astrology-capsule-version': arcadegamesImg,
    'toy-story-plush-claw-machine': arcadegamesImg,
    'lucky-catcher-crane-machine': arcadegamesImg,
    'basketball-star': superAirHockeyImg,
    'pinball-storm': aeroXAirHockeyImg,
    'larva-kids-ride': arcadegamesImg,
    'happy-carousel-kiddy-ride': arcadegamesImg,
    'super-speed-mini-racer': bikeArcade,
    'speed-driver-5-twin-motion': arcadegamesImg,
    'outrun-2-supercar-simulator': bikeArcade,
    'scarlet-dawn-dual-gun-shooter': arcadegamesImg,
    'jurassic-motion-arcade-shooter': arcadegamesImg,
    'dragon-boxer-punching-machine': arcadegamesImg,
    'ultimate-hammer-king-pro': arcadegamesImg
  };

  // Extract dynamic cards from CMS siteData.arcadeCategories and siteData.vrCategories
  const cmsArcadeCards = Array.isArray(siteData?.arcadeCategories?.cards) ? siteData.arcadeCategories.cards : (Array.isArray(siteData?.arcadeCategories) ? siteData.arcadeCategories : []);
  const cmsVrCards = Array.isArray(siteData?.vrCategories?.cards) ? siteData.vrCategories.cards : (Array.isArray(siteData?.vrCategories) ? siteData.vrCategories : []);
  const cmsCards = [...cmsArcadeCards, ...cmsVrCards];

  const findCardByExactSlugFirst = (cards, target) => {
    if (!Array.isArray(cards) || !target) return null;
    const lowerTarget = String(target).toLowerCase().trim();
    const cleanName = lowerTarget.replace(/-/g, ' ');
    return (
      cards.find(c => c && c.slug && c.slug !== 'new-arcade-game' && c.slug.toLowerCase().trim() === lowerTarget) ||
      cards.find(c => {
        if (!c) return false;
        const cardTitleSlug = slugify(c.title || c.name);
        return (
          cardTitleSlug === lowerTarget ||
          (c.title && slugify(c.title) === lowerTarget) ||
          (c.name && slugify(c.name) === lowerTarget) ||
          (c.title && c.title.toLowerCase().trim() === cleanName) ||
          (c.name && c.name.toLowerCase().trim() === cleanName) ||
          (c._id && String(c._id) === target) ||
          (c.id && String(c.id) === target)
        );
      }) ||
      null
    );
  };

  // Find dynamic CMS product card matching slug (exact slug match always takes precedence)
  const cmsFoundCard = findCardByExactSlugFirst(cmsCards, slug);

  // Find in master catalog (API product prioritized first, then dynamic VR cards)
  const masterCards = [
    ...(Array.isArray(siteData?.vrCategories?.cards) ? siteData.vrCategories.cards : [])
  ];
  const masterFoundCard = apiProduct || findCardByExactSlugFirst(masterCards, slug);

  // Find preset product by slug or name
  const targetSlug = (cmsFoundCard?.slug && cmsFoundCard?.slug !== 'new-arcade-game')
    ? cmsFoundCard.slug
    : (masterFoundCard?.slug || (slugify(cmsFoundCard?.name || cmsFoundCard?.title || masterFoundCard?.name || masterFoundCard?.title) || slug));

  const presetKey = Object.keys(arcadeProductsData).find(k => 
    k === targetSlug || 
    k === slug || 
    slugify(arcadeProductsData[k].name) === targetSlug || 
    slugify(arcadeProductsData[k].name) === slug
  );

  const defaultProduct = masterFoundCard
    ? {
        name: masterFoundCard.name || masterFoundCard.title,
        category: masterFoundCard.category || 'Arcade Games',
        tagline: masterFoundCard.desc || `Commercial ${masterFoundCard.category} machine.`,
        img: masterFoundCard.img || masterFoundCard.imageUrl || categoryDefaultImages[masterFoundCard.category] || arcadegamesImg,
        heroBg: arcadegame1Bg,
        gallery: (Array.isArray(masterFoundCard.gallery) && masterFoundCard.gallery.length > 0)
          ? masterFoundCard.gallery
          : [masterFoundCard.img || masterFoundCard.imageUrl || categoryDefaultImages[masterFoundCard.category] || arcadegamesImg],
        specs: {
          power: masterFoundCard.power || '450 W',
          weight: masterFoundCard.weight || '',
          voltage: masterFoundCard.voltage || '220v',
          category: masterFoundCard.category || 'Arcade Games',
          players: masterFoundCard.players || '1-2 Players',
          material: masterFoundCard.material || 'Commercial Steel & Acrylic Finish',
          width: masterFoundCard.width || '1200 mm',
          depth: masterFoundCard.depth || '1100 mm',
          height: masterFoundCard.height || '2100 mm'
        }
      }
    : (presetKey ? arcadeProductsData[presetKey] : (arcadeProductsData[slug] || {
        name: (slug || 'Arcade Game').replace(/-/g, ' ').toUpperCase(),
        category: 'Arcade Games',
        tagline: 'Commercial Arcade Game Machine',
        img: arcadegamesImg,
        heroBg: arcadegame1Bg,
        gallery: [arcadegamesImg],
        specs: {
          power: '450 W',
          weight: '',
          voltage: '220v',
          category: 'Arcade Games',
          players: '1-2 Players',
          material: 'Commercial Steel & Acrylic',
          width: '1200 mm',
          depth: '1100 mm',
          height: '2100 mm'
        }
      }));

  // Resolve main image safely, guarding against generic room stock photos
  let rawMainImg = masterFoundCard?.imageUrl || masterFoundCard?.img || cmsFoundCard?.imageUrl || cmsFoundCard?.img || defaultProduct.img || categoryDefaultImages[masterFoundCard?.category || cmsFoundCard?.category] || arcadegamesImg;
  if (typeof rawMainImg === 'string' && (rawMainImg === arcadeHall || rawMainImg.includes('ctowdzk3h7ee5rxb2vpn') || rawMainImg === arcadeBoy || rawMainImg.includes('lxgyufz5gdfquteol0qq'))) {
    rawMainImg = arcadegamesImg;
  }
  const resolvedMainImg = getValidImageUrl(rawMainImg, arcadegamesImg);

  // Collect ONLY authentic uploaded gallery photos
  let customGalleries = [];
  const candidateGalleries = [
    cmsFoundCard?.gallery,
    apiProduct?.gallery,
    masterFoundCard?.gallery
  ];
  for (const candidate of candidateGalleries) {
    if (Array.isArray(candidate)) {
      const valid = candidate.filter(g => typeof g === 'string' && g.trim() !== '');
      if (valid.length > customGalleries.length) {
        customGalleries = valid;
      }
    }
  }

  if (customGalleries.length === 0) {
    const direct = [
      cmsFoundCard?.gallery1,
      cmsFoundCard?.gallery2,
      cmsFoundCard?.gallery3,
      cmsFoundCard?.gallery4,
      cmsFoundCard?.gallery5,
      cmsFoundCard?.gallery6
    ].filter(g => typeof g === 'string' && g.trim() !== '');
    if (direct.length > 0) {
      customGalleries = direct;
    }
  }

  const productCategory = cmsFoundCard?.category || cmsFoundCard?.specsCategory || masterFoundCard?.category || defaultProduct.category || '';

  let galleryList = [];
  if (customGalleries.length > 0) {
    const mapped = customGalleries.map(img => getValidImageUrl(img, resolvedMainImg));
    galleryList = dedupeImageUrls(mapped, resolvedMainImg);
  } else {
    galleryList = [resolvedMainImg];
  }

  // Strictly filter out any room background photos, arcade halls, or non-product stock photos
  galleryList = galleryList.filter(img => 
    img && 
    typeof img === 'string' &&
    img !== arcadeHall && 
    !img.includes('ctowdzk3h7ee5rxb2vpn') &&
    img !== arcadeBoy && 
    !img.includes('lxgyufz5gdfquteol0qq')
  );

  // Guarantee at least the authentic resolved main image is present
  if (galleryList.length === 0 && resolvedMainImg) {
    galleryList = [resolvedMainImg];
  }

  // Prioritize active product data from API, CMS, or master catalog
  const activeCard = apiProduct || cmsFoundCard || masterFoundCard;
  const rawTitle = (activeCard?.name || activeCard?.title || defaultProduct.name || '').replace(/TO\[ GUN/gi, 'TOP GUN');
  let finalNameBase = '';
  let finalNameHighlight = '';

  if (activeCard?.nameBase !== undefined && activeCard?.nameHighlight !== undefined && (activeCard.nameBase !== '' || activeCard.nameHighlight !== '')) {
    finalNameBase = String(activeCard.nameBase || '').replace(/TO\[ GUN/gi, 'TOP GUN');
    finalNameHighlight = activeCard.nameHighlight || '';
  } else if (activeCard?.nameBase !== undefined && activeCard.nameBase !== '') {
    finalNameBase = String(activeCard.nameBase).replace(/TO\[ GUN/gi, 'TOP GUN');
    finalNameHighlight = activeCard?.nameHighlight || '';
  } else if (activeCard?.nameHighlight) {
    const highlight = activeCard.nameHighlight;
    if (rawTitle.endsWith(highlight)) {
      finalNameBase = rawTitle.slice(0, rawTitle.length - highlight.length).trim();
      finalNameHighlight = highlight;
    } else {
      finalNameBase = rawTitle;
      finalNameHighlight = highlight;
    }
  } else if (presetKey && defaultProduct?.nameBase && defaultProduct?.nameHighlight) {
    finalNameBase = defaultProduct.nameBase;
    finalNameHighlight = defaultProduct.nameHighlight;
  } else {
    // Automatically split multi-word titles so the last word is Cyan (#38bdf8) and initial words are Black
    const words = rawTitle.trim().split(/\s+/);
    if (words.length > 1) {
      finalNameHighlight = words[words.length - 1];
      finalNameBase = words.slice(0, words.length - 1).join(' ');
    } else {
      finalNameBase = rawTitle;
      finalNameHighlight = '';
    }
  }

  // Construct dynamic product object
  const productName = (activeCard?.name || activeCard?.title || defaultProduct.name || '').replace(/TO\[ GUN/gi, 'TOP GUN');
  const { ratingValue, reviewCount } = resolveProductRating(
    targetSlug || slug,
    activeCard?.ratingValue ?? activeCard?.rating ?? cmsFoundCard?.ratingValue ?? masterFoundCard?.ratingValue,
    activeCard?.reviewCount ?? cmsFoundCard?.reviewCount ?? masterFoundCard?.reviewCount
  );

  const product = {
    name: productName,
    nameBase: finalNameBase || productName,
    nameHighlight: finalNameHighlight || '',
    category: productCategory,
    tagline: cmsFoundCard?.tagline || cmsFoundCard?.desc || masterFoundCard?.desc || defaultProduct.tagline || `Commercial ${productCategory} machine.`,
    img: resolvedMainImg,
    heroBg: defaultProduct.heroBg || arcadegame1Bg,
    specs: {
      power: cmsFoundCard?.power || masterFoundCard?.power || defaultProduct.specs?.power || '450 W',
      weight: cmsFoundCard?.weight || masterFoundCard?.weight || defaultProduct.specs?.weight || '',
      voltage: cmsFoundCard?.voltage || masterFoundCard?.voltage || defaultProduct.specs?.voltage || '220v',
      category: cmsFoundCard?.specsCategory || cmsFoundCard?.category || masterFoundCard?.category || defaultProduct.specs?.category || productCategory,
      players: cmsFoundCard?.players || masterFoundCard?.players || defaultProduct.specs?.players || '1-2 Players',
      material: cmsFoundCard?.material || masterFoundCard?.material || defaultProduct.specs?.material || 'Commercial Steel & Acrylic Finish',
      width: cmsFoundCard?.width || masterFoundCard?.width || defaultProduct.specs?.width || '1200 mm',
      depth: cmsFoundCard?.depth || masterFoundCard?.depth || defaultProduct.specs?.depth || '1100 mm',
      height: cmsFoundCard?.height || masterFoundCard?.height || defaultProduct.specs?.height || '2100 mm'
    },
    gallery: galleryList,
    videoUrl: cmsFoundCard?.videoUrl || defaultProduct.videoUrl,
    quoteUrl: cmsFoundCard?.quoteUrl || defaultProduct.quoteUrl || `https://wa.me/919157873576?text=${encodeURIComponent(`Hello Winera, I want a quote for ${productName}`)}`,
    features: [
      {
        num: "1.",
        title: (cmsFoundCard?.feature1Title !== undefined && cmsFoundCard?.feature1Title !== '')
          ? String(cmsFoundCard.feature1Title).replace(/12\+/g, '15+')
          : (defaultProduct.features?.[0]?.title ? String(defaultProduct.features[0].title).replace(/12\+/g, '15+') : "15+ Years of Expertise"),
        desc: (cmsFoundCard?.feature1Desc !== undefined && cmsFoundCard?.feature1Desc !== '') ? cmsFoundCard.feature1Desc : (defaultProduct.features?.[0]?.desc || "Proven experience delivering game zone projects across malls, hotels, schools, and resorts since 2014.")
      },
      {
        num: "2.",
        title: (cmsFoundCard?.feature2Title !== undefined && cmsFoundCard?.feature2Title !== '') ? cmsFoundCard.feature2Title : (defaultProduct.features?.[1]?.title || "Quality & Safety Standards"),
        desc: (cmsFoundCard?.feature2Desc !== undefined && cmsFoundCard?.feature2Desc !== '') ? cmsFoundCard.feature2Desc : (defaultProduct.features?.[1]?.desc || "Every product sourced from global manufacturers and tested for commercial-grade safety and durability.")
      },
      {
        num: "3.",
        title: (cmsFoundCard?.feature3Title !== undefined && cmsFoundCard?.feature3Title !== '') ? cmsFoundCard.feature3Title : (defaultProduct.features?.[2]?.title || "ROI-First Approach"),
        desc: (cmsFoundCard?.feature3Desc !== undefined && cmsFoundCard?.feature3Desc !== '') ? cmsFoundCard.feature3Desc : (defaultProduct.features?.[2]?.desc || "Every project begins with a free ROI report, revenue and break-even calculated before you invest.")
      },
      {
        num: "4.",
        title: (cmsFoundCard?.feature4Title !== undefined && cmsFoundCard?.feature4Title !== '') ? cmsFoundCard.feature4Title : (defaultProduct.features?.[3]?.title || "Reliable Pan-India Service"),
        desc: (cmsFoundCard?.feature4Desc !== undefined && cmsFoundCard?.feature4Desc !== '') ? cmsFoundCard.feature4Desc : (defaultProduct.features?.[3]?.desc || "Our own team installs and supports every project across 50+ cities on time, every time.")
      }
    ],
    metaTitle: cmsFoundCard?.metaTitle || cmsFoundCard?.seoTitle || masterFoundCard?.metaTitle || masterFoundCard?.seoTitle || '',
    metaDescription: cmsFoundCard?.metaDescription || cmsFoundCard?.seoDescription || masterFoundCard?.metaDescription || masterFoundCard?.seoDescription || '',
    ratingValue,
    reviewCount
  };

  const isVrProduct = Boolean(
    masterFoundCard?.isVr ||
    (Array.isArray(siteData?.vrCategories?.cards) && siteData.vrCategories.cards.some(c => c.slug === slug || (c.name && slugify(c.name) === slug))) ||
    ['Bester VR', 'Funin VR', 'Funin R', 'Movie Power', 'Oculeap VR', 'VR Games', 'VR 9D Cinema', 'VR Racing Simulator', 'VR Shooting Simulator', 'VR Flying Simulator', 'Movie Experience', 'VR 360 Simulator', "Kids' Interactive Equipment"].some(cat =>
      (productCategory || '').toLowerCase().includes(cat.toLowerCase()) ||
      (masterFoundCard?.category || '').toLowerCase().includes(cat.toLowerCase())
    )
  );

  const isMissingProduct = Boolean(
    apiFetchDone &&
    productConfirmedNotFound &&
    !apiProduct &&
    !cmsFoundCard &&
    !presetKey &&
    !arcadeProductsData[slug]
  );
  const hasResolvedProduct = Boolean(apiProduct || cmsFoundCard || presetKey || arcadeProductsData[slug]);

  const thumbRefs = useRef([]);
  const thumbContainerRef = useRef(null);

  useEffect(() => {
    if (isMissingProduct) {
      let robotsTag = document.querySelector('meta[name="robots"]');
      if (!robotsTag) {
        robotsTag = document.createElement('meta');
        robotsTag.setAttribute('name', 'robots');
        document.head.appendChild(robotsTag);
      }
      robotsTag.setAttribute('content', 'noindex, nofollow');
      const oldSchema = document.getElementById('winera-dynamic-ld-json');
      if (oldSchema) oldSchema.remove();
      return;
    }

    const robotsTag = document.querySelector('meta[name="robots"]');
    if (robotsTag && /noindex/i.test(robotsTag.getAttribute('content') || '')) {
      robotsTag.remove();
    }

    if (!hasResolvedProduct) return;

    const pageTitle = product.metaTitle || `${product.name} | ${isVrProduct ? 'VR Game Machine' : 'Arcade Game Machine'} | Winera International`;
    const metaDesc = product.metaDescription || (product.desc ? product.desc.replace(/<[^>]*>/g, '').slice(0, 160) : `Commercial-grade ${product.name} ${isVrProduct ? 'VR simulator' : 'arcade machine'} for game zones, malls, and entertainment centers across India by Winera International.`);
    document.title = pageTitle;

    let metaDesc_el = document.querySelector('meta[name="description"]');
    if (!metaDesc_el) {
      metaDesc_el = document.createElement('meta');
      metaDesc_el.setAttribute('name', 'description');
      document.head.appendChild(metaDesc_el);
    }
    metaDesc_el.setAttribute('content', metaDesc);

    // Canonical & OpenGraph URL Tag for Product
    const resolvedCanonical = product.canonicalUrl && product.canonicalUrl.trim()
      ? product.canonicalUrl.trim()
      : `https://winera.in/product/${slug}`;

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

    // Sync Product JSON-LD Structured Data with exact visible rating & review count
    let ldScript = document.getElementById('winera-dynamic-ld-json');
    if (!ldScript) {
      ldScript = document.createElement('script');
      ldScript.id = 'winera-dynamic-ld-json';
      ldScript.type = 'application/ld+json';
      document.head.appendChild(ldScript);
    }
    ldScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description: metaDesc,
      image: [product.img],
      brand: {
        '@type': 'Brand',
        name: 'Winera International'
      },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: product.ratingValue,
        reviewCount: product.reviewCount,
        bestRating: '5',
        worstRating: '1'
      }
    }, null, 2);

    window.scrollTo(0, 0);
  }, [product, isVrProduct, slug, isMissingProduct, hasResolvedProduct]);

  useEffect(() => {
    if (thumbRefs.current[selectedImageIndex]) {
      thumbRefs.current[selectedImageIndex].scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'nearest'
      });
    }
  }, [selectedImageIndex]);

  if (isMissingProduct) {
    return <NotFoundPage />;
  }

  return (
    <div style={{ backgroundColor: '#F5F5F9', color: '#0f172a', minHeight: '100vh', overflowX: 'hidden' }}>
      {/* 1. HEADER NAVBAR */}
      <Header headerData={header} />

      <main id="main-content">
        {/* 2. HERO SECTION BANNER USING arcadegame1-bg.webp */}
        <section 
          className="winera-arcade-hero-section" 
          style={{
            position: 'relative',
            width: '100%',
            paddingTop: '175px',
            paddingBottom: '95px',
            background: `url(${arcadegame1Bg}) center top / 100% 100% no-repeat`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            color: '#ffffff'
          }}
        >
          {/* Breadcrumb Title: Home › [Product Name] */}
          <div style={{ maxWidth: '850px', margin: '0 auto', padding: '0 20px', zIndex: 2 }}>
            <span className="winera-arcade-hero-h1" style={{
              fontSize: '21px',
              fontWeight: '800',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              margin: 0,
              lineHeight: 1.2,
              textAlign: 'center',
              flexWrap: 'wrap'
            }}>
              <Link to="/" style={{ color: '#ffffff', textDecoration: 'none' }}>Home</Link>
              <span style={{ color: '#ffffff', fontWeight: '400' }}>&rsaquo;</span>
              <Link to={isVrProduct ? "/product/vr-games" : "/product/arcade-games"} style={{ color: '#ffffff', textDecoration: 'none' }}>
                {isVrProduct ? "VR Games" : "Arcade Games"}
              </Link>
              <span style={{ color: '#ffffff', fontWeight: '400' }}>&rsaquo;</span>
              <span style={{ color: '#ffcd00', fontWeight: '900' }}>
                {product.name}
              </span>
            </span>
          </div>
        </section>

        {/* 3. PRODUCT SPECIFICATION BLOCK IN HERO SECTION BOTTOM (MATCHING FIGMA/DESIGN SCREENSHOT 1:1) */}
        <section className="winera-arcade-specs-section" style={{ padding: '70px 4vw 90px', background: '#F5F5F9' }}>
          <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(480px, 550px) 1fr',
              gap: '28px',
              alignItems: 'start'
            }} className="winera-arcade-specs-grid">

              {/* Left Group: Side-by-Side Thumbnails + Main Showcase Card (Matching Image 2) */}
              <div style={{
                display: 'flex',
                gap: '16px',
                alignItems: 'stretch',
                width: '100%'
              }} className="winera-arcade-left-group">

                {/* 1. Left Vertical Thumbnails Menu */}
                {product.gallery.length > 1 && (
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    height: '450px',
                    width: '85px',
                    flexShrink: 0
                  }} className="winera-arcade-thumb-column">
                    {/* Top / Left Arrow */}
                    <button
                      onClick={() => setSelectedImageIndex(prev => (prev > 0 ? prev - 1 : product.gallery.length - 1))}
                      aria-label="Previous image"
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#0284c7', padding: '0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <ChevronUp className="winera-arrow-up" style={{ width: '32px', height: '32px', strokeWidth: 2.5 }} />
                      <ChevronLeft className="winera-arrow-left" style={{ width: '30px', height: '30px', strokeWidth: 2.5 }} />
                    </button>

                    {/* Thumbnails (1 to 6) */}
                    <div
                      ref={thumbContainerRef}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: product.gallery.length <= 4 ? 'space-evenly' : 'flex-start',
                        alignItems: 'center',
                        gap: '8px',
                        height: 'calc(100% - 66px)',
                        width: '100%',
                        padding: '4px 0',
                        overflowY: 'auto',
                        overflowX: 'hidden',
                        scrollBehavior: 'smooth',
                        scrollbarWidth: 'none',
                        msOverflowStyle: 'none'
                      }}
                      className="winera-arcade-thumb-inner"
                    >
                      {product.gallery.map((thumbUrl, thumbIdx) => {
                        const isSelected = selectedImageIndex === thumbIdx;
                        const boxSize = product.gallery.length > 4 ? '70px' : '78px';
                        return (
                          <div
                            key={thumbIdx}
                            ref={el => (thumbRefs.current[thumbIdx] = el)}
                            onClick={() => setSelectedImageIndex(thumbIdx)}
                            role="button"
                            tabIndex={0}
                            aria-label={`Select product view ${thumbIdx + 1}`}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                setSelectedImageIndex(thumbIdx);
                              }
                            }}
                            style={{
                              width: boxSize,
                              height: boxSize,
                              borderRadius: '16px',
                              overflow: 'hidden',
                              background: 'radial-gradient(circle at center, #1e293b 0%, #090d16 100%)',
                              border: isSelected ? '2.5px solid #38bdf8' : '1px solid rgba(203, 213, 225, 0.4)',
                              boxShadow: isSelected ? '0 0 16px rgba(56, 189, 248, 0.8), 0 4px 12px rgba(0,0,0,0.2)' : '0 2px 8px rgba(0,0,0,0.08)',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              padding: '4px',
                              flexShrink: 0,
                              transform: isSelected ? 'scale(1.05)' : 'scale(1)',
                              transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)'
                            }}
                            className="winera-arcade-thumb-box"
                          >
                            <img
                              src={thumbUrl}
                              alt={(product.galleryAlt && product.galleryAlt[thumbIdx]) || (product.imgAlt ? `${product.imgAlt} - View ${thumbIdx + 1}` : `${product.name} Angle View ${thumbIdx + 1}`)}
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = defaultProduct.img || arcadegamesImg;
                              }}
                              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                            />
                          </div>
                        );
                      })}
                    </div>

                    {/* Bottom / Right Arrow */}
                    <button
                      onClick={() => setSelectedImageIndex(prev => (prev < product.gallery.length - 1 ? prev + 1 : 0))}
                      aria-label="Next image"
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#0284c7', padding: '0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <ChevronDown className="winera-arrow-down" style={{ width: '32px', height: '32px', strokeWidth: 2.5 }} />
                      <ChevronRight className="winera-arrow-right" style={{ width: '30px', height: '30px', strokeWidth: 2.5 }} />
                    </button>
                  </div>
                )}

                {/* 2. Center Main Product Image Showcase Card */}
                <div style={{
                  flex: 1,
                  minWidth: 0,
                  height: '450px',
                  borderRadius: '28px',
                  background: '#ffffff',
                  boxShadow: '0 12px 36px rgba(0, 0, 0, 0.08)',
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  overflow: 'hidden',
                  padding: '20px'
                }} className="winera-arcade-main-card">
                  <img
                    key={selectedImageIndex}
                    src={product.gallery[selectedImageIndex] || product.img || arcadegamesImg}
                    alt={(product.galleryAlt && product.galleryAlt[selectedImageIndex]) || product.imgAlt || `${product.name} Commercial Arcade Game Machine - Winera`}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = defaultProduct.img || arcadegamesImg;
                    }}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      position: 'relative',
                      zIndex: 2,
                      transition: 'opacity 0.2s ease'
                    }}
                  />
                </div>
              </div>

              {/* 3. Right Details & Specifications */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', paddingLeft: '8px' }} className="winera-arcade-details-col">
                {/* Title Box containing Yellow Stroke & Heading with tight spacing */}
                <div className="winera-arcade-title-box" style={{ display: 'flex', flexDirection: 'column', width: '100%', margin: 0, padding: 0 }}>
                  <YellowStrokeLine
                    src={yellowBrushAccent}
                    className="winera-arcade-detail-stroke"
                    style={{
                      width: '210px',
                      maxWidth: '85%',
                      height: '10px',
                      marginBottom: '4px',
                      marginLeft: 0,
                      marginRight: 'auto'
                    }}
                  />

                  {/* Title */}
                  <h1 style={{ fontFamily: "'Black Han Sans', sans-serif", fontSize: '35px', fontWeight: '400', fontStyle: 'normal', letterSpacing: '0px', color: '#0f172a', lineHeight: 1.15, margin: 0 }}>
                    {product.nameBase || product.name || "Parkour Motor "}
                    {product.nameHighlight ? (
                      <>
                        {(!String(product.nameBase || product.name || '').endsWith(' ') && !String(product.nameHighlight || '').startsWith(' ')) ? ' ' : ''}
                        <span style={{ color: '#00a8ff' }}>{product.nameHighlight}</span>
                      </>
                    ) : null}
                  </h1>

                  {/* Visible Customer Rating & Verified Reviews Badge (Matches Google Product Schema 1:1) */}
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '8px',
                      marginTop: '10px',
                      marginBottom: '2px',
                      padding: '5px 12px',
                      borderRadius: '999px',
                      background: 'rgba(255, 255, 255, 0.9)',
                      border: '1px solid #e2e8f0',
                      width: 'fit-content',
                      boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)'
                    }}
                  >
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '2px' }} aria-label={`Rated ${product.ratingValue} out of 5`}>
                      {[1, 2, 3, 4, 5].map((starIdx) => {
                        const score = Number(product.ratingValue);
                        const isFull = score >= starIdx - 0.15;
                        const isHalf = !isFull && score >= starIdx - 0.65;
                        return (
                          <Star
                            key={starIdx}
                            style={{
                              width: '15px',
                              height: '15px',
                              color: (isFull || isHalf) ? '#f59e0b' : '#cbd5e1',
                              fill: isFull ? '#fbbf24' : (isHalf ? '#fde68a' : 'transparent')
                            }}
                          />
                        );
                      })}
                    </div>
                    <span style={{ fontSize: '13.5px', fontWeight: '800', color: '#0f172a' }}>
                      {product.ratingValue} / 5
                    </span>
                    <span style={{ fontSize: '12.5px', fontWeight: '600', color: '#64748b' }}>
                      ({product.reviewCount} Verified Client Reviews)
                    </span>
                  </div>
                </div>

                {/* Specification Long Banner */}
                <div style={{
                  background: 'linear-gradient(90deg, #38bdf8 0%, #38bdf8 70%, rgba(56, 189, 248, 0.45) 88%, rgba(56, 189, 248, 0) 100%)',
                  color: '#ffffff',
                  fontWeight: '800',
                  fontSize: '14px',
                  padding: '7px 16px',
                  borderRadius: '2px',
                  display: 'block',
                  width: '82%',
                  maxWidth: '360px',
                  marginTop: '4px',
                  whiteSpace: 'nowrap'
                }} className="winera-arcade-banner-pill">
                  Specification
                </div>

                {/* Specs Key-Value List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px', color: '#334155', fontWeight: '600' }} className="winera-arcade-specs-list">
                  <div><strong style={{ color: '#0f172a' }}>Power :</strong> {product.specs.power}</div>
                  {product.specs.weight ? (
                    <div><strong style={{ color: '#0f172a' }}>Weight :</strong> {product.specs.weight}</div>
                  ) : (
                    <div><strong style={{ color: '#0f172a' }}>Voltage :</strong> {product.specs.voltage}</div>
                  )}
                  <div><strong style={{ color: '#0f172a' }}>Category :</strong> {product.specs.category}</div>
                  <div><strong style={{ color: '#0f172a' }}>Players :</strong> {product.specs.players}</div>
                  <div><strong style={{ color: '#0f172a' }}>Main Material :</strong> {product.specs.material}</div>
                </div>

                {/* Dimension Long Banner */}
                <div style={{
                  background: 'linear-gradient(90deg, #38bdf8 0%, rgba(56, 189, 248, 0.5) 55%, rgba(56, 189, 248, 0) 100%)',
                  color: '#ffffff',
                  fontWeight: '800',
                  fontSize: '14px',
                  padding: '7px 16px',
                  borderRadius: '2px',
                  display: 'block',
                  width: '82%',
                  maxWidth: '360px',
                  marginTop: '8px'
                }} className="winera-arcade-banner-pill">
                  Dimension :
                </div>

                {/* 3 Dimension Cards */}
                <div style={{ display: 'flex', gap: '14px', marginTop: '6px' }} className="winera-arcade-dim-container">
                  {/* Width */}
                  <div style={{
                    width: '115px',
                    background: 'linear-gradient(180deg, rgba(216, 244, 255, 1) 0%, rgba(255, 255, 255, 1) 100%)',
                    border: '1px solid rgba(0, 174, 239, 0.6)',
                    borderRadius: '20px',
                    boxShadow: '0 4px 10px rgba(0, 129, 178, 0.15)',
                    padding: '14px 6px',
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '4px'
                  }} className="winera-arcade-dim-card">
                    <div style={{
                      width: '36px', height: '36px', borderRadius: '10px', background: 'transparent',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0f172a'
                    }}>
                      <MoveHorizontal style={{ width: '22px', height: '22px', strokeWidth: 2.2 }} />
                    </div>
                    <span style={{ fontSize: '13px', fontWeight: '800', color: '#0f172a' }}>Width</span>
                    <span style={{ fontSize: '11.5px', color: '#64748b', fontWeight: '600' }}>{product.specs.width}</span>
                  </div>

                  {/* Depth */}
                  <div style={{
                    width: '115px',
                    background: 'linear-gradient(180deg, rgba(216, 244, 255, 1) 0%, rgba(255, 255, 255, 1) 100%)',
                    border: '1px solid rgba(0, 174, 239, 0.6)',
                    borderRadius: '20px',
                    boxShadow: '0 4px 10px rgba(0, 129, 178, 0.15)',
                    padding: '14px 6px',
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '4px'
                  }} className="winera-arcade-dim-card">
                    <div style={{
                      width: '36px', height: '36px', borderRadius: '10px', background: 'transparent',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0f172a'
                    }}>
                      <Box style={{ width: '22px', height: '22px', strokeWidth: 2.2 }} />
                    </div>
                    <span style={{ fontSize: '13px', fontWeight: '800', color: '#0f172a' }}>Depth</span>
                    <span style={{ fontSize: '11.5px', color: '#64748b', fontWeight: '600' }}>{product.specs.depth}</span>
                  </div>

                  {/* Height */}
                  <div style={{
                    width: '115px',
                    background: 'linear-gradient(180deg, rgba(216, 244, 255, 1) 0%, rgba(255, 255, 255, 1) 100%)',
                    border: '1px solid rgba(0, 174, 239, 0.6)',
                    borderRadius: '20px',
                    boxShadow: '0 4px 10px rgba(0, 129, 178, 0.15)',
                    padding: '14px 6px',
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '4px'
                  }} className="winera-arcade-dim-card">
                    <div style={{
                      width: '36px', height: '36px', borderRadius: '10px', background: 'transparent',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0f172a'
                    }}>
                      <Ruler style={{ width: '22px', height: '22px', strokeWidth: 2.2 }} />
                    </div>
                    <span style={{ fontSize: '13px', fontWeight: '800', color: '#0f172a' }}>Height</span>
                    <span style={{ fontSize: '11.5px', color: '#64748b', fontWeight: '600' }}>{product.specs.height}</span>
                  </div>
                </div>

                {/* CTA Action Buttons */}
                <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginTop: '18px', flexWrap: 'wrap' }} className="winera-arcade-cta-row">
                  {/* Button 1: Watch Video with arcadegame-button-1.png BG - Only rendered when genuine video link exists */}
                  {isValidVideoUrl(product.videoUrl) && (
                    <button
                      onClick={() => openVideoModal(product.videoUrl, `${product.name} Showcase`)}
                      style={{
                        width: '190px',
                        height: '70px',
                        background: `url(${getValidImageUrl(siteData?.arcadeIntro?.videoBtnBg, arcadeBtn1)}) center center / 100% 100% no-repeat`,
                        color: '#ffffff',
                        fontSize: '15px',
                        fontWeight: '600',
                        border: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        padding: '7px 5px 2px 0',
                        textDecoration: 'none'
                      }}
                    >
                      <span>{siteData?.arcadeIntro?.videoBtnText || "Watch Video"}</span>
                    </button>
                  )}

                  {/* Button 2: Get a Quote with arcadegame-button-2.png BG */}
                  {(() => {
                    const rawQuoteUrl = product.quoteUrl || "https://wa.me/919157873576";
                    let hrefUrl = rawQuoteUrl;
                    if (!rawQuoteUrl.includes('text=')) {
                      const defaultMsg = `Hello Winera International! I want to get a quote for ${product.name || 'this arcade machine'}. Please share price and details. [Ref: Arcade Game - ${product.name || 'Detail'}]`;
                      const separator = rawQuoteUrl.includes('?') ? '&' : '?';
                      hrefUrl = `${rawQuoteUrl}${separator}text=${encodeURIComponent(defaultMsg)}`;
                    }

                    return (
                      <a
                        href={hrefUrl}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          width: '190px',
                          height: '70px',
                          background: `url(${getValidImageUrl(siteData?.arcadeIntro?.quoteBtnBg, arcadeBtn2)}) center center / 100% 100% no-repeat`,
                          color: '#0f172a',
                          fontSize: '15px',
                          fontWeight: '700',
                          border: 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          padding: '6px 5px 2px 0',
                          textDecoration: 'none'
                        }}
                      >
                        <span>{siteData?.arcadeIntro?.quoteBtnText || "Get a Quote"}</span>
                      </a>
                    );
                  })()}
                </div>

              </div>

            </div>
          </div>
        </section>

        {/* 4. SPECIFICATION DETAIL SECTION (MATCHING DESIGN SCREENSHOT 1:1) */}
        <section className="winera-arcade-detail-section" style={{ padding: '40px 4vw 90px', background: '#F5F5F9' }}>
          <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
            {/* Section Header with Yellow Brush Accent Line */}
            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <YellowStrokeLine
                src={yellowBrushAccent}
                style={{
                  width: '240px',
                  maxWidth: '85%',
                  height: 'auto',
                  aspectRatio: '492 / 10',
                  marginBottom: '8px',
                  marginLeft: 'auto',
                  marginRight: 'auto'
                }}
              />
              <h2 style={{ fontSize: '35px', fontWeight: '900', color: '#0f172a', margin: 0, lineHeight: 1.2 }}>
                Why Choose <span style={{ color: '#00a8ff' }}>Winera International</span>
              </h2>
            </div>

            {/* Horizontal Rule Below Title Text */}
            <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '28px 0 45px', width: '100%' }} />

            {/* 2x2 Grid of Feature Specification Cards with Top-Left & Bottom-Right Gradient Border */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))',
              gap: '24px'
            }} className="winera-spec-details-grid">
              {(product.features || []).map((card, idx) => (
                <div
                  key={idx}
                  style={{
                    background: 'linear-gradient(135deg, #ffffff 0%, #ffffff 50%, rgba(216, 244, 255, 0.45) 100%) padding-box, linear-gradient(135deg, #38bdf8 0%, rgba(56, 189, 248, 0.08) 35%, rgba(56, 189, 248, 0.08) 65%, #38bdf8 100%) border-box',
                    border: '1.5px solid transparent',
                    borderRadius: '20px',
                    boxShadow: '0 4px 16px rgba(56, 189, 248, 0.08)',
                    padding: '28px 32px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    transition: 'all 0.3s ease'
                  }}
                  className="winera-spec-detail-card-hover"
                >
                  <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ color: '#0f172a', fontWeight: '900' }}>{card.num}</span>
                    <span>{card.title}</span>
                  </h3>
                  <p style={{ fontSize: '0.95rem', color: '#475569', lineHeight: 1.6, margin: 0, fontWeight: '500' }}>
                    {card.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. NEED ANY CONSULTATIONS CTA BANNER SECTION */}
        <CtaBanner
          pageSource={`Arcade Games › ${cmsFoundCard?.title || cmsFoundCard?.name || defaultProduct?.name || defaultProduct?.title || 'Game'}`}
          showOverlay={false}
          align="center"
          gradientTitle={true}
          buttonTheme="yellow"
          titleFontSize="35px"
          subtitleFontSize="20px"
          subtitleFontWeight="400"
          bgUrl={siteData?.arcadeCta?.bgUrl && !siteData.arcadeCta.bgUrl.includes('project-cta-bg') && !siteData.arcadeCta.bgUrl.includes('need-consultations-bg') ? siteData.arcadeCta.bgUrl : null}
          bg={arcadeCtaBg}
          tagline={null}
          title="Need Any Consultations?"
          subtitle={"We're Ready To Give Answers To <br/>Your Question."}
          description={null}
          buttonText="Get Quote Now"
          buttonLink={product.quoteUrl || "https://wa.me/919157873576"}
        />
      </main>

      {/* FOOTER */}
      <Footer footerData={footer} />
    </div>
  );
}
