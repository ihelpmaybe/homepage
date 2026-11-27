/**
 * Parse "#work" or "/#work" → "work".
 * Returns null for external URLs, query hashes, or empty hashes.
 * Regression: `npm run test` → scripts/test-hash-from-href.mjs (keep parsers in sync).
 */
export function hashFromHref(href: string | null): string | null {
  if (!href) return null;
  // Never treat http(s)://…#… as an in-page section jump
  if (/^[a-z][a-z0-9+.-]*:/i.test(href)) return null;
  if (href.startsWith("#") && href.length > 1) {
    const id = href.slice(1);
    if (id.includes("?") || id.includes("/")) return null;
    return id;
  }
  if (href.startsWith("/#") && href.length > 2) {
    const id = href.slice(2);
    if (id.includes("?") || id.includes("/")) return null;
    return id;
  }
  return null;
}
