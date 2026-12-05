import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * Syncs pagination state with the `?page=` URL query parameter.
 * Keeps page 1 on the clean base URL without `?page=1` and updates the URL for page 2+.
 */
export function useUrlPageParam() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawPage = parseInt(searchParams.get('page') || '1', 10);
  const currentPage = Number.isFinite(rawPage) && rawPage > 1 ? rawPage : 1;

  const setCurrentPage = useCallback((nextPage) => {
    const parsed = Number(nextPage);
    const targetPage = Number.isFinite(parsed) && parsed > 1 ? Math.floor(parsed) : 1;
    const prevRaw = searchParams.get('page');

    if (targetPage <= 1 && prevRaw === null) return;
    if (targetPage > 1 && prevRaw === String(targetPage)) return;

    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (targetPage <= 1) {
        next.delete('page');
      } else {
        next.set('page', String(targetPage));
      }
      return next;
    });
  }, [searchParams, setSearchParams]);

  return [currentPage, setCurrentPage];
}

/**
 * Syncs paginated `<title>` suffix and `<link rel="prev" / "next">` tags in document.head.
 * Returns a cleanup callback to remove injected pagination link tags on unmount.
 */
export function syncPaginationHeadTags({ validPage, totalPages, getPageHref, baseTitle }) {
  if (typeof document === 'undefined') return () => {};

  if (baseTitle) {
    document.title = validPage > 1 ? `${baseTitle} - Page ${validPage}` : baseTitle;
  }

  const setRelLink = (rel, href) => {
    let linkEl = document.querySelector(`link[rel="${rel}"][data-winera-pagination="true"]`);
    if (!href) {
      if (linkEl) linkEl.remove();
      return;
    }
    if (!linkEl) {
      linkEl = document.createElement('link');
      linkEl.setAttribute('rel', rel);
      linkEl.setAttribute('data-winera-pagination', 'true');
      document.head.appendChild(linkEl);
    }
    linkEl.setAttribute('href', href);
  };

  setRelLink('prev', validPage > 1 ? `https://winera.in${getPageHref(validPage - 1)}` : null);
  setRelLink('next', validPage < totalPages ? `https://winera.in${getPageHref(validPage + 1)}` : null);

  return () => {
    setRelLink('prev', null);
    setRelLink('next', null);
  };
}
