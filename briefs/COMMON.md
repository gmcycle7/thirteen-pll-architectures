# COMMON brief — read this first, then your page brief

You are authoring ONE page (English + Traditional-Chinese twin) of a 20-page static site that
compares **twelve** PLL architectures. Work entirely inside the project root:

    /Users/matthuang/claude_code/PLL_jitter_comparison

## Read before writing (in this order)
1. `CONTRACT.md` — exact HTML skeleton, script stack, hard rules. Follow it verbatim.
2. `SPEC.md` — canonical equations, symbols, numbers, tables. Never contradict it.
3. Your page brief (`briefs/page-NN.md`).
4. The current page files themselves (they are the live, verified baseline — improve, don't
   regress) and, for the FIR fractional-N material, the donor site at
   `/Users/matthuang/claude_code/PLL comparison/` (same authorship lineage; its
   `09-fir-fractional-n*` and `21-deriv-firfn*` pages and
   `reference/Kong_Razavi_2018_JSSC_FIR_fractionalN.txt` may be reused freely,
   re-based to THIS site's canonical operating point).

## The twelve architectures (only these — a thirteenth does not exist on this site)
conv · sspll · afpll · fpec · mdll · injpll · firfn · dtcqnc · ospll · adpll · bbpll · casc
(keys, labels, colors: `PLL.ARCHS`, `PLL.LABELS`, `PLL.COLORS` in `js/pll-core.js`; engine is
twelve-architecture). The `17-modern-digital-landscape` page is a SURVEY of calibrated ILCM and
full-rate sampling PLL — context only, NOT engine keys (ADPLL/bang-bang/cascaded are now full
engine architectures, pages 12/13/14).

## Canonical operating point (everywhere, both languages)
`f_ref = 3.6 GHz → f_0 = 14.4 GHz, N = 4, f_BW = 2 MHz, σ_c2c = 30 fs`.
K table (fixed BW): conv/sspll/**ospll/adpll/bbpll** 11.97 (359 fs) · afpll 5.98 (179.5 fs) · fpec 5.35 ·
mdll 1.00 (30 fs) · injpll 1.78 (53.3 fs, f_L=90.7 MHz) · firfn/**dtcqnc** 0.564 (16.9 fs, f_c=900 MHz) ·
**casc** 0.892 (26.8 fs, f_c=360 MHz=N1·f_ref/20).
Optimum BW: injpll 59.4 · mdll 64.3 · firfn 67.5 · dtcqnc 67.7 · ospll 111 · **adpll 123** · sspll 132.6 ·
fpec 138.8 · afpll 146.8 · **bbpll 158** · **casc 179** · conv 207.6 fs.
Paper facts (Lee & Wang 2009, Kong & Razavi 2018, Tasca/Markulić/Wu, Seol/Jang, Staszewski, Da Dalt)
stay as paper-attributed facts only; see `reference/citation-pack.md` for exact verified citations.

## Page map (links may point ONLY to these files; English page → `.html`,
Chinese page → `.zh.html`):
`index` 00 · `01-jitter-definitions` · `02-c2c-to-phase-noise` · `03-conventional-pll` ·
`04-sspll` · `05-afpll` · `06-fpec` · `07-mdll` · `08-injection-locked` ·
`09-fir-fractional-n` · `10-dtc-fractional-n` · `11-reference-oversampling` ·
`12-adpll` · `13-bbpll` · `14-cascaded` · `15-fixed-bandwidth` · `16-optimum-bandwidth` ·
`17-modern-digital-landscape` · `18-simulator` · `19-appendix`.

## Output
Write BOTH files, complete and standalone:
- `NN-name.html` — `<html lang="en">`, `<body data-page="NN">`
- `NN-name.zh.html` — `<html lang="zh-Hant">`, `<body data-page="NN" data-lang="zh">`
The Chinese twin has identical sections, tables, chart divs, byte-identical `<pre><code>`
blocks and an IDENTICAL page script (chart labels stay English); only prose is translated to
Traditional Chinese, keeping technical terms in English (jitter, lock range, pseudo-locking,
injection pulling, feedforward, ΔΣ, FIR, …).

## Quality bar
- Teaching depth: step-by-step derivations with stated assumptions, worked numeric examples
  plugging the canonical point, runnable Python/NumPy snippets (HTML-escaped) that reproduce
  the page's key quantity. Audience: first-year MS student fresh from a first PLL course.
- Every chart pulls data from `PLL.*` (no hardcoded curves) and has a `<p class="figcap">`.
- All `$…$` / `$$…$$` math uses SPEC.md symbols exactly; keep `$$` balanced.
- After writing, self-check: (a) skeleton matches CONTRACT exactly; (b) seven architectures,
  never an eighth; (c) every internal href exists in the page map; (d) re-read your page
  script for syntax and undefined-API calls (only the API listed in CONTRACT.md exists).
