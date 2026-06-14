# Page 13 — 13-bbpll(.zh).html (Bang-Bang / Binary-Phase-Detector Digital PLL)

Architecture #11 deep-dive. data-page "13", crumb "Page 13 · Architecture 11 of 12 · …". Engine key `bbpll`.
Paper (reference/citation-pack.md): N. Da Dalt, "A Design-Oriented Study of the Nonlinear Dynamics of Digital
Bang-Bang PLLs," IEEE TCAS-I vol52/1/21-31, 2005 (the standard analytical reference). Color chip c-bbpll (#e0af68).

## Teaching hook — the 1-bit phase detector: huge gain, but NONLINEAR
A bang-bang PLL uses a binary (1-bit) phase detector — it reports only the SIGN of the phase error, not its
magnitude. Around a small error the slicer's effective small-signal gain is enormous (≈ the slope of the
noise CDF at zero), so the input-referred PD-noise contribution collapses and the loop can run wide at
near-zero PD power. THE catch, and the lesson of this page: that gain is **nonlinear** — it depends on the
input jitter amplitude (K_bb ≈ √(2/π)/σ_in, the Gaussian-slicer gain) — so the benefit holds only when input
jitter is small. This is exactly the kind of signal-dependent effective bandwidth the linear master formula
does NOT capture.

## Required content (SPEC §3.1 bbpll row, §9, §10, §11)
- The 1-bit PD: sign-only output; the effective gain = expected slope = √(2/π)/σ_in for Gaussian input jitter.
  Derive it (the slicer gain is 2·pdf(0) for a unit-step characteristic). Worked example at σ_in.
- Master-formula placement: on the VCO axis bbpll is the conv slot — fc=f_BW, K=11.97 at fixed BW. The 1-bit
  PD doesn't change the VCO transfer; it changes the INPUT-side noise (lower at small jitter). Worked arithmetic.
- Optimum-BW: input-side reduction B→B/G_bb (G_bb=3, modest) PLUS a limit-cycle/hunting jitter floor
  σ_bb,hunt (12 fs): F=√((√2(AB/G_bb)^(1/4))² + σ_bb,hunt²) ≈ 158 fs at ≈21 MHz. Teach: the hunting floor and
  the jitter-dependent gain make bang-bang a LOW-POWER, not a low-jitter-record, architecture.
- THE nonlinearity honestly: K_bb ∝ 1/σ_in means as input jitter grows the effective gain (and BW) DROPS —
  a self-limiting behaviour the static engine models with a fixed G_bb but the prose must explain. Show a
  worked/plotted gain-vs-σ_in.
- Limit cycles / hunting: even with no input noise the binary quantizer dithers around lock (the limit cycle),
  a deterministic jitter the floor represents. Da Dalt's nonlinear-dynamics framing.
- Where it shines: CDR / SerDes / low-power digital clocking — the 1-bit PD is almost free, and at the small
  residual jitter of a locked CDR the high gain is real.
- Final-answer card per SPEC §11 bbpll entry.

## Charts (PLL.* only; figcaps "Fig.13.x")
- bbGain: effective gain K_bb vs input jitter σ_in (the 1/σ_in law) — the nonlinearity made visual (this can be
  a small computed curve; if not from PLL.*, derive in the page script with the √(2/π)/σ_in formula, clearly
  labelled as the analytic bang-bang gain, not an engine curve — OR keep it in the Python snippet only).
- bbU: totalJitterCurve('bbpll') vs 'conv' vs 'sspll' U-curves — bbpll between sspll and conv, with the floor.
- bbK: 12-arch K bar — bbpll in the 11.97 input-side cluster.
(Keep charts engine-fed where possible; the gain-vs-σ_in is the one place a derived formula is acceptable, or
move it to the Python snippet.)

## Python snippet (runnable, HTML-escaped)
1. Bang-bang slicer gain: simulate/derive K_bb = √(2/π)/σ_in across σ_in (5 fs → 300 fs); show the 1/σ_in law
   (60× jitter → ~60× gain drop), reproducing the nonlinearity. Optionally a tiny limit-cycle illustration.

## zh twin
Same structure; Traditional Chinese; technical terms in English (bang-bang, binary phase detector, slicer,
limit cycle, hunting jitter, CDR, SerDes, nonlinear gain); code + page script byte-identical.
