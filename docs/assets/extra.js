// Tag the page with its top-level section (terraform, kubernetes, azure, numpy, pandas, ml-course, vector-db)
// so CSS can apply a per-tool accent colour. Re-runs on instant navigation.
var MLD_RTL_SECTIONS = ["vector-db", "linux", "terraform", "kubernetes", "azure", "numpy", "pandas", "ml-course", "mlops", "linux2"];          // sections written in Egyptian Arabic + English
var MLD_ARABIC = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;

function mldSetSection() {
  var known = ["terraform", "kubernetes", "azure", "numpy", "pandas", "ml-course", "vector-db", "linux", "linux2", "mlops"];
  var parts = window.location.pathname.split("/").filter(Boolean);
  var section = "home";
  for (var i = 0; i < parts.length; i++) {
    if (known.indexOf(parts[i]) !== -1) { section = parts[i]; break; }
  }
  document.body.setAttribute("data-section", section);
  var isCourse = section !== "home" && new RegExp("/" + section + "/(index\\.html)?$").test(window.location.pathname);
  document.body.setAttribute("data-page", document.querySelector(".oi-wall") ? "home" : isCourse ? "course" : section === "home" ? "other" : "lesson");
  mldFixDirection(MLD_RTL_SECTIONS.indexOf(section) !== -1);
}

// Text of an element without nested lists / code blocks (so a list item's direction
// is decided by its own sentence, not by its children).
function mldOwnText(el) {
  var text = "";
  el.childNodes.forEach(function (node) {
    if (node.nodeType === 3) { text += node.nodeValue; return; }
    if (node.nodeType !== 1) return;
    if (/^(UL|OL|PRE|TABLE)$/.test(node.tagName) || node.classList.contains("highlight")) return;
    text += mldOwnText(node);
  });
  return text;
}

// ---------------------------------------------------------------------------
// Mixed Arabic / English text
//
// 1. Each block (paragraph, list item, heading, table cell…) gets an explicit direction:
//    mostly Arabic -> dir="rtl", mostly English -> dir="ltr".
// 2. Inside RTL blocks every English run ("vector database", "200–500 tokens", "p95/p99",
//    "Ingestion: policies") is wrapped in Unicode isolate marks (LRI … PDI) so the browser
//    keeps it in one piece: words stay in order, numbers ranges don't flip ("500–200"),
//    and punctuation doesn't jump to the wrong side. The marks are invisible.
// 3. In Arabic-first sections the article itself is RTL; code, diagrams and tables stay LTR.
// ---------------------------------------------------------------------------
var MLD_LRI = "⁦", MLD_PDI = "⁩";
var MLD_SKIP = "pre, code, kbd, .exam-tag, .highlight, .mermaid, script, style, ul, ol, table";
var MLD_RUN = /[A-Za-z0-9][A-Za-z0-9 .,:;'"_\-–—\/+=~*×→←↔&%#@!?<>|\[\]{}()^$]*/g;

function mldTextNodes(block) {
  var nodes = [];
  (function walk(el) {
    el.childNodes.forEach(function (n) {
      if (n.nodeType === 3) nodes.push(n);
      else if (n.nodeType === 1 && n !== block && n.matches(MLD_SKIP)) {
        if (n.matches("code, kbd, .exam-tag")) nodes.push({ atom: n });   // inline code = one LTR token
      } else if (n.nodeType === 1 && !n.matches("p, li, div, table, ul, ol")) walk(n);
    });
  })(block);
  return nodes;
}

function mldArabicRatio(text) {
  var ar = (text.match(/[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/g) || []).length;
  var la = (text.match(/[A-Za-z]/g) || []).length;
  return ar + la ? ar / (ar + la) : 0;
}

function mldIsolateRuns(block) {
  var nodes = mldTextNodes(block), text = "", map = [];
  nodes.forEach(function (n) {
    var s = n.atom ? "x" : n.nodeValue;          // inline code counts as one Latin char
    for (var i = 0; i < s.length; i++) map.push({ node: n, offset: i });
    text += s;
  });
  var runs = [], m, count = function (s, re) { return (s.match(re) || []).length; };
  MLD_RUN.lastIndex = 0;
  while ((m = MLD_RUN.exec(text))) {
    var start = m.index, end = start + m[0].length;
    // trailing spaces, sentence punctuation and arrows belong to the surrounding Arabic sentence
    while (end > start && /[\s.,:;!?\-–—(\[{→←+=~*×&|<]/.test(text[end - 1])) end--;
    // pull in opening quotes / brackets that directly precede the run
    while (start > 0 && /["'“‘(\[~$]/.test(text[start - 1])) start--;
    var run = text.slice(start, end);
    // quotes: keep them paired
    if (count(run, /"/g) % 2) {
      if (text[end] === '"') end++; else if (run[0] === '"') start++; else end--;
    }
    run = text.slice(start, end);
    // brackets: keep them balanced
    while (count(run, /[(\[]/g) > count(run, /[)\]]/g) && /^[(\[]/.test(run)) { start++; run = text.slice(start, end); }
    while (count(run, /[)\]]/g) > count(run, /[(\[]/g) && /[)\]]$/.test(run)) { end--; run = text.slice(start, end); }
    // "deprecated.)" -> the full stop goes with the bracket, outside the run
    while (end > start && /[.,:;]/.test(text[end - 1])) end--;
    // the "2. " of a numbered heading stays on the Arabic side
    if (start === 0 && /^\d+\. /.test(text)) start = Math.min(end, text.indexOf(" ") + 1);
    run = text.slice(start, end);
    // a bracket that opens inside this run but closes later in the Arabic text starts a new run
    if (count(run, /\(/g) > count(run, /\)/g)) {
      var cut = start + run.lastIndexOf("(");
      MLD_RUN.lastIndex = cut + 1;
      end = cut;
      while (end > start && /[\s.,:;!?\-–—=+]/.test(text[end - 1])) end--;
      run = text.slice(start, end);
    }
    if (end <= start) continue;
    if (!/[A-Za-z]/.test(run) && !/\d\s*[–\-\/.:x×]\s*\d/.test(run)) continue;  // lone numbers are fine
    runs.push([start, end]);
  }
  for (var r = runs.length - 1; r >= 0; r--) {     // from the end so earlier offsets stay valid
    mldInsert(map[runs[r][1] - 1], MLD_PDI, true);
    mldInsert(map[runs[r][0]], MLD_LRI, false);
  }
  // an arrow sitting in Arabic (right-to-left) text must point left to follow the reading order
  var depth = 0;
  mldTextNodes(block).forEach(function (n) {
    if (n.atom) return;
    var out = "";
    for (var i = 0; i < n.nodeValue.length; i++) {
      var c = n.nodeValue[i];
      if (c === MLD_LRI) depth++; else if (c === MLD_PDI) depth--;
      out += depth === 0 && c === "→" ? "←" : depth === 0 && c === "⇒" ? "⇐" : c;
    }
    if (out !== n.nodeValue) n.nodeValue = out;
  });
}

function mldInsert(pos, mark, after) {
  var n = pos.node;
  if (n.atom) { n.atom.parentNode.insertBefore(document.createTextNode(mark), after ? n.atom.nextSibling : n.atom); return; }
  var i = after ? pos.offset + 1 : pos.offset;
  n.nodeValue = n.nodeValue.slice(0, i) + mark + n.nodeValue.slice(i);
}

function mldFixBlockDir(el, rtlSection) {
  if (rtlSection === undefined) rtlSection = MLD_RTL_SECTIONS.indexOf(document.body.getAttribute("data-section")) !== -1;
  if (el.closest("pre, .highlight, .mermaid, .mld-term")) return;
  var text = mldOwnText(el);
  // an all-English item in an Arabic list keeps its bullet on the same side as the others
  if (rtlSection && el.tagName === "LI" && !MLD_ARABIC.test(text) && MLD_ARABIC.test(el.parentNode.textContent)) {
    el.setAttribute("dir", "rtl"); mldIsolateRuns(el); return;
  }
  if (!MLD_ARABIC.test(text)) { if (rtlSection && /[A-Za-z]/.test(text)) el.setAttribute("dir", "ltr"); return; }
  // in an Arabic-first section any sentence with Arabic in it reads right to left
  if (rtlSection || mldArabicRatio(text) >= 0.3) { el.setAttribute("dir", "rtl"); mldIsolateRuns(el); }
  else el.setAttribute("dir", "ltr");              // mostly English with a few Arabic words
}
window.mldFixBlock = function (el) { mldFixBlockDir(el); };

function mldFixDirection(rtlSection) {
  var article = document.querySelector(".md-content__inner");
  if (!article || article.getAttribute("data-mld-bidi")) return;
  article.setAttribute("data-mld-bidi", "1");
  if (rtlSection) {
    // set it on .md-content (the article's parent) so Material's "[dir=rtl] .md-typeset …" rules apply
    (article.closest(".md-content") || article).setAttribute("dir", "rtl");
    document.querySelectorAll(".md-content pre, .md-content .highlight, .md-content .mermaid, .md-content .md-tags, .md-content .md-source-file, .md-content .md-path, .md-content .arithmatex, .md-content .mld-term")
      .forEach(function (el) { el.setAttribute("dir", "ltr"); });
  }
  article.querySelectorAll("p, li, h1, h2, h3, h4, h5, h6, td, th, summary, .admonition-title, figcaption, dt, dd")
    .forEach(function (el) { mldFixBlockDir(el, rtlSection); });
  // sidebar, table of contents, breadcrumbs: one line each, let the browser decide
  document.querySelectorAll(".md-nav__link, .md-path__link, .md-ellipsis")
    .forEach(function (el) { if (MLD_ARABIC.test(el.textContent)) el.setAttribute("dir", "auto"); });
}

if (typeof document$ !== "undefined") {
  document$.subscribe(mldSetSection);   // Material's instant-navigation observable
} else {
  document.addEventListener("DOMContentLoaded", mldSetSection);
}

// ---------------------------------------------------------------------------
// The wordmark's eyes: they follow the pointer, and look around when it rests.
// ---------------------------------------------------------------------------
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var root = document.documentElement, last = 0, queued = false, px = 0, py = 0;
  function look(logo, x, y) {
    var d = Math.hypot(x, y) || 1, r = Math.min(4.6, d / 14);
    logo.style.setProperty("--look-x", (x / d * r).toFixed(2) + "px");
    logo.style.setProperty("--look-y", (y / d * r).toFixed(2) + "px");
  }
  addEventListener("pointermove", function (e) {
    px = e.clientX; py = e.clientY; last = Date.now();
    if (queued) return; queued = true;
    requestAnimationFrame(function () {
      queued = false;
      document.querySelectorAll(".oi-logo").forEach(function (logo) { var b = logo.getBoundingClientRect(); look(logo, px - b.left - b.width * .22, py - b.top - b.height * .55); });
    });
  }, { passive: true });
  setInterval(function () {
    if (document.hidden || Date.now() - last < 4000) return;
    var a = Math.random() * 6.28; document.querySelectorAll(".oi-logo").forEach(function (logo) { look(logo, Math.cos(a) * 90, Math.sin(a) * 60); });
  }, 1700);
  setTimeout(function () { root.classList.add("oi-in"); }, 2600);
})();
