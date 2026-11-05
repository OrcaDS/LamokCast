# Handoff

**Date:** 2026-11-05 · **Last commit:** `ecd192a` "Add EDA slide deck" on branch `add-class-deck` (pushed; PR #2 open). `main` is at `6278419` (PR #1 merged).

## Goal
LamokCast, a class data science project following CRISP-DM: forecast weekly dengue cases per Philippine region 2–4 weeks ahead from lagged weather. Full spec: [SPEC.md](SPEC.md). Done so far: Business Understanding, Data Understanding (EDA), the cleaning part of Data Preparation, and two class slide decks.

## What was done
- Earlier: scaffold, raw data, `src/regions.py`, `src/fetch_weather.py`, and `notebooks/01_eda.ipynb` (cleaning + EDA → `data/processed/dengue_weather_weekly.csv`).
- This session: two class decks in `presentation/`, both with a dengue theme (plum-black and blood red, mosquito motif), native PowerPoint charts from the processed CSV, speaker notes, and the group names on the title slide:
  - `LamokCast_CRISP-DM.pptx` (14 slides): all six CRISP-DM steps; steps 4–6 are marked "Planned" with no results. Merged in PR #1.
  - `LamokCast_EDA.pptx` (15 slides): walks through `01_eda.ipynb`. In PR #2, open and mergeable.
- Installed on the PC (winget): LibreOffice 26.8 and Poppler 25.07, used for previewing slides as images.

## Current state
- **Works:** both decks build, pass the pptx skill's `validate.py`, and were visually checked.
- **Uncommitted:** `presentation/build/` holds the deck build scripts (`build_deck.js`, `eda_body.js`, `eda_data.json`, `package.json`), plus this HANDOFF.md. The working copy is on branch `add-class-deck`.
- **Not started:** lag features, modeling, evaluation, the Streamlit app (`app/` is empty).

## Decisions and why
- **Main case data is the DOH EpiDengue weekly data by province, summed to regions.** The Mendeley datasets are national-only, so they are used only as a cross-check. The range is 2016–2020. The user hasn't explicitly approved this switch yet.
- **Fake zeros:** a province-week 0 is treated as missing when nearby weeks (±4) have a median of 5 or more. That flagged 525 zeros. Gaps are filled by linear interpolation (836 province-weeks, 2.5%).
- **Region I weather point is Dagupan**, because San Fernando LU shares a NASA POWER grid cell with Baguio.
- **Weekly weather:** rain is summed, temperature and humidity averaged, over `W-SUN` weeks.
- **EDA style:** simple Kaggle-style notebook; cleaning stays inside the notebook.
- **Decks:** made as .pptx with the anthropic `pptx` skill (pptxgenjs). Two separate decks, one for CRISP-DM and one for EDA, as the user asked. They share three slides (cleaning, seasonality, regions). Group names (LN, FN): Gemoya, Kurt · Panes, Lawrence · Sumayang, Kiel Maveric.
- **Rain lag:** the deck uses the notebook's method (Spearman, per region, pre-COVID, averaged). Rain peaks at 5 weeks, correlation 0.23.

## Next steps (ordered)
1. User merges PR #2 (EDA deck). Then `git checkout main && git pull`.
2. Decide whether to commit `presentation/build/` (lets groupmates rebuild the decks) or delete it.
3. Data Preparation for modeling in `notebooks/02_*.ipynb`:
   - weather lags at 2–8 weeks
   - 4-week rolling rain
   - week of year
   - lagged cases (at least as far back as the forecast horizon)
   - target `log1p(cases)`
4. Splits: train 2016–2018, test 2019; report 2020 separately.
5. Models: baseline, SARIMA, Random Forest, XGBoost. Measure MAE and RMSE, plus outbreak weeks caught (above the region's 2016–2018 90th percentile).
6. Streamlit dashboard in `app/`.
7. Once results exist, update the CRISP-DM deck's "Planned" slides 10–13.

## Gotchas
- Raw case CSV row 1 is HXL tags. Drop it.
- Run Python via `.venv/Scripts/python`, with `-X utf8` when printing notebook output.
- pandas 3: text columns show as `str`.
- Single-week spikes (Region IX Aug 2019, VII Sep 2017, X 2017–18) are probably reporting backlogs and aren't handled yet.
- Temperature correlates most at 12+ week lags. That is seasonality, not cause.
- **Rebuilding the decks:** in `presentation/build/`, run `npm install`. Then run with `PPTX_SKILL=<pptx skill dir>` and `NODE_PATH=./node_modules`:
  - CRISP-DM deck: `node build_deck.js <out.pptx>`
  - EDA deck: make `build_eda.js` from the head of `build_deck.js` (everything before `(async () => {`, with the footer text changed to "Exploratory Data Analysis") followed by `eda_body.js`, then `node build_eda.js <out.pptx>`.
  - Close the deck in PowerPoint first, or the write fails with EBUSY.
- Previewing slides: `"C:/Program Files/LibreOffice/program/soffice.exe" --headless --convert-to pdf`, then Poppler's `pdftoppm` (under `%LOCALAPPDATA%/Microsoft/WinGet/Packages/oschwartz10612.Poppler_*/.../Library/bin/`). The skill's `soffice.py` wrapper assumes Linux.
- pptxgenjs table `margin` is in inches here; `[0, 8, 0, 8]` wrecked the tables.
- A git hook blocks Claude from merging PRs. The user clicks Merge.
