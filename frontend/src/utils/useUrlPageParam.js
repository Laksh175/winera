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
