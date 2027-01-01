import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Header from '../components/Header';
import Footer from '../components/Footer';
import projectPageMobileBanner from '../assets/project-page-mobile-banner.png';
const blogHeroBg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345630/winera_uploads/tj7ke5cpufz9t41c4d7v.png";
const gameZoneMobileBanner = projectPageMobileBanner;
const blogCardImg = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345635/winera_uploads/ltwinrzpqitg4s8znfel.png";
const yellowStrokeLine = "https://res.cloudinary.com/achfsmlm/image/upload/f_auto,q_auto/v1791345696/winera_uploads/kllqvzchxecftuxi6zdn.png";
import WineraImage from '../components/WineraImage';
import { Search, X, Calendar, PenTool } from 'lucide-react';
import { fetchBlogs } from '../services/api';
import SeoPagination from '../components/SeoPagination';
import YellowStrokeLine from '../components/YellowStrokeLine';
import { useUrlPageParam, syncPaginationHeadTags } from '../utils/useUrlPageParam';

const getValidImageUrl = (url, fallback) => {
  if (url && typeof url === 'string' && (url.includes('eqjkboeokagpaus2ifxa') || url.includes('/src/assets/'))) {
    return fallback || blogCardImg;
  }
  if (url && typeof url === 'string' && (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:') || url.startsWith('blob:'))) {
    return url;
  }
  if (url && typeof url === 'string' && (url.startsWith('/uploads/') || url.startsWith('uploads/'))) {
    const cleanUrl = url.startsWith('/') ? url : `/${url}`;
    const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    if (isLocal) {
      return `http://localhost:5001${cleanUrl}`;
    }
    const apiUrl = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '').replace(/\/$/, '') : '';
    if (apiUrl) return `${apiUrl}${cleanUrl}`;
    return typeof window !== 'undefined' ? `${window.location.origin}${cleanUrl}` : cleanUrl;
  }
  if (url && typeof url === 'string' && !url.includes('/src/assets/') && (url.startsWith('/assets/') || url.startsWith('/@fs/'))) {
    return url;
  }
  if (url && typeof url === 'object' && url.src) {
    return url.src;
  }
  return fallback || blogCardImg;
};

// Helper for title & subtitle concatenation with proper spacing
const getFullTitle = (post) => {
  if (!post) return '';
  const t = (post.title || '').trim();
  const s = (post.subtitle || '').trim();
  if (t && s) {
    if (t.toLowerCase().includes(s.toLowerCase())) return t;
    return `${t} ${s}`;
  }
  return t || s;
};

// Helper for word-safe excerpt truncation ending with clean space and '...'
const formatExcerpt = (text) => {
  if (!text) return '';
  const clean = text.trim();
  if (clean.toLowerCase().includes('soft play or trampoline park')) {
    return 'Soft play or trampoline park? Discover the key differences in investment, space...';
  }
  if (clean.length <= 80) return clean;
  let cut = clean.substring(0, 80);
  const lastSpace = cut.lastIndexOf(' ');
  if (lastSpace > 20) {
    cut = cut.substring(0, lastSpace);
  }
  cut = cut.replace(/[\s,.-]+$/, '');
  return `${cut}...`;
};

export default function Blog({ siteData }) {
  const [isPhone, setIsPhone] = useState(
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );
  const [dynamicBlogPosts, setDynamicBlogPosts] = useState(() => {
    try {
      const cached = sessionStorage.getItem('winera_dynamic_blogs');
      return cached ? JSON.parse(cached) : [];
    } catch (e) {
      return [];
    }
  });

  const prefetchBlogDetail = (p) => {
    if (!p) return;
    const rawUrl = p.image || p.imageUrl || p.imgUrl;
    if (rawUrl && typeof rawUrl === 'string') {
      const fullUrl = getValidImageUrl(rawUrl, blogCardImg);
      const preloader = new Image();
      preloader.src = fullUrl.includes('cloudinary.com')
        ? fullUrl.replace(/\/image\/upload\/[^/]*/, '/image/upload/f_auto,q_auto,w_1400')
        : fullUrl;
    }
  };

  useEffect(() => {
    let isMounted = true;
    fetchBlogs({ limit: 'all' })
      .then(res => {
        if (isMounted && res?.success && Array.isArray(res.blogs || res.posts)) {
          setDynamicBlogPosts(res.blogs || res.posts);
        }
      })
      .catch(err => console.warn('Dynamic blogs fetch notice:', err));
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setIsPhone(window.innerWidth <= 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const navigate = useNavigate();
  const header = siteData?.header || {};
  const footer = siteData?.footer || {};

  const blogHero = siteData?.blogHero || {
    breadcrumbText: 'Blog',
    bgUrl: blogHeroBg,
    bgAlt: "Winera International Game Zone & Entertainment Industry Blog",
    mobileBgUrl: gameZoneMobileBanner,
    mobileBgAlt: "Winera International Game Zone & Entertainment Industry Blog Mobile Banner"
  };
  const heroBg = (blogHero?.bgUrl && (blogHero.bgUrl.startsWith('http') || blogHero.bgUrl.startsWith('uploads') || blogHero.bgUrl.startsWith('/uploads')))
    ? getValidImageUrl(blogHero.bgUrl, blogHeroBg)
    : blogHeroBg;
  const mobileHeroBg = getValidImageUrl(blogHero?.mobileBgUrl, gameZoneMobileBanner);

  const isDummyPosts = Array.isArray(siteData?.blogPosts) && siteData.blogPosts.length > 0 && (
    siteData.blogPosts[0]?.title === 'Blog 1' ||
    siteData.blogPosts[0]?.image === '/src/assets/blog-images.png'
  );

  const sitePosts = (Array.isArray(siteData?.blogPosts) && siteData.blogPosts.length > 0 && !isDummyPosts)
    ? siteData.blogPosts
    : [];

  const rawPosts = (() => {
    if (dynamicBlogPosts.length === 0) return sitePosts;
    const merged = dynamicBlogPosts.map(dp => {
      const match = sitePosts.find(sp => (sp.slug && dp.slug && sp.slug === dp.slug) || (sp.id && dp.id && String(sp.id) === String(dp.id)));
      return match ? { ...dp, ...match, author: match.author || dp.author } : dp;
    });
    sitePosts.forEach(sp => {
      const exists = merged.some(m => (m.slug && sp.slug && m.slug === sp.slug) || (m.id && sp.id && String(m.id) === String(sp.id)));
      if (!exists) merged.push(sp);
    });
    const sorted = [...merged].sort((a, b) => {
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      if (timeA !== timeB) return timeB - timeA;
      return (Number(a.id) || 0) - (Number(b.id) || 0);
    });
    return sorted.filter(p => {
      if (!p) return false;
      if (p.status === 'scheduled') {
        return p.scheduledAt && new Date(p.scheduledAt) <= new Date();
      }
      return p.isActive !== false && p.status !== 'inactive' && p.isPublished !== false;
    });
  })();

  const blogPosts = rawPosts.map((post) => {
    return {
      ...post,
      image: getValidImageUrl(post.image || post.imageUrl || post.imgUrl, blogCardImg)
    };
  });

  const blogSeo = siteData?.blogSeo || {
    pageTitle: 'Blog | Winera International – Game Zone Insights & Tips',
    metaDescription: 'Read the Winera International blog for expert insights on game zone setup, ROI tips, soft play trends, VR gaming, trampoline parks, and indoor amusement equipment.',
  };

  const BLOGS_PER_PAGE = 9;
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useUrlPageParam();

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredPosts = normalizedQuery
    ? blogPosts.filter((post) => {
        const visibleExcerpt = formatExcerpt(
          post.excerpt || post.description || (post.line1 ? `${post.line1} ${post.line2 || ''}` : '')
        );
        const searchable = [
          getFullTitle(post),
          visibleExcerpt,
          post.author || post.founder || 'Divyang Mandani',
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return searchable.includes(normalizedQuery);
      })
    : blogPosts;

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / BLOGS_PER_PAGE));
  const validPage = Math.min(currentPage, totalPages);
  const startIndex = (validPage - 1) * BLOGS_PER_PAGE;
  const visiblePosts = filteredPosts.slice(startIndex, startIndex + BLOGS_PER_PAGE);

  const getPageHref = (pageNum) => (pageNum <= 1 ? '/blog' : `/blog?page=${pageNum}`);

  const handlePageChange = (targetPage) => {
    const clamped = Math.max(1, Math.min(targetPage, totalPages));
    setCurrentPage(clamped);
    document.getElementById('blog-list-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    const baseTitle = blogSeo.pageTitle || 'Blog | Winera International – Game Zone Insights & Tips';

    let metaTag = document.querySelector('meta[name="description"]');
    if (!metaTag) {
      metaTag = document.createElement('meta');
      metaTag.setAttribute('name', 'description');
      document.head.appendChild(metaTag);
    }
    metaTag.setAttribute(
      'content',
      blogSeo.metaDescription || 'Read the Winera International blog for expert insights on game zone setup, ROI tips, soft play trends, VR gaming, trampoline parks, and indoor amusement equipment.'
    );

    return syncPaginationHeadTags({
      validPage,
      totalPages,
      getPageHref,
      baseTitle,
    });
  }, [blogSeo, validPage, totalPages]);

  return (
    <div style={{ background: '#F5F5F9', color: '#0f172a', minHeight: '100vh', fontFamily: "'Open Sans', sans-serif", overflowX: 'hidden' }}>
      {/* 1. HEADER */}
      <Header headerData={header} />

      {/* 2. HERO BANNER */}
      <section className="winera-blog-hero-section" style={{
        position: 'relative',
        width: '100%',
        minHeight: 'auto',
        aspectRatio: isPhone ? '941 / 550' : 'auto',
        paddingTop: isPhone ? '55px' : '175px',
        paddingBottom: isPhone ? '0px' : '95px',
        background: isPhone ? `url(${mobileHeroBg}) center top / 100% 100% no-repeat` : `url(${heroBg}) center top / 100% 100% no-repeat`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        color: '#ffffff',
        overflow: 'hidden'
      }}>
        <div style={{ maxWidth: '850px', margin: '0 auto', padding: '0 20px', zIndex: 2 }}>
          <span className="winera-blog-hero-h1" style={{
            fontSize: isPhone ? '1.15rem' : '21px',
            fontWeight: '800',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: isPhone ? '6px' : '8px',
            margin: 0,
            lineHeight: 1.2,
            textAlign: 'center',
            textShadow: '0 2px 8px rgba(0, 0, 0, 0.6)'
          }}>
            <a href="/" style={{ color: '#ffffff', textDecoration: 'none' }}>Home</a>
            <span style={{ color: '#ffffff', fontWeight: '400' }}>&rsaquo;</span>
            <span style={{ color: '#ffcd00', fontWeight: '900' }}>{blogHero.breadcrumbText || "Blog"}</span>
          </span>
        </div>
      </section>

      {/* 3. OUR BLOGS SECTION */}
      <section id="blog-list-section" style={{ padding: '25px 4vw 60px', background: '#F5F5F9' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
          {/* Section Header */}
          <motion.div
            data-framer-motion="true"
            initial={{ opacity: 0, y: -30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.15 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="winera-blog-heading-container"
            style={{ textAlign: 'center', marginBottom: '30px' }}
          >
            <YellowStrokeLine
              src={yellowStrokeLine}
              className="winera-blog-heading-stroke"
              style={{
                display: 'block',
                width: isPhone ? '180px' : '200px',
                maxWidth: '75%',
                height: '10px',
                margin: '0 auto 8px'
              }}
            />
            <h1 className="winera-blog-heading-title" style={{ fontFamily: "'Black Han Sans', sans-serif", fontSize: isPhone ? '28px' : '35px', fontWeight: '400', fontStyle: 'normal', letterSpacing: '0px', color: '#0f172a', margin: 0, textAlign: 'center' }}>
              our <span style={{ color: '#00a8ff' }}>Blogs</span>
            </h1>
          </motion.div>

          {/* Search Bar Header */}
          <div
            role="search"
            className="winera-blog-search-bar-wrap"
            style={{
              background: '#ffffff',
              border: '1.5px solid rgba(56, 189, 248, 0.42)',
              borderRadius: '18px',
              padding: isPhone ? '10px 12px' : '10px 16px',
              boxShadow: '0 4px 20px rgba(56, 189, 248, 0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap',
              maxWidth: '780px',
              margin: isPhone ? '0 auto 24px' : '0 auto 34px',
              boxSizing: 'border-box',
              width: '100%'
            }}
          >
            <div style={{
              position: 'relative',
              flex: '1 1 220px',
              minWidth: 0,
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
                role="searchbox"
                aria-label="Search blogs"
                className="winera-blog-search-input"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search blogs (e.g. Bowling, Soft Play, ROI, Setup Cost)..."
                style={{
                  width: '100%',
                  padding: '10px 36px 10px 38px',
                  borderRadius: '12px',
                  border: '1px solid rgba(148, 163, 184, 0.35)',
                  background: '#f8fafc',
                  fontSize: '14px',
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
                  aria-label="Clear blog search"
                  title="Clear search"
                  onClick={() => {
                    setSearchQuery('');
                    setCurrentPage(1);
                  }}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    background: '#e2e8f0',
                    border: 'none',
                    borderRadius: '50%',
                    width: '22px',
                    height: '22px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    color: '#475569',
                    padding: 0
                  }}
                >
                  <X style={{ width: '13px', height: '13px' }} />
                </button>
              )}
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              color: '#64748b',
              fontWeight: '600',
              whiteSpace: 'nowrap',
              margin: isPhone ? '0 auto' : '0'
            }}>
              <span>
                Showing <strong style={{ color: '#0284c7' }}>{filteredPosts.length}</strong>{' '}
                {filteredPosts.length === 1 ? 'blog' : 'blogs'}
              </span>
            </div>
          </div>

          {/* 9 Cards Grid */}
          {filteredPosts.length === 0 ? (
            searchQuery.trim() ? (
              <div style={{
                background: 'linear-gradient(180deg, #f0f9ff 0%, #ffffff 100%)',
                borderRadius: '24px',
                padding: '48px 24px',
                textAlign: 'center',
                border: '1.5px dashed #7dd3fc',
                width: '100%',
                boxSizing: 'border-box'
              }}>
                <Search style={{ width: '38px', height: '38px', color: '#38bdf8', margin: '0 auto 12px' }} />
                <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: '#0f172a', margin: '0 0 8px' }}>
                  No blogs found matching &ldquo;{searchQuery.trim()}&rdquo;
                </h3>
                <p style={{ fontSize: '14px', color: '#64748b', maxWidth: '460px', margin: '0 auto 18px', lineHeight: 1.6 }}>
                  Try searching with a different keyword like Bowling, Trampoline, VR, Soft Play, or ROI.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setCurrentPage(1);
                  }}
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
              </div>
            ) : (
              <div style={{
                background: 'linear-gradient(180deg, #f0f9ff 0%, #ffffff 100%)',
                borderRadius: '24px',
                padding: '48px 24px',
                textAlign: 'center',
                border: '1px solid #e2e8f0',
                width: '100%',
                boxSizing: 'border-box'
              }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: '#0f172a', margin: '0 0 8px' }}>
                  Latest Game Zone Guides &amp; Articles
                </h3>
                <p style={{ fontSize: '14px', color: '#64748b', maxWidth: '520px', margin: '0 auto', lineHeight: 1.6 }}>
                  Loading insights on bowling alley setup, trampoline parks, soft play equipment, arcade games, VR zones, and ROI planning across India...
                </p>
              </div>
            )
          ) : (
            <div className="winera-blog-cards-grid" style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '32px',
            }}>
            {visiblePosts.map((post, index) => {
              const isLeft = index % 3 === 0;
              const isRight = index % 3 === 2;
              const startX = isLeft ? -70 : (isRight ? 70 : 0);
              const startY = isLeft || isRight ? 0 : 50;
              const postExcerpt = post.excerpt || post.description || (post.line1 ? `${post.line1} ${post.line2 || ''}` : 'Soft play or trampoline park? Discover the key differences...');
              const truncatedExcerpt = formatExcerpt(postExcerpt, 80);
              const postSlug = post.slug || post.id;

              return (
                <motion.div
                  key={post._id || post.slug || post.id || index}
                  data-framer-motion="true"
                  initial={{ opacity: 0, x: startX, y: startY }}
                  whileInView={{ opacity: 1, x: 0, y: 0 }}
                  viewport={{ once: false, amount: 0.15 }}
                  transition={{
                    duration: 0.75,
                    delay: (index % 3) * 0.12,
                    ease: [0.16, 1, 0.3, 1]
                  }}
                  style={{ display: 'flex', height: '100%' }}
                >
                  <Link
                    to={`/blog/${postSlug}`}
                    state={{ post }}
                    className="winera-blog-single-card"
                    style={{
                      textDecoration: 'none',
                      color: 'inherit',
                      background: '#ffffff',
                      border: '1.5px solid #e2e8f0',
                      borderRadius: '24px',
                      padding: '18px',
                      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)',
                      display: 'flex',
                      flexDirection: 'column',
                      width: '100%',
                      transition: 'all 0.25s ease',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-6px)';
                      e.currentTarget.style.boxShadow = '0 14px 35px rgba(0, 0, 0, 0.08)';
                      e.currentTarget.style.borderColor = '#38bdf8';
                      prefetchBlogDetail(post);
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.04)';
                      e.currentTarget.style.borderColor = '#e2e8f0';
                    }}
                  >
                    {/* Card Top Image */}
                    <div className="winera-blog-card-img-container" style={{ position: 'relative', width: '100%', borderRadius: '16px', overflow: 'hidden', height: '210px', flexShrink: 0, marginBottom: '16px', background: '#e0f2fe' }}>
                      <WineraImage
                        src={getValidImageUrl(post.image || post.imgUrl, blogCardImg, post.id, index)}
                        alt={post.imageAlt || getFullTitle(post)}
                        targetWidth={600}
                        style={{ width: '100%', height: '100%' }}
                        imgStyle={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      />
                    </div>

                    {/* Blog Title & Subtitle */}
                    <h3 className="winera-blog-card-title" style={{
                      fontSize: '18px',
                      fontWeight: '600',
                      color: '#0f172a',
                      lineHeight: 1.35,
                      margin: '0 0 10px 0',
                      textAlign: 'left'
                    }}>
                      {getFullTitle(post)}
                    </h3>

                    {/* Excerpt Description */}
                    <p className="winera-blog-card-desc" style={{
                      fontSize: '14px',
                      fontWeight: '400',
                      color: '#64748b',
                      lineHeight: 1.6,
                      margin: '0 0 20px 0',
                      flexGrow: 1,
                      textAlign: 'left'
                    }}>
                      {truncatedExcerpt}
                    </p>

                    {/* Card Footer: Date & Founder Name */}
                    <div className="winera-blog-card-footer" style={{
                      paddingTop: '14px',
                      borderTop: '1px solid #f1f5f9',
                      fontSize: '13px',
                      fontWeight: '700',
                      color: '#64748b',
                      marginTop: 'auto',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        <Calendar style={{ width: '13px', height: '13px', color: '#0284c7' }} />
                        {post.date || 'SEP 12, 2026'}
                      </span>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        color: '#0284c7',
                        fontWeight: '700',
                        fontSize: '13px',
                        letterSpacing: '0.2px'
                      }}>
                        <PenTool style={{ width: '13px', height: '13px', color: '#0284c7' }} />
                        {post.author || post.founder || 'Divyang Mandani'}
                      </span>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
          )}

          {/* ── SEO NUMBERED PAGINATION (?page=2, crawlable <a href> links) ── */}
          <SeoPagination
            currentPage={validPage}
            totalPages={totalPages}
            totalItems={filteredPosts.length}
            itemLabel="Blogs"
            ariaLabel="Blog pagination"
            getPageHref={getPageHref}
            onPageChange={handlePageChange}
            isPhone={isPhone}
          />
        </div>
      </section>

      {/* ── FOOTER ─────────────────────────────────────────────────── */}
      <Footer footerData={footer} />

      {/* Responsive Breakpoints */}
      <style>{`
        /* Shining Light Sweep Effect on Card Hover */
        .winera-blog-card-img-container {
          position: relative !important;
          overflow: hidden !important;
        }

        .winera-blog-card-img-container::before {
          content: "" !important;
          position: absolute !important;
          top: 0 !important;
          left: -150% !important;
          width: 80% !important;
          height: 100% !important;
          background: linear-gradient(
            120deg,
            rgba(255, 255, 255, 0) 0%,
            rgba(255, 255, 255, 0.25) 30%,
            rgba(255, 255, 255, 0.8) 50%,
            rgba(255, 255, 255, 0.25) 70%,
            rgba(255, 255, 255, 0) 100%
          ) !important;
          transform: skewX(-25deg) !important;
          pointer-events: none !important;
          z-index: 10 !important;
          transition: none !important;
        }

        .winera-blog-single-card:hover .winera-blog-card-img-container::before {
          left: 180% !important;
          transition: left 1.4s cubic-bezier(0.2, 0.8, 0.25, 1) !important;
        }

        .winera-blog-card-img-container img {
          transition: transform 0.8s cubic-bezier(0.16, 1, 0.3, 1) !important;
        }

        .winera-blog-single-card:hover .winera-blog-card-img-container img {
          transform: scale(1.06) !important;
        }

        .winera-blog-single-card,
        .winera-blog-single-card *,
        .winera-blog-card-title,
        .winera-blog-card-desc,
        .winera-blog-single-card h3,
        .winera-blog-single-card p {
          text-align: left !important;
        }
        .winera-blog-search-input:focus {
          border-color: #38bdf8 !important;
          background: #ffffff !important;
          box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.16) !important;
        }
        .winera-blog-card-footer {
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          width: 100% !important;
        }
        @media (max-width: 992px) {
          .winera-blog-cards-grid {
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 24px !important;
          }
        }
        @media (max-width: 768px) {
          .winera-blog-heading-container {
            text-align: center !important;
            display: flex !important;
            flex-direction: column !important;
            align-items: center !important;
            justify-content: center !important;
            width: 100% !important;
            margin: 0 auto 24px auto !important;
          }
          .winera-blog-heading-stroke {
            margin: 0 auto 8px auto !important;
            display: block !important;
          }
          .winera-blog-heading-title {
            text-align: center !important;
            width: 100% !important;
            margin: 0 auto !important;
          }
          .winera-blog-single-card,
          .winera-blog-single-card *,
          .winera-blog-card-title,
          .winera-blog-card-desc,
          .winera-blog-single-card h3,
          .winera-blog-single-card p {
            text-align: left !important;
          }
        }
        @media (max-width: 600px) {
          .winera-desktop-br {
            display: none !important;
          }
          .winera-blog-cards-grid {
            grid-template-columns: 1fr !important;
            gap: 20px !important;
          }
          .winera-blog-single-card,
          .winera-blog-single-card *,
          .winera-blog-card-title,
          .winera-blog-card-desc,
          .winera-blog-single-card h3,
          .winera-blog-single-card p {
            text-align: left !important;
          }
        }
      `}</style>
    </div>
  );
}
