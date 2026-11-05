"""Download daily weather per region from NASA POWER.

Run from the project root:  python src/fetch_weather.py
Output: data/raw/weather_daily.csv  (weekly aggregation happens in notebooks/01_eda.ipynb)
"""
from pathlib import Path

import pandas as pd
import requests

from regions import REGION_POINTS

ROOT = Path(__file__).resolve().parents[1]
API = "https://power.larc.nasa.gov/api/temporal/daily/point"
PARAMS = {"PRECTOTCORR": "rain_mm", "T2M": "temp_c", "RH2M": "humidity_pct"}
# Starts 2 months before the case data (Jan 2016) so 8-week lags exist from week 1.
START, END = "20151026", "20231231"  # Monday..Sunday, so every week has 7 days


def fetch_region(region, lat, lon):
    r = requests.get(API, params={
        "parameters": ",".join(PARAMS), "community": "AG", "latitude": lat, "longitude": lon,
        "start": START, "end": END, "format": "JSON",
    }, timeout=120)
    r.raise_for_status()
    p = r.json()["properties"]["parameter"]
    df = pd.DataFrame({PARAMS[k]: p[k] for k in PARAMS})
    df.index = pd.to_datetime(df.index, format="%Y%m%d")
    df = df.mask(df <= -999)  # POWER fill value for missing days
    return df.rename_axis("date").reset_index().assign(region=region)


if __name__ == "__main__":
    out_daily = ROOT / "data/raw/weather_daily.csv"
    if out_daily.exists():
        daily = pd.read_csv(out_daily, parse_dates=["date"])
    else:
        frames = []
        for region, (city, lat, lon) in REGION_POINTS.items():
            print(f"fetching {region} ({city})")
            frames.append(fetch_region(region, lat, lon))
        daily = pd.concat(frames, ignore_index=True)
        daily.to_csv(out_daily, index=False)

    print("missing daily values:\n", daily.isna().sum().to_string())
    series = daily.pivot(index="date", columns="region", values="rain_mm").T
    assert not series.duplicated().any(), f"identical weather (same grid cell): {list(series.index[series.duplicated(keep=False)])}"
