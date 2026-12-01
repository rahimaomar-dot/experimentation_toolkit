/* Power calculations for two-level cluster randomised trials (CRTs) with
   baseline covariate adjustment. Pure functions, no DOM.

   Sources:
     Bloom, Richburg-Hayes and Black (2007), Evaluation Review: MDES for
       two-level CRTs with covariates.
     Dong and Maynard (2013), Journal of Research on Educational
       Effectiveness: PowerUp! parameterisation.
     Raudenbush and Bryk (2002): variance decomposition behind the
       conditional (adjusted) ICC.

   Notation (all inputs are numbers):
     J      number of schools (clusters), both arms together
     n      students tested per school (equal cluster size)
     rho    intra-class correlation (ICC), unadjusted
     r2s    school-level R-squared of the baseline covariates (R2_S)
     r2w    student-level R-squared of the baseline covariates (R2_W)
     delta  target effect in SD units (for schools needed)
     power  0.8 or 0.9 (only these two are allowed)
     exactT false: M = 1.96 + z_power (2.80 or 3.24)
            true:  M = t(1 - alpha/2, df) + t(power, df), df = J - 2

   Fixed assumptions: balanced allocation P = 0.5, two-sided alpha = 0.05.

   Loaded in the browser as window.CRTMath, and in Node via require(). */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.CRTMath = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var P = 0.5;
  var PQ = P * (1 - P);          // P(1 - P) = 0.25 for balanced arms
  var Z_ALPHA = 1.96;            // two-sided alpha = 0.05
  var Z_POWER = { "0.8": 0.84, "0.9": 1.28 };

  /* t quantile from a normal quantile (Cornish-Fisher expansion). Accurate to
     about 0.01 for df >= 8, which covers the calculator's range (J >= 10). */
  function tQuantile(z, df) {
    return z + (z * z * z + z) / (4 * df) + (5 * Math.pow(z, 5) + 16 * z * z * z + 3 * z) / (96 * df * df);
  }

  /* Formula 2: M = t_alpha_over_2 + t_power */
  function multiplier(power, exactT, J) {
    var zPower = Z_POWER[String(power)];
    if (zPower === undefined) throw new Error("power must be 0.8 or 0.9");
    if (!exactT) return Z_ALPHA + zPower;
    var df = Math.max(J - 2, 1);   // df = J - 2: clusters, not students
    return tQuantile(Z_ALPHA, df) + tQuantile(zPower, df);
  }

  /* The bracket shared by formulas 1 and 7, per school:
     rho(1 - R2_S) / P(1-P)  +  (1 - rho)(1 - R2_W) / (P(1-P) n) */
  function varianceTerm(p) {
    return (p.rho * (1 - p.r2s)) / PQ + ((1 - p.rho) * (1 - p.r2w)) / (PQ * p.n);
  }

  /* Formula 1: covariate-adjusted MDE in SD units */
  function mde(p) {
    return multiplier(p.power, p.exactT, p.J) * Math.sqrt(varianceTerm(p) / p.J);
  }

  /* Textbook unadjusted CRT MDE: M * sqrt(DEFF / (P(1-P) J n)). Used to check formula 1. */
  function mdeUnadjusted(p) {
    return multiplier(p.power, p.exactT, p.J) * Math.sqrt(deffUnadjusted(p) / (PQ * p.J * p.n));
  }

  /* Formula 3: effective (adjusted) ICC after covariate adjustment */
  function rhoAdjusted(p) {
    var between = p.rho * (1 - p.r2s);
    var within = (1 - p.rho) * (1 - p.r2w);
    return between / (between + within);
  }

  /* Formula 4: adjusted design effect */
  function deffAdjusted(p) { return 1 + (p.n - 1) * rhoAdjusted(p); }

  /* Formula 5: unadjusted design effect */
  function deffUnadjusted(p) { return 1 + (p.n - 1) * p.rho; }

  /* Formula 6: effective sample size */
  function effectiveN(p) { return (p.J * p.n) / deffAdjusted(p); }

  /* Formula 7: schools needed for target effect delta, rounded up to an even
     number (equal arms), plus the 10% drop-out buffer (also even).
     With exactT, M depends on J, so the formula is iterated to a fixed point. */
  function schoolsNeeded(p) {
    var v = varianceTerm(p);
    var J = Math.pow(multiplier(p.power, false, 0), 2) / (p.delta * p.delta) * v;
    if (p.exactT) {
      for (var i = 0; i < 50; i++) {
        var next = Math.pow(multiplier(p.power, true, Math.max(J, 4)), 2) / (p.delta * p.delta) * v;
        if (Math.abs(next - J) < 1e-9) break;
        J = next;
      }
    }
    var even = Math.max(4, Math.ceil(J / 2) * 2);
    return { raw: J, even: even, withBuffer: Math.ceil((even * 1.1) / 2) * 2 };
  }

  /* Normal CDF, for "a child in the middle moves to the Xth percentile" */
  function normalCdf(z) {
    var s = z < 0 ? -1 : 1, x = Math.abs(z) / Math.SQRT2;
    var t = 1 / (1 + 0.3275911 * x);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return 0.5 * (1 + s * y);
  }

  return {
    P: P, Z_ALPHA: Z_ALPHA, Z_POWER: Z_POWER,
    multiplier: multiplier, varianceTerm: varianceTerm,
    mde: mde, mdeUnadjusted: mdeUnadjusted,
    rhoAdjusted: rhoAdjusted, deffAdjusted: deffAdjusted, deffUnadjusted: deffUnadjusted,
    effectiveN: effectiveN, schoolsNeeded: schoolsNeeded, normalCdf: normalCdf
  };
});
