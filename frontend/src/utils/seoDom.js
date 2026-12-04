const SCHEMA_SCRIPT_ID = 'winera-dynamic-ld-json';

/**
 * Sets or removes the robots noindex/nofollow meta tag in document head.
 */
export function setNoIndexRobots(shouldNoIndex) {
  if (typeof document === 'undefined') return;
  let tag = document.querySelector("meta[name='robots']");
  if (shouldNoIndex) {
    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute('name', 'robots');
      document.head.appendChild(tag);
    }
    tag.setAttribute('content', 'noindex, nofollow');
  } else if (tag && /noindex/i.test(tag.getAttribute('content') || '')) {
    tag.remove();
  }
}

/**
 * Replaces or removes the dynamic JSON-LD structured data script tag in document head.
 */
export function setDynamicJsonLd(schemaObj) {
  if (typeof document === 'undefined') return;
  let script = document.getElementById(SCHEMA_SCRIPT_ID);
  if (!schemaObj) {
    if (script) script.remove();
    return;
  }
  if (!script) {
    script = document.createElement('script');
    script.id = SCHEMA_SCRIPT_ID;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(schemaObj, null, 2);
}
