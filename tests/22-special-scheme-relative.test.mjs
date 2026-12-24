import test from "node:test";
import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
import { createSanitizer, sanitizeHtml } from "../src/index.mjs";

const policy = {
  allowedTags: ["a", "blockquote", "q"],
  allowedAttributes: { a: ["href", "src"], blockquote: ["cite"], q: ["cite"] },
  allowRelativeUrls: false,
};

test("special schemes without an authority count as relative links", () => {
  const s = createSanitizer(policy);
  for (const url of [
    "https:logout", "https:/logout", "http:logout", "http:/logout", "HTTP:logout",
    "https:", "https:?q", "https:#x", "https&#58;logout", "ht&#9;tps:logout",
  ]) {
    assert.equal(s.sanitize(`<a href="${url}">x</a>`), "<a>x</a>", url);
  }
  for (const attr of ["src", "cite"]) {
    const tag = attr === "cite" ? "blockquote" : "a";
    assert.equal(s.sanitize(`<${tag} ${attr}="https:logout">x</${tag}>`), `<${tag}>x</${tag}>`, attr);
  }
});

test("absolute special schemes and non-hierarchical schemes still pass", () => {
  const s = createSanitizer({ ...policy, allowedSchemes: ["https:", "http:", "mailto:", "tel:"] });
  for (const url of ["https://a.example/", "HTTP://a.example/", "mailto:a@b.example", "tel:1"]) {
    assert.equal(s.sanitize(`<a href="${url}">x</a>`), `<a href="${url}">x</a>`, url);
  }
});

test("a 512 KB link and srcset made of ampersands stay under five seconds", () => {
  const size = 512 * 1024;
  const linkOpen = "<a href=\"";
  const linkClose = "\">x</a>";
  const link = linkOpen + "&".repeat(size - linkOpen.length - linkClose.length) + linkClose;
  const startLink = performance.now();
  sanitizeHtml(link);
  const linkMs = performance.now() - startLink;
  assert.ok(linkMs < 5000, `link took ${linkMs}ms`);

  const imgOpen = "<img srcset=\"";
  const imgClose = "\">";
  const srcset = imgOpen + "&".repeat(size - imgOpen.length - imgClose.length) + imgClose;
  const imgPolicy = { allowedTags: ["img"], allowedAttributes: { img: ["srcset"] } };
  const startSrcset = performance.now();
  sanitizeHtml(srcset, imgPolicy);
  const srcsetMs = performance.now() - startSrcset;
  assert.ok(srcsetMs < 5000, `srcset took ${srcsetMs}ms`);
});
