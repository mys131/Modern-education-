/* واجهة الباص المدرسي: راعي الباص + المديرة. تُستعمل داخل أي صفحة: BusUI.mount(عنصر, حساب_المستخدم) */
(function () {
  "use strict";
  var CDN = "vendor/leaflet/";
  var R = null, ME = null, GEO = null, TEAM = {}, ACTV = [];
  var timer = null, livet = null, tick = 0;
  var WID = null, WL = null, LASTSEND = 0, LASTPOS = null, DRV = { eta: null, trip: null, lat: null };
  var MAP = null, MAPEL = null, MK = {}, SCH = null, PICKMODE = false, PICKMK = null, PICK = null, FIT = false;

  var DIR = { to_school: "من البيوت إلى المدرسة", to_home: "من المدرسة إلى البيوت" };
  var REASONS = ["ازدحام مروري", "عطل في الباص", "انتظار طلاب", "طريق مغلق أو تحويلة", "سبب آخر"];

  var CSS = ".bus-root{--bs:#fff;--bi:#14213d;--bm:#4a5878;--bl:#d5def5;--bb:#2457d6;--bg:#f4f7ff;--bo:#ffb02e;--bd:#c02f3a;color:var(--bi);font-family:'Tajawal','Segoe UI',Tahoma,system-ui,sans-serif;line-height:1.7}" +
    "@media(prefers-color-scheme:dark){.bus-root{--bs:#192047;--bi:#eef2ff;--bm:#aab6e0;--bl:#2c3766;--bb:#5b86ff;--bg:#0f1530}}" +
    ".bus-root *{box-sizing:border-box}.bus-root .c{background:var(--bs);border:2px solid var(--bl);border-radius:20px;padding:16px;margin:12px 0}" +
    ".bus-root h2{font:700 1.05rem 'Cairo','Tajawal',sans-serif;margin:0 0 6px}.bus-root .m{color:var(--bm);font-size:.88rem}" +
    ".bus-root input,.bus-root select{width:100%;font:inherit;color:var(--bi);background:var(--bg);border:2px solid var(--bl);border-radius:12px;padding:10px 12px;min-height:46px;margin-top:8px}" +
    ".bus-root button{font:inherit;font-weight:700;border:0;border-radius:16px;padding:14px 16px;min-height:52px;background:var(--bb);color:#fff;cursor:pointer;width:100%;margin-top:10px}" +
    ".bus-root button.g{background:var(--bs);color:var(--bi);border:2px solid var(--bl)}.bus-root button.o{background:var(--bo);color:#3b2600}.bus-root button.d{background:var(--bd)}.bus-root button:disabled{opacity:.5}" +
    ".bus-root .row{display:flex;gap:8px}.bus-root .row>*{flex:1}.bus-root .big{font:800 1.9rem/1.35 'Cairo','Tajawal',sans-serif}" +
    ".bus-root .kv{display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-bottom:1px solid var(--bl)}.bus-root .kv:last-child{border:0}.bus-root .kv span:first-child{color:var(--bm)}" +
    ".bus-root .tag{display:inline-block;border-radius:999px;padding:1px 10px;font-size:.78rem;font-weight:700;background:var(--bl)}.bus-root .tag.w{background:#ffe9bd;color:#4a3000}.bus-root .tag.g{background:#d7f5e4;color:#0b3a22}" +
    ".bus-root .bar{display:flex;align-items:center;gap:8px;margin:6px 0;font-size:.9rem}.bus-root .bar i{display:block;height:10px;border-radius:5px;background:var(--bo)}.bus-root .bar .t{flex:1;background:var(--bl);border-radius:5px;height:10px}" +
    ".bus-root .ev{padding:8px 0;border-bottom:1px solid var(--bl);font-size:.92rem}.bus-root .ev:last-child{border:0}.bus-root .gps{font-size:.85rem;color:var(--bm);text-align:center;margin-top:6px}" +
    ".bus-root .bus-map{height:320px;border-radius:16px;border:2px solid var(--bl);margin:8px 0;z-index:0}.bus-root .err{background:#ffd3de;color:#5a1030;border-radius:14px;padding:10px 14px;font-weight:700;margin:10px 0}" +
    ".bus-root .brow{padding:9px 4px;border-top:1px solid var(--bl);cursor:pointer}.bus-root .brow:active{background:var(--bg)}.bus-root .bcard{border-top:1px solid var(--bl);padding-top:10px;margin-top:10px}.bus-root .bcard:first-child{border:0;margin:0;padding:0}" +
    ".busm{font-size:26px;line-height:1;text-align:center;transition:transform 5s linear;filter:drop-shadow(0 2px 3px rgba(0,0,0,.4))}.busm small{display:block;font:700 10px/1.2 sans-serif;background:#fff;color:#14213d;border-radius:6px;padding:0 4px;margin-top:2px;white-space:nowrap}.schm{font-size:26px;text-align:center}" +
    ".bus-toast{position:fixed;bottom:90px;left:50%;transform:translateX(-50%);background:#14213d;color:#fff;padding:10px 18px;border-radius:99px;font-size:.9rem;opacity:0;transition:opacity .2s;pointer-events:none;z-index:99999}.bus-toast.on{opacity:1}";

  function q(s) { return R && R.querySelector(s); }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ar(n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); }
  function hm(d) { return new Date(d).toLocaleTimeString("ar-OM", { hour: "2-digit", minute: "2-digit" }); }
  function dur(ms) { var m = Math.max(0, Math.round(ms / 60000)); return m >= 60 ? ar(Math.floor(m / 60)) + " ساعة و" + ar(m % 60) + " دقيقة" : ar(m) + " دقيقة"; }
  function km(a, b, c, d) { var p = Math.PI / 180, x = (c - a) * p, y = (d - b) * p, h = Math.sin(x / 2) * Math.sin(x / 2) + Math.cos(a * p) * Math.cos(c * p) * Math.sin(y / 2) * Math.sin(y / 2); return 12742 * Math.asin(Math.sqrt(h)); }
  function toast(m) {
    var t = document.querySelector(".bus-toast");
    if (!t) { t = document.createElement("div"); t.className = "bus-toast"; document.body.appendChild(t); }
    t.textContent = m; t.classList.add("on"); setTimeout(function () { t.classList.remove("on"); }, 2600);
  }
  function schedDate() { if (!GEO || !GEO.arrive_time) return null; var p = String(GEO.arrive_time).split(":"); var d = new Date(); d.setHours(+p[0], +p[1], 0, 0); return d; }
  function schedInfo(eta) {
    var s = schedDate(); if (!s || !eta) return "";
    var diff = Math.round((new Date(eta) - s) / 60000), lab = "الموعد " + hm(s);
    if (Math.abs(diff) > 180) return "";
    return lab + (diff <= 0 ? ' · <span class="tag g">في الموعد</span>' : ' · <span class="tag w">متأخر ' + ar(diff) + ' دقيقة</span>');
  }
  function stopAll() { clearInterval(timer); clearInterval(livet); timer = livet = null; }
  function untrack() {
    if (WID != null && navigator.geolocation) navigator.geolocation.clearWatch(WID);
    WID = null; if (WL) { try { WL.release(); } catch (e) {} WL = null; }
  }
  function loadLeaflet() {
    if (window.L) return Promise.resolve(true);
    return new Promise(function (res) {
      var l = document.createElement("link"); l.rel = "stylesheet"; l.href = CDN + "leaflet.css"; document.head.appendChild(l);
      var s = document.createElement("script"); s.src = CDN + "leaflet.js"; s.onload = function () { res(true); }; s.onerror = function () { res(false); }; document.head.appendChild(s);
    });
  }
  async function loadGeo() { try { var g = await SB.get("school_geo?select=*&school_id=eq." + ME.school_id); GEO = g[0] || null; } catch (e) { GEO = null; } }
  async function etaFrom(lat, lng) {
    if (!GEO) return null;
    if (km(lat, lng, GEO.lat, GEO.lng) < 0.1) return new Date();
    try {
      var r = await fetch("https://router.project-osrm.org/route/v1/driving/" + lng + "," + lat + ";" + GEO.lng + "," + GEO.lat + "?overview=false");
      var j = await r.json(); if (j.routes && j.routes[0]) return new Date(Date.now() + j.routes[0].duration * 1000);
    } catch (e) {}
    return new Date(Date.now() + km(lat, lng, GEO.lat, GEO.lng) / 30 * 3600000);
  }
  function shell(title, inner) { return '<h2 style="font-size:1.25rem;margin:0 0 10px">' + title + "</h2>" + inner; }

  /* ---------------- راعي الباص ---------------- */
  function openTrip() { return SB.get("trips?select=*&driver_id=eq." + ME.user_id + "&ended_at=is.null&order=started_at.desc&limit=1").then(function (t) { return t[0] || null; }); }
  async function driver() {
    var trip = null, evs = [];
    try {
      trip = await openTrip();
      if (trip) evs = await SB.get("bus_events?select=*&trip_id=eq." + trip.id + "&order=at.desc");
    } catch (e) {
      if (!R) return;
      // لم نعرف هل توجد رحلة جارية: لا نعرض «رحلة جديدة» أبدًا، فتُفتح رحلة ثانية فوق الأولى
      if (DRV.trip && q('[data-r="end"]')) { toast("تعذّر تحديث السجل. الرحلة ما زالت جارية"); return; }
      stopAll();
      R.innerHTML = shell("أهلًا " + esc(ME.display_name || ME.username), '<div class="c"><h2>تعذّر الاتصال</h2><p class="m">لم نتمكن من معرفة رحلتك الحالية. سنحاول من جديد تلقائيًا.</p><button data-r="re">حاول الآن</button></div>');
      q('[data-r="re"]').onclick = function () { this.disabled = true; driver(); };
      timer = setInterval(function () { if (!q('[data-r="re"]')) return stopAll(); driver(); }, 15000);
      return;
    }
    stopAll(); await loadGeo(); if (!R) return;
    if (!trip) {
      untrack(); DRV = { eta: null, trip: null };
      R.innerHTML = shell("أهلًا " + esc(ME.display_name || ME.username), '<div class="c"><h2>رحلة جديدة</h2><p class="m">اختر اتجاه الرحلة ثم ابدأ.</p><select data-r="dir" aria-label="الاتجاه"><option value="to_school">' + DIR.to_school + '</option><option value="to_home">' + DIR.to_home + '</option></select><button class="o" data-r="go">بدء الرحلة</button></div>');
      q('[data-r="go"]').onclick = async function () { this.disabled = true; try { if (await openTrip()) { toast("لديك رحلة جارية بالفعل"); driver(); return; } await SB.insert("trips", { school_id: ME.school_id, driver_id: ME.user_id, direction: q('[data-r="dir"]').value }); driver(); } catch (e) { toast(e.message); this.disabled = false; } };
      return;
    }
    DRV.trip = trip;
    var stops = evs.filter(function (e) { return e.kind === "stop"; }).length, delays = evs.filter(function (e) { return e.kind === "delay"; }).length;
    R.innerHTML = shell("الرحلة جارية",
      '<div class="c"><span class="tag g">' + DIR[trip.direction] + '</span><div class="big" data-r="big">…</div><div class="m" data-r="sub"></div>' +
      '<div class="kv"><span>بدأت</span><span>' + hm(trip.started_at) + ' (<b data-r="el"></b>)</span></div><div class="kv"><span>المحطات</span><span>' + ar(stops) + '</span></div><div class="kv"><span>التأخيرات</span><span>' + ar(delays) + '</span></div>' +
      '<div class="gps" data-r="gps">جاري تحديد موقعك…</div><p class="m" style="margin:6px 0 0">أبقِ هذه الصفحة مفتوحة والشاشة مضاءة حتى يستمر التتبع.</p></div>' +
      '<button data-r="stop">وصلت محطة</button><button class="o" data-r="dl">أنا متأخر</button><button class="d" data-r="end">وصلت نهاية الرحلة</button>' +
      '<div class="c"><h2>سجل الرحلة</h2>' + (evs.length ? evs.map(function (e) { return '<div class="ev"><b>' + (e.kind === "stop" ? "محطة" : "تأخير") + "</b> " + esc(e.label) + ' <span class="m">' + hm(e.at) + "</span></div>"; }).join("") : '<p class="m">لا أحداث بعد</p>') + "</div>");
    paintDriver(); track(trip);
    timer = setInterval(function () { paintDriver(); if (++tick % 4 === 0) loadGeo(); }, 15000);
    var add = async function (kind, label) { try { await SB.insert("bus_events", { trip_id: trip.id, school_id: ME.school_id, kind: kind, label: label }); toast("تم التسجيل"); driver(); } catch (e) { toast(e.message); } };
    q('[data-r="stop"]').onclick = function () { var n = prompt("اسم المحطة أو الحي (اختياري):"); if (n !== null) add("stop", n.trim()); };
    q('[data-r="dl"]').onclick = function () { var a = prompt("اختر سبب التأخير برقم:\n" + REASONS.map(function (r, i) { return (i + 1) + " - " + r; }).join("\n"), "1"); if (a === null) return; var i = parseInt(a, 10); add("delay", REASONS[i - 1] || String(a).trim() || REASONS[4]); };
    q('[data-r="end"]').onclick = async function () { if (!confirm("إنهاء الرحلة الآن؟")) return; try { untrack(); await SB.update("trips?id=eq." + trip.id, { ended_at: new Date().toISOString(), lat: null, lng: null, speed: null, eta_at: null }); toast("انتهت الرحلة"); driver(); } catch (e) { toast(e.message); } };
  }
  function paintDriver() {
    var t = DRV.trip; if (!t || !q('[data-r="big"]')) return;
    q('[data-r="el"]').textContent = "منذ " + dur(Date.now() - new Date(t.started_at));
    var big = q('[data-r="big"]'), sub = q('[data-r="sub"]');
    if (t.direction !== "to_school") { big.textContent = "في طريق العودة"; sub.textContent = ""; return; }
    if (!GEO) { big.textContent = "موقع المدرسة غير محدد بعد"; sub.textContent = "سيظهر وقت وصولك حين يُحدَّد موقع المدرسة."; return; }
    if (!DRV.eta) { big.textContent = "جاري حساب وقت الوصول…"; sub.textContent = ""; return; }
    var m = Math.round((DRV.eta - Date.now()) / 60000);
    big.textContent = "تصل المدرسة الساعة " + hm(DRV.eta);
    sub.innerHTML = (m > 0 ? "بعد نحو " + dur(DRV.eta - Date.now()) + " · " : "") + schedInfo(DRV.eta);
  }
  function setGps(t) { var e = q('[data-r="gps"]'); if (e) e.textContent = t; }
  function track(trip) {
    if (WID != null) return;
    if (!navigator.geolocation) { setGps("هذا المتصفح لا يدعم تحديد الموقع"); return; }
    WID = navigator.geolocation.watchPosition(function (p) {
      LASTPOS = { lat: p.coords.latitude, lng: p.coords.longitude, at: Date.now() };
      setGps("الموقع يُرسل ✓"); var now = Date.now(); if (now - LASTSEND < 8000) return; LASTSEND = now; sendPos(trip, p);
    }, function (e) { setGps(e.code === 1 ? "لم تسمح بالموقع. فعّله من إعدادات المتصفح ثم أعد فتح الصفحة" : "تعذّر تحديد موقعك، تأكد من تشغيل GPS"); }, { enableHighAccuracy: true, maximumAge: 3000, timeout: 25000 });
    var wl = function () { if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (l) { WL = l; }).catch(function () {}); };
    wl(); document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible" && WID != null) wl(); });
  }
  async function sendPos(trip, p) {
    var lat = p.coords.latitude, lng = p.coords.longitude, row = { lat: lat, lng: lng, speed: p.coords.speed == null ? null : Math.round(p.coords.speed * 3.6), pos_at: new Date().toISOString() };
    if (GEO && trip.direction === "to_school") { DRV.eta = await etaFrom(lat, lng); row.eta_at = DRV.eta ? DRV.eta.toISOString() : null; paintDriver(); }
    SB.update("trips?id=eq." + trip.id, row).catch(function () { setGps("تعذّر إرسال الموقع، تحقق من الإنترنت"); });
  }

  /* ---------------- المديرة ---------------- */
  async function principal() {
    stopAll();
    var hadMap = !!MAP;
    R.innerHTML = shell("الباص — " + esc(ME.school_name || ""),
      '<div class="c"><h2>الباصات الآن</h2><div data-r="mapslot"></div><input data-r="bf" placeholder="ابحث عن باص بالاسم" hidden><div data-r="buses"></div></div>' +
      '<div class="c" data-r="setc"></div><div data-r="stats"></div>');
    await loadGeo();
    try { var tm = await SB.get("profiles?select=id,username,display_name&school_id=eq." + ME.school_id); TEAM = {}; tm.forEach(function (x) { TEAM[x.id] = x.display_name || x.username; }); } catch (e) {}
    var ok = await loadLeaflet();
    if (ok) { ensureMap(); q('[data-r="mapslot"]').appendChild(MAPEL); setTimeout(function () { MAP.invalidateSize(); }, 60); }
    else q('[data-r="mapslot"]').innerHTML = '<p class="m">تعذّر تحميل الخريطة.</p>';
    SHOWALL = false; FILTER = "";
    q('[data-r="bf"]').oninput = function () { FILTER = this.value.trim(); paintBuses(); };
    q('[data-r="buses"]').onclick = function (e) {
      if (e.target.closest('[data-r="showall"]')) { SHOWALL = true; paintBuses(); return; }
      var row = e.target.closest(".brow"); if (!row || !MAP) return;
      var m = MK[row.dataset.id]; if (!m) return toast("لم يصل موقع هذا الباص بعد");
      var p = m.getLatLng(); MAP.setView([p.lat, p.lng], 16); MAPEL.scrollIntoView({ behavior: "smooth", block: "center" });
    };
    setCard(); paintSchool(); await refreshBuses(); refreshStats();
    livet = setInterval(refreshBuses, 5000); timer = setInterval(function () { refreshStats(); loadGeo().then(paintSchool); }, 60000);
  }
  function ensureMap() {
    if (MAP) return;
    MAPEL = document.createElement("div"); MAPEL.className = "bus-map";
    MAP = L.map(MAPEL).setView([23.588, 58.382], 11);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(MAP);
    MAP.on("click", function (e) { if (!PICKMODE) return; PICK = e.latlng; if (PICKMK) PICKMK.setLatLng(e.latlng); else PICKMK = L.marker(e.latlng).addTo(MAP); var b = q('[data-r="savepick"]'); if (b) b.disabled = false; });
  }
  function paintSchool() {
    if (!(window.L && MAP)) return;
    if (GEO) { var ll = [GEO.lat, GEO.lng]; if (SCH) SCH.setLatLng(ll); else SCH = L.marker(ll, { icon: L.divIcon({ className: "", html: '<div class="schm">🏫</div>', iconSize: [30, 30] }) }).addTo(MAP); }
    var st = q('[data-r="geost"]'); if (st) st.textContent = GEO ? "موقع المدرسة محدد ✓" : "موقع المدرسة غير محدد. حدده ليظهر وقت وصول الباص.";
  }
  function setCard() {
    var c = q('[data-r="setc"]'); if (!c) return;
    c.innerHTML = '<h2>موقع المدرسة وموعد الباص</h2><p class="m" data-r="geost"></p>' +
      '<div class="row"><button class="g" data-r="pickbtn">حدّد على الخريطة</button><button class="g" data-r="herebtn">استخدم موقعي الآن</button></div>' +
      '<div data-r="pickbar" hidden><p class="m">اضغط على الخريطة في مكان المدرسة ثم احفظ.</p><div class="row"><button data-r="savepick" disabled>حفظ هذا الموقع</button><button class="g" data-r="cancelpick">إلغاء</button></div></div>' +
      '<label class="m" style="display:block;margin-top:12px">موعد وصول الباص إلى المدرسة</label><input type="time" data-r="atime" value="' + esc(GEO && GEO.arrive_time || "") + '"><button class="g" data-r="savetime">حفظ الموعد</button>';
    var bar = q('[data-r="pickbar"]'), endPick = function () { PICKMODE = false; PICK = null; bar.hidden = true; if (PICKMK) { MAP.removeLayer(PICKMK); PICKMK = null; } };
    q('[data-r="pickbtn"]').onclick = function () { if (!MAP) return toast("الخريطة غير جاهزة"); PICKMODE = true; bar.hidden = false; if (GEO) MAP.setView([GEO.lat, GEO.lng], 16); R.scrollIntoView && MAPEL.scrollIntoView({ behavior: "smooth", block: "center" }); };
    q('[data-r="cancelpick"]').onclick = endPick;
    q('[data-r="savepick"]').onclick = async function () { if (!PICK) return; var p = PICK; endPick(); await saveGeo(p.lat, p.lng); };
    q('[data-r="herebtn"]').onclick = function () {
      if (!navigator.geolocation) return toast("المتصفح لا يدعم الموقع");
      navigator.geolocation.getCurrentPosition(function (p) { saveGeo(p.coords.latitude, p.coords.longitude); }, function () { toast("لم نتمكن من تحديد موقعك"); }, { enableHighAccuracy: true, timeout: 25000 });
    };
    q('[data-r="savetime"]').onclick = async function () {
      if (!GEO) return toast("حدّد موقع المدرسة أولًا");
      try { var v = q('[data-r="atime"]').value || null; await SB.update("school_geo?school_id=eq." + ME.school_id, { arrive_time: v }); GEO.arrive_time = v; toast("تم حفظ الموعد"); paintBuses(); } catch (e) { toast(e.message); }
    };
  }
  async function saveGeo(lat, lng) {
    try {
      if (GEO) await SB.update("school_geo?school_id=eq." + ME.school_id, { lat: lat, lng: lng, updated_at: new Date().toISOString() });
      else await SB.insert("school_geo", { school_id: ME.school_id, lat: lat, lng: lng });
      await loadGeo(); paintSchool(); if (MAP && GEO) MAP.setView([GEO.lat, GEO.lng], 15); toast("تم حفظ موقع المدرسة");
    } catch (e) { toast(e.message); }
  }
  async function refreshBuses() {
    try { ACTV = await SB.get("trips?select=*&school_id=eq." + ME.school_id + "&ended_at=is.null&order=started_at.asc"); } catch (e) { return; }
    paintBuses();
  }
  var SHOWALL = false, FILTER = "";
  function schedTag(eta) {
    var sd = schedDate(); if (!sd || !eta) return "";
    var diff = Math.round((new Date(eta) - sd) / 60000); if (Math.abs(diff) > 180) return "";
    return diff <= 0 ? '<span class="tag g">في الموعد</span>' : '<span class="tag w">متأخر ' + ar(diff) + " د</span>";
  }
  function paintBuses() {
    var box = q('[data-r="buses"]'); if (!box) return;
    var seen = {};
    if (window.L && MAP) ACTV.forEach(function (t) {
      if (t.lat == null) return; seen[t.id] = 1; var ll = [t.lat, t.lng];
      if (MK[t.id]) MK[t.id].setLatLng(ll); else MK[t.id] = L.marker(ll, { icon: L.divIcon({ className: "", html: '<div class="busm">🚌<small>' + esc(TEAM[t.driver_id] || "باص") + "</small></div>", iconSize: [60, 50] }) }).addTo(MAP);
    });
    Object.keys(MK).forEach(function (id) { if (!seen[id]) { MAP.removeLayer(MK[id]); delete MK[id]; } });
    if (window.L && MAP && !FIT && Object.keys(MK).length) { FIT = true; var b = Object.keys(MK).map(function (id) { var p = MK[id].getLatLng(); return [p.lat, p.lng]; }); if (GEO) b.push([GEO.lat, GEO.lng]); MAP.fitBounds(b, { padding: [40, 40] }); }
    var bf = q('[data-r="bf"]'); if (bf) bf.hidden = ACTV.length <= 8;
    if (!ACTV.length) { FIT = false; box.innerHTML = '<p class="m" style="margin:6px 0 0">لا توجد رحلة جارية. ستظهر هنا فور أن يبدأ أي راعي باص رحلته.</p>'; return; }
    var rows = ACTV.map(function (t) {
      var fresh = t.lat != null && t.pos_at && Date.now() - new Date(t.pos_at) < 45000, eta = t.eta_at ? new Date(t.eta_at) : null, line;
      if (t.lat == null) line = "في انتظار الموقع";
      else if (!fresh) line = "انقطعت الإشارة منذ " + dur(Date.now() - new Date(t.pos_at));
      else if (t.direction === "to_school") line = eta ? (eta - Date.now() < 60000 ? "وصل أو على وشك الوصول" : "يصل " + hm(eta) + " · بعد " + dur(eta - Date.now())) + " " + schedTag(eta) : (GEO ? "جاري حساب الوقت…" : "حدّد موقع المدرسة");
      else line = "في طريق العودة";
      var late = fresh && eta && schedDate() && Math.round((eta - schedDate()) / 60000) > 0 && Math.abs(Math.round((eta - schedDate()) / 60000)) <= 180;
      return { t: t, name: TEAM[t.driver_id] || "باص", line: line, fresh: fresh, late: late, key: fresh && eta ? +eta : 9e15 };
    }).sort(function (a, c) { return a.key - c.key; });
    var nLate = rows.filter(function (r) { return r.late; }).length, nStale = rows.filter(function (r) { return r.t.lat != null && !r.fresh; }).length;
    var list = rows;
    if (FILTER) list = rows.filter(function (r) { return r.name.indexOf(FILTER) >= 0; });
    var shown = (!FILTER && !SHOWALL) ? list.slice(0, 12) : list;
    box.innerHTML = '<p style="margin:4px 0"><b>' + ar(rows.length) + " باص يعمل الآن</b>" + (nLate ? ' · <span class="tag w">' + ar(nLate) + " متأخر</span>" : "") + (nStale ? ' · <span class="tag">' + ar(nStale) + " بلا إشارة</span>" : "") + "</p>" +
      shown.map(function (r) { return '<div class="brow" data-id="' + esc(r.t.id) + '"><div><b>' + esc(r.name) + '</b> <span class="tag">' + (r.t.direction === "to_school" ? "إلى المدرسة" : "إلى البيوت") + '</span></div><div class="m">' + r.line + "</div></div>"; }).join("") +
      (!FILTER && !SHOWALL && list.length > 12 ? '<button class="g" data-r="showall">عرض كل الباصات (' + ar(list.length) + ")</button>" : "") +
      (FILTER && !list.length ? '<p class="m">لا يوجد باص بهذا الاسم</p>' : "");
  }
  async function refreshStats() {
    var box = q('[data-r="stats"]'); if (!box) return;
    var trips = [], evs = [];
    try {
      var since = new Date(Date.now() - 30 * 86400000).toISOString();
      trips = await SB.get("trips?select=*&school_id=eq." + ME.school_id + "&started_at=gte." + since + "&order=started_at.desc&limit=1000");
      evs = await SB.get("bus_events?select=*&school_id=eq." + ME.school_id + "&at=gte." + since + "&order=at.desc&limit=1000");
    } catch (e) { box.innerHTML = '<div class="err">' + esc(e.message) + "</div>"; return; }
    var done = trips.filter(function (t) { return t.ended_at; }).map(function (t) { return { t: t, ms: new Date(t.ended_at) - new Date(t.started_at) }; });
    var by = {}; evs.forEach(function (e) { (by[e.trip_id] = by[e.trip_id] || []).push(e); });
    var delays = {}; evs.filter(function (e) { return e.kind === "delay"; }).forEach(function (e) { var k = e.label || "غير محدد"; delays[k] = (delays[k] || 0) + 1; });
    var dl = Object.keys(delays).sort(function (a, b) { return delays[b] - delays[a]; }), mx = dl.length ? delays[dl[0]] : 1;
    var avgAll = done.length ? done.reduce(function (s, x) { return s + x.ms; }, 0) / done.length : 0, longest = done.reduce(function (m, x) { return x.ms > m ? x.ms : m; }, 0);
    box.innerHTML = '<div class="c"><h2>إحصاءات آخر ٣٠ يومًا</h2><div class="kv"><span>عدد الرحلات المنتهية</span><span>' + ar(done.length) + '</span></div><div class="kv"><span>متوسط مدة الرحلة</span><span>' + (avgAll ? dur(avgAll) : "—") + '</span></div><div class="kv"><span>أطول رحلة</span><span>' + (longest ? dur(longest) : "—") + '</span></div><div class="kv"><span>عدد التأخيرات المسجلة</span><span>' + ar(dl.reduce(function (s, k) { return s + delays[k]; }, 0)) + "</span></div></div>" +
      '<div class="c"><h2>أسباب التأخير</h2>' + (dl.length ? dl.map(function (k) { return '<div class="bar"><span style="width:130px">' + esc(k) + '</span><span class="t"><i style="width:' + Math.round(delays[k] / mx * 100) + '%"></i></span><b>' + ar(delays[k]) + "</b></div>"; }).join("") : '<p class="m">لا تأخيرات مسجلة</p>') + "</div>" +
      '<div class="c"><h2>آخر الرحلات</h2>' + (done.length ? done.slice(0, 12).map(function (x) { var d = (by[x.t.id] || []).filter(function (e) { return e.kind === "delay"; }).length; return '<div class="kv"><span>' + esc(TEAM[x.t.driver_id] || "باص") + " · " + new Date(x.t.started_at).toLocaleDateString("ar-OM", { day: "numeric", month: "short" }) + " · " + (x.t.direction === "to_school" ? "إلى المدرسة" : "إلى البيوت") + "</span><span>" + dur(x.ms) + (d ? ' · <span class="tag w">' + ar(d) + " تأخير</span>" : "") + "</span></div>"; }).join("") : '<p class="m">لا رحلات منتهية بعد</p>') + "</div>";
  }

  window.BusUI = {
    mount: function (el, me) {
      this.unmount(); R = el; ME = me; R.classList.add("bus-root");
      if (!document.getElementById("bus-css")) { var s = document.createElement("style"); s.id = "bus-css"; s.textContent = CSS; document.head.appendChild(s); }
      if (!me || !me.allowed) { R.innerHTML = '<div class="err">اشتراك المدرسة منتهٍ أو موقوف. تواصل مع إدارة المنصة.</div>'; return; }
      if (me.role === "driver") driver(); else if (me.role === "principal") principal();
      else R.innerHTML = '<div class="c"><p>هذه الصفحة لراعي الباص ومديرة المدرسة فقط.</p></div>';
    },
    unmount: function () { stopAll(); untrack(); if (MAP) { try { MAP.remove(); } catch (e) {} } MAP = MAPEL = SCH = PICKMK = null; MK = {}; FIT = false; PICKMODE = false; GEO = null; ACTV = []; DRV = { eta: null, trip: null }; if (R) { R.innerHTML = ""; R = null; } }
  };
})();
