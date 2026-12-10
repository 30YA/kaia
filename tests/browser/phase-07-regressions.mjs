import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const loadPlaywright = createRequire(import.meta.url);
const { chromium } = loadPlaywright(process.env.KAIA_PLAYWRIGHT_MODULE ?? 'playwright-core');

const base = process.env.KAIA_TEST_URL ?? 'http://127.0.0.1:3000';
(async () => {
  const browser = await chromium.launch({executablePath:process.env.KAIA_CHROME});
  const page = await browser.newPage({viewport:{width:1440,height:850}});
  const failures = [];
  page.on('pageerror', error => failures.push({url:page.url(),message:error.message}));
  const visit = value => page.goto(base + value, {waitUntil:'domcontentloaded'});
  const dialog = () => page.getByRole('dialog');
  const button = (name, scope = page) => scope.getByRole('button',{name,exact:typeof name === 'string'});
  const checkOverflow = async description => {
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), description);
  };
  try {
    await visit('/');
    assert.ok(await page.getByRole('heading', {level:1}).isVisible());
    await button('جست‌وجوی محصولات').click();
    await dialog().getByRole('searchbox').fill('جنگل');
    await dialog().getByRole('link',{name:/هودی جنگل/}).waitFor();
    await dialog().getByRole('searchbox').press('Enter');
    await page.waitForURL(/products\?q=/);
    await page.locator('main article.product-card:visible').first().waitFor();
    assert.equal(await page.locator('main article.product-card:visible').count(),1);
    await visit('/products?category=hoodies');
    await page.locator('main article.product-card:visible').first().waitFor();
    assert.equal(await page.locator('main article.product-card:visible').count(),4);
    await page.getByLabel('مرتب‌سازی').selectOption('price-asc');
    await page.waitForURL(/sort=price-asc/);
    await page.locator('main article.product-card:visible').first().getByRole('heading',{name:'هودی کوهستان'}).waitFor();
    await button('مشاهده سریع هودی جنگل').click();
    await dialog().getByRole('radio',{name:'M',exact:true}).focus();
    await page.keyboard.press('Space');
    await button('افزودن به سبد خرید',dialog()).click();
    await page.keyboard.press('Escape');
    await visit('/products/forest');
    await button('مشاهدهٔ تصویر بزرگ').click();
    await dialog().waitFor();
    await page.keyboard.press('Escape');
    await page.locator('main').getByRole('button',{name:/علاقه‌مندی: هودی جنگل/}).first().click();
    await button(/^سبد خرید،/).click();
    await dialog().getByText('هودی جنگل',{exact:true}).first().waitFor();
    await dialog().getByRole('link',{name:'مشاهده سبد خرید'}).click();
    await page.getByLabel('کد تخفیف',{exact:true}).fill('EXPIRED-CODE');
    await button('اعمال').click();
    assert.equal(await page.getByLabel('کد تخفیف',{exact:true}).getAttribute('aria-invalid'),'true');
    await visit('/account/wishlist');
    await page.waitForURL('**/auth?*');
    await page.locator('#auth-phone').fill('09000000001'); await button('دریافت کد تأیید').click();
    await page.locator('#auth-otp').fill('123456'); await button('تأیید و ادامه').click();
    await page.waitForURL('**/account/wishlist');
    await button('مشاهده سریع هودی جنگل').click();
    await dialog().getByRole('radio',{name:'L',exact:true}).focus(); await page.keyboard.press('Space');
    await button('افزودن به سبد خرید',dialog()).click(); await page.keyboard.press('Escape');
    const orderId = '00000000-0000-4000-8000-000000007104';
    const routes = {
      '/account': 'آخرین سفارش فعال',
      '/account/orders': 'سفارش‌های من',
      [`/account/orders/${orderId}`]: 'پیگیری سفارش آزمایشی',
      '/account/wishlist':'علاقه‌مندی‌های من',
      '/account/addresses':'آدرس‌های من',
      '/account/profile':'اطلاعات حساب',
      '/account/reviews':'نظرات من',
      '/account/notifications':'اطلاع‌رسانی‌ها',
      '/account/settings':'تنظیمات حساب',
    };
    for (const theme of ['dark','light']) {
      await page.evaluate(theme => localStorage.setItem('kaia-theme',theme), theme);
      for (const [route, heading] of Object.entries(routes)) {
        await visit(route);
        await page.locator(`html[data-theme=${theme}]`).waitFor();
        await page.getByRole('heading',{name:heading,exact:true}).first().waitFor();
        for (const viewport of [{width:320,height:570},{width:768,height:460},{width:1024,height:540},{width:1440,height:900}]) {
          await page.setViewportSize(viewport);
          await checkOverflow(`${route} ${theme} ${viewport.width}`);
        }
      }
    }
    assert.deepEqual(failures,[]);
    console.log('PASS storefront regression and all 9 account routes at 4 viewport sizes in both themes');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
