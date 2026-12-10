/* سرویس‌ورکر مدیریت مالی — نسخه 1.1.11
   پیش‌کش اتمیک: همه‌ی فایل‌ها در یک کش نسخه‌دار ذخیره می‌شوند؛ اگر یکی ناقص بود، نسخه‌ی قبلی دست‌نخورده می‌ماند. */
const VERSION = '1.1.11';
const CACHE = 'fm-' + VERSION + '.2927ad65';
const FILES = [
 "./",
 "assets/app.232638a0.css",
 "assets/app.QMK6XUY3.js",
 "assets/chunk.4AYMF6UX.js",
 "assets/chunk.4LA5F24B.js",
 "assets/chunk.56T34RA6.js",
 "assets/chunk.57PRZG6N.js",
 "assets/chunk.5DZ2DKFG.js",
 "assets/chunk.5FOJIG45.js",
 "assets/chunk.6UQCPNRU.js",
 "assets/chunk.73S35ZUP.js",
 "assets/chunk.7H6R4POI.js",
 "assets/chunk.7WQQOKDT.js",
 "assets/chunk.A37JZ2LQ.js",
 "assets/chunk.A3A4QELK.js",
 "assets/chunk.A72CDWA4.js",
 "assets/chunk.ASKWSCYJ.js",
 "assets/chunk.AUJ2C3OW.js",
 "assets/chunk.B5GQDEOY.js",
 "assets/chunk.CJS4FR5J.js",
 "assets/chunk.DGC4T44X.js",
 "assets/chunk.DNS6QVNL.js",
 "assets/chunk.E4OJDHPN.js",
 "assets/chunk.EHMJFU7J.js",
 "assets/chunk.F5CEM2OP.js",
 "assets/chunk.FEA5KW5X.js",
 "assets/chunk.FGM3EWF4.js",
 "assets/chunk.H4LRZY5S.js",
 "assets/chunk.I77Q2A7O.js",
 "assets/chunk.KNUO4OQQ.js",
 "assets/chunk.LBE44ZJZ.js",
 "assets/chunk.LOFXC7ZS.js",
 "assets/chunk.MAY4WTJH.js",
 "assets/chunk.MIOGDUJX.js",
 "assets/chunk.MXKOQOCG.js",
 "assets/chunk.N2QUMI3F.js",
 "assets/chunk.NQCVFN3Y.js",
 "assets/chunk.OLZUOOD2.js",
 "assets/chunk.OYIHINC3.js",
 "assets/chunk.PLB2EKGV.js",
 "assets/chunk.PT4JGPL5.js",
 "assets/chunk.R7ZMGCMU.js",
 "assets/chunk.T5WJ4ASJ.js",
 "assets/chunk.TJXUTDP5.js",
 "assets/chunk.TLS5MF2L.js",
 "assets/chunk.U4LSZ4Q4.js",
 "assets/chunk.UHGTQQFK.js",
 "assets/chunk.VEFVTDXH.js",
 "assets/chunk.WOG3MPZ6.js",
 "assets/chunk.XD4ZQIKE.js",
 "assets/chunk.XNX5OCU4.js",
 "assets/chunk.XWAGFVDS.js",
 "assets/chunk.ZMZRXAIR.js",
 "favicon.svg",
 "fonts/Vazirmatn-Variable.woff2",
 "icons/apple-touch-icon.png",
 "icons/favicon-32.png",
 "icons/favicon-48.png",
 "icons/icon-192.png",
 "icons/icon-512.png",
 "icons/icon.svg",
 "icons/maskable-512.png",
 "index.html",
 "manifest.webmanifest"
];

self.addEventListener('install', e => {
  e.waitUntil((async () => { try {
    const c = await caches.open(CACHE);
    // دو لایه ضد کش کهنه: cache:'reload' (کش مرورگر) + پارامتر ?fm=نسخه (کش CDN گیت‌هاب که تا ~۱۰ دقیقه فایل قدیمی می‌دهد).
    // پاسخ زیر کلید تمیز (بدون پارامتر) ذخیره می‌شود.
    const bust = f => f + (f.includes('?') ? '&' : '?') + 'fm=' + VERSION;
    await Promise.all(FILES.map(async f => { const r = await fetch(new Request(bust(f), { cache: 'reload' })); if (!r.ok) throw new Error('precache failed: ' + f); await c.put(f, r); }));
    // اگر version.json تازه‌ی سرور با نسخه‌ی این SW نمی‌خواند، یعنی فایل‌ها نیمه‌به‌روز آپلود شده‌اند؛ نصب را رد می‌کنیم تا نسخه‌ی قبلی سالم بماند
    const vr = await fetch(new Request(bust('version.json'), { cache: 'reload' }));
    if (vr.ok) { const v = await vr.json(); if (v.version && v.version !== VERSION) throw new Error('version mismatch: ' + v.version + ' != ' + VERSION); }
  } catch (err) { await caches.delete(CACHE); throw err; } })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('fm-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('message', e => { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // version.json: اول شبکه (برای تشخیص نسخه‌ی جدید)، آفلاین از کش
  if (url.pathname.endsWith('/version.json')) {
    e.respondWith(fetch(req, { cache: 'no-store' }).catch(() => caches.match(req)));
    return;
  }
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(req, { ignoreSearch: req.mode === 'navigate' }) || (req.mode === 'navigate' ? await c.match('./') : null);
    if (hit) return hit;
    try {
      const r = await fetch(req);
      // فونت‌های اختیاری: بار اول از شبکه، از آن به بعد از کش (آفلاین هم کار می‌کنند)
      if (r.ok && url.pathname.includes('/fonts/')) c.put(req, r.clone());
      return r;
    } catch { return new Response('آفلاین', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }); }
  })());
});
