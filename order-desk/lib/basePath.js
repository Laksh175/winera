export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

/**
 * Prefix a root-relative path (such as /api/... or /manifest.json) with Next.js basePath.
 */
export function withBasePath(path) {
  if (!path || typeof path !== "string") return BASE_PATH || "/";
  if (!path.startsWith("/")) return path;
  if (BASE_PATH && (path === BASE_PATH || path.startsWith(`${BASE_PATH}/`))) {
    return path;
  }
  return `${BASE_PATH}${path}`;
}

export function apiFetch(path, options) {
  return fetch(withBasePath(path), options);
}
