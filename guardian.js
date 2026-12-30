/* متابعة ولي الأمر بكود الربط.
   الطالب: صفحة #/link فيها كود ربط من ٦ حروف (مش رقم الحساب)، يبعته لأهله. الكود يربط ١٠ حسابات بالكتير،
           ويقدر يغيّره (الكود القديم يوقف والمرتبطين يفضلوا)، ويشوف المرتبطين ويشيل أي حد.
   ولي الأمر: يختار «ولي أمر» في أول شاشة، يدخل بجوجل بتاعه، يكتب الكود، ويوافق. ده بيبعت طلب للطالب،
           والطالب لازم يوافق عليه من صفحة #/link قبل ما ولي الأمر يشوف أي حاجة (الكود لوحده مش كفاية).
           موافقة ولي الأمر + تأكيد الطالب هي اللي بتسمح بحفظ تقدّم الطالب الأقل من ١٨ سنة على النت (auth.js).
   ما فيش أي إيميلات من Firebase. ولي الأمر مش مربوط بقفل الجهاز الواحد، ومالوش نسخة تقدّم.

   في قاعدة البيانات (القواعد في firestore.rules):
     links/{code}                 = {kid, n, g, at}   الكود ← حساب الطالب، n = عدد المرتبطين (١٠ بالكتير)، والكود بينتهي بعد ٧ أيام من at
     users/{kid}/meta/link        = {c}               الكود الحالي (الطالب بس)
     users/{kid}/guardians/{gid}  = {c, at, em, ok, ak} طلب ولي الأمر + وقت موافقته (em = إيميله مخفي)،
                                                     ok:true + ak = الطالب وافق (قبلها الطلب مستني)
     users/{kid}/share/sum        = ملخص التقدّم اللي ولي الأمر يشوفه (من غير المذكرات ولا الاسم)
     guardians/{gid}/kids/{kid}   = {at}              قائمة أولاد ولي الأمر */
(function () {
  "use strict";
  if (!window.UI) return;

  const AL = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";   // من غير الحروف اللي بتتلخبط: O/0 و I/1/L
  const MAX = 10, TRIES = 5, LOCK_MS = 36e5, DAY = 864e5, CODE_DAYS = 7;

  /* ---------- CSS ---------- */
  const css = document.createElement("style");
  css.id = "guard-css";
  css.textContent = `
.g-wrap{min-height:100vh;display:flex;flex-direction:column;gap:16px;padding:16px 16px 96px}
.g-top{display:flex;align-items:center;gap:8px}
.g-top h1{flex:1;margin:0;font-family:var(--f-display);font-weight:900;font-size:1.35rem;line-height:1.4}
.g-top .u-back{width:44px;height:44px;display:grid;place-items:center;border:0;background:none;color:var(--ink);font-size:1.4rem;flex:none}
.g-p{margin:0;color:var(--muted);line-height:1.7}
.g-code{background:#14213d;color:#fff;border-radius:24px;padding:20px 18px;display:flex;flex-direction:column;align-items:center;gap:12px;box-shadow:inset 0 0 0 2px var(--gold)}
.g-code small{font-size:.9rem;color:#d5def5}
.g-code .c{direction:ltr;font-family:var(--f-display);font-weight:900;font-size:2.4rem;letter-spacing:6px;line-height:1.2}
.g-code .r{display:flex;gap:8px;width:100%}
.g-gold{flex:1;height:46px;border-radius:14px;border:0;background:var(--gold);color:#3b2600;font-family:var(--f-display);font-weight:900;font-size:.95rem;display:flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;text-decoration:none}
.g-white{flex:none;min-width:96px;height:46px;border-radius:14px;border:0;background:#fff;color:#14213d;font-family:var(--f-display);font-weight:900;font-size:.95rem;cursor:pointer}
.g-sh{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
.g-sh b{font-family:var(--f-display);font-size:1.05rem}
.g-sh span{font-size:.88rem;font-weight:700;color:var(--muted)}
.g-meter{height:8px;border-radius:999px;background:var(--line);overflow:hidden}
.g-meter i{display:block;height:100%;background:var(--btn);border-radius:999px}
.g-list{background:var(--surface);border-radius:20px;box-shadow:inset 0 0 0 1.5px var(--line);overflow:hidden}
.g-li{display:flex;align-items:center;gap:12px;padding:12px 14px}
.g-li+.g-li{border-top:1.5px solid var(--line)}
.g-av{flex:none;width:42px;height:42px;border-radius:50%;background:var(--paper);color:var(--accent);display:grid;place-items:center;font-family:var(--f-display);font-weight:900}
.g-li .t{flex:1;min-width:0;display:flex;flex-direction:column}
.g-li .t small{color:var(--muted);font-size:.85rem}
.g-del{flex:none;min-height:40px;padding:0 12px;border-radius:12px;border:0;background:color-mix(in srgb,var(--bad,#c02f3a) 12%,transparent);color:var(--bad,#c02f3a);font:inherit;font-weight:700;cursor:pointer}
.g-warn{display:flex;gap:10px;align-items:flex-start;background:var(--gold-soft);color:var(--on-gold);border-radius:16px;padding:12px 14px;font-size:.92rem;line-height:1.6}
.g-in{direction:ltr;text-align:center;height:64px;border-radius:16px;border:2px solid var(--line);background:var(--surface);color:var(--ink);font-family:var(--f-display);font-weight:900;font-size:1.9rem;letter-spacing:8px;text-transform:uppercase;width:100%}
.g-in:focus{outline:0;border-color:var(--btn)}
.g-err{color:var(--bad,#c02f3a);font-weight:700;min-height:1.5em;margin:-6px 0 0}
.g-card{background:var(--surface);border-radius:20px;box-shadow:inset 0 0 0 1.5px var(--line);padding:16px;display:flex;flex-direction:column;gap:12px}
.g-card h3{margin:0;font-family:var(--f-display);font-weight:900;font-size:1.05rem}
.g-ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.g-ul li{display:flex;gap:10px;align-items:flex-start;line-height:1.6}
.g-ul svg{flex:none;width:20px;height:20px;margin-top:3px}
.g-chips{display:flex;gap:8px;flex-wrap:wrap}
.g-chip{min-height:40px;padding:0 16px;border-radius:999px;border:0;background:var(--surface);box-shadow:inset 0 0 0 1.5px var(--line);color:var(--ink);font:inherit;font-weight:700;cursor:pointer}
.g-chip.on{background:var(--btn);color:#fff;box-shadow:none}
.g-dots{display:flex}
.g-dots span{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:.8rem;color:var(--muted)}
.g-dots i{width:30px;height:30px;border-radius:50%;background:var(--surface);box-shadow:inset 0 0 0 1.5px var(--line)}
.g-dots i.on{background:var(--ok,#1e7a4f);box-shadow:none}
.g-dots i.now{box-shadow:inset 0 0 0 2px var(--btn)}
.g-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.g-stats div{background:var(--paper);border-radius:14px;padding:10px 12px;display:flex;flex-direction:column;gap:2px}
.g-stats b{font-family:var(--f-display);font-weight:900;font-size:1.3rem}
.g-stats small{color:var(--muted);font-size:.8rem}
.g-sub{display:flex;flex-direction:column;gap:6px}
.g-sub .h{display:flex;justify-content:space-between;gap:8px;font-size:.95rem}
.g-sub .h span{color:var(--muted)}
.g-sub small{color:var(--muted);font-size:.82rem}
.g-row{display:flex;gap:10px;align-items:center;padding:10px 0;border-top:1.5px solid var(--line)}
.g-row .t{flex:1;min-width:0;display:flex;flex-direction:column}
.g-row .t small{color:var(--muted);font-size:.82rem}
.g-row .dot{flex:none;width:10px;height:10px;border-radius:50%;background:var(--bad,#c02f3a)}
.g-wk{display:flex;flex-direction:column;gap:8px;padding:12px 0;border-top:1.5px solid var(--line)}
.g-wk .h{display:flex;gap:10px;align-items:flex-start}
.g-wk .t{flex:1;min-width:0;display:flex;flex-direction:column}
.g-wk .t b{line-height:1.5;overflow-wrap:anywhere}
.g-wk .t small{color:var(--muted);font-size:.82rem}
.g-wk .p{font-family:var(--f-display);font-size:1.15rem;color:var(--mid,#b45309);flex:none}
.g-wk .p.lo{color:var(--bad,#c02f3a)}
.g-wk .bar{position:relative;height:8px;border-radius:99px;background:color-mix(in srgb,var(--line) 70%,transparent)}
.g-wk .bar i{position:absolute;inset-block:0;inset-inline-start:0;border-radius:99px;background:var(--mid,#b45309);min-width:6px}
.g-wk .bar i.lo{background:var(--bad,#c02f3a)}
.g-wk .bar s{position:absolute;inset-block:-3px;inset-inline-start:60%;width:3px;border-radius:2px;background:var(--ink);opacity:.5}
.g-wk .r{display:flex;gap:8px;flex-wrap:wrap}
.g-wkb{flex:1 1 130px;min-height:44px;border-radius:12px;border:0;font:inherit;font-weight:700;font-size:.88rem;display:flex;align-items:center;justify-content:center;gap:6px;text-decoration:none;cursor:pointer;background:color-mix(in srgb,var(--btn) 14%,var(--surface));color:var(--accent)}
.g-wkb.wa{background:none;box-shadow:inset 0 0 0 1.5px var(--line);color:var(--ink)}
.g-wkb svg,.g-gold svg{width:18px;height:18px}
.g-bars{height:120px;display:flex;align-items:flex-end;gap:6px}
.g-bars i{flex:1;border-radius:6px 6px 2px 2px;background:var(--btn);min-height:4px}
.g-bars i.z{background:var(--line)}
.g-bars i.now{background:var(--gold)}
.g-lnk{border:0;background:none;color:var(--accent);font:inherit;font-weight:700;min-height:44px;cursor:pointer}
.g-red{border:0;background:none;color:var(--bad,#c02f3a);font:inherit;font-weight:700;min-height:44px;cursor:pointer}
`;
  document.head.appendChild(css);

  /* ---------- أدوات ---------- */
  const role = () => { try { return localStorage.getItem("mp_role") || ""; } catch (e) { return ""; } };
  const lsGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const SVG = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I_WA = SVG('<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/>');
  const I_OK = '<svg viewBox="0 0 24 24" fill="none" stroke="#1e7a4f" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const I_NO = '<svg viewBox="0 0 24 24" fill="none" stroke="#c02f3a" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const I_WARN = SVG('<path d="M12 3l9 16H3z"/><path d="M12 10v4M12 17v.5"/>');
  const top = (title, h) => `<div class="g-top"><button class="u-back" aria-label="رجوع" onclick="${h ? `location.hash='${h}'` : "history.length>1?history.back():(location.hash='')"}">→</button><h1>${title}</h1><span style="width:44px"></span></div>`;
  const fmt = c => c.slice(0, 3) + " · " + c.slice(3);
  const accNo = uid => ar(parseInt(String(uid).replace(/[^0-9a-f]/gi, "").slice(-6) || "0", 16) % 90000 + 10000);   // نفس «رقم حسابك» في حسابي
  const mask = em => String(em || "").replace(/^(.).*(@.*)$/, "$1•••••$2");
  const cleanCode = s => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "").split("").filter(ch => AL.indexOf(ch) >= 0).join("").slice(0, 6);
  function newCode() {
    const a = new Uint32Array(6); (window.crypto || window.msCrypto).getRandomValues(a);
    return Array.prototype.map.call(a, x => AL[x % AL.length]).join("");
  }
  const weekStart = t => { const x = new Date(t); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - x.getDay()); return x.getTime(); };   // الأسبوع يبدأ الأحد، زي باقي المنصة
  const ago = ms => { if (!ms) return ""; const m = Math.round((Date.now() - ms) / 6e4); if (m < 2) return "دلوقتي"; if (m < 60) return "من " + ar(m) + " دقيقة"; const h = Math.round(m / 60); if (h < 24) return "من " + ar(h) + " ساعة"; const d = Math.round(h / 24); return d === 1 ? "أمس" : "من " + ar(d) + " يوم"; };
  /* الكود بيشتغل ٧ أيام من وقت عمله (at من ساعة السيرفر). القواعد في firestore.rules بتمنع الكود القديم كمان. */
  const linkEnd = v => v && v.at && v.at.toMillis ? v.at.toMillis() + CODE_DAYS * DAY : 0;
  const linkOld = v => { const e = linkEnd(v); return !!e && Date.now() > e; };
  const approved = v => !!(v && v.ok === true && v.ak);   // ولي الأمر وافق، والطالب أكّد إنه هو
  const ERR = e => e && e.code === "permission-denied" ? "متابعة ولي الأمر لسه مش متفعّلة على المنصة. جرّب بعدين." : e && /unavailable|network/.test(e.code || e.message || "") ? "مفيش اتصال بالنت. جرّب تاني." : "حصلت مشكلة. جرّب تاني.";

  /* Firebase: نستعمل نفس المحمّل والدخول بتوع auth.js */
  const ready = () => window.ACC && ACC.prepare ? ACC.prepare().then(() => { if (!window.firebase || !firebase.auth) throw new Error("no fb"); return firebase; }) : Promise.reject(new Error("no acc"));
  const me = () => ready().then(f => new Promise(res => { const un = f.auth().onAuthStateChanged(u => { un(); res(u); }); }));
  const db = () => firebase.firestore();
  const TS = () => firebase.firestore.FieldValue.serverTimestamp();
  const off = () => !window.ACC || SETTINGS.accountsOff;

  /* ---------- ملخص التقدّم اللي ولي الأمر يشوفه (بيتحسب على جهاز الطالب) ---------- */
  function buildSum() {
    const d = PG.d, g = PREF.load().grade || "", now = Date.now(), wk0 = weekStart(now), L = PG.level();
    const lvBest = l => { let best = -1; LEVELS.forEach(lv => { const b = d.best["lesson:" + l.id + ":" + lv.id], n = lvCount(l, lv.id); if (b && n) best = Math.max(best, Math.min(1, (b.s || 0) / n)); }); return best; };
    const subs = SUBJECTS.map(s => {
      const ls = LESSONS.filter(l => l.grade === g && l.subject === s.id); if (!ls.length) return null;
      const sc = ls.map(lvBest).filter(x => x >= 0);
      return { id: s.id, o: ls.filter(l => d.opened[l.id]).length, n: ls.length, a: sc.length ? Math.round(sc.reduce((x, y) => x + y, 0) / sc.length * 100) : -1 };
    }).filter(Boolean);
    const tests = Object.keys(d.best).filter(k => k.indexOf("test:") === 0).map(k => {
      const id = k.split(":")[1], u = UN.find(x => x.id === id); if (!u) return null;
      return { t: String(u.title || "").slice(0, 60), sj: u.subject || "", s: d.best[k].s || 0, n: tCount(u) || 0 };
    }).filter(Boolean).slice(-8);
    const wrong = {};
    d.wrong.forEach(w => { const s = w.subject || "_"; const o = wrong[s] || (wrong[s] = { n: 0, w: 0 }); o.n++; if ((w.ts || 0) > now - 7 * DAY) o.w++; });
    const opened = Object.keys(d.opened).map(k => d.opened[k]);
    return {
      v: 1, g, pts: d.pts, lv: { n: L.cur.n, name: String(L.cur.name || ""), pct: L.pct, left: L.left, next: L.nxt ? L.nxt.n : 0 },
      st: PG.streak(), best: PG.longest(), days: d.days.slice(-120),
      wk: d.week && d.week.wk === dayKey(new Date(wk0 + 12 * 36e5)) ? d.week.pts || 0 : 0,
      nw: opened.filter(t => t > wk0).length, op: opened.length,
      subs, tests, wrong,
      // الدروس اللي أعلى درجة فيها تحت ٦٠٪ (نفس قايمة صفحة «نقاط ضعفي» عند الطالب)
      weak: PG.weak().slice(0, 20).map(x => ({ id: x.l.id, t: String(x.l.title || "").slice(0, 60), sj: x.l.subject || "", p: x.pct, at: x.at || 0, w: x.w })),
      last: d.last ? { t: String(d.last.title || "").slice(0, 60), s: d.last.score || 0, n: d.last.total || 0, ts: d.last.ts || 0 } : null
    };
  }
  let sumBusy = false, sumAgain = false, linkAt = 0, sumTry = 0;
  /* كود الربط: نصدّق النسخة المحفوظة على الجهاز لو بتاعة نفس الحساب، ولو مش موجودة نسأل النت (مرة كل دقيقتين بالكتير) */
  function linkOf(uid, force) {
    const L = lsGet("mp_link", null);
    if (L && L.u === uid && L.c) return Promise.resolve(L);
    if (!force && Date.now() - linkAt < 2 * 6e4) return Promise.resolve(null);
    return db().collection("users").doc(uid).collection("meta").doc("link").get().then(x => {
      linkAt = Date.now();
      const c = x.exists ? (x.data() || {}).c : "";
      if (!c) return null;
      lsSet("mp_link", { u: uid, c }); return { u: uid, c };
    });
  }
  /* يرفع الملخص لو الطالب عنده كود ربط، ولو اتغيّر من آخر مرة.
     ما بنستناش المزامنة تخلص "ok": الملخص ليه قاعدة لوحده، فلو المزامنة اتعطلت لأي سبب ولي الأمر برضه يشوف. */
  function pushSum(force) {
    if (role() === "guardian" || !window.ACC || !ACC.on() || typeof PG === "undefined") return Promise.resolve();
    if (sumBusy) { sumAgain = true; return Promise.resolve(); }
    const s = ACC.state(); if (!s.user || /^(off|sync|devlock|guard|consent|age)$/.test(s.status || "")) return Promise.resolve();
    const uid = s.user.uid, body = buildSum(), h = JSON.stringify(body), was = lsGet("mp_sum_h", null);
    if (!force && was && was.u === uid && was.h === h && Date.now() - was.t < 6 * 36e5) return Promise.resolve();
    sumBusy = true;
    return linkOf(uid, force).then(L => {
      if (!L) return;
      body.at = Date.now(); body.t = TS();
      return db().collection("users").doc(uid).collection("share").doc("sum").set(body).then(() => { sumTry = 0; lsSet("mp_sum_h", { u: uid, h, t: Date.now() }); });
    }).catch(() => {
      if (sumTry < 4) { sumTry++; setTimeout(() => pushSum(true), 15000 * sumTry); }   // النت قطع أو حاجة: نجرّب تاني بعد شوية
    }).then(() => {
      sumBusy = false;
      if (sumAgain) { sumAgain = false; setTimeout(() => pushSum(false), 500); }
    });
  }
  /* بعد كل حفظ للتقدّم (درس اتفتح، نشاط اتحل) نرفع الملخص بعد ثواني */
  let sumTimer = 0;
  const soonSum = () => { clearTimeout(sumTimer); sumTimer = setTimeout(() => pushSum(false), 3000); };
  /* PG بيتعرّف في index.html بعد الملف ده، فنركّب الربط لما الصفحة تخلص تحميل */
  (function hookSave(n) {
    if (typeof PG !== "undefined" && typeof PG.save === "function") {
      if (PG.save._g) return;
      const baseSave = PG.save;
      PG.save = function () { const r = baseSave.apply(this, arguments); try { soonSum(); } catch (e) {} return r; };
      PG.save._g = 1; return;
    }
    if (n < 40) setTimeout(() => hookSave(n + 1), 250);
  })(0);

  /* ---------- صفحة الطالب: ربط ولي الأمر ---------- */
  function linkPage() {
    document.title = "ربط ولي الأمر · " + SITE.name;
    if (off()) { view.innerHTML = `<div class="g-wrap">${top("ربط ولي الأمر", "#/account")}<p class="g-p">الحسابات متوقفة مؤقتًا، فربط ولي الأمر متوقف كمان.</p></div>`; return; }
    if (!ACC.on()) {
      view.innerHTML = `<div class="g-wrap">${top("ربط ولي الأمر", "#/account")}
        <p class="g-p">عشان بابا أو ماما يتابعوا تقدّمك، ادخل بحساب جوجل الأول. بعدها هيظهرلك كود تبعتهولهم.</p>
        <a class="u-btn" href="#/login">ادخل بحساب جوجل</a></div>`;
      return;
    }
    view.innerHTML = `<div class="g-wrap">${top("ربط ولي الأمر", "#/account")}<p class="g-p">جاري التحميل…</p></div>`;
    let uid = "", code = "", codeEnd = 0, list = [];
    const ref = () => db().collection("users").doc(uid);
    function paint() {
      if (location.hash.indexOf("#/link") !== 0) return;
      const n = list.length, pend = list.filter(x => !x.ok), done = list.filter(x => x.ok);
      const waitC = ACC.state().status === "consent";
      view.innerHTML = `<div class="g-wrap">${top("ربط ولي الأمر", "#/account")}
        ${waitC ? `<div class="g-warn">${I_WARN}<span>تقدّمك محفوظ على جهازك بس لحد ما بابا أو ماما يوافقوا، لأن عمرك أقل من ١٨ سنة. ابعتلهم الكود، ولما طلبهم يوصل هنا وافق عليه.</span></div>` : ""}
        <p class="g-p">ابعت الكود لأبوك أو أمك. يختاروا «أنا ولي أمر» في المنصة ويكتبوه، وهيوصلك طلب هنا توافق عليه. محدش يقدر يشوف تقدّمك إلا لو إنت وافقت. الكود ما بيفتحش حسابك.</p>
        ${pend.length ? `<div class="g-sh"><b>طلبات مستنية موافقتك</b><span>${ar(pend.length)}</span></div>
        <div class="g-list">${pend.map(x => `<div class="g-li"><span class="g-av">؟</span><span class="t"><b dir="ltr" style="text-align:right">${esc(x.em || "ولي أمر")}</b><small>${x.at ? "طلب " + esc(ago(x.at)) : ""}</small></span><button type="button" class="g-gold" data-ok="${esc(x.id)}" style="flex:none;padding:8px 14px">وافق</button><button type="button" class="g-del" data-g="${esc(x.id)}">ارفض</button></div>`).join("")}</div>
        <small class="g-p" style="font-size:.88rem;margin-top:-8px">وافق بس لو ده إيميل بابا أو ماما فعلًا. لو مش عارفه، ارفضه وغيّر الكود.</small>` : ""}
        <div class="g-code"><small>كود الربط بتاعك</small><div class="c">${esc(fmt(code))}</div>
          <div class="r"><button type="button" class="g-gold" id="lkWa">${I_WA}ابعته بالواتساب</button><button type="button" class="g-white" id="lkCp">نسخ</button></div>${codeEnd ? `<small>الكود شغال لحد ${esc(new Date(codeEnd).toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long" }))}، وبعدها بيتغيّر لوحده. اللي مربوطين بيفضلوا مربوطين.</small>` : ""}</div>
        <div class="g-sh"><b>الحسابات المرتبطة</b><span>${ar(n)} من ${ar(MAX)}</span></div>
        <div class="g-meter" style="margin-top:-8px"><i style="width:${n / MAX * 100}%"></i></div>
        ${done.length ? `<div class="g-list">${done.map((x, i) => `<div class="g-li"><span class="g-av">${ar(i + 1)}</span><span class="t"><b dir="ltr" style="text-align:right">${esc(x.em || "ولي أمر")}</b><small>${x.at ? "اترّبط " + esc(ago(x.at)) : ""}</small></span><button type="button" class="g-del" data-g="${esc(x.id)}">شيل</button></div>`).join("")}</div>`
          : `<div class="u-tbox">لسه مفيش حد مربوط. لما حد يكتب الكود ويبعت طلب، هيظهر هنا عشان توافق عليه.</div>`}
        <div class="g-warn">${I_WARN}<span>شفت حساب ما تعرفوش؟ شيله، وبعدها غيّر الكود عشان محدش تاني يستعمله.</span></div>
        <button type="button" class="u-btn line" id="lkNew">غيّر الكود</button></div>`;
      const msg = "ده كود الربط بتاعي في " + SITE.name + ": " + code + "\nافتح المنصة واختار «أنا ولي أمر» واكتب الكود: " + location.origin + location.pathname + "#/guardian";
      document.getElementById("lkWa").onclick = () => { window.open("https://wa.me/?text=" + encodeURIComponent(msg), "_blank", "noopener"); };
      document.getElementById("lkCp").onclick = () => { (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject()).then(() => toast("اتنسخ الكود"), () => toast("الكود: " + code)); };
      document.getElementById("lkNew").onclick = () => {
        if (!confirm("نغيّر الكود؟ الكود القديم هيوقف، واللي مربوطين هيفضلوا مربوطين.")) return;
        makeCode(code).then(paint, e => toast(ERR(e)));
      };
      view.querySelectorAll("[data-ok]").forEach(b => b.onclick = () => {
        const x = list.find(y => y.id === b.dataset.ok); if (!x) return;
        if (!confirm("توافق إن " + (x.em || "ولي الأمر ده") + " يشوف تقدّمك؟ وافق بس لو ده بابا أو ماما.")) return;
        b.disabled = true;
        ref().collection("guardians").doc(x.id).update({ ok: true, ak: TS() }).then(() => {
          x.ok = true; toast("تمام! ولي أمرك يقدر يتابعك دلوقتي");
          try { localStorage.removeItem("mp_gok"); } catch (e) {}
          if (window.ACC && ACC.sync) ACC.sync(); pushSum(true); paint();
        }, e => { b.disabled = false; toast(ERR(e)); });
      });
      view.querySelectorAll("[data-g]").forEach(b => b.onclick = () => {
        const isP = !(list.find(y => y.id === b.dataset.g) || {}).ok;
        if (!confirm(isP ? "نرفض الطلب ده؟" : "نشيل ولي الأمر ده؟ مش هيقدر يشوف تقدّمك تاني إلا لو بعت طلب جديد وإنت وافقت.")) return;
        b.disabled = true;
        const gid = b.dataset.g, B = db().batch();
        B.delete(ref().collection("guardians").doc(gid));
        B.delete(db().collection("guardians").doc(gid).collection("kids").doc(uid));
        B.commit().then(() => { list = list.filter(x => x.id !== gid); try { localStorage.removeItem("mp_gok"); } catch (e) {} return fixCount(); }).then(paint, e => { b.disabled = false; toast(ERR(e)); });
      });
    }
    /* كود جديد: لو الكود موجود عند حد تاني القواعد بترفض، فنجرّب كود تاني */
    function makeCode(old, tries) {
      tries = tries || 0; const c = newCode(), B = db().batch();
      if (old) B.delete(db().collection("links").doc(old));
      B.set(db().collection("links").doc(c), { kid: uid, n: list.length, g: PREF.load().grade || "", at: TS() });
      B.set(ref().collection("meta").doc("link"), { c });
      return B.commit().then(() => { code = c; codeEnd = Date.now() + CODE_DAYS * DAY; lsSet("mp_link", { u: uid, c }); pushSum(true); },
        e => { if (e && e.code === "permission-denied" && tries < 3) return makeCode(old, tries + 1); throw e; });
    }
    /* عدد المرتبطين في الكود لازم يساوي القائمة (ولي أمر ممكن يكون فكّ الربط من عنده) */
    function fixCount() { return db().collection("links").doc(code).update({ n: list.length }).catch(() => {}); }
    me().then(u => {
      if (!u) { location.replace("#/login"); return; }
      uid = u.uid;
      return Promise.all([ref().collection("meta").doc("link").get(), ref().collection("guardians").get()]).then(r => {
        list = r[1].docs.map(x => { const v = x.data() || {}; return { id: x.id, em: v.em || "", ok: approved(v), at: v.at && v.at.toMillis ? v.at.toMillis() : 0 }; }).sort((a, b) => a.at - b.at);
        const c = r[0].exists ? (r[0].data() || {}).c : "";
        if (!c) return makeCode("");
        code = c; lsSet("mp_link", { u: uid, c });
        return db().collection("links").doc(c).get().then(x => {
          if (!x.exists || (x.data() || {}).kid !== uid) return makeCode("");   // الكود اتمسح: نعمل واحد جديد
          if (linkOld(x.data())) return makeCode(c);   // عدّى ٧ أيام: كود جديد، والمربوطين زي ما هم
          codeEnd = linkEnd(x.data());
          if ((x.data() || {}).n !== list.length) return fixCount();
        }).then(() => { pushSum(true); });
      }).then(paint);
    }).catch(e => { if (location.hash.indexOf("#/link") === 0) view.innerHTML = `<div class="g-wrap">${top("ربط ولي الأمر", "#/account")}<p class="g-p">${esc(ERR(e))}</p><button class="u-btn line" onclick="route()">جرّب تاني</button></div>`; });
  }

  /* ---------- ولي الأمر ---------- */
  let G = { uid: "", em: "", kids: [], sel: "", sums: {}, pend: null };
  const labels = () => lsGet("mp_kid_names", {});
  const kidName = id => labels()[id] || ("حساب " + accNo(id));
  function signInView() {
    view.innerHTML = `<div class="g-wrap">${top("متابعة ولدك", "#/welcome")}
      <p class="g-p">ادخل بحساب جوجل بتاعك إنت (مش حساب ولدك). بعدها تكتب كود الربط اللي في حساب ولدك أو بنتك.</p>
      <div class="u-tbox"><b>هتشوف:</b> أيام المذاكرة والنقاط والمستوى، والدروس ونتائج الاختبارات لكل مادة، والمواد اللي محتاجة مراجعة.<br><b>مش هتشوف:</b> مذكراته الخاصة، ومش هتقدر تغيّر حاجة في حسابه.</div>
      <button type="button" class="u-gbtn" id="gIn"><svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.8 6C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.8-6C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.8-6z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.8 6C6.6 42.6 14.6 48 24 48z"/></svg>الدخول بحساب جوجل</button></div>`;
    if (ACC.prepare) ACC.prepare();
    if (ACC.inAppBox) ACC.inAppBox();
    const b = document.getElementById("gIn");
    b.onclick = () => { b.disabled = true; ACC.signIn().then(() => route(), e => { b.disabled = false; if (e && e.code === "inapp") return; toast(e && e.code === "auth/popup-closed-by-user" ? "قفلت نافذة جوجل قبل ما تختار حسابك." : "تعذّر الدخول. جرّب تاني."); }); };
  }
  function lockLeft() { const L = lsGet("mp_glock", null); return L && L.until > Date.now() ? L.until - Date.now() : 0; }
  function addView() {
    const left = lockLeft();
    view.innerHTML = `<div class="g-wrap">${top("اكتب كود الربط", G.kids.length ? "#/guardian" : "#/welcome")}
      <p class="g-p">هتلاقيه في حساب ولدك أو بنتك، في «حسابي» ← «ربط ولي الأمر». ٦ حروف وأرقام.</p>
      <input class="g-in" id="gCode" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="9" aria-label="كود الربط" placeholder="K7M4QP" ${left ? "disabled" : ""}>
      <p class="g-err" id="gErr" role="alert">${left ? "استنى " + ar(Math.ceil(left / 6e4)) + " دقيقة وجرّب تاني." : ""}</p>
      <div class="u-tbox" style="display:flex;gap:10px;align-items:center"><span class="g-av" style="width:36px;height:36px">${esc((G.em || "?").charAt(0).toUpperCase())}</span><span style="flex:1;min-width:0">داخل بحساب: <b dir="ltr">${esc(mask(G.em))}</b></span><button type="button" class="g-lnk" id="gOut">غيّر</button></div>
      <small class="g-p" style="font-size:.9rem">عندك ${ar(TRIES)} محاولات. لو الكود غلط ${ar(TRIES)} مرات، تستنى ساعة وتجرّب تاني.</small>
      <div style="flex:1"></div>
      <button class="u-btn" id="gGo" ${left ? "disabled" : ""}>تحقّق من الكود</button></div>`;
    const inp = document.getElementById("gCode"), err = document.getElementById("gErr"), go = document.getElementById("gGo");
    inp.oninput = () => { const c = cleanCode(inp.value); inp.value = c; err.textContent = ""; };
    inp.onkeydown = e => { if (e.key === "Enter") go.click(); };
    document.getElementById("gOut").onclick = () => ACC.signOut().then(() => route());
    go.onclick = () => {
      const c = cleanCode(inp.value);
      if (c.length !== 6) { err.textContent = "الكود ٦ حروف وأرقام."; inp.focus(); return; }
      if (lockLeft()) return;
      go.disabled = true;
      const bad = m => { const L = lsGet("mp_glock", { n: 0 }); L.n = (L.n || 0) + 1; if (L.n >= TRIES) { L.until = Date.now() + LOCK_MS; L.n = 0; } lsSet("mp_glock", L); err.textContent = L.until > Date.now() ? "غلطت " + ar(TRIES) + " مرات. استنى ساعة وجرّب تاني." : m; go.disabled = !!L.until && L.until > Date.now(); inp.disabled = go.disabled; };
      db().collection("links").doc(c).get().then(x => {
        if (!x.exists) { bad("الكود ده مش صح. اتأكد منه من حساب ولدك."); return; }
        const v = x.data() || {};
        if (linkOld(v)) { go.disabled = false; err.textContent = "الكود ده انتهى. خلّي ولدك يفتح صفحة «ربط ولي الأمر» من حسابه ويبعتلك الكود الجديد."; return; }
        if (v.kid === G.uid) { go.disabled = false; err.textContent = "ده كود حسابك إنت. اكتب الكود اللي في حساب ولدك."; return; }
        if (G.kids.some(k => k.id === v.kid)) { go.disabled = false; err.textContent = "الحساب ده مربوط بيك من قبل."; return; }
        if ((v.n || 0) >= MAX) { go.disabled = false; err.textContent = "الكود ده وصل " + ar(MAX) + " حسابات. خلّي ولدك يشيل حساب من عنده."; return; }
        lsSet("mp_glock", null);
        G.pend = { c, kid: v.kid, g: v.g || "" };
        consentView();
      }, e => { go.disabled = false; err.textContent = ERR(e); });
    };
    if (!left) setTimeout(() => inp.focus(), 60);
  }
  function consentView() {
    const P = G.pend; if (!P) { addView(); return; }
    view.innerHTML = `<div class="g-wrap">${top("الموافقة", "#/guardian/add")}
      <div class="g-card" style="flex-direction:row;align-items:center"><span class="g-av" style="width:52px;height:52px;border-radius:16px;background:var(--btn);color:#fff">${sv("user")}</span>
        <span style="flex:1;display:flex;flex-direction:column"><small style="color:var(--muted)">الكود صح. هتربط حسابك بـ</small><b style="font-family:var(--f-display);font-size:1.1rem">حساب رقم ${accNo(P.kid)}${P.g ? " · " + esc(gradeOf(P.g).name) : ""}</b></span></div>
      <small class="g-p" style="font-size:.88rem;margin-top:-8px">رقم الحساب بيظهر لولدك في «حسابي»، اتأكد إنه هو.</small>
      <b style="font-family:var(--f-display)">هتشوف</b>
      <ul class="g-ul"><li>${I_OK}<span>الأيام اللي ذاكر فيها والنقاط والمستوى</span></li><li>${I_OK}<span>الدروس اللي فتحها ونتائج الاختبارات لكل مادة</span></li><li>${I_OK}<span>المواد اللي محتاج يراجعها</span></li></ul>
      <b style="font-family:var(--f-display)">مش هتشوف</b>
      <ul class="g-ul"><li>${I_NO}<span>مذكراته وملاحظاته الخاصة</span></li><li>${I_NO}<span>ومش هتقدر تغيّر أي حاجة في حسابه</span></li></ul>
      <div class="u-tbox">لما تضغط «أوافق وابعت الطلب»، إنت بتأكّد إنك وليّ أمره، وبتسمح للمنصة تحفظ تقدّمه على النت لو عمره أقل من ١٨ سنة. هيوصل طلبك لولدك في صفحة «ربط ولي الأمر»، ولما يوافق عليه هتشوف تقدّمه. تقدر تفك الربط في أي وقت، وولدك بيشوف إنك مربوط وممكن يشيلك.</div>
      <div style="flex:1"></div>
      <button class="u-btn" id="gYes">أوافق وابعت الطلب</button>
      <button class="g-lnk" id="gNo">مش دلوقتي</button></div>`;
    document.getElementById("gNo").onclick = () => { G.pend = null; location.hash = G.kids.length ? "#/guardian" : "#/"; };
    const y = document.getElementById("gYes");
    y.onclick = () => {
      y.disabled = true;
      const B = db().batch();
      B.set(db().collection("users").doc(P.kid).collection("guardians").doc(G.uid), { c: P.c, at: TS(), em: mask(G.em).slice(0, 80), ok: false });   // طلب: الطالب لازم يوافق
      B.update(db().collection("links").doc(P.c), { n: firebase.firestore.FieldValue.increment(1) });
      B.set(db().collection("guardians").doc(G.uid).collection("kids").doc(P.kid), { at: TS() });
      B.commit().then(() => {
        try { if (window.track) track("guardian_link", {}); } catch (e) {}
        G.kids.push({ id: P.kid, at: Date.now() }); G.sel = P.kid; G.pend = null;
        toast("اتبعت الطلب. أول ما ولدك يوافق عليه من حسابه، هتشوف تقدّمه هنا");
        const nm = prompt("تحب تسمّيه إيه؟ (الاسم بيتحفظ على جهازك بس)", "");
        if (nm && nm.trim()) { const L = labels(); L[P.kid] = nm.trim().slice(0, 20); lsSet("mp_kid_names", L); }
        location.hash = "#/guardian";
      }, e => { y.disabled = false; toast(e && e.code === "permission-denied" ? "تعذّر الربط. ممكن الكود انتهى أو اتغيّر أو وصل ١٠ حسابات." : ERR(e)); });
    };
  }

  function dash() {
    const k = G.kids.find(x => x.id === G.sel) || G.kids[0]; G.sel = k.id;
    const S = G.sums[k.id];
    const chips = `<div class="g-chips">${G.kids.map(x => `<button type="button" class="g-chip${x.id === k.id ? " on" : ""}" data-k="${esc(x.id)}">${esc(kidName(x.id))}</button>`).join("")}<button type="button" class="g-chip" aria-label="ربط ولد تاني" onclick="location.hash='#/guardian/add'">+</button></div>`;
    const head = `<div class="g-top"><div style="flex:1;display:flex;flex-direction:column"><small style="color:var(--muted)">أهلًا بيك</small><h1>متابعة أولادك</h1></div><a class="u-chipbtn" href="#/account" aria-label="حسابي">${sv("user")}</a></div>`;
    let body = "";
    if (S === undefined) body = `<p class="g-p">جاري التحميل…</p>`;
    else if (S && S.err) body = `<div class="g-card"><b>${esc(S.err)}</b>${S.gone || S.wait ? `<button class="g-red" data-un="1">${S.wait ? "الغي الطلب" : "شيله من القائمة"}</button>` : ""}</div>`;
    else if (!S) body = `<div class="g-card"><h3>مستنّيين أول تحديث من ولدك</h3><p class="g-p">أول ما ولدك يفتح المنصة وهو داخل بنفس الحساب اللي طلع منه كود الربط، الصفحة دي هتتحدّث لوحدها خلال ثواني. لو فاتت دقيقة ولسه، خليه يفتح صفحة «ربط ولي الأمر» من حسابه مرة.</p><button type="button" class="u-btn line" id="gRef">حدّث دلوقتي</button></div>`;
    else body = sumHtml(S, k.id);
    view.innerHTML = `<div class="g-wrap">${head}${chips}${body}
      ${S && !S.err ? `<button type="button" class="g-gold" style="flex:none;height:50px;font-size:1rem" id="gShare">${SVG('<path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7"/><path d="M12 15V3M7 8l5-5 5 5"/>')}شارك ملخص الأسبوع</button>` : ""}
      <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><button type="button" class="g-lnk" id="gRen">غيّر الاسم</button><button type="button" class="g-red" data-un="1">فك الربط مع ${esc(kidName(k.id))}</button></div></div>`;
    view.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { G.sel = b.dataset.k; dash(); loadSum(G.sel); });
    const rf = document.getElementById("gRef"); if (rf) rf.onclick = () => { rf.disabled = true; rf.textContent = "جاري التحديث…"; refreshSum(k.id); };
    document.getElementById("gRen").onclick = () => { const nm = prompt("الاسم (بيتحفظ على جهازك بس)", labels()[k.id] || ""); if (nm == null) return; const L = labels(); if (nm.trim()) L[k.id] = nm.trim().slice(0, 20); else delete L[k.id]; lsSet("mp_kid_names", L); dash(); };
    view.querySelectorAll("[data-un]").forEach(b => b.onclick = () => {
      if (!confirm("نفك الربط مع " + kidName(k.id) + "؟ مش هتشوف تقدّمه تاني إلا لو كتبت كود جديد.")) return;
      const B = db().batch();
      B.delete(db().collection("users").doc(k.id).collection("guardians").doc(G.uid));
      B.delete(db().collection("guardians").doc(G.uid).collection("kids").doc(k.id));
      B.commit().catch(() => db().collection("guardians").doc(G.uid).collection("kids").doc(k.id).delete()).then(() => {
        stopSum(); G.kids = G.kids.filter(x => x.id !== k.id); delete G.sums[k.id]; G.sel = ""; toast("اتفك الربط");
        if (G.kids.length) dash(); else location.hash = "#/guardian/add";
      }, e => toast(ERR(e)));
    });
    const send = t => { if (navigator.share) navigator.share({ text: t }).catch(() => {}); else window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank", "noopener"); };
    const wl = (S && S.weak) || [], link = id => location.href.split("#")[0] + "#/lesson/" + encodeURIComponent(id);
    view.querySelectorAll("[data-rem]").forEach(b => b.onclick = () => { const x = wl[+b.dataset.rem]; if (!x) return;
      send("يا " + kidName(k.id) + "، درجتك في درس «" + x.t + "» " + ar(x.p) + "٪. راجعه وحلّ أنشطته تاني لحد ما تعدّي ٦٠٪: " + link(x.id)); });
    const wa = document.getElementById("gWkAll");
    if (wa) wa.onclick = () => send("يا " + kidName(k.id) + "، دي الدروس اللي محتاج تراجعها في " + SITE.name + ":\n" + wl.slice(0, 8).map((x, i) => ar(i + 1) + ". " + x.t + " (" + ar(x.p) + "٪)").join("\n") + "\nراجعها وحلّ أنشطتها تاني لحد ما تعدّي ٦٠٪.");
    const sh = document.getElementById("gShare");
    if (sh) sh.onclick = () => {
      const days = weekDays(S.days).filter(Boolean).length;
      const t = "ملخص أسبوع " + kidName(k.id) + " في " + SITE.name + ": ذاكر " + ar(days) + " أيام من ٧، وجاب " + ar(S.wk || 0) + " نقطة، وفتح " + ar(S.nw || 0) + " دروس جديدة. المستوى " + ar(S.lv.n) + ".";
      if (navigator.share) navigator.share({ text: t }).catch(() => {});
      else window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank", "noopener");
    };
    if (window.UI && !view.querySelector(".tabnav")) UI.navMount("home");
  }
  /* أيام الأسبوع الحالي من الأحد للسبت: ذاكر ولا لأ */
  function weekDays(days) {
    const set = new Set(days || []), s = new Date(weekStart(Date.now()) + 12 * 36e5);
    return [0, 1, 2, 3, 4, 5, 6].map(i => { const x = new Date(s); x.setDate(s.getDate() + i); return set.has(dayKey(x)); });
  }
  function sumHtml(S, kid) {
    const wd = weekDays(S.days), today = new Date().getDay(), nm = ["ح", "ن", "ث", "ر", "خ", "ج", "س"];
    const dots = `<div class="g-dots">${wd.map((on, i) => `<span><i class="${on ? "on" : ""}${i === today ? " now" : ""}" role="img" aria-label="${on ? "ذاكر" : "ما ذاكرش"}"></i>${nm[i]}</span>`).join("")}</div>`;
    const last = S.last && S.last.ts ? S.last.ts : 0;
    const week = `<div class="g-card"><div class="g-sh"><h3>الأسبوع ده</h3><span>${S.at ? "آخر تحديث: " + esc(ago(S.at)) : ""}</span></div>${dots}
      <div class="g-stats"><div><b>${ar(wd.filter(Boolean).length)} من ٧</b><small>أيام مذاكرة</small></div><div><b>${ar(S.wk || 0)}</b><small>نقطة</small></div><div><b>${ar(S.nw || 0)}</b><small>دروس جديدة</small></div></div></div>`;
    const lv = S.lv || { n: 1, name: "", pct: 0, left: 0, next: 0 };
    const level = `<div class="pcard" style="margin:0"><div class="r1"><span class="ico">${sv("cup")}</span><span><small>المستوى</small><b>${esc(lv.name)} · المستوى ${ar(lv.n)}</b></span></div>
      <div class="meter" role="progressbar" aria-label="التقدم نحو المستوى التالي" aria-valuenow="${lv.pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${lv.pct}%"></i></div>
      <div class="r2"><span>${ar(S.pts || 0)} نقطة</span><span>${lv.next ? "باقي " + ar(lv.left) + " للمستوى " + ar(lv.next) : "أعلى مستوى"}</span></div>
      <div class="chips2"><span class="pill2 fl">${sv("flame")}${S.st ? "سلسلة " + ar(S.st) + " يوم" : "مفيش سلسلة دلوقتي"}</span><span class="pill2">أطول سلسلة ${ar(S.best || 0)}</span></div></div>`;
    const subs = (S.subs || []).length ? `<div class="g-card"><h3>المواد${S.g ? " · " + esc(gradeOf(S.g).name) : ""}</h3>${S.subs.map(x => { const p = x.n ? Math.round(x.o / x.n * 100) : 0;
      return `<div class="g-sub"><div class="h"><b>${esc(subjOf(x.id).name || x.id)}</b><span>${x.a >= 0 ? "معدّل الأنشطة <b style=\"color:" + (x.a < 60 ? "var(--bad,#c02f3a)" : "var(--ink)") + "\">" + ar(x.a) + "٪</b>" : "لسه ما حلّش أنشطة"}</span></div><div class="g-meter"><i style="width:${p}%"></i></div><small>فتح ${ar(x.o)} من ${ar(x.n)} درس</small></div>`; }).join("")}</div>` : "";
    const rev = Object.keys(S.wrong || {}).filter(s => S.wrong[s].n > 0).sort((a, b) => S.wrong[b].w - S.wrong[a].w || S.wrong[b].n - S.wrong[a].n).slice(0, 4);
    const wk = (S.weak || []).slice(0, 8), oldRev = rev.map(s => `<div class="g-row"><span class="dot"></span><span class="t"><b>${esc(s === "_" ? "مواد متنوعة" : subjOf(s).name || s)}</b><small>${ar(S.wrong[s].n)} سؤال غلط لسه ما اتصلحش${S.wrong[s].w ? "، منهم " + ar(S.wrong[s].w) + " الأسبوع ده" : ""}</small></span></div>`).join("");
    const wkRow = (x, i) => `<div class="g-wk"><div class="h"><span class="t"><b>${esc(x.t)}</b><small>${esc(subjOf(x.sj).name || "")}${x.at ? " · آخر محاولة " + esc(ago(x.at)) : ""}</small></span><b class="p${x.p < 40 ? " lo" : ""}">${ar(x.p)}٪</b></div>
      <div class="bar"><i class="${x.p < 40 ? "lo" : ""}" style="width:${x.p}%"></i><s></s></div>
      <div class="r"><a class="g-wkb" href="#/lesson/${esc(x.id)}">افتح الدرس</a><button type="button" class="g-wkb wa" data-rem="${i}">${I_WA}ابعت له تذكير</button></div></div>`;
    const review = wk.length || rev.length ? `<div class="g-card" style="gap:10px"><div class="g-sh"><h3>محتاج مراجعة</h3>${wk.length ? `<span>${ar((S.weak || []).length)} ${(S.weak || []).length === 1 ? "درس" : "دروس"} تحت ٦٠٪</span>` : ""}</div>
      ${wk.length ? `<small style="color:var(--muted);line-height:1.6">دروس حلّ أنشطتها وأعلى درجة له فيها أقل من ٦٠٪.</small>${wk.map(wkRow).join("")}<button type="button" class="g-gold" id="gWkAll">${I_WA}ابعت له القايمة كلها</button>` : ""}
      ${rev.length ? `${wk.length ? `<b style="font-family:var(--f-display);margin-top:4px">أسئلة غلط لسه ما اتصلحتش</b>` : ""}<div>${oldRev}</div>` : ""}</div>` : "";
    const tests = (S.tests || []).length ? `<div class="g-card" style="gap:4px"><h3 style="margin-bottom:6px">اختبارات الوحدات</h3>${S.tests.slice().reverse().map(x => `<div class="g-row"><span class="t"><b>${esc(x.t)}</b><small>${esc(subjOf(x.sj).name || "")}</small></span><b style="font-family:var(--f-display)">${ar(x.s)}${x.n ? " من " + ar(x.n) : ""}</b></div>`).join("")}</div>` : "";
    const lastA = S.last ? `<div class="u-tbox">آخر نشاط: <b>${esc(S.last.t)}</b>، جاب ${ar(S.last.s)} من ${ar(S.last.n)}${last ? " · " + esc(ago(last)) : ""}</div>` : "";
    const set = new Set(S.days || []), w0 = weekStart(Date.now());
    const wks = []; for (let i = 11; i >= 0; i--) { let c = 0; for (let j = 0; j < 7; j++) { const x = new Date(w0 - i * 7 * DAY + j * DAY + 12 * 36e5); if (set.has(dayKey(x))) c++; } wks.push(c); }
    const bars = `<div class="g-card"><div class="g-sh"><h3>أيام المذاكرة في آخر ١٢ أسبوع</h3><span>الأصفر: الأسبوع ده</span></div><div class="g-bars" role="img" aria-label="أيام المذاكرة في كل أسبوع">${wks.map((c, i) => `<i class="${i === 11 ? "now" : c ? "" : "z"}" style="height:${Math.max(4, c / 7 * 100)}%" title="${ar(c)} أيام"></i>`).join("")}</div></div>`;
    return week + lastA + level + subs + review + tests + bars;
  }
  /* صفحة ولي الأمر بتسمع للملخص على طول: أول ما جهاز الطالب يرفع تحديث، الصفحة تتغيّر لوحدها من غير ما حد يحدّثها */
  let sumWatch = null;
  function stopSum() { if (sumWatch) { try { sumWatch.un(); } catch (e) {} sumWatch = null; } }
  const onDash = kid => location.hash.indexOf("#/guardian") === 0 && G.sel === kid && !/\/(add|consent)$/.test(location.hash);
  function loadSum(kid) {
    stopSum();
    const ref = db().collection("users").doc(kid).collection("share").doc("sum");
    const gref = db().collection("users").doc(kid).collection("guardians").doc(G.uid);
    const put = v => { const was = G.sums[kid]; G.sums[kid] = v; if (JSON.stringify(was === undefined ? "?" : was) !== JSON.stringify(v) && onDash(kid)) dash(); };
    const bad = e => e && e.code === "permission-denied" ? { err: "ولدك شال الربط، أو الربط لسه مش متفعّل على المنصة.", gone: true } : { err: ERR(e) };
    const w = { kid, un: () => {} };
    sumWatch = w;
    /* الأول: ولدك وافق على الطلب؟ لو لسه، نستنى موافقته ونسمع لها، وأول ما يوافق نجيب الملخص */
    let sub = null;
    w.un = () => { if (sub) sub(); };
    sub = gref.onSnapshot(g => {
      if (sumWatch !== w) return;
      if (!g.exists) { put(bad({ code: "permission-denied" })); return; }
      if (!approved(g.data())) { put({ err: "طلبك وصل لولدك ومستني موافقته. خليه يفتح «حسابي ← ربط ولي الأمر» ويوافق عليه.", wait: true }); return; }
      if (sub) sub();
      sub = ref.onSnapshot(x => put(x.exists ? x.data() : null), e => { if (sumWatch === w) sumWatch = null; put(bad(e)); });
    }, e => { if (sumWatch === w) sumWatch = null; put(bad(e)); });
    return Promise.resolve();
  }
  /* زرار "حدّث": نجيب آخر نسخة من النت ونرجّع السماع من الأول */
  function refreshSum(kid) {
    return db().collection("users").doc(kid).collection("share").doc("sum").get({ source: "server" })
      .then(x => { G.sums[kid] = x.exists ? x.data() : null; }, () => {}).then(() => { if (onDash(kid)) dash(); loadSum(kid); });
  }
  function guardian(step) {
    document.title = "متابعة أولادك · " + SITE.name;
    if (off()) { view.innerHTML = `<div class="g-wrap">${top("متابعة ولدك", "#/welcome")}<p class="g-p">الحسابات متوقفة مؤقتًا، فمتابعة ولي الأمر متوقفة كمان.</p></div>`; return; }
    if (!ACC.on()) { signInView(); return; }
    view.innerHTML = `<div class="g-wrap"><p class="g-p">جاري التحميل…</p></div>`;
    me().then(u => {
      if (!u) { signInView(); return; }
      if (G.uid !== u.uid) G = { uid: u.uid, em: u.email || "", kids: [], sel: "", sums: {}, pend: null, loaded: false };
      if (step === "consent") { if (G.pend) consentView(); else location.replace("#/guardian/add"); return; }
      return (G.loaded ? Promise.resolve() : db().collection("guardians").doc(u.uid).collection("kids").get().then(q => {
        G.kids = q.docs.map(x => { const v = x.data() || {}; return { id: x.id, at: v.at && v.at.toMillis ? v.at.toMillis() : 0 }; }).sort((a, b) => a.at - b.at); G.loaded = true;
      })).then(() => {
        if (location.hash.indexOf("#/guardian") !== 0) return;
        if (step === "add" || !G.kids.length) { addView(); return; }
        dash(); const k = G.sel || G.kids[0].id; G.sums = {}; loadSum(k);
      });
    }).catch(e => { if (location.hash.indexOf("#/guardian") === 0) view.innerHTML = `<div class="g-wrap">${top("متابعة ولدك", "#/")}<p class="g-p">${esc(ERR(e))}</p><button class="u-btn line" onclick="route()">جرّب تاني</button></div>`; });
  }

  /* «امسح بياناتي»: نشيل الكود والملخص والمرتبطين بالطالب، ولو الحساب ولي أمر نشيل ربطه بأولاده كمان.
     لو حاجة فشلت نوقف المسح كله (auth.js ما يكمّلش يمسح الحساب وفيه بيانات لسه على النت) */
  function cleanup() {
    const s = window.ACC && ACC.state(); if (!s || !s.user) return Promise.resolve();
    const uid = s.user.uid, U = db().collection("users").doc(uid);
    return Promise.all([U.collection("meta").doc("link").get(), U.collection("guardians").get(), db().collection("guardians").doc(uid).collection("kids").get()]).then(r => {
      const B = db().batch(), c = r[0].exists ? (r[0].data() || {}).c : "";
      if (c) B.delete(db().collection("links").doc(c));
      r[1].docs.forEach(x => { B.delete(x.ref); B.delete(db().collection("guardians").doc(x.id).collection("kids").doc(uid)); });
      r[2].docs.forEach(x => { B.delete(x.ref); B.delete(db().collection("users").doc(x.id).collection("guardians").doc(uid)); });
      B.delete(U.collection("meta").doc("link")); B.delete(U.collection("share").doc("sum"));
      return B.commit();
    }).then(() => { lsSet("mp_link", null); lsSet("mp_sum_h", null); });
  }

  /* ---------- الربط مع الموقع ---------- */
  const baseRoute = UI.route, baseNav = UI.navKey;
  UI.route = function (p, a, b, c) {
    if (p !== "guardian") stopSum();   // سبنا صفحة المتابعة: نوقف السماع
    if (!p && role() === "guardian") { location.replace("#/guardian"); return true; }   // صفحة ولي الأمر هي الرئيسية بتاعته
    if (p === "guardian") { guardian(a); return true; }
    if (p === "link") { linkPage(); return true; }
    if (p === "login" && role() === "guardian") { location.replace("#/guardian"); return true; }
    return baseRoute.call(this, p, a, b, c);
  };
  UI.navKey = p => p === "guardian" ? "home" : p === "link" ? "account" : baseNav(p);
  const baseChange = window.onAccChange;
  window.onAccChange = function (s) {
    try { if (typeof baseChange === "function") baseChange(s); } catch (e) {}   // لو حاجة تانية وقعت، الملخص برضه يترفع
    if (s && s.user && /^(ok|err|frozen)$/.test(s.status || "")) pushSum(false);
    if (s && s.user && document.getElementById("gIn") && location.hash.indexOf("#/guardian") === 0) route();   // رجع من جوجل: نكمّل على صفحة ولي الأمر
  };
  setTimeout(() => pushSum(false), 4000);
  setTimeout(() => pushSum(false), 20000);   // لو الدخول اتأخر على النت البطيء
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") pushSum(false);   // الطالب قفل المنصة أو راح تطبيق تاني
    else if (G.sel && !sumWatch && location.hash.indexOf("#/guardian") === 0 && role() === "guardian") loadSum(G.sel);   // ولي الأمر رجع والسماع كان واقف
  });
  window.GUARD = { pushSum, cleanup, _t: { buildSum, sumHtml, cleanCode, newCode, weekDays, fmt, AL } };
})();
