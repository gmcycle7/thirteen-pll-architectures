# Page 03 — 03-conventional-pll(.zh).html (Conventional PLL Derivation)

Reference: `/Users/matthuang/claude_code/PLL comparison/03-conventional-pll.html` (+ `.zh.html`).
The reference site also had a separate derivation page `15-deriv-conventional.html` — fold any
derivation depth worth keeping INTO this page (do not link to 15-*).

Required content:
- Loop anatomy (PFD/CP/LF/VCO/divider), open-loop gain L(s), closed-loop transfers:
  VCO noise sees H_PLL,VCO(s) = 1/(1+L(s)) — a high-pass with corner ≈ f_BW;
  input-side noise sees N·L/(1+L) — a low-pass, multiplied by N (20·log10 N dB).
- Full derivation of the master result (SPEC §3): sigma_PLL,VCO^2 = integral of |H_hp|^2 · S_x
  = D/(8*pi*f_c)  ⇒  K_conv = (1/sqrt(16*pi))·sqrt(f0/f_BW) ≈ 0.141·sqrt(f0/f_BW) ≈ 11.97 at the
  canonical point.
- Why f_BW is capped (stability: f_BW ≤ f_ref/20; input-noise tradeoff preview of page 10).
- Charts: phase-noise plot `PLL.phaseNoise('conv',{})` vs free-running; K vs f_BW sweep
  (compute with `PLL.kArch('conv',{fBW:...})` over a log sweep).
- Final-answer card for conv (SPEC §11 bullet 1).
