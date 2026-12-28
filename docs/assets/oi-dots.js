// The dots. One canvas lives on <body> for the whole visit, so the same dots fly from page to page:
//   home    every wall panel is drawn, and animated, by its own dots
//   course  they all gather into that course's drawing
//   lesson  they draw the lesson's icon, "30" beside the summary, a question mark beside a quiz
//           (then a tick or a cross once it is answered), and go to sleep while you read
(function () {
"use strict";
if (!window.Path2D || !CanvasRenderingContext2D.prototype.roundRect) return;

var CALM = matchMedia("(prefers-reduced-motion: reduce)").matches, TAU = Math.PI * 2;
// folder: [scene, panel colour, dot colour]; keep the colours in step with extra.css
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

/* ---------- course scenes: parts are sampled into dots once, then a pose moves them ---------- */
var bars = [.45, 1.2, .25, .95, .7, 1.45], rank = [1, 4, 0, 3, 2, 5];
var bricks = [[-.72, .62], [0, .62], [.72, .62], [-.36, .12], [.36, .12], [0, -.38]];
var hexs = [[-.68, -.34], [0, -.34], [.68, -.34], [-.34, .26], [.34, .26]];
var fit = [[-1, .5], [-.8, .62], [-.62, .25], [-.4, .36], [-.2, -.02], [0, .16], [.2, -.22], [.42, -.1], [.6, -.5], [.8, -.38], [1, -.7]];
var five = [0, 1, 2, 3, 4], grid = Array.from({ length: 16 }, (_, i) => i);
var SCENE = {
  brand: { zoom: 80, parts: [TX("OopsIT", 1.05)], pose: t => [[0, Math.sin(t * 1.1) * .03, 1, 1, 0]] },
  linux: {   // typing "ls"
    parts: [at(0, 0, line("M-.28-.45L.22 0L-.28 .45", .24)), TX("l", 1.15), TX("s", 1.15), R(.5, .16, .05)], still: 2.5,
    pose: t => { t %= 5; var a = seg(t, .7, 1) * (1 - seg(t, 4.2, 4.6)), b = seg(t, 1.2, 1.5) * (1 - seg(t, 4, 4.4)), u = -.15 + a * .35 + b * .5;
      return [[-.85, 0, 1, 1, 0], [mix(u, -.22, a), mix(.4, -.05, a), a, a, 0], [mix(u, .2, b), mix(.4, -.02, b), b, b, 0], [u + .02, .42, 1, t % .9 < .55 ? 1 : .15, 0]]; }
  },
  linux2: {  // a third disk joins the volume group
    parts: [DISC(.75, .24), DISC(.75, .24), DISC(.75, .24)], still: 3,
    pose: t => { t %= 6; var k = seg(t, .8, 1.9) - seg(t, 5, 5.9), b = Math.sin(cl((t - 1.7) * 2) * 3.14) * .06;
      return [[0, .52 + b, 1, 1, 0], [0, .02 + b * .7, 1, 1, 0], [mix(1.9, 0, k), mix(-.9, -.48, k), 1, 1, (1 - k) * .5]]; }
  },
  terraform: {  // apply, then destroy
    parts: bricks.map(() => R(.64, .42)), still: 4,
    pose: t => { t %= 6; var o = seg(t, 5.1, 5.9); return bricks.map((p, i) => { var k = seg(t, .2 + i * .45, .8 + i * .45); return [p[0] + o * p[0] * 1.2, mix(p[1] - 2.1, p[1], k) + o * 1.9, 1, 1, (1 - k) * (i % 2 ? .5 : -.5)]; }); }
  },
  kubernetes: {  // a pod dies, another takes its place
    parts: hexs.map(() => HX(.33)), still: 0,
    pose: t => { var c = Math.floor(t / 3.6), q = t % 3.6; return hexs.map((p, i) => {
      if (i !== c * 2 % 5) return [p[0], p[1] + Math.sin(t * 2 + i) * .015, 1, 1, 0];
      if (q < 1.5) { var f = seg(q, .4, 1.5); return [p[0] + f * .3, p[1] + f * 1.9, 1, 1, f * 2.4]; }
      var k = seg(q, 1.7, 2.6); return [p[0], mix(p[1] - .5, p[1], k), k, k, 0]; }); }
  },
  azure: {   // autoscaling
    parts: [all(at(-.42, .02, O(.25)), at(0, -.14, O(.36)), at(.42, .02, O(.27)), at(0, .14, R(1.34, .3, .15)))].concat(five.map(() => R(.32, .62, .05))), still: 3.4,
    pose: t => { var n = 2.5 + 2.6 * Math.sin(t * .9 - 1.5); return [[Math.sin(t * .7) * .1, -.42, 1, 1, 0]].concat(five.map(i => { var k = .1 + .9 * ease(cl(n - i + .5)); return [-.88 + i * .44, .78 - .31 * k, 1, k, 0]; })); }
  },
  numpy: {   // one row broadcast down the matrix
    parts: grid.map(() => R(.34, .34, .05)), still: 3.6,
    pose: t => { t %= 5; return grid.map(i => { var r = i >> 2, c = i % 4, k = seg(t, .4 + r * .35, .95 + r * .35) * (1 - seg(t, 4.3, 4.9)), b = 1 + Math.sin(cl((t - 2.4 - (r + c) * .1) * 2) * 3.14) * .22; return [-.66 + c * .44, mix(-.62, -.62 + r * .44, k), b, b, 0]; }); }
  },
  pandas: {  // sort_values
    parts: bars.map(h => R(.3, h, .05)), still: 3.5,
    pose: t => { t %= 6; var k = seg(t, 1, 2.5) * (1 - seg(t, 4.9, 5.9)); return bars.map((h, i) => [-.95 + mix(i, rank[i], k) * .38, .8 - h / 2 - Math.sin(k * 3.14) * .14 * (i % 2), 1, 1, 0]); }
  },
  ml: {      // fitting a line
    zoom: 118, parts: [R(2.5, .09, .04)].concat(fit.map(() => O(.095))), still: 4,
    pose: t => { t %= 6; var k = seg(t, .5, 3) - seg(t, 5.2, 5.9); return [[0, mix(.25, 0, k), 1, 1, mix(.45, -.55, k) + Math.sin(t * 5) * .14 * (1 - k)]].concat(fit.map(p => [p[0], p[1], 1, 1, 0])); }
  },
  mlops: { still: 1, flow: (a, b, c, t) => { var s0 = a * TAU, s = s0 + t * .55 + .62 * Math.sin(s0 - t * 1.1), q = Math.sin(s), z = Math.cos(s), d = 1 + q * q, w = (b - .5) * .26; return [1.12 * z / d + w * z, 1.3 * q * z / d + w * (1 - Math.abs(z) * .4)]; } },
  vdb: {     // scattered points find their neighbours
    still: 4, flow: (a, b, c, t) => { t %= 7; var k = seg(t, .7, 2.2) - seg(t, 5.8, 6.8), g = a * 3 | 0, C = [[-.72, -.3], [.7, -.34], [.02, .5]][g], q = (a * 3 - g) * TAU + t * .35 * (g - 1.2), d = Math.sqrt(b) * .36, h = q * 7.3 + c * 40;
      return [mix(Math.sin(h) * 1.25, C[0] + Math.cos(q) * d, k), mix(Math.cos(h * 1.7) * .85, C[1] + Math.sin(q) * d, k)]; }
  }
};
SCENE.loop = SCENE.mlops;
Object.keys(ICON).forEach(k => { SCENE[k] = { parts: [ICON[k]], still: 0, pose: t => [[0, 0, 1, 1, Math.sin(t * 1.4) * .05]] }; });

var M = 4096, seed = 11, rn = function () { return (seed = seed * 16807 % 2147483647) / 2147483647; };
function sample(s) {
  if (s.P) return;
  s.P = new Uint8Array(M); s.X = new Float32Array(M); s.Y = new Float32Array(M);
  if (s.flow) { s.Z = new Float32Array(M); for (var i = 0; i < M; i++) { s.X[i] = rn(); s.Y[i] = rn(); s.Z[i] = rn(); } return; }
  var list = [], o = document.createElement("canvas"), z = s.zoom || 110; o.width = o.height = 360;
  var c = o.getContext("2d", { willReadFrequently: true });
  s.parts.forEach(function (draw, p) {
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 360, 360); c.setTransform(z, 0, 0, z, 180, 180); c.direction = "ltr"; draw(c);
    var d = c.getImageData(0, 0, 360, 360).data;
    for (var i = 3; i < d.length; i += 4) if (d[i] > 120) { var q = (i - 3) / 4; list.push([p, (q % 360 - 180) / z, ((q / 360 | 0) - 180) / z]); }
  });
  for (var j = 0; j < M; j++) { var q = list[rn() * list.length | 0] || [0, 0, 0]; s.P[j] = q[0]; s.X[j] = q[1] + rn() * .008; s.Y[j] = q[2] + rn() * .008; }
}

/* ---------- the dots themselves ---------- */
var FOLDERS = Object.keys(COURSES), tiny = innerWidth <= 720;
var PER = tiny ? 380 : 860, TITLE = tiny ? 900 : 1900, N = PER * FOLDERS.length + TITLE;
var px = new Float32Array(N), py = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N), gone = new Uint8Array(N);
var size = Float32Array.from({ length: N }, () => .7 + rn() * .85), pick = Uint16Array.from({ length: N }, () => rn() * M);
var home = Uint8Array.from({ length: N }, (_, i) => i < TITLE ? 0 : 1 + ((i - TITLE) / PER | 0));
var ink = [""].concat(FOLDERS.map(f => COURSES[f][2])), names = ["brand"].concat(FOLDERS.map(f => COURSES[f][0]));

var cv = document.createElement("canvas"), x = cv.getContext("2d"), veil = document.createElement("div");
cv.className = "oi-cv"; veil.className = "oi-veil"; cv.setAttribute("aria-hidden", "true");
var view = "", scene = "brand", colour = "#fff", cells = [], hot = -1, box = null, W = 0, H = 0, T = 0, mx = -9e3, my = -9e3, moved = 0, running = false, last = 0, awake = 0, idle = 0;
var small = () => innerWidth < 1220, lift = () => small() ? scrollY : 0;      // small screens: the canvas scrolls with the page

function fitBox(r, top, bottom, wide) { var h = r.height - top - bottom; return [r.left + r.width / 2, r.top + lift() + top + h / 2, Math.min(r.width / wide, h / 2.05), r]; }
function frame(dt) {
  T += dt;
  var B, up = lift(), poses = {}, wall = view === "home";
  if (wall) B = cells.map((e, i) => { var r = e.getBoundingClientRect(); return i ? fitBox(r, 48, e.classList.contains("big") ? 60 : 10, 2.85) : fitBox(r, 18, 56, 4.1); });
  else { if (!box || !box.isConnected) return; B = [fitBox(box.getBoundingClientRect(), 22, 22, 2.75)]; }
  if (!B[0][3].width) { x.clearRect(0, 0, W, H); return; }
  function pose(k, o) { return poses[k] || (sample(SCENE[k]), poses[k] = SCENE[k].flow ? 1 : SCENE[k].pose(when(k, o))); }
  function when(k, o) { return CALM || view === "lesson" ? SCENE[k].still || 0 : T + o * .8; }
  var f = dt * 60, damp = Math.pow(.74, f), reach = wall ? 1500 : 5200, push = (wall ? 2.6 : 6) * cl((moved + 900 - performance.now()) / 400);   // a resting pointer lets go
  for (var i = 0; i < N; i++) {
    var o = wall ? home[i] : 0; if (wall && hot > 0 && o && o !== hot && i % 5 < 2) o = hot;
    var k = wall ? names[o] : scene, s = SCENE[k], p = pose(k, o), j = pick[i], b = B[o], a, c;
    if (s.flow) { var u = s.flow(s.X[j], s.Y[j], s.Z[j], when(k, o)); a = u[0]; c = u[1]; }
    else { var q = p[s.P[j]], g = s.X[j] * q[2], h = s.Y[j] * q[3]; if (q[4]) { var C = Math.cos(q[4]), S = Math.sin(q[4]); a = q[0] + g * C - h * S; c = q[1] + g * S + h * C; } else { a = q[0] + g; c = q[1] + h; } }
    var X = b[0] + a * b[2], Y = b[1] + c * b[2], r = b[3];
    gone[i] = (X < r.left || X > r.right || Y - up < r.top || Y - up > r.bottom) && (CALM || px[i] < r.left || px[i] > r.right || py[i] - up < r.top || py[i] - up > r.bottom) ? 1 : 0;
    if (CALM) { px[i] = X; py[i] = Y; continue; }
    var pull = (.05 + size[i] * .05) * f; vx[i] = (vx[i] + (X - px[i]) * pull) * damp; vy[i] = (vy[i] + (Y - py[i]) * pull) * damp;
    var dx = px[i] - mx, dy = py[i] - my - up, d = dx * dx + dy * dy; if (d < reach) { var z = (1 - d / reach) * push * f / Math.sqrt(d + 1); vx[i] += dx * z; vy[i] += dy * z; }
    px[i] += vx[i] * f; py[i] += vy[i] * f;
  }
  x.clearRect(0, 0, W, H);
  var rk = tiny ? .95 : 1.25, dot = i => { if (gone[i] || py[i] < -4 || py[i] > H + 4) return; var r = size[i] * rk; x.moveTo(px[i] + r, py[i]); x.arc(px[i], py[i], r, 0, TAU); };
  if (wall) {
    FOLDERS.forEach((fo, k) => { x.fillStyle = COURSES[fo][1]; x.beginPath(); for (var i = k; i < TITLE; i += FOLDERS.length) dot(i); x.fill(); });
    ["#ffffff", "#14110f"].forEach(w => { x.fillStyle = w; x.beginPath(); for (var i = TITLE; i < N; i++) { var o = hot > 0 && home[i] !== hot && i % 5 < 2 ? hot : home[i]; if (ink[o] === w) dot(i); } x.fill(); });
  } else { x.fillStyle = colour; x.beginPath(); for (var n = 0; n < N; n++) dot(n); x.fill(); }
}
function loop(t) {
  var dt = Math.min(.034, (t - last) / 1000 || .016); last = t;
  if (small() && scrollY > H || document.hidden || view === "lesson" && performance.now() > awake || !view) { running = false; return; }
  frame(dt); requestAnimationFrame(loop);
}
function wake(ms) {
  awake = Math.max(awake, performance.now() + (ms || 2600));
  if (CALM) { if (view) frame(0); return; }
  if (!running) { running = true; last = 0; requestAnimationFrame(loop); }
}
function kick(f) { if (!CALM) for (var i = 0; i < N; i++) { var a = rn() * TAU, s = rn() * f; vx[i] += Math.cos(a) * s; vy[i] += Math.sin(a) * s; } }
function resize() {
  W = document.documentElement.clientWidth; H = innerHeight;
  if (small() && view === "home" && cells.length) H = Math.ceil(cells[0].parentNode.getBoundingClientRect().bottom + scrollY);
  var d = Math.min(2, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; cv.style.width = W + "px"; cv.style.height = H + "px"; cv.style.position = small() ? "absolute" : "fixed";
  x.setTransform(d, 0, 0, d, 0, 0); wake();
}
function draw(k) { if (scene === k) return; scene = k; kick(9); wake(3200); }

/* ---------- home: the panel you point at grows and pulls dots from the others ---------- */
function grow(el) {
  var i = el ? cells.indexOf(el) : -1; if (i === hot || !cells.length) return; hot = i;
  cells.forEach(c => c.classList.toggle("big", c === el));
  var cols = innerWidth > 720 ? getComputedStyle(cells[0].parentNode).gridTemplateColumns.split(" ").length : 0, wall = cells[0].parentNode;
  if (cols === 4) {
    var g = i + 1, rows = Math.ceil((cells.length + 1) / 4), fr = (n, at, big) => Array.from({ length: n }, (_, k) => (i > 0 && k === at ? big : 1) + "fr").join(" ");
    wall.style.gridTemplateColumns = fr(4, g % 4, 1.7); wall.style.gridTemplateRows = fr(rows, g >> 2, 1.5);
  } else wall.style.gridTemplateColumns = wall.style.gridTemplateRows = "";
  wake();
}
function openCell(e) {
  if (CALM || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  var r = this.getBoundingClientRect(); kick(20);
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
var icon = "ok", watch = [];
function follow() {
  if (view !== "lesson" || small()) return;
  var mid = innerHeight * .5, best = null, near = 1e9;
  watch.forEach(e => { var r = e.getBoundingClientRect(); if (!r.height || r.top > innerHeight * .82 || r.bottom < innerHeight * .16) return; var d = Math.abs((r.top + r.bottom) / 2 - mid); if (d < near) { near = d; best = e; } });
  var k = icon;
  if (best) k = best.matches(".mld-quiz") ? best.matches(".is-right") ? "ok" : best.matches(".is-wrong") ? "no" : "q" : best.matches("h2") ? "ok" : scrollY > 40 ? "half" : icon;
  draw(k);
}

function start() {
  var section = document.body.getAttribute("data-section"), course = COURSES[section], wall = document.querySelector(".oi-wall"), before = view;
  if (!cv.isConnected) document.body.append(veil, cv);
  hot = -1; cells = [];
  if (wall) {
    view = "home"; cells = Array.from(wall.children); idle = Date.now();
    cells.forEach(c => { if (!c.dataset.c) return; c.addEventListener("click", openCell); c.addEventListener("focus", () => grow(c)); });
    wall.addEventListener("pointerover", e => { if (e.pointerType !== "touch") { idle = Date.now(); grow(e.target.closest("a.oi-cell")); } });
    wall.addEventListener("pointerleave", () => { idle = Date.now(); grow(null); });
  } else if (course) {
    var slug = location.pathname.split("/" + section + "/")[1] || "", no = parseInt(slug, 10);
    view = slug.replace("index.html", "") ? "lesson" : "course"; colour = course[2];
    icon = view === "course" ? course[0] : ICONS[section].split(" ")[no - 1] || (/^lab/.test(slug) ? "flask" : course[0]);
    scene = icon; watch = Array.from(document.querySelectorAll(".md-content .admonition.abstract, .md-content .mld-quiz, .md-content h2#quick-recap"));
    var banner = document.querySelector(".oi-pan"), side = document.querySelector(".md-sidebar--primary");
    box = small() ? banner : side && side.querySelector(".oi-side") || banner;
    if (!small() && side && !side.querySelector(".oi-side")) { box = document.createElement("div"); box.className = "oi-side"; side.prepend(box); }
  } else { view = ""; x.clearRect(0, 0, W, H); lowerVeil(); return; }
  resize();
  if (!before) for (var i = 0; i < N; i++) { px[i] = rn() * W; py[i] = rn() * H; } else kick(view === "lesson" && before === "lesson" ? 12 : 26);
  wake(4500); lowerVeil(); follow();
  var now = view === "lesson" && !small() && document.querySelector(".md-sidebar--primary a.md-nav__link--active"), list = now && now.closest(".md-sidebar__scrollwrap");
  if (list) list.scrollTop += now.getBoundingClientRect().top - list.getBoundingClientRect().top - list.clientHeight / 2;
}

addEventListener("pointermove", e => {
  if (e.pointerType === "touch") return; mx = e.clientX; my = e.clientY; moved = performance.now();
  if (view === "lesson" && box) { var r = box.getBoundingClientRect(); if (mx < r.right && my < r.bottom) wake(3000); }
}, { passive: true });
addEventListener("scroll", () => { follow(); if (small() && scrollY < H) wake(600); }, { passive: true });
addEventListener("visibilitychange", () => wake());
document.addEventListener("click", e => { if (e.target.closest(".mld-quiz")) setTimeout(follow); });
var rz, wide = small(); addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (!view) return; if (wide !== small()) { wide = small(); start(); } else resize(); }, 120); });
if (!CALM) { var n = 0; setInterval(() => { if (view === "home" && innerWidth > 720 && !document.hidden && Date.now() - idle > 5000) grow(cells[1 + (n = (n + 3) % (cells.length - 1))]); }, 3600); }

var fonts = Promise.all([document.fonts.load("900 100px Cairo", "OopsIT 30"), document.fonts.load("900 100px Cairo", "؟")]).catch(() => {});
fonts.then(() => { if (typeof document$ !== "undefined") document$.subscribe(() => setTimeout(start)); else start(); });
})();
