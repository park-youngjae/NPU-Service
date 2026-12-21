# QA Results — 17 Dec 2026

## Source and data checks

Command: `node --test tests/verify.mjs`

**9 tests passed, 0 failed.** Checks covered:
- Ten anchor configurations and published energy values.
- Full 45×2 quality selection grid, all unique; Raw-only 10 feasible, All-policies 14 feasible.
- Raw→G example, q=219 infeasible, four newly feasible cases.
- All 5 published throughput floors against the main paper's exact selection aggregates.
- 60/s Large GPU and 120/s Compact GPU cases; GPU Test metrics are not copied onto NPU results.
- Unsupported combinations do not create invented rows.
- All 7 original image SHA256 hashes and dimensions match the handoff ZIP.
- Static website files and referenced image paths exist.

## UI checks

The execution environment blocked headless Chromium navigation to `file://` and `http://127.0.0.1`, so browser checks were performed by loading the exact local HTML/CSS/JS source into Chromium via Playwright `set_content`, with the original PNG bytes supplied as data URLs. This exercises rendered UI and interactions but **does not certify external hosting or HTTP route delivery**.

- Default q=160, FAR≤0.80, POD≥0.10: NPU Large Raw → NPU Compact G; 53.85% correctly displayed.
- Capacity 120/s on that scenario: TensorRT FP16 Compact, published GPU Test POD/FAR displayed.
- Capacity 60/s on q=181/FAR.80/POD.05: TensorRT FP16 Large.
- q=219: two `No feasible configuration` cards in Quality mode.
- Switching Large/Compact and case 0/2/4 in gallery works; modal open/close works.
- GPU/NPU/All chart/table filter works (2 NPU, 10 All).
- Desktop viewport 1440×900 rendered; mobile viewport 390×844 rendered with no page horizontal overflow.
- Mobile menu opens. No JavaScript page errors were recorded.

Screenshots: `preview_desktop.png`, `preview_mobile.png` (local rendering only, *not* proof of a public website).

## Not tested / not claimed

- Site deployed on GitHub Pages or reachable from a public URL.
- Actual HTTP routing in browser due sandbox navigation policy.
- Native Windows Chrome `file://` launch within the user environment.
- Original supplementary 16 CSV parsing or exact unrounded full-precision input values (source not provided).
- Full original 720-row capacity table and minimum-trial sensitivity.
- Real-time GPU/NPU inference, server-side data streaming, queueing latency, p95, whole-system energy.
