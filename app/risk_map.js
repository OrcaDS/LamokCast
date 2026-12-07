// LamokCast risk map: every week's data is in the browser, so moving the slider only recolours the
// regions (CSS fades the colours) instead of Streamlit redrawing the whole map.
const STOPS = [[0, [246, 239, 230]], [0.35, [232, 163, 61]], [0.5, [192, 38, 45]], [1, [42, 31, 36]]];
const NS = "http://www.w3.org/2000/svg";
const TW = 1000, TH = 240, L = 56, R = 12, T = 12, B = 28; // time-series size and padding

function color(pct) {
  const t = Math.min(Math.max(pct / 200, 0), 1); // same scale as before: 100% = red, 200%+ = plum
  for (let k = 1; k < STOPS.length; k++) {
    const [t1, c1] = STOPS[k];
    if (t <= t1) {
      const [t0, c0] = STOPS[k - 1], f = (t - t0) / (t1 - t0);
      return `rgb(${c0.map((v, j) => Math.round(v + f * (c1[j] - v))).join(",")})`;
    }
  }
}
const fmt = (v) => Math.round(v).toLocaleString("en-US");
const level = (p) => (p >= 100 ? "Outbreak" : p >= 70 ? "Watch" : "Normal");
const bar = (p) => Math.min(Math.max(p, 0), 250) / 2.5 + "%"; // bars run 0–250% of the outbreak line
function el(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}

export default function ({ data, parentElement }) {
  const $ = (s) => parentElement.querySelector(s);
  const root = $("#lc");
  const S = root.__s || (root.__s = { sel: null });
  S.d = data;
  S.by = Object.fromEntries(data.regions.map((r) => [r.name, r]));
  const id = data.weeks[0] + data.weeks.length;
  if (S.id !== id) { S.id = id; S.i = data.start; } // new period: jump to its busiest week
  if (!S.built) build($, S);
  $("#slider").max = data.weeks.length - 1;
  drawSeries($, S);
  show($, S, S.i);
  return () => stop($, S);
}

function build($, S) {
  S.built = true;
  const map = $("#map");
  map.setAttribute("viewBox", S.d.viewbox);
  S.paths = {}; S.rows = {};
  for (const r of S.d.regions) {
    const p = el("path", { d: r.path, class: "rg" }, map);
    p.onmousemove = (e) => { S.tip = r.name; tip($, S, e); };
    p.onmouseleave = () => { S.tip = null; $("#tip").style.display = "none"; };
    p.onclick = () => pick($, S, r.name);
    S.paths[r.name] = p;

    const row = document.createElement("div");
    row.className = "row";
    row.innerHTML = '<span class="nm"></span><span class="track"><span class="fill"></span>' +
      '<span class="line"></span><span class="act"></span></span><span class="val"></span>';
    row.querySelector(".nm").textContent = r.name;
    row.onclick = () => pick($, S, r.name);
    $("#bars").appendChild(row);
    S.rows[r.name] = row;
  }
  $("#slider").oninput = (e) => { stop($, S); show($, S, +e.target.value); };
  $("#play").onclick = () => (S.timer ? stop($, S) : play($, S));
  $("#ts").onclick = (e) => {
    const b = $("#ts").getBoundingClientRect(), n = S.d.weeks.length;
    const i = Math.round(((e.clientX - b.left) * TW / b.width - L) / ((TW - L - R) / (n - 1)));
    stop($, S);
    show($, S, Math.min(Math.max(i, 0), n - 1));
  };
}

function show($, S, i) {
  const d = S.d;
  S.i = i;
  $("#slider").value = i;
  $("#wk").textContent = "Week ending " + d.labels[i];
  let n = 0;
  for (const r of d.regions) {
    const p = r.pct[i], c = color(p), row = S.rows[r.name];
    S.paths[r.name].style.fill = c;
    row.querySelector(".fill").style.width = bar(p);
    row.querySelector(".fill").style.backgroundColor = c;
    row.querySelector(".act").style.left = bar(100 * r.cases[i] / r.threshold);
    row.querySelector(".val").textContent = Math.round(p) + "%";
    n += p >= 100;
  }
  $("#m1").textContent = `${n} of ${d.regions.length}`;
  $("#m2").textContent = fmt(d.nat_pred[i]);
  $("#m3").textContent = fmt(d.nat_cases[i]);
  if (S.tip) tip($, S);
  moveCursor($, S);
}

function tip($, S, e) {
  const t = $("#tip"), r = S.by[S.tip], i = S.i;
  t.innerHTML = "<b></b><br>Risk: <span></span><br>Forecast: <span></span><br>Actual: <span></span><br>Outbreak line: <span></span>";
  const v = [r.name, `${level(r.pct[i])} (${Math.round(r.pct[i])}% of line)`, fmt(r.pred[i]), fmt(r.cases[i]), fmt(r.threshold)];
  t.querySelectorAll("b, span").forEach((s, k) => (s.textContent = v[k]));
  if (e) {
    const b = $(".mapbox").getBoundingClientRect();
    t.style.left = e.clientX - b.left + 14 + "px";
    t.style.top = e.clientY - b.top + 14 + "px";
  }
  t.style.display = "block";
}

function pick($, S, name) {
  S.sel = S.sel === name ? null : name;
  for (const k in S.paths) {
    S.paths[k].classList.toggle("sel", k === S.sel);
    S.rows[k].classList.toggle("sel", k === S.sel);
  }
  if (S.sel) $("#map").appendChild(S.paths[S.sel]); // draw the selected outline on top
  drawSeries($, S);
  moveCursor($, S);
}

function play($, S) {
  if (S.i >= S.d.weeks.length - 1) show($, S, 0);
  $("#play").textContent = "❚❚ Pause";
  S.timer = setInterval(() => (S.i >= S.d.weeks.length - 1 ? stop($, S) : show($, S, S.i + 1)), 800);
}

function stop($, S) {
  clearInterval(S.timer);
  S.timer = null;
  $("#play").textContent = "▶ Play";
}

function drawSeries($, S) {
  const d = S.d, r = S.sel && S.by[S.sel];
  const act = r ? r.cases : d.nat_cases, pred = r ? r.pred : d.nat_pred, n = act.length;
  $("#tstitle").textContent = r ? `${r.name}: forecast vs actual` : "All regions: forecast vs actual";
  const svg = $("#ts");
  svg.setAttribute("viewBox", `0 0 ${TW} ${TH}`);
  svg.replaceChildren();
  const max = Math.max(...act, ...pred, r ? r.threshold : 0) * 1.08 || 1;
  S.x = (i) => L + i * (TW - L - R) / (n - 1);
  S.y = (v) => TH - B - v / max * (TH - T - B);

  const raw = max / 4, mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw);
  for (let v = 0; v <= max; v += step) {
    el("line", { x1: L, x2: TW - R, y1: S.y(v), y2: S.y(v), class: "grid" }, svg);
    el("text", { x: L - 6, y: S.y(v) + 4, "text-anchor": "end" }, svg).textContent = fmt(v);
  }
  d.months.forEach((m, i) => {
    if (i === 0 || m !== d.months[i - 1]) el("text", { x: S.x(i), y: TH - 8 }, svg).textContent = m;
  });
  if (r) el("line", { x1: L, x2: TW - R, y1: S.y(r.threshold), y2: S.y(r.threshold), class: "thr" }, svg);
  const pts = (a) => a.map((v, i) => `${S.x(i)},${S.y(v)}`).join(" ");
  el("polyline", { points: pts(act), class: "act-line" }, svg);
  el("polyline", { points: pts(pred), class: "pred-line" }, svg);

  S.cur = el("g", { class: "cursor" }, svg);
  el("line", { x1: 0, x2: 0, y1: T, y2: TH - B }, S.cur);
  S.dots = [el("circle", { r: 5, class: "act-dot" }, svg), el("circle", { r: 5, class: "pred-dot" }, svg)];
  S.series = [act, pred];
}

function moveCursor($, S) {
  if (!S.cur || S.i >= S.series[0].length) return;
  S.cur.style.transform = `translate(${S.x(S.i)}px, 0)`;
  S.dots.forEach((c, k) => (c.style.transform = `translate(${S.x(S.i)}px, ${S.y(S.series[k][S.i])}px)`));
}
