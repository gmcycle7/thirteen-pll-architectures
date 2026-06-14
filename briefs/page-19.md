# Page 16 — 13-appendix(.zh).html (Code and Formula Appendix)

Reference: `/Users/matthuang/claude_code/PLL comparison/13-appendix.html` (+ `.zh.html`)
— data-page "16"; crumb "Page 16 · …".

Required content:
- Formula compendium: every boxed equation of SPEC.md §2–§10 grouped by topic (free-running
  model; master formula + per-arch K table; lock range Eqs. 6–7; Adler A1–A4; combined
  injPLL model + K_inj; spur/pseudo-lock Eq. 9 & T_cyc; optimum-BW algebra), each with a
  one-line "where it came from / which page derives it" pointer (new page numbers).
- Engine documentation: the `PLL.*` public API table (CONTRACT.md list) and the default
  parameter set (`PLL.defaults`) rendered as a table.
- Code listings (use `<pre><code>` blocks):
  * the core of `js/pll-core.js` — kArch/fcArch, lockRange/fL/aInj, adlerSim, rwInjectionSim
    (quote the actual code, trimmed);
  * a SELF-CONTAINED Python listing (numpy) reproducing the A4 Monte-Carlo: random walk with
    periodic finite injection pulling, the five comparison cases (none/conv/inj/pllInj/mdll),
    and the closed-form checks K_conv = 0.141·sqrt(f0/fBW), K_mdll = 0.5·sqrt(N),
    sigma_inj² = N·sigma_T²/(alpha(2−alpha)) — runnable as-is;
  * how to run the offline test suite: `node test/validate.js` and `node test/verify-model.js`
    (cite the Monte-Carlo agreement results passed in your task prompt).
- Short references section (replaces the old references page): Gao et al. 2009 JSSC (SSPLL);
  Jri Lee & Huaide Wang 2009 JSSC (subharmonically injection-locked PLLs) with the PDF URL
  https://cc.ee.ntu.edu.tw/~jrilee/publications/Subharmonic_PLL_J.pdf; Adler 1946; Razavi 2004
  (injection locking/pulling); plus any the prose cites. No Kong & Razavi FIR paper.
- A closing recap table: the seven architectures × (K fixed-BW, F form, direct-vs-input verdict,
  penalty, best scenario) — one line each (SPEC §11).
