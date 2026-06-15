#!/usr/bin/env node
/* ============================================================================
   verify-model.js — Monte-Carlo verification of the approximate jitter models
   used by the six-architecture PLL site (SPEC.md §3, §6, §7; js/pll-core.js).

   Run from the project root:   node test/verify-model.js
   No dependencies. Exits non-zero on any violation.

   The script uses its OWN gaussian RNG (Box–Muller over a mulberry32 PRNG),
   independent of the engine's, with multiple seeds and enough cycles that the
   seed-to-seed statistical standard error of every measurement is < 5 %
   (in practice < 1 %).

   Cases
   -----
   1  Conventional loop as a per-cycle leaky integrator
        x[k+1] = (1-a)·x[k] + η,  a = 2π·fBW/f0,  η ~ N(0, σ_T²)
      The exact stationary closed form of this AR(1) is
        σ = σ_T / sqrt(a(2-a))                       (verified to 10 %)
      The site's continuous master formula  0.141·sqrt(f0/fBW)·σ_c2c
      (SPEC §3, c = 1/sqrt(16π)) sits a FIXED factor √2 below the exact
      discrete value — the documented O(1) continuous-HP vs discrete-AR
      constant of SPEC §3.3 ("the AR model agrees in sqrt(f0/fc) scaling;
      the O(1) constant differs, as continuous-HP vs discrete-AR always do").
      Rows 1c assert that ratio = √2 within 10 % (and inside the factor-2
      envelope), so the √(f0/fBW) scaling itself is verified exactly.
   2  MDLL ideal reset every N cycles, per-cycle sampling:
        σ = sqrt((N+1)/2)·σ_T                        (SPEC §3.2, 10 %)
      plus a cross-check against the engine's kArch('mdll') = ½√N — asserted
      against the exact low-N bias sqrt((N+1)/N) (SPEC §3.2 note), which is
      1.118 at the canonical N=4.
   3  Linear injection AR(1): random walk, x → (1-α)·x once every N = 4
      cycles (the canonical subharmonic ratio), sampled once per injection
      event (just before the pull, SPEC §3.3):
        σ = sqrt(N·σ_T² / (α(2-α)))                  (10 %)
   4  Nonlinear Adler-type sine pull (SPEC §6 Eq. A4):
        x → x − α·(Tv/2π)·sin(2π·x/Tv)  every N cycles, Tv = 1/f0
      must match the linear AR(1) closed form in the small-jitter regime
      (x_rms ≪ Tv here: ≲ 100 fs vs Tv = 69 ps)      (10 %)
   5  Continuous-vs-discrete consistency (SPEC §3.3):
        K_cont = 0.141·sqrt(f0/fL),  fL = α·fref/(2π),  fref = 3.6 GHz
      vs the AR(1) closed form K_AR = sqrt(N/(2α(2-α))).
      Expected analytic gap  K_AR/K_cont = 2/sqrt(2-α)  ∈ [1.45, 1.91]
      for α ∈ {0.1,…,0.9} — asserted exactly, and the MC value is asserted
      inside the factor-2 envelope.

   Engine cross-checks: C_HP, kArch('conv'), kArch('mdll'), aInj↔fL mapping,
   and jitterVsStrength() must implement the very same closed forms.
   ============================================================================ */
'use strict';

const path = require('path');
const PLL = require(path.join(__dirname, '..', 'js', 'pll-core.js'));

/* ---------------- own RNG: Box–Muller over mulberry32 ---------------- */
function mulberry32(seed) {
  let a = seed | 0;
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function makeGauss(seed) {
  const u = mulberry32(seed);
  let spare = null;
  return function () {                    // Box–Muller, cached pair
    if (spare !== null) { const v = spare; spare = null; return v; }
    const r = Math.sqrt(-2 * Math.log(1 - u()));   // 1-u ∈ (0,1] — no log(0)
    const t = 2 * Math.PI * u();
    spare = r * Math.sin(t);
    return r * Math.cos(t);
  };
}

/* ---------------- canonical parameters (SPEC §9 operating point) ------ */
const TAU      = 2 * Math.PI;
const C_HP     = 1 / Math.sqrt(16 * Math.PI);     // ≈ 0.141
const f0       = 14.4e9;
const fref     = 3.6e9;
const sigmaC2C = 30e-15;
const sigmaT   = sigmaC2C / Math.SQRT2;
const Tv       = 1 / f0;
const SEEDS    = [0x1A2B3C4D, 0xC0FFEE11, 0x5EED5EED, 0x0BADF00D];
const SQRT2    = Math.SQRT2;

/* ---------------- bookkeeping ---------------- */
const rows = [];          // printed + returned table
let violations = 0;
let maxStatErrPct = 0;

function fs_(x) { return (x * 1e15).toFixed(1); }   // seconds -> fs string

// pooled RMS over seeds + seed-spread standard error (% of mean RMS)
function pooledRms(perSeed) {
  let s2 = 0, n = 0;
  for (const r of perSeed) { s2 += r.sum2; n += r.n; }
  const rms = Math.sqrt(s2 / n);
  const each = perSeed.map(r => Math.sqrt(r.sum2 / r.n));
  const m = each.reduce((a, b) => a + b, 0) / each.length;
  const sd = Math.sqrt(each.reduce((a, b) => a + (b - m) * (b - m), 0) / (each.length - 1));
  const sePct = 100 * sd / Math.sqrt(each.length) / m;
  if (sePct > maxStatErrPct) maxStatErrPct = sePct;
  return { rms, sePct };
}

function addRow(c, param, closed, mc, ratio, target, ok, sePct) {
  rows.push({ case: c, param, closed, mc, ratio, target, status: ok ? 'PASS' : 'FAIL', statErrPct: sePct });
  if (!ok) violations++;
}

/* ======================================================================
   Case 1 — conventional per-cycle leaky integrator
   ====================================================================== */
const case1 = [];
for (const fBW of [1e6, 2e6, 5e6]) {
  const a = TAU * fBW / f0;
  const burn = Math.ceil(30 / a);                  // ≥30 loop time-constants
  const M = 6e6;                                   // recorded cycles per seed
  const perSeed = SEEDS.map(seed => {
    const g = makeGauss(seed ^ 0x101);
    let x = 0, sum2 = 0;
    for (let k = 0; k < burn; k++) x = (1 - a) * x + sigmaT * g();
    for (let k = 0; k < M; k++) { x = (1 - a) * x + sigmaT * g(); sum2 += x * x; }
    return { sum2, n: M };
  });
  const { rms: mc, sePct } = pooledRms(perSeed);
  const closedDisc = sigmaT / Math.sqrt(a * (2 - a));            // exact AR(1)
  const closedCont = C_HP * Math.sqrt(f0 / fBW) * sigmaC2C;      // SPEC master formula
  const r1 = mc / closedDisc;
  const r1c = mc / closedCont;
  addRow('1 conv leaky-int (exact AR1)', 'fBW=' + (fBW / 1e6) + 'MHz',
         fs_(closedDisc) + ' fs', fs_(mc) + ' fs', +r1.toFixed(4),
         '1.00 ±10%', Math.abs(r1 - 1) <= 0.10, sePct);
  addRow('1c vs continuous 0.141·sqrt(f0/fBW)·sc2c', 'fBW=' + (fBW / 1e6) + 'MHz',
         fs_(closedCont) + ' fs', fs_(mc) + ' fs', +r1c.toFixed(4),
         'sqrt2=1.414 ±10% (SPEC 3.3), <2x', // documented continuous-vs-discrete constant
         Math.abs(r1c - SQRT2) <= 0.10 * SQRT2 && r1c > 0.5 && r1c < 2, sePct);
  case1.push({ fBW, mc });
}

/* ======================================================================
   Case 2 — MDLL ideal reset every N cycles (per-cycle sampling)
   ====================================================================== */
for (const N of [4, 8, 20, 64]) {
  const M = 2e6;                                   // cycles per seed
  const perSeed = SEEDS.map(seed => {
    const g = makeGauss(seed ^ 0x202);
    let x = 0, sum2 = 0;
    for (let k = 0; k < M; k++) {
      x += sigmaT * g();
      sum2 += x * x;                               // variances 1..N · σ_T²
      if ((k + 1) % N === 0) x = 0;                // ideal reset
    }
    return { sum2, n: M };
  });
  const { rms: mc, sePct } = pooledRms(perSeed);
  const closed = Math.sqrt((N + 1) / 2) * sigmaT;  // SPEC §3.2
  const r = mc / closed;
  addRow('2 MDLL ideal reset', 'N=' + N,
         fs_(closed) + ' fs', fs_(mc) + ' fs', +r.toFixed(4),
         '1.00 ±10%', Math.abs(r - 1) <= 0.10, sePct);
  // engine cross-check: kArch('mdll') = ½√N  (≈ exact for N≫1).
  // Exact MC sits sqrt((N+1)/N) above it (SPEC §3.2 note) — assert that bias.
  const kEng = PLL.kArch('mdll', { N, rMux: 1 }) * sigmaC2C;
  const rEng = mc / kEng;
  const bias = Math.sqrt((N + 1) / N);
  addRow('2e engine kArch(mdll)=0.5*sqrtN', 'N=' + N,
         fs_(kEng) + ' fs', fs_(mc) + ' fs', +rEng.toFixed(4),
         'sqrt((N+1)/N)=' + bias.toFixed(3) + ' ±10%',
         Math.abs(rEng / bias - 1) <= 0.10, sePct);
}

/* ======================================================================
   Cases 3 & 4 — injection pulling every N=20 cycles
   (sampled once per injection event, just before the pull — SPEC §3.3)
   ====================================================================== */
const N_INJ = 4;
const ALPHAS = [0.1, 0.3, 0.6, 0.9];
const case3 = [];
for (const alpha of ALPHAS) {
  const EV = 2e5, BURN_EV = 200;                   // events per seed
  const runs = SEEDS.map(seed => {
    const gL = makeGauss(seed ^ 0x303);            // linear path
    const gS = makeGauss(seed ^ 0x404);            // sine path (independent draws)
    let xl = 0, xs = 0, s2l = 0, s2s = 0, nl = 0, ns = 0, ev = 0;
    const total = (EV + BURN_EV) * N_INJ;
    for (let k = 0; k < total; k++) {
      xl += sigmaT * gL();
      xs += sigmaT * gS();
      if ((k + 1) % N_INJ === 0) {
        ev++;
        if (ev > BURN_EV) { s2l += xl * xl; nl++; s2s += xs * xs; ns++; }
        xl *= (1 - alpha);                                         // case 3: linear pull
        xs -= alpha * (Tv / TAU) * Math.sin(TAU * xs / Tv);        // case 4: Adler sine pull
      }
    }
    return { lin: { sum2: s2l, n: nl }, sin: { sum2: s2s, n: ns } };
  });
  const { rms: mcLin, sePct: seLin } = pooledRms(runs.map(r => r.lin));
  const { rms: mcSin, sePct: seSin } = pooledRms(runs.map(r => r.sin));
  const closed = Math.sqrt(N_INJ * sigmaT * sigmaT / (alpha * (2 - alpha)));  // SPEC §3.3
  const r3 = mcLin / closed, r4 = mcSin / closed;
  addRow('3 injection AR(1) linear', 'alpha=' + alpha,
         fs_(closed) + ' fs', fs_(mcLin) + ' fs', +r3.toFixed(4),
         '1.00 ±10%', Math.abs(r3 - 1) <= 0.10, seLin);
  addRow('4 nonlinear sine pull', 'alpha=' + alpha,
         fs_(closed) + ' fs', fs_(mcSin) + ' fs', +r4.toFixed(4),
         '1.00 ±10% (small-jitter)', Math.abs(r4 - 1) <= 0.10, seSin);
  case3.push({ alpha, mcLin, closed });
}

/* ======================================================================
   Case 5 — continuous master formula vs discrete AR(1) (SPEC §3.3)
   K_cont = 0.141·sqrt(f0/fL), fL = α·fref/2π   vs   K_AR = sqrt(N/(2α(2-α)))
   Expected analytic gap K_AR/K_cont = 2/sqrt(2-α): O(1), inside factor 2.
   ====================================================================== */
for (const { alpha, mcLin, closed } of case3) {
  const fL = alpha * fref / TAU;
  const sigCont = C_HP * Math.sqrt(f0 / fL) * sigmaC2C;          // continuous form
  const expected = 2 / Math.sqrt(2 - alpha);                     // analytic O(1) gap
  const rClosed = closed / sigCont;                              // AR(1) closed form / continuous
  const rMC = mcLin / sigCont;                                   // MC / continuous
  const okAnalytic = Math.abs(rClosed - expected) < 1e-9;
  const okEnvelope = rMC > 0.5 && rMC < 2 && rClosed > 0.5 && rClosed < 2;
  addRow('5 cont. (0.141·sqrt(f0/fL)) vs AR(1)', 'alpha=' + alpha + ' (fL=' + (fL / 1e6).toFixed(1) + 'MHz)',
         fs_(sigCont) + ' fs', fs_(mcLin) + ' fs', +rMC.toFixed(4),
         '2/sqrt(2-a)=' + expected.toFixed(3) + ', factor-2 envelope',
         okAnalytic && okEnvelope, null);
}

/* ======================================================================
   Engine cross-checks — pll-core.js implements the same closed forms
   ====================================================================== */
const engChecks = [];
function eng(name, ok, detail) { engChecks.push({ name, ok, detail }); if (!ok) violations++; }

eng('PLL.C_HP = 1/sqrt(16π) ≈ 0.141',
    Math.abs(PLL.C_HP - C_HP) < 1e-15, PLL.C_HP.toFixed(6));
for (const fBW of [1e6, 2e6, 5e6]) {
  const k = PLL.kArch('conv', { f0, fBW });
  const want = C_HP * Math.sqrt(f0 / fBW);
  eng('kArch(conv, fBW=' + fBW / 1e6 + 'MHz) = 0.141·sqrt(f0/fBW)',
      Math.abs(k / want - 1) < 1e-12, 'K=' + k.toFixed(3));
}
{ // firfn: K = C_HP·sqrt(f0/(firBWfrac·fref)) — corner f_REF/4 (SPEC §3.1/§3.4)
  const k = PLL.kArch('firfn', { f0, fref });
  const want = C_HP * Math.sqrt(f0 / (0.25 * fref));
  eng('kArch(firfn) = 0.141·sqrt(f0/(f_ref/4)) (= 0.141·sqrt(16) = 0.564 canonical)',
      Math.abs(k / want - 1) < 1e-12, 'K=' + k.toFixed(4));
}
{ // dtcqnc: same f_REF/4 corner as firfn — must TIE firfn at fixed BW (cancel vs filter; SPEC §3.1)
  const kd = PLL.kArch('dtcqnc', {}), kf = PLL.kArch('firfn', {});
  eng('kArch(dtcqnc) ties kArch(firfn) at fixed BW (0.564 — cancel-vs-filter pairing)',
      Math.abs(kd / kf - 1) < 1e-12, 'K_dtc=' + kd.toFixed(4) + ' K_fir=' + kf.toFixed(4));
}
{ // ospll: first-order HP with fc=f_BW — must TIE conv at fixed BW (input-side win is at optimum BW; SPEC §3.1)
  const ko = PLL.kArch('ospll', {}), kc = PLL.kArch('conv', {});
  eng('kArch(ospll) ties kArch(conv) at fixed BW (11.97 — input-side architecture)',
      Math.abs(ko / kc - 1) < 1e-12, 'K_os=' + ko.toFixed(3) + ' K_conv=' + kc.toFixed(3));
  // and ospll beats sspll at OPTIMUM BW (stronger input-noise reduction G_os=12 > 6)
  const so = PLL.optimumBW('ospll', {}).sigmaTotalMin, ss = PLL.optimumBW('sspll', {}).sigmaTotalMin;
  eng('optimumBW(ospll) < optimumBW(sspll) (oversampling G_os=12 beats sub-sampling G=6)',
      so < ss, 'σ_os=' + (so * 1e15).toFixed(1) + 'fs < σ_ss=' + (ss * 1e15).toFixed(1) + 'fs');
}
{ // casc: corner = N1·f_ref/20 (output stage references f_int) — K below mdll, above the fractional-N pair
  const kc = PLL.kArch('casc', {}), want = C_HP * Math.sqrt(f0 / (2 * fref / 20));
  eng('kArch(casc) = 0.141·sqrt(f0/(N1·f_ref/20)) (≈0.89, split-N raised corner 360 MHz)',
      Math.abs(kc / want - 1) < 1e-12, 'K=' + kc.toFixed(4));
}
{ // adpll & bbpll: conv VCO slot at fixed BW (K=11.97) — wins are digital/nonlinear input-side at optimum BW
  const ka = PLL.kArch('adpll', {}), kb = PLL.kArch('bbpll', {}), kconv = PLL.kArch('conv', {});
  eng('kArch(adpll)=kArch(bbpll)=kArch(conv)=11.97 at fixed BW (conv VCO slot, input-side family)',
      Math.abs(ka / kconv - 1) < 1e-12 && Math.abs(kb / kconv - 1) < 1e-12,
      'K_adpll=' + ka.toFixed(3) + ' K_bb=' + kb.toFixed(3));
  // adpll beats sspll at optimum (G=8>6); bbpll modest + hunting floor
  const sa = PLL.optimumBW('adpll', {}).sigmaTotalMin, ss = PLL.optimumBW('sspll', {}).sigmaTotalMin;
  eng('optimumBW(adpll) < optimumBW(sspll) (fine TDC G=8 beats sub-sampling G=6)',
      sa < ss, 'σ_adpll=' + (sa * 1e15).toFixed(1) + 'fs < σ_ss=' + (ss * 1e15).toFixed(1) + 'fs');
}
{ // ilcm: doubler-widened corner = ilcmDoubler*f_L → K between mdll and injpll; optimum BEATS injpll
  const ki = PLL.kArch('ilcm', {}), want = C_HP * Math.sqrt(f0 / (2 * PLL.fL({})));
  eng('kArch(ilcm) = 0.141·sqrt(f0/(2·f_L)) (≈1.26, doubler widens the injpll corner)',
      Math.abs(ki / want - 1) < 1e-12, 'K=' + ki.toFixed(4));
  const si = PLL.optimumBW('ilcm', {}).sigmaTotalMin, sj = PLL.optimumBW('injpll', {}).sigmaTotalMin;
  eng('optimumBW(ilcm) < optimumBW(injpll) (calibrated doubler beats plain injection)',
      si < sj, 'σ_ilcm=' + (si * 1e15).toFixed(1) + 'fs < σ_inj=' + (sj * 1e15).toFixed(1) + 'fs');
}
{ // jitterRatioTable returns all THIRTEEN architectures, all finite K>0
  const tbl = PLL.jitterRatioTable({});
  eng('jitterRatioTable() returns 13 finite K>0 (thirteen architectures)',
      tbl.length === 13 && tbl.every(r => Number.isFinite(r.K) && r.K > 0),
      tbl.map(r => r.arch).join(','));
}
{ // Page 21: max-flat reference & divider-control bandwidth ceilings
  const fref = PLL.defaults.fref, cap = fref / 20;
  eng('maxFlatBW(conv) = f_ref/20 (bare sampled-loop ceiling, 180 MHz)',
      Math.abs(PLL.maxFlatBW('conv', {}) - cap) < 1e3, (PLL.maxFlatBW('conv', {}) / 1e6).toFixed(0) + ' MHz');
  eng('maxFlatBW(firfn) = f_ref/4 (ΔΣ cap removed → 900 MHz, the modulation champion)',
      Math.abs(PLL.maxFlatBW('firfn', {}) - fref / 4) < 1e3, (PLL.maxFlatBW('firfn', {}) / 1e6).toFixed(0) + ' MHz');
  eng('maxFlatBW(casc) = cascN1·f_ref/20 (output stage refs f_int, 360 MHz)',
      Math.abs(PLL.maxFlatBW('casc', {}) - PLL.defaults.cascN1 * cap) < 1e3, (PLL.maxFlatBW('casc', {}) / 1e6).toFixed(0) + ' MHz');
  eng('hasDividerMod: firfn=true, injpll/ilcm/mdll=false (integer-N, no divider-mod path)',
      PLL.hasDividerMod('firfn') && !PLL.hasDividerMod('injpll') && !PLL.hasDividerMod('ilcm') && !PLL.hasDividerMod('mdll'),
      'firfn=' + PLL.hasDividerMod('firfn') + ' injpll=' + PLL.hasDividerMod('injpll'));
  const mtf = PLL.modTF('conv', {}), i3 = mtf.mag.findIndex(v => v <= -3);
  eng('modTF(conv) is max-flat with the −3 dB point at maxFlatBW (ref = div, same poles)',
      Math.abs(mtf.f3dB - cap) < 1e3 && Math.abs(mtf.f[i3] / cap - 1) < 0.05, (mtf.f[i3] / 1e6).toFixed(0) + ' MHz ≈ 180');
  eng('maxFlatTable() returns 13 entries with finite f3dB',
      PLL.maxFlatTable({}).length === 13 && PLL.maxFlatTable({}).every(r => Number.isFinite(r.f3dB) && r.f3dB > 0),
      PLL.maxFlatTable({}).filter(r => r.divMod).length + ' have a divider-mod path');
}
{ // Page 21: sampled-loop limit — why the bandwidth cannot keep rising (CT vs DT model)
  const fref = PLL.defaults.fref;
  eng('samplingLag = 180·(fc/fref)° (half-sample delay): f_ref/4 → 45°, f_ref/2 → 90° (Nyquist)',
      Math.abs(PLL.samplingLag(fref / 4, {}) - 45) < 1e-6 && Math.abs(PLL.samplingLag(fref / 2, {}) - 90) < 1e-6,
      PLL.samplingLag(fref / 4, {}).toFixed(0) + '° / ' + PLL.samplingLag(fref / 2, {}).toFixed(0) + '°');
  const st = PLL.loopStability({});
  eng('loopStability: DT phase margin = 0 at fc/fref = pmCT/180 (≈ f_ref/3.5, the hard wall)',
      Math.abs(st.rZero - st.pmCTval / 180) < 1e-6 && st.rZero > 0.27 && st.rZero < 0.30,
      'fc/fref = ' + st.rZero.toFixed(3));
  const b20 = PLL.loopBode({}, 1 / 20), b4 = PLL.loopBode({}, 1 / 4);
  const pk = b => Math.max.apply(null, b.dtMag) - Math.max.apply(null, b.ctMag);
  eng('CT vs DT closed loop: divergence grows with BW — small at f_ref/20, large (>10 dB) at f_ref/4',
      pk(b20) < 2 && pk(b4) > 10,
      'div f_ref/20 = ' + pk(b20).toFixed(1) + ' dB, f_ref/4 = ' + pk(b4).toFixed(1) + ' dB');
  const s20 = PLL.loopStep({}, 1 / 20), s35 = PLL.loopStep({}, 1 / 3.3);
  eng('loopStep: discrete-time loop settles at f_ref/20, diverges past the f_ref/3.5 wall',
      s20.settled && !s35.settled && Math.abs(s20.dt[s20.dt.length - 1] - 1) < 0.2,
      'f_ref/20 settled=' + s20.settled + ', f_ref/3.3 settled=' + s35.settled);
}
{ // jitterVsStrength implements σ_T·sqrt(N/(α(2-α))) — same as case-3 closed form
  const js = PLL.jitterVsStrength({ N: N_INJ, sigmaC2C });
  let ok = true, worst = 0;
  for (let i = 0; i < js.a.length; i++) {
    const want = sigmaT * Math.sqrt(N_INJ / (js.a[i] * (2 - js.a[i])));
    const d = Math.abs(js.sigma[i] / want - 1);
    if (d > worst) worst = d;
    if (d > 1e-12) ok = false;
    const wantFL = js.a[i] * fref / TAU;                  // fL = α·fref/2π mapping
    if (Math.abs(js.fL[i] / wantFL - 1) > 1e-12) ok = false;
  }
  eng('jitterVsStrength() = AR(1) closed form + fL=α·fref/2π mapping',
      ok, 'max rel dev ' + worst.toExponential(1));
}
{ // aInj inverse mapping: a_inj = 2π·fL/fref (clamped)
  const p = {};
  const want = Math.min(0.98, TAU * PLL.fL(p) / PLL.defaults.fref);
  eng('PLL.aInj = 2π·fL/fref (inverse of case-5 mapping)',
      Math.abs(PLL.aInj(p) - want) < 1e-12, 'a_inj=' + PLL.aInj(p).toFixed(4));
}

/* ======================================================================
   Report
   ====================================================================== */
const W = [42, 22, 12, 12, 8, 36, 6];
function pad(s, w) { s = String(s); return s.length >= w ? s : s + ' '.repeat(w - s.length); }
const header = ['case', 'param', 'closed-form', 'MC', 'ratio', 'target', 'status'];

console.log('Monte-Carlo verification of the approximate PLL jitter models');
console.log('f0=' + (f0 / 1e9) + ' GHz, fref=' + (fref / 1e9) + ' GHz, sigma_c2c=30 fs, ' +
            'sigma_T=sigma_c2c/sqrt2=' + fs_(sigmaT) +
            ' fs, seeds=' + SEEDS.length + ', ~2.2e8 simulated VCO cycles\n');
console.log(header.map((h, i) => pad(h, W[i])).join(' | '));
console.log(W.map(w => '-'.repeat(w)).join('-|-'));
for (const r of rows)
  console.log([r.case, r.param, r.closed, r.mc, r.ratio, r.target, r.status]
              .map((c, i) => pad(c, W[i])).join(' | '));

console.log('\nEngine cross-checks (js/pll-core.js):');
for (const c of engChecks)
  console.log('  ' + (c.ok ? 'PASS' : 'FAIL') + '  ' + c.name + '  [' + c.detail + ']');

console.log('\nMax seed-to-seed statistical standard error: ' +
            maxStatErrPct.toFixed(2) + ' %  (required < 5 %)');
if (maxStatErrPct >= 5) { violations++; console.log('  FAIL: statistical error too large'); }

if (violations) {
  console.log('\nRESULT: FAIL — ' + violations + ' violation(s)');
  process.exit(1);
}
console.log('\nRESULT: PASS — all closed forms verified within tolerance;');
console.log('continuous-vs-discrete O(1) constant gap (sqrt2 for the per-cycle loop,');
console.log('2/sqrt(2-alpha) for injection) confirmed inside the factor-2 envelope (SPEC 3.3).');
process.exit(0);
