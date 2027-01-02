/* حساب اختياري بجوجل: يحفظ تقدّم الطالب أو اختيارات المعلّم على النت ويرجّعها على أي جهاز.
   لا يُحمَّل Firebase إلا لو الزائر داس «الدخول بجوجل» أو كان داخل قبل كده.
   في قاعدة البيانات: users/{uid} = { v, d: {مفتاح: نص}, at, g, t } فقط — لا اسم ولا إيميل ولا صورة.
   (الإيميل يبقى عند Firebase Auth نفسه لأنه وسيلة الدخول.) */
(function () {
  var cfg = window.FIREBASE_CONFIG;
  var SDK = "https://www.gstatic.com/firebasejs/10.12.5/";
  var got = {};
  function js(src) {
    return got[src] || (got[src] = new Promise(function (res, rej) {
      var s = document.createElement("script"); s.src = src; s.onload = res;
      s.onerror = function () { delete got[src]; rej(new Error("load " + src)); };
      document.head.appendChild(s);
    }));
  }
  var appP = null;
  /* محمّل مشترك مع tracker.js عشان مكتبة Firebase ما تتحمّلش مرتين */
  window.mpFbApp = function () {
    if (!appP) appP = js(SDK + "firebase-app-compat.js").then(function () { return js(SDK + "firebase-firestore-compat.js"); })
      .then(function () { if (!firebase.apps.length) firebase.initializeApp(cfg); return firebase; });
    appP.catch(function () { appP = null; });
    return appP;
  };
  if (!cfg || !/^AIza/.test(cfg.apiKey || "")) { window.ACC = null; return; }

  var KEYS = ["mp_progress_v1", "mp_pos_v1", "mp_prefs_v1", "mp_role", "mp_teach", "mp_welcomed", "mp_exam_v1", "mp_exam_pref_v1", "mp_theme"];
  var ls = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  };
  var J = function (s, d) { try { var x = JSON.parse(s); return x == null ? d : x; } catch (e) { return d; } };
  /* الدخول بالتحويل لصفحة جوجل نفسها والرجوع بالدخول في الرابط (من غير نافذة Firebase اللي بتعلق على الموبايل).
     محتاج GOOGLE_CLIENT_ID في firebase-config.js، ورابط الموقع مضاف في إعدادات عميل OAuth عند جوجل. */
  var GCID = window.GOOGLE_CLIENT_ID || "";
  var RET = (function () {
    var h = location.hash || ""; if (!/^#(?:.*&)?(?:id_token|error)=/.test(h)) return null;
    var q = {}; h.slice(1).split("&").forEach(function (kv) { var i = kv.indexOf("="); if (i > 0) q[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1).replace(/\+/g, " ")); });
    var o = J(ls.get("mp_oauth"), {}); ls.set("mp_oauth", null);
    var ok = false;
    if (q.id_token && o.state && q.state === o.state) { try { var p = JSON.parse(decodeURIComponent(escape(atob(q.id_token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))))); ok = p.nonce === o.nonce && p.aud === GCID; } catch (e) {} }
    try { history.replaceState(null, "", location.pathname + location.search + (ok && o.back ? o.back : "#/login")); } catch (e) { location.hash = "#/login"; }
    return { ok: ok, token: q.id_token, err: q.error || (ok ? "" : "auth/state") };
  })();
  /* «امسح بياناتي» بيرجع لجوجل يتأكد إنه صاحب الحساب. لو رجع من غير ما يكمّل، نشيل العلامة ونكمّل عادي */
  if (!RET) ls.set("mp_wipe", null);
  /* ولي الأمر: يدخل بجوجل بس، من غير نسخة تقدّم ولا قفل الجهاز الواحد (الصفحة بتاعته في guardian.js) */
  function isG() { return ls.get("mp_role") === "guardian"; }
  /* جوجل بترفض الدخول من المتصفح اللي جوه التطبيقات (إنستجرام، سناب، تيك توك…): نفتح الموقع في المتصفح العادي على صفحة الدخول.
     بيرجع اسم التطبيق، أو "" لو المتصفح عادي (أو الموقع متثبّت على الشاشة). */
  function isPad() { return navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1; }   // الآيباد بيعرّف نفسه إنه ماك
  function inApp() {
    var u = navigator.userAgent || "", m = [[/Instagram/i, "إنستجرام"], [/Snapchat/i, "سناب شات"], [/musical_ly|BytedanceWebview|TikTok|trill_/i, "تيك توك"], [/FBAN|FBAV|FB_IAB|Messenger/i, "فيسبوك"],
      [/Twitter/i, "إكس (تويتر)"], [/Telegram/i, "تيليجرام"], [/LinkedInApp/i, "لينكدإن"], [/\bLine\//i, "لاين"]];
    for (var i = 0; i < m.length; i++) if (m[i][0].test(u)) return m[i][1];
    if (/Android/.test(u) && /; wv\)/.test(u)) return "التطبيق";
    if ((/iPhone|iPad|iPod/.test(u) || isPad()) && !/Safari\//.test(u) && !navigator.standalone) return "التطبيق";
    return "";
  }
  /* جاي من جوه تطبيق (?go=login أو ?go=guardian): نكمّل على نفس الصفحة */
  (function () {
    var g = /[?&]go=(login|guardian)(?:&|$)/.exec(location.search); if (!g) return;
    if (g[1] === "guardian" && !ls.get("mp_role")) { ls.set("mp_role", "guardian"); ls.set("mp_welcomed", "1"); }
    try { history.replaceState(null, "", location.pathname + "#/" + g[1]); } catch (e) { location.hash = "#/" + g[1]; }
  })();
  function inAppBox() {
    var app = inApp(), old = document.getElementById("mpInApp"); if (old) old.remove(); if (!app) return;
    var u = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(u) || isPad(), v = /(?:iPhone|CPU) OS (\d+)_/.exec(u), br = ios ? "Safari" : "Chrome";
    var url = location.origin + location.pathname.replace(/index\.html$/, "") + "?go=" + (isG() || /^#\/guardian/.test(location.hash) ? "guardian" : "login");
    /* أندرويد: intent يفتح المتصفح الأساسي. آيفون ١٧ وأحدث: x-safari. الأقدم: الخطوات بإيده */
    var jump = ios ? (v && +v[1] >= 17 ? "x-safari-" + url : "") : /Android/.test(u) ? "intent://" + url.replace(/^https?:\/\//, "") + "#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end" : "";
    var o = document.createElement("div"); o.id = "mpInApp"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-labelledby", "iaT");
    o.style.cssText = "position:fixed;inset:0;z-index:9996;background:#f4f7ff;color:#14213d;overflow:auto;display:grid;place-items:center;text-align:center;padding:24px;font-family:Tajawal,sans-serif";
    var btn = "display:block;box-sizing:border-box;width:100%;font:700 16px Tajawal,sans-serif;padding:12px 22px;border-radius:999px;border:2px solid #2457d6;margin:8px 0;cursor:pointer;text-decoration:none;";
    o.innerHTML = '<div style="max-width:420px;width:100%"><h1 id="iaT" tabindex="-1" style="font-family:Cairo,Tajawal,sans-serif;font-weight:900;margin:0 0 8px;font-size:1.5rem;outline:0">افتح المنصة في ' + br + '</h1>' +
      '<p style="margin:0 0 12px;color:#4a5878;line-height:1.9">إنت فاتح المنصة من جوه ' + app + '، وجوجل ما بتسمحش بالدخول من هنا. افتحها في المتصفح وادخل عادي.</p>' +
      (jump ? '<a id="iaGo" style="' + btn + 'background:#2457d6;color:#fff">افتح في ' + br + '</a>' : '') +
      '<div style="text-align:start;background:#fff;border:2px solid #d5def5;border-radius:18px;padding:14px 18px;margin:12px 0;line-height:1.9"><b>' + (jump ? "لو الزرار ما فتحش:" : "اعمل كده:") + '</b><ol style="margin:4px 0 0;padding-inline-start:22px;list-style:arabic-indic"><li>اضغط على النقط ⋯ أو علامة المشاركة في الشاشة.</li><li>اختار «فتح في المتصفح» أو «فتح في ' + br + '».</li></ol>أو انسخ الرابط والصقه في ' + br + '.</div>' +
      '<button type="button" id="iaCp" style="' + btn + 'background:#fff;color:#2457d6">انسخ الرابط</button><p id="iaMsg" role="status" dir="auto" style="margin:0;color:#4a5878;overflow-wrap:anywhere;user-select:all;-webkit-user-select:all"></p>' +
      (ls.get("mp_progress_v1") ? '<p style="margin:8px 0;color:#4a5878;font-size:.95rem;line-height:1.8">اللي ذاكرته من هنا محفوظ جوه ' + app + ' بس، ومش هيظهر في ' + br + '.</p>' : '') +
      '<button type="button" id="iaX" style="margin-top:8px;border:0;background:none;color:#4a5878;font:500 15px Tajawal,sans-serif;text-decoration:underline;cursor:pointer;min-height:44px">كمّل هنا من غير حساب</button></div>';
    document.body.appendChild(o);
    var id = function (x) { return document.getElementById(x); };
    if (jump) id("iaGo").href = jump;
    id("iaCp").onclick = function () {
      var no = function () { id("iaMsg").textContent = url; };   // النسخ ممنوع هنا: نعرض الرابط يتنسخ بإيده
      try { navigator.clipboard.writeText(url).then(function () { id("iaMsg").textContent = "اتنسخ الرابط. الصقه في " + br + "."; }, no); } catch (e) { no(); }
    };
    var close = function () { o.remove(); window.removeEventListener("hashchange", close); };
    id("iaX").onclick = close; window.addEventListener("hashchange", close);
    o.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    id("iaT").focus();
  }
  /* العمر والموافقة: الطالب الأقل من ١٨ سنة يدخل عادي، بس تقدّمه يفضل على جهازه لحد ما ولي أمره يوافق من حسابه بكود الربط،
     والطالب نفسه يأكّد إن ده فعلًا ولي أمره (guardian.js). قبل كده ما بنحفظش أي حاجة عنه على النت (لا تقدّم ولا ربط جهاز).
     mp_age = "a" (١٨ أو أكتر) أو "k" (أقل من ١٨). mp_gok = {u, t} آخر مرة اتأكدنا فيها إن فيه ولي أمر موافق. */
  function age() { var a = ls.get("mp_age"); return a === "a" || a === "k" ? a : ""; }
  function approvedG(v) { return !!(v && v.ok === true && v.ak); }
  function rnd() { var a = new Uint8Array(16); (window.crypto || window.msCrypto).getRandomValues(a); return Array.prototype.map.call(a, function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return String(h) + ":" + s.length; }

  /* لقطة من بيانات الجهاز (من غير الاسم) */
  function snap() {
    var o = {};
    KEYS.forEach(function (k) {
      var v = ls.get(k); if (v == null) return;
      if (k === "mp_prefs_v1") { var p = J(v, {}); delete p.name; v = JSON.stringify(p); }
      o[k] = v;
    });
    return o;
  }
  function apply(o) {
    KEYS.forEach(function (k) {
      if (o[k] == null) return;
      var v = o[k];
      if (k === "mp_prefs_v1") { var p = J(v, {}), mine = J(ls.get(k), {}); if (mine.name) p.name = mine.name; v = JSON.stringify(p); }
      ls.set(k, v);
    });
    try { if (typeof PREF !== "undefined") PREF.d = null; if (typeof PG !== "undefined") PG.load(); } catch (e) {}
  }

  /* دمج بيانات جهازين: نقاط أكبر، أيام وشارات ودروس مفتوحة مجمّعة، أحسن نتيجة لكل نشاط */
  function maxObj(a, b) {
    var o = {}, k;
    for (k in b) o[k] = b[k];
    for (k in a) {
      var x = a[k], y = o[k];
      if (typeof x === "number" && typeof y === "number") o[k] = Math.max(x, y);
      else if (x && y && typeof x === "object" && typeof y === "object" && !Array.isArray(x)) o[k] = maxObj(x, y);
      else if (x === true || y === true) o[k] = true;
      else o[k] = x;
    }
    return o;
  }
  function byId(a, b, key) {
    var seen = {}, out = [];
    a.concat(b).forEach(function (x) { var id = x && (x[key] != null ? x[key] : JSON.stringify(x)); if (!seen[id]) { seen[id] = 1; out.push(x); } });
    return out;
  }
  function newest(a, b) {
    var o = maxObj(a || {}, b || {}), ks = Object.keys(o).sort(function (p, q) { return o[q] - o[p]; }).slice(0, 300), r = {};
    ks.forEach(function (k) { r[k] = o[k]; }); return r;
  }
  function merge(L, C) {
    var o = {}, k;
    KEYS.forEach(function (k) {
      var a = L[k], b = C[k];
      if (a == null || b == null) { if (a != null || b != null) o[k] = a != null ? a : b; return; }
      if (k === "mp_progress_v1") {
        var x = J(a, {}), y = J(b, {}), m = {};
        m.pts = Math.max(+x.pts || 0, +y.pts || 0);
        m.days = Array.from(new Set([].concat(y.days || [], x.days || []))).sort().slice(-400);
        m.badges = maxObj(x.badges || {}, y.badges || {});
        m.best = {};
        [y.best || {}, x.best || {}].forEach(function (bb) { for (var q in bb) { var p = m.best[q] || { s: 0, p: false }, at = Math.max(p.at || 0, bb[q].at || 0); m.best[q] = { s: Math.max(p.s || 0, bb[q].s || 0), p: !!(p.p || bb[q].p) }; if (at) m.best[q].at = at; } });
        m.opened = maxObj(x.opened || {}, y.opened || {});
        // اللي اتمسح أو اتصلّح على أي جهاز ما يرجعش من النسخة التانية (del وfixed: الرقم ← الوقت)
        var del = m.del = newest(x.del, y.del), fixed = m.fixed = newest(x.fixed, y.fixed);
        m.notes = byId(x.notes || [], y.notes || [], "id").filter(function (n) { return !(n && n.id != null && del[n.id]); });
        m.wrong = byId([].concat(x.wrong || [], y.wrong || []).sort(function (p, q) { return (q.ts || 0) - (p.ts || 0); }), [], "id")   // نفس السؤال مرة واحدة: آخر غلطة
          .filter(function (w) { return !(w && w.id != null && fixed[w.id] >= (w.ts || 0)); }).reverse().slice(-60);
        m.special = byId(x.special || [], y.special || [], "t");
        var wx = x.week || null, wy = y.week || null; m.week = wx && wy ? (wx.wk === wy.wk ? { wk: wx.wk, pts: Math.max(wx.pts || 0, wy.pts || 0) } : (wx.wk > wy.wk ? wx : wy)) : (wx || wy);
        var tx = x.today || null, ty = y.today || null; m.today = tx && ty ? (tx.day === ty.day ? { day: tx.day, pts: Math.max(tx.pts || 0, ty.pts || 0) } : (tx.day > ty.day ? tx : ty)) : (tx || ty);
        m.last = x.last || y.last || null; m.lastLesson = x.lastLesson || y.lastLesson || ""; m.goal = x.goal || y.goal || null;
        o[k] = JSON.stringify(m);
      } else if (k === "mp_pos_v1") {
        var px = J(a, {}), py = J(b, {}), pm = {};
        for (var i in py) pm[i] = py[i];
        for (i in px) { var u = px[i], w = pm[i]; pm[i] = !w || u.done || (!w.done && (u.t || 0) >= (w.t || 0)) ? u : w; }
        o[k] = JSON.stringify(pm);
      } else if (k === "mp_exam_v1") o[k] = JSON.stringify(maxObj(J(a, {}), J(b, {})));
      else o[k] = a;   // باقي الاختيارات: الجهاز الحالي يكسب
    });
    return o;
  }

  var st = { user: null, status: "off", last: 0, err: "" };
  var SYNC = "mp_sync";
  function changed() { try { if (typeof window.onAccChange === "function") window.onAccChange(st); } catch (e) {} }
  var authP = null, AUTH = null;
  function loadAuth() {
    if (!authP) authP = window.mpFbApp().then(function () { return js(SDK + "firebase-auth-compat.js"); }).then(function () {
      var a = firebase.auth(); AUTH = a;
      a.onAuthStateChanged(function (u) {
        st.user = u ? { uid: u.uid, email: u.email || "" } : null;
        if (u) { ls.set("mp_auth", "1"); banCheck(u.uid); sync(); }
        else { ls.set("mp_auth", null); st.status = "off"; changed(); }
      });
      return a;
    });
    authP.catch(function () { authP = null; });
    return authP;
  }
  /* حساب محظور من الإدارة: نفس شاشة حظر الجهاز */
  function banCheck(uid) {
    firebase.firestore().collection("blocked").doc(uid).get().then(function (d) {
      if (!d.exists) return; var b = d.data() || {}, until = b.until && b.until.toDate ? b.until.toDate() : null;
      if (until && until <= new Date()) return;
      var o = document.createElement("div");
      o.style.cssText = "position:fixed;inset:0;z-index:9999;background:#f4f7ff;color:#14213d;display:grid;place-items:center;text-align:center;padding:24px;font-family:Tajawal,sans-serif";
      o.innerHTML = '<div><h1 style="font-family:Cairo,Tajawal,sans-serif;font-weight:900;margin:0 0 8px">تم إيقاف هذا الحساب</h1><p style="margin:0 0 16px;color:#4a5878;line-height:1.8"></p><button type="button" style="font:700 16px Tajawal,sans-serif;padding:10px 22px;border-radius:999px;border:2px solid #2457d6;background:#fff;color:#2457d6">تسجيل الخروج</button></div>';
      o.querySelector("p").textContent = (until ? "حتى " + until.toLocaleDateString("ar-OM", { day: "numeric", month: "long", year: "numeric" }) + ". " : "") + (b.reason ? "السبب: " + String(b.reason).slice(0, 140) + ". " : "") + "تواصل مع المسؤول إن كان هذا بالخطأ.";
      o.querySelector("button").onclick = function () { window.ACC.signOut().then(function () { location.reload(); }); };
      document.body.appendChild(o);
    }).catch(function () {});
  }
  function docRef() { return firebase.firestore().collection("users").doc(st.user.uid); }

  /* ---------- ربط الحساب بجهاز واحد ----------
     كل جهاز له رقم عشوائي (mp_dev_id) ما بيتبعتش أبدًا غير جوه «إثبات» ما حدش يقدر يقراه.
     users/{uid}/lock/dev = {h: بصمة الرقم, at, n: نوع الجهاز}  ← الجهاز اللي الحساب مربوط بيه
     devices/{h} = {u: uid}  ← الحساب اللي الجهاز ده مربوط بيه (حساب واحد لكل جهاز)
     users/{uid}/proof/p = {k: الرقم نفسه}  ← القواعد بتقارن بصمته بـ lock.h قبل أي حفظ */
  var MOVE_DAYS = 30, DAY = 864e5;
  function devId() { var v = ls.get("mp_dev_id"); if (!v || v.length < 16) { v = rnd() + rnd(); ls.set("mp_dev_id", v); } return v; }
  function sha(t) { return crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }); }
  function devName() { var u = navigator.userAgent || "", os = /iPad/.test(u) || isPad() ? "آيباد" : /iPhone/.test(u) ? "آيفون" : /Android/.test(u) ? "أندرويد" : /Windows/.test(u) ? "ويندوز" : /Mac/.test(u) ? "ماك" : "جهاز";
    var br = /SamsungBrowser/.test(u) ? "سامسونج" : /Edg\//.test(u) ? "إيدج" : /Firefox|FxiOS/.test(u) ? "فايرفوكس" : /CriOS|Chrome/.test(u) ? "كروم" : /Safari/.test(u) ? "سفاري" : ""; return (os + (br ? " · " + br : "")).slice(0, 30); }
  var DEV = null;   // {ok:true} أو {other:true} أو {locked:true, days, n}
  function fs() { return firebase.firestore(); }
  function lockRef() { return docRef().collection("lock").doc("dev"); }
  function claim(h) {
    var b = fs().batch(), TS = firebase.firestore.FieldValue.serverTimestamp();
    b.set(fs().collection("devices").doc(h), { u: st.user.uid, at: TS });
    b.set(lockRef(), { h: h, at: TS, n: devName() });
    return b.commit();
  }
  function devCheck() {
    if (DEV && DEV.ok) return Promise.resolve(DEV);
    var raw = devId(), h;
    return sha(raw).then(function (x) { h = x; return Promise.all([fs().collection("devices").doc(h).get(), lockRef().get()]); }).then(function (r) {
      var D = r[0], L = r[1];
      if (D.exists && (D.data() || {}).u !== st.user.uid) return (DEV = { other: true });
      if (!L.exists) return (D.exists ? (function () { var b = fs().batch(); b.set(lockRef(), { h: h, at: firebase.firestore.FieldValue.serverTimestamp(), n: devName() }); return b.commit(); })() : claim(h)).then(function () { return (DEV = { ok: true, h: h }); });
      var l = L.data() || {}; if (l.h === h) return (DEV = { ok: true, h: h });
      var at = l.at && l.at.toDate ? l.at.toDate().getTime() : Date.now(), left = Math.ceil((at + MOVE_DAYS * DAY - Date.now()) / DAY);
      return (DEV = { locked: true, days: Math.max(0, left), n: l.n || "", h: h, D: D.exists });
    });
  }
  /* نقل الحساب للجهاز ده (مرة كل ٣٠ يوم): الجهاز القديم يطلع لوحده */
  function moveHere() {
    var h = DEV && DEV.h; if (!h) return Promise.reject(new Error("no dev"));
    var b = fs().batch(), TS = firebase.firestore.FieldValue.serverTimestamp();
    if (!DEV.D) b.set(fs().collection("devices").doc(h), { u: st.user.uid, at: TS });
    b.set(lockRef(), { h: h, at: TS, n: devName() });
    return b.commit().then(function () { DEV = { ok: true, h: h }; hideLock(); return sync(); });
  }
  var AR = function (n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); };
  function hideLock() { var o = document.getElementById("mpDevLock"); if (o) o.remove(); }
  function showLock() {
    hideLock(); if (!document.body) { document.addEventListener("DOMContentLoaded", showLock); return; }
    var o = document.createElement("div"); o.id = "mpDevLock";
    o.style.cssText = "position:fixed;inset:0;z-index:9998;background:#f4f7ff;color:#14213d;display:grid;place-items:center;text-align:center;padding:24px;font-family:Tajawal,sans-serif";
    var btn = "font:700 16px Tajawal,sans-serif;padding:11px 22px;border-radius:999px;border:2px solid #2457d6;margin:6px;cursor:pointer";
    o.innerHTML = '<div style="max-width:420px"><div style="font-size:46px">📱</div><h1 style="font-family:Cairo,Tajawal,sans-serif;font-weight:900;margin:6px 0 8px;font-size:1.5rem"></h1><p style="margin:0 0 18px;color:#4a5878;line-height:1.9"></p><div></div></div>';
    var h1 = o.querySelector("h1"), p = o.querySelector("p"), box = o.querySelector("div > div");
    if (DEV.other) { h1.textContent = "الجهاز ده عليه حساب تاني"; p.textContent = "كل جهاز يدخل بحساب واحد بس. اطلع وادخل بالحساب المربوط بالجهاز ده، أو كمّل من غير حساب."; }
    else { h1.textContent = "الحساب ده مربوط بجهاز تاني"; p.textContent = (DEV.n ? "الحساب مفتوح على: " + DEV.n + ". " : "") + (DEV.days > 0 ? "تقدر تنقله للجهاز ده بعد " + AR(DEV.days) + " يوم، أو كلّم المسؤول لو غيّرت موبايلك." : "تقدر تنقله للجهاز ده دلوقتي، والجهاز القديم هيطلع منه. النقل مسموح مرة كل ٣٠ يوم."); }
    if (DEV.locked && DEV.days <= 0) { var mv = document.createElement("button"); mv.type = "button"; mv.style.cssText = btn + ";background:#2457d6;color:#fff"; mv.textContent = "انقل حسابي للجهاز ده";
      mv.onclick = function () { if (!confirm("تنقل الحساب للجهاز ده؟ الجهاز القديم هيطلع، ومش هتقدر تنقله تاني قبل ٣٠ يوم.")) return; mv.disabled = true; moveHere().catch(function () { mv.disabled = false; alert("تعذّر النقل. جرّب تاني."); }); }; box.appendChild(mv); }
    var out = document.createElement("button"); out.type = "button"; out.style.cssText = btn + ";background:#fff;color:#2457d6"; out.textContent = "تسجيل الخروج";
    out.onclick = function () { window.ACC.signOut().then(function () { location.replace(location.pathname + "#/"); location.reload(); }); }; box.appendChild(out);
    document.body.appendChild(o);
    try { if (window.track && !DEV.sent) { DEV.sent = 1; track("dev_block", { kind: DEV.other ? "other" : "locked" }); } } catch (e) {}
  }

  /* فيه ولي أمر وافق والطالب أكّده؟ بنسأل النت مرة كل ٦ ساعات بالكتير */
  function consentOk() {
    if (age() !== "k") return Promise.resolve(true);
    var C = J(ls.get("mp_gok"), null);
    if (C && C.u === st.user.uid && Date.now() - (C.t || 0) < 6 * 36e5) return Promise.resolve(true);
    return docRef().collection("guardians").where("ok", "==", true).get().then(function (q) {
      var ok = q.docs.some(function (d) { return approvedG(d.data()); });
      ls.set("mp_gok", ok ? JSON.stringify({ u: st.user.uid, t: Date.now() }) : null);
      return ok;
    });
  }
  /* حساب قديم ما اتسألش عن عمره: نسأله مرة قبل ما نحفظ أي حاجة */
  function hideAge() { var o = document.getElementById("mpAge"); if (o) o.remove(); }
  function showAge() {
    hideAge(); if (!document.body) { document.addEventListener("DOMContentLoaded", showAge); return; }
    var o = document.createElement("div"); o.id = "mpAge";
    o.style.cssText = "position:fixed;inset:0;z-index:9997;background:#f4f7ff;color:#14213d;display:grid;place-items:center;text-align:center;padding:24px;font-family:Tajawal,sans-serif";
    var btn = "display:block;width:100%;font:700 16px Tajawal,sans-serif;padding:12px 22px;border-radius:999px;border:2px solid #2457d6;margin:8px 0;cursor:pointer";
    o.innerHTML = '<div style="max-width:420px"><h1 style="font-family:Cairo,Tajawal,sans-serif;font-weight:900;margin:0 0 8px;font-size:1.5rem">عمرك كام؟</h1><p style="margin:0 0 16px;color:#4a5878;line-height:1.9">قبل ما نكمّل حفظ تقدّمك على النت. لو عمرك أقل من ١٨ سنة، تقدّمك هيفضل على جهازك لحد ما بابا أو ماما يوافقوا من حسابهم بكود الربط.</p></div>';
    var box = o.firstChild;
    [["a", "عمري ١٨ سنة أو أكتر", "#2457d6", "#fff"], ["k", "عمري أقل من ١٨ سنة", "#fff", "#2457d6"]].forEach(function (x) {
      var b = document.createElement("button"); b.type = "button"; b.style.cssText = btn + ";background:" + x[2] + ";color:" + x[3]; b.textContent = x[1];
      b.onclick = function () { ls.set("mp_age", x[0]); ls.set("mp_gok", null); hideAge(); sync(); if (x[0] === "k") location.hash = "#/link"; };
      box.appendChild(b);
    });
    var out = document.createElement("button"); out.type = "button"; out.style.cssText = "margin-top:8px;border:0;background:none;color:#4a5878;font:500 15px Tajawal,sans-serif;text-decoration:underline;cursor:pointer"; out.textContent = "تسجيل الخروج";
    out.onclick = function () { window.ACC.signOut().then(function () { hideAge(); }); }; box.appendChild(out);
    document.body.appendChild(o);
  }

  function push(o) {
    var at = Date.now(), body = { v: 1, d: o, at: at, t: firebase.firestore.FieldValue.serverTimestamp() };
    if (age() === "k") body.g = true;   // طالب أقل من ١٨ وولي أمره موافق
    var b = fs().batch(); b.set(docRef().collection("proof").doc("p"), { k: devId(), at: firebase.firestore.FieldValue.serverTimestamp() }); b.set(docRef(), body);   // الإثبات: القواعد تتأكد إن ده الجهاز المربوط
    return b.commit().then(function () { ls.set(SYNC, JSON.stringify({ at: at, h: hash(JSON.stringify(o)) })); });
  }
  var busy = null;
  function sync() {
    if (!st.user) return Promise.resolve();
    if (isG()) { st.status = "guard"; changed(); return Promise.resolve(); }
    if (ls.get("mp_wipe")) return Promise.resolve();   // راجع من جوجل عشان يمسح حسابه: ما نرفعش حاجة
    if (!age()) { st.status = "age"; changed(); showAge(); return Promise.resolve(); }
    if (busy) return busy;
    st.status = "sync"; changed();
    busy = consentOk().then(function (ok) { return ok ? devCheck() : { consent: true }; }).then(function (d) {
      if (d.consent) return { consent: true };
      if (!d.ok) return { dev: d }; hideLock(); return docRef().get();
    }).then(function (doc) {
      if (doc && doc.consent) return "consent";
      if (doc && doc.dev) return "devlock";
      var L = snap(), h = hash(JSON.stringify(L)), S = J(ls.get(SYNC), null);
      if (!doc.exists) { try { if (window.track) track("signup", { kind: ls.get("mp_role") === "teacher" ? "teacher" : "student" }); } catch (e) {} return push(L); }
      var c = doc.data() || {}, C = c.d || {};
      if (c.msg && c.msg.body) ls.set("mp_admin_msg", JSON.stringify({ id: c.msg.id, body: String(c.msg.body).slice(0, 300) }));   // رسالة من الإدارة
      if (c.frozen) { if (c.force) apply(C); return "frozen"; }                                                           // الحساب متجمّد: ما نرفعش حاجة
      if (c.force) { apply(C); return push(snap()).then(function () { return "pulled"; }); }   // تعديل من المشرف: نسخة النت تكسب
      if (S && S.at === c.at) return h !== S.h ? push(L) : null;          // ما حدش غيّر على النت
      if (S && h === S.h) { apply(C); ls.set(SYNC, JSON.stringify({ at: c.at, h: hash(JSON.stringify(snap())) })); return "pulled"; } // الجهاز ده ما اتغيّرش
      var M = merge(L, C); apply(M); return push(M).then(function () { return "pulled"; });
    }).then(function (r) {
      if (r === "consent") { st.status = "consent"; busy = null; changed(); return; }
      if (r === "frozen") { st.status = "frozen"; busy = null; changed(); return; }
      if (r === "devlock") { st.status = "devlock"; busy = null; changed(); showLock(); return; }
      st.status = "ok"; st.last = Date.now(); st.err = ""; busy = null; changed();
      if (r === "pulled" && typeof window.route === "function") { try { window.route(); } catch (e) {} }
    }, function (e) {
      st.status = "err"; st.err = (e && e.code) || "err"; busy = null; changed();
    });
    return busy;
  }

  /* الحساب المتجمّد: بياناته تتمسح زي أي حساب، بس بتفضل علامة التجميد (رقم الحساب بس) فما يرجعش يشتغل غير لما الإدارة تفكّه. بيرجّع "frozen" */
  /* المسح الكامل: ربط ولي الأمر (من الناحيتين) → الأجهزة المربوطة بالحساب + قفل الجهاز + الإثبات + نسخة التقدّم → الحساب نفسه */
  function wipeAll(u) {
    var uid = u.uid, frozen = false, pre = window.GUARD && window.GUARD.cleanup ? window.GUARD.cleanup() : Promise.resolve();
    return pre.then(function () { return docRef().get(); }).then(function (d) {
      frozen = d.exists && (d.data() || {}).frozen === true;
      return fs().collection("devices").where("u", "==", uid).get();
    }).then(function (q) {
      // اسمه المكتوب مع بلاغاته واقتراحاته يتمسح كمان (البلاغ نفسه يفضل من غير اسم)
      return fs().collection("senders").where("u", "==", uid).get().then(function (s) { return q.docs.concat(s.docs); }, function (e) { if (e && e.code === "permission-denied") return q.docs; throw e; });   // قواعد قديمة: مفيش أسماء محفوظة أصلًا
    }).then(function (docs) {
      return docs.slice(400).reduce(function (p, d) { return p.then(function () { return d.ref.delete(); }); }, Promise.resolve()).then(function () { return docs.slice(0, 400); });
    }).then(function (docs) {
      var b = fs().batch();
      docs.forEach(function (d) { b.delete(d.ref); });
      b.delete(lockRef()); b.delete(docRef().collection("proof").doc("p"));
      if (frozen) b.set(docRef(), { v: 1, at: Date.now(), frozen: true }); else b.delete(docRef());
      return b.commit();
    }).then(function () { return frozen ? AUTH.signOut() : u.delete(); }).then(function () {
      ["mp_wipe", "mp_gok", "mp_guard", "mp_link", "mp_sum_h", "mp_undo", SYNC].forEach(function (k) { ls.set(k, null); });
      DEV = null; hideLock(); hideAge();
      return frozen ? "frozen" : "";
    });
  }

  window.ACC = {
    state: function () { return st; },
    on: function () { return ls.get("mp_auth") === "1"; },
    /* نحمّل كود الدخول أول ما صفحة الدخول تفتح: نافذة جوجل لازم تتفتح في نفس لحظة الضغطة، وإلا الموبايل يمنعها */
    prepare: function () { return loadAuth().catch(function () {}); },
    ready: function () { return !!AUTH; },
    inApp: inApp,
    inAppBox: inAppBox,
    signIn: function (back) {
      if (inApp()) { inAppBox(); var ne = new Error("in-app browser"); ne.code = "inapp"; return Promise.reject(ne); }
      function go(a) {
        var p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" });
        return a.signInWithPopup(p).catch(function (e) {
          if (e && (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment")) { ls.set("mp_auth_pend", "1"); return a.signInWithRedirect(p); }
          throw e;
        });
      }
      if (GCID) {
        var w = ls.get("mp_welcomed") === "1", o = { state: rnd(), nonce: rnd(), back: back || (isG() ? "#/guardian" : age() === "k" && !w ? "#/welcome" : age() === "k" ? "#/link" : w ? "#/account" : "#/welcome") };
        ls.set("mp_oauth", JSON.stringify(o));
        location.href = "https://accounts.google.com/o/oauth2/v2/auth?" + [["client_id", GCID], ["redirect_uri", location.origin + location.pathname.replace(/index\.html$/, "")],
          ["response_type", "id_token"], ["scope", "openid email"], ["prompt", "select_account"], ["state", o.state], ["nonce", o.nonce]]
          .map(function (x) { return x[0] + "=" + encodeURIComponent(x[1]); }).join("&");
        return new Promise(function () {});   // الصفحة رايحة لجوجل
      }
      return (AUTH ? go(AUTH) : loadAuth().then(go)).then(function () { return sync(); });
    },
    signOut: function () { return loadAuth().then(function (a) { return a.signOut(); }).then(function () { ls.set(SYNC, null); ls.set("mp_gok", null); DEV = null; hideLock(); hideAge(); }); },
    /* «امسح بياناتي»: يمسح كل اللي على النت، والحساب نفسه من Firebase. اللي على الجهاز يفضل.
       Firebase ما بيمسحش حساب إلا بعد دخول جديد، فلو الدخول قديم بنروح لجوجل يتأكد إنه هو، وبعدين المسح يكمّل لوحده.
       بيرجع "away" لو الصفحة رايحة لجوجل. */
    wipe: function () {
      var u = AUTH && AUTH.currentUser;
      if (!st.user || !u) return Promise.reject(new Error("no user"));
      var t = Date.parse((u.metadata && u.metadata.lastSignInTime) || "") || 0;
      if (Date.now() - t < 4 * 6e4) return wipeAll(u);
      if (inApp()) { inAppBox(); return Promise.resolve("away"); }
      if (GCID) { ls.set("mp_wipe", u.uid); window.ACC.signIn("#/account"); return Promise.resolve("away"); }
      return u.reauthenticateWithPopup(new firebase.auth.GoogleAuthProvider()).then(function () { return wipeAll(u); });
    },
    sync: sync,
    /* صاحب البلاغ أو الاقتراح: اسمه ورسمته وصفه اللي كتبهم في الإعدادات (من غير إيميل).
       null = يتبعت من غير اسم: مش داخل بحساب، أو ولي أمر، أو أقل من ١٨ سنة ولسه ولي أمره ما وافقش */
    sender: function () {
      if (!window.ACC.on() || !st.user || isG() || !age()) return Promise.resolve(null);
      var uid = st.user.uid;
      return consentOk().then(function (ok) {
        if (!ok || !st.user || st.user.uid !== uid) return null;
        var p = J(ls.get("mp_prefs_v1"), {});
        return { u: uid, n: String(p.name || "").trim().slice(0, 24), a: String(p.av || "").slice(0, 8), g: String(p.grade || "").slice(0, 4), r: ls.get("mp_role") === "teacher" ? "teacher" : "student" };
      }, function () { return null; });
    },
    moveHere: moveHere,
    dev: function () { return DEV; }
  };

  if (window.ACC.on()) loadAuth().catch(function () { st.status = "err"; changed(); });
  /* راجع من صفحة جوجل ومعاه الدخول في الرابط */
  if (RET) {
    var tell = function (m) { var t = function () { if (typeof window.toast === "function") window.toast(m); else setTimeout(t, 300); }; setTimeout(t, 600); };
    var W = ls.get("mp_wipe");
    /* راجع من جوجل عشان يمسح حسابه: نتأكد إنه نفس الحساب (من غير ما نبدّل الحساب) وبعدين نمسح */
    if (W && RET.ok) loadAuth().then(function (a) { return new Promise(function (res) { var un = a.onAuthStateChanged(function (u) { un(); res(u); }); }); }).then(function (u) {
      if (!u || u.uid !== W) { var e = new Error("mismatch"); e.code = "auth/user-mismatch"; throw e; }
      return u.reauthenticateWithCredential(firebase.auth.GoogleAuthProvider.credential(RET.token)).then(function () { return wipeAll(u); });
    }).then(function (r) { tell(r === "frozen" ? "اتمسحت بياناتك من النت. حسابك لسه موقوف لحد ما الإدارة تفكّه." : "اتمسح حسابك وكل بياناتك من النت. اللي على الجهاز ده لسه موجود."); }, function (e) {
      ls.set("mp_wipe", null); sync();
      tell(e && e.code === "auth/user-mismatch" ? "اخترت حساب جوجل غير الحساب اللي داخل بيه، فما مسحناش حاجة." : "تعذّر المسح. جرّب تاني.");
    });
    else if (W) { ls.set("mp_wipe", null); loadAuth().then(function () { sync(); }); if (RET.err !== "access_denied") tell("تعذّر التأكد من حسابك، فما مسحناش حاجة."); }
    else if (RET.ok) loadAuth().then(function (a) { return a.signInWithCredential(firebase.auth.GoogleAuthProvider.credential(RET.token)); })
      .then(function () { tell("تمام! دخلت بحساب جوجل"); }, function (e) { st.status = "err"; st.err = (e && e.code) || "err"; changed(); tell("تعذّر الدخول. جرّب تاني."); });
    else if (RET.err !== "access_denied") tell("تعذّر الدخول. جرّب تاني.");
  }
  /* راجع من صفحة جوجل (طريقة التحويل): نكمّل الدخول */
  else if (ls.get("mp_auth_pend") === "1") loadAuth().then(function (a) { return a.getRedirectResult(); }).then(function () { ls.set("mp_auth_pend", null); },
    function (e) { ls.set("mp_auth_pend", null); st.status = "err"; st.err = (e && e.code) || "err"; changed(); });
  setInterval(function () {
    if (!st.user || busy || st.status === "devlock" || isG()) return;
    var S = J(ls.get(SYNC), null);
    if (!S || hash(JSON.stringify(snap())) !== S.h) sync();
  }, 30000);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden" && st.user && st.status !== "devlock" && !isG()) { var S = J(ls.get(SYNC), null); if (!S || hash(JSON.stringify(snap())) !== S.h) sync(); } });
})();
