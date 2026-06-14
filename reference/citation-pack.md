# Verified citation pack — new architectures (Phase 0)

All vol/issue/pages cross-checked against dblp (anchor) + a second source (NASA ADS / IEEE Xplore /
Semantic Scholar / paper PDF). Use these EXACT strings on the new pages. Fields flagged UNVERIFIED
below must be used in a safe form (cite by DOI without page numbers, or omit the uncertain field).

## Page 10 — DTC quantization-noise-cancellation fractional-N (dtcqnc)

- **Tasca et al. 2011 (foundational DTC-QNC digital PLL):** D. Tasca, M. Zanuso, G. Marzin,
  S. Levantino, C. Samori, A. L. Lacaita, "A 2.9–4.0-GHz Fractional-N Digital PLL with Bang-Bang
  Phase Detector and 560-fs_rms Integrated Jitter at 4.5-mW Power," *IEEE J. Solid-State Circuits*,
  vol. 46, no. 12, pp. 2745–2758, Dec. 2011. — 560 fs-rms (3 kHz–30 MHz), 4.5 mW, 65 nm, 2.9–4.0 GHz.
- **Markulić et al. 2016 (DTC sub-sampling, self-calibrated fractional):** N. Markulić,
  K. Raczkowski, E. Martens, P. E. Paro Filho, B. Hershberg, P. Wambacq, J. Craninckx, "A DTC-Based
  Subsampling PLL Capable of Self-Calibrated Fractional Synthesis and Two-Point Modulation,"
  *IEEE J. Solid-State Circuits*, vol. 51, no. 12, pp. 3078–3092, Dec. 2016. — 176/198 fs (int/frac),
  −246.6 dB FoM, 10.24 GHz.
- **Wu, Yao et al. 2019 (record-class, 75 fs):** W. Wu, C.-W. Yao, K. Godbole, R. Ni, P.-Y. Chiang,
  Y. Han, Y. Zuo, A. Verma, I. S.-C. Lu, S. W. Son, T. B. Cho, "A 28-nm 75-fs_rms Analog Fractional-N
  Sampling PLL with a Highly Linear DTC Incorporating Background DTC Gain Calibration and Reference
  Clock Duty Cycle Correction," *IEEE J. Solid-State Circuits*, vol. 54, no. 5, pp. 1254–1265, May 2019.
  — 75 fs-rms (10 kHz–10 MHz), −249.7 dB FoM, fractional spur <−64 dBc, 28 nm, 5.5–7.3 GHz, 18.9 mW.

## Page 11 — Reference-Oversampling PLL (ospll)

- **Seol et al. 2021 (record −256 dB FoM, the anchor):** J.-H. Seol, K. Choo, D. Blaauw, D. Sylvester,
  T. Jang, "Reference Oversampling PLL Achieving −256-dB FoM and −78-dBc Reference Spur,"
  *IEEE J. Solid-State Circuits*, vol. 56, no. 10, pp. 2993–3007, Oct. 2021. — 67.1 fs-rms,
  −130 dBc/Hz in-band, −256 dB FoM, −78 dBc ref spur, 4 GHz, 5.2 mW, 28 nm.
- **Seol et al. 2019 (VLSI conference precursor):** J.-H. Seol, D. Sylvester, D. Blaauw, T. Jang,
  "A Reference Oversampling Digital Phase-Locked Loop with −240-dB FOM and −80-dBc Reference Spur,"
  *Symp. VLSI Circuits Dig. Tech. Papers*, Jun. 2019 (start p. 160; second page UNVERIFIED — cite without
  page range). — −240.3 dB FoM, −80 dBc ref spur.
- **Hu, Staszewski et al. 2022 (charge-sharing locking, the injection-flavoured cousin):** Y. Hu,
  X. Chen, T. Siriburanon, J. Du, V. Govindaraj, A. Zhu, R. B. Staszewski, "A Charge-Sharing Locking
  Technique with a General Phase Noise Theory of Injection Locking," *IEEE J. Solid-State Circuits*,
  vol. 57, no. 2, pp. 518–534, Feb. 2022. (ISSCC 2020 version: pp. 276–278.) — 75 fs, −250 dB FoM,
  21.7–26.5 GHz quadrature.

## Page 14 — Modern Digital PLL Landscape (ADPLL, bang-bang, ILCM)

- **ADPLL (Staszewski, foundational):** R. B. Staszewski, K. Muhammad, D. Leipold, et al., "All-Digital
  TX Frequency Synthesizer and Discrete-Time Receiver for Bluetooth Radio in 130-nm CMOS," *IEEE J.
  Solid-State Circuits*, vol. 39, no. 12, pp. 2278–2291, Dec. 2004. (Use "et al." — 21 authors.)
- **ADPLL for mobile (Staszewski 2005):** R. B. Staszewski, J. L. Wallberg, S. Rezeq, et al.,
  "All-Digital PLL and Transmitter for Mobile Phones," *IEEE J. Solid-State Circuits*, vol. 40, no. 12,
  pp. 2469–2482, Dec. 2005.
- **Bang-bang dynamics (Da Dalt, theory):** N. Da Dalt, "A Design-Oriented Study of the Nonlinear
  Dynamics of Digital Bang-Bang PLLs," *IEEE Trans. Circuits Syst. I, Reg. Papers*, vol. 52, no. 1,
  pp. 21–31, Jan. 2005.
- **ILCM with calibration (Elkholy/Hanumolu 2015):** A. Elkholy, M. Talegaonkar, T. Anand,
  P. K. Hanumolu, "Design and Analysis of Low-Power High-Frequency Robust Sub-Harmonic Injection-Locked
  Clock Multipliers," *IEEE J. Solid-State Circuits*, vol. 50, no. 12, pp. 3160–3174, Dec. 2015. —
  190 fs-rms, −251 dB FoM, 65 nm, 6.75–8.25 GHz, 2.25 mW.
- **ILCM ring + reference doubler (Elkholy 2019):** A. Elkholy, D. Coombs, R. K. Nandwana, A. Elmallah,
  P. K. Hanumolu, "A 2.5–5.75-GHz Ring-Based Injection-Locked Clock Multiplier with Background-Calibrated
  Reference Frequency Doubler," *IEEE J. Solid-State Circuits*, vol. 54, no. 7, pp. 2049–2058, Jul. 2019.
  (exact fs/FoM headline UNVERIFIED — describe qualitatively, don't quote a jitter number.)
- **PILO origin (Helal & Perrott 2009):** B. M. Helal, C.-M. Hsu, K. Johnson, M. H. Perrott, "A Low
  Jitter Programmable Clock Multiplier Based on a Pulse Injection-Locked Oscillator with a Highly-Digital
  Tuning Loop," *IEEE J. Solid-State Circuits*, vol. 44, no. 5, pp. 1391–1400, May 2009.

## Safe-form rules for page authors
- Do NOT print a page range or jitter number flagged UNVERIFIED above; cite the paper by author/venue/
  vol/issue/year (those are confirmed) and describe the result qualitatively.
- These are PAPER FACTS (real silicon at the papers' own operating points) — always attribute to the
  paper; never present a paper's jitter/FoM as this site's canonical-operating-point number.
