/* Lessons B: elasticity, health insurance, present value, comparative advantage, tariffs and quotas */
(function () {
  const { plot, fmt, tl, pct } = Sim;
  const row = (k, v) => `<tr><td>${k}</td><td>${v}</td></tr>`;
  const tbl = (rows) => `<table>${rows.join("")}</table>`;

  /* ================= Elasticity ================= */
  Sim.add("elast", {
    title: "Elasticity: how much do buyers respond?",
    blurb: "Price, income and cross-price elasticity; elasticity and total revenue.",
    minutes: "Full lesson: about 30 minutes",
    concepts: `
      <p>The <b>price elasticity of demand</b> measures how strongly quantity demanded responds to a change in price:</p>
      <div class="math">ε = (% change in quantity demanded) / (% change in price)</div>
      <p>Because demand slopes down, ε is negative; we usually compare its <b>absolute value</b>. |ε| &gt; 1: <b>elastic</b>; |ε| &lt; 1: <b>inelastic</b>; |ε| = 1: <b>unit elastic</b>.</p>
      <p>Use the <b>midpoint formula</b> so the answer is the same whether price rises or falls: %ΔQ = ΔQ / [(Q<sub>1</sub> + Q<sub>2</sub>)/2], %ΔP = ΔP / [(P<sub>1</sub> + P<sub>2</sub>)/2].</p>
      <ul><li><b>Determinants:</b> availability of close substitutes, share of the budget, necessity versus luxury, definition of the market, time to adjust.</li>
      <li><b>Total revenue test:</b> if demand is elastic, a price increase lowers revenue; if inelastic, it raises revenue.</li>
      <li><b>Income elasticity</b> (%ΔQ / %ΔIncome): positive for normal goods, negative for inferior goods. <b>Cross-price elasticity</b> (%ΔQ<sub>x</sub> / %ΔP<sub>y</sub>): positive for substitutes, negative for complements.</li></ul>
      <div class="box">Along a straight-line demand curve the slope is constant but elasticity is not: demand is elastic at high prices, unit elastic at the midpoint and inelastic at low prices.</div>`,
    example: `
      <p>A stylized demand curve for a good: Q = 100 − 5P (P in TL, Q in units per day).</p>
      <p>Price rises from <b>8</b> to <b>10</b>: Q falls from 60 to 50.</p>
      <ul><li>%ΔQ = (50 − 60)/55 = −18.2%; %ΔP = (10 − 8)/9 = +22.2%.</li>
      <li>ε = −18.2/22.2 = <b>−0.82</b>: inelastic.</li>
      <li>Revenue rises from 8 × 60 = 480 to 10 × 50 = 500, as the total revenue test predicts.</li></ul>
      <p>Revenue is highest at the midpoint of the line, P = 10, where |ε| = 1.</p>`,
    explore: {
      params: [
        { k: "p1", label: "Initial price P₁", min: 1, max: 19, step: 0.5, val: 8, show: (v) => fmt(v, 1) + " TL" },
        { k: "p2", label: "New price P₂", min: 1, max: 19, step: 0.5, val: 10, show: (v) => fmt(v, 1) + " TL" },
        { k: "a", label: "Demand intercept (Q at P = 0)", min: 60, max: 160, step: 10, val: 100 },
      ],
      view(s) {
        const b = 5, Q = (P) => Math.max(0, s.a - b * P), q1 = Q(s.p1), q2 = Q(s.p2), choke = s.a / b;
        const arc = q1 + q2 > 0 && s.p1 !== s.p2 ? ((q2 - q1) / ((q1 + q2) / 2)) / ((s.p2 - s.p1) / ((s.p1 + s.p2) / 2)) : NaN;
        const point = q1 > 0 ? (-b * s.p1) / q1 : -Infinity;
        const p = plot({ xmax: 160, ymax: 34, xlab: "Quantity", ylab: "Price (TL)", h: 300 });
        p.rect(0, 0, q1, s.p1, "a1");
        if (s.p1 !== s.p2) p.rect(0, 0, q2, s.p2, "a5");
        p.curve((q) => (s.a - q) / b, 0, 160, "k1").dot(q1, s.p1, "A").dot(q2, s.p2, "B").dot(s.a / 2, choke / 2, "", "dt2");
        p.text(s.a / 2, choke / 2, "|ε| = 1", "lb m", 8, 16);
        const r = plot({ xmax: 34, ymax: Math.max(900, (s.a * s.a) / (4 * b) * 1.1), xlab: "Price (TL)", ylab: "Total revenue", h: 230 });
        r.curve((P) => P * Q(P), 0, choke, "k3").dot(s.p1, s.p1 * q1, "A").dot(s.p2, s.p2 * q2, "B");
        const word = (e) => (!isFinite(e) ? "–" : Math.abs(e) > 1.0001 ? "elastic" : Math.abs(e) < 0.9999 ? "inelastic" : "unit elastic");
        return {
          svg: p.svg("Linear demand with two price points", [["k1", "Demand"]]) + r.svg("Total revenue against price", [["k3", "TR = P × Q"]]),
          read: tbl([row("Q₁ → Q₂", `${fmt(q1, 1)} → ${fmt(q2, 1)}`), row("Midpoint elasticity A→B", isFinite(arc) ? `${fmt(arc, 2)} (${word(arc)})` : "–"), row("Point elasticity at A", isFinite(point) ? `${fmt(point, 2)} (${word(point)})` : "–"), row("Revenue at A", fmt(s.p1 * q1, 1)), row("Revenue at B", fmt(s.p2 * q2, 1)), row("Revenue-maximizing price", tl(choke / 2))]) +
            `<p class="note"><span class="sw1" style="background:var(--a1)"></span>revenue at A <span class="sw1" style="background:var(--a5)"></span>revenue at B</p>`,
        };
      },
      tasks: ["Move P₁ and P₂ together upward along the curve. Where does demand switch from inelastic to elastic?", "Choose two prices above the midpoint and raise the price. What happens to revenue? Repeat below the midpoint.", "Raise the demand intercept. Does the price that maximizes revenue change?"],
    },
    derive: [
      "Point elasticity: ε = (dQ/dP) · (P/Q). For Q = a − bP, dQ/dP = −b, so <span class='math'>ε = −bP / (a − bP)</span>",
      "|ε| = 1 when bP = a − bP, that is at P = a/(2b), the midpoint of the line. Above it |ε| &gt; 1; below it |ε| &lt; 1.",
      "Total revenue TR = P · Q = aP − bP². Its derivative is dTR/dP = a − 2bP = Q(1 + ε).",
      "So dTR/dP &gt; 0 when |ε| &lt; 1 (raising the price raises revenue) and dTR/dP &lt; 0 when |ε| &gt; 1.",
      "Revenue is maximized at P = a/(2b), exactly where demand is unit elastic.",
    ],
    exercises: [
      { type: "num", q: "Q = 100 − 5P. Price rises from 12 to 14 TL. Using the midpoint formula, what is the absolute value of the price elasticity? (two decimals)", a: 1.86, tol: 0.02, e: "Q: 40 → 30. %ΔQ = −10/35 = −28.6%; %ΔP = 2/13 = 15.4%; |ε| ≈ 1.86 (elastic)." },
      { type: "num", q: "For Q = 100 − 5P, which price maximizes total revenue?", a: 10, unit: "TL", e: "P = a/(2b) = 100/10 = 10." },
      { type: "mc", q: "Demand is elastic and a firm raises its price. Total revenue…", o: ["rises", "falls", "does not change", "cannot be determined"], a: 1, e: "Quantity falls by a larger percentage than price rises." },
      { type: "mc", q: "When the price of coffee rises by 10%, the quantity of tea demanded rises by 4%. The cross-price elasticity is…", o: ["−0.4: complements", "+0.4: substitutes", "+2.5: substitutes", "−2.5: complements"], a: 1, e: "4%/10% = +0.4; a positive cross elasticity means the goods are substitutes." },
    ],
    summary: ["Elasticity = % change in quantity / % change in price; use the midpoint formula.", "|ε| &gt; 1 elastic, |ε| &lt; 1 inelastic; elasticity changes along a straight line.", "Elastic: price ↑ ⟹ revenue ↓. Inelastic: price ↑ ⟹ revenue ↑.", "Income elasticity separates normal and inferior goods; cross elasticity separates substitutes and complements."],
  });

  /* ================= Health insurance ================= */
  function insurance(s) {
    const L = s.lo, H = s.hi, r = s.r / 100;
    if (s.mandate) return { cut: L, prem: (L + H) / 2, share: 1, rounds: [] };
    let cut = L, rounds = [];
    for (let k = 0; k < 12; k++) {
      const prem = (cut + H) / 2, next = Math.max(L, prem / (1 + r));
      rounds.push({ prem, share: (H - cut) / (H - L) });
      if (Math.abs(next - cut) < 1e-4) break;
      cut = next;
    }
    const eq = Math.max(L, H / (1 + 2 * r));
    return { cut: eq, prem: (eq + H) / 2, share: (H - eq) / (H - L), rounds };
  }
  Sim.add("health", {
    title: "The economics of health care",
    blurb: "Asymmetric information in insurance: adverse selection, moral hazard and mandates.",
    minutes: "Full lesson: about 30 minutes",
    concepts: `
      <p>Health care markets differ from most markets because of <b>asymmetric information</b>, <b>externalities</b> (contagious diseases) and the large role of <b>third-party payers</b> (insurers and governments).</p>
      <ul><li><b>Adverse selection:</b> before the contract, buyers know more about their own health risk than the insurer. If the premium reflects the average risk, low-risk people find it too expensive and drop out, which raises the average risk and the premium. In the extreme, the market unravels.</li>
      <li><b>Moral hazard:</b> after the contract, insured people (and doctors) have less incentive to economize, because someone else pays. Copayments and deductibles reduce this effect.</li>
      <li><b>Principal–agent problems:</b> doctors may recommend more treatment than needed when they are paid per procedure.</li></ul>
      <div class="box">One common response to adverse selection is a <b>mandate</b>: everyone must join the pool, so low-risk members stay in and keep premiums low. In Türkiye, General Health Insurance (GSS) is compulsory for residents, which is a form of mandate.</div>`,
    example: `
      <p>100 people have expected annual health costs spread evenly between <b>2,000</b> and <b>10,000 TL</b>. Each is willing to pay up to <b>25% more</b> than their expected cost to avoid risk. The insurer charges the average cost of the people who buy.</p>
      <ol><li>If everyone buys, the premium is the average cost: 6,000 TL. People with expected cost below 6,000/1.25 = 4,800 TL drop out.</li>
      <li>The remaining pool (4,800–10,000) has average cost 7,400 TL. Now people below 7,400/1.25 = 5,920 TL drop out.</li>
      <li>This continues until the cutoff stops moving: the marginal buyer's willingness to pay equals the premium. Cutoff c satisfies 1.25c = (c + 10,000)/2 ⟹ c ≈ <b>6,667 TL</b>, premium ≈ <b>8,333 TL</b>, and only about <b>42%</b> of people are insured.</li></ol>`,
    explore: {
      params: [
        { k: "lo", label: "Lowest expected cost (thousand TL)", min: 1, max: 4, step: 0.5, val: 2 },
        { k: "hi", label: "Highest expected cost (thousand TL)", min: 5, max: 16, step: 0.5, val: 10 },
        { k: "r", label: "Risk premium people will pay", min: 0, max: 80, step: 5, val: 25, show: (v) => v + "%" },
        { k: "mandate", type: "check", label: "Mandate: everyone must buy", val: false },
      ],
      view(s) {
        const R = insurance(s), r = s.r / 100;
        const cost = (x) => s.lo + ((s.hi - s.lo) * x) / 100;
        const p = plot({ xmax: 100, ymax: 30, xlab: "People ranked by expected cost (%)", ylab: "Thousand TL per year" });
        const x0 = ((R.cut - s.lo) / (s.hi - s.lo)) * 100;
        p.area([[x0, 0], [100, 0], [100, 30], [x0, 30]], "a4");
        p.curve(cost, 0, 100, "k1").curve((x) => cost(x) * (1 + r), 0, 100, "k3").hline(R.prem, "k2");
        if (!s.mandate) p.dot(x0, R.prem, "marginal buyer");
        return {
          svg: p.svg("Adverse selection in an insurance pool", [["k1", "expected cost"], ["k3", "willingness to pay"], ["k2", "premium"]]),
          read: tbl([row("Equilibrium premium", fmt(R.prem * 1000, 0) + " TL"), row("Share insured", pct(R.share, 0)), row("Average cost of the insured", fmt(R.prem * 1000, 0) + " TL")]) +
            (R.rounds.length ? `<p class="note"><b>Unraveling, round by round</b> (premium → share insured):<br>${R.rounds.slice(0, 6).map((z, i) => `${i + 1}. ${fmt(z.prem * 1000, 0)} TL → ${pct(z.share, 0)}`).join("<br>")}</p>` : `<p class="note">With a mandate the low-risk members stay in the pool, so the premium equals the population average.</p>`),
        };
      },
      tasks: ["Set the risk premium to 0%. What happens to the market? Why?", "Increase the spread of costs (raise the highest cost). Does adverse selection get better or worse?", "Turn on the mandate. Who gains and who loses compared with the voluntary market?"],
    },
    derive: [
      "Let expected costs c be spread evenly on [L, H]. A person buys if (1 + r)c ≥ premium, where r is the risk premium.",
      "Only people above some cutoff c̲ buy. With an evenly spread pool, the average cost of the insured is (c̲ + H)/2, and a competitive insurer charges exactly that.",
      "The marginal buyer is indifferent: (1 + r) c̲ = (c̲ + H)/2.",
      "Solve: <span class='math'>c̲ = H / (1 + 2r)</span> (if this is below L, everyone buys).",
      "As r → 0 the cutoff approaches H: the market unravels completely. More risk aversion (larger r) or a narrower spread keeps more people insured.",
    ],
    exercises: [
      { type: "num", q: "Costs are spread between 2 and 10 thousand TL and r = 25%. What is the equilibrium premium in thousand TL? (two decimals)", a: 8.33, tol: 0.02, e: "c̲ = 10/1.5 = 6.67; premium = (6.67 + 10)/2 = 8.33." },
      { type: "num", q: "Costs between 1 and 9 thousand TL, r = 20%. What is the cutoff cost in thousand TL? (two decimals)", a: 6.43, tol: 0.02, e: "c̲ = 9/1.4 = 6.43; people with expected costs below 6.43 do not buy." },
      { type: "mc", q: "A person drives less carefully after buying full car insurance. This is…", o: ["adverse selection", "moral hazard", "a positive externality", "a public good"], a: 1, e: "Behavior changes after the contract because the cost is shifted to the insurer." },
      { type: "mc", q: "Why does an insurance mandate reduce adverse selection?", o: ["It lowers medical prices", "It keeps low-risk people in the pool", "It removes moral hazard", "It makes insurance excludable"], a: 1, e: "With low-risk members inside, the average cost and the premium stay lower." },
    ],
    summary: ["Asymmetric information is central to health care markets.", "Adverse selection (before the contract) can unravel voluntary insurance markets.", "Moral hazard (after the contract) raises use of care; copays and deductibles counter it.", "Mandates such as compulsory GSS keep the pool broad and premiums affordable."],
  });

  /* ================= Present value: stocks and bonds ================= */
  const bondP = (C, F, n, i) => (i === 0 ? C * n + F : (C * (1 - Math.pow(1 + i, -n))) / i + F / Math.pow(1 + i, n));
  Sim.add("pv", {
    title: "Firms, the stock market and present value",
    blurb: "How stock and bond prices are determined, and why they move with interest rates.",
    minutes: "Full lesson: about 25 minutes",
    concepts: `
      <p>Firms are organized as sole proprietorships, partnerships or <b>corporations</b>. Corporations have <b>limited liability</b> and can raise funds by selling <b>stocks</b> (ownership shares that may pay <b>dividends</b>) or <b>bonds</b> (promises to pay fixed <b>coupons</b> and the <b>face value</b> at maturity).</p>
      <p>The value of any financial asset is the <b>present value</b> of the payments it promises. Money received in the future is worth less than money today, because today's money could earn interest:</p>
      <div class="math">PV = X / (1 + i)<sup>t</sup></div>
      <ul><li><b>Bond prices and interest rates move in opposite directions.</b></li>
      <li>A stock that pays dividend D<sub>1</sub> next year, growing at rate g, is worth <b>P = D<sub>1</sub> / (r − g)</b>, where r is the return investors require (<i>Gordon growth model</i>).</li></ul>
      <div class="box"><b>Corporate governance:</b> shareholders (principals) hire managers (agents). Because ownership and control are separated, managers may pursue their own goals. Boards, auditors, financial reporting rules and performance-based pay try to align their incentives.</div>`,
    example: `
      <p><b>Bond:</b> face value 1,000 TL, annual coupon 100 TL, 5 years to maturity.</p>
      <ul><li>If the market interest rate is 10%, the price is exactly <b>1,000 TL</b> (the coupon rate equals the market rate).</li>
      <li>If market rates rise to 20%: price = 100 × [1 − 1.2<sup>−5</sup>]/0.2 + 1,000/1.2<sup>5</sup> = 299.06 + 401.88 = <b>700.94 TL</b>.</li></ul>
      <p><b>Stock:</b> next year's dividend is 5 TL, expected to grow 4% per year, and investors require 14%: P = 5 / (0.14 − 0.04) = <b>50 TL</b>. If the required return rises to 19%, P = 5/0.15 = 33.33 TL.</p>`,
    explore: {
      params: [
        { k: "m", label: "Asset", type: "choice", opts: [["bond", "Bond"], ["stock", "Stock"]], val: "bond" },
        { k: "c", label: "Annual coupon (face value 1,000)", min: 0, max: 400, step: 10, val: 100, when: (s) => s.m === "bond", show: (v) => v + " TL" },
        { k: "n", label: "Years to maturity", min: 1, max: 30, step: 1, val: 5, when: (s) => s.m === "bond" },
        { k: "d1", label: "Next dividend", min: 1, max: 20, step: 0.5, val: 5, when: (s) => s.m === "stock", show: (v) => fmt(v, 1) + " TL" },
        { k: "g", label: "Dividend growth", min: 0, max: 20, step: 0.5, val: 4, when: (s) => s.m === "stock", show: (v) => fmt(v, 1) + "%" },
        { k: "i", label: "Market interest rate / required return", min: 1, max: 50, step: 0.5, val: 14, show: (v) => fmt(v, 1) + "%" },
      ],
      view(s) {
        const i = s.i / 100;
        if (s.m === "bond") {
          const price = bondP(s.c, 1000, s.n, i);
          const p = plot({ xmax: 50, ymax: Math.max(2000, bondP(s.c, 1000, s.n, 0.01) * 1.05), xlab: "Market interest rate (%)", ylab: "Bond price (TL)" });
          p.curve((x) => bondP(s.c, 1000, s.n, x / 100), 0.5, 50, "k1").hline(1000, "k4", "face value").dot(s.i, price, "").guide(s.i, price);
          return { svg: p.svg("Bond price and the interest rate", [["k1", "bond price"]]), read: tbl([row("Bond price", tl(price)), row("Coupon rate", pct(s.c / 1000)), row("Trades at", price > 1000.5 ? "a premium" : price < 999.5 ? "a discount" : "par")]) + `<p class="note">Longer maturities make the price more sensitive to interest rates: try 1 year versus 30 years.</p>` };
        }
        const g = s.g / 100, ok = i > g, price = ok ? s.d1 / (i - g) : NaN;
        const p = plot({ xmax: 50, ymax: 200, xlab: "Required return (%)", ylab: "Stock price (TL)" });
        p.curve((x) => (x / 100 > g ? s.d1 / (x / 100 - g) : NaN), 0.5, 50, "k1").vline(s.g, "k4", "growth rate");
        if (ok) p.dot(s.i, Math.min(price, 200), "").guide(s.i, Math.min(price, 200));
        return { svg: p.svg("Stock price and the required return", [["k1", "P = D₁/(r − g)"]]), read: tbl([row("Stock price", ok ? tl(price) : "not defined (r ≤ g)"), row("Dividend yield D₁/P", ok ? pct(s.d1 / price) : "–")]) + `<p class="note">The model needs r &gt; g. As r approaches g, the price explodes: small changes in expected growth or interest rates move stock prices a lot.</p>` };
      },
      tasks: ["Bond: raise the market rate from 10% to 20%. What happens to the price of a 5-year bond? Now repeat with 30 years.", "Bond: set the coupon to 100 and find the interest rate at which the bond trades at par.", "Stock: increase expected growth by 1 percentage point. By how much does the price rise? Why are stock prices so sensitive to news?"],
    },
    derive: [
      "Investing X today at interest rate i gives X(1 + i)<sup>t</sup> after t years. Reversing this, a payment X in t years is worth X/(1 + i)<sup>t</sup> today.",
      "A bond's price is the sum of the present values of its coupons and face value: <span class='math'>P = Σ<sub>t=1..n</sub> C/(1 + i)<sup>t</sup> + F/(1 + i)<sup>n</sup> = C[1 − (1 + i)<sup>−n</sup>]/i + F/(1 + i)<sup>n</sup></span>",
      "Each term falls when i rises, so bond prices and interest rates move in opposite directions.",
      "A stock pays D<sub>1</sub>, D<sub>1</sub>(1 + g), D<sub>1</sub>(1 + g)², … forever. Its present value is a geometric series: P = D<sub>1</sub>/(1 + r) · Σ [(1 + g)/(1 + r)]<sup>k</sup>.",
      "If r &gt; g the series converges to <b>P = D<sub>1</sub>/(r − g)</b>.",
    ],
    exercises: [
      { type: "num", q: "What is the present value of 1,100 TL received in one year if the interest rate is 10%?", a: 1000, unit: "TL", e: "1,100/1.10 = 1,000 TL." },
      { type: "num", q: "A stock will pay a dividend of 6 TL next year, growing 3% per year. Investors require 15%. What is its price?", a: 50, unit: "TL", e: "6/(0.15 − 0.03) = 50 TL." },
      { type: "mc", q: "When market interest rates rise, the prices of existing bonds…", o: ["rise", "fall", "stay the same", "rise only for long maturities"], a: 1, e: "New bonds pay more, so old bonds must become cheaper to attract buyers." },
      { type: "mc", q: "The separation of ownership from control in corporations creates…", o: ["adverse selection", "a principal–agent problem", "a public good", "limited liability"], a: 1, e: "Managers (agents) may not act in the interest of shareholders (principals)." },
    ],
    summary: ["Corporations raise funds with stocks (ownership) and bonds (debt).", "An asset's price is the present value of its future payments.", "Bond prices fall when interest rates rise; long bonds react more.", "Stock price = D₁/(r − g); governance mechanisms address principal–agent problems."],
  });

  /* ================= Comparative advantage ================= */
  Sim.add("compadv", {
    title: "Comparative advantage and the gains from trade",
    blurb: "Why countries specialize and how both sides gain from trade.",
    minutes: "Full lesson: about 30 minutes",
    concepts: `
      <p>A country has an <b>absolute advantage</b> in a good if it can produce it with fewer resources. It has a <b>comparative advantage</b> if it can produce it at a <b>lower opportunity cost</b>.</p>
      <ul><li>Every country has a comparative advantage in something, even if it has no absolute advantage at all.</li>
      <li>If each country specializes in its comparative-advantage good and trades, both can consume <b>outside</b> their own production possibilities frontiers.</li>
      <li>Trade benefits both sides only if the <b>terms of trade</b> (the price of one good in terms of the other) lie <b>between</b> the two countries' opportunity costs.</li></ul>`,
    example: `
      <p>Each country has <b>400 hours</b> of labor. Hours needed per unit:</p>
      <table class="t"><tr><th></th><th>Hazelnuts (1 ton)</th><th>Machines (1 unit)</th></tr>
      <tr><td>Türkiye</td><td>2</td><td>8</td></tr><tr><td>Country B</td><td>4</td><td>4</td></tr></table>
      <ul><li>Türkiye: one machine costs 8/2 = <b>4 tons</b> of hazelnuts; one ton costs <b>0.25</b> machines.</li>
      <li>Country B: one machine costs 4/4 = <b>1 ton</b>; one ton costs <b>1</b> machine.</li></ul>
      <p>Türkiye has the comparative advantage in hazelnuts (0.25 &lt; 1), Country B in machines (1 &lt; 4). At terms of trade of <b>2 tons per machine</b>, Türkiye can buy a machine for 2 tons instead of the 4 tons it would cost to make one, and Country B gets 2 tons for a machine that costs it only 1 ton to make.</p>`,
    explore: {
      params: [
        { k: "ah", label: "Türkiye: hours per ton of hazelnuts", min: 1, max: 10, step: 1, val: 2 },
        { k: "am", label: "Türkiye: hours per machine", min: 1, max: 10, step: 1, val: 8 },
        { k: "bh", label: "Country B: hours per ton of hazelnuts", min: 1, max: 10, step: 1, val: 4 },
        { k: "bm", label: "Country B: hours per machine", min: 1, max: 10, step: 1, val: 4 },
        { k: "tot", label: "Terms of trade (tons per machine)", min: 0.25, max: 10, step: 0.25, val: 2 },
      ],
      view(s) {
        const L = 400, ocA = s.am / s.ah, ocB = s.bm / s.bh; // tons of hazelnuts per machine
        const p = plot({ xmax: Math.max(L / s.ah, L / s.bh) * 1.25, ymax: Math.max(L / s.am, L / s.bm) * 1.25, xlab: "Hazelnuts (tons)", ylab: "Machines" });
        p.line(0, L / s.am, L / s.ah, 0, "k1").line(0, L / s.bm, L / s.bh, 0, "k2");
        let note = "", gainsA = "–", gainsB = "–";
        if (Math.abs(ocA - ocB) < 1e-9) note = "Opportunity costs are equal: there is no comparative advantage and no gain from trade.";
        else {
          const aHaz = ocA > ocB; // Türkiye cheaper in hazelnuts if its machine is relatively costly
          const lo = Math.min(ocA, ocB), hi = Math.max(ocA, ocB), inside = s.tot > lo && s.tot < hi;
          if (aHaz) { // Türkiye specializes in hazelnuts: trade line from (L/ah, 0) with slope 1/tot machines per ton
            const H = L / s.ah; p.line(0, H / s.tot, H, 0, "k1d"); p.dot(H, 0, "TR produces", "dt2");
            const H2 = L / s.bm; p.line(0, H2, H2 * s.tot, 0, "k2d"); p.dot(0, H2, "B produces", "dt2");
          } else {
            const M = L / s.am; p.line(0, M, M * s.tot, 0, "k1d"); p.dot(0, M, "TR produces", "dt2");
            const H2 = L / s.bh; p.line(0, H2 / s.tot, H2, 0, "k2d"); p.dot(H2, 0, "B produces", "dt2");
          }
          note = `Türkiye has the comparative advantage in <b>${aHaz ? "hazelnuts" : "machines"}</b>, Country B in <b>${aHaz ? "machines" : "hazelnuts"}</b>. ` +
            (inside ? "The terms of trade lie between the opportunity costs: both countries can consume beyond their PPFs (dashed trade lines)." : "The terms of trade are <b>outside</b> the range between the opportunity costs: one country would be better off not trading.");
          gainsA = inside ? "yes" : "no"; gainsB = gainsA;
        }
        return {
          svg: p.svg("Production possibilities and trade", [["k1", "Türkiye PPF"], ["k2", "Country B PPF"], ["k1d", "Türkiye with trade"], ["k2d", "B with trade"]]),
          read: tbl([row("Türkiye: cost of 1 machine", fmt(ocA, 2) + " t"), row("Türkiye: cost of 1 ton", fmt(1 / ocA, 2) + " machines"), row("B: cost of 1 machine", fmt(ocB, 2) + " t"), row("B: cost of 1 ton", fmt(1 / ocB, 2) + " machines"), row("Both gain from trade?", gainsA)]) + `<p class="note">${note}</p>`,
        };
      },
      tasks: ["Make Türkiye better at <b>both</b> goods (fewer hours for each than Country B). Does trade still pay?", "Find the range of terms of trade at which both countries gain. Move the slider outside it.", "Make the two countries' opportunity costs equal. What happens to the gains from trade?"],
    },
    derive: [
      "With L hours and a<sub>H</sub>, a<sub>M</sub> hours per unit, Türkiye's PPF is a<sub>H</sub>·H + a<sub>M</sub>·M = L: a straight line.",
      "Opportunity cost of a machine = a<sub>M</sub>/a<sub>H</sub> tons of hazelnuts (the slope of the PPF in hazelnut units).",
      "Comparing a<sub>M</sub>/a<sub>H</sub> with b<sub>M</sub>/b<sub>H</sub> tells us who makes machines more cheaply in terms of hazelnuts. That country specializes in machines; the other in hazelnuts.",
      "At terms of trade T tons per machine, the hazelnut specialist can turn H tons into H/T machines. This beats its own PPF if T is below its own cost of a machine.",
      "The machine specialist gains if T is above its own cost of a machine. So both gain only if <span class='math'>min(opportunity costs) &lt; T &lt; max(opportunity costs)</span>",
    ],
    exercises: [
      { type: "num", q: "In the example, what is the opportunity cost of one ton of hazelnuts in Türkiye (in machines)?", a: 0.25, e: "2 hours/8 hours = 0.25 machines." },
      { type: "mc", q: "In the example, which country has the comparative advantage in machines?", o: ["Türkiye", "Country B", "Neither", "Both"], a: 1, e: "A machine costs Country B 1 ton of hazelnuts, but costs Türkiye 4 tons." },
      { type: "mc", q: "Which terms of trade benefit both countries in the example?", o: ["0.5 tons per machine", "2.5 tons per machine", "5 tons per machine", "10 tons per machine"], a: 1, e: "It must lie between 1 and 4 tons per machine." },
      { type: "mc", q: "A country with an absolute advantage in both goods…", o: ["cannot gain from trade", "still gains by specializing in its comparative-advantage good", "should produce everything itself", "has a comparative advantage in both goods"], a: 1, e: "Comparative advantage depends on opportunity costs, which cannot be lower in both goods." },
    ],
    summary: ["Comparative advantage = lower opportunity cost, not fewer resources.", "Specialization plus trade lets both countries consume beyond their PPFs.", "Both gain only if the terms of trade lie between their opportunity costs.", "Every country has a comparative advantage in something."],
  });

  /* ================= Tariffs and quotas ================= */
  Sim.add("tariff", {
    title: "Tariffs and import quotas",
    blurb: "Who gains and who loses when a small open economy restricts imports.",
    minutes: "Full lesson: about 25 minutes",
    concepts: `
      <p>A small open economy takes the <b>world price</b> P<sub>w</sub> as given. If P<sub>w</sub> is below the domestic no-trade price, the country <b>imports</b> the difference between domestic demand and domestic supply.</p>
      <ul><li>A <b>tariff</b> is a tax on imports. It raises the domestic price to P<sub>w</sub> + t, increases domestic production, reduces consumption and imports, and raises government revenue.</li>
      <li>An <b>import quota</b> limits the quantity of imports. It raises the domestic price like a tariff, but the gap between domestic and world prices goes to whoever holds the import licenses (<b>quota rents</b>), not to the government.</li>
      <li>Both create <b>deadweight losses</b>: a production loss (too costly domestic output) and a consumption loss (buyers priced out).</li></ul>`,
    example: `
      <p>Domestic market: Q<sub>d</sub> = 120 − 4P, Q<sub>s</sub> = −30 + 6P (no-trade price 15 TL). The world price is <b>10 TL</b>.</p>
      <ul><li>Free trade: Q<sub>d</sub> = 80, Q<sub>s</sub> = 30, imports = <b>50</b>.</li>
      <li>Tariff of <b>2 TL</b>: domestic price 12; Q<sub>d</sub> = 72, Q<sub>s</sub> = 42, imports = <b>30</b>.</li>
      <li>Tariff revenue = 2 × 30 = <b>60</b>. Deadweight loss = ½ × 2 × (42 − 30) + ½ × 2 × (80 − 72) = 12 + 8 = <b>20</b>.</li></ul>
      <p>A quota of 30 units would produce the same price and quantities, but the 60 would go to license holders as quota rents.</p>`,
    explore: {
      params: [
        { k: "pw", label: "World price", min: 3, max: 15, step: 0.5, val: 10, show: (v) => fmt(v, 1) + " TL" },
        { k: "m", label: "Policy", type: "choice", opts: [["free", "Free trade"], ["tar", "Tariff"], ["quo", "Quota"]], val: "tar" },
        { k: "t", label: "Tariff per unit", min: 0, max: 10, step: 0.5, val: 2, when: (s) => s.m === "tar", show: (v) => fmt(v, 1) + " TL" },
        { k: "qq", label: "Import quota", min: 0, max: 100, step: 5, val: 30, when: (s) => s.m === "quo" },
      ],
      view(s) {
        const Qd = (P) => 120 - 4 * P, Qs = (P) => Math.max(0, -30 + 6 * P);
        let P = s.pw;
        if (s.m === "tar") P = Math.min(15, s.pw + s.t);
        if (s.m === "quo") P = Math.max(s.pw, Math.min(15, (150 - s.qq) / 10));
        const d0 = Qd(s.pw), s0 = Qs(s.pw), d1 = Qd(P), s1 = Qs(P), imp = d1 - s1, wedge = P - s.pw;
        const p = plot({ xmax: 130, ymax: 32, xlab: "Quantity", ylab: "Price (TL)" });
        if (wedge > 0) {
          p.rect(s1, s.pw, d1, P, s.m === "quo" ? "a5" : "a4");
          p.area([[s0, s.pw], [s1, P], [s1, s.pw]], "a3").area([[d1, P], [d0, s.pw], [d1, s.pw]], "a3");
        }
        p.curve((q) => (120 - q) / 4, 0, 130, "k1").curve((q) => (q + 30) / 6, 0, 130, "k2").hline(s.pw, "k6", "world price");
        if (wedge > 0) p.hline(P, "k4", "domestic price");
        p.dot(s1, P, "Qs").dot(d1, P, "Qd");
        const cs = (q, pr) => 0.5 * (30 - pr) * q, csLoss = cs(d0, s.pw) - cs(d1, P), psGain = 0.5 * (P - s.pw) * (s0 + s1) - 0;
        const dwl = 0.5 * wedge * (s1 - s0) + 0.5 * wedge * (d0 - d1);
        return {
          svg: p.svg("Tariff or quota in a small open economy", [["k1", "Domestic demand"], ["k2", "Domestic supply"]]),
          read: tbl([row("Domestic price", tl(P)), row("Domestic production", fmt(s1, 1)), row("Consumption", fmt(d1, 1)), row("Imports", fmt(imp, 1)), row(s.m === "quo" ? "Quota rents" : "Tariff revenue", fmt(wedge * imp, 1)), row("Loss of consumer surplus", fmt(csLoss, 1)), row("Gain in producer surplus", fmt(psGain, 1)), row("Deadweight loss", fmt(dwl, 1))]) +
            `<p class="note"><span class="sw1" style="background:var(--${s.m === "quo" ? "a5" : "a4"})"></span>${s.m === "quo" ? "quota rents" : "tariff revenue"} <span class="sw1" style="background:var(--a3)"></span>deadweight losses</p>`,
        };
      },
      tasks: ["Raise the tariff until imports reach zero. What is this tariff called?", "Set a quota of 30 and compare with a tariff of 2 TL. What is the same, and what is different?", "Lower the world price. Who gains from cheaper imports, and who loses?"],
    },
    derive: [
      "Free trade: domestic price = P<sub>w</sub>; imports M = Q<sub>d</sub>(P<sub>w</sub>) − Q<sub>s</sub>(P<sub>w</sub>).",
      "With a tariff t the domestic price becomes P<sub>w</sub> + t (until imports reach zero at the no-trade price).",
      "Consumers lose CS on all units: the trapezoid between the two prices. Producers gain PS: the trapezoid to the left of the supply curve.",
      "The government collects t × M<sub>t</sub>. The remaining loss consists of two triangles: <span class='math'>DWL = ½ t (Q<sub>s,t</sub> − Q<sub>s,0</sub>) + ½ t (Q<sub>d,0</sub> − Q<sub>d,t</sub>)</span>",
      "A quota M̄ sets the domestic price where Q<sub>d</sub>(P) − Q<sub>s</sub>(P) = M̄. Here 150 − 10P = M̄ ⟹ P = (150 − M̄)/10.",
    ],
    exercises: [
      { type: "num", q: "World price 10 TL, tariff 2 TL. How many units are imported?", a: 30, e: "Domestic price 12: Q<sub>d</sub> = 72, Q<sub>s</sub> = 42 ⟹ imports 30." },
      { type: "num", q: "In the same case, what is the total deadweight loss?", a: 20, e: "½ × 2 × 12 + ½ × 2 × 8 = 20." },
      { type: "num", q: "World price 10 TL. Which import quota produces a domestic price of 13 TL?", a: 20, e: "150 − 10 × 13 = 20 units." },
      { type: "mc", q: "The main difference between a tariff and an equivalent quota is that…", o: ["the quota leads to a lower domestic price", "the quota's price gap goes to license holders instead of the government", "the tariff has no deadweight loss", "the quota increases imports"], a: 1, e: "Same price and quantities, but tariff revenue becomes quota rents." },
    ],
    summary: ["Small open economies take the world price as given and import the excess demand.", "Tariffs raise the domestic price, help domestic producers, hurt consumers and raise revenue.", "Quotas have the same price effects; the revenue becomes quota rents.", "Both create production and consumption deadweight losses."],
  });
})();
