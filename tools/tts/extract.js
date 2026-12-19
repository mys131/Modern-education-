// Prints the scenes of a lesson video page as JSON: [{dur, caps:[[t,text],...]}, ...]
// Runs only the page's scene-building part (stops before the player engine), so no DOM is needed.
'use strict';
const fs = require('fs');
const vm = require('vm');
const file = process.argv[2];
const html = fs.readFileSync(file, 'utf8');
const a = html.indexOf('<script>'), b = html.indexOf('</script>', a);
let js = html.slice(a + 8, b);
const mark = '/* ---------- engine ---------- */';
if (js.indexOf(mark) < 0) { console.error('no engine marker: ' + file); process.exit(2); }
js = js.replace(mark, '__out(S.map(function(s){return {dur:s.dur, kind:s.kind, caps:s.caps};})); return;' + mark);
let out = null;
vm.runInNewContext(js, { __out: function (v) { out = v; } }, { timeout: 5000 });
process.stdout.write(JSON.stringify(out));
