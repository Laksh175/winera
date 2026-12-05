import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import SectionHeading from '../components/SectionHeading';
import MobileExpandableText from '../components/MobileExpandableText';
import FaqSection from '../components/FaqSection';
import ProjectsMarqueeSection from '../components/ProjectsMarqueeSection';
import TestimonialsSection from '../components/TestimonialsSection';
import CtaBanner from '../components/CtaBanner';
import RelatedProductsSection from '../components/RelatedProductsSection';
import WineraImage from '../components/WineraImage';
const arcadeHeroBg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345630/winera_uploads/t3gsogz8if5mw7t0hj1h.png";
const arcadeMobileHeroBg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345625/winera_uploads/dv8p9pwu3yjmojbsvay6.png";
const ctaGamersBg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345647/winera_uploads/mvnbpetz0ketq0uho4db.png";
const ctaArcade = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345647/winera_uploads/wrwlxquyxiiygubzvzlx.jpg";
const arcadegamesImg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345630/winera_uploads/bwrkmv2tzczs7ciayqn5.png";
const arcadeBoy = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345623/winera_uploads/lxgyufz5gdfquteol0qq.jpg";
const arcadeHall = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345623/winera_uploads/ctowdzk3h7ee5rxb2vpn.jpg";
const doodleArrow = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345649/winera_uploads/kvcxo26p35n83qjixhbj.png";
const bikeArcade = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345630/winera_uploads/schxkoaxrvkg5cdfqatw.jpg";
const builtCommercialBg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345639/winera_uploads/apcgofmnk7ywywfbzgnp.png";
const talkToRoiButtonImg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345686/winera_uploads/p0ljiyl3jf6r3wvnzch1.png";
const arcadeBtn1 = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345623/winera_uploads/xtjd65gysrqdivf2r7dr.png";
const arcadeBtn2 = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345623/winera_uploads/fodpz7ahy3ykljl8tfy9.png";
const commercialTeam = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345643/winera_uploads/ld6pprroti7x4husa1kz.jpg";
const aboutUsSectionImg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345523/winera_uploads/jtlpmcauk0uuloehkiwq.png";
const arcadeCtaBg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345623/winera_uploads/gqyx5q0t4y7o8lereesb.png";
const yellowBrushAccent = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345696/winera_uploads/kllqvzchxecftuxi6zdn.png";
const about1 = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345510/winera_uploads/wxqjmaw9a6bio8qwbeq4.png";
const about2 = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345511/winera_uploads/tqdmbldbsagsq6pylfq0.jpg";
const about3 = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345512/winera_uploads/x14hcngkdlrhsdccxigh.jpg";
const about4 = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345513/winera_uploads/wvbncpu0ey7yttt9i4yc.jpg";
const superAirHockeyImg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345686/winera_uploads/r9ri8fdp1zn23qijsqbb.jpg";
const puckCarnivalAirHockeyImg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345678/winera_uploads/hgufw9unaxafrouason3.jpg";
const dazzlingAirHockeyImg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345647/winera_uploads/powuv61epkppbuxyouph.jpg";
const auroraAirHockeyImg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345631/winera_uploads/dy0jbj6daxse0hxazo8t.jpg";
const ochaAirHockeyImg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345673/winera_uploads/xhpnlwznawws0pul4qqh.jpg";
const aeroXAirHockeyImg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345525/winera_uploads/lchcicvnp2rz8bplwljd.jpg";
const projHulaboo = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345673/winera_uploads/a52mbp31belkkslptdal.jpg";
const projNeon1 = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345675/winera_uploads/s8v6jwxs7eyoq877yeso.jpg";
const projSoft1 = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345675/winera_uploads/olzpipldgl4mnb7c1y5q.jpg";
const testiOwner = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345688/winera_uploads/zginla6nsiaq2avxmot4.jpg";
import { Gamepad2, Trophy, Flame, Sparkles, Star, ShieldCheck, Zap, Shield, Wrench, Play, ChevronLeft, ChevronRight, ChevronDown, CheckCheck, MessageCircle, UserCheck, Settings, Database, Coins, Headset, Box, ArrowRight, ArrowUpRight, Search, X } from 'lucide-react';
import WhyChooseUsMobileSlider from '../components/WhyChooseUsMobileSlider';
import ArcadeSwipeCardDeck from '../components/ArcadeSwipeCardDeck';
import YellowStrokeLine from '../components/YellowStrokeLine';
import CssGraphic from '../components/CssGraphic';
import { fetchArcadeProducts } from '../services/api';
import { sanitizeAndFormatHtml } from './BlogDetail';
import { isValidVideoUrl } from '../utils/videoUtils';
import { useUrlPageParam } from '../utils/useUrlPageParam';

const DEFAULT_ARCADE_CATEGORIES = [
  "Arcade Games", "Claw Machine", "Redemption Game", "Kiddy Ride",
  "Bike & Car Racing Games", "Shooting Games", "Strength Based Games"
];

const getValidImageUrl = (url, fallback) => {
  if (!url || typeof url !== 'string' || url.trim() === '' || url.includes('/src/assets/')) {
    return fallback;
  }
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:') || url.startsWith('/uploads')) {
    return url;
  }
  return fallback;
};

// Helper function to render title with *word* highlights and <br/> linebreaks
const renderTitleMarkup = (rawText, defaultText, highlightColor = '#00a8ff') => {
  let text = rawText || defaultText;
  if (!text) return null;

  const actualHighlight = (highlightColor === '#38bdf8' || highlightColor === '#0072b8' || highlightColor === '#00a6ff' || highlightColor === '#00b0ff') ? '#00a8ff' : highlightColor;

  // Auto-accent "Winera International" if user entered plain text without asterisks
  if (!text.includes('*') && text.includes('Winera International')) {
    text = text.replace(/Winera International/g, '*Winera International*');
  }

  // Ensure spacing around <br/> tags so words never stick together if line breaks are hidden on mobile
  text = text.replace(/([^\s>])(<br\s*\/?>)/gi, '$1 $2').replace(/(<br\s*\/?>)([^\s<])/gi, '$1 $2');

  const parts = text.split(/\*{1,2}(.*?)\*{1,2}/gs);

  return parts.map((part, pIdx) => {
    const isHighlighted = pIdx % 2 === 1;
    const lines = part.split(/<br\s*\/?>/i);
    const renderedContent = lines.map((line, lIdx) => (
      <React.Fragment key={lIdx}>
        {lIdx > 0 && <br />}
        {line}
      </React.Fragment>
    ));

    if (isHighlighted) {
      return (
        <span key={pIdx} style={{ color: actualHighlight }}>
          {renderedContent}
        </span>
      );
    }
    return <React.Fragment key={pIdx}>{renderedContent}</React.Fragment>;
  });
};

import { useVideoModal } from '../context/VideoModalContext';

const normalizeArcadeCategories = (categories) => {
  if (!Array.isArray(categories)) return [];
  const result = [];
  let addedCombined = false;
  for (const cat of categories) {
    if (cat === "Bike Racing Game" || cat === "Car Racing Game" || cat === "Bike & Car Racing Games") {
      if (!addedCombined) {
        result.push("Bike & Car Racing Games");
        addedCombined = true;
      }
    } else {
      if (!result.includes(cat)) {
        result.push(cat);
      }
    }
  }
  return result;
};

export default function ArcadeGame({ siteData }) {
  const { openVideoModal } = useVideoModal();
  const [activeFaqIndex, setActiveFaqIndex] = useState(null);
  const [activeCategory, setActiveCategory] = useState("Arcade Games");
  const [expandedCat, setExpandedCat] = useState("Arcade Games");
  const [isCatDropdownOpen, setIsCatDropdownOpen] = useState(false);
  const [relatedIndex, setRelatedIndex] = useState(0);
  const [mobileProdIndex, setMobileProdIndex] = useState(0);
  const [currentPage, setCurrentPage] = useUrlPageParam();
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth <= 768 : false);
  const [isSwipeDeckViewport, setIsSwipeDeckViewport] = useState(typeof window !== 'undefined' ? window.innerWidth <= 850 : false);
  const [dynamicArcadeCards, setDynamicArcadeCards] = useState([]);
  const [dynamicCategoriesList, setDynamicCategoriesList] = useState(DEFAULT_ARCADE_CATEGORIES);

  useEffect(() => {
    let isMounted = true;
    fetchArcadeProducts({ limit: 'all' })
      .then(res => {
        if (isMounted && res?.success) {
          if (Array.isArray(res.cards || res.products) && (res.cards || res.products).length > 0) {
            setDynamicArcadeCards(res.cards || res.products);
          }
          if (Array.isArray(res.categoriesList) && res.categoriesList.length > 0) {
            setDynamicCategoriesList(res.categoriesList);
          }
        }
      })
      .catch(err => console.warn('Dynamic arcade products fetch notice:', err));
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
      setIsSwipeDeckViewport(window.innerWidth <= 850);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const arcadeSeo = siteData?.arcadeSeo || {
    pageTitle: "Arcade Games Manufacturer in India | Winera International",
    metaDescription: "Looking for arcade game machines in India? Winera International offers redemption games, kiddie rides, racing simulators, and more at direct factory prices."
  };

  useEffect(() => {
    document.title = arcadeSeo.pageTitle || arcadeSeo.title || "Arcade Games Manufacturer in India | Winera International";
    let metaTag = document.querySelector('meta[name="description"]');
    if (!metaTag) {
      metaTag = document.createElement('meta');
      metaTag.setAttribute('name', 'description');
      document.head.appendChild(metaTag);
    }
    metaTag.setAttribute('content', arcadeSeo.metaDescription || arcadeSeo.description || "Looking for arcade game machines in India? Winera International offers redemption games, kiddie rides, racing simulators, and more at direct factory prices.");
  }, [arcadeSeo]);

  if (!siteData) return <div style={{ minHeight: '100vh', background: '#06132d', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading...</div>;

  const { header, footer } = siteData;

  const arcadeGames = (dynamicArcadeCards && dynamicArcadeCards.length > 0)
    ? dynamicArcadeCards
    : (Array.isArray(siteData?.arcadeCategories?.cards) && siteData.arcadeCategories.cards.length > 0
        ? siteData.arcadeCategories.cards
        : []);

  const arcadeFaqs = Array.isArray(siteData?.arcadeFaqs) && siteData.arcadeFaqs.length > 0
    ? siteData.arcadeFaqs
    : [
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


  return (
    <div style={{ backgroundColor: '#F5F5F9', color: '#0f172a', minHeight: '100vh', overflowX: 'hidden' }}>
      {/* 1. HEADER NAVBAR */}
      <Header headerData={header} />

      <main id="main-content">
        {/* 2. ARCADE GAME HERO BANNER MATCHING SECOND IMAGE 1:1 */}
        {(() => {
          const currentMobileHeroBg = getValidImageUrl(siteData?.arcadeHero?.mobileBgUrl, arcadeMobileHeroBg);
          const currentDesktopHeroBg = getValidImageUrl(siteData?.arcadeHero?.bgUrl, arcadeHeroBg);
          const currentHeroAlt = isMobile
            ? (siteData?.arcadeHero?.mobileBgAlt || siteData?.arcadeHero?.bgAlt || "Arcade Game Machines Setup & Turnkey Solutions - Winera International")
            : (siteData?.arcadeHero?.bgAlt || "Arcade Game Machines Setup & Turnkey Solutions - Winera International");

          return (
            <section className="winera-arcade-hero-section" style={{
              position: 'relative',
              width: '100%',
              paddingTop: '175px',
              paddingBottom: '95px',
              background: isMobile
                ? `linear-gradient(to bottom, rgba(0, 0, 0, 0.4) 0%, rgba(0, 0, 0, 0.2) 70%, transparent 85%), url(${currentMobileHeroBg}) center top / 100% 100% no-repeat`
                : `url(${currentDesktopHeroBg}) center top / 100% 100% no-repeat`,
              '--winera-arcade-mobile-bg': `url("${currentMobileHeroBg}")`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              color: '#ffffff'
            }}>
              <div style={{ maxWidth: '850px', margin: '0 auto', padding: '0 20px', zIndex: 2 }}>
                {/* Centered Title / Breadcrumb: Home › Arcade Game */}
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
                  textAlign: 'center'
                }}>
                  <a href="/" style={{ color: '#ffffff', textDecoration: 'none' }}>Home</a>
                  <span style={{ color: '#ffffff', fontWeight: '400' }}>&rsaquo;</span>
                  <span style={{ color: '#ffcd00', fontWeight: '900' }}>
                    {siteData?.arcadeHero?.breadcrumbText || "Arcade Game"}
                  </span>
                </span>
              </div>
            </section>
          );
        })()}

      {/* 3. ARCADE GAME MACHINES IN INDIA SECTION (1:1 FIGMA SCREENSHOT MATCH) */}
      <section className="winera-arcade-intro-section" style={{ padding: '40px 4vw 35px', background: '#F5F5F9', overflow: 'hidden' }}>
        <div style={{
          maxWidth: '1240px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: '1fr 1.05fr',
          gap: '50px',
          alignItems: 'center'
        }}>
          {/* Left Overlapping Image Collage Stack with Wavy Doodle Arrow & Blue Dots matching Screenshot 1:1 */}
          <div className="winera-arcade-intro-images" style={{ position: 'relative', width: '100%', minHeight: '440px', display: 'flex', alignItems: 'center', justifyContent: 'flex-start' }}>
            {/* Top-Left Main Rounded Image: Boy Playing Racing Game */}
            <div style={{
              width: '345px',
              height: '345px',
              borderRadius: '24px',
              overflow: 'hidden',
              boxShadow: '0 20px 45px rgba(0,0,0,0.12)',
              position: 'relative',
              zIndex: 2
            }}>
              <img
                src={siteData?.arcadeIntro?.mainImgUrl || arcadeBoy}
                alt={siteData?.arcadeIntro?.mainImgAlt || "Commercial Arcade Game Machine Setup in India - Winera International"}
                loading="lazy"
                decoding="async"
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            </div>

            {/* Bottom-Right Overlapping Image: Arcade Arena Overview */}
            <div style={{
              position: 'absolute',
              bottom: '0px',
              right: '10px',
              width: '315px',
              height: '235px',
              borderRadius: '24px',
              overflow: 'hidden',
              boxShadow: '0 20px 50px rgba(0,0,0,0.2)',
              border: '5px solid #ffffff',
              zIndex: 10
            }}>
              <img
                src={siteData?.arcadeIntro?.secondaryImgUrl || arcadeHall}
                alt={siteData?.arcadeIntro?.secondaryImgAlt || "Commercial Arcade Arena Zone Overview - Winera"}
                loading="lazy"
                decoding="async"
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            </div>

            {/* Floating Pill Tag */}
            {(() => {
              const baseLink = siteData?.arcadeIntro?.quoteLink || "https://wa.me/919157873576";
              const defaultMsg = siteData?.arcadeIntro?.waMessage || "Hello Winera International! I want to inquire about Commercial Arcade Game Machines. Please share catalog and details. [Ref: Arcade Games Page]";
              
              let hrefLink = baseLink;
              if (!baseLink.includes('text=')) {
                const separator = baseLink.includes('?') ? '&' : '?';
                hrefLink = `${baseLink}${separator}text=${encodeURIComponent(defaultMsg)}`;
              }

              return (
                <a
                  href={hrefLink}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    position: 'absolute',
                    bottom: '18px',
                    left: '70px',
                    zIndex: 25,
                    background: '#F5F5F9',
                    border: '2px solid #38bdf8',
                    boxShadow: 'none',
                    borderRadius: '30px',
                    padding: '8px 22px',
                    color: '#0284c7',
                    fontSize: '12.5px',
                    fontWeight: '800',
                    textDecoration: 'none',
                    cursor: 'pointer'
                  }}
                >
                  {siteData?.arcadeIntro?.floatingTag || "Set Up Arcade Arena Now !"}
                </a>
              );
            })()}

            {/* Blue Decorative Grid Dots Accent */}
            <div style={{
              position: 'absolute',
              top: '170px',
              left: '335px',
              width: '130px',
              height: '130px',
              backgroundImage: 'radial-gradient(#38bdf8 2px, transparent 2px)',
              backgroundSize: '16px 16px',
              zIndex: 1,
              opacity: 0.8
            }}></div>

            {/* Light Blue Wavy Doodle Arrow Graphic */}
            <CssGraphic
              src={doodleArrow}
              style={{
                position: 'absolute',
                top: '35px',
                left: '340px',
                width: '150px',
                height: '150px',
                zIndex: 15,
                pointerEvents: 'none'
              }}
            />
          </div>

          {/* Right Text & Features Block */}
          <div className="winera-arcade-intro-text" style={{ textAlign: 'left' }}>
            {/* Title Header with yellow brush accent */}
            <SectionHeading as="h1" align="left" marginBottom="20px" accentWidth="75%" accentMaxWidth="300px">
              {(() => {
                const rawTitle = typeof siteData?.arcadeIntro?.title === 'string' ? siteData.arcadeIntro.title : "*Arcade Game* Machines in India";
                const parts = String(rawTitle).split(/\*{1,2}(.*?)\*{1,2}/g);
                return parts.map((part, index) => {
                  if (index % 2 === 1) {
                    return (
                      <span key={index} style={{ color: '#00a8ff' }}>
                        {part}
                      </span>
                    );
                  }
                  return part;
                });
              })()}
            </SectionHeading>

            {/* Description Paragraph */}
            <p className="winera-arcade-intro-desc" style={{
              fontSize: '17px',
              color: '#475569',
              fontWeight: '500',
              lineHeight: 1.65,
              marginBottom: '28px',
              maxWidth: '540px'
            }}
              dangerouslySetInnerHTML={{
                __html: sanitizeAndFormatHtml((siteData?.arcadeIntro?.desc || "Winera International Pvt. Ltd is a trusted arcade games manufacturer and supplier of premium arcade machines, sourced and serviced end-to-end across 50+ cities. With over 15 years of industry expertise, we source every arcade game machine from established global manufacturers and configure it with modern coin, card, or ticket-based redemption systems to match your venue's requirements").replace(/\n/g, '<br>'))
              }}
            />

            {/* Dynamic Features List */}
            {(Array.isArray(siteData?.arcadeIntro?.features) ? siteData.arcadeIntro.features : [
              {
                title: siteData?.arcadeIntro?.feature1Title || "Commercial Durability",
                desc: siteData?.arcadeIntro?.feature1Desc || "Before delivery, each unit goes through a commercial-grade durability check built for high-footfall environments like malls, hotels, and entertainment centres, not casual or residential use."
              },
              {
                title: siteData?.arcadeIntro?.feature2Title || "Installation Network",
                desc: siteData?.arcadeIntro?.feature2Desc || "From sourcing to installation and after-sales support, our own team handles the entire arcade game zone setup process, not a third-party contractor."
              }
            ]).map((feature, fIdx) => (
              <div key={fIdx} className="winera-arcade-feature-card" style={{
                marginBottom: fIdx === 0 ? '16px' : '28px',
                background: 'rgba(201, 198, 198, 0.17)',
                borderRadius: '16px',
                padding: '16px 20px',
                boxShadow: '0px 8px 25px rgb(215, 215, 215)',
                border: '1px solid rgb(226, 232, 240)'
              }}>
                <div className="winera-arcade-feature-icon" style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  background: 'rgb(228, 226, 231)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  {fIdx === 0 ? (
                    <Shield style={{ width: '19px', height: '19px', color: '#0f172a' }} />
                  ) : (
                    <Wrench style={{ width: '19px', height: '19px', color: '#0f172a' }} />
                  )}
                </div>
                <h3 className="winera-arcade-feature-title" style={{ fontSize: '1.05rem', fontWeight: '800', color: '#0f172a', margin: '0 0 4px' }}>
                  {feature.title}
                </h3>
                <p className="winera-arcade-feature-desc" style={{ fontSize: '14.5px', color: '#64748b', fontWeight: '500', lineHeight: 1.6, margin: 0 }}
                  dangerouslySetInnerHTML={{
                    __html: sanitizeAndFormatHtml(String(feature.desc || '').replace(/\n/g, '<br>'))
                  }}
                />
              </div>
            ))}

            {/* Action Buttons Row */}
            <div className="winera-arcade-intro-actions" style={{ display: 'flex', gap: '16px', alignItems: 'center', marginTop: '15px', flexWrap: 'wrap' }}>
              {/* Button 1: Watch Video with arcadegame-button-1.png BG - Only rendered when genuine video link exists */}
              {isValidVideoUrl(siteData?.arcadeIntro?.videoLink) && (
                <button
                  onClick={() => openVideoModal(siteData?.arcadeIntro?.videoLink, "Arcade Game Showcase")}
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
                const baseLink = siteData?.arcadeIntro?.quoteLink || "https://wa.me/919157873576";
                const defaultMsg = siteData?.arcadeIntro?.waMessage || "Hello Winera International! I want to inquire about Commercial Arcade Game Machines. Please share catalog and details. [Ref: Arcade Games Page]";
                
                let hrefLink = baseLink;
                if (!baseLink.includes('text=')) {
                  const separator = baseLink.includes('?') ? '&' : '?';
                  hrefLink = `${baseLink}${separator}text=${encodeURIComponent(defaultMsg)}`;
                }

                return (
                  <a
                    href={hrefLink}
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
      </section>

      {/* 4. CATEGORIES: SIDEBAR & PRODUCT CARDS GRID SECTION (1:1 MATCHING USER DESIGN) */}
      <section id="categories" className="winera-categories-section" style={{ padding: '20px 4vw 75px', background: '#F5F5F9' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
          {/* Section Heading for Categories */}
          <SectionHeading marginBottom="32px" accentWidth="400px" accentMaxWidth="400px">
            Discover our *Products*
          </SectionHeading>

          {/* Mobile Category Select Dropdown (Custom UI with large 15px bold text) */}
          <div className="winera-mobile-category-dropdown-container" style={{ display: 'none', marginBottom: '24px', width: '100%', position: 'relative', zIndex: 50 }}>
            <label style={{ display: 'block', fontSize: '13.5px', fontWeight: '800', color: '#0f172a', marginBottom: '8px', textAlign: 'left' }}>
              Select Category:
            </label>

            {/* Category Toggle Button */}
            <button
              type="button"
              onClick={() => setIsCatDropdownOpen(!isCatDropdownOpen)}
              style={{
                width: '100%',
                padding: '14px 18px',
                borderRadius: '16px',
                border: '2px solid #38bdf8',
                background: '#ffffff',
                color: '#0f172a',
                fontSize: '15px',
                fontWeight: '800',
                outline: 'none',
                boxShadow: '0 4px 15px rgba(56, 189, 248, 0.12)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                textAlign: 'left'
              }}
            >
              <span>{activeCategory}</span>
              <ChevronDown style={{
                width: '20px',
                height: '20px',
                color: '#0284c7',
                transform: isCatDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.25s ease'
              }} />
            </button>

            {/* Custom Dropdown Options Menu */}
            {isCatDropdownOpen && (
              <div style={{
                position: 'absolute',
                top: 'calc(100% + 6px)',
                left: 0,
                right: 0,
                background: '#ffffff',
                border: '2px solid #38bdf8',
                borderRadius: '18px',
                boxShadow: '0 12px 35px rgba(2, 132, 199, 0.18)',
                overflow: 'hidden',
                zIndex: 100,
                maxHeight: '340px',
                overflowY: 'auto',
                padding: '6px'
              }}>
                {normalizeArcadeCategories(
                  (dynamicCategoriesList && dynamicCategoriesList.length > 0)
                    ? dynamicCategoriesList
                    : ((Array.isArray(siteData?.arcadeCategories?.categoriesList) && siteData.arcadeCategories.categoriesList.length > 0)
                        ? siteData.arcadeCategories.categoriesList
                        : DEFAULT_ARCADE_CATEGORIES)
                ).map((cat, cIdx) => {
                  const isSelected = (activeCategory || "Arcade Games") === cat;
                  return (
                    <div
                      key={cIdx}
                      onClick={() => {
                        setActiveCategory(cat);
                        setMobileProdIndex(0);
                        setCurrentPage(1);
                        setIsCatDropdownOpen(false);
                      }}
                      style={{
                        padding: '13px 16px',
                        borderRadius: '12px',
                        fontSize: '15px',
                        fontWeight: isSelected ? '800' : '600',
                        color: isSelected ? '#ffffff' : '#0f172a',
                        background: isSelected ? '#38bdf8' : 'transparent',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '3px',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      <span>{cat}</span>
                      {isSelected && <span style={{ fontSize: '15px', fontWeight: '900' }}>✓</span>}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="winera-categories-grid" style={{
            display: 'grid',
            gridTemplateColumns: '260px 1fr',
            gap: '24px',
            alignItems: 'stretch'
          }}>
            {/* LEFT CATEGORY SIDEBAR CARD WITH DARK TO LIGHT GRADIENT */}
            <div className="winera-categories-sidebar" style={{
              background: 'linear-gradient(180deg, #b3e5fc 0%, #e8f7fe 100%)',
              border: '1.5px solid #e8f7fe',
              borderRadius: '28px',
              padding: '24px 18px 24px',
              boxShadow: '0 8px 25px rgba(56, 189, 248, 0.08)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              height: '100%'
            }}>
              <h3 style={{ fontSize: '17px', fontWeight: '800', color: '#0f172a', marginBottom: '6px', paddingLeft: '4px' }}>
                Discover our Products
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {(() => {
                  const rawAvailableCats = (dynamicCategoriesList && dynamicCategoriesList.length > 0)
                    ? dynamicCategoriesList
                    : ((Array.isArray(siteData?.arcadeCategories?.categoriesList) && siteData.arcadeCategories.categoriesList.length > 0)
                        ? siteData.arcadeCategories.categoriesList
                        : DEFAULT_ARCADE_CATEGORIES);
                  const availableCats = normalizeArcadeCategories(rawAvailableCats);

                  const topCategory = availableCats[0] || "Arcade Games";
                  const subCategories = availableCats.slice(1);
                  const isTopSelected = (activeCategory === topCategory || !activeCategory);

                  return (
                    <>
                      {/* Parent Category Button: Arcade Games / Top Category */}
                      <button
                        onClick={() => {
                          setActiveCategory(topCategory);
                          setExpandedCat(expandedCat === topCategory ? null : topCategory);
                          setCurrentPage(1);
                          setMobileProdIndex(0);
                        }}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: isTopSelected ? '10px 14px' : '10px 8px 10px 4px',
                          borderRadius: isTopSelected ? '10px' : '0px',
                          border: 'none',
                          borderBottom: isTopSelected ? 'none' : '1px solid rgba(255, 255, 255, 0.85)',
                          background: isTopSelected ? '#38bdf8' : 'transparent',
                          color: isTopSelected ? '#ffffff' : 'rgb(55, 62, 65)',
                          fontSize: '16px',
                          fontWeight: isTopSelected ? '700' : '400',
                          cursor: 'pointer',
                          textAlign: 'left',
                          marginBottom: '4px',
                          boxShadow: 'none',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        <span>{topCategory}</span>
                        <ChevronDown style={{ width: '14px', height: '14px', color: isTopSelected ? '#ffffff' : '#94a3b8', transform: expandedCat === topCategory ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
                      </button>

                      {/* Subcategories List */}
                      {subCategories.map((subName, subIdx, array) => {
                        const isSelected = activeCategory === subName;
                        const isLast = subIdx === array.length - 1;

                        return (
                          <button
                            key={subIdx}
                            onClick={() => {
                              setActiveCategory(subName);
                              setCurrentPage(1);
                              setMobileProdIndex(0);
                            }}
                            style={{
                              width: '100%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: isSelected ? '10px 14px' : '10px 8px 10px 4px',
                              borderRadius: isSelected ? '10px' : '0px',
                              border: 'none',
                              borderBottom: isSelected ? 'none' : (isLast ? 'none' : '1px solid rgba(255, 255, 255, 0.85)'),
                              background: isSelected ? '#38bdf8' : 'transparent',
                              color: isSelected ? '#ffffff' : 'rgb(55, 62, 65)',
                              fontSize: '16px',
                              fontWeight: isSelected ? '700' : '400',
                              cursor: 'pointer',
                              textAlign: 'left',
                              transition: 'all 0.15s ease'
                            }}
                          >
                            <span>{subName}</span>
                            <ChevronRight style={{
                              width: '12px',
                              height: '12px',
                              color: isSelected ? '#ffffff' : '#94a3b8',
                              opacity: isSelected ? 1 : 0.5
                            }} />
                          </button>
                        );
                      })}
                    </>
                  );
                })()}
              </div>
            </div>

            {/* RIGHT DISPLAY AREA: PRODUCT CARDS GRID + PAGINATION */}
            {/* RIGHT DISPLAY AREA: PRODUCT SEARCH BAR + CARDS GRID + PAGINATION */}
            <div className="winera-products-display-area" style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
              {(() => {
                const categoryDefaultImages = {
                  "Claw Machine": arcadeHall,
                  "Redemption Game": superAirHockeyImg,
                  "Bike & Car Racing Games": bikeArcade,
                  "Bike Racing Game": bikeArcade,
                  "Car Racing Game": arcadegamesImg,
                  "Shooting Games": arcadeHall,
                  "VR Games": arcadeBoy,
                  "Kiddy Ride": arcadeBoy,
                  "Strength Based Games": arcadeHall,
                  "Arcade Games": arcadegamesImg
                };

                const imageMap = {
                  "Astrology Cointopia": arcadeHall,
                  "Astrology Capsule Version": arcadeBoy,
                  "Basketball Star": superAirHockeyImg,
                  "Pinball Storm": aeroXAirHockeyImg,
                  "Larva Kids Ride": arcadeBoy,
                  "Parkour Motor II (DX)": arcadegamesImg,
                  "MANX TT 32\"": bikeArcade,
                  "Super Air Hockey": superAirHockeyImg,
                  "Puck Carnival Air Hockey": puckCarnivalAirHockeyImg,
                  "Dazzling Air Hockey - Multi Puck": dazzlingAirHockeyImg,
                  "Aurora Air Hockey": auroraAirHockeyImg,
                  "Ocha Air Hockey": ochaAirHockeyImg,
                  "Aero X Air Hockey": aeroXAirHockeyImg,
                  "Happy Carousel Kiddy Ride": arcadeBoy,
                  "Super Speed Mini Racer": bikeArcade,
                  "Speed Driver 5 Twin Motion": arcadeBoy,
                  "OutRun 2 Supercar Simulator": bikeArcade,
                  "Scarlet Dawn Dual Gun Shooter": arcadeHall,
                  "Jurassic Motion Arcade Shooter": arcadeBoy,
                  "Dragon Boxer Punching Machine": arcadeHall,
                  "Ultimate Hammer King Pro": arcadeBoy,
                  "Toy Story Plush Claw Machine": arcadeHall,
                  "Lucky Catcher Crane Machine": arcadeBoy
                };

                const masterCards = (dynamicArcadeCards && dynamicArcadeCards.length > 0)
                  ? dynamicArcadeCards
                  : (Array.isArray(siteData?.arcadeCategories?.cards) ? siteData.arcadeCategories.cards : []);

                const legacyMockups = new Set([
                  'super air hockey', 'super-air-hockey',
                  'puck carnival air hockey', 'puck-carnival-air-hockey',
                  'dazzling air hockey - multi puck', 'dazzling-air-hockey-multi-puck', 'dazzling-air-hockey',
                  'aurora air hockey', 'aurora-air-hockey',
                  'ocha air hockey', 'ocha-air-hockey',
                  'aero x air hockey', 'aero-x-air-hockey',
                  'toy story plush claw machine', 'toy-story-plush-claw-machine',
                  'lucky catcher crane machine', 'lucky-catcher-crane-machine',
                  'super speed mini racer', 'super-speed-mini-racer',
                  'happy carousel kiddy ride', 'happy-carousel-kiddy-ride',
                  'ultimate hammer king pro', 'ultimate-hammer-king-pro',
                  'dragon boxer punching machine', 'dragon-boxer-punching-machine',
                  'jurassic motion arcade shooter', 'jurassic-motion-arcade-shooter',
                  'scarlet dawn dual gun shooter', 'scarlet-dawn-dual-gun-shooter',
                  'outrun 2 supercar simulator', 'outrun-2-supercar-simulator',
                  'speed driver 5 twin motion', 'speed-driver-5-twin-motion'
                ]);

                const deletedSlugs = new Set((siteData?.arcadeCategories?.deletedSlugs || []).map(s => (s || '').toLowerCase().trim()));

                let baseCards = masterCards.filter(mc => {
                  const k1 = (mc.slug || '').toLowerCase().trim();
                  const k2 = (mc.name || mc.title || '').toLowerCase().trim();
                  return !deletedSlugs.has(k1) && !deletedSlugs.has(k2) && !legacyMockups.has(k1) && !legacyMockups.has(k2);
                });

                if (Array.isArray(siteData?.arcadeCategories?.cards) && siteData.arcadeCategories.cards.length > 0) {
                  const cmsCards = siteData.arcadeCategories.cards;
                  const cmsMap = new Map();
                  cmsCards.forEach(c => {
                    const k1 = (c.slug || '').toLowerCase().trim();
                    const k2 = (c.name || c.title || '').toLowerCase().trim();
                    if (k1 && !deletedSlugs.has(k1) && !legacyMockups.has(k1) && !legacyMockups.has(k2)) cmsMap.set(k1, c);
                  });
                  baseCards = baseCards.map(mc => {
                    const k = (mc.slug || mc.name || mc.title || '').toLowerCase().trim();
                    return cmsMap.has(k) ? { ...mc, ...cmsMap.get(k) } : mc;
                  });
                  cmsCards.forEach(cc => {
                    const k1 = (cc.slug || '').toLowerCase().trim();
                    const k2 = (cc.name || cc.title || '').toLowerCase().trim();
                    if (cc.isUserCreated && k1 && !deletedSlugs.has(k1) && !legacyMockups.has(k1) && !legacyMockups.has(k2) && !baseCards.some(mc => (mc.slug || mc.name || mc.title || '').toLowerCase().trim() === k1)) {
                      baseCards.unshift(cc);
                    }
                  });
                }

                const allCards = baseCards.map((c, i) => {
                  const customImg = c.img || c.imageUrl;
                  const isValidCustom = customImg && typeof customImg === 'string' && customImg.trim() !== '' && !customImg.includes('unsplash.com') && !customImg.startsWith('/src/assets/');
                  const nameKey = c.name || c.title || "";
                  const catKey = c.category || c.specsCategory || c.tag || "Arcade Games";
                  const defaultImg = categoryDefaultImages[catKey] || arcadegamesImg;
                  const finalImg = isValidCustom ? customImg : defaultImg;
                  const generatedSlug = (nameKey || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                  return {
                    ...c,
                    name: nameKey || "Arcade Machine",
                    title: nameKey || "Arcade Machine",
                    category: catKey,
                    slug: (c.slug && c.slug !== 'new-arcade-game') ? c.slug : (generatedSlug || 'arcade-game'),
                    img: finalImg,
                    imageUrl: finalImg
                  };
                });

                // Filter cards by selected activeCategory
                const isAllCategory = !activeCategory || activeCategory === "Arcade Games" || activeCategory === "All";
                const isRacingTarget = (activeCategory || "").toLowerCase().trim() === "bike & car racing games" ||
                  ((activeCategory || "").toLowerCase().includes("racing") && ((activeCategory || "").toLowerCase().includes("bike") || (activeCategory || "").toLowerCase().includes("car")));

                const categoryMatched = isAllCategory
                  ? allCards
                  : allCards.filter(c => {
                      const cat = (c.category || c.tag || c.subCategory || "").toLowerCase().trim();
                      const target = activeCategory.toLowerCase().trim();
                      const title = (c.name || c.title || "").toLowerCase().trim();
                      if (isRacingTarget) {
                        if (
                          cat === "bike & car racing games" ||
                          cat === "bike racing game" ||
                          cat === "car racing game" ||
                          (cat.includes("racing") && (cat.includes("bike") || cat.includes("car")))
                        ) {
                          return true;
                        }
                      }
                      return cat === target || cat.includes(target) || target.includes(cat) || title.includes(target);
                    });

                // Further filter cards by live search query
                const prodCards = searchQuery.trim()
                  ? categoryMatched.filter(c => {
                      const q = searchQuery.toLowerCase().trim();
                      const name = (c.name || c.title || "").toLowerCase();
                      const cat = (c.category || c.tag || c.subCategory || "").toLowerCase();
                      return name.includes(q) || cat.includes(q);
                    })
                  : categoryMatched;

                const slugifyText = (text) => (text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                const getCardSlug = (card) => {
                  if (card.slug && card.slug !== 'new-arcade-game') return card.slug;
                  const title = card.name || card.title || '';
                  return slugifyText(title) || 'parkour-motor-2-dx';
                };

                const itemsPerPage = 6;
                const totalPages = Math.max(1, Math.ceil(prodCards.length / itemsPerPage));
                const validPage = Math.min(currentPage, totalPages);
                const startIndex = (validPage - 1) * itemsPerPage;
                const visibleCards = prodCards.slice(startIndex, startIndex + itemsPerPage);

                return (
                  <>
                    {/* Top Search Bar & Counter Pill Header */}
                    <div className="winera-products-search-bar-wrap" style={{
                      background: '#ffffff',
                      border: '1.5px solid rgba(56, 189, 248, 0.4)',
                      borderRadius: '18px',
                      padding: '10px 16px',
                      boxShadow: '0 4px 18px rgba(56, 189, 248, 0.08)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      flexWrap: 'wrap'
                    }}>
                      {/* Search Input Field with Lucide Icon */}
                      <div style={{
                        position: 'relative',
                        flex: '1 1 240px',
                        display: 'flex',
                        alignItems: 'center'
                      }}>
                        <Search style={{
                          position: 'absolute',
                          left: '12px',
                          width: '18px',
                          height: '18px',
                          color: '#0284c7',
                          pointerEvents: 'none'
                        }} />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setCurrentPage(1);
                            setMobileProdIndex(0);
                          }}
                          placeholder={`Search ${activeCategory || 'games'} (e.g. Air Hockey, Motor)...`}
                          style={{
                            width: '100%',
                            padding: '10px 36px 10px 38px',
                            borderRadius: '12px',
                            border: '1px solid rgba(148, 163, 184, 0.3)',
                            background: '#f8fafc',
                            fontSize: '13.5px',
                            fontWeight: '500',
                            color: '#0f172a',
                            outline: 'none',
                            transition: 'all 0.2s ease',
                            boxSizing: 'border-box'
                          }}
                        />
                        {searchQuery && (
                          <button
                            type="button"
                            onClick={() => {
                              setSearchQuery('');
                              setCurrentPage(1);
                              setMobileProdIndex(0);
                            }}
                            style={{
                              position: 'absolute',
                              right: '10px',
                              background: '#e2e8f0',
                              border: 'none',
                              borderRadius: '50%',
                              width: '20px',
                              height: '20px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              color: '#475569',
                              padding: 0
                            }}
                            title="Clear search"
                          >
                            <X style={{ width: '12px', height: '12px' }} />
                          </button>
                        )}
                      </div>

                      {/* Filter Count Indicator */}
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontSize: '13px',
                        color: '#64748b',
                        fontWeight: '600'
                      }}>
                        <span>Showing <strong style={{ color: '#0284c7' }}>{prodCards.length}</strong> {prodCards.length === 1 ? 'game' : 'games'}</span>
                      </div>
                    </div>

                    {/* Product Cards: mount only active viewport representation */}
                    {isSwipeDeckViewport ? (
                      prodCards.length > 0 ? (
                        <ArcadeSwipeCardDeck cards={prodCards} getCardSlug={getCardSlug} />
                      ) : (
                        <div style={{
                          gridColumn: '1 / -1',
                          background: 'linear-gradient(180deg, #f0f9ff 0%, #ffffff 100%)',
                          borderRadius: '24px',
                          padding: '45px 24px',
                          textAlign: 'center',
                          border: '1.5px dashed #7dd3fc',
                          width: '100%',
                          boxSizing: 'border-box'
                        }}>
                          <Search style={{ width: '36px', height: '36px', color: '#38bdf8', margin: '0 auto 12px' }} />
                          <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: '#0f172a', margin: '0 0 8px' }}>
                            {searchQuery ? `No games found matching "${searchQuery}"` : `Custom ${activeCategory} Machines Available`}
                          </h3>
                          <p style={{ fontSize: '13.5px', color: '#64748b', maxWidth: '460px', margin: '0 auto 18px', lineHeight: 1.6 }}>
                            {searchQuery ? `Try searching with another keyword or clear the search filter.` : `We manufacture and supply commercial-grade ${activeCategory} machines customized for your space, theme, and payment system.`}
                          </p>
                          {searchQuery ? (
                            <button
                              onClick={() => { setSearchQuery(''); setCurrentPage(1); }}
                              style={{
                                background: '#38bdf8',
                                color: '#ffffff',
                                border: 'none',
                                padding: '10px 22px',
                                borderRadius: '12px',
                                fontWeight: '800',
                                cursor: 'pointer',
                                fontSize: '14px'
                              }}
                            >
                              Clear Search
                            </button>
                          ) : (
                            <a
                              href={`https://wa.me/919157873576?text=${encodeURIComponent(`Hello Winera International! I want to inquire about ${activeCategory} catalog and pricing.`)}`}
                              target="_blank"
                              rel="noreferrer"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                background: '#38bdf8',
                                color: '#ffffff',
                                padding: '11px 22px',
                                borderRadius: '12px',
                                fontSize: '14px',
                                fontWeight: '700',
                                textDecoration: 'none',
                                boxShadow: '0 4px 14px rgba(56, 189, 248, 0.35)'
                              }}
                            >
                              Request Catalog on WhatsApp
                            </a>
                          )}
                        </div>
                      )
                    ) : prodCards.length === 0 ? (
                      <div style={{
                        gridColumn: '1 / -1',
                        background: 'linear-gradient(180deg, #f0f9ff 0%, #ffffff 100%)',
                        borderRadius: '24px',
                        padding: '45px 24px',
                        textAlign: 'center',
                        border: '1.5px dashed #7dd3fc',
                        width: '100%',
                        boxSizing: 'border-box'
                      }}>
                        <Search style={{ width: '36px', height: '36px', color: '#38bdf8', margin: '0 auto 12px' }} />
                        <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: '#0f172a', margin: '0 0 8px' }}>
                          {searchQuery ? `No games found matching "${searchQuery}"` : `Custom ${activeCategory} Machines Available`}
                        </h3>
                        <p style={{ fontSize: '13.5px', color: '#64748b', maxWidth: '460px', margin: '0 auto 18px', lineHeight: 1.6 }}>
                          {searchQuery ? `Try searching with another keyword or clear the search filter.` : `We manufacture and supply commercial-grade ${activeCategory} machines customized for your space, theme, and payment system.`}
                        </p>
                        {searchQuery ? (
                          <button
                            onClick={() => { setSearchQuery(''); setCurrentPage(1); }}
                            style={{
                              background: '#38bdf8',
                              color: '#ffffff',
                              border: 'none',
                              padding: '10px 22px',
                              borderRadius: '12px',
                              fontWeight: '800',
                              cursor: 'pointer',
                              fontSize: '14px'
                            }}
                          >
                            Clear Search
                          </button>
                        ) : (
                          <a
                            href={`https://wa.me/919157873576?text=${encodeURIComponent(`Hello Winera International! I want to inquire about ${activeCategory} catalog and pricing.`)}`}
                            target="_blank"
                            rel="noreferrer"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '8px',
                              background: '#38bdf8',
                              color: '#ffffff',
                              padding: '11px 22px',
                              borderRadius: '12px',
                              fontSize: '14px',
                              fontWeight: '700',
                              textDecoration: 'none',
                              boxShadow: '0 4px 14px rgba(56, 189, 248, 0.35)'
                            }}
                          >
                            Request Catalog on WhatsApp
                          </a>
                        )}
                      </div>
                    ) : (
                      <div className="winera-desktop-products-grid" style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, 1fr)',
                        gap: '20px'
                      }}>
                        {visibleCards.map((card, idx) => {
                          const cardSlug = getCardSlug(card);
                          return (
                            <Link
                              key={idx}
                              to={`/product/${cardSlug}`}
                              style={{
                                textDecoration: 'none',
                                color: 'inherit',
                                background: 'linear-gradient(180deg, #bae6fd 0%, #ffffff 100%)',
                                borderRadius: '24px',
                                padding: '16px',
                                boxShadow: '0 10px 25px rgba(56, 189, 248, 0.08)',
                                border: '1.5px solid #e0f2fe',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                textAlign: 'center',
                                transition: 'transform 0.25s cubic-bezier(0.4, 0, 0.2, 1), boxShadow 0.25s',
                                cursor: 'pointer'
                              }}
                              className="winera-cta-btn-hover"
                            >
                              <div style={{
                                width: '100%',
                                aspectRatio: '1 / 1',
                                borderRadius: '18px',
                                overflow: 'hidden',
                                marginBottom: '16px',
                                background: '#ffffff',
                                boxShadow: '0 6px 18px rgba(0,0,0,0.06)',
                                border: '4px solid #ffffff',
                                padding: '10px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                              }}>
                                <WineraImage
                                  src={card.imageUrl || card.img}
                                  alt={card.imgAlt || `${card.name} Commercial Arcade Game Machine - Winera`}
                                  style={{
                                    width: '100%',
                                    height: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                  }}
                                  imgStyle={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'contain'
                                  }}
                                />
                              </div>

                              <h3 style={{
                                fontSize: '1rem',
                                fontWeight: '600',
                                color: '#0f172a',
                                lineHeight: 1.3,
                                margin: '4px 0 8px',
                                minHeight: '42px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                              }}>
                                {card.name}
                              </h3>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </div>

          {/* Dynamic Pagination Toolbar (Centered across full section width) */}
          {(() => {
            const masterCards = (dynamicArcadeCards && dynamicArcadeCards.length > 0)
              ? dynamicArcadeCards
              : (Array.isArray(siteData?.arcadeCategories?.cards) ? siteData.arcadeCategories.cards : []);

            const legacyMockups = new Set([
              'super air hockey', 'super-air-hockey',
              'puck carnival air hockey', 'puck-carnival-air-hockey',
              'dazzling air hockey - multi puck', 'dazzling-air-hockey-multi-puck', 'dazzling-air-hockey',
              'aurora air hockey', 'aurora-air-hockey',
              'ocha air hockey', 'ocha-air-hockey',
              'aero x air hockey', 'aero-x-air-hockey',
              'toy story plush claw machine', 'toy-story-plush-claw-machine',
              'lucky catcher crane machine', 'lucky-catcher-crane-machine',
              'super speed mini racer', 'super-speed-mini-racer',
              'happy carousel kiddy ride', 'happy-carousel-kiddy-ride',
              'ultimate hammer king pro', 'ultimate-hammer-king-pro',
              'dragon boxer punching machine', 'dragon-boxer-punching-machine',
              'jurassic motion arcade shooter', 'jurassic-motion-arcade-shooter',
              'scarlet dawn dual gun shooter', 'scarlet-dawn-dual-gun-shooter',
              'outrun 2 supercar simulator', 'outrun-2-supercar-simulator',
              'speed driver 5 twin motion', 'speed-driver-5-twin-motion'
            ]);

            const deletedSlugs = new Set((siteData?.arcadeCategories?.deletedSlugs || []).map(s => (s || '').toLowerCase().trim()));

            let baseCards = masterCards.filter(mc => {
              const k1 = (mc.slug || '').toLowerCase().trim();
              const k2 = (mc.name || mc.title || '').toLowerCase().trim();
              return !deletedSlugs.has(k1) && !deletedSlugs.has(k2) && !legacyMockups.has(k1) && !legacyMockups.has(k2);
            });

            if (Array.isArray(siteData?.arcadeCategories?.cards) && siteData.arcadeCategories.cards.length > 0) {
              const cmsCards = siteData.arcadeCategories.cards;
              const cmsMap = new Map();
              cmsCards.forEach(c => {
                const k1 = (c.slug || '').toLowerCase().trim();
                const k2 = (c.name || c.title || '').toLowerCase().trim();
                if (k1 && !deletedSlugs.has(k1) && !legacyMockups.has(k1) && !legacyMockups.has(k2)) cmsMap.set(k1, c);
              });
              baseCards = baseCards.map(mc => {
                const k = (mc.slug || mc.name || mc.title || '').toLowerCase().trim();
                return cmsMap.has(k) ? { ...mc, ...cmsMap.get(k) } : mc;
              });
              cmsCards.forEach(cc => {
                const k1 = (cc.slug || '').toLowerCase().trim();
                const k2 = (cc.name || cc.title || '').toLowerCase().trim();
                if (cc.isUserCreated && k1 && !deletedSlugs.has(k1) && !legacyMockups.has(k1) && !legacyMockups.has(k2) && !baseCards.some(mc => (mc.slug || mc.name || mc.title || '').toLowerCase().trim() === k1)) {
                  baseCards.unshift(cc);
                }
              });
            }

            const allCardsPagination = baseCards.map(c => ({
              ...c,
              name: c.name || c.title || "",
              category: c.category || c.specsCategory || c.tag || "Arcade Games"
            }));

            const isAllCategory = !activeCategory || activeCategory === "Arcade Games" || activeCategory === "All";
            const isRacingTarget = (activeCategory || "").toLowerCase().trim() === "bike & car racing games" ||
              ((activeCategory || "").toLowerCase().includes("racing") && ((activeCategory || "").toLowerCase().includes("bike") || (activeCategory || "").toLowerCase().includes("car")));

            const categoryMatched = isAllCategory
              ? allCardsPagination
              : allCardsPagination.filter(c => {
                  const cat = (c.category || c.tag || c.subCategory || "").toLowerCase().trim();
                  const target = activeCategory.toLowerCase().trim();
                  const title = (c.name || c.title || "").toLowerCase().trim();
                  if (isRacingTarget) {
                    if (
                      cat === "bike & car racing games" ||
                      cat === "bike racing game" ||
                      cat === "car racing game" ||
                      (cat.includes("racing") && (cat.includes("bike") || cat.includes("car")))
                    ) {
                      return true;
                    }
                  }
                  return cat === target || cat.includes(target) || target.includes(cat) || title.includes(target);
                });

            const filteredCards = searchQuery.trim()
              ? categoryMatched.filter(c => {
                  const q = searchQuery.toLowerCase().trim();
                  const name = (c.name || c.title || "").toLowerCase();
                  const cat = (c.category || c.tag || c.subCategory || "").toLowerCase();
                  return name.includes(q) || cat.includes(q);
                })
              : categoryMatched;

            const itemsPerPage = 6;
            const totalPages = Math.max(1, Math.ceil(filteredCards.length / itemsPerPage));
            const validPage = Math.min(currentPage, totalPages);

            if (totalPages <= 1) return null;

            const getPaginationRange = (curr, total) => {
              if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
              if (curr <= 4) return [1, 2, 3, 4, 5, '...', total];
              if (curr >= total - 3) return [1, '...', total - 4, total - 3, total - 2, total - 1, total];
              return [1, '...', curr - 1, curr, curr + 1, '...', total];
            };

            const pageRange = getPaginationRange(validPage, totalPages);

            return (
              <div className="winera-desktop-pagination" style={{ display: 'flex', justifyContent: 'center', width: '100%', marginTop: '32px' }}>
                <div style={{
                  background: 'rgba(224, 242, 254, 0.65)',
                  border: '1.5px solid #7dd3fc',
                  borderRadius: '16px',
                  padding: '6px 20px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: 'none'
                }}>
                  <button
                    aria-label="Previous Page"
                    onClick={() => {
                      if (validPage > 1) {
                        setCurrentPage(validPage - 1);
                        document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                    disabled={validPage <= 1}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: validPage <= 1 ? '#cbd5e1' : '#475569',
                      cursor: validPage <= 1 ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      padding: '4px'
                    }}
                  >
                    <ChevronLeft style={{ width: '18px', height: '18px' }} />
                  </button>

                  {pageRange.map((item, idx) => {
                    if (item === '...') {
                      return (
                        <span key={`ellipsis-${idx}`} style={{ padding: '0 4px', color: '#94a3b8', fontWeight: 'bold' }}>
                          ...
                        </span>
                      );
                    }
                    const pageNum = item;
                    const isActive = pageNum === validPage;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => {
                          setCurrentPage(pageNum);
                          document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '12px',
                          background: isActive ? '#38bdf8' : 'transparent',
                          color: isActive ? '#ffffff' : '#475569',
                          fontSize: '14.5px',
                          fontWeight: isActive ? '800' : '600',
                          border: 'none',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        {pageNum}
                      </button>
                    );
                  })}

                  <button
                    aria-label="Next Page"
                    onClick={() => {
                      if (validPage < totalPages) {
                        setCurrentPage(validPage + 1);
                        document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                    disabled={validPage >= totalPages}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: validPage >= totalPages ? '#cbd5e1' : '#475569',
                      cursor: validPage >= totalPages ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      padding: '4px'
                    }}
                  >
                    <ChevronRight style={{ width: '18px', height: '18px' }} />
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* 5. BUILT FOR COMMERCIAL USE SECTION (FULL WIDTH BACKGROUND FRAME) */}
      <section className="winera-commercial-section" style={{
        position: 'relative',
        width: '100%',
        padding: '70px 4vw 75px',
        background: `url(${siteData?.arcadeCommercial?.bgUrl || builtCommercialBg}) center/100% 100% no-repeat`,
        minHeight: '560px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{
          maxWidth: '1280px',
          width: '100%',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: '1.15fr 0.85fr',
          gap: '40px',
          alignItems: 'center'
        }}>
          {/* Left Text Content Area */}
          <div className="winera-commercial-text-container" style={{ textAlign: 'left', position: 'relative', zIndex: 5 }}>
            {/* Title with yellow brush line above */}
            <SectionHeading align="left" marginBottom="24px" accentWidth="80%" accentMaxWidth="320px">
              {(() => {
                const rawTitle = typeof siteData?.arcadeCommercial?.title === 'string' ? siteData.arcadeCommercial.title : "Built for *Commercial Use*";
                const parts = String(rawTitle).split(/\*{1,2}(.*?)\*{1,2}/g);
                return parts.map((part, index) => {
                  if (index % 2 === 1) {
                    return (
                      <span key={index} style={{ color: '#00a8ff' }}>
                        {part}
                      </span>
                    );
                  }
                  return part;
                });
              })()}
            </SectionHeading>

            {/* Mobile Image Render */}
            <div className="winera-commercial-mobile-img" style={{ display: 'none', margin: '20px auto 24px', width: '100%', maxWidth: '340px', height: '240px', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 12px 30px rgba(0,0,0,0.15)' }}>
              <img src={getValidImageUrl(siteData?.arcadeCommercial?.teamImgUrl, aboutUsSectionImg)} alt={siteData?.arcadeCommercial?.teamImgAlt || "Winera Commercial Arcade Game Setup & Support Team"} loading="lazy" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>

            {/* Dynamic Commercial Points List */}
            {(
              Array.isArray(siteData?.arcadeCommercial?.points) && siteData.arcadeCommercial.points.length > 0
                ? siteData.arcadeCommercial.points
                : [
                  {
                    title: siteData?.arcadeCommercial?.point1Title || "Built for Real Commercial Footfall",
                    paragraphs: siteData?.arcadeCommercial?.point1Text
                      ? (Array.isArray(siteData.arcadeCommercial.point1Text)
                          ? siteData.arcadeCommercial.point1Text
                          : String(siteData.arcadeCommercial.point1Text).split(/\n\n+/).map(p => p.trim()).filter(Boolean))
                      : [
                        "Arcade machines in Indian malls and entertainment centres often run ten or more hours a day, handled mostly by children. Equipment sourced without that environment in mind tends to fail within weeks of installation.",
                        "We at Winera International prioritise machines rated for sustained commercial cycles over units designed for lighter, residential, or occasional use, which is why our installations typically need far less frequent servicing than machines bought through unverified import channels."
                      ]
                  },
                  {
                    title: siteData?.arcadeCommercial?.point2Title || "What Will Your Arcade Game Zone Actually Earn?",
                    paragraphs: siteData?.arcadeCommercial?.point2Text
                      ? (Array.isArray(siteData.arcadeCommercial.point2Text)
                          ? siteData.arcadeCommercial.point2Text
                          : String(siteData.arcadeCommercial.point2Text).split(/\n\n+/).map(p => p.trim()).filter(Boolean))
                      : [
                        "An arcade game zone is not a single machine decision, it is a business decision about which machines, in which combination, at what price point, will generate the strongest return for your specific venue. Most suppliers hand you a catalogue and leave that calculation entirely to you.",
                        "Winera International starts there. Before any machine is recommended, our team works out the numbers for your specific floor size, daily footfall, and target visitor age group projected revenue per machine category, daily session estimates, maintenance costs per year, and a realistic break-even timeline. Not a generic percentage claim. Your actual numbers, for your actual venue."
                      ]
                  }
                ]
            ).map((point, pIdx) => {
              const paras = Array.isArray(point.paragraphs)
                ? point.paragraphs
                : (typeof point.desc === 'string' ? point.desc.split(/\n\n+/).map(p => p.trim()).filter(Boolean) : [point.desc || point.text || '']);

              return (
                <div key={pIdx} style={{ marginBottom: pIdx === 0 ? '22px' : '30px' }}>
                  <div className="winera-commercial-point-title" style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '8px', textAlign: 'left' }}>
                    <CheckCheck style={{ width: '22px', height: '22px', color: '#00a8ff', strokeWidth: 3, flexShrink: 0, marginTop: '2px' }} />
                    <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#0f172a', margin: 0, lineHeight: 1.35, textAlign: 'left' }}>
                      {point.title}
                    </h3>
                  </div>
                  {paras.length > 1 ? (
                    <MobileExpandableText
                      preview={
                        <p style={{ fontSize: '17px', color: '#475569', fontWeight: '500', lineHeight: 1.65, marginBottom: '8px', maxWidth: '800px' }}
                          dangerouslySetInnerHTML={{ __html: sanitizeAndFormatHtml(String(paras[0]).replace(/\n/g, '<br>')) }}
                        />
                      }
                      expandedContent={
                        paras.slice(1).map((para, paraIdx) => (
                          <p key={paraIdx} style={{ fontSize: '17px', color: '#475569', fontWeight: '500', lineHeight: 1.65, marginBottom: '8px', maxWidth: '800px' }}
                            dangerouslySetInnerHTML={{ __html: sanitizeAndFormatHtml(String(para).replace(/\n/g, '<br>')) }}
                          />
                        ))
                      }
                    />
                  ) : (
                    paras.map((para, paraIdx) => (
                      <p key={paraIdx} style={{ fontSize: '17px', color: '#475569', fontWeight: '500', lineHeight: 1.65, marginBottom: '8px', maxWidth: '800px' }}
                        dangerouslySetInnerHTML={{ __html: sanitizeAndFormatHtml(String(para).replace(/\n/g, '<br>')) }}
                      />
                    ))
                  )}
                </div>
              );
            })}

            {/* WhatsApp CTA Button: Talk to an ROI Expert */}
            <div style={{ marginTop: '-17px' }}>
              {(() => {
                const baseLink = siteData?.arcadeCommercial?.ctaLink || "https://wa.me/919157873576";
                const defaultMsg = siteData?.arcadeCommercial?.waMessage || "Hello Winera International! I want to talk to an ROI Expert for setup & commercial guidance. Please share details. [Ref: Arcade Game Page]";
                
                let hrefLink = baseLink;
                if (!baseLink.includes('text=')) {
                  const separator = baseLink.includes('?') ? '&' : '?';
                  hrefLink = `${baseLink}${separator}text=${encodeURIComponent(defaultMsg)}`;
                }

                return (
                    <a
                      href={hrefLink}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Talk to an ROI Expert"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '12px',
                        width: '271px',
                        height: '70px',
                        paddingTop: '2px',
                        background: `url(${talkToRoiButtonImg}) center center / 100% 100% no-repeat`,
                        color: '#091E2B',
                        fontSize: '15px',
                        fontWeight: '700',
                        textDecoration: 'none',
                        border: 'none',
                        outline: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        background: '#25d366',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}>
                        <svg width="20" height="20" viewBox="0 0 24 24">
                          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 1 .8-3-.2-.3A8 8 0 1 1 12 20z" fill="#ffffff" />
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.447-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" fill="#ffffff" />
                        </svg>
                      </div>
                      <span>{siteData?.arcadeCommercial?.ctaBtnText || "Talk to an ROI Expert"}</span>
                    </a>
                );
              })()}
            </div>
          </div>

          {/* Right Image Graphic Area rendering about-us-section.webp */}
          <div className="winera-commercial-desktop-img" style={{
            position: 'relative',
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <img
              src={getValidImageUrl(siteData?.arcadeCommercial?.teamImgUrl, aboutUsSectionImg)}
              alt={siteData?.arcadeCommercial?.teamImgAlt || "Winera Commercial Arcade Game Setup & Support Team"}
              loading="lazy"
              decoding="async"
              style={{
                width: '100%',
                maxHeight: '460px',
                objectFit: 'contain',
                display: 'block'
              }}
            />
          </div>
        </div>
      </section>

      {/* 6. WHY CHOOSE WINERA INTERNATIONAL SECTION (1:1 UI MATCH WITH SCREENSHOT) */}
      <section className="winera-arcade-why-section" style={{ padding: '70px 4vw 75px', background: '#F5F5F9', textAlign: 'center' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
          {/* Section Heading */}
          <div className="winera-arcade-why-heading-container winera-section-heading-container" style={{ textAlign: 'center', marginBottom: '60px', position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <YellowStrokeLine
              src={yellowBrushAccent}
              style={{ display: 'block', width: '200px', maxWidth: '100%', height: 'auto', maxHeight: '9px', aspectRatio: '492 / 10', marginBottom: '8px', margin: '0 auto 8px' }}
            />
            <h2 className="winera-arcade-why-h2" style={{ fontSize: '35px', fontWeight: '900', color: '#0f172a', lineHeight: 1.15, margin: 0 }}>
              {renderTitleMarkup(siteData?.arcadeWhyUs?.title, "Why Choose *Winera International*", '#00a8ff')}
            </h2>
          </div>

          {/* Grid Container with Light Blue Border Separator Lines */}
          {(() => {
            const defaultList = [
              { title: "15+ Years In The Industry", desc: "Supplying And Supporting Indoor Amusement Equipment Across India" },
              { title: "Successful Installations", desc: "From Malls To Resorts, Our Track Record Speaks Through Completed Projects, Not Just Promises." },
              { title: "Direct Sourcing", desc: "We Work Straight With Global Manufacturers — Consistent Quality, No Unnecessary Markup." },
              { title: "Pricing That Makes Sense", desc: "No Hidden Costs, No Inflated Resale Pricing — Fair Rates Backed By Direct Sourcing" },
              { title: "Local Support In 50+ Cities", desc: "Our Own Technicians Install And Service Every Machine — No Waiting On Overseas Suppliers." },
              { title: "Easy To Maintain", desc: "Equipment Rated For Heavy Daily Commercial Use — Fewer Breakdowns, More Consistent Revenue" },
              { title: "Solutions That Fit Your Space", desc: "Every Recommendation Based On Your Venue Size, Footfall, And Budget — Never One-Size-Fits-All." }
            ];

            const rawItems = Array.isArray(siteData?.arcadeWhyUs?.items) && siteData.arcadeWhyUs.items.length > 0
              ? siteData.arcadeWhyUs.items
              : [
                ...(Array.isArray(siteData?.arcadeWhyUs?.topItems) ? siteData.arcadeWhyUs.topItems : []),
                ...(Array.isArray(siteData?.arcadeWhyUs?.bottomItems) ? siteData.arcadeWhyUs.bottomItems : [])
              ];

            const items = rawItems.length > 0 ? rawItems : defaultList;

            // Split rule: If items count <= 6, split 3 top + remainder bottom. If items count > 6, split Math.ceil(items.length / 2) top + remainder bottom
            const topCount = items.length <= 6 ? 3 : Math.min(4, Math.ceil(items.length / 2));
            const topRow = items.slice(0, topCount);
            const bottomRow = items.slice(topCount);

            const renderWhyIcon = (item, index) => {
              if (item?.iconUrl) {
                return <CssGraphic src={item.iconUrl} style={{ width: '24px', height: '24px' }} />;
              }
              if (item?.icon && React.isValidElement(item.icon)) {
                return item.icon;
              }

              const title = (item?.title || '').toLowerCase();
              const iconStr = (typeof item?.icon === 'string' ? item.icon : '').toLowerCase();

              // 0. 15+ Years In The Industry (Star / Experience Icon)
              if (index === 0 || title.includes('year') || title.includes('industry') || iconStr.includes('star')) {
                return (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                );
              }

              // 1. Successful Installations (Settings / Gear Icon)
              if (index === 1 || title.includes('installation') || title.includes('success') || iconStr.includes('setting') || iconStr.includes('gear')) {
                return (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                  </svg>
                );
              }

              // 2. Direct Sourcing (Database / Stack of Coins Icon)
              if (index === 2 || title.includes('sourcing') || title.includes('direct') || iconStr.includes('database') || iconStr.includes('coin')) {
                return (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <ellipse cx="12" cy="5" rx="9" ry="3" />
                    <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
                    <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
                  </svg>
                );
              }

              // 3. Pricing That Makes Sense (Shield Check / Value Icon)
              if (index === 3 || title.includes('pricing') || title.includes('price') || title.includes('cost') || iconStr.includes('shield')) {
                return (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <path d="M9 12l2 2 4-4" />
                  </svg>
                );
              }

              // 4. Local Support In 50+ Cities (Support Headset Icon)
              if (index === 4 || title.includes('support') || title.includes('cities') || title.includes('local') || iconStr.includes('headset')) {
                return (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
                    <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
                  </svg>
                );
              }

              // 5. Easy To Maintain (Wrench / Maintenance Tool Icon)
              if (index === 5 || title.includes('maintain') || title.includes('maintenance') || title.includes('easy') || iconStr.includes('wrench')) {
                return (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
                  </svg>
                );
              }

              // 6. Solutions That Fit Your Space (3D Box / Isometric Cube Icon)
              return (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                  <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                  <line x1="12" y1="22.08" x2="12" y2="12" />
                </svg>
              );
            };

            return (
              <>
                <div className="winera-arcade-why-container winera-arcade-why-desktop-container" style={{
                  maxWidth: '1200px',
                  margin: '0 auto',
                  display: 'flex',
                  flexDirection: 'column'
                }}>
                  {/* Top Row */}
                  <div className="winera-arcade-why-row" style={{
                    display: 'grid',
                    gridTemplateColumns: `repeat(${topRow.length}, 1fr)`,
                    position: 'relative',
                    paddingBottom: bottomRow.length > 0 ? '36px' : '0px'
                  }}>
                    {topRow.map((item, idx) => (
                      <div key={idx} className="winera-arcade-why-card" style={{
                        padding: '0 20px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        textAlign: 'center',
                        position: 'relative'
                      }}>
                        {/* Vertical Divider Line (Gradient Shade: light at top, dark cyan at bottom meeting horizontal line) */}
                        {idx < topRow.length - 1 && (
                          <div className="winera-arcade-why-divider" style={{
                            position: 'absolute',
                            right: 0,
                            top: '10px',
                            bottom: '-36px',
                            width: '2px',
                            background: 'linear-gradient(180deg, rgba(56, 189, 248, 0.1) 0%, #38bdf8 100%)',
                            zIndex: 2
                          }} />
                        )}

                        <div style={{
                          width: '46px',
                          height: '46px',
                          borderRadius: '12px',
                          background: '#38bdf8',
                          color: '#ffffff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          marginBottom: '16px',
                          boxShadow: 'none'
                        }}>
                          {renderWhyIcon(item, idx)}
                        </div>

                        <h3 style={{ fontSize: '1.15rem', fontWeight: '500', color: '#0f172a', marginBottom: '8px', lineHeight: 1.3 }}>
                          {item.title}
                        </h3>
                        <p style={{ fontSize: '15px', color: '#64748b', fontWeight: '500', lineHeight: 1.5, maxWidth: '260px', margin: 0 }}
                          dangerouslySetInnerHTML={{ __html: sanitizeAndFormatHtml(String(item.desc || '').replace(/\n/g, '<br>')) }}
                        />
                      </div>
                    ))}
                  </div>

                   {/* Central Horizontal Joining Partition Line with Dark-to-Light Fade */}
                  {bottomRow.length > 0 && (
                    <div className="winera-arcade-why-divider" style={{
                      width: '100%',
                      height: '2px',
                      background: 'linear-gradient(90deg, rgba(56, 189, 248, 0.15) 0%, #38bdf8 20%, #38bdf8 80%, rgba(56, 189, 248, 0.15) 100%)',
                      margin: '0 auto',
                      position: 'relative',
                      zIndex: 3
                    }} />
                  )}

                  {/* Bottom Row */}
                  {bottomRow.length > 0 && (
                    <div className="winera-arcade-why-row" style={{
                      display: 'grid',
                      gridTemplateColumns: `repeat(${bottomRow.length}, 1fr)`,
                      paddingTop: '36px',
                      justifyContent: 'center',
                      position: 'relative'
                    }}>
                      {bottomRow.map((item, idx) => (
                        <div key={idx} className="winera-arcade-why-card" style={{
                          padding: '0 24px',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          textAlign: 'center',
                          position: 'relative'
                        }}>
                          {/* Vertical Divider Line (Gradient Shade: dark cyan at top meeting horizontal line, fading light to bottom) */}
                          {idx < bottomRow.length - 1 && (
                            <div className="winera-arcade-why-divider" style={{
                              position: 'absolute',
                              right: 0,
                              top: '-36px',
                              bottom: '10px',
                              width: '2px',
                              background: 'linear-gradient(180deg, #38bdf8 0%, rgba(56, 189, 248, 0.1) 100%)',
                              zIndex: 2
                            }} />
                          )}

                          <div style={{
                            width: '46px',
                            height: '46px',
                            borderRadius: '12px',
                            background: '#38bdf8',
                            color: '#ffffff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: '16px',
                            boxShadow: 'none'
                          }}>
                            {renderWhyIcon(item, topRow.length + idx)}
                          </div>

                          <h3 style={{ fontSize: '1.15rem', fontWeight: '500', color: '#0f172a', marginBottom: '8px', lineHeight: 1.3 }}>
                            {item.title}
                          </h3>
                          <p style={{ fontSize: '15px', color: '#64748b', fontWeight: '500', lineHeight: 1.5, maxWidth: '280px', margin: 0 }}
                            dangerouslySetInnerHTML={{ __html: sanitizeAndFormatHtml(String(item.desc || '').replace(/\n/g, '<br>')) }}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Mobile Slider View */}
                <WhyChooseUsMobileSlider items={items} renderIcon={(item, idx) => renderWhyIcon(item, idx)} />
              </>
            );
          })()}
        </div>
      </section>

      {/* 7. OUR RECENT PROJECT SHOWCASE SECTION */}
      <ProjectsMarqueeSection
        siteData={siteData}
        showTopHeader={true}
        title={<><span style={{ whiteSpace: 'nowrap', display: 'inline-block' }}>GAME ZONES WE HAVE</span><br /><span style={{ whiteSpace: 'nowrap', display: 'inline-block' }}>BUILT <span style={{ color: '#00a8ff' }}>ACROSS INDIA</span></span></>}
        subtext="Explore our successfully completed projects delivered across India from small indoor game zones to large family entertainment centers."
        projects={siteData?.builtProjects}
      />

      {/* 8. WHAT OUR CLIENTS SAY SECTION (USES HOME PAGE MONGO PERSISTED DATA) */}
      <TestimonialsSection
        testimonials={siteData?.testimonials}
        title={siteData?.testimonialsHeader?.title}
        subtitle={siteData?.testimonialsHeader?.subtitle}
        highlightColor="#00a8ff"
      />

      {/* 9. RELATED PRODUCTS CAROUSEL SECTION */}
      <RelatedProductsSection sectionData={siteData?.arcadeRelated} accentColor="#00a8ff" />

      {/* 10. FREQUENTLY ASKED QUESTIONS SECTION (DYNAMIC PAGE FAQS WITH DEFAULT FALLBACK) */}
      <FaqSection
        faqList={Array.isArray(siteData?.arcadeFaqs) && siteData.arcadeFaqs.length > 0 ? siteData.arcadeFaqs : arcadeFaqs}
        title={siteData?.faqsHeader?.title}
        subtitle={siteData?.faqsHeader?.subtitle}
        highlightColor="#00a8ff"
      />

      {/* 11. CTA BANNER SECTION (DYNAMIC MONGO PERSISTED DATA) */}
      <CtaBanner
        contentBoxPadding="50px 0px"
        showOverlay={false}
        align="center"
        gradientTitle={true}
        buttonTheme="yellow"
        titleFontSize="35px"
        subtitleFontSize="20px"
        subtitleFontWeight="400"
        bgUrl={siteData?.arcadeCta?.bgUrl && !siteData.arcadeCta.bgUrl.includes('need-consultations-bg') ? siteData.arcadeCta.bgUrl : null}
        bgAlt={siteData?.arcadeCta?.bgAlt || "Need Any Consultations - Commercial Arcade Setup by Winera"}
        bg={arcadeCtaBg}
        tagline={null}
        title={
          siteData?.arcadeCta?.yellowText && siteData?.arcadeCta?.cyanText
            ? `${siteData.arcadeCta.yellowText} ${siteData.arcadeCta.cyanText}`
            : "Need Any Consultations?"
        }
        subtitle={
          siteData?.arcadeCta?.whiteText !== undefined
            ? siteData.arcadeCta.whiteText
            : "We're Ready To Give Answers To <br/>Your Question."
        }
        description={null}
        buttonText={
          siteData?.arcadeCta?.buttonText !== undefined
            ? siteData.arcadeCta.buttonText
            : "Get Quote Now"
        }
        buttonLink={
          siteData?.arcadeCta?.buttonLink !== undefined
            ? siteData.arcadeCta.buttonLink
            : "https://wa.me/919157873576"
        }
      />
      </main>

      {/* 12. FOOTER */}
      <Footer footerData={footer} />
    </div>
  );
}
