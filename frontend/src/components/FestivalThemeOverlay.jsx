import React, { useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';

const THEME_CONFIG = {
  christmas: {
    snowDots: true,
    count: 60,
    bulbColors: ['#ef4444', '#22c55e', '#facc15', '#38bdf8', '#f97316']
  },
  diwali: {
    particles: ['🪔', '✨', '⭐'],
    count: 24,
    bulbColors: ['#f59e0b', '#fbbf24', '#ea580c', '#fde047']
  },
  holi: {
    particles: ['🎨', '✨', '🌸', '💜'],
    count: 24,
    bulbColors: ['#ec4899', '#a855f7', '#06b6d4', '#eab308', '#22c55e']
  },
  newyear: {
    particles: ['✨', '🎉', '⭐'],
    count: 26,
    bulbColors: ['#eab308', '#fde047', '#38bdf8', '#ffffff']
  },
  patriotic: {
    particles: ['🇮🇳', '✨', '⭐'],
    count: 16,
    bulbColors: ['#f97316', '#ffffff', '#16a34a']
  }
};

export default function FestivalThemeOverlay({ theme }) {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');
  const resolvedTheme = theme || (typeof window !== 'undefined' ? localStorage.getItem('winera_festival_theme') : null);
  const activeTheme = !isAdmin && resolvedTheme && THEME_CONFIG[resolvedTheme] ? resolvedTheme : 'none';

  useEffect(() => {
    if (theme && typeof window !== 'undefined') {
      localStorage.setItem('winera_festival_theme', theme);
    }
  }, [theme]);

  useEffect(() => {
    if (activeTheme === 'none') {
      document.documentElement.removeAttribute('data-festival-theme');
    } else {
      document.documentElement.setAttribute('data-festival-theme', activeTheme);
    }
    return () => {
      document.documentElement.removeAttribute('data-festival-theme');
    };
  }, [activeTheme]);

  const particles = useMemo(() => {
    if (activeTheme === 'none') return [];
    const cfg = THEME_CONFIG[activeTheme];
    return Array.from({ length: cfg.count }, (_, idx) => ({
      id: idx,
      char: cfg.snowDots ? (idx % 4 === 0 && cfg.particles ? cfg.particles[idx % cfg.particles.length] : null) : cfg.particles[idx % cfg.particles.length],
      left: `${(idx * 29) % 100}%`,
      delay: `${(idx % 9) * 0.7}s`,
      duration: `${6 + (idx % 6) * 1.5}s`,
      size: cfg.snowDots ? `${3 + (idx % 4) * 2}px` : `${12 + (idx % 4) * 4}px`,
      opacity: 0.45 + (idx % 5) * 0.1
    }));
  }, [activeTheme]);

  const bulbs = useMemo(() => {
    if (activeTheme === 'none') return [];
    const colors = THEME_CONFIG[activeTheme].bulbColors;
    return Array.from({ length: 28 }, (_, idx) => ({
      id: idx,
      color: colors[idx % colors.length],
      delay: `${(idx % 4) * 0.45}s`
    }));
  }, [activeTheme]);

  if (activeTheme === 'none') return null;

  return (
    <div
      className="winera-festival-overlay"
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 99990,
        overflow: 'hidden'
      }}
    >
      <style>{`
        @keyframes wineraFestivalFall {
          0% { transform: translateY(-10vh) rotate(0deg); opacity: 0; }
          10% { opacity: 0.9; }
          90% { opacity: 0.9; }
          100% { transform: translateY(105vh) rotate(360deg); opacity: 0; }
        }
        html[data-festival-theme="christmas"] header,
        html[data-festival-theme="christmas"] .site-header {
          margin-top: 32px !important;
        }
        html[data-festival-theme="christmas"] main a[href*="wa.me"],
        html[data-festival-theme="christmas"] section a[href*="wa.me"],
        html[data-festival-theme="christmas"] a[class*="cta"] {
          position: relative;
          overflow: visible !important;
        }
        html[data-festival-theme="christmas"] main a[href*="wa.me"]::after,
        html[data-festival-theme="christmas"] section a[href*="wa.me"]::after,
        html[data-festival-theme="christmas"] a[class*="cta"]::after {
          content: '';
          position: absolute;
          top: -65px;
          right: -50px;
          left: auto;
          width: 100px;
          height: 100px;
          background-image: url('/Glowing%20Reindeer%20Sticker%20Icon.png');
          background-size: contain;
          background-repeat: no-repeat;
          background-position: center;
          pointer-events: none;
          z-index: 10;
          animation: none !important;
          transform: none !important;
        }
        .winera-christmas-garland-frame {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: auto;
          display: block;
          z-index: 99999;
          pointer-events: none;
          filter: drop-shadow(0 3px 8px rgba(0, 0, 0, 0.2));
        }
        .winera-christmas-side-border {
          position: fixed;
          top: 0;
          bottom: 0;
          width: 34px;
          background-image: url('/christmas-side-lights.png');
          background-repeat: repeat-y;
          background-position: right top;
          background-size: 34px auto;
          pointer-events: none;
          z-index: 99996;
        }
        .winera-christmas-side-left {
          left: 0;
          transform: scaleX(-1);
        }
        .winera-christmas-side-right {
          right: 0;
        }
        .winera-christmas-tree-corner {
          position: fixed;
          bottom: 0;
          right: 0;
          height: 360px;
          width: auto;
          pointer-events: none;
          z-index: 99997;
          filter: drop-shadow(-2px 0 10px rgba(0, 0, 0, 0.16));
        }
        @media (min-width: 769px) and (max-width: 1023px) {
          html[data-festival-theme="christmas"] header,
          html[data-festival-theme="christmas"] .site-header {
            margin-top: 18px !important;
          }
          .winera-christmas-waving-santa {
            width: 120px !important;
            left: 10px !important;
          }
          .winera-christmas-tree-corner {
            height: 240px !important;
          }
          .winera-christmas-side-border {
            width: 26px !important;
            background-size: 26px auto !important;
          }
        }
        @media (max-width: 768px) {
          html, body {
            overflow-x: clip !important;
            max-width: 100vw !important;
          }
          html[data-festival-theme="christmas"] header,
          html[data-festival-theme="christmas"] .site-header {
            margin-top: 0 !important;
          }
          .winera-christmas-waving-santa {
            width: 72px !important;
            left: 4px !important;
            bottom: 2px !important;
          }
          .winera-christmas-tree-corner {
            height: 150px !important;
          }
          .winera-christmas-side-border {
            width: 18px !important;
            background-size: 18px auto !important;
          }
          html[data-festival-theme="christmas"] main a[href*="wa.me"]::after,
          html[data-festival-theme="christmas"] section a[href*="wa.me"]::after,
          html[data-festival-theme="christmas"] a[class*="cta"]::after {
            width: 40px !important;
            height: 40px !important;
            top: -18px !important;
            right: -10px !important;
          }
        }
      `}</style>
      {/* Top Glowing String Lights (skip for Christmas since user prefers pine garland only) */}
      {activeTheme !== 'christmas' && (
        <div className="winera-festival-lights">
          {bulbs.map((b) => (
            <span
              key={b.id}
              className="winera-festival-bulb"
              style={{
                backgroundColor: b.color,
                boxShadow: `0 0 10px 3px ${b.color}`,
                animationDelay: b.delay
              }}
            />
          ))}
        </div>
      )}

      {/* Falling Snow Dots & Rotating Blue Snowflake GIFs */}
      {particles.map((p) =>
        p.id % 3 === 0 ? (
          <img
            key={p.id}
            src="/Rotating Blue Snowflake Animation.gif"
            alt=""
            style={{
              position: 'absolute',
              top: '-8vh',
              left: p.left,
              width: '15px',
              height: '15px',
              objectFit: 'contain',
              pointerEvents: 'none',
              animation: `wineraFestivalFall ${p.duration} linear ${p.delay} infinite`,
              opacity: 0.85
            }}
          />
        ) : (
          <span
            key={p.id}
            className="winera-festival-snowdot"
            style={{
              position: 'absolute',
              top: '-5vh',
              left: p.left,
              width: p.size,
              height: p.size,
              borderRadius: '9999px',
              opacity: 0.75,
              backgroundColor: p.id % 2 === 0 ? '#38bdf8' : '#0284c7',
              boxShadow: '0 0 8px rgba(56, 189, 248, 0.7)',
              animation: `wineraFestivalFall ${p.duration} linear ${p.delay} infinite`
            }}
          />
        )
      )}

      {/* Christmas Extra Decor: Full-Edge Pine Garland Frame + Bottom-Left Waving Santa */}
      {activeTheme === 'christmas' && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            overflow: 'hidden',
            pointerEvents: 'none',
            zIndex: 99999
          }}
        >
          {/* Left & Right Repeating Gold Bar + Fairy Lights Side Borders */}
          <div className="winera-christmas-side-border winera-christmas-side-left" />
          <div className="winera-christmas-side-border winera-christmas-side-right" />

          {/* Full-Width Sharp Top-Only Festive Garland Border */}
          <img
            src="/christmas-garland-top.png"
            alt=""
            className="winera-christmas-garland-frame"
          />

          {/* Bottom-Left Seated Waving Santa */}
          <img
            src="/Waving Santa with Gift Sack.png"
            alt=""
            className="winera-christmas-waving-santa"
            style={{
              position: 'fixed',
              bottom: 0,
              left: '16px',
              width: '180px',
              height: 'auto',
              pointerEvents: 'none',
              zIndex: 99999,
              filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.25))'
            }}
          />

          {/* Bottom-Right Anchored Christmas Tree, Snowman, Gifts & Lantern */}
          <img
            src="/christmas-tree-corner.png"
            alt=""
            className="winera-christmas-tree-corner"
          />
        </div>
      )}
    </div>
  );
}
