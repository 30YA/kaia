import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const playwright = require(process.env.KAIA_PLAYWRIGHT_MODULE ?? "playwright-core");
const origin = process.env.KAIA_TEST_URL ?? "http://127.0.0.1:3000";
assert.ok(["localhost", "127.0.0.1"].includes(new URL(origin).hostname));
const engine = process.env.KAIA_BROWSER ?? "chromium";
const executablePath = process.env.KAIA_BROWSER_EXECUTABLE ?? (engine === "chromium" ? process.env.KAIA_CHROME : undefined);
const browser = await playwright[engine].launch({ executablePath });
const viewport = { width: 390, height: 844 };
const context = await browser.newContext({ viewport, hasTouch: true, reducedMotion: "reduce" });
const page = await context.newPage();
page.setDefaultTimeout(10_000);
const faults = [];
page.on("pageerror", (error) => faults.push(error.message));
const button = (name, scope = page) => scope.getByRole("button", { name, exact: true });
const heading = (name) => page.getByRole("heading", { name, exact: true }).waitFor();
const field = (name) => page.locator(`[name="${name}"]`);
const modal = () => page.getByRole("dialog");
const records = () => page.evaluate(() => JSON.parse(localStorage.getItem("kaia-mock-checkout") ?? '{"records":[]}').records);
const cart = () => page.evaluate(() => JSON.parse(localStorage.getItem("kaia-cart")).state);
const submitReview = () => button("ثبت سفارش و پرداخت آزمایشی");
const choosePayment = () => field("payment").check();
const output = process.env.KAIA_AUDIT_OUTPUT ?? "artifacts/visual-qa/phase-10";

async function shot(name) {
  if (process.env.KAIA_AUDIT_SHOTS !== "1") return;
  await mkdir(path.join(output, "regressions"), { recursive: true });
  await page.screenshot({path: path.join(output, "regressions", name + ".jpg"), quality: 82});
}

async function review() {
  await button("ادامه و بررسی سفارش").click();
  try {
    await heading("بررسی و پرداخت سفارش");
  } catch (error) {
    throw new Error(`Review did not open at ${new URL(page.url()).pathname + new URL(page.url()).search}. Invalid fixture fields: ${await page.locator('[aria-invalid="true"]').evaluateAll((fields) => fields.map((field) => field.getAttribute("name")).join(", "))}`, { cause: error });
  }
  await choosePayment();
}

try {
  await page.goto(origin);
  await page.evaluate(() => {
    localStorage.setItem("kaia-cart", "{");
    localStorage.setItem("kaia-wishlist", '{"version":0,"state":{"ids":42}}');
  });
  await page.reload();
  await button("باز کردن منو").click();
  await modal().getByRole("link", { name: "محصولات", exact: true }).click();
  await page.waitForURL("**/products");
  const filters = page.getByRole("button", { name: /فیلتر/ }).filter({ visible: true }).first();
  await filters.click();
  await modal().waitFor();
  await page.keyboard.press("Escape");
  await page.locator('main a[href="/products/moonrise"]').first().click();
  await page.waitForURL("**/products/moonrise");
  await page.getByRole("heading", { name: "تیشرت طلوع ماه", exact: true, level: 1 }).waitFor();
  await page.getByRole("button", { name: /علاقه‌مندی: تیشرت طلوع ماه/ }).filter({ visible: true }).first().click();
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem("kaia-wishlist")).state.ids), ["moonrise"]);
  await page.locator("main").getByRole("radio", { name: "M", exact: true }).focus();
  await page.keyboard.press("Space");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByRole("complementary", { name: "خرید سریع" }).getByRole("button", { name: /افزودن به سبد/ }).click();
  await modal().getByRole("link", { name: "مشاهده سبد خرید" }).click();
  await page.waitForURL("**/cart");
  await page.getByRole("button", { name: /^افزایش تعداد/ }).click();
  await page.getByLabel("کد تخفیف", { exact: true }).fill("KAIA10");
  await button("اعمال").click();
  assert.equal((await cart()).items[0].quantity, 2);
  assert.equal((await cart()).couponCode, "KAIA10");
  await page.locator('a[href="/checkout"]:visible').click();
  await heading("اطلاعات و روش ارسال");
  await button("ادامه و بررسی سفارش").click();
  assert.equal(await field("firstName").getAttribute("aria-invalid"), "true");
  await page.waitForFunction(() => document.activeElement?.getAttribute("name") === "firstName");
  for (const [name, value] of Object.entries({
    firstName: "مهمان", lastName: "آزمایشی", phoneNumber: "۰۹۰۰۰۰۰۰۰۰۱",
    email: "kaia-phase-ten@example.test", addressLine: "نشانی کاملاً ساختگی",
    postalCode: "۱۲۳۴۵۶۷۸۹۰", buildingNumber: "۱۸",
  })) await field(name).fill(value);
  await field("provinceId").selectOption("tehran");
  await field("cityId").selectOption("tehran");
  await page.locator('input[value="standard"]').check();
  await review();

  const otherTab = await context.newPage();
  await otherTab.goto(origin + "/cart");
  await otherTab.getByRole("button", { name: /^کاهش تعداد/ }).click();
  await page.getByText("سبد خرید یا مبلغ سفارش تغییر کرده است. مبلغ و کالاها را دوباره بررسی کنید.", { exact: true }).waitFor();
  assert.equal(await submitReview().isDisabled(), true);
  await otherTab.close();
  await button("بازگشت به اطلاعات ارسال").click();
  await review();
  await shot("review");
  await submitReview().click();
  await button("شبیه‌سازی پرداخت ناموفق", modal()).click();
  await heading("پرداخت آزمایشی ناموفق بود.");
  await shot("payment-failed");
  assert.equal((await cart()).items[0].quantity, 1);
  assert.equal((await records()).filter(({ order }) => order).length, 0);

  await page.getByRole("link", { name: "تلاش دوباره", exact: true }).click();
  await heading("بررسی و پرداخت سفارش");
  await submitReview().click();
  await button("شبیه‌سازی پرداخت موفق", modal()).dblclick();
  await heading("سفارش آزمایشی شما با موفقیت ثبت شد.");
  await shot("payment-success");
  assert.deepEqual((await cart()).items, []);
  await page.reload();
  await heading("سفارش آزمایشی شما با موفقیت ثبت شد.");
  assert.equal((await records()).filter(({ order }) => order).length, 1);
  assert.equal((await records()).find(({ order }) => order).order.userId, undefined);
  const saved = await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]));
  assert.doesNotMatch(saved, /kaia-phase-ten@example.test|نشانی کاملاً ساختگی/);
  assert.deepEqual(faults, []);
  console.log(`PASS ${engine} mobile guest checkout, stale review, retry, receipt reload, cart recovery and wishlist recovery`);
} finally {
  await browser.close();
}
