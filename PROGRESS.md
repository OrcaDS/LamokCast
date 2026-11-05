# Progress

_Last updated: 2026-11-05_

## Done
- Spec written ([SPEC.md](SPEC.md))
- Project scaffold: folders, requirements, venv, git init
- Data collected: DOH weekly province cases 2016–2021, Mendeley national files, Kaggle monthly regional backup, NASA POWER weather
- Weather download script (`src/fetch_weather.py`)
- Data cleaning and merge, plus a Kaggle-style EDA for the class presentation (`notebooks/01_eda.ipynb`)
- Private GitHub repo for the group (OrcaDS/LamokCast)
- Class slide deck covering all six CRISP-DM steps (`presentation/LamokCast_CRISP-DM.pptx`); steps 4–6 are shown as planned
- EDA slide deck walking through `01_eda.ipynb` (`presentation/LamokCast_EDA.pptx`)

## Next up
- Merge PR #2 (EDA deck); decide whether to commit the deck build scripts in `presentation/build/`
- Feature engineering: 2–8 week weather lags, seasonality, lagged cases
- Train/test split (train 2016–2018, test 2019; 2020 separate)
- Models: baseline, SARIMA, Random Forest, XGBoost, plus evaluation (MAE/RMSE, outbreak weeks)
- Streamlit dashboard (forecasts + regional risk map)

## Open questions
- User to confirm switching the main data source to the DOH province data (Mendeley is national-only, so the range is 2016–2020)
