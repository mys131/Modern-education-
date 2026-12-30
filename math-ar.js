/* Arabic maths as the Ministry's books print it (grades 11 and 12): formulas are stored between U+2067 and U+2069 and drawn
   right to left with raised powers, lowered indices, mirrored √ ∫ Σ, stacked fractions and matrices. */
(function (g) {
  "use strict";
  var A = "\u2067", Z = "\u2069", ZW = "\u200c", FN = /^(جا|جتا|ظا|قا|قتا|ظتا|لو|لط)(?![ء-ي])/;
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function close(s, i, a, b) { for (var n = 0; i < s.length; i++) { if (s[i] === a) n++; if (s[i] === b && !--n) return i; } return -1; }
  function marks(s, j) { while ((s[j] === "^" || s[j] === "_") && s[j + 1] === "{") { var e = close(s, j + 1, "{", "}"); if (e < 0) break; j = e + 1; } return j; }
  // One operand from i: numbers, letters with their powers, roots and brackets written side by side. Returns its end, or -1.
  // A denominator stops before a bracket that follows a number or another bracket: ١/٢(س + ١) is ½ times the bracket.
  function unit(s, i, den) {
    var j = marks(s, i), k, p;
    for (;;) {
      k = j; p = s[j - 1] || "";
      if (/[٠-٩٫٬ء-يπΔλθ′″\u0332\u0304\u200c!°]/.test(s[j] || "")) j++;
      else if ((s[j] === "√" || s[j] === "∛") && !(den && j > i)) j++;
      else if (s[j] === "(" && (j === i || !den || /[ء-ي′}√]/.test(p))) j = close(s, j, "(", ")") + 1;
      else if (s[j] === "∣" && (j === i || !den) && s.indexOf("∣", j + 1) > 0) j = s.indexOf("∣", j + 1) + 1;
      else if (s[j] === "⟮") j = s.indexOf("⟯", j) + 1;
      if (!j) return -1;
      if (j > i) j = marks(s, j);
      if (j === k) break;
    }
    return j > i ? j : -1;
  }
  function term(s, i, den) { // a function with its angle or number, or one operand
    var m = FN.exec(s.slice(i, i + 4)), j, e;
    if (m) { j = marks(s, i + m[0].length); if (s[j] === " ") { e = unit(s, j + 1, den); if (e > 0 && !/π/.test(s.slice(j, e))) return e; } }
    return unit(s, i, den);
  }
  function bare(x) { return x[0] === "(" && close(x, 0, "(", ")") === x.length - 1 ? x.slice(1, -1) : x; }
  function cells(x) { var o = [], n = 0, c = ""; for (var i = 0; i < x.length; i++) { if (/[(\[{]/.test(x[i])) n++; if (/[)\]}]/.test(x[i])) n--; if (x[i] === "،" && !n) { o.push(c.trim()); c = ""; } else c += x[i]; } o.push(c.trim()); return o; }
  function fmt(s) {
    var o = "", i = 0, j, e, x;
    while (i < s.length) {
      var c = s[i], p = s[i - 1] || "";
      if (c === "[" && s[i + 1] === "[" && (e = close(s, i, "[", "]")) > 0) {
        var rows = cells(s.slice(i + 1, e)).map(function (r) { return cells(r.slice(1, -1)); });
        o += '<span class="mx" style="grid-template-columns:repeat(' + rows[0].length + ',auto)">' + rows.map(function (r) { return r.map(function (y) { return "<span>" + fmt(y) + "</span>"; }).join(""); }).join("") + "</span>"; i = e + 1; continue;
      }
      if (!/[ء-ي٠-٩)}⟯√π′\u0332\u0304\u200c]/.test(p) && (j = term(s, i)) > i && s[j] === "/" && (e = term(s, j + 1, 1)) > j + 1 && !(/[٠-٩)] $/.test(s.slice(0, i)) && /^(كم|سم|م)(\^\{[٢٣]\})?$/.test(s.slice(i, j)) && /^(ث|ساعة|دقيقة)/.test(s.slice(j + 1, e)))) {
        o += '<span class="mf"><span>' + fmt(bare(s.slice(i, j))) + "</span><span>" + fmt(bare(s.slice(j + 1, e))) + "</span></span>"; i = e; continue;
      }
      if (c === "√" || c === "∛") {
        j = s[i + 1] === "(" ? close(s, i + 1, "(", ")") : -1;
        if (j > 0) { x = s.slice(i + 2, j); j++; } else { j = i + 1; while (j < s.length && /[٠-٩٫ء-يπ]/.test(s[j])) j++; x = s.slice(i + 1, j); }
        o += (c === "∛" ? '<sup class="mi">٣</sup>' : "") + '<span class="mw"><span class="mm">√</span><span class="mr">' + fmt(x) + "</span></span>"; i = j; continue;
      }
      if (c === "⟮" && (j = s.indexOf("⟯", i)) > 0) { x = s.slice(i + 1, j).split("¦"); o += '<span class="mb">(</span><span class="mf mc"><span>' + fmt(x[0]) + "</span><span>" + fmt(x[1] || "") + '</span></span><span class="mb">)</span>'; i = j + 1; continue; }
      if (c === "∫" || c === "Σ") { o += '<span class="mm' + (c === "∫" ? " mn" : "") + '">' + c + "</span>"; i++; continue; }
      if ((c === "^" || c === "_") && s[i + 1] === "{" && (j = close(s, i + 1, "{", "}")) > 0) { x = c === "^" ? "sup" : "sub"; o += "<" + x + ">" + fmt(s.slice(i + 2, j)) + "</" + x + ">"; i = j + 1; continue; }
      if (c === ZW) { o += "\u200c\u2009"; i++; continue; }
      if (/[A-Za-zΑ-ω²³]/.test(c)) { x = /^[A-Za-zΑ-ω²³⁺]+/.exec(s.slice(i))[0]; o += '<bdi class="ml">' + esc(x) + "</bdi>"; i += x.length; continue; }
      if (/[\/:]/.test(c)) { o += "\u200f" + c + "\u200f"; i++; continue; }
      o += esc(c); i++;
    }
    return o.replace(/(جـ|[ء-ي])\u0332/g, '<span class="mu">$1</span>');
  }
  var CSS = ".ma{unicode-bidi:isolate;direction:rtl;display:inline}.ma sup,.ma sub{font-size:.68em;line-height:0;display:inline;unicode-bidi:isolate;margin:0 .1em}.mw,.ms{white-space:nowrap}.mu{text-decoration:underline;text-decoration-thickness:.07em;text-underline-offset:.28em}.mm{display:inline-block;transform:scaleX(-1)}.mn{font-size:1.35em;vertical-align:-.12em}.mr{display:inline-block;line-height:1.2;border-top:.08em solid;padding:0 .15em}.mi{margin-left:-.35em!important}.mf{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;font-size:.85em;line-height:1.4;margin:0 .15em;white-space:nowrap}.mf>span{display:block;padding:0 .15em}.mb{font-size:1.7em;font-weight:400;vertical-align:-.12em}.mc{margin:0}.mf:not(.mc)>span+span{border-top:.08em solid}.mx{display:inline-grid;vertical-align:middle;gap:0 .7em;text-align:center;border-inline:.1em solid;border-radius:.45em;padding:.1em .45em;margin:0 .2em;line-height:1.5}";
  var RUN = /\u2067([^\u2067\u2069]*)(\u2069|$)/g;
  // A short formula stays on one line
  function run(x) { return '<span class="ma' + (x.replace(/[\^_{}\u0332\u200c]/g, "").length <= 24 ? " ms" : "") + '" dir="rtl">' + fmt(x) + "</span>"; }
  function html(t) { return t.split(/(\u2067[^\u2067\u2069]*(?:\u2069|$))/).map(function (p) { return p[0] === A ? run(p.replace(/[\u2067\u2069]/g, "")) : esc(p); }).join(""); }
  var UP = { "٠": "⁰", "١": "¹", "٢": "²", "٣": "³", "٤": "⁴", "٥": "⁵", "٦": "⁶", "٧": "⁷", "٨": "⁸", "٩": "⁹", "−": "⁻", "+": "⁺" }, DN = { "٠": "₀", "١": "₁", "٢": "₂", "٣": "₃", "٤": "₄", "٥": "₅", "٦": "₆", "٧": "₇", "٨": "₈", "٩": "₉" };
  // Plain text (drawings, titles, copied text)
  function plain(t) {
    return String(t).replace(/([\^_])\{([^{}]*)\}/g, function (m, k, x) { var M = k === "^" ? UP : DN, r = "", i; for (i = 0; i < x.length; i++) { if (!M[x[i]]) return k === "^" ? "^" + (x.length > 1 ? "(" + x + ")" : x) : " " + x; r += M[x[i]]; } return r; })
      .replace(/⟮(.*?)¦(.*?)⟯/g, "($1 فوق $2)").replace(/\u200c/g, " ").replace(/[\u2067\u2069\u0332]/g, "");
  }
  // Words for the device voice
  function say(t) {
    return String(t).indexOf(A) < 0 ? t : String(t).replace(RUN, function (m, x) {
      return " " + x.replace(/⟮(.*?)¦(.*?)⟯/g, " $1 فوق $2 ").replace(/\^\{٢\}/g, " تربيع ").replace(/\^\{٣\}/g, " تكعيب ").replace(/\^\{/g, " أس ").replace(/_\{/g, " ").replace(/[{}\[\]]/g, " ").replace(/\u0332/g, "").replace(/\u200c/g, " ")
        .replace(/√/g, " جذر ").replace(/∫/g, " تكامل ").replace(/Σ/g, " مجموع ").replace(/π/g, " باي ").replace(/′/g, " شرطة ").replace(/=/g, " يساوي ").replace(/≤/g, " أصغر من أو يساوي ").replace(/≥/g, " أكبر من أو يساوي ").replace(/</g, " أصغر من ").replace(/>/g, " أكبر من ").replace(/\+/g, " زائد ").replace(/−/g, " ناقص ").replace(/×/g, " في ").replace(/[\/÷]/g, " على ").replace(/ +/g, " ") + " ";
    });
  }
  g.MATHAR = { fmt: fmt, html: html, plain: plain, say: say };
  if (typeof document === "undefined") return;
  function draw(n) {
    var p = n.parentNode; if (!p || /^(SCRIPT|STYLE|TEXTAREA|TITLE)$/i.test(p.nodeName)) return;
    if (p.namespaceURI !== "http://www.w3.org/1999/xhtml" || p.nodeName === "OPTION") { n.nodeValue = plain(n.nodeValue); return; }
    var t = document.createElement("template"); t.innerHTML = html(n.nodeValue);
    // In a flex or grid box (the video's caption) the words and the formula stay one piece of text
    if (t.content.childNodes.length > 1 && /flex|grid/.test(getComputedStyle(p).display)) { var o = document.createElement("span"); o.appendChild(t.content); p.replaceChild(o, n); return; }
    p.replaceChild(t.content, n);
  }
  function walk(r) {
    if (r.nodeType === 3) { if (r.nodeValue.indexOf(A) >= 0) draw(r); return; }
    if (r.nodeType !== 1 || r.textContent.indexOf(A) < 0) return;
    var w = document.createTreeWalker(r, 4), L = [], n; while ((n = w.nextNode())) if (n.nodeValue.indexOf(A) >= 0) L.push(n); L.forEach(draw);
  }
  var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
  walk(document.documentElement);
  new MutationObserver(function (L) { L.forEach(function (m) { if (m.type === "characterData") walk(m.target); else m.addedNodes.forEach(walk); }); }).observe(document.documentElement, { childList: true, characterData: true, subtree: true });
  if (g.SpeechSynthesisUtterance) { var U = g.SpeechSynthesisUtterance; g.SpeechSynthesisUtterance = function (t) { return new U(t == null ? "" : say(t)); }; g.SpeechSynthesisUtterance.prototype = U.prototype; }
})(typeof window === "undefined" ? globalThis : window);
