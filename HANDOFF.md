# Handoff

**Date:** 2026-12-08 · **Branch:** `predict-change` (local, not pushed; built on `handoff-dec8`, also unpushed) · **Last commit before this handoff:** `93fec62`. `main` is at `cb47cd4` (PR #5).

## Goal
LamokCast, a class data science project following CRISP-DM: forecast weekly dengue cases per Philippine region 2–4 weeks ahead from lagged weather. Full spec: [SPEC.md](SPEC.md). **Defense is on 2026-12-11.** Models are final; what's left is getting the change onto `main`, then refreshing the slides.

## What was done this session
- **Models improved (user's request, milestone by milestone):** Random Forest and XGBoost in `notebooks/03_models.ipynb` now predict the change in log cases from `cases_lag{h}`, then add it back. Notebook re-run; `app/predictions.csv` and `app/shap_importance.csv` regenerated. Notebook text (cells 8, 18, 21, 27) and `app/app.py` text (Target bullet, SHAP explanation, caption) updated.
- **Tuning checked, no gain:** grid on 2016–2017 → scored on 2018 (XGBoost 36 settings, RF 12). RF best = current; XGBoost best was worse on 2019 (154 vs 151). Settings kept. Scratch script only, not in the notebook.
- **National-cases feature tested, worse** (4-week MAE 170 vs 151). Not added. Scratch only.
- **Defense question sheet** written (9 sections of Q&A + key numbers), first as a Claude Doc, then copied to Google Docs (main copy): https://docs.google.com/document/d/1v8-Brqb_p_jLXfvb5DDcHo-4mspCRUZFuA_jfdB5Ous/edit . The Claude Doc (https://claude.ai/artifact/WeN7t44BqGs1Qi7AJSnZnF) is not synced.

## Current state
- **Works:** notebook 03 runs end to end; dashboard loads with no exceptions (AppTest, default view only).
- **Not checked:** dashboard in a browser after the change; every model × horizon × period combination; the deployed app (still shows the old models until merge); the Google Doc's visual layout.
- **Files touched:** notebooks/03_models.ipynb, app/app.py, app/predictions.csv, app/shap_importance.csv, PROGRESS.md, CLAUDE.md, HANDOFF.md.

## Key numbers (2019, new models)
| Weeks ahead | Model | MAE | Caught of 341 | False alarms |
|---|---|---|---|---|
| 2 | Baseline | 142.8 | 286 | 57 |
| 2 | XGBoost | 117.9 | 278 | 34 |
| 4 | Baseline | 237.7 | 255 | 91 |
| 4 | Random Forest | 150.7 | 264 | 39 |
| 4 | XGBoost | 150.9 | 262 | 39 |

National peak forecast (4 wk): RF 22,187, XGBoost 18,691 (real 23,508); both peak 25 Aug vs real 11 Aug (baseline 8 Sep). SHAP share at 2/3/4 wk: weather 44/40/39%, past cases 39/38/34, season 15/18/20, region 3/4/8. Worst 10% of region-weeks = 55% of the error, mostly Jul–Sep 2019, 69% under-forecast.

## Decisions and why
- **Predict the change** (user said yes): removes the tree models' ceiling at training highs; 4-week MAE 195 → 151, caught 232 → 262. Replaces the Dec 7 "keep models as they are" decision.
- **No more model tweaks before the defense** (user's call): tuning and extra features didn't help; remaining error is the 2019 peak size (immunity/serotype, not in any weekly data).
- **Google Doc is the main question-sheet copy** (recommended; user to confirm/share with group).

## Next steps (ordered)
1. Ask the user, then push `predict-change` (it includes `handoff-dec8`'s commit) and open a PR to `main`. No CI; say so. User clicks Merge.
2. After merge, have the user confirm the deployed app rebuilt and shows the new scores.
3. Update both decks (`presentation/build/`, pptx skill, dengue theme): new results, SHAP chart, map screenshot. Close PowerPoint before rebuilding. The CRISP-DM deck's steps 4–6 may still say "planned".
4. Optional: browser check of the dashboard (Playwright; screenshots under `.playwright-mcp/`).

## Gotchas
- Re-running notebook 03 changes `app/predictions.csv` only by float noise if models didn't change; `git checkout app/predictions.csv` then.
- Notebook cells were edited by a Python script that writes `source` as one string (not a list); nbformat accepts it.
- `st.components.v2` inline js/css must be multi-line strings; `app.py` reads them from `app/risk_map.*`.
- Claude Docs `export` to HTML dropped the connection twice; Markdown export worked, and Drive `create_file` with `text/markdown` converts it to a Google Doc with tables.
- A git hook blocks Claude from merging PRs. The repo has no CI.
