"""LamokCast dashboard: dengue forecasts and regional risk map.

Run from the project root:  .venv/Scripts/streamlit run app/app.py
Reads app/predictions.csv, shap_importance.csv, national_weekly.csv and data_profile.csv
(made by notebooks/03_models.ipynb; kept in git so Streamlit Cloud can run it).
"""
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
import streamlit as st

ROOT = Path(__file__).resolve().parents[1]
sys.path.append(str(ROOT / "src"))
from regions import REGION_PSGC  # noqa: E402

RED, PLUM, GRAY, BLUE = "#C0262D", "#2A1F24", "#9a8f94", "#2f63e0"
MODELS = ["XGBoost", "Random Forest", "SARIMA", "Baseline"]
PERIODS = {"2019 (test year)": "test", "2020 – Jan 2021 (COVID, check only)": "2020+"}

st.set_page_config(page_title="LamokCast", page_icon="🦟", layout="wide")


@st.cache_data
def load():
    p = pd.read_csv(ROOT / "app/predictions.csv", parse_dates=["date"])
    ratio = p["predicted"] / p["threshold"]
    p["level"] = np.select([ratio >= 1, ratio >= 0.7], ["Outbreak", "Watch"], "Normal")
    p["pct_of_line"] = 100 * ratio
    return p


@st.cache_data
def load_outlines():
    """Region outlines (2016–2020 borders: the 2024 Negros Island Region goes back to VI and VII) as SVG paths."""
    geo = ROOT / "data/raw/boundaries"
    country = json.loads((geo / "ph_regions.json").read_text(encoding="utf8"))
    nir = json.loads((geo / "ph_nir_provinces.json").read_text(encoding="utf8"))
    by_code = {code: region for region, code in REGION_PSGC.items()}
    polygons = {region: [] for region in REGION_PSGC}

    def add(region, geometry):
        c = geometry["coordinates"]
        polygons[region] += c if geometry["type"] == "MultiPolygon" else [c]

    for f in country["features"]:
        if f["properties"]["adm1_psgc"] in by_code:
            add(by_code[f["properties"]["adm1_psgc"]], f["geometry"])
    for f in nir["features"]:
        add("Region VI" if f["properties"]["adm2_en"] == "Negros Occidental" else "Region VII", f["geometry"])

    assert all(polygons.values()), "a region has no outline"

    # Flat projection to SVG paths (1 unit = 0.01 degree; longitude shrunk by cos 12° so shapes look right)
    pts = [xy for c in polygons.values() for poly in c for ring in poly for xy in ring]
    lon0, lat1 = min(x for x, _ in pts), max(y for _, y in pts)
    squash = np.cos(np.radians(12))
    paths, lat_mid = {}, {}
    for region, c in polygons.items():
        d = []
        for poly in c:
            for ring in poly:
                ring_xy = []
                for lon, lat in ring:
                    xy = (round((lon - lon0) * squash * 100), round((lat1 - lat) * 100))
                    if not ring_xy or xy != ring_xy[-1]:
                        ring_xy.append(xy)
                if len(ring_xy) > 3:
                    d.append("M" + "L".join(f"{x},{y}" for x, y in ring_xy) + "Z")
        paths[region] = "".join(d)
        lat_mid[region] = np.mean([lat for poly in c for ring in poly for _, lat in ring])
    width = round((max(x for x, _ in pts) - lon0) * squash * 100)
    height = round((lat1 - min(y for _, y in pts)) * 100)
    return {"paths": paths, "north_to_south": sorted(paths, key=lambda r: -lat_mid[r]),
            "viewbox": f"0 0 {width} {height}"}


@st.cache_data
def load_about():
    return (pd.read_csv(ROOT / "app/national_weekly.csv", parse_dates=["date"]),
            pd.read_csv(ROOT / "app/data_profile.csv", index_col=0),
            pd.read_csv(ROOT / "app/shap_importance.csv"))


APP = Path(__file__).parent
risk_map = st.components.v2.component(
    "lamokcast_risk_map",
    html="""
<div id="lc">
  <div class="top">
    <button id="play" type="button">▶ Play</button>
    <input id="slider" type="range" min="0" step="1" aria-label="Week">
    <div id="wk" class="wk"></div>
  </div>
  <div class="metrics">
    <div><span>Regions forecast in outbreak</span><b id="m1"></b></div>
    <div><span>Forecast cases, all regions</span><b id="m2"></b></div>
    <div><span>Actual cases, all regions</span><b id="m3"></b></div>
  </div>
  <div class="main">
    <div class="mapbox">
      <svg id="map" role="img" aria-label="Map of Philippine regions coloured by forecast risk"></svg>
      <div class="legend"><span>Forecast, % of outbreak line</span>
        <span class="grad"><i style="left:0">0</i><i style="left:35%">70</i><i style="left:50%">100</i><i style="left:100%">200+</i></span></div>
      <div id="tip" class="tip"></div>
    </div>
    <div id="bars" class="bars"><div class="head">Forecast as % of outbreak line (dashed = 100%, black tick = actual). North to south.</div></div>
  </div>
  <div class="tshead"><b id="tstitle"></b>
    <span class="key"><b style="background:#C0262D"></b>actual<b style="background:#2f63e0"></b>forecast</span>
    <span class="key">Click a region to see it here; click again for all regions. Click the chart to jump to a week.</span></div>
  <svg id="ts" role="img" aria-label="Weekly forecast and actual cases"></svg>
</div>
""",
    css=(APP / "risk_map.css").read_text(encoding="utf8"),
    js=(APP / "risk_map.js").read_text(encoding="utf8"),
)


def feature_name(col):
    """Plain label for a model feature, e.g. rain_4wk_lag5 -> 'Rain, 4-week total, 5 wk before'."""
    if col.startswith("region_"):
        return "Region is " + col[7:]
    if col == "week":
        return "Week of the year"
    name, lag = col.rsplit("_lag", 1)
    label = {"cases": "Cases", "rain_mm": "Rain", "rain_4wk": "Rain, 4-week total", "temp_c": "Temperature",
             "dist_29c": "Distance from 29 °C", "humidity_pct": "Humidity"}[name]
    return f"{label}, {lag} wk before"


pred = load()
shapes = load_outlines()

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

tab_about, tab_map, tab_region, tab_scores = st.tabs(["About the data", "Risk map", "Region forecast", "Model scores"])

# ---- About the data ----------------------------------------------------------
with tab_about:
    national, profile, shap_imp = load_about()
    yr = national["date"].dt.year
    peak, before = national.loc[yr == 2019, "cases"].max(), national.loc[yr <= 2018, "cases"].max()

    st.subheader("Why forecast dengue?")
    st.markdown(
        "Dengue is spread by *Aedes* mosquitoes, which breed in water left after rain. In 2019 the Philippines had "
        "its worst dengue year in this data, and the Department of Health declared a national dengue epidemic. "
        "Hospitals and local governments need **a few weeks of warning** to prepare beds, staff and "
        "clean-up drives, so LamokCast forecasts each region's weekly cases **2–4 weeks ahead**.")
    c1, c2, c3 = st.columns(3)
    c1.metric("Worst week of 2019, whole country", f"{peak:,.0f} cases")
    c2.metric("Worst week of 2016–2018", f"{before:,.0f} cases", f"2019 was {peak / before:.1f}× higher",
              delta_color="off")
    c3.metric("Cases reported, Jan 2016 – Jan 2021", f"{national['cases'].sum():,.0f}")
    fig = px.area(national, x="date", y="cases", height=300, color_discrete_sequence=[RED],
                  labels={"date": "", "cases": "weekly cases, whole country"})
    fig.add_vrect(x0="2019-01-01", x1="2019-12-31", fillcolor=RED, opacity=0.08, line_width=0,
                  annotation_text="2019: test year", annotation_position="top left")
    fig.add_vrect(x0="2020-03-15", x1="2021-01-10", fillcolor=GRAY, opacity=0.15, line_width=0,
                  annotation_text="COVID: fewer cases reported", annotation_position="top left")
    fig.update_layout(margin=dict(l=10, r=10, t=10, b=10))
    st.plotly_chart(fig, width="stretch")

    st.subheader("The dataset")
    st.markdown(
        f"One row = **one region in one week**: {profile.loc['cases', 'count']:,.0f} rows "
        f"({pred['region'].nunique()} regions × {national.shape[0]} weeks, Jan 2016 – Jan 2021).\n"
        "- **Dengue cases:** DOH EpiDengue weekly cases by province (via HDX), added up to regions.\n"
        "- **Weather:** NASA POWER daily weather at one city per region, turned into weekly total rain and average temperature and humidity.\n"
        "- **Split:** models learn from 2016–2018, are tested on 2019, and 2020 – Jan 2021 is only a check "
        "(COVID lockdowns cut reported cases to about a quarter of normal).")
    st.dataframe(
        profile.rename(index={"cases": "Dengue cases per week", "rain_mm": "Rain (mm per week)",
                              "temp_c": "Temperature (°C)", "humidity_pct": "Humidity (%)"}),
        width="stretch",
        column_config={"count": st.column_config.NumberColumn("Rows", format="%d"),
                       "missing": "Missing", "mean": "Average", "std": "Spread (std)", "min": "Min",
                       "25%": "25%", "50%": "Median", "75%": "75%", "max": "Max"})
    st.caption("Known limits: CAR may over-report and BARMM under-report dengue (2026 PLOS study); "
               "weather is from one point per region, not the whole region.")

    st.markdown("##### Features the models use, and why")
    st.markdown("""
| Feature | What it is | Why we use it |
|---|---|---|
| **Past cases** | Cases in the region 2–8 weeks before | An outbreak that has started tends to keep going: the strongest clue about future cases |
| **Rain** | Total rain in one week, 2–8 weeks before | Rain fills containers and puddles where *Aedes* mosquitoes lay eggs |
| **Rain, 4-week total** | Rain over the last 4 weeks, 2–8 weeks before | Breeding water builds up over several weeks, so one wet month matters more than one wet day |
| **Temperature** | Average temperature, 2–8 weeks before | Warmth speeds up mosquito growth and how fast the virus develops inside the mosquito |
| **Distance from 29&nbsp;°C** | How far the temperature is from 29 °C | 29 °C is about the best temperature for dengue spread (Sy, Biggs et al. 2026, PLOS NTD) |
| **Humidity** | Average humidity, 2–8 weeks before | Mosquitoes live longer in humid air, so they have more time to spread the virus |
| **Week of the year** | 1–53 | Dengue has a season: cases peak in the rainy months, July–September |
| **Region** | Which of the 17 regions | Regions differ in population and usual case levels (tree models only) |
""")
    st.markdown(
        "- **Why 2–8 weeks back?** Rain and heat take weeks to turn into cases: eggs become biting mosquitoes, the "
        "virus grows inside the mosquito, then inside a person before they get sick and are reported. "
        "A forecast **h weeks ahead** may only use values at least h weeks old, so it never sees the future.\n"
        "- **Target:** cases are put on a log scale, log(cases + 1). A few huge outbreak weeks make raw counts very "
        "skewed, and the log lets big and small regions be modelled together. Random Forest and XGBoost predict the "
        "**change** from the latest known week, not the count itself: tree models can't forecast above their "
        "training highs, and 2019 peaked at 2.5× the 2016–2018 high. A change has no such ceiling.\n"
        "- **Left out:** population density and water supply. They hardly change from week to week and have no "
        "weekly source; the region feature already covers fixed differences between regions.")

    st.subheader("What drives the forecast? (SHAP)")
    s = shap_imp[shap_imp["horizon"] == horizon]
    groups = s.groupby("group")["mean_abs_shap"].sum().sort_values()
    share = 100 * groups / groups.sum()
    weather = share[["Rain", "Temperature", "Humidity"]].sum()
    st.markdown(
        f"**SHAP** splits every XGBoost forecast into one piece per feature: how much that feature pushed the "
        f"forecast of the change in cases up or down. Averaged over 2019, for forecasts **{horizon} weeks ahead**, past cases give "
        f"**{share['Past cases']:.0f}%** of the push and weather (rain, temperature, humidity) "
        f"**{weather:.0f}%**. Change the horizon in the sidebar to compare.")
    left, right = st.columns(2)
    fig = px.bar(share.reset_index(), x="mean_abs_shap", y="group", orientation="h", height=320,
                 color_discrete_sequence=[BLUE], text_auto=".0f",
                 labels={"mean_abs_shap": "share of the total push (%)", "group": ""},
                 title="By feature group")
    fig.update_layout(margin=dict(l=10, r=10, t=40, b=10))
    left.plotly_chart(fig, width="stretch")
    top = s.nlargest(12, "mean_abs_shap").assign(feature=lambda d: d["feature"].map(feature_name))
    fig = px.bar(top, x="mean_abs_shap", y="feature", color="group", orientation="h", height=320,
                 labels={"mean_abs_shap": "average push (log cases)", "feature": "", "group": ""},
                 title="Top 12 single features")
    fig.update_layout(margin=dict(l=10, r=10, t=40, b=10), barmode="relative",
                      yaxis=dict(categoryorder="array", categoryarray=top["feature"].iloc[::-1].tolist()))
    right.plotly_chart(fig, width="stretch")
    st.caption("SHAP is shown for XGBoost, whatever model is picked in the sidebar. "
               "Past cases tell the model where the wave stands; season and weather say whether it will grow or fade.")

# ---- Risk map --------------------------------------------------------------
with tab_map:
    v = view.sort_values("date")
    wide = {col: v.pivot(index="date", columns="region", values=col) for col in ["predicted", "cases", "pct_of_line"]}
    nat = v.groupby("date")[["cases", "predicted"]].sum()
    dates = nat.index
    risk_map(key="risk_map", data={
        "weeks": [d.strftime("%Y-%m-%d") for d in dates],
        "labels": [d.strftime("%d %b %Y") for d in dates],
        "months": [d.strftime("%b %Y") if d.month == 1 or d == dates[0] else d.strftime("%b") for d in dates],
        "start": int(nat["predicted"].to_numpy().argmax()),
        "nat_cases": nat["cases"].round().tolist(), "nat_pred": nat["predicted"].round().tolist(),
        "viewbox": shapes["viewbox"],
        "regions": [{"name": r, "path": shapes["paths"][r],
                     "threshold": float(v.loc[v["region"] == r, "threshold"].iloc[0]),
                     "pred": wide["predicted"][r].round(1).tolist(), "cases": wide["cases"][r].tolist(),
                     "pct": wide["pct_of_line"][r].round(1).tolist()} for r in shapes["north_to_south"]],
    })
    st.caption("Each region is coloured by its forecast compared with its own outbreak line, so small and large "
               "regions are comparable. Red = at the outbreak line; darker = further above. "
               "Press Play to watch the weeks go by; colours fade from week to week.")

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
