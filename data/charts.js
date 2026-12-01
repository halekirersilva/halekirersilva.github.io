/* Data page (English and Turkish): line charts of official statistics (Eurostat, World Bank WDI and PIP).
   Plain SVG, no libraries. Colors come from CSS variables (--d1..--d3, --dref) so the dark theme
   uses its own validated steps. Text never takes a series color; identity = legend + end labels. */
(function () {
  const D = window.WDI_DATA;
  const root = document.getElementById("wdi-charts");
  if (!D || !root) return;
  const ORDER = ["TUR", "EUU", "OED", "WLD", "BRA", "MEX", "ARG"];
  // Colour follows the entity across the page: EU/OECD and the peer countries never share a hue.
  const STYLE = { TUR: "--d1", EUU: "--d2", OED: "--d3", WLD: "--dref", BRA: "--p2", MEX: "--p3", ARG: "--dref" };
  // Language follows the page (<html lang="tr"> on tr/data.html); Turkish uses decimal commas.
  const TR = (document.documentElement.lang || "").toLowerCase().startsWith("tr");
  const AREA_TR = { TUR: "Türkiye", EUU: "Avrupa Birliği", OED: "OECD üyeleri", WLD: "Dünya",
                    BRA: "Brezilya", MEX: "Meksika", ARG: "Arjantin (kentsel)" };
  const area = (a) => (TR ? AREA_TR[a] : D.areas[a]);
  const L = (ind, k) => (TR && ind[k + "_tr"] ? ind[k + "_tr"] : ind[k]);
  const T = TR
    ? { from: (y) => `Grafik ${y} ve sonrasını gösterir; veri tablosu ve CSV dosyası serinin tamamını içerir.`,
        src: "Kaynak", orig: "orijinal veri", latest: "Son yıl", upd: (p) => `${p} son güncelleme`, table: "Veri tablosunu göster",
        year: "Yıl", chart: "çizgi grafik", below: "Veri tablosu aşağıdadır." }
    : { from: (y) => `Chart shows ${y} onwards; the data table and CSV contain the full series.`,
        src: "Source", orig: "original data", latest: "Latest year", upd: (p) => `Last updated by ${p}`, table: "Show data table",
        year: "Year", chart: "line chart", below: "Data table below." };
  const num = (v, d) => (TR ? v.toLocaleString("tr-TR", { minimumFractionDigits: d, maximumFractionDigits: d }) : v.toFixed(d));
  const fmt = (v) => num(v, Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  function niceTicks(lo, hi, n) {
    const span = hi - lo || 1, raw = span / n, mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw);
    const t = []; for (let v = Math.floor(lo / step) * step; t.length === 0 || t.at(-1) < hi - 1e-9; v += step) t.push(+v.toFixed(10));
    t.step = step;
    return t;
  }

  function card(ind) {
    const areas = ORDER.filter((a) => ind.series[a]);
    const latest = areas.map((a) => ind.series[a].at(-1)[0]);
    const el = document.createElement("section");
    el.className = "wdi-card";
    el.innerHTML = `<h3>${esc(L(ind, "title"))}</h3><p class="wdi-unit">${esc(L(ind, "unit"))}</p>
      ${areas.length > 1 ? `<div class="wdi-legend">${areas.map((a) => `<span><i class="sw ${a === "WLD" ? "ref" : ""}" style="--c: var(${STYLE[a]})"></i>${esc(area(a))}</span>`).join("")}</div>` : ""}
      <div class="wdi-plot"></div>${ind.from ? `<p class="wdi-src">${T.from(ind.from)}</p>` : ""}
      <p class="wdi-src">${T.src}: ${esc(L(ind, "publisher"))}, <a href="${ind.url}">${esc(L(ind, "dataset"))}</a> (${esc(ind.code)}); ${T.orig}: ${esc(L(ind, "source"))}. ${T.latest}: ${Math.max(...latest)}. ${esc(T.upd(L(ind, "publisher")))}: ${esc(ind.wdi_updated)}.</p>
      <details class="wdi-table"><summary>${T.table}</summary>${table(ind, areas)}</details>`;
    const plot = el.querySelector(".wdi-plot");
    const draw = () => render(plot, ind, areas);
    new ResizeObserver(draw).observe(plot);
    return el;
  }

  function table(ind, areas) {
    const years = [...new Set(areas.flatMap((a) => ind.series[a].map((p) => p[0])))].sort((a, b) => b - a);
    const val = (a, y) => { const p = ind.series[a].find((q) => q[0] === y); return p ? fmt(p[1]) : "–"; };
    return `<div class="wdi-tablewrap"><table><thead><tr><th>${T.year}</th>${areas.map((a) => `<th>${esc(area(a))}</th>`).join("")}</tr></thead>
      <tbody>${years.map((y) => `<tr><td>${y}</td>${areas.map((a) => `<td>${val(a, y)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  }

  function render(box, ind, areas) {
    const W = Math.max(280, box.clientWidth), H = Math.round(Math.min(340, Math.max(220, W * 0.52)));
    const single = areas.length === 1;
    const m = { t: 12, r: single ? 16 : 112, b: 28, l: 44 };
    const vis = (a) => ind.series[a].filter((p) => !ind.from || p[0] >= ind.from);
    const all = areas.flatMap((a) => vis(a));
    const x0 = Math.min(...all.map((p) => p[0])), x1 = Math.max(...all.map((p) => p[0]));
    let y0 = Math.min(...all.map((p) => p[1])), y1 = Math.max(...all.map((p) => p[1]));
    const pad = (y1 - y0) * 0.08 || 1; y0 = Math.max(0, y0 - pad); y1 += pad;
    const yt = niceTicks(y0, y1, 4); y0 = Math.min(y0, yt[0]); y1 = Math.max(y1, yt.at(-1));
    const X = (x) => m.l + ((x - x0) / (x1 - x0 || 1)) * (W - m.l - m.r);
    const Y = (y) => H - m.b - ((y - y0) / (y1 - y0 || 1)) * (H - m.t - m.b);
    const xstep = x1 - x0 > 24 ? 10 : 5;
    const xt = []; for (let x = Math.ceil(x0 / xstep) * xstep; x <= x1; x += xstep) xt.push(x);

    let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(L(ind, "title"))}: ${T.chart}, ${areas.map(area).join(", ")}, ${x0}–${x1}. ${T.below}">`;
    const dec = (String(+yt.step.toFixed(10)).split(".")[1] || "").length; // as many decimals as the tick step needs
    s += yt.map((v) => `<line class="g" x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${m.l - 6}" y="${Y(v) + 4}" text-anchor="end">${num(v, dec)}</text>`).join("");
    s += xt.map((x) => `<text class="ax" x="${X(x)}" y="${H - 8}" text-anchor="middle">${x}</text>`).join("");
    // World first so the colored series sit on top of the reference line
    const drawOrder = [...areas].sort((a, b) => (a === "WLD" ? -1 : b === "WLD" ? 1 : 0));
    for (const a of drawOrder) {
      const pts = vis(a);
      // a new sub-path ("M") wherever the survey-comparability group (3rd element) changes
      s += `<path class="ln ${a === "WLD" ? "ref" : ""}" style="--c: var(${STYLE[a]})" d="${pts.map((p, i) => `${i && p[2] === pts[i - 1][2] ? "L" : "M"}${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join("")}"/>`;
      if (!single) s += pts.filter((p, i) => (i === 0 || p[2] !== pts[i - 1][2]) && (i === pts.length - 1 || p[2] !== pts[i + 1][2])).map((p) => `<circle class="pt" style="--c: var(${STYLE[a]})" cx="${X(p[0])}" cy="${Y(p[1])}" r="4"/>`).join("");
      if (single) s += pts.map((p) => `<circle class="pt" style="--c: var(${STYLE[a]})" cx="${X(p[0])}" cy="${Y(p[1])}" r="4"/>`).join("");
    }
    if (!single) { // end labels, nudged apart so they never overlap
      const labs = areas.map((a) => { const p = vis(a).at(-1); return { a, x: X(p[0]), y: Y(p[1]) }; }).sort((p, q) => p.y - q.y);
      for (let i = 1; i < labs.length; i++) if (labs[i].y - labs[i - 1].y < 14) labs[i].y = labs[i - 1].y + 14;
      s += labs.map((l) => `<text class="lb" x="${l.x + 6}" y="${l.y + 4}">${esc(area(l.a))}</text>`).join("");
    }
    s += `<line class="xh" y1="${m.t}" y2="${H - m.b}" x1="0" x2="0" visibility="hidden"/><g class="hv"></g>`;
    s += `<rect class="hit" x="${m.l}" y="${m.t}" width="${W - m.l - m.r}" height="${H - m.t - m.b}"/></svg><div class="wdi-tip" hidden></div>`;
    box.innerHTML = s;

    const svg = box.querySelector("svg"), xh = svg.querySelector(".xh"), hv = svg.querySelector(".hv"), tip = box.querySelector(".wdi-tip");
    const years = [...new Set(all.map((p) => p[0]))].sort((a, b) => a - b);
    const show = (cx) => {
      const yr = years.reduce((b, y) => (Math.abs(X(y) - cx) < Math.abs(X(b) - cx) ? y : b), years[0]);
      xh.setAttribute("x1", X(yr)); xh.setAttribute("x2", X(yr)); xh.setAttribute("visibility", "visible");
      const rows = areas.map((a) => [a, (vis(a).find((p) => p[0] === yr) || [])[1]]).filter((r) => r[1] != null);
      hv.innerHTML = rows.map(([a, v]) => `<circle class="dot" style="--c: var(${STYLE[a]})" cx="${X(yr)}" cy="${Y(v)}" r="4.5"/>`).join("");
      tip.innerHTML = `<b>${yr}</b>` + rows.map(([a, v]) => `<div><i class="sw ${a === "WLD" ? "ref" : ""}" style="--c: var(${STYLE[a]})"></i>${esc(area(a))}: <b>${fmt(v)}</b></div>`).join("");
      tip.hidden = false;
      const left = X(yr) + 12 + 170 > W ? X(yr) - 12 - tip.offsetWidth : X(yr) + 12;
      tip.style.left = `${Math.max(0, left)}px`; tip.style.top = `${m.t}px`;
    };
    const hide = () => { xh.setAttribute("visibility", "hidden"); hv.innerHTML = ""; tip.hidden = true; };
    const hit = svg.querySelector(".hit");
    const at = (e) => { const r = svg.getBoundingClientRect(); return ((e.touches ? e.touches[0].clientX : e.clientX) - r.left) * (W / r.width); };
    hit.addEventListener("pointermove", (e) => show(at(e)));
    hit.addEventListener("pointerleave", hide);
  }

  D.indicators.forEach((ind) => root.appendChild(card(ind)));
  const f = document.getElementById("wdi-fetched"); if (f) f.textContent = D.fetched;
})();
