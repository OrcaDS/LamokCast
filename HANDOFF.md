# Handoff

**Date:** 2026-12-08 · **Last commit on `main`:** `cb47cd4` (PR #5 merged). This handoff is on branch `handoff-dec8` (local, not pushed).

## Goal
LamokCast, a class data science project following CRISP-DM: forecast weekly dengue cases per Philippine region 2–4 weeks ahead from lagged weather. Full spec: [SPEC.md](SPEC.md). **Defense is on 2026-12-11.** All code is done; what's left is defense prep and a slide refresh.

## What was done this session (Dec 7–8)
- Explained why forecasts miss: baseline/SARIMA reach the peak ~4 weeks late; tree models cap near 13k nationally (can't go above training highs; 2019 peak 23,508 vs 9,244).
- Tested "predict the change in cases" for XGBoost in a scratch script: MAE 4 wk 151 vs 195 now, peak forecast 18.7k. **The user chose NOT to tune/change the models.** Nothing from that test is in the repo.
- `notebooks/03_models.ipynb`: SHAP (TreeExplainer) for XGBoost replaces built-in importance (beeswarm at 4 wk + group shares for 2/3/4 wk). Also saves `app/shap_importance.csv`, `app/national_weekly.csv`, `app/data_profile.csv`. `shap==0.54.1` added to `requirements.txt` (not `app/requirements.txt`).
- `app/app.py`: new first tab "About the data": hook (2019 peak 23,508 = 2.5× 2016–18 high; 1,168,522 cases total), dataset profile table, "Features the models use, and why" table, SHAP charts (follow the sidebar horizon).
- Risk map rewritten as a Streamlit custom component (`st.components.v2`, code in `app/risk_map.js` + `app/risk_map.css`): all weeks are sent to the browser, so the slider/Play only recolours regions and CSS fades them (0.6 s; Play steps every 0.8 s). Region bars north→south with actual tick, forecast-vs-actual chart with moving week marker; click a region for its own chart, click chart to jump weeks.
- PR #5 merged by the user.

## Current state
- **Works:** notebooks 01–03 run end to end; dashboard passes AppTest for every model × horizon × period; checked in a browser with Playwright (map, fade, play, region chart, About tab).
- **Unconfirmed:** the deployed app on share.streamlit.io after the PR #5 merge (the user was asked to check that it rebuilt and the map plays). Phone-size layout not tested.
- **Files touched this session:** notebooks/03_models.ipynb, app/app.py, app/risk_map.js, app/risk_map.css, app/shap_importance.csv, app/national_weekly.csv, app/data_profile.csv, requirements.txt, .gitignore, README.md, PROGRESS.md, HANDOFF.md, CLAUDE.md.

## Key numbers for the defense
| Weeks ahead | Model | MAE (2019) | Caught of 341 | False alarms |
|---|---|---|---|---|
| 2 | Baseline | 142.8 | 286 | 57 |
| 2 | SARIMA | 142.7 | 281 | 56 |
| 4 | Baseline | 237.7 | 255 | 91 |
| 4 | XGBoost | 195.0 | 232 | 34 |

SHAP share of XGBoost's forecast (2 / 3 / 4 wk ahead): past cases 70 / 65 / 61%; rain 10 / 10 / 11; temperature 7 / 8 / 9; season 6 / 7 / 9; region 2 / 4 / 6; humidity 5 / 5 / 5. Weather total 22% at 2 wk, 25% at 4 wk.

## Decisions and why
- **Keep the models as they are** (user's call): no tuning, no "predict the change" target. Can be mentioned at the defense as future work (it cut 4-week MAE to ~151 in a quick test).
- **Keep SHAP** (user's call): the user will study it rather than drop it. Plain explanation agreed: "SHAP splits each forecast into pieces, one per feature, showing how much each pushed it up or down from the average; the pieces add up to the forecast." Not proof of cause (rain and dengue both follow the season).
- **Animated map in the browser** (custom component) instead of Plotly: Plotly choropleths can't fade colours and every slider move reran the script.
- **Slides will be updated after the question sheet** (SHAP chart + map screenshot); the earlier "no deck updates planned" decision is replaced.

## Next steps (ordered)
1. **Defense question sheet** (the user asked for it; do this first). It's a document for the group to study, so make it a Claude Doc: load the docs skill (`anthropic-skills:docs`) before any docs call. Cover: why the baseline wins at 2 weeks, why trees cap at ~13k, lag rule/leakage, COVID handling, outbreak line definition, CAR/BARMM reporting, why no density/water features, no live forecasts, SHAP (the five Q&As from the session: why SHAP vs built-in importance, why only XGBoost, causation, why weather matters more at 4 wk, "log cases" scale), the feature reasons, the animated map, and "how would you improve it" (predict the change, more years of data). Plain answers, short.
2. Confirm the deployed Streamlit app works after PR #5; help fix any error the user pastes.
3. Update both decks (`presentation/build/`, pptx skill, dengue theme) with the SHAP chart and a map screenshot. Close PowerPoint before rebuilding.
4. Optional, only if the user says yes: 2022–2025 extra test with UPRI-NOAH data.
5. Ask before pushing this handoff branch.

## Gotchas
- Re-running notebook 03 changes `app/predictions.csv` only by float noise (~1e-12). If models didn't change, `git checkout app/predictions.csv` to avoid a 4,000-line diff. Do commit the other three app CSVs if they change.
- `st.components.v2` inline js/css must be multi-line strings (a one-line string is read as a file path); `app.py` reads them from `app/risk_map.*`.
- Plotly `add_vrect` fails if x0/x1 mix a Timestamp and a string.
- Weekly `rain_mm` is a weekly **total** (sum of daily), not mm per day.
- Playwright works now; screenshots must be saved under the project (`.playwright-mcp/`, git-ignored), not the scratchpad.
- A git hook blocks Claude from merging PRs. The user clicks Merge. The repo has no CI.
