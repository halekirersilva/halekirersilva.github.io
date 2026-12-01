/* Course simulators — engine
   Hale Kırer Silva Lecuna, Bandırma Onyedi Eylül University
   Plain JavaScript, no libraries. Lessons register themselves in Sim.LIB. */
(function (root) {
  "use strict";
  const LIB = {};
  const isNum = (x) => typeof x === "number" && isFinite(x);

  /* ---------- language (set by Sim.start({ lang })) ---------- */
  // Set early (before lesson files run) by <html lang="tr">, so values formatted at load time are localized too.
  let lang = typeof document !== "undefined" && /^tr/i.test(document.documentElement.lang || "") ? "tr" : "en";
  const UI = {
    en: {
      steps: { concepts: "Concepts", example: "Worked example", explore: "Explore", derive: "Derivation", exercises: "Exercises", summary: "Summary" },
      homeTitle: (t) => `${t}: Interactive Lessons`,
      lede: "One lesson for each topic in the syllabus. Every lesson follows the same path: <b>concepts</b>, a <b>worked example</b>, an <b>interactive exploration</b>, a step-by-step <b>derivation</b>, <b>exercises</b> with feedback, and a <b>summary</b>. In class, use <b>Quick path</b> to go straight to the exploration.",
      week: "Week", completed: "Completed", start: "Start", allLessons: "All lessons",
      foot: (c) => `Original teaching material for ${c}.`, back: "Back to the course page",
      mode: "Lesson mode", full: "Full lesson", quick: "Quick path", quickNote: "Exploration and summary only",
      locked: "Finish the earlier steps first", prev: "← Previous", next: (t) => `Next: ${t} →`, nextLesson: "Next lesson →",
      why: { derive: "Reveal every derivation step to continue.", exercises: "Finish every exercise to continue." },
      nextStep: (a, b) => `Next step (${a}/${b})`, showAll: "Show all", tryThis: "Try this",
      unlock: (n) => `Answer question ${n} first to unlock this one.`, answerTo: (n) => `Answer to question ${n}`,
      yourAnswer: "your answer", check: "Check", correct: "Correct.", solution: "Solution:", notQuite: "Not quite.", tryAgain: "Try again.",
      score: (a, b) => `${a} of ${b} answered correctly.`, lessonDone: " Lesson completed.",
    },
    tr: {
      steps: { concepts: "Kavramlar", example: "Çözümlü örnek", explore: "Keşfet", derive: "Türetme", exercises: "Alıştırmalar", summary: "Özet" },
      homeTitle: (t) => `${t}: Etkileşimli Dersler`,
      lede: "İzlencedeki her konu için bir ders. Her ders aynı yolu izler: <b>kavramlar</b>, <b>çözümlü bir örnek</b>, <b>etkileşimli keşif</b>, adım adım <b>türetme</b>, geri bildirimli <b>alıştırmalar</b> ve <b>özet</b>. Derste doğrudan keşif bölümüne gitmek için <b>Hızlı yol</b>u kullanın.",
      week: "Hafta", completed: "Tamamlandı", start: "Başla", allLessons: "Tüm dersler",
      foot: (c) => `${c} için özgün ders materyali.`, back: "Ders sayfasına dön",
      mode: "Ders modu", full: "Tam ders", quick: "Hızlı yol", quickNote: "Yalnızca keşif ve özet",
      locked: "Önce önceki adımları tamamlayın", prev: "← Önceki", next: (t) => `Sonraki: ${t} →`, nextLesson: "Sonraki ders →",
      why: { derive: "Devam etmek için türetmenin tüm adımlarını açın.", exercises: "Devam etmek için tüm alıştırmaları tamamlayın." },
      nextStep: (a, b) => `Sonraki adım (${a}/${b})`, showAll: "Tümünü göster", tryThis: "Bunları deneyin",
      unlock: (n) => `Bu soruyu açmak için önce ${n}. soruyu cevaplayın.`, answerTo: (n) => `${n}. sorunun cevabı`,
      yourAnswer: "cevabınız", check: "Kontrol et", correct: "Doğru.", solution: "Çözüm:", notQuite: "Tam değil.", tryAgain: "Tekrar deneyin.",
      score: (a, b) => `${b} sorudan ${a} tanesi doğru cevaplandı.`, lessonDone: " Ders tamamlandı.",
    },
  };
  const ui = () => UI[lang];

  /* ---------- formatting ---------- */
  function fmt(x, d = 2) {
    if (!isNum(x)) return "–";
    const r = Math.round(x * 10 ** d) / 10 ** d;
    return (Object.is(r, -0) ? 0 : r).toLocaleString(lang === "tr" ? "tr-TR" : "en-US", { maximumFractionDigits: d });
  }
  const pct = (x, d = 1) => (isNum(x) ? (lang === "tr" ? "%" + fmt(x * 100, d) : fmt(x * 100, d) + "%") : "–");
  const tl = (x, d = 2) => (isNum(x) ? fmt(x, d) + " TL" : "–");

  /* ---------- plotting ---------- */
  function niceStep(span, target = 6) {
    const raw = span / target, p = 10 ** Math.floor(Math.log10(raw)), f = raw / p;
    return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p;
  }
  let uid = 0;
  function plot(o) {
    const id = "cp" + ++uid;
    const W = o.w || 560, H = o.h || 380, m = { l: 58, r: 20, t: 18, b: 48 };
    const x0 = o.xmin || 0, y0 = o.ymin || 0, x1 = o.xmax, y1 = o.ymax;
    const X = (x) => m.l + ((x - x0) / (x1 - x0)) * (W - m.l - m.r);
    const Y = (y) => H - m.b - ((y - y0) / (y1 - y0)) * (H - m.t - m.b);
    const P = (pts) => pts.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(" ");
    const out = [], top = [];
    const api = {
      X, Y,
      line(xa, ya, xb, yb, cls = "k1") { out.push(`<line x1="${X(xa)}" y1="${Y(ya)}" x2="${X(xb)}" y2="${Y(yb)}" class="${cls}"/>`); return api; },
      curve(f, a, b, cls = "k1", n = 160) {
        let seg = [], segs = [];
        for (let i = 0; i <= n; i++) {
          const x = a + ((b - a) * i) / n, y = f(x);
          if (isNum(y) && y >= y0 - 1e-9 && y <= y1 + 1e-9) seg.push([x, y]);
          else if (seg.length) { segs.push(seg); seg = []; }
        }
        if (seg.length) segs.push(seg);
        segs.forEach((s) => s.length > 1 && out.push(`<polyline points="${P(s)}" class="${cls}" fill="none"/>`));
        return api;
      },
      path(pts, cls = "k1") { out.push(`<polyline points="${P(pts)}" class="${cls}" fill="none"/>`); return api; },
      area(pts, cls = "a1") { if (pts.length > 2) out.unshift(`<polygon points="${P(pts)}" class="${cls}"/>`); return api; },
      rect(xa, ya, xb, yb, cls = "a1") {
        const xs = [X(xa), X(xb)].sort((a, b) => a - b), ys = [Y(ya), Y(yb)].sort((a, b) => a - b);
        out.unshift(`<rect x="${xs[0]}" y="${ys[0]}" width="${xs[1] - xs[0]}" height="${ys[1] - ys[0]}" class="${cls}"/>`); return api;
      },
      guide(x, y) { out.push(`<polyline points="${P([[x0, y], [x, y], [x, y0]])}" class="gd" fill="none"/>`); return api; },
      hline(y, cls = "k4", label) { out.push(`<line x1="${X(x0)}" x2="${X(x1)}" y1="${Y(y)}" y2="${Y(y)}" class="${cls}"/>`); if (label) api.text(x1, y, label, "lb e", -4, -6); return api; },
      vline(x, cls = "k4", label) { out.push(`<line x1="${X(x)}" x2="${X(x)}" y1="${Y(y0)}" y2="${Y(y1)}" class="${cls}"/>`); if (label) api.text(x, y1, label, "lb", 4, 14); return api; },
      dot(x, y, label, cls = "dt") { const tip = `${label ? String(label).replace(/<[^>]+>/g, "") + ": " : ""}(${fmt(x, 2)}, ${fmt(y, 2)})`; top.push(`<g class="hit"><circle cx="${X(x)}" cy="${Y(y)}" r="12" fill="transparent"/><circle cx="${X(x)}" cy="${Y(y)}" r="5.5" class="${cls}"/><title>${tip}</title></g>`); if (label) top.push(`<text x="${X(x) + 8}" y="${Y(y) - 8}" class="lb b">${label}</text>`); return api; },
      text(x, y, s, cls = "lb", dx = 0, dy = 0) { top.push(`<text x="${X(x) + dx}" y="${Y(y) + dy}" class="${cls}">${s}</text>`); return api; },
      raw(s) { top.push(s); return api; },
      svg(title, legend) {
        const ax = [], sx = o.xstep || niceStep(x1 - x0), sy = o.ystep || niceStep(y1 - y0);
        for (let v = Math.ceil(x0 / sx) * sx; v <= x1 + 1e-9; v += sx) ax.push(`<line x1="${X(v)}" x2="${X(v)}" y1="${Y(y0)}" y2="${Y(y0) + 5}" class="ax"/><text x="${X(v)}" y="${Y(y0) + 19}" class="tk" text-anchor="middle">${fmt(v, 2)}</text>`);
        for (let v = Math.ceil(y0 / sy) * sy; v <= y1 + 1e-9; v += sy) ax.push(`<line x1="${X(x0) - 5}" x2="${X(x0)}" y1="${Y(v)}" y2="${Y(v)}" class="ax"/><text x="${X(x0) - 9}" y="${Y(v) + 4}" class="tk" text-anchor="end">${fmt(v, 2)}</text>`);
        const leg = legend ? `<g class="leg">${legend.map(([c, t], i) => `<line x1="${W - m.r - 150}" x2="${W - m.r - 128}" y1="${m.t + 8 + i * 18}" y2="${m.t + 8 + i * 18}" class="${c}"/><text x="${W - m.r - 122}" y="${m.t + 12 + i * 18}" class="lb">${t}</text>`).join("")}</g>` : "";
        return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${title}" class="fig"><title>${title}</title>
          <defs><clipPath id="${id}"><rect x="${X(x0)}" y="${Y(y1)}" width="${X(x1) - X(x0)}" height="${Y(y0) - Y(y1)}"/></clipPath></defs>
          <g clip-path="url(#${id})">${out.join("")}</g>
          <line x1="${X(x0)}" y1="${Y(y0)}" x2="${X(x1)}" y2="${Y(y0)}" class="ax"/><line x1="${X(x0)}" y1="${Y(y0)}" x2="${X(x0)}" y2="${Y(y1)}" class="ax"/>
          ${ax.join("")}
          <text x="${(X(x0) + X(x1)) / 2}" y="${H - 8}" class="al" text-anchor="middle">${o.xlab || ""}</text>
          <text x="14" y="${(Y(y0) + Y(y1)) / 2}" class="al" text-anchor="middle" transform="rotate(-90 14 ${(Y(y0) + Y(y1)) / 2})">${o.ylab || ""}</text>
          ${top.join("")}${leg}</svg>`;
      },
    };
    return api;
  }

  /* ---------- small numeric helpers ---------- */
  function bisect(f, a, b, n = 80) {
    let fa = f(a);
    for (let i = 0; i < n; i++) { const c = (a + b) / 2, fc = f(c); if ((fc > 0) === (fa > 0)) { a = c; fa = fc; } else b = c; }
    return (a + b) / 2;
  }
  function argmin(f, a, b, n = 2000) { let bx = a, bv = Infinity; for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n, v = f(x); if (v < bv) { bv = v; bx = x; } } return bx; }

  /* ---------- engine state ---------- */
  const STEP_KEYS = ["concepts", "example", "explore", "derive", "exercises", "summary"];
  let STEPS = STEP_KEYS.map((k) => [k, UI.en.steps[k]]);
  const QUICK = ["explore", "summary"];
  let C, app, store;
  const S = {}; // per-lesson runtime state

  function storeFor(key) {
    return {
      get(k, d) { try { const v = localStorage.getItem(key + ":" + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
      set(k, v) { try { localStorage.setItem(key + ":" + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
    };
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function lessonAt(i) { const e = C.lessons[i - 1]; return e && Object.assign({ week: e.week, n: i }, LIB[e.key]); }
  function state(i) {
    if (!S[i]) {
      const L = lessonAt(i), s = { step: 0, rev: 1, ans: {} };
      (L.explore.params || []).forEach((p) => (s[p.k] = p.val));
      if (L.explore.init) L.explore.init(s);
      S[i] = s;
    }
    return S[i];
  }

  /* ---------- home ---------- */
  function home() {
    const done = new Set(store.get("done", []));
    let h = `<header class="top"><p class="kick">${esc(C.term)} · ${esc(C.code)}</p><h1>${esc(ui().homeTitle(C.title))}</h1>
      <p class="lede">${ui().lede}</p>
      <p class="muted small">${C.note || ""}</p></header><ol class="lessons">`;
    C.lessons.forEach((e, k) => {
      const L = LIB[e.key], i = k + 1;
      h += `<li><a href="#/lesson/${i}"><span class="wk">${ui().week} ${esc(e.week)}</span><span class="tt">${esc(L.title)}<small>${esc(L.blurb)}</small></span><span class="st ${done.has(e.key) ? "ok" : ""}">${done.has(e.key) ? ui().completed : ui().start}</span></a></li>`;
    });
    app.innerHTML = h + `</ol><footer class="foot">© ${new Date().getFullYear()} Hale Kırer Silva Lecuna · ${esc(ui().foot(C.code))} <a href="${C.back}">${ui().back}</a></footer>`;
    document.title = ui().homeTitle(C.title);
  }

  /* ---------- lesson ---------- */
  // A step is finished when: reading steps have been opened; every derivation step is revealed;
  // every exercise is correct or has its solution shown. Later steps stay locked until then.
  const exResolved = (L, s, i) => { const a = s.ans[i]; return !!a && (a.ok || (a.tried && a.n >= 2)); };
  function finished(L, s, k) {
    if (k === "derive") return s.rev >= L.derive.length;
    if (k === "exercises") return L.exercises.every((q, i) => exResolved(L, s, i));
    return !!(s.seen && s.seen[k]);
  }
  function lesson(i) {
    const L = lessonAt(i);
    if (!L) return home();
    const s = state(i), quick = store.get("mode", "full") === "quick";
    const steps = STEPS.filter(([k]) => !quick || QUICK.includes(k));
    if (!steps.some(([k]) => k === STEPS[s.step][0])) s.step = STEPS.findIndex(([k]) => k === "explore");
    const pos = steps.findIndex(([k]) => k === STEPS[s.step][0]);
    const n = C.lessons.length;
    const cur = steps[pos][0];
    (s.seen || (s.seen = {}))[cur] = true;
    s.onDone = () => lesson(i);
    const open = (j) => steps.slice(0, j).every(([k]) => finished(L, s, k));
    const curDone = finished(L, s, cur);
    app.innerHTML = `<nav class="crumb"><a href="#/">${ui().allLessons}</a> · ${ui().week} ${esc(L.week)}</nav>
      <h1 class="lt">${i}. ${esc(L.title)}</h1>
      <div class="bar"><div class="seg" role="group" aria-label="${ui().mode}">
        <button data-mode="full" aria-pressed="${!quick}">${ui().full}</button><button data-mode="quick" aria-pressed="${quick}">${ui().quick}</button></div>
        <span class="muted small">${quick ? ui().quickNote : esc(L.minutes || "")}</span></div>
      <ol class="steps">${steps.map(([k, t], j) => `<li><button data-step="${STEPS.findIndex(([kk]) => kk === k)}" aria-current="${j === pos}" ${open(j) ? "" : `disabled title="${ui().locked}"`}>${j + 1}. ${t}</button></li>`).join("")}</ol>
      <section id="body" class="body" tabindex="-1"></section>
      <div class="nav">
        <button class="btn" data-go="${pos > 0 ? "prev" : ""}" ${pos > 0 ? "" : "disabled"}>${ui().prev}</button>
        ${pos < steps.length - 1 ? `<button class="btn primary" data-go="next" ${curDone ? "" : "disabled"}>${ui().next(steps[pos + 1][1])}</button>` : (i < n ? `<a class="btn primary" href="#/lesson/${i + 1}">${ui().nextLesson}</a>` : `<a class="btn primary" href="#/">${ui().allLessons}</a>`)}
      </div>${curDone || pos === steps.length - 1 ? "" : `<p class="muted small lock-note">${ui().why[cur] || ""}</p>`}`;
    document.title = `${L.title} · ${C.code}`;
    app.querySelectorAll("[data-mode]").forEach((b) => (b.onclick = () => { store.set("mode", b.dataset.mode); lesson(i); }));
    app.querySelectorAll("[data-step]").forEach((b) => (b.onclick = () => { s.step = +b.dataset.step; lesson(i); }));
    app.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => {
      const t = steps[pos + (b.dataset.go === "next" ? 1 : -1)];
      if (t) { s.step = STEPS.findIndex(([k]) => k === t[0]); lesson(i); window.scrollTo(0, 0); }
    }));
    renderStep(L, s, app.querySelector("#body"));
  }

  function renderStep(L, s, el) {
    const k = STEPS[s.step][0];
    if (k === "concepts") el.innerHTML = `<div class="prose">${L.concepts}</div>`;
    if (k === "example") el.innerHTML = `<div class="prose">${L.example}</div>`;
    if (k === "summary") el.innerHTML = `<div class="prose"><ul class="sum">${L.summary.map((x) => `<li>${x}</li>`).join("")}</ul></div>`;
    if (k === "derive") {
      const d = L.derive, n = Math.min(s.rev, d.length);
      el.innerHTML = `<div class="prose"><ol class="rev">${d.slice(0, n).map((x) => `<li>${x}</li>`).join("")}</ol>
        ${n < d.length ? `<div class="row"><button class="btn primary" data-rev>${ui().nextStep(n + 1, d.length)}</button><button class="btn" data-all>${ui().showAll}</button></div>` : ""}</div>`;
      const b = el.querySelector("[data-rev]"), a = el.querySelector("[data-all]");
      const step = () => (s.rev >= d.length ? s.onDone() : renderStep(L, s, el));
      if (b) b.onclick = () => { s.rev++; step(); };
      if (a) a.onclick = () => { s.rev = d.length; step(); };
    }
    if (k === "explore") explore(L, s, el);
    if (k === "exercises") exercises(L, s, el);
  }

  function control(p, s) {
    const id = "c_" + p.k;
    if (p.type === "choice") return `<fieldset class="ctl"><legend>${p.label}</legend><div class="seg">${p.opts.map(([v, t]) => `<button data-k="${p.k}" data-v="${v}" aria-pressed="${s[p.k] === v}">${t}</button>`).join("")}</div></fieldset>`;
    if (p.type === "check") return `<label class="ctl chk"><input type="checkbox" data-k="${p.k}" ${s[p.k] ? "checked" : ""}> ${p.label}</label>`;
    return `<label class="ctl" for="${id}"><span>${p.label} <output id="o_${p.k}">${(p.show || ((v) => fmt(v, 2)))(s[p.k])}</output></span>
      <input id="${id}" type="range" min="${p.min}" max="${p.max}" step="${p.step}" value="${s[p.k]}" data-k="${p.k}"></label>`;
  }

  function explore(L, s, el) {
    const E = L.explore;
    const visible = (p) => !p.when || p.when(s);
    el.innerHTML = `<div class="ex"><div class="fig-wrap" id="fig"></div><aside class="side">
        <div class="ctls" id="ctls"></div>
        ${E.actions ? `<div class="row">${E.actions.map((a, j) => `<button class="btn" data-act="${j}">${a.label}</button>`).join("")}</div>` : ""}
        <div class="read" id="read" aria-live="polite"></div></aside></div>
      ${E.tasks ? `<div class="prose tasks"><h3>${ui().tryThis}</h3><ol>${E.tasks.map((t) => `<li>${t}</li>`).join("")}</ol></div>` : ""}`;
    const ctls = el.querySelector("#ctls");
    const drawCtls = () => {
      ctls.innerHTML = (E.params || []).filter(visible).map((p) => control(p, s)).join("");
      ctls.querySelectorAll("input[type=range]").forEach((r) => (r.oninput = () => {
        s[r.dataset.k] = +r.value; const p = E.params.find((q) => q.k === r.dataset.k);
        el.querySelector("#o_" + p.k).textContent = (p.show || ((v) => fmt(v, 2)))(s[p.k]); draw();
      }));
      ctls.querySelectorAll("button[data-k]").forEach((b) => (b.onclick = () => {
        const p = E.params.find((q) => q.k === b.dataset.k); s[p.k] = isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v; drawCtls(); draw();
      }));
      ctls.querySelectorAll("input[type=checkbox]").forEach((c) => (c.onchange = () => { s[c.dataset.k] = c.checked; drawCtls(); draw(); }));
    };
    const draw = () => { const v = E.view(s); el.querySelector("#fig").innerHTML = v.svg; el.querySelector("#read").innerHTML = v.read || ""; };
    el.querySelectorAll("[data-act]").forEach((b) => (b.onclick = () => { E.actions[+b.dataset.act].run(s); drawCtls(); draw(); }));
    drawCtls(); draw();
  }

  function parseNum(t) {
    let x = String(t).replace(/\s/g, "");
    // Turkish input: "1.250,5" or "1.250" (dot = thousands) and "12,5" (comma = decimals)
    if (lang === "tr" && (/,/.test(x) || /^-?\d{1,3}(\.\d{3})+$/.test(x))) x = x.replace(/\./g, "");
    const v = parseFloat(x.replace(",", ".").replace(/[^0-9.\-eE]/g, ""));
    return isNum(v) ? v : NaN;
  }
  function exercises(L, s, el) {
    const Q = L.exercises, A = s.ans;
    // Questions unlock one at a time: the next opens once this one is correct or its solution has been shown.
    const resolved = (i) => { const a = A[i]; return !!a && (a.ok || (a.tried && a.n >= 2)); };
    let open = 0; while (open < Q.length - 1 && resolved(open)) open++;
    el.innerHTML = `<div class="prose">${Q.map((q, i) => {
      if (i > open) return `<div class="q locked" aria-disabled="true"><p class="qt"><b>${i + 1}.</b> <span class="muted">${ui().unlock(open + 1)}</span></p></div>`;
      const a = A[i] || {};
      const body = q.type === "num"
        ? `<div class="row"><input class="num" inputmode="decimal" data-i="${i}" value="${a.raw != null ? esc(a.raw) : ""}" aria-label="${ui().answerTo(i + 1)}" placeholder="${ui().yourAnswer}">${q.unit ? `<span>${q.unit}</span>` : ""}<button class="btn" data-chk="${i}">${ui().check}</button></div>`
        : `<div class="opts">${q.o.map((o, j) => `<button class="opt ${a.tried && a.v === j ? (a.ok ? "right" : "wrong") : ""}" data-q="${i}" data-o="${j}">${o}</button>`).join("")}</div>`;
      const fb = !a.tried ? "" : a.ok ? `<p class="fb ok"><b>${ui().correct}</b> ${q.e}</p>` : a.n >= 2 ? `<p class="fb no"><b>${ui().solution}</b> ${q.e}</p>` : `<p class="fb no">${ui().notQuite} ${q.h || ui().tryAgain}</p>`;
      return `<div class="q"><p class="qt"><b>${i + 1}.</b> ${q.q}</p>${body}${fb}</div>`;
    }).join("")}
    <p class="muted small" id="qs"></p></div>`;
    const mark = (i, ok, v) => {
      const was = finished(L, s, "exercises");
      const a = A[i] || (A[i] = { n: 0 }); a.tried = true; a.ok = ok; a.v = v; if (!ok) a.n++; done();
      if (!was && finished(L, s, "exercises")) { s.onDone(); return; }
      exercises(L, s, el);
      if (resolved(i) && i + 1 < Q.length) { const nx = el.querySelectorAll(".q")[i + 1]; const f = nx && nx.querySelector("input.num, .opt"); if (f) f.focus({ preventScroll: true }); }
    };
    el.querySelectorAll(".opt").forEach((b) => (b.onclick = () => mark(+b.dataset.q, +b.dataset.o === Q[+b.dataset.q].a, +b.dataset.o)));
    el.querySelectorAll("input.num").forEach((inp) => {
      inp.oninput = () => ((A[+inp.dataset.i] || (A[+inp.dataset.i] = { n: 0 })).raw = inp.value);
      inp.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); el.querySelector(`[data-chk="${inp.dataset.i}"]`).click(); } };
    });
    el.querySelectorAll("[data-chk]").forEach((b) => (b.onclick = () => {
      const i = +b.dataset.chk, q = Q[i], v = parseNum((A[i] || {}).raw);
      const tol = q.tol != null ? q.tol : Math.max(0.011, Math.abs(q.a) * 0.011);
      mark(i, Math.abs(v - q.a) <= tol, v);
    }));
    const ok = Q.filter((q, i) => A[i] && A[i].ok).length;
    el.querySelector("#qs").textContent = ui().score(ok, Q.length) + (ok === Q.length ? ui().lessonDone : "");
    function done() { if (Q.every((q, i) => A[i] && A[i].ok)) { const d = new Set(store.get("done", [])); d.add(L.key); store.set("done", [...d]); } }
  }

  /* ---------- router ---------- */
  function route() {
    const m = location.hash.match(/^#\/lesson\/(\d+)/);
    if (m) lesson(+m[1]); else home();
    const b = document.getElementById("body"); if (b && m) b.focus({ preventScroll: true });
  }
  function start(course) {
    C = course; app = document.getElementById("app"); store = storeFor("hksl-sim:" + C.code);
    lang = UI[C.lang] ? C.lang : "en";
    STEPS = STEP_KEYS.map((k) => [k, UI[lang].steps[k]]);
    C.lessons.forEach((e) => { if (!LIB[e.key]) throw new Error("Missing lesson: " + e.key); LIB[e.key].key = e.key; });
    window.addEventListener("hashchange", () => { route(); window.scrollTo(0, 0); });
    route();
  }

  root.Sim = { LIB, plot, fmt, pct, tl, bisect, argmin, start, add: (k, L) => (LIB[k] = L) };
})(typeof window !== "undefined" ? window : globalThis);
