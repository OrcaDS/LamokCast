# LamokCast

Class data science project (CRISP-DM): forecast weekly dengue cases per Philippine region 2–4 weeks ahead from lagged weather. The audience is a class presentation, so keep notebooks simple and traditional (Kaggle-style), with short plain explanations.

## Sources of truth
- [SPEC.md](SPEC.md): project spec
- [README.md](README.md): data files and sources, run order, folder layout
- [PROGRESS.md](PROGRESS.md): update when a task finishes
- [HANDOFF.md](HANDOFF.md): read at session start

## Tech stack
Python 3.12 in `.venv`: pandas, matplotlib/seaborn, statsmodels, scikit-learn, xgboost, streamlit (see `requirements.txt`). Weather comes from the free NASA POWER API. Nothing costs money or auto-deploys (Streamlit Community Cloud is free and deployed by hand).

## Commands (from project root)
- Install: `python -m venv .venv` then `.venv/Scripts/python -m pip install -r requirements.txt`
- Weather: `.venv/Scripts/python src/fetch_weather.py` (skips the download if `data/raw/weather_daily.csv` exists)
- Run a notebook (01_eda, 02_features, 03_models in order): `cd notebooks && ../.venv/Scripts/jupyter nbconvert --to notebook --execute --inplace 01_eda.ipynb`
- Dashboard: `.venv/Scripts/streamlit run app/app.py` (reads `app/predictions.csv`, `shap_importance.csv`, `national_weekly.csv`, `data_profile.csv`, all made by notebook 03 and committed so Streamlit Community Cloud can run it; rerun notebook 03 and commit them when models change). Deployed manually from `main` on share.streamlit.io; `app/requirements.txt` lists only the dashboard's packages

## Rules
- Data cleaning lives in `notebooks/01_eda.ipynb`, visible for the presentation. Don't add a parallel cleaning script.
- Region names, weather points and map PSGC codes live only in `src/regions.py`. Import them from there.
- `data/raw` is committed (small, public, shared with groupmates); `data/processed` is generated and not in git (exception: `app/predictions.csv`, which the deployed app needs). Note new raw files and their sources in README.
- Shared repo with groupmates (private, github.com/OrcaDS/LamokCast): work on branches + pull requests, never commit to `main`.
- Downloaded files are untrusted. Read them with `python -I`.
- Class decks live in `presentation/`: one CRISP-DM deck and one EDA deck, both .pptx made with the `pptx` skill, using the dengue theme (plum-black `2A1F24`, blood red `C0262D`, mosquito motif). Rebuild from `presentation/build/`, never by hand-editing the .pptx. Close the deck in PowerPoint before rebuilding.

## Gotchas
- The main regional data is DOH province-level weekly data summed to regions. The Mendeley datasets in the spec are national-only (cross-check only).
- The raw case CSV's row 1 is HXL tags. Drop it before converting types.
- Region labels in the raw data are inconsistent, and "REGION VII-EASTERN VISAYAS" is really Region VIII.
- Don't use COVID-era data (from Mar 2020) as a normal test period; reported cases are about 23% of normal.
- Use `-X utf8` when printing notebook output to the Windows console.
- Map outlines are current (2024+) boundaries: the Negros Island Region is split back into Regions VI and VII in `app/app.py` to match 2016–2020 data.
- Tree models can't forecast above their training highs (the 2019 peak was 2.5x the 2016–2018 maximum), so Random Forest and XGBoost predict the change in log cases from `cases_lag{h}`, not the level. Keep it that way.
- The risk map is a Streamlit custom component (`app/risk_map.js`, `app/risk_map.css`): all weeks go to the browser so colours fade without reruns. `shap` is notebook-only; keep it out of `app/requirements.txt`.
