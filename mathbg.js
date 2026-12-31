/* رسومات خلفية الفيديوهات. يحمّله narration.js ويكتب على <html>: data-mbg (الصف) وdata-mbs (المادة).
   رسومات الرياضيات هنا، وباقي المواد في bg/1.js (الصفوف ١–٤) وbg/5.js (٥–٩) وbg/10.js (١٠–١٢).
   كل رسمة تختفي (أو تصغر) في المشهد الذي يحتاج مكانها، فلا تقع خلف الشرح أو الأسئلة. */
(function () {
  var st = document.getElementById('stage');
  if (!st || document.getElementById('mbg')) return;
  var I = 'var(--mbi)';
  function r(k, f) { for (var s = '', i = 0; i < k; i++) s += f(i); return s; }
  function g(s) { return '<g fill="none" stroke="var(--mbi)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' + s + '</g>'; }
  function P(d, f, x) { return '<path d="' + d + '" ' + (/style=/.test(x || '') ? '' : 'style="fill:' + (f || 'none') + '" ') + (x || '') + '/>'; }
  function X(s, x, y, z, c) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" direction="ltr" stroke="none" font-family="Cairo,Tahoma,sans-serif" font-weight="800" font-size="' + z + '" style="fill:' + (c || I) + '">' + s + '</text>'; }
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
  op:g('<rect x="8" y="8" width="38" height="38" rx="9" fill="#ff9aa8"/><rect x="54" y="8" width="38" height="38" rx="9" fill="#9cc6ff"/><rect x="8" y="54" width="38" height="38" rx="9" fill="#ffdf7a"/><rect x="54" y="54" width="38" height="38" rx="9" fill="#98e3b8"/>'+P('M27 18v18M18 27h18M64 27h18M20 66l14 14M34 66L20 80M65 73h16M73 64v.1M73 82v.1',0,'stroke-width="4"')),
  // الصفوف ٥–٩ ثم ١٠–١٢
  axes:g(P('M50 6v88M6 50h88M45 12l5-7 5 7M88 45l7 5-7 5')+P('M16 82L82 20',0,'stroke="#ff7a86" stroke-width="4"')+'<circle cx="33" cy="66" r="4.500" fill="#ffc93c"/><circle cx="66" cy="35" r="4.500" fill="#ffc93c"/>'),
  frac:g('<rect x="4" y="30" width="62" height="40" rx="4" fill="#fff"/>'+P('M8 30h27v40H8q-4 0-4-4V34q0-4 4-4z','#7fdca8')+P('M35 30h15.500v40H35z','#7fdca8')+P('M19.500 30v40M35 30v40M50.500 30v40M76 50h18')+'')+X('٣',85,43,26)+X('٤',85,77,26),
  cyl:g(P('M20 24v54c0 18 60 18 60 0V24z','#98e3b8')+'<ellipse cx="50" cy="24" rx="30" ry="13" fill="#d3f5e1"/>'+P('M50 24h30')),
  pyth:g(P('M36 60V36h32z',"#ffc93c")+'<rect x="12" y="36" width="24" height="24" fill="#ff9aa8"/><rect x="36" y="4" width="32" height="32" fill="#9cc6ff"/>'+P('M36 60l32-24 24 32-32 24z','#98e3b8')+P('M36 41h5v-5')),
  pro2:g(P('M4 78a46 46 0 0192 0z','#ffe08a')+P('M50 78l22-62',0,'stroke="#d8404c" stroke-width="4"')+P('M66 78a16 16 0 00-10.600-15',0,'stroke="#d8404c"')+r(7,function(i){var a=Math.PI*(i+1)/8,c=Math.cos(a),s=Math.sin(a);return P('M'+(50-46*c)+' '+(78-46*s)+'L'+(50-37*c)+' '+(78-37*s))})+P('M4 78h92')),
  pct2:g('<circle cx="50" cy="50" r="42" fill="#b9b4ff"/>'+P('M68 26L32 74',0,'stroke-width="6"')+'<circle cx="34" cy="35" r="9" fill="#fff" stroke-width="4"/><circle cx="66" cy="65" r="9" fill="#fff" stroke-width="4"/>'),
  tri:g(P('M8 84h84L62 14z','#a9e2fb')+P('M62 14v70',0,'stroke="#ff7a59" stroke-dasharray="6 6" stroke-width="3.500"')+P('M62 74h-10v10')),
  sqn:g(r(16,function(i){var x=i%4,y=Math.floor(i/4),k=Math.max(x,y);return '<circle cx="'+(17+x*22)+'" cy="'+(17+y*22)+'" r="8" fill="'+['#ff7a86','#ffc93c','#7fdca8','#8fd3f4'][k]+'"/>'})),
  pyr:g(P('M50 8L10 74l46 18z','#ffd98a')+P('M50 8l6 84 34-26z','#ffb067')+P('M10 74l38-15 42 7',0,'stroke-dasharray="4 6"')),
  circ:g('<circle cx="50" cy="50" r="42" fill="#ffd0c2"/>'+P('M8 50h84',0,'stroke-dasharray="5 6"')+P('M50 50l30-29',0,'stroke="#d8404c" stroke-width="4"')+'<circle cx="50" cy="50" r="4.500" fill="#33415f"/>'),
  line:g(P('M14 8v78h78M14 66h72M14 46h72M14 26h72',0,'stroke-width="1.600"')+P('M14 8v78h78')+P('M20 74l17-22 17 10 17-28 16-14',0,'stroke="#5b8def" stroke-width="4"')+[[37,52],[54,62],[71,34]].map(function(q){return '<circle cx="'+q[0]+'" cy="'+q[1]+'" r="5" fill="#ffc93c"/>'}).join('')),
  net:g(P('M38 4h24v24H38zM38 28h24v24H38zM38 52h24v24H38zM38 76h24v22H38z','#ffd98a')+P('M14 28h24v24H14z','#ff9d86')+P('M62 28h24v24H62z','#8fd3f4')),
  para:g(P('M50 6v88M6 78h88M45 12l5-7 5 7M88 73l7 5-7 5')+P('M20 14Q50 142 80 14',0,'stroke="#7a6ff0" stroke-width="4"')+'<circle cx="50" cy="78" r="4.500" fill="#ffc93c"/>'),
  sine:g(P('M6 50h88M12 10v80M88 45l7 5-7 5M7 16l5-7 5 7')+P('M12 50C22 10 32 10 42 50S62 90 72 50q6-24 14-28',0,'stroke="#ff7a86" stroke-width="4"')),
  vec:g(P('M12 84h62l18-54H30z','#e3f5ea')+P('M12 84h58M60 77l12 7-12 7',0,'stroke="#2f9e6b" stroke-width="4"')+P('M12 84l17-50M20 40l10-10 4 14',0,'stroke="#ff7a59" stroke-width="4"')+P('M12 84l74-50',0,'stroke-dasharray="5 7"')),
  cone:g(P('M50 8L16 78c0 16 68 16 68 0z','#ffd98a')+P('M16 78c0-14 68-14 68 0',0,'stroke-dasharray="4 6"')+P('M29 51q22 16 42 0','none')+P('M50 8v70h34')),
  tree:g(P('M16 50L50 26M16 50l34 24M50 26l34-14M50 26l34 12M50 74l34-12M50 74l34 14')+[[16,50,'#ffc93c'],[50,26,'#8fd3f4'],[50,74,'#ff9aa8'],[84,12,'#98e3b8'],[84,38,'#98e3b8'],[84,62,'#98e3b8'],[84,88,'#98e3b8']].map(function(q){return '<circle cx="'+q[0]+'" cy="'+q[1]+'" r="8" fill="'+q[2]+'"/>'}).join('')),
  bell:g(P('M8 82C34 80 34 18 50 18s16 62 42 64z','#c9e8ff')+P('M36 82V54q6-36 14-36t14 36v28z','#8fd3f4')+P('M4 82h92M50 18v64')),
  ucirc:g('<circle cx="50" cy="50" r="38" fill="#fff0c4"/>'+P('M4 50h92M50 4v92')+P('M50 50l27-27v27z','#ff9d86')+P('M50 50l27-27',0,'stroke-width="4"')+'<circle cx="77" cy="23" r="4.500" fill="#ffc93c"/>'),
  ax3:g(P('M42 58V8M42 58h50M42 58L10 90M37 15l5-8 5 8M85 53l8 5-8 5M11 80l-2 11 11-2')+P('M42 58l22-32',0,'stroke="#ff7a86" stroke-width="4"')+P('M64 26v44l-22-12M64 70',0,'stroke-dasharray="4 5"')+'<circle cx="64" cy="26" r="5" fill="#ffc93c"/>'),
  area:g(P('M26 78V44Q50 8 78 34v44z','#b9b4ff')+P('M38 78V31M52 78V23M66 78V26',0,'stroke-width="1.800"')+P('M12 62Q42 0 92 42',0,'stroke-width="4" stroke="#5b4fd6"')+P('M6 78h90M14 88V8')),
  mat2:g(P('M20 8H8v84h12M80 8h12v84H80'))+r(9,function(i){return X(i%4?'٠':'١',26+i%3*24,34+Math.floor(i/3)*25,24,i%4?0:'#d8404c')}),
  tan:g(P('M8 84C30 84 40 24 92 20',0,'stroke-width="4" stroke="#2f7fd6"')+P('M14 88L78 8',0,'stroke="#ff7a59"')+'<circle cx="43" cy="51" r="5" fill="#ffc93c"/>'),
  exp:g(P('M22 6v88M6 82h88M17 12l5-7 5 7M88 77l7 5-7 5')+P('M6 78Q58 76 78 10',0,'stroke="#2f9e6b" stroke-width="4"')+P('M22 60v.1M62 46V82M62 46H22',0,'stroke-dasharray="4 6"')+'<circle cx="62" cy="50" r="4.500" fill="#ffc93c"/>')
  };
  // في كل مجموعة: ٥ يسار، ٥ يمين، ٢ أسفل الوسط
  var GR = +(document.documentElement.getAttribute('data-mbg') || 1);
  var SET = (GR > 9 ? 'para sine vec cone tree bell ucirc ax3 area mat2 tan exp' :
    GR > 4 ? 'axes frac cyl pyth pro2 pct2 tri sqn pyr circ line net' :
    'pen aba set bulb comp calc pie prot cube ruler graph op').split(' ');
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
  var box = document.createElement('div'), pics = [];
  box.id = 'mbg'; box.setAttribute('aria-hidden', 'true');
  st.insertBefore(box, st.firstChild);
  function fill() {
    box.innerHTML = SET.map(function (k, i) { return '<svg viewBox="0 0 100 100" style="' + spot(i) + '">' + D[k] + '</svg>'; }).join('');
    pics = [].slice.call(box.children);
  }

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

  // رسومات باقي المواد: سطر لكل رسمة «اسم|أشكال»، وشرح الحروف في أول bg/1.js
  var COL = { y: '#ffd34f', o: '#ffb067', r: '#ff7a86', p: '#ffb3cd', b: '#8fd3f4', B: '#5fa8f5', g: '#7fdca8', G: '#3f9d74', v: '#b9b4ff', w: '#fff', c: '#ffe9c7', t: '#c98f5e', s: '#d5dbe8', k: '#3d4a66', K: '#2f3444', n: 'none' };
  function draw(s) {
    return g(s.split(';').map(function (q) {
      var a = q.trim().split(' '), k = a[0], f = function (c) { return 'style="fill:' + COL[c] + '"'; }, d = function (n) { return a.slice(n).join(' '); };
      if (k === 'C') return '<circle cx="' + a[1] + '" cy="' + a[2] + '" r="' + a[3] + '" ' + f(a[4]) + '/>';
      if (k === 'E') return '<ellipse cx="' + a[1] + '" cy="' + a[2] + '" rx="' + a[3] + '" ry="' + a[4] + '" ' + f(a[5]) + '/>';
      if (k === 'R') return '<rect x="' + a[1] + '" y="' + a[2] + '" width="' + a[3] + '" height="' + a[4] + '" rx="' + a[5] + '" ' + f(a[6]) + '/>';
      if (k === 'P') return P(d(2), COL[a[1]]);
      if (k === 'L') return P(d(1));
      if (k === 'W') return P(d(2), 0, 'stroke-width="' + a[1] + '"');
      if (k === 'K') return P(d(3), 0, 'style="fill:none;stroke:' + COL[a[1]] + '" stroke-width="' + a[2] + '"');
      return X(d(5), a[1], a[2], a[3], a[4] === 'k' ? 0 : COL[a[4]]);
    }).join(''));
  }
  var SUB = document.documentElement.getAttribute('data-mbs');
  if (!SUB || SUB === 'math') { fill(); soon(); return; }
  window.MBG = function (sets, lines) {
    if (!sets[SUB]) return;
    SET = sets[SUB].split(' '); D = {};
    lines.trim().split('\n').forEach(function (l) { var i = l.indexOf('|'), n = l.slice(0, i); if (SET.indexOf(n) >= 0) D[n] = draw(l.slice(i + 1)); });
    fill(); soon();
  };
  var js = document.createElement('script');
  js.src = 'bg/' + (GR > 9 ? 10 : GR > 4 ? 5 : 1) + '.js';
  document.head.appendChild(js);
})();
