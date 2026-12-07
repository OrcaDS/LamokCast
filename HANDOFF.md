# Handoff

**Date:** 2026-12-07 · **Last commit:** `60f8aa4` on branch `add-features-notebook` (local, not pushed). `main` is at `54e58f4` (PRs #1 and #2 merged).

## Goal
LamokCast, a class data science project following CRISP-DM: forecast weekly dengue cases per Philippine region 2–4 weeks ahead from lagged weather. Full spec: [SPEC.md](SPEC.md). Done: Business Understanding, Data Understanding (EDA), data cleaning, two class decks (presented). Next: CRISP-DM steps 3 (model inputs) to 6.

## What was done this session
- Checked status: both deck PRs merged; nothing changed since 5 Nov.
- Published three private claude.ai pages for the user (not in the repo):
  - Roadmap: https://claude.ai/artifact/CRJFuEzfB9WW6D6RtikRoR (partly outdated: still shows deck updates, work split and unconfirmed data source)
  - Review of Kiel's two studies: https://claude.ai/artifact/XUWpqDSqZMCCxRFQ5RSK3P
  - Data profile: https://claude.ai/artifact/LSmdSS63SAf8gzUgs62HsB
- Switched to latest `main`, deleted local `add-class-deck` (merged; remote copy still exists), created branch `add-features-notebook`.
- Recorded the decisions below in PROGRESS.md and committed.

## Current state
- **Works:** `data/processed/dengue_weather_weekly.csv` (from `01_eda.ipynb`): 17 regions × 262 weeks = 4,454 rows, 2016-01-10 to 2021-01-10, no missing values. Columns: date, region, cases, rain_mm, temp_c, humidity_pct, year, month, week, covid_period. All data needed for modeling is in hand.
- **Not started:** `notebooks/02_features.ipynb`, models, evaluation, Streamlit app (`app/` empty).
- **Files touched:** PROGRESS.md, HANDOFF.md.

## Decisions and why
- **DOH province data (2016–2020) is confirmed** as the main case source. Mendeley is national-only.
- **Single-week spikes stay in** for the first model run; smooth only if they visibly hurt results.
- **Add "distance from 29 °C"** as an input: 29 °C is the optimal temperature for dengue spread, cited in Sy, Biggs et al. 2026, PLOS NTD (doi:10.1371/journal.pntd.0014356). Only 4% of region-weeks average ≥29 °C, so it mostly measures how far below.
- **Outbreak metric:** 2019 (test) has 341 of 884 region-weeks above the region's 2016–18 90th percentile. Report "caught X of 341" as well as a rate.
- **From the PLOS study:** reported cases can mislead by region (CAR over-reports, ARMM under-reports). Show per-region errors and flag CAR and BARMM on evaluation. Optional, lowest priority: add region elevation and population density from PSA.
- **Quezon City water study (Alfonso 2022):** background only; never mentions dengue.
- **Presentation is done:** no deck updates planned. **No work split:** the group works together.

## Next steps (ordered)
1. Build `notebooks/02_features.ipynb` on `add-features-notebook`, reading the processed CSV:
   - weather lags 2–8 weeks per region (rain, temp, humidity), built from `data/raw/weather_daily.csv` (starts Oct 2015) so early-2016 weeks keep their weather lags
   - 4-week rolling rain, week of year, distance from 29 °C
   - lagged cases at least as far back as the horizon (2–4 weeks); drop early weeks without case lags
   - target `log1p(cases)`
2. Split: train 2016–2018 (2,652 rows), test 2019 (884), 2020–Jan 2021 reported separately (918).
3. Models: baseline ("same as last week"), SARIMA, Random Forest, XGBoost. MAE, RMSE, outbreak weeks caught.
4. Streamlit dashboard in `app/` (forecasts + regional risk map), local only.
5. Ask the user before pushing or opening a PR. Optionally refresh the roadmap page.

## Gotchas
- Raw case CSV row 1 is HXL tags. Drop it. The raw DOH file has no patient ages (so no force-of-infection estimates); deaths column unused.
- Raw DOH rows are not in date order (last row is Nov 2020; data runs to Jan 2021).
- Run Python via `.venv/Scripts/python`, with `-X utf8` when printing; `-I` when reading downloaded files.
- pandas 3: text columns show as `str`.
- Temperature correlates most at 12+ week lags: seasonality, not cause.
- Max weekly rain 1,351 mm (Region II, Dec 2020): outside train/test; leave it.
- Decks: rebuild from `presentation/build/` (see git history of this file for the full recipe); close PowerPoint first.
- A git hook blocks Claude from merging PRs. The user clicks Merge.
