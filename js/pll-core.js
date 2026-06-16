/* ============================================================
   pll-core.js — model + simulation engine for the six PLL
   architectures. Single implementation of every equation in
   SPEC.md. All pages' chart scripts call ONLY this API.
   Loaded as a global `PLL`. No dependencies.
   ============================================================ */
var PLL = (function () {
  "use strict";
  var TAU = 2 * Math.PI;
  var C_HP = 1 / Math.sqrt(16 * Math.PI);   // ≈0.141, first-order-high-pass constant

  // ---- baseline parameters (the canonical 14.4-GHz example: 3.6 GHz ref ×4) ----
  var defaults = {
    f0: 14.4e9,        // VCO/output frequency [Hz]
    fref: 3.6e9,       // reference frequency [Hz]
    N: 4,              // multiplication / subharmonic ratio
    fBW: 2e6,          // PLL loop bandwidth [Hz]
    sigmaC2C: 30e-15,  // free-running VCO cycle-to-cycle jitter [s] (30 fs)
    sigmaIn: 60e-15,   // input-referred jitter scale at fBW=defaults.fBW [s]
    sigmaInj: 3e-15,   // injection-path EXTRA jitter (pulser), sets in-band floor [s]
    Q: 10,             // tank quality factor
    IinjOverIosc: 0.50,// injection / oscillation current ratio (→ f_L≈90.7 MHz at N=4; Q, ratio per paper)
    dFreq: 0,          // Δf free-run vs injection-harmonic offset [Hz]
    Aff: 3,            // AFPLL feedforward correction factor
    betaFpec: 4,       // FPEC effective-BW boost
    rMux: 1.0,         // MDLL mux-mismatch factor (1 = ideal)
    pulseW: 0.5,       // injection pulse width / Tvco
    thetaSkew: 0,      // injection timing skew -> θ0 [rad]
    injEnable: true,
    fLoverride: null,  // if set, use this f_L [Hz] directly (else from Eq.7)
    refWhiteFloor_dBc: -150, // reference white phase-noise floor [dBc/Hz]
    refSpur_dBc: -46,  // injection/reference spur level
    // --- FIR fractional-N (Kong & Razavi 2018) ---
    firBWfrac: 0.25,   // enabled loop BW as a fraction of f_ref (paper: BW≈f_ref/4)
    firRej_dB: 62,     // FIR ΔΣ-noise rejection at f_ref/2 (paper: 62 dB)
    firTaps: 35,       // number of FIR taps
    firGin: 100,       // effective input-noise suppression (FIR+MSSF) for the optimum-BW model
    sigmaDSMbase: 20e-12, // unfiltered ΔΣ quantization jitter scale [s]
    // --- DTC quantization-noise CANCELLATION fractional-N (Tasca 2011 / Markulic 2016 / Wu 2019) ---
    dtcCancel_dB: 62,  // effective ΔΣ-noise cancellation depth (DTC gain+INL background calibration)
    dtcGin: 100,       // effective input-noise suppression (sub-sampling/sampling PD) for optimum-BW
    dtcThermal: 4e-15, // DTC thermal-noise in-band floor [s] (the price of the active delay element)
    dtcSpur_dBc: -62,  // residual fractional spur from DTC INL after calibration (Wu 2019: <-64 dBc)
    // --- Reference-Oversampling PLL (Seol/Jang 2021) / charge-sharing locking (Hu 2022) ---
    osGain: 12,        // input-noise reduction from oversampling the PD (vs sspll's 6): ~sqrt(oversampling)
    osBWfrac: 0.125,   // oversampled update lifts the BW ceiling to ~f_ref/8 (vs f_ref/20 conventional)
    osSpur_dBc: -78,   // reference spur (Seol/Jang 2021: -78 dBc)
    // --- Cascaded / two-stage PLL (split the multiplication; output stage references f_int = N1*f_ref) ---
    cascN1: 2,         // first-stage multiplication (second stage N2 = N/N1); f_int = N1*f_ref = 7.2 GHz
    cascGin: 2,        // reference-noise reduction N^2/(N1^2+N2^2) = 16/8 = 2 at N=4 (grows with N)
    cascInterJit: 40e-15, // intermediate-stage (stage-1 output) jitter that the wide stage-2 loop admits [s]
    // --- All-Digital PLL / TDC-based (Staszewski 2004/2005) ---
    adpllGin: 8,       // input-noise reduction at optimum BW (fine TDC + DTC-assisted phase prediction)
    adpllSpur_dBc: -60,// reference spur
    // --- Bang-bang (1-bit phase detector) digital PLL (Da Dalt 2005) ---
    bbGin: 3,          // input-noise reduction from the high 1-bit-PD small-signal gain (jitter-dependent!)
    bbHunt: 12e-15,    // limit-cycle / hunting jitter floor the binary quantizer cannot remove [s]
    // --- Calibrated Injection-Locked Clock Multiplier (Elkholy/Hanumolu 2015/2019; Helal/Perrott 2009) ---
    ilcmDoubler: 2,    // reference doubler: injects at 2*f_ref → ~2x the lock range → wider corner than injpll
    ilcmCalSpur_dBc: -70, // background frequency-tracking calibration centers f0,free → low reference spur
    // --- Loop-latency model: the VCO-suppression corner is the delay-limited MAX STABLE bandwidth ---
    // L = excess loop latency in units of T_ref, ON TOP of the universal half-sample (0.5·T_ref) PD/ZOH
    // delay. Digital pipelines (TDC readout + digital loop filter + DCO update, all clocked) dominate;
    // analog is just CP/comparator propagation. firBWfrac/osBWfrac below are now input-noise-only (the
    // ΔΣ/oversampling tricks no longer buy loop bandwidth — they are not loop-dynamics mechanisms).
    pmCT: 52,          // continuous-time phase margin set by the loop-filter zero [deg]
    pmDesign: 7,       // design-margin floor defining "max stable BW" (L=0 ⇒ f_c=f_ref/4, Ch22's ragged edge)
    latArch: { conv: 0.10, sspll: 0.10, afpll: 0.05, fpec: 0.00, ospll: 0.15,
               casc: 0.10, firfn: 0.90, dtcqnc: 1.50, adpll: 1.50, bbpll: 1.60 }, // T_ref units (divider loops only)
    seed: 12345
  };

  // ---------- deterministic PRNG (so plots are reproducible) ----------
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function gaussGen(seed) {
    var u = mulberry32(seed), s = null;
    return function () { // Box–Muller
      if (s !== null) { var v = s; s = null; return v; }
      var a = Math.sqrt(-2 * Math.log(u() + 1e-12)), b = TAU * u();
      s = a * Math.sin(b); return a * Math.cos(b);
    };
  }

  function merge(p) { var o = {}, k; for (k in defaults) o[k] = defaults[k]; if (p) for (k in p) o[k] = p[k]; return o; }
  function clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }

  // ============================================================
  // 1. Injection lock range — paper Eqs. (6),(7)
  // ============================================================
  function lockRange(p) {                       // returns ω_L [rad/s]
    p = merge(p);
    var w0 = TAU * p.f0;
    var r = p.IinjOverIosc / p.N;               // subharmonic: effective current /N
    r = clamp(r, 0, 0.999);
    return (w0 / (2 * p.Q)) * r / Math.sqrt(1 - r * r);
  }
  function fL(p) {                               // injection noise-shaping corner [Hz]
    p = merge(p);
    if (p.fLoverride) return p.fLoverride;
    return lockRange(p) / TAU;
  }

  // discrete per-pulse pull (AR pole) tied to lock range
  function aInj(p) { p = merge(p); return clamp(TAU * fL(p) / p.fref, 0, 0.98); }

  // ============================================================
  // 2a. Loop delay → MAXIMUM STABLE bandwidth  (the delay/latency wall, SPEC §3.1)
  //   Every sampled feedback loop adds a half-sample ZOH delay (T_ref/2) plus architecture
  //   latency L·T_ref (digital pipelines ≫ analog propagation). Total delay
  //   T_d = T_ref·(0.5+L) adds an excess phase lag 360°·f_c·T_d that erodes the CT phase
  //   margin linearly with bandwidth; the loop can be pushed only until PM hits pmDesign:
  //       f_c,max = (pmCT − pmDesign) / (360·T_d).
  //   A bare half-sample loop (L=0) lands at f_ref/4 (Ch22's ragged 7° edge). Cascaded loops
  //   sample at f_int = N1·f_ref, so their T_ref is 1/N1 shorter ⇒ a proportionally higher wall.
  // ============================================================
  function loopLatency(arch, p) {                       // total loop delay T_d [s]
    p = merge(p);
    var L = (p.latArch && p.latArch[arch] !== undefined) ? p.latArch[arch] : 0.10;
    var Tref = (arch === "casc") ? 1 / (p.cascN1 * p.fref) : 1 / p.fref;  // cascade samples at f_int
    return Tref * (0.5 + L);
  }
  function maxStableBW(arch, p) {                        // delay-limited maximum stable loop BW [Hz]
    p = merge(p); return (p.pmCT - p.pmDesign) / (360 * loopLatency(arch, p));
  }
  function delayLag(fc, arch, p) {                       // excess phase lag at crossover fc [deg]
    p = merge(p); return 360 * fc * loopLatency(arch, p);
  }

  // ============================================================
  // 2b. Effective VCO-suppression corner per architecture  (SPEC §3.1)
  //   Divider-feedback loops sit at their delay-limited MAX STABLE bandwidth (the loop
  //   dynamics, NOT quantization tricks). Reset/injection loops (mdll/injpll/ilcm) are not
  //   sampled divider loops — they correct every reference/injection edge directly, so their
  //   corner is set by the reset rate / lock range, not the sampling wall.
  // ============================================================
  function fcArch(arch, p) {
    p = merge(p);
    switch (arch) {
      case "mdll":  return p.fref;                       // reset realigns every reference edge (corner ~ f_ref)
      case "injpll":return p.injEnable ? Math.max(fL(p), p.fBW) : p.fBW;          // lock range
      case "ilcm":  return p.injEnable ? Math.max(p.ilcmDoubler * fL(p), p.fBW) : p.fBW; // doubler lock range
      default:      return maxStableBW(arch, p);         // divider loops: delay/latency-limited max stable BW
    }
  }

  // ============================================================
  // 3. Master formula  K_arch = σ_PLL,VCO / σ_VCO,c2c   (SPEC §3)
  // ============================================================
  function kArch(arch, p) {
    p = merge(p);
    if (arch === "mdll") return 0.5 * Math.sqrt(p.N * p.rMux);     // discrete-reset closed form
    return C_HP * Math.sqrt(p.f0 / fcArch(arch, p));
  }
  function sigmaVco(arch, p) { p = merge(p); return kArch(arch, p) * p.sigmaC2C; }

  function jitterRatioTable(p) {
    p = merge(p);
    var archs = ["conv", "sspll", "afpll", "fpec", "mdll", "injpll", "firfn", "dtcqnc", "ospll", "adpll", "bbpll", "casc", "ilcm"];
    var kc = kArch("conv", p);
    return archs.map(function (a) {
      var k = kArch(a, p);
      return { arch: a, K: k, rel: k / kc, sigma: k * p.sigmaC2C };
    });
  }

  // ============================================================
  // 4. Free-running VCO phase-noise PSD  (SPEC §2)
  // ============================================================
  function D_vco(p) { p = merge(p); return 0.5 * p.sigmaC2C * p.sigmaC2C * p.f0; } // diffusion
  function Sphi_vco(f, p) {                       // rad^2/Hz, one-sided
    p = merge(p); var D = D_vco(p);
    return (p.f0 * p.f0) * D / (f * f);           // = (2πf0)^2 D /(2πf)^2
  }
  // injection/reference source phase noise at the OUTPUT (×N^2), with white floor
  function Sphi_srcOut(f, p) {
    p = merge(p);
    var Dinj = 0.5 * p.sigmaInj * p.sigmaInj * p.fref;
    var slope = (p.N * p.fref) * (p.N * p.fref) * Dinj / (f * f); // = f0^2 Dinj/f^2 (×N^2 already)
    var white = Math.pow(10, p.refWhiteFloor_dBc / 10) * p.N * p.N;
    return slope + white;
  }
  function toDbc(Sphi) { return 10 * Math.log10(Math.max(Sphi, 1e-30) / 2); } // SSB L(f)

  // ============================================================
  // 5. Output phase-noise profile per architecture  (SPEC §5,§7)
  //    returns {f:[Hz], L:[dBc/Hz], free:[dBc/Hz], spurs:[{f,dBc}]}
  // ============================================================
  function phaseNoise(arch, p) {
    p = merge(p);
    var fcV = fcArch(arch, p);                    // VCO high-pass corner
    var fcI = (arch === "mdll") ? p.fref : fcV;   // floor pass corner
    var Gss = (arch === "sspll") ? 6.0 : (arch === "firfn") ? 8.0
            : (arch === "dtcqnc") ? 8.0 : (arch === "ospll") ? p.osGain
            : (arch === "adpll") ? p.adpllGin : (arch === "bbpll") ? p.bbGin : 1.0; // input-noise reduction
    var ffGain = (arch === "afpll") ? (1 + p.Aff) : (arch === "fpec") ? (1 + p.betaFpec) : 1;
    // ΔΣ residual: firfn FILTERS it (rejection depth), dtcqnc CANCELS it (cancellation depth)
    var dsmK = (arch === "firfn") ? Math.pow(10, -(p.firRej_dB - 30) / 10)
             : (arch === "dtcqnc") ? Math.pow(10, -(p.dtcCancel_dB - 30) / 10) : 0;
    var npts = 240, f = new Array(npts), L = new Array(npts), free = new Array(npts);
    var fmin = 1e2, fmax = Math.min(2e9, p.f0 / 5);
    for (var i = 0; i < npts; i++) {
      var ff = fmin * Math.pow(fmax / fmin, i / (npts - 1));
      var Hv2 = (ff * ff) / (ff * ff + fcV * fcV);          // |HP|^2 on VCO
      var Hi2 = (fcI * fcI) / (ff * ff + fcI * fcI);        // |LP|^2 on floor
      var sVco = Hv2 * Sphi_vco(ff, p);
      // floor: reference/injection source ×N^2 + input PFD/CP (reduced by Gss/ffGain)
      var inFloor = Sphi_srcOut(ff, p) / (ffGain);
      var pdcp = Math.pow(10, (-145) / 10) * p.N * p.N / Gss; // PFD/CP white, ×N^2
      var sIn = Hi2 * (inFloor + pdcp);
      if (dsmK) {                                          // ΔΣ quantization residual (FIR-suppressed)
        var xr = ff / (p.fref / 2);                        // peaks toward f_ref/2
        sIn += 1.2e-7 * (p.N * p.N) * xr * xr * Math.exp(-xr * xr) * dsmK;
      }
      f[i] = ff; L[i] = toDbc(sVco + sIn); free[i] = toDbc(Sphi_vco(ff, p));
    }
    // spurs
    var spurs = [];
    if (arch === "injpll" && p.injEnable) spurs.push({ f: p.fref, dBc: p.refSpur_dBc });
    if (arch === "mdll") spurs.push({ f: p.fref, dBc: -50 + 10 * Math.log10(p.rMux) });
    if (arch === "firfn") spurs.push({ f: p.fref, dBc: -60 });   // reference spur (paper −60 dBc)
    if (arch === "dtcqnc") spurs.push({ f: p.fref, dBc: p.dtcSpur_dBc }); // DTC-INL fractional spur
    if (arch === "ospll") spurs.push({ f: p.fref, dBc: p.osSpur_dBc });   // low ref spur (paper −78 dBc)
    if (arch === "adpll") spurs.push({ f: p.fref, dBc: p.adpllSpur_dBc }); // ref spur
    if (arch === "ilcm") spurs.push({ f: p.fref, dBc: p.ilcmCalSpur_dBc }); // calibration-suppressed ref spur
    return { f: f, L: L, free: free, spurs: spurs };
  }

  // ============================================================
  // 6. Adler / injection-pulling phase model (SPEC §6, Eq. A1)
  //    dθ/dt = Δω − ωL sinθ + nφ
  // ============================================================
  function adlerSim(p) {
    p = merge(p);
    var wL = lockRange(p), dW = TAU * p.dFreq;
    var pseudo = !!p.pseudoMode;
    var T = p.simTime || (50 / wL);                        // ~50 time-constants
    var n = 2000, dt = T / n;
    var g = gaussGen(p.seed);
    var thNoise = (p.thetaNoise != null ? p.thetaNoise : 0);
    var Tcyc = T / 4;                                       // pseudo wander period (illustrative)
    var t = new Array(n), th = new Array(n);
    var theta = (p.theta0 != null ? p.theta0 : 0.0), slips = 0, prev = theta;
    for (var i = 0; i < n; i++) {
      t[i] = i * dt; th[i] = theta;
      var dWi = dW;
      if (pseudo) {                                         // required φ>φmax: resonance wanders
        var ph = ((i * dt) % Tcyc) / Tcyc;                 // back & forth across the lock range
        dWi = (ph < 0.5 ? 1 : -1) * wL * 1.15;             // (paper Fig.14b)
      }
      var noise = thNoise ? thNoise * g() * Math.sqrt(1 / dt) : 0;
      theta += (dWi - wL * Math.sin(theta) + noise) * dt;
      if (Math.abs(theta - prev) > Math.PI) slips++;
      prev = theta;
    }
    var state = pseudo ? "pseudo" : (Math.abs(p.dFreq) > wL / TAU ? "unlocked" : "locked");
    var theta0 = Math.abs(p.dFreq) < wL / TAU ? Math.asin(clamp(dW / wL, -1, 1)) : null;
    return { t: t, theta: th, state: state, theta0: theta0, wL: wL, slips: slips };
  }

  // ============================================================
  // 7. VCO random-walk with periodic injection pulling (SPEC §6 A4)
  //    five cases: none, conv, inj, pllInj, mdll(ideal reset)
  //    x in seconds (timing jitter). update per VCO cycle, inject every N.
  // ============================================================
  function rwInjectionSim(p) {
    p = merge(p);
    var sigT = p.sigmaC2C / Math.SQRT2;            // per-cycle period jitter
    var Ncyc = p.rwCycles || 2400;
    var N = Math.max(2, Math.round(p.N));
    var aPll = clamp(TAU * p.fBW / p.f0, 0, 0.5);  // per-cycle PLL leak
    var aIn = aInj(p);                             // per-event injection pull
    var Tv = 1 / p.f0;
    var g = gaussGen(p.seed);
    var Ndbl = Math.max(1, Math.round(N / 2));     // ILCM doubler: inject at 2·f_ref ⇒ every N/2 cycles
    var series = { none: [], conv: [], inj: [], pllInj: [], mdll: [], ilcm: [] };
    var x = { none: 0, conv: 0, inj: 0, pllInj: 0, mdll: 0, ilcm: 0 };
    var tarr = [];
    for (var k = 0; k < Ncyc; k++) {
      var eta = sigT * g();                          // SAME noise draw for fair compare
      var injEvent = (k % N === 0);
      var injEventD = (k % Ndbl === 0);              // ILCM: doubled injection rate
      // none: pure random walk
      x.none += eta;
      // conv: per-cycle leaky integrator (loop)
      x.conv = (1 - aPll) * x.conv + eta;
      // inj: injection pull every N cycles (nonlinear sine pull), no freq loop
      x.inj += eta;
      if (injEvent) x.inj -= aIn * (Tv / TAU) * Math.sin(TAU * x.inj / Tv);
      // pllInj: both
      x.pllInj = (1 - aPll) * x.pllInj + eta;
      if (injEvent) x.pllInj -= aIn * (Tv / TAU) * Math.sin(TAU * x.pllInj / Tv);
      // mdll: ideal reset every N cycles
      x.mdll += eta;
      if (injEvent) x.mdll = 0;
      // ilcm: calibrated injection at the DOUBLED rate (every N/2 cycles) ⇒ corrects twice as often,
      //       tighter lock; calibration keeps f0,free centered so there is no static-offset drift
      x.ilcm += eta;
      if (injEventD) x.ilcm -= aIn * (Tv / TAU) * Math.sin(TAU * x.ilcm / Tv);
      if (k % 2 === 0) {
        tarr.push(k);
        series.none.push(x.none * 1e12);  series.conv.push(x.conv * 1e12);
        series.inj.push(x.inj * 1e12);    series.pllInj.push(x.pllInj * 1e12);
        series.mdll.push(x.mdll * 1e12);  series.ilcm.push(x.ilcm * 1e12);
      }
    }
    function rms(a) { var s = 0, i; for (i = 0; i < a.length; i++) s += a[i] * a[i]; return Math.sqrt(s / a.length); }
    return {
      t: tarr, series: series,
      rms: { none: rms(series.none), conv: rms(series.conv), inj: rms(series.inj),
             pllInj: rms(series.pllInj), mdll: rms(series.mdll), ilcm: rms(series.ilcm) }
    };
  }

  // ============================================================
  // 8. Jitter vs injection strength  (sweep a_inj 0→1)
  // ============================================================
  function jitterVsStrength(p) {
    p = merge(p);
    var sigT = p.sigmaC2C / Math.SQRT2, np = 60;
    var a = [], sigma = [], ratio = [], fl = [];
    for (var i = 0; i < np; i++) {
      var ai = 0.01 + 0.97 * i / (np - 1);
      var s = sigT * Math.sqrt(p.N / (ai * (2 - ai)));   // AR(1) steady-state, SPEC §3.3
      a.push(ai); sigma.push(s); ratio.push(s / p.sigmaC2C);
      fl.push(ai / TAU * p.fref);
    }
    return { a: a, sigma: sigma, ratio: ratio, fL: fl };
  }

  // lock range vs injection strength (Eq.7), sweep I_inj/I_osc
  function lockRangeVsStrength(p) {
    p = merge(p);
    var np = 60, r = [], fl = [], flN = [];
    for (var i = 0; i < np; i++) {
      var rr = 0.01 + 0.6 * i / (np - 1);
      r.push(rr);
      var re = clamp(rr / p.N, 0, 0.999);
      fl.push((TAU * p.f0 / (2 * p.Q) * re / Math.sqrt(1 - re * re)) / TAU);
      var reN = clamp(rr, 0, 0.999); // fundamental for reference
      flN.push((TAU * p.f0 / (2 * p.Q) * reN / Math.sqrt(1 - reN * reN)) / TAU);
    }
    return { r: r, fL_sub: fl, fL_fund: flN };
  }

  // ============================================================
  // 9. Optimum bandwidth with input noise  (SPEC §10)
  //    σ_total^2(fBW) = A/fBW + B·fBW + floor^2  (arch-modified)
  // ============================================================
  function totalJitterCurve(arch, p) {
    p = merge(p);
    var A0 = C_HP * C_HP * p.f0 * p.sigmaC2C * p.sigmaC2C;       // σ_VCO^2 = A/fBW (conv)
    var B0 = p.sigmaIn * p.sigmaIn / p.fBW;                       // σ_in^2 = B·fBW
    var A = A0, B = B0, floor2 = 0, vcoFixed = null;
    switch (arch) {
      case "conv":  break;
      case "sspll": B = B0 / 6.0; break;                          // input noise ↓
      case "afpll": A = A0 / (1 + p.Aff); break;
      case "fpec":  A = A0 / (1 + p.betaFpec); break;
      case "mdll":  vcoFixed = Math.pow(0.5 * Math.sqrt(p.N * p.rMux) * p.sigmaC2C, 2);
                    floor2 = Math.pow((p.rMux - 1) * 0.5 * p.sigmaC2C, 2); break; // mux DJ
      case "injpll":vcoFixed = Math.pow(kArch("injpll", p) * p.sigmaC2C, 2);
                    floor2 = Math.pow(p.N * p.sigmaInj, 2);        // injection-source floor ×N
                    if (Math.abs(p.dFreq) > fL(p)) floor2 += Math.pow(5 * p.N * p.sigmaInj, 2); // pseudo-lock blowup
                    B = B0 / 6.0; break;                           // input also suppressed inside f_L
      case "firfn": B = B0 / p.firGin;                             // FIR+MSSF suppress ΔΣ+input → BW can rise
                    floor2 = Math.pow(p.sigmaDSMbase * Math.pow(10, -p.firRej_dB / 20), 2); break; // ΔΣ residual
      case "dtcqnc":B = B0 / p.dtcGin;                             // sampling PD + DTC → BW can rise
                    floor2 = Math.pow(p.sigmaDSMbase * Math.pow(10, -p.dtcCancel_dB / 20), 2)
                           + Math.pow(p.dtcThermal, 2); break;     // ΔΣ cancellation residual + DTC thermal
      case "ospll": B = B0 / p.osGain; break;                      // oversampling averages input noise ↓
      case "casc":  B = B0 / p.cascGin;                            // reference noise xN2 not xN -> reduced
                    floor2 = Math.pow(p.cascInterJit, 2); break;   // + intermediate-stage jitter floor
      case "ilcm":  vcoFixed = Math.pow(kArch("ilcm", p) * p.sigmaC2C, 2); // injection (direct VCO), wider corner via doubler
                    floor2 = Math.pow(p.N * p.sigmaInj, 2);        // injection-source floor xN (calibration centers it)
                    B = B0 / 6.0; break;                           // input suppressed inside f_L like injpll
      case "adpll": B = B0 / p.adpllGin; break;                    // fine-TDC input noise ↓ (digital sub-sampling-like)
      case "bbpll": B = B0 / p.bbGin;                              // 1-bit-PD high gain lowers input noise ↓ (when input jitter small)
                    floor2 = Math.pow(p.bbHunt, 2); break;         // limit-cycle / hunting jitter floor
    }
    var np = 80, fbw = [], tot = [], vco = [], inp = [];
    var lo = p.fref / 2000;
    var hi = maxFlatBW(arch, p);                                            // sweep ceiling = delay-limited max stable BW
    for (var i = 0; i < np; i++) {
      var fb = lo * Math.pow(hi / lo, i / (np - 1));
      var sv2 = vcoFixed != null ? vcoFixed : A / fb;
      var si2 = B * fb;
      fbw.push(fb); vco.push(Math.sqrt(sv2)); inp.push(Math.sqrt(si2));
      tot.push(Math.sqrt(sv2 + si2 + floor2));
    }
    return { fBW: fbw, total: tot, vco: vco, inp: inp, A: A, B: B, floor2: floor2, vcoFixed: vcoFixed };
  }
  function optimumBW(arch, p) {
    var c = totalJitterCurve(arch, p);
    var im = 0; for (var i = 1; i < c.total.length; i++) if (c.total[i] < c.total[im]) im = i;
    return { fBWopt: c.fBW[im], sigmaTotalMin: c.total[im],
             sigmaVco: c.vco[im], sigmaIn: c.inp[im], curve: c };
  }

  // ============================================================
  // 10. Spur / deterministic-jitter model  (SPEC §8, paper Eq. 9)
  // ============================================================
  function spurModel(p) {
    p = merge(p);
    var wL = lockRange(p), flHz = wL / TAU;
    // pseudo-lock cyclic period (paper Eq.9): time for loop cap to charge/discharge
    // across the lock-range control-voltage swing ΔV = 2 f_L / K_VCO.
    var Cp = p.Cp || 50e-12, Kvco = p.Kvco || 0.9e9 /*Hz/V*/, Ipump = p.Ipump || 0.4e-3;
    var Ieff = (p.ieffFrac || 0.025) * Ipump;                 // 20–40%·... ≈few % under pseudo-lock
    var dV = 2 * flHz / Kvco;
    var Tcyc = 2 * Cp * dV / Ieff;  // paper chip A (f_L=25 MHz): ≈0.55 µs ⇒ ≈1.8 MHz; canonical f_L=90.7 MHz: ≈2.0 µs ⇒ ≈0.50 MHz
    var theta0 = Math.asin(clamp(TAU * p.dFreq / wL, -1, 1)) + p.thetaSkew;
    var wInjEff = wL * Math.cos(theta0);                      // ω_inj = ωL cosθ0 (Eq. A3)
    // deterministic jitter from timing skew + finite pulse width
    var djic = Math.abs(p.thetaSkew) / TAU / p.f0 * 1e12
             + (1 - p.pulseW) * 0.5 / p.f0 * 1e12 * 0.4;
    return {
      refSpur_dBc: p.refSpur_dBc,
      pseudoToneSpacing_Hz: 1 / Tcyc,
      Tcyc_s: Tcyc,
      wInjEff_Hz: wInjEff / TAU,
      theta0_deg: theta0 * 180 / Math.PI,
      djic_ps: djic,
      locked: Math.abs(p.dFreq) < flHz
    };
  }

  // ============================================================
  // 8. Loop / modulation bandwidth — max-flat reference & divider-control (SPEC §13)
  //    The reference (φ_ref) and the divider divide-ratio word inject at the two PFD
  //    inputs, so H_ref(s)=N·T(s) and H_div(s)=−N·T(s) share the SAME closed-loop poles
  //    (T=L/(1+L)). One max-flat 3-dB bandwidth therefore serves both paths; it equals each
  //    architecture's delay-limited MAX STABLE bandwidth (§2a) — set by loop latency, not by
  //    quantization tricks. mdll/injpll/ilcm are integer-N reset/injection (no divider-mod path).
  // ============================================================
  function maxFlatBW(arch, p) {                       // max-flat closed-loop 3-dB BW = max stable BW [Hz]
    p = merge(p);
    switch (arch) {                                   // reset/injection: integer-N, no divider-mod path
      case "mdll":  return p.fref / 2;                 // reset realigns at f_ref → tracks to ~f_ref/2
      case "injpll":return fL(p);                      // lock range
      case "ilcm":  return p.ilcmDoubler * fL(p);      // doubler lock range
      default:      return maxStableBW(arch, p);       // divider loops: delay/latency-limited max stable BW
    }
  }
  function hasDividerMod(arch) {                       // real divider-control (fractional) modulation path?
    return arch !== "mdll" && arch !== "injpll" && arch !== "ilcm";
  }
  function modTF(arch, p) {                            // max-flat (Butterworth) closed-loop magnitude; ref = div
    p = merge(p);
    var f3 = maxFlatBW(arch, p), npts = 220, fmin = 1e5, fmax = 1e10, f = [], mag = [], i;
    for (i = 0; i < npts; i++) {
      var ff = fmin * Math.pow(fmax / fmin, i / (npts - 1)), x2 = (ff / f3) * (ff / f3);
      f.push(ff); mag.push(-10 * Math.log10(1 + x2 * x2));   // 2nd-order Butterworth, 3-dB at f3
    }
    return { f: f, mag: mag, f3dB: f3 };
  }
  function twoPointTF(p, arch) {                       // two-point mod: LP divider + HP direct-VCO = flat all-pass
    p = merge(p); arch = arch || "conv";
    var f3 = maxFlatBW(arch, p), npts = 220, fmin = 1e5, fmax = 1e10, f = [], lp = [], hp = [], tot = [], i;
    for (i = 0; i < npts; i++) {
      var ff = fmin * Math.pow(fmax / fmin, i / (npts - 1)), x2 = (ff / f3) * (ff / f3);
      f.push(ff);
      lp.push(10 * Math.log10(1 / (1 + x2)));          // |T| low-pass (divider path)
      hp.push(10 * Math.log10(x2 / (1 + x2)));         // |1−T| high-pass (direct-VCO path)
      tot.push(0);                                     // gain-matched complex sum T+(1−T)=1 ⇒ flat
    }
    return { f: f, lp: lp, hp: hp, total: tot, f3dB: f3 };
  }
  function maxFlatTable(p) {                           // per-arch max-flat 3-dB BW + divider-mod flag
    return ["conv", "sspll", "afpll", "fpec", "mdll", "injpll", "firfn", "dtcqnc", "ospll", "adpll", "bbpll", "casc", "ilcm"]
      .map(function (a) { return { arch: a, f3dB: maxFlatBW(a, p), divMod: hasDividerMod(a) }; });
  }
  // Why the bandwidth cannot keep rising — the sampled phase detector updates once per T_ref,
  // so it behaves like a half-sample transport delay e^{−jωT_ref/2}: an EXCESS phase lag
  // ω·T_ref/2 = π·(fc/fref) that the continuous-time (CT) model ignores. It erodes the phase
  // margin linearly with bandwidth; at f_c=f_ref/2 (Nyquist) the lag is 90° and the loop oscillates.
  // Optional latency L (T_ref units) ADDS to the half-sample sampling delay: total delay
  // T_d = T_ref·(0.5+L), lag = 180°·(fc/fref)·(1+2L). L omitted ⇒ pure sampling (Chapter 22).
  function samplingLag(fc, p, L) {                     // excess phase lag of the sampled, latent loop [deg]
    p = merge(p); return 180 * (fc / p.fref) * (1 + 2 * (L || 0));   // ω·T_d = π·(fc/fref)·(1+2L)
  }
  function loopStability(p, pmCT, L) {                 // phase margin vs fc/fref: CT (flat) vs DT (eroded)
    p = merge(p); pmCT = (pmCT === undefined) ? 52 : pmCT; L = L || 0;   // CT margin set by the loop-filter zero
    var n = 200, ratio = [], ct = [], dt = [], i, m = 180 * (1 + 2 * L);
    for (i = 0; i < n; i++) {
      var r = 0.004 + (0.6 - 0.004) * i / (n - 1);
      ratio.push(r); ct.push(pmCT); dt.push(pmCT - m * r);
    }
    return { ratio: ratio, pmCT: ct, pmDT: dt, pmCTval: pmCT, rZero: pmCT / m };  // rZero: DT margin=0
  }
  function loopBode(p, fcOverFref, pmCT, L) {          // CT vs DT closed-loop |T| at a target crossover
    p = merge(p); pmCT = (pmCT === undefined) ? 52 : pmCT; L = L || 0;
    var fc = fcOverFref * p.fref, wc = 2 * Math.PI * fc;
    var wz = wc / Math.tan(pmCT * Math.PI / 180);     // loop-filter zero placed for the CT phase margin
    var Tref = 1 / p.fref, Td = Tref * (0.5 + L), K = wc * wc / Math.sqrt(1 + (wc / wz) * (wc / wz));
    var n = 260, f = [], ctMag = [], dtMag = [], i;
    for (i = 0; i < n; i++) {
      var ff = fc * Math.pow(40, (i / (n - 1) - 0.5) * 2), w = 2 * Math.PI * ff;
      var lre = -K / (w * w), lim = -K / (w * wz);    // open loop L_ct = (K/w²)(−1 − j·w/wz)  [type-II]
      var dr = 1 + lre, den = dr * dr + lim * lim;    // CT closed loop T = L/(1+L)
      var tre = (lre + lre * lre + lim * lim) / den, tim = lim / den;
      ctMag.push(10 * Math.log10(tre * tre + tim * tim));
      var th = w * Td, c = Math.cos(th), s = Math.sin(th);   // DT: L_dt = L_ct·e^{−jωT_d}, T_d = T_ref(0.5+L)
      var dl_re = lre * c + lim * s, dl_im = lim * c - lre * s;
      var ddr = 1 + dl_re, dden = ddr * ddr + dl_im * dl_im;
      var dtre = (dl_re + dl_re * dl_re + dl_im * dl_im) / dden, dtim = dl_im / dden;
      dtMag.push(10 * Math.log10(dtre * dtre + dtim * dtim));
      f.push(ff);
    }
    return { f: f, ctMag: ctMag, dtMag: dtMag, fc: fc };
  }
  // Optional latency L (T_ref units) adds an integer transport delay d=round(L) to the feedback,
  // so the loop corrects from a phase measured d extra cycles ago. L omitted ⇒ pure sampling (Ch 22).
  function loopStep(p, fcOverFref, L) {               // discrete-time loop step response: settle / ring / diverge
    p = merge(p);
    var r = fcOverFref, w = 2 * Math.PI * r;          // normalized crossover (rad/sample)
    var Kp = w, Ki = w * w * 0.15;                     // type-II gains tuned so divergence onsets at ~f_ref/3.5 (the wall)
    var d = Math.max(0, Math.round(L || 0));          // extra transport latency [reference cycles]
    var N = 70, theta = 0, vint = 0, nn = [], dt = [], ct = [], hist = [];
    var zeta = 0.6, wd = w * Math.sqrt(1 - zeta * zeta), i;  // CT-predicted 2nd-order underdamped step
    for (i = 0; i < N; i++) {
      nn.push(i);
      ct.push(1 - Math.exp(-zeta * w * i) * (Math.cos(wd * i) + (zeta / Math.sqrt(1 - zeta * zeta)) * Math.sin(wd * i)));
      dt.push(Math.max(-1.5, Math.min(3, theta)));    // clamp blow-up for plotting
      var fb = (hist.length > d) ? hist[hist.length - 1 - d] : 0;   // feedback delayed by d extra cycles
      var e = 1 - fb; vint += Ki * e; theta += Kp * e + vint;       // sampled-and-held recursion (+latency)
      if (!isFinite(theta)) theta = 1e9;
      hist.push(theta);
    }
    var tail = dt.slice(N - 10), settled = Math.abs(dt[N - 1] - 1) < 0.25 && Math.max.apply(null, tail) - Math.min.apply(null, tail) < 0.15;
    return { n: nn, dt: dt, ct: ct, fcOverFref: r, settled: settled };
  }
  // Closed-loop peaking (max |T| in dB) vs added latency, at a fixed crossover — the Ch 23 core figure.
  // Once the DT phase margin reaches zero the loop is unstable; the on-axis |T(jω)| peak actually
  // falls again past the boundary (the pole leaves the jω axis), so we RAIL it at the cap to mark
  // "oscillation" — giving the monotone rise-then-rail curve that tells the latency story.
  function peakingVsLatency(p, fcOverFref, pmCT) {
    p = merge(p); pmCT = (pmCT === undefined) ? 52 : pmCT;
    var Ls = [], peak = [], cap = 40, i;
    for (i = 0; i <= 40; i++) {
      var L = i / 40 * 2.5;                            // 0 .. 2.5 T_ref of added latency
      var pmDT = pmCT - 180 * fcOverFref * (1 + 2 * L); // DT phase margin at the crossover [deg]
      var pk = (pmDT <= 0) ? cap : Math.min(cap, Math.max.apply(null, loopBode(p, fcOverFref, pmCT, L).dtMag));
      Ls.push(L); peak.push(pk);
    }
    return { L: Ls, peak: peak, cap: cap, fcOverFref: fcOverFref };
  }
  // Per-architecture latency, total delay, and max-stable BW (divider loops) — the Ch 23 bar table.
  function latencyTable(p) {
    p = merge(p);
    return ["fpec", "afpll", "conv", "sspll", "ospll", "casc", "firfn", "adpll", "dtcqnc", "bbpll"]
      .map(function (a) {
        return { arch: a, L: (p.latArch[a] !== undefined ? p.latArch[a] : 0.10),
                 Td: loopLatency(a, p), fc: maxStableBW(a, p), K: kArch(a, p) };
      });
  }

  return {
    defaults: defaults, merge: merge, C_HP: C_HP,
    maxFlatBW: maxFlatBW, hasDividerMod: hasDividerMod, modTF: modTF, twoPointTF: twoPointTF, maxFlatTable: maxFlatTable,
    loopLatency: loopLatency, maxStableBW: maxStableBW, delayLag: delayLag,
    samplingLag: samplingLag, loopStability: loopStability, loopBode: loopBode, loopStep: loopStep,
    peakingVsLatency: peakingVsLatency, latencyTable: latencyTable,
    lockRange: lockRange, fL: fL, aInj: aInj, fcArch: fcArch,
    kArch: kArch, sigmaVco: sigmaVco, jitterRatioTable: jitterRatioTable,
    Sphi_vco: Sphi_vco, Sphi_srcOut: Sphi_srcOut, toDbc: toDbc, D_vco: D_vco,
    phaseNoise: phaseNoise, adlerSim: adlerSim, rwInjectionSim: rwInjectionSim,
    jitterVsStrength: jitterVsStrength, lockRangeVsStrength: lockRangeVsStrength,
    totalJitterCurve: totalJitterCurve, optimumBW: optimumBW, spurModel: spurModel,
    ARCHS: ["conv", "sspll", "afpll", "fpec", "mdll", "injpll", "firfn", "dtcqnc", "ospll", "adpll", "bbpll", "casc", "ilcm"],
    LABELS: { conv: "Conventional PLL", sspll: "SSPLL", afpll: "AFPLL", fpec: "Fast Phase-Error Corr.", mdll: "MDLL", injpll: "Injection-Locked PLL", firfn: "FIR Fractional-N PLL", dtcqnc: "DTC Fractional-N PLL", ospll: "Reference-Oversampling PLL", casc: "Cascaded PLL", adpll: "All-Digital PLL", bbpll: "Bang-Bang PLL", ilcm: "Calibrated ILCM" },
    LABELS_ZH: { conv: "傳統 PLL", sspll: "SSPLL", afpll: "AFPLL", fpec: "快速相位誤差校正", mdll: "MDLL", injpll: "注入鎖定 PLL", firfn: "FIR 分數-N PLL", dtcqnc: "DTC 分數-N PLL", ospll: "參考過取樣 PLL", casc: "串接式 PLL", adpll: "全數位 PLL", bbpll: "Bang-Bang PLL", ilcm: "校正型 ILCM" },
    // architecture colors — dark palette (default) and a higher-contrast light palette;
    // COLORS resolves to whichever matches the current <html data-theme>.
    COLORS_DARK:  { conv: "#9fb0c0", sspll: "#f2a65a", afpll: "#9b8cff", fpec: "#6fd3ff", mdll: "#7ee0c0", injpll: "#ff7eb6", firfn: "#c3e88d", dtcqnc: "#ffd166", ospll: "#5ec8d8", casc: "#ff9e64", adpll: "#b48ead", bbpll: "#e0af68", ilcm: "#f7768e" },
    COLORS_LIGHT: { conv: "#5a6b7a", sspll: "#c8741a", afpll: "#6a4fd0", fpec: "#1f8fb0", mdll: "#1f9e76", injpll: "#d4448a", firfn: "#5a9a25", dtcqnc: "#b8860b", ospll: "#1f7a8c", casc: "#c2410c", adpll: "#7c3aed", bbpll: "#a16207", ilcm: "#c0395a" },
    get COLORS() {
      var lt = (typeof document !== "undefined") && document.documentElement &&
               document.documentElement.getAttribute("data-theme") === "light";
      return lt ? this.COLORS_LIGHT : this.COLORS_DARK;
    }
  };
})();
if (typeof module !== "undefined" && module.exports) module.exports = PLL;
