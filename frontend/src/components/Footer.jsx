import React, { useState, useEffect } from 'react';
const logo = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345673/winera_uploads/dqjnjhybdtibqy4soznu.png";
const footerBg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345649/winera_uploads/n3mp0aezxl0lmnwklwti.png";
import { Phone, Mail, ChevronDown } from 'lucide-react';

const getValidImageUrl = (url, fallback) => {
  if (!url || typeof url !== 'string' || url.trim() === '' || url.includes('/src/assets/')) {
    return fallback;
  }
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  if (url.startsWith('/uploads')) {
    const hostname = typeof window !== 'undefined' && window.location.hostname ? window.location.hostname : 'localhost';
    return `http://${hostname}:5001${url}`;
  }
  return fallback;
};

export default function Footer({ footerData }) {
  const [openSections, setOpenSections] = useState({
    product: false,
    quick: false,
    resource: false
  });
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' ? window.innerWidth <= 850 : false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 850);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const toggleSection = (key) => {
    if (!isMobile) return;
    setOpenSections(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const defaultProductLinks = [
    { name: "Arcade Games", link: "/product/arcade-games" },
    { name: "Bowling Alley", link: "/product/bowling-alley" },
    { name: "Soft Play", link: "/product/soft-play" },
    { name: "Trampoline Park", link: "/product/trampoline-park" },
    { name: "VR Games", link: "/product/vr-games" },
    { name: "AR Games", link: "/product/ar-games" },
    { name: "Bumper Car", link: "/product/bumper-car" },
    { name: "Amusement Park", link: "/product/amusement-park" },
    { name: "Hypergrid", link: "/product/hypergrid" },
    { name: "Laser Tag", link: "/product/laser-tag" }
  ];

  const defaultQuickLinks = [
    { name: "About Us", link: "/why-us" },
    { name: "Contact Us", link: "/contact" },
    { name: "Privacy Policy", link: "/privacy-policy" },
    { name: "Terms & Conditions", link: "/terms-and-conditions" }
  ];

  const defaultResourceLinks = [
    { name: "Blog", link: "/blog" },
    { name: "Project", link: "/project" },
    { name: "ROI", link: "/resource/roi" },
    { name: "Safety Standards", link: "/resource/safety-standards" }
  ];

  const logoSrc = getValidImageUrl(footerData?.logoUrl, logo);
  const tagline = footerData?.tagline || "Winera is a professional solution provider and builder specializing in indoor amusement parks and playground equipment.";
  const productLinks = Array.isArray(footerData?.productLinks) && footerData.productLinks.length > 0 ? footerData.productLinks : defaultProductLinks;
  const quickLinks = Array.isArray(footerData?.quickLinks) && footerData.quickLinks.length > 0 ? footerData.quickLinks : defaultQuickLinks;
  const resourceLinks = Array.isArray(footerData?.resourceLinks) && footerData.resourceLinks.length > 0 ? footerData.resourceLinks : defaultResourceLinks;
  const phone1 = footerData?.phone1 || "+91 91578 73576";
  const phone2 = footerData?.phone2 || "+91 95123 56766";
  const email = footerData?.email || "info@winera.in";
  const normalizeSocialUrl = (url, fallback) => {
    const trimmed = typeof url === 'string' ? url.trim() : '';
    if (!trimmed) return fallback;
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return `https://${trimmed.replace(/^\/+/, '')}`;
  };

  const facebookUrl = normalizeSocialUrl(footerData?.facebookUrl, "https://facebook.com");
  const instagramUrl = normalizeSocialUrl(footerData?.instagramUrl, "https://instagram.com");
  const youtubeUrl = normalizeSocialUrl(footerData?.youtubeUrl, "https://youtube.com");
  const twitterUrl = normalizeSocialUrl(footerData?.twitterUrl, "https://x.com");
  const copyright = footerData?.copyright || "© 2027 Winera International Pvt. Ltd. All Rights Reserved.";

  return (
    <footer className="winera-footer-section" style={{
      position: 'relative',
      width: '100%',
      background: isMobile ? 'linear-gradient(180deg, #F5F5F9 0%, #e2e8f0 40%, #cbd5e1 100%)' : `url(${footerBg}) center/100% 100% no-repeat`,
      padding: isMobile ? '20px 25px 12px' : '70px 4vw 20px',
      color: '#0f172a',
      minHeight: isMobile ? 'auto' : '400px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between'
    }}>
      <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto' }}>
        {/* Main Footer Links Columns Grid */}
        <div className="winera-footer-grid" style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : '280px 2.2fr 1.2fr 1.2fr',
          gap: isMobile ? '10px' : '35px',
          marginBottom: isMobile ? '12px' : '40px',
          textAlign: 'left'
        }}>
          {/* Column 1: Logo & Tagline Description */}
          <div className="winera-footer-brand-col">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: isMobile ? '8px' : '18px' }}>
              <img src={logoSrc} alt={footerData?.logoAlt || "Winera International - Commercial Game Zone Setup & Turnkey Equipment"} width="200" height="48" loading="lazy" decoding="async" style={{ width: 'auto', height: isMobile ? '48px' : '62px', maxWidth: '240px', aspectRatio: '200 / 48', objectFit: 'contain' }} />
            </div>
            <p style={{ fontSize: '13px', color: '#334155', fontWeight: '500', lineHeight: 1.5, maxWidth: '310px', margin: isMobile ? '0 0 8px' : '0 0 24px' }}>
              {tagline}
            </p>
          </div>

          {/* Column 2: Product Categories */}
          <div className="winera-footer-col">
            <div
              className={`winera-footer-col-header ${openSections.product ? 'is-open' : 'is-closed'}`}
              onClick={() => toggleSection('product')}
              onMouseDown={(e) => e.preventDefault()}
              style={{
                userSelect: 'none',
                WebkitUserSelect: 'none',
                WebkitTapHighlightColor: 'transparent',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <h3 style={{ fontSize: isMobile ? '18px' : '1.05rem', fontWeight: '800', color: '#0f172a', margin: 0, marginBottom: isMobile ? 0 : '18px', userSelect: 'none', WebkitUserSelect: 'none' }}>
                Product
              </h3>
              {isMobile && (
                <ChevronDown
                  className="winera-footer-chevron"
                  style={{
                    width: '18px',
                    height: '18px',
                    transform: openSections.product ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.25s ease',
                    color: '#0284c7',
                    pointerEvents: 'none',
                    userSelect: 'none'
                  }}
                />
              )}
            </div>
            <div
              className={`winera-footer-dropdown-content winera-footer-menu-grid winera-footer-product-links ${isMobile && !openSections.product ? 'is-closed' : 'is-open'}`}
              style={{
                display: isMobile ? (openSections.product ? 'grid' : 'none') : 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: isMobile ? '8px 14px' : '10px 20px',
                padding: isMobile ? '4px 0 10px' : '0',
                width: '100%',
                boxSizing: 'border-box'
              }}
            >
              {productLinks.map((prod, idx) => (
                <a
                  key={idx}
                  href={prod.link}
                  style={{
                    fontSize: '13px',
                    color: '#475569',
                    fontWeight: '500',
                    textDecoration: 'none',
                    transition: 'color 0.2s',
                    wordBreak: 'break-word'
                  }}
                >
                  {prod.name}
                </a>
              ))}
            </div>
          </div>

          {/* Column 3: Quick Links */}
          <div className="winera-footer-col">
            <div
              className={`winera-footer-col-header ${openSections.quick ? 'is-open' : 'is-closed'}`}
              onClick={() => toggleSection('quick')}
              onMouseDown={(e) => e.preventDefault()}
              style={{
                userSelect: 'none',
                WebkitUserSelect: 'none',
                WebkitTapHighlightColor: 'transparent',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <h3 style={{ fontSize: isMobile ? '18px' : '1.05rem', fontWeight: '800', color: '#0f172a', margin: 0, marginBottom: isMobile ? 0 : '18px', userSelect: 'none', WebkitUserSelect: 'none' }}>
                Quick Links
              </h3>
              {isMobile && (
                <ChevronDown
                  className="winera-footer-chevron"
                  style={{
                    width: '18px',
                    height: '18px',
                    transform: openSections.quick ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.25s ease',
                    color: '#0284c7',
                    pointerEvents: 'none',
                    userSelect: 'none'
                  }}
                />
              )}
            </div>
            <div
              className={`winera-footer-dropdown-content winera-footer-menu-grid winera-footer-quick-links ${isMobile && !openSections.quick ? 'is-closed' : 'is-open'}`}
              style={{
                display: isMobile ? (openSections.quick ? 'grid' : 'none') : 'flex',
                gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : undefined,
                flexDirection: isMobile ? undefined : 'column',
                gap: isMobile ? '8px 14px' : '10px',
                padding: isMobile ? '4px 0 10px' : '0',
                width: '100%',
                boxSizing: 'border-box'
              }}
            >
              {quickLinks.map((item, idx) => (
                <a
                  key={idx}
                  href={item.link}
                  style={{
                    fontSize: '13px',
                    color: '#475569',
                    fontWeight: '500',
                    textDecoration: 'none',
                    transition: 'color 0.2s',
                    wordBreak: 'break-word'
                  }}
                >
                  {item.name}
                </a>
              ))}
            </div>
          </div>

          {/* Column 4: Resources */}
          <div className="winera-footer-col">
            <div
              className={`winera-footer-col-header ${openSections.resource ? 'is-open' : 'is-closed'}`}
              onClick={() => toggleSection('resource')}
              onMouseDown={(e) => e.preventDefault()}
              style={{
                userSelect: 'none',
                WebkitUserSelect: 'none',
                WebkitTapHighlightColor: 'transparent',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <h3 style={{ fontSize: isMobile ? '18px' : '1.05rem', fontWeight: '800', color: '#0f172a', margin: 0, marginBottom: isMobile ? 0 : '18px', userSelect: 'none', WebkitUserSelect: 'none' }}>
                Resources
              </h3>
              {isMobile && (
                <ChevronDown
                  className="winera-footer-chevron"
                  style={{
                    width: '18px',
                    height: '18px',
                    transform: openSections.resource ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.25s ease',
                    color: '#0284c7',
                    pointerEvents: 'none',
                    userSelect: 'none'
                  }}
                />
              )}
            </div>
            <div
              className={`winera-footer-dropdown-content winera-footer-menu-grid winera-footer-resource-links ${isMobile && !openSections.resource ? 'is-closed' : 'is-open'}`}
              style={{
                display: isMobile ? (openSections.resource ? 'grid' : 'none') : 'flex',
                gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : undefined,
                flexDirection: isMobile ? undefined : 'column',
                gap: isMobile ? '8px 14px' : '10px',
                padding: isMobile ? '4px 0 10px' : '0',
                width: '100%',
                boxSizing: 'border-box'
              }}
            >
              {resourceLinks.map((item, idx) => (
                <a
                  key={idx}
                  href={item.link}
                  style={{
                    fontSize: '13px',
                    color: '#475569',
                    fontWeight: '500',
                    textDecoration: 'none',
                    transition: 'color 0.2s',
                    wordBreak: 'break-word'
                  }}
                >
                  {item.name}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Social Icons Row & Get in Touch Bar */}
        <div className="winera-footer-social-contact" style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: isMobile ? 'center' : 'space-between',
          flexDirection: isMobile ? 'column' : 'row',
          marginBottom: isMobile ? '10px' : '18px',
          flexWrap: 'wrap',
          gap: isMobile ? '14px' : '20px'
        }}>
          {/* Left Social Media Circular Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '10px' : '14px' }}>
            {/* Facebook */}
            <a href={facebookUrl} target="_blank" rel="noreferrer" aria-label="Visit Facebook" style={{
              width: isMobile ? '34px' : '38px',
              height: isMobile ? '34px' : '38px',
              borderRadius: '50%',
              background: '#2563eb',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: '900',
              fontSize: isMobile ? '14px' : '16px',
              textDecoration: 'none'
            }}>
              f
            </a>

            {/* Instagram Gradient */}
            <a href={instagramUrl} target="_blank" rel="noreferrer" aria-label="Visit Instagram" style={{
              width: isMobile ? '34px' : '38px',
              height: isMobile ? '34px' : '38px',
              borderRadius: '50%',
              background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              textDecoration: 'none'
            }}>
              <svg width={isMobile ? "18" : "20"} height={isMobile ? "18" : "20"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
              </svg>
            </a>

            {/* Youtube Red */}
            <a href={youtubeUrl} target="_blank" rel="noreferrer" aria-label="Visit YouTube" style={{
              width: isMobile ? '34px' : '38px',
              height: isMobile ? '34px' : '38px',
              borderRadius: '50%',
              background: '#ef4444',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              textDecoration: 'none'
            }}>
              <svg width={isMobile ? "18" : "20"} height={isMobile ? "18" : "20"} viewBox="0 0 24 24" fill="currentColor">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
              </svg>
            </a>

            {/* X / Twitter Black */}
            <a href={twitterUrl} target="_blank" rel="noreferrer" aria-label="Visit X (Twitter)" style={{
              width: isMobile ? '34px' : '38px',
              height: isMobile ? '34px' : '38px',
              borderRadius: '50%',
              background: '#0f172a',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: '900',
              fontSize: isMobile ? '13px' : '15px',
              textDecoration: 'none'
            }}>
              𝕏
            </a>
          </div>

          {/* Right Get in Touch Contact Phone/Email Bar */}
          <div className="winera-footer-contact-block" style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: isMobile ? 'center' : 'flex-start',
            textAlign: isMobile ? 'center' : 'left',
            gap: '6px'
          }}>
            <h3 style={{ fontSize: isMobile ? '18px' : '1rem', fontWeight: '800', color: '#0f172a', margin: 0 }}>
              Get in Touch
            </h3>
            <div className="winera-footer-contact-links" style={{
              display: 'flex',
              flexDirection: isMobile ? 'column' : 'row',
              alignItems: 'center',
              gap: isMobile ? '6px' : '24px',
              flexWrap: 'wrap'
            }}>
              <div className="winera-footer-phones-row" style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '14px',
                flexWrap: 'nowrap'
              }}>
                <a href={`tel:${phone1.replace(/\s+/g, '')}`} style={{ fontSize: '13px', color: '#334155', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '5px', textDecoration: 'none', whiteSpace: 'nowrap' }}>
                  <Phone style={{ width: '15px', height: '15px', color: '#0f172a' }} />
                  <span>{phone1}</span>
                </a>
                <a href={`tel:${phone2.replace(/\s+/g, '')}`} style={{ fontSize: '13px', color: '#334155', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '5px', textDecoration: 'none', whiteSpace: 'nowrap' }}>
                  <Phone style={{ width: '15px', height: '15px', color: '#0f172a' }} />
                  <span>{phone2}</span>
                </a>
              </div>
              <a href={`mailto:${email}`} style={{ fontSize: '13px', color: '#334155', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '5px', textDecoration: 'none', whiteSpace: 'nowrap' }}>
                <Mail style={{ width: '15px', height: '15px', color: '#0f172a' }} />
                <span>{email}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Divider & Text */}
        <div style={{
          paddingTop: isMobile ? '8px' : '12px',
          borderTop: '1px solid rgba(15, 23, 42, 0.12)',
          textAlign: 'center',
          fontSize: '13.5px',
          color: '#475569',
          fontWeight: '500',
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: isMobile ? '4px' : '8px',
          flexWrap: 'wrap'
        }}>
          <span>{copyright}</span>
          {!isMobile && <span style={{ opacity: 0.5 }}>|</span>}
          <span>
            Developed by{' '}
            <a
              href="https://kurminfotech.in"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: '#0284c7',
                fontWeight: '700',
                textDecoration: 'none',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.textDecoration = 'underline';
                e.currentTarget.style.color = '#0369a1';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.textDecoration = 'none';
                e.currentTarget.style.color = '#0284c7';
              }}
            >
              Kurm Infotech
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
