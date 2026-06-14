# Page 00 — index.html / index.zh.html (Home / Overview)

Reference: `/Users/matthuang/claude_code/PLL comparison/index.html` (+ `.zh.html`), data-page "00".

Required content:
- Hero: what the site answers — for each of the SIX architectures, (1) `K_arch` at fixed BW
  (master formula `sigma_PLL,VCO,arch = K_arch · sigma_VCO,c2c`), (2) the optimum-BW function
  `F_arch`, (3) whether the architecture reduces VCO-noise sensitivity directly or only reduces
  input-side noise.
- Six architecture cards (color chips per `PLL.COLORS`): one-line mechanism + headline K at the
  canonical point (pull live from `PLL.jitterRatioTable`): conv 11.97, sspll 11.97, afpll 5.98,
  fpec 5.35, mdll 1.00, injpll 1.78. Each card links to its deep-dive page.
- Reading map of all 13 pages (new numbering) with one-line descriptions.
- A small overview chart is welcome (e.g. K bar chart from `PLL.jitterRatioTable`).
- Paper anchors: Gao 2009 JSSC (SSPLL, page 04) and Lee & Wang 2009 JSSC "Study of
  Subharmonically Injection-Locked PLLs" (injpll, page 08).
- The three "do not confuse" warnings for injpll (≠ MDLL, ≠ SSPLL, ≠ bare injection-locked
  oscillator — injection locking AND a PLL loop coexist).
