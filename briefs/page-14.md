# Page 14 — 14-cascaded(.zh).html (Cascaded / Two-Stage PLL — split-N)

Architecture #12 deep-dive. data-page "14", crumb "Page 14 · Architecture 12 of 12 · …". Engine key `casc`.
This is the one genuinely NEW master-formula behaviour among the recent adds: splitting the multiplication
across two loops breaks the single-stage f0/fc tradeoff. Color chip c-casc (#ff9e64). (No single canonical
paper — it is a classic system technique; cite it as standard practice, optionally note multi-loop synthesizers.)

## Teaching hook — split N to break the f0/fc tradeoff
Every loop architecture so far does the whole multiplication N = f0/f_ref in ONE loop, and the output VCO is
suppressed only up to that loop's bandwidth, which is capped by the LOW reference (f_BW ≤ f_ref/20). Cascading
splits N = N1·N2 across two loops: stage 1 makes an intermediate frequency f_int = N1·f_ref; stage 2 multiplies
f_int by N2 to f0. Stage 2's loop references f_int (HIGH, 7.2 GHz at N1=2), so ITS bandwidth cap is f_int/20 =
360 MHz — a ×N1 wider VCO-suppression corner. That is the headline: K_casc = 0.141·√(f0/(f_int/20)) = 0.141·√40
= 0.892, third-lowest fixed-BW K of the twelve (between the fractional-N pair and the MDLL).

## Required content (SPEC §3.1 casc row, §9, §10, §11)
- The two-stage structure: f_ref → [stage 1, ×N1] → f_int → [stage 2, ×N2] → f0. N = N1·N2 = 4 ⇒ N1=N2=2,
  f_int = 7.2 GHz. (Honesty note: N=4 only splits as 2×2; the benefit grows with N — show the scaling.)
- THE corner argument: stage-2 loop references f_int, so its stability-limited BW is f_int/20 (×N1 higher than
  f_ref/20). The output VCO is suppressed up to that wider corner ⇒ fc_casc = N1·f_ref/20 = 360 MHz, K=0.892.
  Full worked arithmetic (0.141·√(14.4e9/360e6)=0.141·√40=0.892, σ=0.892·30=26.8 fs).
- THE reference-noise argument (the classic high-N motivation): single-stage reference/PFD noise multiplies by
  N² at the output. Cascaded, stage-1 ref noise ×N1², stage-2 (the f_int reference) ×N2² → total ∝ N1²+N2²
  instead of (N1N2)²=N². Reduction = N²/(N1²+N2²). At N=4: 16/8 = 2× (modest). At N=64 (8×8): 4096/128 = 32×
  (huge). So cascade is a HIGH-N technique — teach this with a worked N-sweep. Engine: B→B/cascGin, cascGin=2.
- Optimum-BW: F=√(A/f_BW + (B/cascGin)·f_BW + σ_int²), σ_int=40 fs (intermediate-stage jitter the wide stage-2
  loop admits). ≈179 fs at ≈16 MHz at N=4 — only modestly better than conv because the reference-noise win is
  small at N=4 AND the intermediate-stage jitter is a real floor. Teach honestly: GREAT fixed-BW K (raised
  corner), MODEST optimum at N=4, improving with N.
- Penalty: two VCOs and two loops (area, power), the intermediate stage's own jitter (a new floor), inter-loop
  coupling/spurs, design complexity, the modest-at-low-N reference-noise win.
- Where it shines: high-N RF/mm-wave synthesis where single-step ×N² reference noise dominates — split it.
- Final-answer card per SPEC §11 casc entry.

## Charts (PLL.* only; figcaps "Fig.14.x")
- cascCorner / cascU: totalJitterCurve('casc') vs 'conv' U-curves; mark the raised cap f_int/20=360 MHz and the
  intermediate floor.
- cascNsweep: the reference-noise reduction N²/(N1²+N2²) vs N (computed in the script or snippet) — show it
  growing from 2× (N=4) to large at high N — the key "why cascade is a high-N technique" visual.
- cascK: 12-arch K bar — casc third-lowest (0.892), between dtcqnc/firfn and mdll.

## Python snippet (runnable, HTML-escaped)
1. The split-N tradeoff: compute fc_casc=N1·f_ref/20 and K for N1=2; then sweep N (and the optimal balanced
   split N1=N2=√N) and print the reference-noise reduction N²/(N1²+N2²) growing with N (2× at N=4, ~√N/… at
   high N) — demonstrating the high-N payoff.

## zh twin
Same structure; Traditional Chinese; technical terms in English (cascade, two-stage, intermediate frequency,
reference noise, multiplication ratio, inter-loop coupling, spur); code + page script byte-identical.
