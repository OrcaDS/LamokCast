# LamokCast: Forecasting Weekly Dengue Cases in Philippine Regions Using Weather Patterns

Predict dengue cases in each Philippine region a few weeks ahead by learning how past rainfall, temperature, and humidity lead to mosquito breeding and outbreaks.

## Methodology: CRISP-DM

### 1. Business Understanding
Help regional health offices prepare for dengue spikes 2–4 weeks early, with success defined as beating a simple "same as last week" baseline.

### 2. Data Understanding
Explore weekly dengue cases and weather by region, looking at seasonality, rainy-season peaks, the 2019 epidemic, and the COVID-era reporting drop.

### 3. Data Preparation
Merge cases and weather by region and week, fix missing values, convert cumulative counts to weekly cases, and create lagged weather features (2–8 weeks back).

### 4. Modeling
Compare a baseline against SARIMA, Random Forest, and XGBoost.

### 5. Evaluation
Use time-based train/test splits and measure MAE/RMSE, plus how well each model catches outbreak weeks.

### 6. Deployment
Build a Streamlit dashboard showing next weeks' forecasts and a regional risk map.

## Dataset Sources

- **Dengue cases:** Philippine Epidemiological Data (2017–2023), weekly cases from DOH surveillance, University of Mindanao, on Mendeley Data.
- **Backup/supplement:** Philippines Dengue Cases 2016–2020 (monthly, by region) on Kaggle.
- **Weather:** NASA POWER API, free daily rainfall, temperature, and humidity for any location.
- **Supporting literature:** "Correlations of dengue cases with climate variables in the Philippines" (Samahang Pisika ng Pilipinas proceedings), which found lagged weather effects of several weeks.
