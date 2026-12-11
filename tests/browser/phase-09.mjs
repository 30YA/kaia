import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.KAIA_PLAYWRIGHT_MODULE ?? "playwright-core");
const origin = process.env.KAIA_TEST_URL ?? "http://127.0.0.1:3000";
const output = path.join(process.cwd(), "artifacts/visual-qa/phase-09");
const desktop = { width: 1440, height: 960 };
const mobile = { width: 390, height: 844 };
const widths = [320, 360, 375, 390, 430, 640, 768, 1024, 1280, 1440, 1920];
const orderId = "00000000-0000-4000-8000-000000007104";
const sampleId = "00000000-0000-4000-8000-000000008501";
const browser = await chromium.launch({ executablePath: process.env.KAIA_CHROME, args: ["--disable-background-networking"] });
const page = await browser.newPage({ viewport: desktop, reducedMotion: "reduce" });
page.setDefaultTimeout(7500);
const faults = [];
const writes = [];
page.on("pageerror", (error) => faults.push(error.message));
page.on("console", (message) => {
  if (message.type() !== "error") return;
  if (message.location().url.endsWith("/missing-kaia-page") && message.text().includes("404")) return;
  faults.push(message.text());
});
page.on("request", (request) => {
  if (request.method() !== "GET" || new URL(request.url()).origin !== origin) writes.push(request.url());
});

const main = page.locator("main");
const header = page.getByRole("banner", { name: "سربرگ فروشگاه کایا" });
const footer = page.locator("footer");
const dialog = page.getByRole("dialog");
const go = (route) => page.goto(origin + route);
const role = (type, name, scope = main) => scope.getByRole(type, { name, exact: typeof name === "string" });
const title = (name) => main.getByRole("heading", { name, level: 1, exact: typeof name === "string" }).waitFor();
const click = (type, name, scope) => role(type, name, scope).click();
const field = (name) => main.locator(`[name="${name}"]`);

async function shot(name) {
  if (!process.env.KAIA_VISUAL_QA) return;
  await mkdir(output, { recursive: true });
  await page.evaluate(async () => {
    window.scrollTo({ top: 0, behavior: "instant" });
    await document.fonts.ready;
    for (const image of document.querySelectorAll("body img")) image.loading = "eager";
  });
  await page.waitForFunction(() => [...document.querySelectorAll("body img")]
    .filter((image) => image.getClientRects().length > 0)
    .every((image) => image.complete && image.naturalWidth > 0));
  await page.screenshot({ path: path.join(output, name + ".jpg"), quality: 85, animations: "disabled", fullPage: true });
}

async function noOverflow(label) {
  const size = await page.evaluate(() => ({
    actual: document.documentElement.scrollWidth,
    viewport: document.documentElement.clientWidth,
    heading: document.querySelector("main h1")?.getBoundingClientRect().toJSON(),
  }));
  assert.ok(size.actual <= size.viewport + 1, `${label}: page overflow ${size.actual - size.viewport}px`);
  if (size.heading) assert.ok(size.heading.left >= 0 && size.heading.right <= size.viewport + 1, `${label}: heading clipped`);
}

async function checkWidths(label) {
  for (const width of widths) {
    await page.setViewportSize({ width, height: 844 });
    await noOverflow(`${label} at ${width}`);
  }
  await page.setViewportSize({ width: 844, height: 390 });
  await noOverflow(`${label} landscape`);
  await page.setViewportSize(desktop);
}

async function theme(value) {
  await page.getByLabel("تم نمایش", { exact: true }).filter({ visible: true }).selectOption(value);
  await page.locator(`html[data-theme="${value}"]`).waitFor();
}

async function login(phone, target, register = false) {
  await page.getByLabel("شماره موبایل", { exact: true }).fill(phone);
  await click("button", "دریافت کد تأیید");
  await page.locator("#auth-otp").fill("123456");
  await click("button", "تأیید و ادامه");
  if (register) await click("button", "ساخت حساب کاربری");
  await page.waitForURL(origin + target);
}

async function logout() {
  const nav = page.getByRole("navigation", { name: "مسیرهای حساب کاربری" });
  await click("button", "خروج از حساب", nav);
  await click("button", "خروج از حساب", dialog);
  await page.waitForURL("**/auth?*");
}

try {
  await go("/");
  await click("link", "ارتباط با ما", header);
  await title("کنارتم، در هر مسیر.");
  await page.waitForFunction(() => document.querySelector("form fieldset")?.disabled === false);
  assert.equal(await page.locator("html").getAttribute("lang"), "fa");
  assert.equal(await page.locator("html").getAttribute("dir"), "rtl");
  await shot("contact-desktop-dark");
  await checkWidths("contact dark");
  await theme("light");
  await shot("contact-desktop-light");
  await checkWidths("contact light");
  await page.setViewportSize(mobile);
  await shot("contact-mobile-light");
  await page.getByRole("button", { name: "باز کردن منو" }).click();
  await click("link", "ارتباط با ما", dialog);
  await dialog.waitFor({ state: "hidden" });
  await page.getByRole("button", { name: "باز کردن منو" }).click();
  await click("button", "حالت تاریک", dialog);
  await page.keyboard.press("Escape");
  await page.locator("html[data-theme=dark]").waitFor();
  await shot("contact-mobile-dark");
  await click("button", "ثبت پیام آزمایشی");
  assert.equal(await field("name").evaluate((element) => document.activeElement === element), true);
  await main.getByRole("alert").filter({ hasText: "نام نمایشی را بین ۲ تا ۶۰ نویسه وارد کن." }).waitFor();
  await shot("contact-form-error");
  await field("name").fill("کاربر نمونهٔ فاز نهم");
  await field("channel").fill("phase-nine@example.test");
  await field("topic").selectOption("order");
  await field("order").fill("KA-۰۰۰۰۰۰۰۰۷۱۰۴");
  await field("message").fill("متن خصوصی آزمایشی فاز نهم");
  await field("message").evaluate((element) => { element.form.requestSubmit(); element.form.requestSubmit(); });
  await main.getByText("ثبت آزمایشی پیام با موفقیت انجام شد.", { exact: false }).waitFor();
  assert.equal(await main.getByRole("button", { name: "ثبت پیام آزمایشی" }).count(), 0);
  await shot("contact-form-success");
  await click("link", "مرکز پشتیبانی", footer);
  await title("چطور می‌تونیم کمکت کنیم؟");
  await shot("support-mobile");
  await checkWidths("support");
  await shot("support-desktop");
  await field("q").fill("انتخاب سايز");
  await field("q").press("Enter");
  await page.waitForURL("**/faq?q=*");
  await main.locator("#choose-size").waitFor();
  await main.locator("#choose-size summary").focus();
  await page.keyboard.press("Enter");
  await main.locator("#choose-size[open]").waitFor();
  assert.equal(await main.locator("#choose-size").getAttribute("open"), "");
  await page.keyboard.press("Enter");
  await main.locator("#choose-size[open]").waitFor({ state: "detached" });
  await go("/faq#free-shipping");
  await main.locator("#free-shipping[open]").waitFor();
  assert.equal(await page.evaluate(() => document.activeElement?.parentElement?.id), "free-shipping");
  await shot("faq-expanded");
  await go("/faq");
  await main.locator("#track-order").waitFor();
  await shot("faq-desktop");
  await checkWidths("FAQ");
  await page.setViewportSize(mobile);
  await shot("faq-mobile");
  await click("link", "ارسال و تحویل", main.getByRole("navigation", { name: "دسته‌بندی سوالات" }));
  await page.waitForURL("**/faq?category=shipping");
  await role("heading", "۴ پاسخ").waitFor();
  await page.goBack();
  await role("heading", "۲۲ پاسخ").waitFor();
  await page.goForward();
  await role("heading", "۴ پاسخ").waitFor();
  await field("q").fill("بدون‌نتیجهٔموردانتظار");
  await field("q").press("Enter");
  await role("heading", "پاسخ موردنظرت پیدا نشد.").waitFor();
  await shot("faq-empty-search");
  await click("link", "پاک کردن فیلترها");
  await role("heading", "۲۲ پاسخ").waitFor();

  for (const [route, heading, name] of [
    ["/size-guide", "سایز مناسب خودت رو پیدا کن.", "size-guide"],
    ["/shipping", "ارسال و تحویل سفارش", "shipping"],
    ["/returns", "بازگشت و تعویض کالا", "returns"],
    ["/privacy", "حریم خصوصی", "privacy"],
    ["/terms", "شرایط استفاده", "terms"],
  ]) {
    await go(route);
    await title(heading);
    if (route === "/size-guide") {
      await role("table", "اندازه‌های لباس به سانتی‌متر").waitFor();
      await click("link", "هودی‌ها");
      await role("heading", "اندازه‌های نمونهٔ هودی‌ها").waitFor();
      assert.match(await main.locator("tbody").innerText(), /۵۴/);
    }
    await checkWidths(route);
    await shot(route === "/size-guide" ? "size-guide-desktop" : name);
    if (route === "/size-guide") {
      await page.setViewportSize(mobile);
      await shot("size-guide-mobile");
      await page.setViewportSize(desktop);
    }
  }

  await go("/account/support");
  await page.waitForURL("**/auth?returnTo=%2Faccount%2Fsupport");
  await login("09000000001", "/account/support");
  await title("درخواست‌های پشتیبانی من");
  assert.equal(await page.locator("meta[name=robots]").first().getAttribute("content"), "noindex, nofollow");
  await role("heading", "راهنمای انتخاب سایز هودی").waitFor();
  await shot("account-support-desktop");
  await checkWidths("account support");
  await page.setViewportSize(mobile);
  await shot("account-support-mobile");
  await page.setViewportSize(desktop);
  await click("link", "مشاهده درخواست");
  await title("راهنمای انتخاب سایز هودی");
  await main.getByText("پشتیبانی آزمایشی کایا", { exact: true }).waitFor();
  await shot("ticket-sample-response");
  await go(`/account/orders/${orderId}`);
  await click("link", "ثبت درخواست پشتیبانی");
  await title("ثبت درخواست پشتیبانی");
  await field("orderId").waitFor();
  assert.equal(await field("orderId").inputValue(), orderId);
  assert.equal(await field("category").inputValue(), "order");
  await click("button", "ثبت درخواست آزمایشی");
  assert.equal(await page.evaluate(() => document.activeElement?.id), "subject");
  await field("subject").fill("سفارش نمونهٔ فاز نهم");
  await field("description").fill("گفتگوی خصوصی آزمایشی فاز نهم");
  await shot("new-ticket-form");
  await checkWidths("ticket form");
  await field("description").evaluate((element) => { element.form.requestSubmit(); element.form.requestSubmit(); });
  await title("سفارش نمونهٔ فاز نهم");
  const ticketPath = new URL(page.url()).pathname;
  assert.match(ticketPath, /^\/account\/support\/[\da-f-]{36}$/);
  assert.match(await main.innerText(), /گفتگوی خصوصی آزمایشی فاز نهم/);
  assert.equal(await role("link", /KA-/).getAttribute("href"), `/account/orders/${orderId}`);
  await shot("ticket-detail");
  await checkWidths("ticket detail");
  await click("button", "ثبت پیام آزمایشی");
  await main.getByRole("alert").filter({ hasText: "متن پیام را بین ۱ تا ۲۰۰۰ نویسه وارد کن." }).waitFor();
  await field("reply").fill("<b>پیام تازهٔ آزمایشی</b>");
  await click("button", "ثبت پیام آزمایشی");
  await main.getByText("<b>پیام تازهٔ آزمایشی</b>", { exact: true }).waitFor();
  await shot("ticket-conversation");
  await click("button", "بستن درخواست");
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => document.activeElement?.textContent?.trim() === "بستن درخواست");
  await click("button", "بستن درخواست");
  await click("button", "تأیید بستن درخواست", dialog);
  await main.getByText("گفتگو بسته شده است.", { exact: true }).waitFor();
  assert.equal(await field("reply").count(), 0);
  await shot("ticket-closed");
  const accountNav = page.getByRole("navigation", { name: "مسیرهای حساب کاربری" });
  await click("link", /اطلاع‌رسانی‌ها/, accountNav);
  await title("اطلاع‌رسانی‌ها");
  const closedNotice = main.locator("li").filter({ has: page.getByRole("heading", { name: "درخواست آزمایشی بسته شد", exact: true }) });
  await click("link", "مشاهده درخواست مرتبط", closedNotice);
  await title("سفارش نمونهٔ فاز نهم");
  await click("link", "بازگشت به درخواست‌ها");
  await role("heading", "سفارش نمونهٔ فاز نهم").waitFor();
  await main.getByLabel("وضعیت درخواست").selectOption("closed");
  assert.equal(await role("heading", "راهنمای انتخاب سایز هودی").count(), 0);
  assert.equal(await role("heading", "سفارش نمونهٔ فاز نهم").count(), 1);
  assert.doesNotMatch(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage])), /phase-nine@example.test|خصوصی آزمایشی فاز نهم|سفارش نمونهٔ فاز نهم|پیام تازهٔ آزمایشی/);

  await logout();
  await login("09000000001", "/account/support");
  await title("درخواست‌های پشتیبانی من");
  assert.equal(await role("heading", "سفارش نمونهٔ فاز نهم").count(), 0);
  await go(ticketPath);
  await role("heading", "درخواست موردنظر در دسترس نیست.").waitFor();
  await go("/account/support");
  await title("درخواست‌های پشتیبانی من");
  await theme("light");
  await checkWidths("account support light");
  await theme("dark");
  await logout();
  await login("09000000002", "/account/support", true);
  await role("heading", "هنوز درخواست پشتیبانی ثبت نکردی.").waitFor();
  await shot("empty-tickets");
  await go(`/account/support/${sampleId}`);
  await role("heading", "درخواست موردنظر در دسترس نیست.").waitFor();
  await go(`/account/support/new?orderId=${orderId}`);
  await title("ثبت درخواست پشتیبانی");
  await main.getByText("سفارش پیوندشده در دسترس نیست.", { exact: false }).waitFor();
  assert.equal(await field("orderId").locator(`option[value="${orderId}"]`).count(), 0);
  await field("category").selectOption("returns");
  await field("subject").fill("نمونه");
  await field("description").fill("درخواست نمونه");
  await click("button", "ثبت درخواست آزمایشی");
  await main.getByRole("alert").filter({ hasText: "برای این دسته یک سفارش انتخاب کن." }).waitFor();

  const notFound = await go("/missing-kaia-page");
  assert.equal(notFound.status(), 404);
  await title("انگار از مسیر خارج شدی.");
  await shot("not-found-desktop");
  await checkWidths("not found");
  await page.setViewportSize(mobile);
  await shot("not-found-mobile");
  await click("link", "مشاهده محصولات");
  await page.waitForURL("**/products");
  await go("/missing-kaia-page");
  await click("link", "بازگشت به خانه");
  await page.waitForURL(origin + "/");

  await page.setViewportSize(desktop);
  await theme("light");
  for (const route of ["/support", "/faq", "/size-guide", "/shipping", "/returns", "/terms", "/privacy"]) {
    await go(route);
    await main.getByRole("heading", { level: 1 }).waitFor();
    await checkWidths(`${route} light`);
  }

  const touch = await browser.newContext({ viewport: mobile, isMobile: true, hasTouch: true });
  const touchPage = await touch.newPage();
  await touchPage.goto(origin + "/support");
  await touchPage.getByRole("button", { name: "باز کردن منو" }).tap();
  await touchPage.getByRole("dialog").getByRole("link", { name: "ارتباط با ما" }).tap();
  await touchPage.getByLabel("نام نمایشی آزمایشی", { exact: true }).tap();
  assert.equal(await touchPage.evaluate(() => document.activeElement?.id), "name");
  await touchPage.evaluate(() => { document.documentElement.style.zoom = "1.25"; });
  assert.equal(await touchPage.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), true);
  await touch.close();

  assert.deepEqual(writes, [], "support workflows should create no write or external requests");
  assert.deepEqual(faults, [], "browser console and hydration should stay clean");
  console.log("Phase 09 browser flows and responsive checks passed.");
} finally {
  await browser.close();
}
