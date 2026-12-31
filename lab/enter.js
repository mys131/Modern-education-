/* دخول المختبر: مقطع مرسوم (lab/enter.mp4) يتوقف عند كل أداة حتى يضغط عليها الطالب.
   يُحمَّل من lab.js مرة واحدة في اليوم. LABENTER(done): done(true) = انتهى أو تُخطّي، done(false) = تعذّر التحميل.
   مجسّم اليد في المقطع: رخصة MIT، انظر lab/enter-license.txt */
(function () {
  "use strict";
  const FPS = 28, A = 540 / 1168, V = "?v=1";
  // نهاية كل جزء بالإطارات؛ بعد المعطف والقفازات ٤ إطارات ثابتة تحتمل تأخر التوقف
  const END = [76, 145, 247], HOLD = 4 / FPS;
  const N = ["المعطف", "القفازات", "النظارة"], RING = [[25.5, 43], [51, 85], [76, 36]];
  const ASK = ["اضغط على المعطف لترتديه", "أحسنت، اضغط الآن على القفازات", "بقيت النظارة، اضغط عليها"];
  const HIT = [[3, 25, 46, 37], [27, 79, 48, 13], [62, 29, 27, 13]];
  const CSS = `
#labIn{position:fixed;inset:0;z-index:900;background:#0b1216;color:#fff;overflow:hidden;display:flex;align-items:center;justify-content:center;transition:opacity .35s;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
#labIn:focus{outline:0}#labIn.bye{opacity:0;pointer-events:none}
#labIn .bx{position:relative;flex:none;direction:ltr}#labIn img,#labIn video{position:absolute;inset:0;width:100%;height:100%;display:block}#labIn video{opacity:0}#labIn video.on{opacity:1}
#labIn .ht{position:absolute;border:0;background:none;padding:0;border-radius:22px;cursor:pointer}#labIn button:focus-visible{outline:3px solid #fff;outline-offset:2px}
#labIn .rg{position:absolute;width:58px;height:58px;margin:-29px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 5px rgba(20,110,190,.55);pointer-events:none;animation:labRg 1.4s ease-in-out infinite}
@keyframes labRg{50%{transform:scale(1.22);opacity:.55}}
#labIn .ms{position:absolute;left:16px;right:16px;top:calc(14px + env(safe-area-inset-top));margin:auto;max-width:420px;padding:12px 18px;border-radius:16px;background:rgba(10,22,30,.88);text-align:center;font-size:18px;line-height:1.6;transition:opacity .25s;pointer-events:none}#labIn .ms.x{opacity:0}
#labIn .ld{position:absolute;left:-10%;right:-10%;height:56%;background:#05080a;transition:transform 1s cubic-bezier(.5,0,.2,1);pointer-events:none}
#labIn .up{top:0;border-radius:0 0 50% 50%/0 0 22% 22%}#labIn .dn{bottom:0;border-radius:50% 50% 0 0/22% 22% 0 0}#labIn.o .up{transform:translateY(-110%)}#labIn.o .dn{transform:translateY(110%)}
#labIn .sk{position:absolute;left:14px;bottom:calc(14px + env(safe-area-inset-bottom));font:inherit;font-size:17px;font-weight:700;color:#fff;background:rgba(10,22,30,.88);border:1px solid rgba(255,255,255,.6);border-radius:12px;min-height:46px;padding:0 20px;cursor:pointer}
#labIn [hidden]{display:none}`;

  window.LABENTER = function (done) {
    if (document.getElementById("labIn")) return;
    if (!document.getElementById("labInCss")) { const s = document.createElement("style"); s.id = "labInCss"; s.textContent = CSS; document.head.appendChild(s); }
    const o = document.createElement("div");
    o.id = "labIn"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "دخول المختبر");
    o.innerHTML = `<div class="bx"><img src="lab/enter.jpg${V}" alt=""><video muted playsinline preload="auto" tabindex="-1" aria-hidden="true"></video><div class="rg" hidden></div>${HIT.map((h, i) => `<button type="button" class="ht" aria-label="${N[i]}" style="left:${h[0]}%;top:${h[1]}%;width:${h[2]}%;height:${h[3]}%"></button>`).join("")}</div><div class="ld up"></div><div class="ld dn"></div><div class="ms x" role="status"></div><button type="button" class="sk">تخطّي</button>`;
    const q = s => o.querySelector(s), bx = q(".bx"), vid = q("video"), ring = q(".rg"), ms = q(".ms"), hits = [...o.querySelectorAll(".ht")];
    let k = 0, busy = true, over = false, ready = false, want = false, url = "", limit = 0;
    const old = document.documentElement.style.overflow;
    vid.muted = true;

    function fit() { const W = innerWidth, H = innerHeight, w = W / H > .62 ? H * A : Math.max(W, H * A); bx.style.width = w + "px"; bx.style.height = w / A + "px"; }
    const say = t => { ms.textContent = t; ms.classList.remove("x"); };
    function ask() { busy = false; ring.style.left = RING[k][0] + "%"; ring.style.top = RING[k][1] + "%"; ring.hidden = false; say(ASK[k]); }
    function key(e) {
      if (e.key === "Escape") return close(true);
      if (e.key !== "Tab") return;
      const f = [...hits, q(".sk")], i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
    const away = () => close(true);
    function close(ok) {
      if (over) return; over = true; clearTimeout(limit);
      removeEventListener("resize", fit); removeEventListener("hashchange", away); document.removeEventListener("keydown", key);
      vid.pause(); document.documentElement.style.overflow = old; o.classList.add("bye");
      setTimeout(() => { o.remove(); if (url) URL.revokeObjectURL(url); }, 380);
      done(ok);
    }
    function watch() {
      if (over || !busy || !want) return;
      const t = vid.currentTime, e = END[k] / FPS;
      if (t < e && !vid.ended) return;
      want = false;
      if (k === 2) return close(true);
      vid.pause(); if (t > e + HOLD) vid.currentTime = e + HOLD / 2;
      k++; ask();
    }
    function loop() { watch(); if (want && !over) requestAnimationFrame(loop); }
    vid.addEventListener("timeupdate", watch); vid.addEventListener("ended", watch);
    vid.addEventListener("playing", () => vid.classList.add("on"));
    // بعض المتصفحات لا تشغّل المقطع من الذاكرة: نجرّب عنوانه المباشر، فإن فشل نترك القائمة تظهر
    let direct = false;
    vid.addEventListener("error", () => { if (over || !url) return; if (direct) return close(false); direct = true; const t = vid.currentTime; vid.src = "lab/enter.mp4" + V; if (t) vid.currentTime = t; });
    function tap(i) {
      if (busy || i < k) return;
      if (i > k) return say("ارتدِ " + N[k] + " أولًا");
      if (!ready) return say("لحظة، نجهّز المختبر…");
      busy = true; want = true; ring.hidden = true; ms.classList.add("x");
      const p = vid.play();
      if (p) p.then(loop, () => { if (!over) { want = false; ask(); } });
    }
    hits.forEach((b, i) => b.onclick = () => tap(i));
    q(".sk").onclick = () => close(true);

    const img = q("img");
    img.onerror = () => close(false);
    img.onload = () => { if (over) return; requestAnimationFrame(() => o.classList.add("o")); setTimeout(() => { if (!over) ask(); }, 900); };
    limit = setTimeout(() => { if (!ready) close(false); }, 20000);
    fetch("lab/enter.mp4" + V).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => {
      if (over) return; url = URL.createObjectURL(b.type ? b : new Blob([b], { type: "video/mp4" })); vid.src = url; ready = true;
      if (!busy) say(ASK[k]);
    }).catch(() => close(false));

    fit(); addEventListener("resize", fit); addEventListener("hashchange", away); document.addEventListener("keydown", key);
    document.documentElement.style.overflow = "hidden"; document.body.appendChild(o); o.tabIndex = -1; o.focus({ preventScroll: true });
  };
})();
