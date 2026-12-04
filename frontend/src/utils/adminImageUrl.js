/**
 * Shared image URL normalization helpers for Admin Dashboard previews and inputs.
 * Resolves dead legacy `/src/assets/...` paths and empty defaults to the active user-side URL.
 */
export function isLegacySrcAsset(url) {
  return typeof url === 'string' && (
    url.includes('/src/assets/') ||
    url.includes('eqjkboeokagpaus2ifxa')
  );
}

export function getAdminValidImageUrl(url, fallback) {
  if (!url) return fallback;
  if (typeof url === 'object' && url.default) return url.default;
  if (typeof url !== 'string' || url.trim() === '' || isLegacySrcAsset(url)) return fallback;
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:') || url.startsWith('blob:')) {
    return url;
  }
  if (url.startsWith('/uploads')) {
    const hostname = typeof window !== 'undefined' && window.location.hostname ? window.location.hostname : 'localhost';
    return `http://${hostname}:5001${url}`;
  }
  if (url.startsWith('/') || url.startsWith('./')) {
    return url;
  }
  return fallback;
}

export function getAdminImageInputValue(rawUrl, fallback) {
  if (rawUrl === undefined || rawUrl === null || isLegacySrcAsset(rawUrl)) return fallback;
  return rawUrl;
}
