// The icons: solid shapes with the wordmark's eyes, drawn on small canvases.
//   home    every panel of the wall has its course's animated icon
//   course  the same icon, large, in the course panel
//   lesson  the lesson's own icon; it turns into "30" beside the summary, a question mark
//           beside a quiz, then a tick or a cross once the quiz is answered
(function () {
"use strict";
if (!window.Path2D || !CanvasRenderingContext2D.prototype.roundRect) return;

var CALM = matchMedia("(prefers-reduced-motion: reduce)").matches, TAU = Math.PI * 2, BLACK = "#14110f", RED = "#e5263c";
// folder: [scene, panel colour, shape colour]; keep the colours in step with extra.css
var COURSES = {
  "linux": ["linux", "#e5263c", "#ffffff"], "linux2": ["linux2", "#ff8a00", "#14110f"], "terraform": ["terraform", "#7446ff", "#ffffff"],
  "kubernetes": ["kubernetes", "#1f6bff", "#ffffff"], "azure": ["azure", "#00a0cf", "#14110f"], "numpy": ["numpy", "#00a37a", "#14110f"],
  "pandas": ["pandas", "#e0218a", "#ffffff"], "ml-course": ["ml", "#5aa700", "#14110f"], "mlops": ["mlops", "#b52bd0", "#ffffff"],
  "vector-db": ["vdb", "#a3622a", "#ffffff"]
};
// one icon per lesson, in lesson order (01, 02, …); a lesson without one gets the course drawing
var ICONS = {
  "linux": "power prompt folder help pipe users lock chip gear key clock net box disk lens book",
  "linux2": "download script lens clock gauge users shield disk layers layers share power wall box gear chip ok book",
  "terraform": "terraform plug box loop sliders braces ok wrench disk download terraform lock azure star prompt book ok refresh",
  "kubernetes": "kubernetes net wrench script kubernetes net branch scale clock sliders disk layers box shield azure lens wrench loop chip prompt book ok refresh",
  "azure": "azure globe chip net disk layers key shield lock gauge coin clock plug prompt book ok refresh",
  "numpy": "numpy numpy sliders lens scale swap sigma numpy dice download gauge neural prompt book refresh",
  "pandas": "table table download lens drop swap funnel merge clock gauge pandas neural prompt book refresh",
  "ml-course": "neural loop numpy table ok ml",
  "mlops": "mlops scale neural flask box users pipe clock send plug pipe kubernetes gauge pandas refresh ok star loop terraform book",
  "vector-db": "vdb neural layers angle lens net globe gauge chat book"
};

/* ---------- drawings, in a box from -1 to 1 ---------- */
var cl = function (v) { return Math.max(0, Math.min(1, v)); };
var ease = function (v) { v = cl(v); return v < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
var seg = function (t, a, b) { return ease((t - a) / (b - a)); }, mix = function (a, b, k) { return a + (b - a) * k; };
var R = (w, h, r) => c => { c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, r || .06); c.fill(); };
var O = r => c => { c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); };
var HX = r => c => { c.beginPath(); for (var i = 0; i < 6; i++) c.lineTo(r * Math.cos(i * TAU / 6 + TAU / 12), r * Math.sin(i * TAU / 6 + TAU / 12)); c.fill(); };
var TX = (s, z) => c => { c.save(); c.font = "900 " + z * 100 + "px Cairo"; c.textAlign = "center"; c.textBaseline = "middle"; c.scale(.01, .01); c.fillText(s, 0, z * 6); c.restore(); };
var DISC = (w, h) => c => {
  c.beginPath(); c.ellipse(0, -h / 2, w, w * .24, 0, 0, 7); c.fill();
  c.beginPath(); c.moveTo(-w, -h / 2 + .09); c.lineTo(-w, h / 2); c.ellipse(0, h / 2, w, w * .24, 0, Math.PI, 0, true);
  c.lineTo(w, -h / 2 + .09); c.ellipse(0, -h / 2 + .09, w, w * .24, 0, 0, Math.PI); c.fill();
};
var line = (d, w) => c => { c.lineWidth = w || .2; c.lineCap = c.lineJoin = "round"; c.stroke(new Path2D(d)); };
var fill = d => c => c.fill(new Path2D(d));
var cut = (d, w) => c => { c.globalCompositeOperation = "destination-out"; line(d, w || .1)(c); c.globalCompositeOperation = "source-over"; };
var at = (x, y, f) => c => { c.save(); c.translate(x, y); f(c); c.restore(); };
var all = function () { var f = arguments; return c => { for (var i = 0; i < f.length; i++) f[i](c); }; };
var nodes = (p, r) => all.apply(null, p.map(q => at(q[0], q[1], O(r))));
var cog = c => { c.beginPath(); for (var i = 0; i < 32; i++) { var r = i % 4 < 2 ? .92 : .68, a = (i + .5) * TAU / 32; c.lineTo(r * Math.cos(a), r * Math.sin(a)); } c.closePath(); c.moveTo(.32, 0); c.arc(0, 0, .32, 0, TAU, true); c.fill("evenodd"); };
var star5 = c => { c.beginPath(); for (var i = 0; i < 10; i++) { var r = i % 2 ? .42 : .98, a = i * TAU / 10 - TAU / 4; c.lineTo(r * Math.cos(a), r * Math.sin(a) + .06); } c.fill(); };
var RING = "M.72 0A.72 .72 0 1 1 -.72 0A.72 .72 0 1 1 .72 0";

var ICON = {
  power: line("M-.46-.46A.68 .68 0 1 0 .46-.46M0-.85V-.05"),
  prompt: line("M-.8-.5L-.2 0L-.8 .5M.08 .52H.8", .24),
  folder: all(fill("M-.95-.68H-.25L-.02-.42H.95V.7H-.95Z"), cut("M-.95-.2H.95", .09)),
  help: TX("?", 2),
  pipe: all(line("M-.7 0H.7", .12), at(-.75, 0, R(.46, .8)), at(0, 0, R(.46, .8)), at(.75, 0, R(.46, .8))),
  users: all(at(-.4, -.42, O(.28)), fill("M-.95 .65V.4Q-.95-.02 -.4-.02Q.14-.02 .14 .4V.65Z"), at(.5, -.3, O(.23)), fill("M.3 .65V.4Q.28 .14 .2 .06Q.32 0 .5 0Q.96 0 .96 .4V.65Z")),
  lock: all(line("M-.4-.1V-.45A.4 .4 0 0 1 .4-.45V-.1", .18), at(0, .38, R(1.35, .98, .1)), cut("M0 .3V.52", .2)),
  chip: all(line("M-.36-.9V.9M0-.9V.9M.36-.9V.9M-.9-.36H.9M-.9 0H.9M-.9 .36H.9", .12), R(1.3, 1.3, .1), cut("M-.36-.36H.36V.36H-.36Z", .09)),
  gear: cog,
  key: all(c => { c.save(); c.translate(-.5, 0); c.scale(.55, .55); line(RING, .34)(c); c.restore(); }, line("M-.08 0H.88M.5 0V.3M.82 0V.38", .18)),
  clock: all(line(RING, .18), line("M0-.4V0L.3 .2", .15)),
  net: all(line("M0-.68L-.72 .55H.72ZM0-.68V.12M0 .12L-.72 .55M0 .12L.72 .55", .08), nodes([[0, -.68], [-.72, .55], [.72, .55]], .25), at(0, .12, O(.2))),
  box: all(fill("M0-.95L.86-.48V.48L0 .95L-.86 .48V-.48Z"), cut("M0 .95V0L.86-.48M0 0L-.86-.48", .08)),
  disk: all(DISC(.82, 1.1), cut("M-.82-.02Q0 .4 .82-.02", .07), cut("M-.82 .34Q0 .76 .82 .34", .07)),
  lens: all(at(-.18, -.18, c => { c.scale(.8, .8); line(RING, .24)(c); }), line("M.3 .3L.78 .78", .26)),
  book: all(fill("M-.07-.5Q-.45-.78 -.98-.66V.56Q-.45 .46 -.07 .72Z"), fill("M.07-.5Q.45-.78 .98-.66V.56Q.45 .46 .07 .72Z"), cut("M-.76-.3Q-.5-.34 -.3-.22M-.76 .02Q-.5-.02 -.3 .1M.76-.3Q.5-.34 .3-.22M.76 .02Q.5-.02 .3 .1", .07)),
  layers: c => [.42, 0, -.42].forEach(y => { cut("M0 " + (y - .5) + "L.95 " + y + "L0 " + (y + .5) + "L-.95 " + y + "Z", .16)(c); fill("M0 " + (y - .5) + "L.95 " + y + "L0 " + (y + .5) + "L-.95 " + y + "Z")(c); }),
  download: line("M0-.85V.25M-.4-.12L0 .28L.4-.12M-.8 .35V.78H.8V.35", .2),
  script: all(fill("M-.68-.92H.3L.68-.54V.92H-.68Z"), cut("M-.38-.3H.36M-.38 .06H.36M-.38 .42H.08", .11)),
  gauge: all(line("M-.8 .42A.84 .84 0 1 1 .8 .42", .2), line("M0 .2L.36-.3", .16), at(0, .2, O(.15))),
  shield: all(fill("M0-.95L.8-.62V0Q.8 .62 0 .96Q-.8 .62 -.8 0V-.62Z"), cut("M-.34 0L-.06 .3L.38-.26", .15)),
  share: all(line("M-.55 0L.5-.55M-.55 0L.5 .55", .13), at(-.58, 0, O(.31)), nodes([[.55, -.56], [.55, .56]], .27)),
  wall: c => [-.62, -.2, .22, .64].forEach((y, i) => (i % 2 ? [[-.78, .4], [-.24, .54], [.36, .54], [.82, .3]] : [[-.62, .6], [.04, .6], [.68, .56]]).forEach(q => at(q[0], y, R(q[1], .34, .04))(c))),
  plug: all(fill("M-.5-.4H.5V0Q.5 .42 0 .42Q-.5 .42 -.5 0Z"), line("M-.24-.8V-.4M.24-.8V-.4M0 .4V.85", .17)),
  sliders: all(line("M-.85-.55H.85M-.85 0H.85M-.85 .55H.85", .11), nodes([[-.35, -.55], [.4, 0], [-.05, .55]], .23)),
  braces: line("M-.38-.8Q-.68-.8 -.68-.5V-.22Q-.68 0 -.92 0Q-.68 0 -.68 .22V.5Q-.68 .8 -.38 .8M.38-.8Q.68-.8 .68-.5V-.22Q.68 0 .92 0Q.68 0 .68 .22V.5Q.68 .8 .38 .8M-.18 0H-.17M.18 0H.17", .19),
  wrench: all(line("M-.68 .68L.22-.22", .3), line("M.72-.62A.4 .4 0 1 0 .8-.12", .24)),
  star: star5,
  refresh: line("M.7-.1A.7 .7 0 1 0 .52 .5M.78-.62V-.1H.26", .2),
  branch: all(line("M-.6 0H.55M-.4 0Q0 0 .05-.32T.55-.62M-.4 0Q0 0 .05 .32T.55 .62", .11), at(-.66, 0, O(.28)), nodes([[.68, -.64], [.68, 0], [.68, .64]], .2)),
  scale: all(at(-.69, .56, R(.36, .5)), at(-.23, .37, R(.36, .88)), at(.23, .18, R(.36, 1.26)), at(.69, 0, R(.36, 1.62))),
  globe: all(line(RING, .14), line("M0-.72Q-.62 0 0 .72M0-.72Q.62 0 0 .72M-.72 0H.72", .09)),
  coin: all(line(RING, .14), TX("$", 1)),
  swap: line("M-.8-.36H.7M.36-.7L.72-.36L.36-.02M.8 .36H-.7M-.36 .02L-.72 .36L-.36 .7", .17),
  sigma: line("M.6-.78H-.55L.12 0L-.55 .78H.6", .22),
  dice: all(R(1.6, 1.6, .22), c => [[-.42, -.42], [.42, -.42], [0, 0], [-.42, .42], [.42, .42]].forEach(p => cut("M" + p[0] + " " + p[1] + "h.001", .3)(c))),
  table: all(R(1.8, 1.5, .08), cut("M-.9-.36H.9M-.9 0H.9M-.9 .37H.9M-.3-.36V.75M.3-.36V.75", .08)),
  drop: fill("M0-.95Q.7-.12 .7 .28A.7 .68 0 0 1 -.7 .28Q-.7-.12 0-.95Z"),
  funnel: fill("M-.92-.75H.92L.22 .1V.62L-.22 .88V.1Z"),
  merge: all(line("M-.55-.58Q-.05-.58 0-.1T.55 0M-.55 .58Q-.05 .58 0 .1T.55 0", .13), nodes([[-.66, -.58], [-.66, .58]], .25), at(.62, 0, O(.34))),
  neural: c => { var L = [[-.8, -.5], [-.8, 0], [-.8, .5]], M = [[0, -.75], [0, -.25], [0, .25], [0, .75]], E = [[.8, -.28], [.8, .28]]; L.forEach(a => M.forEach(b => line("M" + a + "L" + b, .035)(c))); M.forEach(a => E.forEach(b => line("M" + a + "L" + b, .035)(c))); nodes(L.concat(M, E), .18)(c); },
  flask: all(line("M-.26-.86H.26M-.18-.8V-.2L-.7 .7H.7L.18-.2V-.8", .14), fill("M-.4 .2H.4L.7 .74H-.7Z")),
  send: all(fill("M-.95-.1L.95-.85L.4 .85L-.05 .2Z"), cut("M.95-.85L-.05 .2", .09)),
  angle: line("M-.7 .62L.72 .62M.5 .4L.74 .62L.5 .84M-.7 .62L.2-.66M-.1-.6L.22-.68L.28-.36M-.1 .62Q-.12 .32 -.36 .14", .14),
  chat: all(fill("M-.8-.72H.8Q.95-.72 .95-.56V.24Q.95 .4 .8 .4H-.1L-.52 .84V.4H-.8Q-.95 .4 -.95 .24V-.56Q-.95-.72 -.8-.72Z"), cut("M-.42-.16h.001M0-.16h.001M.42-.16h.001", .2)),
  q: TX("؟", 2),
  ok: line("M-.65 .08L-.15 .52L.72-.52", .34),
  no: line("M-.5-.5L.5 .5M.5-.5L-.5 .5", .34),
  half: TX("30", 1.7)
};

/* ---------- the eyes ---------- */
var look = [.5, -.5], lid = 1;      // where they look (-1 to 1) and how open they are; set per icon before drawing
function eye(c, x, y, r) {
  c.save(); c.translate(x, y); c.scale(1, lid);
  [[r, BLACK], [r * .57, "#fff"]].forEach(q => { c.fillStyle = q[1]; c.beginPath(); c.arc(0, 0, q[0], 0, TAU); c.fill(); });
  c.fillStyle = RED; c.beginPath(); c.arc(look[0] * r * .27, look[1] * r * .27, r * .27, 0, TAU); c.fill(); c.restore();
}
function eyes(c, x, y, r) { eye(c, x - r * .96, y, r); eye(c, x + r * .96, y, r); }
// icon: [x, y, radius] of its pair of eyes (users has two pairs)
var EYES = {power:[0,.3,.27], prompt:[.32,-.38,.27], folder:[0,.24,.3], help:[0,-.42,.25], pipe:[0,0,.25], users:[-.4,-.42,.17,.5,-.3,.14], lock:[0,.36,.3], chip:[0,0,.29], gear:[0,0,.34], key:[-.5,0,.25], clock:[0,.02,.27], net:[0,.14,.24], box:[0,-.02,.29], disk:[0,.2,.28], lens:[-.18,-.18,.28], book:[0,-.02,.33], layers:[0,-.4,.24], download:[0,-.2,.25], script:[0,-.08,.28], gauge:[0,.16,.27], shield:[0,-.14,.3], share:[-.55,0,.23], wall:[0,.02,.31], plug:[0,-.06,.27], sliders:[0,0,.27], braces:[0,0,.25], wrench:[-.1,.1,.24], star:[0,.02,.27], refresh:[0,0,.27], branch:[-.55,0,.24], scale:[.46,.22,.24], globe:[0,0,.3], coin:[0,-.66,.26], swap:[0,0,.25], sigma:[.05,0,.25], dice:[0,0,.31], table:[0,.05,.29], drop:[0,.26,.3], funnel:[0,-.42,.27], merge:[.45,0,.27], neural:[0,0,.27], flask:[0,.4,.25], send:[.12,-.12,.24], angle:[.1,.12,.23], chat:[0,-.16,.28], q:[0,-.36,.25], ok:[-.12,.32,.26], no:[0,0,.29], half:[0,-.62,.27]};

/* ---------- course icons: (canvas, seconds, shape colour, panel colour) ---------- */
function part(c, x, y, f, s, r) { c.save(); c.translate(x, y); c.rotate(r || 0); c.scale(s === undefined ? 1 : s, s === undefined ? 1 : s); f(c); c.restore(); }
// falls and bounces, like the IT tile in the wordmark
var fall = k => k < .62 ? mix(-2.4, 0, Math.pow(k / .62, 2)) : -Math.abs(Math.sin((k - .62) / .38 * Math.PI)) * .13 * (1 - (k - .62) / .38);
var town = [[-62, .3, .2], [-34, .52, .22], [-4, .36, .2], [26, .66, .24], [57, .34, .2]];     // angle on the planet, height, width
var points = [[-.42, .1], [-.24, .14], [-.06, .02], [.14, .06], [.3, -.08], [.44, -.06]];
var COURSE = {
  linux: { still: 3, draw: function (c, t, ink, bg) {        // a terminal, watching what you type
    t %= 6; var n = t < 1 ? 0 : t < 1.35 ? 1 : t < 5 ? 2 : 0, s = ">" + "ls".slice(0, n), old = look;
    R(2.1, 1.6, .04)(c); c.fillStyle = bg; c.save(); c.scale(.01, .01); c.font = "900 58px Cairo"; c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillText(s, -84, 58);
    if (t % .9 < .55) c.fillRect(-80 + c.measureText(s).width, 48, 30, 11); c.restore();
    if (t > .8 && t < 2) look = [mix(-.6, .4, n / 2), 1]; eyes(c, 0, -.28, .34); look = old;
  } },
  linux2: { still: 3, draw: function (c, t, ink, bg) {       // one more server drops into the rack
    t %= 6.4; var k = cl((t - .6) / 1.1), o = seg(t, 5.4, 6.2), knock = k > .6 && k < .9 ? .03 : 0, old = look;
    var unit = lit => g => { g.fillStyle = ink; R(2.05, .5, .04)(g); g.fillStyle = bg; for (var i = 0; i < 3; i++) if ((t * 3 + i * 1.7 + lit) % 2.6 < 1.9) part(g, -.84 + i * .15, 0, O(.045)); };
    var vents = g => { g.fillStyle = bg; for (var i = 0; i < 5; i++) g.fillRect(.2 + i * .15, -.12, .06, .24); };
    part(c, 0, .6 + knock, g => { unit(0)(g); vents(g); }); part(c, 0, .04 + knock, g => { unit(1)(g); vents(g); });
    if (k > 0) { if (k < 1) look = [0, 1]; part(c, o * 2.6, -.52 + fall(k) - o * .3, g => { unit(2)(g); eyes(g, .32, 0, .2); }, 1, (1 - k) * .3 + o * .5); }
    look = old;
  } },
  terraform: { still: 4.4, draw: function (c, t, ink, bg) {  // a planet, terraformed: apply, then destroy
    t %= 7; var gone = seg(t, 6, 6.8);
    c.save(); c.scale(.86, .86); c.translate(0, -.02); c.save(); c.translate(0, .52); c.rotate(Math.sin(t * .9) * .06);
    town.forEach(function (b, i) {
      var k = cl((t - .4 - i * .5) / .6), h = b[1] * (k < 1 ? 1 - Math.pow(1 - k, 3) * Math.cos(k * 7) : 1) * (1 - gone); if (h < .01) return;
      c.save(); c.rotate(b[0] * Math.PI / 180); c.fillStyle = ink; c.fillRect(-b[2] / 2, -.72 - h, b[2], h + .1);
      c.fillStyle = bg; for (var y = .1; y < h - .06; y += .15) { c.fillRect(-b[2] * .26, -.72 - h + y, b[2] * .18, .07); c.fillRect(b[2] * .08, -.72 - h + y, b[2] * .18, .07); }
      c.restore();
    });
    c.fillStyle = ink; O(.76)(c); c.fillStyle = bg; part(c, -.42, .34, O(.1)); part(c, .3, .5, O(.07)); part(c, .52, .22, O(.05)); c.restore();
    eyes(c, 0, .36, .25); c.restore();
  } },
  kubernetes: { still: 0, draw: function (c, t, ink, bg) {   // a container ship: one goes overboard, a new one takes its place
    var lost = Math.floor(t / 4) * 3 % 7, q = t % 4, bob = Math.sin(t * 1.6) * .03, old = look;
    c.save(); c.translate(0, bob); c.rotate(Math.sin(t * 1.1) * .025);
    for (var i = 0; i < 7; i++) {
      var x = -.86 + (i < 4 ? i : i - 3.5) * .4, y = i < 4 ? .06 : -.25, r = 0;
      if (i === lost && q < 1.7) { var f = seg(q, .4, 1.7); x += f * .5 * (i % 2 ? 1 : -1); y += -Math.sin(f * 3.14) * .75 + f * 1.3; r = f * 3; if (f > .96) continue; }
      else if (i === lost) { var k = cl((q - 1.9) / 1); if (k <= 0) continue; y += fall(k); }
      part(c, x, y, g => { g.fillStyle = ink; R(.36, .27, .02)(g); g.fillStyle = bg; [-.08, 0, .08].forEach(v => g.fillRect(v - .012, -.08, .024, .16)); }, 1, r);
    }
    c.fillStyle = ink; c.fillRect(.76, -.5, .36, .72); c.fillRect(.86, -.72, .12, .3); c.fillStyle = bg; c.fillRect(.83, -.4, .22, .12);
    c.fillStyle = ink; fill("M-1.2 .24H1.24L1 .82H-.94Z")(c);
    if (q > .4 && q < 2.6) look = [lost % 2 ? .3 : -.3, q < 1.9 ? -1 : -.8]; eyes(c, -.02, .52, .22); look = old; c.restore();
    c.strokeStyle = ink; c.lineWidth = .08; c.lineCap = "round"; c.beginPath(); for (var w = -1.3; w <= 1.31; w += .05) c.lineTo(w, .95 + Math.sin(w * 9 + t * 3) * .045); c.stroke();
  } },
  azure: { still: 3.4, draw: function (c, t) {               // a cloud, scaling out and in
    var n = 2.6 + 2.7 * Math.sin(t * .9 - 1.5);
    for (var i = 0; i < 5; i++) { var k = .1 + .9 * ease(cl(n - i + .5)); c.fillRect(-1.05 + i * .44, .85 - .54 * k, .34, .54 * k); }
    part(c, Math.sin(t * .7) * .08, -.36, g => { [[-.5, .06, .3], [0, -.14, .44], [.5, .06, .32]].forEach(p => part(g, p[0], p[1], O(p[2]))); part(g, 0, .2, R(1.5, .36, .18)); eyes(g, 0, -.02, .28); });
  } },
  numpy: { still: 3.6, draw: function (c, t) {               // [ a matrix ], one row broadcast down
    t %= 5.4; var down = r => seg(t, .3 + r * .32, .8 + r * .32) * (1 - seg(t, 4.7, 5.2));
    line("M-.98-.86H-1.18V.86H-.98M.98-.86H1.18V.86H.98", .13)(c);
    for (var i = 0; i < 16; i++) { var r = i >> 2, q = i % 4; part(c, -.66 + q * .44, mix(-.66, -.66 + r * .44, down(r)), R(.37, .37, .03), 1 + Math.sin(cl((t - 2.2 - (r + q) * .1) * 2) * 3.14) * .14); }
    eyes(c, 0, mix(-.66, -.22, down(1)), .23);
  } },
  pandas: { still: 2, draw: function (c, t, ink, bg) {       // a panda reading its table
    var row = Math.floor(t * .8) % 3, old = look;
    c.save(); c.translate(0, -.22 + Math.sin(t * 1.5) * .02); c.rotate(Math.sin(t * .8) * .04);
    c.fillStyle = BLACK; part(c, -.58, -.5, O(.25)); part(c, .58, -.5, O(.25)); c.fillStyle = "#fff"; c.beginPath(); c.ellipse(0, 0, .8, .7, 0, 0, TAU); c.fill();
    c.fillStyle = BLACK; [-1, 1].forEach(s => { c.beginPath(); c.ellipse(s * .33, -.02, .24, .3, s * .5, 0, TAU); c.fill(); });
    if (t % 9 > 3) look = [Math.sin(t * 2) * .7, .9]; eye(c, -.31, -.05, .21); eye(c, .31, -.05, .21); look = old;
    c.fillStyle = BLACK; c.beginPath(); c.ellipse(0, .25, .1, .07, 0, 0, TAU); c.fill(); line("M0 .3V.38M-.13 .4Q-.06 .46 0 .38Q.06 .46 .13 .4", .045)(Object.assign(c, { strokeStyle: BLACK })); c.restore();
    c.fillStyle = "#fff"; c.fillRect(-1.1, .38, 2.2, .58); c.fillStyle = bg; [.56, .755].forEach(y => c.fillRect(-1.1, y, 2.2, .03)); [-.55, 0, .55].forEach(x => c.fillRect(x - .015, .38, .03, .58));
    c.fillStyle = RED; c.globalAlpha = .9; c.fillRect(-1.1 + (t * .8 % 1 * 4 | 0) * .55 + .03, .4 + row * .195, .49, .15); c.globalAlpha = 1;
    c.fillStyle = BLACK; part(c, -.72, .38, O(.15)); part(c, .72, .38, O(.15));
  } },
  ml: { still: 4, draw: function (c, t, ink, bg) {           // a robot learning to fit a line
    t %= 6; var k = seg(t, .5, 2.6) - seg(t, 5.2, 5.9), a = mix(.55, -.2, k) + Math.sin(t * 6) * .1 * (1 - k);
    c.save(); c.translate(0, Math.sin(t * 1.05) * .02); c.fillRect(-.04, -.95, .08, .35); part(c, 0, -.95, O(.11 + .025 * Math.sin(t * 5)));
    part(c, -1.02, .1, R(.2, .5, .06)); part(c, 1.02, .1, R(.2, .5, .06)); part(c, 0, .14, R(1.84, 1.56, .2)); eyes(c, 0, -.16, .35);
    c.fillStyle = bg; part(c, 0, .57, R(1.3, .5, .06)); c.beginPath(); c.rect(-.65, .32, 1.3, .5); c.clip(); c.fillStyle = c.strokeStyle = ink; c.translate(0, .55);
    points.forEach(p => part(c, p[0] * 1.15, p[1], O(.045))); c.rotate(a); line("M-.8 .02H.8", .05)(c); c.restore();
  } },
  mlops: { still: 1, draw: function (c, t) {                 // the loop is the pair of eyes
    var f = a => { var s = Math.sin(a), q = Math.cos(a), d = 1 + s * s; return [1.1 * q / d, 1.75 * s * q / d]; };
    c.beginPath(); for (var i = 0; i <= 90; i++) c.lineTo.apply(c, f(i / 90 * TAU)); c.closePath(); c.fillStyle = "#fff"; c.fill(); c.strokeStyle = BLACK; c.lineWidth = .27; c.lineJoin = "round"; c.stroke();
    c.fillStyle = RED; [-1, 1].forEach(s => { c.save(); c.translate(s * .66, 0); c.scale(1, lid); c.beginPath(); c.arc(look[0] * .11, look[1] * .11, .145, 0, TAU); c.fill(); c.restore(); });
    var p = f(t * 1.5); c.fillStyle = "#fff"; part(c, p[0], p[1], O(.07));
  } },
  vdb: { still: 3, draw: function (c, t, ink, bg) {          // a database of vectors: a query lights up its nearest neighbours
    var near = Math.floor(t / 2.2) % 3 * 2, on = seg(t % 2.2, .1, .5) * (1 - seg(t % 2.2, 1.7, 2.1));
    [-158, -136, -101, -79, -44, -22].forEach(function (d, i) {
      var hit = i === near || i === near + 1, r = (d + Math.sin(t + i) * 3) * Math.PI / 180, l = .98 + (i % 2) * .1 + (hit ? on * .12 : 0), X = Math.cos(r) * l * 1.08, Y = .3 + Math.sin(r) * l * 1.05;
      c.strokeStyle = c.fillStyle = ink; c.lineWidth = .06; c.lineCap = "round"; c.beginPath(); c.moveTo(0, .1); c.lineTo(X, Y); c.stroke(); part(c, X, Y, O(.085 + (hit ? on * .07 : 0)));
    });
    c.fillStyle = bg; part(c, 0, .33, DISC(.7, .84)); c.fillRect(-.66, -.08, 1.32, .7); c.fillStyle = ink; part(c, 0, .33, DISC(.62, .8)); c.strokeStyle = bg; line("M-.62 .2Q0 .5 .62 .2M-.62 .56Q0 .86 .62 .56", .05)(c); eyes(c, 0, .4, .25);
  } }
};
COURSE.loop = COURSE.mlops;

/* ---------- canvases ---------- */
var shown = [], mx = null, my = 0, moved = 0, running = false, last = 0;
function mount(host, name, ink, bg, top, room) {
  var cv = document.createElement("canvas"), v = { host: host, cv: cv, x: cv.getContext("2d"), name: name, ink: ink, bg: bg, top: top, room: room, t: 0, seed: Math.random() * 5, look: [.5, -.5], pop: 0, seen: true };
  cv.className = "oi-icon"; cv.setAttribute("aria-hidden", "true"); host.querySelectorAll(":scope > .oi-icon").forEach(o => o.remove()); host.prepend(cv); shown.push(v); return v;
}
function swap(v, name) { if (v.name === name) return; v.name = name; v.pop = 0; v.t = 0; if (CALM) draw(v, 0, 0); }
function draw(v, now, dt) {
  var w = v.host.clientWidth, h = v.host.clientHeight, d = Math.min(2, devicePixelRatio || 1), x = v.x; if (!w || !h) return;
  if (v.cv.width !== (w * d | 0) || v.cv.height !== (h * d | 0)) { v.cv.width = w * d; v.cv.height = h * d; }
  var foot = v.host.classList.contains("big") ? 58 : 10; v.foot = v.foot === undefined || CALM ? foot : mix(v.foot, foot, .14);
  var top = v.top, low = v.top ? v.foot : 0, cy = top + (h - top - low) / 2, goal;
  if (mx !== null && now - moved < 4000) { var r = v.host.getBoundingClientRect(), dx = mx - r.left - w / 2, dy = my - r.top - cy, n = Math.hypot(dx, dy) || 1, m = Math.min(1.2, n / 60); goal = [dx / n * m, dy / n * m]; }
  else { var a = Math.sin(Math.floor((now / 1000 + v.seed) / 1.9) * 12.9 + v.seed) * 9; goal = [Math.cos(a), Math.sin(a) * .8]; }
  if (CALM) { look = [.6, -.6]; lid = 1; v.pop = 1; }
  else { v.look = [mix(v.look[0], goal[0], .2), mix(v.look[1], goal[1], .2)]; look = v.look; var b = (now / 1000 + v.seed) % 5.2; lid = b < .32 ? Math.max(.08, Math.abs(b - .16) / .16) : 1; v.pop = Math.min(1, v.pop + dt / .55); v.t += dt; }
  var p = v.pop, k = p < 1 ? 1 - Math.pow(1 - p, 3) * Math.cos(p * 9) : 1, turn = 0, up = 0, course = COURSE[v.name];
  if (!CALM && v.t < 1.1) { if (v.name === "no") turn = Math.sin(v.t * 26) * .16 * (1.1 - v.t); if (v.name === "ok") up = -Math.abs(Math.sin(v.t * 5.7)) * .3 * (1.1 - v.t); }
  var s = Math.min(w / v.room, (h - top - low) / (course ? 2.25 : 2.4)) * Math.max(.01, k);
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, v.cv.width, v.cv.height); x.setTransform(s * d, 0, 0, s * d, w / 2 * d, (cy + up * s) * d); x.rotate(turn); x.direction = "ltr"; x.fillStyle = x.strokeStyle = v.ink;
  if (course) { course.draw(x, CALM || v.quiet ? course.still : v.t, v.ink, v.bg); return; }
  ICON[v.name](x); var e = EYES[v.name]; for (var i = 0; e && i < e.length; i += 3) eyes(x, e[i], e[i + 1], e[i + 2]);
}
function loop(now) {
  if (document.hidden || !shown.length) { running = false; return; }
  requestAnimationFrame(loop);
  var dt = (now - last) / 1000; if (view === "lesson" && dt < .03) return;      // 30 frames a second is plenty while reading
  last = now; dt = Math.min(.05, dt); shown.forEach(v => { if (v.seen) draw(v, now, dt); });
}
function run() { if (CALM) { shown.forEach(v => draw(v, 0, 0)); return; } if (!running && shown.length) { running = true; last = performance.now(); requestAnimationFrame(loop); } }
var watcher = new IntersectionObserver(list => list.forEach(o => { var v = shown.find(q => q.host === o.target); if (v) v.seen = o.isIntersecting; }));

/* ---------- home: the panel you point at grows ---------- */
var view = "", cells = [], hot = -1, idle = 0, veil = document.createElement("div"); veil.className = "oi-veil";
function grow(el) {
  var i = el ? cells.indexOf(el) : -1; if (i === hot || !cells.length) return; hot = i;
  cells.forEach(c => c.classList.toggle("big", c === el));
  var wall = cells[0].parentNode, cols = innerWidth > 720 ? getComputedStyle(wall).gridTemplateColumns.split(" ").length : 0;
  if (cols === 4) {
    var g = i + 1, rows = Math.ceil((cells.length + 1) / 4), fr = (n, at, big) => Array.from({ length: n }, (_, k) => (i > 0 && k === at ? big : 1) + "fr").join(" ");
    wall.style.gridTemplateColumns = fr(4, g % 4, 1.7); wall.style.gridTemplateRows = fr(rows, g >> 2, 1.5);
  } else wall.style.gridTemplateColumns = wall.style.gridTemplateRows = "";
  if (CALM) run();
}
function openCell(e) {
  if (CALM || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  var r = this.getBoundingClientRect();
  veil.getAnimations().forEach(a => a.cancel()); veil.style.cssText = "display:block;background:" + COURSES[this.dataset.c][1]; veil.dataset.on = "1";
  veil.animate([{ clipPath: "inset(" + Math.max(0, r.top) + "px " + (innerWidth - r.right) + "px " + Math.max(0, innerHeight - r.bottom) + "px " + r.left + "px)" }, { clipPath: "inset(0px)" }], { duration: 380, easing: "cubic-bezier(.7,0,.2,1)", fill: "forwards" });
  setTimeout(lowerVeil, 4000);
}
function lowerVeil() {      // the colour folds back into the course panel
  if (!veil.dataset.on) return; delete veil.dataset.on;
  var r = view !== "home" && box ? box.getBoundingClientRect() : null, end = r ? "inset(" + r.top + "px " + (innerWidth - r.right) + "px " + Math.max(0, innerHeight - r.bottom) + "px " + r.left + "px)" : "inset(0 0 100% 0)";
  var a = veil.animate([{ clipPath: "inset(0px)" }, { clipPath: end }], { duration: 460, delay: 160, easing: "cubic-bezier(.7,0,.2,1)", fill: "both" });
  a.onfinish = () => { veil.style.display = "none"; };
}

/* ---------- lessons: follow the reader ---------- */
var panel = null, icon = "ok", watch = [], small = () => innerWidth < 1220;
function follow() {
  if (view !== "lesson" || small() || !panel) return;
  var mid = innerHeight * .5, best = null, near = 1e9;
  watch.forEach(e => { var r = e.getBoundingClientRect(); if (!r.height || r.top > innerHeight * .82 || r.bottom < innerHeight * .16) return; var d = Math.abs((r.top + r.bottom) / 2 - mid); if (d < near) { near = d; best = e; } });
  swap(panel, !best ? icon : best.matches(".mld-quiz") ? best.matches(".is-right") ? "ok" : best.matches(".is-wrong") ? "no" : "q" : best.matches("h2") ? "ok" : scrollY > 40 ? "half" : icon);
}

var box = null;
function start() {
  var section = document.body.getAttribute("data-section"), course = COURSES[section], wall = document.querySelector(".oi-wall");
  if (!veil.isConnected) document.body.append(veil);
  watcher.disconnect(); shown = []; cells = []; hot = -1; panel = box = null; view = "";
  if (wall) {
    view = "home"; idle = Date.now(); cells = Array.from(wall.children);
    cells.forEach(c => { var q = COURSES[c.dataset.c]; if (!q) return; mount(c, q[0], q[2], q[1], 46, 2.95).t = Math.random() * 2; c.addEventListener("click", openCell); c.addEventListener("focus", () => grow(c)); });
    wall.addEventListener("pointerover", e => { if (e.pointerType !== "touch") { idle = Date.now(); grow(e.target.closest("a.oi-cell")); } });
    wall.addEventListener("pointerleave", () => { idle = Date.now(); grow(null); });
  } else if (course) {
    var slug = location.pathname.split("/" + section + "/")[1] || "", no = parseInt(slug, 10), side = document.querySelector(".md-sidebar--primary");
    view = slug.replace("index.html", "") ? "lesson" : "course";
    icon = view === "course" ? course[0] : ICONS[section].split(" ")[no - 1] || (/^lab/.test(slug) ? "flask" : course[0]);
    watch = Array.from(document.querySelectorAll(".md-content .admonition.abstract, .md-content .mld-quiz, .md-content h2#quick-recap"));
    box = document.querySelector(".oi-pan");
    if (!small() && side) { box = side.querySelector(".oi-side"); if (!box) { box = document.createElement("div"); box.className = "oi-side"; side.prepend(box); } }
    if (box) { panel = mount(box, icon, course[2], course[1], 0, 3); panel.quiet = view === "lesson"; }
    var now = view === "lesson" && !small() && document.querySelector(".md-sidebar--primary a.md-nav__link--active"), list = now && now.closest(".md-sidebar__scrollwrap");
    if (list) list.scrollTop += now.getBoundingClientRect().top - list.getBoundingClientRect().top - list.clientHeight / 2;
  }
  shown.forEach(v => watcher.observe(v.host)); follow(); run(); lowerVeil();
}

addEventListener("pointermove", e => { if (e.pointerType !== "touch") { mx = e.clientX; my = e.clientY; moved = performance.now(); } }, { passive: true });
addEventListener("scroll", follow, { passive: true });
addEventListener("visibilitychange", run);
document.addEventListener("click", e => { if (e.target.closest(".mld-quiz")) setTimeout(follow); });
var rz, wide = small(); addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (wide !== small()) { wide = small(); start(); } else if (CALM) run(); }, 120); });
if (!CALM) { var n = 0; setInterval(() => { if (view === "home" && innerWidth > 720 && !document.hidden && Date.now() - idle > 5000) grow(cells[1 + (n = (n + 3) % (cells.length - 1))]); }, 3600); }

var fonts = Promise.all([document.fonts.load("900 100px Cairo", ">ls30?$"), document.fonts.load("900 100px Cairo", "؟")]).catch(() => {});
fonts.then(() => { if (typeof document$ !== "undefined") document$.subscribe(() => setTimeout(start)); else start(); });
})();
