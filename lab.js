/* المختبر: تجارب تفاعلية (#/lab و #/lab/circuit).
   يعتمد على دوال index.html العامة وقت الاستدعاء فقط (view, barHtml, esc, ar, byId, OFF, PREF, PG, SFX, rewardHtml, track…). */
(function () {
  "use strict";

  const CSS = `
.qtile.k{background:#14213d;color:#fff}.qtile.k svg.g{color:#ffb02e}
:root[data-theme="dark"] .qtile.k{background:#2b3668}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .qtile.k{background:#2b3668}}
.qt2.hm>.qtile:last-child:nth-child(odd){grid-column:1/-1}
.lb{display:flex;flex-direction:column;gap:14px;padding-bottom:110px}
.lb h3{margin:0;font-family:var(--f-display);font-size:1.12rem;line-height:1.6}
.lb-hero{background:#14213d;color:#fff;border-radius:22px;padding:18px;display:flex;gap:16px;align-items:center;box-shadow:inset 0 0 0 1.5px var(--line)}
.lb-hero i{flex:none;width:118px;background:#fff;border-radius:16px;padding:8px}
.lb-hero small{display:block;color:#ffd58a;line-height:1.6}.lb-hero b{display:block;font-family:var(--f-display);font-size:1.2rem;line-height:1.5}
.lb-hero .go{display:inline-block;margin-top:8px;background:#ffb02e;color:#3b2600;font-weight:700;border-radius:12px;padding:6px 16px}
.lb-chips{display:flex;gap:8px;flex-wrap:wrap}
.lb-chips button{min-height:44px;border:2px solid var(--line);background:var(--surface);border-radius:99px;padding:4px 16px;font-weight:700}
.lb-chips .on{background:var(--btn);border-color:var(--btn);color:#fff}
.lb-gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
.lb-cd{background:var(--surface);border:2px dashed var(--line);border-radius:18px;padding:14px 10px;display:flex;flex-direction:column;align-items:center;text-align:center}
.lb-cd i{width:104px;background:#f4f7ff;border-radius:14px;padding:6px 10px}
.lb-cd b{font-family:var(--f-display);line-height:1.5;margin-top:6px}.lb-cd small{color:var(--muted);line-height:1.5}
.lb-cd .sn{background:var(--gold-soft);color:var(--on-gold);border-radius:99px;padding:2px 12px;font-size:.82rem;font-weight:700;margin-top:6px}
.lb-stp{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:0;padding:0;list-style:none}
.lb-stp li{text-align:center;border-top:5px solid var(--line);padding-top:4px;color:var(--muted);font-size:.92rem}
.lb-stp .on{border-color:#ffb02e;color:var(--ink);font-weight:700}.lb-stp .dn{border-color:var(--btn)}
.lb-bx{background:#fff;border:2px solid var(--line);border-radius:18px;padding:6px 14px}
.lb-bx.lit{background:#fff9ea}.lb-bx svg{width:100%;max-width:440px;margin:0 auto}
.lb-op{width:100%;text-align:right;background:var(--surface);border:2px solid var(--line);border-radius:14px;padding:11px 15px;line-height:1.6}
.lb-ops{display:flex;flex-direction:column;gap:9px}
.lb-op.sel{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent);font-weight:700}
.lb-op.ok{border-color:var(--ok);background:var(--ok-bg);font-weight:700}.lb-op.bad{border-color:var(--bad);background:var(--bad-bg)}
.lb-op:disabled{color:inherit;cursor:default;opacity:1}
.lb-say{background:var(--gold-soft);color:var(--on-gold);border-radius:14px;padding:10px 14px;font-weight:700;line-height:1.7;min-height:4.4em;display:flex;align-items:center}
.lb-row{display:flex;justify-content:space-between;align-items:center;gap:12px;font-weight:700;min-height:44px}
.lb-sw{width:68px;height:44px;border:0;background:none;padding:5px 0;flex:none}
.lb-sw span{display:flex;height:34px;border-radius:20px;background:#8a94ad;padding:4px}
.lb-sw span::after{content:"";width:26px;height:26px;border-radius:50%;background:#fff}
.lb-sw[aria-checked="true"] span{background:#1b7f4b;justify-content:flex-end}
.lb-nm{display:flex;gap:14px;align-items:center}.lb-nm b{font-size:1.25rem;min-width:1.2em;text-align:center}
.lb-nm button{width:44px;height:44px;border:0;border-radius:13px;background:var(--btn);color:#fff;font-size:1.5rem;line-height:1}
.lb-nm button:disabled{opacity:.35}
.lb-mt{width:150px;height:15px;border-radius:9px;background:var(--line);overflow:hidden}.lb-mt i{display:block;height:100%;background:#ffb02e;transition:width .3s}
.lb-mat{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.lb-mat button{min-height:46px;background:var(--surface);border:2px solid var(--line);border-radius:13px;padding:4px 2px}
.lb-mat [aria-pressed="true"]{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent);font-weight:700}
.lb-ms{margin:0;padding:12px 14px;list-style:none;background:var(--surface);border:2px solid var(--line);border-radius:16px;display:flex;flex-direction:column;gap:6px}
.lb-ms li{display:flex;gap:10px;align-items:flex-start;line-height:1.6}
.lb-ms li::before{content:"";flex:none;width:22px;height:22px;margin-top:2px;border-radius:50%;border:2px solid var(--muted)}
.lb-ms .dn::before{content:"✓";background:#1b7f4b;border-color:#1b7f4b;color:#fff;display:grid;place-items:center;font-size:.85rem;font-weight:700}
.lb-tb{width:100%;border-collapse:collapse;background:var(--surface);font-size:.95rem}
.lb-tb th,.lb-tb td{border:2px solid var(--line);padding:7px 4px;text-align:center;line-height:1.5}.lb-tb th{font-family:var(--f-display)}
.lb-why{font-weight:700;line-height:1.7;margin:0}.lb-why.ok{color:var(--ok)}.lb-why.bad{color:var(--bad)}
.lb-wr{background:var(--bad-bg);border:1.5px solid var(--bad);border-radius:14px;padding:10px 14px;line-height:1.7;margin:0}
.lb-btn{display:block;width:100%;min-height:52px;text-align:center;background:var(--btn);color:#fff;font-family:var(--f-display);font-weight:700;font-size:1.08rem;border:0;border-radius:15px;padding:10px;line-height:1.7}
.lb-btn.ln{background:var(--surface);color:var(--accent);box-shadow:inset 0 0 0 2px var(--accent)}
.lb-btn:disabled{opacity:.45}
.lb-card{background:var(--surface);border:2px solid var(--line);border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:10px}
.lb-two{display:flex;flex-direction:column;gap:14px}
@media (min-width:760px){.lb-two{display:grid;grid-template-columns:1fr 1fr;gap:20px;align-items:start}.lb-two>div{display:flex;flex-direction:column;gap:12px}}
@media (max-width:759px){.lb-two>div{display:contents}#lbBx{position:sticky;top:64px;z-index:3;box-shadow:0 0 0 8px var(--paper)}#lbBx svg{max-height:34vh}}
.lb-link{display:flex;align-items:center;gap:12px;background:#14213d;color:#fff;border-radius:18px;padding:12px 16px;box-shadow:inset 0 0 0 1.5px var(--line)}
.lb-link svg.g{width:28px;height:28px;color:#ffb02e}.lb-link span{flex:1;line-height:1.5}.lb-link b{display:block;font-family:var(--f-display)}`;
  const st = document.createElement("style"); st.id = "lab-css"; st.textContent = CSS; document.head.appendChild(st);

  /* ---------- الرسوم (على خلفية فاتحة دائمًا) ---------- */
  // p: قوة الإضاءة من ٠ إلى ١
  const bulb = (x, y, p, s) => `<g transform="translate(${x} ${y}) scale(${s || 1})">${p ? `<circle cy="-26" r="${36 + 18 * p}" fill="#ffd76a" opacity="${.18 + .2 * p}"/><circle cy="-26" r="${30 + 10 * p}" fill="#ffd76a" opacity="${.25 + .35 * p}"/>${[-90, -45, 0, -135, 180].map(a => `<path d="M43 0h${5 + 12 * p}" transform="translate(0 -26) rotate(${a})" stroke="#ffb02e" stroke-width="${2.5 + 3 * p}" stroke-linecap="round"/>`).join("")}` : ""}<path d="M-12 -2c0-9-13-13-13-28a25 25 0 0 1 50 0c0 15-13 19-13 28z" fill="${p ? "#ffe08a" : "#fff"}" stroke="#14213d" stroke-width="3.5"/><path d="M-8 -4v-17l5-7 3 7 3-7 5 7v17" fill="none" stroke="${p ? "#e07b00" : "#7d8bad"}" stroke-width="2.6" stroke-linejoin="round"/><rect x="-12" y="-2" width="24" height="14" rx="3" fill="#9aa6c2" stroke="#14213d" stroke-width="3"/></g>`;
  const cell = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-32" y="-14" width="58" height="28" rx="5" fill="#14213d"/><rect x="4" y="-14" width="22" height="28" rx="5" fill="#ffb02e"/><rect x="26" y="-6" width="6" height="12" rx="2" fill="#9aa6c2"/><path d="M9 0h12M15 -6v12" stroke="#14213d" stroke-width="3"/><path d="M-24 0h12" stroke="#fff" stroke-width="3"/></g>`;
  const PIC = {
    c: `<svg viewBox="0 -14 90 84" aria-hidden="true"><path d="M12 30H78V60H12z" fill="none" stroke="#c4384a" stroke-width="4"/>${bulb(45, 28, 1, .55)}<rect x="30" y="53" width="30" height="14" rx="3" fill="#14213d"/><rect x="49" y="53" width="11" height="14" rx="3" fill="#ffb02e"/></svg>`,
    s: `<svg viewBox="0 0 90 70" aria-hidden="true"><path d="M20 35L82 6V64z" fill="#ffe08a" opacity=".7"/><circle cx="14" cy="35" r="10" fill="#ffb02e"/><path d="M49 25L76 14V56L49 45z" fill="#5b6478" opacity=".45"/><rect x="40" y="25" width="9" height="20" rx="2" fill="#2457d6"/><rect x="76" y="6" width="7" height="58" rx="2" fill="#14213d"/></svg>`,
    m: `<svg viewBox="0 0 90 70" aria-hidden="true"><path d="M22 14h16v24a9 9 0 0 0 18 0V14h16v24a25 25 0 0 1-50 0z" fill="#c4384a"/><path d="M22 14h16v12H22zM56 14h16v12H56z" fill="#9aa6c2"/></svg>`,
    a: `<svg viewBox="0 0 90 70" aria-hidden="true"><path d="M20 12h20v44a10 10 0 0 1-20 0z" fill="#fff" stroke="#14213d" stroke-width="3"/><path d="M21.5 32h17v24a8.500 8.500 0 0 1-17 0z" fill="#e4572e"/><path d="M52 12h20v44a10 10 0 0 1-20 0z" fill="#fff" stroke="#14213d" stroke-width="3"/><path d="M53.5 32h17v24a8.500 8.500 0 0 1-17 0z" fill="#3b6fe0"/></svg>`,
    d: `<svg viewBox="0 0 90 70" aria-hidden="true"><path d="M14 28h62v32H14z" fill="#8ec5f4"/><path d="M12 10v52h66V10" fill="none" stroke="#14213d" stroke-width="4"/><rect x="24" y="19" width="16" height="16" fill="#b9793a"/><circle cx="58" cy="51" r="8" fill="#5b6478"/></svg>`,
    h: `<svg viewBox="0 0 90 70" aria-hidden="true"><path d="M20 6h50" stroke="#14213d" stroke-width="5"/><path d="M45 7l-9 5 18 6-18 6 18 6-18 6 9 5v5" fill="none" stroke="#5b6478" stroke-width="3" stroke-linejoin="round"/><rect x="33" y="46" width="24" height="19" rx="3" fill="#2457d6"/></svg>`
  };

  /* ---------- قائمة التجارب ---------- */
  const EXPS = [
    { id: "circuit", ic: "c", t: "الدائرة الكهربائية", g: [2, 4, 6, 8, 9, 10], k: "phy", ready: 1 },
    { ic: "s", t: "الظل والضوء", g: [1, 2, 5, 8], k: "phy" },
    { ic: "m", t: "المغناطيس", g: [1, 3, 4, 8, 10], k: "phy" },
    { ic: "a", t: "الأحماض والقلويات", g: [7, 9], k: "chem" },
    { ic: "d", t: "يطفو أم يغرق؟", g: [9], k: "phy" },
    { ic: "h", t: "شدّ الزنبرك", g: [10], k: "phy" }
  ];
  const gradesTxt = g => (g.length === 1 ? "الصف " : "الصفوف ") + g.map(ar).join(" و");
  const myG = () => { const g = PREF.load().grade; return g ? +String(g).replace(/\D/g, "") : 0; };

  /* دروس كل تجربة: أول درس لكل صف هو الذي يفتحه الزر في آخر التجربة */
  const LESSON = {
    circuit: { 2: ["g2-science-2-u5-3", "g2-science-2-u5-4"], 4: ["g4-science-2-u5-1", "g4-science-2-u5-2", "g4-science-2-u5-3"], 6: ["g6-sci-2-u5-6", "g6-sci-2-u5-1", "g6-sci-2-u5-7"],
      8: ["g8-sci-2-u11-10", "g8-sci-2-u11-9"], 9: ["g9-phy-2-u15-1"], 10: ["g10-phy-1-u2-1", "g10-phy-1-u1-4"] }
  };
  const live = id => { const l = byId(id); return l && l.title && !OFF.any(l) ? l : null; };

  let filter = "all";
  function labHome() {
    document.title = "المختبر · " + SITE.name;
    if (S && S.done) S = null; else if (S) S.from = "";
    const g = myG();
    if (filter === "mine" && !g) filter = "all";
    const show = EXPS.filter(e => filter === "all" || (filter === "mine" ? e.g.indexOf(g) >= 0 : e.k === filter));
    const chips = [["all", "الكل"], g ? ["mine", "صفّي"] : null, ["phy", "فيزياء"], ["chem", "كيمياء"]].filter(Boolean);
    view.innerHTML = barHtml("المختبر") + `<div class="page lb">
      <div class="lb-chips" role="group" aria-label="اختر نوع التجارب">${chips.map(c => `<button type="button" data-f="${c[0]}" class="${c[0] === filter ? "on" : ""}" aria-pressed="${c[0] === filter}">${c[1]}</button>`).join("")}</div>
      ${show.filter(e => e.ready).map(e => `<a class="lb-hero" href="#/lab/${e.id}"><i>${PIC[e.ic]}</i><span><small>${gradesTxt(e.g)}</small><b>${e.t}</b><span class="go">${S && S.step ? "أكمل التجربة" : "ابدأ التجربة"}</span></span></a>`).join("")}
      ${show.some(e => !e.ready) ? `<h3>تجارب قادمة</h3><div class="lb-gr">${show.filter(e => !e.ready).map(e => `<div class="lb-cd"><i>${PIC[e.ic]}</i><b>${e.t}</b><small>${gradesTxt(e.g)}</small><span class="sn">قريبًا</span></div>`).join("")}</div>` : ""}
      ${show.length ? "" : `<div class="empty">لا توجد تجارب لصفك بعد. اختر «الكل» لترى بقية التجارب.</div>`}</div>`;
    view.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { filter = b.dataset.f; labHome(); UI.navMount("home"); });
  }

  /* ---------- تجربة الدائرة الكهربائية ---------- */
  const MATS = [{ id: "cu", t: "نحاس", c: "#c8793a", ok: 1 }, { id: "wood", t: "خشب", c: "#a9783f" }, { id: "pl", t: "بلاستيك", c: "#5fa8e8" }, { id: "fe", t: "حديد", c: "#8b95a8", ok: 1 }];
  const PRED = ["يضيء المصباح", "يبقى المصباح مطفأً", "يضيء ثم ينطفئ وحده"];
  const MAX = 3;
  // أول خيار هو الصحيح هنا، ويُخلط الترتيب عند العرض
  const BANK = [
    [{ q: "متى يضيء المصباح في الدائرة؟", o: ["عندما يكون المسار مغلقًا كاملًا", "عندما يكون المفتاح مفتوحًا دائمًا", "عندما نضع في المسار قطعة خشب"], w: "الكهرباء تحتاج إلى مسار مغلق بلا فراغ، من البطارية إلى المصباح ثم إلى البطارية." },
     { q: "ماذا يفعل المفتاح عندما نفتحه؟", o: ["يصنع فراغًا فيتوقف التيار", "يزيد التيار فيقوى الضوء", "يشحن البطارية من جديد"], w: "فتح المفتاح يقطع المسار، فيتوقف التيار وينطفئ المصباح." }],
    [{ q: "لماذا زادت الإضاءة عندما أضفنا بطارية؟", o: ["لأن التيار في الدائرة أصبح أكبر", "لأن السلك أصبح أطول من قبل", "لأن المصباح أصبح أخف وزنًا"], w: "البطاريات المتصلة على التوالي في الاتجاه نفسه تدفع تيارًا أكبر، فتزيد الإضاءة." },
     { q: "نريد ضوءًا أقوى من المصباح نفسه، فماذا نفعل؟", o: ["نضيف بطارية ثانية", "نفتح المفتاح قليلًا", "نضع قطعة بلاستيك"], w: "زيادة البطاريات تزيد التيار. أما فتح المفتاح أو وضع البلاستيك فيوقف التيار." }],
    [{ q: "لماذا انطفأ المصباح عندما وضعنا الخشب أو البلاستيك؟", o: ["لأنه مادة عازلة تمنع التيار", "لأنه مادة موصلة للكهرباء", "لأنه استهلك طاقة البطارية"], w: "الخشب الجاف والبلاستيك مادتان عازلتان، فلا يمر التيار فيهما." },
     { q: "أي مادة تصلح لإكمال المسار في الدائرة؟", o: ["الحديد", "البلاستيك", "الخشب الجاف"], w: "الحديد معدن، والمعادن توصّل الكهرباء، أما البلاستيك والخشب الجاف فعازلان." }]
  ];
  const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let S = null;
  const fresh = from => ({ step: 0, from: from || "", pred: -1, on: false, n: 1, mat: "cu", rows: [], done: false, reward: "",
    qs: BANK.map(p => { const q = p[Math.floor(Math.random() * p.length)]; return { q: q.q, w: q.w, a: q.o[0], o: mix(q.o), pick: -1 }; }) });
  const matOf = id => MATS.find(m => m.id === id);
  const lit = r => r.on && !!matOf(r.mat).ok;
  const power = r => lit(r) ? r.n / MAX : 0;
  const lightTxt = r => !lit(r) ? "مطفأ" : r.n === 1 ? "يضيء" : r.n === 2 ? "يضيء أكثر" : "يضيء بقوة";
  const goals = () => { const R = S.rows, L = R.filter(lit); return [
    ["أغلق المفتاح حتى يضيء المصباح، ثم سجّل.", L.length > 0],
    ["غيّر عدد البطاريات والمصباح مضيء، ثم سجّل.", new Set(L.map(r => r.n)).size > 1],
    ["ضع مادة لا توصّل الكهرباء والمفتاح مغلق، ثم سجّل.", R.some(r => r.on && !matOf(r.mat).ok)]]; };

  function draw(r) {
    const on = lit(r), m = matOf(r.mat), xs = { 1: [160], 2: [125, 195], 3: [92, 160, 228] }[r.n];
    const still = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
    // اتجاه التيار الاصطلاحي: من القطب الموجب إلى السالب عبر الدائرة
    const path = "M252 205H285V62H35V205H65", N = 10, dur = { 1: 9, 2: 6, 3: 4 }[r.n];
    const pts = still ? [[285, 85], [285, 185], [235, 62], [75, 62], [35, 85], [35, 185]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="6"/>`).join("")
      : Array.from({ length: N }, (_, i) => `<circle r="6"><animateMotion dur="${dur}s" begin="${(-i * dur / N).toFixed(2)}s" repeatCount="indefinite" path="${path}"/></circle>`).join("");
    return `<svg viewBox="0 -40 320 272" role="img" aria-label="دائرة كهربائية: ${r.n === 1 ? "بطارية واحدة" : r.n === 2 ? "بطاريتان" : "ثلاث بطاريات"}، المفتاح ${r.on ? "مغلق" : "مفتوح"}، المادة ${m.t}، المصباح ${lightTxt(r)}">
      <path d="M35 108V62H285V112M285 158V205H35V160" fill="none" stroke="#c4384a" stroke-width="6" stroke-linejoin="round"/>
      ${on ? `<g fill="#ffb02e" stroke="#8a5a00" stroke-width="1.5">${pts}</g>` : ""}
      <g><rect x="24" y="104" width="22" height="60" rx="5" fill="${m.c}" stroke="#14213d" stroke-width="3"/><text x="56" y="140" font-size="17" font-weight="700" fill="#14213d" text-anchor="end" font-family="Tajawal,sans-serif">${m.t}</text></g>
      ${bulb(160, 56, power(r), 1.05)}${xs.map(x => cell(x, 205)).join("")}
      <g id="lbSwHit" style="cursor:pointer"><rect x="244" y="92" width="76" height="86" fill="transparent"/><path d="M285 112L${r.on ? "285 158" : "312 150"}" stroke="#14213d" stroke-width="8" stroke-linecap="round"/><circle cx="285" cy="112" r="8" fill="#fff" stroke="#14213d" stroke-width="4"/><circle cx="285" cy="158" r="8" fill="#fff" stroke="#14213d" stroke-width="4"/><text x="268" y="140" font-size="17" font-weight="700" fill="#14213d" text-anchor="start" font-family="Tajawal,sans-serif">المفتاح</text></g></svg>`;
  }
  const say = r => !r.on ? "المفتاح مفتوح، ففي المسار فراغ، والتيار لا يمر، والمصباح مطفأ."
    : !matOf(r.mat).ok ? `المفتاح مغلق، لكن ${r.mat === "wood" ? "الخشب" : "البلاستيك"} مادة عازلة لا يمر فيها التيار، فبقي المصباح مطفأً.`
    : r.n === 1 ? "أضاء المصباح، لأن الدائرة مغلقة والتيار يمر فيها." : `زادت الإضاءة، لأن ${r.n === 2 ? "بطاريتين تدفعان" : "ثلاث بطاريات تدفع"} تيارًا أكبر في الدائرة.`;
  const steps = k => `<ol class="lb-stp" aria-label="خطوات التجربة">${["توقّع", "جرّب", "سجّل", "أجب"].map((t, i) => `<li class="${i === k ? "on" : i < k ? "dn" : ""}"${i === k ? ' aria-current="step"' : ""}>${t}</li>`).join("")}</ol>`;
  const shell = h => { view.innerHTML = barHtml("الدائرة الكهربائية") + `<div class="page lb">${steps(S.step)}${h}</div>`; };
  const go = k => { S.step = k; circuit(); window.scrollTo(0, 0); };
  const $id = id => document.getElementById(id);
  const WARN = `<p class="lb-wr"><b>تنبيه:</b> لا تجرّب كهرباء البيت أبدًا، فهي خطيرة. جرّب بالبطاريات الصغيرة ومع معلّمك أو أحد والديك.</p>`;

  function circuit() {
    document.title = "الدائرة الكهربائية · المختبر · " + SITE.name;
    [predict, tryIt, record, answer][S.step]();
  }
  function predict() {
    shell(`<div class="lb-two"><div><div class="lb-bx">${draw(S)}</div></div><div><h3>ماذا يحدث للمصباح إذا أغلقنا المفتاح؟</h3>
      <div class="lb-ops">${PRED.map((t, i) => `<button type="button" class="lb-op${S.pred === i ? " sel" : ""}" aria-pressed="${S.pred === i}" data-p="${i}">${t}</button>`).join("")}</div>
      <button type="button" class="lb-btn" id="lbGo"${S.pred < 0 ? " disabled" : ""}>جرّب بنفسك</button></div></div>`);
    view.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { S.pred = +b.dataset.p; view.querySelectorAll("[data-p]").forEach(x => { x.classList.toggle("sel", x === b); x.setAttribute("aria-pressed", x === b); }); $id("lbGo").disabled = false; });
    $id("lbGo").onclick = () => go(1);
  }
  function tryIt() {
    shell(`<div class="lb-two"><div><div class="lb-bx" id="lbBx"></div><div class="lb-say" id="lbSay" aria-live="polite"></div></div><div>
      <div class="lb-row"><span id="lbSwT">المفتاح</span><button type="button" class="lb-sw" id="lbSw" role="switch" aria-labelledby="lbSwT"><span></span></button></div>
      <div class="lb-row"><span>عدد البطاريات</span><div class="lb-nm"><button type="button" id="lbM" aria-label="أنقص بطارية">−</button><b id="lbN"></b><button type="button" id="lbP" aria-label="أضف بطارية">+</button></div></div>
      <div class="lb-row"><span>شدة الإضاءة</span><div class="lb-mt" aria-hidden="true"><i id="lbMt"></i></div></div>
      <div style="font-weight:700">اختبر مادة في الدائرة</div>
      <div class="lb-mat" role="group" aria-label="المادة">${MATS.map(m => `<button type="button" data-m="${m.id}">${m.t}</button>`).join("")}</div>
      <h3>المطلوب منك</h3><ul class="lb-ms" id="lbMs"></ul>
      <button type="button" class="lb-btn ln" id="lbRec">سجّل هذه النتيجة</button><button type="button" class="lb-btn" id="lbNx">اعرض جدول نتائجي</button></div></div>`);
    const paint = () => {
      $id("lbBx").innerHTML = draw(S); $id("lbBx").classList.toggle("lit", lit(S));
      $id("lbSay").textContent = say(S); $id("lbSw").setAttribute("aria-checked", S.on);
      $id("lbN").textContent = ar(S.n); $id("lbM").disabled = S.n <= 1; $id("lbP").disabled = S.n >= MAX;
      $id("lbMt").style.width = Math.round(power(S) * 100) + "%";
      view.querySelectorAll("[data-m]").forEach(b => b.setAttribute("aria-pressed", b.dataset.m === S.mat));
      $id("lbSwHit").addEventListener("click", flip);
      const G = goals(); $id("lbMs").innerHTML = G.map(g => `<li class="${g[1] ? "dn" : ""}">${g[0]}</li>`).join("");
      $id("lbNx").disabled = !G.every(g => g[1]);
    };
    const act = f => () => { const was = lit(S); f(); if (!was && lit(S)) { SFX.ok(); vib(20); } paint(); };
    const flip = act(() => { S.on = !S.on; });
    $id("lbSw").onclick = flip;
    $id("lbM").onclick = act(() => { S.n = Math.max(1, S.n - 1); });
    $id("lbP").onclick = act(() => { S.n = Math.min(MAX, S.n + 1); });
    view.querySelectorAll("[data-m]").forEach(b => b.onclick = act(() => { S.mat = b.dataset.m; }));
    $id("lbRec").onclick = () => {
      if (S.rows.some(r => r.on === S.on && r.n === S.n && r.mat === S.mat)) { toast("سجّلت هذه النتيجة من قبل. غيّر شيئًا في الدائرة."); return; }
      S.rows.push({ on: S.on, n: S.n, mat: S.mat }); paint();
      toast(goals().every(g => g[1]) ? "أحسنت، أكملت المطلوب" : "سُجّلت النتيجة في جدولك");
    };
    $id("lbNx").onclick = () => go(2);
    paint();
  }
  const table = () => `<table class="lb-tb"><thead><tr><th scope="col">البطاريات</th><th scope="col">المفتاح</th><th scope="col">المادة</th><th scope="col">المصباح</th></tr></thead><tbody>${S.rows.map(r => `<tr><td>${ar(r.n)}</td><td>${r.on ? "مغلق" : "مفتوح"}</td><td>${matOf(r.mat).t}</td><td>${lightTxt(r)}</td></tr>`).join("")}</tbody></table>`;
  function record() {
    const right = S.pred === 0;
    shell(`<h3>جدول نتائجي</h3>${table()}
      <div class="lb-card"><b>توقّعتَ: ${PRED[S.pred]}</b><span>${right ? "توقّعك صحيح: أضاء المصباح عندما أغلقت المفتاح." : "التجربة بيّنت شيئًا آخر: عند إغلاق المفتاح أضاء المصباح وبقي مضيئًا. هكذا يتعلّم العلماء من التجربة."}</span></div>
      <div class="lb-card"><b>ماذا نستنتج؟</b><ul class="dots" style="margin:0"><li>المصباح يضيء عندما يكون المسار مغلقًا.</li><li>كلما زاد عدد البطاريات زادت الإضاءة.</li><li>المعادن توصّل الكهرباء، والخشب الجاف والبلاستيك لا يوصّلانها.</li></ul></div>
      <button type="button" class="lb-btn" id="lbQ">أجب عن ٣ أسئلة</button><button type="button" class="lb-btn ln" id="lbB">ارجع إلى التجربة</button>`);
    $id("lbQ").onclick = () => go(3); $id("lbB").onclick = () => go(1);
  }
  function endHtml() {
    const s = S.qs.filter(q => q.o[q.pick] === q.a).length, map = LESSON.circuit;
    const l = live(S.from) || (map[myG()] || []).map(live).find(Boolean);
    const all = l ? "" : `<div class="lb-card"><b>دروس الدائرة الكهربائية</b>${Object.keys(map).map(g => { const x = map[g].map(live).find(Boolean); return x ? `<a class="lb-btn ln" href="#/lesson/${esc(x.id)}">${esc(gradeOf(x.grade).name)}</a>` : ""; }).join("")}</div>`;
    return `<h3>نتيجتك: ${ar(s)} من ${ar(S.qs.length)}</h3>${S.reward}${WARN}${l ? `<a class="lb-btn" href="#/lesson/${esc(l.id)}">افتح درس «${esc(l.title)}»</a>` : all}<button type="button" class="lb-btn ln" id="lbRe">أعد التجربة من البداية</button>`;
  }
  function answer() {
    shell(S.qs.map((q, i) => `<div class="lb-card" data-q="${i}"></div>`).join("") + `<div class="lb" id="lbEnd" style="padding:0" aria-live="polite"></div>`);
    const paintQ = i => {
      const q = S.qs[i], box = view.querySelector(`[data-q="${i}"]`), d = q.pick >= 0, ok = d && q.o[q.pick] === q.a;
      box.innerHTML = `<h3>${ar(i + 1)}. ${q.q}</h3><div class="lb-ops">${q.o.map((t, j) => `<button type="button" class="lb-op${d && t === q.a ? " ok" : d && j === q.pick ? " bad" : ""}" data-o="${j}"${d ? " disabled" : ""}>${t}${d && t === q.a ? " ✓" : d && j === q.pick ? " ✗" : ""}</button>`).join("")}</div>${d ? `<p class="lb-why ${ok ? "ok" : "bad"}" role="status">${ok ? "إجابة صحيحة. " : "ليست الإجابة الصحيحة. "}${q.w}</p>` : ""}`;
      box.querySelectorAll("[data-o]").forEach(b => b.onclick = () => {
        if (q.pick >= 0) return;
        q.pick = +b.dataset.o; q.o[q.pick] === q.a ? SFX.ok() : SFX.bad(); paintQ(i);
        if (S.qs.every(x => x.pick >= 0)) finish();
      });
    };
    const end = () => { $id("lbEnd").innerHTML = endHtml(); $id("lbRe").onclick = () => { S = fresh(S.from); circuit(); window.scrollTo(0, 0); }; };
    const finish = () => {
      if (!S.done) {
        S.done = true;
        const score = S.qs.filter(q => q.o[q.pick] === q.a).length, l = live(S.from), g = l ? l.grade : PREF.load().grade;
        try { S.reward = rewardHtml(PG.award({ key: "lab:circuit:", score, total: S.qs.length, title: "تجربة الدائرة الكهربائية", grade: g ? gradeOf(g).name : "", subject: "المختبر", level: "تجربة" })); } catch (e) { S.reward = ""; }
      }
      end();
    };
    S.qs.forEach((q, i) => paintQ(i));
    if (S.done) end();
  }

  window.LAB = {
    route(p, a, b) {
      if (p !== "lab") return false;
      if (a !== "circuit") { labHome(); return true; }
      if (!S) S = fresh(b); else if (b) S.from = b;
      circuit(); return true;
    },
    /* زر «جرّب في المختبر» في صفحة الدرس */
    link(id) {
      const m = LESSON.circuit;
      if (!Object.keys(m).some(g => m[g].indexOf(id) >= 0)) return "";
      return `<a class="lb-link" href="#/lab/circuit/${esc(id)}">${sv("flask")}<span><b>جرّب في المختبر</b>تجربة الدائرة الكهربائية</span><span class="chev" style="flex:none">‹</span></a>`;
    }
  };
})();
