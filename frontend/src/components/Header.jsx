import React, { useState, useEffect } from 'react';
const wineraLogo = "https://res.cloudinary.com/achfsmlm/image/upload/f_webp,q_auto:eco,w_180/v1791345673/winera_uploads/dqjnjhybdtibqy4soznu";
import { MessageSquare } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export default function Header({ headerData }) {
  const location = useLocation();
  const currentPath = location.pathname;
  const [productDropdown, setProductDropdown] = useState(false);
  const [resourcesDropdown, setResourcesDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileProductOpen, setMobileProductOpen] = useState(false);
  const [mobileResourcesOpen, setMobileResourcesOpen] = useState(false);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (!e.target.closest('.winera-header')) {
        setProductDropdown(false);
        setResourcesDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, []);

  const normalizeSocialUrl = (url, fallback) => {
    const trimmed = typeof url === 'string' ? url.trim() : '';
    if (!trimmed) return fallback;
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return `https://${trimmed.replace(/^\/+/, '')}`;
  };

  const facebookUrl = normalizeSocialUrl(headerData?.facebookUrl, "https://facebook.com");
  const instagramUrl = normalizeSocialUrl(headerData?.instagramUrl, "https://instagram.com");
  const youtubeUrl = normalizeSocialUrl(headerData?.youtubeUrl, "https://youtube.com");
  const twitterUrl = normalizeSocialUrl(headerData?.twitterUrl, "https://x.com");
  const whatsappUrl = normalizeSocialUrl(headerData?.whatsappUrl, "https://wa.me/919157873576");

  const getValidImageUrl = (url, fallback) => {
    if (!url || typeof url !== 'string' || url.trim() === '' || url.includes('/src/assets/')) {
      return fallback;
    }
    if (url.includes('res.cloudinary.com') && url.includes('/image/upload/')) {
      return url.replace(/\/image\/upload\/(?:[^\/]+\/)?(v\d+\/)?/, '/image/upload/f_webp,q_auto:eco,w_180/$1');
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

  const defaultNavLinks = [
    { label: 'Home', href: '/' },
    { label: 'About Us', href: '/why-us' },
    { label: 'Project', href: '/project' },
    { label: 'Contact Us', href: '/contact' }
  ];

  const defaultProductSubMenu = [
    { label: 'Arcade Games', href: '/product/arcade-games' },
    { label: 'VR Games', href: '/product/vr-games' },
    { label: 'AR Games', href: '/product/ar-games' },
    { label: 'Bowling Alley', href: '/product/bowling-alley' },
    { label: 'Trampoline Park', href: '/product/trampoline-park' },
    { label: 'Soft Play', href: '/product/soft-play' },
    { label: 'Bumper Car', href: '/product/bumper-car' },
    { label: 'Hypergrid', href: '/product/hypergrid' },
    { label: 'Amusement Park', href: '/product/amusement-park' },
    { label: 'Laser Tag', href: '/product/laser-tag' }
  ];

  const defaultResourcesSubMenu = [
    { label: 'Blog', href: '/blog' },
    { label: 'ROI', href: '/resource/roi' },
    { label: 'Safety Standards', href: '/resource/safety-standards' }
  ];

  const logoSrc = getValidImageUrl(headerData?.logoUrl, wineraLogo);
  const navLinks = Array.isArray(headerData?.navLinks) && headerData.navLinks.length > 0 ? headerData.navLinks : defaultNavLinks;
  const productSubMenu = Array.isArray(headerData?.productSubMenu) && headerData.productSubMenu.length > 0 ? headerData.productSubMenu : defaultProductSubMenu;
  const resourcesSubMenu = Array.isArray(headerData?.resourcesSubMenu) && headerData.resourcesSubMenu.length > 0 ? headerData.resourcesSubMenu : defaultResourcesSubMenu;
  const ctaText = headerData?.ctaText || "Free Consultation";
  const ctaLink = headerData?.ctaLink || "https://wa.me/919157873576";

  const isHomeActive = currentPath === '/';
  const isProductActive = currentPath.startsWith('/product');
  const isProjectActive = currentPath.startsWith('/project');
  const isResourcesActive = currentPath.startsWith('/resource') || currentPath.startsWith('/blog');
  const isAboutActive = currentPath === '/why-us' || currentPath === '/about';
  const isContactActive = currentPath === '/contact';

  return (
    <>
      {/*
        Responsive rules live here instead of inline styles because inline
        styles can't express @media queries. Everything below only kicks in
        under 900px / 600px - desktop layout is untouched.
      */}
      <style>{`
        .winera-header { font-family: 'Open Sans', sans-serif !important; }
        .winera-nav-desktop { display: flex; font-family: 'Open Sans', sans-serif !important; }
        .winera-nav-desktop a, .winera-nav-desktop span { font-family: 'Open Sans', sans-serif !important; }
        .winera-socials-desktop { display: flex; }
        .winera-hamburger { display: none; }
        .winera-logo-img { height: 48px; }

        /* Custom Dropdown Scrollbar: Completely hidden to remove scrollbar line at bottom of sub-menu */
        .winera-dropdown-scroll {
          scrollbar-width: none !important;
          -ms-overflow-style: none !important;
        }
        .winera-dropdown-scroll::before {
          content: '';
          position: absolute;
          top: -20px;
          left: 0;
          right: 0;
          height: 24px;
          background: transparent;
        }
        .winera-dropdown-scroll::-webkit-scrollbar {
          display: none !important;
          width: 0 !important;
          height: 0 !important;
        }
        .winera-dropdown-scroll::-webkit-scrollbar-track {
          background: transparent !important;
        }
        .winera-dropdown-scroll::-webkit-scrollbar-thumb {
          background: transparent !important;
        }

        @media (max-width: 1200px) and (min-width: 851px) {
          .winera-header {
            width: 96% !important;
            padding: 8px 16px !important;
            top: 12px !important;
          }
          .winera-nav-desktop {
            display: flex !important;
            gap: 12px !important;
          }
          .winera-nav-desktop a, .winera-nav-desktop span {
            font-size: 13px !important;
          }
          .winera-socials-desktop {
            display: flex !important;
            gap: 6px !important;
          }
          .winera-socials-desktop a {
            width: 30px !important;
            height: 30px !important;
          }
          .winera-socials-desktop svg {
            width: 15px !important;
            height: 15px !important;
          }
          .winera-hamburger { display: none !important; }
          .winera-logo-img { height: 40px !important; }
        }

        @media (max-width: 850px) {
          .winera-header {
            width: 94% !important;
            padding: 10px 16px !important;
            top: 12px !important;
          }
          .winera-nav-desktop { display: none !important; }
          .winera-socials-desktop { display: none !important; }
          .winera-hamburger { display: flex !important; }
          .winera-logo-img { height: 38px; }
        }

        @media (max-width: 420px) {
          .winera-header {
            padding: 8px 12px !important;
          }
          .winera-logo-img { height: 32px; }
          .winera-mobile-drawer { padding: 16px 14px !important; }
        }
      `}</style>

      <header className="winera-header" style={{ position: 'fixed', top: '35px', left: '50%', transform: 'translateX(-50%)', width: '92%', maxWidth: '1240px', zIndex: 1000, background: '#ffffff', borderRadius: '50px', padding: '12px 28px', boxShadow: '0 12px 35px rgba(0, 0, 0, 0.25)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', transition: 'all 0.3s ease', fontFamily: "'Open Sans', sans-serif" }}>
        {/* 1. Official Winera Logo */}
        <Link to="/" onClick={() => setMobileMenuOpen(false)} aria-label="Winera International Home" style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
          <img src={logoSrc} alt={headerData?.logoAlt || "Winera International Pvt. Ltd. - Commercial Game Zone Setup & Turnkey Equipment"} className="winera-logo-img" width="180" height="48" decoding="async" style={{ width: 'auto', aspectRatio: '180 / 48', objectFit: 'contain' }} />
        </Link>

        {/* 2. Navigation Menu (hidden on mobile) */}
        <nav className="winera-nav-desktop" style={{ gap: '22px', alignItems: 'center' }}>
          {/* Home Link */}
          <Link to="/" style={{ fontSize: '14px', fontWeight: '700', letterSpacing: '0px', color: isHomeActive ? '#38bdf8' : '#0f172a', textShadow: isHomeActive ? '0 0 6px rgba(56, 189, 248, 0.45)' : 'none', textDecoration: 'none', position: 'relative', padding: '6px 0', display: 'inline-flex', flexDirection: 'column', alignItems: 'center', transition: 'all 0.2s ease' }} >
            <span>Home</span>
            {isHomeActive && (
              <span style={{
                position: 'absolute',
                bottom: '-2px',
                left: '0',
                right: '0',
                height: '2.5px',
                background: '#38bdf8',
                boxShadow: '0 0 4px rgba(56, 189, 248, 0.5)',
                borderRadius: '2px'
              }} />
            )}
          </Link>

          {/* Product Dropdown */}
          <div
            onMouseEnter={() => setProductDropdown(true)}
            onMouseLeave={() => setProductDropdown(false)}
            style={{ position: 'relative', padding: '6px 0 28px', marginBottom: '-22px' }}
          >
            <div
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                setProductDropdown(prev => !prev);
                setResourcesDropdown(false);
              }}
              style={{
                fontSize: '14px',
                fontWeight: '700',
                letterSpacing: '0px',
                color: isProductActive || productDropdown ? '#38bdf8' : '#0f172a',
                textShadow: isProductActive ? '0 0 6px rgba(56, 189, 248, 0.45)' : 'none',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                position: 'relative',
                padding: '6px 0',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <span>Product</span>
              <span style={{ fontSize: '10px', transition: 'transform 0.2s', transform: productDropdown ? 'rotate(180deg)' : 'rotate(0deg)' }}>▼</span>
              {isProductActive && (
                <span style={{
                  position: 'absolute',
                  bottom: '-2px',
                  left: '0',
                  right: '0',
                  height: '2.5px',
                  background: '#38bdf8',
                  boxShadow: '0 0 4px rgba(56, 189, 248, 0.5)',
                  borderRadius: '2px'
                }} />
              )}
            </div>

            {/* Floating Product Dropdown Card */}
            {productDropdown && (
              <div className="winera-dropdown-scroll" style={{
                position: 'absolute',
                top: 'calc(100% - 10px)',
                left: '50%',
                transform: 'translateX(-50%)',
                background: '#ffffff',
                borderRadius: '16px',
                padding: '10px 0',
                minWidth: '215px',
                maxHeight: 'calc(100vh - 110px)',
                overflowY: 'auto',
                overflowX: 'hidden',
                boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
                border: '1px solid #e2e8f0',
                display: 'flex',
                flexDirection: 'column',
                zIndex: 1050
              }}>
                {productSubMenu.map((item, idx) => {
                  const isSubActive = currentPath === item.href;
                  return (
                    <Link
                      key={idx}
                      to={item.href}
                      onClick={() => {
                        setProductDropdown(false);
                        setMobileMenuOpen(false);
                      }}
                      style={{
                        padding: '8px 18px',
                        color: isSubActive ? '#38bdf8' : '#0f172a',
                        fontSize: '13px',
                        fontWeight: '700',
                        textDecoration: 'none',
                        textAlign: 'left',
                        transition: 'all 0.15s ease',
                        background: isSubActive ? '#f0f9ff' : 'transparent'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = '#f0f9ff';
                        e.currentTarget.style.color = '#38bdf8';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = isSubActive ? '#f0f9ff' : 'transparent';
                        e.currentTarget.style.color = isSubActive ? '#38bdf8' : '#0f172a';
                      }}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Project Link */}
          <Link
            to="/project"
            style={{
              fontSize: '14px',
              fontWeight: '700',
              letterSpacing: '0px',
              color: isProjectActive ? '#38bdf8' : '#0f172a',
              textShadow: isProjectActive ? '0 0 6px rgba(56, 189, 248, 0.45)' : 'none',
              textDecoration: 'none',
              position: 'relative',
              padding: '6px 0',
              display: 'inline-flex',
              flexDirection: 'column',
              alignItems: 'center',
              transition: 'all 0.2s ease'
            }}
          >
            <span>Project</span>
            {isProjectActive && (
              <span style={{
                position: 'absolute',
                bottom: '-2px',
                left: '0',
                right: '0',
                height: '2.5px',
                background: '#38bdf8',
                boxShadow: '0 0 4px rgba(56, 189, 248, 0.5)',
                borderRadius: '2px'
              }} />
            )}
          </Link>

          {/* Resources Dropdown */}
          <div
            onMouseEnter={() => setResourcesDropdown(true)}
            onMouseLeave={() => setResourcesDropdown(false)}
            style={{ position: 'relative', padding: '6px 0 28px', marginBottom: '-22px' }}
          >
            <div
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                setResourcesDropdown(prev => !prev);
                setProductDropdown(false);
              }}
              style={{
                fontSize: '14px',
                fontWeight: '700',
                letterSpacing: '0px',
                color: isResourcesActive || resourcesDropdown ? '#38bdf8' : '#0f172a',
                textShadow: isResourcesActive ? '0 0 6px rgba(56, 189, 248, 0.45)' : 'none',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                position: 'relative',
                padding: '6px 0',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <span>Resources</span>
              <span style={{ fontSize: '10px', transition: 'transform 0.2s', transform: resourcesDropdown ? 'rotate(180deg)' : 'rotate(0deg)' }}>▼</span>
              {isResourcesActive && (
                <span style={{
                  position: 'absolute',
                  bottom: '-2px',
                  left: '0',
                  right: '0',
                  height: '2.5px',
                  background: '#38bdf8',
                  boxShadow: '0 0 4px rgba(56, 189, 248, 0.5)',
                  borderRadius: '2px'
                }} />
              )}
            </div>

            {/* Floating Resources Dropdown Card */}
            {resourcesDropdown && (
              <div className="winera-dropdown-scroll" style={{
                position: 'absolute',
                top: 'calc(100% - 10px)',
                left: '50%',
                transform: 'translateX(-50%)',
                background: '#ffffff',
                borderRadius: '16px',
                padding: '10px 0',
                minWidth: '190px',
                maxHeight: 'calc(100vh - 110px)',
                overflowY: 'auto',
                overflowX: 'hidden',
                boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
                border: '1px solid #e2e8f0',
                display: 'flex',
                flexDirection: 'column',
                zIndex: 1050
              }}>
                {resourcesSubMenu.map((item, idx) => {
                  const isSubActive = currentPath === item.href;
                  return (
                    <Link
                      key={idx}
                      to={item.href}
                      onClick={() => {
                        setResourcesDropdown(false);
                        setMobileMenuOpen(false);
                      }}
                      style={{
                        padding: '9px 18px',
                        color: isSubActive ? '#38bdf8' : '#0f172a',
                        fontSize: '13px',
                        fontWeight: '700',
                        textDecoration: 'none',
                        textAlign: 'left',
                        transition: 'all 0.15s ease',
                        background: isSubActive ? '#f0f9ff' : 'transparent'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = '#f0f9ff';
                        e.currentTarget.style.color = '#38bdf8';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = isSubActive ? '#f0f9ff' : 'transparent';
                        e.currentTarget.style.color = isSubActive ? '#38bdf8' : '#0f172a';
                      }}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* About Us Link */}
          <Link
            to="/why-us"
            style={{
              fontSize: '14px',
              fontWeight: '700',
              letterSpacing: '0px',
              color: isAboutActive ? '#38bdf8' : '#0f172a',
              textShadow: isAboutActive ? '0 0 6px rgba(56, 189, 248, 0.45)' : 'none',
              textDecoration: 'none',
              position: 'relative',
              padding: '6px 0',
              display: 'inline-flex',
              flexDirection: 'column',
              alignItems: 'center',
              transition: 'all 0.2s ease'
            }}
          >
            <span>About Us</span>
            {isAboutActive && (
              <span style={{
                position: 'absolute',
                bottom: '-2px',
                left: '0',
                right: '0',
                height: '2.5px',
                background: '#38bdf8',
                boxShadow: '0 0 4px rgba(56, 189, 248, 0.5)',
                borderRadius: '2px'
              }} />
            )}
          </Link>

          {/* Contact Us Link */}
          <Link
            to="/contact"
            style={{
              fontSize: '14px',
              fontWeight: '700',
              letterSpacing: '0px',
              color: isContactActive ? '#38bdf8' : '#0f172a',
              textShadow: isContactActive ? '0 0 6px rgba(56, 189, 248, 0.45)' : 'none',
              textDecoration: 'none',
              position: 'relative',
              padding: '6px 0',
              display: 'inline-flex',
              flexDirection: 'column',
              alignItems: 'center',
              transition: 'all 0.2s ease'
            }}
          >
            <span>Contact Us</span>
            {isContactActive && (
              <span style={{
                position: 'absolute',
                bottom: '-2px',
                left: '0',
                right: '0',
                height: '2.5px',
                background: '#38bdf8',
                boxShadow: '0 0 4px rgba(56, 189, 248, 0.5)',
                borderRadius: '2px'
              }} />
            )}
          </Link>
        </nav>

        {/* 3. Social Icons Grid, Admin Portal & Mobile Hamburger */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div className="winera-socials-desktop desktop-socials" style={{ alignItems: 'center', gap: '10px' }}>
            <a href={facebookUrl} target="_blank" rel="noreferrer" aria-label="Facebook" style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              background: '#1877f2',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
            </a>

            <a href={instagramUrl} target="_blank" rel="noreferrer" aria-label="Instagram" style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
              </svg>
            </a>

            <a href={youtubeUrl} target="_blank" rel="noreferrer" aria-label="YouTube" style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              background: '#ff0000',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
              </svg>
            </a>

            <a href={twitterUrl} target="_blank" rel="noreferrer" aria-label="Twitter X" style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              background: '#000000',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: '900',
              fontSize: '14px'
            }}>
              𝕏
            </a>
          </div>

          {/* Mobile Hamburger Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            onMouseDown={(e) => e.preventDefault()}
            className="winera-hamburger mobile-hamburger-btn"
            aria-label="Toggle Navigation Menu"
            aria-expanded={mobileMenuOpen}
            style={{
              background: '#00a8ff',
              color: '#ffffff',
              border: 'none',
              borderRadius: '50%',
              width: '42px',
              height: '42px',
              fontSize: '20px',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              marginLeft: '6px',
              flexShrink: 0,
              outline: 'none',
              userSelect: 'none',
              WebkitUserSelect: 'none',
              WebkitTapHighlightColor: 'transparent'
            }}
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </button>
        </div>

        {/* Mobile Drawer Menu Overlay */}
        {mobileMenuOpen && (
          <div className="winera-mobile-drawer" style={{
            position: 'absolute',
            top: 'calc(100% + 10px)',
            left: '0',
            right: '0',
            background: '#ffffff',
            borderRadius: '24px',
            padding: '22px 20px',
            boxShadow: '0 25px 60px rgba(0, 0, 0, 0.22)',
            border: '1.5px solid #e2e8f0',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            maxHeight: '80vh',
            overflowY: 'auto',
            zIndex: 1100
          }}>
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              style={{
                fontSize: '16px',
                fontWeight: '800',
                color: currentPath === '/' ? '#0084ff' : '#0f172a',
                textDecoration: 'none',
                padding: '6px 0'
              }}
            >
              Home
            </Link>

            {/* Mobile Accordion - Products */}
            <div style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>
              <button
                onClick={() => setMobileProductOpen(!mobileProductOpen)}
                style={{
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: 'transparent',
                  border: 'none',
                  padding: '6px 0',
                  fontSize: '16px',
                  fontWeight: '800',
                  color: '#0f172a',
                  cursor: 'pointer'
                }}
              >
                <span>Products</span>
                <span style={{ fontSize: '12px', color: '#00a8ff', transform: mobileProductOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}>▼</span>
              </button>

              {mobileProductOpen && (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '10px 14px',
                  marginTop: '12px',
                  padding: '12px',
                  background: '#f8fafc',
                  borderRadius: '16px',
                  border: '1px solid #e2e8f0'
                }}>
                  {productSubMenu.map((item, idx) => (
                    <Link
                      key={idx}
                      to={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      style={{
                        fontSize: '12.5px',
                        fontWeight: '700',
                        color: '#334155',
                        textDecoration: 'none',
                        lineHeight: '1.4'
                      }}
                    >
                      • {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              to="/project"
              onClick={() => setMobileMenuOpen(false)}
              style={{
                fontSize: '16px',
                fontWeight: '800',
                color: '#0f172a',
                textDecoration: 'none',
                padding: '8px 0',
                borderBottom: '1px solid #f1f5f9'
              }}
            >
              Project
            </Link>

            {/* Mobile Accordion - Resources */}
            <div style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>
              <button
                onClick={() => setMobileResourcesOpen(!mobileResourcesOpen)}
                style={{
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: 'transparent',
                  border: 'none',
                  padding: '6px 0',
                  fontSize: '16px',
                  fontWeight: '800',
                  color: '#0f172a',
                  cursor: 'pointer'
                }}
              >
                <span>Resources</span>
                <span style={{ fontSize: '12px', color: '#00a8ff', transform: mobileResourcesOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}>▼</span>
              </button>

              {mobileResourcesOpen && (
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  marginTop: '10px',
                  padding: '12px',
                  background: '#f8fafc',
                  borderRadius: '14px',
                  border: '1.5px solid #e2e8f0'
                }}>
                  {resourcesSubMenu.map((item, idx) => (
                    <Link
                      key={idx}
                      to={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      style={{
                        fontSize: '13px',
                        fontWeight: '700',
                        color: '#334155',
                        textDecoration: 'none'
                      }}
                    >
                      • {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              to="/why-us"
              onClick={() => setMobileMenuOpen(false)}
              style={{
                fontSize: '16px',
                fontWeight: '800',
                color: (currentPath === '/why-us' || currentPath === '/about') ? '#0084ff' : '#0f172a',
                textDecoration: 'none',
                padding: '4px 0'
              }}
            >
              About Us
            </Link>

            <Link
              to="/contact"
              onClick={() => setMobileMenuOpen(false)}
              style={{
                fontSize: '16px',
                fontWeight: '800',
                color: currentPath === '/contact' ? '#0084ff' : '#0f172a',
                textDecoration: 'none',
                padding: '4px 0'
              }}
            >
              Contact Us
            </Link>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <a href={facebookUrl} target="_blank" rel="noreferrer" aria-label="Facebook" style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: '#1877f2',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </a>

                <a href={instagramUrl} target="_blank" rel="noreferrer" aria-label="Instagram" style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                </a>

                <a href={youtubeUrl} target="_blank" rel="noreferrer" aria-label="YouTube" style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: '#ff0000',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a>

                <a href={twitterUrl} target="_blank" rel="noreferrer" aria-label="Twitter X" style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: '#000000',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '900',
                  fontSize: '15px'
                }}>
                  𝕏
                </a>
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}