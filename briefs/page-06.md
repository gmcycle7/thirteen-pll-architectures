# Page 06 — 06-fpec(.zh).html (Fast Phase-Error Correction / Switched-Loop-Filter PLL Deep Dive)

Reference: `/Users/matthuang/claude_code/PLL comparison/06-fpec.html` (+ `.zh.html`); fold in
`18-deriv-fpec.html` depth (do not link to 18-*).

Required content:
- Mechanism: detected phase error is corrected fast (switched loop filter / gear-shift /
  proportional fast path), transiently widening the effective correction bandwidth to
  (1+beta_fpec)·f_BW (beta = 4 default) while the average loop stays narrow-band.
- K_fpec = 0.141·sqrt(f0/((1+beta)·f_BW)) ≈ 5.35 canonical; correction is LOOP-DRIVEN —
  the error must first be detected at the comparison rate, then corrected; contrast with
  injection locking where the oscillator itself is pulled by injected pulses (link page 08).
- Penalties: correction transient, switched-filter artifacts/glitches (deterministic jitter),
  charge sharing, stability of the switched dynamics.
- Optimum-BW behavior: A → A/(1+beta).
- Charts: phase noise conv vs fpec; correction-residue illustration (e.g. rw sim with boosted
  per-cycle leak — may reuse `PLL.rwInjectionSim` conv trace with fBW·(1+beta) vs fBW).
- Final-answer card for fpec (SPEC §11).
