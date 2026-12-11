import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { strict as assert } from "node:assert";

const require = createRequire(import.meta.url);
const playwright = require(process.env.KAIA_PLAYWRIGHT_MODULE ?? "playwright-core");
const engine = process.env.KAIA_BROWSER ?? "chromium";
const origin = process.env.KAIA_TEST_URL ?? "http://127.0.0.1:3000";
assert.ok(["localhost", "127.0.0.1"].includes(new URL(origin).hostname), "Use a local demo server with synthetic fixtures");
const label = process.env.KAIA_AUDIT_LABEL ?? "after";
const output = process.env.KAIA_AUDIT_OUTPUT ?? "artifacts/visual-qa/phase-10";
const axe = process.env.KAIA_AXE;
const executablePath = process.env.KAIA_BROWSER_EXECUTABLE ?? (engine === "chromium" ? process.env.KAIA_CHROME : undefined);
const browser = await playwright[engine].launch({ executablePath });
const viewport = { width: 390, height: 844 };
const widths = [320, 360, 375, 390, 430, 640, 768, 1024, 1280, 1440, 1920];
const account = ["/account", ...["orders", "orders/00000000-0000-4000-8000-000000007104", "wishlist", "addresses", "profile", "reviews", "notifications", "settings", "support", "support/new", "support/00000000-0000-4000-8000-000000008501"].map((item) => "/account/" + item)];
const routes = ["/", "/products", "/products/moonrise", "/cart", "/checkout", "/checkout/result", "/auth", ...account, "/about", "/collections", "/collections/nature", "/journal", "/journal/minimal-style-guide", "/contact", "/support", "/faq", "/size-guide", "/shipping", "/returns", "/privacy", "/terms", "/missing-kaia-page"];
const measured = ["/", "/products", "/products/moonrise", "/cart", "/checkout", "/auth", "/account", "/collections/nature", "/journal/minimal-style-guide", "/support"];
const sample = { productId: "moonrise", variantId: "moonrise-black-M", quantity: 1 };

async function fixture(page, theme, signedIn, performance) {
  await page.addInitScript(({ theme, signedIn, sample, performance }) => {
    localStorage.setItem("kaia-theme", theme);
    localStorage.setItem("kaia-cart", JSON.stringify({ state: { items: [sample] }, version: 2 }));
    if (signedIn) {
      const now = Date.now();
      sessionStorage.setItem("kaia-auth", JSON.stringify({ version: 1, registered: [], session: {
        sessionId: "00000000-0000-4000-8000-000000000010", userId: "demo-existing",
        createdAt: now, expiresAt: now + 28800000, version: 1, isMock: true,
      } }));
    }
    if (!performance) return;
    const metrics = window.kaiaMetrics = { lcpMs: null, cls: 0, blockingMs: 0 };
    for (const [type, update] of [
      ["largest-contentful-paint", (entry) => { metrics.lcpMs = entry.startTime; }],
      ["layout-shift", (entry) => { if (!entry.hadRecentInput) metrics.cls += entry.value; }],
      ["longtask", (entry) => { metrics.blockingMs += Math.max(0, entry.duration - 50); }],
    ]) {
      if (PerformanceObserver.supportedEntryTypes.includes(type)) new PerformanceObserver((list) => list.getEntries().forEach(update)).observe({ type, buffered: true });
    }
  }, { theme, signedIn, sample, performance });
}

const report = { engine, version: browser.version(), overflow: [], faults: [], status: [], accessibility: [], runs: {} };
await mkdir(path.join(output, label), { recursive: true });

function captureFaults(page, route) {
  page.on("pageerror", (error) => report.faults.push({ route, message: error.message }));
}

async function settle(page, route) {
  await page.locator("main h1").first().waitFor({ state: "visible" });
  if (route === "/account") await page.getByRole("heading", { name: /سلام،/ }).waitFor();
  await page.evaluate(() => document.fonts.ready);
}

try {
  if (process.env.KAIA_AUDIT_PERF !== "0" && engine === "chromium") {
    for (const route of measured) {
      report.runs[route] = [];
      for (let run = 0; run < 3; run++) {
        const context = await browser.newContext({ viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
        try {
          const page = await context.newPage();
          const cdp = await context.newCDPSession(page);
          await cdp.send("Network.enable");
          await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 100, downloadThroughput: 200000, uploadThroughput: 93750 });
          await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
          await fixture(page, "dark", route === "/account", true);
          const response = await page.goto(origin + route);
          assert.equal(response.status(), 200, route);
          if (route === "/checkout") await page.getByRole("heading", { name: "اطلاعات و روش ارسال" }).waitFor();
          await settle(page, route);
          await page.waitForLoadState("networkidle");
          report.runs[route].push(await page.evaluate(() => {
            const resources = performance.getEntriesByType("resource");
            const nav = performance.getEntriesByType("navigation")[0];
            const byType = (type) => resources.filter((entry) => entry.initiatorType === type).reduce((sum, entry) => sum + entry.transferSize, 0);
            return {
              ...window.kaiaMetrics,
              fcpMs: performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? null,
              transferBytes: nav.transferSize + resources.reduce((sum, entry) => sum + entry.transferSize, 0),
              jsBytes: byType("script"),
              imageBytes: byType("img"),
              requests: resources.length + 1,
            };
          }));
        } finally { await context.close(); }
      }
    }
  }

  for (const theme of ["dark", "light"]) {
    for (const signedIn of [false, true]) {
      const context = await browser.newContext({ viewport, reducedMotion: "reduce" });
      try {
        const page = await context.newPage();
        await fixture(page, theme, signedIn, false);
        for (const route of routes.filter((item) => item.startsWith("/account") === signedIn)) {
          captureFaults(page, route);
          await page.setViewportSize(viewport);
          const response = await page.goto(origin + route);
          report.status.push({ route, theme, status: response.status() });
          await settle(page, route);
          assert.equal(await page.locator("html").getAttribute("lang"), "fa", route);
          assert.equal(await page.locator("html").getAttribute("dir"), "rtl", route);
          for (const width of widths) {
            await page.setViewportSize({ width, height: 844 });
            const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
            if (overflow > 1) report.overflow.push({ route, theme, width, overflow });
            if (process.env.KAIA_AUDIT_SHOTS === "1" && [390, 1440].includes(width)) {
              await page.evaluate(async () => {
                await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
                await Promise.allSettled([...document.images].filter((image) => {
                  const { top, bottom, width } = image.getBoundingClientRect();
                  return width > 0 && top < innerHeight && bottom > 0;
                }).map((image) => image.decode()));
              });
              const slug = route === "/" ? "home" : route.slice(1).replaceAll("/", "-");
              await page.screenshot({ path: path.join(output, label, slug + "-" + theme + "-" + width + ".jpg"), quality: 78 });
            }
          }
          if (axe && measured.includes(route)) {
            for (const width of [390, 1440]) {
              await page.setViewportSize({ width, height: 844 });
              await page.addScriptTag({ path: axe });
              const violations = await page.evaluate(async () => (await window.axe.run()).violations.map(({ id, impact, nodes }) => ({ id, impact, targets: nodes.map(({ target }) => target) })));
              report.accessibility.push({ route, theme, width, violations });
            }
          }
          if (engine !== "chromium") await page.waitForLoadState("networkidle");
          page.removeAllListeners("pageerror");
        }
      } finally { await context.close(); }
    }
  }
} finally {
  await browser.close();
  await writeFile(path.join(output, label, "browser.json"), JSON.stringify(report, null, 2) + "\n");
}
