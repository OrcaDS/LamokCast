# Handoff

**Date:** 2026-11-05 · **Last commit:** none. Git is set up on `main` with no commits, and nothing is committed yet.

## Goal
LamokCast, a class data science project following CRISP-DM: forecast weekly dengue cases per Philippine region 2–4 weeks ahead from lagged weather. Full spec: [SPEC.md](SPEC.md). Steps done so far: Business Understanding, Data Understanding (EDA) and the cleaning part of Data Preparation.

## What was done
- Project scaffold: folders, `requirements.txt`, `.gitignore`, a `.venv` with every package installed, and `README.md`.
- Data downloaded into `data/raw/`. The README lists each file and its source.
- `src/regions.py`: maps the messy raw region labels to standard names, and sets one weather point (city) per region.
- `src/fetch_weather.py`: downloads NASA POWER daily weather from 2015-10-26 to 2023-12-31 into `data/raw/weather_daily.csv`. It asserts that no two regions get identical weather.
- `notebooks/01_eda.ipynb`: a Kaggle-style notebook for the class presentation. It loads and inspects the data, cleans it step by step, saves `data/processed/dengue_weather_weekly.csv`, then runs the EDA and lists key findings.

## Current state
- **Works:** `python src/fetch_weather.py`, then run the notebook. It executes end to end.
- **Output:** `data/processed/dengue_weather_weekly.csv`, 4,454 rows (17 regions × 262 weeks, 2016-01-10 to 2021-01-10). Columns: date, region, cases, rain_mm, temp_c, humidity_pct, year, month, week, covid_period.
- **Repo:** private GitHub repo OrcaDS/LamokCast created; raw data committed; requirements pinned.
- **Not started:** lag features, modeling, evaluation, the Streamlit app (`app/` is empty).

## Decisions and why
- **Main case data is the DOH EpiDengue weekly data by province (HDX, via a GitHub mirror), summed to regions.** Both Mendeley datasets in the spec are national-only. Mendeley is used only as a cross-check, including the cumulative-to-weekly conversion. The regional data ends in Jan 2021, so the range is 2016–2020, not the spec's 2017–2023. The user hasn't explicitly approved this switch yet.
- **Fake zeros:** a province-week with 0 cases is treated as missing when the median of nearby non-zero weeks (±4 weeks) is at least 5. That flagged 525 zeros. Missing values are then filled by linear interpolation; 836 province-weeks were filled in all (2.5%).
- **Region I weather point is Dagupan, not San Fernando LU.** San Fernando shares a NASA POWER grid cell with Baguio (CAR).
- **Raw Eastern Visayas label:** the raw label "REGION VII-EASTERN VISAYAS" is mapped to Region VIII.
- **Weekly weather:** rain is summed and temperature and humidity are averaged, over 7-day weeks ending Sunday (`W-SUN`), the same as the DOH week labels.
- **EDA style:** the user asked for a simple, traditional Kaggle-style EDA for a class presentation. Keep charts basic (seaborn/matplotlib), keep explanations short, and do the cleaning inside the notebook. There is no separate cleaning script; it was deleted on purpose.

## Next steps (ordered)
1. Data Preparation for modeling, in a new `notebooks/02_*.ipynb`:
   - lag features of rain, temperature and humidity at 2–8 weeks
   - rolling 4-week rain totals
   - week-of-year features
   - lagged cases (lags at least the forecast horizon)
   - target `log1p(cases)`
2. Splits: train 2016–2018, test 2019. Report 2020 (COVID) separately or flag it.
3. Models: the "same as last week" baseline, then SARIMA, Random Forest and XGBoost. Measure MAE and RMSE, plus how well each catches outbreak weeks. Outbreak week means cases above the region's 2016–2018 90th percentile.
4. Streamlit dashboard in `app/`.
5. Work on branches + PRs (user clicks Merge).

## Gotchas
- The raw case CSV's row 1 is HXL tags (`#adm2+name`…). Drop it, or every column loads as text.
- The notebook builder script lived in the session scratchpad and is gone. Edit `notebooks/01_eda.ipynb` directly, then re-run it with `.venv/Scripts/jupyter nbconvert --to notebook --execute --inplace 01_eda.ipynb` from `notebooks/`.
- Run Python through `.venv/Scripts/python`. On Windows, use `-X utf8` when printing notebook outputs, or arrow characters crash the cp1252 console.
- pandas here is version 3: text columns show as `str`, not `object`.
- Some single-week spikes remain (Region IX Aug 2019, VII Sep 2017, X 2017–18). They are probably reporting backlogs and aren't handled yet.
- Temperature correlates most at 12+ week lags. That is seasonality, not a real effect.
