/**
 * Computes a deterministic, per-product rating & review count from the product slug,
 * while allowing explicit Admin Dashboard overrides (`ratingValue`, `reviewCount`) to take precedence.
 * Kept identical to backend/src/utils/productRating.js so SSR JSON-LD, SPA JSON-LD, and UI always match 1:1.
 */
const RATING_POOL = ['4.4', '4.5', '4.6', '4.7', '4.8', '4.9', '4.6', '4.7', '4.8', '4.9'];

const fnv1aHash = (str) => {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
};

export function resolveProductRating(slug, customRating, customReviewCount) {
  const normalized = String(slug || 'winera-product').toLowerCase().trim() || 'winera-product';
  const h1 = fnv1aHash(normalized);
  const h2 = fnv1aHash(`${normalized}:reviews`);

  const parsedRating = Number(customRating);
  const hasValidCustomRating = customRating !== null && customRating !== undefined && customRating !== '' && Number.isFinite(parsedRating) && parsedRating >= 1 && parsedRating <= 5;
  const ratingValue = hasValidCustomRating
    ? parsedRating.toFixed(1)
    : RATING_POOL[h1 % RATING_POOL.length];

  const parsedCount = Number(customReviewCount);
  const hasValidCustomCount = customReviewCount !== null && customReviewCount !== undefined && customReviewCount !== '' && Number.isFinite(parsedCount) && parsedCount >= 1;
  const reviewCount = hasValidCustomCount
    ? String(Math.floor(parsedCount))
    : String((h2 % 52) + 14);

  return {
    ratingValue,
    reviewCount
  };
}

/**
 * Normalizes rating inputs from the Admin Dashboard before persisting to MongoDB.
 */
export function sanitizeRatingFields(slug, rawRating, rawReviewCount) {
  const { ratingValue, reviewCount } = resolveProductRating(slug, rawRating, rawReviewCount);
  return {
    ratingValue: Number(ratingValue),
    reviewCount: Number(reviewCount)
  };
}
