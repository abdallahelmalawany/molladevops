// OopsIT visual components: animated terminal, step-by-step animated diagrams, quick quizzes.
// Plain JS, no dependencies. Re-initialises on Material's instant navigation.
//
//   <div class="mld-term" data-title="student@servera:~">
//     <pre class="cmd">whoami</pre>
//     <pre class="out">student</pre>
//   </div>
//
//   <div class="mld-stepper">
//     <svg viewBox="…"> … <g data-step="1">…</g> <g data-step="2">…</g> … </svg>
//     <ol class="mld-captions"><li>step 1 text</li><li>step 2 text</li></ol>
//   </div>
//   data-step="n"  : visible from step n on      data-only="n" : visible only on step n
//   SVG <animate*> elements with begin="indefinite" inside a step restart when that step shows.
//
//   <div class="mld-quiz" data-answer="1">          (0-based index of the right option)
//     <p class="q">question</p>
//     <button>option A</button> <button>option B</button>
//     <p class="why">explanation shown after answering</p>
//   </div>
(function () {
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function onVisible(el, fn) {
    if (!("IntersectionObserver" in window)) return fn();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); fn(); } });
    }, { threshold: 0.35 });
    io.observe(el);
  }

  // ---------------- animated terminal ----------------
  function initTerm(box) {
    if (box.dataset.ready) return;
    box.dataset.ready = "1";
    var script = [];
    box.querySelectorAll("pre").forEach(function (p) {
      script.push({ kind: p.classList.contains("cmd") ? "cmd" : p.classList.contains("note") ? "note" : "out", text: p.textContent.replace(/\n$/, "") });
    });
    var prompt = box.dataset.prompt || "[student@servera ~]$";
    box.innerHTML =
      '<div class="mld-term__bar"><span></span><span></span><span></span>' +
      '<b class="mld-term__title"></b><button class="mld-term__replay" title="Replay">&#8635; replay</button></div>' +
      '<div class="mld-term__body" aria-live="off"></div>';
    box.setAttribute("dir", "ltr");
    box.querySelector(".mld-term__title").textContent = box.dataset.title || "terminal";
    var body = box.querySelector(".mld-term__body");
    var timers = [];

    function line(cls) { var d = document.createElement("div"); d.className = cls; body.appendChild(d); return d; }
    function render(instant) {
      timers.forEach(clearTimeout); timers = []; body.innerHTML = "";
      var t = 0;
      script.forEach(function (step) {
        if (step.kind === "cmd") {
          var l = document.createElement("div"); l.className = "mld-term__line";
          var ps = document.createElement("span"); ps.className = "mld-term__prompt"; ps.textContent = prompt + " ";
          var cmd = document.createElement("span"); cmd.className = "mld-term__cmd";
          l.appendChild(ps); l.appendChild(cmd);
          if (instant) { cmd.textContent = step.text; body.appendChild(l); return; }
          var cur = document.createElement("span"); cur.className = "mld-term__cursor";
          timers.push(setTimeout(function () { body.appendChild(l); l.appendChild(cur); body.scrollTop = body.scrollHeight; }, t));
          t += 350;
          step.text.split("").forEach(function (ch, i) {
            timers.push(setTimeout(function () { cmd.textContent += ch; }, t + i * 38));
          });
          t += step.text.length * 38 + 300;
          timers.push(setTimeout(function () { cur.remove(); }, t));
        } else {
          step.text.split("\n").forEach(function (txt) {
            var add = function () { var o = line(step.kind === "note" ? "mld-term__note" : "mld-term__out"); o.textContent = txt || "\u00a0"; body.scrollTop = body.scrollHeight; };
            if (instant) add(); else { timers.push(setTimeout(add, t)); t += step.kind === "note" ? 500 : 70; }
          });
          t += 450;
        }
      });
      if (!instant) {
        timers.push(setTimeout(function () {
          var l = line("mld-term__line");
          l.innerHTML = '<span class="mld-term__prompt"></span><span class="mld-term__cursor"></span>';
          l.firstChild.textContent = prompt + " ";
        }, t));
      }
    }
    box.querySelector(".mld-term__replay").addEventListener("click", function () { render(false); });
    if (reduced) render(true); else { render(true); body.innerHTML = ""; onVisible(box, function () { render(false); }); }
  }

  // ---------------- step-by-step animated diagram ----------------
  function initStepper(box) {
    if (box.dataset.ready) return;
    box.dataset.ready = "1";
    var svg = box.querySelector("svg");
    var caps = Array.prototype.slice.call(box.querySelectorAll(".mld-captions > li"));
    var n = caps.length, cur = 0, timer = null;
    if (svg) svg.setAttribute("dir", "ltr");

    var ctrl = document.createElement("div");
    ctrl.className = "mld-stepper__ctrl";
    ctrl.setAttribute("dir", "ltr");
    ctrl.innerHTML =
      '<button data-a="prev" title="Previous">&#9664;</button>' +
      '<button data-a="play" title="Play / pause">&#9654; play</button>' +
      '<button data-a="next" title="Next">&#9654;</button>' +
      '<span class="mld-stepper__dots"></span>';
    var caption = document.createElement("div");
    caption.className = "mld-stepper__caption";
    box.querySelector(".mld-captions").style.display = "none";
    box.appendChild(caption);
    box.appendChild(ctrl);
    var dots = ctrl.querySelector(".mld-stepper__dots");
    caps.forEach(function (_, i) {
      var d = document.createElement("button"); d.className = "mld-dot"; d.title = "Step " + (i + 1);
      d.addEventListener("click", function () { stop(); show(i + 1); });
      dots.appendChild(d);
    });

    function show(k) {
      cur = Math.max(1, Math.min(n, k));
      if (svg) {
        svg.querySelectorAll("[data-step]").forEach(function (g) {
          var s = +g.getAttribute("data-step");
          g.classList.toggle("on", s <= cur);
          g.classList.toggle("now", s === cur);
          if (s === cur) restart(g);
        });
        svg.querySelectorAll("[data-only]").forEach(function (g) {
          var on = +g.getAttribute("data-only") === cur;
          g.classList.toggle("on", on);
          if (on) restart(g);
        });
      }
      caption.innerHTML = '<span class="mld-stepper__num">' + cur + " / " + n + "</span> " + caps[cur - 1].innerHTML;
      dots.querySelectorAll(".mld-dot").forEach(function (d, i) { d.classList.toggle("on", i < cur); });
      // direction for the caption text (Arabic or English)
      if (window.mldFixBlock) window.mldFixBlock(caption);
    }
    function restart(g) {
      if (reduced) return;
      g.querySelectorAll("animate, animateMotion, animateTransform").forEach(function (a) {
        try { a.beginElement(); } catch (e) { /* not supported */ }
      });
    }
    function play() {
      var btn = ctrl.querySelector('[data-a="play"]');
      if (timer) { stop(); return; }
      if (cur >= n) show(1);
      btn.innerHTML = "&#10073;&#10073; pause";
      timer = setInterval(function () {
        if (cur >= n) { stop(); return; }
        show(cur + 1);
      }, +(box.dataset.interval || 3200));
    }
    function stop() {
      if (timer) clearInterval(timer);
      timer = null;
      ctrl.querySelector('[data-a="play"]').innerHTML = "&#9654; play";
    }
    ctrl.addEventListener("click", function (e) {
      var a = e.target.getAttribute && e.target.getAttribute("data-a");
      if (a === "prev") { stop(); show(cur - 1); }
      if (a === "next") { stop(); show(cur + 1); }
      if (a === "play") play();
    });
    show(reduced ? n : 1);
    if (!reduced && box.dataset.autoplay !== "false") onVisible(box, function () { if (!timer) play(); });
  }

  // ---------------- quick quiz ----------------
  function initQuiz(box) {
    if (box.dataset.ready) return;
    box.dataset.ready = "1";
    var right = +box.dataset.answer;
    var why = box.querySelector(".why");
    var buttons = Array.prototype.slice.call(box.querySelectorAll("button"));
    buttons.forEach(function (b, i) {
      b.setAttribute("dir", "auto");
      b.addEventListener("click", function () {
        buttons.forEach(function (x, j) {
          x.disabled = true;
          if (j === right) x.classList.add("right");
        });
        if (i !== right) b.classList.add("wrong");
        box.classList.add(i === right ? "is-right" : "is-wrong");
        if (why) why.classList.add("shown");
      });
    });
  }

  function init() {
    document.querySelectorAll(".mld-term").forEach(initTerm);
    document.querySelectorAll(".mld-stepper").forEach(initStepper);
    document.querySelectorAll(".mld-quiz").forEach(initQuiz);
  }
  if (typeof document$ !== "undefined") document$.subscribe(init);
  else document.addEventListener("DOMContentLoaded", init);
})();
