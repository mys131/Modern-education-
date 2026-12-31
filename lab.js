/* المختبر: محرّك التجارب التفاعلية (#/lab و #/lab/<id>[/<lesson id>]).
   قائمة التجارب ودروسها في lab-list.js، وكل تجربة في ملفها lab/<id>.js (تسجّل نفسها بـ LAB.add).
   يعتمد على دوال index.html العامة وقت الاستدعاء فقط (view, barHtml, esc, ar, byId, OFF, PREF, PG, SFX, rewardHtml…).
   ملف التجربة: p التوقّع، s الحالة، draw الرسم (320×240)، tray وzones وdrop وpull للسحب والإفلات،
   free وat للتحريك الحر، tap للضغط، ctl للتحكم، tick للحركة، say وcols وrow وgoals وlearn وbank للنتائج والأسئلة. */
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
.lb-chips{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;max-width:560px}
.lb-chips button{min-height:44px;border:2px solid var(--line);background:var(--surface);border-radius:99px;padding:4px 2px;font-weight:700}
.lb-chips .on{background:var(--btn);border-color:var(--btn);color:#fff}
.lb-gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
.lb-cd{background:var(--surface);border:2px solid var(--line);border-radius:18px;padding:14px 10px;position:relative;display:flex;flex-direction:column;align-items:center;text-align:center}
.lb-cd i{width:104px;background:#f4f7ff;border-radius:14px;padding:6px 10px}
.lb-cd b{font-family:var(--f-display);line-height:1.5;margin-top:6px}.lb-cd small{color:var(--muted);line-height:1.5}
.lb-cd .dn{position:absolute;top:8px;inset-inline-start:8px;width:26px;height:26px;border-radius:50%;background:#1b7f4b;color:#fff;display:grid;place-items:center;font-size:.85rem;font-weight:700}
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
.lb-tray{display:grid;grid-template-columns:repeat(var(--n,5),1fr);gap:7px}
.lb-pc{min-height:76px;background:var(--surface);border:2px solid var(--line);border-radius:14px;padding:6px 2px 4px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;font-size:.92rem;line-height:1.3;cursor:grab}
.lb-pc svg{width:100%;max-width:62px;height:40px}
.lb-pc[aria-pressed="true"]{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent);font-weight:700}
.lb-two{user-select:none;-webkit-user-select:none}
.lb-pc{touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.lb-pc.tx{min-height:50px;justify-content:center;font-weight:700}
.lb-pc.used{opacity:.3}.lb-pc.pick{border-color:#ffb02e;box-shadow:inset 0 0 0 2px #ffb02e}
.lb-bx{position:relative}.lb-bx svg.art{display:block;pointer-events:none}.lb-hit{position:absolute;inset:0;-webkit-touch-callout:none}
.lb-gh{position:fixed;left:0;top:0;z-index:60;width:92px;height:60px;margin:-46px 0 0 -46px;pointer-events:none;filter:drop-shadow(0 6px 8px rgba(20,33,61,.35))}
.lb-gh svg{width:100%;height:100%}
.lb-tag{display:block;text-align:center;background:#2457d6;color:#fff;border-radius:12px;padding:8px 6px;line-height:1.4}
.lb-z{fill:transparent;stroke:none}.dragging .lb-z{stroke:#2457d6;stroke-width:2;stroke-dasharray:6 5}.dragging .lb-z.near{fill:rgba(27,127,75,.18);stroke:#1b7f4b}
.lb-slot{fill:#eef3ff;stroke:#2457d6;stroke-width:2.2;stroke-dasharray:6 5}
.lb-bx [tabindex]:focus:not(:focus-visible){outline:none}
.lb-ctl{display:flex;flex-direction:column;gap:4px;font-weight:700}.lb-ctl label{display:flex;justify-content:space-between}.lb-ctl input{width:100%;height:36px;accent-color:#2457d6;margin:0}
.lb [data-w][hidden],.lb-pc[hidden]{display:none}
.lb-seg{display:flex;gap:7px;flex-wrap:wrap}.lb-seg button{flex:1;min-width:64px;min-height:46px;background:var(--surface);border:2px solid var(--line);border-radius:13px;padding:4px 6px;line-height:1.35}
.lb-seg [aria-pressed="true"]{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent);font-weight:700}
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
@media (min-width:760px){#lbBx{position:sticky;top:64px;z-index:3;box-shadow:0 0 0 8px var(--paper)}#lbBx svg{max-height:46vh}}
@media (max-width:759px){.lb-two>div{display:contents}#lbBx{position:sticky;top:64px;z-index:3;box-shadow:0 0 0 8px var(--paper)}#lbBx svg{max-height:36vh}}
.lb-link{display:flex;align-items:center;gap:12px;background:#14213d;color:#fff;border-radius:18px;padding:12px 16px;box-shadow:inset 0 0 0 1.5px var(--line)}
.lb-link svg.g{width:28px;height:28px;color:#ffb02e}.lb-link span{flex:1;line-height:1.5}.lb-link b{display:block;font-family:var(--f-display)}`;
  const st = document.createElement("style"); st.id = "lab-css"; st.textContent = CSS; document.head.appendChild(st);

  /* ---------- قائمة التجارب (lab-list.js) ---------- */
  const LIST = window.LABLIST || [], V = window.LABVER || 1;
  const EXP = {}, ST = {}, WAIT = {};
  const meta = id => LIST.find(e => e.id === id);
  const doneOf = id => !!PG.d.best["lab:" + id + ":"];
  const live = id => { const l = byId(id); return l && l.title && !OFF.any(l) ? l : null; };
  const started = id => ST[id] && ST[id].step > 0;
  let filter = "all";
  const $id = id => document.getElementById(id);

  function labHome() {
    document.title = "المختبر · " + SITE.name;
    Object.keys(ST).forEach(k => { if (ST[k].done) delete ST[k]; else ST[k].from = ""; });
    const show = LIST.filter(e => filter === "all" || e.k.split(" ").indexOf(filter) >= 0);
    const top = show.find(e => started(e.id)) || show.find(e => !doneOf(e.id)) || show[0];
    const chips = [["all", "الكل"], ["sci", "علوم"], ["bio", "أحياء"], ["phy", "فيزياء"], ["chem", "كيمياء"]];
    view.innerHTML = barHtml("المختبر") + `<div class="page lb">
      <div class="lb-chips" role="group" aria-label="اختر نوع التجارب">${chips.map(c => `<button type="button" data-f="${c[0]}" class="${c[0] === filter ? "on" : ""}" aria-pressed="${c[0] === filter}">${c[1]}</button>`).join("")}</div>
      ${top ? `<a class="lb-hero" href="#/lab/${top.id}"><i>${top.pic}</i><span><b>${top.t}</b><span class="go">${started(top.id) ? "أكمل التجربة" : "ابدأ التجربة"}</span></span></a>` : `<div class="empty">تجارب هذه المادة قريبًا. اختر «الكل» لترى بقية التجارب.</div>`}
      ${show.length > 1 ? `<h3>كل التجارب (${ar(show.length)})</h3><div class="lb-gr">${show.filter(e => e !== top).map(e => `<a class="lb-cd" href="#/lab/${e.id}">${doneOf(e.id) ? `<span class="dn" title="أكملتها">✓</span>` : ""}<i>${e.pic}</i><b>${e.t}</b></a>`).join("")}</div>` : ""}
      <button type="button" class="lb-btn ln" id="lbIn">شاهد دخول المختبر</button></div>`;
    $id("lbIn").onclick = () => enter(true);
    view.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { filter = b.dataset.f; labHome(); UI.navMount("home"); });
  }

  /* ---------- دخول المختبر (lab/enter.js): مرة في اليوم عند فتح القائمة، ومتى شاء الطالب من الزر ---------- */
  const day = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
  function enter(force) {
    if (!force) {
      try { if (localStorage.getItem("mp_labin") === day()) return; } catch (e) { return; }
      if (matchMedia("(prefers-reduced-motion:reduce)").matches || (navigator.connection && navigator.connection.saveData) || navigator.onLine === false) return;
      if (window.mpConsentState && mpConsentState() === "ask") return;      // نافذة الموافقة ظاهرة الآن
    }
    const h = location.hash, bad = () => { if (force) toast("تعذّر التحميل. تحقّق من اتصالك بالإنترنت."); };
    const run = () => { if (location.hash === h) LABENTER(ok => { if (!ok) return bad(); try { localStorage.setItem("mp_labin", day()); } catch (e) {} }); };
    if (window.LABENTER) return run();
    const e = document.createElement("script"); e.src = "lab/enter.js?v=1"; e.onload = run; e.onerror = () => { e.remove(); bad(); }; document.head.appendChild(e);
  }

  /* ---------- أدوات الرسم المتاحة لكل تجربة ---------- */
  const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const INK = "#14213d";
  const H = {
    INK, mix,
    lim: (v, a, b) => Math.max(a, Math.min(b, v)),
    // نص داخل الرسم: s الحجم، a المحاذاة (middle / start = يبدأ من اليمين / end)، c اللون
    T: (x, y, t, o) => { o = o || {}; return `<text x="${x}" y="${y}" font-size="${o.s || 14}" font-weight="${o.w || 700}" fill="${o.c || INK}" text-anchor="${o.a || "middle"}">${t}</text>`; },
    R: (x, y, w, h, f, o) => { o = o || {}; return `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${o.r || 0}" fill="${f}"${o.k === 0 ? "" : ` stroke="${o.k || INK}" stroke-width="${o.w || 2.5}"`}${o.x || ""}/>`; },
    C: (x, y, r, f, o) => { o = o || {}; return `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${o.k === 0 ? "" : ` stroke="${o.k || INK}" stroke-width="${o.w || 2.5}"`}${o.x || ""}/>`; },
    L: (d, c, w, o) => `<path d="${d}" fill="none" stroke="${c || INK}" stroke-width="${w || 3}" stroke-linecap="round" stroke-linejoin="round"${o || ""}/>`,
    P: (d, f, o) => { o = o || {}; return `<path d="${d}" fill="${f}"${o.k === 0 ? "" : ` stroke="${o.k || INK}" stroke-width="${o.w || 2.5}"`} stroke-linejoin="round"${o.x || ""}/>`; },
    G: (x, y, s, extra) => `<g transform="translate(${x} ${y})${extra ? " " + extra : ""}">${s}</g>`,
    // سهم من نقطة إلى نقطة
    A: (x1, y1, x2, y2, c, w) => { const a = Math.atan2(y2 - y1, x2 - x1), n = Math.hypot(x2 - x1, y2 - y1), h = 6 + (w || 4); if (n < 3) return ""; const bx = x2 - h * Math.cos(a), by = y2 - h * Math.sin(a), q = h * .62; return `<path d="M${x1} ${y1}L${bx} ${by}" stroke="${c}" stroke-width="${w || 4}" stroke-linecap="round"/><path d="M${x2} ${y2}L${bx - q * Math.sin(a)} ${by + q * Math.cos(a)}L${bx + q * Math.sin(a)} ${by - q * Math.cos(a)}z" fill="${c}"/>`; },
    // عنصر يتحرك بالإصبع (free) أو يُضغط (tap) أو يُسحب إلى مكان آخر (pull)
    free: (n, l, s) => `<g data-free="${n}" data-k="f-${n}" tabindex="0" role="slider" aria-label="${l}">${s}</g>`,
    tap: (n, l, s) => `<g data-tap="${n}" data-k="t-${n}" tabindex="0" role="button" aria-label="${l}">${s}</g>`,
    pull: (id, slot, l, s) => `<g data-pull="${id}" data-slot="${slot}" data-k="p-${slot}" tabindex="0" role="button" aria-label="أزل ${l}">${s}</g>`,
    slot: (x, y, w, h, t) => `<rect class="lb-slot" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>${t ? `<text x="${x + w / 2}" y="${y + h / 2 + 5}" font-size="13" font-weight="700" fill="#2457d6" text-anchor="middle">${t}</text>` : ""}`
  };
  // عدد مع وحدته: يبقى الترتيب صحيحًا داخل النص العربي
  const digits = x => x.en ? String : ar;
  const unit = x => (n, u) => "\u2066" + digits(x)(n) + (u ? "\u00a0" + u : "") + "\u2069";

  /* ---------- مسار التجربة: توقّع، جرّب، سجّل، أجب ---------- */
  const fresh = (x, from) => ({ step: 0, from: from || "", pred: -1, s: x.s(), rows: [], done: false, reward: "", qs: x.bank.map(q => ({ q: q[0], a: q[1][0], w: q[2], o: mix(q[1]), pick: -1 })), po: mix(x.p.o) });
  let cur = null, X = null, S = null;            // التجربة المفتوحة الآن
  // العدد مع وحدته في عزل اتجاه (6 cm لا تنقلب)، ثم الأرقام العربية ما عدا تجارب الفيزياء والكيمياء
  const NU = /[A-Z][A-Za-z₀-₉]*[¹²³]?[⁺⁻]|[≈−-]?\d+(?:\.\d+)?(?:\s?(?:mol\/dm³|N\/cm²|N\sm|g\/cm³|°C|cm[²³]?|mm|m\/s|min|ml|kg|g|Hz|J|N|s|m|°|%))(?![A-Za-z])/g;
  const D = t => { t = String(t).replace(NU, "\u2066$&\u2069"); return X.en ? t : t.replace(/\d/g, d => ar(d)); };
  const steps = k => `<ol class="lb-stp" aria-label="خطوات التجربة">${["توقّع", "جرّب", "سجّل", "أجب"].map((t, i) => `<li class="${i === k ? "on" : i < k ? "dn" : ""}"${i === k ? ' aria-current="step"' : ""}>${t}</li>`).join("")}</ol>`;
  const shell = h => { view.innerHTML = barHtml(cur.t) + `<div class="page lb">${steps(S.step)}${h}</div>`; };
  const go = k => { S.step = k; stage(); window.scrollTo(0, 0); };
  const art = s => `<svg class="art" viewBox="0 0 320 240" direction="rtl" font-family="Tajawal,sans-serif" role="group" aria-label="${cur.t}">${X.draw(s, X.h)}</svg>`;
  function stage() { document.title = cur.t + " · المختبر · " + SITE.name; [predict, tryIt, record, answer][S.step](); }

  function predict() {
    const p = X.p;
    shell(`<div class="lb-two"><div><div class="lb-bx" inert>${art(p.s ? p.s(X.s()) : X.s())}</div></div><div><h3>${D(p.q)}</h3>
      <div class="lb-ops">${S.po.map((t, i) => `<button type="button" class="lb-op${S.pred === i ? " sel" : ""}" aria-pressed="${S.pred === i}" data-p="${i}">${D(t)}</button>`).join("")}</div>
      <button type="button" class="lb-btn" id="lbGo"${S.pred < 0 ? " disabled" : ""}>جرّب بنفسك</button></div></div>`);
    view.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { S.pred = +b.dataset.p; view.querySelectorAll("[data-p]").forEach(x => { x.classList.toggle("sel", x === b); x.setAttribute("aria-pressed", x === b); }); $id("lbGo").disabled = false; });
    $id("lbGo").onclick = () => go(1);
  }

  let drag = null;                               // ما يسحبه الطالب الآن
  function tryIt() {
    const x = X, me = S, s = me.s, tray = x.tray || [], ctl = x.ctl || [];
    const zones = () => (x.zones ? x.zones(s) : {});
    const ctlHtml = (c, i) => c.o ? `<div><div style="font-weight:700;margin-bottom:6px">${D(c.t)}</div><div class="lb-seg" role="group" aria-label="${c.t}">${c.o.map((o, j) => `<button type="button" data-c="${i}" data-j="${j}">${D(o[1])}</button>`).join("")}</div></div>`
      : c.b ? `<button type="button" class="lb-btn${/^(أعد|أزل|فرّغ|ابدأ من جديد)/.test(c.b) ? " ln" : ""}" data-b="${i}">${D(c.b)}</button>`
      : `<div class="lb-ctl"><label for="lbC${i}"><span>${c.t}</span><span id="lbV${i}"></span></label><input type="range" id="lbC${i}" data-r="${i}" min="${c.min}" max="${c.max}" step="${c.step || 1}"></div>`;
    shell(`<div class="lb-two"><div><div class="lb-bx" id="lbBx"><div id="lbArt"></div><div class="lb-hit" id="lbHit"></div></div>
      ${tray.length ? `<div class="lb-tray" style="--n:${tray.length <= 5 ? tray.length : tray.length <= 8 ? 4 : 5}" role="group" aria-label="صندوق الأدوات: اسحب القطعة إلى مكانها أو اضغط عليها">${tray.map(m => `<button type="button" class="lb-pc${m.g ? "" : " tx"}" data-pc="${m.id}">${m.g ? `<svg viewBox="-38 -20 76 40" direction="rtl" font-family="Tajawal,sans-serif" aria-hidden="true">${m.g}</svg>` : ""}<span>${D(m.t)}</span></button>`).join("")}</div>` : ""}
      ${ctl.map((c, i) => `<div data-w="${i}">${ctlHtml(c, i)}</div>`).join("")}
      <div class="lb-say" id="lbSay" aria-live="polite"></div>
      ${x.auto ? "" : `<button type="button" class="lb-btn ln" id="lbRec">سجّل هذه النتيجة</button>`}</div><div>
      <h3>المطلوب منك</h3><ul class="lb-ms" id="lbMs"></ul>
      <button type="button" class="lb-btn" id="lbNx">اعرض جدول نتائجي</button></div></div>`);
    const box = $id("lbBx"), artEl = $id("lbArt"), hit = $id("lbHit");
    let said = null, picked = "";
    const T0 = {}; tray.forEach(m => { T0[m.id] = m; });
    const paintArt = () => {
      const f = document.activeElement, k = f && artEl.contains(f) && f.matches(":focus-visible") ? f.dataset.k : "";
      const z = zones();
      artEl.innerHTML = art(s).replace("</svg>", Object.keys(z).map(n => `<rect class="lb-z${drag && drag.z === n ? " near" : ""}" data-z="${n}" x="${z[n][0]}" y="${z[n][1]}" width="${z[n][2]}" height="${z[n][3]}" rx="10"/>`).join("") + "</svg>");
      if (k) { const e = artEl.querySelector(`[data-k="${k}"]`) || artEl.querySelector("[data-k]"); if (e) e.focus({ preventScroll: true }); }
    };
    const paintUI = () => {
      const t = D(x.say(s)); if (t !== said) { said = t; $id("lbSay").textContent = t; }
      view.querySelectorAll("[data-pc]").forEach(b => { const id = b.dataset.pc; if (x.sel) b.setAttribute("aria-pressed", !!x.sel(s, id)); const u = !!(x.used && x.used(s, id)); if (T0[id].show) { b.hidden = !T0[id].show(s); if (b.hidden && picked === id) picked = ""; } b.classList.toggle("used", u); b.setAttribute("aria-disabled", u); b.classList.toggle("pick", picked === id); });
      ctl.forEach((c, i) => {
        if (c.show) view.querySelector(`[data-w="${i}"]`).hidden = !c.show(s);
        if (c.o) view.querySelectorAll(`[data-c="${i}"]`).forEach(b => b.setAttribute("aria-pressed", s[c.k] === c.o[+b.dataset.j][0]));
        else if (c.b) { const b = view.querySelector(`[data-b="${i}"]`); b.disabled = !!(c.off && c.off(s)); if (c.lab) b.textContent = D(c.lab(s)); }
        else { const r = $id("lbC" + i); if (+r.value !== s[c.k]) r.value = s[c.k]; $id("lbV" + i).textContent = c.f ? c.f(s[c.k], x.h) : D(s[c.k]); }
      });
    };
    const paintGoals = () => { const G = x.goals.map(g => [g[0], !!g[1](me.rows)]); $id("lbMs").innerHTML = G.map(g => `<li class="${g[1] ? "dn" : ""}">${D(g[0])}</li>`).join(""); $id("lbNx").disabled = !G.every(g => g[1]); return G.every(g => g[1]); };
    const paint = () => { paintArt(); paintUI(); loop(); };
    /* الحركة: tick يعمل ما دامت s.run صحيحة، أو دائمًا إذا كانت التجربة حيّة (live) */
    let raf = 0, last = 0;
    const loop = () => {
      if (raf || !x.tick || !(x.live || s.run)) return;
      last = 0;
      const f = now => {
        raf = 0;
        if (!box.isConnected) return;
        if (!last) last = now;
        const dt = Math.min(.05, (now - last) / 1000);
        if (dt >= .024 || !dt) { last = now; if (dt) { x.tick(s, dt); paintArt(); paintUI(); } }
        if (x.live || s.run) raf = requestAnimationFrame(f);
      };
      raf = requestAnimationFrame(f);
    };
    const act = m => { if (typeof m === "string" && m) toast(D(m)); paint(); };
    const put = (id, z) => { if (T0[id].show && !T0[id].show(s)) { picked = ""; return; } if (x.used && x.used(s, id)) { toast("استعملت هذه القطعة"); return; } vib(10); const m = x.drop(s, id, z); picked = ""; if (m && x.quiz) SFX.bad(); else if (x.quiz) SFX.ok(); act(m); if (x.auto) rec(); };
    const tapPiece = id => {
      if (x.quiz) { if (x.used && x.used(s, id)) return; picked = picked === id ? "" : id; paintUI(); if (picked) toast("اضغط الآن على المكان المناسب"); return; }
      const z = x.to ? x.to(s, id) : Object.keys(zones())[0]; if (z) put(id, z);
    };
    /* تحويل موضع الإصبع إلى إحداثيات الرسم */
    const pt = (X0, Y0) => { const m = artEl.firstChild.getScreenCTM(); return [(X0 - m.e) / m.a, (Y0 - m.f) / m.d]; };
    const zoneAt = (px, py, pad) => { const z = zones(); let best = null, bd = 1e9; Object.keys(z).forEach(n => { const q = z[n], dx = Math.max(q[0] - px, 0, px - q[0] - q[2]), dy = Math.max(q[1] - py, 0, py - q[1] - q[3]), d = Math.hypot(dx, dy) + Math.hypot(px - q[0] - q[2] / 2, py - q[1] - q[3] / 2) / 1000; if (d < bd) { bd = d; best = n; } }); return bd <= pad ? best : null; };
    const hitAt = (cx, cy) => { let best = null, bd = 1e9; artEl.querySelectorAll("[data-free],[data-tap],[data-pull]").forEach(e => { const r = e.getBoundingClientRect(), pad = Math.max(0, (40 - Math.min(r.width, r.height)) / 2) + 4; if (cx < r.left - pad || cx > r.right + pad || cy < r.top - pad || cy > r.bottom + pad) return; const d = Math.hypot(cx - r.left - r.width / 2, cy - r.top - r.height / 2); if (d < bd) { bd = d; best = e; } }); return best; };
    const pieceSvg = id => { const m = tray.find(t => t.id === id); return m && !m.g ? `<b class="lb-tag">${D(m.t)}</b>` : `<svg viewBox="-38 -20 76 40" direction="rtl" font-family="Tajawal,sans-serif">${m ? m.g : ""}</svg>`; };
    const move = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const far = Math.hypot(e.clientX - drag.x, e.clientY - drag.y) >= 8;
      if (drag.free) { if (!drag.on && !far && drag.tap) return; drag.on = true; const p = pt(e.clientX, e.clientY); x.free[drag.free](s, p[0] - drag.dx, p[1] - drag.dy); paint(); return; }
      if (!drag.piece) return;
      if (!drag.gh) {
        if (!far) return;
        const g = document.createElement("div"); g.className = "lb-gh"; g.innerHTML = pieceSvg(drag.piece); document.body.appendChild(g); drag.gh = g;
        box.classList.add("dragging");
        if (drag.slot != null) { const o = artEl.querySelector(`[data-slot="${drag.slot}"]`); if (o) o.style.opacity = ".25"; }
      }
      const up = e.pointerType === "touch" ? 22 : 0;
      drag.gh.style.transform = `translate(${e.clientX}px,${e.clientY - up}px)`;
      const p = pt(e.clientX, e.clientY - up / 2); drag.z = zoneAt(p[0], p[1], 26);
      artEl.querySelectorAll("[data-z]").forEach(z => z.classList.toggle("near", z.dataset.z === drag.z));
    };
    let lastUp = 0;
    const stop = e => {
      if (!drag || e.pointerId !== drag.id) return;
      ["pointermove", "pointerup", "pointercancel"].forEach((n, i) => window.removeEventListener(n, i ? stop : move));
      const d = drag; drag = null; if (d.gh) d.gh.remove();
      if (!box.isConnected) return;
      box.classList.remove("dragging"); lastUp = Date.now();
      if (e.type === "pointercancel") { paint(); return; }
      const near = Math.hypot(e.clientX - d.x, e.clientY - d.y) < 14;
      if (d.free) { if (!d.on && d.tap && near) act(x.tap[d.tap](s)); if (x.freed) { x.freed(s, d.free); paint(); } return; }
      if (d.tap) { if (near) { vib(10); act(x.tap[d.tap](s)); } return; }
      if (d.slot != null) { if (!d.gh || !d.z || d.z !== x.zoneOf?.(s, d.slot)) { const id = d.piece; act(x.pull(s, id, d.slot)); if (d.gh && d.z) put(id, d.z); } else paint(); return; }
      if (d.piece) { if (d.gh) { if (d.z) put(d.piece, d.z); else paint(); } else tapPiece(d.piece); return; }
      if (near && picked) { const p = pt(e.clientX, e.clientY), z = zoneAt(p[0], p[1], 12); if (z) put(picked, z); }
    };
    const start = (e, o) => {
      if (drag || !e.isPrimary || e.button > 0) return;
      drag = Object.assign({ id: e.pointerId, x: e.clientX, y: e.clientY, gh: null, z: null }, o);
      ["pointermove", "pointerup", "pointercancel"].forEach((n, i) => window.addEventListener(n, i ? stop : move));
    };
    const info = t => { if (!t) return {}; if (t.dataset.free) return { free: t.dataset.free, tap: x.tap && x.tap[t.dataset.free] ? t.dataset.free : "" }; if (t.dataset.tap) return { tap: t.dataset.tap }; return { piece: t.dataset.pull, slot: t.dataset.slot }; };
    hit.onpointerdown = e => {
      const t = hitAt(e.clientX, e.clientY), o = info(t);
      if (o.free) { const p = pt(e.clientX, e.clientY), c = x.at && x.at[o.free] ? x.at[o.free](s) : p; o.dx = p[0] - c[0]; o.dy = p[1] - c[1]; if (x.grab) x.grab(s, o.free); }
      start(e, o);
    };
    // يمنع تمرير الصفحة وتكبيرها عند لمس شيء يتحرك داخل الرسم فقط
    hit.addEventListener("touchstart", e => { const t = e.touches[0]; if (e.cancelable && (picked || hitAt(t.clientX, t.clientY))) e.preventDefault(); }, { passive: false });
    view.querySelectorAll("[data-pc]").forEach(b => {
      b.onpointerdown = e => { if (!(x.used && x.used(s, b.dataset.pc))) start(e, { piece: b.dataset.pc, slot: null }); };
      b.onclick = () => { if (Date.now() - lastUp > 500) tapPiece(b.dataset.pc); };
    });
    /* لوحة المفاتيح وقارئ الشاشة */
    const press = t => { const o = info(t); if (o.tap) act(x.tap[o.tap](s)); else if (o.piece) act(x.pull(s, o.piece, o.slot)); };
    artEl.onclick = e => { const t = e.target.closest("[data-k]"); if (t && Date.now() - lastUp > 500) press(t); };
    artEl.onkeydown = e => {
      const t = e.target.closest("[data-k]"); if (!t) return;
      const v = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
      if (v && t.dataset.free) { e.preventDefault(); const c = x.at[t.dataset.free](s); x.free[t.dataset.free](s, c[0] + v[0], c[1] + v[1]); if (x.freed) x.freed(s, t.dataset.free); paint(); }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); press(t); }
    };
    view.querySelectorAll("[data-r]").forEach(r => r.oninput = () => { const c = ctl[+r.dataset.r]; s[c.k] = +r.value; if (c.on) c.on(s); paint(); });
    view.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { const c = ctl[+b.dataset.c]; s[c.k] = c.o[+b.dataset.j][0]; if (c.on) c.on(s); paint(); });
    view.querySelectorAll("[data-b]").forEach(b => b.onclick = () => act(ctl[+b.dataset.b].f(s)));
    const rec = () => {
      const r = x.row(s);
      if (typeof r === "string") { if (!x.auto) toast(D(r)); return; }
      const k = JSON.stringify(r.v);
      if (me.rows.some(q => JSON.stringify(q.v) === k)) { if (!x.auto) toast("سجّلت هذه النتيجة من قبل. غيّر شيئًا في التجربة."); return; }
      const had = x.goals.every(g => g[1](me.rows)); me.rows.push(r); vib(10); const all = paintGoals();
      if (all && !had) toast("أحسنت، أكملت المطلوب"); else if (!x.auto) toast("سُجّلت النتيجة في جدولك");
    };
    if (!x.auto) $id("lbRec").onclick = rec;
    $id("lbNx").onclick = () => go(2);
    paint(); paintGoals();
  }

  function record() {
    const right = S.po[S.pred] === X.p.o[0];
    shell(`<h3>جدول نتائجي</h3><div style="overflow-x:auto"><table class="lb-tb"><thead><tr>${X.cols.map(c => `<th scope="col">${D(c)}</th>`).join("")}</tr></thead><tbody>${S.rows.map(r => `<tr>${r.v.map(c => `<td>${D(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      <div class="lb-card"><b>توقّعتَ: ${D(S.po[S.pred])}</b><span>${right ? "توقّعك صحيح. " : "التجربة بيّنت شيئًا آخر. "}${D(X.p.w)}${right ? "" : " هكذا يتعلّم العلماء من التجربة."}</span></div>
      <div class="lb-card"><b>ماذا نستنتج؟</b><ul class="dots" style="margin:0">${X.learn.map(t => `<li>${D(t)}</li>`).join("")}</ul></div>
      <button type="button" class="lb-btn" id="lbQ">أجب عن ${ar(S.qs.length)} أسئلة</button><button type="button" class="lb-btn ln" id="lbB">ارجع إلى التجربة</button>`);
    $id("lbQ").onclick = () => go(3); $id("lbB").onclick = () => go(1);
  }

  const gnum = g => +String(g || "").replace(/\D/g, "");
  function endHtml() {
    const n = S.qs.filter(q => q.o[q.pick] === q.a).length, ls = cur.l.map(live).filter(Boolean), g = gnum(PREF.load().grade);
    const l = (cur.l.indexOf(S.from) >= 0 && live(S.from)) || ls.find(q => gnum(q.grade) === g), per = {};
    ls.forEach(q => { const k = gnum(q.grade); if (!per[k]) per[k] = q; });
    const all = l || !ls.length ? "" : `<div class="lb-card"><b>دروس هذه التجربة</b>${Object.keys(per).map(k => `<a class="lb-btn ln" href="#/lesson/${esc(per[k].id)}">${esc(gradeOf(per[k].grade).name)}</a>`).join("")}</div>`;
    return `<h3>نتيجتك: ${ar(n)} من ${ar(S.qs.length)}</h3>${S.reward}${X.warn ? `<p class="lb-wr"><b>تنبيه:</b> ${D(X.warn)}</p>` : ""}${l ? `<a class="lb-btn" href="#/lesson/${esc(l.id)}">افتح درس «${esc(l.title)}»</a>` : all}<a class="lb-btn ln" href="#/lab">تجارب أخرى</a><button type="button" class="lb-btn ln" id="lbRe">أعد التجربة من البداية</button>`;
  }
  function answer() {
    const me = S, x = X, c = cur;
    shell(S.qs.map((q, i) => `<div class="lb-card" data-q="${i}"></div>`).join("") + `<div class="lb" id="lbEnd" style="padding:0" aria-live="polite"></div>`);
    const paintQ = i => {
      const q = me.qs[i], box = view.querySelector(`[data-q="${i}"]`), d = q.pick >= 0, ok = d && q.o[q.pick] === q.a;
      box.innerHTML = `<h3>${ar(i + 1)}. ${D(q.q)}</h3><div class="lb-ops">${q.o.map((t, j) => `<button type="button" class="lb-op${d && t === q.a ? " ok" : d && j === q.pick ? " bad" : ""}" data-o="${j}"${d ? " disabled" : ""}>${D(t)}${d && t === q.a ? " ✓" : d && j === q.pick ? " ✗" : ""}</button>`).join("")}</div>${d ? `<p class="lb-why ${ok ? "ok" : "bad"}" role="status">${ok ? "إجابة صحيحة. " : "ليست الإجابة الصحيحة. "}${D(q.w)}</p>` : ""}`;
      box.querySelectorAll("[data-o]").forEach(b => b.onclick = () => {
        if (q.pick >= 0) return;
        q.pick = +b.dataset.o; q.o[q.pick] === q.a ? SFX.ok() : SFX.bad(); paintQ(i);
        if (me.qs.every(z => z.pick >= 0)) finish();
      });
    };
    const end = () => { $id("lbEnd").innerHTML = endHtml(); $id("lbRe").onclick = () => { S = ST[c.id] = fresh(x, me.from); stage(); window.scrollTo(0, 0); }; };
    const finish = () => {
      if (!me.done) {
        me.done = true;
        const score = me.qs.filter(q => q.o[q.pick] === q.a).length, l = live(me.from), g = l ? l.grade : PREF.load().grade;
        try { me.reward = rewardHtml(PG.award({ key: "lab:" + c.id + ":", score, total: me.qs.length, title: "تجربة " + c.t, grade: g ? gradeOf(g).name : "", subject: "المختبر", level: "تجربة" })); } catch (e) { me.reward = ""; }
      }
      end();
    };
    S.qs.forEach((q, i) => paintQ(i));
    if (S.done) end();
  }

  /* ---------- فتح تجربة: ملفها lab/<id>.js يُحمَّل عند الحاجة فقط ---------- */
  function open(id, from) {
    cur = meta(id); X = EXP[id];
    if (X) { S = ST[id]; if (!S) S = ST[id] = fresh(X, from); else if (from) S.from = from; stage(); return; }
    const h = location.hash;
    view.innerHTML = barHtml(cur.t) + `<div class="page"><div class="empty">جارٍ التحميل…</div></div>`;
    if (!WAIT[id]) WAIT[id] = new Promise((res, rej) => { const e = document.createElement("script"); e.src = "lab/" + id + ".js?v=" + V; e.onload = () => EXP[id] ? res() : rej(); e.onerror = () => { e.remove(); rej(); }; document.head.appendChild(e); });
    WAIT[id].then(() => { if (location.hash === h) open(id, from); }, () => { delete WAIT[id]; if (location.hash !== h) return; view.innerHTML = barHtml(cur.t) + `<div class="page"><div class="empty">تعذّر التحميل. تحقّق من اتصالك بالإنترنت ثم أعد المحاولة.<br><button class="lb-btn" id="lbTry" style="margin-top:14px">أعد المحاولة</button></div></div>`; $id("lbTry").onclick = () => open(id, from); });
  }

  /* ---------- قوالب جاهزة: التصنيف (sort) والتسمية على الرسم (label) ---------- */
  const wrap = (t, n) => { const w = t.split(" "), L = [""]; w.forEach(q => { const k = L.length - 1; if (L[k] && (L[k] + " " + q).length > n) L.push(q); else L[k] += (L[k] ? " " : "") + q; }); return L; };
  const KIT = {
    // it: [id, الاسم, الرسم, الصندوق, السبب]، bins: [id, العنوان, اللون]
    sort: c => {
      const it = id => c.it.find(i => i[0] === id), n = c.bins.length, two = n > 3, W = two ? 150 : (312 - (n - 1) * 6) / n;
      const box = i => two ? [4 + (1 - i % 2) * 162, 4 + (i >> 1) * 118, W, 112] : [4 + (n - 1 - i) * (W + 6), 4, W, 232];
      const cw = two ? 2 : n === 2 ? 2 : 1;
      return Object.assign({
        quiz: 1, auto: 1, s: () => ({ in: {}, last: "", bad: "" }),
        tray: c.it.map(i => ({ id: i[0], t: i[1], g: i[2] })), used: (s, id) => !!s.in[id],
        zones: () => { const z = {}; c.bins.forEach((b, i) => { z[b[0]] = box(i); }); return z; },
        drop(s, id, z) { const i = it(id); if (i[3] !== z) { s.bad = i[1]; return c.hint ? c.hint(i, z) : "حاول مرة أخرى"; } s.in[id] = z; s.last = id; s.bad = ""; },
        draw: (s, h) => c.bins.map((b, i) => {
          const q = box(i), k = c.it.filter(t => s.in[t[0]] === b[0]), L = wrap(b[1], two ? 16 : n === 2 ? 17 : 11), top = q[1] + 10 + L.length * 18, rows = Math.max(1, Math.ceil(Math.max(k.length, two ? 4 : cw === 2 ? 6 : 4) / cw)), ch = (q[1] + q[3] - 4 - top) / rows, z = Math.min(1, (ch - 15) / 36, (W / cw - 6) / 60);
          return h.R(q[0], q[1], q[2], q[3], b[2] || "#eef3ff", { r: 12, k: "#7d8bad" }) + L.map((t, j) => h.T(q[0] + W / 2, q[1] + 20 + j * 18, t, { s: 15 })).join("")
            + k.map((t, j) => h.G(q[0] + W / cw * (j % cw + .5), top + ch * (Math.floor(j / cw) + .5) - 6, `<g transform="scale(${z.toFixed(2)})">${t[2]}</g>` + h.T(0, 20 * z + 11, t[1], { s: 11 }))).join("");
        }).join(""),
        say: s => s.bad ? `«${s.bad}» ليس مكانه هنا. فكّر ثم حاول مرة أخرى.` : s.last ? `${it(s.last)[1]}: ${it(s.last)[4]}` : c.start,
        cols: c.cols || ["الشيء", "المجموعة", "السبب"], row: s => s.last && !s.bad ? { v: [it(s.last)[1], c.bins.find(b => b[0] === it(s.last)[3])[1], it(s.last)[4]] } : "",
        goals: [[c.goal, R => R.length >= c.it.length]]
      }, c.x);
    },
    // sp: [id, الاسم, موضع العضو x, y, موضع البطاقة x, y, الوظيفة]
    label: c => {
      const it = id => c.sp.find(i => i[0] === id), W = c.w || 92, HH = 26;
      return Object.assign({
        quiz: 1, auto: 1, s: () => ({ in: {}, last: "", bad: "" }),
        tray: c.sp.map(i => ({ id: i[0], t: i[1], g: "" })), used: (s, id) => !!s.in[id],
        zones: s => { const z = {}; c.sp.forEach(i => { if (!s.in[i[0]]) z[i[0]] = [i[4], i[5], W, HH]; }); return z; },
        drop(s, id, z) { if (id !== z) { s.bad = it(id)[1]; return "هذا ليس مكانه. انظر إلى الرسم ثم حاول."; } s.in[id] = 1; s.last = id; s.bad = ""; },
        draw: (s, h) => c.art(h, s) + c.sp.map(i => {
          const v = i[3] < i[5] || i[3] > i[5] + HH, over = v && i[2] > i[4] - 6 && i[2] < i[4] + W + 6, lx = over ? Math.max(i[4] + 8, Math.min(i[4] + W - 8, i[2])) : i[4] + W / 2 < i[2] ? i[4] + W : i[4], ly = over ? (i[3] < i[5] ? i[5] : i[5] + HH) : i[5] + HH / 2, d = s.in[i[0]];
          return h.L(`M${lx} ${ly}L${i[2]} ${i[3]}`, "#4a5878", 1.8) + h.C(i[2], i[3], 4, "#ffb02e", { w: 1.8 }) + (d ? h.R(i[4], i[5], W, HH, "#e3f5ea", { r: 8, k: "#1b7f4b", w: 2 }) + h.T(i[4] + W / 2, i[5] + 18, i[1], { s: Math.min(14, W * 1.6 / i[1].length) }) : h.slot(i[4], i[5], W, HH, "؟"));
        }).join(""),
        say: s => s.bad ? `مكان «${s.bad}» ليس هنا. فكّر ثم حاول مرة أخرى.` : s.last ? `${it(s.last)[1]}: ${it(s.last)[6]}` : c.start,
        cols: c.cols || ["الجزء", "وظيفته"], row: s => s.last && !s.bad ? { v: [it(s.last)[1], it(s.last)[6]] } : "",
        goals: [[c.goal, R => R.length >= c.sp.length]]
      }, c.x);
    }
  };

  window.LAB = {
    kit: KIT,
    add(id, x) { x.h = Object.assign({ N: digits(x), U: unit(x) }, H); x.h.T = (a, b, t, o) => { t = String(t); if (t.indexOf("\u2066") < 0) t = t.replace(NU, "\u2066$&\u2069"); return H.T(a, b, x.en ? t : t.replace(/\d/g, d => ar(d)), o); }; if (typeof x.tray === "function") x.tray = x.tray(x.h); EXP[id] = x; },
    route(p, a, b) {
      if (p !== "lab") return false;
      if (!a || !meta(a)) { labHome(); enter(); return true; }
      open(a, b); return true;
    },
    /* زر «جرّب في المختبر» في صفحة الدرس */
    link(id) {
      const e = LIST.find(q => q.l.indexOf(id) >= 0);
      return e ? `<a class="lb-link" href="#/lab/${e.id}/${esc(id)}">${sv("flask")}<span><b>جرّب في المختبر</b>تجربة ${e.t}</span><span class="chev" style="flex:none">‹</span></a>` : "";
    }
  };
})();
