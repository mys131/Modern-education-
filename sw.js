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

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;           // خارجي: بدون تدخل ولا تخزين
  if (req.headers.has("Authorization")) return;                // أي طلب بهوية مستخدم لا يُخزَّن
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
