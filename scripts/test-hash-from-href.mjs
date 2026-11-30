/**
 * Thin regression for hashFromHref (kept in sync with src/lib/hash-from-href.ts).
 * No content / DOM — pure URL parsing only.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

function hashFromHref(href) {
  if (!href) return null;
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

describe("hashFromHref", () => {
  it("parses #id and /#id", () => {
    assert.equal(hashFromHref("#work"), "work");
    assert.equal(hashFromHref("/#support"), "support");
    assert.equal(hashFromHref("#contact"), "contact");
  });

  it("rejects externals, empty, and junk", () => {
    assert.equal(hashFromHref(null), null);
    assert.equal(hashFromHref(""), null);
    assert.equal(hashFromHref("#"), null);
    assert.equal(hashFromHref("https://example.com/#work"), null);
    assert.equal(hashFromHref("http://x/#a"), null);
    assert.equal(hashFromHref("#foo?bar"), null);
    assert.equal(hashFromHref("#a/b"), null);
    assert.equal(hashFromHref("/#a/b"), null);
  });
});
