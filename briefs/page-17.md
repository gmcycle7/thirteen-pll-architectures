# Page 14 — 14-modern-digital-landscape(.zh).html (Modern Digital PLL Landscape — survey)

data-page "14", crumb "Page 14 · …". This is a SURVEY/CONTEXT page, NOT an engine architecture —
it adds NO new PLL.* key. It places three modern families onto the existing nine-architecture
master-formula framework, honestly noting what the framework does and does NOT capture. Sits as a
capstone after the comparison pages (12 fixed-BW, 13 optimum-BW), before the simulator (15).
Papers (verified, see reference/citation-pack.md): Staszewski et al. JSSC 2004 & 2005 (ADPLL);
Da Dalt TCAS-I 2005 (bang-bang dynamics); Elkholy/Hanumolu JSSC 2015 & 2019 + Helal/Perrott JSSC 2009
(calibrated ILCM / PILO).

## Framing
The nine engine architectures classify by VCO-noise-suppression MECHANISM. Three important modern
families are best taught as CONTEXT because, on that one axis, they either re-use an existing slot or
live partly outside the master formula. Teach each as "where does it sit, and what does K = c√(f0/fc)
miss about it?" — this is a feature, not a hand-wave: it sharpens what the site's lens is for.

## Three families (each a section; prose-led, light on new math, honest on fit)
1. **All-Digital PLL (ADPLL) / TDC-based digital PLL** (Staszewski). Replace PFD+CP→TDC,
   loop filter→digital, VCO→DCO. On the VCO-suppression axis it is a re-implementation of CONV
   (fc = f_BW, K = 11.97 at canonical) — topology changes, mechanism doesn't. The teachable nugget is
   the noise-source SWAP: CP-current noise → TDC quantization noise (step ~ inverter delay,
   noise-shaped/DTC-assisted in modern designs), which can be made very low → wider BW (an SSPLL-like
   input-side win) + native fractional-N (digital QNC, the Page-10 dtcqnc kernel lives here) + PVT
   robustness. Show ADPLL on the existing K-bar at K=11.97 and say plainly "same corner as conv;
   the win is digital input-noise + integration."
2. **Bang-Bang (binary phase-detector) digital PLL** (Da Dalt). A 1-bit PD gives huge small-signal
   gain so input-referred PD-noise collapses → wide BW at near-zero PD power. BUT the gain is
   NONLINEAR (jitter-amplitude-dependent): effective only when input jitter is small — a good
   contrast to SSPLL's LINEAR gain. This is what the master formula does NOT capture: a
   signal-dependent effective fc. Teach the limit-cycle/quantization wrinkle qualitatively.
3. **Calibrated Injection-Locked Clock Multiplier (ILCM)** (Elkholy/Hanumolu; Helal/Perrott PILO).
   Same fc≈f_L axis as injpll (Page 8) — but it teaches what injpll dodges: the oscillator's
   free-running frequency must stay centered on N·f_ref or the injection lands at the wrong phase
   (big reference spur, lost lock). The fix is a BACKGROUND frequency-tracking loop (FTL) + optional
   reference doubler (raises fc) + digital DLL (second-order suppression). Frame as "what makes the
   injpll K achievable and spur-free in silicon," not a new corner.

## What the master formula misses (a summary callout)
- Deterministic spurs (reference, fractional, pseudo-lock) are TONES, not the random-jitter integral
  K·σ_c2c — they need their own budget.
- Nonlinear/signal-dependent effective gain (bang-bang) — fc is not a fixed number.
- Calibration loops (ILCM FTL, DTC gain cal) don't appear as an fc; they GUARANTEE the assumed fc is
  reached and the spur nulled.
- Cascaded/two-stage multipliers split N across loops to break the f0/fc tradeoff (one-line mention).

## Charts (PLL.* only — reuse existing engine; do NOT invent new keys)
- A K-bar (jitterRatioTable) of the nine, with ADPLL annotated AT the conv bar (same K) and
  bang-bang annotated near it — make the "they share conv's slot" point visually.
- Optionally a phaseNoise('conv') overlay captioned to stand in for ADPLL's DCO-noise shape, with a
  note that TDC quantization replaces CP noise in-band. NO fabricated curves.

## No required Python (survey page); ONE small optional snippet is fine (e.g. bang-bang effective
gain vs input jitter) but keep the page prose-led and shorter than the deep dives.

## zh twin
Same structure; Traditional Chinese; technical terms in English (ADPLL, TDC, DCO, bang-bang,
limit cycle, ILCM, frequency-tracking loop, DLL, PILO); any code/script byte-identical.
