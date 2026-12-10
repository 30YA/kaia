import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.KAIA_PLAYWRIGHT_MODULE ?? "playwright-core");
const base = process.env.KAIA_TEST_URL ?? "http://127.0.0.1:3000";
const output = path.join(process.cwd(), "artifacts/visual-qa/phase-08");
const browser = await chromium.launch({ executablePath: process.env.KAIA_CHROME, args: ["--disable-background-networking"] });

const routes = {
  "/about": "about",
  "/collections": "collections",
  "/collections/nature": "collection-detail",
  "/journal": "journal",
  "/journal/minimal-style-guide": "article-detail",
};
const widths = [320, 360, 375, 390, 430, 640, 768, 1024, 1280, 1440, 1920];
const desktop = { width: 1440, height: 900 };
const mobile = { width: 390, height: 844 };
const themes = ["dark", "light"];
const context = await browser.newContext({ viewport: desktop, permissions: ["clipboard-read", "clipboard-write"] });
await context.addInitScript(() => {
  // Exercise the Web Share branch without opening the operating system sheet.
  Object.defineProperty(navigator, "share", {
    configurable: true,
    value: (data) => Promise.resolve(Object.assign(window, { sharedArticle: data })),
  });
});
const page = await context.newPage();
page.setDefaultTimeout(7500);
const faults = [];
const expected404s = new Set(["/collections/missing-story", "/journal/missing-story"]);
page.on("pageerror", (error) => faults.push(`${page.url()}: ${error.message}`));
page.on("console", (message) => {
  if (message.type() !== "error") return;
  const source = message.location().url;
  if (source && expected404s.has(new URL(source, base).pathname) && message.text().includes("404")) return;
  faults.push(`${page.url()}: ${message.text()} (${source})`);
});
const main = page.locator("main");
const header = page.locator("header[aria-label='سربرگ فروشگاه کایا']");
const footer = page.locator("footer");
const go = (route) => page.goto(base + route, { waitUntil: "domcontentloaded" });
const role = (type, name, scope = main) => scope.getByRole(type, { name, exact: typeof name === "string" });
const dialog = page.getByRole("dialog");
const waitForTitle = (name) => main.getByRole("heading", { name, level: 1, exact: typeof name === "string" }).waitFor();

async function shot(name, locator) {
  if (!process.env.KAIA_VISUAL_QA) return;
  await mkdir(output, { recursive: true });
  const scene = locator ?? main;
  await scene.evaluate(async (element) => {
    await document.fonts.ready;
    const images = [...element.querySelectorAll("img")];
    images.forEach((image) => { image.loading = "eager"; });
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    await Promise.all(images.map(async (image) => {
      try {
        await image.decode();
      } catch {
        throw new Error(`Could not decode ${image.currentSrc || image.src}`);
      }
    }));
  });
  const options = { path: path.join(output, name + ".jpg"), quality: 84, animations: "disabled" };
  if (locator) await locator.screenshot(options);
  else await page.screenshot({ ...options, fullPage: true });
}

async function noOverflow(label) {
  const size = await page.evaluate(() => ({
    actual: document.documentElement.scrollWidth,
    viewport: document.documentElement.clientWidth,
    hero: document.querySelector("main h1")?.getBoundingClientRect().toJSON(),
  }));
  assert.ok(size.actual <= size.viewport + 1, `${label}: ${size.actual} exceeds ${size.viewport}`);
  if (size.hero) assert.ok(size.hero.left >= 0 && size.hero.right <= size.viewport + 1, `${label}: heading clipped`);
}

async function theme(value) {
  await page.getByLabel("تم نمایش", { exact: true }).filter({ visible: true }).selectOption(value);
  await page.locator(`html[data-theme="${value}"]`).waitFor();
}

try {
  await go("/");
  await role("link", "داستان کایا را بخوان").click();
  await page.waitForURL("**/about");
  await waitForTitle(/بیشتر از یک لباس،\s+یک هویت/);
  await page.keyboard.press("Tab");
  await role("link", "داستان ما").focus();
  assert.equal(await page.evaluate(() => document.activeElement.matches(":focus-visible")), true);
  await page.keyboard.press("Enter");
  await page.waitForURL("**/about#brand-story");
  await page.waitForFunction(() => {
    const target = document.querySelector("#brand-story-title")?.getBoundingClientRect();
    return target && target.top >= 0 && target.bottom < innerHeight;
  });

  await role("link", "مجموعه‌ها", header).click();
  await waitForTitle("هر مجموعه، یک داستان.");
  assert.equal(await role("link", "مجموعه‌ها", header).getAttribute("aria-current"), "page");
  await main.getByRole("region", { name: "مجموعهٔ منتخب" }).getByRole("link", { name: "مشاهده مجموعه", exact: true }).click();
  await waitForTitle("مجموعه طبیعت");
  assert.equal(await role("link", "مجموعه‌ها", header).getAttribute("aria-current"), "location");
  const collectionProducts = page.locator("#collection-products");
  const lookbook = page.locator("#collection-lookbook");
  assert.equal(await collectionProducts.locator(".product-card").count(), 4);
  assert.equal(await lookbook.locator("figure").count(), 3);
  assert.equal(await role("link", "مشاهده هودی جنگل", lookbook).first().getAttribute("href"), "/products/forest");
  await role("link", "مشاهده همه محصولات این مجموعه").click();
  await page.waitForURL("**/products?collection=nature");
  await main.locator(".product-card").first().waitFor();
  assert.ok(await main.locator(".product-card").count() > 4);
  await page.goBack();
  await waitForTitle("مجموعه طبیعت");
  await role("link", "جزئیات هودی جنگل", collectionProducts).click();
  await page.waitForURL("**/products/forest");
  await waitForTitle("هودی جنگل");
  await page.goBack();
  await waitForTitle("مجموعه طبیعت");

  const wishlist = role("button", /علاقه‌مندی: هودی جنگل/, collectionProducts);
  await wishlist.click();
  assert.equal(await wishlist.getAttribute("aria-pressed"), "true");
  await role("button", "مشاهده سریع هودی جنگل", collectionProducts).click();
  await dialog.waitFor();
  const size = role("radio", "M", dialog);
  await size.focus();
  await page.keyboard.press("Space");
  assert.equal(await size.isChecked(), true);
  await role("button", "افزودن به سبد خرید", dialog).click();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /^سبد خرید،/ }).click();
  await dialog.getByText("هودی جنگل", { exact: true }).first().waitFor();
  await page.keyboard.press("Escape");
  assert.equal(await (await go("/collections/missing-story")).status(), 404);
  await waitForTitle("مجموعه موردنظر پیدا نشد.");
  await shot("collection-not-found");

  await role("link", "مجله کایا", footer).click();
  await waitForTitle("مجله کایا");
  const featured = main.getByRole("region", { name: "مطلب منتخب" });
  await featured.getByRole("heading", { name: "چطور یک استایل مینیمال داشته باشیم؟", exact: true }).waitFor();
  await role("link", "استایل").click();
  await page.waitForURL("**/journal?category=style#journal-results");
  assert.equal(await main.locator("#journal-results article").count(), 2);
  assert.equal(await role("link", "استایل").getAttribute("aria-current"), "true");
  await page.goBack();
  await featured.waitFor();
  await page.goForward();
  await page.waitForURL("**/journal?category=style#journal-results");
  await page.reload();
  assert.equal(await role("link", "استایل").getAttribute("aria-current"), "true");
  await role("link", "همه مطالب").click();
  await page.waitForURL("**/journal#journal-results");
  await featured.waitFor();
  await page.getByRole("searchbox", { name: "جست‌وجوی مقاله" }).fill("هودي");
  await role("button", "جست‌وجو").click();
  await page.waitForURL(/\/journal\?q=/u);
  const title = "هودی؛ همراه روزهای سرد و مسیرهای طولانی";
  await main.getByRole("heading", { name: title, exact: true }).waitFor();
  assert.equal(await main.locator("#journal-results article").count(), 1);
  await page.getByRole("searchbox", { name: "جست‌وجوی مقاله" }).fill("نتیجه پیدا نمی‌شود ۷۴");
  await page.getByRole("searchbox", { name: "جست‌وجوی مقاله" }).press("Enter");
  await main.getByRole("heading", { name: "مطلبی پیدا نشد.", exact: true }).waitFor();
  await shot("journal-empty-state");
  await role("link", "مشاهده همه مطالب").click();
  await featured.getByRole("link", { name: "مطالعه مقاله", exact: true }).click();
  await waitForTitle("چطور یک استایل مینیمال داشته باشیم؟");
  const contents = main.getByRole("navigation", { name: "فهرست مطالب مقاله" });
  const chapter = role("link", "فرم لباس را در حرکت ببین", contents);
  await chapter.focus(); await page.keyboard.press("Enter");
  await page.waitForURL("**/journal/minimal-style-guide#section-fit");
  assert.equal(await page.evaluate(() => document.activeElement.id), "section-fit");
  await role("button", "کپی پیوند").click();
  await main.getByText("پیوند مقاله کپی شد.", { exact: true }).waitFor();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), base + "/journal/minimal-style-guide");
  await role("button", "اشتراک‌گذاری").click();
  assert.deepEqual(await page.evaluate(() => window.sharedArticle), { title: "چطور یک استایل مینیمال داشته باشیم؟", url: base + "/journal/minimal-style-guide" });
  assert.equal(await page.locator("#article-products .product-card").count(), 2);
  await main.getByRole("heading", { name: "مطالبی که شاید دوست داشته باشی", exact: true }).waitFor();
  assert.equal(await main.locator("section[aria-labelledby=related-articles] article").count(), 3);

  const newsletter = main.getByRole("region", { name: "داستان‌های تازه کایا رو از دست نده." });
  const email = newsletter.getByRole("textbox", { name: "نشانی ایمیل" });
  await email.fill("not-an-email");
  await role("button", "عضویت", newsletter).click();
  assert.equal(await email.getAttribute("aria-invalid"), "true");
  await email.fill("phase-eight@example.test");
  await role("button", "عضویت", newsletter).click();
  await newsletter.getByText("فرم نمایشی با موفقیت تکمیل شد.", { exact: true }).waitFor();
  assert.equal(await email.inputValue(), "");
  assert.doesNotMatch(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage, location.href])), /phase-eight@example\.test/u);
  await theme("light");
  await page.reload();
  assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
  await theme("dark");
  assert.equal(await (await go("/journal/missing-story")).status(), 404);
  await waitForTitle("این داستان در دسترس نیست.");
  await shot("article-not-found");

  for (const value of themes) {
    await page.setViewportSize(desktop);
    await theme(value);
    for (const [route, name] of Object.entries(routes)) {
      await page.setViewportSize(desktop);
      const response = await go(route);
      assert.equal(response.status(), 200);
      assert.equal(await main.locator("h1").count(), 1, route);
      assert.equal(await page.locator("html").getAttribute("dir"), "rtl");
      assert.equal(await page.locator("html").getAttribute("lang"), "fa");
      assert.equal(await page.locator('meta[name="robots"]').getAttribute("content"), "noindex, nofollow");
      await page.locator(`html[data-theme="${value}"]`).waitFor();
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        await noOverflow(`${name} ${value} ${width}px`);
      }
      await page.setViewportSize({ width: 844, height: 390 });
      await noOverflow(`${name} ${value} landscape`);
      await page.locator("body").evaluate((body) => { body.style.zoom = "1.25"; });
      await noOverflow(`${name} ${value} 125% zoom`);
      await page.locator("body").evaluate((body) => { body.style.zoom = ""; });

      if (value === "dark" || !name.endsWith("detail")) {
        const suffix = name.endsWith("detail") ? "" : `-${value}`;
        await page.setViewportSize(desktop);
        await shot(`${name}-desktop${suffix}`);
        if (name === "collection-detail") {
          await shot("collection-lookbook", lookbook);
          await shot("collection-product-grid", collectionProducts);
        }
        if (name === "article-detail") await shot("article-table-of-contents", main.locator("aside"));
        await page.setViewportSize(mobile);
        await page.evaluate(() => scrollTo(0, 0));
        await shot(`${name}-mobile${suffix}`);
      }
    }
  }

  await page.setViewportSize(mobile);
  await go("/journal/minimal-style-guide");
  await role("button", "باز کردن منو", header).focus();
  await page.keyboard.press("Enter");
  await dialog.waitFor();
  assert.equal(await role("link", "مجله", dialog).getAttribute("aria-current"), "location");
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => document.activeElement?.getAttribute("aria-label") === "باز کردن منو");
  await role("link", "مجموعه‌ها", footer).click();
  await waitForTitle("هر مجموعه، یک داستان.");

  const noScript = await browser.newPage({ javaScriptEnabled: false, viewport: mobile });
  noScript.setDefaultTimeout(7500);
  await noScript.goto(base + "/journal/hoodie-layering");
  await noScript.getByRole("heading", { name: title, exact: true }).waitFor();
  await noScript.locator("details > summary").click();
  await noScript.getByRole("link", { name: "فرم کلاه و لایهٔ بیرونی", exact: true }).click();
  await noScript.waitForURL("**/journal/hoodie-layering#section-outer-layer");
  await noScript.close();
  const crawler = await context.request.get(base + "/journal", { headers: { "User-Agent": "Twitterbot/1.0" } });
  assert.equal(crawler.status(), 200);
  assert.match(await crawler.text(), /چطور یک استایل مینیمال داشته باشیم؟/u);
  assert.deepEqual(faults, []);
  console.log("PASS Phase 08 editorial flows, 404 status, URL search and native article anchors, commerce, sharing, theme, and responsive checks");
} finally {
  await browser.close();
}
