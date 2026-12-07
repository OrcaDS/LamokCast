# LamokCast

Forecasting weekly dengue cases in Philippine regions from weather patterns. See [SPEC.md](SPEC.md).

## Setup

```
git clone https://github.com/OrcaDS/LamokCast.git
cd LamokCast
python -m venv .venv
.venv\Scripts\activate          # Mac/Linux: source .venv/bin/activate
pip install -r requirements.txt
```

The raw data is already in `data/raw/`, so you can open `notebooks/01_eda.ipynb` and run it right away.
Use Python 3.12 (the versions in `requirements.txt` are tested on it).

## Working together

- Don't commit straight to `main`. Make a branch (`git checkout -b your-name/what-you-are-doing`),
  push it, and open a pull request for the others to look at.
- `git pull` on `main` before starting new work.
- Notebooks conflict badly when two people edit the same one. Make your own notebook
  (e.g. `notebooks/02_features_<name>.ipynb`) instead of editing someone else's at the same time.

## Run order

```
python src/fetch_weather.py              # NASA POWER daily weather, one city per region
jupyter notebook notebooks/01_eda.ipynb  # cleaning + merge (saves data/processed/), then EDA
jupyter notebook notebooks/02_features.ipynb  # lag features + split (saves features.csv)
jupyter notebook notebooks/03_models.ipynb    # 4 models + scores + SHAP (saves app/predictions.csv and the About-tab files, ~3 min)
streamlit run app/app.py                      # dashboard in the browser
```

## Data

These are in `data/raw/` (small, public sources, committed so everyone has the same data):

| File | Source | Used for |
|---|---|---|
| `doh_epi_dengue_2016_2021.csv` | DOH EpiDengue weekly cases by province (HDX), via [GitHub mirror](https://raw.githubusercontent.com/FranzElwynAnicas/Data-Analysis-1/main/doh-epi-dengue-data-2016-2021.csv) | **main regional weekly series** |
| `dengue_dataset.xlsx`, `imputed_dengue.csv` | [Mendeley: Philippine Dengue Cases](https://data.mendeley.com/datasets/rbr7mjgpy5/3) (national, cumulative) | cross-check |
| `diseases_2017_2023.xlsx` | [Mendeley: Philippine Epidemiological Data](https://data.mendeley.com/datasets/v98325dpxv/1) (national, 19 diseases) | not used yet |
| `ph_dengue_regional_monthly_2016_2020.csv` | Kaggle "Dengue Cases in the Philippines" 2016–2020, via [GitHub mirror](https://raw.githubusercontent.com/GabrielPLeite/DATASETS/main/ph_dengue_cases2016-2020.csv) | backup (monthly) |
| `weather_daily.csv` | made by `src/fetch_weather.py` | |
| `boundaries/ph_regions.json`, `boundaries/ph_nir_provinces.json` | [faeldon/philippines-json-maps](https://github.com/faeldon/philippines-json-maps) (PSA/NAMRIA boundaries, MIT), low-res region and Negros Island Region province outlines | dashboard map |

The Mendeley datasets in the spec are national totals only, so regional forecasting uses the DOH
province-level data summed to regions.

## Layout

- `data/raw/` – downloaded datasets (in git; don't edit by hand)
- `data/processed/` – cleaned/merged data (not in git)
- `notebooks/` – exploration and modeling notebooks
- `src/` – reusable scripts (data fetching, features)
- `app/` – Streamlit dashboard
