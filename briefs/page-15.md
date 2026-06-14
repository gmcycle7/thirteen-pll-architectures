# Page 12 — 10-fixed-bandwidth(.zh).html (Fixed-Bandwidth Architecture Comparison, 7 arch)

Reference: `/Users/matthuang/claude_code/PLL comparison/10-fixed-bandwidth.html` (+ `.zh.html`)
— data-page "12"; crumb "Page 12 · …". Seven architectures including firfn (SPEC §9 table).

Scope: VCO noise ONLY, same f_BW = 2 MHz for everyone, canonical operating point.

Required content:
- The question: sigma_PLL,VCO,arch / sigma_VCO,c2c for each of the SEVEN architectures.
- REQUIRED summary table with EXACTLY these columns (user-mandated):
  | Architecture | VCO noise transfer | sigma_PLL,VCO/sigma_VCO,c2c | Main VCO-noise
  suppression mechanism | Main penalty |
  Content per SPEC §9 (K: conv 11.97, sspll 11.97, afpll 5.98, fpec 5.35, mdll 1.00, injpll 1.78;
  rel 1.00/1.00/0.50/0.45/0.084/0.148). The injpll row MUST state: transfer shaped by BOTH the
  PLL loop and the injection lock range (corner ≈ f_L >> f_BW); mechanism = injection pulling /
  subharmonic locking acting directly on the VCO phase trajectory; penalty = lock range, PVT
  sensitivity, pseudo-locking, injection spur, injection-source noise.
- Charts: (a) K bar chart from `PLL.jitterRatioTable` (log y is fine); (b) overlay of
  `PLL.phaseNoise(arch)` for all seven; (c) ratio-vs-fBW sweep showing mdll flat (BW-independent)
  and injpll flat until f_BW > f_L.
- Ranking statement (SPEC §9): MDLL ≲ InjPLL ≪ FPEC ≲ AFPLL ≪ SSPLL ≈ Conventional, with the
  caveats (mdll √N growth; injpll f_L∝1/N and PVT/pseudo-lock fragility; sspll's win is not
  here but on page 11).
- Seven mini final-answer cards or a compact "K_arch" recap row (SPEC §11 values).
