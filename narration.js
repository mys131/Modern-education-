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
    '.top{padding:8px 14px}.top h1{font-size:1.25rem}.top .meta{display:none}.wrap{padding-top:8px;gap:8px}}';
  // after the page's own <style>, which sits in the body
  (me && me.parentNode || document.head).insertBefore(fit, me && me.parentNode ? me : null);
  var AUDIO = 'https://github.com/mys131/Modern-education-/releases/download/narration-audio-v1/';
  var base = (me && me.getAttribute('data-base')) || 'audio/';          // where the .json files are
  var audioBase = (me && me.getAttribute('data-audio')) || AUDIO;       // where the .mp3 files are
  var stem = (location.pathname.split('/').pop() || '').replace(/\.html?$/i, '');
  // Maths: drawings behind the scenes, one set per group of grades (1-4, 5-9, 10-12).
  // Old grade 9 pages have no grade in their name, only in the title.
  var mg = /^(?:lesson|summary)-g(\d+)-math/.exec(stem);
  mg = mg ? +mg[1] : /— الرياضيات، الصف التاسع/.test(document.title) ? 9 : 0;
  if (mg) {
    document.documentElement.setAttribute('data-mbg', mg);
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
  function fail(why) { broken = true; N.has = false; cur = null; show('device voice (' + why + ')'); try { el && el.pause(); } catch (e) {} }

  function makeEl() {
    el = new Audio();
    el.preload = 'auto';
    el.src = audioBase + stem + '.mp3';
    el.addEventListener('error', function () {
      // The download link GitHub hands out expires after a while; ask for a fresh one once.
      if (reloads < 1) { reloads++; el.src = audioBase + stem + '.mp3'; el.load(); show('reloading'); }
      else fail('file did not load');
    });
    el.addEventListener('canplay', function () { show('ready'); });
    el.addEventListener('timeupdate', check);
    el.load();
  }

  if (stem && window.fetch && window.Audio) {
    fetch(base + stem + '.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.c) { show('no recording for this page'); return; }
      idx = j.c; N.has = true; note(); aiNote(); show('loading');
      makeEl();
      var w = waiting; waiting = [];
      w.forEach(function (f) { try { f(); } catch (e) {} });
    })['catch'](function () { show('no recording for this page'); });
  }

  // Stop the clip once it reaches its end, so the next caption's recording isn't heard early.
  function check() {
    if (!cur || !el) return;
    if (el.currentTime >= cur.end - 0.03) { try { el.pause(); } catch (e) {} cur = null; }
  }

  // Called by the player on the first tap, while the browser still allows sound to start.
  N.ctx = function () {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    if (unlocked || !el || broken) return;
    unlocked = true;
    if (cur) return;
    try {
      el.muted = true;
      var p = el.play();
      var undo = function () { if (!cur) el.pause(); el.muted = false; };
      if (p && p.then) p.then(undo, function () { el.muted = false; }); else undo();
    } catch (e) { el.muted = false; }
  };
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
    if (broken || !idx || !el) return false;
    var c = clip(si, ci, text);
    if (!c) return false;
    var r = rateFor(c[1], slot, text);
    off = Math.max(0, off || 0) * r;   // seconds on screen -> seconds into the recording
    if (off >= c[1] - 0.05) return true;
    cur = { start: c[0] + off, end: c[0] + c[1], at: performance.now(), rate: r };
    try {
      el.muted = false;
      el.preservesPitch = el.mozPreservesPitch = el.webkitPreservesPitch = true;
      el.defaultPlaybackRate = r; el.playbackRate = r;
      el.currentTime = cur.start;
      var p = el.play();
      if (p && p['catch']) p['catch'](function () { cur = null; });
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
