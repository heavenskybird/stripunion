# Guide heading geometry correction

Source baseline: `2ce83b869fd62220bf987c9868acc9aeb125a537`.

The existing Visual QA run [47756878908](https://github.com/heavenskybird/stripunion/actions/runs/47756878908), head `f9cecd42cb5dc6844d1df6815f5275114e4338cc`, recorded one `UNATTRIBUTED_SCROLL_GEOMETRY` warning: `/guides/premium-adult-video-subscription-value-privacy-guide`, mobile-320 (320 × 760), document width 338px (18px overflow). Original artifact `16032019855` contains the JSON report and full-page screenshot. A read-only extraction [47806972419](https://github.com/heavenskybird/stripunion/actions/runs/47806972419), head `66c24df085697c47f380122a57f89b99f85e5028`, extracted those existing bytes without rebuilding or visiting production.

The screenshot shows the hero heading's “Subscriptions” extending outside its column. The audit measured element border boxes, which remain within the viewport, so it did not attribute overflowing text. The intentionally bounded `.table-wrap` is not the document overflow source.

Local headless Chromium reproduced exactly 18px document overflow with the existing compiled page and the DejaVu Sans font fallback. At 320px, the heading border box spans x=14–306, while the word's DOM Range spans x=14–323.1875. Its scroll width exceeds its client width. The local default fallback does not reproduce the defect; this is a font-dependent layout defect, not evidence that all clients overflow. The source heading, shared layout, styles and QA script are unchanged between that artifact head and the current baseline.

The correction adds only `overflow-wrap: anywhere` to `.editorial-guide-hero h1`. It permits a long word to wrap when needed, without changing font size, wording, URLs, tables, or other page types. No clipping, hidden overflow or warning suppression is introduced; the visual checker is unchanged.

A targeted before/after browser check covers widths 320, 360, 375, 390, 412, 768 and 1440 under both the local default fallback and DejaVu Sans. It reproduces the original 18px case, then requires zero document and heading overflow after the candidate rule in all 14 cases. This is source/compiled-page diagnostic evidence, not a production deployment claim. Exact-head Build and Visual QA remain the release gates; production acceptance is reported separately.
