// Shared in-memory SEO/CMS cache so controllers, sitemaps, and SSR HTML stay synced without circular imports

const cmsCache = new Map();
let lastCmsFetch = 0;

export function getCmsCacheEntry(sectionKey, ttlMs = 10000) {
  const now = Date.now();
  if (cmsCache.has(sectionKey) && (now - lastCmsFetch < ttlMs)) {
    return cmsCache.get(sectionKey);
  }
  return undefined;
}

export function setCmsCacheEntry(sectionKey, data) {
  if (!sectionKey || data === undefined) return;
  cmsCache.set(sectionKey, data);
  lastCmsFetch = Date.now();
}

export function clearSeoCmsCache() {
  cmsCache.clear();
  lastCmsFetch = 0;
}
