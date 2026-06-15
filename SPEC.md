# Canonical Model Spec — Thirteen PLL Architectures Compared

> Single source of truth. Every page must use the notation, equations, numeric
> constants, and table cells defined here **verbatim**. Do not invent alternative
> symbols or numbers. All LaTeX below is the exact LaTeX the pages render with KaTeX
> (`$...$` inline, `$$...$$` display).

Author basis for the injection-locked architecture:
**Jri Lee and Huaide Wang, "Study of Subharmonically Injection-Locked PLLs," IEEE JSSC, vol. 44, no. 5, pp. 1539–1553, May 2009.**
PDF: https://cc.ee.ntu.edu.tw/~jrilee/publications/Subharmonic_PLL_J.pdf

Author basis for the FIR fractional-N architecture:
**Long Kong and Behzad Razavi, "A 2.4-GHz RF Fractional-N Synthesizer With BW = 0.25 f_REF," IEEE JSSC, vol. 53, no. 6, pp. 1707–1718, June 2018.**
PDF: https://www.seas.ucla.edu/brweb/papers/Journals/LK_BR_18.pdf

Author basis for the DTC quantization-noise-cancellation fractional-N architecture:
**D. Tasca et al., IEEE JSSC vol. 46 no. 12, 2011 (foundational DTC-QNC); N. Markulić et al., IEEE JSSC vol. 51 no. 12, 2016; W. Wu et al., IEEE JSSC vol. 54 no. 5, 2019 (75 fs).** (See `reference/citation-pack.md`.)

Author basis for the reference-oversampling architecture:
**J.-H. Seol, K. Choo, D. Blaauw, D. Sylvester, T. Jang, "Reference Oversampling PLL Achieving −256-dB FoM and −78-dBc Reference Spur," IEEE JSSC, vol. 56, no. 10, pp. 2993–3007, Oct. 2021.** (See `reference/citation-pack.md`.)

---

## 0. The thirteen architectures (canonical order & labels)

| # | Short key | Full label |
|---|-----------|------------|
| 1 | `conv`    | Conventional PLL |
| 2 | `sspll`   | SSPLL / Sub-Sampling PLL |
| 3 | `afpll`   | AFPLL / Analog Feedforward PLL |
| 4 | `fpec`    | Fast Phase-Error Correction PLL / Switched-Loop-Filter PLL |
| 5 | `mdll`    | MDLL / Multiplying Delay-Locked Loop |
| 6 | `injpll`  | Injection-Locked PLL / Subharmonically Injection-Locked PLL |
| 7 | `firfn`   | FIR-Filtered Fractional-N PLL (Kong & Razavi 2018) — `09-fir-fractional-n.html` |
| 8 | `dtcqnc`  | DTC Quantization-Noise-Cancellation Fractional-N PLL (Tasca 2011 / Markulić 2016 / Wu 2019) — `10-dtc-fractional-n.html` |
| 9 | `ospll`   | Reference-Oversampling PLL (Seol & Jang 2021) — `11-reference-oversampling.html` |
| 10 | `adpll`  | All-Digital PLL / TDC-based digital PLL (Staszewski 2004/2005) — `12-adpll.html` |
| 11 | `bbpll`  | Bang-Bang / Binary-Phase-Detector Digital PLL (Da Dalt 2005) — `13-bbpll.html` |
| 12 | `casc`   | Cascaded / Two-Stage PLL (split-N) — `14-cascaded.html` |
| 13 | `ilcm`   | Calibrated Injection-Locked Clock Multiplier (Elkholy/Hanumolu 2015/2019; Helal/Perrott 2009) — `15-ilcm.html` |

Engine `PLL.ARCHS` order = the table order above. **Note:** page navigation order puts the deep dives
03–15 (13 architectures), then comparisons 16/17, the survey 18, simulator 19, appendix 20.

The calibrated ILCM is a full engine architecture (key `ilcm`, page 15): a reference doubler widens the
injection corner to `fc=ilcmDoubler·f_L` (=2·90.7=181 MHz), so `K≈1.26` (below injpll's 1.78), and a
background frequency-tracking calibration centers `f0,free` to null the reference spur (−70 dBc). It is the
**optimum-BW champion** (≈46 fs, ahead of injpll's 59.4) — calibrated injection beats plain injection; the
injpll axis done right, NOT a re-label.
The "modern PLL landscape" survey page (`18-modern-digital-landscape.html`) covers the **full-rate /
reference-sampling PLL** (sspll-variant: shares `fc=f_BW`, `K=11.97`) as CONTEXT only — plus "what the
master formula misses" — and points to the deep dives. Charts/tables that enumerate "all architectures"
use the **thirteen** engine keys only; the full-rate-sampling variant is not an engine key.

**Architecture pairings to teach (same master-formula slot, different mechanism):** `conv`/`sspll`/`ospll`
all first-order HP with `fc=f_BW` (K identical at fixed BW; they differ only in how far they let BW rise);
`firfn`/`dtcqnc` both reach `fc≈f_REF/4` by beating ΔΣ noise — firfn **filters** it, dtcqnc **cancels** it.

Architecture 6 is grounded in Lee & Wang 2009. **Injection-locked PLL ≠ MDLL, ≠ SSPLL,
≠ a bare injection-locked oscillator.** It is injection locking *and* a PLL feedback loop
operating simultaneously (paper Fig. 3(c)).

---

## 1. Notation (use these symbols everywhere)

| Symbol | LaTeX | Meaning |
|--------|-------|---------|
| $f_{0}$, $f_{\mathrm{out}}$ | `f_{0}` | VCO / output frequency |
| $T_{\mathrm{vco}}=1/f_0$ | `T_{\mathrm{vco}}` | VCO period |
| $f_{\mathrm{ref}}$ | `f_{\mathrm{ref}}` | reference frequency |
| $N=f_{\mathrm{out}}/f_{\mathrm{ref}}$ | `N` | multiplication / subharmonic ratio |
| $f_{\mathrm{BW}}$, $\omega_{\mathrm{BW}}=2\pi f_{\mathrm{BW}}$ | `f_{\mathrm{BW}}` | PLL loop bandwidth |
| $L(s)$ | `L(s)` | PLL open-loop gain |
| $\sigma_{\mathrm{VCO,c2c}}$ | `\sigma_{\mathrm{VCO,c2c}}` | free-running VCO cycle-to-cycle jitter (RMS) |
| $\sigma_{T}=\sigma_{\mathrm{VCO,c2c}}/\sqrt2$ | `\sigma_{T}` | per-period (absolute period) jitter |
| $\sigma_{\mathrm{PLL,VCO,arch}}$ | `\sigma_{\mathrm{PLL,VCO,arch}}` | output RMS jitter due to VCO noise, architecture *arch* |
| $S_{\phi,\mathrm{VCO}}(f)$ | `S_{\phi,\mathrm{VCO}}(f)` | free-running VCO phase-noise PSD |
| $\omega_{L}$, $f_{L}=\omega_L/2\pi$ | `\omega_{L}` | injection (one-sided) lock range |
| $\omega_{\mathrm{inj}}$ | `\omega_{\mathrm{inj}}` | effective injection noise-shaping corner ($\approx\omega_L$) |
| $\alpha_{\mathrm{inj}}$ | `\alpha_{\mathrm{inj}}` | per-pulse fractional phase-correction strength, $0\le\alpha_{\mathrm{inj}}\le1$ |
| $I_{\mathrm{inj}},I_{\mathrm{osc}}$ | `I_{\mathrm{inj}}` | injection / oscillation tank currents |
| $Q$ | `Q` | tank quality factor |
| $\Delta\omega=\omega_0-N\omega_{\mathrm{inj,src}}$ | `\Delta\omega` | free-run vs injection-harmonic frequency offset |
| $\phi_{\mathrm{VCO}},\phi_{\mathrm{inj}},\phi_{\mathrm{in}}$ | — | VCO / injection-source / PLL-input phase noise |
| $\sigma_{\mathrm{inj}}$ | `\sigma_{\mathrm{inj}}` | injection-source (reference-edge) RMS jitter |
| $T_{\mathrm{cyc}}$ | `T_{\mathrm{cyc}}` | pseudo-lock cyclic period |

---

## 2. Free-running VCO: c2c jitter ↔ phase noise (Page 2 core)

White-FM (random-walk phase) model. Free-running timing jitter is a Wiener process:
the variance added per VCO cycle is $\sigma_T^2$, so the **diffusion rate** is

$$ D = \sigma_T^2\, f_0 = \tfrac12\,\sigma_{\mathrm{VCO,c2c}}^2\, f_0 . $$

One-sided timing-jitter PSD of the free-running VCO:

$$ S_{x,\mathrm{VCO}}(f) = \frac{D}{(2\pi f)^2},\qquad
   S_{\phi,\mathrm{VCO}}(f) = (2\pi f_0)^2 S_{x,\mathrm{VCO}}(f) = \frac{(2\pi f_0)^2 D}{(2\pi f)^2}. $$

So free-running phase noise has the canonical $1/f^2$ slope (−20 dB/dec), and its level is
fixed by the **single number** $\sigma_{\mathrm{VCO,c2c}}$.

---

## 3. The universal VCO-jitter result (the spine of the whole site)

A PLL/correction loop imposes a **high-pass** transfer on VCO phase with effective corner
$f_c$. For a first-order high-pass $H_{\mathrm{hp}}(f)=\dfrac{jf/f_c}{1+jf/f_c}$:

$$ \sigma_{\mathrm{PLL,VCO}}^2=\int_0^\infty |H_{\mathrm{hp}}(f)|^2\,S_{x,\mathrm{VCO}}(f)\,df
   =\frac{D}{8\pi f_c}=\frac{\sigma_{\mathrm{VCO,c2c}}^2\, f_0}{16\pi f_c}. $$

**Master formula (memorize):**

$$ \boxed{\;\sigma_{\mathrm{PLL,VCO,arch}} = K_{\mathrm{arch}}\,\sigma_{\mathrm{VCO,c2c}},
   \qquad K_{\mathrm{arch}} = c_{\mathrm{arch}}\sqrt{\dfrac{f_0}{f_{c,\mathrm{arch}}}}\;} $$

with $c_{\mathrm{arch}}=\dfrac{1}{\sqrt{16\pi}}\approx0.141$ for first-order-high-pass
architectures, and a slightly different $c$ for **discrete-correction** architectures
(MDLL hard reset, injection pulling) given below. **The architecture changes
$f_{c,\mathrm{arch}}$ (and the constant), not the $\sqrt{f_0/f_c}$ scaling.**

This is the engine. `js/pll-core.js → kArch(arch, p)` must return exactly this.

### 3.1 Per-architecture effective corner $f_{c,\mathrm{arch}}$ and constant

| arch | $f_{c,\mathrm{arch}}$ | constant $c$ | one-line reason |
|------|-----------------------|--------------|-----------------|
| `conv`  | $f_{\mathrm{BW}}$ | $1/\sqrt{16\pi}$ | VCO high-pass corner = loop BW |
| `sspll` | $f_{\mathrm{BW}}$ | $1/\sqrt{16\pi}$ | **same VCO transfer at fixed BW**; SSPLL only lowers input-referred noise |
| `afpll` | $(1+A_{\mathrm{ff}})f_{\mathrm{BW}}$ | $1/\sqrt{16\pi}$ | feedforward extends effective VCO-suppression corner by $1{+}A_{\mathrm{ff}}$ |
| `fpec`  | $(1+\beta_{\mathrm{fpec}})f_{\mathrm{BW}}$ | $1/\sqrt{16\pi}$ | switched/fast correction transiently widens effective BW |
| `mdll`  | $\approx f_{\mathrm{ref}}$ | $\frac{1}{2}$ (reset) | random walk truncated every $N$ cycles ⇒ $K_{\mathrm{mdll}}\approx\frac{1}{2}\sqrt{N\,r_{\mathrm{mux}}}$ |
| `injpll`| $\approx f_{L}$ (lock range) | $1/\sqrt{16\pi}$ | injection pulling suppresses VCO phase up to $f_L$, typically $f_L\gg f_{\mathrm{BW}}$ |
| `firfn` | $\approx f_{\mathrm{REF}}/4$ | $1/\sqrt{16\pi}$ | FIR filters the fractional-N ΔΣ noise (62 dB at $f_{\mathrm{REF}}/2$) so the loop BW reaches $\approx f_{\mathrm{REF}}/4$ — the widest of all (Kong & Razavi 2018). $K\approx0.564$ at the canonical point. Optimum-BW floor set by residual ΔΣ: $\sigma_{\Delta\Sigma}10^{-\mathrm{Rej}/20}$. "Enable wide BW" family, like SSPLL/AFPLL/FPEC but widest; targets ΔΣ noise specifically. Penalty: FIR delay-line power, XOR nonmonotonicity/folding, fractional spurs, resistor spread. |
| `dtcqnc`| $\approx f_{\mathrm{REF}}/4$ | $1/\sqrt{16\pi}$ | DTC **cancels** the ΔΣ residue in the time domain (predict the divider error, subtract it with a digital-to-time converter) instead of **filtering** it — same wide-BW slot as firfn, so $K\approx0.564$ identically. Optimum-BW floor set by DTC cancellation depth ($\approx$62 dB after gain/INL calibration) **plus DTC thermal noise**. Penalty: DTC INL → fractional spurs, DTC thermal noise, needs background gain calibration. The CANCEL-vs-FILTER counterpart of firfn (Tasca/Markulić/Wu). |
| `ospll` | $f_{\mathrm{BW}}$ | $1/\sqrt{16\pi}$ | Reference-oversampling: a sampling PD clocked off the **output** takes many phase samples per reference period, averaging input-referred noise down by the oversampling factor $G_{\mathrm{os}}$ and lifting the BW ceiling past $f_{\mathrm{ref}}/20$ toward $f_{\mathrm{ref}}/8$. **Same VCO transfer as conv/sspll at fixed BW** ($K=11.97$); the win is purely input-side, at optimum BW — strongest of the input-noise-reduction family (Seol & Jang 2021, record −256-dB FoM, −78-dBc ref spur). Penalty: sampling complexity, charge-sharing/aliasing artifacts. |
| `adpll` | $f_{\mathrm{BW}}$ | $1/\sqrt{16\pi}$ | All-digital PLL (Staszewski): PFD+CP→TDC, loop filter→digital, VCO→DCO. **Same VCO transfer as conv at fixed BW** ($K=11.97$) — topology changes, mechanism doesn't. The win is the noise-source swap (CP-current noise → TDC quantization noise, low with a fine/DTC-assisted TDC) enabling a higher optimum BW: input-side $B\to B/G_{\mathrm{ADPLL}}$ ($G_{\mathrm{ADPLL}}=8$), plus native fractional-N. Penalty: TDC quantization/resolution, DCO bang, reference spur. |
| `bbpll` | $f_{\mathrm{BW}}$ | $1/\sqrt{16\pi}$ | Bang-bang (1-bit PD, Da Dalt): the binary PD's huge small-signal gain collapses input-referred PD noise at near-zero power, allowing a higher optimum BW ($B\to B/G_{\mathrm{bb}}$, $G_{\mathrm{bb}}=3$). **Same VCO transfer as conv at fixed BW** ($K=11.97$). The gain is **nonlinear** (jitter-amplitude-dependent) — the input-side benefit holds only when input jitter is small, which the master formula does NOT capture. Penalty: limit-cycle / hunting jitter floor ($\sigma_{\mathrm{bb,hunt}}$), dither, signal-dependent dynamics. |
| `casc` | $\approx N_1 f_{\mathrm{ref}}/20$ | $1/\sqrt{16\pi}$ | Cascaded / two-stage: split the multiplication $N=N_1N_2$; the output stage references the **intermediate** frequency $f_{\mathrm{int}}=N_1 f_{\mathrm{ref}}$, so its loop BW can run to $f_{\mathrm{int}}/20$ — a $\times N_1$ wider VCO-suppression corner (360 MHz at $N_1{=}2$, $K\approx0.89$). Reference noise multiplies by $N_2$ not $N$, reducing the input term by $N^2/(N_1^2+N_2^2)$ ($=2$ at $N{=}4$, grows with $N$). Penalty: two VCOs/loops, intermediate-stage jitter floor, area/power, inter-loop coupling. |
| `ilcm` | $\approx \mathrm{doubler}\cdot f_{L}$ | $1/\sqrt{16\pi}$ | Calibrated injection-locked clock multiplier (the injpll axis, done right). A **reference doubler** injects at $2f_{\mathrm{ref}}$, doubling the effective correction rate so the lock range (and VCO-suppression corner) widens to $\approx 2f_L=181$ MHz ⇒ $K\approx1.26$, below injpll's 1.78. A **background frequency-tracking loop** centers $f_{0,\mathrm{free}}$ on $N f_{\mathrm{ref}}$ so the injected edge lands at zero phase error — nulling the reference spur ($-70$ dBc vs injpll's $-46$) that plain injection suffers when $f_{0,\mathrm{free}}$ drifts. Direct-VCO suppression like injpll, so it parks at the sweep floor at optimum BW and reaches **≈46 fs — the lowest of all thirteen** (Elkholy/Hanumolu 2015/2019). Penalty: calibration-loop complexity/dither, doubler-path noise, residual PVT. |

Defaults for the site (used in plots/tables unless the user changes them in the simulator):
`A_ff = 3`, `β_fpec = 4`, `r_mux = 1` (ideal MDLL) up to `≈1.5` (mux mismatch),
injection: `f_L` from Eq. 7 with `I_inj/I_osc = 0.5, Q = 10, N = 4` ⇒ `f_L ≈ 90.7 MHz`
(≈45·f_BW at the canonical point). `Q` and `I_inj/I_osc` are calibrated to the paper, whose
chip-A 20-GHz, N=20 design gives the measured ≈25 MHz lock range.
`firfn`: `firBWfrac = 0.25` ($f_{c}=f_{\mathrm{REF}}/4=900$ MHz at the canonical point),
`firRej = 62 dB`, `firTaps = 35`, `G_FIR = 100` (input-noise suppression for the optimum-BW model),
`σ_ΔΣ,base = 20 ps` (unfiltered ΔΣ jitter scale ⇒ FIR-suppressed floor $20\,\mathrm{ps}\cdot10^{-62/20}=15.9$ fs).
`dtcqnc`: `dtcCancel = 62 dB` (DTC cancellation depth ⇒ residual $20\,\mathrm{ps}\cdot10^{-62/20}=15.9$ fs),
`dtcThermal = 4 fs` (DTC thermal floor ⇒ total floor $\sqrt{15.9^2+4^2}=16.4$ fs), `G_DTC = 100`, same
`firBWfrac = 0.25` corner ⇒ $K=0.564$, optimum $\sigma_{\mathrm{total,min}}\approx67.7$ fs (≈ firfn 67.5 fs — they tie).
`ospll`: `osGain = 12` (oversampling input-noise reduction, vs sspll's 6), `osBWfrac = 0.125`
($f_{\mathrm{ref}}/8$ BW cap), ⇒ $K=11.97$ at fixed BW, optimum $\sigma_{\mathrm{total,min}}\approx111$ fs
at $f_{\mathrm{BW,opt}}\approx42$ MHz (best of the input-side family, but bounded by the VCO high-pass).
`adpll`: `adpllGin = 8` ⇒ $K=11.97$ fixed BW, optimum $\approx123$ fs at $\approx33$ MHz (beats sspll, digital).
`bbpll`: `bbGin = 3`, `bbHunt = 12 fs` ⇒ $K=11.97$ fixed BW, optimum $\approx158$ fs at $\approx21$ MHz.
`casc`: `cascN1 = 2` ⇒ $f_{\mathrm{int}}=7.2$ GHz, $f_c=f_{\mathrm{int}}/20=360$ MHz, $K=0.141\sqrt{40}=0.892$;
`cascGin = 2`, `cascInterJit = 40 fs` ⇒ optimum $\approx179$ fs at $\approx16$ MHz (great fixed-BW $K$ from the
raised corner, but the reference-noise win is modest at the low canonical $N=4$ and grows with $N$).
`ilcm`: `ilcmDoubler = 2` ⇒ $f_c=2f_L=181$ MHz, $K=0.141\sqrt{14.4\mathrm e9/181\mathrm e6}=1.26$ ($\sigma=37.7$ fs);
`ilcmCalSpur = -70 dBc`; direct-VCO (vcoFixed) + injection-source floor $N\sigma_{\mathrm{inj}}$ ⇒ optimum
$\sigma_{\mathrm{total,min}}\approx46$ fs at the sweep floor — **the lowest of all thirteen**, ahead of injpll's 59.4.

### 3.2 MDLL closed form (discrete reset, ideal)

Reset to a clean edge every $N$ cycles; between resets a random walk accumulates, variance
$k\sigma_T^2$ at cycle $k$. Averaging $k=1..N$:

$$ \sigma_{\mathrm{PLL,VCO,mdll}}\approx\sqrt{\tfrac{N+1}{2}}\;\sigma_T
   \approx \frac{\sqrt N}{2}\,\sigma_{\mathrm{VCO,c2c}}
   \;\Rightarrow\; K_{\mathrm{mdll}}\approx\tfrac12\sqrt N . $$

(Exact discrete average: $K_{\mathrm{mdll}}=\tfrac12\sqrt{N+1}$; the site and the engine use the
$N\gg1$ form $\tfrac12\sqrt N$. At the canonical $N=4$ the exact value is $\tfrac12\sqrt5\approx1.12$
vs $1.00$ — a ≈12 % low bias of the approximation, worth remembering at low $N$.)

So MDLL's VCO jitter **grows as $\sqrt N$** and is set by the reset rate $f_{\mathrm{ref}}=f_0/N$,
**independent of loop bandwidth**. Mux/edge-replacement mismatch multiplies this by
$\sqrt{r_{\mathrm{mux}}}$ and adds a deterministic spur (see §7).

### 3.3 Injection-locked PLL residual (discrete pulling, soft)

Sampling once per injection event (rate $f_{\mathrm{ref}}$, variance $N\sigma_T^2$ accrued
between events), injection pulls (does **not** reset) with per-event fraction
$a_{\mathrm{inj}}$. This is a first-order AR(1) process with pole $1-a_{\mathrm{inj}}$. Its
steady-state VCO-jitter variance:

$$ \sigma_{\mathrm{PLL,VCO,inj}}^2 \approx
   \frac{N\,\sigma_T^2}{\,a_{\mathrm{inj}}(2-a_{\mathrm{inj}})\,}
   \quad\Longleftrightarrow\quad
   f_{L}\approx \frac{a_{\mathrm{inj}}}{2\pi}\,f_{\mathrm{ref}}
   \quad(\text{AR-pole bandwidth at event rate}). $$

So $a_{\mathrm{inj}}=2\pi f_L/f_{\mathrm{ref}}$ ties the discrete per-pulse strength to the
physical lock range $f_L$ (Eq. 7). Thus **stronger injection ⇒ larger $a_{\mathrm{inj}}$ ⇒
wider $f_L$ ⇒ smaller VCO jitter**, approaching MDLL ($a_{\mathrm{inj}}\to1$, $\sigma\to
\sigma_T\sqrt N$) but never an ideal reset. This is the precise sense in which *"injection
pulling ≠ ideal reset."* The headline $K_{\mathrm{inj}}$ below uses the **continuous** master
formula with $f_{c}=f_L$; the AR model agrees in $\sqrt{f_0/f_L}$ scaling (O(1) constant
differs, as continuous-HP vs discrete-AR always do).

### 3.4 FIR fractional-N model (Kong & Razavi 2018)

A fractional-N loop dithers the divider between $N$ and $N{+}1$ with a ΔΣ (MASH) modulator to
realize $N+\alpha_{\mathrm{frac}}$; the dithering injects quantization noise that **peaks at
$f_{\mathrm{REF}}/2$** and passes through the loop low-pass to the output. For the integrated ΔΣ
jitter to stay negligible the bandwidth must obey $f_{\mathrm{BW}}\lesssim0.0007\,f_{\mathrm{REF}}$
(paper §I) — at the canonical point that is ≈2.5 MHz, almost exactly the canonical 2-MHz loop, while
VCO-noise suppression wants ~360× more.

The fix: a **35-tap, VCO-clocked FIR filter between the feedback divider and the phase detector**.
Re-ordering weighted summation and phase detection, each tap is an XOR PD against a delayed copy
$\phi_j$ with resistor weight $\alpha_j$:

$$ \sum_{j=0}^{34}\alpha_j\big(\phi_{\mathrm{REF}}-\phi_j\big)
   = \Big(\textstyle\sum_j\alpha_j\Big)\phi_{\mathrm{REF}} - \sum_{j=0}^{34}\alpha_j\,\phi_j . $$

Because the delay line is clocked by the VCO, VCO phase propagates through it unfiltered — the FIR
attenuates only the ΔΣ pattern (62 dB at $f_{\mathrm{REF}}/2$, Kaiser–Bessel weights), **not** the
loop, so $f_{\mathrm{BW}}$ can rise to $\approx0.25\,f_{\mathrm{REF}}$ (paper: 5.6 MHz from a
22.6-MHz reference; XOR PD + master–slave sampling filter handle the wide-loop dynamics). In the
master formula: $f_{c,\mathrm{firfn}}=f_{\mathrm{REF}}/4$, $c=1/\sqrt{16\pi}$, and the optimum-BW
total carries a residual ΔΣ floor $\sigma_{\Delta\Sigma}10^{-\mathrm{Rej}/20}$ (=15.9 fs at defaults).
Being linear (XORs + resistors), the FIR folds no noise to baseband — coefficient error only
reshapes the response; 1% resistor mismatch costs a few dB of rejection.

---

## 4. Injection lock range (paper Eqs. 6–7)

Fundamental (full-rate) injection, Adler/Razavi form:

$$ \omega_L = \frac{\omega_0}{2Q}\,
   \frac{I_{\mathrm{inj}}/I_{\mathrm{osc}}}{\sqrt{1-(I_{\mathrm{inj}}/I_{\mathrm{osc}})^2}}. \tag{6} $$

Subharmonic injection once every $N$ cycles ⇒ effective injection current $I_{\mathrm{inj}}/N$:

$$ \omega_L = \frac{\omega_0}{2Q}\,
   \frac{I_{\mathrm{inj}}/(N I_{\mathrm{osc}})}{\sqrt{1-(I_{\mathrm{inj}}/(N I_{\mathrm{osc}}))^2}}. \tag{7} $$

**Lock range shrinks as $N$ grows** (key limit on high-$N$ designs). Measured lock range is
3–5× smaller than (7) (substrate pulling, internal noise, temp drift). Paper calibration:
Q≈10; chip-A 20-GHz VCO lock range ≈25 MHz, 5-GHz VCO ≈60 MHz.

Lock condition (Adler): $|\Delta\omega| < \omega_L$.

---

## 5. Noise-shaping model (paper Eqs. 5, §II-A) — output phase noise

Within the lock range the output follows the **injection-source** profile scaled by $N$ in
phase, i.e. raised by $20\log_{10}N$ dB; **both VCO noise and PFD/CP/divider noise are
suppressed** there (paper: "noise from PFD and CP also gets suppressed by injection
locking"). Three regions (paper Fig. 4), with the good regime $f_{\mathrm{BW}}\le f_L$:

$$ S_{\phi,\mathrm{out}}(f)\approx
\begin{cases}
S_{\phi,\mathrm{inj}}(f)+20\log_{10}N & f<f_{\mathrm{BW}} \;\;\text{(Region I, flat suppressed floor)}\\[4pt]
\text{log-linear ramp from floor up to }S_{\phi,\mathrm{VCO}} & f_{\mathrm{BW}}<f<f_{L}\;\;\text{(Region II)}\\[4pt]
S_{\phi,\mathrm{VCO}}(f) & f>f_{L}\;\;\text{(Region III, free-running)}
\end{cases}\tag{5}$$

Footnote-4 physics: a phase-noise component at offset $f_m$ is a phase wander at rate $f_m$;
for $f_m>f_L$ injection has no time to correct it ⇒ VCO noise re-emerges above $f_L$.
**Effective VCO-noise corner is $\max(f_{\mathrm{BW}},f_L)=f_L$** in a good design — this is
why injection beats raising the loop BW: it widens the VCO-suppression corner **without**
admitting more PFD/CP noise and **without** the $f_{\mathrm{BW}}<f_{\mathrm{ref}}/20$ stability
limit. Bad regime $f_L<f_{\mathrm{BW}}$ (Fig. 3(d)): degenerates to an ordinary PLL.

---

## 6. Adler / injection-pulling phase model (Page-8 derivation + simulator)

Continuous phase of VCO relative to the injected (sub)harmonic:

$$ \frac{d\theta}{dt} = \Delta\omega - \omega_L\sin\theta + n_\phi(t). \tag{A1} $$

Lock requires a fixed point $\sin\theta_0=\Delta\omega/\omega_L$, i.e. $|\Delta\omega|<\omega_L$.
Small-signal about $\theta_0$:

$$ \frac{d\tilde\theta}{dt}\approx -\omega_L\cos\theta_0\,\tilde\theta + n_\phi(t)
   \;\Rightarrow\; \text{restoring corner }\omega_{\mathrm{inj}}=\omega_L\cos\theta_0. \tag{A2} $$

So injection acts as an **extra restoring force** on VCO phase. The VCO-noise transfer is a
high-pass:

$$ H_{\mathrm{VCO,inj}}(s)\approx \frac{s}{s+\omega_{\mathrm{inj}}},\qquad
   \omega_{\mathrm{inj}}=\omega_L\cos\theta_0 . \tag{A3} $$

$\omega_{\mathrm{inj}}$ is **not** the loop BW: it is set by injection strength, pulse shape,
tank $Q$, phase alignment $\theta_0$, and the subharmonic ratio (via Eq. 7).

**Max tolerable static phase error (paper Eq. 8):** the tank shifts resonance to absorb a
finite reference/injection phase offset; the largest sustainable offset is

$$ |\phi_{\max}| = \tan^{-1}\!\Big(\frac{I_{\mathrm{inj}}/N}{I_{\mathrm{osc}}}\Big)\;\text{-class bound}
   \;\;\Big(\text{paper: }\approx\pm105^\circ\text{ tolerable region}\Big). \tag{8} $$

If the required $\phi$ exceeds $\phi_{\max}$ (fully destructive, $\phi=180^\circ$) ⇒
**pseudo-locking**.

**Discrete equivalent (simulator).** Sampling Eq. (A1) once per injection (every $N$ cycles)
gives the timing recursion used for the random-walk sims:

$$ x_{k+1}=x_k+\eta_k-\alpha_{\mathrm{inj}}\sin\!\Big(\frac{2\pi x_k}{T_{\mathrm{vco}}}\Big),
   \qquad \eta_k\sim\mathcal N(0,N\sigma_T^2). \tag{A4} $$

Linearized ($x\ll T_{\mathrm{vco}}$): $x_{k+1}=(1-\alpha_{\mathrm{inj}}')x_k+\eta_k$ with
$\alpha_{\mathrm{inj}}'=2\pi\alpha_{\mathrm{inj}}/T_{\mathrm{vco}}$, recovering §3.3.

---

## 7. Combined PLL + injection model & residual transfer

Output phase decomposes into three uncorrelated sources:

$$ \boxed{\;\phi_{\mathrm{out}} = H_{\mathrm{res,injPLL}}(s)\,\phi_{\mathrm{VCO}}
   + H_{\mathrm{ref,inj}}(s)\,\phi_{\mathrm{inj}}
   + H_{\mathrm{in}}(s)\,\phi_{\mathrm{in}}\;} $$

with
$$ H_{\mathrm{res,injPLL}}(s)\approx H_{\mathrm{PLL,VCO}}(s)\,H_{\mathrm{VCO,inj}}(s)
   =\frac{1}{1+L(s)}\cdot\frac{s}{s+\omega_{\mathrm{inj}}}
   \xrightarrow{\;\omega_{\mathrm{inj}}\gg\omega_{\mathrm{BW}}\;}\frac{s}{s+\omega_{\mathrm{inj}}},$$
$$ H_{\mathrm{ref,inj}}(s)\approx N\cdot\frac{\omega_{\mathrm{inj}}}{s+\omega_{\mathrm{inj}}}
   \quad(\text{injection-source noise, }\times N\text{, low-pass}),$$
$$ H_{\mathrm{in}}(s)\approx N\cdot\frac{L(s)}{1+L(s)}
   \quad(\text{PFD/CP/divider/ref noise, low-pass; also suppressed inside }f_L).$$

The two corrections are **cascaded/multiplicative in the VCO path** (the dominant pole wins:
$\max(\omega_{\mathrm{BW}},\omega_{\mathrm{inj}})$), not additive. Output VCO-jitter variance:

$$ \sigma_{\mathrm{PLL,VCO,inj}}^2=\frac{1}{(2\pi f_{\mathrm{out}})^2}
   \int_0^\infty |H_{\mathrm{res,injPLL}}(f)|^2 S_{\phi,\mathrm{VCO}}(f)\,df
   \;\Rightarrow\; \sigma_{\mathrm{PLL,VCO,inj}}=K_{\mathrm{inj}}\,\sigma_{\mathrm{VCO,c2c}}, $$

$$ K_{\mathrm{inj}}=\frac{1}{\sqrt{16\pi}}\sqrt{\frac{f_0}{f_L}},\qquad
   f_L=\frac{\alpha_{\mathrm{inj}}}{2\pi}\,f_{\mathrm{ref}}\;\;(\text{the §3.3 AR-pole mapping}). $$

(Equivalent-corner bookkeeping: forcing the continuous master formula to reproduce the **exact**
AR(1) variance defines $f_{c,\mathrm{AR}}=\dfrac{\alpha_{\mathrm{inj}}(2-\alpha_{\mathrm{inj}})}{8\pi}f_{\mathrm{ref}}
= f_L\cdot\dfrac{2-\alpha_{\mathrm{inj}}}{4}$, slightly below $f_L$ — which is precisely the
documented $2/\sqrt{2-\alpha_{\mathrm{inj}}}$ O(1) gap of §3.3 between the continuous
$K_{\mathrm{inj}}$ above and the discrete AR model. Earlier revisions wrote
$f_L=\tfrac12\alpha(2-\alpha)f_{\mathrm{ref}}$ here; that normalization is inconsistent with §3.3
by $\sim2\pi$ and must not be used.)

$K_{\mathrm{inj}}$ depends on: PLL bandwidth, injection lock range $f_L$, injection strength
$\alpha_{\mathrm{inj}}$, injection update rate $f_{\mathrm{ref}}$, subharmonic ratio $N$
(through Eq. 7 and the floor), pulse width, phase error $\theta_0$ (through
$\omega_{\mathrm{inj}}=\omega_L\cos\theta_0$), injection-source jitter $\sigma_{\mathrm{inj}}$
(through the floor), PVT offset $\Delta\omega$, and the pseudo-locking condition.
**Unlike $K_{\mathrm{conv}}$ it is NOT a pure geometric constant** — it is floored from below
by injection-source noise and destroyed by $|\Delta\omega|>\omega_L$.

---

## 8. Spurs & deterministic jitter (paper §II-E, V)

- **Reference / injection spur** at $f_{\mathrm{ref}}$ offset: paper −46 dBc (chip A, 1-GHz
  offset), −55 dBc (chip B, 2.5-GHz offset). Out-of-band ⇒ negligible for integrated jitter
  in single-frequency wireline, but real for spur-limited specs.
- **Pseudo-locking tones** spaced $1/T_{\mathrm{cyc}}$ (paper Eq. 9): time for the loop cap to charge/
  discharge across the lock-range control-voltage swing $\Delta V_{\mathrm{ctrl}}=2f_L/K_{\mathrm{VCO}}$:
  $$ T_{\mathrm{cyc}}\approx \frac{2\,C_p\,\Delta V_{\mathrm{ctrl}}}{I_{\mathrm{eff}}}
     = \frac{4\,C_p\,f_L}{K_{\mathrm{VCO}}\,I_{\mathrm{eff}}}, $$
  measured ≈1.8 MHz spacing ($T_{\mathrm{cyc}}\approx0.55\,\mu$s, paper chip A with $f_L=25$ MHz),
  $I_{\mathrm{eff}}\approx$ 20–40% of peak. At the site canonical point ($f_L=90.7$ MHz, same loop
  constants) the same formula gives $T_{\mathrm{cyc}}\approx2.0\,\mu$s ⇒ ≈0.50 MHz spacing.
  (This $\Delta V$ form is what `spurModel()` implements and what Pages 8 &amp; 20 render.)
- **Deterministic jitter** from pulse-width / timing skew / amplitude mismatch and (in MDLL)
  edge-replacement mismatch. Inject on **rising edges only** to avoid duty-cycle-distortion DJ
  (paper §III-B). Finite pulse width (≈half VCO period, 25 ps for 20 GHz) and timing skew set
  $\theta_0\ne0$, reducing $\omega_{\mathrm{inj}}=\omega_L\cos\theta_0$.
- **Injection-path noise does enter the output**: inside $f_L$ the floor is
  $S_{\phi,\mathrm{inj}}+20\log_{10}N$, so the injection/reference source must be clean — it
  becomes the noise floor.

---

## 9. Fixed-bandwidth comparison table (Page 16) — VCO noise only, same $f_{\mathrm{BW}}$

Ratios relative to conventional, using §3 defaults ($A_{ff}{=}3$, $\beta_{fpec}{=}4$,
`f_L = 90.7 MHz` (Eq. 7), `firfn f_c = f_REF/4 = 900 MHz`, MDLL `f_ref` with the example below). Numbers below assume the **example
operating point** `f_0=14.4 GHz, f_ref=3.6 GHz (N=4), f_BW=2 MHz, σ_c2c=`(arbitrary unit 1).
$K_{\mathrm{conv}}=\frac{1}{\sqrt{16\pi}}\sqrt{f_0/f_{\mathrm{BW}}}=0.141\sqrt{14.4\mathrm e9/2\mathrm e6}=11.97$.

| Architecture | VCO noise transfer (corner) | $K_{\mathrm{arch}}=\sigma_{\mathrm{PLL,VCO}}/\sigma_{\mathrm{VCO,c2c}}$ | rel. to conv | Main VCO-noise suppression mechanism | Main penalty |
|---|---|---|---|---|---|
| Conventional | HP, corner $f_{\mathrm{BW}}$ | $0.141\sqrt{f_0/f_{\mathrm{BW}}}$ ≈ **11.97** | 1.00 | loop feedback up to $f_{\mathrm{BW}}$ | VCO noise dominates at high $f_0$; BW capped by stability & input noise |
| SSPLL | HP, corner $f_{\mathrm{BW}}$ (same) | ≈ **11.97** | 1.00 | none on VCO at fixed BW — only lowers input-referred PD/CP noise | sampling/aliasing spur; needs pulser; no VCO-transfer change at fixed BW |
| AFPLL | HP, corner $(1{+}A_{ff})f_{\mathrm{BW}}$ | $0.141\sqrt{f_0/(4f_{\mathrm{BW}})}$ ≈ **5.98** | 0.50 | feedforward cancels/extends VCO suppression corner | matching of feedforward path; added analog complexity |
| Fast Phase-Error Corr. | HP, corner $(1{+}\beta)f_{\mathrm{BW}}$ | $0.141\sqrt{f_0/(5f_{\mathrm{BW}})}$ ≈ **5.35** | 0.45 | fast/switched correction transiently widens BW | correction transient; switched-filter artifact/glitch |
| MDLL | reset every $N$ cyc, corner $\approx f_{\mathrm{ref}}$ | $\tfrac12\sqrt{N\,r_{\mathrm{mux}}}$ = **1.00** (N=4) | 0.084 | truncates accumulated random walk every reset | mux mismatch, edge-replacement spur, reset-timing DJ |
| **Injection-Locked PLL** | HP, corner $\approx f_L$ (set by injection, $\gg f_{\mathrm{BW}}$) | $0.141\sqrt{f_0/f_L}$ ≈ **1.78** ($f_L{=}90.7$ MHz) | 0.148 | **injection pulling / subharmonic locking directly suppresses VCO phase trajectory up to $f_L$** | **lock range, PVT sensitivity, pseudo-locking, injection spur, injection-source noise** |
| **FIR Fractional-N PLL** | HP, corner $\approx f_{\mathrm{REF}}/4$ (FIR removes ΔΣ BW cap) | $0.141\sqrt{f_0/(f_{\mathrm{REF}}/4)}$ = $0.141\sqrt{16}$ ≈ **0.564** | 0.047 | **FIR-filters the fractional-N ΔΣ noise so the loop BW reaches the widest of all** | FIR delay-line power, XOR nonmonotonicity/folding, fractional spurs, resistor spread |
| **DTC Fractional-N PLL** | HP, corner $\approx f_{\mathrm{REF}}/4$ (DTC removes ΔΣ BW cap) | $0.141\sqrt{16}$ ≈ **0.564** | 0.047 | **DTC cancels the ΔΣ residue in time so the loop BW reaches $f_{\mathrm{REF}}/4$ — ties firfn** | DTC INL → fractional spurs, DTC thermal noise, background gain calibration needed |
| Reference-Oversampling PLL | HP, corner $f_{\mathrm{BW}}$ (same as conv) | ≈ **11.97** | 1.00 | none on VCO at fixed BW — oversampling only lowers input-referred noise (strongest of that family) | sampling/charge-sharing complexity; aliasing; benefit shows only at optimum BW |
| All-Digital PLL | HP, corner $f_{\mathrm{BW}}$ (same as conv) | ≈ **11.97** | 1.00 | none on VCO at fixed BW — digital TDC/DCO; the noise-source swap (CP→TDC quant.) is an input-side / optimum-BW win | TDC quantization/resolution; DCO bang; reference spur |
| Bang-Bang PLL | HP, corner $f_{\mathrm{BW}}$ (same as conv) | ≈ **11.97** | 1.00 | none on VCO at fixed BW — 1-bit-PD high gain is an input-side win, but NONLINEAR (jitter-dependent) | limit-cycle / hunting jitter; signal-dependent gain |
| **Cascaded PLL** | HP, corner $\approx f_{\mathrm{int}}/20 = N_1 f_{\mathrm{ref}}/20$ | $0.141\sqrt{f_0/(N_1 f_{\mathrm{ref}}/20)}$ ≈ **0.892** ($N_1{=}2$) | 0.075 | **split-N: output stage references $f_{\mathrm{int}}$, so its loop BW (and VCO-suppression corner) runs $\times N_1$ wider** | two VCOs/loops, intermediate-stage jitter, area/power, inter-loop coupling |
| **Calibrated ILCM** | HP, corner $\approx 2f_L$ (doubler-widened injection) | $0.141\sqrt{f_0/(2f_L)}$ ≈ **1.26** ($f_L{=}90.7$ MHz) | 0.105 | **doubler doubles the injection rate → ~2× lock range; calibration centers $f_{0,\mathrm{free}}$ to null the spur** | calibration-loop complexity/dither, doubler-path noise, residual PVT |

(injpll number uses $f_L=90.7$ MHz from Eq. 7 at the canonical point `Q=10, I_inj/I_osc=0.5, N=4`;
note $f_L\propto1/N$ from Eq. 7, so single-step high-$N$ shrinks it — the low canonical $N=4$ is
exactly the regime the paper recommends: it cascades to keep per-stage $N$ small, and its chip-A
20-GHz, N=20 design measures $f_L\approx25$ MHz.)
**firfn caveat:** $K=0.564$ rides on the canonical $f_{\mathrm{REF}}=3.6$ GHz ⇒ $f_{\mathrm{REF}}/4=900$ MHz,
an extreme extrapolation of the paper's demonstrated $0.25\,f_{\mathrm{REF}}$ scaling (its native point is
2.4 GHz out / 22.6-MHz ref ⇒ BW ≈ 5.6 MHz and $K\approx2.9$). The honest claim is that FIR filtering
*unlocks* a bandwidth equal to a fixed fraction of $f_{\mathrm{REF}}$ that ΔΣ noise normally forbids
(the no-FIR ΔΣ cap is $\approx0.0007f_{\mathrm{REF}}=2.5$ MHz at the canonical point — almost exactly the
canonical 2-MHz loop); its standing in this table rises and falls with $f_{\mathrm{REF}}$. **dtcqnc shares
this same $f_{\mathrm{REF}}$-dependence** (same $f_{\mathrm{REF}}/4$ corner). **ospll**, like sspll, is a
fixed-BW tie with conv ($K=11.97$) — its record-class silicon FoM comes entirely from the optimum-BW axis.
**adpll/bbpll** sit in the conv input-side family ($K=11.97$ at fixed BW; their wins are digital/nonlinear
and show only at optimum BW). **casc** is third-lowest: the split-N raised corner gives $K=0.892$, between the
fractional-N pair and the MDLL.
Ranking (best→worst VCO suppression at fixed BW, canonical point):
**FIR-FracN ≈ DTC-FracN < Cascaded < MDLL < ILCM < InjPLL ≪ FPEC ≲ AFPLL ≪ SSPLL ≈ OSPLL ≈ ADPLL ≈ BangBang ≈ Conventional.**
(ILCM's $K=1.26$ sits between MDLL 1.00 and InjPLL 1.78 at fixed BW — but at OPTIMUM BW it is the champion, see §10.)

---

## 10. Optimum-bandwidth comparison (Page 17) — with input noise

Total output jitter (uncorrelated sum):
$$ \sigma_{\mathrm{total}}^2 = \sigma_{\mathrm{PLL,VCO}}^2(f_{\mathrm{BW}})
   + \sigma_{\mathrm{in}}^2(f_{\mathrm{BW}}) + \sigma_{\mathrm{floor}}^2 . $$
VCO term **decreases** with $f_{\mathrm{BW}}$ ($\propto f_{\mathrm{BW}}^{-1/2}$), input term
**increases** ($\sigma_{\mathrm{in}}\propto\sqrt{f_{\mathrm{BW}}}$, low-pass admits more
PFD/CP/ref/divider noise). Minimizing:

$$ f_{\mathrm{BW,opt}}\ \text{at}\ \frac{d\sigma_{\mathrm{total}}^2}{df_{\mathrm{BW}}}=0
   \;\Rightarrow\; \sigma_{\mathrm{total,min}}=F_{\mathrm{arch}}
   (\sigma_{\mathrm{VCO,c2c}},\sigma_{\mathrm{in}},f_{\mathrm{out}},f_{\mathrm{ref}},N). $$

Generic conventional form (geometric-mean type): with
$\sigma_{\mathrm{VCO}}^2=A/f_{\mathrm{BW}}$, $\sigma_{\mathrm{in}}^2=B f_{\mathrm{BW}}$,
$f_{\mathrm{BW,opt}}=\sqrt{A/B}$ and $\sigma_{\mathrm{total,min}}=\sqrt{2}\,(AB)^{1/4}
\propto (\sigma_{\mathrm{VCO,c2c}}\,\sigma_{\mathrm{in}})^{1/2}$.

| Architecture | What it changes | $F_{\mathrm{arch}}$ form | direct VCO-sensitivity reduction? |
|---|---|---|---|
| Conventional | baseline | $\sqrt2(AB)^{1/4}\sim(\sigma_{\mathrm{VCO}}\sigma_{\mathrm{in}})^{1/2}$ | no |
| SSPLL | $\sigma_{\mathrm{in}}\!\to\!\sigma_{\mathrm{in}}/G_{ss}$ ⇒ higher $f_{\mathrm{BW,opt}}$ | $\sqrt2(AB/G_{ss})^{1/4}$ | **no** — lowers input noise, lets BW rise |
| AFPLL | $A\!\to\!A/(1{+}A_{ff})$ (and/or $\sigma_{\mathrm{in}}$) | $\sqrt2(AB/(1{+}A_{ff}))^{1/4}$ | partial — extends VCO corner |
| FPEC | $A\!\to\!A/(1{+}\beta)$ | $\sqrt2(AB/(1{+}\beta))^{1/4}$ | partial |
| MDLL | VCO term fixed $\approx\frac{\sqrt N}{2}\sigma_{c2c}$, BW only tracks freq | $\sqrt{(\tfrac{\sqrt N}{2}\sigma_{c2c})^2+\sigma_{\mathrm{ref}}^2+\sigma_{\mathrm{mux}}^2}$ | **yes** (reset), but $\sqrt N$ floor + DJ |
| **InjPLL** | VCO corner $\to f_L$ (injection), input suppressed inside $f_L$ | $F_{\mathrm{injPLL}}(\sigma_{c2c},\sigma_{\mathrm{in}},\sigma_{\mathrm{inj}},f_{\mathrm{out}},f_{\mathrm{ref}},N,\omega_{\mathrm{inj}},\Delta\omega)$ | **yes** — directly, up to $f_L$ |
| **firfn** | VCO corner $\to f_{\mathrm{REF}}/4$ (FIR removes ΔΣ BW cap), $B\!\to\!B/G_{\mathrm{FIR}}$ | $\sqrt{A/f_{\mathrm{BW}}+(B/G_{\mathrm{FIR}})f_{\mathrm{BW}}+(\sigma_{\Delta\Sigma}10^{-\mathrm{Rej}/20})^2}$, min at $\sqrt{G_{\mathrm{FIR}}A/B}\approx120$ MHz ($\approx f_{\mathrm{REF}}/30$ canonical; engine grid 116 MHz, $\sigma_{\mathrm{total,min}}\approx67.5$ fs) | **yes** — enables the widest BW |
| **dtcqnc** | same as firfn ($f_{\mathrm{REF}}/4$ corner, $B\!\to\!B/G_{\mathrm{DTC}}$) but floor is DTC-cancellation + thermal | $\sqrt{A/f_{\mathrm{BW}}+(B/G_{\mathrm{DTC}})f_{\mathrm{BW}}+(\sigma_{\Delta\Sigma}10^{-\mathrm{Cancel}/20})^2+\sigma_{\mathrm{DTC,th}}^2}$, min $\approx120$ MHz, $\sigma_{\mathrm{total,min}}\approx67.7$ fs (**ties firfn**) | **yes** — enables the widest BW (cancel, not filter) |
| Reference-Oversampling | $\sigma_{\mathrm{in}}\!\to\!\sigma_{\mathrm{in}}/\sqrt{G_{\mathrm{os}}}$ ⇒ higher $f_{\mathrm{BW,opt}}$, raised BW cap $f_{\mathrm{ref}}/8$ | $\sqrt2(AB/G_{\mathrm{os}})^{1/4}$, $\sigma_{\mathrm{total,min}}\approx111$ fs at $f_{\mathrm{BW,opt}}\approx42$ MHz | **no** — strongest input-side reduction, but VCO transfer unchanged |
| All-Digital | $\sigma_{\mathrm{in}}\!\to\!\sigma_{\mathrm{in}}/\sqrt{G_{\mathrm{ADPLL}}}$ (fine/DTC-assisted TDC) | $\sqrt2(AB/G_{\mathrm{ADPLL}})^{1/4}$, $\approx123$ fs at $\approx33$ MHz (beats sspll) | **no** — digital input-side reduction |
| Bang-Bang | $\sigma_{\mathrm{in}}\!\to\!\sigma_{\mathrm{in}}/\sqrt{G_{\mathrm{bb}}}$ (nonlinear 1-bit gain) + hunting floor | $\sqrt{(\sqrt2(AB/G_{\mathrm{bb}})^{1/4})^2+\sigma_{\mathrm{bb,hunt}}^2}\approx158$ fs at $\approx21$ MHz | **no** — input-side, but gain is jitter-dependent |
| **Cascaded** | VCO corner $\to f_{\mathrm{int}}/20$ (split-N) **and** $B\!\to\!B/G_{\mathrm{casc}}$ (ref noise $\times N_2$ not $\times N$) + intermediate floor | $\sqrt{A/f_{\mathrm{BW}}+(B/G_{\mathrm{casc}})f_{\mathrm{BW}}+\sigma_{\mathrm{int}}^2}$, $\approx179$ fs at $\approx16$ MHz (modest at $N{=}4$, improves with $N$) | **yes** — raises the VCO corner via the higher intermediate reference |
| **Calibrated ILCM** | VCO corner $\to 2f_L$ (doubler-widened injection), input suppressed inside $f_L$, direct-VCO (BW-independent) | $\sqrt{(K_{\mathrm{ilcm}}\sigma_{c2c})^2+(N\sigma_{\mathrm{inj}})^2+\sigma_{\mathrm{in}}^2|_{\text{floor}}}\approx\mathbf{46}$ fs — **the lowest of all thirteen** | **yes** — directly, up to $2f_L$ |

**InjPLL special point:** $f_{\mathrm{BW,opt}}\ne$ optimum injection strength. Two knobs:
$f_{\mathrm{BW,opt}}$ (frequency tracking / LF phase correction) **and** $\omega_{\mathrm{inj,opt}}$
or $\alpha_{\mathrm{inj,opt}}$ (VCO phase-noise suppression). Cannot collapse to $K\sigma_{c2c}$:
floored by $N\sigma_{\mathrm{inj}}$, the injection spur, and PVT offset $\Delta\omega$ (pseudo-lock).

$$ \boxed{\;\sigma_{\mathrm{total,min,injPLL}} = F_{\mathrm{injPLL}}
   (\sigma_{\mathrm{VCO,c2c}},\sigma_{\mathrm{in}},\sigma_{\mathrm{inj}},
    f_{\mathrm{out}},f_{\mathrm{ref}},N,\omega_{\mathrm{inj}},\Delta\omega)\;}$$
$$ \approx \sqrt{\;\underbrace{K_{\mathrm{inj}}^2\sigma_{\mathrm{VCO,c2c}}^2}_{\text{residual VCO}}
   +\underbrace{N^2\sigma_{\mathrm{inj}}^2}_{\text{injection-source floor}}
   +\underbrace{\sigma_{\mathrm{in}}^2\!\big|_{f_L\text{-suppressed}}}_{\text{input residual}}
   +\underbrace{\sigma_{\mathrm{spur}}^2}_{\text{inj/pseudo-lock spur}}\;},\quad
   \text{valid only if } |\Delta\omega|<\omega_L. $$

---

## 11. The thirteen final-answer cards (Page 16/17/20) — required for every architecture

For each arch answer: (1) $K_{\mathrm{arch}}$ at fixed BW; (2) $F_{\mathrm{arch}}$ form at optimum
BW; (3) direct VCO-sensitivity reduction vs only input-noise reduction; (4) main penalty;
(5) best scenario. Canonical answers:

- **Conventional** — $K=0.141\sqrt{f_0/f_{\mathrm{BW}}}$; $F=\sqrt2(AB)^{1/4}$; neither (baseline);
  penalty: VCO dominates at high $f_0$; best: low $f_0$ / moderate $N$, no special noise source dominates.
- **SSPLL** — $K=0.141\sqrt{f_0/f_{\mathrm{BW}}}$ (same as conv at fixed BW); $F=\sqrt2(AB/G_{ss})^{1/4}$;
  **input-side reduction only** (lets BW rise); penalty: sampling/aliasing/reference spur; best: **PD/CP-noise-dominant**, ring-VCO PLL, moderate $N$.
- **AFPLL** — $K=0.141\sqrt{f_0/((1{+}A_{ff})f_{\mathrm{BW}})}$; $F=\sqrt2(AB/(1{+}A_{ff}))^{1/4}$;
  partial direct + input; penalty: feedforward matching; best: **reference/PD-noise-dominant**, push BW without instability.
- **FPEC / switched-loop-filter** — $K=0.141\sqrt{f_0/((1{+}\beta)f_{\mathrm{BW}})}$;
  $F=\sqrt2(AB/(1{+}\beta))^{1/4}$; partial direct; penalty: correction transient / switch artifact;
  best: **fast settling + low jitter**, fractional-N spur via fast correction.
- **MDLL** — $K=\frac12\sqrt N$; $F=\sqrt{(\frac{\sqrt N}{2}\sigma_{c2c})^2+\sigma_{\mathrm{ref}}^2+\sigma_{\mathrm{mux}}^2}$;
  **direct VCO reduction (reset)**; penalty: mux mismatch / edge-replacement spur / reset DJ; best: **ring-VCO clock
  multiplication, low–moderate $N$, clean periodic edge available**.
- **InjPLL** — $K_{\mathrm{inj}}=0.141\sqrt{f_0/f_L}$ (with $f_L=\frac{\alpha_{\mathrm{inj}}}{2\pi}f_{\mathrm{ref}}$, the §3.3 mapping; exact-AR equivalent corner $f_L(2-\alpha_{\mathrm{inj}})/4$);
  $F=F_{\mathrm{injPLL}}(\dots,\sigma_{\mathrm{inj}},\omega_{\mathrm{inj}},\Delta\omega)$ (cannot reduce to $K\sigma_{c2c}$);
  **direct VCO reduction (injection pulling)**; penalty: lock range, PVT, pseudo-locking, injection spur, injection-source noise;
  best: **VCO-noise-dominant high-frequency (LC) clock with a clean subrate reference to inject, small/known $\Delta\omega$, CDR**.
  (Second-best at optimum BW, 59.4 fs — its **calibrated** variant, the ILCM, is the champion.)
- **FIR Fractional-N (firfn)** — $K=0.141\sqrt{f_0/(f_{\mathrm{REF}}/4)}\approx0.564$ at canonical ($\approx2.9$ at the paper's
  native 2.4-GHz/22.6-MHz point — $K$ rides on $f_{\mathrm{REF}}$);
  $F=\sqrt{A/f_{\mathrm{BW}}+(B/G_{\mathrm{FIR}})f_{\mathrm{BW}}+(\sigma_{\Delta\Sigma}10^{-\mathrm{Rej}/20})^2}$, min near $f_{\mathrm{BW}}\approx f_{\mathrm{REF}}/30$ canonical;
  **direct VCO reduction by enabling the widest BW** (FIR removes the ΔΣ cap); penalty: FIR delay-line power, XOR
  nonmonotonicity/folding, fractional spurs, resistor spread; best: **fractional-N RF synthesis with a ring VCO,
  ΔΣ-noise (not reference) limited; clean all-digital, matching-tolerant fix** — one of the two fractional-N
  architectures that can hit a non-integer ratio (e.g. 3.6 GHz × 3.689 = 13.28 GHz) in a single loop.
- **DTC Fractional-N (dtcqnc)** — $K=0.141\sqrt{f_0/(f_{\mathrm{REF}}/4)}\approx0.564$ (ties firfn at fixed BW);
  $F=\sqrt{A/f_{\mathrm{BW}}+(B/G_{\mathrm{DTC}})f_{\mathrm{BW}}+(\sigma_{\Delta\Sigma}10^{-\mathrm{Cancel}/20})^2+\sigma_{\mathrm{DTC,th}}^2}\approx67.7$ fs;
  **direct VCO reduction by enabling the widest BW**, but the ΔΣ noise is **cancelled** (DTC predicts and subtracts the
  divider error in time) rather than **filtered**; penalty: DTC INL → fractional spurs, DTC thermal noise, background
  gain/INL calibration; best: **record-class fractional-N RF synthesis** (Wu 2019: 75 fs, −249.7 dB FoM); the CANCEL
  counterpart to firfn's FILTER — the other single-loop non-integer-ratio architecture.
- **Reference-Oversampling (ospll)** — $K=0.141\sqrt{f_0/f_{\mathrm{BW}}}\approx11.97$ (ties conv/sspll at fixed BW);
  $F=\sqrt2(AB/G_{\mathrm{os}})^{1/4}\approx111$ fs at $f_{\mathrm{BW,opt}}\approx42$ MHz;
  **input-side reduction only** (oversample the PD off the output → average input noise by $G_{\mathrm{os}}$, lift the
  BW ceiling toward $f_{\mathrm{ref}}/8$); penalty: sampling/charge-sharing complexity, aliasing; best:
  **input-noise-dominant designs wanting the widest stable BW** (Seol & Jang 2021: record −256 dB FoM, −78 dBc ref spur).
  The strongest member of the conv/sspll input-side family — but still bounded by the VCO high-pass, so the direct-VCO
  architectures (ilcm/injpll/mdll/firfn/dtcqnc) beat it at optimum BW.
- **All-Digital PLL (adpll)** — $K=0.141\sqrt{f_0/f_{\mathrm{BW}}}\approx11.97$ (ties conv at fixed BW — topology is
  all-digital, mechanism on the VCO axis is conventional); $F=\sqrt2(AB/G_{\mathrm{ADPLL}})^{1/4}\approx123$ fs;
  **input-side reduction only** — the CP→TDC-quantization noise swap, made low by a fine/DTC-assisted TDC, lets the BW
  rise (beats sspll); penalty: TDC quantization/resolution, DCO bang, reference spur; best: **digital, reconfigurable,
  PVT-robust, fractional-N-native synthesis** (Staszewski 2004/2005); the gateway to the digital DTC fractional-N (Page 10).
- **Bang-Bang PLL (bbpll)** — $K\approx11.97$ (ties conv at fixed BW); $F=\sqrt{(\sqrt2(AB/G_{\mathrm{bb}})^{1/4})^2+\sigma_{\mathrm{bb,hunt}}^2}\approx158$ fs;
  **input-side reduction only**, and the 1-bit-PD gain is **nonlinear** (jitter-amplitude-dependent) — the benefit holds
  only at small input jitter, which the master formula cannot see; penalty: limit-cycle/hunting jitter, signal-dependent
  dynamics; best: **low-power digital clocking / CDR** (Da Dalt 2005), where the 1-bit PD costs almost nothing.
- **Cascaded / Two-Stage (casc)** — $K=0.141\sqrt{f_0/(N_1 f_{\mathrm{ref}}/20)}\approx0.892$ ($N_1{=}2$) — third-lowest
  fixed-BW $K$, because the output stage references $f_{\mathrm{int}}=N_1 f_{\mathrm{ref}}$ so its corner runs $\times N_1$
  wider; $F=\sqrt{A/f_{\mathrm{BW}}+(B/G_{\mathrm{casc}})f_{\mathrm{BW}}+\sigma_{\mathrm{int}}^2}\approx179$ fs (the reference-noise
  win $N^2/(N_1^2{+}N_2^2)$ is only $2\times$ at the canonical $N{=}4$ and grows with $N$); **direct VCO reduction** by
  raising the corner via the higher intermediate reference; penalty: two VCOs/loops, intermediate-stage jitter, area/power,
  inter-loop coupling; best: **high-$N$ synthesis** where single-step reference-noise $\times N^2$ dominates — split it.
- **Calibrated ILCM (ilcm)** — $K=0.141\sqrt{f_0/(2f_L)}\approx1.26$ (between MDLL 1.00 and InjPLL 1.78 at fixed BW, on
  the doubler-widened injection corner $f_c=2f_L=181$ MHz); **direct VCO reduction (calibrated injection)** — it parks at
  the sweep floor, so $\sigma_{\mathrm{total,min}}\approx\mathbf{46}$ fs, **the LOWEST of all thirteen at optimum BW**;
  penalty: calibration-loop complexity/dither, doubler-path noise, residual PVT; best: **the injpll use-case but robust in
  silicon** — a background frequency-tracking loop keeps $f_{0,\mathrm{free}}$ centered (no injection spur, no lost lock),
  and the reference doubler buys the wider corner that an MDLL-class reset cannot (Elkholy & Hanumolu 2015/2019,
  FoM record-class; Helal & Perrott 2009 PILO origin). The calibrated cousin of injpll: same direct-VCO mechanism, but the
  spur and PVT drift that cap injpll in practice are engineered away.

---

## 12. pll-core.js public API (the contract every page's chart script calls)

```
PLL.kArch(arch, p)            -> K (σ_PLL,VCO/σ_c2c) for arch using p
PLL.phaseNoise(arch, p)       -> {f:[Hz], L:[dBc/Hz]}  output PN profile (log-spaced f)
PLL.jitterRatioTable(p)       -> [{arch, K, rel}]  for all 13 (Page 16)
PLL.lockRange(p)              -> ω_L (rad/s) from Eq.7;  PLL.fL(p) -> f_L (Hz)
PLL.adlerSim(p)               -> {t:[], theta:[], state:'locked'|'unlocked'|'pseudo'}
PLL.rwInjectionSim(p)         -> {t:[], series:{none,conv,inj,pllInj,mdll}, rms:{...}}
PLL.jitterVsStrength(p)       -> {alpha:[], sigma:[], ratio:[]}
PLL.optimumBW(arch, p)        -> {fBWopt, sigmaTotalMin, sigmaVco, sigmaIn}
PLL.spurModel(p)              -> {refSpur_dBc, pseudoToneSpacing_Hz, djic_ps}
PLL.defaults                  -> baseline parameter object
```
Parameter object `p` keys: `f0, fref, N, fBW, sigmaC2C, sigmaIn, sigmaInj, Q,
IinjOverIosc, alphaInj, dFreq (Δf), Aff, betaFpec, rMux, pulseW, thetaSkew, injEnable,
firBWfrac, firRej_dB, firTaps, firGin, sigmaDSMbase,
dtcCancel_dB, dtcGin, dtcThermal, dtcSpur_dBc, osGain, osBWfrac, osSpur_dBc,
adpllGin, adpllSpur_dBc, bbGin, bbHunt, cascN1, cascGin, cascInterJit,
ilcmDoubler, ilcmCalSpur_dBc`.

Page chart scripts must **only** read from this API + the numbers in this spec — never hardcode
divergent equations.

---

## 13. Loop / modulation bandwidth — max-flat reference & divider-control (Page 21)

The signal-side complement to the noise analysis. With `f_ref` fixed, demand a **maximally-flat
(Butterworth)** closed-loop response and ask for the **maximum 3-dB bandwidth** each architecture reaches.

**One bandwidth, two paths.** The reference and the divider divide-ratio word inject at the two PFD
inputs, so `H_ref(s)=N·T(s)` and `H_div(s)=−N·T(s)` share the same closed-loop poles `T=L/(1+L)`. A single
`maxFlatBW` describes both the reference→output and the divider-control→output (modulation) 3-dB bandwidth.

**The ceiling** is the sampled loop: crossover ≲ `f_ref/20`, so the bare loop tops out at
`f_ref/20 = 180 MHz`. Each architecture lifts it by the **same mechanism** that raises its VCO corner:

| arch | `maxFlatBW` | divider-mod path |
|------|-------------|------------------|
| conv / sspll / adpll / bbpll | `f_ref/20` = **180 MHz** | yes |
| casc | `cascN1·f_ref/20` = **360 MHz** | yes |
| ospll | `f_ref/8` = **450 MHz** | yes |
| afpll | `(1+Aff)·f_ref/20` = **720 MHz** | yes |
| fpec | `(1+betaFpec)·f_ref/20` = **900 MHz** | yes |
| firfn / dtcqnc | `firBWfrac·f_ref` = `f_ref/4` = **900 MHz** | yes — the signal path |
| mdll | `f_ref/2` = 1.8 GHz (reference-tracking) | **no — integer-N** |
| injpll | `f_L` = 90.7 MHz (reference-tracking) | **no — integer-N** |
| ilcm | `ilcmDoubler·f_L` = 181 MHz (reference-tracking) | **no — integer-N** |

**The decoupling (the thesis):** for loop-based architectures noise bandwidth and modulation bandwidth are
the same loop; for the reset/injection ones (mdll, injpll, ilcm) they **decouple** — wide noise corner,
but integer-N so **no divider-modulation path** (great multipliers, not modulators). The fractional-N pair
is unique in being wide on both. **Two-point modulation** (low-pass divider `T` + high-pass direct-VCO
`1−T`, gain-matched ⇒ flat all-pass) removes the loop-bandwidth limit on modulation.

**Why the ceiling exists — continuous-time vs discrete-time (Page 21 §7).** The core reason no PFD loop
exceeds ~`f_ref/3.5`: the detector samples the phase error once per `T_ref`, i.e. a half-sample transport
delay `e^(−sT_ref/2)`, an **excess phase lag** `Δφ = −180°·(f_c/f_ref)` the continuous-time (CT) model
omits. The discrete-time (DT) phase margin is `PM_DT ≈ 52° − 180°·(f_c/f_ref)`, hitting 0 at
`f_c ≈ (52/180)·f_ref = f_ref/3.5` (oscillation). Lag = 9° at `f_ref/20`, 45° at `f_ref/4` (ragged
~7° margin), 90° at the Nyquist `f_ref/2`. CT vs DT closed-loop divergence: ~0.9 dB at `f_ref/20`, ~15 dB
at `f_ref/4`. The fractional-N `f_ref/4` is this same wall run to its edge — reachable only because FIR/DTC
remove the (tighter) ΔΣ-noise constraint; it is NOT a higher ceiling.

API: `PLL.maxFlatBW(arch,p)→Hz`, `PLL.hasDividerMod(arch)→bool`, `PLL.modTF(arch,p)→{f,mag,f3dB}`
(max-flat Butterworth magnitude, ref=div), `PLL.twoPointTF(p,arch)→{f,lp,hp,total,f3dB}`,
`PLL.maxFlatTable(p)→[{arch,f3dB,divMod}]`, `PLL.samplingLag(fc,p)→deg`,
`PLL.loopStability(p,pmCT)→{ratio,pmCT,pmDT,rZero}`, `PLL.loopBode(p,fcOverFref,pmCT)→{f,ctMag,dtMag,fc}`,
`PLL.loopStep(p,fcOverFref)→{n,dt,ct,settled}` (discrete-time step response — settle/ring/diverge).
The sampled-loop limit is the dedicated subject of **Page 22** (`22-sampled-loop-limit`), with the
zero-order-hold derivation, the CT-vs-DT divergence, the phase-margin wall, the time-domain simulation,
and Gardner 1980. Page 21 §7 summarizes it.
