# Progress

_Last updated: 2026-12-07_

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

## Next up
- Feature engineering (`notebooks/02_features.ipynb`): 2–8 week weather lags, 4-week rain, week of year, lagged cases, distance from 29 °C, target `log1p(cases)`
- Train/test split (train 2016–2018, test 2019; 2020 separate)
- Models: baseline, SARIMA, Random Forest, XGBoost, plus evaluation (MAE/RMSE, outbreak weeks reported as "caught X of N" as well as a rate)
- Streamlit dashboard (forecasts + regional risk map)

## Decisions (2026-12-07)
- DOH province data (2016–2020) confirmed as the main case source.
- Single-week spikes stay in for the first model run.
- Add a "distance from 29 °C" input (optimum cited in Sy, Biggs et al. 2026, PLOS NTD, doi:10.1371/journal.pntd.0014356).
- Class presentation is done; no deck updates planned. No work split: the group works together.
- 2019 test year: 341 of 884 region-weeks are outbreak weeks, so report counts, not just a rate.
