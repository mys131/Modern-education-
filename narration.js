/* Recorded narration for lesson videos.
   audio/<page>.json (in this site) lists, for each caption, where its recording
   sits inside <page>.mp3. The mp3 files live outside the site, as files attached
   to a GitHub Release of this repository, so the site stays small.
   If a page has a recording, the page's player plays the recorded clip for each
   caption instead of the device voice. Pages without one, captions whose text
   changed since recording, and devices where the file won't load keep the
   device voice. Add ?narrdebug to a page's address to see what it is doing. */
(function () {
  var me = document.currentScript;
  // The stage keeps its shape but grows when a scene needs more room, so nothing is cut
  // on tablets, on a phone turned sideways or on very small phones.
  var fit = document.createElement('style');
  fit.textContent =
    '.stage{display:grid;grid-template-columns:minmax(0,1fr);height:auto}' +
    '.stage>*{grid-area:1/1;min-width:0}.start{position:relative;inset:auto;grid-template-columns:minmax(0,1fr)}.start>*{max-width:100%}' +
    '.bar{gap:min(3px,.3vw)}.seg{min-width:0}' +   // long summaries have over 130 parts
    '@media (min-width:641px){.stage{aspect-ratio:auto}.stage::before{content:"";grid-area:1/1;padding-top:62.5%}.scene{position:relative;inset:auto}}' +
    '@media (min-width:641px) and (max-height:480px){.stage{font-size:14px}.stage::before{padding-top:0;min-height:calc(100vh - 125px)}' +
    '.top{padding:8px 14px}.top h1{font-size:1.25rem}.top .meta{display:none}.wrap{padding-top:8px;gap:8px}}' +
    // Phones: a lower stage, so the caption and the controls are in view while the lesson plays.
    '@media (max-width:640px){.stage,.scene{min-height:max(400px,calc(100vh - 370px))}}' +
    // Laptops and tablets on their side: a lower stage, so the start button, the caption and the
    // controls fit on one screen. A scene that needs more room still grows.
    '@media (min-width:641px) and (min-height:481px) and (max-height:900px){.stage::before{padding-top:min(62.5%,max(250px,calc(100vh - 330px)))}' +
    '.stage{font-size:clamp(14px,min(1.2vw + 10px,2.4vh + 1px),22px)}.start{gap:.5em;padding:.6em 1em}.start .eq{font-size:1.9em}.start h2{font-size:1.4em}' +
    '.top{padding:8px 18px}.top h1{font-size:1.5rem}.wrap{padding-block:10px 16px;gap:10px}.caption{min-height:3.4em;padding:.35em 1em}}';
  // after the page's own <style>, which sits in the body
  (me && me.parentNode || document.head).insertBefore(fit, me && me.parentNode ? me : null);
  var AUDIO = 'https://github.com/mys131/Modern-education-/releases/download/narration-audio-v1/';
  var base = (me && me.getAttribute('data-base')) || 'audio/';          // where the .json files are
  var audioBase = (me && me.getAttribute('data-audio')) || AUDIO;       // where the .mp3 files are
  var stem = (location.pathname.split('/').pop() || '').replace(/\.html?$/i, '');
  // Drawings behind the scenes: one set per subject and group of grades (1-4, 5-9, 10-12).
  // The grade and subject come from the file name; some old pages of grades 4 and 9 have them only in the title.
  var BGS = { arabic: 'arabic', english: 'english', eng: 'english', englishskills: 'english', science: 'science', sci: 'science', social: 'social', history: 'social', islamic: 'islamic', isl: 'islamic', hadara: 'islamic',
    ict: 'ict', lifeskills: 'lifeskills', career: 'lifeskills', biology: 'biology', bio: 'biology', chemistry: 'chemistry', chem: 'chemistry', physics: 'physics', phy: 'physics',
    math: 'math', mathadv: 'math', mathbasic: 'math', geoecon: 'geo', geotech: 'geo', envsci: 'envsci', art: 'art', sport: 'sport' };
  var BGT = { 'الرياضيات': 'math', 'اللغة العربية': 'arabic', 'اللغة الإنجليزية': 'english', 'الأحياء': 'biology', 'الكيمياء': 'chemistry', 'الفيزياء': 'physics', 'العلوم': 'science',
    'التربية الإسلامية': 'islamic', 'الدراسات الاجتماعية': 'social', 'تقنية المعلومات': 'ict', 'المهارات الحياتية': 'lifeskills' };
  var bg = /^(?:lesson|summary)-g(\d+)-([a-z]+)/.exec(stem), bt = /— ([^—،|]+)، الصف (الرابع|التاسع)/.exec(document.title);
  bg = bg && BGS[bg[2]] ? [bg[1], BGS[bg[2]]] : bt ? [bt[2] === 'الرابع' ? '4' : '9', BGT[bt[1].trim()]] : [];
  if (bg[1]) {
    document.documentElement.setAttribute('data-mbg', bg[0]);
    document.documentElement.setAttribute('data-mbs', bg[1]);
    var mb = document.createElement('script');
    mb.src = 'mathbg.js'; document.head.appendChild(mb);
  }
  // English lessons: a question or choice that starts in English reads left to right,
  // so its ? or . sits at the end of the sentence (the page itself is right to left).
  if (/english|-eng-/.test(stem)) {
    var css = document.createElement('style');
    css.textContent = '.qt,.ch{unicode-bidi:plaintext}';
    document.head.appendChild(css);
    // Arabic words, a colon, then an English sentence: only the English part is turned.
    var MIX = /^([^A-Za-z]*[\u0621-\u064A][^:]*:\s*)(["(\u00AB_]*[A-Za-z][^\u0600-\u06FF]*)$/;
    // A worked example that asks "is this sentence right?" about an English sentence, which may hold one Arabic word.
    var ASK = /^([^A-Za-z]*[\u0621-\u064A][^A-Za-z]*\u061F\s*)(["(\u00AB_]*[A-Za-z].*)$/;
    var turn = function (e) {
      if (!e || e.children.length) return;
      var t = e.textContent.replace(/^\u270E /, ''), pen = t !== e.textContent, m = t.match(ASK) || t.match(MIX),
        en = /^[^\u0600-\u06FF]*[A-Za-z][^\u0600-\u06FF]*$/.test(t) || /^["A-Za-z][^\u0600-\u06FF]* means /.test(t);
      if (!m && !en) return;
      var w = document.createElement('span'), b = document.createElement('bdi');
      b.dir = 'ltr'; b.textContent = m ? m[2] : t;
      if (pen) w.appendChild(document.createTextNode('\u270E '));
      if (m) w.appendChild(document.createTextNode(m[1]));
      w.appendChild(b); e.textContent = ''; e.appendChild(w);
    };
    var start = function () {
      var cap = document.getElementById('caption'), stage = document.getElementById('stage');
      var run = function () { turn(cap); if (stage) [].forEach.call(stage.querySelectorAll('.qt,.callout,.sent,.line'), turn); };
      var o = new MutationObserver(run);
      if (cap) o.observe(cap, { childList: true });
      if (stage) o.observe(stage, { childList: true, subtree: true });
      run();
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  }
  var debug = /[?&]narrdebug\b/.test(location.search);
  var N = { has: false };
  var idx = null, el = null, broken = false, unlocked = false, reloads = 0;
  var real = false, none = false, spoke = false;   // real: el holds this page's recording; none: the page has no recording
  // A moment of silence. iPhones and iPads let a player make sound only after it has played during a tap,
  // so a tap that comes before the recording is ready plays this instead.
  var SILENT = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAAAA';
  var cur = null;   // {start, end, at} of the clip now playing or waiting to play
  var WAIT_MS = 10000; // longest the video waits for the recording to load
  // When a recording is longer than its caption's time on screen, it plays a little
  // faster (pitch kept), at most MAX_RATE, and the page lengthens the scene for the rest.
  var MAX_RATE = 1.15, LEAD = 0.15;
  var waiting = [];
  // Quran verses and hadith are never sped up.
  var KEEP = /[\uFD3E\uFD3F]|\u0635\u0644\u0649 \u0627\u0644\u0644\u0647 \u0639\u0644\u064A\u0647|\u0631\u0633\u0648\u0644 \u0627\u0644\u0644\u0647/;

  function hash(s) {
    var x = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 0x01000193) >>> 0; }
    return x.toString(36);
  }
  function show(msg) {
    if (!debug) return;
    var d = document.getElementById('narrdebug');
    if (!d) {
      d = document.createElement('p'); d.id = 'narrdebug';
      d.style.cssText = 'font:12px monospace;direction:ltr;text-align:left;margin:8px 16px';
      document.body.appendChild(d);
    }
    d.textContent = 'narration: ' + msg + (el ? ' | t=' + el.currentTime.toFixed(2) + ' rs=' + el.readyState : '');
  }
  function note() { var n = document.getElementById('sndnote'); if (n) n.hidden = true; }
  // Recordings made with an AI voice say so under the video.
  function aiNote() {
    var n = document.getElementById('sndnote');
    if (!n || !/narration-audio-muse/.test(audioBase) || document.getElementById('ainote')) return;
    var p = document.createElement('p');
    p.id = 'ainote'; p.className = n.className; p.textContent = '\u0627\u0644\u0635\u0648\u062a \u0645\u0648\u0644\u0651\u062f \u0628\u0627\u0644\u0630\u0643\u0627\u0621 \u0627\u0644\u0627\u0635\u0637\u0646\u0627\u0639\u064a.';
    n.parentNode.insertBefore(p, n.nextSibling);
  }
  // Reads one caption with the device's own Arabic voice, if it has one.
  function device(text) {
    try {
      var all = window.speechSynthesis.getVoices() || [], v = all.filter(function (x) { return /^ar/i.test(x.lang); })[0];
      var n = document.getElementById('sndnote'), a = document.getElementById('ainote');
      if (a) a.hidden = true;
      if (n) n.hidden = !(all.length && !v);
      if (!text || (all.length && !v)) return;
      var u = new SpeechSynthesisUtterance(text);
      u.lang = v ? v.lang : 'ar-SA'; if (v) u.voice = v; u.rate = 0.95;
      window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  function fail(why) {
    var c = cur;
    broken = true; N.has = false; cur = null; show('device voice (' + why + ')');
    try { el && el.pause(); } catch (e) {}
    device(c && c.text);
  }

  function makeEl() {
    el = new Audio();
    el.preload = 'auto';
    el.addEventListener('error', bad);
    el.addEventListener('canplay', function () { show('ready'); });
    el.addEventListener('timeupdate', check);
    // The place asked for before the recording was open, or lost when it was asked for again.
    el.addEventListener('loadedmetadata', function () {
      if (!real || !cur) return;
      if (el.currentTime < cur.start - 0.3) { try { el.currentTime = cur.start; } catch (e) {} }
      if (el.paused) go(cur);
    });
  }
  // GitHub sends the recordings as "a file of any kind", which Safari may refuse to play.
  // Naming the kind on <source> tells it what the file is.
  function load() {
    real = true;
    el.removeAttribute('src');
    while (el.firstChild) el.removeChild(el.firstChild);
    var s = document.createElement('source');
    s.type = 'audio/mpeg'; s.src = audioBase + stem + '.mp3';
    s.addEventListener('error', bad);
    el.appendChild(s);
    el.load();
  }
  function bad() {
    if (!real || broken) return;
    // The download link GitHub hands out expires after a while; ask for a fresh one once.
    if (reloads < 1) { reloads++; load(); show('reloading'); }
    else fail('file did not load' + (el.error ? ', code ' + el.error.code : ''));
  }
  // Plays clip c. If the browser wants a tap first, the next tap on the page allows it.
  function go(c) {
    var p = el.play();
    if (p && p['catch']) p['catch'](function (e) {
      if (e && e.name === 'NotAllowedError') { unlocked = false; show('needs a tap'); }
      if (cur === c && !(e && (e.name === 'AbortError' || e.name === 'NotSupportedError'))) cur = null;
    });
  }

  if (stem && window.fetch && window.Audio) {
    makeEl();
    fetch(base + stem + '.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.c) { none = true; show('no recording for this page'); return; }
      idx = j.c; N.has = true; note(); aiNote(); show('loading');
      load();
      var w = waiting; waiting = [];
      w.forEach(function (f) { try { f(); } catch (e) {} });
    })['catch'](function () { none = true; show('no recording for this page'); });
  }

  // Stop the clip once it reaches its end, so the next caption's recording isn't heard early.
  function check() {
    if (!cur || !el) return;
    if (el.currentTime >= cur.end - 0.03) { try { el.pause(); } catch (e) {} cur = null; }
  }

  // Called by the player on the first tap, while the browser still allows sound to start.
  N.ctx = function (actx) {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    // After a phone call Safari leaves the page's sounds "interrupted" until they are resumed.
    try { if (actx && actx.state === 'interrupted') actx.resume(); } catch (e) {}
    // Let the device voice speak later too, in case the recording stops loading.
    if (idx && !broken && !spoke) {
      spoke = true;
      try { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; window.speechSynthesis.speak(u); } catch (e) {}
    }
    if (unlocked || !el || broken || none) return;
    unlocked = true;
    if (cur) return;
    try {
      if (!real) el.src = SILENT;
      el.muted = true;
      var p = el.play();
      var undo = function () { if (!cur) el.pause(); el.muted = false; };
      if (p && p.then) p.then(undo, function () { el.muted = false; }); else undo();
    } catch (e) { el.muted = false; }
  };
  // Any tap will do once the browser has refused to play without one.
  document.addEventListener('click', function () { if (real && !unlocked && !broken && cur === null && N.asked) N.ctx(); }, true);
  function clip(si, ci, text) {
    var c = idx && idx[si] && idx[si][ci];
    return (c && c[2] === hash(text)) ? c : null;
  }
  // Playback speed for a clip of `len` seconds in a caption on screen for `slot` seconds.
  function rateFor(len, slot, text) {
    var room = slot - LEAD;
    if (!(slot > 0) || len <= room || KEEP.test(text)) return 1;
    return room > 0 ? Math.min(MAX_RATE, len / room) : MAX_RATE;
  }
  // Runs f once the recording's index has loaded (right away if it already has).
  N.onready = function (f) { if (idx && !broken) f(); else waiting.push(f); };
  // Seconds the page should add to a caption's time so its recording ends before the next caption.
  N.extra = function (si, ci, text, slot) {
    if (broken) return 0;
    var c = clip(si, ci, text);
    if (!c || !(c[1] > 0)) return 0;
    var need = c[1] / rateFor(c[1], slot, text) + LEAD;
    return need > slot ? Math.ceil((need - slot) * 10) / 10 : 0;
  };
  // Plays caption ci of scene si from `off` seconds in. Returns false if the device voice should read it.
  // slot: seconds the caption stays on screen, used to pick the speed.
  N.play = function (si, ci, off, text, slot) {
    N.stop();
    if (broken || !idx || !el || !real) return false;
    N.asked = true;
    var c = clip(si, ci, text);
    if (!c) return false;
    var r = rateFor(c[1], slot, text);
    off = Math.max(0, off || 0) * r;   // seconds on screen -> seconds into the recording
    if (off >= c[1] - 0.05) return true;
    cur = { start: c[0] + off, end: c[0] + c[1], at: performance.now(), rate: r, text: text };
    try {
      el.muted = false;
      el.preservesPitch = el.mozPreservesPitch = el.webkitPreservesPitch = true;
      el.defaultPlaybackRate = r; el.playbackRate = r;
      el.currentTime = cur.start;
      go(cur);
      show('playing ' + si + '.' + ci);
    } catch (e) { cur = null; return false; }
    return true;
  };
  // Seconds of narration still to come for the current caption; the player
  // holds the next caption until it is done, so a sentence is never cut off.
  N.left = function () {
    if (!cur || !el || broken) return 0;
    check();
    if (!cur) return 0;
    var t = el.currentTime;
    if (debug) show('playing, ends ' + cur.end.toFixed(2));
    // Still loading or seeking: wait a little, but never more than WAIT_MS.
    if (el.seeking || el.readyState < 3 || t < cur.start - 0.3) return (performance.now() - cur.at < WAIT_MS) ? 1 : 0;
    if (el.paused) { cur = null; return 0; }
    return Math.max(0, cur.end - t) / (cur.rate || 1);
  };
  N.stop = function () {
    cur = null;
    if (el) { try { el.pause(); } catch (e) {} }
  };
  window.NARR = N;
})();
