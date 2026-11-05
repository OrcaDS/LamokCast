// EDA deck slides. Prepended at build time with the shared theme/helpers/layouts from build_deck.js.
const E = require("./eda_data.json");
const cw3 = (CW - 2 * 0.3) / 3;
const fmt = (n) => n.toLocaleString("en-US");
const REGION_NAMES = { "Region IV-A": "IV-A Calabarzon", "Region III": "III Central Luzon", "Region VI": "VI Western Visayas", "NCR": "NCR",
  "Region VII": "VII Central Visayas", "Region X": "X Northern Mindanao", "Region XII": "XII Soccsksargen", "Region I": "I Ilocos",
  "Region VIII": "VIII Eastern Visayas", "Region IX": "IX Zamboanga Pen.", "Region II": "II Cagayan Valley", "Region XIII": "XIII Caraga",
  "Region XI": "XI Davao", "CAR": "CAR", "Region IV-B": "IV-B Mimaropa", "Region V": "V Bicol", "BARMM": "BARMM" };
const TABLE_HEAD = { bold: true, color: H.lt1, fill: { color: H.dk2 }, fontSize: 13 };
const tcell = (t, o = {}) => ({ text: String(t), options: { fontSize: 13, color: H.dk1, ...o } });

(async () => {
  defineLayouts(await icon(gi.GiMosquito, "#C0262D"));

  // ===== 1. Title =====
  pres.addSection({ title: "Introduction" });
  let s = pres.addSlide({ masterName: "DARK_TITLE", sectionTitle: "Introduction" });
  s.addText("CLASS DATA SCIENCE PROJECT  ·  EXPLORATORY DATA ANALYSIS", { placeholder: "kicker" });
  s.addText("LamokCast", { placeholder: "title" });
  s.addText("What the data says about dengue and weather in 17 Philippine regions, 2016–2020", { placeholder: "body" });
  text(s, "PRESENTED BY", { x: M, y: 5.55, w: 7.4, h: 0.3, fontSize: 12, bold: true, color: C.background2, charSpacing: 2 });
  text(s, "Gemoya, Kurt   ·   Panes, Lawrence   ·   Sumayang, Kiel Maveric", { x: M, y: 5.9, w: 7.6, h: 0.4, fontSize: 16, bold: true, color: C.background1 });
  s.addShape(pres.shapes.OVAL, { x: 8.75, y: 1.45, w: 4.2, h: 4.2, fill: { color: C.accent1 }, line: { type: "none" }, objectName: "hero circle" });
  s.addImage({ data: await icon(fa.FaChartLine), x: 9.65, y: 2.35, w: 2.4, h: 2.4, objectName: "chart icon", altText: "Chart icon" });
  for (const [x, y, d, r] of [[7.95, 0.55, 0.45, -25], [12.45, 0.5, 0.5, 20], [8.3, 6.35, 0.4, 15], [12.2, 6.2, 0.55, -15], [11.0, 6.6, 0.32, 35]])
    s.addImage({ data: await icon(gi.GiMosquito), x, y, w: d, h: d, rotate: r, transparency: 80, objectName: "mosquito texture", altText: "Decorative mosquito" });
  s.addNotes("This deck walks through our exploratory data analysis notebook: what the data looks like, how we cleaned it, and what patterns we found before building any model.");

  // ===== 2. The table =====
  pres.addSection({ title: "The data" });
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "The data" });
  s.addText("THE DATA", { placeholder: "kicker" });
  s.addText("One row per region per week", { placeholder: "title" });
  const cols = [
    ["date", "Week ending on Sunday", "2019-08-11"],
    ["region", "One of 17 regions", "Region VI"],
    ["cases", "Dengue cases reported that week", "6,655"],
    ["rain_mm", "Total rainfall in the week (mm)", "37.0"],
    ["temp_c", "Average temperature (°C)", "26.5"],
    ["humidity_pct", "Average relative humidity (%)", "83.9"],
    ["covid_period", "True from March 2020", "False"],
  ];
  s.addTable([[tcell("Column", TABLE_HEAD), tcell("What it means", TABLE_HEAD), tcell("Example", TABLE_HEAD)],
    ...cols.map((r, i) => r.map((c, j) => tcell(c, { fill: { color: i % 2 ? H.lt2 : H.lt1 }, bold: j === 0, fontFace: j === 0 ? "Courier New" : undefined })))],
    { x: M, y: 2.0, w: 7.9, colW: [2.0, 4.2, 1.7], rowH: 0.5, border: { type: "solid", color: "EBDCDA", pt: 0.75 }, valign: "middle", margin: [0.04, 0.12, 0.04, 0.12], objectName: "columns table" });
  const st2 = [["4,454", "rows (17 regions × 262 weeks)"], ["0", "missing values after cleaning"], ["Jan 2016 – Jan 2021", "weeks covered"]];
  for (let i = 0; i < 3; i++) {
    const y = 2.0 + i * 1.5;
    text(s, st2[i][0], { x: 9.0, y, w: 3.73, h: 0.75, fontSize: i === 2 ? 26 : 40, bold: true, color: C.accent1, fontFace: "+mj-lt", valign: "bottom" });
    text(s, st2[i][1], { x: 9.0, y: y + 0.8, w: 3.73, h: 0.4, fontSize: 14, color: C.accent6 });
  }
  text(s, "Also: year, month and week columns for grouping.", { x: M, y: 6.2, w: 7.9, h: 0.35, fontSize: 12, italic: true, color: C.accent6 });
  s.addNotes("After cleaning, everything sits in one table: one row for each region and each week, with the case count and that week's weather. There are no missing values left.");

  // ===== 3. Cleaning =====
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "The data" });
  s.addText("DATA CLEANING", { placeholder: "kicker" });
  s.addText("Cleaning turned messy reports into one table", { placeholder: "title" });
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
  text(s, [{ text: "Fake zero rule: ", options: { bold: true } }, { text: "a 0 counts as missing if the province usually has 5+ cases in the 4 weeks around it." }],
    { x: M + 0.95, y: 5.95, w: CW - 1.2, h: 0.75, fontSize: 16, color: C.background1, valign: "middle" });
  s.addNotes("The raw file had a tag row, inconsistent region names, missing weeks and fake zero weeks where a province simply did not report. Real zeros in small provinces were kept. Gaps were filled by linear interpolation, then provinces were summed into regions and joined with weekly weather.");

  // ===== 4. Summary stats =====
  pres.addSection({ title: "Distributions" });
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Distributions" });
  s.addText("DISTRIBUTIONS", { placeholder: "kicker" });
  s.addText("A typical region-week: 134 cases and 37 mm of rain", { placeholder: "title" });
  const D = E.desc, vars = [["cases", "Cases per week", ""], ["rain_mm", "Rain (mm/week)", ""], ["temp_c", "Temperature (°C)", ""], ["humidity_pct", "Humidity (%)", ""]];
  const n1 = (v, k) => (k === "cases" ? fmt(Math.round(v)) : v.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 }));
  s.addTable([["", "Mean", "Median", "Min", "Max", "Std. dev."].map((t) => tcell(t, { ...TABLE_HEAD, align: t ? "right" : "left" })),
    ...vars.map(([k, label], i) => [tcell(label, { bold: true, fill: { color: i % 2 ? H.lt2 : H.lt1 } }),
      ...["mean", "50%", "min", "max", "std"].map((m) => tcell(n1(D[k][m], k), { align: "right", fill: { color: i % 2 ? H.lt2 : H.lt1 }, bold: m === "50%" }))])],
    { x: M, y: 2.0, w: CW, colW: [3.13, 1.8, 1.8, 1.8, 1.8, 1.8], rowH: 0.55, border: { type: "solid", color: "EBDCDA", pt: 0.75 }, valign: "middle", margin: [0.04, 0.15, 0.04, 0.15], objectName: "summary table" });
  const obs = [
    [fa.FaBalanceScale, "Mean far above median", "Average 262 cases, but half of all weeks have 134 or fewer. A few huge weeks pull the mean up."],
    [fa.FaCloudShowersHeavy, "Rare extreme rain", "Most weeks get under 71 mm, but storm weeks reach 1,351 mm."],
    [fa.FaThermometerHalf, "Steady temperature", "Half of all weeks fall between 25.3 and 27.5 °C."],
  ];
  for (let i = 0; i < 3; i++) {
    const x = M + i * (cw3 + 0.3);
    await iconCircle(s, obs[i][0], x, 5.2, 0.6, C.accent1, obs[i][1] + " icon");
    text(s, obs[i][1], { x: x + 0.8, y: 5.2, w: cw3 - 0.8, h: 0.4, fontSize: 16, bold: true });
    text(s, obs[i][2], { x: x + 0.8, y: 5.62, w: cw3 - 0.8, h: 1.2, fontSize: 14, color: C.accent6 });
  }
  s.addNotes("Bold column is the median, the middle week. For cases the mean is twice the median, a first sign of skew. Rain also has a long tail from typhoon weeks. Temperature and humidity barely move.");

  // ===== 5. Case distribution =====
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Distributions" });
  s.addText("DISTRIBUTIONS", { placeholder: "kicker" });
  s.addText("Weekly cases are heavily skewed; a log fixes it", { placeholder: "title" });
  const [hc, he] = E.h_cases;
  const hcLabels = hc.map((_, i) => (i === hc.length - 1 ? "3,000+" : `${fmt(he[i])}–${fmt(he[i + 1])}`));
  s.addChart(pres.charts.BAR, [{ name: "Region-weeks", labels: hcLabels, values: hc }], {
    ...chartBase, x: M, y: 1.95, w: 5.6, h: 4.3, barDir: "col", barGapWidthPct: 25, chartColors: [H.accent1],
    title: "Cases per week (number of region-weeks)", showLegend: false, catAxisLabelRotate: -45, catAxisLabelFontSize: 10, objectName: "raw histogram" });
  const [hl, hle] = E.h_log;
  s.addChart(pres.charts.BAR, [{ name: "Region-weeks", labels: hl.map((_, i) => ((hle[i] + hle[i + 1]) / 2).toFixed(1)), values: hl }], {
    ...chartBase, x: 6.5, y: 1.95, w: 4.0, h: 4.3, barDir: "col", barGapWidthPct: 25, chartColors: [H.accent3],
    title: "log(cases + 1)", showLegend: false, catAxisLabelFontSize: 10, objectName: "log histogram" });
  card(s, 10.8, 1.95, 1.93, 4.3, C.text2, "skew card");
  text(s, "SKEWNESS", { x: 10.95, y: 2.25, w: 1.63, h: 0.3, fontSize: 11, bold: true, color: C.background2, charSpacing: 1, align: "center" });
  text(s, "5.46", { x: 10.95, y: 2.65, w: 1.63, h: 0.6, fontSize: 32, bold: true, color: C.background1, fontFace: "+mj-lt", align: "center" });
  text(s, "raw cases", { x: 10.95, y: 3.25, w: 1.63, h: 0.3, fontSize: 12, color: C.background2, align: "center" });
  s.addImage({ data: await icon(fa.FaArrowDown, "#FBEEEC"), x: 11.55, y: 3.75, w: 0.4, h: 0.4, objectName: "arrow", altText: "Arrow" });
  text(s, "−0.26", { x: 10.95, y: 4.35, w: 1.63, h: 0.6, fontSize: 32, bold: true, color: C.background1, fontFace: "+mj-lt", align: "center" });
  text(s, "after log", { x: 10.95, y: 4.95, w: 1.63, h: 0.3, fontSize: 12, color: C.background2, align: "center" });
  text(s, "So our models will predict log(cases + 1), then convert back to case counts.", { x: M, y: 6.35, w: CW, h: 0.35, fontSize: 15, bold: true });
  s.addNotes("Left: most region-weeks have under 200 cases, but a long tail goes past 3,000. Right: after taking the log, the shape is close to a bell curve. Skewness near zero means balanced. This is why we model the log of cases.");

  // ===== 6. Weather distributions =====
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Distributions" });
  s.addText("DISTRIBUTIONS", { placeholder: "kicker" });
  s.addText("Weather is steady, except for rare storm weeks", { placeholder: "title" });
  const wx = [
    ["h_rain", "Rain (mm per week)", H.accent3, 0, "Most weeks under 135 mm; a handful of typhoon weeks go past 400 mm."],
    ["h_temp", "Temperature (°C)", H.accent4, 1, "A narrow, bell-shaped range around 26.5 °C. Cooler weeks are mostly CAR (Baguio)."],
    ["h_hum", "Humidity (%)", H.accent5, 1, "Usually 77–88%. The drier weeks come in the dry season (March to May)."],
  ];
  for (let i = 0; i < 3; i++) {
    const [key, title, color, dec, note] = wx[i];
    const [c, e] = E[key], x = M + i * (cw3 + 0.3);
    s.addChart(pres.charts.BAR, [{ name: "Region-weeks", labels: c.map((_, j) => e[j].toFixed(dec)), values: c }], {
      ...chartBase, x, y: 1.95, w: cw3, h: 3.4, barDir: "col", barGapWidthPct: 15, chartColors: [color],
      title, showLegend: false, catAxisLabelFontSize: 10, valAxisLabelFontSize: 10, objectName: title + " histogram" });
    text(s, note, { x: x + 0.1, y: 5.55, w: cw3 - 0.2, h: 1.0, fontSize: 14, color: C.accent6 });
  }
  s.addNotes("Bars count region-weeks in each range, labeled by the start of the range. Rain is very lopsided because of typhoons. Temperature and humidity stay in narrow ranges, so on their own they cannot explain big swings in cases.");

  // ===== 7. Outliers =====
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Distributions" });
  s.addText("DISTRIBUTIONS", { placeholder: "kicker" });
  s.addText("Every region has spikes far above its normal week", { placeholder: "title" });
  const rmm = Object.entries(E.reg_med_max).reverse();
  s.addChart(pres.charts.BAR, [
    { name: "Normal week (median)", labels: rmm.map((r) => REGION_NAMES[r[0]]), values: rmm.map((r) => r[1][0]) },
    { name: "Worst week (max)", labels: rmm.map((r) => REGION_NAMES[r[0]]), values: rmm.map((r) => r[1][1]) },
  ], {
    ...chartBase, x: M, y: 1.95, w: 7.9, h: 4.85, barDir: "bar", barGrouping: "clustered", barGapWidthPct: 40, chartColors: [H.accent6, H.accent1],
    title: "Weekly cases per region, 2016–2020", showLegend: true, legendPos: "b", catAxisLabelFontSize: 10, valAxisLabelFormatCode: "#,##0", objectName: "outlier chart" });
  text(s, "33×", { x: 9.0, y: 2.05, w: 3.73, h: 1.1, fontSize: 66, bold: true, color: C.accent1, fontFace: "+mj-lt" });
  text(s, "Western Visayas' worst week (6,655 cases) vs its normal week (200).", { x: 9.0, y: 3.2, w: 3.73, h: 0.9, fontSize: 15, color: C.accent6 });
  await iconCircle(s, fa.FaCheckCircle, 9.0, 4.55, 0.6, C.text2, "keep icon");
  text(s, "We keep them", { x: 9.8, y: 4.55, w: 2.93, h: 0.4, fontSize: 16, bold: true });
  text(s, "These spikes are real outbreaks, mostly in 2019. They are what we want to predict.", { x: 9.8, y: 4.97, w: 2.93, h: 1.3, fontSize: 14, color: C.accent6 });
  s.addNotes("For each region: the normal week in gray and the worst week in red. The gap is huge everywhere. In a box plot these show up as outliers, but they are real outbreak weeks, so we keep them. A few single-week spikes may be reporting backlogs; we note them for later.");

  // ===== 8. Weekly over time =====
  pres.addSection({ title: "Trends" });
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Trends" });
  s.addText("TRENDS OVER TIME", { placeholder: "kicker" });
  s.addText("Cases rise every year; 2019 towered over the rest", { placeholder: "title" });
  s.addChart(pres.charts.LINE, [{ name: "Cases", labels: E.weekly.map((w, i) => (i === 0 || w[0].slice(0, 4) !== E.weekly[i - 1][0].slice(0, 4) ? w[0].slice(0, 4) : "")), values: E.weekly.map((w) => w[1]) }], {
    ...chartBase, x: M, y: 1.95, w: 8.4, h: 4.8, chartColors: [H.accent1], lineSize: 2, lineDataSymbol: "none",
    title: "Weekly dengue cases, all 17 regions", showLegend: false, catAxisLabelFontSize: 11,
    valAxisLabelFormatCode: "#,##0", objectName: "weekly cases chart" });
  const tl = [
    [fa.FaArrowUp, C.accent1, "Aug 11, 2019", "Worst week: 23,508 cases. A national dengue epidemic was declared that month."],
    [fa.FaRedo, C.accent6, "Every year", "Cases climb from July to September, then fall."],
    [fa.FaArrowDown, C.accent5, "From March 2020", "Reports collapse after the COVID lockdown. This is under-reporting, not less dengue."],
  ];
  for (let i = 0; i < 3; i++) {
    const y = 2.05 + i * 1.55;
    await iconCircle(s, tl[i][0], 9.4, y, 0.6, tl[i][1], tl[i][2] + " icon");
    text(s, tl[i][2], { x: 10.2, y, w: 2.53, h: 0.4, fontSize: 16, bold: true });
    text(s, tl[i][3], { x: 10.2, y: y + 0.42, w: 2.53, h: 1.1, fontSize: 13, color: C.accent6 });
  }
  s.addNotes("Total weekly cases across all regions. Each year has a wave in the second half. 2019 is far higher. After March 2020 the line drops, because people avoided hospitals during COVID, so we do not treat 2020 as a normal year.");

  // ===== 9. Seasonality =====
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Trends" });
  s.addText("TRENDS OVER TIME", { placeholder: "kicker" });
  s.addText("Cases peak in July–September, after the June rains", { placeholder: "title" });
  s.addChart([
    { type: pres.charts.BAR, data: [{ name: "Dengue cases per month (all regions)", labels: MONTHS, values: MONTH_CASES }], options: { chartColors: [H.accent1], barGapWidthPct: 50 } },
    { type: pres.charts.LINE, data: [{ name: "Rainfall per month (mm, average region)", labels: MONTHS, values: MONTH_RAIN }], options: { chartColors: [H.accent3], lineSize: 3, lineDataSymbol: "circle", lineDataSymbolSize: 7, secondaryValAxis: true, secondaryCatAxis: true } },
  ], {
    ...chartBase, x: M, y: 1.95, w: 8.3, h: 4.8, title: "Average month, 2016–2019", showLegend: true, legendPos: "b",
    valAxes: [
      { showValAxisTitle: true, valAxisTitle: "Cases", valAxisTitleColor: H.accent6, valAxisTitleFontSize: 12, valAxisTitleFontFace: "+mn-lt", valAxisLabelFormatCode: "#,##0", valAxisLabelColor: H.accent6, valAxisLabelFontFace: "+mn-lt", valAxisLabelFontSize: 12, valGridLine: { color: "EFE6E5", size: 1 } },
      { showValAxisTitle: true, valAxisTitle: "Rain (mm)", valAxisTitleColor: H.accent6, valAxisTitleFontSize: 12, valAxisTitleFontFace: "+mn-lt", valAxisLabelColor: H.accent6, valAxisLabelFontFace: "+mn-lt", valAxisLabelFontSize: 12, valGridLine: { style: "none" } },
    ],
    catAxes: [{ showCatAxisTitle: true, catAxisTitle: "Month", catAxisTitleColor: H.accent6, catAxisTitleFontSize: 12, catAxisTitleFontFace: "+mn-lt", catAxisLabelColor: H.accent6, catAxisLabelFontFace: "+mn-lt", catAxisLabelFontSize: 12 }, { catAxisHidden: true }],
    objectName: "seasonality chart" });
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
  s.addNotes("Averaged over 2016 to 2019. Bars are cases, the line is rainfall. Cases rise a few weeks after the rains start in June.");

  // ===== 10. Regions =====
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Trends" });
  s.addText("TRENDS OVER TIME", { placeholder: "kicker" });
  s.addText("Five regions carry more than half of all cases", { placeholder: "title" });
  const regAsc = Object.entries(REGIONS).reverse();
  s.addChart(pres.charts.BAR, [{ name: "Cases per year", labels: regAsc.map((r) => r[0]), values: regAsc.map((r) => r[1]) }], {
    ...chartBase, x: M, y: 1.95, w: 7.9, h: 4.85, barDir: "bar", barGapWidthPct: 35,
    chartColors: regAsc.map((_, i) => (i >= regAsc.length - 5 ? H.accent1 : "E6D3D2")),
    title: "Average dengue cases per year, 2016–2019", showLegend: false,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "#,##0", dataLabelFontSize: 10, catAxisLabelFontSize: 11,
    valAxisHidden: true, valGridLine: { style: "none" }, objectName: "cases by region chart" });
  text(s, "56%", { x: 9.0, y: 2.05, w: 3.73, h: 1.1, fontSize: 66, bold: true, color: C.accent1, fontFace: "+mj-lt" });
  text(s, "of all cases come from the top 5 regions: Calabarzon, Central Luzon, Western Visayas, NCR and Central Visayas.", { x: 9.0, y: 3.2, w: 3.73, h: 1.4, fontSize: 15, color: C.accent6 });
  await iconCircle(s, fa.FaUsers, 9.0, 4.95, 0.6, C.accent5, "population icon");
  text(s, "More people means more cases, so each region is forecast on its own scale.", { x: 9.8, y: 4.95, w: 2.93, h: 1.2, fontSize: 14 });
  s.addNotes("Counts follow population. Because regions differ so much in size, comparisons and models work region by region.");

  // ===== 11. Pooled correlation =====
  pres.addSection({ title: "Weather and cases" });
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Weather and cases" });
  s.addText("WEATHER AND CASES", { placeholder: "kicker" });
  s.addText("Mixed together, all regions show only weak links", { placeholder: "title" });
  const cl = E.corr_log, corrRows = [["Rain, same week", cl.rain_mm], ["Rain, 2 weeks earlier", cl.rain_lag2], ["Rain, 4 weeks earlier", cl.rain_lag4],
    ["Rain, 6 weeks earlier", cl.rain_lag6], ["Rain, 8 weeks earlier", cl.rain_lag8], ["Temperature, same week", cl.temp_c], ["Humidity, same week", cl.humidity_pct]];
  s.addChart(pres.charts.BAR, [{ name: "Correlation", labels: corrRows.map((r) => r[0]).reverse(), values: corrRows.map((r) => r[1]).reverse() }], {
    ...chartBase, x: M, y: 1.95, w: 7.6, h: 4.8, barDir: "bar", barGapWidthPct: 40,
    chartColors: corrRows.map((r) => (r[0].startsWith("Rain") ? H.accent3 : r[0].startsWith("Temp") ? H.accent4 : H.accent5)).reverse(),
    title: "Correlation with log(cases + 1), all regions pooled, pre-COVID", showLegend: false,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.00", valAxisMinVal: 0, valAxisMaxVal: 0.25, valAxisHidden: true, valGridLine: { style: "none" },
    objectName: "pooled correlation chart" });
  card(s, 8.6, 1.95, 4.13, 1.6, C.background2, "scale card");
  text(s, "How to read it", { x: 8.9, y: 2.2, w: 3.53, h: 0.4, fontSize: 16, bold: true });
  text(s, "0 = no link, 1 = perfect link. Everything here is under 0.2: weak.", { x: 8.9, y: 2.65, w: 3.53, h: 0.7, fontSize: 14, color: C.accent6 });
  await iconCircle(s, fa.FaLayerGroup, 8.6, 3.95, 0.6, C.accent1, "pooling icon");
  text(s, "Why so weak?", { x: 9.4, y: 3.95, w: 3.33, h: 0.4, fontSize: 16, bold: true });
  text(s, "Regions differ in size and climate, so mixing them hides the pattern. Next we look inside each region.", { x: 9.4, y: 4.37, w: 3.33, h: 1.6, fontSize: 14, color: C.accent6 });
  s.addNotes("Correlation from the notebook's heatmap, using only pre-COVID weeks. Rain a few weeks earlier is slightly stronger than same-week rain, but everything is weak. That is mostly because we are mixing 17 different regions together.");

  // ===== 12. Lag within regions =====
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Weather and cases" });
  s.addText("WEATHER AND CASES", { placeholder: "kicker" });
  s.addText("Inside each region, rain leads cases by ~5 weeks", { placeholder: "title" });
  const lagLabels = E.lag.rain_mm.map((_, i) => String(i));
  s.addChart(pres.charts.LINE, [
    { name: "Rainfall", labels: lagLabels, values: E.lag.rain_mm },
    { name: "Humidity", labels: lagLabels, values: E.lag.humidity_pct },
    { name: "Temperature", labels: lagLabels, values: E.lag.temp_c },
  ], {
    ...chartBase, x: M, y: 1.95, w: 7.6, h: 4.8, chartColors: [H.accent3, H.accent5, H.accent4], lineSize: 3, lineDataSymbol: "circle", lineDataSymbolSize: 7,
    title: "Correlation of cases with weather k weeks earlier (average of 17 regions)", showLegend: true, legendPos: "b",
    showCatAxisTitle: true, catAxisTitle: "Weeks between the weather and the cases", showValAxisTitle: true, valAxisTitle: "Correlation",
    valAxisMinVal: -0.3, valAxisMaxVal: 0.5, valAxisMajorUnit: 0.1, valAxisLabelFormatCode: "0.0", objectName: "lag chart" });
  const lagNotes = [
    [fa.FaCloudRain, C.accent3, "Rain: peaks at 5 weeks", "Correlation 0.23. Rain makes breeding sites, mosquitoes multiply, people get sick."],
    [fa.FaTint, C.accent5, "Humidity: short lags", "Highest in the same week. It mostly rises together with the dengue season."],
    [fa.FaThermometerHalf, C.accent4, "Temperature: a trap", "Keeps rising to 12 weeks only because the hottest months (Apr–May) come 3 months before the peak."],
  ];
  for (let i = 0; i < 3; i++) {
    const y = 2.05 + i * 1.55;
    await iconCircle(s, lagNotes[i][0], 8.6, y, 0.6, lagNotes[i][1], lagNotes[i][2] + " icon");
    text(s, lagNotes[i][2], { x: 9.4, y, w: 3.33, h: 0.4, fontSize: 16, bold: true });
    text(s, lagNotes[i][3], { x: 9.4, y: y + 0.42, w: 3.33, h: 1.1, fontSize: 13, color: C.accent6 });
  }
  s.addNotes("Here we compute the link inside each region and then average. Rain clearly peaks around 5 weeks. Humidity matters most in the short term. Temperature's rising line is a seasonal coincidence, not a cause, so we will be careful with long temperature lags.");

  // ===== 13. Region III example =====
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Weather and cases" });
  s.addText("WEATHER AND CASES", { placeholder: "kicker" });
  s.addText("Central Luzon: each year the rain comes first", { placeholder: "title" });
  const MON = { "01": "Jan", "07": "Jul" };
  const r3l = E.r3.map((r, i) => { const m = r[0].slice(5, 7); return MON[m] && (i === 0 || E.r3[i - 1][0].slice(5, 7) !== m) ? `${MON[m]} ${r[0].slice(0, 4)}` : ""; });
  s.addChart([
    { type: pres.charts.LINE, data: [{ name: "Weekly dengue cases", labels: r3l, values: E.r3.map((r) => r[1]) }], options: { chartColors: [H.accent1], lineSize: 2, lineDataSymbol: "none" } },
    { type: pres.charts.LINE, data: [{ name: "Weekly rainfall (mm)", labels: r3l, values: E.r3.map((r) => r[2]) }], options: { chartColors: [H.accent3], lineSize: 1.5, lineDataSymbol: "none", secondaryValAxis: true, secondaryCatAxis: true } },
  ], {
    ...chartBase, x: M, y: 1.95, w: CW, h: 4.3, title: "Region III (Central Luzon), 2017–2019", showLegend: true, legendPos: "t",
    valAxes: [
      { showValAxisTitle: true, valAxisTitle: "Cases", valAxisTitleColor: H.accent6, valAxisTitleFontSize: 12, valAxisTitleFontFace: "+mn-lt", valAxisLabelFormatCode: "#,##0", valAxisLabelColor: H.accent6, valAxisLabelFontFace: "+mn-lt", valAxisLabelFontSize: 12, valGridLine: { color: "EFE6E5", size: 1 } },
      { showValAxisTitle: true, valAxisTitle: "Rain (mm)", valAxisTitleColor: H.accent6, valAxisTitleFontSize: 12, valAxisTitleFontFace: "+mn-lt", valAxisLabelColor: H.accent6, valAxisLabelFontFace: "+mn-lt", valAxisLabelFontSize: 12, valGridLine: { style: "none" } },
    ],
    catAxes: [{ catAxisLabelColor: H.accent6, catAxisLabelFontFace: "+mn-lt", catAxisLabelFontSize: 11, catAxisLabelFrequency: 1 }, { catAxisHidden: true }],
    objectName: "region III chart" });
  await iconCircle(s, fa.FaClock, M, 6.3, 0.45, C.accent1, "delay icon");
  text(s, "Rain (blue) rises around June; cases (red) follow a few weeks later and peak in August–September.", { x: M + 0.65, y: 6.3, w: CW - 0.65, h: 0.45, fontSize: 15, valign: "middle" });
  s.addNotes("One region up close. You can see the yearly rhythm: rain arrives first, cases follow. 2019 is the tallest wave.");

  // ===== 14. Autocorrelation =====
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Weather and cases" });
  s.addText("WHAT THIS MEANS FOR FORECASTING", { placeholder: "kicker" });
  s.addText("This week looks like last week, less so 4+ weeks out", { placeholder: "title" });
  s.addChart(pres.charts.BAR, [{ name: "Autocorrelation", labels: E.auto.map((_, i) => String(i + 1)), values: E.auto }], {
    ...chartBase, x: M, y: 1.95, w: 7.6, h: 4.8, barDir: "col", barGapWidthPct: 40,
    chartColors: E.auto.map((_, i) => (i >= 1 && i <= 3 ? H.accent1 : "E59A95")),
    title: "How similar is this week to k weeks ago? (average of 17 regions)", showLegend: false,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.00", valAxisHidden: true, valGridLine: { style: "none" },
    showCatAxisTitle: true, catAxisTitle: "k weeks ago", valAxisMinVal: 0, valAxisMaxVal: 1, objectName: "autocorrelation chart" });
  card(s, 8.6, 1.95, 4.13, 2.3, C.text2, "autocorr card");
  text(s, "0.91", { x: 8.95, y: 2.2, w: 3.5, h: 0.9, fontSize: 48, bold: true, color: C.background1, fontFace: "+mj-lt" });
  text(s, "match with last week: the “same as last week” baseline is hard to beat 1 week ahead", { x: 8.95, y: 3.1, w: 3.5, h: 1.0, fontSize: 14, color: C.background2 });
  await iconCircle(s, fa.FaCloudRain, 8.6, 4.6, 0.6, C.accent3, "weather icon");
  text(s, "Where weather helps", { x: 9.4, y: 4.6, w: 3.33, h: 0.4, fontSize: 16, bold: true });
  text(s, "The match fades at 2–4 weeks (red bars), our forecast range. That is where lagged rain can add value.", { x: 9.4, y: 5.02, w: 3.33, h: 1.4, fontSize: 14, color: C.accent6 });
  s.addNotes("Autocorrelation compares each week with the same region k weeks earlier. One week back it is 0.91, so copying last week works well short-term. By 2 to 4 weeks it fades, and that is the gap our weather features are meant to fill.");

  // ===== 15. Key findings =====
  pres.addSection({ title: "Summary" });
  s = pres.addSlide({ masterName: "DARK_CONTENT", sectionTitle: "Summary" });
  s.addText("KEY FINDINGS", { placeholder: "kicker" });
  s.addText("What the EDA tells us before we build models", { placeholder: "title" });
  const kf = [
    "Clean table: 17 regions × 262 weeks, no missing values.",
    "Cases are skewed (5.46), so we model log(cases + 1).",
    "Strong seasons: low in Mar–May, peak in Jul–Sep.",
    "2019 was an epidemic; 2020 was under-reported.",
    "Rain leads cases by about 5 weeks inside each region.",
  ];
  for (let i = 0; i < 5; i++) {
    const y = 2.0 + i * 0.85;
    s.addImage({ data: await icon(fa.FaCheckCircle, "#FBEEEC"), x: M, y: y + 0.03, w: 0.4, h: 0.4, objectName: "finding check " + (i + 1), altText: "Check mark" });
    text(s, kf[i], { x: M + 0.6, y, w: 5.5, h: 0.75, fontSize: 16, color: C.background1 });
  }
  card(s, 7.1, 2.0, 5.63, 4.6, C.accent1, "modeling card");
  text(s, "So for modeling we will", { x: 7.5, y: 2.3, w: 4.9, h: 0.45, fontSize: 20, bold: true, color: C.background1, fontFace: "+mj-lt" });
  const plan = ["Use weather from 2–8 weeks earlier", "Add the week of the year for season", "Train on 2016–2018, test on 2019", "Keep COVID-era 2020 out of the normal test"];
  for (let i = 0; i < 4; i++) {
    const y = 3.0 + i * 0.85;
    s.addText(String(i + 1), { shape: pres.shapes.OVAL, x: 7.5, y, w: 0.5, h: 0.5, fill: { color: C.background1 }, line: { type: "none" },
      color: C.accent1, fontSize: 16, bold: true, align: "center", valign: "middle", margin: 0, objectName: "plan step " + (i + 1) });
    text(s, plan[i], { x: 8.2, y, w: 4.2, h: 0.5, fontSize: 16, color: C.background1, valign: "middle" });
  }
  s.addNotes("Five findings from the EDA, and how each one shapes the modeling step. Questions?");

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})().catch((e) => { console.error(e); process.exit(1); });
