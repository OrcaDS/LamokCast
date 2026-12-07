"""LamokCast dashboard: dengue forecasts and regional risk map.

Run from the project root:  .venv/Scripts/streamlit run app/app.py
Reads data/processed/predictions.csv (made by notebooks/03_models.ipynb).
"""
import sys
from pathlib import Path

import numpy as np
import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
import streamlit as st

ROOT = Path(__file__).resolve().parents[1]
sys.path.append(str(ROOT / "src"))
from regions import REGION_POINTS  # noqa: E402

RED, PLUM, GRAY, BLUE = "#C0262D", "#2A1F24", "#9a8f94", "#2f63e0"
LEVELS = {"Outbreak": RED, "Watch": "#e8a33d", "Normal": "#5b9c7a"}
MODELS = ["XGBoost", "Random Forest", "SARIMA", "Baseline"]
PERIODS = {"2019 (test year)": "test", "2020 – Jan 2021 (COVID, check only)": "2020+"}

st.set_page_config(page_title="LamokCast", page_icon="🦟", layout="wide")


@st.cache_data
def load():
    p = pd.read_csv(ROOT / "data/processed/predictions.csv", parse_dates=["date"])
    ratio = p["predicted"] / p["threshold"]
    p["level"] = np.select([ratio >= 1, ratio >= 0.7], ["Outbreak", "Watch"], "Normal")
    return p


pred = load()

# ---- Sidebar -------------------------------------------------------------
st.sidebar.title("🦟 LamokCast")
st.sidebar.caption("Weekly dengue forecasts per Philippine region from past cases and weather.")
model = st.sidebar.selectbox("Model", MODELS)
horizon = st.sidebar.radio("Forecast made how many weeks ahead?", [2, 3, 4], index=2, horizontal=True)
period = PERIODS[st.sidebar.radio("Period", list(PERIODS))]
st.sidebar.markdown(
    "**Risk levels** compare the forecast with the region's outbreak line "
    "(its 2016–2018 90th percentile of weekly cases):\n"
    "- **Outbreak**: forecast above the line\n- **Watch**: 70–100% of the line\n- **Normal**: below 70%")

view = pred[(pred["model"] == model) & (pred["horizon"] == horizon) & (pred["split"] == period)]

st.title("Dengue forecasts by region")
st.caption(f"{model}, forecasts made {horizon} weeks ahead. Data: DOH weekly dengue cases, NASA POWER weather. "
           "A class project: forecasts are for past weeks, to show how well the models would have done.")

tab_map, tab_region, tab_scores = st.tabs(["Risk map", "Region forecast", "Model scores"])

# ---- Risk map --------------------------------------------------------------
with tab_map:
    dates = sorted(view["date"].dt.date.unique())
    default = max(dates, key=lambda d: view.loc[view["date"].dt.date == d, "predicted"].sum())
    week = st.select_slider("Week (ending Sunday)", options=dates, value=default,
                            format_func=lambda d: d.strftime("%d %b %Y"))
    wk = view[view["date"].dt.date == week].copy()
    wk["lat"] = wk["region"].map(lambda r: REGION_POINTS[r][1])
    wk["lon"] = wk["region"].map(lambda r: REGION_POINTS[r][2])
    wk["city"] = wk["region"].map(lambda r: REGION_POINTS[r][0])

    c1, c2, c3 = st.columns(3)
    c1.metric("Regions forecast in outbreak", f"{(wk['level'] == 'Outbreak').sum()} of {len(wk)}")
    c2.metric("Forecast cases, all regions", f"{wk['predicted'].sum():,.0f}")
    c3.metric("Actual cases, all regions", f"{wk['cases'].sum():,.0f}")

    left, right = st.columns([3, 2])
    with left:
        fig = px.scatter_map(
            wk, lat="lat", lon="lon", size="predicted", color="level", color_discrete_map=LEVELS,
            category_orders={"level": list(LEVELS)}, size_max=45, zoom=4.3, height=620,
            center={"lat": 12.3, "lon": 122.5}, map_style="carto-positron",
            hover_name="region", hover_data={"city": True, "predicted": ":,.0f", "cases": ":,.0f",
                                             "threshold": ":,.0f", "lat": False, "lon": False, "level": False})
        fig.update_layout(margin=dict(l=0, r=0, t=0, b=0), legend=dict(title="Risk", y=0.98, x=0.01))
        st.plotly_chart(fig, width="stretch")
        st.caption("Each circle is one region, placed at its center city. Circle size = forecast cases.")
    with right:
        table = (wk.sort_values("predicted", ascending=False)
                 [["region", "level", "predicted", "cases", "threshold"]]
                 .rename(columns={"region": "Region", "level": "Risk", "predicted": "Forecast",
                                  "cases": "Actual", "threshold": "Outbreak line"}))
        st.dataframe(table.round(0), hide_index=True, width="stretch", height=620,
                     column_config={c: st.column_config.NumberColumn(format="%d")
                                    for c in ["Forecast", "Actual", "Outbreak line"]})

# ---- Region forecast -------------------------------------------------------
with tab_region:
    region = st.selectbox("Region", sorted(view["region"].unique(), key=lambda r: (r != "NCR", r)))
    r = view[view["region"] == region]
    base = pred[(pred["model"] == "Baseline") & (pred["horizon"] == horizon)
                & (pred["split"] == period) & (pred["region"] == region)]

    fig = go.Figure()
    fig.add_hline(y=r["threshold"].iloc[0], line_dash="dash", line_color=GRAY,
                  annotation_text="outbreak line", annotation_position="top left")
    fig.add_scatter(x=r["date"], y=r["cases"], name="Actual", line=dict(color=RED, width=3))
    if model != "Baseline":
        fig.add_scatter(x=base["date"], y=base["predicted"], name="Baseline", line=dict(color=GRAY, width=1.5))
    fig.add_scatter(x=r["date"], y=r["predicted"], name=model, line=dict(color=BLUE, width=2.5))
    fig.update_layout(height=460, yaxis_title="weekly cases", hovermode="x unified",
                      legend=dict(orientation="h", y=1.08), margin=dict(l=10, r=10, t=40, b=10))
    st.plotly_chart(fig, width="stretch")

    out = r["cases"] > r["threshold"]
    alarm = r["predicted"] > r["threshold"]
    c1, c2, c3 = st.columns(3)
    c1.metric("Average miss (MAE)", f"{(r['predicted'] - r['cases']).abs().mean():,.0f} cases/week",
              f"{(r['predicted'] - r['cases']).abs().mean() - (base['predicted'] - base['cases']).abs().mean():+,.0f} vs baseline",
              delta_color="inverse")
    c2.metric("Outbreak weeks caught", f"{(out & alarm).sum()} of {out.sum()}")
    c3.metric("False alarms", f"{(~out & alarm).sum()}")

# ---- Model scores ----------------------------------------------------------
with tab_scores:
    p = pred[pred["split"] == period]
    err = p["predicted"] - p["cases"]
    out = p["cases"] > p["threshold"]
    alarm = p["predicted"] > p["threshold"]
    scores = (pd.DataFrame({"horizon": p["horizon"], "model": p["model"], "abs": err.abs(), "sq": err ** 2,
                            "caught": out & alarm, "outbreak": out, "false": ~out & alarm})
              .groupby(["horizon", "model"])
              .agg(MAE=("abs", "mean"), RMSE=("sq", lambda s: np.sqrt(s.mean())), caught=("caught", "sum"),
                   outbreak_weeks=("outbreak", "sum"), false_alarms=("false", "sum"))
              .reset_index())
    scores = scores.sort_values(["horizon", "model"], key=lambda c: c.map(MODELS.index) if c.name == "model" else c)

    fig = px.bar(scores, x="horizon", y="MAE", color="model", barmode="group", height=380,
                 color_discrete_map={"XGBoost": BLUE, "Random Forest": "#1baf7a", "SARIMA": "#e8a33d", "Baseline": GRAY},
                 labels={"horizon": "weeks ahead", "MAE": "average miss (cases per region-week)"})
    fig.update_xaxes(type="category")
    fig.update_layout(margin=dict(l=10, r=10, t=10, b=10))
    st.plotly_chart(fig, width="stretch")
    st.dataframe(scores.round(1), hide_index=True, width="stretch",
                 column_config={"horizon": "Weeks ahead", "model": "Model", "caught": "Outbreak weeks caught",
                                "outbreak_weeks": "Outbreak weeks", "false_alarms": "False alarms"})
    st.caption("Lower MAE and RMSE are better. RMSE punishes big misses more. "
               "Outbreak week = actual cases above the region's 2016–2018 90th percentile.")
