/* أدوات الطالب والمعلّم والمدرسة: اسمع السؤال، حدّد مستواك، كروت الحفظ، الشهادة، تحدّي الصديق، تذكير المذاكرة،
   رئيسية المعلّم، شاشة السبورة، حزمة الدرس، مراجعة المعلّم، شعار المدرسة، لوحة المدير.
   تعتمد على دوال index.html العامة وقت الاستدعاء فقط، وعلى EXAMS من exams.js. */
(function () {
  "use strict";
  const el = id => document.getElementById(id);
  const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") || d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const gNum = g => +String(g).replace(/\D/g, "");
  const base = () => location.href.split("#")[0].replace(/index\.html$/, "").replace(/\?.*$/, "");
  const role = () => window.UI && UI.role ? UI.role() : "";
  const liveG = () => GRADES.filter(g => !OFF.grade(g.id) && LESSONS.some(l => l.grade === g.id));
  const subsOf = g => SUBJECTS.filter(s => !OFF.subj(s.id) && LESSONS.some(l => l.grade === g && l.subject === s.id));
  const lessons = (g, s, t) => LESSONS.filter(l => l.grade === g && l.subject === s && (t == null || l.term == t) && !OFF.any(l))
    .sort((a, b) => a.term - b.term || (a.unit || 0) - (b.unit || 0) || (a.no || 0) - (b.no || 0));
  const okSub = (g, s, t) => lessons(g, s, t).length > 0;
  const pos = id => { const p = lsGet("mp_pos_v1", {})[id]; return p && p.done ? 100 : p && p.total ? Math.round(p.t / p.total * 100) : 0; };
  const best = l => { let b = -1; LEVELS.forEach(v => { const x = PG.d.best["lesson:" + l.id + ":" + v.id], n = lvCount(l, v.id); if (x && n) b = Math.max(b, Math.min(1, x.s / n)); }); return b; };
  const isDone = l => best(l) >= 0.6 || pos(l.id) === 100;           // نفس حد «خلصت» في صفحة المادة
  const page = (title, h) => { document.title = title + " · " + SITE.name; view.innerHTML = barHtml(title) + `<div class="page px">${h}</div>`; };
  const plain = t => String(t || "").replace(/[\s.:؟«»]/g, "");
  const whyOf = q => q.why && !(q.type === "mcq" && plain(q.options[q.answer]) === plain(q.why)) ? q.why : "";   // تفسير يكرر الإجابة لا يُعرض
  const empty = t => `<div class="empty">${t}</div>`;
  async function copy(t, msg) { try { await navigator.clipboard.writeText(t); toast(msg || "تم النسخ"); return true; } catch (e) { return false; } }
  async function send(text, url) {
    try { if (navigator.share) { await navigator.share({ text, url }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
    if (!await copy(text + "\n" + url, "تم نسخ الرسالة والرابط")) toast("انسخ الرابط من الصندوق");
  }
  const wa = t => "https://wa.me/?text=" + encodeURIComponent(t);
  const wait = (l, title, again) => {                                  // حمّل ملف أسئلة المادة ثم أعد الرسم
    if (!qMissing(l)) return false;
    const h = location.hash; page(title, empty("جارٍ التحميل…"));
    loadQ(l).then(() => { if (location.hash === h) again(); }, () => { if (location.hash !== h) return; page(title, empty(`تعذّر التحميل. تحقّق من اتصالك بالإنترنت.<br><button class="btn2" id="pxAgain" style="margin-top:12px">أعد المحاولة</button>`)); el("pxAgain").onclick = again; });
    return true;
  };

  const st = document.createElement("style");
  st.textContent = `
.px{display:flex;flex-direction:column;gap:14px;padding-bottom:40px}
.px h2{margin:6px 0 0;font-family:var(--f-display);font-size:1.12rem}
.px p,.px-box p{margin:0;line-height:1.8}
.px .mu,.px-box .mu{color:var(--muted);font-size:.9rem}
.px-box{background:var(--surface);border-radius:20px;box-shadow:inset 0 0 0 1.5px var(--line);padding:16px;display:flex;flex-direction:column;gap:12px}
.px-box.gold{background:var(--gold-soft);color:var(--on-gold);box-shadow:none}
.px-box.gold .mu{color:inherit}
.px label.f{display:flex;flex-direction:column;gap:6px;font-weight:700;font-size:.92rem}
.px select,.px input[type=text],.px textarea,.px-box input[type=text]{width:100%;min-height:48px;border-radius:14px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);font:inherit;font-weight:400;padding:10px 12px}
.px-row{display:flex;gap:10px;flex-wrap:wrap}
.px-row>*{flex:1 1 140px}
.px-b{min-height:50px;border-radius:16px;border:0;background:var(--btn);color:#fff;font-family:var(--f-display);font-weight:700;font-size:1rem;display:flex;align-items:center;justify-content:center;gap:8px;text-decoration:none;cursor:pointer;padding:8px 14px;text-align:center}
.px-b.l{background:var(--surface);color:var(--ink);box-shadow:inset 0 0 0 2px var(--line)}
.px-b:disabled{opacity:.5}
.px-b svg.g{width:20px;height:20px}
.px-li{display:flex;align-items:center;gap:12px;min-height:56px;padding:8px 0;border-bottom:1px solid var(--line);color:var(--ink);text-decoration:none}
.px-li:last-child{border-bottom:0}
.px-li .t{flex:1;min-width:0;line-height:1.5}
.px-li .t b{display:block;font-size:.98rem}
.px-li .t small{color:var(--muted);font-size:.82rem}
.px-list{padding:4px 16px;gap:0}
.px-say{display:inline-flex;align-items:center;gap:8px;min-height:44px;margin:8px 0 2px;padding:0 16px;border-radius:22px;border:0;background:var(--gold-soft);color:var(--on-gold);font:inherit;font-weight:700;cursor:pointer}
.px-say svg.g{width:20px;height:20px}
.px-say.on{background:var(--gold);color:#3b2600}
.px-fc{perspective:1200px;border:0;background:none;padding:0;width:100%;font:inherit;cursor:pointer;color:inherit}
.px-fc>span{display:grid;transition:transform .45s;transform-style:preserve-3d}
.px-fc.fl>span{transform:rotateY(180deg)}
.px-fc i{grid-area:1/1;font-style:normal;min-height:250px;border-radius:26px;padding:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.px-fc i.a{background:var(--btn);color:#fff}
.px-fc i.b{background:var(--gold-soft);color:var(--on-gold);transform:rotateY(180deg)}
.px-fc b{font-family:var(--f-display);font-size:1.7rem;line-height:1.5}
.px-fc b.s{font-size:1.15rem}
.px-fc small{opacity:.9}
@media (prefers-reduced-motion:reduce){.px-fc>span{transition:none}}
.px-m{height:8px;border-radius:8px;background:var(--line);overflow:hidden}
.px-m i{display:block;height:100%;background:var(--ok)}
.px-vs{display:grid;grid-template-columns:1fr 1fr;gap:10px;text-align:center}
.px-vs div{border-radius:18px;padding:12px;background:var(--paper);color:var(--ink)}
.px-vs b{display:block;font-family:var(--f-display);font-size:1.7rem}
.px-ck{display:flex;align-items:center;gap:12px;min-height:52px;border-bottom:1px solid var(--line);font-weight:700;cursor:pointer}
.px-ck:last-child{border-bottom:0}
.px input[type=date],.px input[type=password]{width:100%;min-width:0;min-height:48px;border-radius:14px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);font:inherit;font-weight:400;padding:10px 12px;-webkit-appearance:none;appearance:none;text-align:start}
.px-box label.f{display:flex;flex-direction:column;gap:6px;font-weight:700;font-size:.92rem}.px-box textarea{width:100%;border-radius:14px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);font:inherit;font-weight:400;padding:10px 12px}
details.px-box{display:block}details.px-box[open]>summary{margin-bottom:10px}
.px-3{gap:8px}.px-3>*{flex:1 1 88px;padding-inline:8px;font-size:.88rem}
.px-day{flex:none;border-radius:999px;padding:6px 12px;font-weight:700;font-size:.88rem;background:var(--paper);color:var(--ink)}
.px-day.hot{background:var(--gold);color:#3b2600}
.px-tk{display:flex;align-items:center;gap:12px;min-height:48px}
.px-tk input{width:26px;height:26px;accent-color:var(--btn);flex:none;margin:0}
.px-tk a{flex:1;min-width:0;color:var(--ink);text-decoration:none;padding:6px 0;line-height:1.5}
.px-tk small{display:block;color:var(--muted)}
.px-tk input:checked+a b{text-decoration:line-through;font-weight:400}
.px-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:0}
.px-card{display:flex;gap:10px;justify-content:space-between;align-items:center;border:1.5px dashed #777;padding:14px;background:#fff;color:#000;break-inside:avoid;line-height:1.6;font-size:.88rem}
.px-card b{display:block;font-size:1.05rem}.px-card code{font:700 1.05rem/1.5 monospace;direction:ltr;unicode-bidi:isolate}
.px-card span{flex:none;display:flex;flex-direction:column;align-items:center}.px-card small{color:#333}
@media print{.px-cards{grid-template-columns:1fr 1fr}.px .bar,.bar{display:none!important}}
.px-ck input{width:24px;height:24px;accent-color:var(--btn);flex:none}
.px-st{display:flex;align-items:center;gap:14px;border-radius:20px;padding:14px;background:var(--surface);box-shadow:inset 0 0 0 1.5px var(--line);color:var(--ink);text-decoration:none}
.px-st .n{flex:none;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font-family:var(--f-display);font-weight:900;font-size:1.2rem;background:var(--btn);color:#fff}
.px-st.ok .n{background:var(--ok)}
.px-st .n svg.g{width:22px;height:22px;stroke-width:3}
.px-st .t{flex:1;min-width:0}.px-st .t b{display:block;font-family:var(--f-display)}.px-st .t small{color:var(--muted)}
.px-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.px-two a{border-radius:18px;padding:12px;display:flex;align-items:center;gap:10px;font-family:var(--f-display);font-weight:700;font-size:.95rem;text-decoration:none;line-height:1.4;background:var(--mint);color:var(--on-mint)}
.px-two a+a{background:var(--pink);color:var(--on-pink)}
.px-two a.w{grid-column:1/-1;background:var(--gold);color:#3b2600}
.px-two svg.g{width:24px;height:24px;flex:none}
.px-tag{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;border-radius:14px;padding:6px 12px;font-weight:700;font-size:.88rem;background:#d7f5e4;color:#0b3a22}
.px-tag svg.g{width:16px;height:16px;stroke-width:3}
.px-logo{width:52px;height:52px;object-fit:contain;border-radius:12px;background:#fff;flex:none}
.px-nums{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.px-nums div{border-radius:18px;padding:12px 14px;background:var(--surface);box-shadow:inset 0 0 0 1.5px var(--line)}
.px-nums b{display:block;font-family:var(--f-display);font-size:1.6rem;line-height:1.3}
.px-nums small{color:var(--muted)}
.px-nums .bad b{color:var(--bad)}
.px-q{border-bottom:1px solid var(--line);padding:14px 0;display:flex;flex-direction:column;gap:8px}
.px-q:last-child{border-bottom:0}
.px-q ul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:4px}
.px-q li.r{font-weight:700;color:var(--ok)}
.px-q .px-row button{min-height:44px;border-radius:14px;border:0;background:var(--paper);box-shadow:inset 0 0 0 1.5px var(--line);color:var(--ink);font:inherit;font-weight:700;cursor:pointer}
.px-q button.g.on{background:var(--ok);color:#fff;box-shadow:none}
.px-q button.x.on{background:var(--bad);color:#fff;box-shadow:none}
.bd{position:fixed;inset:0;z-index:40;overflow:auto;background:var(--surface);color:var(--ink);display:flex;flex-direction:column}
.bd-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 16px;background:var(--band);color:#fff}
.bd-top b{flex:1;min-width:140px;font-family:var(--f-display);font-size:1.05rem;line-height:1.4}
.bd-top button,.bd-top select{min-height:44px;border:0;border-radius:12px;background:rgba(255,255,255,.1);color:#fff;font:inherit;font-weight:700;padding:0 14px;cursor:pointer}
.bd-top select{-webkit-appearance:none;appearance:none}
.bd-top select option{color:#14213d}
.bd-main{flex:1 0 auto;display:flex;flex-direction:column;justify-content:center;gap:2.4vh;padding:2vh 5vw;width:100%;max-width:1500px;margin:0 auto}
.bd-q{font-family:var(--f-display);font-weight:700;font-size:clamp(1.5rem,3.9vw,3.4rem);line-height:1.5}
.bd-o{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:12px}
.bd-o div{border-radius:20px;padding:12px 20px;background:var(--paper);box-shadow:inset 0 0 0 2px var(--line);font-size:clamp(1.15rem,2.5vw,2.2rem);line-height:1.5;display:flex;gap:14px}
.bd-o div.r{background:var(--ok);color:#fff;box-shadow:none}
.bd-w{border-radius:20px;padding:14px 20px;background:var(--gold-soft);color:var(--on-gold);font-size:clamp(1.1rem,2.1vw,1.9rem);line-height:1.6}
.bd-ft{position:sticky;bottom:0;background:var(--surface);display:flex;gap:10px;flex-wrap:wrap;padding:12px 16px 18px;border-top:1.5px solid var(--line)}
.bd-ft .px-b{flex:1 1 130px;font-size:1.05rem}
.bd-tm{font-family:var(--f-display);font-weight:900;font-size:clamp(1.6rem,3.6vw,3rem);color:var(--accent)}
.bd-tm.hot{color:var(--bad)}
.bd-pick{position:fixed;inset:0;z-index:60;border:0;width:100%;background:var(--band);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font:inherit;cursor:pointer}
.bd-pick b{font-family:var(--f-display);font-weight:900;font-size:min(46vw,46vh);line-height:1.1}
@media (min-width:760px){.px-nums{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media (max-width:480px){.bd-ft .px-b{flex-basis:40%}}
@media print{.px-say{display:none!important}}`;
  document.head.appendChild(st);

  /* ---------- اسمع السؤال: بصوت الجهاز نفسه، ولا يظهر الزر إن لم يوجد صوت محلي للغة السؤال ---------- */
  const SY = window.speechSynthesis;
  const voice = l => { try { return (SY.getVoices() || []).find(v => v.localService !== false && String(v.lang).toLowerCase().replace("_", "-").split("-")[0] === l) || null; } catch (e) { return null; } };
  const hush = () => { try { if (SY) SY.cancel(); } catch (e) {} document.querySelectorAll(".px-say.on").forEach(b => b.classList.remove("on")); };
  const spoken = t => String(window.MATHAR ? MATHAR.say(t) : t).replace(/[\u202A-\u202E\u2066-\u2069]/g, "").replace(/[_ـ]{2,}|\.{4,}|…+/g, " فراغ ").replace(/×/g, " في ").replace(/÷/g, " على ").replace(/=/g, " يساوي ").replace(/(\d|[٠-٩]|\s)[-−–](?=\s?[\d٠-٩])/g, "$1 ناقص ").replace(/\+/g, " زائد ").replace(/</g, " أصغر من ").replace(/>/g, " أكبر من ").replace(/[«»"()\[\]{}|]/g, " ");
  const spokenEn = t => String(t).replace(/_{2,}|\.{4,}|…+/g, " blank ").replace(/[«»()\[\]]/g, " ");
  const readOn = g => { const p = PREF.load().read; return p === true || p === false ? p : ["g1", "g2", "g3", "g4"].indexOf(g || PREF.load().grade) >= 0; };
  let gen = 0;
  function speak(list, btn) {
    hush(); const my = ++gen; btn.classList.add("on");
    list.forEach((t, k) => {
      const en = isEn(t) || !/[\u0621-\u064A]/.test(t) && /[A-Za-z]/.test(t), v = voice(en ? "en" : "ar");
      const u = new SpeechSynthesisUtterance(en ? spokenEn(t) : spoken(t)); u.lang = v ? v.lang : en ? "en-GB" : "ar-SA"; if (v) u.voice = v; u.rate = .9;
      if (k === list.length - 1) u.onend = u.onerror = () => { if (my === gen) btn.classList.remove("on"); };
      SY.speak(u);
    });
  }
  /* before = العنصر الذي يوضع الزر قبله */
  function listen(before, q, g) {
    hush();
    if (!SY || !window.SpeechSynthesisUtterance || !before || !readOn(g)) return;
    const put = () => {
      if (!document.contains(before) || before.parentNode.querySelector(".px-say")) return;
      if (!voice(isEn(q.q) ? "en" : "ar")) return;
      const b = document.createElement("button"); b.type = "button"; b.className = "px-say"; b.innerHTML = sv("vol") + "اسمع السؤال";
      b.onclick = () => {
        if (b.classList.contains("on")) { hush(); return; }
        const en = isEn(q.q), L = [];
        if (q.p) L.push(q.p);
        L.push(q.q);
        if (q.type === "mcq") (q.options || []).forEach((o, k) => L.push(String(o), ""));
        else if (q.type !== "essay") { L.push(en ? "True or false?" : "صح أم خطأ؟"); const r = el("rsn"); if (q.type === "tfr" && !(r && r.hidden)) (q.reasons || []).forEach((_, k) => L.push(rsn(q, k))); }
        speak(L.filter(Boolean), b);
      };
      before.parentNode.insertBefore(b, before);
    };
    put(); if (SY.addEventListener) SY.addEventListener("voiceschanged", put, { once: true });
  }
  const canRead = () => !!(SY && (voice("ar") || voice("en")));

  /* ---------- اختيار الصف والمادة والفصل ---------- */
  function chooser(o) {
    const G = liveG(), T = lsGet("mp_teach", {}), tea = role() === "teacher";
    let g = okG(o.g) ? o.g : tea && (T.grades || []).find(okG) || PREF.load().grade; if (!okG(g)) g = G[0].id;
    let s = o.s || (tea ? (T.subjects || []).find(x => okSub(g, x)) : "") || "", t = o.t || 1;
    function okG(x) { return !!x && G.some(y => y.id === x); }
    const box = el(o.at);
    const draw = () => {
      const S = subsOf(g); if (!S.some(x => x.id === s)) s = S[0].id; if (!okSub(g, s, t)) t = okSub(g, s, 1) ? 1 : 2;
      box.innerHTML = `<div class="px-row"><label class="f">الصف<select data-c="g">${G.map(x => `<option value="${x.id}"${x.id === g ? " selected" : ""}>${esc(x.name)}</option>`).join("")}</select></label>
        <label class="f">المادة<select data-c="s">${S.map(x => `<option value="${x.id}"${x.id === s ? " selected" : ""}>${esc(x.name)}</option>`).join("")}</select></label>
        <label class="f">الفصل<select data-c="t">${[1, 2].filter(x => okSub(g, s, x)).map(x => `<option value="${x}"${x == t ? " selected" : ""}>${termName(x)}</option>`).join("")}</select></label></div>`;
      box.querySelectorAll("select").forEach(e => e.onchange = () => { if (e.dataset.c === "g") g = e.value; else if (e.dataset.c === "s") s = e.value; else t = +e.value; draw(); });
      if (o.on) o.on(g, s, t);
    };
    draw();
    return () => [g, s, t];
  }

  /* ---------- أسئلة مختارة من المادة (نفس الرمز = نفس الأسئلة) ---------- */
  const uTitle = u => u.short || u.title;
  function pool(g, s, t) { const hid = new Set(SETTINGS.hiddenQ || []); return EXAMS.bank(g, s, t).filter(x => x.q.type !== "essay" && !hid.has(x.lid + "|" + x.lv + "|" + x.key.split(":").pop()) && !OFF.lesson(x.lid)); }
  function pickTen(g, s, t, seed, place) {
    const r = EXAMS.rng([g, s, t, seed].join("-")), P = pool(g, s, t), U = [...new Set(P.map(x => x.unit))], n = 10, used = new Set(), out = [];
    const order = U.length > n ? Array.from({ length: n }, (_, i) => U[Math.round(i * (U.length - 1) / (n - 1))]) : Array.from({ length: n }, (_, i) => U[i % U.length]).sort((a, b) => U.indexOf(a) - U.indexOf(b));
    order.forEach(u => {
      const all = P.filter(x => x.unit === u && !used.has(x.key)), want = place ? all.filter(x => x.lv === "medium" && x.q.type === "mcq") : all, L = want.length ? want : all;
      if (!L.length) return; const x = L[Math.floor(r() * L.length)]; used.add(x.key); out.push(x);
    });
    return out;
  }
  const asQ = x => Object.assign({}, x.q, { _lid: x.lid, _lv: x.lv, _lt: x.lt });

  /* ---------- حدّد مستواك ---------- */
  function place(g, s, t, go) {
    if (!g || !okSub(g, s, t)) {
      page("حدّد مستواك", `<div class="px-box"><p>عشرة أسئلة من وحدات مختلفة، ثم نقول لك من أين تبدأ. من غير وقت.</p><div id="pxC"></div><button class="px-b" id="pxGo">ابدأ</button></div>`);
      const get = chooser({ at: "pxC" }); el("pxGo").onclick = () => { location.hash = "#/place/" + get().join("/"); }; return;
    }
    const ls = lessons(g, s, t), name = subjOf(s).name;
    if (wait(ls[0], "حدّد مستواك", () => place(g, s, t, go))) return;
    const P = pickTen(g, s, t, Date.now().toString(36), true);
    if (!P.length) { page("حدّد مستواك", empty("لا توجد أسئلة كافية في هذه المادة.")); return; }
    runSession({ title: "حدّد مستواك", sub: name + " · " + gradeOf(g).name + " · " + termName(t), subject: s, grade: g, questions: P.map(asQ), seconds: 0, targetId: [g, s, t].join("-"), kind: "place", noPts: true,
      extra: `<button class="btn2" onclick="location.hash='#/list/${esc(g)}/${esc(s)}/${t}'">دروس المادة</button>`,
      onEnd(res) {
        const M = new Map(); P.forEach((x, i) => { const u = M.get(x.unit) || { t: x.ut, l: x.lid, r: 0, n: 0, bad: "" }; u.n++; if (res[i]) u.r++; else if (!u.bad) u.bad = x.lid; M.set(x.unit, u); });
        const A = [...M.values()], good = A.filter(u => u.r === u.n), weak = A.filter(u => u.r < u.n), first = weak[0], l = first && byId(first.bad);
        const all = lsGet("mp_place", {}); all[[g, s, t].join("-")] = { at: Date.now(), r: res.filter(Boolean).length, n: P.length, u: first ? first.t : "", l: l ? l.id : "" }; lsSet("mp_place", all);
        return `<div class="px-box gold" style="text-align:start;margin:14px 0">${first ? `<b>ابدأ من: ${esc(first.t)}</b>${l ? `<a class="px-b" href="#/lesson/${esc(l.id)}">افتح درس «${esc(l.title)}»</a>` : ""}` : `<b>ممتاز! أجبت عن أسئلة كل الوحدات.</b><a class="px-b" href="#/exams/${esc(g)}/${t}/${esc(s)}">جرّب اختبار الترم</a>`}
          ${good.length ? `<p><b>أنت قوي في:</b> ${good.map(u => esc(u.t)).join("، ")}</p>` : ""}${weak.length > 1 ? `<p><b>راجع أيضًا:</b> ${weak.slice(1).map(u => esc(u.t)).join("، ")}</p>` : ""}<p class="mu">النتيجة تقريبية: سؤال أو أكثر من كل وحدة.</p></div>`;
      } });
  }

  /* ---------- كروت الحفظ ---------- */
  const BADT = /قال|مثال|أمثلة|^مثل|الحل|خطوات|أنواع|الترتيب|عناصر|تصحيح|تذكر|تذكّر|ملاحظة|انتبه|تطبيق|تدريب|نشاط|التحويل|الإجابة|سؤال|المشروع|أدوات|[\d٠-٩=+×÷←→«»]/;
  const PREP = /^(في|على|من|إلى|عن|مع|عند|هذا|هذه|بعد|قبل|كل|لا|ما|إذا|أن)$/;
  function termsOf(l) {
    const out = [];
    (l.notes || []).forEach(n => {
      const m = String(n).match(/^([^:：()؟]{2,34})[:：]\s*(.{8,150})$/); if (!m || /[:：]/.test(m[2])) return;
      const w = m[1].trim().split(/\s+/); if (w.length > 4 || BADT.test(m[1]) || PREP.test(w[0])) return;
      if (!/^ال/.test(w[0]) && !(w[1] && /^ال/.test(w[1]))) return;
      out.push({ f: m[1].trim(), b: m[2].trim(), h: l.title, k: l.id + "|" + m[1].trim() });
    });
    return out;
  }
  let VRE = null;
  function wordsOf(ls) {
    if (!VRE) VRE = (window.VOCAB || "").split(/[;\n]/).map(x => x.trim().split("=")).filter(x => x.length === 2).map(x => [x[0], x[1], new RegExp("\\b" + x[0] + "\\b", "i")]);
    const t = ls.map(l => [l.title].concat(l.notes || [], l.summary || "").join(" . ")).join(" . ");
    return VRE.filter(v => v[2].test(t)).map(v => ({ f: v[0], b: v[1], h: "", en: 1, k: "en|" + v[0] }));
  }
  const needVocab = () => window.VOCAB ? Promise.resolve() : new Promise((res, rej) => { const s = document.createElement("script"); s.src = "vocab.js?v=2"; s.onload = res; s.onerror = () => { s.remove(); rej(); }; document.head.appendChild(s); });
  function cards(g, s, t, un) {
    const T = "كروت الحفظ";
    if (!g || !okSub(g, s, t)) {
      page(T, `<div class="px-box"><p>اقرأ الكلمة، تذكّر معناها، ثم اقلب الكرت لتتأكد.</p><div id="pxC"></div><button class="px-b" id="pxGo">اعرض الكروت</button></div>`);
      const get = chooser({ at: "pxC", s: "english" }); el("pxGo").onclick = () => { location.hash = "#/cards/" + get().join("/"); }; return;
    }
    const ls = lessons(g, s, t); if (wait(ls[0], T, () => cards(g, s, t, un))) return;
    if (s === "english" && !window.VOCAB) { const h = location.hash; page(T, empty("جارٍ التحميل…")); needVocab().then(() => { if (location.hash === h) cards(g, s, t, un); }, () => { if (location.hash === h) page(T, empty("تعذّر التحميل. تحقّق من اتصالك بالإنترنت ثم افتح الصفحة مرة أخرى.")); }); return; }
    const deck = u => { const L = u.lessons.filter(l => !OFF.any(l)); return s === "english" ? wordsOf(L) : [].concat(...L.map(termsOf)); };
    const U = EXAMS.unitsOf(g, s, t).map(u => ({ u, d: deck(u) })).filter(x => x.d.length >= 3), know = lsGet("mp_cards", {});
    const cur = un && U.find(x => String(x.u.n) === String(un));
    if (!cur) {
      page(T, `<p class="mu">${esc(subjOf(s).name)} · ${esc(gradeOf(g).name)} · ${termName(t)} · <a href="#/cards">تغيير</a></p>` + (U.length ? `<div class="px-box px-list">${U.map(x => { const k = x.d.filter(c => know[c.k]).length;
        return `<a class="px-li" href="#/cards/${esc(g)}/${esc(s)}/${t}/${x.u.n}"><span class="t"><b>${esc(uTitle(x.u))}</b><small>${ar(x.d.length)} كرت${k ? " · حفظت " + ar(k) : ""}</small><span class="px-m" style="display:block;margin-top:6px"><i style="width:${Math.round(100 * k / x.d.length)}%"></i></span></span><span aria-hidden="true">‹</span></a>`; }).join("")}</div>` : empty("لا توجد كروت لهذه المادة بعد. جرّب مادة أخرى.")));
      return;
    }
    const mix = a => EXAMS.shuffle(a, Math.random), nw = mix(cur.d.filter(c => !know[c.k])), old = mix(cur.d.filter(c => know[c.k]));
    const Q = nw.concat(old).slice(0, 15); const total = Q.length; let ok = 0;
    const show = () => {
      hush();
      if (!Q.length) { const left = cur.d.filter(c => !lsGet("mp_cards", {})[c.k]).length;
        page(T, `<div class="px-box gold" style="text-align:center"><b style="font-size:1.3rem">أحسنت! راجعت ${ar(total)} كرت</b><p>${left ? "بقي " + ar(left) + " كرت لم تحفظه بعد في هذه الوحدة." : "حفظت كل كروت هذه الوحدة."}</p></div><button class="px-b" id="pxMore">${left ? "كمّل بقية الكروت" : "راجعها مرة أخرى"}</button><a class="px-b l" href="#/cards/${esc(g)}/${esc(s)}/${t}">كل الوحدات</a>`);
        el("pxMore").onclick = () => cards(g, s, t, un); return; }
      const c = Q[0];
      page(T, `<p class="mu">${esc(uTitle(cur.u))} · تعرف ${ar(ok)} من ${ar(total)}</p><div class="px-m"><i style="width:${Math.round(100 * ok / total)}%"></i></div>
        <button type="button" class="px-fc" id="pxF" aria-label="اقلب الكرت"><span><i class="a">${c.h ? `<small>${esc(c.h)}</small>` : ""}<b dir="auto">${esc(c.f)}</b><small>${c.en ? "ما معناها؟" : "ماذا تتذكّر عنها؟"} اضغط لتقلب الكرت</small></i><i class="b" aria-hidden="true"><small dir="auto">${esc(c.f)}</small><b dir="auto" class="${c.b.length > 34 ? "s" : ""}">${esc(c.b)}</b></i></span></button>
        ${c.en && canRead() && voice("en") ? `<button type="button" class="px-say" id="pxS" style="align-self:center">${sv("vol")}اسمع الكلمة</button>` : ""}
        <div class="px-row" id="pxA" hidden><button class="px-b" id="pxY" style="background:var(--ok)">عرفتها</button><button class="px-b l" id="pxN">ليس بعد</button></div>`);
      const f = el("pxF"); f.onclick = () => { const on = f.classList.toggle("fl"); el("pxA").hidden = false; f.querySelector(".a").setAttribute("aria-hidden", on); f.querySelector(".b").setAttribute("aria-hidden", !on); };
      if (el("pxS")) el("pxS").onclick = e => speak([c.f], e.currentTarget);
      const mark = y => { const K = lsGet("mp_cards", {}); if (y) K[c.k] = 1; else delete K[c.k]; lsSet("mp_cards", K); Q.shift(); if (y) ok++; else Q.push(c); show(); };
      el("pxY").onclick = () => mark(true); el("pxN").onclick = () => mark(false);
    };
    show();
  }

  /* ---------- شهادة إتمام المادة، لكل فصل شهادة ---------- */
  function certState(g, s, t) { const L = lessons(g, s, t), d = L.filter(isDone), sc = L.map(best).filter(x => x >= 0); return { n: L.length, d: d.length, left: L.filter(l => !isDone(l)), avg: sc.length ? Math.round(100 * sc.reduce((a, b) => a + b, 0) / sc.length) : -1, ok: L.length > 0 && d.length === L.length }; }
  function cert(g, s, t) {
    const T = "شهادة إتمام المادة"; g = g || PREF.load().grade;
    if (!g || !liveG().some(x => x.id === g)) { page(T, empty("اختر صفك أولًا من «حسابي».")); return; }
    if (!s || !t || !okSub(g, s, t)) {
      page(T, `<p class="mu">تظهر الشهادة عندما تكمل كل دروس المادة في الفصل الدراسي. لكل فصل شهادة.</p>${[1, 2].map(t => `<h2>${termName(t)}</h2><div class="px-box px-list">${subsOf(g).filter(x => okSub(g, x.id, t)).map(x => { const c = certState(g, x.id, t); return `<a class="px-li" href="#/cert/${esc(g)}/${esc(x.id)}/${t}"><span class="t"><b>${esc(x.name)}</b><small>${c.ok ? "شهادتك جاهزة" : "أكملت " + ar(c.d) + " من " + ar(c.n) + " درسًا"}</small><span class="px-m" style="display:block;margin-top:6px"><i style="width:${Math.round(100 * c.d / c.n)}%"></i></span></span>${c.ok ? sv("cup") : `<span aria-hidden="true">‹</span>`}</a>`; }).join("")}</div>`).join("")}`); return;
    }
    const c = certState(g, s, t);
    if (!c.ok) { page(T, `<div class="px-box"><b>${esc(subjOf(s).name)} · ${termName(t)}: بقي ${cnt("lessons", c.left.length)}</b><div class="px-m"><i style="width:${Math.round(100 * c.d / c.n)}%"></i></div><p class="mu">يكتمل الدرس بمشاهدة شرحه إلى النهاية، أو بدرجة ٦٠٪ في أحد أنشطته.</p></div><h2>الدروس الباقية</h2><div class="px-box px-list">${c.left.slice(0, 12).map(l => `<a class="px-li" href="#/lesson/${esc(l.id)}"><span class="t"><b>${esc(l.title)}</b></span><span aria-hidden="true">‹</span></a>`).join("")}</div>${c.left.length > 12 ? `<p class="mu">و${ar(c.left.length - 12)} درسًا آخر.</p>` : ""}`); return; }
    page(T, `<label class="f">الاسم على الشهادة<input type="text" id="pxNm" maxlength="40" autocomplete="off" placeholder="اكتب اسمك" value="${esc(PREF.load().name)}"></label><p class="mu">يُكتب الاسم على جهازك فقط، ولا يُرسل إلى أي مكان.</p>
      <img id="pxIm" alt="شهادة إتمام مادة ${esc(subjOf(s).name)}، ${termName(t)}" style="width:100%;border-radius:16px;box-shadow:0 0 0 1.5px var(--line)"><div class="px-row"><button class="px-b" id="pxSh">${sv("share")}أرسلها لأهلك</button><button class="px-b l" id="pxSv">حفظ كصورة</button></div>`);
    let blob = null, tm = null;
    const draw = async () => { blob = await certBlob(el("pxNm").value.trim(), g, s, t, c); const im = el("pxIm"); if (!im || !blob) return; if (im.src) URL.revokeObjectURL(im.src); im.src = URL.createObjectURL(blob); };
    el("pxNm").oninput = () => { clearTimeout(tm); tm = setTimeout(() => { if (el("pxNm")) draw(); }, 350); }; draw();
    const save = () => { if (!blob) return; const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "shahada.png"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
    el("pxSv").onclick = save;
    el("pxSh").onclick = async () => { if (!blob) return; const f = new File([blob], "shahada.png", { type: "image/png" }); try { if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: T }); else save(); } catch (e) { if (!e || e.name !== "AbortError") save(); } };
  }
  async function certBlob(name, g, s, t, c) {
    try { await Promise.all([document.fonts.load("900 60px Cairo", "شهادة"), document.fonts.load("700 40px Tajawal", "شهادة")]); } catch (e) {}
    const W = 1600, H = 1130, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const x = cv.getContext("2d");
    x.fillStyle = "#2457d6"; x.fillRect(0, 0, W, H); roundRect(x, 36, 36, W - 72, H - 72, 44); x.fillStyle = "#fffdf6"; x.fill();
    roundRect(x, 66, 66, W - 132, H - 132, 30); x.lineWidth = 6; x.strokeStyle = "#ffb02e"; x.stroke();
    x.direction = "rtl"; x.textAlign = "center"; const mid = (t, y, f, col) => { x.font = f; x.fillStyle = col || "#14213d"; x.fillText(t, W / 2, y); };
    const D = "Cairo,Tajawal,sans-serif", B = "Tajawal,Cairo,sans-serif";
    mid(SITE.name, 170, "700 44px " + B, "#2457d6"); mid("شهادة إتمام", 300, "900 104px " + D);
    mid("نشهد أن الطالب/ة", 395, "500 44px " + B, "#4a5878");
    let z = 86; const nm = name || "...................."; x.font = "900 " + z + "px " + D; while (x.measureText(nm).width > W - 320 && z > 40) x.font = "900 " + (z -= 4) + "px " + D;
    mid(nm, 510, "900 " + z + "px " + D, "#2457d6");
    mid("أكمل/ت جميع دروس مادة", 610, "500 44px " + B, "#4a5878"); mid(subjOf(s).name + " · " + gradeOf(g).name, 710, "900 66px " + D);
    mid(termName(t) + " · " + cnt("lessons", c.n) + (c.avg >= 0 ? "، ومتوسط أفضل نتائج الأنشطة " + ar(c.avg) + "٪" : ""), 800, "500 42px " + B);
    x.save(); x.translate(W / 2, 905); x.scale(4.4, 4.4); x.translate(-12, -12); x.fillStyle = "#ffb02e"; x.fill(new Path2D(STAR_PATH)); x.restore();
    x.textAlign = "right"; x.font = "500 34px " + B; x.fillStyle = "#4a5878"; x.fillText(ar(new Date().getDate()) + " / " + ar(new Date().getMonth() + 1) + " / " + ar(new Date().getFullYear()), W - 130, 1015);
    x.textAlign = "left"; x.direction = "ltr"; x.fillText(hostPath(), 130, 1015);
    return new Promise(r => cv.toBlob(r, "image/png"));
  }

  /* ---------- تحدّي الصديق: الأسئلة والنتيجة مكتوبة داخل الرابط نفسه ---------- */
  function duel(g, s, t, seed, sc) {
    const T = "تحدَّ صديقك", head = () => esc(subjOf(s).name) + " · " + esc(gradeOf(g).name) + " · " + termName(t);
    if (!g || !okSub(g, s, t) || (seed && !/^[a-z0-9]{3,12}$/.test(seed))) {
      page(T, `<div class="px-box"><p>حلّ عشرة أسئلة، ثم أرسل الرابط لصديقك. يحلّ الأسئلة نفسها، وتظهر النتيجتان معًا.</p><div id="pxC"></div><button class="px-b" id="pxGo">ابدأ التحدي</button></div>`);
      const get = chooser({ at: "pxC" }); el("pxGo").onclick = () => { location.hash = "#/duel/" + get().join("/") + "/" + Math.random().toString(36).slice(2, 8).padEnd(4, "7"); }; return;
    }
    const m = /^(\d{1,2})(?:\.([0-9a-f]{4}))?$/.exec(sc || ""), his = m && +m[1] <= 10 ? +m[1] : -1;
    if (sc && his < 0) { location.replace("#/duel"); return; }
    const l0 = lessons(g, s, t)[0]; if (wait(l0, T, () => duel(g, s, t, seed, sc))) return;
    const ver = String(QV[qKey(l0)] || "").slice(0, 4), P = pickTen(g, s, t, seed); if (!P.length) { page(T, empty("لا توجد أسئلة كافية في هذه المادة.")); return; }
    const old = m && m[2] && ver && m[2] !== ver;
    const run = () => runSession({ title: T, sub: subjOf(s).name + " · " + gradeOf(g).name + " · " + termName(t), subject: s, grade: g, questions: P.map(asQ), seconds: 0, targetId: [g, s, t].join("-"), kind: "duel", extra: `<button class="btn2" onclick="location.hash='#/duel'">تحدٍّ جديد</button>`,
      onEnd(res) {
        const me = res.filter(Boolean).length, url = base() + "#/duel/" + [g, s, t, seed, me + (ver ? "." + ver : "")].join("/"), n = P.length;
        const txt = his < 0 ? `أجبت عن ${ar(me)} من ${ar(n)} في ${subjOf(s).name} (${gradeOf(g).name}). هل تقدر تغلبني؟` : `تحدّي ${subjOf(s).name}: أنا ${ar(me)} وأنت ${ar(his)}. نعيدها؟`;
        const h = `<div class="px-box gold" style="margin:14px 0">${his >= 0 ? `<b style="text-align:center;font-size:1.2rem">${me > his ? "فزت على صديقك!" : me === his ? "تعادل!" : "صديقك متقدّم عليك. راجع وحاول مرة أخرى."}</b><div class="px-vs"><div><b>${ar(me)}</b>أنت</div><div><b>${ar(his)}</b>صديقك</div></div>${old ? `<p class="mu">تغيّرت بعض أسئلة المادة بعد إرسال الرابط، فقد تختلف الأسئلة قليلًا.</p>` : ""}` : `<b style="text-align:center">أرسل الأسئلة نفسها لصديقك</b>`}
          <button type="button" class="px-b" id="pxSend">${sv("share")}${his < 0 ? "أرسل التحدي" : "أرسل نتيجتك"}</button><a class="px-b l" target="_blank" rel="noopener" href="${esc(wa(txt + "\n" + url))}">واتساب</a><input type="text" readonly dir="ltr" aria-label="رابط التحدي" value="${esc(url)}" onclick="this.select()"></div>`;
        setTimeout(() => { const b = el("pxSend"); if (b) b.onclick = () => send(txt, url); }, 0);
        return h;
      } });
    if (his < 0) { run(); return; }
    page(T, `<div class="px-box gold" style="text-align:center"><b style="font-size:1.3rem">صديقك يتحدّاك!</b><p>أجاب عن ${ar(his)} من ${ar(P.length)}</p><p class="mu">${head()}</p></div><p>ستجيب عن الأسئلة نفسها، من غير وقت ومن غير حساب.</p><button class="px-b" id="pxGo">اقبل التحدي</button>`);
    el("pxGo").onclick = run;
  }

  /* ---------- تذكير المذاكرة: موعد متكرر في تقويم الجهاز ---------- */
  function remind() {
    const R = lsGet("mp_remind", { h: "1700", d: "s" }), ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1), H = [];
    for (let h = 14; h < 22; h++) H.push(h + "00", h + "30");
    const lab = v => { const h = +v.slice(0, 2); return ar((h > 12 ? h - 12 : h) + ":" + v.slice(2)) + (h < 15 ? " ظهرًا" : h < 18 ? " عصرًا" : " مساءً"); };
    page("تذكير المذاكرة", `<div class="px-box"><p>اختر الموعد، ونضيفه إلى تقويم جهازك فيذكّرك كل يوم. لا نرسل شيئًا إلينا.</p><div class="px-row"><label class="f">الساعة<select id="pxH">${H.map(v => `<option value="${v}"${v === R.h ? " selected" : ""}>${lab(v)}</option>`).join("")}</select></label><label class="f">الأيام<select id="pxD"><option value="s"${R.d === "s" ? " selected" : ""}>أيام الدراسة (الأحد–الخميس)</option><option value="d"${R.d === "d" ? " selected" : ""}>كل يوم</option></select></label></div>
      <a class="px-b" id="px1"></a><a class="px-b l" id="px2"></a></div><p class="mu">لإيقاف التذكير احذف الموعد من تطبيق التقويم.</p>`);
    const links = () => {
      const h = el("pxH").value, d = el("pxD").value; lsSet("mp_remind", { h, d });
      const day = new Date(); day.setDate(day.getDate() + (new Date().getHours() * 100 + new Date().getMinutes() >= +h ? 1 : 0)); while (d === "s" && day.getDay() > 4) day.setDate(day.getDate() + 1);
      const k = dayKey(day).replace(/-/g, ""), e = h.slice(2) === "00" ? h.slice(0, 2) + "30" : (+h.slice(0, 2) + 1) + "00";
      const G = "https://calendar.google.com/calendar/render?" + new URLSearchParams({ action: "TEMPLATE", text: "وقت المذاكرة", details: "افتح المنصة الحديثة: " + (SITE.shareUrl || base()), dates: k + "T" + h + "00/" + k + "T" + e + "00", ctz: "Asia/Muscat", recur: "RRULE:FREQ=WEEKLY;BYDAY=SU,MO,TU,WE,TH" + (d === "d" ? ",FR,SA" : "") });
      const A = ["cal/" + d + "-" + h + ".ics", "أضف إلى تقويم الآيفون"], B = [G, "أضف إلى تقويم جوجل"], O = ios ? [A, B] : [B, [A[0], "ملف لأي تقويم آخر"]];
      O.forEach((x, i) => { const a = el("px" + (i + 1)); a.href = x[0]; a.textContent = x[1]; a.target = "_blank"; a.rel = "noopener"; });
    };
    el("pxH").onchange = el("pxD").onchange = links; links();
  }

  /* ---------- رئيسية المعلّم ---------- */
  const lastSet = (t, h) => { if (role() === "teacher") lsSet("mp_tlast", { t: String(t).slice(0, 90), h }); };
  const logo = () => { const v = lsGet("mp_school_logo", ""); return typeof v === "string" && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+\/=]+$/.test(v) ? v : ""; };
  const school = () => { const a = accGet(); return a && a.ok && (a.role === "teacher" || a.role === "principal") && a.school ? a : null; };
  const logoImg = () => school() && logo() ? `<img class="px-logo" src="${logo()}" alt="شعار المدرسة">` : "";
  function ping() {                                                    // تحديث بيانات المدرسة وشعارها مرة كل ١٢ ساعة
    const a = accGet(); if (!a || !window.SB || Date.now() - lsGet("mp_school_at", 0) < 432e5) return;
    SB.me().then(async me => { if (!me) return; accSet(me); lsSet("mp_school_at", Date.now()); if (me.allowed) { const l = await SB.logo(); if (l !== undefined) lsSet("mp_school_logo", l || ""); } }).catch(() => {});
  }
  function teacherHome() {
    document.title = HOME_TITLE; const nm = PREF.load().name.trim(), a = school(), T = lsGet("mp_teach", {}), L = lsGet("mp_tlast", null), pairs = [];
    (T.grades || []).slice().sort((x, y) => gNum(x) - gNum(y)).forEach(g => (T.subjects || []).forEach(s => { if (okSub(g, s)) pairs.push([g, s]); }));
    const tile = (c, ic, t, d, h) => `<a class="qtile ${c}" href="${h}">${sv(ic)}<span><b>${t}</b><small>${d}</small></span></a>`;
    view.innerHTML = `<header class="h2">${logoImg() || `<span class="logo">${sv("cap")}</span>`}<div class="tt"><h1>${nm ? "أهلًا " + esc(nm) : "أهلًا بك"}</h1><p class="hsub">${a ? esc(a.school) : "صفحة المعلّم"}</p></div>
        <a class="hchip bell" href="#/notices" aria-label="الإشعارات">${sv("bell")}</a><button class="hchip" id="themeBtn" type="button"></button></header>
      <main><div class="srow"><a class="sbar" href="#/search" style="text-decoration:none">${sv("search")}<span style="color:var(--muted)">ابحث عن درس</span></a></div>
      ${SETTINGS.homeMsg ? `<div class="hmsg">${esc(SETTINGS.homeMsg)}</div>` : ""}
      ${L && L.h && /^#\//.test(L.h) ? `<a class="cont" href="${esc(L.h)}"><span class="d1"></span><span class="d2"></span><span class="cr"><span class="ct"><small>آخر ما عملته</small><b>${esc(L.t)}</b></span><span class="play">${sv("play")}</span></span></a>` : ""}
      <div class="sh"><b>جهّز لحصتك</b></div>
      <div class="qt2">${tile("o", "card", "ورقة عمل", "اطبعها أو احفظها PDF", "#/t/print")}${tile("b", "monitor", "اعرض على السبورة", "سؤال سؤال بخط كبير", "#/t/board")}${tile("m", "share", "حزمة درس", "رابط واحد لطلابك", "#/t/pack")}${window.EXAMS && !SETTINGS.hideExams ? tile("p", "flag", "اختبار الترم", "نماذج جاهزة", "#/exams") : ""}${window.LAB ? tile("k", "flask", "المختبر", "تجارب تفاعلية", "#/lab") : ""}${SETTINGS.prepOff ? "" : tile("b", "book", "قسم التحضيرات", "قريبًا", "#/prep")}</div>
      <div class="sh"><b>موادي وصفوفي</b><a href="#/welcome/teach">تعديل</a></div>
      <div style="padding:10px 20px 0">${pairs.length ? `<div class="px-box px-list">${pairs.map(([g, s]) => { const u = SUBJ_UI[s] || SUBJ_UI._; return `<a class="px-li" href="#/t/all/${esc(g)}/${esc(s)}"><span class="si" style="width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:${u.bg};color:${u.fg}">${sv(u.ic)}</span><span class="t"><b>${esc(subjOf(s).name)}</b><small>${esc(gradeOf(g).name)} · ${cnt("lessons", lessons(g, s).length)}</small></span><span aria-hidden="true">‹</span></a>`; }).join("")}</div>` : `<div class="px-box"><p>اختر المواد والصفوف التي تدرّسها لتظهر دروسها هنا.</p><a class="px-b" href="#/welcome/teach">اختر الآن</a></div>`}</div>
      <div class="sh"><b>المزيد</b></div>
      <div style="padding:10px 20px 0"><div class="px-box px-list"><a class="px-li" href="#/t/check">${sv("check")}<span class="t"><b>راجع أسئلة درس</b><small>علّم الصحيح وأبلغنا بالخطأ</small></span><span aria-hidden="true">‹</span></a><a class="px-li" href="#/school">${sv("user")}<span class="t"><b>حساب المدرسة</b><small>${accGet() ? esc(accGet().school || "") : "ادخل بحساب مدرستك ليظهر شعارها على أوراقك"}</small></span><span aria-hidden="true">‹</span></a><a class="px-li" href="#/home">${sv("home")}<span class="t"><b>واجهة الطالب</b><small>كما يراها طلابك</small></span><span aria-hidden="true">‹</span></a></div></div>
      <p class="foot">${esc(SITE.footerText)}</p><p class="foot" style="margin-top:6px;font-size:.85rem"><a href="#/privacy">سياسة الخصوصية</a> · <a href="#/terms">شروط الاستخدام</a></p></main>`;
    paintTheme(); el("themeBtn").onclick = cycleTheme; ping();
  }

  /* اختيار الدرس ثم الأداة */
  const ACT = { print: ["ورقة عمل", l => "#/print/" + l.id + "/all"], board: ["اعرض على السبورة", l => "#/board/" + l.id], pack: ["حزمة درس", l => "#/pack/" + l.id], check: ["راجع أسئلة درس", l => "#/check/" + l.id], all: ["دروس المادة", null] };
  function tools(act, g, s) {
    const A = ACT[act]; if (!A) { location.replace("#/"); return; }
    page(A[0], `<div id="pxC"></div><div id="pxL" style="display:flex;flex-direction:column;gap:10px"></div>`);
    chooser({ at: "pxC", g, s, on(g, s, t) {
      const U = EXAMS.unitsOf(g, s, t);
      el("pxL").innerHTML = U.map((u, i) => { const uu = byId(u.lessons[0].id.replace(/-\d+$/, "")), L = u.lessons.filter(l => hasLv(l) && !OFF.any(l)).map(l => [l, l.title]);
        if (uu && uu.test !== undefined || uu && uu.tn) if (act === "print" || act === "board") L.push([uu, "اختبار الوحدة"]);
        return `<details class="u-unit"${i ? "" : " open"}><summary><span class="no">${u.n >= 100 ? "+" : ar(u.n || i + 1)}</span><span class="tx"><b>${esc(u.title)}</b><small>${cnt("lessons", u.lessons.length)}</small></span><span class="ar" aria-hidden="true">⌄</span></summary><div class="in">${L.map(([l, t]) => act === "all"
          ? `<div class="px-li" style="flex-wrap:wrap"><a class="t" href="#/lesson/${esc(l.id)}" style="flex:1 1 100%;color:inherit"><b>${esc(t)}</b></a>${["print", "board", "pack"].map(k => `<a class="u-pill p" href="${esc(ACT[k][1](l))}">${{ print: "ورقة", board: "سبورة", pack: "حزمة" }[k]}</a>`).join("")}</div>`
          : `<a class="px-li" href="${esc(A[1](l))}"><span class="t"><b>${esc(t)}</b></span><span aria-hidden="true">‹</span></a>`).join("") || empty("لا توجد أنشطة في هذه الوحدة.")}</div></details>`; }).join("");
    } });
  }

  /* ---------- شاشة السبورة ---------- */
  function board(id, lv) {
    const l = byId(id); if (!l || OFF.any(l)) { location.replace("#/t/board"); return; }
    if (wait(l, "شاشة السبورة", () => board(id, lv))) return;
    const LV = LEVELS.filter(x => (l.levels || {})[x.id] && l.levels[x.id].length).map(x => [x.id, x.name, l.levels[x.id]]); if (l.test && l.test.length) LV.push(["test", "اختبار الوحدة", l.test]);
    if (!LV.length) { location.replace("#/t/board"); return; }
    const c = LV.find(x => x[0] === lv) || LV[0], hid = new Set(SETTINGS.hiddenQ || []), Q = c[2].filter((_, i) => !hid.has(id + "|" + c[0] + "|" + i));
    if (!Q.length) { page("شاشة السبورة", empty("لا توجد أسئلة في هذا المستوى.")); return; }
    lastSet("سبورة: " + l.title, "#/board/" + id + "/" + c[0]); document.title = l.title + " · السبورة";
    const B = lsGet("mp_board", { n: 30, s: 0 }); let i = 0, shown = false, left = [];
    const save = () => lsSet("mp_board", B);
    view.innerHTML = `<div class="bd" id="bd"><div class="bd-top"><button type="button" id="bdX" aria-label="خروج">✕</button><b>${esc(l.title)}</b><select id="bdL" aria-label="المستوى">${LV.map(x => `<option value="${x[0]}"${x === c ? " selected" : ""}>${esc(x[1])}</option>`).join("")}</select><select id="bdT" aria-label="العدّاد">${[[0, "من غير وقت"], [30, "٣٠ ثانية"], [60, "دقيقة"], [120, "دقيقتان"]].map(x => `<option value="${x[0]}"${+B.s === x[0] ? " selected" : ""}>${x[1]}</option>`).join("")}</select>${document.documentElement.requestFullscreen ? `<button type="button" id="bdF">ملء الشاشة</button>` : ""}</div>
      <div class="bd-main" id="bdM"></div><div class="bd-ft"><button type="button" class="px-b l" id="bdP">السابق</button><button type="button" class="px-b" id="bdA" style="background:var(--ok)">أظهر الإجابة</button><button type="button" class="px-b" id="bdN">التالي</button><button type="button" class="px-b l" id="bdR">طالب عشوائي</button></div></div>`;
    const paint = () => {
      const q = Q[i]; let o = "";
      if (q.type === "mcq") o = `<div class="bd-o">${q.options.map((x, k) => `<div class="${shown && k === q.answer ? "r" : ""}"><b>${LETTERS[k] || ar(k + 1)}</b><span>${qtx(x)}</span></div>`).join("")}</div>`;
      else if (q.type !== "essay") o = `<div class="bd-o">${[[true, "صح"], [false, "خطأ"]].map(x => `<div class="${shown && x[0] === q.answer ? "r" : ""}">${x[1]}</div>`).join("")}</div>`;
      const why = q.type === "essay" ? q.model : q.type === "tfr" ? rsn(q, q.reason) : whyOf(q);
      el("bdM").innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;color:var(--muted);font-weight:700"><span>السؤال ${ar(i + 1)} من ${ar(Q.length)}</span><span class="bd-tm" id="bdC" role="timer"></span></div>${qpass(q)}<div class="bd-q">${qtx(q.q)}</div>${o}${shown && why ? `<div class="bd-w">${qtx(why)}</div>` : ""}`;
      el("bdA").textContent = shown ? "أخفِ الإجابة" : "أظهر الإجابة"; el("bdP").disabled = i === 0; el("bdN").disabled = i === Q.length - 1;
    };
    const clock = () => { stopTimer(); if (!+B.s) return; const end = Date.now() + B.s * 1000; const tick = () => { const c = el("bdC"); if (!c) { stopTimer(); return; } const r = Math.max(0, Math.ceil((end - Date.now()) / 1000)); c.textContent = fmtTime(r); c.classList.toggle("hot", r <= 5); if (!r) stopTimer(); }; tick(); timerHandle = setInterval(tick, 250); };
    const go = d => { const n = i + d; if (n < 0 || n >= Q.length) return; i = n; shown = false; paint(); clock(); el("bd").scrollTop = 0; };
    el("bdP").onclick = () => go(-1); el("bdN").onclick = () => go(1);
    el("bdA").onclick = () => { shown = !shown; if (shown) stopTimer(); paint(); };
    el("bdL").onchange = e => location.replace("#/board/" + id + "/" + e.target.value);
    el("bdT").onchange = e => { B.s = +e.target.value; save(); paint(); clock(); };
    el("bdX").onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); history.length > 1 ? history.back() : (location.hash = "#/"); };
    if (el("bdF")) el("bdF").onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); };
    el("bdR").onclick = () => {
      if (!B.ok) { const n = parseInt(String(prompt("كم عدد طلاب الفصل؟", B.n) || "").replace(/[٠-٩]/g, d => AR.indexOf(d))); if (!(n > 0 && n <= 60)) { if (n) toast("اكتب عددًا من ١ إلى ٦٠"); return; } B.n = n; B.ok = 1; save(); }
      if (!left.length) left = Array.from({ length: B.n }, (_, k) => k + 1);
      const k = left.splice(Math.floor(Math.random() * left.length), 1)[0], d = document.createElement("button"); d.type = "button"; d.className = "bd-pick"; d.innerHTML = `<span>الطالب رقم</span><b>${ar(k)}</b><span>من ${ar(B.n)} · اضغط للإغلاق</span>`;
      d.onclick = () => d.remove(); el("bd").appendChild(d); d.focus();
    };
    keys = e => { if (e.target.closest("select,input")) return; if (e.key === "ArrowLeft") go(1); else if (e.key === "ArrowRight") go(-1); else if (e.key === " " && e.target.tagName !== "BUTTON") { e.preventDefault(); el("bdA").click(); } };
    paint(); clock();
  }
  let keys = null; document.addEventListener("keydown", e => { if (keys && el("bd")) keys(e); });

  /* ---------- حزمة الدرس ---------- */
  const labOf = id => (window.LABLIST || []).find(e => e.l.indexOf(id) >= 0);
  const PK = { v: ["شاهد الشرح", "شرح متحرك وتفاعلي"], n: ["اقرأ الملخص", "أهم نقاط الدرس"], l: ["جرّب بنفسك", "تجربة في المختبر"], e: ["حلّ نشاط المستوى السهل", ""], m: ["حلّ نشاط المستوى المتوسط", ""], h: ["حلّ نشاط المستوى الصعب", ""], w: ["ورقة العمل", "للطباعة أو الحل في الدفتر"] }, LVK = { e: "easy", m: "medium", h: "hard" };
  const has = (l, k) => k === "v" ? !!l.page : k === "n" ? true : k === "l" ? !!(window.LAB && labOf(l.id)) : k === "w" ? hasLv(l) : lvCount(l, LVK[k]) > 0;
  function pack(id) {
    const l = LESSONS.find(x => x.id === id); if (!l || OFF.any(l)) { location.replace("#/t/pack"); return; }
    let on = Object.keys(PK).filter(k => has(l, k) && "vle".includes(k));
    page("حزمة درس", `<h2>${esc(l.title)}</h2><p class="mu">اختر ما يفعله الطالب. يصله رابط واحد بالخطوات مرتّبة.</p><div class="px-box px-list">${Object.keys(PK).filter(k => has(l, k)).map(k => `<label class="px-ck"><input type="checkbox" value="${k}"${on.includes(k) ? " checked" : ""}>${PK[k][0]}</label>`).join("")}</div><div class="px-box" id="pxO"></div>`);
    const draw = () => {
      on = [...view.querySelectorAll(".px-ck input:checked")].map(x => x.value); const o = el("pxO");
      if (!on.length) { o.innerHTML = `<p>اختر خطوة واحدة على الأقل.</p>`; return; }
      const h = "#/do/" + l.id + "/" + on.join(""), url = base() + h, txt = `درس «${l.title}»\n` + on.map((k, i) => ar(i + 1) + ". " + PK[k][0]).join("\n");
      lastSet("حزمة: " + l.title, "#/pack/" + l.id);
      o.innerHTML = `<b>الرسالة</b><textarea readonly rows="${on.length + 4}" id="pxT" aria-label="الرسالة">${esc(txt + "\n" + url)}</textarea><div class="px-row"><button type="button" class="px-b" id="pxS">${sv("share")}أرسل</button><button type="button" class="px-b l" id="pxK">نسخ</button></div><div class="px-row"><a class="px-b l" target="_blank" rel="noopener" href="${esc(wa(txt + "\n" + url))}">واتساب</a><a class="px-b l" href="${esc(h)}">شاهدها كطالب</a></div>`;
      el("pxS").onclick = () => send(txt, url); el("pxK").onclick = async () => { if (!await copy(txt + "\n" + url)) { el("pxT").select(); toast("انسخها من الصندوق"); } };
    };
    view.querySelectorAll(".px-ck input").forEach(x => x.onchange = draw); draw();
  }
  function doPack(id, codes) {
    const l = LESSONS.find(x => x.id === id), K = [...new Set(String(codes || "").split(""))].filter(k => PK[k] && l && has(l, k));
    if (!l || !K.length) { location.replace("#/"); return; } if (OFF.any(l)) { offView(); return; }
    const E = labOf(id), seen = lsGet("mp_pk", {});
    const lv = k => PG.d.best["lesson:" + id + ":" + LVK[k]], done = k => k === "v" ? pos(id) === 100 : k === "l" ? Object.keys(PG.d.best).some(b => b.indexOf("lab:" + E.id + ":") === 0) : LVK[k] ? !!lv(k) : !!seen[id + k];
    const href = k => k === "v" ? l.page : k === "n" ? "#/lesson/" + id : k === "l" ? "#/lab/" + E.id + "/" + id : k === "w" ? "#/print/" + id + "/all" : "#/run/lesson/" + id + "/" + LVK[k];
    const n = K.filter(done).length;
    page("مهمة الدرس", `<h2 style="font-size:1.35rem">${esc(l.title)}</h2><p class="mu">${esc(subjOf(l.subject).name)} · ${esc(gradeOf(l.grade).name)} · ${n === K.length ? "أكملت كل الخطوات، أحسنت!" : "أكملت " + ar(n) + " من " + ar(K.length)}</p>${K.map((k, i) => { const d = done(k), b = LVK[k] && lv(k);
      return `<a class="px-st${d ? " ok" : ""}" data-k="${k}" href="${esc(href(k))}"><span class="n">${d ? sv("check") : ar(i + 1)}</span><span class="t"><b>${PK[k][0]}</b><small>${b ? "أفضل نتيجة " + ar(b.s) + " من " + ar(lvCount(l, LVK[k])) : k === "l" ? "تجربة " + esc(E.t) : LVK[k] ? cnt("q", lvCount(l, LVK[k])) : PK[k][1]}</small></span><span aria-hidden="true">‹</span></a>`; }).join("")}`);
    view.querySelectorAll("[data-k]").forEach(a => a.onclick = () => { const s = lsGet("mp_pk", {}); s[id + a.dataset.k] = 1; lsSet("mp_pk", s); });
  }

  /* ---------- مراجعة المعلّم للأسئلة ---------- */
  function check(id) {
    const l = LESSONS.find(x => x.id === id); if (role() !== "teacher") { location.replace("#/"); return; } if (!l) { location.replace("#/t/check"); return; }
    if (wait(l, "مراجعة الأسئلة", () => check(id))) return;
    const Q = []; LEVELS.forEach(v => ((l.levels || {})[v.id] || []).forEach((q, i) => Q.push({ q, lv: v.id, ln: v.name, i, k: v.id + i })));
    const all = lsGet("mp_check", {}), R = all[id] || {}, keep = () => { all[id] = R; lsSet("mp_check", all); };
    const right = q => q.type === "mcq" ? `<ul>${q.options.map((o, k) => `<li class="${k === q.answer ? "r" : ""}">${k === q.answer ? "✓" : "–"} ${qtx(o)}</li>`).join("")}</ul>` : q.type === "essay" ? `<p><b>الإجابة النموذجية:</b> ${qtx(q.model)}</p>` : `<p><b>الإجابة:</b> ${q.answer ? "صح" : "خطأ"}${q.type === "tfr" ? " · " + qtx(rsn(q, q.reason)) : ""}</p>`;
    page("مراجعة الأسئلة", `<h2>${esc(l.title)}</h2><p class="mu">اقرأ كل سؤال وعلّم عليه. يُحفظ شغلك على جهازك حتى ترسله، ثم تعتمد إدارة المنصة علامة «راجعها معلّم».</p>${R.sent ? `<span class="px-tag">${sv("check")}أرسلت مراجعة هذا الدرس</span>` : ""}
      <div class="px-box px-list">${Q.map((x, n) => `<div class="px-q" data-n="${n}">${qpass(x.q)}<b>${ar(n + 1)}. ${qtx(x.q.q)}</b><small class="mu">المستوى ${esc(x.ln)}</small>${right(x.q)}${whyOf(x.q) ? `<p class="mu">${qtx(x.q.why)}</p>` : ""}<div class="px-row"><button type="button" class="g">صحيح</button><button type="button" class="x">فيه مشكلة</button></div><input type="text" maxlength="100" placeholder="ما المشكلة؟" aria-label="المشكلة في السؤال ${ar(n + 1)}" hidden></div>`).join("")}</div>
      <p id="pxP" class="mu" aria-live="polite"></p><button class="px-b" id="pxGo">أرسل المراجعة</button>`);
    const prog = () => { const n = Q.filter(x => R[x.k]).length; el("pxP").textContent = "راجعت " + ar(n) + " من " + ar(Q.length); el("pxGo").disabled = n < Q.length; };
    view.querySelectorAll(".px-q").forEach(d => { const x = Q[+d.dataset.n], g = d.querySelector(".g"), b = d.querySelector(".x"), t = d.querySelector("input");
      const pt = () => { const v = R[x.k]; g.classList.toggle("on", v === 1); b.classList.toggle("on", !!v && v !== 1); g.setAttribute("aria-pressed", v === 1); b.setAttribute("aria-pressed", !!v && v !== 1); t.hidden = !v || v === 1; };
      if (R[x.k] && R[x.k] !== 1) t.value = String(R[x.k]).trim();
      g.onclick = () => { R[x.k] = 1; keep(); pt(); prog(); }; b.onclick = () => { R[x.k] = t.value.trim() || " "; keep(); pt(); prog(); t.focus(); }; t.oninput = () => { R[x.k] = t.value.trim() || " "; keep(); }; pt(); });
    el("pxGo").onclick = async e => {
      if (!window.mpCanTrack || !window.mpConsentState || mpConsentState() !== "yes") { if (confirm("لإرسال المراجعة نحتاج موافقتك على الإحصاءات المجهولة. هل تريد فتح سياسة الخصوصية لتغيير اختيارك؟")) location.hash = "#/privacy"; return; }
      const bad = Q.filter(x => R[x.k] !== 1); if (bad.some(x => String(R[x.k]).trim().length < 3)) { toast("اكتب المشكلة عند كل سؤال علّمته"); return; }
      const bt = e.currentTarget, who = await mpWhoNote("ستصل مراجعتك"); if (who && !confirm(who)) return;
      bt.disabled = true; bt.textContent = "جارٍ الإرسال…";
      try {
        R.sentQ = R.sentQ || {};                                        // ما وصل لا يُرسل مرة ثانية لو انقطع النت في النص
        for (const x of bad) { if (R.sentQ[x.k] === R[x.k]) continue; await mpReport({ lesson: id, level: x.lv, kind: "q" + x.i, path: "س" + ar(x.i + 1) + ": " + x.q.q, msg: "معلّم: " + R[x.k] }); R.sentQ[x.k] = R[x.k]; keep(); }
        await mpReport({ lesson: id, level: "review", kind: "review", path: "مراجعة معلّم" + (school() ? " (حساب مدرسة)" : ""), msg: "سليم: " + ar(Q.length - bad.length) + " · فيه مشكلة: " + ar(bad.length) });
        R.sent = Date.now(); keep(); toast("شكرًا، وصلت مراجعتك"); check(id);
      } catch (x) { bt.disabled = false; bt.textContent = "أرسل المراجعة"; toast("تعذّر الإرسال. تحقّق من الاتصال وحاول مرة أخرى"); }
    };
    prog();
  }
  const reviewed = id => (SETTINGS.reviewed || []).indexOf(id) >= 0 ? `<span class="px-tag">${sv("check")}راجعها معلّم</span>` : "";

  /* ---------- لوحة المدير ---------- */
  async function principal(box, me, team) {
    if (!box) return; const now = Date.now(), T = team.filter(m => m.role === "teacher"), D = team.filter(m => m.role === "driver");
    const left = me.school_ends ? Math.ceil((new Date(me.school_ends + "T23:59:59") - now) / 864e5) : null;
    const [trips, seen, lg] = await Promise.all([SB.get("trips?select=id,driver_id,started_at&ended_at=is.null").catch(() => null), SB.seen().catch(() => null), SB.logo()]);
    if (!document.contains(box)) return;
    const live = trips && trips.filter(t => now - new Date(t.started_at) < 3 * 36e5), stale = trips ? trips.length - live.length : 0, M = new Map((seen || []).map(x => [x.id, x.seen ? new Date(x.seen) : null]));
    const nm = m => esc(m.display_name || m.username), ago = d => { const n = Math.floor((now - d) / 864e5); return n < 1 ? "اليوم" : n === 1 ? "أمس" : "منذ " + daysWord(n); };
    const act = team.filter(m => m.active && m.role !== "principal"), never = act.filter(m => seen && !M.get(m.id)), idle = act.filter(m => M.get(m.id) && now - M.get(m.id) >= 7 * 864e5), wk = T.filter(m => M.get(m.id) && now - M.get(m.id) < 7 * 864e5).length;
    const num = (v, t, bad) => `<div class="${bad ? "bad" : ""}"><b>${v}</b><small>${t}</small></div>`;
    box.innerHTML = `<div class="nsh">مدرستك الآن</div><div class="px-nums">${seen ? num(ar(wk) + " / " + ar(T.length), "معلّم دخل هذا الأسبوع") : num(ar(T.length), "حسابات المعلمين")}${seen ? num(ar(never.length), "لم يدخل ولا مرة", never.length > 0) : num(ar(D.length), "حسابات الباصات")}${num(live ? ar(live.length) : "–", "باص في الطريق")}${num(left == null ? "–" : left > 0 ? ar(left) : ar(0), left == null ? "بلا تاريخ انتهاء" : "يوم باقٍ في الاشتراك", left != null && left <= 14)}</div>
      ${live && live.length ? `<div class="list" style="margin-top:10px"><a class="setrow" href="#/bus">${sv("bus")}<b>في الطريق: ${live.slice(0, 4).map(t => nm(team.find(m => m.id === t.driver_id) || { username: "باص" })).join("، ")}<small>افتح الخريطة</small></b></a></div>` : ""}${stale > 0 ? `<p class="lead" style="font-size:.88rem">${ar(stale)} رحلة قديمة لم يُنهها السائق.</p>` : ""}
      ${never.length ? `<details class="px-box" style="margin-top:10px"><summary><b>لم يدخلوا ولا مرة (${ar(never.length)})</b></summary><p class="mu">${never.map(nm).join("، ")}</p><p class="mu">تستطيع طباعة بطاقات دخول جديدة لهم من أسفل الصفحة.</p></details>` : ""}${idle.length ? `<details class="px-box" style="margin-top:10px"><summary><b>لم يدخلوا منذ أسبوع (${ar(idle.length)})</b></summary><p class="mu">${idle.map(m => nm(m) + " (" + ago(M.get(m.id)) + ")").join("، ")}</p></details>` : ""}
      ${lg !== undefined ? `<div class="nsh">شعار المدرسة</div><div class="px-box"><div style="display:flex;gap:12px;align-items:center"><span id="pxLg"></span><p class="mu" style="margin:0">يظهر على أوراق العمل عند معلمي مدرستك.</p></div><div class="px-row"><label class="px-b">${lg ? "تغيير الشعار" : "ارفع الشعار"}<input type="file" id="pxLf" accept="image/*" style="position:absolute;opacity:0;width:1px;height:1px"></label>${lg ? `<button type="button" class="px-b l" id="pxLx">حذف الشعار</button>` : ""}</div></div>` : ""}`;
    bulkTeachers(el("pbulk"), me, team, never);
    if (lg === undefined) return;
    lsSet("mp_school_logo", lg || ""); el("pxLg").innerHTML = logo() ? `<img class="px-logo" src="${logo()}" alt="شعار المدرسة">` : "";
    const store = async v => { try { await SB.setLogo(me.school_id, v); lsSet("mp_school_logo", v || ""); toast(v ? "تم حفظ الشعار" : "تم حذف الشعار"); principal(box, me, team); } catch (e) { toast(e.message); } };
    if (el("pxLx")) el("pxLx").onclick = () => { if (confirm("حذف شعار المدرسة؟")) store(""); };
    el("pxLf").onchange = async e => { const f = e.target.files[0]; if (!f) return; try { store(await shrink(f)); } catch (x) { toast("تعذّر قراءة الصورة. جرّب صورة أخرى."); } };
  }
  function shrink(f) {
    return new Promise((res, rej) => { const u = URL.createObjectURL(f), im = new Image(); im.onerror = rej; im.onload = () => {
      for (const m of [240, 180, 120]) { const k = Math.min(1, m / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k)); const x = c.getContext("2d"); x.drawImage(im, 0, 0, c.width, c.height); let d = c.toDataURL("image/png");
        if (d.length > 6e4) { x.globalCompositeOperation = "destination-over"; x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); d = c.toDataURL("image/jpeg", .85); } if (d.length <= 6e4) { URL.revokeObjectURL(u); return res(d); } } rej(); }; im.src = u; });
  }

  /* ---------- جدول الامتحانات: من لوحة التحكم، ومواعيد الطالب نفسه تغلبها ---------- */
  const iso = /^\d{4}-\d\d-\d\d$/, okD = d => iso.test(d || "") && !isNaN(new Date(d + "T12:00:00"));
  const noon = d => new Date(d + "T12:00:00"), today = () => dayKey(new Date());
  const daysTo = d => Math.round((noon(d) - noon(today())) / 864e5);
  const addDay = (d, n) => { const x = noon(d); x.setDate(x.getDate() + n); return dayKey(x); };
  const dName = d => noon(d).toLocaleDateString("ar-OM", { weekday: "long", day: "numeric", month: "long" });
  const inDays = n => n === 0 ? "اليوم" : n === 1 ? "غدًا" : n === 2 ? "بعد يومين" : "بعد " + daysWord(n);
  const nowTerm = () => { const m = new Date().getMonth(); return m >= 1 && m <= 7 ? 2 : 1; };
  function dates(g, t) {
    const k = g + "-" + t, a = (SETTINGS.examTable || {})[k] || {}, m = lsGet("mp_exdates", {})[k] || {}, out = [];
    subsOf(g).forEach(s => { if (!okSub(g, s.id, t)) return; const d = okD(m[s.id]) ? m[s.id] : m[s.id] !== "-" && okD(a[s.id]) ? a[s.id] : ""; if (d) out.push({ s: s.id, d, mine: okD(m[s.id]) && m[s.id] !== a[s.id] }); });
    return out.sort((x, y) => x.d < y.d ? -1 : x.d > y.d ? 1 : 0);
  }
  const nW = { t: ["مهمة واحدة", "مهمتان", "مهام", "مهمة"], c: ["بطاقة واحدة", "بطاقتان", "بطاقات", "بطاقة"] };
  const num = (k, n) => n === 1 ? nW[k][0] : n === 2 ? nW[k][1] : ar(n) + " " + (n > 10 || !n ? nW[k][3] : nW[k][2]);
  const old = d => { const y = noon(today()); y.setMonth(y.getMonth() - 4); return noon(d) < y; };              // جدول عام سابق لا يُعرض
  function datesPage(g, t, edit) {
    const G = liveG(), T = "جدول الامتحانات"; if (!G.some(x => x.id === g)) g = PREF.load().grade; if (!G.some(x => x.id === g)) g = G[0].id; t = t === 1 || t === 2 ? t : nowTerm();
    const L = dates(g, t).filter(x => !old(x.d)), S = subsOf(g).filter(s => okSub(g, s.id, t)), H = "#/dates/" + g + "/" + t, my = lsGet("mp_exdates", {})[g + "-" + t] || {};
    const top = `<div class="px-row"><label class="f">الصف<select id="pxG">${G.map(x => `<option value="${x.id}"${x.id === g ? " selected" : ""}>${esc(x.name)}</option>`).join("")}</select></label><label class="f">الفصل<select id="pxT">${[1, 2].map(x => `<option value="${x}"${x === t ? " selected" : ""}>${termName(x)}</option>`).join("")}</select></label></div>`;
    if (edit) {
      const cur = {}, pub = (SETTINGS.examTable || {})[g + "-" + t] || {}; L.forEach(x => cur[x.s] = x.d);
      page(T, `<p>اكتب مواعيد امتحاناتك كما في جدول مدرستك. اترك المادة فارغة إن لم يكن لها امتحان. تُحفظ على جهازك فقط.</p><div class="px-box">${S.map(s => `<label class="f">${esc(s.name)}<input type="date" data-s="${esc(s.id)}" value="${esc(cur[s.id] || "")}"></label>`).join("")}</div><div class="px-row"><button class="px-b" id="pxSv">حفظ</button><a class="px-b l" href="${H}">إلغاء</a></div>${Object.keys(my).length ? `<button class="px-b l" id="pxRs">امسح مواعيدي</button>` : ""}`);
      const put = v => { const A = lsGet("mp_exdates", {}); if (v && Object.keys(v).length) A[g + "-" + t] = v; else delete A[g + "-" + t]; lsSet("mp_exdates", A); location.hash = H; };
      el("pxSv").onclick = () => { const v = {}; view.querySelectorAll("input[data-s]").forEach(i => { const s = i.dataset.s, w = pub[s] || ""; if (okD(i.value) ? i.value !== w : w) v[s] = okD(i.value) ? i.value : "-"; }); put(v); };
      if (el("pxRs")) el("pxRs").onclick = () => { if (confirm("مسح المواعيد التي كتبتها؟")) put(null); };
      return;
    }
    const pl = lsGet("mp_plan", {});
    page(T, top + (L.length ? L.map(x => { const n = daysTo(x.d), k = [g, x.s, t].join("/"), u = SUBJ_UI[x.s] || SUBJ_UI._;
      return `<div class="px-box"${n < 0 ? ' style="opacity:.75"' : ""}><div style="display:flex;gap:12px;align-items:center"><span style="flex:none;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:${u.bg};color:${u.fg}">${sv(u.ic)}</span><div style="flex:1;min-width:0"><b>${esc(subjOf(x.s).name)}</b><p class="mu">${esc(dName(x.d))}${x.mine ? " · كتبته أنت" : ""}</p></div><span class="px-day${n >= 0 && n <= 2 ? " hot" : ""}">${n < 0 ? "انتهى" : inDays(n)}</span></div>${n < 0 ? "" : `<div class="px-row px-3"><a class="px-b l" href="#/summary/${esc(g)}/${t}/${esc(x.s)}/all">الملخص</a><a class="px-b l" href="#/exams/${esc(g)}/${t}/${esc(x.s)}">نموذج اختبار</a>${n ? `<a class="px-b" href="#/plan/${esc(k)}">${pl[k] ? "خطتي" : "اعمل خطة"}</a>` : ""}</div>`}</div>`; }).join("")
      + `<p class="mu">راجع جدول مدرستك دائمًا، فقد يتغيّر موعد.</p><a class="px-b l" href="${H}/edit">عدّل المواعيد</a>` : `<div class="px-box"><b>لم يُنشر جدول هذا الفصل هنا بعد</b><p>اكتب مواعيدك من جدول مدرستك، ويظهر لك كم يومًا بقي على كل مادة.</p><a class="px-b" href="${H}/edit">اكتب مواعيدي</a></div>`));
    el("pxG").onchange = el("pxT").onchange = () => { location.hash = "#/dates/" + el("pxG").value + "/" + el("pxT").value; };
  }

  /* ---------- خطة آخر ١٠ أيام ---------- */
  const PLK = "mp_plan";
  /* المهام بترتيب الوحدات، ثم تُقسم على الأيام حسب الدقائق. آخر يومين (أو يوم) للنماذج والمراجعة */
  function makePlan(g, s, t, exam, keep) {
    const N = Math.min(10, daysTo(exam)), first = addDay(exam, -N), end = N >= 4 ? 2 : N >= 2 ? 1 : 0, D = N - end, U = EXAMS.unitsOf(g, s, t), T = [];
    const vid = n => (window.SUMVID || {})[[g, t, s, n].join("/")];
    U.forEach(u => {
      const nm = uTitle(u), v = N > 2 && vid(u.n);
      T.push({ i: "v" + u.n, x: (v ? "شاهد ملخص: " : "اقرأ ملخص: ") + nm, h: v ? v[0] : "#/summary/" + [g, t, s, u.n].join("/"), m: v ? v[1] : 8 });
      if (N < 3) return;                                                  // يوم أو يومان: ملخصات ونموذج فقط
      u.lessons.filter(l => hasLv(l) && !OFF.any(l)).map(l => [l, best(l)]).filter(x => x[1] < .8).sort((a, b) => a[1] - b[1]).slice(0, N >= 6 ? 3 : 2).forEach(x => T.push({ i: "l" + x[0].id, x: "حلّ نشاط: " + x[0].title, h: "#/diff/lesson/" + x[0].id, m: 8 }));
      const uu = byId(u.lessons[0].id.replace(/-\d+$/, "")); if (uu && uu.id !== u.lessons[0].id && tCount(uu)) T.push({ i: "t" + u.n, x: "اختبار الوحدة: " + nm, h: "#/test/" + uu.id, m: 15 });
    });
    const days = Array.from({ length: N }, (_, i) => ({ d: addDay(first, i), T: [] })), todo = T.filter(x => !keep[x.i]), all = todo.reduce((a, x) => a + x.m, 0) || 1; let c = 0;
    todo.forEach(x => { days[Math.min(Math.max(D, 1) - 1, Math.floor((c + x.m / 2) / all * Math.max(D, 1)))].T.push(x); c += x.m; });
    const model = (i, a) => ({ i: "x" + i, x: a, h: "#/exams/" + [g, t, s].join("/"), m: 40 }), wrong = i => ({ i: "w" + i, x: "راجع أسئلتك الخاطئة", h: "#/review", m: 10 }), night = { i: "n", x: "مراجعة ليلة الامتحان", h: "#/summary/" + [g, t, s, "night"].join("/"), m: 15 };
    const add = (d, x) => { if (d && !keep[x.i]) d.T.push(x); };
    if (end === 2) { add(days[N - 2], model(1, "حلّ نموذج اختبار كامل")); add(days[N - 2], wrong(1)); }
    if (N) { add(days[N - 1], N >= 3 ? model(2, end === 2 ? "حلّ نموذجًا ثانيًا" : "حلّ نموذج اختبار كامل") : { i: "x2", x: "حلّ نموذج اختبار قصير", h: "#/exams/" + [g, t, s].join("/"), m: 20 }); add(days[N - 1], night); }
    days.forEach((d, i) => { if (!d.T.length && i < D) d.T.push(wrong("d" + i)); });
    return { exam, days, done: keep, at: Date.now() };
  }
  const planLeft = p => p.days.filter(d => d.d <= today()).reduce((a, d) => a + d.T.filter(x => !p.done[x.i]).length, 0);
  function plan(g, s, t) {
    const T = "خطة الامتحان", all = lsGet(PLK, {}), k = [g, s, t].join("/"), p = all[k];
    if (!g || !s || !okSub(g, s, t) || !p || !okD(p.exam) || daysTo(p.exam) < 0) {
      const L = Object.entries(all).filter(([k, p]) => p && okD(p.exam) && daysTo(p.exam) >= 0).sort((a, b) => a[1].exam < b[1].exam ? -1 : 1);
      page(T, (L.length ? `<h2>خططي</h2><div class="px-box px-list">${L.map(([k, p]) => { const [a, b] = k.split("/"), d = Object.keys(p.done).length, n = new Set(p.days.flatMap(x => x.T.map(y => y.i)).concat(Object.keys(p.done))).size; return `<a class="px-li" href="#/plan/${esc(k)}"><span class="t"><b>${esc(subjOf(b).name)} · ${esc(gradeOf(a).name)}</b><small>الامتحان ${inDays(daysTo(p.exam))} · أنجزت ${ar(d)} من ${ar(n)}</small></span><span aria-hidden="true">‹</span></a>`; }).join("")}</div><h2>خطة جديدة</h2>` : "") +
        `<div class="px-box"><p>اختر المادة ويوم امتحانها، ونقسم لك الوحدات على الأيام الباقية (حتى ١٠ أيام).</p><div id="pxC"></div><label class="f">يوم الامتحان<input type="date" id="pxD" min="${addDay(today(), 1)}"></label><button class="px-b" id="pxGo">اعمل الخطة</button></div><a class="px-b l" href="#/dates">جدول الامتحانات</a>`);
      const set = (a, b, c) => { const x = dates(a, c).find(y => y.s === b); const D = el("pxD"); if (D) D.value = x && daysTo(x.d) > 0 ? x.d : ""; };
      const get = chooser({ at: "pxC", g, s, t: t || nowTerm(), on: set });
      el("pxGo").onclick = () => { const v = el("pxD").value, [a, b, c] = get(); if (!okD(v)) { toast("اختر يوم الامتحان"); return; } if (daysTo(v) < 1) { toast("اختر يومًا بعد اليوم"); return; } if (daysTo(v) > 200) { toast("هذا الموعد بعيد. راجع السنة"); return; }
        const k = [a, b, c].join("/"), A = lsGet(PLK, {}); if (A[k] && daysTo(A[k].exam) >= 0 && !confirm("لديك خطة لهذه المادة. هل نعمل خطة جديدة مكانها؟ يبقى ما أنجزته محسوبًا.")) return;
        A[k] = makePlan(a, b, c, v, A[k] && daysTo(A[k].exam) >= 0 ? A[k].done : {}); lsSet(PLK, A); if (location.hash === "#/plan/" + k) plan(a, b, c); else location.hash = "#/plan/" + k; };
      return;
    }
    const n = daysTo(p.exam), td = today(), F = p.days.flatMap(d => d.T), ids = new Set(F.map(x => x.i).concat(Object.keys(p.done))), tot = ids.size, dn = Object.keys(p.done).length, late = p.days.filter(d => d.d < td).flatMap(d => d.T).filter(x => !p.done[x.i]);
    const item = x => `<div class="px-tk"><input type="checkbox" data-i="${esc(x.i)}" aria-label="${esc("أنجزت: " + x.x)}"${p.done[x.i] ? " checked" : ""}><a href="${esc(x.h)}"><b>${esc(x.x)}</b><small>نحو ${ar(x.m)} ${x.m > 10 ? "دقيقة" : "دقائق"}</small></a></div>`;
    page(T, `<div class="px-box gold"><b style="font-size:1.15rem">${esc(subjOf(s).name)} · ${esc(gradeOf(g).name)}</b><p>${n === 0 ? "امتحانك اليوم. بالتوفيق!" : "الامتحان " + inDays(n) + " · " + esc(dName(p.exam))}</p><div class="px-m"><i style="width:${tot ? Math.round(100 * dn / tot) : 0}%"></i></div><p class="mu" id="pxN">أنجزت ${ar(dn)} من ${ar(tot)}</p>${p.days[0] && p.days[0].d > td ? `<p>تبدأ خطتك ${inDays(daysTo(p.days[0].d))}، ويمكنك البدء من الآن.</p>` : ""}</div>
      ${late.length && n > 0 ? `<div class="px-box"><b>فاتتك ${num("t", late.length)} من الأيام السابقة</b><button class="px-b" id="pxRe">وزّع الباقي على الأيام القادمة</button></div>` : ""}
      ${p.days.map((d, i) => { const ok = d.T.length && d.T.every(x => p.done[x.i]); return `<details class="px-box"${d.d === td || (d.d > td && i === 0) ? " open" : ""}><summary><b>${d.d === td ? "اليوم" : esc(dName(d.d))}</b><span class="mu"> · ${ok ? "اكتمل" : num("t", d.T.length)}</span></summary>${d.T.map(item).join("") || `<p class="mu">يوم راحة أو مراجعة حرة.</p>`}</details>`; }).join("")}
      <div class="px-row"><button class="px-b l" id="pxNew">غيّر يوم الامتحان</button><button class="px-b l" id="pxDl">احذف الخطة</button></div>`);
    view.querySelectorAll("[data-i]").forEach(c => c.onchange = () => { const A = lsGet(PLK, {}), q = A[k]; if (!q) return; if (c.checked) q.done[c.dataset.i] = 1; else delete q.done[c.dataset.i]; lsSet(PLK, A); const z = Object.keys(q.done).length; el("pxN").textContent = "أنجزت " + ar(z) + " من " + ar(tot); view.querySelector(".px-m i").style.width = Math.round(100 * z / tot) + "%"; if (c.checked && z === tot) toast("أكملت الخطة كلها، أحسنت!"); });
    if (el("pxRe")) el("pxRe").onclick = () => { const A = lsGet(PLK, {}); A[k] = makePlan(g, s, t, p.exam, A[k].done); lsSet(PLK, A); plan(g, s, t); toast("وزّعنا الباقي"); };
    el("pxNew").onclick = () => { const A = lsGet(PLK, {}), D = document.createElement("input"); D.type = "date"; D.min = addDay(td, 1); D.value = p.exam; D.setAttribute("aria-label", "يوم الامتحان الجديد"); const b = el("pxNew"); b.replaceWith(D); D.focus(); D.onchange = () => { if (!okD(D.value) || daysTo(D.value) < 1 || daysTo(D.value) > 200) return; A[k] = makePlan(g, s, t, D.value, p.done); lsSet(PLK, A); plan(g, s, t); }; };
    el("pxDl").onclick = () => { if (!confirm("حذف خطة " + subjOf(s).name + "؟")) return; const A = lsGet(PLK, {}); delete A[k]; lsSet(PLK, A); location.hash = "#/plan"; };
  }
  /* بطاقة الرئيسية: خطة اليوم أولًا، ثم أقرب امتحان */
  function examCard(g) {
    const P = Object.entries(lsGet(PLK, {})).filter(([k, p]) => p && okD(p.exam) && daysTo(p.exam) >= 0 && p.days).sort((a, b) => a[1].exam < b[1].exam ? -1 : 1), t = nowTerm();
    const card = (h, n, a, b) => `<a class="cdn" href="${h}"><span class="cdd">${n ? `<b>${ar(n)}</b><small>${n === 1 || n > 10 ? "يوم" : "أيام"}</small>` : `<b style="font-size:1.05rem">اليوم</b>`}</span><span class="cdt"><b>${n ? "باقي على امتحان " : "امتحان "}${a}</b><small>${b}</small></span><span aria-hidden="true">‹</span></a>`;
    if (P.length) { const [k, p] = P[0], q = planLeft(p); return card("#/plan/" + esc(k), daysTo(p.exam), esc(subjOf(k.split("/")[1]).name), p.days[0] && p.days[0].d > today() ? "تبدأ خطتك " + inDays(daysTo(p.days[0].d)) : q ? "عليك " + num("t", q) + " في خطتك" : "أنجزت مهام اليوم"); }
    const x = g ? dates(g, t).find(y => daysTo(y.d) >= 0) : null;
    return x ? card("#/dates/" + esc(g) + "/" + t, daysTo(x.d), esc(subjOf(x.s).name), "افتح الجدول واعمل خطتك") : "";
  }

  /* ---------- إضافة المعلمين مرة واحدة وبطاقات الدخول ---------- */
  const TMP = /^new-[a-z2-9]{8}$/, abc = "abcdefghjkmnpqrstuvwxyz23456789";
  const tmpPw = () => "new-" + Array.from(crypto.getRandomValues(new Uint8Array(8)), x => abc[x % abc.length]).join("");
  function bulkTeachers(box, me, team, never) {
    if (!box) return; const used = new Set(team.map(m => m.username));
    box.innerHTML = `<div class="nsh">إضافة المعلمين مرة واحدة</div><div class="px-box"><p class="mu">الصق الأسماء، كل اسم في سطر. نعمل لكل معلم اسم مستخدم وكلمة مرور مؤقتة، وتظهر بطاقات جاهزة للطباعة.</p><label class="f">أسماء المعلمين<textarea id="btN" rows="5" placeholder="أ. سالم الحارثي&#10;أ. مريم البلوشية"></textarea></label><label class="f">بداية اسم المستخدم (اسم مدرستك بالإنجليزي)<input type="text" id="btP" dir="ltr" maxlength="16" autocapitalize="none" autocomplete="off" placeholder="alnoor"></label><p class="mu" id="btV" aria-live="polite"></p><button type="button" class="px-b" id="btG">أنشئ الحسابات والبطاقات</button></div>
      ${never && never.length ? `<div class="px-box" style="margin-top:10px"><b>بطاقات لمن لم يدخلوا بعد (${ar(never.length)})</b><p class="mu">كلمة مرور مؤقتة جديدة لكل حساب لم يدخل ولا مرة، وبطاقاتها جاهزة للطباعة.</p><button type="button" class="px-b l" id="btR">اعمل البطاقات</button></div>` : ""}`;
    const names = () => [...new Set(el("btN").value.split(/\n/).map(x => x.replace(/^[\s\d٠-٩.)\-–]+/, "").replace(/\s+/g, " ").trim().slice(0, 40)).filter(Boolean))];
    const list = () => { const pre = el("btP").value.trim().toLowerCase(), N = names(); if (!/^[a-z][a-z0-9_]{1,15}$/.test(pre)) return { N, pre: "" }; let i = 1; return { N, pre, L: N.map(n => { let u; do u = pre + "_t" + String(i++).padStart(2, "0"); while (used.has(u)); return { n, u, p: tmpPw() }; }) }; };
    const show = () => { const r = list(); el("btV").textContent = r.N.length ? "عدد الأسماء: " + ar(r.N.length) + (r.L ? " · من " + r.L[0].u + " إلى " + r.L[r.L.length - 1].u : "") : ""; };
    el("btN").oninput = el("btP").oninput = show;
    el("btG").onclick = () => { const r = list(); if (!r.N.length) { toast("الصق أسماء المعلمين"); return; } if (r.N.length > 60) { toast("٦٠ اسمًا كحد أقصى في المرة"); return; } if (!r.L) { toast("بداية اسم المستخدم: حروف إنجليزية صغيرة وأرقام، وتبدأ بحرف"); return; }
      const dup = r.N.filter(n => team.some(m => m.display_name === n)); if (!confirm("سننشئ " + ar(r.N.length) + " حساب معلم." + (dup.length ? "\nأسماء موجودة من قبل: " + dup.join("، ") : "") + "\nمتابعة؟")) return;
      run(r.L, x => SB.fn({ action: "create_user", role: "teacher", display_name: x.n, username: x.u, password: x.p }), me); };
    if (el("btR")) el("btR").onclick = () => { if (confirm("ستتغيّر كلمة مرور " + ar(never.length) + " حساب لم يدخل ولا مرة. أي بطاقة قديمة لن تعمل. متابعة؟")) run(never.map(m => ({ n: m.display_name || m.username, u: m.username, id: m.id, p: tmpPw() })), x => SB.fn({ action: "set_password", user_id: x.id, password: x.p }), me); };
  }
  /* ينفّذ واحدًا واحدًا. لو ضاع الرد (نت ضعيف) يراجع قائمة الحسابات قبل الحكم بالفشل */
  async function run(L, fn, me) {
    const h = location.hash; page("بطاقات الدخول", `<div class="px-box"><b id="btS" aria-live="polite"></b><div class="px-m"><i id="btB" style="width:0"></i></div><p class="mu">لا تغلق الصفحة حتى تظهر البطاقات.</p></div>`);
    const sync = async () => { const W = L.filter(x => !x.ok && !x.id && x.tried); if (!W.length) return true; try { const now = await SB.team(); for (const x of W) { const m = now.find(z => z.username === x.u && z.display_name === x.n); if (m) x.id = m.id; } return true; } catch (e) { return false; } };
    const one = async x => { if (x.id) await SB.fn({ action: "set_password", user_id: x.id, password: x.p }); else { x.tried = 1; await fn(x); } x.ok = 1; };
    window.addEventListener("beforeunload", stay);
    try {
      const sure = await sync();
      for (let i = 0; i < L.length; i++) { const x = L[i]; if (x.ok) continue; if (!sure && x.tried) { x.e = "لا يوجد اتصال بالإنترنت"; continue; }
        if (el("btS")) { el("btS").textContent = "جارٍ العمل " + ar(i + 1) + " من " + ar(L.length); el("btB").style.width = Math.round(100 * i / L.length) + "%"; }
        for (let k = 0; k < 3 && !x.ok; k++) try { await one(x); } catch (e) { x.e = e.message || "تعذّر"; if (x.id || e.offline || !/مستخدم من قبل|already/i.test(x.e)) break; x.u = x.u.slice(0, 26) + "_" + tmpPw().slice(-3); } }
      if (await sync()) for (const x of L) if (!x.ok && x.id) try { await one(x); } catch (e) { x.e = e.message; }
    } finally { window.removeEventListener("beforeunload", stay); }
    if (location.hash !== h && !L.some(x => x.ok)) return;
    cardsPage(L, fn, me);
  }
  const stay = e => { e.preventDefault(); e.returnValue = ""; };
  function cardsPage(L, fn, me) {
    const ok = L.filter(x => x.ok), bad = L.filter(x => !x.ok), url = base() + "#/school";
    page("بطاقات الدخول", `<div class="noprint px-box"><b>${ok.length ? "جاهزة: " + num("c", ok.length) : "لم يكتمل أي حساب"}</b>${ok.length ? `<p>اطبعها أو انسخها الآن. كلمات المرور لا تظهر مرة أخرى بعد الخروج من هذه الصفحة. ويختار صاحب الحساب كلمة جديدة عند أول دخول.</p><div class="px-row"><button class="px-b" id="btPr">طباعة أو حفظ PDF</button><button class="px-b l" id="btCp">نسخ القائمة</button></div>` : ""}</div>
      ${bad.length ? `<div class="noprint px-box"><b style="color:var(--bad)">لم يكتمل: ${ar(bad.length)}</b><p class="mu">${bad.map(x => esc(x.n) + " (" + esc(x.e) + ")").join("، ")}</p><button class="px-b" id="btAg">أعد المحاولة</button></div>` : ""}
      <div class="px-cards sheet">${ok.map(x => `<div class="px-card"><div><small>${esc(me.school_name || "")}</small><b>${esc(x.n)}</b><p>اسم المستخدم<br><code dir="ltr">${esc(x.u)}</code></p><p>كلمة المرور المؤقتة<br><code dir="ltr">${esc(x.p)}</code></p></div><span>${qrSvg(url, 92)}<small>امسح الرمز وادخل</small></span></div>`).join("")}</div><a class="px-b l noprint" href="#/school" id="btDn">تم، رجوع لحساب المدرسة</a>`);
    if (el("btPr")) el("btPr").onclick = () => window.print();
    if (el("btCp")) el("btCp").onclick = async () => { if (!await copy(ok.map(x => x.n + "\n" + x.u + "\n" + x.p).join("\n\n") + "\n\n" + url, "تم نسخ القائمة")) toast("تعذّر النسخ. اطبع البطاقات أو صوّرها"); };
    if (el("btAg")) el("btAg").onclick = () => run(L, fn, me);
    el("btDn").onclick = e => { e.preventDefault(); if (ok.length && !confirm("هل طبعت البطاقات أو نسختها؟ لن تظهر كلمات المرور مرة أخرى.")) return; if (location.hash === "#/school") schoolView(); else location.hash = "#/school"; };
  }
  /* أول دخول بكلمة مؤقتة: يختار صاحب الحساب كلمة جديدة قبل المتابعة */
  const isTmp = p => TMP.test(String(p || "").trim()), mustPw = () => { try { return !!(window.SB && SB.has() && localStorage.getItem("mp_newpw")); } catch (e) { return false; } };
  function firstPw() {
    page("كلمة مرور جديدة", `<form class="px-box" id="fpF"><b>أهلًا بك! اختر كلمة مرور خاصة بك</b><p class="mu">كلمة المرور في البطاقة مؤقتة وقد يراها غيرك. اكتب كلمة من ٨ أحرف أو أكثر.</p><label class="f">كلمة المرور الجديدة<input type="password" id="fp1" dir="ltr" minlength="8" maxlength="72" autocomplete="new-password" required></label><label class="f">اكتبها مرة أخرى<input type="password" id="fp2" dir="ltr" minlength="8" maxlength="72" autocomplete="new-password" required></label><p id="fpE" role="alert" style="color:var(--bad)"></p><button class="px-b" id="fpB">حفظ ومتابعة</button><button type="button" class="px-b l" id="fpO">تسجيل الخروج</button></form>`);
    el("fpO").onclick = () => { SB.logout(); accSet(null); if (location.hash === "#/school") schoolView(); else location.hash = "#/school"; };
    el("fpF").onsubmit = async e => { e.preventDefault(); const a = el("fp1").value, E = el("fpE"); if (a.length < 8) { E.textContent = "٨ أحرف على الأقل"; return; } if (isTmp(a)) { E.textContent = "اختر كلمة مختلفة عن المؤقتة"; return; } if (a !== el("fp2").value) { E.textContent = "الكلمتان غير متطابقتين"; return; }
      el("fpB").disabled = true; try { await SB.myPassword(a); localStorage.removeItem("mp_newpw"); toast("تم حفظ كلمة مرورك"); if (/^#?\/?$/.test(location.hash)) window.route(); else location.hash = "#/"; } catch (x) { E.textContent = x.message; if (el("fpB")) el("fpB").disabled = false; } };
  }

  /* ---------- روابط داخل الصفحات الأخرى ---------- */
  function subjectLinks(g, s, t) {
    const c = certState(g, s, t), p = lsGet("mp_place", {})[[g, s, t].join("-")], l = p && p.l && byId(p.l);
    return `<div class="px-two">${c.ok ? `<a class="w" href="#/cert/${esc(g)}/${esc(s)}/${t}">${sv("cup")}أكملت دروس ${termName(t)}! شهادتك جاهزة</a>` : ""}<a href="#/place/${esc(g)}/${esc(s)}/${t}">${sv("bars")}<span>حدّد مستواك${p ? `<br><small style="font-weight:400">آخر نتيجة ${ar(p.r)} من ${ar(p.n)}</small>` : ""}</span></a><a href="#/cards/${esc(g)}/${esc(s)}/${t}">${sv("book")}كروت الحفظ</a><a class="w" href="#/plan/${esc(g)}/${esc(s)}/${t}">${sv("flag")}خطة آخر ١٠ أيام قبل الامتحان</a></div>`;
  }
  const certHint = l => l && l.grade && l.subject && certState(l.grade, l.subject, l.term).ok ? `<a class="btn2 gold" href="#/cert/${esc(l.grade)}/${esc(l.subject)}/${l.term}">أكملت دروس الفصل! افتح شهادتك</a>` : "";

  window.PLUS = {
    listen, hush, canRead, readOn, logoImg, school, subjectLinks, certHint, reviewed, principal, teacherHome, lastSet, examCard, isTmp,
    pages: ["place", "cards", "cert", "duel", "remind", "t", "board", "pack", "do", "check", "plan", "dates"],
    route(P) {
      const [p, a, b, c, d, e] = P; keys = null; hush();
      if ((!p || p === "school" || p === "bus") && mustPw()) { firstPw(); return true; }
      if (!p && role() === "teacher") { let w = false; try { w = localStorage.getItem("mp_welcomed") === "1"; } catch (x) {} if (w) { teacherHome(); return true; } }
      const t = c == 2 ? 2 : 1;
      if (["place", "cards", "duel", "plan"].indexOf(p) >= 0 && (OFF.grade(a) || OFF.subj(b))) { offView("المحتوى ده متوقف مؤقتًا"); return true; }
      if (p === "home") { home(); return true; }
      if (p === "place") place(a, b, t); else if (p === "cards") cards(a, b, t, d); else if (p === "cert") cert(a, b, c === "1" || c === "2" ? +c : 0); else if (p === "duel") duel(a, b, t, d, e);
      else if (p === "remind") remind(); else if (p === "t") tools(a, b, c); else if (p === "board") board(a, b); else if (p === "pack") pack(a); else if (p === "do") doPack(a, b); else if (p === "check") check(a);
      else if (p === "plan") plan(a, b, t); else if (p === "dates") datesPage(a, +b, c === "edit");
      else return false;
      window.scrollTo(0, 0); return true;
    }
  };
})();
