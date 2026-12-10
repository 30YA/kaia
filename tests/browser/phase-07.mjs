import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { mkdir } from 'node:fs/promises';

const loadPlaywright = createRequire(import.meta.url);
const { chromium } = loadPlaywright(process.env.KAIA_PLAYWRIGHT_MODULE ?? 'playwright-core');

const url = process.env.KAIA_TEST_URL ?? 'http://127.0.0.1:3000';
const orders = n => '/account/orders/00000000-0000-4000-8000-00000000' + n;
const output = path.join(process.cwd(), 'artifacts/visual-qa/phase-07');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.KAIA_CHROME, args: ['--disable-background-networking'] });
  const errors = [];
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.setDefaultTimeout(7500);
  page.on('pageerror', error => errors.push({ url: page.url(), message: error.message, stack: error.stack }));
  page.on('console', message => { if (message.type() === 'error') errors.push({ url: page.url(), message: message.text(), location: message.location() }); });
  const go = target => page.goto(url + target);
  const click = (role, name, scope = page) => scope.getByRole(role, { name, exact: true }).click();
  const heading = name => page.getByRole('heading', { name, exact: typeof name === 'string' }).first().waitFor();
  const dialog = () => page.getByRole('dialog').last();
  const input = name => page.locator(`[name="${name}"]`);
  async function shot(name, locator) {
    if (!process.env.KAIA_VISUAL_QA) return;
    await mkdir(output, { recursive: true });
    await page.evaluate(async () => { await document.fonts.ready; await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))); });
    if (locator) await locator.screenshot({path: path.join(output, name + '.jpg'), quality: 84, animations: 'disabled'});
    else await page.screenshot({path: path.join(output, name + '.jpg'), fullPage: !['overview-tablet','overview-mobile-dark','overview-mobile-light','order-detail-mobile','address-editor-mobile','mobile-navigation'].includes(name), quality: 84, animations: 'disabled'});
  }
  async function noOverflow() {
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(overflow <= 1, `horizontal overflow at ${await page.url()}: ${overflow}`);
  }
  async function verifyEmailNotStored() {
    const data = await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]));
    assert.doesNotMatch(data, /phase-seven@example.test|نشانی ساختگی مخصوص|نظر آزمایشی مرورگر|همراه قله/);
  }
  async function login(phone, target, register = false) {
    await page.getByLabel('شماره موبایل', {exact:true}).fill(phone);
    await click('button', 'دریافت کد تأیید');
    await page.locator('#auth-otp').fill('123456');
    await click('button', 'تأیید و ادامه');
    if (register) await click('button', 'ساخت حساب کاربری');
    await page.waitForURL(url + target);
  }
  async function logout() {
    await go('/account/settings');
    await heading('تنظیمات حساب');
    await click('button', 'خروج از حساب', page.locator('main section').filter({ hasText: 'نشست آزمایشی' }));
    await click('button', 'خروج از حساب', dialog());
    await page.waitForURL('**/auth?*');
  }
  async function fillAddress(label) {
    const fields = {label, firstName:'نام آزمایشی', lastName:'گیرنده نمونه', addressLine:'نشانی ساختگی مخصوص', postalCode:'0000000011', buildingNumber:'18', unitNumber:'2'};
    for (const [field, value] of Object.entries(fields)) await input(field).fill(value);
    await input('provinceId').selectOption('alborz');
    await input('cityId').selectOption('karaj');
  }
  async function payment() {
    await click('button', 'ادامه و بررسی سفارش');
    await heading('بررسی و پرداخت سفارش');
    await page.locator('input[name=payment]').check();
    await click('button', 'ثبت سفارش و پرداخت آزمایشی');
    await click('button', 'شبیه‌سازی پرداخت موفق', dialog());
    await heading('سفارش آزمایشی شما با موفقیت ثبت شد.');
  }
  try {
    await go('/account');
    await page.waitForURL('**/auth?returnTo=%2Faccount');
    await login('09000000001','/account');
    await heading(/سلام،/);
    await heading('آخرین سفارش فعال');
    assert.match(await page.locator('main').innerText(), /KA-000000007104/);
    assert.equal(await page.locator('meta[name=robots]').first().getAttribute('content'), 'noindex, nofollow');
    await shot('overview-desktop-dark');
    await shot('desktop-sidebar', page.locator('main aside').first());
    for (const width of [320,360,375,390,430,640,768,1024,1280,1440,1920]) {
      await page.setViewportSize({width,height:900});
      await noOverflow();
      if (width === 390) {
        await shot('overview-mobile-dark');
        const trigger = page.getByRole('button',{name:'منوی حساب',exact:true});
        await trigger.focus(); await page.keyboard.press('Enter');
        await dialog().waitFor();
        await shot('mobile-navigation');
        await page.keyboard.press('Escape');
        await page.waitForFunction(() => document.activeElement?.textContent?.trim() === 'منوی حساب');
      }
      if (width === 768) await shot('overview-tablet');
    }
    await page.setViewportSize({width:1440,height:1000});
    await go('/account/settings');
    const theme = page.getByLabel('تم نمایش',{exact:true}).last();
    await theme.selectOption('system');
    assert.equal(await page.evaluate(() => localStorage.getItem('kaia-theme')), 'system');
    const orderNotices = page.getByLabel('اعلان‌های سفارش در سایت');
    await orderNotices.uncheck();
    await page.reload();
    await heading('تنظیمات حساب');
    await page.waitForFunction(() => document.querySelector('main input[type=checkbox]')?.checked === false);
    await orderNotices.check();
    await theme.selectOption('light');
    await page.locator('html[data-theme=light]').waitFor();
    await shot('settings');
    await go('/account'); await heading('آخرین سفارش فعال'); await shot('overview-desktop-light');
    await page.setViewportSize({width:390,height:844}); await noOverflow(); await shot('overview-mobile-light');
    await go('/account/orders'); await heading('سفارش‌های من'); await shot('orders-mobile');
    await click('button','منوی حساب'); await click('link','آدرس‌های من', dialog()); await heading('آدرس‌های من');
    await click('button','افزودن آدرس جدید'); await fillAddress('نشانی کار'); await shot('address-editor-mobile');
    await page.keyboard.press('Escape');
    assert.equal(await page.getByText('نشانی کار',{exact:true}).count(), 0);
    await page.setViewportSize({width:1440,height:1000});
    await click('button','افزودن آدرس جدید'); await fillAddress('نشانی کار'); await shot('address-editor-desktop');
    await dialog().getByLabel('آدرس پیش‌فرض').check();
    await click('button','ذخیره آدرس', dialog()); await heading('نشانی کار');
    assert.match(await page.locator('article').filter({hasText:'نشانی کار'}).innerText(), /پیش‌فرض/);
    const card = page.locator('article').filter({hasText:'نشانی کار'});
    await click('button','ویرایش',card); await input('label').fill('نشانی دوم'); await click('button','ذخیره آدرس',dialog()); await heading('نشانی دوم');
    await shot('addresses');
    await click('button','انتخاب پیش‌فرض',page.locator('article').filter({hasText:'خانهٔ نمونه'}));
    assert.match(await page.locator('article').filter({hasText:'خانهٔ نمونه'}).innerText(), /پیش‌فرض/);

    // Keep the address and profile edits in memory via App Router navigation.
    await click('link','اطلاعات حساب',page.getByRole('navigation',{name:'مسیرهای حساب کاربری'}));
    await heading('اطلاعات حساب');
    await input('displayName').fill('همراه قله');
    await click('button','ذخیره تغییرها');
    await page.getByText('نام نمایشی ذخیره شد.',{exact:true}).waitFor();
    await click('button','حساب کاربری',page.locator('header').first());
    await page.locator('#auth-account-dropdown').getByText('همراه قله',{exact:true}).waitFor();
    await page.keyboard.press('Escape');
    await shot('profile');
    await click('link','پیشخوان',page.getByRole('navigation',{name:'مسیرهای حساب کاربری'}));
    await heading('سلام، همراه قله');
    await click('link','مشاهده جزئیات و پیگیری'); await heading('پیگیری سفارش آزمایشی');
    assert.equal(await page.locator('#tracking [aria-current=step]:visible').textContent().then(x=>x.includes('آماده‌سازی')), true);
    await shot('order-detail-desktop'); await shot('tracking',page.locator('#tracking'));
    await page.setViewportSize({width:390,height:844}); await noOverflow(); await shot('order-detail-mobile');
    await page.setViewportSize({width:1440,height:1000});
    await click('link','بازگشت به سفارش‌ها'); await heading('سفارش‌های من'); await shot('orders-desktop');
    await click('link','تحویل داده شده',page.getByRole('navigation',{name:'فیلتر وضعیت سفارش'}));
    await page.waitForURL('**/account/orders?status=delivered');
    assert.equal(await page.locator('main ul li:visible').count(),1);
    await page.goBack(); await page.waitForURL('**/account/orders');
    await page.goForward(); await page.waitForURL('**/account/orders?status=delivered');
    await click('link','مشاهده جزئیات',page.locator('main'));
    await click('button','خرید دوباره'); await dialog().getByText('موجودی برای این تعداد یا گونه کافی نیست.',{exact:true}).waitFor();
    assert.match(await dialog().innerText(),/۸۶۰[٬،,]۰۰۰ تومان/);
    await click('button','تأیید و افزودن به سبد',dialog());
    await page.getByText('کالاهای قابل خرید به سبد اضافه شدند.',{exact:false}).first().waitFor();
    await click('link','نظرات من',page.getByRole('navigation',{name:'مسیرهای حساب کاربری'}));
    await heading('نظرات من'); assert.equal(await page.getByRole('button',{name:'ثبت نظر',exact:true}).count(),2);
    await page.getByRole('button',{name:'ثبت نظر',exact:true}).first().click();
    const rating = dialog().getByRole('radio',{name:'۴ از ۵'});
    await rating.focus(); await page.keyboard.press('Space'); assert.equal(await rating.isChecked(),true);
    await input('review').fill('نظر آزمایشی مرورگر برای تیشرت');
    await click('button','ذخیره نظر',dialog());
    await page.getByText('نظر آزمایشی مرورگر برای تیشرت',{exact:true}).waitFor();
    assert.equal(await page.getByRole('button',{name:'ثبت نظر',exact:true}).count(),1);
    await shot('reviews');
    await page.getByRole('navigation',{name:'مسیرهای حساب کاربری'}).locator('a[href="/account/notifications"]').click();
    await heading('اطلاع‌رسانی‌ها');
    const before = await page.locator('main header [role=status]:visible').innerText();
    await page.getByRole('button',{name:'علامت‌گذاری به‌عنوان خوانده‌شده'}).first().click();
    assert.notEqual(await page.locator('main header [role=status]:visible').innerText(),before);
    await shot('notifications');
    await click('button','خواندن همه');
    assert.equal(await page.locator('main header [role=status]:visible').innerText(),'۰ خوانده‌نشده');
    await click('button','خوانده‌نشده‌ها'); await heading('در حال حاضر اطلاع‌رسانی جدیدی نداری.');

    // Navigate to checkout while keeping session-resident address edits.
    await page.locator('header').first().getByRole('button',{name:/^سبد خرید/}).click();
    await click('link','مشاهده سبد خرید',dialog());
    await page.waitForURL('**/cart');
    await page.locator('a[href="/checkout"]').first().click();
    await heading('اطلاعات و روش ارسال');
    await page.getByLabel('انتخاب آدرس ذخیره‌شده').selectOption('sample-home');
    assert.equal(await input('cityId').inputValue(),'tehran');
    await page.locator('input[value=tehran-special]').check();
    const alternate = await page.getByLabel('انتخاب آدرس ذخیره‌شده').locator('option').filter({hasText:'نشانی دوم'}).getAttribute('value').catch(()=>undefined);
    assert.ok(alternate, 'custom address should survive client navigation');
    await page.getByLabel('انتخاب آدرس ذخیره‌شده').selectOption(alternate);
    assert.equal(await input('cityId').inputValue(),'karaj');
    assert.equal(await page.locator('input[value=tehran-special]').count(),0);
    await input('email').fill('phase-seven@example.test');
    await page.locator('input[value=standard]').check();
    await payment();
    const receiptLink = page.getByRole('link',{name:'مشاهده و پیگیری سفارش'});
    const receipt = await receiptLink.getAttribute('href');
    await receiptLink.click(); await heading('پیگیری سفارش آزمایشی');
    await verifyEmailNotStored();
    await click('link','آدرس‌های من',page.getByRole('navigation',{name:'مسیرهای حساب کاربری'}));
    await heading('نشانی دوم');
    await click('button','حذف',page.locator('article').filter({hasText:'نشانی دوم'}));
    await click('button','حذف آدرس',dialog());
    await page.getByText('آدرس آزمایشی حذف شد.',{exact:true}).waitFor();
    assert.equal(await page.getByRole('heading',{name:'نشانی دوم'}).count(),0);
    await page.waitForFunction(() => document.activeElement?.textContent?.trim() === 'افزودن آدرس جدید');
    await go(orders(7100)); await heading('پیگیری سفارش آزمایشی'); await shot('cancelled-order');
    await go('/account/orders/invalid'); await heading('سفارش موردنظر در دسترس نیست.');

    await go('/products/orbit');
    await page.getByRole('button',{name:/علاقه‌مندی: تیشرت مدار/}).first().click();
    await go('/account/wishlist'); await heading('علاقه‌مندی‌های من'); await heading('تیشرت مدار'); await shot('wishlist');
    await page.getByRole('button',{name:'علاقه‌مندی: تیشرت مدار'}).click(); await heading('هنوز محصولی به علاقه‌مندی‌هات اضافه نکردی.'); await shot('empty-wishlist');
    await go('/products/orbit');
    await page.getByRole('button',{name:/علاقه‌مندی: تیشرت مدار/}).first().click();
    await go(orders(7101)); await click('button','خرید دوباره'); await click('button','تأیید و افزودن به سبد',dialog());
    await logout();
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('kaia-wishlist')).state.ids.includes('orbit')),true);
    assert.ok(await page.evaluate(()=>JSON.parse(localStorage.getItem('kaia-cart')).state.items.length));
    await go(receipt);
    await page.waitForURL('**/auth?*');
    await login('09000000002',receipt,true);
    await heading('سفارش موردنظر در دسترس نیست.');
    await go('/account/orders'); await heading('هنوز سفارشی ثبت نکردی.'); await shot('empty-orders');
    await go('/account/addresses'); await heading('هنوز آدرسی اضافه نکردی.'); await shot('empty-addresses');
    await go('/account/reviews'); await heading('نظرات من');
    assert.equal(await page.getByRole('button',{name:'ثبت نظر', exact:true}).count(),0);
    await go(orders(7104)); await heading('سفارش موردنظر در دسترس نیست.');
    await page.evaluate(() => {
      const auth = JSON.parse(sessionStorage.getItem('kaia-auth'));
      auth.session.createdAt = Date.now() - 9*60*60*1000; auth.session.expiresAt = auth.session.createdAt + 8*60*60*1000;
      sessionStorage.setItem('kaia-auth', JSON.stringify(auth));
      window.dispatchEvent(new Event('focus'));
    });
    await page.waitForURL('**/auth?*'); await page.getByText('نشست آزمایشی‌ات منقضی شده. دوباره وارد شو.',{exact:true}).waitFor();
    await shot('expired-session');
    await go('/checkout'); await heading('اطلاعات و روش ارسال');
    assert.equal(await page.getByLabel('انتخاب آدرس ذخیره‌شده').count(),0);
    const guest = {firstName:'مهمان نمونه',lastName:'آزمایشی',phoneNumber:'09000000001',email:'phase-seven@example.test',addressLine:'نشانی ساختگی مخصوص',postalCode:'0000000011',buildingNumber:'18'};
    for (const [name,value] of Object.entries(guest)) await input(name).fill(value);
    await input('provinceId').selectOption('tehran'); await input('cityId').selectOption('tehran');
    await page.locator('input[value=standard]').check(); await payment();
    assert.equal(await page.getByRole('link',{name:'مشاهده و پیگیری سفارش'}).count(),0);
    const savedOrders = await page.evaluate(()=>JSON.parse(localStorage.getItem('kaia-mock-checkout')).records.filter(({order})=>order).map(({order})=>order));
    assert.deepEqual(savedOrders.map(order=>order.userId),['demo-existing',undefined]);
    await verifyEmailNotStored();
    assert.deepEqual(errors,[]);
    console.log('PASS account end-to-end at 11 viewport widths with no page or console errors');
  } finally { await browser.close(); }
})().catch(error=>{ console.error(error); process.exitCode=1; });
