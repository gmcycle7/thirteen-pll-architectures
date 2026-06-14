# Page 04 — 04-sspll(.zh).html (SSPLL Deep Dive — Gao 2009 JSSC)

Reference: `/Users/matthuang/claude_code/PLL comparison/04-sspll.html` (+ `.zh.html`); fold in
anything worth keeping from `16-deriv-sspll.html` (do not link to 16-*).

Required content:
- Sub-sampling operation: reference directly samples the VCO sinusoid; huge PD gain ⇒
  PD/CP noise input-referred division; no divider in the noise path (no N^2 multiplication
  of PD/CP noise).
- THE key honesty point (SPEC §3.1): at FIXED loop bandwidth the VCO-noise transfer is
  unchanged — K_sspll = K_conv = 0.141·sqrt(f0/f_BW). SSPLL's benefit is INPUT-SIDE noise
  reduction (G_ss ≈ 6 in our model), which pays off only when the bandwidth is re-optimized
  (page 10: f_BW,opt rises, sigma_total,min = sqrt(2)·(A·B/G_ss)^(1/4)).
- Penalties: sampling/aliasing spur, reference spur, needs pulser/isolation, frequency
  acquisition loop (FLL) needed.
- Distinguish from injection-locked PLL (page 08): SSPLL *measures* VCO phase with the
  reference; it never *pulls* the oscillator — keep this paragraph, link to 08.
- Charts: phase-noise comparison conv vs sspll at same BW; optimum-BW preview curve via
  `PLL.totalJitterCurve('sspll',{})` vs conv.
- Final-answer card for sspll (SPEC §11).
