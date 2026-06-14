# Page 15 — 12-simulator(.zh).html (Interactive Simulator, 7 arch)

Reference: `/Users/matthuang/claude_code/PLL comparison/12-simulator.html` (+ `.zh.html`)
— data-page "15"; crumb "Page 15 · …". The donor simulator
already implements most controls/charts for seven architectures — keep all SEVEN (including
firfn segment buttons, presets, traces, table rows).

Required controls (sliders/selects/toggles; live re-plot on input):
- Architecture selector: the seven architectures (segmented control over `PLL.ARCHS`).
- Global: f0, fref (= injection frequency), N (= subharmonic ratio), fBW, sigmaC2C, sigmaIn.
- Injection-specific (user-mandated, all present): injection enable/disable; injection
  strength Iinj/Iosc; injection locking bandwidth (f_L override); frequency offset Δf;
  injection source jitter sigmaInj; injection pulse width; injection timing skew (thetaSkew);
  pseudo-locking enable/visualization toggle; injection spur level (refSpur_dBc).
- Architecture-specific where cheap: Aff, betaFpec, rMux.

Required interactive charts (user-mandated set, plus keep any good extras):
1. Injection lock range vs injection strength (`PLL.lockRangeVsStrength`, sub vs fundamental).
2. Phase-error trajectory under injection locking (`PLL.adlerSim`; pseudo-mode honors the
   pseudo-locking toggle; show locked/unlocked state + theta0).
3. Jitter vs injection strength (`PLL.jitterVsStrength`).
4. PLL-only vs injection-only vs PLL+injection comparison (`PLL.rwInjectionSim` traces
   conv / inj / pllInj + none).
5. Injection-Locked PLL vs MDLL comparison (same sim, pllInj vs mdll trace + RMS readout).
6. Injection spur / deterministic jitter illustration (`PLL.spurModel` + phase-noise plot with
   spur markers from `PLL.phaseNoise(arch).spurs`).
Plus: live K/sigma readout panel (`PLL.kArch`, `PLL.sigmaVco`, `PLL.optimumBW`) for the
selected architecture, and a live seven-arch ratio mini-table (`PLL.jitterRatioTable`).

Implementation notes:
- All state in one params object; one `redraw()`; `oninput` listeners; keep ids stable.
- Pseudo-lock visualization: when enabled and |Δf| > f_L, banner/tag flips to "pseudo-locking"
  (use `PLL.spurModel(...).locked` and `PLL.adlerSim({pseudoMode:true})`).
- The zh twin uses the IDENTICAL page script; only surrounding prose/labels in HTML translate.
