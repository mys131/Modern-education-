/* اختبارات الترم والملخصات
   تعتمد على دوال index.html العامة (view, barHtml, esc, ar, LESSONS, UN, loadQ, SUBJ_UI, sv, PG, track…)،
   وتُستدعى من route() فقط، فلا تلمس أي متغير من index.html وقت التحميل. */
(function () {
  "use strict";

  /* ---------- أدوات ---------- */
  const EXKEY = "mp_exam_v1", EXPREF = "mp_exam_pref_v1";
  const COUNTS = [20, 40, 60];
  const TIMES = [30, 60, 90, 120, 180];          // بالدقائق، و0 = من غير وقت
  const PER_Q = 3;                              // الوقت الافتراضي: ٣ دقائق لكل سؤال
  const MODELS = 5;
  const MODEL_NAMES = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس"];
  const UNIT_ORD = ["الأولى", "الثانية", "الثالثة", "الرابعة", "الخامسة", "السادسة", "السابعة", "الثامنة", "التاسعة", "العاشرة",
    "الحادية عشرة", "الثانية عشرة", "الثالثة عشرة", "الرابعة عشرة", "الخامسة عشرة", "السادسة عشرة", "السابعة عشرة", "الثامنة عشرة"];
  const GOOD = ["mcq", "tf", "tfr", "essay"];     // ترتيب ورقة الامتحان: اختيار من متعدد، صح وخطأ، صح وخطأ مع السبب، مقالي
  /* صفوف يختار فيها الطالب مواده قبل الاختبار الشامل. كل قائمة: مواد يدرس الطالب واحدة منها فقط */
  const CHOOSE = { g11: [["mathadv", "mathbasic"]] };
  const ESSAY_SHARE = 0.15;                      // نسبة الأسئلة المقالية في كل اختبار
  const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") || d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  /* اختبار ما اكتملش: إجاباته ووقته على جهاز الطالب بس، لحد ما يسلّمه أو ٧ أيام. الوقت بيقف والصفحة مقفولة */
  const RUNKEY = "mp_exrun_v1";
  const runs = () => { const o = lsGet(RUNKEY, {}), old = Date.now() - 7 * 864e5; Object.keys(o).forEach(k => { if (!o[k] || !(o[k].at > old) || !o[k].o || !Array.isArray(o[k].qk)) delete o[k]; }); return o; };
  const putRun = (k, v) => { const o = runs(); delete o[k]; if (v) o[k] = v; Object.keys(o).sort((a, b) => o[b].at - o[a].at).slice(4).forEach(x => delete o[x]); if (Object.keys(o).length) lsSet(RUNKEY, o); else try { localStorage.removeItem(RUNKEY); } catch (e) {} };
  const gNum = gid => +String(gid).replace(/\D/g, "");
  const H = s => "#/" + s.map(encodeURIComponent).join("/");

  function rng(seed) {                           // مولّد ثابت حتى يبقى «النموذج الأول» هو نفسه في كل مرة
    let h = 1779033703 ^ seed.length;
    for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
    return function () {
      h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909);
      return ((h ^= h >>> 16) >>> 0) / 4294967296;
    };
  }
  function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  const lessonsOf = (g, s, t) => LESSONS.filter(l => l.grade === g && l.subject === s && l.term == t)
    .sort((a, b) => (a.unit || 0) - (b.unit || 0) || (a.no || 0) - (b.no || 0));
  const subjectsOf = (g, t) => SUBJECTS.filter(s => LESSONS.some(l => l.grade === g && l.subject === s.id && l.term == t));
  const gradesWith = () => GRADES.filter(g => LESSONS.some(l => l.grade === g.id));

  function unitsOf(g, s, t) {
    const map = new Map();
    lessonsOf(g, s, t).forEach(l => {
      const n = l.unit || 0;
      if (!map.has(n)) {
        const u = byId(l.id.replace(/-\d+$/, ""));
        const title = u && u.subject === s && u.grade === g ? u.title : "الوحدة " + (UNIT_ORD[n - 1] || ar(n));
        map.set(n, { n, title, short: title.replace(/^الوحدة\s+\S+(\s+عشرة)?\s*[:：-]\s*/, ""), lessons: [] });
      }
      map.get(n).lessons.push(l);
    });
    return [...map.values()];
  }

  /* حمّل أسئلة المادة (ملف واحد لكل صف ومادة) */
  function loadSubject(g, s, t) {
    const ls = lessonsOf(g, s, t);
    return ls.length ? loadQ(ls[0]).then(() => ls) : Promise.resolve(ls);
  }
  function loading(title, p, again) {
    const h = location.hash;
    view.innerHTML = barHtml(title) + `<div class="page"><div class="empty">جارٍ تحميل الأسئلة…</div></div>`;
    p.then(() => { if (location.hash === h) again(); }, () => {
      if (location.hash !== h) return;
      view.innerHTML = barHtml(title) + `<div class="page"><div class="empty">تعذّر تحميل الأسئلة. تحقّق من اتصالك بالإنترنت ثم أعد المحاولة.<br><button class="btn2 solid" onclick="route()">إعادة المحاولة</button></div></div>`;
    });
  }

  /* بنك الأسئلة: كل الأسئلة التي تُصحَّح آليًا في الوحدات المختارة */
  function bank(g, s, t, unitNs) {
    const out = [];
    unitsOf(g, s, t).forEach(u => {
      if (unitNs && unitNs.indexOf(u.n) < 0) return;
      u.lessons.forEach(l => {
        const lv = l.levels || {};
        Object.keys(lv).forEach(k => (lv[k] || []).forEach((q, i) => {
          if (GOOD.indexOf(q.type) < 0) return;
          if (q.type === "mcq" && !(q.options && q.options[q.answer] != null)) return;
          if (q.type === "tfr" && !(q.reasons && q.reasons[q.reason] != null)) return;
          if (q.type === "essay" && !q.model) return;
          out.push({ q, lid: l.id, lt: l.title, lv: k, unit: u.n, ut: u.short || u.title, subject: s, key: l.id + ":" + k + ":" + i });
        }));
      });
    });
    return out;
  }

  /* يختار count سؤال موزّعة على الوحدات بالتناسب، وعلى دروس كل وحدة بالتناوب. level: mixed | easy | hard
     even: نصيب متساوٍ لكل مجموعة (الاختبار الشامل: كل مجموعة مادة) */
  function pick(pool, count, seed, level, even) {
    const essays = pool.filter(x => x.q.type === "essay"), obj = pool.filter(x => x.q.type !== "essay");
    const nE = Math.min(essays.length, Math.round(Math.min(count, pool.length) * ESSAY_SHARE)), used = {};
    const a = pickFrom(obj, Math.min(count, pool.length) - nE, seed, level, even, used);
    const b = pickFrom(essays, nE + Math.max(0, Math.min(count, pool.length) - nE - a.length), seed + "-e", level, even, used);
    return a.concat(b);
  }
  const ansKey = x => x.q.type === "mcq" ? x.q.answer : x.q.type + x.q.answer;   // مكان الإجابة أو الحكم
  function pickFrom(pool, count, seed, level, even, used) {
    if (count <= 0 || !pool.length) return [];
    const r = rng(seed);
    const byUnit = new Map();
    pool.forEach(x => { const k = x.subject + "|" + x.unit; if (!byUnit.has(k)) byUnit.set(k, []); byUnit.get(k).push(x); });
    const order = { easy: ["easy", "medium", "hard"], hard: ["hard", "medium", "easy"] }[level];
    const groups = [...byUnit.values()].map(arr => {
      shuffle(arr, r);
      if (order) arr.sort((a, b) => order.indexOf(a.lv) - order.indexOf(b.lv));
      return arr;
    });
    const n = Math.min(count, pool.length), take = groups.map(() => 0);
    let left = n;
    // توزيع متناسب، ثم نكمل الباقي بالتناوب (من مجموعة عشوائية في الاختبار الشامل)
    groups.forEach((gr, i) => { const k = Math.min(gr.length, Math.floor(even ? n / groups.length : n * gr.length / pool.length)); take[i] = k; left -= k; });
    const from = even ? Math.floor(r() * groups.length) : 0;
    for (let guard = 0; left > 0 && guard < 10000; guard++) {
      const i = (guard + from) % groups.length;
      if (take[i] < groups[i].length) { take[i]++; left--; }
    }
    // كل مرة سؤال من الدرس الأقل ظهورًا، والإجابة في المكان الأقل تكرارًا
    const chosen = [], seen = {};
    groups.forEach((gr, i) => {
      const L = new Map();
      gr.forEach(x => { if (!L.has(x.lid)) L.set(x.lid, []); L.get(x.lid).push(x); });
      const ls = [...L.values()];
      for (let k = 0; k < take[i]; k++) {
        let c = null;
        ls.forEach(a => { if (a.length && (!c || (used[a[0].lid] || 0) < (used[c[0].lid] || 0))) c = a; });
        const top = order ? c.filter(x => x.lv === c[0].lv) : c;
        let x = top[0];
        top.forEach(y => { if (y.q.type === x.q.type && (seen[ansKey(y)] || 0) < (seen[ansKey(x)] || 0)) x = y; });
        c.splice(c.indexOf(x), 1); chosen.push(x);
        used[x.lid] = (used[x.lid] || 0) + 1; seen[ansKey(x)] = (seen[ansKey(x)] || 0) + 1;
      }
    });
    // ترتيب ورقة الامتحان حسب نوع السؤال، من غير نفس الإجابة أكثر من مرتين متتاليتين
    shuffle(chosen, r);
    chosen.sort((a, b) => GOOD.indexOf(a.q.type) - GOOD.indexOf(b.q.type));
    for (let i = 2; i < chosen.length; i++) {
      const k = ansKey(chosen[i]);
      if (chosen[i].q.type === "essay" || k !== ansKey(chosen[i - 1]) || k !== ansKey(chosen[i - 2])) continue;
      const j = chosen.findIndex((x, m) => m > i && x.q.type === chosen[i].q.type && ansKey(x) !== k);
      if (j > 0) { const x = chosen[i]; chosen[i] = chosen[j]; chosen[j] = x; }
    }
    return chosen;
  }

  const ST = () => (typeof SETTINGS !== "undefined" && SETTINGS) || {};
  const pref = () => Object.assign({ count: [20, 40, 60].indexOf(+ST().examCount) >= 0 ? +ST().examCount : 40, time: ST().examTime != null && ST().examTime !== "" ? +ST().examTime : -1 }, lsGet(EXPREF, {}));
  const timeFor = (p, count) => p.time >= 0 ? p.time : count * PER_Q;
  const minTxt = m => m === 0 ? "من غير وقت" : m >= 60 && m % 60 === 0 ? (m === 60 ? "ساعة" : m === 120 ? "ساعتين" : ar(m / 60) + " ساعات") : ar(m) + " دقيقة";

  /* ---------- CSS ---------- */
  function css() {
    if (document.getElementById("ex-css")) return;
    const st = document.createElement("style"); st.id = "ex-css";
    st.textContent = `
.ex-band{background:var(--band);color:var(--on-band);border-radius:0 0 28px 28px;padding:16px 16px 20px;display:flex;flex-direction:column;gap:12px}
.ex-band.mint{background:#7be0a8;color:#0b3a22}
.ex-band .ex-top{display:flex;align-items:center;gap:8px}
.ex-band .ex-top button{width:44px;height:44px;border:0;background:none;color:inherit;font-size:1.4rem}
.ex-band h1{flex:1;margin:0;text-align:center;font-family:var(--f-display);font-weight:900;font-size:1.45rem}
.ex-band p{margin:0;text-align:center;line-height:1.6;opacity:.95}
.ex-seg{display:grid;grid-template-columns:1fr 1fr;gap:6px;background:rgba(255,255,255,.18);padding:5px;border-radius:16px}
.ex-band.mint .ex-seg{background:rgba(11,58,34,.12)}
.ex-seg button{height:44px;border:0;border-radius:12px;background:none;color:inherit;font-family:var(--f-display);font-weight:700;font-size:1rem}
.ex-seg button.on{background:#fff;color:#14213d}
.ex-band.mint .ex-seg button.on{color:#0b3a22}
.ex-sec{padding:16px 16px 0;display:flex;flex-direction:column;gap:10px}
.ex-sec h2{margin:0;font-family:var(--f-display);font-size:1.05rem}
.ex-sec .note{margin:0;font-size:.85rem;color:var(--muted);line-height:1.6}
.ex-chips{display:flex;flex-wrap:wrap;gap:8px}
.ex-chip{min-width:48px;height:44px;padding:0 14px;border-radius:14px;border:2px solid var(--line);background:var(--surface);color:var(--ink);font-family:var(--f-display);font-weight:700;font-size:1rem}
.ex-chip.on{background:var(--btn);border-color:var(--btn);color:#fff}
.ex-chip:disabled{opacity:.45}
.ex-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.ex-card{display:flex;flex-direction:column;gap:6px;min-height:108px;padding:14px;border-radius:20px;text-decoration:none;box-sizing:border-box}
.ex-card svg.g{width:28px;height:28px}
.ex-card b{font-family:var(--f-display);font-weight:900;font-size:1.05rem;line-height:1.35}
.ex-card small{font-size:.85rem;opacity:.9}
.ex-wide{display:flex;gap:12px;align-items:center;padding:14px;border-radius:20px;background:var(--surface);box-shadow:inset 0 0 0 2px var(--line);color:var(--ink);text-decoration:none;width:100%;text-align:right;border:0;box-sizing:border-box;font:inherit}
.ex-wide .ic2{flex:none;width:48px;height:48px;border-radius:14px;display:grid;place-items:center;font-family:var(--f-display);font-weight:900;font-size:1.3rem}
.ex-wide .ic2 svg.g{width:26px;height:26px}
.ex-wide .tx{flex:1;display:flex;flex-direction:column;gap:3px;min-width:0}
.ex-wide .tx b{font-family:var(--f-display);font-size:1rem}
.ex-wide .tx small{color:var(--muted);font-size:.85rem;line-height:1.5}
.ex-wide .tag{flex:none;font-size:.85rem;font-weight:700;padding:6px 10px;border-radius:10px;background:var(--paper);color:var(--accent);box-shadow:inset 0 0 0 1px var(--line)}
.ex-wide .tag.ok{background:var(--ok-bg);color:var(--ok)}
.ex-wide.dash{box-shadow:inset 0 0 0 2px var(--btn)}
.ex-box{background:var(--surface);box-shadow:inset 0 0 0 2px var(--line);border-radius:22px;padding:16px;display:flex;flex-direction:column;gap:12px}
.ex-box h3{margin:0;font-family:var(--f-display);font-size:1rem}
.ex-lbl{font-size:.9rem;font-weight:700}
.ex-go{display:flex;align-items:center;justify-content:center;height:50px;border:0;border-radius:16px;background:var(--btn);color:#fff;font-family:var(--f-display);font-weight:900;font-size:1.05rem;width:100%;text-decoration:none}
.ex-go.line{background:none;box-shadow:inset 0 0 0 2px var(--btn);color:var(--accent)}
.ex-run-top{position:sticky;top:0;z-index:5;background:var(--surface);border-bottom:2px solid var(--line);padding:10px 14px;display:flex;flex-direction:column;gap:10px}
.ex-run-top .r1{display:flex;align-items:center;gap:10px}
.ex-run-top .x{width:44px;height:44px;border-radius:12px;border:0;background:var(--paper);color:var(--ink);font-size:1.2rem}
.ex-run-top .mid{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0}
.ex-run-top .mid b{font-family:var(--f-display);font-size:.95rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.ex-run-top .mid small{color:var(--muted);font-size:.85rem}
.ex-clock{flex:none;display:flex;align-items:center;gap:6px;background:var(--gold-soft);color:var(--on-gold);padding:8px 12px;border-radius:12px;font-family:var(--f-display);font-weight:900;font-size:1.05rem;min-width:64px;justify-content:center}
.ex-clock.hot{background:var(--bad);color:#fff}
.ex-bar{height:8px;border-radius:8px;background:var(--line);overflow:hidden}
.ex-bar i{display:block;height:100%;background:var(--btn);border-radius:8px;transition:width .2s}
.ex-qmeta{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:.85rem;color:var(--muted)}
.ex-qmeta span:first-child{font-weight:700;color:var(--accent);background:var(--paper);padding:5px 10px;border-radius:10px}
.ex-qt{font-family:var(--f-display);font-weight:700;font-size:1.2rem;line-height:1.7;margin:0}
.ex-nav{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}
.ex-nav button{height:40px;border-radius:12px;border:1px solid var(--line);background:var(--paper);color:var(--ink);font-weight:700;font-size:.95rem}
.ex-nav button.a{background:var(--btn);border-color:var(--btn);color:#fff}
.ex-nav button.f{background:var(--gold-soft);border:2px solid var(--gold);color:var(--on-gold)}
.ex-nav button.c{outline:3px solid var(--ink);outline-offset:1px}
.ex-legend{display:flex;gap:14px;justify-content:center;flex-wrap:wrap;font-size:.85rem;color:var(--muted)}
.ex-legend i{display:inline-block;width:14px;height:14px;border-radius:4px;vertical-align:-2px;margin-left:6px}
.ex-row2{display:flex;gap:10px}
.ex-row2 > *{flex:1}
.ex-flag{flex:none !important;height:50px;padding:0 14px;border-radius:16px;border:2px solid var(--line);background:var(--surface);color:var(--ink);font-family:var(--f-display);font-weight:700}
.ex-flag.on{border-color:var(--gold);background:var(--gold-soft);color:var(--on-gold)}
.ex-res{background:var(--band);color:var(--on-band);border-radius:0 0 28px 28px;padding:20px 16px 24px;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}
.ex-ring{width:150px;height:150px;border-radius:50%;display:grid;place-items:center}
.ex-ring > div{width:120px;height:120px;border-radius:50%;background:var(--band);display:flex;flex-direction:column;align-items:center;justify-content:center}
.ex-ring b{font-family:var(--f-display);font-weight:900;font-size:2.3rem;line-height:1.1}
.ex-res h1{margin:0;font-family:var(--f-display);font-weight:900;font-size:1.4rem}
.ex-res p{margin:0;opacity:.92}
.ex-ub{display:flex;flex-direction:column;gap:6px}
.ex-ub .r{display:flex;justify-content:space-between;gap:8px;font-size:.9rem}
.ex-ub .m{height:10px;border-radius:10px;background:var(--line);overflow:hidden}
.ex-ub .m i{display:block;height:100%;border-radius:10px}
.ex-tip{background:var(--gold-soft);color:var(--on-gold);border-radius:22px;padding:16px;display:flex;flex-direction:column;gap:10px}
.ex-tip h3{margin:0;font-family:var(--f-display);font-weight:900;font-size:1.05rem}
.ex-tip a{display:flex;justify-content:space-between;align-items:center;gap:8px;background:#fff;color:#14213d;border-radius:14px;padding:12px;font-weight:700;text-decoration:none}
.ex-tip a small{color:#2457d6;font-weight:700;flex:none}
.ex-wrong{border:2px solid rgba(192,47,58,.3);background:var(--bad-bg);border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:6px;line-height:1.6}
.ex-wrong .y{color:var(--bad)}
.ex-wrong .k{color:var(--ok);font-weight:700}
.ex-wrong .w{color:var(--muted);font-size:.9rem}
.ex-essay{width:100%;box-sizing:border-box;border:2px solid var(--line);border-radius:16px;padding:12px;font:inherit;line-height:1.7;background:var(--surface);color:var(--ink);resize:vertical}
.ex-essay:focus{outline:0;border-color:var(--btn)}
.ex-es{border:2px solid var(--line);border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:8px;line-height:1.7}
.ex-es .mine{background:var(--paper);border-radius:12px;padding:10px;white-space:pre-wrap}
.ex-es .model{background:var(--ok-bg);border-radius:12px;padding:10px}
.ex-es.ok{border-color:var(--ok)}
.ex-es.no{border-color:var(--bad)}
.mm{max-width:720px;margin:0 auto;display:flex;flex-direction:column}
.mm-root{align-self:flex-start;background:var(--ink);color:var(--surface);border-radius:20px;padding:12px 18px;font-family:var(--f-display);font-weight:900;font-size:1.15rem;line-height:1.5;display:flex;flex-direction:column;gap:2px}
.mm-root small{font-family:inherit;font-weight:400;font-size:.85rem;opacity:.8}
.mm-trunk{margin-right:24px;padding:4px 22px 0 0;border-right:3px solid var(--line)}
.mm-b{position:relative;margin:14px 0}
.mm-b::before{content:"";position:absolute;right:-25px;top:21px;width:22px;height:3px;background:var(--c)}
.mm-l{display:inline-flex;align-items:center;gap:8px;border:0;background:var(--c);color:#fff;border-radius:14px;padding:9px 14px;font-family:var(--f-display);font-weight:900;font-size:1rem;line-height:1.5;text-align:right;max-width:100%;box-sizing:border-box}
.mm-l i{font-style:normal;background:rgba(255,255,255,.25);border-radius:8px;min-width:24px;height:24px;display:grid;place-items:center;font-size:.85rem;flex:none}
.mm-l::after{content:"−";margin-right:auto;padding-right:6px;opacity:.8}
.mm-b.shut .mm-l::after{content:"+"}
.mm-b.shut .mm-leaves{display:none}
.mm-leaves{list-style:none;margin:8px 14px 0 0;padding:0 18px 0 0;border-right:2px dashed var(--c);display:flex;flex-direction:column;gap:7px}
.mm-leaves li{position:relative;background:var(--surface);box-shadow:inset 0 0 0 1.5px var(--c);border-radius:12px;padding:7px 11px;font-size:.92rem;line-height:1.65}
.mm-leaves li::before{content:"";position:absolute;right:-20px;top:50%;width:18px;height:2px;background:var(--c)}
.mm-leaves li b{color:var(--c)}
.mm-tools{display:flex;gap:8px;justify-content:flex-end}
@media print{.mm-l,.mm-b::before,.mm-leaves li::before{-webkit-print-color-adjust:exact;print-color-adjust:exact}.mm-b.shut .mm-leaves{display:flex}.mm-b{break-inside:avoid}}
.ex-search{display:flex;align-items:center;gap:8px;background:#fff;border-radius:14px;padding:0 14px;height:48px}
.ex-search svg.g{width:20px;height:20px;color:#4a5878}
.ex-search input{flex:1;border:0;outline:0;background:none;font:inherit;color:#14213d;min-width:0}
.ex-sum{background:var(--surface);box-shadow:inset 0 0 0 2px var(--line);border-radius:22px;padding:16px;display:flex;flex-direction:column;gap:8px;break-inside:avoid}
.ex-sum h3{margin:0;font-family:var(--f-display);font-size:1.05rem;display:flex;justify-content:space-between;gap:8px;align-items:baseline}
.ex-sum h3 a{font-size:.85rem;font-weight:700;flex:none}
.ex-sum p{margin:0;line-height:1.8}
.ex-sum ul{margin:0;padding:0 18px 0 0;display:flex;flex-direction:column;gap:6px;line-height:1.8}
.ex-sum li::marker{color:var(--btn)}
.ex-uh{font-family:var(--f-display);font-weight:900;font-size:1.15rem;margin:8px 0 0;color:var(--accent)}
@media print{
  .bar,.ex-band,.ex-noprint,nav,#navdock,.dock{display:none !important}
  body{background:#fff !important}
  .ex-sum{box-shadow:none;border:1px solid #bbb}
}`;
    document.head.appendChild(st);
  }

  function header(title, sub, band, back, extra) {
    return `<div class="ex-band${band ? " " + band : ""}"><div class="ex-top"><button onclick="${back ? `location.hash='${back}'` : "history.length>1?history.back():(location.hash='')"}" aria-label="رجوع">→</button><h1>${esc(title)}</h1><span style="width:44px"></span></div>${sub ? `<p>${esc(sub)}</p>` : ""}${extra || ""}</div>`;
  }
  const termSeg = (cur, href) => `<div class="ex-seg" role="group" aria-label="الفصل الدراسي">${[1, 2].map(t => `<button class="${cur == t ? "on" : ""}" aria-pressed="${cur == t}" onclick="location.hash='${href(t)}'">${termName(t)}</button>`).join("")}</div>`;

  /* ---------- ١) اختيار الصف والمادة ---------- */
  function examsHome(g, t) {
    css();
    const gs = gradesWith();
    t = t == 2 ? 2 : 1;
    const saved = lsGet(EXPREF, {});
    if (!g || !gs.some(x => x.id === g)) g = (saved.grade && gs.some(x => x.id === saved.grade)) ? saved.grade : (gs[gs.length - 1] || {}).id;
    lsSet(EXPREF, Object.assign(saved, { grade: g }));
    document.title = "اختبارات الترم · " + SITE.name;
    const subs = subjectsOf(g, t);
    const cards = subs.map(s => {
      const u = SUBJ_UI[s.id] || SUBJ_UI._, ls = lessonsOf(g, s.id, t), un = unitsOf(g, s.id, t).length;
      return `<a class="ex-card" style="background:${u.bg};color:${u.fg}" href="${H(["exams", g, String(t), s.id])}">${sv(u.ic)}<b>${esc(s.name)}</b><small>${MODELS ? ar(MODELS) + " نماذج" : ""}، ${ar(un)} ${un > 10 || un === 1 ? "وحدة" : "وحدات"}، ${ar(ls.length)} درس</small></a>`;
    }).join("");
    view.innerHTML = header("اختبارات الترم", "نماذج اختبارات نهاية الفصل لكل المواد، وتختار عدد الأسئلة والوقت بنفسك", "", "#/", termSeg(t, x => H(["exams", g, String(x)]))) +
      `<div class="ex-sec"><h2>الصف</h2><div class="ex-chips">${gs.map(x => `<button class="ex-chip${x.id === g ? " on" : ""}" aria-pressed="${x.id === g}" aria-label="${esc(x.name)}" onclick="location.hash='${H(["exams", x.id, String(t)])}'">${ar(gNum(x.id))}</button>`).join("")}</div></div>` +
      (window.PLUS ? `<div class="ex-sec"><div class="ex-row2"><a class="ex-go line" href="${H(["dates", g, String(t)])}">جدول الامتحانات</a><a class="ex-go line" href="#/plan">خطة آخر ١٠ أيام</a></div></div>` : "") +
      `<div class="ex-sec"><h2>مواد ${esc(gradeOf(g).name)} · ${termName(t)}</h2>${subs.length ? `<div class="ex-grid">${cards}</div>` : `<div class="empty">لا توجد دروس لهذا الفصل بعد.</div>`}</div>` +
      (subs.length > 1 ? `<div class="ex-sec"><a class="ex-wide dash" href="${H(["exams", g, String(t), "all"])}"><span class="ic2" style="background:var(--gold-soft);color:var(--on-gold)">${sv("flag")}</span><span class="tx"><b>اختبار شامل لكل المواد</b><small>${CHOOSE[g] ? `تختار موادك في ${termName(t)}، ويوريك أضعف مادة عندك قبل الامتحانات` : `أسئلة من كل مواد ${termName(t)}، يوريك أضعف مادة عندك قبل الامتحانات`}</small></span></a></div>` : "") +
      `<div style="height:24px"></div>`;
    resumeCard();
  }

  /* اختيار عدد الأسئلة والوقت (مشترك بين صفحة المادة والاختبار الشامل) */
  function setupBox(max) {
    const p = pref();
    const counts = COUNTS.map(c => `<button class="ex-chip${p.count === c ? " on" : ""}" data-c="${c}" ${c > max && c !== COUNTS[0] ? "disabled" : ""}>${ar(c)}</button>`).join("");
    const t = timeFor(p, p.count);
    const times = TIMES.concat([0]).map(m => `<button class="ex-chip${t === m ? " on" : ""}" data-t="${m}">${m ? ar(m) : "بدون"}</button>`).join("");
    return `<div class="ex-box" id="exSetup"><h3>إعدادات الاختبار</h3>
      <div class="ex-lbl">عدد الأسئلة</div><div class="ex-chips" id="exCounts">${counts}</div>
      <div class="ex-lbl">الوقت بالدقائق <small style="font-weight:400;color:var(--muted)" id="exTimeTxt">(${minTxt(t)})</small></div><div class="ex-chips" id="exTimes">${times}</div>
      <p class="note">الوقت المقترح ${ar(PER_Q)} دقائق لكل سؤال، وتقدر تغيّره.</p></div>`;
  }
  function wireSetup() {
    const box = document.getElementById("exSetup"); if (!box) return;
    box.querySelectorAll("[data-c]").forEach(b => b.onclick = () => {
      const p = pref(); p.count = +b.dataset.c; lsSet(EXPREF, p);
      box.querySelectorAll("[data-c]").forEach(x => x.classList.toggle("on", x === b));
      paintTime();
    });
    box.querySelectorAll("[data-t]").forEach(b => b.onclick = () => {
      const p = pref(); p.time = +b.dataset.t; lsSet(EXPREF, p); paintTime();
    });
    function paintTime() {
      const p = pref(), t = timeFor(p, p.count);
      box.querySelectorAll("[data-t]").forEach(x => x.classList.toggle("on", +x.dataset.t === t));
      document.getElementById("exTimeTxt").textContent = "(" + minTxt(t) + ")";
    }
  }

  /* ---------- ٢) صفحة المادة: النماذج + اعمل اختبارك ---------- */
  function examsSubject(g, t, s) {
    css();
    if (s === "all") return examsAll(g, t);
    const ls = lessonsOf(g, s, t);
    if (!ls.length) { location.hash = H(["exams", g, String(t)]); return; }
    if (qMissing(ls[0])) return loading(subjOf(s).name, loadSubject(g, s, t), () => examsSubject(g, t, s));
    const units = unitsOf(g, s, t), pool = bank(g, s, t);
    const best = lsGet(EXKEY, {});
    document.title = "اختبارات " + subjOf(s).name + " · " + SITE.name;
    const colors = [["#2457d6", "#fff"], ["#ffb02e", "#3b2600"], ["#7be0a8", "#0b3a22"], ["#ff8fb1", "#4a0a22"], ["#14213d", "#fff"]];
    const models = Array.from({ length: MODELS }, (_, k) => {
      const key = [g, s, t, "m" + (k + 1)].join("-"), b = best[key];
      return `<button class="ex-wide" data-m="${k + 1}"><span class="ic2" style="background:${colors[k][0]};color:${colors[k][1]}">${ar(k + 1)}</span><span class="tx"><b>النموذج ${MODEL_NAMES[k]}${k === MODELS - 1 ? " · صعب" : ""}</b><small>${k === MODELS - 1 ? "أسئلة المستوى الصعب أولًا، للطالب المتفوق" : "كل الوحدات، بنفس توزيع ورقة الامتحان"}</small></span><span class="tag${b ? " ok" : ""}">${b ? ar(b.s) + " / " + ar(b.n) : "ابدأ"}</span></button>`;
    }).join("");
    view.innerHTML = header(subjOf(s).name, gradeOf(g).name + " · " + termName(t) + "، " + ar(units.length) + " " + (units.length > 10 || units.length === 1 ? "وحدة" : "وحدات"), "", H(["exams", g, String(t)])) +
      `<div class="ex-sec">${setupBox(pool.length)}</div>` +
      `<div class="ex-sec"><h2>نماذج الاختبار</h2><p class="note">كل نموذج زي ورقة امتحان نهاية الفصل: أسئلة من كل الوحدات، والتصحيح في الآخر.</p>${models}</div>` +
      `<div class="ex-sec"><div class="ex-box"><h3>اعمل اختبارك بنفسك</h3><p class="note" style="margin-top:-6px">من بنك أسئلة الفصل: ${ar(pool.length)} سؤال. كل مرة أسئلة مختلفة.</p>
        <div class="ex-lbl">الوحدات</div><div class="ex-chips" id="exUnits"><button class="ex-chip on" data-u="all">كل الوحدات</button>${units.map(u => `<button class="ex-chip" data-u="${u.n}" title="${esc(u.title)}">${esc(u.short || u.title)}</button>`).join("")}</div>
        <div class="ex-lbl">المستوى</div><div class="ex-chips" id="exLevel"><button class="ex-chip" data-l="easy">سهل</button><button class="ex-chip on" data-l="mixed">مختلط</button><button class="ex-chip" data-l="hard">صعب</button></div>
        <button class="ex-go" id="exCustom">ابدأ الاختبار</button></div></div>` +
      `<div class="ex-sec ex-noprint"><div class="ex-grid"><a class="ex-wide" href="${H(["summaries", g, String(t), s])}"><span class="tx"><b>ملخص المادة</b><small>راجع قبل الاختبار</small></span></a><a class="ex-wide" href="#/tests/list/${esc(g)}/${esc(s)}/${t}"><span class="tx"><b>اختبارات الوحدات</b><small>اختبار لكل وحدة</small></span></a></div></div><div style="height:24px"></div>`;
    wireSetup(); resumeCard(g, t, s);
    view.querySelectorAll("[data-m]").forEach(b => b.onclick = () => start({ g, t, s, model: +b.dataset.m }));
    let sel = ["all"], lvl = "mixed";
    const ub = [...view.querySelectorAll("[data-u]")];
    ub.forEach(b => b.onclick = () => {
      const u = b.dataset.u;
      if (u === "all") sel = ["all"];
      else { sel = sel.filter(x => x !== "all"); sel = sel.indexOf(u) >= 0 ? sel.filter(x => x !== u) : sel.concat(u); if (!sel.length) sel = ["all"]; }
      ub.forEach(x => x.classList.toggle("on", sel.indexOf(x.dataset.u) >= 0));
    });
    const lb = [...view.querySelectorAll("[data-l]")];
    lb.forEach(b => b.onclick = () => { lvl = b.dataset.l; lb.forEach(x => x.classList.toggle("on", x === b)); });
    document.getElementById("exCustom").onclick = () => start({ g, t, s, units: sel[0] === "all" ? null : sel.map(Number), level: lvl });
  }

  /* الاختبار الشامل: كل مواد الصف في الفصل، أو المواد التي يختارها الطالب في صفوف CHOOSE */
  const mySubs = g => [].concat((pref().subs || {})[g] || []);
  function examsAll(g, t) {
    const subs = subjectsOf(g, t);
    const missing = subs.map(s => lessonsOf(g, s.id, t)[0]).filter(l => l && qMissing(l));
    if (missing.length) return loading("اختبار شامل", Promise.all(missing.map(l => loadQ(l))), () => examsAll(g, t));
    const pool = [].concat(...subs.map(s => bank(g, s.id, t)));
    if (CHOOSE[g]) return examsChoose(g, t, subs, pool.length);
    view.innerHTML = header("اختبار شامل لكل المواد", gradeOf(g).name + " · " + termName(t) + "، " + ar(subs.length) + " مواد", "", H(["exams", g, String(t)])) +
      `<div class="ex-sec">${setupBox(pool.length)}</div>
      <div class="ex-sec"><p class="note">الأسئلة بتتوزع على كل المواد بالتساوي تقريبًا، وفي الآخر تشوف درجتك في كل مادة.</p><button class="ex-go" id="exAll">ابدأ الاختبار</button></div><div style="height:24px"></div>`;
    wireSetup(); resumeCard(g, t, "all");
    document.getElementById("exAll").onclick = () => start({ g, t, s: "all" });
  }

  /* الطالب يختار المواد التي يدرسها، ونتذكر اختياره للمرة القادمة */
  function examsChoose(g, t, subs, max) {
    const pairs = CHOOSE[g].filter(a => a.every(id => subs.some(s => s.id === id)));
    view.innerHTML = header("اختبار شامل", gradeOf(g).name + " · " + termName(t), "", H(["exams", g, String(t)])) +
      `<div class="ex-sec"><div class="ex-box"><h3>اختار المواد اللي بتدرسها</h3>
        <div class="ex-chips" id="exSubs" role="group" aria-label="المواد">${subs.map(s => `<button class="ex-chip" data-s="${s.id}">${esc(s.name)}</button>`).join("")}</div>
        ${pairs.map(a => `<p class="note">${a.map(id => esc(subjOf(id).name)).join(" أو ")}: اختار واحدة بس.</p>`).join("")}</div></div>
      <div class="ex-sec">${setupBox(max)}</div>
      <div class="ex-sec"><p class="note" id="exSubsTxt" aria-live="polite"></p><button class="ex-go" id="exAll">ابدأ الاختبار</button></div><div style="height:24px"></div>`;
    wireSetup(); resumeCard(g, t, "all");
    const btns = [...view.querySelectorAll("[data-s]")];
    const here = () => { const sel = mySubs(g); return subs.map(s => s.id).filter(id => sel.indexOf(id) >= 0); };
    function paint() {
      const sel = here();
      btns.forEach(b => { const on = sel.indexOf(b.dataset.s) >= 0; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
      document.getElementById("exSubsTxt").textContent = !sel.length ? "اختار مادة واحدة على الأقل عشان تبدأ." : sel.length === 1 ? "كل الأسئلة هتكون من المادة اللي اخترتها." : "الأسئلة هتتوزع على المواد اللي اخترتها بالتساوي تقريبًا، وفي الآخر تشوف درجتك في كل مادة.";
      const go = document.getElementById("exAll"); go.disabled = !sel.length; go.style.opacity = sel.length ? "" : ".45";
    }
    btns.forEach(b => b.onclick = () => {
      const id = b.dataset.s, p = lsGet(EXPREF, {});
      let sel = mySubs(g);
      if (sel.indexOf(id) >= 0) sel = sel.filter(x => x !== id);
      else { CHOOSE[g].forEach(a => { if (a.indexOf(id) >= 0) sel = sel.filter(x => a.indexOf(x) < 0); }); sel.push(id); }
      p.subs = Object.assign({}, p.subs, { [g]: sel }); lsSet(EXPREF, p); paint();
    });
    document.getElementById("exAll").onclick = () => { const sel = here(); if (sel.length) start({ g, t, s: "all", subs: sel }); };
    paint();
  }

  /* ---------- ٣) تشغيل الاختبار ---------- */
  function start(o) {
    const p = pref(), count = p.count, minutes = timeFor(p, count);
    let pool, seed, title, level = o.level || "mixed", key;
    if (o.s === "all") {
      const subs = subjectsOf(o.g, o.t).filter(s => !o.subs || o.subs.indexOf(s.id) >= 0);
      pool = [].concat(...subs.map(s => bank(o.g, s.id, o.t)));
      // كل مادة كأنها وحدة واحدة حتى يتوزع العدد على المواد
      pool = pool.map(x => Object.assign({}, x, { unit: 0, ut: subjOf(x.subject).name }));
      seed = "all-" + Date.now(); title = "اختبار شامل"; key = [o.g, "all", o.t].join("-");
    } else {
      pool = bank(o.g, o.s, o.t, o.units);
      if (o.model) {
        seed = [o.g, o.s, o.t, "model", o.model].join("-");
        if (o.model === MODELS) level = "hard";
        title = subjOf(o.s).name + " · النموذج " + MODEL_NAMES[o.model - 1];
        key = [o.g, o.s, o.t, "m" + o.model].join("-");
      } else {
        seed = "custom-" + Date.now(); title = subjOf(o.s).name + " · اختبارك";
        key = [o.g, o.s, o.t, "custom"].join("-");
      }
    }
    const qs = pick(pool, count, seed, level, o.s === "all");
    if (!qs.length) { toast("لا توجد أسئلة كافية"); return; }
    if (qs.length < count) toast("المتاح " + ar(qs.length) + " سؤال فقط في الوحدات المختارة");
    track("exam_start", { level: o.g, kind: o.s, total: qs.length });
    run({ o, qs, title, minutes, key, back: location.hash });
  }

  /* كارت «كمّل اختبارك»: في صفحة الاختبارات (آخر اختبار)، وفي صفحة المادة (اختبار نفس المادة) */
  function resumeCard(g, t, s) {
    const R = runs(), k = Object.keys(R).filter(k => !s || (R[k].o.g === g && +R[k].o.t === +t && R[k].o.s === s)).sort((a, b) => R[b].at - R[a].at)[0];
    if (!k) return;
    const r = R[k], n = r.n || 0, left = r.minutes ? Math.max(0, Math.ceil(r.minutes - r.used / 60000)) : 0, d = document.createElement("div");
    d.className = "ex-sec"; d.id = "exResume";
    d.innerHTML = `<div class="ex-box" style="box-shadow:inset 0 0 0 2px var(--gold)"><h3>عندك اختبار ماكملش</h3><p class="note" style="margin:0">${esc(r.title)} · ${esc(gradeOf(r.o.g).name)}<br>حلّيت ${ar(n)} من ${ar(r.qk.length)}${left ? "، والباقي من الوقت حوالي " + ar(left) + " دقيقة" : ""}.</p><div class="ex-row2"><button class="ex-go" id="exRes">كمّل الاختبار</button><button class="ex-go line" id="exDrop">امسحه</button></div></div>`;
    const first = view.querySelector(".ex-sec, .page"); if (first) first.before(d); else view.appendChild(d);
    document.getElementById("exDrop").onclick = () => { if (confirm("تمسح إجابات الاختبار ده؟")) { putRun(k, null); d.remove(); } };
    document.getElementById("exRes").onclick = e => {
      const b = e.currentTarget, h = location.hash; b.disabled = true; b.textContent = "جارٍ التحميل…";
      const subs = [...new Set(r.qk.map(x => x[0]))];
      Promise.all(subs.map(x => loadSubject(r.o.g, x, r.o.t))).then(() => {
        if (location.hash !== h || !document.body.contains(b)) return;
        const M = new Map(); subs.forEach(x => bank(r.o.g, x, r.o.t).forEach(q => M.set(q.key, r.o.s === "all" ? Object.assign(q, { unit: 0, ut: subjOf(q.subject).name }) : q)));
        const qs = r.qk.map(x => M.get(x[1]));
        if (qs.some(x => !x) || RUN.sig(qs.map(x => x.q)) !== r.sig) { putRun(k, null); d.remove(); toast("أسئلة الاختبار ده اتغيّرت بعد تحديث المنصة. ابدأ اختبار جديد."); return; }
        run({ o: r.o, qs, title: r.title, minutes: r.minutes, key: k, back: r.back }, r);
      }, () => { b.disabled = false; b.textContent = "كمّل الاختبار"; toast("تعذّر تحميل الأسئلة. تحقّق من الاتصال."); });
    };
  }

  function run(S, R) {
    css();
    const qs = S.qs, N = qs.length;
    const ans = new Array(N).fill(null), flag = new Array(N).fill(false);
    let i = 0, finished = false;
    if (R) { qs.forEach((_, k) => { if (R.ans[k] != null) ans[k] = R.ans[k]; flag[k] = !!(R.flag || [])[k]; }); i = Math.max(0, Math.min(N - 1, R.i || 0)); }
    const t0 = Date.now() - (R ? R.used || 0 : 0), total = S.minutes * 60000, sig = RUN.sig(qs.map(x => x.q)), qk = qs.map(x => [x.subject, x.key]);
    stopTimer();
    window.scrollTo(0, 0);
    view.innerHTML = `<div class="ex-run-top"><div class="r1"><button class="x" id="exX" aria-label="إنهاء الاختبار">✕</button><div class="mid"><b>${esc(S.title)}</b><small id="exPos"></small></div>${S.minutes ? `<div class="ex-clock" id="exClock" role="timer" aria-label="الوقت المتبقي">${fmtTime(S.minutes * 60)}</div>` : ""}</div><div class="ex-bar"><i id="exProg" style="width:0"></i></div></div>
      <div class="page" style="display:flex;flex-direction:column;gap:14px" id="exBody"></div>`;
    const answered = k => ans[k] !== null && (qs[k].q.type === "essay" ? !!String(ans[k]).trim() : qs[k].q.type !== "tfr" || (ans[k].v !== undefined && ans[k].r !== undefined));
    const nAnswered = () => ans.filter((_, k) => answered(k)).length;
    let kept = 0;
    const live = () => !finished && !!top && document.body.contains(top), top = document.getElementById("exX");
    const keep = () => { if (!live() || !ans.some(a => a !== null)) return; kept = Date.now(); putRun(S.key, { o: S.o, title: S.title, minutes: S.minutes, back: S.back, qk, sig, ans, flag, i, n: nAnswered(), used: Date.now() - t0, at: Date.now() }); };
    const hid = () => { if (!live()) { document.removeEventListener("visibilitychange", hid); return; } if (document.visibilityState === "hidden") keep(); };
    document.addEventListener("visibilitychange", hid);

    function paint() {
      const x = qs[i], q = x.q;
      keep();
      document.getElementById("exPos").textContent = "السؤال " + ar(i + 1) + " من " + ar(N);
      document.getElementById("exProg").style.width = (100 * nAnswered() / N) + "%";
      const a = ans[i];
      let body = "";
      if (q.type === "mcq") body = q.options.map((op, k) => `<button class="opt${a === k ? " pick" : ""}" data-k="${k}"><span class="l">${LETTERS[k] || ar(k + 1)}</span><span>${qtx(op)}</span></button>`).join("");
      else if (q.type === "tf") body = `<div class="grid2"><button class="opt tfb${a === true ? " pick" : ""}" data-v="1">صح</button><button class="opt tfb${a === false ? " pick" : ""}" data-v="0">خطأ</button></div>`;
      else if (q.type === "tfr") {
        const v = a && a.v, r = a && a.r;
        body = `<div class="grid2"><button class="opt tfb${v === true ? " pick" : ""}" data-v="1">صح</button><button class="opt tfb${v === false ? " pick" : ""}" data-v="0">خطأ</button></div>
          <p class="step">اختر السبب</p>${q.reasons.map((rs, k) => `<button class="opt${r === k ? " pick" : ""}" data-r="${k}"><span>${qtx(rsn(q, k))}</span></button>`).join("")}`;
      }
      else if (q.type === "essay") body = `<textarea class="ex-essay" id="exTxt" rows="5" aria-label="اكتب إجابتك" placeholder="اكتب إجابتك هنا…">${esc(a || "")}</textarea><p class="note" style="margin:6px 0 0;font-size:.85rem;color:var(--muted)">بعد ما تسلّم هتشوف الإجابة النموذجية وتقيّم نفسك.</p>`;
      const nav = qs.map((_, k) => `<button class="${answered(k) ? "a" : ""}${flag[k] ? " f" : ""}${k === i ? " c" : ""}" data-n="${k}" aria-label="السؤال ${ar(k + 1)}">${ar(k + 1)}</button>`).join("");
      document.getElementById("exBody").innerHTML = `
        <div class="ex-qmeta"><span>${esc(x.ut || "")}</span><span>${esc(TYPE_LABEL[q.type] || "")}</span></div>
        <div class="qcard">${qpass(q)}<p class="ex-qt">${qtx(q.q)}</p></div>
        <div>${body}</div>
        <p class="note" style="margin:0;text-align:center;color:var(--muted);font-size:.85rem">التصحيح بيظهر في الآخر، زي الامتحان الحقيقي</p>
        <div class="ex-row2">${i > 0 ? `<button class="ex-go line" id="exPrev">السابق</button>` : ""}<button class="ex-flag${flag[i] ? " on" : ""}" id="exFlag" aria-pressed="${flag[i]}">${flag[i] ? "متعلّم للمراجعة" : "علّم للمراجعة"}</button>${i < N - 1 ? `<button class="ex-go" id="exNext">التالي</button>` : `<button class="ex-go" id="exEnd2">سلّم الاختبار</button>`}</div>
        <div class="ex-box"><div style="display:flex;justify-content:space-between;align-items:center"><h3>كل الأسئلة</h3><small style="color:var(--muted)">اتحل ${ar(nAnswered())} من ${ar(N)}${flag.some(Boolean) ? " · للمراجعة " + ar(flag.filter(Boolean).length) : ""}</small></div>
          <div class="ex-nav">${nav}</div>
          <div class="ex-legend"><span><i style="background:var(--btn)"></i>اتحل</span><span><i style="background:var(--gold-soft);border:2px solid var(--gold);box-sizing:border-box"></i>للمراجعة</span><span><i style="background:var(--paper);border:1px solid var(--line);box-sizing:border-box"></i>لسه</span></div>
          <button class="ex-go line" id="exEnd">سلّم الاختبار</button></div>`;
      const B = document.getElementById("exBody");
      if (window.PLUS) PLUS.listen(B.children[1], q, S.o.g);
      B.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { ans[i] = +b.dataset.k; paint(); });
      B.querySelectorAll("[data-v]").forEach(b => b.onclick = () => {
        const v = b.dataset.v === "1";
        if (q.type === "tf") ans[i] = v; else ans[i] = Object.assign({}, ans[i] || {}, { v });
        paint();
      });
      const tx = document.getElementById("exTxt");
      if (tx) tx.onblur = keep;
      if (tx) tx.oninput = () => {
        const was = answered(i); ans[i] = tx.value || null; if (Date.now() - kept > 1500) keep();
        if (was !== answered(i)) { const nb = B.querySelector(`[data-n="${i}"]`); if (nb) nb.classList.toggle("a", answered(i)); document.getElementById("exProg").style.width = (100 * nAnswered() / N) + "%"; }
      };
      B.querySelectorAll("[data-r]").forEach(b => b.onclick = () => { ans[i] = Object.assign({}, ans[i] || {}, { r: +b.dataset.r }); paint(); });
      B.querySelectorAll("[data-n]").forEach(b => b.onclick = () => { i = +b.dataset.n; paint(); window.scrollTo(0, 0); });
      const go = d => { i = Math.max(0, Math.min(N - 1, i + d)); paint(); window.scrollTo(0, 0); };
      const pv = document.getElementById("exPrev"); if (pv) pv.onclick = () => go(-1);
      const nx = document.getElementById("exNext"); if (nx) nx.onclick = () => go(1);
      document.getElementById("exFlag").onclick = () => { flag[i] = !flag[i]; paint(); };
      document.getElementById("exEnd").onclick = submit;
      const e2 = document.getElementById("exEnd2"); if (e2) e2.onclick = submit;
    }
    function submit() {
      const left = N - nAnswered();
      if (left && !confirm("فيه " + ar(left) + " سؤال لسه ماحلّيتهوش. تسلّم الاختبار؟")) return;
      done(false);
    }
    document.getElementById("exX").onclick = () => { if (confirm(ans.some(a => a !== null) ? "تخرج من الاختبار؟ إجاباتك محفوظة على جهازك، وتقدر تكمّله خلال ٧ أيام." : "تخرج من الاختبار؟")) { keep(); stopTimer(); location.hash = S.back; route(); } };
    if (S.minutes) {
      const clock = document.getElementById("exClock");
      timerHandle = setInterval(() => {
        const rem = Math.max(0, total - (Date.now() - t0));
        clock.textContent = fmtTime(Math.ceil(rem / 1000));
        clock.classList.toggle("hot", rem <= 60000);
        if (Date.now() - kept > 15000) keep();
        if (rem <= 0) { stopTimer(); toast("انتهى الوقت"); done(true); }
      }, 500);
    }
    function done(timeUp) {
      if (finished) return; finished = true; putRun(S.key, null); stopTimer(); if (window.PLUS) PLUS.hush();
      result(S, ans, Math.round((Date.now() - t0) / 1000), timeUp);
    }
    paint();
  }

  const isRight = (q, a) => a !== null && (q.type === "mcq" ? a === q.answer : q.type === "tf" ? a === q.answer : !!a && a.v === q.answer && a.r === q.reason);
  function ansText(q, a) {
    if (a === null || a === undefined) return "ماجاوبتش";
    if (q.type === "mcq") return qtx(q.options[a]);
    if (q.type === "tf") return a ? "صح" : "خطأ";
    const v = a.v === undefined ? "—" : a.v ? "صح" : "خطأ";
    return v + (a.r !== undefined ? "، " + qtx(rsn(q, a.r)) : "");
  }
  function rightText(q) {
    if (q.type === "mcq") return qtx(q.options[q.answer]);
    if (q.type === "tf") return q.answer ? "صح" : "خطأ";
    return (q.answer ? "صح" : "خطأ") + "، " + qtx(rsn(q, q.reason));
  }

  /* ---------- ٤) النتيجة ---------- */
  function result(S, ans, secs, timeUp) {
    const qs = S.qs, N = qs.length;
    const isE = k => qs[k].q.type === "essay";
    const self = {};                               // تقييم الطالب لإجاباته المقالية: true | false
    const ok = k => isE(k) ? self[k] === true : isRight(qs[k].q, ans[k]);
    const essays = qs.map((x, k) => k).filter(isE);
    { const auto = qs.map((x, k) => k).filter(k => !isE(k)); track("exam_done", { level: S.o.g, kind: S.o.s, score: auto.filter(k => ok(k)).length, total: auto.length }); }
    try { qs.forEach((x, k) => { if (isE(k)) return; if (!ok(k)) PG.miss({ q: x.q, title: x.lt, subject: x.subject, lesson: x.lid, level: x.lv }); else PG.fix(x.q); }); } catch (e) {}
    const subjName = S.o.s === "all" ? (S.o.subs ? "المواد المختارة" : "كل المواد") : subjOf(S.o.s).name;

    function save() {                              // تُستدعى أول مرة ثم بعد كل تقييم لسؤال مقالي
      const score = qs.filter((_, k) => ok(k)).length;
      const best = lsGet(EXKEY, {}), prev = best[S.key];
      if (!prev || score / N > prev.s / prev.n) { best[S.key] = { s: score, n: N, at: Date.now() }; lsSet(EXKEY, best); }
      try { return PG.award({ key: "exam:" + S.key + ":" + N, score, total: N, title: S.title, grade: gradeOf(S.o.g).name, subject: subjName, level: "اختبار الترم" }); } catch (e) { return null; }
    }
    function head() {
      const score = qs.filter((_, k) => ok(k)).length, pct = Math.round(100 * score / N);
      const label = pct >= 90 ? "ممتاز" : pct >= 80 ? "جيد جدًا" : pct >= 65 ? "جيد" : pct >= 50 ? "مقبول" : "محتاج مراجعة";
      const left = essays.filter(k => self[k] === undefined).length, deg = Math.round(360 * score / N);
      return `<span style="opacity:.92">${esc(S.title)}</span>
        <div class="ex-ring" style="background:conic-gradient(#ffb02e 0 ${deg}deg, rgba(255,255,255,.22) ${deg}deg 360deg)"><div><b>${ar(score)}</b><span>من ${ar(N)}</span></div></div>
        <h1>${label}: ${ar(pct)}٪</h1><p>${ar(score)} صح، ${ar(N - score - left)} غلط${left ? "، " + ar(left) + " مقالي لسه ماقيّمتهوش" : ""}، ${timeUp ? "انتهى الوقت" : "خلصت في " + minutes(Math.max(1, Math.round(secs / 60)))}</p>`;
    }
    function groupsNow() {                          // الدرجة لكل وحدة (أو مادة في الاختبار الشامل)؛ المقالي يُحسب بعد تقييمه
      const groups = new Map();
      qs.forEach((x, k) => {
        if (isE(k) && self[k] === undefined) return;
        const gk = S.o.s === "all" ? x.subject : x.unit;
        if (!groups.has(gk)) groups.set(gk, { name: S.o.s === "all" ? subjOf(x.subject).name : x.ut, ok: 0, n: 0, subject: x.subject, unit: x.unit, lessons: {} });
        const gr = groups.get(gk); gr.n++; if (ok(k)) gr.ok++; else gr.lessons[x.lid] = (gr.lessons[x.lid] || 0) + 1;
      });
      return [...groups.values()];
    }
    function bars(G) {
      return `<h3>${S.o.s === "all" ? "درجتك في كل مادة" : "درجتك في كل وحدة"}</h3>` + G.map(gr => {
        const p = gr.ok / gr.n, c = p >= 0.8 ? "var(--ok)" : p >= 0.5 ? "var(--btn)" : "var(--bad)";
        return `<div class="ex-ub"><div class="r"><span>${esc(gr.name)}</span><b style="${p < 0.5 ? "color:var(--bad)" : ""}">${ar(gr.ok)} / ${ar(gr.n)}</b></div><div class="m"><i style="width:${Math.round(p * 100)}%;background:${c}"></i></div></div>`;
      }).join("");
    }
    function tip(G) {                               // أضعف دروس: من المجموعات اللي أقل من ٧٠٪
      const weak = G.filter(gr => gr.ok / gr.n < 0.7).sort((a, b) => a.ok / a.n - b.ok / b.n).slice(0, 2);
      if (!weak.length) return "";
      const links = [];
      weak.forEach(gr => {
        const lid = Object.keys(gr.lessons).sort((a, b) => gr.lessons[b] - gr.lessons[a])[0];
        const l = lid && byId(lid);
        if (l) links.push(`<a href="#/lesson/${esc(l.id)}">${esc(l.title)}<small>افتح الدرس</small></a>`);
        if (S.o.s !== "all") links.push(`<a href="${H(["summary", S.o.g, String(S.o.t), gr.subject, String(gr.unit)])}">ملخص ${esc(gr.name)}<small>اقرأ الملخص</small></a>`);
        else links.push(`<a href="${H(["summaries", S.o.g, String(S.o.t), gr.subject])}">ملخصات ${esc(gr.name)}<small>اقرأ الملخص</small></a>`);
      });
      return `<div class="ex-tip"><h3>ذاكر دول قبل الامتحان</h3><p style="margin:0;line-height:1.6">أغلب غلطك في: ${weak.map(w => esc(w.name)).join(" و")}</p>${links.join("")}</div>`;
    }
    function repaint() {
      const G = groupsNow();
      document.getElementById("exHead").innerHTML = head();
      document.getElementById("exBars").innerHTML = bars(G);
      document.getElementById("exTip").innerHTML = tip(G);
    }
    const esHtml = k => {
      const q = qs[k].q, mine = String(ans[k] || "").trim(), m = self[k];
      return `<div class="ex-es${m === true ? " ok" : m === false ? " no" : ""}" data-es="${k}"><b>السؤال ${ar(k + 1)}: ${qtx(q.q)}</b>
        <small style="color:var(--muted)">إجابتك</small><div class="mine">${mine ? esc(mine) : "ماكتبتش إجابة"}</div>
        <small style="color:var(--muted)">الإجابة النموذجية</small><div class="model">${qtx(q.model)}</div>
        ${mine ? `<div class="ex-row2"><button class="ex-chip${m === true ? " on" : ""}" data-self="1">إجابتي صح</button><button class="ex-chip${m === false ? " on" : ""}" data-self="0">إجابتي غلط</button></div>` : ""}</div>`;
    };
    essays.forEach(k => { if (!String(ans[k] || "").trim()) self[k] = false; });
    const reward = save();
    const objWrong = qs.map((x, k) => ({ x, k })).filter(o => !isE(o.k) && !ok(o.k));
    const wrongHtml = o => `<div class="ex-wrong"><b>السؤال ${ar(o.k + 1)}: ${qtx(o.x.q.q)}</b><span class="y">إجابتك: ${ansText(o.x.q, ans[o.k])}</span><span class="k">الصح: ${rightText(o.x.q)}</span>${o.x.q.why && !(o.x.q.type === "tfr" && String(o.x.q.why).replace(RSN_PRE, "").trim() === rsn(o.x.q, o.x.q.reason).trim()) ? `<span class="w">${qtx(o.x.q.why)}</span>` : ""}</div>`;
    const G0 = groupsNow();
    view.innerHTML = `<div class="ex-res" id="exHead">${head()}</div>
      <div class="page" style="display:flex;flex-direction:column;gap:14px">
        <div id="exRw">${reward ? rewardHtml(reward) : ""}</div>
        ${essays.length ? `<div class="ex-box"><h3>قيّم إجاباتك المقالية</h3><p class="note" style="margin:-6px 0 0">قارن إجابتك بالنموذجية، ولو فيها نفس الفكرة اختار «إجابتي صح». درجتك هتتحدث على طول.</p><div id="exEs" style="display:flex;flex-direction:column;gap:10px">${essays.map(esHtml).join("")}</div></div>` : ""}
        <div class="ex-box" id="exBars">${bars(G0)}</div>
        <div id="exTip">${tip(G0)}</div>
        ${objWrong.length ? `<div class="ex-box"><h3>راجع غلطك</h3><div id="exWr" style="display:flex;flex-direction:column;gap:10px">${objWrong.slice(0, 3).map(wrongHtml).join("")}</div>${objWrong.length > 3 ? `<button class="ex-go line" id="exAllWr">شوف كل الأسئلة الغلط (${ar(objWrong.length)})</button>` : ""}</div>` : `<div class="ex-box"><h3>كل إجابات الاختيار والصح والخطأ صح. ممتاز!</h3></div>`}
        <div class="ex-row2"><button class="ex-go" id="exAgain">${S.o.model && S.o.model < MODELS ? "النموذج التالي" : "اختبار جديد"}</button><button class="ex-go line" id="exShare">شارك النتيجة</button></div>
        <button class="ex-go line" id="exBack">رجوع للاختبارات</button>
      </div>`;
    window.scrollTo(0, 0);
    const es = document.getElementById("exEs");
    if (es) es.onclick = e => {
      const b = e.target.closest("[data-self]"); if (!b) return;
      const card = b.closest("[data-es]"), k = +card.dataset.es;
      self[k] = b.dataset.self === "1";
      card.outerHTML = esHtml(k);
      const r = save();
      if (r && (r.gain || r.bonus || r.up || r.badges.length)) document.getElementById("exRw").innerHTML = rewardHtml(r);
      repaint();
    };
    const aw = document.getElementById("exAllWr");
    if (aw) aw.onclick = () => { document.getElementById("exWr").innerHTML = objWrong.map(wrongHtml).join(""); aw.remove(); };
    document.getElementById("exAgain").onclick = () => {
      const o = Object.assign({}, S.o);
      if (o.model && o.model < MODELS) o.model++;
      start(o);
    };
    document.getElementById("exBack").onclick = () => { location.hash = S.back; route(); };
    document.getElementById("exShare").onclick = async () => {
      const score = qs.filter((_, k) => ok(k)).length;
      const txt = "جبت " + score + " من " + N + " في " + S.title + " على " + SITE.name;
      const url = location.origin + location.pathname + "#/exams";
      try { if (navigator.share) { await navigator.share({ title: SITE.name, text: txt, url }); return; } await navigator.clipboard.writeText(txt + "\n" + url); toast("تم نسخ النتيجة"); } catch (e) {}
    };
  }

  /* ---------- ٥) الملخصات ---------- */
  const realSummary = l => l.summary && !/^شرح متحرك/.test(l.summary) ? l.summary : "";

  /* الخريطة الذهنية: اسم الوحدة ← الدروس ← أهم النقاط */
  const MM_COL = ["#2457d6", "#d9822b", "#1f9d55", "#d6336c", "#7048e8", "#0c8599"];
  function leaf(n) {
    const m = n.match(/^([^:：]{1,40})[:：]\s*(.+)$/);
    if (m && m[1].trim().split(/\s+/).length <= 5) return `<b>${esc(m[1].trim())}:</b> ${esc(m[2])}`;
    return esc(n);
  }
  function tabs(g, t, s, n, on) {
    return `<div class="ex-seg ex-noprint" style="background:var(--paper);box-shadow:inset 0 0 0 2px var(--line)" role="group" aria-label="طريقة العرض">${[["sum", "الملخص", String(n)], ["map", "الخريطة الذهنية", "map-" + n]].map(x =>
      `<button class="${x[0] === on ? "on" : ""}" style="${x[0] === on ? "background:var(--btn);color:#fff" : "color:var(--ink)"}" aria-pressed="${x[0] === on}" onclick="location.hash='${H(["summary", g, String(t), s, x[2]])}'">${x[1]}</button>`).join("")}</div>`;
  }
  function mindMap(g, t, s, un, units) {
    const u = units.find(x => String(x.n) === String(un));
    if (!u) { location.hash = H(["summaries", g, String(t), s]); return; }
    document.title = "خريطة ذهنية: " + (u.short || u.title) + " · " + SITE.name;
    const idx = units.indexOf(u), nextU = units[idx + 1];
    const branches = u.lessons.map((l, k) => `<div class="mm-b" style="--c:${MM_COL[k % MM_COL.length]}">
        <button class="mm-l" aria-expanded="true"><i>${ar(k + 1)}</i><span>${esc(l.title)}</span></button>
        <ul class="mm-leaves">${(l.notes || []).map(n => `<li>${leaf(n)}</li>`).join("")}</ul></div>`).join("");
    view.innerHTML = barHtml("خريطة ذهنية") +
      `<div class="page" style="display:flex;flex-direction:column;gap:12px">
        <p class="lead" style="margin:0">${esc(subjOf(s).name)} · ${esc(gradeOf(g).name)} · ${termName(t)}</p>
        ${tabs(g, t, s, u.n, "map")}
        <div class="mm-tools ex-noprint"><button class="ex-chip" id="mmAll">اقفل الكل</button><button class="ex-chip" onclick="window.print()">اطبع</button></div>
        <div class="mm"><div class="mm-root">${esc(u.short || u.title)}<small>${esc(u.title !== u.short ? u.title.replace(/\s*[:：-].*$/, "") + " · " : "")}${u.lessons.length === 1 ? "درس واحد" : ar(u.lessons.length) + (u.lessons.length > 10 ? " درس" : " دروس")}</small></div>
          <div class="mm-trunk">${branches}</div></div>
        <div class="ex-row2 ex-noprint">${nextU ? `<a class="ex-go" href="${H(["summary", g, String(t), s, "map-" + nextU.n])}">خريطة الوحدة التالية</a>` : ""}<a class="ex-go line" href="${H(["summaries", g, String(t), s, "map"])}">كل الخرائط</a></div>
      </div>`;
    const B = [...view.querySelectorAll(".mm-b")], all = document.getElementById("mmAll");
    B.forEach(b => b.querySelector(".mm-l").onclick = () => {
      const shut = b.classList.toggle("shut"); b.querySelector(".mm-l").setAttribute("aria-expanded", String(!shut));
      all.textContent = B.every(x => x.classList.contains("shut")) ? "افتح الكل" : "اقفل الكل";
    });
    all.onclick = () => {
      const shut = all.textContent === "اقفل الكل";
      B.forEach(b => { b.classList.toggle("shut", shut); b.querySelector(".mm-l").setAttribute("aria-expanded", String(!shut)); });
      all.textContent = shut ? "افتح الكل" : "اقفل الكل";
    };
  }

  /* فيديو الملخص: صفحة لكل وحدة، وصفحة للمادة كلها ("all") — القائمة في summary-videos.js */
  const sumVid = (g, t, s, n) => (window.SUMVID || {})[[g, t, s, n].join("/")];
  const minutes = n => n === 1 ? "دقيقة" : n === 2 ? "دقيقتين" : ar(n) + (n > 10 ? " دقيقة" : " دقائق");
  const vidCard = (v, title, big) => `<a class="ex-wide ex-noprint"${big ? ` style="background:#ffb02e;color:#3b2600;box-shadow:none"` : ""} href="${esc(v[0])}"><span class="ic2" style="background:#2457d6;color:#fff">${sv("play")}</span><span class="tx"><b>${esc(title)}</b><small${big ? ` style="color:#3b2600"` : ""}>فيديو · حوالي ${minutes(v[1])} · مع أسئلة</small></span></a>`;

  function summariesHome(g, t, s, mode) {
    mode = mode === "map" || mode === "vid" ? mode : "sum";
    css();
    const gs = gradesWith();
    t = t == 2 ? 2 : 1;
    const saved = lsGet(EXPREF, {});
    if (!g || !gs.some(x => x.id === g)) g = (saved.grade && gs.some(x => x.id === saved.grade)) ? saved.grade : (gs[gs.length - 1] || {}).id;
    lsSet(EXPREF, Object.assign(saved, { grade: g }));
    const subs = subjectsOf(g, t);
    if (!s || !subs.some(x => x.id === s)) s = (subs[0] || {}).id;
    document.title = "الملخصات · " + SITE.name;
    const units = s ? unitsOf(g, s, t) : [];
    const hasVid = !!(s && sumVid(g, t, s, "all"));
    const keep = mode === "sum" ? [] : [mode];
    if (mode === "vid" && !hasVid) mode = "sum";
    const ucol = [["#2457d6", "#fff"], ["#ffb02e", "#3b2600"], ["#7be0a8", "#0b3a22"], ["#ff8fb1", "#4a0a22"]];
    view.innerHTML = header("الملخصات", "ملخص لكل وحدة تقراه في دقايق، أو تطبعه وتذاكر منه", "mint", "#/",
        `<label class="ex-search">${sv("search")}<input id="exQ" type="search" autocomplete="off" aria-label="دور على ملخص" placeholder="دور على ملخص… مثلًا: الكثافة"></label>`) +
      `<div id="exSRes"></div><div id="exSMain">` +
      `<div class="ex-sec"><div class="ex-chips">${gs.map(x => `<button class="ex-chip${x.id === g ? " on" : ""}" aria-pressed="${x.id === g}" aria-label="${esc(x.name)}" onclick="location.hash='${H(["summaries", x.id, String(t)])}'">${ar(gNum(x.id))}</button>`).join("")}</div>
        <div class="ex-chips">${[1, 2].map(x => `<button class="ex-chip${t == x ? " on" : ""}" aria-pressed="${t == x}" onclick="location.hash='${H(["summaries", g, String(x), s || ""].concat(keep))}'">${termName(x)}</button>`).join("")}</div>
        <div class="ex-chips">${subs.map(x => `<button class="ex-chip${x.id === s ? " on" : ""}" aria-pressed="${x.id === s}" onclick="location.hash='${H(["summaries", g, String(t), x.id].concat(keep))}'">${esc(x.name)}</button>`).join("")}</div></div>` +
      (s ? `<div class="ex-sec"><a class="ex-wide" style="background:#ffb02e;color:#3b2600;box-shadow:none" href="${H(["summary", g, String(t), s, "all"])}"><span class="ic2" style="background:rgba(255,255,255,.5)">${sv("openbook")}</span><span class="tx"><b>ملخص ${esc(subjOf(s).name)} ${esc(termName(t))} كامل</b><small style="color:#3b2600">${ar(units.length)} ${units.length > 10 || units.length === 1 ? "وحدة" : "وحدات"} في صفحة واحدة، تقدر تطبعها أو تحفظها PDF</small></span></a>
        <a class="ex-wide" href="${H(["summary", g, String(t), s, "night"])}"><span class="ic2" style="background:#14213d;color:#fff">${sv("moon")}</span><span class="tx"><b>مراجعة ليلة الامتحان</b><small>أهم النقاط بس، من كل الوحدات</small></span></a>
        <div class="ex-seg" style="background:var(--paper);box-shadow:inset 0 0 0 2px var(--line);margin-top:6px${hasVid ? ";grid-template-columns:1fr 1fr 1fr" : ""}" role="group" aria-label="نوع الملخص">${[["sum", hasVid ? "الملخص" : "ملخص الوحدات"]].concat(hasVid ? [["vid", "الفيديو"]] : [], [["map", hasVid ? "الخرائط" : "الخرائط الذهنية"]]).map(x => `<button class="${x[0] === mode ? "on" : ""}" style="${x[0] === mode ? "background:var(--btn);color:#fff" : "color:var(--ink)"}" aria-pressed="${x[0] === mode}" onclick="location.replace('${H(["summaries", g, String(t), s].concat(x[0] === "sum" ? [] : [x[0]]))}')">${x[1]}</button>`).join("")}</div>
        ${mode === "vid" ? vidCard(sumVid(g, t, s, "all"), "ملخص المادة كلها، " + termName(t), true) + units.map(u => { const v = sumVid(g, t, s, u.n); return v ? vidCard(v, u.short || u.title) : ""; }).join("") : units.map((u, k) => `<a class="ex-wide" href="${H(["summary", g, String(t), s, (mode === "map" ? "map-" : "") + u.n])}"><span class="ic2" style="background:${ucol[k % 4][0]};color:${ucol[k % 4][1]}">${ar(u.n || k + 1)}</span><span class="tx"><b>${esc(u.short || u.title)}</b><small>${ar(u.lessons.length)} ${u.lessons.length > 10 || u.lessons.length === 1 ? "درس" : "دروس"}، ${ar(u.lessons.reduce((a, l) => a + (l.notes ? l.notes.length : (l.nn || 0)), 0))} نقطة</small></span><span class="chev" style="color:var(--muted);font-size:1.3rem">‹</span></a>`).join("")}</div>` : `<div class="empty">لا توجد دروس لهذا الفصل بعد.</div>`) +
      `</div><div style="height:24px"></div>`;
    const qi = document.getElementById("exQ"), sr = document.getElementById("exSRes"), main = document.getElementById("exSMain");
    qi.oninput = () => {
      const q = qi.value.trim();
      if (!q) { sr.innerHTML = ""; main.hidden = false; return; }
      main.hidden = true;
      const hits = [];
      gs.forEach(gr => [1, 2].forEach(tt => subjectsOf(gr.id, tt).forEach(sj => unitsOf(gr.id, sj.id, tt).forEach(u => {
        const inU = u.title.indexOf(q) >= 0, ls = u.lessons.filter(l => l.title.indexOf(q) >= 0);
        if (inU || ls.length) hits.push({ g: gr.id, t: tt, s: sj.id, u, sub: inU ? "" : ls.map(l => l.title).join("، ") });
      }))));
      sr.innerHTML = `<div class="ex-sec">${hits.length ? hits.slice(0, 30).map(h => `<a class="ex-wide" href="${H(["summary", h.g, String(h.t), h.s, String(h.u.n)])}"><span class="tx"><b>${esc(h.u.short || h.u.title)}</b><small>${esc(subjOf(h.s).name)} · ${esc(gradeOf(h.g).name)} · ${termName(h.t)}${h.sub ? " · " + esc(h.sub) : ""}</small></span></a>`).join("") : `<div class="empty" style="padding:20px">لا توجد نتائج. جرّب كلمة أخرى.</div>`}</div>`;
    };
  }

  function summaryView(g, t, s, un) {
    css();
    const units = unitsOf(g, s, t);
    if (!units.length) { location.hash = H(["summaries", g, String(t)]); return; }
    // نقاط الدروس في ملف الصف والمادة، فحمّله قبل عرض الملخص
    if (qMissing(units[0].lessons[0])) return loading("الملخصات", loadSubject(g, s, t), () => summaryView(g, t, s, un));
    if (/^map-/.test(un)) return mindMap(g, t, s, un.slice(4), units);
    const night = un === "night", all = un === "all" || night;
    const list = all ? units : units.filter(u => String(u.n) === String(un));
    if (!list.length) { location.hash = H(["summaries", g, String(t), s]); return; }
    const u0 = list[0];
    const title = night ? "مراجعة ليلة الامتحان" : all ? "ملخص " + subjOf(s).name + " كامل" : "ملخص " + (u0.short || u0.title);
    document.title = title + " · " + SITE.name;
    const lessonCard = l => `<div class="ex-sum"><h3>${esc(l.title)}<a class="ex-noprint" href="#/lesson/${esc(l.id)}">افتح الدرس</a></h3>${realSummary(l) ? `<p>${esc(realSummary(l))}</p>` : ""}${(l.notes || []).length ? `<ul>${l.notes.map(n => `<li>${esc(n)}</li>`).join("")}</ul>` : ""}</div>`;
    const nightUnit = u => `<div class="ex-sum"><h3>${esc(u.short || u.title)}</h3>${u.lessons.filter(l => (l.notes || []).length).map(l => `<p style="font-weight:700;color:var(--accent)">${esc(l.title)}</p><ul>${l.notes.slice(0, 2).map(n => `<li>${esc(n)}</li>`).join("")}</ul>`).join("")}</div>`;
    const body = night ? list.map(nightUnit).join("")
      : list.map(u => (all ? `<div class="ex-uh">${esc(u.title)}</div>` : "") + u.lessons.map(lessonCard).join("")).join("");
    const idx = units.indexOf(u0), nextU = !all && units[idx + 1];
    view.innerHTML = barHtml(title) +
      `<div class="page" style="display:flex;flex-direction:column;gap:12px">
        <p class="lead" style="margin:0">${esc(subjOf(s).name)} · ${esc(gradeOf(g).name)} · ${termName(t)}${!all ? " · " + esc(u0.title) : ""}</p>
        ${!all ? tabs(g, t, s, u0.n, "sum") : ""}
        <div class="ex-row2 ex-noprint"><button class="ex-go line" onclick="window.print()">اطبع أو احفظ PDF</button>${!night ? `<button class="ex-go" id="exTry">اختبر نفسك</button>` : ""}</div>
        ${(v => v && !night ? vidCard(v, all ? "شاهد ملخص المادة" : "شاهد ملخص الوحدة") : "")(sumVid(g, t, s, all ? "all" : u0.n))}
        ${body}
        <div class="ex-row2 ex-noprint">${nextU ? `<a class="ex-go" href="${H(["summary", g, String(t), s, String(nextU.n)])}">الوحدة التالية</a>` : ""}<a class="ex-go line" href="${H(["summaries", g, String(t), s])}">كل الملخصات</a></div>
      </div>`;
    const tr = document.getElementById("exTry");
    if (tr) resumeCard(g, t, s);
    if (tr) tr.onclick = () => {
      const go = () => { const p = pref(); if (!all) { p.count = 20; lsSet(EXPREF, p); } start({ g, t, s, units: all ? null : [u0.n], level: "mixed" }); };
      const ls = lessonsOf(g, s, t);
      if (ls.length && qMissing(ls[0])) loadSubject(g, s, t).then(go, () => toast("تعذّر تحميل الأسئلة. تحقّق من الاتصال."));
      else go();
    };
  }

  /* ---------- الربط مع route() ---------- */
  window.EXAMS = {
    unitsOf, lessonsOf, bank, rng, shuffle,
    route(p, a, b, c, d) {
      if (p === "exams") { if (a && b && c) examsSubject(a, +b, c); else examsHome(a, b); return true; }
      if (p === "summaries") { summariesHome(a, b, c, d); return true; }
      if (p === "summary" && a && b && c && d) { summaryView(a, +b, c, d); return true; }
      return false;
    }
  };
})();
