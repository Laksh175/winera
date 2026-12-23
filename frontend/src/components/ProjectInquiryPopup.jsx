import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import ProjectInquiryFormCard from './ProjectInquiryFormCard';

const POPUP_SUBMITTED_KEY = 'winera_project_popup_submitted';

const getPageLabels = (pathname) => {
  const p = (pathname || '/').toLowerCase();
  if (p === '/' || p === '') return { source: 'Popup - Home Page', interest: 'Commercial Game Zone Setup' };
  if (p.includes('vr-games')) return { source: 'Popup - VR Games', interest: 'VR Games' };
  if (p.includes('arcade-games') || p.includes('arcade-game')) return { source: 'Popup - Arcade Games', interest: 'Arcade Games' };
  if (p.includes('bowling-alley')) return { source: 'Popup - Bowling Alley', interest: 'Bowling Alley' };
  if (p.includes('soft-play')) return { source: 'Popup - Soft Play', interest: 'Soft Play Area' };
  if (p.includes('trampoline-park')) return { source: 'Popup - Trampoline Park', interest: 'Trampoline Park' };
  if (p.includes('bumper-car')) return { source: 'Popup - Bumper Car', interest: 'Bumper Cars' };
  if (p.includes('amusement-park')) return { source: 'Popup - Amusement Park', interest: 'Amusement Park' };
  if (p.includes('ar-games')) return { source: 'Popup - AR Games', interest: 'AR Games' };
  if (p.includes('hypergrid')) return { source: 'Popup - Hypergrid', interest: 'Hypergrid LED Floor' };
  if (p.includes('laser-tag')) return { source: 'Popup - Laser Tag', interest: 'Laser Tag Arena' };
  if (p.startsWith('/product/')) {
    const slugTitle = p
      .replace('/product/', '')
      .split('/')[0]
      .split('-')
      .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : ''))
      .join(' ');
    return { source: `Popup - Product (${slugTitle})`, interest: slugTitle || 'Commercial Game Zone Setup' };
  }
  if (p.startsWith('/project')) return { source: 'Popup - Projects Page', interest: 'Turnkey Projects' };
  if (p.startsWith('/blog')) return { source: 'Popup - Blog', interest: 'Commercial Game Zone Setup' };
  if (p.includes('why-us')) return { source: 'Popup - About Us', interest: 'Commercial Game Zone Setup' };
  if (p.includes('roi')) return { source: 'Popup - ROI Blueprint', interest: 'ROI & Project Planning' };
  if (p.includes('safety-standards')) return { source: 'Popup - Safety Standards', interest: 'Commercial Game Zone Setup' };
  return { source: `Popup - ${pathname}`, interest: 'Commercial Game Zone Setup' };
};

/**
 * Automatically shows the "Let's Start Your Project" inquiry popup on public pages
 * (skipping Contact Us and Admin routes) and closes cleanly when dismissed by the user.
 */
export default function ProjectInquiryPopup({ siteData }) {
  const { pathname } = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const normalizedPath = (pathname || '/').replace(/\/+$/, '') || '/';
  const isIndividualProjectRoute = /^\/project\/[^/]+$/i.test(normalizedPath);
  const isExcludedRoute = !isIndividualProjectRoute;

  useEffect(() => {
    setIsOpen(false);
    if (isExcludedRoute || typeof window === 'undefined') return undefined;

    try {
      if (sessionStorage.getItem(POPUP_SUBMITTED_KEY) === '1') {
        return undefined;
      }
    } catch (e) {
      // Ignore storage access errors
    }

    let hasTriggered = false;

    const handleScroll = () => {
      if (hasTriggered) return;
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 100 && scrollTop >= docHeight - 120) {
        hasTriggered = true;
        window.removeEventListener('scroll', handleScroll);
        if (typeof document !== 'undefined' && document.body.style.overflow === 'hidden') {
          return;
        }
        setIsOpen(true);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [pathname, isExcludedRoute]);

  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return undefined;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  if (!isOpen || isExcludedRoute || typeof document === 'undefined') {
    return null;
  }

  const { source, interest } = getPageLabels(pathname);

  const handleClose = () => setIsOpen(false);

  const handleSubmittedSuccess = () => {
    try {
      sessionStorage.setItem(POPUP_SUBMITTED_KEY, '1');
    } catch (e) {
      // Ignore storage access errors
    }
  };

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Let's Start Your Project"
      onClick={handleClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 999998,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(15, 23, 42, 0.35)',
        padding: isMobile ? '14px' : '24px',
        boxSizing: 'border-box',
        overflowY: 'auto',
      }}
    >
      <motion.div
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        style={{
          width: '100%',
          maxWidth: '480px',
          maxHeight: '92vh',
          overflowY: 'auto',
          borderRadius: '24px',
          margin: 'auto',
        }}
      >
        <ProjectInquiryFormCard
          siteData={siteData}
          isMobile={isMobile}
          isPopup
          onClose={handleClose}
          onSubmittedSuccess={handleSubmittedSuccess}
          sourceLabel={source}
          interestLabel={interest}
          idPrefix="popup-contact"
        />
      </motion.div>
    </motion.div>,
    document.body
  );
}
