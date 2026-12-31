/* إحصاءات مجهولة للمنصة (لا تبدأ إلا بعد موافقة الزائر أو وليّ أمره): لا اسم ولا IP ولا إيميل، وكل زيارة تتمسح بعد ٩٠ يوم. معرّف عشوائي + الصفحة + النتيجة + الدولة من المنطقة الزمنية + نوع الجهاز. */
(function () {
  window.track = function () {};
  window.mpCanTrack = false;   // false: no Firebase config or «عدم التتبّع» is on, so nothing can be sent
  window.mpReport = function () { return Promise.reject(new Error("tracking off")); };
  window.mpSend = function () { return Promise.reject(new Error("tracking off")); };
  /* مين هيظهر للإدارة مع البلاغ، والجملة اللي نقولها له قبل الإرسال */
  window.mpWho = function () { return window.ACC && window.ACC.sender ? window.ACC.sender().catch(function () { return null; }) : Promise.resolve(null); };
  window.mpWhoNote = function (what) {
    return window.mpWho().then(function (w) { return !w ? "" : what + (w.n ? " باسمك «" + w.n + "»" : " برقم حسابك") + (w.g ? " وصفك" : "") + " إلى إدارة المنصة."; });
  };
  var cfg = window.FIREBASE_CONFIG;
  if (!cfg || !/^AIza/.test(cfg.apiKey || "")) return;
  /* إعدادات الموقع (صيانة، إعلانات، إخفاء محتوى) لكل الزوار: قراءة بس من غير ما نبعت أي بيانات عن الزائر */
  (function () {
    function val(v) {
      if (!v) return null;
      if ("stringValue" in v) return v.stringValue;
      if ("booleanValue" in v) return v.booleanValue;
      if ("integerValue" in v) return +v.integerValue;
      if ("doubleValue" in v) return v.doubleValue;
      if ("timestampValue" in v) return v.timestampValue;
      if ("arrayValue" in v) return (v.arrayValue.values || []).map(val);
      if ("mapValue" in v) { var o = {}, f = v.mapValue.fields || {}; for (var k in f) o[k] = val(f[k]); return o; }
      return null;
    }
    try {
      fetch("https://firestore.googleapis.com/v1/projects/" + encodeURIComponent(cfg.projectId) + "/databases/(default)/documents/settings/site?key=" + encodeURIComponent(cfg.apiKey), { credentials: "omit", referrerPolicy: "no-referrer" })
        .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
          if (!j || !j.fields) return;
          var s = {}; for (var k in j.fields) s[k] = val(j.fields[k]);
          window.SITE_SETTINGS = s;
          if (typeof window.onSettings === "function") window.onSettings(s);
          if (s.maintenance && !document.getElementById("mpMaint")) {
            var d = document.createElement("div"); d.id = "mpMaint";
            d.style.cssText = "position:fixed;inset:0;z-index:9999;background:#f4f7ff;color:#14213d;display:grid;place-items:center;text-align:center;padding:24px;font-family:Tajawal,sans-serif";
            d.innerHTML = '<div><h1 style="font-family:Cairo,Tajawal,sans-serif;font-weight:900;margin:0 0 8px">نعود قريبًا</h1><p style="margin:0;color:#4a5878;line-height:1.8">الموقع تحت الصيانة الآن. شكرًا لصبرك.</p></div>';
            (document.body ? Promise.resolve() : new Promise(function (r) { document.addEventListener("DOMContentLoaded", r); })).then(function () { document.body.appendChild(d); });
          }
        }).catch(function () {});
    } catch (e) {}
  })();
  if (navigator.doNotTrack === "1" || window.doNotTrack === "1") return;
  window.mpCanTrack = true;

  function start() {
  var TZ = {
    "Africa/Cairo": "EG", "Asia/Riyadh": "SA", "Asia/Muscat": "OM", "Asia/Dubai": "AE", "Asia/Kuwait": "KW",
    "Asia/Qatar": "QA", "Asia/Bahrain": "BH", "Asia/Baghdad": "IQ", "Asia/Amman": "JO", "Asia/Beirut": "LB",
    "Asia/Damascus": "SY", "Asia/Gaza": "PS", "Asia/Hebron": "PS", "Asia/Aden": "YE", "Africa/Khartoum": "SD",
    "Africa/Tripoli": "LY", "Africa/Tunis": "TN", "Africa/Algiers": "DZ", "Africa/Casablanca": "MA"
  };
  var tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
  var country = TZ[tz] || (tz ? "XX" : "?");
  var ua = navigator.userAgent || "";
  var dev = /Mobi|Android|iPhone|iPad/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) ? "mobile" : "desktop";
  var br = /Edg\//.test(ua) ? "Edge" : /SamsungBrowser/.test(ua) ? "Samsung" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Other";

  function sid() {
    try {
      var s = localStorage.getItem("mp_sid");
      if (!s) {
        var a = new Uint8Array(8); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach(function (_, i) { a[i] = Math.random() * 256; });
        s = Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
        localStorage.setItem("mp_sid", s);
      }
      return s;
    } catch (e) { return "anon" + Math.floor(Math.random() * 1e6); }
  }
  var SID = sid();

  var SDK = "https://www.gstatic.com/firebasejs/10.12.5/";
  function load(src) { return new Promise(function (res, rej) { var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  var dbp = (window.mpFbApp ? window.mpFbApp() : load(SDK + "firebase-app-compat.js").then(function () { return load(SDK + "firebase-firestore-compat.js"); })
    .then(function () { if (!firebase.apps.length) firebase.initializeApp(cfg); }))
    .then(function () { return firebase.firestore(); });
  dbp.catch(function () {});

  function overlay(title, text) {
    var d = document.createElement("div");
    d.style.cssText = "position:fixed;inset:0;z-index:9999;background:#f4f7ff;color:#14213d;display:grid;place-items:center;text-align:center;padding:24px;font-family:Tajawal,sans-serif";
    d.innerHTML = '<div><h1 style="font-family:Cairo,Tajawal,sans-serif;font-weight:900;margin:0 0 8px"></h1><p style="margin:0;color:#4a5878;line-height:1.8"></p></div>';
    d.querySelector("h1").textContent = title; d.querySelector("p").textContent = text;
    document.body.appendChild(d);
  }

  /* تاريخ انتهاء الزيارة: بعد ٩٠ يوم. قاعدة TTL في Firestore على الخانة exp بتمسحها لوحدها بعدها */
  var KEEP_DAYS = 90;
  function EXP() { return firebase.firestore.Timestamp.fromMillis(Date.now() + KEEP_DAYS * 864e5); }

  var lastKey = "", lastAt = 0;
  window.track = function (type, data) {
    data = data || {};
    var key = type + "|" + (data.path || "") + "|" + (data.lesson || "") + "|" + (data.level || "");
    var now = Date.now();
    if (key === lastKey && now - lastAt < 2000) return;
    lastKey = key; lastAt = now;
    dbp.then(function (db) {
      var ev = { t: firebase.firestore.FieldValue.serverTimestamp(), exp: EXP(), type: type, sid: SID, tz: tz.slice(0, 40), country: country, dev: dev, br: br };
      ["path", "lesson", "level", "kind", "msg"].forEach(function (k) { if (data[k] != null) ev[k] = String(data[k]).slice(0, 120); });
      ["score", "total"].forEach(function (k) { if (typeof data[k] === "number") ev[k] = data[k]; });
      return db.collection("events").add(ev);
    }).catch(function () {});
  };
  /* البلاغ والاقتراح: لو الطالب داخل بحسابه نحفظ معاه صاحبه (senders بنفس رقم البلاغ، ويقراه بس اللي بيرد على البلاغات).
     لو القواعد رفضت (نسخة قديمة أو حساب محظور) يوصل من غير اسم */
  function save(db, ev, as) {
    var ref = db.collection("events").doc();
    if (!as) return ref.set(ev);
    var b = db.batch(); b.set(ref, ev);
    b.set(db.collection("senders").doc(ref.id), { u: as.u, n: as.n, a: as.a, g: as.g, r: as.r, t: firebase.firestore.FieldValue.serverTimestamp(), exp: EXP() });
    return b.commit().catch(function (e) { if (e && e.code === "permission-denied") return ref.set(ev); throw e; });
  }
  /* بلاغ عن سؤال: يُرجع وعدًا يفشل إن لم يُحفظ، حتى لا نشكر الطالب على بلاغ لم يصل */
  window.mpReport = function (data) {
    return Promise.all([dbp, window.mpWho()]).then(function (r) {
      var db = r[0], ev = { t: firebase.firestore.FieldValue.serverTimestamp(), exp: EXP(), type: "report", sid: SID, tz: tz.slice(0, 40), country: country, dev: dev, br: br };
      ["path", "lesson", "level", "msg"].forEach(function (k) { if (data && data[k] != null) ev[k] = String(data[k]).slice(0, k === "level" ? 20 : 120); });
      if (data && data.kind) ev.kind = String(data.kind).slice(0, 20);
      return save(db, ev, r[1]);
    });
  };
  /* إرسال يرجّع وعد (اقتراح، تقييم درس، استبيان) عشان نقول للطالب «وصل» بس لو وصل فعلًا */
  window.mpSend = function (type, data) {
    return Promise.all([dbp, type === "suggest" ? window.mpWho() : null]).then(function (r) {
      var db = r[0], ev = { t: firebase.firestore.FieldValue.serverTimestamp(), exp: EXP(), type: type, sid: SID, tz: tz.slice(0, 40), country: country, dev: dev, br: br };
      ["path", "lesson", "level", "kind", "msg"].forEach(function (k) { if (data && data[k] != null && data[k] !== "") ev[k] = String(data[k]).slice(0, k === "kind" || k === "level" ? 20 : 120); });
      if (data && typeof data.score === "number") ev.score = Math.max(0, Math.min(100, Math.round(data.score)));
      return save(db, ev, r[1]);
    });
  };
  window.addEventListener("error", function (e) { window.track("error", { msg: e.message }); });

  dbp.then(function (db) {
    return Promise.all([db.doc("settings/site").get(), db.collection("blocked").doc(SID).get()]);
  }).then(function (r) {
    var s = r[0].exists ? r[0].data() : {};
    window.SITE_SETTINGS = s;
    if (typeof window.onSettings === "function") window.onSettings(s);
    var b = r[1].exists ? (r[1].data() || {}) : null;
    var until = b && b.until && b.until.toDate ? b.until.toDate() : null;  // فارغ = حظر دائم
    if (b && (!until || until > new Date())) overlay("تم تعليق الوصول",
      "تم إيقاف الوصول من هذا الجهاز" + (until ? " حتى " + until.toLocaleDateString("ar-OM", { day: "numeric", month: "long", year: "numeric" }) : "") + "." +
      (b.reason ? " السبب: " + String(b.reason).slice(0, 140) + "." : "") + " تواصل مع المسؤول إن كان هذا بالخطأ.");
    else if (s.maintenance && !document.getElementById("mpMaint")) overlay("نعود قريبًا", "الموقع تحت الصيانة الآن. شكرًا لصبرك.");
  }).catch(function () {});
  }

  var consent = null; try { consent = localStorage.getItem("mp_consent"); } catch (e) {}
  window.mpConsentState = function () { return consent === "yes" ? "yes" : consent === "no" ? "no" : "ask"; };
  window.mpConsentReset = function () { try { localStorage.removeItem("mp_consent"); localStorage.removeItem("mp_sid"); } catch (e) {} location.reload(); };

  function banner() {
    var st = document.createElement("style");
    st.textContent = "#mpc{position:fixed;inset-inline:12px;bottom:12px;z-index:9998;max-width:640px;margin-inline:auto;background:#fff;color:#14213d;border:2px solid #2457d6;border-radius:18px;padding:14px 16px;font:15px/1.7 Tajawal,sans-serif;box-shadow:0 12px 32px rgba(10,20,60,.3)}" +
      "#mpc p{margin:0 0 10px}#mpc a{color:#2457d6;font-weight:700}#mpc .r{display:flex;gap:8px;flex-wrap:wrap}" +
      "#mpc button{font:700 15px Tajawal,sans-serif;padding:9px 18px;border-radius:999px;border:2px solid #2457d6;cursor:pointer;background:#2457d6;color:#fff}#mpc button.no{background:transparent;color:#2457d6}" +
      "@media (prefers-color-scheme:dark){#mpc{background:#18204a;color:#eef1ff;border-color:#9db6ff}#mpc a{color:#9db6ff}#mpc button{background:#9db6ff;color:#0e1430;border-color:#9db6ff}#mpc button.no{background:transparent;color:#9db6ff}}";
    document.head.appendChild(st);
    var d = document.createElement("div"); d.id = "mpc"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "موافقة على الإحصاءات");
    d.innerHTML = '<p>نسجّل زيارتك بشكل مجهول (معرّف عشوائي، الدولة التقريبية، نوع الجهاز، نتائج الأنشطة) لتحسين الدروس. تُخزَّن هذه البيانات على خوادم Google خارج سلطنة عُمان. إن كان عمرك أقل من ١٨ سنة فاطلب موافقة وليّ أمرك قبل أن تضغط «أوافق». <a href="#/privacy">سياسة الخصوصية</a></p><div class="r"><button type="button" class="ok">أوافق</button><button type="button" class="no">لا أوافق</button></div>';
    document.body.appendChild(d);
    d.querySelector(".ok").onclick = function () { try { localStorage.setItem("mp_consent", "yes"); } catch (e) {} consent = "yes"; d.remove(); start(); };
    d.querySelector(".no").onclick = function () { try { localStorage.setItem("mp_consent", "no"); localStorage.removeItem("mp_sid"); } catch (e) {} consent = "no"; d.remove(); };
  }

  if (consent === "yes") start();
  else if (consent !== "no") { if (document.body) banner(); else document.addEventListener("DOMContentLoaded", banner); }
})();
