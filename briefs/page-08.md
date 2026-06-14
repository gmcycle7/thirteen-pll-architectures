# Page 08 — 08-injection-locked(.zh).html (Injection-Locked PLL Deep Dive — Jri Lee 2009 JSSC)

THE flagship page. Reference: `/Users/matthuang/claude_code/PLL comparison/08-injection-locked.html`
(+ `.zh.html`) — already deep; verify EVERY item below is present, add what is missing, and fold
in `20-deriv-injection.html` depth (do not link to 20-*).

ALSO READ the paper text: `reference/Lee_Wang_2009_JSSC_subharmonic_injection_PLL.txt`
(Jri Lee & Huaide Wang, "Study of Subharmonically Injection-Locked PLLs," IEEE JSSC 44(5),
pp. 1539–1553, May 2009). Ground paper claims with `.paper` callouts.

## 16 paper analysis points — each must be explicitly answered somewhere on the page
1. Subharmonic injection locking basic principle (inject every N-th cycle; pulses align VCO
   zero crossings).
2. Why injection locking lowers VCO phase noise (restoring force on phase; periodic
   realignment to a cleaner edge).
3. Why a bare injection-locked VCO is NOT enough — PLL loop needed for frequency accuracy and
   PVT robustness (lock range drifts over PVT; loop keeps free-run frequency inside the range).
4. Lock-range definition: paper Eqs. (6)/(7); omega_L = (omega0/2Q)·(Iinj/Iosc)/sqrt(1-(Iinj/Iosc)^2),
   subharmonic ⇒ Iinj/N; lock condition |Delta-omega| < omega_L. Measured ranges 3–5× smaller
   than theory (chip A 20 GHz: ≈25 MHz; 5 GHz: ≈60 MHz).
5. Injection strength → noise suppression (stronger ⇒ wider f_L ⇒ wider suppression corner).
6. Subharmonic ratio N effect: effective injection current ÷N ⇒ lock range shrinks as N grows
   (paper cascades stages to keep per-stage N small).
7. Subharmonic vs fundamental injection locking differences.
8. Noise-shaping phenomenon: paper Eq. (5)/Fig. 4 three regions — flat suppressed floor
   (S_inj + 20log10 N) below f_BW, ramp between f_BW and f_L, free-running VCO above f_L;
   footnote-4 physics (a component at offset fm > f_L wanders too fast to be corrected).
9. Pseudo-locking: loop settles at correct average frequency but injection lands at a
   non-correctable phase (required phi exceeds phi_max, paper Eq. 8, ±105° class bound);
   phase noise NOT suppressed; cyclic tones spaced 1/T_cyc (paper Eq. 9; ≈1.8 MHz, T_cyc≈0.55 µs).
10. Why PVT tolerance is THE key: free-run frequency drift vs the (small) lock range; the PLL
    loop tracks PVT so injection stays inside the range.
11. Injection spur / reference spur / deterministic jitter generation (−46 dBc chip A,
    −55 dBc chip B).
12. Injection pulse width / timing / amplitude effects (rising-edge-only injection to avoid
    duty-cycle DJ; pulse width ≈ half VCO period; skew ⇒ theta0 ≠ 0 ⇒ omega_inj = omega_L·cos(theta0) shrinks).
13. Injection-path noise DOES enter the output: inside f_L the floor is S_inj + 20log10 N —
    the injection source must be clean, it becomes the output floor.
14. vs MDLL — REQUIRED TABLE (rows: correction mechanism / oscillator behavior / noise
    suppression / need PLL loop? / main limitation / best use case) plus the four explicit
    statements: MDLL truncates the accumulated random walk; injPLL pulls phase inside the lock
    range; both bound VCO accumulated error but the math differs (reset vs AR(1)); injection
    locking must NOT be modeled as an ideal reset.
15. vs SSPLL — REQUIRED TABLE (main operation / main benefit / VCO-noise effect / major issue /
    frequency accuracy) plus four explicit answers: (a) SSPLL's main advantage IS input-side
    noise reduction; (b) injPLL acts DIRECTLY on VCO phase noise; (c) at fixed BW injPLL lowers
    the VCO contribution more directly (K 1.78 vs 11.97); (d) at optimum BW their optima differ —
    SSPLL re-optimizes f_BW upward on the input-noise axis, injPLL's VCO suppression rides on
    f_L (not f_BW), so its optimum f_BW can stay low while alpha_inj is optimized separately.
16. vs FPEC — REQUIRED TABLE (correction source / correction target / bandwidth concept /
    penalty / mathematical model) plus: injPLL suppression bandwidth ≠ PLL loop bandwidth — it
    is set by lock range/strength; FPEC is loop-driven correction, injPLL is the oscillator
    being pulled by injected reference-derived pulses.

## Math model (SPEC §6–§7 — reproduce ALL of it)
- Adler model dθ/dt = Δω − ω_L·sinθ + n_φ(t); lock condition; small-signal restoring
  d~θ/dt ≈ −ω_L·cosθ0·~θ + n_φ ⇒ H_VCO,inj(s) ≈ s/(s+ω_inj), ω_inj = ω_L·cosθ0 — NOT the loop
  BW; set by strength, pulse shape, tank Q, alignment, subharmonic ratio.
- Combined model: φ_out = H_res,injPLL·φ_VCO + H_ref,inj·φ_inj + H_in·φ_in with
  H_res,injPLL ≈ [1/(1+L)]·[s/(s+ω_inj)] (cascaded, dominant corner wins — NOT additive);
  H_ref,inj ≈ N·ω_inj/(s+ω_inj); H_in ≈ N·L/(1+L) (also suppressed inside f_L).
- σ²_PLL,VCO,inj = (1/(2π f_out)²)∫|H_res|² S_φ,VCO df ⇒ σ = K_inj·σ_VCO,c2c with
  K_inj = 0.141·sqrt(f0/f_L); discrete AR(1) view σ² ≈ N·σ_T²/(α_inj(2−α_inj)),
  f_L ≈ (α_inj/2π)·f_ref; list ALL K_inj dependencies (PLL BW, lock range, strength, update
  rate, subharmonic ratio, pulse width, phase error, source jitter, free-run noise, PVT
  offset, pseudo-locking) and why K_inj is NOT a pure geometric constant, unlike K_conv.
- Discrete simulator recursion x_{k+1} = x_k + η_k − α_inj·(T_vco/2π)·sin(2π x_k/T_vco) and its
  linearization (SPEC Eq. A4).

## Simulations / charts (pull from engine; ≥ these six)
1. `PLL.adlerSim` — locked vs unlocked vs pseudo-locking trajectories (+ acquisition).
2. `PLL.rwInjectionSim` — five traces: none / conv / inj-only / PLL+inj / ideal MDLL reset,
   with RMS readouts.
3. `PLL.jitterVsStrength` — σ and σ/σ_c2c vs α_inj (annotate MDLL limit as α→1).
4. `PLL.lockRangeVsStrength` — f_L vs Iinj/Iosc, subharmonic vs fundamental.
5. `PLL.phaseNoise('injpll')` vs free-running and conv — the three Fig.-4 regions annotated.
6. `PLL.spurModel` — injection spur level, pseudo-lock tone spacing, DJ vs skew/pulse width.

## Monte-Carlo validation note
The runtime verification results passed to you in the task prompt (test/verify-model.js)
should be cited in a `.note` callout: closed forms agree with Monte-Carlo within the stated
tolerance — this is the "simulation-verified approximate model" the site stands on.
