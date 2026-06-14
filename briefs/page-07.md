# Page 07 — 07-mdll(.zh).html (MDLL Deep Dive)

Reference: `/Users/matthuang/claude_code/PLL comparison/07-mdll.html` (+ `.zh.html`); fold in
`19-deriv-mdll.html` depth (do not link to 19-*).

Required content:
- Mechanism in one sentence: every N cycles the oscillator's edge is REPLACED by a clean
  reference-derived edge — the accumulated random walk is TRUNCATED (hard reset), not pulled.
- Closed-form derivation (SPEC §3.2): variance averages over k=1..N ⇒
  sigma ≈ sqrt((N+1)/2)·sigma_T ⇒ K_mdll ≈ (1/2)·sqrt(N) = 1.00 at the canonical N=4 (exact ½·sqrt(N+1) = 1.12); grows as sqrt(N);
  independent of loop bandwidth; set by reset rate f_ref = f0/N.
- Mux mismatch r_mux: multiplies jitter by sqrt(r_mux) and creates an edge-replacement spur
  at f_ref; reset-timing error becomes deterministic jitter.
- Explicit contrast with injection-locked PLL (link page 08): MDLL = ideal(ish) reset /
  edge replacement; injection locking = finite pulling, NEVER an ideal reset; both bound the
  VCO random walk but with different math (reset truncation vs AR(1) pole).
- Charts: `PLL.rwInjectionSim` traces (none vs mdll vs pllInj) showing truncation; K_mdll vs N
  sweep.
- Final-answer card for mdll (SPEC §11).
