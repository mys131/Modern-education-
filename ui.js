/* الشاشات الجديدة: الرئيسية، أول مرة، صفحة المادة، الدرس، حسابي، غلطاتي، البحث، الإشعارات، شريط التنقل.
   تعتمد على دوال index.html العامة وقت الاستدعاء فقط، وعلى EXAMS.unitsOf من exams.js. */
(function () {
  "use strict";

  /* ---------- CSS ---------- */
  const st = document.createElement("style");
  st.id = "ui-css";
  st.textContent = `
.u-top{display:flex;align-items:center;gap:10px;padding:18px 16px 6px}
.u-top .who{flex:1;min-width:0;display:flex;flex-direction:column}
.u-top .who span{font-size:.9rem;color:var(--muted);line-height:1.4}
.u-top h1{margin:0;font-family:var(--f-display);font-weight:900;font-size:1.5rem;line-height:1.3}
.u-chipbtn{flex:none;height:42px;min-width:42px;padding:0 12px;border-radius:13px;background:var(--surface);box-shadow:inset 0 0 0 1.5px var(--line);display:flex;align-items:center;justify-content:center;gap:6px;color:var(--ink);font-family:var(--f-display);font-weight:700;font-size:.9rem;border:0;position:relative}
.u-chipbtn svg.g{width:20px;height:20px}
.u-chipbtn .nbdg{position:absolute;top:-5px;inset-inline-end:-5px;min-width:19px;height:19px;padding:0 4px;border-radius:10px;background:#c02f3a;color:#fff;font-size:.7rem;display:grid;place-items:center}
.u-pills{display:flex;gap:8px;flex-wrap:wrap;padding:4px 16px 0}
.u-pill{height:34px;padding:0 12px;border-radius:17px;display:flex;align-items:center;gap:6px;font-weight:700;font-size:.88rem}
.u-pill svg.g{width:17px;height:17px}
.u-pill.f{background:var(--gold-soft);color:var(--on-gold)}
.u-pill.p{background:color-mix(in srgb,var(--btn) 14%,var(--surface));color:var(--accent)}
.u-sec{padding:16px 16px 0;display:flex;flex-direction:column;gap:10px}
.u-sh{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.u-sh h2{margin:0;font-family:var(--f-display);font-size:1.12rem}
.u-sh a,.u-sh span{font-size:.88rem;font-weight:700;color:var(--accent)}
.u-sh span{color:var(--muted);font-weight:400}
.u-cont{display:block;background:var(--btn);color:#fff;border-radius:24px;padding:18px;position:relative;overflow:hidden}
.u-cont small{display:block;font-size:.85rem;opacity:.9}
.u-cont b{display:block;font-family:var(--f-display);font-weight:900;font-size:1.35rem;line-height:1.35;margin:4px 0 2px}
.u-cont .r{display:flex;align-items:center;gap:10px;margin-top:14px}
.u-cont .m{flex:1;height:8px;border-radius:8px;background:rgba(255,255,255,.25);overflow:hidden}
.u-cont .m i{display:block;height:100%;background:var(--gold);border-radius:8px}
.u-cont .pl{flex:none;width:46px;height:46px;border-radius:50%;background:var(--gold);color:#3b2600;display:grid;place-items:center}
.u-cont .pl svg.g{width:22px;height:22px}
.u-row{display:flex;align-items:center;gap:12px;border-radius:20px;padding:14px;text-decoration:none}
.u-row .ic{flex:none;width:50px;height:50px;border-radius:14px;display:grid;place-items:center}
.u-row .ic svg.g{width:24px;height:24px}
.u-row .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.u-row .tx b{font-family:var(--f-display);font-size:1rem;line-height:1.4}
.u-row .tx small{font-size:.85rem;line-height:1.5;opacity:.9}
.u-row.gold{background:var(--gold-soft);color:var(--on-gold)}
.u-row.gold .ic{background:var(--gold);color:#3b2600}
.u-box{background:var(--surface);box-shadow:inset 0 0 0 1.5px var(--line);border-radius:20px}
.u-list{padding:2px 14px}
.u-li{display:flex;align-items:center;gap:12px;min-height:54px;border-bottom:1px solid var(--line);color:var(--ink);text-decoration:none;background:none;border-top:0;border-inline:0;width:100%;font:inherit;text-align:right;padding:6px 0}
.u-li:last-child{border-bottom:0}
.u-li .tx{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.5}
.u-li .tx b{font-size:.98rem}
.u-li .tx small{font-size:.8rem;color:var(--muted)}
.u-li .go{font-size:.85rem;font-weight:700;color:var(--accent);flex:none}
.u-li .chev{color:var(--muted);flex:none;font-size:1.2rem}
.u-li .sq{flex:none;width:36px;height:36px;border-radius:10px;display:grid;place-items:center}
.u-li .sq svg.g{width:18px;height:18px}
.u-dot{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;box-shadow:inset 0 0 0 2px var(--line);font-size:.75rem;font-weight:700;color:var(--muted)}
.u-dot svg.g{width:14px;height:14px;stroke-width:3}
.u-dot.ok{background:var(--ok);box-shadow:none;color:#fff}
.u-dot.now{background:conic-gradient(var(--btn) 0 40%,var(--line) 40% 100%);box-shadow:none}
.u-dot.now::after{content:"";width:16px;height:16px;border-radius:50%;background:var(--surface)}
.u-li.strike .tx b{text-decoration:line-through;color:var(--muted);font-weight:400}
.u-subs{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.u-sub{background:var(--surface);box-shadow:inset 0 0 0 1.5px var(--line);border-radius:20px;padding:14px;display:flex;flex-direction:column;gap:9px;color:var(--ink);text-decoration:none}
.u-sub .t{display:flex;justify-content:space-between;align-items:center}
.u-sub .si{width:40px;height:40px;border-radius:12px;display:grid;place-items:center}
.u-sub .si svg.g{width:22px;height:22px}
.u-sub b{font-family:var(--f-display);font-size:1rem;line-height:1.35}
.u-sub small{font-size:.78rem;color:var(--muted)}
.u-meter{height:6px;border-radius:6px;background:var(--line);overflow:hidden}
.u-meter i{display:block;height:100%;border-radius:6px;background:var(--btn)}
.u-tools{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 8px}
.u-searchbar{margin:8px 16px 4px;height:50px;border-radius:16px;background:var(--surface);box-shadow:inset 0 0 0 1.5px var(--line);display:flex;align-items:center;gap:10px;padding:0 14px;color:var(--muted);text-decoration:none;font-size:.95rem}
.u-searchbar svg.g{width:20px;height:20px;color:var(--accent)}
.u-pill.g{background:color-mix(in srgb,var(--gold) 30%,var(--surface));color:var(--on-gold)}
.u-lvl{display:flex;align-items:center;gap:12px;background:var(--surface);box-shadow:inset 0 0 0 1.5px var(--line);border-radius:20px;padding:14px;color:var(--ink);text-decoration:none}
.u-lvl .ic{flex:none;width:50px;height:50px;border-radius:14px;background:var(--gold);color:#3b2600;display:grid;place-items:center}
.u-lvl .ic svg.g{width:24px;height:24px}
.u-lvl .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}
.u-lvl b{font-family:var(--f-display);font-size:1rem}
.u-lvl small{font-size:.82rem;color:var(--muted)}
.u-pair{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.u-big{height:64px;border-radius:20px;display:flex;align-items:center;justify-content:center;gap:8px;font-family:var(--f-display);font-weight:900;font-size:1rem;text-decoration:none;border:0;padding:0 10px}
.u-big svg.g{width:22px;height:22px}
.u-big.mint{background:var(--mint);color:var(--on-mint)}
.u-big.line{background:var(--surface);box-shadow:inset 0 0 0 2px var(--line);color:var(--ink)}
.u-tool{display:flex;flex-direction:column;align-items:center;gap:6px;color:var(--ink);font-size:.82rem;font-weight:700;text-align:center;text-decoration:none}
.u-tool span{width:56px;height:56px;border-radius:18px;display:grid;place-items:center}
.u-tool svg.g{width:24px;height:24px}
.u-foot{display:flex;justify-content:center;flex-wrap:wrap;gap:4px 16px;padding:22px 16px 6px;font-size:.85rem;color:var(--muted)}
.u-foot a,.u-foot button{color:var(--muted);text-decoration:underline;text-underline-offset:3px;background:none;border:0;font:inherit;padding:6px 0}
.u-band{background:var(--band);color:var(--on-band);border-radius:0 0 28px 28px;padding:14px 16px 18px;display:flex;flex-direction:column;gap:12px}
.u-band.dark{background:#14213d;color:#fff}
.u-band.pink{background:var(--pink);color:var(--on-pink)}
.u-band .r1{display:flex;align-items:center;gap:8px}
.u-band .u-back{width:44px;height:44px;display:grid;place-items:center;color:inherit;border:0;background:none;font-size:1.4rem;flex:none}
.u-band h1{margin:0;font-family:var(--f-display);font-weight:900;font-size:1.45rem;line-height:1.3}
.u-band .ttl{flex:1;min-width:0;display:flex;flex-direction:column}
.u-band .ttl span{font-size:.88rem;opacity:.9}
.u-ring{flex:none;width:62px;height:62px;border-radius:50%;display:grid;place-items:center}
.u-ring span{width:48px;height:48px;border-radius:50%;background:var(--band);display:grid;place-items:center;font-family:var(--f-display);font-weight:900;font-size:.9rem}
.u-seg{display:grid;grid-template-columns:1fr 1fr;gap:6px;background:rgba(255,255,255,.18);padding:5px;border-radius:16px}
.u-seg a{height:42px;border-radius:12px;display:grid;place-items:center;font-family:var(--f-display);font-weight:700;color:inherit;text-decoration:none}
.u-seg a.on{background:#fff;color:#14213d}
.u-short{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.u-short a{background:rgba(255,255,255,.14);border-radius:14px;padding:10px 4px;color:inherit;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:.82rem;font-weight:700;text-decoration:none;text-align:center}
.u-short svg.g{width:20px;height:20px}
.u-band.dark .u-stats,.u-band .u-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.u-stats div{background:rgba(255,255,255,.1);border-radius:14px;padding:10px 6px;display:flex;flex-direction:column;align-items:center;text-align:center}
.u-stats b{font-family:var(--f-display);font-size:1.25rem;line-height:1.3}
.u-stats small{font-size:.75rem;opacity:.85}
details.u-unit{background:var(--surface);box-shadow:inset 0 0 0 1.5px var(--line);border-radius:22px;overflow:hidden}
details.u-unit[open]{box-shadow:inset 0 0 0 2px var(--btn)}
details.u-unit summary{list-style:none;display:flex;align-items:center;gap:12px;padding:14px;cursor:pointer}
details.u-unit summary::-webkit-details-marker{display:none}
details.u-unit summary .no{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;font-family:var(--f-display);font-weight:900;background:var(--paper);color:var(--muted)}
details.u-unit summary .no.ok{background:var(--ok);color:#fff}
details.u-unit summary .no.on{background:color-mix(in srgb,var(--btn) 14%,var(--surface));color:var(--accent)}
details.u-unit summary .no svg.g{width:20px;height:20px;stroke-width:3}
details.u-unit summary .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}
details.u-unit summary .tx b{font-family:var(--f-display);font-size:1rem;line-height:1.4}
details.u-unit summary .tx small{font-size:.8rem;color:var(--muted)}
details.u-unit summary .ar{color:var(--muted);transition:transform .2s;flex:none}
details.u-unit[open] summary .ar{transform:rotate(180deg)}
details.u-unit .in{border-top:1px solid var(--line);padding:2px 14px 8px}
.u-li.cur{background:color-mix(in srgb,var(--btn) 8%,var(--surface));margin:0 -14px;padding:6px 14px;width:calc(100% + 28px)}
.u-li .play{flex:none;width:36px;height:36px;border-radius:50%;background:var(--btn);color:#fff;display:grid;place-items:center}
.u-li .play svg.g{width:16px;height:16px}
.u-lbar{position:sticky;top:0;z-index:5;background:var(--surface);border-bottom:1.5px solid var(--line);padding:8px 10px;display:flex;align-items:center;gap:6px}
.u-lbar .u-back,.u-sbar .u-back{width:44px;height:44px;display:grid;place-items:center;border:0;background:none;color:var(--ink);font-size:1.4rem;flex:none}
.u-lbar .ttl{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.4}
.u-lbar small{font-size:.78rem;color:var(--muted)}
.u-lbar b{font-family:var(--f-display);font-size:1rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.u-steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.u-steps div{display:flex;flex-direction:column;align-items:center;gap:5px;font-size:.78rem;color:var(--muted)}
.u-steps i{width:100%;height:6px;border-radius:6px;background:var(--line)}
.u-steps .ok{color:var(--ok);font-weight:700}.u-steps .ok i{background:var(--ok)}
.u-steps .on{color:var(--accent);font-weight:700}.u-steps .on i{background:var(--btn)}
.u-vid{display:flex;flex-direction:column;justify-content:space-between;gap:30px;min-height:170px;border-radius:24px;background:#14213d;color:#fff;padding:18px;text-decoration:none}
.u-vid .tag{align-self:flex-start;font-size:.8rem;background:rgba(255,255,255,.14);padding:3px 10px;border-radius:10px}
.u-vid .r{display:flex;align-items:center;gap:12px}
.u-vid .pl{flex:none;width:58px;height:58px;border-radius:50%;background:#ffb02e;color:#3b2600;display:grid;place-items:center}
.u-vid .pl svg.g{width:26px;height:26px}
.u-vid b{display:block;font-family:var(--f-display);font-size:1.15rem}
.u-vid small{display:block;font-size:.85rem;opacity:.85}
.u-key{background:var(--surface);box-shadow:inset 0 0 0 2px var(--btn);border-radius:22px;padding:16px;display:flex;flex-direction:column;gap:9px}
.u-key p{margin:0;line-height:1.8;color:var(--muted)}
.u-key ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:7px}
.u-key li{position:relative;padding-inline-start:18px;line-height:1.8}
.u-key li::before{content:"";position:absolute;inset-inline-start:2px;top:.72em;width:8px;height:8px;border-radius:50%;background:var(--btn)}
.u-key li b{color:var(--accent)}
.u-lv{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.u-lv a{border-radius:18px;padding:12px 6px;display:flex;flex-direction:column;align-items:center;gap:3px;text-decoration:none}
.u-lv b{font-family:var(--f-display);font-size:1rem}
.u-lv small{font-size:.78rem}
.u-lv .st{display:flex;gap:2px}.u-lv .st svg{width:13px;height:13px;fill:currentColor}.u-lv .st svg.dim{opacity:.25}
.u-lv .easy{background:#d7f5e4;color:#0b3a22}.u-lv .medium{background:#ffe9bd;color:#3b2600}.u-lv .hard{background:#ffd3de;color:#4a0a22}
.u-dock{position:fixed;left:0;right:0;bottom:0;max-width:520px;margin:0 auto;padding:10px 16px calc(14px + env(safe-area-inset-bottom,0px));background:var(--surface);border-top:1.5px solid var(--line);display:flex;gap:10px;z-index:6}
.u-dock a{height:50px;border-radius:16px;display:flex;align-items:center;justify-content:center;gap:6px;font-family:var(--f-display);font-weight:700;text-decoration:none;padding:0 16px}
.u-dock .p{box-shadow:inset 0 0 0 2px var(--line);color:var(--ink)}
.u-dock .n{flex:1;background:var(--btn);color:#fff;font-weight:900;min-width:0}
.u-dock .n span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.u-note textarea{width:100%;min-height:90px;border:2px solid var(--line);border-radius:14px;padding:10px 12px;font:inherit;line-height:1.7;background:var(--paper);color:var(--ink);resize:vertical}
.u-btn{display:flex;align-items:center;justify-content:center;gap:8px;height:50px;border-radius:16px;border:0;background:var(--btn);color:#fff;font-family:var(--f-display);font-weight:900;font-size:1rem;text-decoration:none;width:100%;padding:0 14px}
.u-btn.line{background:none;box-shadow:inset 0 0 0 2px var(--btn);color:var(--accent);font-weight:700}
.u-btn svg.g{width:20px;height:20px}
.u-fchips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}
.u-fchips::-webkit-scrollbar{display:none}
.u-fchips button{flex:none;height:38px;padding:0 14px;border-radius:19px;border:0;box-shadow:inset 0 0 0 1.5px var(--line);background:var(--surface);color:var(--ink);font:inherit;font-weight:700;font-size:.88rem}
.u-fchips button.on{background:var(--ink);color:var(--paper);box-shadow:none}
.u-wq{padding:14px;display:flex;flex-direction:column;gap:8px}
.u-wq .m{display:flex;justify-content:space-between;gap:8px;font-size:.8rem;color:var(--muted)}
.u-wq b{line-height:1.7;font-size:.98rem}
.u-wq .r{display:flex;gap:8px}
.u-wq .r a,.u-wq .r button{flex:1;height:44px;border-radius:12px;display:grid;place-items:center;font:inherit;font-weight:700;font-size:.88rem;text-decoration:none;border:0}
.u-wq .r .a{background:color-mix(in srgb,var(--btn) 14%,var(--surface));color:var(--accent)}
.u-wq .r .b{box-shadow:inset 0 0 0 1.5px var(--line);color:var(--ink);background:none}
.u-empty{border-radius:20px;box-shadow:inset 0 0 0 2px var(--line);padding:22px 16px;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;color:var(--muted);line-height:1.7}
.u-empty svg.g{width:36px;height:36px;color:var(--ok)}
.u-empty b{color:var(--ink);font-family:var(--f-display)}
.u-sbar{position:sticky;top:0;z-index:5;background:var(--surface);border-bottom:1.5px solid var(--line);padding:10px 12px;display:flex;flex-direction:column;gap:10px}
.u-sbar .r1{display:flex;align-items:center;gap:6px}
.u-sbar label{flex:1;height:48px;border-radius:14px;box-shadow:inset 0 0 0 2px var(--btn);display:flex;align-items:center;gap:8px;padding:0 12px;background:var(--surface)}
.u-sbar label svg.g{color:var(--accent)}
.u-sbar input{flex:1;min-width:0;border:0;outline:0;background:none;font:inherit;color:var(--ink);font-size:1rem}
.u-chk{display:flex;align-items:center;gap:8px;font-size:.88rem;color:var(--muted);min-height:32px}
.u-chk input{width:20px;height:20px;flex:none}
mark.u-hl{background:var(--gold-soft);color:inherit;border-radius:4px;padding:0 2px}
.u-recent{display:flex;gap:8px;flex-wrap:wrap}
.u-recent button{height:36px;padding:0 12px;border-radius:18px;border:0;background:var(--surface);box-shadow:inset 0 0 0 1.5px var(--line);color:var(--ink);font:inherit;font-size:.88rem}
.u-nt{display:flex;gap:12px;padding:14px;border-radius:20px;background:var(--surface);box-shadow:inset 0 0 0 1.5px var(--line);color:var(--ink);text-decoration:none;position:relative}
.u-nt.new{box-shadow:inset 0 0 0 2px var(--btn)}
.u-nt.new::after{content:"";position:absolute;top:16px;inset-inline-end:14px;width:10px;height:10px;border-radius:50%;background:var(--btn)}
.u-nt .ic{flex:none;width:44px;height:44px;border-radius:14px;display:grid;place-items:center}
.u-nt .ic svg.g{width:22px;height:22px}
.u-nt .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px;padding-inline-end:14px}
.u-nt b{font-family:var(--f-display);font-size:.98rem;line-height:1.45}
.u-nt p{margin:0;font-size:.88rem;line-height:1.6;color:var(--muted)}
.u-nt small{font-size:.75rem;color:var(--muted)}
.u-wel{min-height:100vh;display:flex;flex-direction:column;gap:18px;padding:22px 20px 28px}
.u-wel .steps{display:flex;align-items:center;gap:10px}
.u-wel .steps div{flex:1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.u-wel .steps i{height:6px;border-radius:6px;background:var(--line)}
.u-wel .steps i.on{background:var(--btn)}
.u-wel .steps a{font-size:.9rem;font-weight:700;color:var(--muted);padding:10px 4px}
.u-wel h1{margin:0;font-family:var(--f-display);font-weight:900;font-size:1.6rem;line-height:1.4}
.u-wel p{margin:0;color:var(--muted);line-height:1.7}
.u-gpick{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.u-gpick button{height:76px;border-radius:18px;border:0;box-shadow:inset 0 0 0 1.5px var(--line);background:var(--surface);color:var(--ink);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-family:var(--f-display)}
.u-gpick button b{font-size:1.5rem;line-height:1}
.u-gpick button small{font-size:.75rem;color:var(--muted)}
.u-gpick button.on{background:var(--btn);color:#fff;box-shadow:none}
.u-gpick button.on small{color:#fff}
.u-gpick button:disabled{background:transparent;color:var(--muted);opacity:.6}
.u-wel input[type=text]{height:54px;border-radius:16px;border:2px solid var(--line);padding:0 16px;font:inherit;font-size:1.05rem;background:var(--surface);color:var(--ink)}
.u-badges{display:flex;gap:10px}
.u-badges > *{flex:1;min-width:0;border-radius:18px;box-shadow:inset 0 0 0 1.5px var(--line);background:var(--surface);padding:12px 4px;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;font-size:.78rem;font-weight:700;line-height:1.35;color:var(--ink);text-decoration:none}
.u-badges span{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:var(--gold);color:#3b2600}
.u-badges .lk{background:transparent;color:var(--muted)}
.u-badges .lk span{background:var(--paper);color:var(--muted)}
.u-av{flex:none;width:60px;height:60px;border-radius:50%;background:var(--gold);color:#3b2600;display:grid;place-items:center;font-family:var(--f-display);font-weight:900;font-size:1.5rem}
.u-band .meter2{height:10px;border-radius:10px;background:rgba(255,255,255,.18);overflow:hidden}
.u-band .meter2 i{display:block;height:100%;background:var(--gold);border-radius:10px}
.u-segs{display:flex;gap:4px;background:var(--paper);padding:3px;border-radius:12px}
.u-segs button{height:34px;padding:0 10px;border:0;border-radius:9px;background:transparent;color:var(--muted);font:inherit;font-size:.85rem}
.u-segs button.on{background:var(--surface);color:var(--ink);font-weight:700;box-shadow:0 1px 3px rgba(0,0,0,.12)}
.qbar i.cur{background:var(--btn);opacity:.45}.qbar i.rok{background:var(--ok)}.qbar i.rbad{background:var(--bad)}
.why .whyh{display:block;font-family:var(--f-display);margin-bottom:2px}
.rstars{display:flex;justify-content:center;gap:6px;margin:4px 0 2px;color:var(--gold)}.rstars svg{width:44px;height:44px;fill:currentColor}.rstars svg.dim{opacity:.22}.rstars svg:nth-child(2){transform:translateY(-8px)}
.rsq{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:10px 0}.rsq span{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;font-weight:700;font-size:.85rem}.rsq .ok{background:var(--ok-bg);color:var(--ok)}.rsq .bad{background:var(--bad-bg);color:var(--bad)}
.tabnav .nbrand{display:none}.tabnav .nbrand em{display:none;font-style:normal}
/* شاشات أكبر: قايمة على الجنب */
@media (min-width:700px){
  body:has(.tabnav){padding-inline-start:96px}
  .tabnav{top:0;bottom:0;right:0;left:auto;width:96px;height:auto;max-width:none;margin:0;border-radius:0;border-width:0 0 0 1.5px;box-shadow:none;background:var(--surface);-webkit-backdrop-filter:none;backdrop-filter:none;display:flex;flex-direction:column;justify-content:flex-start;gap:6px;padding:18px 8px}
  .tabnav.n5{max-width:none}
  .tabnav a{height:68px;flex:none;font-size:.75rem;border-radius:16px}
  .tabnav.n5 a{font-size:.75rem}
  .tabnav .nbrand{display:grid;place-items:center;width:46px;height:46px;border-radius:14px;background:var(--btn);color:#fff;margin:0 auto 12px}
  .tabnav .nbrand svg.g{width:24px;height:24px}
  body:has(.tabnav) #shell{padding-bottom:40px}
  .u-dock{max-width:780px}
}
@media (min-width:1100px){
  body:has(.tabnav){padding-inline-start:240px}
  .tabnav{width:240px;padding:22px 16px}
  .tabnav a{height:50px;flex-direction:row;justify-content:flex-start;gap:12px;padding:0 14px;font-size:.98rem}
  .tabnav.n5 a{font-size:.98rem}
  .tabnav .nbrand{width:auto;height:auto;background:none;color:var(--ink);display:flex;align-items:center;gap:10px;margin:0 0 18px;padding:0 6px;font-family:var(--f-display);font-weight:900;font-size:1.15rem}
  .tabnav .nbrand i{width:42px;height:42px;border-radius:12px;background:var(--btn);display:grid;place-items:center;flex:none;color:#fff}
  .u-dock{max-width:1040px}
  .tabnav .nbrand em{display:inline}
  .u-home{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:0 18px;align-items:start}
  .u-home > .u-sec{grid-column:1 / -1}
  .u-home > .u-sec.half{grid-column:auto}
}
@media (min-width:900px){
  .u-lgrid{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:0 18px;align-items:start}
}
@media print{.u-dock,.u-lbar .u-back{display:none!important}}
`;
  document.head.appendChild(st);

  /* ---------- أدوات ---------- */
  const H = a => "#/" + a.map(encodeURIComponent).join("/");
  const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") || d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const myGrade = () => PREF.load().grade || "";
  const gNum = id => +String(id).replace(/\D/g, "");
  const back = h => `<button class="u-back" aria-label="رجوع" onclick="${h ? `location.hash='${h}'` : "history.length>1?history.back():(location.hash='')"}">→</button>`;
  const lessonsWord = n => n === 1 ? "درس واحد" : n === 2 ? "درسان" : n <= 10 ? ar(n) + " دروس" : ar(n) + " درسًا";
  const unitsOf = (g, s, t) => window.EXAMS && EXAMS.unitsOf ? EXAMS.unitsOf(g, s, t) : [];
  const sortL = a => a.slice().sort((x, y) => (x.term - y.term) || (x.unit || 0) - (y.unit || 0) || (x.no || 0) - (y.no || 0));
  const lessonsOf = (g, s, t) => sortL(LESSONS.filter(l => l.grade === g && l.subject === s && (t == null || l.term == t)));
  const subjectsOfGrade = g => SUBJECTS.filter(s => LESSONS.some(l => l.grade === g && l.subject === s.id));
  const pos = id => { const p = lsGet("mp_pos_v1", {})[id]; return p && p.total ? (p.done ? 100 : Math.max(0, Math.min(99, Math.round(p.t / p.total * 100)))) : -1; };
  const realSum = l => l.summary && !/^شرح متحرك/.test(l.summary) ? l.summary : "";
  const leaf = n => { const m = String(n).match(/^([^:：]{1,40})[:：]\s*(.+)$/); return m && m[1].trim().split(/\s+/).length <= 5 ? `<b>${esc(m[1].trim())}:</b> ${esc(m[2])}` : esc(n); };

  /* حالة الدرس: done لو جاب ٦٠٪ في أي مستوى أنشطة، started لو فتحه، وإلا new */
  function bestOf(l) {
    let best = 0, any = false;
    LEVELS.forEach(lv => {
      const b = PG.d.best["lesson:" + l.id + ":" + lv.id], n = lvCount(l, lv.id);
      if (b) { any = true; if (n) best = Math.max(best, b.s / n); }
    });
    return { any, best };
  }
  function state(l) {
    const b = bestOf(l);
    if (b.best >= 0.6 || pos(l.id) === 100) return "done";
    if (PG.d.opened[l.id] || b.any || pos(l.id) > 0) return "started";
    return "new";
  }
  const lvStars = (l, lv) => { const b = PG.d.best["lesson:" + l.id + ":" + lv], n = lvCount(l, lv); if (!b || !n) return 0; const p = b.s / n; return p >= 1 ? 3 : p >= 0.8 ? 2 : p >= 0.5 ? 1 : 0; };

  /* ---------- شريط التنقل ---------- */
  function navMount(active) {
    const g = myGrade();
    const it = [["home", "#/", "الرئيسية", "home"], ["lessons", g ? "#/grade/" + g : "#/grades", "الدروس", "cap"], ["exams", "#/exams", "الاختبارات", "flag"], ["summaries", "#/summaries", "الملخصات", "openbook"], ["account", "#/account", "حسابي", "user"]];
    view.insertAdjacentHTML("beforeend", `<nav class="tabnav n5" aria-label="التنقل"><span class="nbrand" aria-hidden="true"><i>${sv("openbook")}</i><em>${esc(SITE.name)}</em></span>` + it.map(x =>
      `<a href="${x[1]}"${x[0] === active ? ' class="on" aria-current="page"' : ""}>${sv(x[3])}${x[2]}</a>`).join("") + `</nav>`);
  }
  const NAV_OF = { "": "home", grades: "lessons", grade: "lessons", list: "lessons", subject: "lessons", exams: "exams", summaries: "summaries", summary: "summaries",
    account: "account", me: "account", notes: "account", settings: "account", card: "account", review: "account", search: "home", notices: "home" };

  /* ---------- أول مرة: اختيار الصف ---------- */
  function welcome(step) {
    document.title = "أهلًا بيك · " + SITE.name;
    const P = PREF.load();
    if (step !== "name") {
      const live = new Set(LESSONS.map(l => l.grade));
      view.innerHTML = `<div class="u-wel">
        <div class="steps"><div><i class="on"></i><i></i></div><a href="#/" onclick="try{localStorage.setItem('mp_welcomed','1')}catch(e){}">تخطّي</a></div>
        <div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:.9rem;font-weight:700;color:var(--accent)">الخطوة ١ من ٢</span>
        <h1>إنت في صف كام؟</h1><p>هنوريك دروس صفك واختباراته على طول، وتقدر تغيّره بعدين من حسابي.</p></div>
        <div class="u-gpick">${GRADES.map(g => `<button data-g="${esc(g.id)}" class="${g.id === P.grade ? "on" : ""}" aria-pressed="${g.id === P.grade}" ${live.has(g.id) ? "" : "disabled"}><b>${ar(gNum(g.id))}</b><small>${live.has(g.id) ? esc(g.name.replace(/^الصف\s+/, "")) : "قريبًا"}</small></button>`).join("")}</div>
        <div style="flex:1"></div>
        <a class="u-btn" id="wNext" href="#/welcome/name">التالي</a></div>`;
      view.querySelectorAll("[data-g]").forEach(b => b.onclick = () => {
        PREF.set("grade", b.dataset.g);
        view.querySelectorAll("[data-g]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
      });
      document.getElementById("wNext").onclick = e => { if (!PREF.load().grade) { e.preventDefault(); toast("اختار صفك الأول"); } };
      return;
    }
    view.innerHTML = `<div class="u-wel">
      <div class="steps"><div><i class="on"></i><i class="on"></i></div><a href="#/welcome">رجوع</a></div>
      <div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:.9rem;font-weight:700;color:var(--accent)">الخطوة ٢ من ٢</span>
      <h1>نناديك بإيه؟</h1><p>اسمك اختياري، وبيتحفظ على جهازك بس.</p></div>
      <input type="text" id="wName" maxlength="24" autocomplete="off" aria-label="اسمك" placeholder="اسمك" value="${esc(P.name)}">
      <div style="flex:1"></div>
      <button class="u-btn" id="wDone">يلا نبدأ</button></div>`;
    document.getElementById("wDone").onclick = () => {
      PREF.set("name", document.getElementById("wName").value.trim().slice(0, 24));
      try { localStorage.setItem("mp_welcomed", "1"); } catch (e) {}
      track("welcome_done", { grade: PREF.load().grade });
      location.hash = "#/";
    };
  }

  /* ---------- الرئيسية ---------- */
  function home() {
    document.title = SITE.name;
    const P = PREF.load(), g = P.grade;
    let welcomed = false; try { welcomed = localStorage.getItem("mp_welcomed") === "1"; } catch (e) {}
    if (!g && !welcomed) { location.replace("#/welcome"); return; }
    const h = new Date().getHours(), hello = h < 12 ? "صباح الخير" : "مساء الخير";
    const name = P.name.trim(), stk = PG.streak(), L = PG.level(), goal = PG.goalState(), nn = NOTI.count();
    const last = byId(PG.d.lastLesson);
    let cont = "";
    if (last && last.title) {
      const ls = lessonsOf(last.grade, last.subject, last.term), k = ls.indexOf(last), p = pos(last.id);
      cont = `<a class="u-cont" href="#/lesson/${esc(last.id)}"><small>كمّل من حيث وقفت</small><b>${esc(last.title)}</b><small>${esc(subjOf(last.subject).name)} · ${esc(termName(last.term))} · الدرس ${ar(k + 1)} من ${ar(ls.length)}</small>
        <span class="r"><span class="m" role="progressbar" aria-label="تقدّمك في الدرس" aria-valuenow="${Math.max(0, p)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(0, p)}%"></i></span><b style="font-size:.9rem;margin:0">${p >= 0 ? ar(p) + "٪" : ""}</b><span class="pl">${sv("play")}</span></span></a>`;
    } else if (g) {
      const first = sortL(LESSONS.filter(l => l.grade === g))[0];
      cont = `<a class="u-cont" href="${first ? "#/lesson/" + esc(first.id) : "#/grade/" + esc(g)}"><small>ابدأ دلوقتي</small><b>افتح أول درس ليك</b><small>${esc(gradeOf(g).name)}</small><span class="r"><span class="m"></span><span class="pl">${sv("play")}</span></span></a>`;
    }
    // عدّاد الامتحانات (من إعدادات لوحة التحكم إن وُجد)، وإلا ترويج لاختبارات الترم
    let exam = "";
    const ed = SETTINGS.examDate && new Date(SETTINGS.examDate + "T08:00:00");
    const days = ed && !isNaN(ed) ? Math.ceil((ed - Date.now()) / 864e5) : -1;
    if (days > 0) exam = `<a class="u-row gold" href="#/exams${g ? "/" + esc(g) : ""}"><span class="ic" style="flex-direction:column;line-height:1"><b style="font-family:var(--f-display);font-size:1.25rem">${ar(days)}</b><small style="font-size:.7rem">${days === 1 || days > 10 ? "يوم" : "أيام"}</small></span><span class="tx"><b>${esc(SETTINGS.examLabel || "باقي على الامتحانات")}</b><small>جرّب نموذج امتحان النهاردة</small></span><span aria-hidden="true">‹</span></a>`;
    else if (window.EXAMS) exam = `<a class="u-row gold" href="#/exams${g ? "/" + esc(g) : ""}"><span class="ic">${sv("flag")}</span><span class="tx"><b>اختبارات الترم</b><small>نماذج امتحانات لكل المواد، وإنت تختار الوقت</small></span><span aria-hidden="true">‹</span></a>`;
    // خطة النهاردة
    const wr = PG.d.wrong.length;
    const plan = [
      { ok: goal.lesson || goal.paid, t: "افتح درس", h: last ? "#/lesson/" + last.id : (g ? "#/grade/" + g : "#/grades"), go: "افتح" },
      { ok: goal.quiz || goal.paid, t: "خلّص نشاط في أي درس", h: last ? "#/diff/lesson/" + last.id : "#/diff", go: "ابدأ" },
      wr ? { ok: false, t: "صحّح " + ar(Math.min(wr, 5)) + " أسئلة غلطت فيها", h: "#/review", go: "راجع" }
         : { ok: false, t: "اقرأ ملخص وحدة", h: "#/summaries", go: "اقرأ" }
    ];
    const nDone = plan.filter(x => x.ok).length;
    const planHtml = plan.map(x => x.ok
      ? `<div class="u-li strike"><span class="u-dot ok">${sv("check")}</span><span class="tx"><b>${esc(x.t)}</b></span></div>`
      : `<a class="u-li" href="${esc(x.h)}"><span class="u-dot"></span><span class="tx"><b>${esc(x.t)}</b></span><span class="go">${x.go}</span></a>`).join("");
    // موادي
    let subs = "";
    if (g) subs = subjectsOfGrade(g).map(s => {
      const u = SUBJ_UI[s.id] || SUBJ_UI._, ls = lessonsOf(g, s.id), op = ls.filter(l => state(l) !== "new").length, pc = ls.length ? Math.round(100 * op / ls.length) : 0;
      return `<a class="u-sub" href="#/list/${esc(g)}/${esc(s.id)}/1"><span class="t"><span class="si" style="background:${u.bg};color:${u.fg}">${sv(u.ic)}</span><b style="font-size:.88rem;color:var(--accent)">${ar(pc)}٪</b></span><b>${esc(s.name)}</b><span class="u-meter"><i style="width:${pc}%"></i></span><small>${op ? "فتحت " + ar(op) + " من " + ar(ls.length) : "ابدأ أول درس"}</small></a>`;
    }).join("");
    const acc = (() => { const a = accGet(); if (!a) return ""; const T = [];
      if (a.ok && (a.role === "driver" || a.role === "principal")) T.push(["bus", "الباص المدرسي", a.role === "driver" ? "ابدأ رحلتك" : "تتبّع كل الباصات", "#/bus"]);
      T.push(["user", a.role === "principal" ? "حسابات المدرسة" : "حساب المدرسة", a.role === "principal" ? "المعلمون وحسابات الباصات" : (ROLE_AR[a.role] || ""), "#/school"]);
      return `<div class="u-sec"><div class="u-sh"><h2>مدرستي${a.school ? " · " + esc(a.school) : ""}</h2></div><div class="u-box u-list">${T.map(t => `<a class="u-li" href="${t[3]}"><span class="sq" style="background:var(--gold-soft);color:var(--on-gold)">${sv(t[0])}</span><span class="tx"><b>${esc(t[1])}</b><small>${esc(t[2])}</small></span><span class="chev">‹</span></a>`).join("")}</div></div>`; })();
    const tool = (h, ic, bg, fg, t) => `<a class="u-tool" href="${h}"><span style="background:${bg};color:${fg}">${sv(ic)}</span>${t}</a>`;
    view.innerHTML = `<header class="u-top"><div class="who"><span>${hello}</span><h1>${name ? "أهلًا يا " + esc(name) : "أهلًا بيك"}</h1></div>
        <a class="u-chipbtn" href="#/welcome" aria-label="غيّر الصف">${g ? esc(gradeOf(g).name) : "اختار صفك"}</a>
        <button class="u-chipbtn" id="themeBtn" type="button" aria-label="المظهر"></button>
        <a class="u-chipbtn" href="#/notices" aria-label="${nn ? "الإشعارات، " + nn + " جديد" : "الإشعارات"}">${sv("bell")}${nn ? `<span class="nbdg">${ar(nn)}</span>` : ""}</a></header>
      <a class="u-searchbar" href="#/search">${sv("search")}<span>ابحث عن درس أو ملخص أو اختبار</span></a>
      <div class="u-pills"><a class="u-pill f" href="#/me/streak">${sv("flame")}${stk ? ar(stk) + (stk === 1 ? " يوم" : stk === 2 ? " يومين" : stk <= 10 ? " أيام" : " يوم") + " ورا بعض" : "ابدأ سلسلتك النهاردة"}</a><a class="u-pill p" href="#/me/path">${sv("star")}${ar(PG.d.pts)} نقطة · مستوى ${ar(L.cur.n)}</a><a class="u-pill g" href="#/me">${sv("cup")}${ar(BADGES.filter(x => PG.d.badges[x.id]).length)} شارة</a></div>
      <div class="u-home">
      ${cont ? `<div class="u-sec">${cont}</div>` : ""}
      ${exam ? `<div class="u-sec">${exam}</div>` : ""}
      <div class="u-sec half"><div class="u-sh"><h2>خطتك النهاردة</h2><span>${ar(nDone)} من ${ar(plan.length)}</span></div><div class="u-box u-list">${planHtml}</div></div>
      <div class="u-sec half"><h2 style="margin:0;font-family:var(--f-display);font-size:1.12rem">ذاكر بطريقتك</h2><div class="u-tools">
        ${tool("#/exams", "flag", "#2457d6", "#fff", "اختبارات")}${tool("#/summaries", "openbook", "#7be0a8", "#0b3a22", "ملخصات")}${tool("#/diff", "bars", "#ffb02e", "#3b2600", "أنشطة")}${tool("#/review", "refresh", "#ff8fb1", "#4a0a22", "غلطاتي")}${tool("#/notes", "book", "#e8eeff", "#1a3fa0", "مذكراتي")}${tool("#/card", "cup", "#fff3dc", "#7a4a00", "بطاقة نتيجتي")}</div></div>
      <div class="u-sec half"><a class="u-lvl" href="#/me/path"><span class="ic">${sv("cup")}</span><span class="tx"><b>${esc(L.cur.name)} · المستوى ${ar(L.cur.n)}</b><span class="u-meter"><i style="width:${L.pct}%"></i></span><small>${ar(PG.d.pts)} نقطة${L.nxt ? " · باقي " + ar(L.left) + " للمستوى " + ar(L.nxt.n) : " · أعلى مستوى"}</small></span></a></div>
      ${g ? `<div class="u-sec"><div class="u-sh"><h2>موادي</h2><a href="#/grade/${esc(g)}">كل المواد</a></div><div class="u-subs">${subs}</div></div>`
          : `<div class="u-sec"><a class="u-btn" href="#/welcome">اختار صفك عشان نوريك موادك</a></div>`}
      ${acc}
      </div>
      <div class="u-sec"><div class="u-pair">${SITE.faqLabel ? `<a class="u-big mint" href="#/faq">${sv("help")}${esc(SITE.faqLabel)}</a>` : ""}<button class="u-big line" id="shareBtn" type="button">${sv("share")}شارك المنصة</button></div></div>
      <div class="u-foot"><a href="#/privacy">سياسة الخصوصية</a></div>
      <p class="foot" style="margin:0 0 8px;font-size:.85rem">${esc(SITE.footerText || "")}</p>`;
    document.getElementById("shareBtn").onclick = share;
    const tb = document.getElementById("themeBtn"); if (tb) { tb.onclick = cycleTheme; paintTheme(); }
  }

  /* ---------- مواد الصف ---------- */
  function gradePage(gid) {
    const subs = subjectsOfGrade(gid);
    if (!subs.length) { location.replace("#/grades"); return; }
    document.title = gradeOf(gid).name + " · " + SITE.name;
    view.innerHTML = `<div class="u-band"><div class="r1">${back("#/")}<span class="ttl"><h1>${esc(gradeOf(gid).name)}</h1><span>${ar(subs.length)} ${subs.length > 10 ? "مادة" : "مواد"} · اختار المادة</span></span><a class="u-chipbtn" style="background:rgba(255,255,255,.16);color:#fff;box-shadow:none" href="#/grades">صف تاني</a></div></div>
      <div class="u-sec"><div class="u-subs">${subs.map(s => {
        const u = SUBJ_UI[s.id] || SUBJ_UI._, ls = lessonsOf(gid, s.id), op = ls.filter(l => state(l) !== "new").length, pc = ls.length ? Math.round(100 * op / ls.length) : 0;
        return `<a class="u-sub" href="#/list/${esc(gid)}/${esc(s.id)}/1"><span class="t"><span class="si" style="background:${u.bg};color:${u.fg}">${sv(u.ic)}</span><b style="font-size:.88rem;color:var(--accent)">${ar(pc)}٪</b></span><b>${esc(s.name)}</b><span class="u-meter"><i style="width:${pc}%"></i></span><small>${lessonsWord(ls.length)}</small></a>`;
      }).join("")}</div></div><div style="height:20px"></div>`;
  }

  /* ---------- صفحة المادة: وحدات وتقدّم ---------- */
  function subjectPage(g, s, t) {
    t = t == 2 ? 2 : 1;
    const all = lessonsOf(g, s);
    if (!all.length) { location.replace("#/grade/" + g); return; }
    const hasT = x => all.some(l => l.term == x);
    if (!hasT(t)) t = hasT(1) ? 1 : 2;
    document.title = subjOf(s).name + " · " + gradeOf(g).name + " · " + SITE.name;
    const ls = lessonsOf(g, s, t), op = ls.filter(l => state(l) !== "new").length, pc = ls.length ? Math.round(100 * op / ls.length) : 0;
    const wr = PG.d.wrong.filter(w => w.subject === subjOf(s).name || w.subject === s).length;
    const units = unitsOf(g, s, t);
    // الدرس الحالي: آخر درس اتفتح في المادة دي، وإلا أول درس مش خلصان
    let cur = byId(PG.d.lastLesson);
    if (!cur || cur.grade !== g || cur.subject !== s || cur.term != t) cur = ls.find(l => state(l) !== "done") || null;
    const unitHtml = units.map((u, k) => {
      const done = u.lessons.filter(l => state(l) === "done").length, opened = u.lessons.filter(l => state(l) !== "new").length;
      const isCur = cur && u.lessons.indexOf(cur) >= 0, all = done === u.lessons.length;
      const uid = u.lessons[0] && u.lessons[0].id.replace(/-\d+$/, ""), uu = uid && UN.find(x => x.id === uid);
      const rows = u.lessons.map((l, i) => {
        const stt = state(l), now = cur === l;
        const dot = stt === "done" ? `<span class="u-dot ok">${sv("check")}</span>` : now ? `<span class="u-dot now"></span>` : `<span class="u-dot">${ar(i + 1)}</span>`;
        const b = bestOf(l), p = pos(l.id);
        const sub = now && p > 0 && p < 100 ? `<small style="color:var(--accent);font-weight:700">شاهدت ${ar(p)}٪ · كمّل</small>`
          : stt === "done" ? `<small>خلصته${b.any ? " · أفضل نتيجة " + ar(Math.round(b.best * 100)) + "٪" : ""}</small>`
          : stt === "started" ? `<small>فتحته${b.any ? " · أنشطة " + ar(Math.round(b.best * 100)) + "٪" : ""}</small>` : `<small>لسه ماابتدتش</small>`;
        return `<a class="u-li${now ? " cur" : ""}" href="#/lesson/${esc(l.id)}">${dot}<span class="tx"><b>${esc(l.title)}</b>${sub}</span>${now ? `<span class="play">${sv("play")}</span>` : ""}</a>`;
      }).join("");
      const extra = [];
      if (uu && tCount(uu)) extra.push(`<a class="u-li" href="#/test/${esc(uu.id)}"><span class="sq" style="background:var(--gold-soft);color:var(--on-gold)">${sv("flag")}</span><span class="tx"><b>اختبار الوحدة</b><small>${cnt("q", tCount(uu))}${PG.d.best["test:" + uu.id + ":"] ? " · أفضل نتيجة " + ar(PG.d.best["test:" + uu.id + ":"].s) : ""}</small></span><span class="chev">‹</span></a>`);
      if (uu && hasLv(uu) && !SETTINGS.hideDiff) extra.push(`<a class="u-li" href="#/diff/unit/${esc(uu.id)}"><span class="sq" style="background:#ffd3de;color:#5a1030">${sv("bars")}</span><span class="tx"><b>أنشطة نهاية الوحدة</b><small>${esc(lvNames(uu))}</small></span><span class="chev">‹</span></a>`);
      extra.push(`<a class="u-li" href="#/summary/${esc(g)}/${t}/${esc(s)}/${u.n}"><span class="sq" style="background:#d7f5e4;color:#0b3a22">${sv("openbook")}</span><span class="tx"><b>ملخص الوحدة والخريطة الذهنية</b></span><span class="chev">‹</span></a>`);
      return `<details class="u-unit"${isCur || (!cur && k === 0) ? " open" : ""}><summary>
        <span class="no${all ? " ok" : isCur ? " on" : ""}">${all ? sv("check") : ar(u.n || k + 1)}</span>
        <span class="tx"><b>${esc(u.title)}</b>${opened ? `<span class="u-meter" style="height:5px"><i style="width:${Math.round(100 * opened / u.lessons.length)}%"></i></span>` : ""}<small>${lessonsWord(u.lessons.length)}${done ? " · خلصت " + ar(done) : opened ? " · فتحت " + ar(opened) : ""}</small></span>
        <span class="ar" aria-hidden="true">⌄</span></summary><div class="in">${rows}${extra.join("")}</div></details>`;
    }).join("");
    const deg = Math.round(3.6 * pc);
    view.innerHTML = `<div class="u-band"><div class="r1">${back("#/grade/" + g)}<span class="ttl"><h1>${esc(subjOf(s).name)}</h1><span>${esc(gradeOf(g).name)}</span></span>
        <span class="u-ring" style="background:conic-gradient(var(--gold) 0 ${deg}deg,rgba(255,255,255,.22) ${deg}deg 360deg)" role="img" aria-label="فتحت ${pc}٪ من دروس الفصل"><span>${ar(pc)}٪</span></span></div>
      <div class="u-seg" role="group" aria-label="الفصل الدراسي">${[1, 2].map(x => hasT(x) ? `<a class="${x === t ? "on" : ""}" aria-current="${x === t}" href="#/list/${esc(g)}/${esc(s)}/${x}">${termName(x)}</a>` : `<a aria-disabled="true" style="opacity:.5">${termName(x)}</a>`).join("")}</div>
      <div class="u-short">${window.EXAMS ? `<a href="#/exams/${esc(g)}/${t}/${esc(s)}">${sv("flag")}اختبار الترم</a><a href="#/summaries/${esc(g)}/${t}/${esc(s)}">${sv("openbook")}الملخصات</a>` : ""}<a href="#/review">${sv("refresh")}غلطاتي${wr ? " (" + ar(wr) + ")" : ""}</a></div></div>
      <div class="u-sec">${unitHtml || `<div class="empty">لا يوجد محتوى هنا بعد.</div>`}</div><div style="height:20px"></div>`;
  }

  /* ---------- صفحة الدرس ---------- */
  function lessonPage(id) {
    const l = LESSONS.find(x => x.id === id);
    if (!l) { location.hash = ""; return; }
    document.title = l.title + " · " + SITE.name;
    const ls = lessonsOf(l.grade, l.subject, l.term), k = ls.indexOf(l), prev = ls[k - 1], next = ls[k + 1];
    const units = unitsOf(l.grade, l.subject, l.term), u = units.find(x => x.lessons.indexOf(l) >= 0);
    const inU = u ? u.lessons.indexOf(l) : -1;
    const vb = PG.visit(l.id);
    const b = bestOf(l), p = pos(l.id);
    const s1 = p === 100 ? "ok" : "on", s3 = b.best >= 0.6 ? "ok" : b.any ? "on" : "";
    const steps = `<div class="u-steps"><div class="${s1}"><i></i>الشرح</div><div class="ok"><i></i>الملخص</div><div class="${s3}"><i></i>الأنشطة</div></div>`;
    let media = "";
    if (l.video) media = `<div class="video" style="margin:0;box-shadow:none"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(l.video)}" allowfullscreen loading="lazy" title="${esc(l.title)}"></iframe></div>`;
    if (l.page) media += `<a class="u-vid" href="${esc(l.page)}"><span class="tag">شرح متحرك وتفاعلي${p === 100 ? " · اتشاف" : p > 0 ? " · شاهدت " + ar(p) + "٪" : ""}</span><span class="r"><span class="pl">${sv("play")}</span><span><b>${p > 0 ? "كمّل الشرح" : "ابدأ الدرس التفاعلي"}</b><small>${esc(l.title)}</small></span></span></a>`;
    const notes = (l.notes || []).length ? `<div class="u-key"><div class="u-sh"><h2>أهم النقاط</h2>${u && window.EXAMS ? `<a href="#/summary/${esc(l.grade)}/${l.term}/${esc(l.subject)}/map-${u.n}">الخريطة الذهنية</a>` : ""}</div>${realSum(l) ? `<p>${esc(realSum(l))}</p>` : ""}<ul>${l.notes.map(n => `<li>${leaf(n)}</li>`).join("")}</ul></div>` : "";
    const ex = (l.exercises || []).length ? `<div class="u-box" style="padding:16px"><h2 style="margin:0 0 6px;font-family:var(--f-display);font-size:1.05rem">تمارين</h2><ol class="ex">${l.exercises.map(x => `<li>${esc(x)}</li>`).join("")}</ol></div>` : "";
    const lv = hasLv(l) && !SETTINGS.hideDiff ? `<div class="u-sec" style="padding-inline:0"><div class="u-sh"><h2>${esc(SITE.diffLabel || "الأنشطة")}</h2><a href="#/diff/lesson/${esc(l.id)}">التفاصيل</a></div><div class="u-lv">${LEVELS.filter(x => lvCount(l, x.id)).map(x => {
      const sN = lvStars(l, x.id);
      return `<a class="${x.id}" href="#/run/lesson/${esc(l.id)}/${x.id}"><b>${esc(x.name)}</b><small>${cnt("q", lvCount(l, x.id))}</small><span class="st" aria-label="${sN} من ٣ نجوم">${[1, 2, 3].map(i => STAR(i <= sN ? "" : "dim")).join("")}</span></a>`;
    }).join("")}</div></div>` : "";
    const tools = [];
    if (hasLv(l)) tools.push(`<a class="u-li" href="#/print/${esc(l.id)}/all">${sv("card")}<span class="tx"><b>ورقة عمل للطباعة</b></span><span class="chev">‹</span></a>`, `<a class="u-li" href="#/print/${esc(l.id)}/all/key">${sv("check")}<span class="tx"><b>الحل النموذجي</b></span><span class="chev">‹</span></a>`);
    if (l.pdf) tools.push(`<a class="u-li" href="${esc(l.pdf)}" target="_blank" rel="noopener">${sv("openbook")}<span class="tx"><b>ملف التحضير</b></span><span class="chev">‹</span></a>`);
    const myNotes = PG.d.notes.filter(n => n.lesson === l.id).length;
    tools.push(`<details class="u-note"><summary class="u-li" style="cursor:pointer;list-style:none">${sv("book")}<span class="tx"><b>اكتب ملاحظة</b>${myNotes ? `<small>عندك ${ar(myNotes)} في مذكراتي</small>` : ""}</span><span class="chev">⌄</span></summary>
      <div style="padding:4px 0 12px;display:flex;flex-direction:column;gap:8px"><textarea id="lnote" rows="3" placeholder="دوّن اللي فهمته أو اللي عايز تراجعه" dir="auto" aria-label="ملاحظتك"></textarea>
      <label class="u-chk" style="min-height:36px"><input type="checkbox" id="lrev"> للمراجعة</label><button class="u-btn" id="lsave" type="button">احفظ في مذكراتي</button></div></details>`);
    const lbar = `<div class="u-lbar">${back("#/list/" + l.grade + "/" + l.subject + "/" + l.term)}<span class="ttl"><small>${esc(subjOf(l.subject).name)}${u ? " · " + esc(u.short || u.title) : ""} · الدرس ${ar(inU >= 0 ? inU + 1 : k + 1)} من ${ar(u ? u.lessons.length : ls.length)}</small><b>${esc(l.title)}</b></span></div>`;
    view.innerHTML = lbar + `<div class="page" style="padding-bottom:110px;display:flex;flex-direction:column;gap:16px">${steps}
      <div class="u-lgrid"><div style="display:flex;flex-direction:column;gap:16px">${media}${notes}${ex}</div>
      <div style="display:flex;flex-direction:column;gap:16px">${lv}<div><h2 style="margin:0 0 8px;font-family:var(--f-display);font-size:1.12rem">أدوات الدرس</h2><div class="u-box u-list">${tools.join("")}</div></div></div></div></div>
      <div class="u-dock">${prev ? `<a class="p" href="#/lesson/${esc(prev.id)}" aria-label="الدرس السابق: ${esc(prev.title)}">→ السابق</a>` : ""}${next ? `<a class="n" href="#/lesson/${esc(next.id)}"><span>الدرس التالي</span> ←</a>` : `<a class="n" href="#/list/${esc(l.grade)}/${esc(l.subject)}/${l.term}"><span>رجوع لدروس المادة</span></a>`}</div>`;
    const vm = []; if (vb.bonus) vm.push("خلصت هدف النهاردة: +١٠ نقاط"); if (vb.length) vm.push("شارة جديدة: " + vb.map(x => x.t).join("، ")); if (vm.length) toast(vm.join(" · "));
    document.getElementById("lsave").onclick = () => {
      const ta = document.getElementById("lnote"), tx = ta.value.trim();
      if (!tx) { toast("اكتب ملاحظتك الأول"); return; }
      const nb = PG.addNote({ lesson: l.id, title: l.title, subject: l.subject, text: tx, review: document.getElementById("lrev").checked });
      ta.value = ""; document.getElementById("lrev").checked = false;
      toast(nb.length ? "شارة جديدة: " + nb[0].t : "اتحفظت في مذكراتي");
    };
  }

  /* ---------- حسابي ---------- */
  function account() {
    document.title = "حسابي · " + SITE.name;
    const P = PREF.load(), L = PG.level(), nm = P.name.trim(), stk = PG.streak();
    const opened = Object.keys(PG.d.opened).length;
    const got = BADGES.filter(b => PG.d.badges[b.id]), next = BADGES.find(b => !PG.d.badges[b.id]);
    const badges = got.slice(-3).map(b => `<a href="#/me"><span>${sv(b.ic)}</span>${esc(b.t)}</a>`).join("") + (next ? `<a class="lk" href="#/me"><span>${sv("dash")}</span>جاية: ${esc(next.t)}</a>` : "");
    const t = getTheme();
    const a = accGet();
    view.innerHTML = `<div class="u-band dark"><div class="r1"><span class="u-av" aria-hidden="true">${esc(nm ? nm.charAt(0) : "؟")}</span><span class="ttl" style="padding-inline-start:8px"><h1>${nm ? esc(nm) : "حسابي"}</h1><span>${P.grade ? esc(gradeOf(P.grade).name) + " · " : ""}مستوى ${ar(L.cur.n)}: ${esc(L.cur.name)}</span></span><a class="u-chipbtn" style="background:rgba(255,255,255,.14);color:#fff;box-shadow:none" href="#/settings">تعديل</a></div>
      <div><div style="display:flex;justify-content:space-between;font-size:.82rem;margin-bottom:6px"><span>${ar(PG.d.pts)} نقطة</span><span style="opacity:.85">${L.nxt ? "باقي " + ar(L.left) + " للمستوى " + ar(L.nxt.n) : "أعلى مستوى"}</span></div><div class="meter2" role="progressbar" aria-label="التقدم للمستوى التالي" aria-valuenow="${L.pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${L.pct}%"></i></div></div>
      <div class="u-stats"><div><b>${ar(stk)}</b><small>أيام ورا بعض</small></div><div><b>${ar(opened)}</b><small>درس فتحته</small></div><div><b>${ar(got.length)}</b><small>شارة من ${ar(BADGES.length)}</small></div></div></div>
      <div class="u-sec"><div class="u-sh"><h2>شاراتي</h2><a href="#/me">كل الإنجازات</a></div><div class="u-badges">${badges || `<a class="lk" href="#/me"><span>${sv("star")}</span>افتح أول درس وخد أول شارة</a>`}</div></div>
      <div class="u-sec"><h2 style="margin:0;font-family:var(--f-display);font-size:1.12rem">مذاكرتي</h2><div class="u-box u-list">
        <a class="u-li" href="#/review"><span class="sq" style="background:#ffd3de;color:#5a1030">${sv("refresh")}</span><span class="tx"><b>أسئلة غلطت فيها</b></span><b style="color:var(--bad)">${ar(PG.d.wrong.length)}</b></a>
        <a class="u-li" href="#/notes"><span class="sq" style="background:color-mix(in srgb,var(--btn) 14%,var(--surface));color:var(--accent)">${sv("book")}</span><span class="tx"><b>مذكراتي وملاحظاتي</b></span><b style="color:var(--muted)">${ar(PG.d.notes.length)}</b></a>
        <a class="u-li" href="#/card"><span class="sq" style="background:#d7f5e4;color:#0b3a22">${sv("card")}</span><span class="tx"><b>بطاقة نتيجتي</b><small>شاركها مع أهلك</small></span><span class="chev">‹</span></a>
        <a class="u-li" href="#/me/streak"><span class="sq" style="background:var(--gold-soft);color:var(--on-gold)">${sv("flame")}</span><span class="tx"><b>السلسلة والمستويات</b></span><span class="chev">‹</span></a></div></div>
      <div class="u-sec"><h2 style="margin:0;font-family:var(--f-display);font-size:1.12rem">الإعدادات</h2><div class="u-box u-list">
        <div class="u-li"><span class="tx"><b>المظهر</b></span><span class="u-segs" id="aTheme">${[["auto", "تلقائي"], ["light", "فاتح"], ["dark", "غامق"]].map(x => `<button type="button" data-t="${x[0]}" class="${t === x[0] ? "on" : ""}" aria-pressed="${t === x[0]}">${x[1]}</button>`).join("")}</span></div>
        <a class="u-li" href="#/welcome"><span class="tx"><b>الصف</b><small>${P.grade ? esc(gradeOf(P.grade).name) : "لسه مااخترتش"}</small></span><span class="chev">‹</span></a>
        <a class="u-li" href="#/settings"><span class="tx"><b>كل الإعدادات</b><small>الاسم، الصوت، الاهتزاز، التثبيت، مسح التقدّم</small></span><span class="chev">‹</span></a>
        <a class="u-li" href="#/school"><span class="tx"><b>${a ? esc(a.name || "حساب المدرسة") : "دخول المدارس والمعلمين"}</b>${a ? `<small>${esc((ROLE_AR[a.role] || "") + (a.school ? " · " + a.school : ""))}</small>` : ""}</span><span class="chev">‹</span></a></div></div>
      <div class="u-foot">${SITE.faqLabel ? `<a href="#/faq">${esc(SITE.faqLabel)}</a>` : ""}<a href="#/privacy">الخصوصية</a></div>`;
    document.getElementById("aTheme").onclick = e => { const b = e.target.closest("button[data-t]"); if (!b) return;
      try { localStorage.setItem(THEME_KEY, b.dataset.t); } catch (x) {} applyTheme(b.dataset.t);
      document.querySelectorAll("#aTheme button").forEach(x => { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); }); };
  }

  /* ---------- غلطاتي ---------- */
  function review(a, b) {
    document.title = "غلطاتي · " + SITE.name;
    const w = PG.d.wrong;
    const asQ = x => Object.assign({}, x.q, { _lid: x.lesson || "", _lv: x.level || "" });
    if (a === "run" && w.length) {
      const pool = b ? w.filter(x => x.subject === b) : w;
      const pick = pool.slice().sort(() => Math.random() - 0.5).slice(0, 10);
      return runSession({ title: "غلطاتي", sub: "صحّح أسئلة غلطت فيها قبل كده", questions: pick.map(asQ), seconds: 0, review: true,
        extra: `<button class="btn2" onclick="location.hash='#/review'">رجوع لغلطاتي</button>` });
    }
    if (a === "q" && w[+b]) return runSession({ title: "غلطاتي", sub: w[+b].title || "", questions: [asQ(w[+b])], seconds: 0, review: true,
      extra: `<button class="btn2" onclick="location.hash='#/review'">رجوع لغلطاتي</button>` });
    const week = Date.now() - 7 * 864e5;
    const subs = [...new Set(w.map(x => x.subject).filter(Boolean))];
    const subjName = x => (SUBJECTS.find(s => s.id === x) || {}).name || x;
    const card = (x, i) => { const l = x.lesson && byId(x.lesson);
      return `<div class="u-box u-wq" data-s="${esc(x.subject || "")}"><div class="m"><span>${esc(x.title || (l && l.title) || "")}${x.level ? " · " + esc((LEVELS.find(v => v.id === x.level) || {}).name || "") : ""}</span></div>
        <b>${esc(x.q.q)}</b><div class="r"><a class="a" href="#/review/q/${i}">حلّه تاني</a>${l && l.grade ? `<a class="b" href="#/lesson/${esc(l.id)}">افتح الدرس</a>` : ""}</div></div>`; };
    view.innerHTML = `<div class="u-band pink"><div class="r1">${back()}<span class="ttl" style="text-align:center"><h1>غلطاتي</h1></span><span style="width:44px"></span></div>
      <p style="margin:0;text-align:center;line-height:1.6">كل سؤال تحلّه صح هنا بيتشال من القايمة</p>
      <div class="u-stats"><div style="background:rgba(255,255,255,.45)"><b>${ar(w.length)}</b><small>سؤال لسه</small></div><div style="background:rgba(255,255,255,.45)"><b>${ar(w.filter(x => x.ts > week).length)}</b><small>اتضافوا الأسبوع ده</small></div><div style="background:rgba(255,255,255,.45)"><b>${ar(subs.length)}</b><small>${subs.length === 1 ? "مادة" : "مواد"}</small></div></div></div>
      <div class="u-sec">${w.length ? `<a class="u-btn" id="rRun" href="#/review/run">${sv("refresh")}${w.length === 1 ? "حلّ السؤال تاني" : w.length === 2 ? "راجع السؤالين" : "راجع " + ar(Math.min(10, w.length)) + " أسئلة عشوائية"}</a>
        ${subs.length > 1 ? `<div class="u-fchips" role="group" aria-label="المادة"><button class="on" data-f="">الكل ${ar(w.length)}</button>${subs.map(s => `<button data-f="${esc(s)}">${esc(subjName(s))} ${ar(w.filter(x => x.subject === s).length)}</button>`).join("")}</div>` : ""}
        <div id="rList" style="display:flex;flex-direction:column;gap:10px">${w.map(card).reverse().join("")}</div>`
        : `<div class="u-empty">${sv("check")}<b>مفيش غلطات، برافو!</b><span>الأسئلة اللي بتغلط فيها في الأنشطة والاختبارات بتتحفظ هنا عشان تحلها تاني.</span><a class="u-btn" style="margin-top:8px" href="${myGrade() ? "#/grade/" + esc(myGrade()) : "#/grades"}">افتح درس جديد</a></div>`}</div><div style="height:20px"></div>`;
    const fc = view.querySelector(".u-fchips");
    if (fc) fc.onclick = e => { const bt = e.target.closest("button[data-f]"); if (!bt) return;
      fc.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === bt));
      view.querySelectorAll("#rList [data-s]").forEach(c => c.hidden = !!bt.dataset.f && c.dataset.s !== bt.dataset.f);
      document.getElementById("rRun").href = "#/review/run" + (bt.dataset.f ? "/" + encodeURIComponent(bt.dataset.f) : ""); };
  }

  /* ---------- البحث ---------- */
  function search(q0) {
    document.title = "البحث · " + SITE.name;
    const g = myGrade();
    view.innerHTML = `<div class="u-sbar"><div class="r1">${back("#/")}<label>${sv("search")}<input id="sq" type="search" enterkeyhint="search" autocomplete="off" aria-label="ابحث" placeholder="ابحث عن درس أو ملخص أو اختبار" value="${esc(q0 || "")}"></label></div>
      ${g ? `<label class="u-chk"><input type="checkbox" id="sMine" checked>في ${esc(gradeOf(g).name)} بس</label>` : ""}</div><div id="sRes"></div>`;
    const qi = document.getElementById("sq"), out = document.getElementById("sRes"), mine = document.getElementById("sMine");
    const hl = (t, ws) => { let s = esc(t); ws.forEach(w => { if (w.length < 2) return; const re = new RegExp("(" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "g"); s = s.replace(re, '<mark class="u-hl">$1</mark>'); }); return s; };
    function paint() {
      const q = qi.value.trim();
      if (!q) {
        const rec = lsGet("mp_recent_q", []);
        out.innerHTML = rec.length ? `<div class="u-sec"><div class="u-sh"><h2>آخر عمليات بحث</h2></div><div class="u-recent">${rec.map(r => `<button type="button" data-q="${esc(r)}">${esc(r)}</button>`).join("")}</div></div>` : `<div class="u-sec"><div class="u-empty"><b>دوّر على أي حاجة</b><span>اسم درس، أو كلمة زي "الكثافة" أو "الفاعل".</span></div></div>`;
        out.querySelectorAll("[data-q]").forEach(b => b.onclick = () => { qi.value = b.dataset.q; paint(); });
        return;
      }
      const onlyG = mine && mine.checked ? g : "";
      const ws = q.split(/\s+/).filter(Boolean), nq = normAr(q);
      const les = searchLessons(q).filter(l => !onlyG || l.grade === onlyG).slice(0, 8);
      const uns = UN.filter(u => (!onlyG || u.grade === onlyG) && normAr(u.title).includes(nq)).slice(0, 6);
      const lessonUnit = u => { const l = LESSONS.find(x => x.id.replace(/-\d+$/, "") === u.id); return l ? l.unit : null; };
      const sums = uns.map(u => ({ u, n: lessonUnit(u) })).filter(x => x.n != null);
      const tests = uns.filter(u => tCount(u));
      const sec = (t, n, body) => n ? `<div class="u-sec"><div class="u-sh"><h2 style="font-size:1rem;color:var(--muted)">${t}</h2></div>${body}</div>` : "";
      const res = sec("دروس", les.length, `<div class="u-box u-list">${les.map(l => { const u = SUBJ_UI[l.subject] || SUBJ_UI._; return `<a class="u-li" href="#/lesson/${esc(l.id)}"><span class="sq" style="background:${u.bg};color:${u.fg}">${sv("play")}</span><span class="tx"><b>${hl(l.title, ws)}</b><small>${esc(subjOf(l.subject).name)} · ${esc(gradeOf(l.grade).name)} · ${termName(l.term)}</small></span></a>`; }).join("")}</div>`)
        + sec("ملخصات", sums.length, `<div class="u-box u-list">${sums.map(x => `<a class="u-li" href="#/summary/${esc(x.u.grade)}/${x.u.term}/${esc(x.u.subject)}/${x.n}"><span class="sq" style="background:#d7f5e4;color:#0b3a22">${sv("openbook")}</span><span class="tx"><b>${hl(x.u.title, ws)}</b><small>${esc(subjOf(x.u.subject).name)} · ${esc(gradeOf(x.u.grade).name)} · ملخص وخريطة ذهنية</small></span></a>`).join("")}</div>`)
        + sec("اختبارات", tests.length, `<div class="u-box u-list">${tests.map(u => `<a class="u-li" href="#/test/${esc(u.id)}"><span class="sq" style="background:var(--gold-soft);color:var(--on-gold)">${sv("flag")}</span><span class="tx"><b>اختبار ${hl(u.title, ws)}</b><small>${esc(subjOf(u.subject).name)} · ${cnt("q", tCount(u))}</small></span></a>`).join("")}</div>`);
      out.innerHTML = res || `<div class="u-sec"><div class="u-empty"><b>مالقيناش حاجة</b><span>جرّب كلمة تانية${onlyG ? "، أو شيل علامة «في صفّي بس»" : ""}.</span></div></div>`;
      out.querySelectorAll("a").forEach(a => a.addEventListener("click", () => { const r = lsGet("mp_recent_q", []).filter(x => x !== q); r.unshift(q); lsSet("mp_recent_q", r.slice(0, 6)); }));
    }
    qi.oninput = paint; if (mine) mine.onchange = paint;
    paint(); setTimeout(() => qi.focus(), 50);
  }

  /* ---------- الإشعارات ---------- */
  function notices() {
    document.title = "الإشعارات · " + SITE.name;
    const sn = NOTI.seen(), ad = NOTI.admin(), sm = NOTI.smart();
    const icFor = h => /review/.test(h || "") ? ["refresh", "#ffd3de", "#5a1030"] : ["flame", "var(--gold-soft)", "var(--on-gold)"];
    const item = (n, isNew, ic) => { const tag = n.link ? "a" : "div";
      return `<${tag} class="u-nt${isNew ? " new" : ""}"${n.link ? ` href="${esc(n.link)}"` : ""}><span class="ic" style="background:${ic[1]};color:${ic[2]}">${sv(ic[0])}</span><span class="tx"><b>${esc(n.title)}</b>${n.body ? `<p>${esc(n.body)}</p>` : ""}${n.date ? `<small>${esc(n.date)}</small>` : ""}</span></${tag}>`; };
    const fresh = ad.filter(n => !sn.includes(n.id)), old = ad.filter(n => sn.includes(n.id));
    view.innerHTML = `<div class="u-sbar"><div class="r1">${back("#/")}<h1 style="flex:1;margin:0;font-family:var(--f-display);font-size:1.3rem">الإشعارات</h1>${fresh.length ? `<button type="button" id="nAll" style="border:0;background:none;color:var(--accent);font:inherit;font-weight:700;font-size:.88rem;min-height:44px">علّم الكل كمقروء</button>` : ""}</div></div>
      <div class="u-sec">
      ${sm.length ? `<div class="u-sh"><h2 style="font-size:.95rem;color:var(--muted)">تذكيرات ليك</h2></div>` + sm.map(x => item({ title: x.t, body: x.b, link: x.h }, false, icFor(x.h))).join("") : ""}
      ${fresh.length ? `<div class="u-sh"><h2 style="font-size:.95rem;color:var(--muted)">جديد</h2></div>` + fresh.map(n => item({ title: n.title, body: n.body, link: n.link, date: n.from }, true, ["bell", "var(--btn)", "#fff"])).join("") : ""}
      ${old.length ? `<div class="u-sh"><h2 style="font-size:.95rem;color:var(--muted)">قبل كده</h2></div>` + old.map(n => item({ title: n.title, body: n.body, link: n.link, date: n.from }, false, ["bell", "var(--paper)", "var(--muted)"])).join("") : ""}
      ${!sm.length && !ad.length ? `<div class="u-empty">${sv("bell")}<b>مفيش جديد دلوقتي</b><span>هنبلغك هنا بجداول الامتحانات وأخبار المنصة.</span></div>` : ""}
      </div><div style="height:20px"></div>`;
    const na = document.getElementById("nAll");
    NOTI.markSeen();
    if (na) na.onclick = () => notices();
  }

  /* ---------- الربط مع route() ---------- */
  window.UI = {
    navMount, navKey: p => NAV_OF[p || ""],
    route(p, a, b, c) {
      if (!p) { home(); return true; }
      if (p === "welcome") { welcome(a); return true; }
      if (p === "search") { search(a); return true; }
      if (p === "account") { account(); return true; }
      if (p === "review") { review(a, b); return true; }
      if (p === "notices") { notices(); return true; }
      if (p === "grade" && a) { gradePage(a); return true; }
      if (p === "list" && a && b) { subjectPage(a, b, c); return true; }
      if (p === "lesson" && a) { lessonPage(a); return true; }
      if (p === "subject" && a) {
        const g = myGrade();
        if (g && LESSONS.some(l => l.grade === g && l.subject === a)) { location.replace("#/list/" + g + "/" + a + "/1"); return true; }
        return false;
      }
      return false;
    }
  };
})();
