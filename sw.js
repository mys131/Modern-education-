// Service Worker — Network-First لضمان ظهور التحديثات فورًا
// لا نخزّن إلا ملفات الموقع نفسه (نفس النطاق). طلبات Supabase وFirebase وغيرها
// تمر مباشرة دون تخزين، حتى لا تبقى بيانات الحسابات على الجهاز بعد تسجيل الخروج.
const CACHE_NAME = "modern-edu-v3";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  // حذف النسخ القديمة (ومنها v2 التي كانت تخزّن ردود Supabase)
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// أول زيارة: الصفحة ترسل قائمة ما نزّلته قبل أن يعمل هذا الملف، فنحفظه (من ذاكرة المتصفح غالبًا، بلا تنزيل جديد)
self.addEventListener("message", (event) => {
  const list = event.data && Array.isArray(event.data.keep) ? event.data.keep.slice(0, 120) : [];
  const own = list.filter((u) => { try { return new URL(u).origin === self.location.origin; } catch (e) { return false; } });
  if (!own.length) return;
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => Promise.all(own.map((u) =>
    cache.match(u).then((hit) => hit || fetch(u).then((res) => { if (res.ok && res.type === "basic") return cache.put(u, res); })).catch(() => {})))));
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;           // خارجي: بدون تدخل ولا تخزين
  if (req.headers.has("Authorization")) return;                // أي طلب بهوية مستخدم لا يُخزَّن
  // ملفات d/ تحمل بصمة محتواها في ?v= فلا تتغير أبدًا: من الجهاز أولًا، والشبكة فقط أول مرة.
  // وعند حفظ نسخة جديدة نحذف النسخ القديمة من نفس الملف حتى لا تتراكم.
  if (/\/d\/[^/]+\.js$/.test(url.pathname) && url.searchParams.get("v")) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(req).then((hit) => hit || fetch(req).then((res) => {
          if (res.ok && res.type === "basic") {
            const copy = res.clone();
            cache.keys().then((keys) => Promise.all(keys
              .filter((k) => { const u = new URL(k.url); return u.pathname === url.pathname && u.search !== url.search; })
              .map((k) => cache.delete(k)))).then(() => cache.put(req, copy)).catch(() => {});
          }
          return res;
        }))
      )
    );
    return;
  }
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
