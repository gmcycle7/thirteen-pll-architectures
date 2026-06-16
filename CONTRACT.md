# Page Build Contract (read with SPEC.md)

Every generated page is ONE standalone `.html` file in the project root. It MUST use the exact
skeleton below — only the `<title>`, `<meta name="description">`, `data-page` (+ `data-lang="zh"`
on Chinese pages), the `<!-- CONTENT -->` block, and the single trailing `<!-- PAGE SCRIPT -->`
block vary. Do not change the shared `<head>` links or the shared script stack. No CDNs — all
libraries are vendored locally.

## Exact skeleton (copy verbatim, fill the marked regions)

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="ONE-LINE PAGE SUMMARY">
<link rel="icon" href="favicon.svg">
<title>PAGE TITLE | Thirteen PLL Architectures</title>
<link rel="stylesheet" href="vendor/katex/katex.min.css">
<link rel="stylesheet" href="css/site.css">
</head>
<body data-page="NN">

<!-- CONTENT: crumb + h1 + .subtitle + sections. Charts are <div id="..." class="chart"></div> -->

<!-- ===== shared script stack (identical on every page) ===== -->
<script src="vendor/plotly/plotly.min.js" charset="utf-8"></script>
<script defer src="vendor/katex/katex.min.js"></script>
<script defer src="vendor/katex/contrib/auto-render.min.js"></script>
<script src="js/pll-core.js"></script>
<script src="js/charts.js"></script>
<script src="js/nav.js"></script>
<script defer src="js/katex-setup.js"></script>
<!-- PAGE SCRIPT -->
<script>
/* page-specific chart drawing. Runs after nav.js has restructured the body.
   Chart divs keep their ids. Use PLL.* (engine) + PLLCharts.* (theme). */
(function(){
  // draw charts here, e.g. PLLCharts.plot('myChartId', traces, {x:{...},y:{...}});
})();
</script>
</body>
</html>
```

Chinese pages: same skeleton with `<html lang="zh-Hant">`, `<body data-page="NN" data-lang="zh">`,
file name `NN-foo.zh.html`. Every English page has a Chinese twin with identical sections, charts
(same div ids and identical page script) and tables — only the prose is translated. Keep technical
terms (jitter, lock range, pseudo-locking, injection pulling, …) in English inside Chinese prose.

## Hard rules
1. **Math:** write LaTeX with `$...$` (inline) and `$$...$$` (display). Use the EXACT symbols &
   equations from SPEC.md. Never invent alternative notation or numbers. KaTeX auto-renders.
2. **Numbers:** every numeric claim (K values, ratios, dB, fs, MHz) must come from SPEC.md or from
   a `PLL.*` call. The canonical example operating point is `f0=14.4 GHz, fref=3.6 GHz, N=4,
   fBW=2 MHz, σ_c2c=30 fs`. Do not contradict SPEC's tables. Thirteen architectures everywhere —
   never mention a fourteenth. (ADPLL, bang-bang, cascaded and calibrated-ILCM are now full engine
   architectures — pages 12/13/14/15. The `18-modern-digital-landscape` survey page covers full-rate
   sampling and other still-uncovered topics as CONTEXT only — they are NOT engine keys.
   Charts/tables enumerate the thirteen engine keys.)
3. **Charts:** use Plotly via `PLLCharts.plot(divId, traces, opts)`. Pull data from the engine
   (`PLL.phaseNoise`, `PLL.rwInjectionSim`, `PLL.jitterRatioTable`, `PLL.adlerSim`,
   `PLL.totalJitterCurve`, `PLL.jitterVsStrength`, `PLL.lockRangeVsStrength`, `PLL.optimumBW`,
   `PLL.spurModel`). Never hardcode a divergent curve. Give every chart a `<p class="figcap">`.
4. **Colors:** architecture colors come from `PLL.COLORS` / the `.c-*` chip classes
   (conv #9fb0c0, sspll #f2a65a, afpll #9b8cff, fpec #6fd3ff, mdll #7ee0c0, injpll #ff7eb6,
   firfn #c3e88d, dtcqnc #ffd166, ospll #5ec8d8, casc #ff9e64, adpll #b48ead, bbpll #e0af68,
   ilcm #f7768e).
5. **Tables:** wrap in `<div class="tablewrap"><table>…</table></div>`. Use `<span class="tag good|mid|bad">`
   for verdict chips where helpful.
6. **Callouts:** `<div class="key">`, `<div class="note">`, `<div class="warnbox">`, `<div class="paper">`,
   each with `<span class="callout-t">LABEL</span>`. Use `.paper` for paper-grounded claims.
7. **Structure:** start with `<div class="crumb">…</div>`, one `<h1>`, one `<p class="subtitle">`,
   then `<h2>` sections. Do NOT add a sidebar, footer, or pager — `nav.js` injects them.
8. **Voice:** precise, technical, confident; explain the physics, not just the formula. No marketing.
9. Output ONLY the full HTML file content, nothing else.

## Engine API quick reference (from pll-core.js)
- `PLL.kArch(arch,p)`, `PLL.sigmaVco(arch,p)`, `PLL.jitterRatioTable(p)` → `[{arch,K,rel,sigma}]`
- `PLL.fcArch(arch,p)` → Hz (effective VCO-suppression corner per architecture, SPEC §3.1). For the ten
  divider-feedback loops this is now the **latency-limited maximum stable bandwidth** `maxStableBW`; only
  the reset/injection loops (mdll → f_ref, injpll → f_L, ilcm → 2·f_L) keep a mechanism corner.
- `PLL.loopLatency(arch,p)`→s (total loop delay T_d = T_ref·(0.5+L)); `PLL.maxStableBW(arch,p)`→Hz
  (delay-limited max stable BW = (pmCT−pmDesign)/(360·T_d)); `PLL.delayLag(fc,arch,p)`→deg (excess phase
  lag 360·fc·T_d at crossover); `PLL.peakingVsLatency(p,fcOverFref,pmCT)`→`{L,peak,cap,fcOverFref}`
  (closed-loop |T| peak vs added latency); `PLL.latencyTable(p)`→`[{arch,L,Td,fc,K}]` (the ten divider loops)
- `PLL.phaseNoise(arch,p)` → `{f:[],L:[],free:[],spurs:[{f,dBc}]}` (Hz, dBc/Hz)
- `PLL.adlerSim({dFreq,pseudoMode,theta0,thetaNoise})` → `{t,theta,state,theta0,wL,slips}`
- `PLL.rwInjectionSim(p)` → `{t,series:{none,conv,inj,pllInj,mdll},rms:{...}}` (ps)
- `PLL.jitterVsStrength(p)` → `{a,sigma,ratio,fL}`;  `PLL.lockRangeVsStrength(p)` → `{r,fL_sub,fL_fund}`
- `PLL.totalJitterCurve(arch,p)` → `{fBW,total,vco,inp,...}`;  `PLL.optimumBW(arch,p)` → `{fBWopt,sigmaTotalMin,sigmaVco,sigmaIn,curve}`
- `PLL.lockRange(p)`→ω_L rad/s; `PLL.fL(p)`→Hz; `PLL.aInj(p)`→α_inj; `PLL.spurModel(p)`→`{refSpur_dBc,pseudoToneSpacing_Hz,Tcyc_s,wInjEff_Hz,theta0_deg,djic_ps,locked}`
- `PLL.maxFlatBW(arch,p)`→Hz (max-flat 3-dB BW ceiling, ref=div); `PLL.hasDividerMod(arch)`→bool; `PLL.modTF(arch,p)`→`{f,mag,f3dB}`; `PLL.twoPointTF(p,arch)`→`{f,lp,hp,total,f3dB}`; `PLL.maxFlatTable(p)`→`[{arch,f3dB,divMod}]` (Page 21)
- `PLL.samplingLag(fc,p)`→deg; `PLL.loopStability(p,pmCT)`→`{ratio,pmCT,pmDT,rZero}`; `PLL.loopBode(p,fcOverFref,pmCT[,L])`→`{f,ctMag,dtMag,fc}`; `PLL.loopStep(p,fcOverFref[,L])`→`{n,dt,ct,settled}` (Page 22 sampled-loop limit; the optional trailing latency arg `L` adds architecture pipeline delay — omit it for pure once-per-reference sampling. Page 23 latency/peaking)
- `PLL.ARCHS` (13), `PLL.LABELS`, `PLL.LABELS_ZH`, `PLL.COLORS`, `PLL.defaults`
- Plotly axis log scale: `opts={x:{type:'log',title:'…'}, y:{title:'…'}}`. Helpers: `PLLCharts.vline(x,color)`, `PLLCharts.ann(x,yPaper,text,color)`.

## data-page ids / files
00 index · 01 01-jitter-definitions · 02 02-c2c-to-phase-noise · 03 03-conventional-pll ·
04 04-sspll · 05 05-afpll · 06 06-fpec · 07 07-mdll · 08 08-injection-locked ·
09 09-fir-fractional-n · 10 10-dtc-fractional-n · 11 11-reference-oversampling ·
12 12-adpll · 13 13-bbpll · 14 14-cascaded · 15 15-ilcm · 16 16-fixed-bandwidth ·
17 17-optimum-bandwidth · 18 18-modern-digital-landscape · 19 19-simulator · 20 20-appendix ·
21 21-modulation-bandwidth · 22 22-sampled-loop-limit · 23 23-latency-peaking
