/* Lessons C: utility maximization, costs, pure competition (short and long run), monopoly, oligopoly, labor demand, wages, rent and interest */
(function () {
  const { plot, fmt, tl, pct, bisect, argmin } = Sim;
  const row = (k, v) => `<tr><td>${k}</td><td>${v}</td></tr>`;
  const tbl = (rows) => `<table>${rows.join("")}</table>`;

  /* ================= Utility maximization ================= */
  const MU_T = [12, 10, 8, 6, 4, 3, 2], MU_S = [30, 24, 20, 16, 12, 8, 4];
  const cum = (a, n) => a.slice(0, n).reduce((x, y) => x + y, 0);
  function bestBundle(pt, ps, I) {
    let best = { t: 0, s: 0, u: 0, cost: 0 };
    for (let t = 0; t <= 7; t++) for (let s = 0; s <= 7; s++) {
      const cost = t * pt + s * ps, u = cum(MU_T, t) + cum(MU_S, s);
      if (cost <= I + 1e-9 && (u > best.u || (u === best.u && cost < best.cost))) best = { t, s, u, cost };
    }
    return best;
  }
  Sim.add("utility", {
    title: "Consumer behavior and utility maximization",
    blurb: "The utility-maximizing rule: equalize marginal utility per lira.",
    minutes: "Full lesson: about 30 minutes",
    concepts: `
      <p><b>Utility</b> is the satisfaction a consumer gets from a good. <b>Total utility</b> (TU) is the satisfaction from all units consumed; <b>marginal utility</b> (MU) is the extra satisfaction from one more unit.</p>
      <p><b>Law of diminishing marginal utility:</b> as a consumer gets more of a good, the MU of additional units falls.</p>
      <p>A consumer with a fixed budget maximizes total utility when the last lira spent on each good yields the same marginal utility:</p>
      <div class="math">MU<sub>A</sub> / P<sub>A</sub> = MU<sub>B</sub> / P<sub>B</sub> &nbsp; and the budget is fully spent</div>
      <p>If MU<sub>A</sub>/P<sub>A</sub> &gt; MU<sub>B</sub>/P<sub>B</sub>, shifting a lira from B to A raises total utility. Repeating this reasoning at different prices of A traces out the <b>demand curve</b> for A; the <b>income effect</b> and <b>substitution effect</b> explain why it slopes down.</p>`,
    example: `
      <p>Ayşe has <b>220 TL</b> to spend on tea (20 TL a glass) and <i>simit</i> (40 TL each). Her marginal utilities (utils):</p>
      <table class="t"><tr><th>Unit</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th></tr>
      <tr><td>MU tea</td>${MU_T.map((x) => `<td>${x}</td>`).join("")}</tr><tr><td>MU tea / 20</td>${MU_T.map((x) => `<td>${fmt(x / 20, 2)}</td>`).join("")}</tr>
      <tr><td>MU simit</td>${MU_S.map((x) => `<td>${x}</td>`).join("")}</tr><tr><td>MU simit / 40</td>${MU_S.map((x) => `<td>${fmt(x / 40, 2)}</td>`).join("")}</tr></table>
      <p>She buys the unit with the highest MU per lira each time: simit 1 (0.75), then tea 1 and simit 2 (0.60), tea 2 and simit 3 (0.50), tea 3 and simit 4 (0.40). That costs 3 × 20 + 4 × 40 = 220 TL, the whole budget.</p>
      <p>At the optimum, <b>3 teas and 4 simits</b>: MU<sub>tea</sub>/P = 8/20 = 0.40 = 16/40 = MU<sub>simit</sub>/P. Total utility = 30 + 90 = <b>120 utils</b>.</p>`,
    explore: {
      params: [
        { k: "pt", label: "Price of tea", min: 10, max: 40, step: 5, val: 20, show: (v) => v + " TL" },
        { k: "ps", label: "Price of simit", min: 20, max: 80, step: 5, val: 40, show: (v) => v + " TL" },
        { k: "I", label: "Budget", min: 60, max: 400, step: 20, val: 220, show: (v) => v + " TL" },
      ],
      view(s) {
        const b = bestBundle(s.pt, s.ps, s.I);
        const p = plot({ xmin: 0.4, xmax: 7.6, ymax: Math.max(1.6, (MU_S[0] / s.ps) * 1.15, (MU_T[0] / s.pt) * 1.15), xlab: "Unit", ylab: "Marginal utility per lira", xstep: 1, h: 300 });
        for (let i = 1; i <= 7; i++) {
          p.rect(i - 0.36, 0, i - 0.02, MU_T[i - 1] / s.pt, i <= b.t ? "a1" : "a5");
          p.rect(i + 0.02, 0, i + 0.36, MU_S[i - 1] / s.ps, i <= b.s ? "a2" : "a5");
        }
        const dem = []; for (let pt = 10; pt <= 40; pt += 5) dem.push([bestBundle(pt, s.ps, s.I).t, pt]);
        const d = plot({ xmax: 7.5, ymax: 45, xlab: "Glasses of tea", ylab: "Price of tea (TL)", xstep: 1, h: 230 });
        d.path(dem, "k1"); dem.forEach(([q, pr]) => d.dot(q, pr, "")); d.dot(b.t, s.pt, "now", "dt2");
        const lastT = b.t ? MU_T[b.t - 1] / s.pt : NaN, lastS = b.s ? MU_S[b.s - 1] / s.ps : NaN;
        return {
          svg: p.svg("Marginal utility per lira of each unit", [["k1", "tea (blue = bought)"], ["k2", "simit (orange = bought)"]]) + d.svg("Ayşe's demand for tea", [["k1", "demand for tea"]]),
          read: tbl([row("Tea", b.t + " glasses"), row("Simit", b.s), row("Spending", tl(b.cost, 0) + " of " + tl(s.I, 0)), row("Total utility", b.u + " utils"), row("Last tea: MU/P", fmt(lastT, 3)), row("Last simit: MU/P", fmt(lastS, 3))]) + `<p class="note">The best bundle is found by checking every affordable combination. With whole units the MU/P ratios are only approximately equal.</p>`,
        };
      },
      tasks: ["Raise the price of tea from 20 to 30 TL. How many glasses does Ayşe buy now? Find the point on her demand curve.", "Double the budget. Do both goods rise? Is tea a normal good for Ayşe?", "Lower the price of simit. What happens to tea consumption? Explain with substitution and income effects."],
    },
    derive: [
      "The consumer chooses quantities x<sub>A</sub>, x<sub>B</sub> to maximize TU(x<sub>A</sub>) + TU(x<sub>B</sub>) subject to P<sub>A</sub>x<sub>A</sub> + P<sub>B</sub>x<sub>B</sub> = I.",
      "One extra lira spent on A buys 1/P<sub>A</sub> units and adds MU<sub>A</sub>/P<sub>A</sub> utils; spent on B it adds MU<sub>B</sub>/P<sub>B</sub>.",
      "If the ratios differ, moving a lira toward the good with the higher ratio raises total utility at no extra cost.",
      "No such improvement is possible only when <span class='math'>MU<sub>A</sub>/P<sub>A</sub> = MU<sub>B</sub>/P<sub>B</sub></span> with all income spent.",
      "If P<sub>A</sub> rises, MU<sub>A</sub>/P<sub>A</sub> falls for every unit; restoring equality requires buying fewer units of A (raising its MU). Hence the demand curve slopes down.",
    ],
    exercises: [
      { type: "num", q: "In the example (tea 20 TL, simit 40 TL, budget 220 TL), how many simits does Ayşe buy?", a: 4, e: "3 teas and 4 simits equalize MU/P at 0.40 and spend 220 TL." },
      { type: "num", q: "What is her total utility at the optimum?", a: 120, unit: "utils", e: "Tea: 12 + 10 + 8 = 30; simit: 30 + 24 + 20 + 16 = 90; total 120." },
      { type: "mc", q: "MU<sub>A</sub>/P<sub>A</sub> = 0.6 and MU<sub>B</sub>/P<sub>B</sub> = 0.3. To raise utility the consumer should…", o: ["buy more B and less A", "buy more A and less B", "keep the same bundle", "spend less"], a: 1, e: "The last lira spent on A yields twice as much utility." },
      { type: "mc", q: "The law of diminishing marginal utility says that…", o: ["total utility falls as consumption rises", "each additional unit adds less utility than the previous one", "marginal utility is always negative", "prices fall as quantity rises"], a: 1, e: "Total utility usually still rises, but by smaller amounts." },
    ],
    summary: ["Marginal utility declines as consumption rises.", "Utility is maximized when MU/P is equal across goods and the budget is spent.", "A higher price lowers MU/P, so the consumer buys less: demand slopes down.", "Income and substitution effects explain the downward slope."],
  });

  /* ================= Costs ================= */
  const VC = (q, w = 1) => w * (20 * q - 2 * q * q + 0.1 * q ** 3);
  const MCf = (q, w = 1) => w * (20 - 4 * q + 0.3 * q * q);
  const AVC = (q, w = 1) => w * (20 - 2 * q + 0.1 * q * q);
  Sim.add("costs", {
    title: "Businesses and the costs of production",
    blurb: "Economic costs, diminishing returns, and the family of short-run cost curves.",
    minutes: "Full lesson: about 30 minutes",
    concepts: `
      <p><b>Economic costs</b> include both <b>explicit</b> costs (payments to outsiders) and <b>implicit</b> costs (the opportunity cost of the owner's own resources, including a <b>normal profit</b>). Economic profit = total revenue − economic costs.</p>
      <p>In the <b>short run</b> some inputs (the plant) are fixed. Adding workers to a fixed plant eventually brings <b>diminishing marginal returns</b>: the marginal product of labor falls.</p>
      <ul><li>TFC is constant; TVC rises with output; TC = TFC + TVC.</li>
      <li>AFC = TFC/Q (always falling), AVC = TVC/Q, ATC = TC/Q = AFC + AVC.</li>
      <li>MC = ΔTC/ΔQ. When MP rises, MC falls; when MP falls (diminishing returns), MC rises.</li>
      <li><b>MC cuts AVC and ATC at their minimum points.</b></li></ul>
      <p>In the <b>long run</b> all inputs are variable; the long-run ATC curve reflects <b>economies</b> and <b>diseconomies of scale</b>.</p>`,
    example: `
      <p>A small textile workshop has fixed costs of <b>100</b> (thousand TL per month) and variable cost TVC = 20Q − 2Q² + 0.1Q³ (Q in hundreds of shirts).</p>
      <table class="t"><tr><th>Q</th><th>TVC</th><th>TC</th><th>AFC</th><th>AVC</th><th>ATC</th><th>MC</th></tr>
      ${[2, 5, 10, 15, 20].map((q) => `<tr><td>${q}</td><td>${fmt(VC(q), 1)}</td><td>${fmt(100 + VC(q), 1)}</td><td>${fmt(100 / q, 2)}</td><td>${fmt(AVC(q), 2)}</td><td>${fmt((100 + VC(q)) / q, 2)}</td><td>${fmt(MCf(q), 2)}</td></tr>`).join("")}</table>
      <p>At Q = 10, AVC reaches its minimum (10) and MC = 10 as well: MC passes through the bottom of AVC.</p>`,
    explore: {
      params: [
        { k: "v", label: "View", type: "choice", opts: [["cost", "Cost curves"], ["prod", "Product curves"]], val: "cost" },
        { k: "fc", label: "Fixed cost", min: 0, max: 300, step: 10, val: 100, when: (s) => s.v === "cost" },
        { k: "w", label: "Input price index", min: 0.5, max: 2, step: 0.1, val: 1, when: (s) => s.v === "cost" },
        { k: "q", label: "Output Q", min: 1, max: 20, step: 0.5, val: 10, when: (s) => s.v === "cost" },
        { k: "L", label: "Workers L", min: 1, max: 20, step: 1, val: 10, when: (s) => s.v === "prod" },
      ],
      view(s) {
        if (s.v === "prod") {
          const TP = (L) => 3 * L * L - 0.1 * L ** 3, MP = (L) => 6 * L - 0.3 * L * L, AP = (L) => 3 * L - 0.1 * L * L;
          const a = plot({ xmax: 22, ymax: 450, xlab: "Workers", ylab: "Total product", h: 250 });
          a.curve(TP, 0, 22, "k3").dot(s.L, TP(s.L), "").guide(s.L, TP(s.L));
          const b = plot({ xmax: 22, ymax: 35, ymin: -5, xlab: "Workers", ylab: "Units per worker", h: 250 });
          b.curve(MP, 0, 22, "k2").curve(AP, 0, 22, "k1").dot(s.L, MP(s.L), "MP").dot(s.L, AP(s.L), "AP");
          const stage = s.L < 15 ? "Increasing average product (MP &gt; AP)" : s.L <= 20 ? "Diminishing returns with positive MP" : "Negative marginal product";
          return { svg: a.svg("Total product", [["k3", "TP"]]) + b.svg("Marginal and average product", [["k2", "MP"], ["k1", "AP"]]), read: tbl([row("Total product", fmt(TP(s.L), 1)), row("Marginal product", fmt(MP(s.L), 2)), row("Average product", fmt(AP(s.L), 2))]) + `<p class="note">${stage}. MP peaks at 10 workers (diminishing returns start), and MP crosses AP at AP's maximum (15 workers).</p>` };
        }
        const ATC = (q) => AVC(q, s.w) + s.fc / q, MC = (q) => MCf(q, s.w), AV = (q) => AVC(q, s.w);
        const p = plot({ xmax: 20, ymax: 60, xlab: "Output Q", ylab: "Cost per unit" });
        p.curve(MC, 0.2, 20, "k2").curve(AV, 0.2, 20, "k1").curve(ATC, 0.5, 20, "k3").curve((q) => s.fc / q, 0.5, 20, "k6");
        const qa = argmin(AV, 1, 20), qt = argmin(ATC, 1, 20);
        p.dot(qa, AV(qa), "min AVC").dot(qt, ATC(qt), "min ATC").vline(s.q, "k4");
        return {
          svg: p.svg("Short-run cost curves", [["k2", "MC"], ["k1", "AVC"], ["k3", "ATC"], ["k6", "AFC"]]),
          read: tbl([row("TFC", fmt(s.fc, 1)), row("TVC", fmt(VC(s.q, s.w), 1)), row("TC", fmt(s.fc + VC(s.q, s.w), 1)), row("AFC", fmt(s.fc / s.q, 2)), row("AVC", fmt(AV(s.q), 2)), row("ATC", fmt(ATC(s.q), 2)), row("MC", fmt(MC(s.q), 2)), row("Minimum AVC", `${fmt(AV(qa), 2)} at Q = ${fmt(qa, 1)}`), row("Minimum ATC", `${fmt(ATC(qt), 2)} at Q = ${fmt(qt, 1)}`)]),
        };
      },
      tasks: ["Raise fixed cost from 100 to 250. Which curves move? Does MC change?", "Raise the input price index to 1.5 (for example, higher wages). Which curves shift now?", "Switch to product curves. At how many workers do diminishing marginal returns begin? Connect this to the minimum of MC."],
    },
    derive: [
      "TC(Q) = TFC + TVC(Q), so MC = dTC/dQ = dTVC/dQ: fixed cost never affects MC.",
      "With one variable input, TVC = w · L and ΔQ = MP · ΔL, so <span class='math'>MC = w · ΔL/ΔQ = w / MP</span> When MP falls (diminishing returns), MC rises.",
      "Similarly AVC = w · L/Q = w / AP: AVC is lowest where AP is highest.",
      "If MC &lt; AVC, producing one more unit pulls the average down; if MC &gt; AVC, it pulls the average up. Hence MC crosses AVC (and ATC) at their minimum points.",
      "For TVC = 20Q − 2Q² + 0.1Q³: AVC = 20 − 2Q + 0.1Q², minimized at Q = 10 where AVC = MC = 10.",
    ],
    exercises: [
      { type: "num", q: "In the example (TFC = 100), what is AFC at Q = 20?", a: 5, e: "AFC = 100/20 = 5." },
      { type: "num", q: "What is the total cost at Q = 10?", a: 200, e: "TVC = 200 − 200 + 100 = 100; TC = 100 + 100 = 200." },
      { type: "num", q: "What is the minimum average variable cost?", a: 10, e: "At Q = 10: AVC = 20 − 20 + 10 = 10." },
      { type: "mc", q: "Why does the MC curve eventually slope upward?", o: ["Because fixed costs rise", "Because of diminishing marginal returns to the variable input", "Because of economies of scale", "Because prices rise"], a: 1, e: "MC = w/MP; when MP falls, each extra unit needs more labor." },
    ],
    summary: ["Economic costs include implicit costs and a normal profit.", "Short-run diminishing returns make MC rise: MC = w/MP.", "ATC = AFC + AVC; AFC always falls.", "MC crosses AVC and ATC at their minimum points."],
  });

  /* ================= Pure competition: short run ================= */
  const qStar = (P) => (P < 10 ? 0 : (4 + Math.sqrt(Math.max(0, 16 - 1.2 * (20 - P)))) / 0.6);
  Sim.add("pcsr", {
    title: "Pure competition in the short run",
    blurb: "Price takers, the MR = MC rule, shutdown, and the firm's supply curve.",
    minutes: "Full lesson: about 30 minutes",
    concepts: `
      <p>In <b>pure competition</b> there are very many firms selling a standardized product, with free entry and exit. Each firm is a <b>price taker</b>: its demand curve is horizontal at the market price, so <b>P = MR = AR</b>.</p>
      <ul><li><b>Profit-maximizing rule:</b> produce where MR = MC (here P = MC), on the rising part of MC.</li>
      <li>If P &gt; ATC the firm earns an economic profit; if AVC &lt; P &lt; ATC it makes a loss but <b>keeps producing</b>, because revenue covers all variable costs and part of the fixed costs.</li>
      <li>If P &lt; minimum AVC the firm <b>shuts down</b> and loses only its fixed cost.</li>
      <li>The firm's <b>short-run supply curve</b> is the part of its MC curve above minimum AVC.</li></ul>`,
    example: `
      <p>The workshop from the cost lesson (TFC = 100, TVC = 20Q − 2Q² + 0.1Q³) sells at a market price of <b>27.5</b> per unit.</p>
      <ul><li>Set P = MC: 27.5 = 20 − 4Q + 0.3Q² ⟹ 0.3Q² − 4Q − 7.5 = 0 ⟹ <b>Q = 15</b>.</li>
      <li>TR = 27.5 × 15 = 412.5; TVC = 300 − 450 + 337.5 = 187.5; TC = 287.5.</li>
      <li>Economic profit = 412.5 − 287.5 = <b>125</b>.</li></ul>
      <p>If the price fell to 15, the firm would produce where 15 = MC (Q ≈ 11.9), make a loss, but still cover its variable cost. Below 10 (minimum AVC) it would shut down.</p>`,
    explore: {
      params: [
        { k: "P", label: "Market price", min: 4, max: 45, step: 0.5, val: 27.5 },
        { k: "fc", label: "Fixed cost", min: 0, max: 300, step: 10, val: 100 },
      ],
      view(s) {
        const ATC = (q) => AVC(q) + s.fc / q, q = qStar(s.P), tc = s.fc + VC(q), prof = s.P * q - tc;
        const qt = argmin(ATC, 1, 25), be = ATC(qt);
        const p = plot({ xmax: 22, ymax: 60, xlab: "Output Q", ylab: "TL per unit" });
        if (q > 0) p.rect(0, ATC(q), q, s.P, prof >= 0 ? "a4" : "a3");
        p.curve(MCf, 0.2, 22, "k2").curve(AVC, 0.2, 22, "k1").curve(ATC, 0.5, 22, "k3").hline(s.P, "k4", "P = MR");
        p.curve(MCf, 10, 22, "k2w");
        if (q > 0) p.dot(q, s.P, "MR = MC").guide(q, s.P);
        p.dot(10, 10, "shutdown", "dt2").dot(qt, be, "break-even", "dt2");
        const status = s.P < 10 ? "Shut down: price below minimum AVC. Loss = fixed cost." : prof >= 0 ? "Economic profit." : "Loss, but price covers AVC: keep producing in the short run.";
        return {
          svg: p.svg("Competitive firm in the short run", [["k2", "MC"], ["k2w", "short-run supply"], ["k1", "AVC"], ["k3", "ATC"]]),
          read: tbl([row("Output", fmt(q, 2)), row("Total revenue", fmt(s.P * q, 1)), row("Total cost", fmt(q > 0 ? tc : s.fc, 1)), row("Economic profit", fmt(q > 0 ? prof : -s.fc, 1)), row("Shutdown price (min AVC)", "10"), row("Break-even price (min ATC)", fmt(be, 2))]) + `<p class="note">${status}</p>`,
        };
      },
      tasks: ["Lower the price from 40 to 5 and watch output. At which price does the firm stop producing?", "Find a price at which the firm makes a loss but still produces. Why is producing better than shutting down there?", "Raise fixed cost. Does the profit-maximizing output change? Does the shutdown price change?"],
    },
    derive: [
      "Profit π(Q) = P·Q − TFC − TVC(Q). The first-order condition is dπ/dQ = P − MC(Q) = 0 ⟹ <b>P = MC</b>.",
      "The second-order condition requires MC to be rising, so we take the larger root.",
      "With MC = 20 − 4Q + 0.3Q²: <span class='math'>Q*(P) = [4 + √(16 − 1.2(20 − P))] / 0.6</span>",
      "Producing gives π = (P − AVC)Q − TFC; shutting down gives −TFC. Produce if P ≥ AVC at Q*, that is if P ≥ minimum AVC = 10.",
      "So the firm's supply curve is Q*(P) for P ≥ 10 and zero below: the rising MC above minimum AVC.",
    ],
    exercises: [
      { type: "num", q: "At a price of 27.5, how much does the firm produce?", a: 15, e: "0.3Q² − 4Q − 7.5 = 0 ⟹ Q = 15." },
      { type: "num", q: "What is its economic profit at that price (TFC = 100)?", a: 125, e: "TR = 412.5; TC = 100 + 187.5 = 287.5; profit = 125." },
      { type: "num", q: "Below which price does the firm shut down?", a: 10, unit: "TL", e: "The minimum of AVC is 10, at Q = 10." },
      { type: "mc", q: "Price is above AVC but below ATC. In the short run the firm should…", o: ["shut down immediately", "produce where P = MC and accept a loss smaller than its fixed cost", "raise its price", "produce where ATC is lowest"], a: 1, e: "Revenue covers all variable costs and part of the fixed costs." },
    ],
    summary: ["A competitive firm is a price taker: P = MR.", "Produce where P = MC on the rising part of MC.", "Shut down if P &lt; minimum AVC; otherwise produce even with a loss.", "Short-run supply = MC above minimum AVC."],
  });

  /* ================= Pure competition: long run ================= */
  const minATC = (fc) => { const q = argmin((x) => AVC(x) + fc / x, 1, 30); return { q, p: AVC(q) + fc / q }; };
  function marketP(D, n) { return bisect((P) => D - 20 * P - n * qStar(P), 0, D / 20); }
  Sim.add("pclr", {
    title: "Pure competition in the long run",
    blurb: "Entry and exit push price to minimum average total cost.",
    minutes: "Full lesson: about 25 minutes",
    concepts: `
      <p>In the long run firms can <b>enter</b> or <b>leave</b> the industry, and every firm can adjust its plant.</p>
      <ul><li>If firms earn <b>economic profits</b>, new firms enter; market supply rises and the price falls.</li>
      <li>If firms make <b>losses</b>, some exit; supply falls and the price rises.</li>
      <li>Entry and exit stop when <b>P = minimum ATC</b>: economic profit is zero (firms still earn a normal profit).</li></ul>
      <div class="box">The long-run equilibrium is <b>productively efficient</b> (P = minimum ATC: goods are produced at the lowest cost) and <b>allocatively efficient</b> (P = MC: the value of the last unit to buyers equals its cost).</div>
      <p>In a <b>constant-cost industry</b> the long-run supply curve is horizontal at minimum ATC; in an <b>increasing-cost industry</b> it slopes up because entry bids up input prices.</p>`,
    example: `
      <p>Each firm has the cost curves from the previous lessons (TFC = 100), so minimum ATC ≈ <b>18.59</b> at q ≈ 12.97. Market demand is Q<sub>d</sub> = 1,000 − 20P.</p>
      <ul><li>With 30 firms, the market clears where 1,000 − 20P = 30 q(P): P = 27.5, each firm produces 15 and earns a profit of 125, so new firms enter.</li>
      <li>Entry continues until P = 18.59. Then Q<sub>d</sub> = 1,000 − 371.8 = 628.2, and the number of firms is 628.2 / 12.97 ≈ <b>48</b>.</li></ul>`,
    explore: {
      params: [
        { k: "D", label: "Market demand (Q at P = 0)", min: 600, max: 1600, step: 50, val: 1000 },
        { k: "n", label: "Number of firms", min: 5, max: 120, step: 1, val: 30 },
      ],
      init(s) { s.years = 0; },
      actions: [
        { label: "Next year: entry or exit →", run(s) { const P = marketP(s.D, s.n), q = qStar(P), pr = q > 0 ? P * q - 100 - VC(q) : -100; const step = Math.max(1, Math.min(10, Math.round(Math.abs(pr) / 12))); if (pr > 1) s.n = Math.min(120, s.n + step); else if (pr < -1) s.n = Math.max(5, s.n - step); s.years++; } },
        { label: "Reset", run(s) { s.n = 30; s.years = 0; } },
      ],
      view(s) {
        const P = marketP(s.D, s.n), q = qStar(P), pr = q > 0 ? P * q - 100 - VC(q) : -100, lr = minATC(100), nStar = (s.D - 20 * lr.p) / lr.q;
        const m = plot({ xmax: 1400, ymax: 60, xlab: "Market quantity", ylab: "Price", w: 420, h: 330 });
        const sup = []; for (let pp = 10; pp <= 60; pp += 0.5) sup.push([s.n * qStar(pp), pp]);
        m.curve((Q) => (s.D - Q) / 20, 0, 1400, "k1").path(sup, "k2").hline(lr.p, "k4", "LR supply").dot(s.D - 20 * P, P, "");
        const f = plot({ xmax: 22, ymax: 60, xlab: "Firm output q", ylab: "TL per unit", w: 420, h: 330 });
        if (q > 0) f.rect(0, AVC(q) + 100 / q, q, P, pr >= 0 ? "a4" : "a3");
        f.curve(MCf, 0.2, 22, "k2").curve((x) => AVC(x) + 100 / x, 0.5, 22, "k3").hline(P, "k4", "P").dot(q, P, "");
        return {
          svg: `<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px">${m.svg("Market", [["k1", "Demand"], ["k2", "SR supply"]])}${f.svg("Typical firm", [["k2", "MC"], ["k3", "ATC"]])}</div>`,
          read: tbl([row("Year", s.years), row("Number of firms", s.n), row("Market price", tl(P)), row("Output per firm", fmt(q, 2)), row("Profit per firm", fmt(pr, 1)), row("Long-run price (min ATC)", tl(lr.p)), row("Long-run number of firms", fmt(nStar, 1))]) +
            `<p class="note">${Math.abs(pr) < 3 ? "Close to long-run equilibrium: zero economic profit, no more entry or exit." : pr > 0 ? "Profits attract new firms. Press <b>Next year</b>." : "Losses push firms out. Press <b>Next year</b>."}</p>`,
        };
      },
      tasks: ["Press <b>Next year</b> repeatedly. Where does the price settle? Compare it with minimum ATC.", "Once in equilibrium, raise demand to 1,400. What happens to price and profit in the short run? Then let the years pass.", "Is the long-run price affected by the size of demand in this constant-cost industry?"],
    },
    derive: [
      "Each firm supplies q(P) (its MC above min AVC). With n identical firms, market supply is n · q(P).",
      "Short-run equilibrium: D(P) = n · q(P) for a given n.",
      "Profit per firm is (P − ATC(q)) · q. If positive, n rises; if negative, n falls.",
      "Entry and exit stop when profit is zero: P = ATC(q). Since the firm also sets P = MC(q), the price must equal ATC where MC = ATC, which is <span class='math'>P<sub>LR</sub> = minimum ATC</span>",
      "The number of firms then adjusts to demand: n* = D(P<sub>LR</sub>) / q*, where q* is output at minimum ATC.",
    ],
    exercises: [
      { type: "mc", q: "In long-run competitive equilibrium…", o: ["P &gt; ATC and firms earn economic profits", "P = minimum ATC and economic profit is zero", "P &lt; AVC", "firms produce where ATC is rising steeply"], a: 1, e: "Entry and exit remove economic profits and losses." },
      { type: "num", q: "In a constant-cost industry, the minimum ATC of each firm is 25 TL. What is the long-run equilibrium price?", a: 25, unit: "TL", e: "Long-run supply is horizontal at minimum ATC." },
      { type: "num", q: "At the long-run price, buyers demand 5,000 units and each firm produces 50. How many firms are there?", a: 100, e: "5,000 / 50 = 100 firms." },
      { type: "mc", q: "Demand rises permanently in a constant-cost industry. In the long run…", o: ["the price stays higher", "the price returns to minimum ATC with more firms", "the number of firms falls", "firms keep earning profits"], a: 1, e: "Profits attract entry until the price returns to minimum ATC." },
    ],
    summary: ["Profits attract entry; losses cause exit.", "Long-run equilibrium: P = MC = minimum ATC, zero economic profit.", "This outcome is both productively and allocatively efficient.", "Constant-cost industries have a horizontal long-run supply curve."],
  });

  /* ================= Monopoly ================= */
  Sim.add("monopoly", {
    title: "Pure monopoly",
    blurb: "Marginal revenue, the monopoly price, and the deadweight loss of market power.",
    minutes: "Full lesson: about 30 minutes",
    concepts: `
      <p>A <b>pure monopoly</b> is a single seller of a product with no close substitutes, protected by <b>barriers to entry</b>: economies of scale (natural monopoly), legal barriers (patents, licenses), ownership of essential resources, or strategic pricing.</p>
      <ul><li>The monopolist faces the downward-sloping <b>market demand</b> curve, so to sell more it must lower the price on all units: <b>MR &lt; P</b>.</li>
      <li>It maximizes profit where <b>MR = MC</b>, then charges the highest price buyers will pay for that quantity (read from the demand curve).</li>
      <li>Compared with competition, output is lower, price is higher, and there is a <b>deadweight loss</b>. A monopolist never operates where demand is inelastic.</li>
      <li>Regulators may impose <b>socially optimal pricing</b> (P = MC) or <b>fair-return pricing</b> (P = ATC) on natural monopolies.</li></ul>`,
    example: `
      <p>Demand: P = 100 − Q. Marginal cost is constant at 20 (no fixed cost).</p>
      <ul><li>TR = 100Q − Q² ⟹ MR = 100 − 2Q.</li>
      <li>MR = MC: 100 − 2Q = 20 ⟹ <b>Q<sub>m</sub> = 40</b>, P<sub>m</sub> = 100 − 40 = <b>60</b>.</li>
      <li>Profit = (60 − 20) × 40 = <b>1,600</b>.</li>
      <li>A competitive industry would produce where P = MC: Q<sub>c</sub> = 80, P<sub>c</sub> = 20.</li>
      <li>Deadweight loss = ½ × (60 − 20) × (80 − 40) = <b>800</b>.</li></ul>`,
    explore: {
      params: [
        { k: "a", label: "Demand intercept", min: 60, max: 160, step: 5, val: 100 },
        { k: "c", label: "Marginal cost at Q = 0", min: 0, max: 60, step: 2, val: 20 },
        { k: "d", label: "Slope of MC", min: 0, max: 1, step: 0.1, val: 0 },
      ],
      view(s) {
        const D = (q) => s.a - q, MR = (q) => s.a - 2 * q, MC = (q) => s.c + s.d * q;
        const qm = Math.max(0, (s.a - s.c) / (2 + s.d)), pm = D(qm), qc = Math.max(0, (s.a - s.c) / (1 + s.d)), pc = D(qc);
        const tc = s.c * qm + (s.d * qm * qm) / 2, prof = pm * qm - tc, ac = qm > 0 ? tc / qm : s.c;
        const dwl = 0.5 * (pm - MC(qm)) * (qc - qm), eps = qm > 0 ? -pm / qm : -Infinity;
        const p = plot({ xmax: 160, ymax: 170, xlab: "Quantity", ylab: "TL" });
        p.area([[0, s.a], [qm, pm], [0, pm]], "a1").rect(0, ac, qm, pm, "a4").area([[qm, pm], [qc, pc], [qm, MC(qm)]], "a3");
        p.curve(D, 0, 160, "k1").curve(MR, 0, 160, "k1d").curve(MC, 0, 160, "k2");
        p.dot(qm, pm, "monopoly").dot(qm, MR(qm), "MR = MC", "dt2").dot(qc, pc, "competitive", "dt2").guide(qm, pm);
        return {
          svg: p.svg("Monopoly", [["k1", "Demand"], ["k1d", "MR"], ["k2", "MC"]]),
          read: tbl([row("Monopoly output", fmt(qm, 1)), row("Monopoly price", tl(pm)), row("Profit", fmt(prof, 1)), row("Competitive output and price", `${fmt(qc, 1)} at ${tl(pc)}`), row("Deadweight loss", fmt(dwl, 1)), row("Price elasticity at the monopoly point", fmt(eps, 2)), row("Markup (P − MC)/P", pct((pm - MC(qm)) / pm))]) +
            `<p class="note"><span class="sw1" style="background:var(--a1)"></span>CS <span class="sw1" style="background:var(--a4)"></span>profit <span class="sw1" style="background:var(--a3)"></span>DWL. The elasticity is always ≤ −1 at the monopoly point: the monopolist stays on the elastic part of demand.</p>`,
        };
      },
      tasks: ["Raise marginal cost. Does the monopoly price rise by the full amount of the cost increase?", "Set MC to zero. Where does the monopolist produce? What is the elasticity there?", "Make MC upward sloping. How do the monopoly and competitive outcomes change?"],
    },
    derive: [
      "Total revenue TR = P(Q)·Q. For P = a − bQ: TR = aQ − bQ², so <span class='math'>MR = a − 2bQ</span> MR has the same intercept as demand and twice the slope.",
      "Profit is maximized where MR = MC: a − 2bQ = c + dQ ⟹ Q<sub>m</sub> = (a − c)/(2b + d).",
      "The price comes from the demand curve: P<sub>m</sub> = a − bQ<sub>m</sub> &gt; MC(Q<sub>m</sub>).",
      "Under competition P = MC: Q<sub>c</sub> = (a − c)/(b + d) &gt; Q<sub>m</sub>. The units between Q<sub>m</sub> and Q<sub>c</sub> are worth more to buyers than they cost, so their loss is the deadweight loss.",
      "Since MR = P(1 + 1/ε) and MC &gt; 0, MR &gt; 0 requires |ε| &gt; 1: a monopolist operates only where demand is elastic.",
    ],
    exercises: [
      { type: "num", q: "Demand P = 120 − Q, constant MC = 20. What is the monopoly output?", a: 50, e: "MR = 120 − 2Q = 20 ⟹ Q = 50." },
      { type: "num", q: "In the same market, what is the monopoly price?", a: 70, unit: "TL", e: "P = 120 − 50 = 70." },
      { type: "num", q: "What is the deadweight loss?", a: 1250, e: "Q<sub>c</sub> = 100; DWL = ½ × (70 − 20) × (100 − 50) = 1,250." },
      { type: "mc", q: "A natural monopoly arises mainly because of…", o: ["patents", "economies of scale over the whole range of market demand", "government ownership", "inelastic demand"], a: 1, e: "One firm can supply the market at a lower ATC than two or more firms." },
    ],
    summary: ["Monopoly rests on barriers to entry.", "MR lies below demand; the monopolist sets MR = MC and charges the demand price.", "Lower output and higher price than competition, with a deadweight loss.", "A monopolist always operates on the elastic part of demand."],
  });

  /* ================= Oligopoly and game theory ================= */
  function game(s) {
    const pay = { HH: [s.R, s.R], HL: [s.S, s.T], LH: [s.T, s.S], LL: [s.P, s.P] };
    const brA = { H: s.R >= s.T ? ["H"] : ["L"], L: s.S >= s.P ? ["H"] : ["L"] };
    if (s.R === s.T) brA.H = ["H", "L"]; if (s.S === s.P) brA.L = ["H", "L"];
    const nash = ["HH", "HL", "LH", "LL"].filter((c) => brA[c[1]].includes(c[0]) && brA[c[0]].includes(c[1]));
    const dom = brA.H.length === 1 && brA.L.length === 1 && brA.H[0] === brA.L[0] ? brA.H[0] : null;
    return { pay, brA, nash, dom, pd: s.T > s.R && s.R > s.P && s.P > s.S };
  }
  Sim.add("oligopoly", {
    title: "Monopolistic competition and oligopoly",
    blurb: "Differentiated products, strategic pricing and the prisoner's dilemma.",
    minutes: "Full lesson: about 30 minutes",
    concepts: `
      <p><b>Monopolistic competition:</b> many firms, <b>differentiated</b> products, easy entry (restaurants, hairdressers, clothing brands). Each firm has a little price-setting power, so its demand slopes down. In the long run entry removes economic profit: <b>P = ATC</b>, but P &gt; MC and the firm produces short of minimum ATC (<b>excess capacity</b>). Firms compete through product variety and advertising.</p>
      <p><b>Oligopoly:</b> a few large firms, high barriers to entry, and <b>mutual interdependence</b>: each firm's best decision depends on what its rivals do. <b>Game theory</b> studies such strategic choices.</p>
      <ul><li>A <b>dominant strategy</b> is best whatever the rival does.</li>
      <li>A <b>Nash equilibrium</b> is a pair of strategies where neither firm can gain by changing its own choice alone.</li>
      <li>In the <b>prisoner's dilemma</b>, both firms have a dominant strategy (cut prices), but the equilibrium leaves both worse off than if they had cooperated. This explains why <b>cartels</b> are unstable and why collusion is illegal under competition law.</li>
      <li>In <b>repeated games</b>, the threat of future punishment can sustain cooperation if firms value the future enough.</li></ul>`,
    example: `
      <p>Two airlines on the same route choose a <b>High</b> or <b>Low</b> fare. Profits (million TL), Firm A's first:</p>
      <table class="t"><tr><th></th><th>B: High</th><th>B: Low</th></tr><tr><th>A: High</th><td>10, 10</td><td>3, 14</td></tr><tr><th>A: Low</th><td>14, 3</td><td>6, 6</td></tr></table>
      <ul><li>If B charges High, A earns more with Low (14 &gt; 10). If B charges Low, A again prefers Low (6 &gt; 3). <b>Low is dominant</b>, and the same holds for B.</li>
      <li>The Nash equilibrium is (Low, Low) with 6 each, although (High, High) would give 10 each: a prisoner's dilemma.</li>
      <li>If the game repeats and a defection is punished by low fares forever, cooperation is sustainable when the discount factor δ ≥ (14 − 10)/(14 − 6) = <b>0.5</b>.</li></ul>`,
    explore: {
      params: [
        { k: "R", label: "Both High: each earns", min: 0, max: 24, step: 1, val: 10 },
        { k: "T", label: "Low against High: undercutter earns", min: 0, max: 24, step: 1, val: 14 },
        { k: "S", label: "High against Low: the other earns", min: 0, max: 24, step: 1, val: 3 },
        { k: "P", label: "Both Low: each earns", min: 0, max: 24, step: 1, val: 6 },
        { k: "dl", label: "Discount factor δ (repeated game)", min: 0, max: 0.95, step: 0.05, val: 0.6 },
      ],
      view(s) {
        const g = game(s), cells = { HH: [0, 0], HL: [0, 1], LH: [1, 0], LL: [1, 1] };
        let svg = `<svg viewBox="0 0 560 340" class="fig" role="img" aria-label="Payoff matrix"><title>Payoff matrix</title>
          <text x="330" y="28" class="lb b" text-anchor="middle">Firm B</text><text x="250" y="58" class="lb" text-anchor="middle">High</text><text x="420" y="58" class="lb" text-anchor="middle">Low</text>
          <text x="40" y="200" class="lb b" text-anchor="middle" transform="rotate(-90 40 200)">Firm A</text><text x="120" y="135" class="lb" text-anchor="middle">High</text><text x="120" y="265" class="lb" text-anchor="middle">Low</text>`;
        Object.entries(cells).forEach(([c, [r, k]]) => {
          const x = 165 + k * 170, y = 70 + r * 130, isN = g.nash.includes(c), [a, b] = g.pay[c];
          const brA = g.brA[c[1]].includes(c[0]), brB = g.brA[c[0]].includes(c[1]);
          svg += `<rect x="${x}" y="${y}" width="170" height="130" class="box-n" style="${isN ? "fill:var(--a4);stroke-width:3" : ""}"/>
            <text x="${x + 55}" y="${y + 72}" class="lb ${brA ? "b" : ""}" text-anchor="middle" style="font-size:20px"><tspan class="lb m" style="font-size:12px">A </tspan>${a}${brA ? "✓" : ""}</text>
            <text x="${x + 118}" y="${y + 72}" class="lb ${brB ? "b" : ""}" text-anchor="middle" style="font-size:20px"><tspan class="lb m" style="font-size:12px">B </tspan>${b}${brB ? "✓" : ""}</text>
            ${isN ? `<text x="${x + 85}" y="${y + 112}" class="lb b" text-anchor="middle">Nash equilibrium</text>` : ""}`;
        });
        svg += `</svg>`;
        const delta = g.pd ? (s.T - s.R) / (s.T - s.P) : NaN;
        const nm = { HH: "(High, High)", HL: "(High, Low)", LH: "(Low, High)", LL: "(Low, Low)" };
        return {
          svg,
          read: tbl([row("Dominant strategy", g.dom ? (g.dom === "H" ? "High" : "Low") : "none"), row("Nash equilibria", g.nash.map((c) => nm[c]).join(", ") || "none in pure strategies"), row("Prisoner's dilemma?", g.pd ? "yes" : "no"), row("Cooperation sustainable if δ ≥", isFinite(delta) ? fmt(delta, 2) : "–"), row("With δ = " + fmt(s.dl, 2), isFinite(delta) ? (s.dl >= delta ? "cooperation can be sustained" : "cooperation breaks down") : "–")]) +
            `<p class="note">Left number: Firm A's payoff (A), right number: Firm B's (B). ✓ marks a best response. A green cell is a Nash equilibrium.</p>`,
        };
      },
      tasks: ["With the default numbers, check each cell: which firm wants to deviate?", "Lower the undercutter's payoff below 10. Is it still a prisoner's dilemma? What happens to the equilibrium?", "Raise δ from 0.3 to 0.8. When can the two airlines keep high fares without a formal agreement?"],
    },
    derive: [
      "Firm A's best response to B's High: compare R (High) with T (Low). To B's Low: compare S (High) with P (Low).",
      "If T &gt; R and P &gt; S, Low is A's best response in both cases: a dominant strategy. By symmetry B's too, so (Low, Low) is the unique Nash equilibrium.",
      "If also R &gt; P, both would prefer (High, High): individually rational choices lead to a collectively worse outcome. This is the <b>prisoner's dilemma</b>.",
      "Repeated game with a grim-trigger strategy: cooperating forever is worth R/(1 − δ); deviating once is worth T + δP/(1 − δ).",
      "Cooperation is sustainable if R/(1 − δ) ≥ T + δP/(1 − δ), which simplifies to <span class='math'>δ ≥ (T − R)/(T − P)</span>",
    ],
    exercises: [
      { type: "mc", q: "In the example payoff matrix, what is each firm's dominant strategy?", o: ["High", "Low", "No dominant strategy", "Match the rival"], a: 1, e: "Low pays more whatever the rival does (14 &gt; 10 and 6 &gt; 3)." },
      { type: "num", q: "T = 20, R = 12, P = 8. What is the minimum discount factor that sustains cooperation? (two decimals)", a: 0.67, tol: 0.01, e: "(20 − 12)/(20 − 8) = 8/12 ≈ 0.67." },
      { type: "mc", q: "In long-run equilibrium, a monopolistically competitive firm…", o: ["earns economic profit", "produces at minimum ATC", "earns zero economic profit with excess capacity", "sets P = MC"], a: 2, e: "Entry pushes P down to ATC, but on the downward-sloping part of ATC." },
      { type: "mc", q: "A Nash equilibrium is a situation in which…", o: ["both players earn the most possible", "no player can gain by changing strategy alone", "players cooperate", "one player has a dominant strategy"], a: 1, e: "Each strategy is a best response to the other." },
    ],
    summary: ["Monopolistic competition: differentiated products, zero long-run profit, excess capacity.", "Oligopoly: few firms and mutual interdependence.", "Dominant strategies and Nash equilibria predict strategic outcomes.", "The prisoner's dilemma explains price wars and unstable cartels; repetition can sustain cooperation."],
  });

  /* ================= Demand for resources ================= */
  const MPL = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
  function mrpList(s) {
    let q = 0, rev = 0; const out = [];
    for (let i = 0; i < MPL.length; i++) {
      const q2 = q + MPL[i];
      const price = (Q) => (s.mk === "mono" ? s.p * (1.4 - (0.8 * Q) / 55) : s.p);
      const rev2 = price(q2) * q2;
      out.push({ L: i + 1, mp: MPL[i], tp: q2, P: price(q2), mrp: rev2 - rev });
      q = q2; rev = rev2;
    }
    return out;
  }
  Sim.add("mrp", {
    title: "The demand for resources",
    blurb: "Marginal revenue product and the firm's demand for labor.",
    minutes: "Full lesson: about 25 minutes",
    concepts: `
      <p>The demand for a resource is a <b>derived demand</b>: firms want workers because of the products they make.</p>
      <ul><li><b>Marginal revenue product</b> (MRP) is the extra revenue from one more unit of the resource: MRP = MP × MR. In a competitive product market MR = P, so <b>MRP = MP × P</b>.</li>
      <li><b>Marginal resource cost</b> (MRC) is the extra cost of one more unit of the resource. In a competitive labor market MRC = the wage.</li>
      <li>A firm hires up to the point where <b>MRP = MRC</b>. The MRP schedule is therefore the firm's demand curve for labor.</li>
      <li>Labor demand shifts with product demand (product price), productivity, and the prices of other resources (substitutes and complements).</li>
      <li>A firm with monopoly power in its product market has a lower and steeper MRP, because it must cut the price to sell the extra output.</li></ul>`,
    example: `
      <p>A furniture workshop sells chairs at <b>10 TL</b> (in hundreds) in a competitive market. Marginal products of successive workers: ${MPL.join(", ")} chairs.</p>
      <ul><li>MRP: ${MPL.map((m) => m * 10).join(", ")}.</li>
      <li>At a wage of <b>55</b>, the 5th worker adds 60 &gt; 55 but the 6th adds only 50 &lt; 55: the firm hires <b>5 workers</b>.</li>
      <li>If the wage falls to 35, it hires 7. Plotting wage against workers hired gives the labor demand curve.</li></ul>`,
    explore: {
      params: [
        { k: "p", label: "Product price", min: 2, max: 20, step: 1, val: 10 },
        { k: "w", label: "Wage", min: 5, max: 200, step: 5, val: 55 },
        { k: "mk", label: "Product market", type: "choice", opts: [["comp", "Competitive"], ["mono", "Monopoly"]], val: "comp" },
      ],
      view(s) {
        const L = mrpList(s), hired = L.filter((x) => x.mrp >= s.w - 1e-9).length;
        const p = plot({ xmin: 0, xmax: 10.8, ymax: Math.max(220, L[0].mrp * 1.1), ymin: Math.min(0, ...L.map((x) => x.mrp)) - 5, xlab: "Workers", ylab: "TL", xstep: 1 });
        L.forEach((x) => p.rect(x.L - 0.4, 0, x.L + 0.4, x.mrp, x.L <= hired ? "a4" : "a5"));
        p.hline(s.w, "k2", "wage = MRC");
        return {
          svg: p.svg("Marginal revenue product of labor", [["k2", "wage"]]),
          read: tbl([row("Workers hired", hired), row("Output", hired ? L[hired - 1].tp : 0), row("MRP of the last worker hired", hired ? fmt(L[hired - 1].mrp, 1) : "–"), row("MRP of the next worker", hired < 10 ? fmt(L[hired].mrp, 1) : "–")]) +
            `<p class="note">Green bars: workers hired (MRP ≥ wage). ${s.mk === "mono" ? "With monopoly the price falls as output rises, so MRP falls faster than MP." : "With competition MRP = MP × P."}</p>`,
        };
      },
      tasks: ["Lower the wage step by step and record how many workers are hired: you are tracing the labor demand curve.", "Raise the product price from 10 to 15. What happens to labor demand?", "Switch to a monopoly product market. Why are fewer workers hired at the same wage?"],
    },
    derive: [
      "One more worker adds MP units of output. Each extra unit adds MR to revenue. So the worker adds <span class='math'>MRP = MP × MR</span>",
      "In a competitive product market MR = P, so MRP = MP × P. Diminishing returns make MRP fall as more workers are hired.",
      "Hiring a worker is profitable if MRP ≥ MRC. With a competitive labor market, MRC = w.",
      "The firm hires until MRP = w. For each wage the MRP schedule tells us how many workers are hired: <b>the MRP curve is the labor demand curve</b>.",
      "A higher product price or higher productivity raises MRP at every L and shifts labor demand to the right.",
    ],
    exercises: [
      { type: "num", q: "MP of successive workers: 10, 9, 8, 7, 6, 5, 4… The product price is 8 and the wage is 40. How many workers are hired?", a: 6, e: "MRP: 80, 72, 64, 56, 48, 40, 32. The 6th worker's MRP equals the wage; the 7th's is below it." },
      { type: "num", q: "With a product price of 10, what is the MRP of the 3rd worker?", a: 80, e: "MP = 8; 8 × 10 = 80." },
      { type: "mc", q: "The price of the product rises. The demand for labor…", o: ["shifts left", "shifts right", "does not change", "becomes vertical"], a: 1, e: "MRP = MP × P rises at every level of employment." },
      { type: "mc", q: "Why is resource demand called derived demand?", o: ["Because it depends on the demand for the products the resource helps produce", "Because it is derived from the wage", "Because it is set by the government", "Because resources are scarce"], a: 0, e: "Firms want inputs only for the output they produce." },
    ],
    summary: ["Resource demand is derived from product demand.", "MRP = MP × MR (= MP × P under competition).", "Firms hire up to MRP = MRC; the MRP curve is labor demand.", "Product price, productivity and other input prices shift labor demand."],
  });

  /* ================= Wage determination ================= */
  function labor(s) {
    const A = s.A, supW = (L) => 20 + 0.5 * L, Ls = (w) => Math.max(0, 2 * (w - 20)), Ld = (w) => Math.max(0, A - w);
    const cL = (A - 20) / 1.5, cW = supW(cL), mL = (A - 20) / 2, mW = supW(mL);
    let L, w, unemp = 0;
    if (s.mt === "comp") {
      if (s.wm > cW) { w = s.wm; L = Ld(w); unemp = Ls(w) - L; } else { w = cW; L = cL; }
    } else {
      if (s.wm > mW) { w = s.wm; L = Math.min(Ls(w), Ld(w)); unemp = Math.max(0, Ls(w) - L); } else { w = mW; L = mL; }
    }
    return { L, w, unemp, cL, cW, mL, mW };
  }
  Sim.add("wage", {
    title: "Wage determination",
    blurb: "Competitive labor markets, monopsony and the minimum wage.",
    minutes: "Full lesson: about 30 minutes",
    concepts: `
      <p>In a <b>purely competitive labor market</b> many firms hire the same kind of labor and each is a wage taker. The wage and employment are set where market labor demand (the sum of MRPs) meets labor supply.</p>
      <p>In a <b>monopsony</b> one employer dominates the market (for example, a single large factory in a small town). To hire more workers it must raise the wage for <b>all</b> of them, so the <b>marginal resource cost exceeds the wage</b>: MRC &gt; w.</p>
      <ul><li>The monopsonist hires where MRP = MRC and pays the lowest wage on the supply curve for that employment: <b>both employment and the wage are lower</b> than under competition.</li>
      <li>A <b>minimum wage</b> above the competitive wage reduces employment and creates unemployment in a competitive market.</li>
      <li>In a monopsony, a well-chosen minimum wage can <b>raise both the wage and employment</b>, because it makes MRC flat up to the supply curve.</li></ul>
      <p>Unions (craft and industrial), bilateral monopoly, and wage differentials (skills, compensating differences, discrimination, immobility) extend these ideas.</p>`,
    example: `
      <p>Labor supply: w = 20 + 0.5L. Labor demand (MRP): w = 200 − L.</p>
      <ul><li><b>Competitive:</b> 20 + 0.5L = 200 − L ⟹ L = 120, w = 80.</li>
      <li><b>Monopsony:</b> total wage bill = wL = 20L + 0.5L², so MRC = 20 + L. MRC = MRP: 20 + L = 200 − L ⟹ L = 90; wage from supply: w = 20 + 45 = <b>65</b>.</li>
      <li><b>Minimum wage of 75 in the monopsony:</b> the firm can hire up to 2 × (75 − 20) = 110 workers at 75. MRP at 110 is 90 &gt; 75, so it hires all <b>110</b>: higher wage <i>and</i> higher employment.</li>
      <li><b>Minimum wage of 100 in the competitive market:</b> firms hire 100, but 160 want to work: <b>60 unemployed</b>.</li></ul>`,
    explore: {
      params: [
        { k: "mt", label: "Market structure", type: "choice", opts: [["comp", "Competitive"], ["mono", "Monopsony"]], val: "mono" },
        { k: "wm", label: "Minimum wage (0 = none)", min: 0, max: 140, step: 5, val: 0 },
        { k: "A", label: "Labor demand intercept", min: 150, max: 250, step: 10, val: 200 },
      ],
      view(s) {
        const R = labor(s), p = plot({ xmax: 220, ymax: 260, xlab: "Workers", ylab: "Wage (TL per hour)" });
        p.curve((L) => s.A - L, 0, 220, "k1").curve((L) => 20 + 0.5 * L, 0, 220, "k2");
        if (s.mt === "mono") p.curve((L) => 20 + L, 0, 220, "k2d");
        if (s.wm > 0) p.hline(s.wm, "k4", "minimum wage");
        p.dot(R.L, R.w, "outcome").guide(R.L, R.w);
        if (s.mt === "mono") p.dot(R.cL, R.cW, "competitive", "dt2");
        if (R.unemp > 0) p.line(R.L, R.w, R.L + R.unemp, R.w, "k3");
        return {
          svg: p.svg("Labor market", [["k1", "MRP (demand)"], ["k2", "Supply"], ...(s.mt === "mono" ? [["k2d", "MRC"]] : []), ...(R.unemp > 0 ? [["k3", "unemployment"]] : [])]),
          read: tbl([row("Employment", fmt(R.L, 1)), row("Wage", tl(R.w)), row("Unemployment", fmt(R.unemp, 1)), row("Competitive benchmark", `${fmt(R.cL, 1)} workers at ${tl(R.cW)}`), row("Monopsony benchmark", `${fmt(R.mL, 1)} workers at ${tl(R.mW)}`)]),
        };
      },
      tasks: ["Monopsony: raise the minimum wage from 0 to 80 in steps of 5. Track employment. Where is it highest?", "Competitive market: set a minimum wage of 100. Who gains and who loses?", "Why can the same policy have opposite employment effects in the two market structures?"],
    },
    derive: [
      "Supply w = 20 + 0.5L means the wage bill is W(L) = wL = 20L + 0.5L².",
      "The monopsonist's marginal resource cost is the derivative: <span class='math'>MRC = 20 + L &gt; w</span> because hiring one more worker raises the wage of everyone already employed.",
      "Profit maximization: MRP = MRC ⟹ 200 − L = 20 + L ⟹ L = 90, and the wage is read from the supply curve: w = 65.",
      "A minimum wage w̄ makes the wage independent of employment up to the supply curve, so MRC = w̄ there. The firm hires min{L<sub>s</sub>(w̄), L<sub>d</sub>(w̄)}.",
      "Between the monopsony wage (65) and the competitive wage (80), raising w̄ raises employment along the supply curve; above 80, employment falls along the demand curve.",
    ],
    exercises: [
      { type: "num", q: "With supply w = 20 + 0.5L and MRP = 200 − L, how many workers does a monopsonist hire?", a: 90, e: "MRC = 20 + L = 200 − L ⟹ L = 90." },
      { type: "num", q: "What wage does the monopsonist pay?", a: 65, unit: "TL", e: "From the supply curve: 20 + 0.5 × 90 = 65." },
      { type: "num", q: "In the competitive version of the same market, a minimum wage of 100 is set. How many workers are unemployed?", a: 60, e: "Demand: 200 − 100 = 100. Supply: 2 × (100 − 20) = 160. Unemployment: 60." },
      { type: "mc", q: "For a monopsonist, the marginal resource cost of labor is…", o: ["equal to the wage", "above the wage", "below the wage", "zero"], a: 1, e: "Hiring one more worker requires a higher wage for all workers." },
    ],
    summary: ["Competitive labor markets set w and L where labor demand meets supply.", "A monopsonist faces MRC &gt; w and hires fewer workers at a lower wage.", "A minimum wage above the competitive wage causes unemployment in competitive markets.", "In monopsony a moderate minimum wage can raise both wages and employment."],
  });

  /* ================= Rent, interest and profit ================= */
  const PROJ = [{ r: 30, m: 10 }, { r: 24, m: 10 }, { r: 18, m: 15 }, { r: 12, m: 20 }, { r: 8, m: 15 }, { r: 5, m: 10 }];
  Sim.add("rent", {
    title: "Rent, interest and profit",
    blurb: "Economic rent on land, the interest rate and investment, and the sources of profit.",
    minutes: "Full lesson: about 25 minutes",
    concepts: `
      <p><b>Economic rent</b> is the price paid for land and other resources whose supply is <b>perfectly inelastic</b>. Because the quantity cannot respond, rent is determined entirely by demand and serves no incentive function: it is a <b>surplus</b>. This is why some economists (Henry George) proposed taxing land rent.</p>
      <p><b>Interest</b> is the price paid for the use of money. Firms borrow to invest when the <b>expected rate of return</b> on a project exceeds the <b>real interest rate</b>. Lower real rates make more projects worthwhile: the investment demand curve slopes down.</p>
      <div class="math">real interest rate ≈ nominal interest rate − expected inflation</div>
      <p><b>Economic profit</b> is what remains after all costs, including a normal profit. Its sources are <b>uninsurable risk</b>, <b>innovation</b> and <b>monopoly power</b>. Profits signal where resources are most valued and finance expansion.</p>`,
    example: `
      <p><b>Land:</b> 100 thousand hectares of fixed supply; demand R = 150 − 0.5Q. Rent per hectare = 150 − 50 = <b>100</b>. If demand rises to R = 180 − 0.5Q, rent rises to 130, with no change in the quantity of land.</p>
      <p><b>Investment:</b> six projects with expected returns of 30%, 24%, 18%, 12%, 8% and 5%. With a nominal interest rate of 45% and expected inflation of 30%, the real rate is about <b>15%</b>. Only the 30%, 24% and 18% projects are profitable: investment = 10 + 10 + 15 = <b>35 billion TL</b>.</p>`,
    explore: {
      params: [
        { k: "mode", label: "Topic", type: "choice", opts: [["land", "Land rent"], ["inv", "Interest and investment"]], val: "land" },
        { k: "a", label: "Demand for land (intercept)", min: 40, max: 200, step: 5, val: 150, when: (s) => s.mode === "land" },
        { k: "S", label: "Fixed supply of land", min: 40, max: 160, step: 10, val: 100, when: (s) => s.mode === "land" },
        { k: "i", label: "Nominal interest rate", min: 0, max: 60, step: 1, val: 45, when: (s) => s.mode === "inv", show: (v) => v + "%" },
        { k: "pi", label: "Expected inflation", min: 0, max: 50, step: 1, val: 30, when: (s) => s.mode === "inv", show: (v) => v + "%" },
      ],
      view(s) {
        if (s.mode === "land") {
          const R = Math.max(0, s.a - 0.5 * s.S), p = plot({ xmax: 180, ymax: 210, xlab: "Land (thousand hectares)", ylab: "Rent per hectare (TL)" });
          p.rect(0, 0, s.S, R, "a4").curve((q) => s.a - 0.5 * q, 0, 180, "k1").vline(s.S, "k2", "supply").dot(s.S, R, "").guide(s.S, R);
          return { svg: p.svg("Land rent", [["k1", "Demand"], ["k2", "Supply (fixed)"]]), read: tbl([row("Rent per hectare", tl(R, 1)), row("Total rent", fmt(R * s.S, 0))]) + `<p class="note">Change demand: the rent moves, the quantity of land does not. The shaded area is pure surplus.</p>` };
        }
        const real = s.i - s.pi, fisher = ((1 + s.i / 100) / (1 + s.pi / 100) - 1) * 100;
        const steps = []; let x = 0; PROJ.forEach((pr) => { steps.push([x, pr.r], [x + pr.m, pr.r]); x += pr.m; }); steps.push([x, 0]);
        const inv = PROJ.filter((pr) => pr.r > real).reduce((a, pr) => a + pr.m, 0);
        const p = plot({ xmax: 85, ymin: -20, ymax: 40, xlab: "Investment (billion TL)", ylab: "Rate (%)" });
        p.rect(0, Math.max(-20, real), inv, -20, "a4").path(steps, "k1").hline(real, "k2", "real interest rate");
        return { svg: p.svg("Investment demand", [["k1", "expected returns"], ["k2", "real interest rate"]]), read: tbl([row("Real rate (approximation)", fmt(real, 1) + "%"), row("Real rate (exact)", fmt(fisher, 1) + "%"), row("Profitable projects", PROJ.filter((pr) => pr.r > real).map((pr) => pr.r + "%").join(", ") || "none"), row("Total investment", fmt(inv, 0) + " billion TL")]) + `<p class="note">With high inflation the approximation (i − π) overstates the real rate; the exact formula is (1 + i)/(1 + π) − 1.</p>` };
      },
      tasks: ["Land: double the demand intercept. How much does the rent change? Does the amount of land change?", "Investment: keep the nominal rate at 45% and raise expected inflation. What happens to investment?", "Investment: compare the approximate and exact real rates when inflation is 40%."],
    },
    derive: [
      "Land supply is fixed at S̄, so the equilibrium rent is read from the demand curve: R = a − bS̄. Supply plays no role in how rent responds.",
      "Because the land would be there at any rent, the whole payment is surplus; a tax on land rent cannot reduce the quantity of land.",
      "A project costing C with return X a year later is worth doing if X/(1 + r) &gt; C, that is if its expected rate of return (X − C)/C exceeds r.",
      "What matters for real investment is the real rate: (1 + i) = (1 + r)(1 + π) ⟹ <span class='math'>r = (1 + i)/(1 + π) − 1 ≈ i − π</span>",
      "Ranking projects by expected return and adding up their costs gives the investment demand curve; investment occurs up to where the return equals r.",
    ],
    exercises: [
      { type: "num", q: "Land supply is fixed at 100; demand is R = 150 − 0.5Q. What is the rent per hectare?", a: 100, unit: "TL", e: "150 − 0.5 × 100 = 100." },
      { type: "num", q: "Using the approximation, what is the real interest rate if the nominal rate is 45% and expected inflation is 30%?", a: 15, unit: "%", e: "45 − 30 = 15 percentage points." },
      { type: "num", q: "In the example, how much is invested if the real interest rate is 10%?", a: 55, unit: "billion TL", e: "Projects returning 30, 24, 18 and 12% qualify: 10 + 10 + 15 + 20 = 55." },
      { type: "mc", q: "Land rent is called a surplus because…", o: ["land is cheap", "the supply of land is perfectly inelastic, so the payment is not needed to make land available", "the government owns land", "rent is always zero"], a: 1, e: "The land exists whatever the rent is." },
    ],
    summary: ["Economic rent is a surplus paid to resources in fixed supply; demand alone determines it.", "Firms invest when the expected rate of return exceeds the real interest rate.", "Real rate = (1 + i)/(1 + π) − 1 ≈ i − π.", "Economic profit rewards uninsurable risk, innovation and monopoly power."],
  });
})();
