import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const getPaginationRange = (curr, total) => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (curr <= 4) return [1, 2, 3, 4, 5, '...', total];
  if (curr >= total - 3) return [1, '...', total - 4, total - 3, total - 2, total - 1, total];
  return [1, '...', curr - 1, curr, curr + 1, '...', total];
};

/**
 * Numbered SEO-friendly pagination bar with crawlable `<Link>` anchors (`rel="prev"` / `rel="next"`, `aria-current="page"`).
 */
export default function SeoPagination({
  currentPage,
  totalPages,
  totalItems,
  itemLabel = 'Items',
  ariaLabel = 'Pagination',
  getPageHref,
  onPageChange,
  isPhone = false,
}) {
  if (totalPages <= 1) return null;

  const validPage = Math.max(1, Math.min(currentPage, totalPages));
  const pageRange = getPaginationRange(validPage, totalPages);

  return (
    <nav
      aria-label={ariaLabel}
      className="winera-desktop-pagination"
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', marginTop: '46px', gap: '10px' }}
    >
      <div style={{
        background: 'rgba(224, 242, 254, 0.65)',
        border: '1.5px solid #7dd3fc',
        borderRadius: '16px',
        padding: isPhone ? '6px 12px' : '6px 20px',
        display: 'inline-flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: isPhone ? '4px' : '8px',
        maxWidth: '100%'
      }}>
        {validPage > 1 ? (
          <Link
            to={getPageHref(validPage - 1)}
            aria-label="Previous Page"
            rel="prev"
            onClick={(e) => {
              e.preventDefault();
              onPageChange(validPage - 1);
            }}
            style={{
              color: '#475569',
              display: 'flex',
              alignItems: 'center',
              padding: '4px',
              textDecoration: 'none'
            }}
          >
            <ChevronLeft style={{ width: '18px', height: '18px' }} />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            style={{
              color: '#cbd5e1',
              cursor: 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              padding: '4px'
            }}
          >
            <ChevronLeft style={{ width: '18px', height: '18px' }} />
          </span>
        )}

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
            <Link
              key={pageNum}
              to={getPageHref(pageNum)}
              aria-current={isActive ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                onPageChange(pageNum);
              }}
              style={{
                width: isPhone ? '32px' : '36px',
                height: isPhone ? '32px' : '36px',
                borderRadius: '12px',
                background: isActive ? '#38bdf8' : 'transparent',
                color: isActive ? '#ffffff' : '#475569',
                fontSize: '14.5px',
                fontWeight: isActive ? '800' : '600',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textDecoration: 'none',
                transition: 'all 0.15s ease'
              }}
            >
              {pageNum}
            </Link>
          );
        })}

        {validPage < totalPages ? (
          <Link
            to={getPageHref(validPage + 1)}
            aria-label="Next Page"
            rel="next"
            onClick={(e) => {
              e.preventDefault();
              onPageChange(validPage + 1);
            }}
            style={{
              color: '#475569',
              display: 'flex',
              alignItems: 'center',
              padding: '4px',
              textDecoration: 'none'
            }}
          >
            <ChevronRight style={{ width: '18px', height: '18px' }} />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            style={{
              color: '#cbd5e1',
              cursor: 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              padding: '4px'
            }}
          >
            <ChevronRight style={{ width: '18px', height: '18px' }} />
          </span>
        )}
      </div>
      <span style={{ fontSize: '13px', color: '#64748b', fontWeight: '600' }}>
        Page {validPage} of {totalPages} ({totalItems} {itemLabel})
      </span>
    </nav>
  );
}
