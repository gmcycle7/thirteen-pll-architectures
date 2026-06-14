# Page 13 — 11-optimum-bandwidth(.zh).html (Optimum Bandwidth with Input Noise, 7 arch)

Reference: `/Users/matthuang/claude_code/PLL comparison/11-optimum-bandwidth.html` (+ `.zh.html`)
— data-page "13"; crumb "Page 13 · …". Seven architectures including firfn (SPEC §10 table).

Scope: add input noise, let EACH architecture choose its own optimum f_BW.

Required content (SPEC §10–§11):
- Setup: sigma_total² = sigma_VCO²(f_BW) + sigma_in²(f_BW) + sigma_floor²; A/f_BW vs B·f_BW
  trade; conventional optimum f_BW,opt = sqrt(A/B), sigma_total,min = sqrt(2)·(AB)^(1/4).
- Per-architecture F_arch table (SPEC §10 table, seven rows) + the "direct VCO reduction vs
  input-side reduction" verdict column.
- Charts: sigma_total(f_BW) U-curves for all seven from `PLL.totalJitterCurve` with optima
  marked via `PLL.optimumBW`; bar chart of sigma_total,min.
- InjPLL special section (user-mandated, must be explicit):
  * optimum PLL bandwidth ≠ optimum injection strength — TWO knobs: f_BW,opt (frequency
    tracking / low-frequency correction) and omega_inj,opt or alpha_inj,opt (VCO noise
    suppression); they are optimized jointly but are different parameters.
  * boxed result: sigma_total,min,injPLL = F_injPLL(sigma_VCO,c2c, sigma_in, sigma_inj,
    f_out, f_ref, N, omega_inj, Delta-omega) ≈ sqrt(K_inj²σ_c2c² + N²σ_inj² +
    σ_in²|fL-suppressed + σ_spur²), valid only if |Δω| < ω_L.
  * why it CANNOT be written as a bare K·σ_VCO,c2c: floored by injection-source noise N·σ_inj,
    degraded by frequency offset/PVT (pseudo-lock), and spur-limited.
- THE seven final-answer cards (SPEC §11, full version) — for each architecture answer:
  (1) K_arch at fixed BW; (2) the F_arch functional form; (3) direct VCO-sensitivity reduction
  vs input-side-only; (4) for injPLL the extended F_injPLL signature; (5) main penalty;
  (6) best-fit scenarios — choose from: VCO-noise dominant / reference-noise dominant / PD-CP
  noise dominant / divider noise dominant / DSM noise dominant / reference-spur limited /
  fractional-spur limited / ring-VCO / LC-VCO / high N / low N / high-frequency clock gen /
  CDR / subrate clean reference available / injection source clean enough / PVT large vs small.
