/* Sanity checks for js/crt-math.js. Run with:  node tests/crt-math.test.js
   No dependencies. Exits with code 1 if any check fails. */
"use strict";
var assert = require("assert");
var C = require("../js/crt-math.js");

var DEFAULTS = { J: 100, n: 20, rho: 0.2, r2s: 0.5, r2w: 0.4, delta: 0.2, power: 0.8, exactT: false };
function inputs(over) { return Object.assign({}, DEFAULTS, over || {}); }
function close(a, b, tol, msg) { assert.ok(Math.abs(a - b) <= tol, msg + ": got " + a + ", expected " + b + " +/- " + tol); }

var passed = 0;
function test(name, fn) { fn(); passed++; console.log("ok  " + name); }

test("multiplier is 2.80 at 80% power and 3.24 at 90% power", function () {
  close(C.multiplier(0.8, false), 2.80, 1e-12, "M at 80%");
  close(C.multiplier(0.9, false), 3.24, 1e-12, "M at 90%");
  assert.throws(function () { C.multiplier(0.7, false); }, /0.8 or 0.9/);
});

test("t-based multiplier uses df = J - 2 and approaches the fixed values for many schools", function () {
  assert.ok(C.multiplier(0.8, true, 12) > C.multiplier(0.8, true, 100), "fewer schools, larger M");
  close(C.multiplier(0.8, true, 2000), 2.80, 0.01, "M with df = 1998");
});

test("with R2_S = R2_W = 0, formula 1 equals the unadjusted CRT MDE", function () {
  [0.05, 0.2, 0.4].forEach(function (rho) {
    [5, 20, 50].forEach(function (n) {
      var p = inputs({ r2s: 0, r2w: 0, rho: rho, n: n });
      close(C.mde(p), C.mdeUnadjusted(p), 1e-12, "MDE rho=" + rho + " n=" + n);
    });
  });
});

test("with R2_S = R2_W = 0, adjusted DEFF (4) equals unadjusted DEFF (5)", function () {
  var p = inputs({ r2s: 0, r2w: 0 });
  close(C.rhoAdjusted(p), p.rho, 1e-12, "rho_adj");
  close(C.deffAdjusted(p), C.deffUnadjusted(p), 1e-12, "DEFF");
});

/* Expected values come from the formulas themselves with P(1 - P) = 0.25:
   bracket = 0.2*0.5/0.25 + 0.8*0.6/(0.25*20) = 0.400 + 0.096 = 0.496
   MDE     = 2.80 * sqrt(0.496 / 100)          = 0.197 SD
   J       = (2.80^2 / 0.20^2) * 0.496         = 97.2  -> 98 schools
   (The figures 0.14 SD and 50 schools only appear if P(1 - P) is taken as 0.5.) */
test("defaults, J = 100, 80% power: MDE is about 0.197 SD", function () {
  close(C.mde(inputs()), 0.197, 0.001, "MDE");
});

test("defaults, delta = 0.20, 80% power: about 98 schools needed, 108 with buffer", function () {
  var s = C.schoolsNeeded(inputs());
  close(s.raw, 97.216, 0.001, "raw J");
  assert.strictEqual(s.even, 98);
  assert.strictEqual(s.withBuffer, 108);
});

test("covariates reduce the design effect: 4.8 unadjusted vs about 4.28 adjusted", function () {
  var p = inputs();
  close(C.deffUnadjusted(p), 4.8, 1e-12, "DEFF unadjusted");
  close(C.rhoAdjusted(p), 0.1 / 0.58, 1e-12, "rho_adj");
  close(C.deffAdjusted(p), 1 + 19 * 0.1 / 0.58, 1e-12, "DEFF adjusted");
  close(C.effectiveN(p), 2000 / (1 + 19 * 0.1 / 0.58), 1e-9, "N_eff");
});

test("switching from 80% to 90% power increases MDE and schools needed", function () {
  [false, true].forEach(function (exactT) {
    var a = inputs({ power: 0.8, exactT: exactT }), b = inputs({ power: 0.9, exactT: exactT });
    assert.ok(C.mde(b) > C.mde(a), "MDE rises (exactT=" + exactT + ")");
    assert.ok(C.schoolsNeeded(b).raw > C.schoolsNeeded(a).raw, "J rises (exactT=" + exactT + ")");
  });
});

test("raising R2_S or R2_W never increases MDE or schools needed", function () {
  var steps = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
  [false, true].forEach(function (exactT) {
    steps.forEach(function (fixed) {
      for (var i = 1; i < steps.length; i++) {
        var s0 = inputs({ r2s: steps[i - 1], r2w: fixed, exactT: exactT }), s1 = inputs({ r2s: steps[i], r2w: fixed, exactT: exactT });
        var w0 = inputs({ r2w: steps[i - 1], r2s: fixed, exactT: exactT }), w1 = inputs({ r2w: steps[i], r2s: fixed, exactT: exactT });
        assert.ok(C.mde(s1) <= C.mde(s0) && C.schoolsNeeded(s1).raw <= C.schoolsNeeded(s0).raw, "R2_S monotone");
        assert.ok(C.mde(w1) <= C.mde(w0) && C.schoolsNeeded(w1).raw <= C.schoolsNeeded(w0).raw, "R2_W monotone");
      }
    });
  });
});

test("schools needed inverts the MDE formula", function () {
  var p = inputs({ exactT: true });
  var J = C.schoolsNeeded(p).raw;
  close(C.mde(inputs({ exactT: true, J: J })), p.delta, 1e-6, "MDE at J_needed");
});

console.log("\n" + passed + " checks passed");
