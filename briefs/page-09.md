# Page 09 — 09-fir-fractional-n(.zh).html (FIR-Filtered Fractional-N PLL — Kong & Razavi 2018)

Architecture #7 deep-dive. Paper: Long Kong & Behzad Razavi, "A 2.4-GHz RF Fractional-N
Synthesizer With BW = 0.25 f_REF," IEEE JSSC vol. 53 no. 6, June 2018
(reference/Kong_Razavi_2018_JSSC_FIR_fractionalN.txt; PDF
https://www.seas.ucla.edu/brweb/papers/Journals/LK_BR_18.pdf).
Donor material (same lineage, REBASE all numbers to this site's canonical point):
`/Users/matthuang/claude_code/PLL comparison/09-fir-fractional-n.html` (+ .zh) and
`21-deriv-firfn.html` (+ .zh). Crumb "Page 9 · …", data-page "09".

## Required content (SPEC §3.4, §9, §10, §11)
- The fractional-N bandwidth trap: ΔΣ dithering of the divider (N+α_frac) injects quantization
  noise peaking at f_REF/2; integrated ΔΣ noise forces f_BW ≲ 0.0007·f_REF (paper §I) — at the
  canonical 3.6-GHz reference that is ≈2.5 MHz, i.e. almost exactly the canonical 2-MHz loop,
  while VCO suppression wants ~360× more. Work this as a numeric example.
- The idea: a 35-tap, VCO-clocked FIR filter BETWEEN divider and PD filters the ΔΣ pattern but
  NOT the VCO phase (delay line clocked by the VCO ⇒ VCO perturbations propagate through), so
  ΔΣ rejection (62 dB at f_REF/2) and loop bandwidth become independent knobs ⇒ BW ≈ f_REF/4.
- The XOR + resistor-weights identity (SPEC §3.4 equation), Kaiser–Bessel taps, linearity
  (no noise folding, unlike DAC/DTC cancellation at 15–33 dB), 1% resistor mismatch ⇒ few dB.
- Master-formula placement: f_c,firfn = f_REF/4 = 900 MHz, K = 0.141·√(14.4e9/900e6) =
  0.141·√16 = 0.564 ⇒ σ = 16.9 fs — lowest of the seven. Worked arithmetic required.
- HONESTY warnbox (SPEC §9 firfn caveat): 900 MHz rides on f_REF = 3.6 GHz, an extreme
  extrapolation of the paper's demonstrated scaling (native: 2.4 GHz out, 22.6-MHz ref,
  BW ≈ 5.6 MHz, K ≈ 2.9, −121.4 dBc/Hz at 10-MHz offset, 1.5 ps RMS, 10 mW, 45 nm).
  K rides on f_REF; the honest claim is "FIR unlocks BW = fixed fraction of f_REF".
- Optimum-BW story: F = √(A/f_BW + (B/G_FIR)f_BW + (σ_ΔΣ·10^(−Rej/20))²), G_FIR = 100,
  ΔΣ floor 15.9 fs; minimum at √(G_FIR·A/B) ≈ 120 MHz ≈ f_REF/30 (engine grid 116.4 MHz,
  σ_total,min ≈ 67.6 fs) — NOT the overall optimum-BW winner under site defaults (injpll 59.4,
  mdll 64.3 fs); at fixed 2-MHz BW its K is the best. Teach that contrast explicitly.
- THE fractional-N payoff example (unique to this architecture): the only one of the seven that
  can hit a NON-INTEGER ratio in one loop — worked example: 3.6 GHz × 3.68889 = 13.28 GHz
  (α_frac = 0.68889), the division ratio the canonical integer-N architectures cannot reach;
  show MASH-1-1-1 dithering between N=3 and N=4 (average 3.68889) and the FIR cleaning it up.
- Penalties (paper §V–VI): FIR delay-line power (34·N VCO-clocked FFs; 5.6 of 10 mW at 45 nm),
  XOR nonmonotonicity/folding (per-α delay adjustment with the 3 ring phases, T_VCO/3 steps),
  in-band fractional spurs ≈−41 dBc (≈13 dB better with split supplies), reference spur
  −60 dBc, resistor spread α17/α34 ≈ 52.
- Final-answer card per SPEC §11 firfn entry.

## Charts (PLL.* only)
- firTradeoff: the BW trap — totalJitterCurve('firfn',{}) vs {firRej_dB:0} (VCO falls, ΔΣ floor
  with/without FIR), log-x.
- firPN: phaseNoise('firfn') vs 'conv' vs free-running, with f_REF/4 corner marked and the
  FIR-suppressed ΔΣ shoulder near f_REF/2 visible.
- firRej: σ_total,min vs firRej_dB sweep (20→80 dB), paper's 62 dB marked on the knee.
- firK: jitterRatioTable bar chart, all seven, firfn lowest.

## Python snippets (runnable, canonical numbers, HTML-escaped)
1. MASH-1-1-1 ΔΣ sim for α_frac=0.68889: instantaneous divider ratio stream, accumulated phase
   error in ps, PSD showing the f_REF/2 peaking; then apply a 35-tap Kaiser FIR and show the
   ≈62-dB rejection and the residual jitter ≈ σ_ΔΣ·10^(−62/20) ≈ 15.9 fs scale.
2. K_firfn closed-form check: 0.141·√(f0/(0.25·f_ref)) printed against PLL value 0.5642.

## zh twin
Same structure; Traditional Chinese prose; technical terms in English (ΔΣ, FIR, quantization
noise, fractional spur, delay line, XOR PD, master–slave sampling filter…); code and page
script byte-identical to EN.
