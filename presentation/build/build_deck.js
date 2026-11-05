// Builds the LamokCast CRISP-DM class deck. Numbers come from data/processed/dengue_weather_weekly.csv
// (computed in the session) and the EDA notebook findings.
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa");
const gi = { GiMosquito: require("react-icons/fa6").FaMosquito };
const { applyTheme } = require(process.env.PPTX_SKILL + "/scripts/apply_theme.js");

const OUT = process.argv[2];

const THEME = {
  name: "LamokCast",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1E1A1D", lt1: "FFFFFF", dk2: "2A1F24", lt2: "FBEEEC",
    accent1: "C0262D", accent2: "7A1219", accent3: "2E86AB", accent4: "F0A202",
    accent5: "8C7F82", accent6: "5E5458", hlink: "C0262D", folHlink: "5E5458",
  },
};
const H = THEME.colors; // hex, for chart options that only take hex

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
pres.title = "LamokCast: CRISP-DM project overview";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;

// ---------- icons ----------
const iconCache = {};
async function icon(Icon, color = "#FFFFFF") {
  const key = Icon.name + color;
  if (!iconCache[key]) {
    const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Icon, { size: 256, color }));
    const buf = await sharp(Buffer.from(svg)).resize(256, 256).png().toBuffer();
    iconCache[key] = "image/png;base64," + buf.toString("base64");
  }
  return iconCache[key];
}
async function iconCircle(slide, Icon, x, y, d, fill = C.accent1, name = "icon") {
  slide.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { type: "none" }, objectName: name + " circle" });
  const p = d * 0.24;
  slide.addImage({ data: await icon(Icon), x: x + p, y: y + p, w: d - 2 * p, h: d - 2 * p, objectName: name, altText: name });
}
function card(slide, x, y, w, h, fill = C.background2, name = "card") {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: fill }, line: { type: "none" }, objectName: name });
}
function text(slide, t, o) {
  slide.addText(t, { isTextBox: true, margin: 0, valign: "top", fontSize: 14, color: C.text1, ...o });
}
const STATUS = {
  Done: { fill: C.text2, color: C.background1 },
  "In progress": { fill: C.accent4, color: C.text1 },
  Next: { fill: C.accent4, color: C.text1 },
  Planned: { fill: C.background2, color: C.text2 },
};
function pill(slide, status) {
  const s = STATUS[status];
  slide.addText(status.toUpperCase(), {
    shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.18, x: 11.03, y: 0.4, w: 1.7, h: 0.38,
    fill: { color: s.fill }, line: { type: "none" }, color: s.color, fontSize: 11, bold: true,
    align: "center", valign: "middle", margin: 0, charSpacing: 1, objectName: "status " + status,
  });
}

// ---------- layouts ----------
const M = 0.6, W = 13.333, CW = W - 2 * M;
function defineLayouts(MOSQ) {
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: C.background1 },
  objects: [
    { placeholder: { options: { name: "kicker", type: "body", x: M, y: 0.4, w: 9.5, h: 0.38, fontSize: 13, bold: true, color: C.accent1, margin: 0, valign: "middle", charSpacing: 1 }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: M, y: 0.85, w: CW, h: 0.85, fontSize: 32, bold: true, color: C.text1, align: "left", margin: 0, valign: "top" }, text: "" } },
    { image: { x: M, y: 6.92, w: 0.32, h: 0.32, data: MOSQ, altText: "Mosquito mark" } },
    { text: { text: "LamokCast  ·  Dengue forecasting with CRISP-DM", options: { x: M + 0.45, y: 6.95, w: 8, h: 0.3, fontSize: 10, color: C.accent6, margin: 0, isTextBox: true } } },
  ],
  slideNumber: { x: W - M - 0.6, y: 6.95, w: 0.6, h: 0.3, fontSize: 10, color: C.accent6, align: "right", margin: 0 },
});
pres.defineSlideMaster({
  title: "DARK_TITLE",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "kicker", type: "body", x: M, y: 1.85, w: 7.6, h: 0.4, fontSize: 14, bold: true, color: C.background2, margin: 0, charSpacing: 2 }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: M, y: 2.35, w: 7.6, h: 1.25, fontSize: 60, bold: true, color: C.background1, margin: 0, valign: "middle", align: "left" }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: M, y: 3.75, w: 7.4, h: 1.3, fontSize: 22, color: C.background2, margin: 0, valign: "top" }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "DARK_CONTENT",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "kicker", type: "body", x: M, y: 0.4, w: 9.5, h: 0.38, fontSize: 13, bold: true, color: C.background2, margin: 0, valign: "middle", charSpacing: 1 }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: M, y: 0.85, w: CW, h: 0.85, fontSize: 32, bold: true, color: C.background1, align: "left", margin: 0, valign: "top" }, text: "" } },
  ],
});

}
// ---------- shared chart styling ----------
const chartBase = {
  catAxisLabelColor: H.accent6, valAxisLabelColor: H.accent6, catAxisLabelFontSize: 12, valAxisLabelFontSize: 12,
  catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt",
  catAxisLineShow: true, catAxisLineColor: "D9CFCF",
  valGridLine: { color: "EFE6E5", size: 1 }, catGridLine: { style: "none" },
  showTitle: true, titleFontSize: 14, titleColor: H.dk1, titleFontFace: "+mn-lt", titleBold: true, titleAlign: "left",
  dataLabelColor: H.dk1, dataLabelFontSize: 12, dataLabelFontFace: "+mn-lt",
  legendFontFace: "+mn-lt", legendFontSize: 12, legendColor: H.accent6,
  valAxisTitleColor: H.accent6, catAxisTitleColor: H.accent6, valAxisTitleFontSize: 12, catAxisTitleFontSize: 12, valAxisTitleFontFace: "+mn-lt", catAxisTitleFontFace: "+mn-lt",
};

// ---------- data ----------
const YEARS = { 2016: 216620, 2017: 159175, 2018: 250933, 2019: 447462, 2020: 92198 };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH_CASES = [17845, 14578, 11223, 7436, 7490, 13874, 33423, 45124, 44524, 29568, 22772, 20692];
const MONTH_RAIN = [195, 117, 82, 104, 171, 244, 343, 286, 291, 272, 233, 272];
const RAIN_LAG = [0.137, 0.159, 0.195, 0.214, 0.23, 0.232, 0.228, 0.219, 0.185, 0.151, 0.116, 0.08, 0.039];
const REGIONS = { "IV-A Calabarzon": 38432, "III Central Luzon": 28884, "VI Western Visayas": 28670, "NCR": 28045, "VII Central Visayas": 25291,
  "X Northern Mindanao": 19348, "XII Soccsksargen": 14482, "I Ilocos": 13015, "VIII Eastern Visayas": 11982, "IX Zamboanga Pen.": 11414,
  "II Cagayan Valley": 11002, "XIII Caraga": 8144, "XI Davao": 7750, "CAR": 7715, "IV-B Mimaropa": 6506, "V Bicol": 5146, "BARMM": 2721 };

(async () => {
  defineLayouts(await icon(gi.GiMosquito, "#C0262D"));
  // ===== 1. Title =====
  pres.addSection({ title: "Introduction" });
  let s = pres.addSlide({ masterName: "DARK_TITLE", sectionTitle: "Introduction" });
  s.addText("CLASS DATA SCIENCE PROJECT  ·  CRISP-DM", { placeholder: "kicker" });
  s.addText("LamokCast", { placeholder: "title" });
  s.addText("Forecasting weekly dengue cases in Philippine regions 2–4 weeks ahead using weather patterns", { placeholder: "body" });
  text(s, [{ text: "Lamok", options: { italic: true, bold: true } }, { text: " is Filipino for mosquito.", options: { italic: true } }],
    { x: M, y: 4.85, w: 7.4, h: 0.4, fontSize: 16, color: C.background2 });
  text(s, "PRESENTED BY", { x: M, y: 5.55, w: 7.4, h: 0.3, fontSize: 12, bold: true, color: C.background2, charSpacing: 2 });
  text(s, "Gemoya, Kurt   ·   Panes, Lawrence   ·   Sumayang, Kiel Maveric", { x: M, y: 5.9, w: 7.6, h: 0.4, fontSize: 16, bold: true, color: C.background1 });
  s.addShape(pres.shapes.OVAL, { x: 8.75, y: 1.45, w: 4.2, h: 4.2, fill: { color: C.accent1 }, line: { type: "none" }, objectName: "hero circle" });
  s.addImage({ data: await icon(gi.GiMosquito), x: 9.6, y: 2.3, w: 2.5, h: 2.5, objectName: "mosquito icon", altText: "Mosquito icon" });
  for (const [x, y, d, r] of [[7.95, 0.55, 0.45, -25], [12.45, 0.5, 0.5, 20], [8.3, 6.35, 0.4, 15], [12.2, 6.2, 0.55, -15], [11.0, 6.6, 0.32, 35]])
    s.addImage({ data: await icon(gi.GiMosquito), x, y, w: d, h: d, rotate: r, transparency: 80, objectName: "mosquito texture", altText: "Decorative mosquito" });
  s.addNotes("Introduce the project: we want to warn regional health offices about dengue spikes a few weeks early, using past weather. We follow the CRISP-DM process, so the deck follows its six steps.");

  // ===== 2. Roadmap =====
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Introduction" });
  s.addText("OUR PROCESS", { placeholder: "kicker" });
  s.addText("We follow the six CRISP-DM steps", { placeholder: "title" });
  const steps = [
    ["Business Understanding", "Why forecast dengue, and what counts as success", fa.FaBullseye, "Done"],
    ["Data Understanding", "Explore cases and weather: seasons, 2019, COVID", fa.FaSearch, "Done"],
    ["Data Preparation", "Clean and merge, then build lagged features", fa.FaBroom, "In progress"],
    ["Modeling", "Baseline, SARIMA, Random Forest, XGBoost", fa.FaCogs, "Planned"],
    ["Evaluation", "Test on 2019 with MAE, RMSE and outbreak weeks", fa.FaBalanceScale, "Planned"],
    ["Deployment", "Streamlit dashboard with a regional risk map", fa.FaDesktop, "Planned"],
  ];
  const colW = 1.85, gap = (CW - 6 * colW) / 5, d = 1.05;
  s.addShape(pres.shapes.LINE, { x: M + colW / 2, y: 2.15 + d / 2, w: CW - colW, h: 0, line: { color: C.accent5, width: 2, dashType: "dash" }, objectName: "process connector" });
  for (let i = 0; i < 6; i++) {
    const [name, desc, Ic, st] = steps[i];
    const x = M + i * (colW + gap);
    const fill = st === "Done" ? C.accent1 : st === "In progress" ? C.accent4 : C.accent5;
    await iconCircle(s, Ic, x + (colW - d) / 2, 2.15, d, fill, name + " icon");
    text(s, `${i + 1}. ${name}`, { x, y: 3.45, w: colW, h: 0.75, fontSize: 16, bold: true, align: "center" });
    text(s, desc, { x, y: 4.25, w: colW, h: 1.3, fontSize: 14, color: C.accent6, align: "center" });
    const sc = STATUS[st];
    s.addText(st.toUpperCase(), { shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.15, x: x + 0.2, y: 5.75, w: colW - 0.4, h: 0.36,
      fill: { color: sc.fill }, line: st === "Planned" ? { color: C.accent5, width: 1 } : { type: "none" }, color: sc.color,
      fontSize: 11, bold: true, align: "center", valign: "middle", margin: 0, charSpacing: 1 });
  }
  s.addNotes("CRISP-DM has six steps. Steps 1 and 2 are done, and the cleaning part of step 3 is done. Feature building, modeling, evaluation and the dashboard come next.");

  // ===== 3. Business understanding =====
  pres.addSection({ title: "1. Business Understanding" });
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "1. Business Understanding" });
  s.addText("STEP 1  ·  BUSINESS UNDERSTANDING", { placeholder: "kicker" });
  s.addText("Health offices need a dengue warning 2–4 weeks early", { placeholder: "title" });
  pill(s, "Done");
  const biz = [
    [fa.FaExclamationTriangle, "The problem", "Dengue spikes every rainy season. Hospitals and health offices usually react after cases are already rising."],
    [fa.FaBullseye, "Our goal", "Forecast weekly dengue cases for each of the 17 regions, 2–4 weeks ahead, from past rainfall, temperature and humidity."],
    [fa.FaCheckCircle, "What counts as success", "Beat a simple “same as last week” forecast, and catch outbreak weeks before they happen."],
  ];
  for (let i = 0; i < 3; i++) {
    const y = 2.05 + i * 1.55;
    await iconCircle(s, biz[i][0], M, y, 0.8, C.accent1, biz[i][1] + " icon");
    text(s, biz[i][1], { x: M + 1.1, y, w: 6.3, h: 0.4, fontSize: 18, bold: true });
    text(s, biz[i][2], { x: M + 1.1, y: y + 0.45, w: 6.3, h: 0.9, fontSize: 15, color: C.accent6 });
  }
  card(s, 8.4, 2.05, 4.33, 4.6, C.text2, "2019 stat card");
  text(s, "447,462", { x: 8.8, y: 2.45, w: 3.6, h: 0.95, fontSize: 54, bold: true, color: C.background1, fontFace: "+mj-lt" });
  text(s, "dengue cases reported in 2019", { x: 8.8, y: 3.45, w: 3.6, h: 0.4, fontSize: 16, color: C.background2, bold: true });
  text(s, "About 2× a normal year (2016–2018 average: 208,909).", { x: 8.8, y: 4.15, w: 3.6, h: 0.8, fontSize: 15, color: C.background2 });
  text(s, "A national dengue epidemic was declared in August 2019.", { x: 8.8, y: 5.1, w: 3.6, h: 0.8, fontSize: 15, color: C.background2 });
  s.addNotes("The business question: can we give regional health offices a few weeks of warning? Success means beating the naive 'same as last week' forecast and catching outbreak weeks. 2019 shows why this matters: twice the normal number of cases.");

  // ===== 4. Data sources =====
  pres.addSection({ title: "2. Data Understanding" });
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "2. Data Understanding" });
  s.addText("STEP 2  ·  DATA UNDERSTANDING", { placeholder: "kicker" });
  s.addText("Three free, public data sources", { placeholder: "title" });
  pill(s, "Done");
  const src = [
    [fa.FaHospital, "MAIN CASE DATA", "DOH EpiDengue", "Weekly dengue cases per province, 2016–2021. We add provinces up into 17 regions."],
    [fa.FaCloudShowersHeavy, "WEATHER", "NASA POWER", "Free daily rainfall, temperature and humidity for one city in each region."],
    [fa.FaClipboardCheck, "CROSS-CHECK ONLY", "Mendeley Data", "National weekly totals. Used to check our numbers, not for modeling."],
  ];
  const cw3 = (CW - 2 * 0.3) / 3;
  for (let i = 0; i < 3; i++) {
    const x = M + i * (cw3 + 0.3);
    card(s, x, 2.0, cw3, 3.2, C.background2, src[i][2] + " card");
    await iconCircle(s, src[i][0], x + 0.35, 2.3, 0.75, C.accent1, src[i][2] + " icon");
    text(s, src[i][1], { x: x + 0.35, y: 3.25, w: cw3 - 0.7, h: 0.3, fontSize: 12, bold: true, color: C.accent1, charSpacing: 1 });
    text(s, src[i][2], { x: x + 0.35, y: 3.58, w: cw3 - 0.7, h: 0.45, fontSize: 20, bold: true, fontFace: "+mj-lt" });
    text(s, src[i][3], { x: x + 0.35, y: 4.1, w: cw3 - 0.7, h: 0.95, fontSize: 14, color: C.accent6 });
  }
  const stats = [["17", "regions"], ["262", "weeks per region"], ["4,454", "region-weeks after merging"], ["2016–2020", "years with full data"]];
  const sw = CW / 4;
  for (let i = 0; i < 4; i++) {
    text(s, stats[i][0], { x: M + i * sw, y: 5.55, w: sw - 0.2, h: 0.7, fontSize: 36, bold: true, color: C.accent1, fontFace: "+mj-lt" });
    text(s, stats[i][1], { x: M + i * sw, y: 6.25, w: sw - 0.2, h: 0.35, fontSize: 14, color: C.accent6 });
  }
  s.addNotes("Main data: the Department of Health's weekly dengue cases per province, which we add up to regions. Weather comes from NASA POWER, one city per region. The Mendeley datasets from our spec only have national totals, so we use them as a cross-check. Regional data ends in January 2021.");

  // ===== 5. Cases per year =====
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "2. Data Understanding" });
  s.addText("STEP 2  ·  DATA UNDERSTANDING", { placeholder: "kicker" });
  s.addText("2019 was an epidemic year; 2020 fell with COVID", { placeholder: "title" });
  pill(s, "Done");
  s.addChart(pres.charts.BAR, [{ name: "Cases", labels: Object.keys(YEARS), values: Object.values(YEARS) }], {
    ...chartBase, x: M, y: 1.95, w: 7.6, h: 4.8, barDir: "col", barGapWidthPct: 60,
    chartColors: ["E59A95", "E59A95", "E59A95", H.accent1, "BFB5B7"],
    title: "Reported dengue cases per year (all 17 regions)", showLegend: false,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "#,##0",
    valAxisHidden: true, valGridLine: { style: "none" }, objectName: "cases per year chart",
  });
  await iconCircle(s, fa.FaArrowUp, 8.75, 2.1, 0.65, C.accent1, "2019 icon");
  text(s, "2019 epidemic", { x: 9.6, y: 2.1, w: 3.13, h: 0.4, fontSize: 18, bold: true });
  text(s, "About 2× a normal year. The worst week (Aug 11) had 23,508 cases.", { x: 9.6, y: 2.55, w: 3.13, h: 1.0, fontSize: 15, color: C.accent6 });
  await iconCircle(s, fa.FaArrowDown, 8.75, 3.95, 0.65, C.accent5, "2020 icon");
  text(s, "2020 drop", { x: 9.6, y: 3.95, w: 3.13, h: 0.4, fontSize: 18, bold: true });
  text(s, "After the March lockdown, people avoided hospitals, so fewer cases were reported. It is not a normal year.", { x: 9.6, y: 4.4, w: 3.13, h: 1.3, fontSize: 15, color: C.accent6 });
  text(s, "2021 is left out: the data has only its first week.", { x: 8.75, y: 6.2, w: 3.98, h: 0.4, fontSize: 12, color: C.accent6, italic: true });
  s.addNotes("2019 stands out at about twice a normal year; a national epidemic was declared in August. 2020 dropped after the COVID lockdown, mostly because of under-reporting, so we will not use it as a normal test year.");

  // ===== 6. Seasonality =====
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "2. Data Understanding" });
  s.addText("STEP 2  ·  DATA UNDERSTANDING", { placeholder: "kicker" });
  s.addText("Cases peak in July–September, after the June rains", { placeholder: "title" });
  pill(s, "Done");
  s.addChart([
    { type: pres.charts.BAR, data: [{ name: "Dengue cases per month (all regions)", labels: MONTHS, values: MONTH_CASES }], options: { chartColors: [H.accent1], barGapWidthPct: 50 } },
    { type: pres.charts.LINE, data: [{ name: "Rainfall per month (mm, average region)", labels: MONTHS, values: MONTH_RAIN }], options: { chartColors: [H.accent3], lineSize: 3, lineDataSymbol: "circle", lineDataSymbolSize: 7, secondaryValAxis: true, secondaryCatAxis: true } },
  ], {
    ...chartBase, x: M, y: 1.95, w: 8.3, h: 4.8, title: "Average month, 2016–2019",
    showLegend: true, legendPos: "b",
    valAxes: [
      { showValAxisTitle: true, valAxisTitle: "Cases", valAxisTitleColor: H.accent6, valAxisTitleFontSize: 12, valAxisTitleFontFace: "+mn-lt", valAxisLabelFormatCode: "#,##0", valAxisLabelColor: H.accent6, valAxisLabelFontFace: "+mn-lt", valAxisLabelFontSize: 12, valGridLine: { color: "EFE6E5", size: 1 } },
      { showValAxisTitle: true, valAxisTitle: "Rain (mm)", valAxisTitleColor: H.accent6, valAxisTitleFontSize: 12, valAxisTitleFontFace: "+mn-lt", valAxisLabelColor: H.accent6, valAxisLabelFontFace: "+mn-lt", valAxisLabelFontSize: 12, valGridLine: { style: "none" } },
    ],
    catAxes: [{ showCatAxisTitle: true, catAxisTitle: "Month", catAxisTitleColor: H.accent6, catAxisTitleFontSize: 12, catAxisTitleFontFace: "+mn-lt", catAxisLabelColor: H.accent6, catAxisLabelFontFace: "+mn-lt", catAxisLabelFontSize: 12 }, { catAxisHidden: true }],
    objectName: "seasonality chart",
  });
  const seas = [
    [fa.FaSun, C.accent4, "Mar–May: lowest", "Dry season. About 7,500 cases a month in April and May."],
    [fa.FaCloudRain, C.accent3, "June: rains begin", "Rainfall more than doubles from April to June."],
    [fa.FaArrowUp, C.accent1, "Jul–Sep: peak", "About 45,000 cases a month in August and September."],
  ];
  for (let i = 0; i < 3; i++) {
    const y = 2.05 + i * 1.55;
    await iconCircle(s, seas[i][0], 9.3, y, 0.6, seas[i][1], seas[i][2] + " icon");
    text(s, seas[i][2], { x: 10.1, y, w: 2.63, h: 0.4, fontSize: 16, bold: true });
    text(s, seas[i][3], { x: 10.1, y: y + 0.42, w: 2.63, h: 0.95, fontSize: 14, color: C.accent6 });
  }
  s.addNotes("Bars are cases, the line is rainfall. Cases are lowest in the dry months and rise a few weeks after the rains start in June. That delay is what our forecast will use.");

  // ===== 7. Rain lag =====
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "2. Data Understanding" });
  s.addText("STEP 2  ·  DATA UNDERSTANDING", { placeholder: "kicker" });
  s.addText("Rain is most linked to cases about 5 weeks later", { placeholder: "title" });
  pill(s, "Done");
  s.addChart(pres.charts.LINE, [{ name: "Rainfall", labels: RAIN_LAG.map((_, i) => String(i)), values: RAIN_LAG }], {
    ...chartBase, x: M, y: 1.95, w: 7.6, h: 4.8, chartColors: [H.accent3], lineSize: 3, lineDataSymbol: "circle", lineDataSymbolSize: 8,
    title: "Correlation of cases with rainfall k weeks earlier", showLegend: false,
    showCatAxisTitle: true, catAxisTitle: "Weeks between the rain and the cases", showValAxisTitle: true, valAxisTitle: "Correlation",
    valAxisMinVal: 0, valAxisMaxVal: 0.25, valAxisMajorUnit: 0.05, valAxisLabelFormatCode: "0.00", objectName: "rain lag chart",
  });
  card(s, 8.6, 1.95, 4.13, 2.3, C.text2, "lag stat card");
  text(s, "5 weeks", { x: 8.95, y: 2.2, w: 3.5, h: 0.9, fontSize: 48, bold: true, color: C.background1, fontFace: "+mj-lt" });
  text(s, "Strongest link (correlation 0.23, averaged over 17 regions)", { x: 8.95, y: 3.15, w: 3.5, h: 0.85, fontSize: 15, color: C.background2 });
  text(s, "Why the delay?", { x: 8.6, y: 4.5, w: 4.13, h: 0.35, fontSize: 16, bold: true });
  const chain = [[fa.FaCloudRain, "Rain"], [fa.FaWater, "Standing water"], [gi.GiMosquito, "Mosquitoes breed"], [fa.FaProcedures, "People get sick"]];
  for (let i = 0; i < 4; i++) {
    const x = 8.6 + i * 1.06;
    await iconCircle(s, chain[i][0], x + 0.2, 4.95, 0.6, C.accent1, chain[i][1] + " icon");
    text(s, chain[i][1], { x, y: 5.62, w: 1.0, h: 0.5, fontSize: 12, align: "center", color: C.accent6 });
  }
  text(s, "The link is weak alone, so the model also uses past cases.", { x: 8.6, y: 6.2, w: 4.13, h: 0.5, fontSize: 14 });
  s.addNotes("For each region we shifted rainfall back 0 to 12 weeks and measured how well it lines up with cases, then averaged the 17 regions. The best match is about 5 weeks. That matches the biology: rain leaves standing water, mosquitoes breed, and people get infected. 0.23 is a weak correlation on its own, which is why we combine weather with past cases.");

  // ===== 8. Regions =====
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "2. Data Understanding" });
  s.addText("STEP 2  ·  DATA UNDERSTANDING", { placeholder: "kicker" });
  s.addText("Five regions carry more than half of all cases", { placeholder: "title" });
  pill(s, "Done");
  const regAsc = Object.entries(REGIONS).reverse(); // bar charts draw the first label at the bottom
  s.addChart(pres.charts.BAR, [{ name: "Cases per year", labels: regAsc.map((r) => r[0]), values: regAsc.map((r) => r[1]) }], {
    ...chartBase, x: M, y: 1.95, w: 7.9, h: 4.85, barDir: "bar", barGapWidthPct: 35,
    chartColors: regAsc.map((_, i) => (i >= regAsc.length - 5 ? H.accent1 : "E6D3D2")),
    title: "Average dengue cases per year, 2016–2019", showLegend: false,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "#,##0", dataLabelFontSize: 10, catAxisLabelFontSize: 11,
    valAxisHidden: true, valGridLine: { style: "none" }, objectName: "cases by region chart",
  });
  text(s, "56%", { x: 9.0, y: 2.05, w: 3.73, h: 1.1, fontSize: 66, bold: true, color: C.accent1, fontFace: "+mj-lt" });
  text(s, "of all cases come from the top 5 regions: Calabarzon, Central Luzon, Western Visayas, NCR and Central Visayas.", { x: 9.0, y: 3.2, w: 3.73, h: 1.4, fontSize: 15, color: C.accent6 });
  await iconCircle(s, fa.FaUsers, 9.0, 4.95, 0.6, C.accent5, "population icon");
  text(s, "More people means more cases, so each region is forecast on its own scale.", { x: 9.8, y: 4.95, w: 2.93, h: 1.2, fontSize: 14 });
  s.addNotes("Case counts follow population: the big Luzon and Visayas regions dominate. Because regions differ so much in size, we forecast each region on its own scale instead of comparing raw counts.");

  // ===== 9. Cleaning =====
  pres.addSection({ title: "3. Data Preparation" });
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "3. Data Preparation" });
  s.addText("STEP 3  ·  DATA PREPARATION", { placeholder: "kicker" });
  s.addText("Cleaning turned messy reports into one table", { placeholder: "title" });
  pill(s, "Done");
  const clean = [
    [fa.FaWrench, "Fix data types", "Dropped an extra tag row so cases and dates load as numbers and dates."],
    [fa.FaMapMarkerAlt, "Fix regions", "Made labels consistent. One “Region VII” label was really Region VIII."],
    [fa.FaSearch, "Find fake zeros", "525 zero weeks were reporting gaps, not zero cases."],
    [fa.FaFillDrip, "Fill the gaps", "Filled 836 province-weeks (2.5%) from the weeks around them."],
    [fa.FaLayerGroup, "Merge by week", "Provinces → regions, daily weather → weekly, then joined."],
  ];
  const cw5 = (CW - 4 * 0.3) / 5;
  for (let i = 0; i < 5; i++) {
    const x = M + i * (cw5 + 0.3);
    card(s, x, 2.0, cw5, 3.65, C.background2, clean[i][1] + " card");
    await iconCircle(s, clean[i][0], x + 0.3, 2.3, 0.7, C.accent1, clean[i][1] + " icon");
    text(s, `${i + 1}. ${clean[i][1]}`, { x: x + 0.3, y: 3.2, w: cw5 - 0.5, h: 0.4, fontSize: 16, bold: true });
    text(s, clean[i][2], { x: x + 0.3, y: 3.7, w: cw5 - 0.5, h: 1.8, fontSize: 14, color: C.accent6 });
  }
  card(s, M, 5.95, CW, 0.75, C.text2, "result card");
  s.addImage({ data: await icon(fa.FaCheckCircle), x: M + 0.3, y: 6.12, w: 0.4, h: 0.4, objectName: "result icon", altText: "Check mark" });
  text(s, [{ text: "Result: ", options: { bold: true } }, { text: "one clean table, 17 regions × 262 weeks = 4,454 rows of cases, rain, temperature and humidity." }],
    { x: M + 0.95, y: 5.95, w: CW - 1.2, h: 0.75, fontSize: 16, color: C.background1, valign: "middle" });
  s.addNotes("All cleaning is visible in notebook 01_eda. The raw file had a tag row, inconsistent region names, missing weeks and 'fake zero' weeks where a province simply did not report. We filled those gaps by linear interpolation, about 2.5% of province-weeks, then summed provinces into regions and merged the weekly weather.");

  // ===== 10. Features =====
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "3. Data Preparation" });
  s.addText("STEP 3  ·  DATA PREPARATION", { placeholder: "kicker" });
  s.addText("Next: features that look back in time", { placeholder: "title" });
  pill(s, "Next");
  const feats = [
    [fa.FaCloudShowersHeavy, "Lagged weather", "Rain, temperature and humidity from 2 to 8 weeks earlier."],
    [fa.FaTint, "Rolling rain", "Total rain over the last 4 weeks, to capture wet spells."],
    [fa.FaCalendarAlt, "Season", "Week of the year, so the model knows where we are in the dengue season."],
    [fa.FaHistory, "Past cases", "Earlier weeks' cases, at least as far back as the forecast horizon."],
  ];
  const fw = (8.0 - 0.3) / 2, fh = 2.2;
  for (let i = 0; i < 4; i++) {
    const x = M + (i % 2) * (fw + 0.3), y = 2.0 + Math.floor(i / 2) * (fh + 0.3);
    card(s, x, y, fw, fh, C.background2, feats[i][1] + " card");
    await iconCircle(s, feats[i][0], x + 0.3, y + 0.3, 0.65, C.accent1, feats[i][1] + " icon");
    text(s, feats[i][1], { x: x + 1.15, y: y + 0.3, w: fw - 1.45, h: 0.65, fontSize: 18, bold: true, valign: "middle" });
    text(s, feats[i][2], { x: x + 0.3, y: y + 1.15, w: fw - 0.6, h: 0.9, fontSize: 14, color: C.accent6 });
  }
  card(s, 8.9, 2.0, 3.83, 4.7, C.text2, "target card");
  text(s, "WHAT WE PREDICT", { x: 9.25, y: 2.35, w: 3.2, h: 0.3, fontSize: 12, bold: true, color: C.background2, charSpacing: 1 });
  text(s, "log(cases + 1)", { x: 9.25, y: 2.75, w: 3.2, h: 0.6, fontSize: 28, bold: true, color: C.background1, fontFace: "+mj-lt" });
  text(s, "Weekly cases are very uneven: most weeks are low and a few are huge. The log scale evens this out.", { x: 9.25, y: 3.6, w: 3.2, h: 1.6, fontSize: 15, color: C.background2 });
  text(s, "We convert back to case counts for the forecast.", { x: 9.25, y: 4.75, w: 3.2, h: 0.9, fontSize: 15, color: C.background2 });
  s.addNotes("This is the next piece of work. Each row gets weather from 2 to 8 weeks before, a 4-week rain total, the week of the year, and past case counts. Past cases are only used from far enough back that we would actually know them at forecast time.");

  // ===== 11. Modeling =====
  pres.addSection({ title: "4. Modeling" });
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "4. Modeling" });
  s.addText("STEP 4  ·  MODELING", { placeholder: "kicker" });
  s.addText("Four models, from a simple baseline to XGBoost", { placeholder: "title" });
  pill(s, "Planned");
  const models = [
    [fa.FaRedo, "Baseline", "THE BAR TO BEAT", "Says cases will be the same as last week. A useful model must beat it."],
    [fa.FaChartLine, "SARIMA", "TIME SERIES", "A classic seasonal forecasting model, fitted to each region's past cases."],
    [fa.FaTree, "Random Forest", "MACHINE LEARNING", "Hundreds of decision trees that learn from lagged weather and past cases."],
    [fa.FaRocket, "XGBoost", "MACHINE LEARNING", "Trees built one after another, each fixing the last one's mistakes."],
  ];
  const mw = (CW - 3 * 0.3) / 4;
  for (let i = 0; i < 4; i++) {
    const x = M + i * (mw + 0.3);
    card(s, x, 2.0, mw, 3.55, C.background2, models[i][1] + " card");
    await iconCircle(s, models[i][0], x + 0.3, 2.3, 0.75, i === 0 ? C.accent5 : C.accent1, models[i][1] + " icon");
    text(s, models[i][2], { x: x + 0.3, y: 3.25, w: mw - 0.6, h: 0.3, fontSize: 12, bold: true, color: C.accent1, charSpacing: 1 });
    text(s, models[i][1], { x: x + 0.3, y: 3.58, w: mw - 0.6, h: 0.45, fontSize: 20, bold: true, fontFace: "+mj-lt" });
    text(s, models[i][3], { x: x + 0.3, y: 4.1, w: mw - 0.6, h: 1.3, fontSize: 14, color: C.accent6 });
  }
  s.addShape(pres.shapes.LINE, { x: M, y: 6.05, w: CW, h: 0, line: { color: C.accent5, width: 2, endArrowType: "triangle" }, objectName: "complexity arrow" });
  text(s, "Simpler and easier to explain", { x: M, y: 6.2, w: 5, h: 0.35, fontSize: 14, color: C.accent6 });
  text(s, "More complex, often more accurate", { x: W - M - 5, y: 6.2, w: 5, h: 0.35, fontSize: 14, color: C.accent6, align: "right" });
  s.addNotes("We start from the naive baseline and add complexity step by step. SARIMA is the traditional time-series approach. Random Forest and XGBoost are tree-based machine learning models that can use all the lag features at once.");

  // ===== 12. Evaluation =====
  pres.addSection({ title: "5. Evaluation" });
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "5. Evaluation" });
  s.addText("STEP 5  ·  EVALUATION", { placeholder: "kicker" });
  s.addText("We test on 2019, a year the models never see", { placeholder: "title" });
  pill(s, "Planned");
  const yrs = [["2016", C.accent6], ["2017", C.accent6], ["2018", C.accent6], ["2019", C.accent1], ["2020", C.accent5]];
  const yw = (CW - 4 * 0.1) / 5;
  for (let i = 0; i < 5; i++) {
    s.addText(yrs[i][0], { shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.1, x: M + i * (yw + 0.1), y: 2.0, w: yw, h: 0.8,
      fill: { color: yrs[i][1] }, line: { type: "none" }, color: C.background1, fontSize: 22, bold: true, align: "center", valign: "middle", margin: 0, objectName: yrs[i][0] + " block" });
  }
  text(s, [{ text: "TRAIN  ", options: { bold: true, color: C.accent6 } }, { text: "models learn from these weeks" }], { x: M, y: 2.95, w: 3 * yw + 0.2, h: 0.35, fontSize: 14, align: "center", color: C.accent6 });
  text(s, [{ text: "TEST  ", options: { bold: true, color: C.accent1 } }, { text: "epidemic year" }], { x: M + 3 * (yw + 0.1), y: 2.95, w: yw, h: 0.35, fontSize: 14, align: "center", color: C.accent6 });
  text(s, [{ text: "SET ASIDE  ", options: { bold: true, color: C.accent5 } }, { text: "COVID" }], { x: M + 4 * (yw + 0.1), y: 2.95, w: yw, h: 0.35, fontSize: 14, align: "center", color: C.accent6 });
  const mets = [
    [fa.FaRulerHorizontal, "MAE", "The average miss, in cases per week. Easy to explain."],
    [fa.FaBullhorn, "RMSE", "Like MAE, but big misses count extra. Big misses are the dangerous ones."],
    [fa.FaExclamationTriangle, "Outbreak weeks caught", "Of the weeks in a region's top 10% (by 2016–2018 levels), how many the model sees coming."],
  ];
  for (let i = 0; i < 3; i++) {
    const x = M + i * (cw3 + 0.3);
    card(s, x, 3.65, cw3, 2.45, C.background2, mets[i][1] + " card");
    await iconCircle(s, mets[i][0], x + 0.3, 3.95, 0.6, C.accent1, mets[i][1] + " icon");
    text(s, mets[i][1], { x: x + 1.1, y: 3.95, w: cw3 - 1.4, h: 0.6, fontSize: 18, bold: true, valign: "middle" });
    text(s, mets[i][2], { x: x + 0.3, y: 4.8, w: cw3 - 0.6, h: 1.15, fontSize: 14, color: C.accent6 });
  }
  text(s, "Every model is scored 2, 3 and 4 weeks ahead and compared with the baseline.", { x: M, y: 6.3, w: CW, h: 0.4, fontSize: 15, bold: true });
  s.addNotes("We split by time, not randomly, so the model never sees the future. Train on 2016 to 2018, test on 2019, which is a hard test because it was an epidemic year. 2020 is reported separately because COVID distorted reporting.");

  // ===== 13. Deployment =====
  pres.addSection({ title: "6. Deployment" });
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "6. Deployment" });
  s.addText("STEP 6  ·  DEPLOYMENT", { placeholder: "kicker" });
  s.addText("A simple dashboard for regional health offices", { placeholder: "title" });
  pill(s, "Planned");
  const dep = [
    [fa.FaMousePointer, "Choose a region", "See its forecast for the next 2–4 weeks next to recent cases."],
    [fa.FaMapMarkedAlt, "Regional risk map", "Every region colored by outbreak risk: low, medium or high."],
    [fa.FaLaptop, "Free and simple", "Built with Streamlit, a Python dashboard tool. No paid services."],
  ];
  for (let i = 0; i < 3; i++) {
    const y = 2.05 + i * 1.55;
    await iconCircle(s, dep[i][0], M, y, 0.8, C.accent1, dep[i][1] + " icon");
    text(s, dep[i][1], { x: M + 1.1, y, w: 5.6, h: 0.4, fontSize: 18, bold: true });
    text(s, dep[i][2], { x: M + 1.1, y: y + 0.45, w: 5.6, h: 0.9, fontSize: 15, color: C.accent6 });
  }
  card(s, 7.7, 2.05, 5.03, 4.6, C.background2, "risk legend card");
  s.addImage({ data: await icon(fa.FaMapMarkedAlt, "#C0262D"), x: 9.45, y: 2.4, w: 1.5, h: 1.5, objectName: "map icon", altText: "Map icon" });
  text(s, "Risk levels on the map", { x: 8.1, y: 4.1, w: 4.23, h: 0.4, fontSize: 16, bold: true, align: "center" });
  const risk = [["LOW", C.accent5, C.background1], ["MEDIUM", C.accent4, C.text1], ["HIGH", C.accent1, C.background1]];
  for (let i = 0; i < 3; i++) {
    s.addText(risk[i][0], { shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.15, x: 8.1 + i * 1.46, y: 4.7, w: 1.3, h: 0.45,
      fill: { color: risk[i][1] }, line: { type: "none" }, color: risk[i][2], fontSize: 13, bold: true, align: "center", valign: "middle", margin: 0, objectName: risk[i][0] + " chip" });
  }
  text(s, "Thresholds will come from each region's own history, set after modeling.", { x: 8.1, y: 5.45, w: 4.23, h: 0.8, fontSize: 13, color: C.accent6, italic: true, align: "center" });
  s.addNotes("The end product is a Streamlit dashboard. A health officer picks a region and sees the next few weeks' forecast, plus a map of the regions colored by risk. It runs for free on a laptop.");

  // ===== 14. Summary =====
  pres.addSection({ title: "Summary" });
  s = pres.addSlide({ masterName: "DARK_CONTENT", sectionTitle: "Summary" });
  s.addText("SUMMARY", { placeholder: "kicker" });
  s.addText("Clean data and a clear signal; models come next", { placeholder: "title" });
  text(s, "What we found", { x: M, y: 2.0, w: 5.8, h: 0.45, fontSize: 20, bold: true, color: C.background1, fontFace: "+mj-lt" });
  const found = [
    "Dengue is seasonal: lowest in March–May, peak in July–September.",
    "Rain is most linked to cases about 5 weeks later.",
    "2019 was about 2× a normal year; 2020 was under-reported.",
    "Clean data: 17 regions × 262 weeks, ready for features.",
  ];
  for (let i = 0; i < 4; i++) {
    const y = 2.65 + i * 0.95;
    s.addImage({ data: await icon(fa.FaCheckCircle, "#FBEEEC"), x: M, y: y + 0.03, w: 0.4, h: 0.4, objectName: "found check " + (i + 1), altText: "Check mark" });
    text(s, found[i], { x: M + 0.6, y, w: 5.2, h: 0.8, fontSize: 16, color: C.background1 });
  }
  card(s, 7.1, 2.0, 5.63, 4.6, C.accent1, "next steps card");
  text(s, "What's next", { x: 7.5, y: 2.3, w: 4.9, h: 0.45, fontSize: 20, bold: true, color: C.background1, fontFace: "+mj-lt" });
  const next = ["Build the lag and season features", "Train the four models", "Score them on 2019 (MAE, RMSE, outbreaks)", "Build the Streamlit dashboard"];
  for (let i = 0; i < 4; i++) {
    const y = 3.0 + i * 0.85;
    s.addText(String(i + 1), { shape: pres.shapes.OVAL, x: 7.5, y, w: 0.5, h: 0.5, fill: { color: C.background1 }, line: { type: "none" },
      color: C.accent1, fontSize: 16, bold: true, align: "center", valign: "middle", margin: 0, objectName: "next step " + (i + 1) });
    text(s, next[i], { x: 8.2, y, w: 4.2, h: 0.5, fontSize: 16, color: C.background1, valign: "middle" });
  }
  s.addNotes("Recap: the data is clean and shows a clear seasonal pattern with rain leading cases by about five weeks. Next we build features, train the four models, test them on 2019, and build the dashboard. Questions?");

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})().catch((e) => { console.error(e); process.exit(1); });
