# Progress

_Last updated: 2026-12-08_

## Done
- Spec written ([SPEC.md](SPEC.md))
- Project scaffold: folders, requirements, venv, git init
- Data collected: DOH weekly province cases 2016–2021, Mendeley national files, Kaggle monthly regional backup, NASA POWER weather
- Weather download script (`src/fetch_weather.py`)
- Data cleaning and merge, plus a Kaggle-style EDA for the class presentation (`notebooks/01_eda.ipynb`)
- Private GitHub repo for the group (OrcaDS/LamokCast)
- Class slide deck covering all six CRISP-DM steps (`presentation/LamokCast_CRISP-DM.pptx`); steps 4–6 are shown as planned
- EDA slide deck walking through `01_eda.ipynb` (`presentation/LamokCast_EDA.pptx`)
- Class presentation delivered (both decks)
- Reviewed two studies Kiel shared (dengue/elevation PLOS 2026: useful; Quezon City water access 2022: background only)
- Profiled the processed dataset: all data needed for modeling is in hand
- Feature engineering (`notebooks/02_features.ipynb` -> `data/processed/features.csv`): 4,318 rows, 43 features (2–8 week lags of cases, rain, 4-week rain, temp, distance from 29 °C, humidity; week of year), target `log_cases`, split column (train 2,516 / test 884 / 2020+ 918)
- Models and evaluation (`notebooks/03_models.ipynb` -> `app/predictions.csv`): baseline, SARIMA, Random Forest, XGBoost at 2/3/4 weeks ahead. 2019 at 4 weeks: XGBoost MAE 195 vs baseline 238, 34 vs 91 false alarms, but caught 232 vs 255 of 341 outbreak weeks (tree models can't forecast above training highs, and 2019 was a record). At 2 weeks the baseline is as good as anything.
- Streamlit dashboard (`app/app.py`): region-boundary risk heatmap per week (forecast as % of outbreak line), region forecast chart vs baseline, model score table; choose model, horizon and period
- Dashboard: new "About the data" tab (why dengue, dataset profile, SHAP feature contributions for XGBoost) and an animated risk map (play button, colours fade week to week, region bars, time-series chart with a moving week marker; click a region to see its own series). SHAP at 4 weeks ahead: past cases 61%, weather 25% (rain 11, temperature 9, humidity 5), season 9%, region 6%. Notebook 03 now also saves `app/shap_importance.csv`, `app/national_weekly.csv`, `app/data_profile.csv`. Also a "Features the models use, and why" table. Models unchanged (the user chose not to tune them). PR #5 merged.
- Random Forest and XGBoost now predict the **change** in log cases from the latest known week (no ceiling at training highs). 2019, 4 weeks ahead: XGBoost MAE 151 (was 195; baseline 238), caught 262 of 341 (was 232), 39 false alarms. Tree models now beat the baseline at 2 weeks too (MAE 118 vs 143). National peak forecast 2 weeks after the real one (baseline: 4). SHAP at 4 weeks: past cases 34%, weather 39%, season 20%.
- Defense question sheet, main copy in Google Docs: https://docs.google.com/document/d/1v8-Brqb_p_jLXfvb5DDcHo-4mspCRUZFuA_jfdB5Ous/edit (older Claude Doc copy, not synced: https://claude.ai/artifact/WeN7t44BqGs1Qi7AJSnZnF)
- Explainer page for 03_models: https://claude.ai/artifact/2VMyYaj4vWf3erAhppTkMy
- Prepared the dashboard for Streamlit Community Cloud: forecasts live in `app/predictions.csv` (committed), `app/requirements.txt` for the cloud build (PRs #3 and #4 merged)

## Next up
- Push `predict-change` and open a PR (ask first); after merge, confirm the deployed app shows the new models and share the link
- Update both slide decks with the new numbers, SHAP chart and an animated-map screenshot
- Optional: test the trained models on 2022–2025 regional data (UPRI-NOAH dataset), only if time allows

## Decisions (2026-12-07)
- Forecasting h weeks ahead uses only `_lagK` columns with K ≥ h (no peeking at the future). First 8 weeks of 2016 dropped (no case history).
- Population density and water-access features left out: fixed per region, no weekly source.
- DOH province data (2016–2020) confirmed as the main case source.
- Single-week spikes stay in for the first model run.
- Add a "distance from 29 °C" input (optimum cited in Sy, Biggs et al. 2026, PLOS NTD, doi:10.1371/journal.pntd.0014356).
- No work split: the group works together.
- 2019 test year: 341 of 884 region-weeks are outbreak weeks, so report counts, not just a rate.
- Dashboard map: region outlines (faeldon/philippines-json-maps); 2024 Negros Island Region split back into VI and VII to match 2016–2020 data.
- Deploy the dashboard on Streamlit Community Cloud (free, manual); it shows past forecasts, not live ones.
- Keep 2016–2020 as the main story for the defense; newer data (2022–2025) at most as an extra test.

## Decisions (2026-12-08)
- Models improved milestone by milestone before the defense (replaces "keep models as they are"). Milestone 1: tree models predict the change in cases. Milestone 2: tuning checked (models learn 2016–2017, scored on 2018; XGBoost 36 settings, Random Forest 12). No gain: Random Forest's best is the current setting, XGBoost's best scored slightly worse on 2019 (4-week MAE 154 vs 151), so settings are unchanged.
- Keep SHAP for XGBoost; the group will study it.
- Slides get a refresh (SHAP + map) after the defense question sheet.
- Model changes are finished: no more tweaks before the defense (user's call after the tuning and national-cases tests).
- The Google Doc is the main copy of the question sheet.
