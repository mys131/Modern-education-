/* Recorded narration for lesson videos.
   If audio/<page>.json and audio/<page>.mp3 exist, the page's player plays the
   recorded clip for each caption instead of the device voice. Pages without a
   recording, or captions whose text changed since recording, keep the device voice. */
(function () {
  var me = document.currentScript;
  var base = (me && me.getAttribute('data-base')) || 'audio/';
  var stem = (location.pathname.split('/').pop() || '').replace(/\.html?$/i, '');
  var N = { has: false, ready: false };
  var idx = null, raw = null, buf = null, ctx = null, src = null, want = null, decoding = false, broken = false, ends = 0;
  var WAIT_MS = 10000; // longest the video waits for the recording to load

  function hash(s) {
    var x = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 0x01000193) >>> 0; }
    return x.toString(36);
  }
  function note() { var n = document.getElementById('sndnote'); if (n) n.hidden = true; }
  function fail() { broken = true; N.has = false; buf = null; }

  if (stem && window.fetch && (window.AudioContext || window.webkitAudioContext)) {
    fetch(base + stem + '.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.c) return;
      idx = j.c; N.has = true; note();
      return fetch(base + stem + '.mp3').then(function (r) { return r.ok ? r.arrayBuffer() : null; }).then(function (b) {
        if (!b) { fail(); return; }
        raw = b; decode();
      });
    })['catch'](function () { fail(); });
  }

  function decode() {
    if (!ctx || !raw || decoding || buf) return;
    decoding = true;
    var data = raw; raw = null;
    var done = function (b) { buf = b; N.ready = true; decoding = false; if (want) start(want.si, want.ci, want.off + (performance.now() - want.at) / 1000); };
    var err = function () { decoding = false; fail(); want = null; };
    try {
      var p = ctx.decodeAudioData(data, done, err);
      if (p && p.then) p.then(null, function () {});
    } catch (e) { err(); }
  }

  function start(si, ci, off) {
    want = null;
    var c = idx && idx[si] && idx[si][ci];
    if (!c || !buf || !ctx) return;
    if (off >= c[1] - 0.05) return;
    try {
      src = ctx.createBufferSource(); src.buffer = buf; src.connect(ctx.destination);
      src.start(0, c[0] + Math.max(0, off), c[1] - Math.max(0, off));
      ends = ctx.currentTime + c[1] - Math.max(0, off);
    } catch (e) {}
  }

  // Called by the player when audio is unlocked by the first tap.
  N.ctx = function (c) {
    if (!c || ctx === c) return;
    ctx = c;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    decode();
  };
  // Plays caption ci of scene si from `off` seconds in. Returns false if the device voice should read it.
  N.play = function (si, ci, off, text) {
    N.stop();
    if (broken || !idx) return false;
    var c = idx[si] && idx[si][ci];
    if (!c || c[2] !== hash(text)) return false;
    if (buf) start(si, ci, off); else want = { si: si, ci: ci, off: off, at: performance.now(), text: text };
    return true;
  };
  // Seconds of narration still to come for the current caption; the player
  // holds the next caption until it is done, so a sentence is never cut off.
  N.left = function () {
    if (want) return (performance.now() - want.at < WAIT_MS) ? 1 : 0;
    if (!src || !ctx) return 0;
    return Math.max(0, ends - ctx.currentTime);
  };
  N.stop = function () {
    want = null; ends = 0;
    if (src) { try { src.stop(); } catch (e) {} try { src.disconnect(); } catch (e) {} src = null; }
  };
  window.NARR = N;
})();
