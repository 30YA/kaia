import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const origin = process.env.KAIA_TEST_URL ?? "http://127.0.0.1:3000";
assert.ok(["localhost", "127.0.0.1"].includes(new URL(origin).hostname));
const output = process.env.KAIA_AUDIT_OUTPUT ?? "artifacts/visual-qa/phase-10";
const label = process.env.KAIA_AUDIT_LABEL ?? "after";
const directory = path.join(output, label);
const audited = JSON.parse(await readFile(path.join(directory, "browser.json"), "utf8"));
const urls = new Set(audited.status.map(({ route }) => route).filter((route) => !route.startsWith("/account") && route !== "/missing-kaia-page"));
const bodies = new Map();
const anchors = new Map();
const broken = [];
async function request(path) {
  const response = await fetch(new URL(path, origin), { redirect: "manual" });
  const html = await response.text();
  bodies.set(path, { status: response.status, html });
  return { response, html };
}
const home = await request("/");
assert.equal(home.response.headers.get("x-frame-options"), "DENY");
assert.equal(home.response.headers.get("x-content-type-options"), "nosniff");
assert.equal(home.response.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
assert.equal(home.response.headers.get("x-powered-by"), null);
assert.match(home.html, /<meta name="robots" content="noindex, nofollow"/);
assert.match((await request("/robots.txt")).html, /Disallow: \//);
assert.doesNotMatch((await request("/sitemap.xml")).html, /<loc>/);
for (const route of ["/missing-kaia-page", "/products/missing", "/collections/missing", "/journal/missing"]) {
  assert.equal((await request(route)).response.status, 404, route);
}
for (const route of urls) {
  const { html } = bodies.get(route) ?? await request(route);
  for (const entry of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
    const url = new URL(entry[1].replaceAll("&amp;", "&"), origin + route);
    if (url.origin !== origin) continue;
    const path = url.pathname + url.search;
    const targets = anchors.get(path) ?? new Set();
    if (url.hash) targets.add(decodeURIComponent(url.hash.slice(1)));
    anchors.set(path, targets);
  }
}
for (const [path, targets] of anchors) {
  if (!bodies.has(path)) await request(path);
  const { status, html } = bodies.get(path);
  if (status >= 400) broken.push({ path, status });
  if (path.startsWith("/account")) continue;
  for (const target of targets) if (!html.includes('id="' + target + '"')) broken.push({ path, target });
}
const evidence = {
  seedRoutes: urls.size,
  linkTargets: anchors.size,
  fragments: [...anchors.values()].reduce((count, targets) => count + targets.size, 0),
  broken,
  headers: "pass",
  demoIndexing: "pass",
  missingDetailsReturn404: "pass",
};
await writeFile(path.join(directory, "http.json"), JSON.stringify(evidence, null, 2) + "\n");
console.log(evidence);
assert.deepEqual(broken, []);
