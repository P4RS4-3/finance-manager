[English](ARCHITECTURE.md) · **فارسی**

<div dir="rtl" align="right">

# معماری

جاوااسکریپت خالص با ماژول‌های ES و بدون فریم‌ورک. **esbuild** فقط هنگام ساخت برای بسته‌بندی استفاده می‌شود. نسخه‌ی فعلی در `version.json` است.

## لایه‌ها (`src/js`)

```
core/    منطق خالص و بدون DOM (قابل تست در Node): ledger، stats، review، insights، forecast، suggest،
         loans، backup، sanitize (پاک‌سازی ورودی)، html (esc، cssColor، safeId)، pin، prefs، months، jalali،
         words، calc، sms، exporters، zip، fonts، format، reminders، logbuf (لاگ حلقه‌ای)، logstore (لاگ ماندگار)، changelog
data/    store.js (وضعیت، IndexedDB، مهاجرت، پشتیبان خودکار، نقطه‌ی روزانه، ابزار آزمون زنده)، db، defaults، demo
ui/
  system/      زیرساخت: effects، perfwatch، viewport، backnav، lazy (بارگذاری تنبل)، lockstate (قفل inert)
  components/  اجزای مشترک: modal، fields، forms، charts، icons، digits، shell، skeleton، txlist، ctxmenu
  screens/     home، history، buckets، review، search، help، lock، onboarding، settings/{index، common، sections/*}
  features/    deposit، manage، reminders، loans، sharecard، exports، undo، nudge، install، updater، smsimport،
               scrolltest، diagnostics (+ -deep، -logic، -live، -security)
main.js  راه‌اندازی، مسیریابی تب‌ها، میان‌برها
```

**قاعده‌ی وابستگی:** `core` به هیچ‌چیز وابسته نیست؛ `data` فقط به `core`؛ `ui/components` و `ui/system` به `core` و `data`؛ `screens` و `features` به همه‌ی لایه‌های پایین‌تر. صفحه‌های کم‌استفاده (مرور، راهنما، بررسی کامل، کارت اشتراک، وام، ورود پیامک، آزمون اسکرول) از راه `ui/system/lazy.js` با `import()` بارگذاری می‌شوند و در بسته‌ی اولیه نیستند.

تنظیمات (`screens/settings/`): `index.js` ناوبری و بازنشانی را دارد و هر بخش یک فایل در `sections/` است با دو خروجی `view()` و `bind()`.

## تغییرهای ۱.۱.۱۲

- **تاریخچه** (`screens/history.js`): یک شبکه‌ی `.hist-wrap` شامل کلید نمایش، ستون فیلتر چسبان (دسکتاپ) و نتیجه‌ها. فهرست را `txDayGroups()` در `components/txlist.js` می‌سازد: برای هر روز یک `.day-grp` با عنوان چسبان (روز هفته، برچسب امروز/دیروز، جمع واریزی و خرج همان روز) و یک `.day-card` سبک. عمداً `.glass` نیست، چون `.glass` هم `overflow:hidden` دارد و هم بلور؛ هر دو چسبان‌شدن را می‌شکنند. در دسکتاپ، ردیف `.tx` با `display:contents` روی `.tx-main` به شبکه (آیکون ‏· عنوان ‏· صندوق و هشتگ ‏· مبلغ) تبدیل می‌شود.
- **نمای تقویم** در همان فایل است (`drawCal`): شبکه‌ی ماه با جمع هفتگی، آمار، راهنمای رنگ، پنل روز و حرکت با کلیدهای جهت‌دار.
- **کارت اشتراک** (`features/sharecard.js`): تابع `drawCard(canvas, options)` چهار نوع (`month`، `buckets`، `spend`، `year`) را با ۱۲ قالب روی Canvas می‌کشد. بخش‌ها از بالا به پایین چیده می‌شوند و اگر جا نشوند حذف می‌شوند.
- **آزمون اسکرول** (`features/scrolltest.js`): همه‌ی صفحه‌های اصلی و بخش‌های بلند تنظیمات (فهرست در `scroll-screens.js`) را هرکدام ۶ ثانیه با سه سرعت خودکار اسکرول می‌کند و زمان فریم‌ها را به‌تفکیک صفحه بدون هیچ پنجره‌ی بازی (تا بلور نتیجه را خراب نکند) گزارش می‌دهد.
- **بررسی عمیق** بین اندازه‌گیری‌های سنگین به حلقه‌ی رویداد فرصت می‌دهد تا نوار پیشرفت و دکمه‌ی لغو جواب بدهند.

## CSS (`src/css`)

`order.json` ترتیب آبشاری را مشخص می‌کند (tokens ← base ← glass ← layout ← components/01…14). فایل‌های `components/` به ترتیب پیوسته بریده شده‌اند؛ ترتیب عوض نشود، وگرنه تقدم قاعده‌ها فرق می‌کند. اصلاح‌های هر نسخه در فایل `NN-patch-…` همان نسخه می‌آید. `node scripts/anim-audit.mjs` انیمیشن‌های گران (غیر از transform/opacity) را فهرست می‌کند.

## ساخت و انتشار

- `scripts/build-site.mjs` ← `docs/`: بسته‌بندی با تقسیم کد (`assets/app.[hash].js`، `chunk.[hash].js`، `app.[hash].css`)، `sw.js` با پیش‌کش اتمیک (`fm-<نسخه>.<هش>`) و `version.json` همراه سیاهه‌ی فایل‌ها (اندازه و SHA-256) که «بررسی عمیق» با آن آپلود ناقص را تشخیص می‌دهد. CSP هم همین‌جا تزریق می‌شود.
- `scripts/build-preview.mjs` ← `dist/preview.html`: یک فایل تکی برای تست‌های مرورگری (`window.__fm` شامل `getState, goto, tab, store, sec, pin, lock` است).
- منبع نسخه `version.json` است؛ `scripts/version.mjs` آن را در `changelog.js`، `backup.js` و `package.json` همگام می‌کند و `CHANGELOG.md` را دوباره می‌سازد.

## قواعد امنیتی برای کد تازه

- هر مقدار وابسته به کاربر که داخل HTML می‌رود (نام، عنوان، یادداشت، هشتگ، رنگ، شناسه، متن پیامک یا اشتراک) باید از `esc()`، `cssColor()` یا `safeId()` در `core/html.js` عبور کند؛ در ویژگی‌ها هم. وگرنه گروه امنیتی بررسی عمیق خطا می‌دهد.
- هر ورودی بیرونی (پشتیبان، تنظیمات، آدرس، متن اشتراک) از `sanitize.js` یا فهرست مجاز بگذرد؛ پارامتر آدرس هرگز مستقیم وارد صفحه نشود.
- CSP اسکریپت و handler درون‌خطی، `eval` و منبع بیرونی را ممنوع می‌کند. در قالب‌ها `onclick=` نگذار؛ از `addEventListener` استفاده کن.
- پشت قفل PIN از `lockState` استفاده کن: پنجره‌ها، میان‌برها و منوی راست‌کلیک باید `lockState.on` را بپرسند.
- لاگ و گزارش نباید مبلغ و عنوان داشته باشد.

## بررسی کامل برنامه

*سریع* (حدود ۱۰ ثانیه): محیط و PWA، داده، منطق، کارایی، ممیزی ظاهر. *عمیق* (تا ۱۰ دقیقه): آزمون‌های سبک عمیق ← **آزمون زنده** (عکس کامل از داده و تنظیمات، پشتیبان خودکار، آزمون‌ها، بازگردانی بایت‌به‌بایت؛ اجرای نیمه‌کاره در بار بعد خودکار برمی‌گردد) ← آزمون‌های سنگین ۲۰٬۰۰۰ تراکنش (همیشه آخر؛ اگر وقت نبود رد می‌شوند). برای افزودن آزمون، یک `[نام، تابع]` که `{s:'pass'|'warn'|'fail', d, m?}` برمی‌گرداند در `diagnostics-deep/logic/live/security.js` بگذار. تله‌ها: در آزمون‌ها `closeTopSheet` فقط تا `sheetDepth()` اولیه؛ `console.error` عمدی نزن.

## تصمیم‌ها بر پایه‌ی اندازه‌گیری

- ذخیره‌ی ۵۰۰۰ تراکنش در IndexedDB حدود ۱۸ms است؛ تا وقتی بررسی عمیق بیش از ۱۵۰ms نشان ندهد، ذخیره‌ی تکه‌تکه لازم نیست.
- محاسبه‌ی خانه با ۵۰۰۰ تراکنش حدود ۳۰ms است؛ هزینه‌ی انتقال داده به Web Worker از سودش بیشتر است.
- تاریخچه ۶۰ ردیف‌ی با بارگذاری پیوسته دارد؛ DOM محدود می‌ماند.

</div>
