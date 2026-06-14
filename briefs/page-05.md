# Page 05 — 05-afpll(.zh).html (AFPLL / Analog Feedforward PLL Deep Dive)

Reference: `/Users/matthuang/claude_code/PLL comparison/05-afpll.html` (+ `.zh.html`); fold in
`17-deriv-afpll.html` depth (do not link to 17-*).

Required content:
- Feedforward principle: a parallel analog path cancels VCO phase error beyond the loop's
  reach, extending the effective VCO-suppression corner to (1+A_ff)·f_BW (A_ff = 3 default).
- K_afpll = 0.141·sqrt(f0/((1+A_ff)·f_BW)) ≈ 5.98 at the canonical point — a true VCO-transfer
  change (partial direct suppression), unlike SSPLL.
- Why it cannot be pushed arbitrarily: feedforward path gain/phase matching, analog
  complexity, residual error grows when cancellation mismatches.
- Optimum-BW behavior: A → A/(1+A_ff) ⇒ sigma_total,min = sqrt(2)·(A·B/(1+A_ff))^(1/4).
- Charts: phase noise conv vs afpll; K vs A_ff sweep (`PLL.kArch('afpll',{Aff:...})`).
- Final-answer card for afpll (SPEC §11).
