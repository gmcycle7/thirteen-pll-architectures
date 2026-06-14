# Page 10 — 10-dtc-fractional-n(.zh).html (DTC Quantization-Noise-Cancellation Fractional-N PLL)

Architecture #8 deep-dive. data-page "10", crumb "Page 10 · …". Engine key `dtcqnc`.
Papers (verified, see reference/citation-pack.md): Tasca et al. JSSC 2011 (foundational DTC-QNC,
560 fs); Markulić et al. JSSC 2016 (DTC sub-sampling, 176/198 fs, −246.6 dB FoM); Wu/Yao et al.
JSSC 2019 (75 fs, −249.7 dB FoM, fractional spur <−64 dBc). Color chip c-dtcqnc (#ffd166).

## The teaching hook — CANCEL vs FILTER (pair this page tightly with Page 9 firfn)
Page 9 (firfn) FILTERS the ΔΣ quantization noise with a VCO-clocked digital FIR. This page CANCELS
it: because the ΔΣ accumulator already KNOWS the instantaneous divider timing error each cycle, a
digital-to-time converter (DTC) delays the reference/feedback edge by exactly that predicted error,
subtracting the quantization phase error in the time domain BEFORE the phase detector. Same goal
(let the loop BW reach ~f_REF/4 despite ΔΣ noise), opposite mechanism (subtract at the source vs
notch after the fact). Lead with this duality.

## Required content (SPEC §3.1 dtcqnc row, §9, §10, §11)
- The fractional-N ΔΣ trap (recap from Page 9 but briefly): ΔΣ dithering of the divider injects
  quantization noise peaking near f_REF/2; without help f_BW ≲ 0.0007·f_REF ≈ 2.5 MHz at canonical.
- The DTC cancellation kernel: DTC = a code-controlled delay line; the ΔΣ accumulator's residue
  drives the DTC code so the predicted quantization error is removed in time. Background gain + INL
  calibration (the DTC gain must match the divider step; INL → residual fractional spurs).
- Why it pairs with a sub-sampling/sampling PD (low input-referred noise → wide BW) — note the
  shared sspll mechanism, but the page's NEW principle is the DTC, not the PD.
- Master-formula placement: f_c = f_REF/4 = 900 MHz, K = 0.141·√16 = 0.564, σ = 16.9 fs — IDENTICAL
  to firfn at fixed BW. Worked arithmetic. The honest message: "two roads to the same K."
- Optimum-BW: F = √(A/f_BW + (B/G_DTC)·f_BW + (σ_ΔΣ·10^(−Cancel/20))² + σ_DTC,th²); G_DTC=100,
  Cancel=62 dB ⇒ ΔΣ residual 15.9 fs, DTC thermal 4 fs ⇒ floor 16.4 fs, σ_total,min ≈ 67.7 fs at
  ≈120 MHz — ESSENTIALLY EQUAL to firfn's 67.5 fs. Teach: they tie; choose by PENALTY not jitter.
- The honest contrast table (dtcqnc vs firfn): cancel vs filter; DTC INL spurs + thermal + needs
  calibration vs FIR delay-line power + finite taps + resistor matching; DTC works with sub-sampling
  for record FoM (Wu 2019: 75 fs) vs FIR is linear/no-folding/all-passive-weights.
- The 13.28-GHz fractional payoff: like firfn, dtcqnc hits a non-integer ratio (3.6 GHz × 3.689 =
  13.28 GHz) in one loop — recap the MASH dithering briefly, but the worked example here is the DTC
  cancelling that 0.689 residue.
- Final-answer card per SPEC §11 dtcqnc entry.

## Charts (PLL.* only; reuse firfn page's chart shapes, swap arch key to 'dtcqnc')
- dtcTradeoff: totalJitterCurve('dtcqnc',{}) — VCO falls, ΔΣ floor; vs {dtcCancel_dB:0}.
- dtcPN: phaseNoise('dtcqnc') vs 'firfn' vs 'conv' vs free — show dtcqnc and firfn nearly overlay
  (the teaching point), corner at f_REF/4, low ΔΣ shoulder.
- dtcCancel: σ_total,min vs dtcCancel_dB sweep (20→80 dB), knee near 55–60 dB.
- dtcK: jitterRatioTable bar, all nine; dtcqnc and firfn the two lowest (tied).

## Python snippets (runnable, canonical numbers, HTML-escaped)
1. ΔΣ + DTC cancellation: MASH-1-1-1 stream for α_frac=0.68889, accumulate quantization phase,
   then subtract the DTC prediction with a gain error g (e.g. 1%) → show residual scales with the
   gain error; print residual ≈ σ_ΔΣ·gain_err and compare to the 62-dB-equivalent floor.
2. K_dtcqnc closed-form check: 0.141·√(f0/(0.25·f_ref)) printed against PLL.kArch('dtcqnc',{}).

## zh twin
Same structure; Traditional Chinese; technical terms in English (DTC, ΔΣ, quantization noise,
INL, fractional spur, sub-sampling, MASH, background calibration); code + page script byte-identical.
