# NPU Nowcasting Explorer — Evidence and limitations

Version: 0.2 (17 December 2026). Static research prototype; **not a live inference application**.

## Sources actually present in the development conversation

- SUSCOM main manuscript revision 7, 6 Dec 2026, 32-page PDF.
- SUSCOM supplementary material, revision 7, 6 Dec 2026, 32-page PDF.
- Researcher-supplied 7 PNG images in `NPU_Nowcasting_Explorer_Handoff_and_Figures_20261216(1).zip`, verified by file SHA256 against handoff manifest.
- The original `SUSCOM_Supplementary_Data_261206.zip` was **not provided**. No original CSV has been represented as if imported.

## What was transcribed / reconstructed

| Website section | Source | Exact scope |
|---|---|---|
| 10 GPU/NPU energy configurations | Main manuscript Table 2, page 14 | Mean total CARD J/forecast, 5-trial sample SD, mean processing ms/forecast. Values are printed rounded table values. |
| Raw-only vs All-policies quality selection | Supplement Tables S2/S3, pages 3–4; Main Table 4 and Figure 2 | Exhaustive **14 feasible All-policies** rows; Raw reference is explicitly given for each. All other 31 scenarios are infeasible under All-policies. This gives 45×2=90 **categorical** lookups. |
| Compact NPU validation metric | Main Table 5, page 17 | Pooled late POD/FAR for Raw/G/GL at q=160 or 181. Other values are intentionally absent. |
| Five capacity floors | Main Table 6, page 20; discussion, pages 20–21 | mean-throughput 54/60/100/120/149 forecasts/s. 45 categorical All-policies selections per floor derivable by combining Table 6, S2/S3 and described switch behavior. **Not** the original 720-row CSV. |
| TensorRT FP16 Test values | Supplement Table S22, page 30 | 14 distinct GPU configuration/scenario Test-pass choices. Repeated POD/FAR metrics share same selected backend/model/q/policy. **Not** substituted for NPU Test values. |
| Qualitative gallery | Supplement Figures S4–S9, pages 20–25, plus supplied original PNGs | Validation cases 0,2,4 for both models. Images unchanged. |

## Reconstructed data limitations

- Website exports a **reconstructed 90-row categorical lookup CSV**, not `unified_selection_90.csv` or another original supplementary data file.
- Feasibility values and model/policy choices are from exhaustive manuscript tables. Missing numeric CSI/POD/FAR (including individual NPU Test) are empty, never zero.
- Five manuscript-reported mean-throughput floors only; original paper mentions 8 evaluated floors and 2 capacity rules, but the missing points and minimum-trial values are not reconstructed.
- The paper reports all 24 selected quality rows and 14 distinct GPU capacity selections pass Test. This does not make them independent Test experiments.
- No policy refitting, inference, or CPU/accelerator energy measurement is done by the website.
- SEVIR q is an encoded VIL bin, **not** mm/h or dBZ; `t+5/10/15/20` figure headings denote forecast steps (not minutes).
- NPU internal arithmetic precision unclassified; the measured GPU was Quadro RTX 8000 and NPU was RBLN-CA22 (ATOM PLUS). Batch 1, continuous-load measurements; no whole-server or low-demand observations.
- Gallery backend-difference color limits are display settings. The three examples have zero q=219 target support; they are not extreme-event detection demonstrations.
- Quality/throughput selections are *exploratory*, constructed after original Test inspection. The submission status is **Submitted (6 December 2026)**; acceptance/publication not claimed.
- Static public assets and images should be reviewed for redistribution rights before public deployment. No source PDFs, private archives, raw telemetry, account details or original data were bundled here.

## Authoring / provenance audit

Data implementation: `assets/data.js` (source comments and mapping). UI: `assets/app.js`. Regression checks: `tests/verify.mjs`. Image hashes: `docs/ASSET_SHA256.json`.

All inputs in the UI are constrained to the printed paper grid; data outside it is not extrapolated.
