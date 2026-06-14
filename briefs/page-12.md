# Page 12 — 12-adpll(.zh).html (All-Digital PLL / TDC-based digital PLL)

Architecture #10 deep-dive. data-page "12", crumb "Page 12 · Architecture 10 of 12 · …". Engine key `adpll`.
Papers (reference/citation-pack.md): Staszewski et al. JSSC 2004 vol39/12/2278-2291 (Bluetooth ADPLL, 130 nm);
Staszewski et al. JSSC 2005 vol40/12/2469-2482 (mobile ADPLL). Color chip c-adpll (#b48ead).

## Teaching hook — same VCO suppression as conv, an entirely digital implementation
The ADPLL replaces the three analog blocks of a charge-pump PLL with digital equivalents: PFD+CP → a
time-to-digital converter (TDC) that digitizes the reference-vs-feedback edge timing; analog loop filter →
a digital accumulator/PI filter; VCO → a digitally-controlled oscillator (DCO, switched varactors). On the
site's ONE axis (VCO-noise suppression) the plain ADPLL is the conventional loop: fc=f_BW, K=11.97 at fixed
BW — topology changes, mechanism doesn't. Lead with this honestly.

## Required content (SPEC §3.1 adpll row, §9, §10, §11)
- The digital block-swap (TDC / digital filter / DCO) with a clear figure-free description of each.
- The NOISE-SOURCE SWAP: CP-current noise → TDC quantization noise (step ≈ inverter delay; noise-shaped or
  DTC-assisted in modern designs). This is the teachable nugget. TDC quantization is low-pass-filtered by the
  loop and sits in-band, trading against DCO noise exactly like CP noise — but it can be made VERY low with a
  fine/DTC-assisted TDC, so the loop BW can rise → input-side win at optimum BW (B→B/G_ADPLL, G_ADPLL=8).
- Master-formula placement: fc=f_BW, K=11.97 (=conv) at fixed BW. Worked arithmetic showing K=conv exactly.
- Optimum-BW: F=√2(AB/G_ADPLL)^(1/4) ≈ 123 fs at ≈33 MHz — beats sspll (132.6, G=6) because the fine TDC gives
  a bigger G. Teach the honest point: ADPLL's win is INPUT-SIDE/digital, at optimum BW, not a low fixed-BW K.
- The gateway role: digital ADPLL natively hosts fractional-N and the DTC quantization-noise cancellation of
  Page 10 (the DTC fractional-N PLL is an ADPLL with the DTC kernel). Cross-link to Page 10.
- Why digital: reconfigurability, transfer-function precision, PVT robustness, easy fractional-N, CMOS scaling.
- Penalty: TDC quantization/resolution (the new dominant in-band source), DCO bang (frequency quantization),
  reference spur (engine -60 dBc).
- Final-answer card per SPEC §11 adpll entry.

## Charts (PLL.* only; figcaps "Fig.12.x")
- adpllPN: phaseNoise('adpll') vs 'conv' vs free — adpll overlays conv (same corner) but with a different
  in-band character (TDC quantization vs CP noise); -60 dBc ref spur marked. Note in figcap the curves match.
- adpllU: totalJitterCurve('adpll') vs 'sspll' vs 'conv' U-curves — adpll's optimum (123 fs @ 33 MHz) edges
  below sspll (132.6 @ 29.5) via the bigger G.
- adpllGsweep: σ_total,min vs adpllGin (4→30) — diminishing returns; mark G=8.
- adpllK: 12-arch K bar (jitterRatioTable) — adpll sits in the conv/sspll/ospll/bbpll 11.97 cluster.

## Python snippet (runnable, HTML-escaped)
1. TDC quantization floor: model a TDC with LSB = inverter delay (e.g. 15 ps); show the in-band quantization
   phase-noise floor and how it scales with LSB (finer TDC → lower floor → higher usable BW). Compare to the
   conv CP-noise floor; print the optimum-BW improvement matching G_ADPLL=8.

## zh twin
Same structure; Traditional Chinese; technical terms in English (ADPLL, TDC, DCO, quantization noise, charge
pump, PI filter, fractional-N, PVT, varactor); code + page script byte-identical.
