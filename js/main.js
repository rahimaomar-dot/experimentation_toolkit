/* Taleemabad Experimentation Toolkit: cursor, sound and interaction logic.
   No framework. Each feature runs only if its elements exist on the page. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var finePointer = window.matchMedia("(pointer: fine) and (hover: hover)");
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } }
  };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fmt = function (n) { return Number(n).toLocaleString("en-US"); };

  /* ---------- Cursor glow (fine pointers only, never with reduced motion) ---------- */
  (function cursorGlow() {
    var glow = document.createElement("div");
    glow.className = "cursor-glow";
    glow.setAttribute("aria-hidden", "true");
    document.body.appendChild(glow);
    var x = 0, y = 0, tx = 0, ty = 0, raf = null;
    function active() { return finePointer.matches && !reduceMotion.matches; }
    function loop() {
      x += (tx - x) * 0.18; y += (ty - y) * 0.18;
      glow.style.transform = "translate(" + x + "px," + y + "px)";
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(loop) : null;
    }
    document.addEventListener("pointermove", function (e) {
      if (!active() || e.pointerType !== "mouse") return;
      tx = e.clientX; ty = e.clientY;
      if (!glow.classList.contains("is-on")) { x = tx; y = ty; glow.classList.add("is-on"); }
      if (!raf) raf = requestAnimationFrame(loop);
    });
    document.addEventListener("pointerleave", function () { glow.classList.remove("is-on"); });
    document.documentElement.addEventListener("mouseleave", function () { glow.classList.remove("is-on"); });
  })();

  /* ---------- Magnetic primary buttons (fine pointers only) ---------- */
  $$(".btn--primary, [data-magnetic]").forEach(function (el) {
    el.addEventListener("pointermove", function (e) {
      if (!finePointer.matches || reduceMotion.matches || e.pointerType !== "mouse") return;
      var r = el.getBoundingClientRect();
      var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
      var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      el.style.transform = "translate(" + (dx * 6).toFixed(1) + "px," + (dy * 4).toFixed(1) + "px) scale(1.02)";
    });
    el.addEventListener("pointerleave", function () { el.style.transform = ""; });
  });

  /* ---------- Sound: off by default, opt-in, never with reduced motion ---------- */
  (function sound() {
    var toggle = $(".sound-toggle");
    var audio = null;
    var on = store.get("tk-sound") === true;
    function allowed() { return !reduceMotion.matches; }
    function render() {
      if (!toggle) return;
      if (!allowed()) {
        toggle.setAttribute("aria-pressed", "false");
        toggle.disabled = true;
        toggle.textContent = "Sound off";
        toggle.title = "Sound is off because your device asks for reduced motion";
        return;
      }
      toggle.disabled = false;
      toggle.setAttribute("aria-pressed", on ? "true" : "false");
      toggle.textContent = on ? "Sound on" : "Sound off";
    }
    function play() {
      if (!on || !allowed()) return;
      try {
        if (!audio) { audio = new Audio("assets/sounds/droplet.wav"); audio.volume = 0.35; }
        audio.currentTime = 0;
        var p = audio.play();
        if (p && p.catch) p.catch(function () {});
      } catch (e) { /* audio unavailable */ }
    }
    if (toggle) toggle.addEventListener("click", function () { on = !on; store.set("tk-sound", on); render(); play(); });
    document.addEventListener("click", function (e) {
      var t = e.target.closest("button, .btn, a");
      if (t && t !== toggle) play();
    });
    reduceMotion.addEventListener && reduceMotion.addEventListener("change", render);
    render();
  })();

  /* ---------- Statistics helpers ---------- */
  function erf(x) {
    var s = x < 0 ? -1 : 1; x = Math.abs(x);
    var t = 1 / (1 + 0.3275911 * x);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return s * y;
  }
  function phi(z) { return 0.5 * (1 + erf(z / Math.SQRT2)); }
  // Cornish-Fisher approximation of the t quantile from the normal quantile
  function tq(z, df) { return z + (z * z * z + z) / (4 * df) + (5 * Math.pow(z, 5) + 16 * z * z * z + 3 * z) / (96 * df * df); }
  function ordinal(n) { var s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }

  /* ---------- Dictionary: SD slider ---------- */
  var sd = $("#sd-slider");
  if (sd) {
    var sdUpdate = function () {
      var v = Number(sd.value);
      $("#sd-out").textContent = v.toFixed(2) + " SD";
      var pct = Math.round(phi(v) * 100);
      var size = v < 0.05 ? "small" : v < 0.2 ? "medium" : "large";
      $("#sd-text").innerHTML = "A child in the middle of the class (50th percentile) would move to about the <strong>" + ordinal(pct) +
        " percentile</strong>. On a test with an SD of 10 points, that is <strong>" + (v * 10).toFixed(1) +
        " points</strong>. For an education programme, this effect is <strong>" + size + "</strong>.";
    };
    sd.addEventListener("input", sdUpdate); sdUpdate();
  }

  /* ---------- Dictionary: filter ---------- */
  var filter = $("#term-filter");
  if (filter) {
    var terms = $$(".term");
    var status = $("#filter-status");
    filter.addEventListener("input", function () {
      var q = filter.value.trim().toLowerCase(), shown = 0;
      terms.forEach(function (t) {
        var hit = !q || t.textContent.toLowerCase().indexOf(q) !== -1;
        t.hidden = !hit; if (hit) shown++;
      });
      status.textContent = q ? shown + (shown === 1 ? " entry matches" : " entries match") : "";
    });
  }

  /* ---------- MDE calculator (school-randomised designs) ---------- */
  var calc = $("#mde-calc");
  if (calc) {
    var ids = ["schools", "per-school", "icc", "r2-school", "r2-student", "target"];
    var el = {}; ids.forEach(function (id) { el[id] = $("#c-" + id); el[id].addEventListener("input", runCalc); });
    var power = 0.8;
    $$("#c-power button").forEach(function (b) {
      b.addEventListener("click", function () {
        power = Number(b.dataset.power);
        $$("#c-power button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        runCalc();
      });
    });
    var mult = function (J) { var df = Math.max(J - 2, 2), zb = power === 0.8 ? 0.8416 : 1.2816; return tq(1.96, df) + tq(zb, df); };
    // Allow presets via URL, for example tools.html?schools=98#calculator
    var params = new URLSearchParams(location.search);
    ids.forEach(function (id) { if (params.has(id)) el[id].value = params.get(id); });
    function runCalc() {
      var J = +el.schools.value, m = +el["per-school"].value, r = +el.icc.value, b = +el["r2-school"].value, s = +el["r2-student"].value, T = +el.target.value, P = 0.25;
      var v = (r * (1 - b) + (1 - r) * (1 - s) / m) / P;
      var mde = mult(J) * Math.sqrt(v / J);
      $("#o-schools").textContent = J; $("#o-per-school").textContent = m; $("#o-icc").textContent = r.toFixed(2);
      $("#o-r2-school").textContent = b.toFixed(2); $("#o-r2-student").textContent = s.toFixed(2); $("#o-target").textContent = T.toFixed(2) + " SD";
      $("#r-mde").textContent = mde.toFixed(2) + " SD";
      $("#r-mde-s").textContent = "A child in the middle moves to about the " + ordinal(Math.round(phi(mde) * 100)) + " percentile";
      var de = 1 + (m - 1) * r;
      $("#r-de").textContent = de.toFixed(1);
      $("#r-de-s").textContent = fmt(J * m) + " students count like " + fmt(Math.round(J * m / de)) + " independent ones";
      var Jn = 40; for (var i = 0; i < 25; i++) { Jn = Math.pow(mult(Jn), 2) * v / (T * T); }
      Jn = Math.max(4, Math.ceil(Jn / 2) * 2);
      $("#r-need").textContent = fmt(Jn);
      $("#r-need-s").textContent = "schools for " + T.toFixed(2) + " SD; about " + fmt(Math.ceil(Jn * 1.1 / 2) * 2) + " with a 10% drop-out buffer";
    }
    runCalc();
  }

  /* ---------- A/B sample size (yes/no outcome) ---------- */
  var abBase = $("#ab-base");
  if (abBase) {
    var abLift = $("#ab-lift");
    var abRun = function () {
      var p1 = +abBase.value, d = +abLift.value, p2 = Math.min(0.99, p1 + d);
      $("#ab-base-out").textContent = Math.round(p1 * 100) + "%";
      $("#ab-lift-out").textContent = "+" + Math.round(d * 100) + " points";
      var n = Math.ceil(Math.pow(1.96 + 0.8416, 2) * (p1 * (1 - p1) + p2 * (1 - p2)) / (d * d));
      $("#ab-n").textContent = fmt(n);
      $("#ab-total").textContent = fmt(2 * n);
      $("#ab-rule").textContent = fmt(Math.ceil(16 * p1 * (1 - p1) / (d * d)));
    };
    abBase.addEventListener("input", abRun); abLift.addEventListener("input", abRun); abRun();
  }

  /* ---------- A/B design card (saved in this browser only) ---------- */
  var card = $("#design-card");
  if (card) {
    var saved = store.get("tk-card") || {};
    var fields = $$("input, select", card);
    fields.forEach(function (f) { if (saved[f.id] !== undefined) f.value = saved[f.id]; f.addEventListener("input", cardRun); f.addEventListener("change", cardRun); });
    card.addEventListener("submit", function (e) { e.preventDefault(); });
    var reset = $("#card-reset");
    if (reset) reset.addEventListener("click", function () { store.set("tk-card", {}); fields.forEach(function (f) { f.value = f.defaultValue || (f.tagName === "SELECT" ? f.options[0].value : ""); }); cardRun(); });
    function cardRun() {
      var o = {}, done = 0;
      fields.forEach(function (f) { o[f.id] = f.value; if (f.value.trim()) done++; });
      store.set("tk-card", o);
      $("#card-progress").textContent = done + " of " + fields.length + " fields filled. " + (done === fields.length ? "Ready to randomise." : "Fill every field before you randomise.");
    }
    cardRun();
  }

  /* ---------- Indicator tiers ---------- */
  var tierBox = $("#tier-box");
  if (tierBox) {
    var TIERS = {
      gold: ["Gold", "Learning outcome closest to impact", "EGRA, EGMA or ASER score at baseline and endline", "Measures learning directly", "Slower, and needs a test round"],
      silver: ["Silver", "Mid-term change in practice or behaviour", "Teacher's classroom practice score from an observation; share of lessons taught with the lesson plan", "Closer to learning than usage", "Noisier, and needs trained observers"],
      bronze: ["Bronze", "Outputs and short-term use", "App logins, Slash Vid videos opened, quizzes completed", "Real time, free, and covers everyone", "Measures use, not learning"]
    };
    var showTier = function (k) {
      var d = TIERS[k];
      $$("#tier-buttons button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.tier === k ? "true" : "false"); });
      tierBox.innerHTML = '<p><span class="tier tier--' + k + '">' + d[0] + '</span></p>' +
        '<div class="table-wrap"><table><tbody>' +
        "<tr><th scope=\"row\">Place on the theory of change</th><td>" + d[1] + "</td></tr>" +
        "<tr><th scope=\"row\">Taleemabad example</th><td>" + d[2] + "</td></tr>" +
        "<tr><th scope=\"row\">Strength</th><td>" + d[3] + "</td></tr>" +
        "<tr><th scope=\"row\">Weakness</th><td>" + d[4] + "</td></tr></tbody></table></div>";
    };
    $$("#tier-buttons button").forEach(function (b) { b.addEventListener("click", function () { showTier(b.dataset.tier); }); });
    showTier("gold");
  }

  /* ---------- Study chooser ---------- */
  var chooser = $("#chooser-box");
  if (chooser) {
    var STUDIES = {
      ab: ["Mini A/B test", "ab-test.html", "Which version of the programme works better?", "4 to 10 weeks"],
      retro: ["Retrospective analysis", "retrospective.html", "What happened, and did it seem to help?", "4 to 12 weeks"],
      qual: ["Qualitative study", "qualitative.html", "Why, and how do people experience it?", "4 to 12 weeks"],
      prepilot: ["Pre-pilot", "pre-pilot.html", "Can we run it at all?", "2 to 8 weeks"],
      pilot: ["Full pilot", "full-pilot.html", "Can we run it at scale, and does it look promising?", "One school term"],
      phasein: ["Phase-in study", "phase-in.html", "Does it work, while every school gets it in turn?", "1 to 2 school years"],
      rct: ["Cluster RCT", "rct.html", "Does it work, for whom, and does the gain last?", "2 to 3 years plus follow-up"]
    };
    var Q = {
      start: ["Does the programme already run in schools?", [["Yes, it runs now", "q2"], ["No, it is new", "q4"], ["It ran in the past and has ended", "r:retro"]]],
      q2: ["What do you want to learn?", [["Which version works better", "r:ab"], ["Whether it works at all", "q3"], ["Why people use it or not", "r:qual"]]],
      q3: ["Will every school get it in the end, with limited capacity to start?", [["Yes, we must roll it out in turns", "r:phasein"], ["No, we can keep a comparison group", "r:rct"], ["We cannot randomise at all", "r:retro"]]],
      q4: ["Has it been tried in any school yet?", [["Not yet", "r:prepilot"], ["Yes, in a handful of schools", "r:pilot"]]]
    };
    var ask = function (k, focus) {
      if (k.indexOf("r:") === 0) {
        var s = STUDIES[k.slice(2)];
        chooser.innerHTML = '<p class="eyebrow">Suggested study</p><h3 tabindex="-1">' + s[0] + '</h3><p class="dim">' + s[2] + " Usual length: " + s[3] +
          '.</p><div class="row"><a class="btn btn--primary" href="' + s[1] + '">Go to ' + s[0] + '</a><button type="button" id="chooser-restart">Start again</button></div>';
        $("#chooser-restart").addEventListener("click", function () { ask("start", true); });
      } else {
        var q = Q[k];
        chooser.innerHTML = '<h3 tabindex="-1">' + q[0] + '</h3><div class="choices"></div>';
        var box = $(".choices", chooser);
        q[1].forEach(function (a) {
          var b = document.createElement("button"); b.type = "button"; b.textContent = a[0];
          b.addEventListener("click", function () { ask(a[1], true); }); box.appendChild(b);
        });
      }
      if (focus) $("h3", chooser).focus();
    };
    ask("start", false);
  }

  /* ---------- Protocol checklists (ticks saved in this browser) ---------- */
  var ticks = store.get("tk-ticks") || {};
  $$(".checklist").forEach(function (list) {
    var boxes = $$("input[type=checkbox]", list);
    var out = list.previousElementSibling && list.previousElementSibling.classList.contains("progress") ? list.previousElementSibling : null;
    var upd = function () { if (out) out.textContent = boxes.filter(function (b) { return b.checked; }).length + " of " + boxes.length + " done"; };
    boxes.forEach(function (b) {
      b.checked = !!ticks[b.id];
      b.addEventListener("change", function () { ticks[b.id] = b.checked; store.set("tk-ticks", ticks); upd(); });
    });
    upd();
  });

  /* ---------- Balance demo (example data only) ---------- */
  var balBody = $("#balance-body");
  if (balBody) {
    var rng = function (a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
    var gauss = function (r) { var u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    var R0 = rng(2027), schools = [];
    [["Islamabad", 24, 320, 52], ["Rawalpindi", 16, 210, 44]].forEach(function (g) {
      for (var i = 0; i < g[1]; i++) {
        var e = Math.max(60, Math.round(g[2] + 90 * gauss(R0)));
        var t = Math.max(3, Math.round(e / 30 + gauss(R0)));
        schools.push({ reg: g[0], enr: e, girls: Math.min(0.8, Math.max(0.2, 0.5 + 0.12 * gauss(R0))), teach: t,
          users: Math.max(0, Math.min(t, Math.round(t * (0.5 + 0.2 * gauss(R0))))), base: g[3] + 8 * gauss(R0) });
      }
    });
    var method = "simple", seed = 1;
    var assign = function () {
      var r = rng(seed * 7919), arm = new Array(schools.length);
      if (method === "simple") {
        var idx = schools.map(function (_, i) { return i; });
        for (var i = idx.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var tmp = idx[i]; idx[i] = idx[j]; idx[j] = tmp; }
        idx.forEach(function (s, k) { arm[s] = k < idx.length / 2 ? "A" : "B"; });
      } else {
        ["Islamabad", "Rawalpindi"].forEach(function (reg) {
          var ids2 = schools.map(function (s, i) { return [s, i]; }).filter(function (x) { return x[0].reg === reg; })
            .sort(function (a, b) { return a[0].base - b[0].base; }).map(function (x) { return x[1]; });
          for (var k = 0; k < ids2.length; k += 2) { var f = r() < 0.5; arm[ids2[k]] = f ? "A" : "B"; if (ids2[k + 1] !== undefined) arm[ids2[k + 1]] = f ? "B" : "A"; }
        });
      }
      return arm;
    };
    var TRAITS = [["Students per school", function (s) { return s.enr; }, 0], ["Share of girls (%)", function (s) { return s.girls * 100; }, 1],
      ["Teachers per school", function (s) { return s.teach; }, 1], ["Active app users (teachers)", function (s) { return s.users; }, 1],
      ["Baseline reading score", function (s) { return s.base; }, 1], ["Schools from Islamabad (%)", function (s) { return s.reg === "Islamabad" ? 100 : 0; }, 0]];
    var bal = function () {
      var arm = assign();
      var A = schools.filter(function (_, i) { return arm[i] === "A"; }), B = schools.filter(function (_, i) { return arm[i] === "B"; });
      var mean = function (a, f) { return a.reduce(function (x, s) { return x + f(s); }, 0) / a.length; };
      var vr = function (a, f) { var m = mean(a, f); return a.reduce(function (x, s) { return x + Math.pow(f(s) - m, 2); }, 0) / (a.length - 1); };
      balBody.innerHTML = TRAITS.map(function (t) {
        var ma = mean(A, t[1]), mb = mean(B, t[1]), sdp = Math.sqrt((vr(A, t[1]) + vr(B, t[1])) / 2) || 1, d = Math.abs(ma - mb) / sdp;
        var c = d < 0.05 ? ["good", "Good"] : d <= 0.25 ? ["warn", "Adjust"] : ["bad", "Problem"];
        return "<tr><th scope=\"row\">" + t[0] + '</th><td class="num">' + ma.toFixed(t[2]) + '</td><td class="num">' + mb.toFixed(t[2]) +
          '</td><td class="num">' + d.toFixed(2) + '</td><td><span class="chip chip--' + c[0] + '">' + c[1] + "</span></td></tr>";
      }).join("");
      var cnt = function (a, r) { return a.filter(function (s) { return s.reg === r; }).length; };
      $("#balance-regions").innerHTML = "Islamabad: <strong>" + cnt(A, "Islamabad") + "</strong> schools in arm A and <strong>" + cnt(B, "Islamabad") +
        "</strong> in arm B. Rawalpindi: <strong>" + cnt(A, "Rawalpindi") + "</strong> in A and <strong>" + cnt(B, "Rawalpindi") + "</strong> in B.";
      $("#balance-seed").textContent = "Draw number " + seed;
    };
    $$("#balance-method button").forEach(function (b) {
      b.addEventListener("click", function () {
        method = b.dataset.method;
        $$("#balance-method button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        bal();
      });
    });
    $("#balance-redraw").addEventListener("click", function () { seed++; bal(); });
    bal();
  }
})();
