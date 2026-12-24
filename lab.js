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
.lb-mt{width:150px;height:15px;border-radius:9px;background:var(--line);overflow:hidden}.lb-mt i{display:block;height:100%;background:#ffb02e;transition:width .3s}
.lb-tray{display:grid;grid-template-columns:repeat(5,1fr);gap:7px}
.lb-pc{min-height:76px;background:var(--surface);border:2px solid var(--line);border-radius:14px;padding:6px 2px 4px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;font-size:.92rem;line-height:1.3;cursor:grab}
.lb-pc svg{width:100%;max-width:62px;height:40px}
.lb-pc[aria-pressed="true"]{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent);font-weight:700}
.lb-two{user-select:none;-webkit-user-select:none}
.lb-pc,.lb-bx [data-pull],#lbSwHit{touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.lb-bx [data-pull]{cursor:grab}#lbSwHit{cursor:pointer}.lb-bx [data-k]:focus:not(:focus-visible){outline:none}
.lb-gh{position:fixed;left:0;top:0;z-index:60;width:92px;height:60px;margin:-46px 0 0 -46px;pointer-events:none;filter:drop-shadow(0 6px 8px rgba(20,33,61,.35))}
.lb-gh svg{width:100%;height:100%}
.lb-slot{fill:#eef3ff;stroke:#2457d6;stroke-width:2.5;stroke-dasharray:6 5}
.lb-zone{fill:none;stroke:none}.lb-bx.drag-bat .lb-zone[data-z="bat"],.lb-bx.drag-mat .lb-zone[data-z="mat"]{stroke:#2457d6;stroke-width:2.5;stroke-dasharray:6 5}
.lb-bx.drag-bat.near .lb-zone[data-z="bat"],.lb-bx.drag-mat.near .lb-zone[data-z="mat"]{fill:rgba(27,127,75,.18);stroke:#1b7f4b}
@media (prefers-reduced-motion:no-preference){.lb-slot{animation:lbp 1.4s ease-in-out infinite}@keyframes lbp{50%{stroke-opacity:.35}}}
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
  const fresh = from => ({ step: 0, from: from || "", pred: -1, on: false, n: 0, mat: "", rows: [], done: false, reward: "",
    qs: BANK.map(p => { const q = p[Math.floor(Math.random() * p.length)]; return { q: q.q, w: q.w, a: q.o[0], o: mix(q.o), pick: -1 }; }) });
  const matOf = id => MATS.find(m => m.id === id);
  const whole = r => r.n > 0 && !!r.mat;
  const lit = r => r.on && whole(r) && !!matOf(r.mat).ok;
  const power = r => lit(r) ? r.n / MAX : 0;
  const lightTxt = r => !lit(r) ? "مطفأ" : r.n === 1 ? "يضيء" : r.n === 2 ? "يضيء أكثر" : "يضيء بقوة";
  const goals = () => { const R = S.rows, L = R.filter(lit); return [
    ["ركّب الدائرة وأغلق المفتاح حتى يضيء المصباح، ثم سجّل.", L.length > 0],
    ["أضف بطارية أخرى والمصباح مضيء، ثم سجّل.", new Set(L.map(r => r.n)).size > 1],
    ["ضع مادة لا توصّل الكهرباء والمفتاح مغلق، ثم سجّل.", R.some(r => r.on && !matOf(r.mat).ok)]]; };

  const block = c => `<rect x="-11" y="-30" width="22" height="60" rx="5" fill="${c}" stroke="#14213d" stroke-width="3"/>`;
  function draw(r) {
    const on = lit(r), m = matOf(r.mat), xs = { 0: [], 1: [160], 2: [125, 195], 3: [92, 160, 228] }[r.n];
    const still = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
    // اتجاه التيار الاصطلاحي: من القطب الموجب إلى السالب عبر الدائرة
    const path = "M252 205H285V62H35V205H65", N = 10, dur = { 1: 9, 2: 6, 3: 4 }[r.n];
    const pts = !on ? "" : still ? [[285, 85], [285, 185], [235, 62], [75, 62], [35, 85], [35, 185]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="6"/>`).join("")
      : Array.from({ length: N }, (_, i) => `<circle r="6"><animateMotion dur="${dur}s" begin="${(-i * dur / N).toFixed(2)}s" repeatCount="indefinite" path="${path}"/></circle>`).join("");
    const txt = (x, y, a, t, c) => `<text x="${x}" y="${y}" font-size="17" font-weight="700" fill="${c || "#14213d"}" text-anchor="${a}" font-family="Tajawal,sans-serif">${t}</text>`;
    return `<svg viewBox="0 -40 320 280" role="group" aria-label="دائرة كهربائية: ${["لا توجد بطارية", "بطارية واحدة", "بطاريتان", "ثلاث بطاريات"][r.n]}، المفتاح ${r.on ? "مغلق" : "مفتوح"}، ${m ? "المادة " + m.t : "مكان المادة فارغ"}، المصباح ${lightTxt(r)}">
      <path d="M35 108V62H285V112M285 158V205H${r.n ? 160 : 216}M${r.n ? 160 : 104} 205H35V160" fill="none" stroke="#c4384a" stroke-width="6" stroke-linejoin="round"/>
      <g fill="#ffb02e" stroke="#8a5a00" stroke-width="1.5">${pts}</g>
      ${bulb(160, 56, power(r), 1.05)}
      <rect class="lb-zone" data-z="mat" x="8" y="94" width="54" height="80" rx="12"/><rect class="lb-zone" data-z="bat" x="52" y="180" width="216" height="50" rx="12"/>
      ${m ? `<g data-pull="mat" data-k="mat" role="button" tabindex="0" aria-label="أزل ${m.t}"><rect x="0" y="92" width="64" height="84" fill="transparent"/><g transform="translate(35 134)">${block(m.c)}</g></g>${txt(56, 140, "end", m.t)}` : `<rect class="lb-slot" x="20" y="104" width="30" height="60" rx="6"/>${txt(58, 140, "end", "ضع مادة", "#2457d6")}`}
      ${r.n ? xs.map((x, i) => `<g data-pull="bat" data-k="bat${i}" role="button" tabindex="0" aria-label="أزل بطارية"><rect x="${x - 34}" y="182" width="68" height="46" fill="transparent"/>${cell(x, 205)}</g>`).join("") : `<rect class="lb-slot" x="104" y="187" width="112" height="36" rx="6"/>${txt(160, 211, "middle", "ضع بطارية", "#2457d6")}`}
      <g id="lbSwHit" data-k="sw" role="switch" tabindex="0" aria-checked="${r.on}" aria-label="المفتاح"><rect x="214" y="92" width="106" height="86" fill="transparent"/><path d="M285 112L${r.on ? "285 158" : "312 150"}" stroke="#14213d" stroke-width="8" stroke-linecap="round"/><circle cx="285" cy="112" r="8" fill="#fff" stroke="#14213d" stroke-width="4"/><circle cx="285" cy="158" r="8" fill="#fff" stroke="#14213d" stroke-width="4"/>${txt(268, 140, "start", "المفتاح")}</g></svg>`;
  }
  const say = r => !r.n && !r.mat ? "الدائرة ناقصة. اسحب بطارية وقطعة نحاس من الصندوق، وضعهما في مكانيهما."
    : !r.n ? "لا توجد بطارية، فلا يمر تيار. اسحب بطارية إلى مكانها."
    : !r.mat ? "في المسار فراغ، فلا يمر التيار. اسحب مادة وضعها في الفراغ."
    : !r.on ? "المفتاح مفتوح، ففي المسار فراغ، والتيار لا يمر. اضغط على المفتاح لتغلقه."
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
    shell(`<div class="lb-two"><div><div class="lb-bx" style="pointer-events:none" inert>${draw({ on: false, n: 1, mat: "cu" })}</div></div><div><h3>ماذا يحدث للمصباح إذا أغلقنا المفتاح؟</h3>
      <div class="lb-ops">${PRED.map((t, i) => `<button type="button" class="lb-op${S.pred === i ? " sel" : ""}" aria-pressed="${S.pred === i}" data-p="${i}">${t}</button>`).join("")}</div>
      <button type="button" class="lb-btn" id="lbGo"${S.pred < 0 ? " disabled" : ""}>جرّب بنفسك</button></div></div>`);
    view.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { S.pred = +b.dataset.p; view.querySelectorAll("[data-p]").forEach(x => { x.classList.toggle("sel", x === b); x.setAttribute("aria-pressed", x === b); }); $id("lbGo").disabled = false; });
    $id("lbGo").onclick = () => go(1);
  }
  const PIECE = k => k === "bat" ? `<svg viewBox="-38 -20 76 40" aria-hidden="true">${cell(0, 0)}</svg>` : `<svg viewBox="-38 -20 76 40" aria-hidden="true"><g transform="rotate(90)">${block(matOf(k).c)}</g></svg>`;
  let drag = null;                               // القطعة التي يسحبها الطالب الآن
  function tryIt() {
    shell(`<div class="lb-two"><div><div class="lb-bx" id="lbBx"></div>
      <div class="lb-tray" role="group" aria-label="صندوق الأدوات: اسحب القطعة إلى الدائرة أو اضغط عليها">${[{ id: "bat", t: "بطارية" }].concat(MATS).map(m => `<button type="button" class="lb-pc" data-pc="${m.id}">${PIECE(m.id)}<span>${m.t}</span></button>`).join("")}</div>
      <div class="lb-say" id="lbSay" aria-live="polite"></div>
      <button type="button" class="lb-btn ln" id="lbRec">سجّل هذه النتيجة</button></div><div>
      <div class="lb-row"><span>شدة الإضاءة</span><div class="lb-mt" aria-hidden="true"><i id="lbMt"></i></div></div>
      <h3>المطلوب منك</h3><ul class="lb-ms" id="lbMs"></ul>
      <button type="button" class="lb-btn" id="lbNx">اعرض جدول نتائجي</button></div></div>`);
    const box = $id("lbBx");
    const paint = () => {
      const f = document.activeElement, k = f && box.contains(f) && f.matches(":focus-visible") ? f.dataset.k : "";
      box.innerHTML = draw(S); box.classList.toggle("lit", lit(S));
      if (k) { const e = box.querySelector(`[data-k="${k}"]`) || $id("lbSwHit"); e.focus({ preventScroll: true }); }
      $id("lbSay").textContent = say(S);
      $id("lbMt").style.width = Math.round(power(S) * 100) + "%";
      view.querySelectorAll("[data-pc]").forEach(b => { if (b.dataset.pc !== "bat") b.setAttribute("aria-pressed", b.dataset.pc === S.mat); });
      const G = goals(); $id("lbMs").innerHTML = G.map(g => `<li class="${g[1] ? "dn" : ""}">${g[0]}</li>`).join("");
      $id("lbNx").disabled = !G.every(g => g[1]);
    };
    const act = f => { const was = lit(S); f(); if (!was && lit(S)) { SFX.ok(); vib(20); } paint(); };
    const flip = () => act(() => { S.on = !S.on; });
    const put = k => { if (k === "bat" && S.n >= MAX) { toast("يكفي " + ar(MAX) + " بطاريات لهذا المصباح"); return; } vib(10); act(() => { if (k === "bat") S.n++; else S.mat = k; }); };
    const pull = k => act(() => { if (k === "bat") S.n = Math.max(0, S.n - 1); else S.mat = ""; });
    /* السحب بالإصبع أو الفأرة: k القطعة، src عنصر داخل الدائرة إن كانت القطعة مركّبة */
    const near = e => { const z = box.querySelector(`.lb-zone[data-z="${drag.k === "bat" ? "bat" : "mat"}"]`).getBoundingClientRect(), m = 34;
      return e.clientX > z.left - m && e.clientX < z.right + m && e.clientY > z.top - m && e.clientY < z.bottom + m; };
    const move = e => {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.gh) {
        if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
        const g = document.createElement("div"); g.className = "lb-gh"; g.innerHTML = PIECE(drag.k); document.body.appendChild(g); drag.gh = g;
        if (drag.src) drag.src.style.opacity = ".25";
        box.classList.add(drag.k === "bat" ? "drag-bat" : "drag-mat");
      }
      // القطعة أعلى الإصبع قليلًا حتى لا يخفيها
      drag.gh.style.transform = `translate(${e.clientX}px,${e.clientY - (e.pointerType === "touch" ? 22 : 0)}px)`;
      box.classList.toggle("near", near(e));
    };
    const stop = e => {
      if (!drag || e.pointerId !== drag.id) return;
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", stop); window.removeEventListener("pointercancel", stop);
      const d = drag, moved = !!d.gh, on = moved && box.isConnected && near(e); drag = null;
      if (moved) d.gh.remove();
      if (!box.isConnected) return;
      box.classList.remove("drag-bat", "drag-mat", "near"); if (d.src) d.src.style.opacity = "";
      last = Date.now();
      if (e.type === "pointercancel") return;
      if (!d.src) { if (on || !moved) put(d.k); }
      else if (!on) pull(d.k);
    };
    let last = 0;
    const start = (e, k, src) => {
      if (drag || !e.isPrimary || e.button > 0) return;
      drag = { k, src, id: e.pointerId, x: e.clientX, y: e.clientY, gh: null };
      window.addEventListener("pointermove", move); window.addEventListener("pointerup", stop); window.addEventListener("pointercancel", stop);
    };
    view.querySelectorAll("[data-pc]").forEach(b => {
      b.onpointerdown = e => start(e, b.dataset.pc, null);
      b.onclick = () => { if (Date.now() - last > 500) put(b.dataset.pc); };      // لوحة المفاتيح وقارئ الشاشة
    });
    // المفتاح يستجيب للمسة نفسها: بعض المتصفحات تهمل «click» إذا جاءت مباشرة بعد سحب
    // يمنع تمرير الصفحة وتكبيرها عند لمس قطعة داخل الرسم (touch-action لا يكفي داخل SVG في كل المتصفحات)
    box.addEventListener("touchstart", e => { if (e.target.closest("[data-k]") && e.cancelable) e.preventDefault(); }, { passive: false });
    let sw = null;
    box.onpointerup = e => { const d = sw; sw = null; if (d && d.id === e.pointerId && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 14) { last = Date.now(); flip(); } };
    box.onpointerdown = e => { sw = e.isPrimary && !(e.button > 0) && e.target.closest("#lbSwHit") ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null; const p = e.target.closest("[data-pull]"); if (p) start(e, p.dataset.pull === "bat" ? "bat" : S.mat, p); };
    box.onclick = e => { if (Date.now() - last <= 500) return; if (e.target.closest("#lbSwHit")) flip(); else { const p = e.target.closest("[data-pull]"); if (p) pull(p.dataset.pull); } };
    box.onkeydown = e => { if (e.key !== "Enter" && e.key !== " ") return; const p = e.target.closest("[data-k]"); if (!p) return; e.preventDefault(); if (p.id === "lbSwHit") flip(); else pull(p.dataset.pull); };
    $id("lbRec").onclick = () => {
      if (!whole(S)) { toast("أكمل تركيب الدائرة أولًا"); return; }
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
