# Page 02 — 02-c2c-to-phase-noise(.zh).html (From VCO C2C Jitter to Phase Noise)

Reference: `/Users/matthuang/claude_code/PLL comparison/02-c2c-to-phase-noise.html` (+ `.zh.html`).
Light adaptation (six-arch sweep + new page map).

Required content (SPEC.md §2):
- Wiener/random-walk phase model; diffusion rate D = sigma_T^2 · f0 = (1/2)·sigma_c2c^2·f0.
- S_x(f) = D/(2*pi*f)^2 and S_phi(f) = (2*pi*f0)^2 · S_x(f): the canonical 1/f^2 (−20 dB/dec)
  free-running phase-noise slope, level fixed by the single number sigma_VCO,c2c.
- Chart: free-running L(f) from `PLL.phaseNoise` `free` array (or Sphi_vco), annotated slope.
- Explicit numeric example at the canonical point (30 fs → D, → L(f) at 1 MHz offset).
- Forward pointer: every architecture page reduces to "what high-pass corner does the loop
  impose on this 1/f^2 line" (master formula preview, SPEC §3).
