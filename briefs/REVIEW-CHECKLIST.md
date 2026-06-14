# Review checklist (apply to one page = the .html + .zh.html pair)

You are the reviewer-fixer for one page. Read CONTRACT.md, SPEC.md, briefs/COMMON.md and the
page's briefs/page-NN.md, then audit BOTH files. FIX everything you find in place (Edit the
files), then report what you fixed and anything you could not fix.

## Mechanical
- [ ] Skeleton matches CONTRACT.md exactly: head links (vendor katex css, css/site.css,
      favicon, meta description), script stack order, no CDN, no extra libraries.
- [ ] `data-page` correct; zh twin has `data-lang="zh"` and `lang="zh-Hant"`; `<title>` ends
      with "| Seven PLL Architectures" (zh may translate the suffix consistently with other pages).
- [ ] Every internal href exists in the 14-page map (COMMON.md); en→`.html`, zh→`.zh.html`;
      no links to 14-references / deriv pages / external CDNs.
- [ ] `$$` count is even (outside scripts); inline `$` pairs sane.
- [ ] Page script: syntactically valid; calls ONLY the engine API listed in CONTRACT.md;
      every chart div referenced exists in the HTML; every chart has a figcap.
- [ ] zh/en parity: same sections, same tables, same chart div ids, byte-identical page script.

## Content drift
- [ ] Zero remnants of the six-architecture era or pre-rename numbering: "Six PLL",
      "six architectures", "六種", "(6 arch)", links to `09-fixed-bandwidth*` /
      `10-optimum-bandwidth*` / `11-simulator*` / `12-appendix*`, stale page numbers in
      crumbs/prose (firfn=9, fixed-BW=10, optimum-BW=11, simulator=12, appendix=13).
- [ ] Every K value, ratio, dB, MHz, fs number matches SPEC.md (conv 11.97 / sspll 11.97 /
      afpll 5.98 / fpec 5.35 / mdll 1.00 / injpll 1.78 / firfn 0.564; f_L ≈ 90.7 MHz;
      firfn f_c = 900 MHz, ΔΣ floor 15.9 fs; spur −46/−55/−60 dBc; pseudo-tone ≈1.8 MHz paper /
      ≈0.50 MHz canonical; σ_c2c = 30 fs canonical).
- [ ] Symbols match SPEC §1 exactly (no invented notation).
- [ ] injpll is never conflated with MDLL, SSPLL, or a bare ILO; where the page touches the
      distinction, the wording matches briefs/page-08.md items 14–16.

## Brief coverage
- [ ] Every bullet in briefs/page-NN.md is demonstrably present. For page 08: tick off all 16
      analysis points, the three comparison tables, the full math block, and the six charts.

## Report (structured output)
fixedIssues: list of concrete fixes you made (file + what).
remainingIssues: anything you could not fix (and why).
crossPage: problems that belong to ANOTHER page (wrong inbound link, contradicting number).
