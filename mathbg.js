/* رسومات خلفية فيديوهات الرياضيات. يحمّله narration.js في صفحات الرياضيات فقط.
   كل رسمة تختفي (أو تصغر) في المشهد الذي يحتاج مكانها، فلا تقع خلف الشرح أو الأسئلة. */
(function () {
  var st = document.getElementById('stage');
  if (!st || document.getElementById('mbg')) return;
  var I = 'var(--mbi)';
  function r(k, f) { for (var s = '', i = 0; i < k; i++) s += f(i); return s; }
  function g(s) { return '<g fill="none" stroke="var(--mbi)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' + s + '</g>'; }
  function P(d, f, x) { return '<path d="' + d + '" style="fill:' + (f || 'none') + '" ' + (x || '') + '/>'; }
  var D = { // كل رسمة في مربع 100×100
  comp:g(P('M50 14v-9')+'<circle cx="50" cy="22" r="8" fill="#ffc93c"/>'+P('M46 29L26 88l3-1 23-56z','#9ad7f5')+P('M54 29l17 47-7 3-15-48z','#ff9d86')+P('M71 76l5 14-9-11z','#ffd98a')+P('M28 86Q52 99 76 90',0,'stroke-dasharray="4 6"')),
  set:g(P('M12 12v76h76z','#a9e2fb')+P('M28 50v22h22z','#fff')+r(6,function(i){return P('M12 '+(24+i*10)+'h'+(i%2?9:6))})),
  prot:g(P('M6 74a44 44 0 0188 0z','#ffe08a')+P('M30 74a20 20 0 0140 0z','#fff')+r(7,function(i){var a=Math.PI*(i+1)/8,c=Math.cos(a),s=Math.sin(a);return P('M'+(50-44*c)+' '+(74-44*s)+'L'+(50-35*c)+' '+(74-35*s))})),
  calc:g('<rect x="22" y="8" width="56" height="84" rx="9" fill="#b9b4ff"/><rect x="31" y="17" width="38" height="17" rx="3" fill="#d9f7e4"/>'+r(9,function(i){return '<rect x="'+(31+i%3*14)+'" y="'+(43+Math.floor(i/3)*15)+'" width="10" height="10" rx="2.500" fill="'+(i%3==2?'#ffb067':'#fff')+'"/>'})),
  pen:g('<g transform="rotate(38 50 50)">'+P('M40 14h20v56H40z','#ffd34f')+P('M40 14h20V6q0-3-3-3H43q-3 0-3 3z','#ff9ec4')+P('M40 70l10 22 10-22z','#ffe9c7')+P('M46.500 84L50 92l3.500-8z',I)+P('M50 18v50')+'</g>'),
  cube:g(P('M50 8l38 20v42L50 92 12 70V28z','#c3aefb')+P('M12 28l38 20 38-20M50 48v44')),
  pie:g('<circle cx="47" cy="53" r="37" fill="#ffd0c2"/>'+P('M47 53V16M47 53h37M47 53L21 79')+P('M56 44V8a36 36 0 0136 36z','#ff8f75')),
  graph:g(P('M14 8v78h78')+'<rect x="24" y="54" width="13" height="32" fill="#8fd3f4"/><rect x="44" y="36" width="13" height="50" fill="#7fdca8"/><rect x="64" y="20" width="13" height="66" fill="#ffc93c"/>'),
  ruler:g('<g transform="rotate(-20 50 50)"><rect x="2" y="36" width="96" height="27" rx="4" fill="#ffd98a"/>'+r(11,function(i){return P('M'+(10+i*8)+' 36v'+(i%5?8:14))})+'</g>'),
  aba:g('<rect x="8" y="12" width="84" height="76" rx="7" fill="#ffe9c7"/>'+r(3,function(i){var y=30+i*20,c=['#ff7a86','#6db4ff','#6bd49b'][i];return P('M8 '+y+'h84')+r(4+i%2,function(j){return '<circle cx="'+((i==1?84:20)+(i==1?-1:1)*j*13)+'" cy="'+y+'" r="7" fill="'+c+'"/>'})})),
  bulb:g(P('M36 66c-26-22-12-58 14-58s40 36 14 58v8H36z','#fff0a6')+P('M37 82h26M41 90h18M42 40l8 9 8-9M50 49v24')),
  op:g('<rect x="8" y="8" width="38" height="38" rx="9" fill="#ff9aa8"/><rect x="54" y="8" width="38" height="38" rx="9" fill="#9cc6ff"/><rect x="8" y="54" width="38" height="38" rx="9" fill="#ffdf7a"/><rect x="54" y="54" width="38" height="38" rx="9" fill="#98e3b8"/>'+P('M27 18v18M18 27h18M64 27h18M20 66l14 14M34 66L20 80M65 73h16M73 64v.1M73 82v.1',0,'stroke-width="4"'))
  };
  // مجموعة الصفوف ١–٤: ٥ يسار، ٥ يمين، ٢ أسفل الوسط
  var SET = 'pen aba set bulb comp calc pie prot cube ruler graph op'.split(' ');
  var TURN = [-8, 6, 0, -10, 8, 8, -6, 10, -8, 0, -4, 6];
  function spot(i) {
    if (i < 5) return 'left:' + (i % 2 ? 12 : 4) + 'px;top:' + (12 + i * 17.5) + '%';
    if (i < 10) return 'right:' + (i % 2 ? 12 : 4) + 'px;top:' + (13 + (i - 5) * 17.5) + '%';
    return 'left:calc(50% ' + (i === 10 ? '- 82' : '+ 14') + 'px);top:' + (i === 10 ? 84 : 86) + '%';
  }
  var css = document.createElement('style');
  css.textContent = '#stage{--mbi:#33415f;background:#fffdf7}#mbg{position:absolute!important;inset:0;overflow:hidden;pointer-events:none;z-index:0}#stage>*:not(#mbg){z-index:1}' +
    '#mbg svg{position:absolute;display:block;width:74px;height:74px;opacity:0;transition:opacity .35s}#mbg svg.on{opacity:.8}' +
    ':root[data-theme="dark"] #stage{--mbi:#c3cee6;background:var(--stage)}:root[data-theme="dark"] #mbg svg.on{opacity:.5}' +
    '@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) #stage{--mbi:#c3cee6;background:var(--stage)}:root:not([data-theme="light"]) #mbg svg.on{opacity:.5}}' +
    '@media (prefers-reduced-motion:reduce){#mbg svg{transition:none}}';
  document.head.appendChild(css);
  var box = document.createElement('div');
  box.id = 'mbg'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = SET.map(function (k, i) { return '<svg viewBox="0 0 100 100" style="' + spot(i) + '">' + D[k] + '</svg>'; }).join('');
  st.insertBefore(box, st.firstChild);
  var pics = [].slice.call(box.children);

  // أماكن الشرح في المشهد الظاهر، ومعها ما سيظهر بعد قليل (مكانه محجوز من البداية)
  function busy() {
    var out = [], walk = function (e) {
      if (e === box || e.hidden) return;
      var c = getComputedStyle(e);
      if (c.display === 'none' || c.visibility === 'hidden') return;
      var own = /^(svg|img|canvas|button|table|input)$/i.test(e.tagName) || c.borderTopWidth !== '0px' || c.backgroundImage !== 'none' || !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(c.backgroundColor);
      for (var n = e.firstChild; !own && n; n = n.nextSibling) if (n.nodeType === 3 && n.data.trim()) own = true;
      if (own) {
        var b = e.getBoundingClientRect(); if (b.width && b.height) out.push(b);
      }
      if (!/^svg$/i.test(e.tagName)) for (var i = 0; i < e.children.length; i++) walk(e.children[i]);
    };
    for (var i = 0; i < st.children.length; i++) walk(st.children[i]);
    return out;
  }
  function place() {
    var s = st.getBoundingClientRect(), B = busy();
    pics.forEach(function (p, i) {
      var fit = 0, cs = getComputedStyle(p), w = 74;
      var cx = s.left + st.clientLeft + parseFloat(cs.left) + w / 2, cy = s.top + st.clientTop + parseFloat(cs.top) + w / 2;
      [1, .72].some(function (k) {
        var h = w * k / 2 + 5;
        if (cx - h < s.left - 6 || cx + h > s.right + 6 || cy + h > s.bottom) return false;
        if (B.some(function (b) { return b.left < cx + h && b.right > cx - h && b.top < cy + h && b.bottom > cy - h; })) return false;
        fit = k; return true;
      });
      if (fit) p.style.transform = 'rotate(' + TURN[i] + 'deg) scale(' + fit + ')';
      p.classList.toggle('on', !!fit);
    });
  }
  var t1 = 0, t2 = 0;
  function soon() { clearTimeout(t1); clearTimeout(t2); t1 = setTimeout(place, 60); t2 = setTimeout(place, 900); }
  // عدّاد السؤال يغيّر النص باستمرار: نعيد الحساب عند تبدّل المشهد أو العناصر، لا عند تغيّر النص وحده
  function real(m) {
    if (m.type === 'attributes') return true;
    return [].some.call(m.addedNodes, function (n) { return n.nodeType === 1; }) || [].some.call(m.removedNodes, function (n) { return n.nodeType === 1; });
  }
  new MutationObserver(function (l) { if (l.some(real)) soon(); }).observe(st, { attributes: true, attributeFilter: ['hidden'], childList: true, subtree: true });
  if (window.ResizeObserver) new ResizeObserver(soon).observe(st); else addEventListener('resize', soon);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(soon);
  soon();
})();
