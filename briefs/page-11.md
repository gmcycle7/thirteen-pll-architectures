# Page 11 — 11-reference-oversampling(.zh).html (Reference-Oversampling PLL)

Architecture #9 deep-dive. data-page "11", crumb "Page 11 · …". Engine key `ospll`.
Papers (verified, see reference/citation-pack.md): Seol, Choo, Blaauw, Sylvester, Jang JSSC 2021
(record −256-dB FoM, −78-dBc ref spur, 67.1 fs, 28 nm) — the anchor; Seol et al. VLSI 2019
(−240 dB precursor); Hu, Staszewski et al. JSSC 2022 (charge-sharing locking, the injection-flavoured
cousin). Color chip c-ospll (#5ec8d8).

## The teaching hook — break the f_ref/10 bandwidth ceiling by OVERSAMPLING the phase detector
Conventional & sub-sampling loops detect phase ONCE per reference period, which (with stability)
caps the loop bandwidth near f_ref/10–f_ref/20. Reference-oversampling clocks a sampling PD off the
OUTPUT, taking many phase-error samples per reference period off the slow reference slope; averaging
those samples drives the input-referred noise floor down by the oversampling factor G_os and lets
the bandwidth ceiling rise. Frame the whole page around: "What sets the f_ref/20 BW ceiling, and how
do you push past it without admitting more noise?"

## Required content (SPEC §3.1 ospll row, §9, §10, §11)
- The f_ref/20 stability/sampling ceiling (recap from Page 3 conventional): the PFD updates once per
  T_ref, so the loop is a sampled system; BW must stay well below the update rate.
- Oversampling: sample the PD off the output → G_os×-faster updates and √G_os input-noise averaging.
  Reference boosting / charge-sharing realizations (cite Seol/Jang and Hu/Staszewski). The cousin
  "charge-sharing locking" is injection-flavoured — note the family link to injpll but keep ospll's
  story input-side.
- Master-formula placement — THE honest point: ospll is a first-order high-pass with f_c = f_BW, so
  at FIXED 2-MHz BW K = 11.97, IDENTICAL to conv and sspll. Worked arithmetic. The win is NOT at
  fixed BW; it is at optimum BW. Teach the contrast explicitly so a student doesn't expect a low K.
- Optimum-BW: B → B/G_os (G_os = 12), BW cap lifted to f_ref/8; F = √2·(AB/G_os)^(1/4) ≈ 111 fs at
  f_BW,opt ≈ 42 MHz — better than sspll's 132.6 fs (G=6), the STRONGEST of the conv/sspll/ospll
  input-side family. But STILL bounded by the VCO high-pass: the direct-VCO architectures
  (mdll 64.3, injpll 59.4, firfn/dtcqnc 67.5 fs) beat it at optimum BW. Make this honest comparison.
- Why the record silicon FoM (−256 dB, 67 fs) then? Because real OSPLL chips pair the wide BW with a
  very clean LC VCO; in the site's NORMALIZED framework (same σ_c2c), ospll is input-side, so its
  normalized optimum sits above the direct-VCO architectures. Teach that distinction (silicon FoM vs
  normalized VCO-suppression axis) — it's an important honesty point and parallels the firfn caveat.
- Low reference spur (−78 dBc, Seol/Jang) — a genuine strength; contrast with injpll's −46 dBc.
- Final-answer card per SPEC §11 ospll entry.

## Charts (PLL.* only)
- osTradeoff/osU: totalJitterCurve('ospll',{}) U-curve vs sspll vs conv — ospll lowest of the three,
  optimum pushed right; mark f_ref/8 cap.
- osPN: phaseNoise('ospll') vs 'conv' vs free — same corner f_BW but lower in-band floor (G_os);
  −78 dBc spur marked.
- osGain: σ_total,min vs osGain sweep (4→30) — diminishing returns; mark canonical G_os=12.
- osK or a 9-arch optimum-BW bar showing ospll best-of-input-side but behind the direct-VCO group.

## Python snippets (runnable, canonical numbers, HTML-escaped)
1. Oversampling noise averaging: simulate N_os phase samples per reference with white PD noise,
   show RMS drops as 1/√N_os; map N_os to G_os and reproduce the σ_total,min improvement vs sspll.
2. optimumBW closed-form check: √2·(A·B/G_os)^(1/4) printed against PLL.optimumBW('ospll',{}).

## zh twin
Same structure; Traditional Chinese; technical terms in English (oversampling, sampling PD,
charge-sharing locking, reference spur, input-referred noise, bandwidth ceiling); code + page script
byte-identical.
