/* سرویس‌ورکر مدیریت مالی — نسخه 1.1.14
   پیش‌کش اتمیک: همه‌ی فایل‌ها در یک کش نسخه‌دار ذخیره می‌شوند؛ اگر یکی ناقص بود، نسخه‌ی قبلی دست‌نخورده می‌ماند. */
const VERSION = '1.1.14';
const CACHE = 'fm-' + VERSION + '.f00ea801';
const FILES = [
 "./",
 "assets/app.C2S3IP7G.js",
 "assets/app.ff03fd65.css",
 "assets/chunk.27PPBUHQ.js",
 "assets/chunk.32J7CVFR.js",
 "assets/chunk.3D4FIM3F.js",
 "assets/chunk.3HAUN7AK.js",
 "assets/chunk.3M6UW4Z5.js",
 "assets/chunk.4FGLCR3E.js",
 "assets/chunk.4IJ5XJDC.js",
 "assets/chunk.4OVMZ4EQ.js",
 "assets/chunk.4REIOECD.js",
 "assets/chunk.56ZS7RXM.js",
 "assets/chunk.5FOJIG45.js",
 "assets/chunk.5ZLFGBIL.js",
 "assets/chunk.6UQCPNRU.js",
 "assets/chunk.73S35ZUP.js",
 "assets/chunk.7MKLANFL.js",
 "assets/chunk.A37JZ2LQ.js",
 "assets/chunk.A72CDWA4.js",
 "assets/chunk.AQMLC7LO.js",
 "assets/chunk.B457QJME.js",
 "assets/chunk.C6C6HPSU.js",
 "assets/chunk.CL2WRCQN.js",
 "assets/chunk.DGNNGLUC.js",
 "assets/chunk.DPY6VLVE.js",
 "assets/chunk.DWIJYSRJ.js",
 "assets/chunk.E4OJDHPN.js",
 "assets/chunk.EEMUBNPP.js",
 "assets/chunk.FHA34H5T.js",
 "assets/chunk.FQRZRKEU.js",
 "assets/chunk.HXGHR2D2.js",
 "assets/chunk.I5IGC5GC.js",
 "assets/chunk.IT4N2DA4.js",
 "assets/chunk.JPS4XANZ.js",
 "assets/chunk.JQ5MFEIB.js",
 "assets/chunk.JWFCZ6XO.js",
 "assets/chunk.KDZN6WXA.js",
 "assets/chunk.KFRY3JOE.js",
 "assets/chunk.LBE44ZJZ.js",
 "assets/chunk.N2QUMI3F.js",
 "assets/chunk.N5CPTHZJ.js",
 "assets/chunk.NFBIWBOV.js",
 "assets/chunk.NKTHWJQJ.js",
 "assets/chunk.NMAQQWD5.js",
 "assets/chunk.NPAUC4PB.js",
 "assets/chunk.O434UKLK.js",
 "assets/chunk.OYIHINC3.js",
 "assets/chunk.P6CSRMLS.js",
 "assets/chunk.QBRADHDF.js",
 "assets/chunk.TMYXZCPI.js",
 "assets/chunk.U44AGCBC.js",
 "assets/chunk.UAQU5IAT.js",
 "assets/chunk.UFGQEBP3.js",
 "assets/chunk.WRDSR3V7.js",
 "assets/chunk.WYSW7FJW.js",
 "assets/chunk.WZ4WU4MN.js",
 "assets/chunk.XDVCALHN.js",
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
