# Thirteen PLL Architectures — VCO Jitter Comparison

A self-contained, bilingual (English / 繁體中文) static teaching site — **no build step, no network
needed** — that compares **thirteen** PLL architectures on one axis: how each bounds a free-running
VCO's accumulating timing jitter, captured by the master formula

    σ_PLL,VCO,arch = K_arch · σ_VCO,c2c ,   K_arch = c_arch · √(f0 / f_c,arch)

where `c = 1/√(16π) ≈ 0.141` for first-order high-pass loops and `c = ½` for the MDLL's discrete reset.
Every number on the site is computed from one engine (`js/pll-core.js`) at the canonical operating point
**f_ref = 3.6 GHz → f0 = 14.4 GHz (N = 4)**, σ_VCO,c2c = 30 fs. In the fixed-BW ranking each architecture's
`f_c,arch` is its own *latency-limited maximum stable bandwidth* (`f_c,max = (52−7)/(360·T_d)`, pages 22–23);
the optimum-BW ranking re-opens input noise and lets each loop pick its own bandwidth.

| # | key | Architecture | fixed-BW K | optimum-BW σ |
|---|-----|--------------|-----------:|-------------:|
| 1 | `conv`   | Conventional PLL | 0.618 | 207.6 fs |
| 2 | `sspll`  | SSPLL / Sub-Sampling PLL (Gao 2009) | 0.618 | 132.6 fs |
| 3 | `afpll`  | AFPLL / Analog Feedforward PLL | 0.592 | 146.8 fs |
| 4 | `fpec`   | Fast Phase-Error Correction PLL | 0.564 | 138.8 fs |
| 5 | `mdll`   | MDLL / Multiplying Delay-Locked Loop | 1.000 | 64.3 fs |
| 6 | `injpll` | Injection-Locked PLL (Lee & Wang 2009) | 1.777 | 59.4 fs |
| 7 | `firfn`  | FIR Fractional-N PLL (Kong & Razavi 2018) | 0.944 | 67.5 fs |
| 8 | `dtcqnc` | DTC Fractional-N PLL (Tasca 2011 / Markulić 2016 / Wu 2019) | 1.128 | 67.7 fs |
| 9 | `ospll`  | Reference-Oversampling PLL (Seol & Jang 2021) | 0.643 | 111.5 fs |
| 10 | `adpll` | All-Digital PLL (Staszewski 2004/2005) | 1.128 | 123.4 fs |
| 11 | `bbpll` | Bang-Bang PLL (Da Dalt 2005) | 1.156 | 158.2 fs |
| 12 | `casc`  | Cascaded / Two-Stage split-N PLL | **0.437** | 179.1 fs |
| 13 | `ilcm`  | **Calibrated ILCM** (Elkholy & Hanumolu 2015/2019; Helal & Perrott 2009) | 1.257 | **45.9 fs** |

Two rankings, two winners: the **cascaded / two-stage split-N PLL** has the lowest fixed-bandwidth `K`
(**0.437**) — here each loop's `f_c` is its *latency-limited maximum stable bandwidth*, so the loop that
samples and corrects fastest with the least delay suppresses VCO jitter best (cascading wins because it
samples at the higher intermediate rate `f_int`). The **Calibrated ILCM** wins the other metric — lowest
total jitter at each architecture's own optimum bandwidth (**≈46 fs**, the champion of all thirteen). The
fixed-BW order is `casc < fpec < afpll < conv = sspll < ospll < firfn < mdll < dtcqnc = adpll < bbpll <
ilcm < injpll`: low-latency analog feedforward (`fpec`/`afpll`) trails the cascade, plain analog
(`conv`/`sspll`/`ospll`) sits near 0.62, and the digital loops (`firfn`/`dtcqnc`/`adpll`/`bbpll`) pay a
pipeline-latency tax. Note the **fractional-N pair loses its old fixed-BW crown** (now 0.944 / 1.128,
mid-pack) because quantization cancellation buys nothing on the VCO axis once the loop is latency-limited;
their real value is phase-modulation capability and input-noise/spur cancellation (still ≈67 fs at the
optimum bandwidth).

Open `index.html` (English) or `index.zh.html` (繁體中文). Every page has a language toggle and a
light/dark theme toggle in the sidebar; every English page has a byte-for-byte Chinese twin.

## Pages (deep dives 03–15, comparisons 16–17, survey 18, simulator 19, appendix 20, limits 21–23)

- `00 index` — overview, the master formula, the headline ranking
- `01 jitter-definitions` — jitter vocabulary, timing-jitter ↔ phase bridge
- `02 c2c-to-phase-noise` — random-walk (Wiener) model, c2c jitter → 1/f² phase noise
- `03 conventional-pll` — loop-transfer derivation of `K_conv = 0.141·√(f0/f_c)` (= 0.618 at conv's 750 MHz max stable BW)
- `04 sspll` · `05 afpll` · `06 fpec` · `07 mdll` · `08 injection-locked` — analog deep dives
- `09 fir-fractional-n` · `10 dtc-fractional-n` · `11 reference-oversampling` — fractional-N / oversampling
- `12 adpll` · `13 bbpll` · `14 cascaded` · `15 ilcm` — digital, high-N, and calibrated-injection deep dives
- `16 fixed-bandwidth` — all thirteen at the same loop bandwidth (VCO noise only)
- `17 optimum-bandwidth` — input noise re-opened; each loop picks its own optimum bandwidth
- `18 modern-digital-landscape` — frontier survey: full-rate sampling and what the master formula misses
- `19 simulator` — interactive simulator (all thirteen, full injection / calibration controls, shareable URL)
- `20 appendix` — formula compendium, engine API, runnable Python/JS, references
- `21 modulation-bandwidth` — the *signal* axis: max-flat reference & divider-control 3-dB bandwidth per
  architecture (fractional-N reaches `f_ref/4`; reset/injection have no divider-modulation path), + two-point modulation
- `22 sampled-loop-limit` — the deepest limit: continuous-time vs discrete-time — why a bare half-sample loop
  bandwidth stops at `≈ f_ref/4` (the once-per-`T_ref` sampling delay), shown three ways + Gardner's 1980 criterion
- `23 latency-limit` — architecture pipeline latency on top of sampling: why each loop's *max stable bandwidth*
  `f_c,max = (52−7)/(360·T_d)` sets its fixed-BW `K`; digital latency drops the wall to `≈ f_ref/10–16`

## Layout

- `js/pll-core.js` — the single model/simulation engine (the only place equations live)
- `js/charts.js`, `js/nav.js`, `js/katex-setup.js`, `css/site.css` — shared UI
- `vendor/` — KaTeX + Plotly, vendored for offline use
- `SPEC.md` — canonical equations/numbers (single source of truth for every page)
- `CONTRACT.md` — page skeleton and authoring rules
- `reference/` — citation pack and grounding material
- `test/validate.js` — offline self-test: engine sanity, every page's inline script runs against the
  real engine, internal links resolve, display-math delimiters balanced
- `test/verify-model.js` — Monte-Carlo verification of the closed-form jitter models

## Tests

    node test/validate.js        # → ALL CHECKS PASSED (46 pages)
    node test/verify-model.js    # → RESULT: PASS

## Notes

Pure static HTML/CSS/JS — serve the folder with any static server (e.g. `python3 -m http.server`) or
open `index.html` directly. All figures are drawn live from the engine via Plotly; all math is rendered
with KaTeX. Paper-measured values are attributed to their papers; every site number is computed.
