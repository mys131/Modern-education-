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
  var AUDIO = 'https://github.com/mys131/Modern-education-/releases/download/narration-audio-v1/';
  var base = (me && me.getAttribute('data-base')) || 'audio/';          // where the .json files are
  var audioBase = (me && me.getAttribute('data-audio')) || AUDIO;       // where the .mp3 files are
  var stem = (location.pathname.split('/').pop() || '').replace(/\.html?$/i, '');
  var debug = /[?&]narrdebug\b/.test(location.search);
  var N = { has: false };
  var idx = null, el = null, broken = false, unlocked = false, reloads = 0;
  var cur = null;   // {start, end, at} of the clip now playing or waiting to play
  var WAIT_MS = 10000; // longest the video waits for the recording to load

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
      idx = j.c; N.has = true; note(); show('loading');
      makeEl();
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
  // Plays caption ci of scene si from `off` seconds in. Returns false if the device voice should read it.
  N.play = function (si, ci, off, text) {
    N.stop();
    if (broken || !idx || !el) return false;
    var c = idx[si] && idx[si][ci];
    if (!c || c[2] !== hash(text)) return false;
    off = Math.max(0, off || 0);
    if (off >= c[1] - 0.05) return true;
    cur = { start: c[0] + off, end: c[0] + c[1], at: performance.now() };
    try {
      el.muted = false;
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
    return Math.max(0, cur.end - t);
  };
  N.stop = function () {
    cur = null;
    if (el) { try { el.pause(); } catch (e) {} }
  };
  window.NARR = N;
})();
