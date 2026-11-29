/* Lessons A: marginal analysis, PPF, circular flow, supply and demand, price controls, taxes, externalities */
(function () {
  const { plot, fmt, tl, pct } = Sim;
  const row = (k, v) => `<tr><td>${k}</td><td>${v}</td></tr>`;
  const tbl = (rows) => `<table>${rows.join("")}</table>`;

  /* ================= Marginal analysis ================= */
  Sim.add("marginal", {
    title: "Thinking at the margin",
    blurb: "Optimal decisions are made where marginal benefit equals marginal cost.",
    minutes: "Full lesson: about 20 minutes",
    concepts: `
      <p>Economics studies how people make choices under <b>scarcity</b>. Three ideas organize the course:</p>
      <ol><li><b>People are rational:</b> they use the information they have to pursue their goals.</li>
      <li><b>People respond to incentives:</b> when costs or benefits change, behavior changes.</li>
      <li><b>Optimal decisions are made at the margin:</b> the question is rarely "all or nothing" but "a little more or a little less".</li></ol>
      <p>The <b>marginal benefit</b> (MB) of an action is the additional benefit from doing it one more time; the <b>marginal cost</b> (MC) is the additional cost. Keep going while MB &gt; MC; stop where <b>MB = MC</b>.</p>
      <div class="box"><b>Economic models</b> simplify reality to answer a question. We state assumptions, form a hypothesis and test it with data. <b>Positive</b> statements ("a higher minimum wage reduces teenage employment") can be tested; <b>normative</b> statements ("the minimum wage should be higher") involve value judgments.</div>`,
    example: `
      <p>A bakery in Bandırma decides how many extra batches of <i>simit</i> to bake each morning. The extra revenue from batch <i>Q</i> falls as the shop saturates its customers, while the extra cost rises as the oven runs longer:</p>
      <div class="math">MB(Q) = 100 − 5Q &nbsp;&nbsp;&nbsp; MC(Q) = 20 + 3Q &nbsp;&nbsp; (TL per batch)</div>
      <table class="t"><tr><th>Batch</th><th>MB</th><th>MC</th><th>MB − MC</th><th>Decision</th></tr>
      <tr><td>4</td><td>80</td><td>32</td><td>+48</td><td>bake it</td></tr>
      <tr><td>8</td><td>60</td><td>44</td><td>+16</td><td>bake it</td></tr>
      <tr><td>10</td><td>50</td><td>50</td><td>0</td><td>last batch worth baking</td></tr>
      <tr><td>12</td><td>40</td><td>56</td><td>−16</td><td>do not bake</td></tr></table>
      <p>The optimum is <b>Q* = 10</b>. The total net benefit is the area between MB and MC up to Q*: ½ × (100 − 20) × 10 = <b>400 TL</b>.</p>`,
    explore: {
      params: [
        { k: "a", label: "MB intercept", min: 40, max: 140, step: 2, val: 100 },
        { k: "b", label: "MB slope (falls by)", min: 1, max: 10, step: 0.5, val: 5 },
        { k: "c", label: "MC intercept", min: 0, max: 60, step: 2, val: 20 },
        { k: "d", label: "MC slope (rises by)", min: 1, max: 10, step: 0.5, val: 3 },
        { k: "q", label: "Your choice: Q", min: 0, max: 30, step: 1, val: 6 },
      ],
      view(s) {
        const MB = (q) => s.a - s.b * q, MC = (q) => s.c + s.d * q;
        const qs = Math.max(0, (s.a - s.c) / (s.b + s.d)), NB = (q) => (s.a - s.c) * q - ((s.b + s.d) * q * q) / 2;
        const p = plot({ xmax: 30, ymax: 160, xlab: "Quantity Q (batches)", ylab: "TL per batch" });
        const band = (a, b) => { const top = [], bot = []; for (let i = 0; i <= 40; i++) { const x = a + ((b - a) * i) / 40; top.push([x, MB(x)]); bot.unshift([x, MC(x)]); } return top.concat(bot); };
        p.area(band(0, Math.min(s.q, qs)), "a4");
        if (s.q > qs) p.area(band(qs, s.q), "a3");
        p.curve(MB, 0, 30, "k1").curve(MC, 0, 30, "k2").vline(s.q, "k4");
        p.dot(qs, MB(qs), "MB = MC").guide(qs, MB(qs));
        const adv = s.q < qs - 1e-9 ? "MB &gt; MC: one more unit adds net benefit. Increase Q." : s.q > qs + 1 - 1e-9 ? "MB &lt; MC: the last unit lost money. Decrease Q." : "You are at (or next to) the optimum.";
        return {
          svg: p.svg("Marginal benefit and marginal cost", [["k1", "MB"], ["k2", "MC"], ["k4", "your Q"]]),
          read: tbl([row("MB at your Q", tl(MB(s.q))), row("MC at your Q", tl(MC(s.q))), row("Net benefit at your Q", tl(NB(s.q))), row("Optimal Q*", fmt(qs)), row("Maximum net benefit", tl(NB(qs)))]) + `<p class="note">${adv} Green area: net benefit gained; red area: net benefit lost by going too far.</p>`,
        };
      },
      tasks: ["Move <b>Your choice: Q</b> step by step from 0 and watch the net benefit. Where does it stop rising?", "Raise the MC intercept (for example, flour becomes more expensive). What happens to Q*?", "Make MB flatter (smaller slope). Does Q* rise or fall? Why?"],
    },
    derive: [
      "Net benefit from producing Q units is the sum of the gaps between marginal benefit and marginal cost: NB(Q) = Σ [MB(q) − MC(q)].",
      "Each additional unit changes net benefit by MB(Q) − MC(Q). While this is positive, increasing Q raises NB.",
      "Net benefit stops rising when the last unit adds nothing: <span class='math'>MB(Q*) = MC(Q*)</span>",
      "With MB = a − bQ and MC = c + dQ: a − bQ* = c + dQ* ⟹ <b>Q* = (a − c)/(b + d)</b>.",
      "The maximum net benefit is the triangle between the curves: NB* = ½ (a − c) Q*. Producing beyond Q* adds units whose cost exceeds their benefit.",
    ],
    exercises: [
      { type: "num", q: "MB = 84 − 4Q and MC = 12 + 2Q. What is the optimal quantity Q*?", a: 12, e: "84 − 4Q = 12 + 2Q ⟹ 72 = 6Q ⟹ Q* = 12.", h: "Set MB equal to MC." },
      { type: "num", q: "In the same problem, what is the maximum total net benefit?", a: 432, unit: "TL", e: "½ × (84 − 12) × 12 = 432 TL.", h: "Area of the triangle between MB and MC from 0 to Q*." },
      { type: "mc", q: "At the current output, MB = 70 TL and MC = 55 TL. The firm should…", o: ["reduce output", "increase output", "keep output unchanged", "shut down"], a: 1, e: "The next unit adds 15 TL more benefit than cost, so producing more raises net benefit." },
      { type: "mc", q: "Which statement is <b>normative</b>?", o: ["Higher fuel taxes reduce fuel consumption.", "Türkiye should cut the VAT on food.", "Rent ceilings create shortages.", "Inflation lowers real wages when nominal wages are fixed."], a: 1, e: "\"Should\" expresses a value judgment; the others can, in principle, be tested with data." },
    ],
    summary: ["Economics is about choices under scarcity: people are rational, respond to incentives and decide at the margin.", "Increase an activity while MB &gt; MC; the optimum is where <b>MB = MC</b>.", "Net benefit is the area between MB and MC; going past the optimum adds losses.", "Positive statements can be tested; normative statements involve values."],
  });

  /* ================= PPF ================= */
  const ppfY = (x, s) => s.ym * Math.pow(Math.max(0, 1 - Math.pow(x / s.xm, s.k)), 1 / s.k);
  Sim.add("ppf", {
    title: "Scarcity and the production possibilities frontier",
    blurb: "Trade-offs, opportunity cost and economic growth on the PPF.",
    minutes: "Full lesson: about 25 minutes",
    concepts: `
      <p>Resources (land, labor, capital, entrepreneurial ability) are <b>scarce</b>, so producing more of one good means producing less of another. The <b>production possibilities frontier (PPF)</b> shows the maximum combinations of two goods an economy can produce with its resources and technology.</p>
      <ul><li>Points <b>on</b> the PPF are efficient; points <b>inside</b> it waste resources (unemployment, idle factories); points <b>outside</b> it are unattainable today.</li>
      <li>The <b>opportunity cost</b> of a good is what you give up to get it. On the PPF it is the (absolute) slope.</li>
      <li>A PPF that is <b>bowed outward</b> shows <b>increasing opportunity cost</b>: resources are not equally suited to both goods, so each extra unit of one good costs more of the other.</li>
      <li><b>Economic growth</b> (more resources or better technology) shifts the PPF outward.</li></ul>`,
    example: `
      <p>An economy produces tractors and wheat:</p>
      <table class="t"><tr><th>Point</th><th>Tractors</th><th>Wheat (thousand tons)</th><th>Opportunity cost of the next tractor</th></tr>
      <tr><td>A</td><td>0</td><td>100</td><td>5</td></tr><tr><td>B</td><td>1</td><td>95</td><td>10</td></tr>
      <tr><td>C</td><td>2</td><td>85</td><td>25</td></tr><tr><td>D</td><td>3</td><td>60</td><td>60</td></tr><tr><td>E</td><td>4</td><td>0</td><td>–</td></tr></table>
      <p>The first tractor costs only 5 thousand tons of wheat because it uses workers and land poorly suited to farming. The fourth costs 60, because by then the best farmland is being converted. Rising opportunity cost makes the PPF <b>bowed outward</b>.</p>`,
    explore: {
      params: [
        { k: "k", label: "Curvature (1 = straight line)", min: 1, max: 3, step: 0.1, val: 2 },
        { k: "xm", label: "Maximum tractors", min: 20, max: 60, step: 1, val: 40 },
        { k: "ym", label: "Maximum wheat", min: 50, max: 150, step: 5, val: 100 },
        { k: "x", label: "Tractors produced", min: 0, max: 60, step: 1, val: 20 },
        { k: "u", label: "Resources employed", min: 50, max: 100, step: 5, val: 100, show: (v) => v + "%" },
        { k: "g", label: "Economic growth", min: 0, max: 40, step: 5, val: 0, show: (v) => "+" + v + "%" },
      ],
      view(s) {
        const x = Math.min(s.x, s.xm), y = ppfY(x, s), h = 0.01;
        const oc = (ppfY(Math.max(0, x - h), s) - ppfY(Math.min(s.xm, x + h), s)) / (Math.min(s.xm, x + h) - Math.max(0, x - h));
        const next5 = ppfY(x, s) - ppfY(Math.min(s.xm, x + 5), s);
        const p = plot({ xmax: 90, ymax: 220, xlab: "Tractors", ylab: "Wheat (thousand tons)" });
        if (s.g > 0) { const t = { ...s, xm: s.xm * (1 + s.g / 100), ym: s.ym * (1 + s.g / 100) }; p.curve((v) => ppfY(v, t), 0, t.xm, "k3"); }
        p.curve((v) => ppfY(v, s), 0, s.xm, "k1");
        p.dot(x, y, "on PPF").guide(x, y);
        if (s.u < 100) p.dot((x * s.u) / 100, (y * s.u) / 100, "actual", "dt2");
        return {
          svg: p.svg("Production possibilities frontier", [["k1", "PPF"], ...(s.g ? [["k3", "PPF after growth"]] : [])]),
          read: tbl([row("Wheat on the PPF", fmt(y, 1)), row("Opportunity cost of one more tractor", fmt(oc, 2) + " wheat"), row("Cost of the next 5 tractors", fmt(next5, 1) + " wheat"), row("Actual output", s.u < 100 ? `${fmt((x * s.u) / 100, 1)} tractors, ${fmt((y * s.u) / 100, 1)} wheat` : "on the frontier")]) + `<p class="note">${s.k > 1.05 ? "Bowed-out PPF: opportunity cost rises as you produce more tractors." : "Straight-line PPF: constant opportunity cost."}</p>`,
        };
      },
      tasks: ["With curvature 2, move tractors from 0 to 40. How does the opportunity cost change?", "Set curvature to 1. What happens to the opportunity cost now? What would that assume about resources?", "Lower <b>resources employed</b> to 80%. Where is actual output? What could cause this?", "Add 20% growth. Which combinations become attainable?"],
    },
    derive: [
      "Moving along the PPF from point 1 to point 2, the economy gains ΔX tractors and gives up −ΔY wheat.",
      "Opportunity cost of one tractor = (wheat given up)/(tractors gained) = −ΔY/ΔX, which is the absolute value of the slope of the PPF.",
      "If every resource were equally productive in both goods, each tractor would cost the same amount of wheat: the PPF would be a straight line, Y = Y<sub>max</sub> − (Y<sub>max</sub>/X<sub>max</sub>)X, with constant opportunity cost Y<sub>max</sub>/X<sub>max</sub>.",
      "In reality resources are specialized. The first tractors use the resources least suited to farming, so they cost little wheat; later tractors pull in prime farmland and skilled farmers, so they cost more. The slope gets steeper: the PPF is <b>concave (bowed out)</b>.",
      "Opportunity cost of wheat is the reciprocal: one ton of wheat costs ΔX/ΔY tractors.",
    ],
    exercises: [
      { type: "num", q: "Using the example table, what is the opportunity cost of moving from 2 to 3 tractors?", a: 25, unit: "thousand tons of wheat", e: "Wheat falls from 85 to 60: 25 thousand tons." },
      { type: "num", q: "A straight-line PPF runs from 200 tons of wheat (no tractors) to 50 tractors (no wheat). What is the opportunity cost of one tractor?", a: 4, unit: "tons of wheat", e: "200/50 = 4 tons of wheat per tractor, constant along the line." },
      { type: "mc", q: "A point inside the PPF means…", o: ["the economy is producing efficiently", "some resources are unemployed or used inefficiently", "the economy has grown", "the point is unattainable"], a: 1, e: "Inside points leave output on the table: more of one good is possible without less of the other." },
      { type: "mc", q: "Why is the PPF usually bowed outward?", o: ["Because of economic growth", "Because resources are not equally suited to producing both goods", "Because of inflation", "Because consumers prefer one good"], a: 1, e: "Specialized resources make opportunity cost rise as production shifts toward one good." },
    ],
    summary: ["Scarcity forces trade-offs; the PPF shows the best combinations attainable.", "Opportunity cost = the slope of the PPF (what you give up for one more unit).", "Bowed-out PPF ⟹ increasing opportunity cost, because resources are specialized.", "Inside points are inefficient; outside points are unattainable; growth shifts the PPF out."],
  });

  /* ================= Circular flow ================= */
  Sim.add("circular", {
    title: "The market system and the circular flow",
    blurb: "How households and businesses are linked through product and resource markets.",
    minutes: "Full lesson: about 20 minutes",
    concepts: `
      <p>A <b>market system</b> relies on private property, freedom of enterprise and choice, self-interest, competition, and prices. Markets answer the <b>five fundamental questions</b>: What will be produced? How? Who gets the output? How will the system accommodate change? How will it promote progress?</p>
      <p>The <b>circular flow diagram</b> shows two groups of decision makers and two markets:</p>
      <ul><li><b>Households</b> own resources (land, labor, capital, entrepreneurial ability) and sell them in the <b>resource market</b>. They buy goods and services in the <b>product market</b>.</li>
      <li><b>Businesses</b> buy resources in the resource market and sell output in the product market.</li>
      <li><b>Real flows</b> (resources, goods and services) go one way; <b>money flows</b> (income and spending) go the other.</li></ul>`,
    example: `
      <p>Suppose in one year businesses pay <b>600</b> in wages, <b>100</b> in rent, <b>100</b> in interest and <b>200</b> in profits (all in billion TL).</p>
      <ul><li>Household income = 600 + 100 + 100 + 200 = <b>1,000</b>.</li>
      <li>If households spend all of it, consumption spending in the product market is 1,000, which is exactly businesses' revenue.</li>
      <li>That revenue is what businesses use to pay for resources again: the flow is <b>circular</b>.</li></ul>
      <p>Every lira of spending is someone's income: <b>total spending = total income</b>.</p>`,
    explore: {
      params: [
        { k: "w", label: "Wages", min: 0, max: 1500, step: 50, val: 600 },
        { k: "r", label: "Rent", min: 0, max: 400, step: 25, val: 100 },
        { k: "i", label: "Interest", min: 0, max: 400, step: 25, val: 100 },
        { k: "pr", label: "Profits", min: 0, max: 600, step: 25, val: 200 },
        { k: "sv", label: "Share of income saved", min: 0, max: 30, step: 5, val: 0, show: (v) => v + "%" },
        { k: "real", type: "check", label: "Show real flows", val: true },
      ],
      view(s) {
        const Y = s.w + s.r + s.i + s.pr, C = Y * (1 - s.sv / 100);
        const box = (x, y, w, h, t) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" class="box-n"/><text x="${x + w / 2}" y="${y + h / 2 + 5}" class="lb b" text-anchor="middle">${t}</text>`;
        const arrow = (d, cls, label, lx, ly) => `<path d="${d}" class="arr ${cls}" marker-end="url(#ah-${cls})"/>${label ? `<text x="${lx}" y="${ly}" class="lb" text-anchor="middle">${label}</text>` : ""}`;
        const mk = (c) => `<marker id="ah-${c}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--${c === "k1" ? "c1" : "c3"})"/></marker>`;
        let g = `<defs>${mk("k1")}${mk("k3")}</defs>`;
        g += box(215, 20, 170, 54, "Product market") + box(215, 326, 170, 54, "Resource market") + box(20, 173, 150, 54, "Households") + box(430, 173, 150, 54, "Businesses");
        // money flows (counterclockwise): households → product market → businesses → resource market → households
        g += arrow("M 70 173 C 70 90, 150 52, 213 52", "k1", `Spending ${fmt(C, 0)}`, 112, 96);
        g += arrow("M 387 52 C 450 52, 530 90, 530 171", "k1", `Revenue ${fmt(C, 0)}`, 500, 96);
        g += arrow("M 530 229 C 530 310, 450 352, 387 352", "k1", `Costs ${fmt(Y, 0)}`, 503, 318);
        g += arrow("M 213 352 C 150 352, 70 310, 70 229", "k1", `Income ${fmt(Y, 0)}`, 108, 318);
        if (s.real) {
          g += arrow("M 213 64 C 160 70, 120 110, 112 171", "k3", "goods &amp; services", 200, 130);
          g += arrow("M 470 171 C 460 110, 430 70, 387 64", "k3", "goods &amp; services", 410, 130);
          g += arrow("M 112 229 C 120 290, 160 330, 213 340", "k3", "land, labor, capital, entrepreneurship", 300, 290);
          g += arrow("M 387 340 C 430 330, 460 290, 470 229", "k3", "", 0, 0);
        }
        const svg = `<svg viewBox="0 0 600 400" class="fig" role="img" aria-label="Circular flow diagram"><title>Circular flow diagram</title>${g}</svg>`;
        return {
          svg,
          read: tbl([row("Household income", fmt(Y, 0)), row("Consumption spending", fmt(C, 0)), row("Saving", fmt(Y - C, 0)), row("Business revenue", fmt(C, 0))]) +
            `<p class="note"><span class="sw1" style="background:var(--c1)"></span>money flows &nbsp; <span class="sw1" style="background:var(--c3)"></span>real flows. ${s.sv > 0 ? "With saving, business revenue falls short of the income paid out. The gap must return as spending (for example, investment financed by saving) or production will shrink." : "All income is spent, so revenue equals income."}</p>`,
        };
      },
      tasks: ["Raise wages. Which money flows change, and by how much?", "Turn on saving (10%). Why can revenue now fall short of income? What would have to happen to keep the flow constant?", "Follow one lira from a household's wage to a business's revenue and back."],
    },
    derive: [
      "Business costs are the payments for resources: wages + rent + interest + profits.",
      "Each of those payments is income to the household that owns the resource: <b>income = wages + rent + interest + profits</b>.",
      "In the simple model households spend all income on goods and services: spending = income.",
      "Spending is revenue for businesses: revenue = spending = income.",
      "So in the simple model the money flow is a closed loop: <span class='math'>total spending = total income = total value of output</span> This identity is the basis of national income accounting in macroeconomics.",
    ],
    exercises: [
      { type: "num", q: "Wages 700, rent 80, interest 120, profits 300 (billion TL). What is total household income?", a: 1200, e: "700 + 80 + 120 + 300 = 1,200." },
      { type: "mc", q: "In the resource market, households are…", o: ["buyers", "sellers", "neither", "the government"], a: 1, e: "Households own resources and sell them to businesses." },
      { type: "mc", q: "Which flow goes from businesses to households through the product market?", o: ["Consumption spending", "Goods and services", "Labor", "Wages"], a: 1, e: "Real flow: businesses deliver goods and services to households; money flows the other way." },
      { type: "mc", q: "Which is <b>not</b> a characteristic of the market system?", o: ["Private property", "Central planning of output", "Competition", "Self-interest"], a: 1, e: "Central planning characterizes a command system." },
    ],
    summary: ["The market system rests on private property, freedom, self-interest, competition and prices.", "Households sell resources and buy products; businesses buy resources and sell products.", "Real flows and money flows move in opposite directions.", "In the simple model, total spending = total income = value of output."],
  });

  /* ================= Supply and demand ================= */
  const sdQ = (s) => { const P = (150 + s.dD - s.dS) / 10; return { P, Q: 120 + s.dD - 4 * P }; };
  Sim.add("sd", {
    title: "Demand, supply and market equilibrium",
    blurb: "Where prices come from, and what happens when demand or supply shifts.",
    minutes: "Full lesson: about 30 minutes",
    concepts: `
      <p><b>Law of demand:</b> other things equal, as price rises, quantity demanded falls. <b>Law of supply:</b> as price rises, quantity supplied rises.</p>
      <div class="box"><b>Change in quantity demanded</b> = a movement <i>along</i> the curve, caused only by the good's own price. <b>Change in demand</b> = a <i>shift</i> of the curve, caused by anything else.</div>
      <ul><li><b>Demand shifters:</b> income (normal and inferior goods), prices of substitutes and complements, tastes, number of buyers, expected future prices.</li>
      <li><b>Supply shifters:</b> input prices, technology, prices of other goods the firm could produce, number of sellers, expected future prices, taxes and subsidies.</li></ul>
      <p><b>Equilibrium</b> is the price at which quantity demanded equals quantity supplied. Above it there is a <b>surplus</b>; below it a <b>shortage</b>. Surpluses push prices down, shortages push them up.</p>`,
    example: `
      <p>The daily market for <i>simit</i> in a town (quantities in hundreds, price in TL):</p>
      <div class="math">Q<sub>d</sub> = 120 − 4P &nbsp;&nbsp;&nbsp; Q<sub>s</sub> = −30 + 6P</div>
      <p>Setting Q<sub>d</sub> = Q<sub>s</sub>: 120 − 4P = −30 + 6P ⟹ 150 = 10P ⟹ <b>P* = 15 TL</b>, and Q* = 120 − 60 = <b>60</b>.</p>
      <p>At P = 10 TL: Q<sub>d</sub> = 80 and Q<sub>s</sub> = 30, a <b>shortage of 50</b>. Buyers compete for scarce simit and bid the price up toward 15 TL.</p>
      <p>If incomes rise and demand becomes Q<sub>d</sub> = 140 − 4P: 140 − 4P = −30 + 6P ⟹ P* = 17, Q* = 72. Both price and quantity rise.</p>`,
    explore: {
      params: [
        { k: "dD", label: "Shift in demand", min: -40, max: 40, step: 5, val: 0, show: (v) => (v > 0 ? "+" : "") + v },
        { k: "dS", label: "Shift in supply", min: -40, max: 40, step: 5, val: 0, show: (v) => (v > 0 ? "+" : "") + v },
        { k: "fix", type: "check", label: "Set the price yourself", val: false },
        { k: "p", label: "Price", min: 5, max: 30, step: 0.5, val: 10, when: (s) => s.fix, show: (v) => fmt(v, 1) + " TL" },
      ],
      view(s) {
        const e = sdQ(s), Dinv = (q) => (120 + s.dD - q) / 4, Sinv = (q) => (q + 30 - s.dS) / 6;
        const p = plot({ xmax: 180, ymax: 40, xlab: "Quantity (hundreds per day)", ylab: "Price (TL)" });
        if (s.dD) p.curve((q) => (120 - q) / 4, 0, 180, "k1d");
        if (s.dS) p.curve((q) => (q + 30) / 6, 0, 180, "k2d");
        p.curve(Dinv, 0, 180, "k1").curve(Sinv, 0, 180, "k2");
        let extra = "";
        if (s.fix) {
          const qd = Math.max(0, 120 + s.dD - 4 * s.p), qs = Math.max(0, -30 + s.dS + 6 * s.p);
          p.hline(s.p, "k4").dot(qd, s.p, "Qd").dot(qs, s.p, "Qs");
          extra = row("Quantity demanded", fmt(qd, 1)) + row("Quantity supplied", fmt(qs, 1)) + row(qd > qs ? "Shortage" : qd < qs ? "Surplus" : "Market clears", fmt(Math.abs(qd - qs), 1));
        }
        p.dot(e.Q, e.P, "E").guide(e.Q, e.P);
        return {
          svg: p.svg("Supply and demand", [["k1", "Demand"], ["k2", "Supply"], ...(s.dD || s.dS ? [["k1d", "original curves"]] : [])]),
          read: tbl([row("Equilibrium price", tl(e.P)), row("Equilibrium quantity", fmt(e.Q, 1)), extra]) + `<p class="note">${s.fix ? (s.p < e.P ? "Below equilibrium, buyers compete for the scarce good: the price tends to rise." : s.p > e.P ? "Above equilibrium, sellers cannot sell everything: the price tends to fall." : "") : "Shift the curves, then compare the new equilibrium with the original one."}</p>`,
        };
      },
      tasks: ["Increase demand by +20 (higher incomes). What happens to price and quantity?", "Decrease supply by −20 (flour becomes more expensive). Compare with the previous case.", "Shift both curves right by the same amount. Which variable is certain to change, and which is ambiguous?", "Tick <b>Set the price yourself</b> and choose 10 TL. How large is the shortage?"],
    },
    derive: [
      "Demand: Q<sub>d</sub> = a − bP. Supply: Q<sub>s</sub> = c + dP, with b, d &gt; 0.",
      "Equilibrium requires Q<sub>d</sub> = Q<sub>s</sub>: a − bP = c + dP.",
      "Solve for the price: <span class='math'>P* = (a − c)/(b + d)</span>",
      "Substitute back: Q* = a − bP* = (ad + bc)/(b + d).",
      "A demand increase raises a: both P* and Q* rise. A supply increase raises c: P* falls and Q* rises. When both shift, the direction of one variable depends on the relative sizes of the shifts.",
    ],
    exercises: [
      { type: "num", q: "Q<sub>d</sub> = 140 − 4P and Q<sub>s</sub> = −30 + 6P. What is the equilibrium price?", a: 17, unit: "TL", e: "140 − 4P = −30 + 6P ⟹ 170 = 10P ⟹ P* = 17." },
      { type: "num", q: "With the original market (Q<sub>d</sub> = 120 − 4P, Q<sub>s</sub> = −30 + 6P), how large is the shortage at P = 12?", a: 30, e: "Q<sub>d</sub> = 72, Q<sub>s</sub> = 42 ⟹ shortage = 30." },
      { type: "mc", q: "The price of tea rises. For sugar (a complement), this causes…", o: ["a movement along the sugar demand curve", "a leftward shift of sugar demand", "a rightward shift of sugar supply", "no change"], a: 1, e: "Complements are used together; costlier tea reduces demand for sugar at every price." },
      { type: "mc", q: "Demand rises and supply rises at the same time. Which is certain?", o: ["Price rises", "Price falls", "Quantity rises", "Quantity falls"], a: 2, e: "Both shifts raise quantity; their effects on price work in opposite directions." },
    ],
    summary: ["Demand slopes down, supply slopes up; their intersection is the equilibrium.", "Own price moves you <i>along</i> a curve; all other factors <i>shift</i> it.", "P* = (a − c)/(b + d) for linear curves.", "Shortages push prices up, surpluses push them down."],
  });

  /* ================= Price controls ================= */
  const Pd = (q) => 30 - q / 4, Ps = (q) => 5 + q / 6;
  function welfare(pc) {
    const q = pc < 15 ? Math.max(0, -30 + 6 * pc) : pc > 15 ? Math.max(0, 120 - 4 * pc) : 60, price = pc === 15 ? 15 : pc;
    const cs = 30 * q - (q * q) / 8 - price * q, ps = price * q - 5 * q - (q * q) / 12;
    return { q, price, cs, ps, dwl: 750 - cs - ps };
  }
  Sim.add("controls", {
    title: "Efficiency and price controls",
    blurb: "Consumer and producer surplus, price ceilings, price floors and deadweight loss.",
    minutes: "Full lesson: about 30 minutes",
    concepts: `
      <p><b>Consumer surplus (CS)</b> is the difference between what buyers are willing to pay and what they actually pay: the area under the demand curve above the price. <b>Producer surplus (PS)</b> is the difference between the price and the sellers' marginal cost: the area above the supply curve below the price.</p>
      <p>A competitive market maximizes <b>total surplus</b> (CS + PS): it is <b>economically efficient</b>. Any policy that moves quantity away from equilibrium creates a <b>deadweight loss (DWL)</b>.</p>
      <ul><li><b>Price ceiling:</b> a legal maximum price. It binds only if set <i>below</i> equilibrium and causes a shortage. Example: limits on rent increases.</li>
      <li><b>Price floor:</b> a legal minimum price. It binds only if set <i>above</i> equilibrium and causes a surplus. Example: minimum wages, agricultural support prices.</li></ul>`,
    example: `
      <p>Use the market Q<sub>d</sub> = 120 − 4P, Q<sub>s</sub> = −30 + 6P (equilibrium P = 15, Q = 60). Demand reaches zero at P = 30, supply starts at P = 5.</p>
      <ul><li>Without controls: CS = ½(30 − 15)(60) = <b>450</b>, PS = ½(15 − 5)(60) = <b>300</b>, total surplus <b>750</b>.</li>
      <li><b>Ceiling at 12 TL:</b> sellers supply only 42, buyers want 72: shortage of 30. At Q = 42 buyers would pay up to 30 − 42/4 = 19.5.
        CS = 535.5, PS = 147, DWL = ½(19.5 − 12)(60 − 42) = <b>67.5</b>.</li></ul>
      <p>Some buyers gain from the lower price, but sellers lose more, and 18 units that were worth more to buyers than they cost to produce are no longer traded.</p>`,
    explore: {
      params: [
        { k: "m", label: "Policy", type: "choice", opts: [["none", "None"], ["ceil", "Price ceiling"], ["floor", "Price floor"]], val: "ceil" },
        { k: "pc", label: "Legal price", min: 5, max: 28, step: 0.5, val: 12, when: (s) => s.m !== "none", show: (v) => fmt(v, 1) + " TL" },
      ],
      view(s) {
        const pc = s.m === "none" || (s.m === "ceil" && s.pc >= 15) || (s.m === "floor" && s.pc <= 15) ? 15 : s.pc;
        const w = welfare(pc), q = w.q, price = w.price;
        const p = plot({ xmax: 120, ymax: 32, xlab: "Quantity", ylab: "Price (TL)" });
        p.area([[0, 30], [q, Pd(q)], [q, price], [0, price]], "a1").area([[0, price], [q, price], [q, Ps(q)], [0, 5]], "a2");
        if (q < 60) p.area([[q, Pd(q)], [60, 15], [q, Ps(q)]], "a3");
        p.curve(Pd, 0, 120, "k1").curve(Ps, 0, 120, "k2");
        if (s.m !== "none") p.hline(s.pc, "k4", s.m === "ceil" ? "ceiling" : "floor");
        p.dot(60, 15, "E");
        const qd = 120 - 4 * s.pc, qs = -30 + 6 * s.pc;
        const binding = pc !== 15;
        return {
          svg: p.svg("Consumer surplus, producer surplus and deadweight loss", [["k1", "Demand"], ["k2", "Supply"]]),
          read: tbl([row("Quantity traded", fmt(q, 1)), row("Consumer surplus", fmt(w.cs, 1)), row("Producer surplus", fmt(w.ps, 1)), row("Total surplus", fmt(w.cs + w.ps, 1)), row("Deadweight loss", fmt(w.dwl, 1)),
            binding ? row(s.m === "ceil" ? "Shortage" : "Surplus", fmt(Math.abs(qd - qs), 1)) : ""]) +
            `<p class="note"><span class="sw1" style="background:var(--a1)"></span>CS <span class="sw1" style="background:var(--a2)"></span>PS <span class="sw1" style="background:var(--a3)"></span>DWL. ${s.m !== "none" && !binding ? "This control is <b>not binding</b>: the market price is already on the permitted side." : ""}${s.m === "ceil" && binding ? " CS assumes the scarce units go to the buyers who value them most; with queues or black markets the loss is larger." : ""}</p>`,
        };
      },
      tasks: ["Set a ceiling and move it from 15 down to 8 TL. How do CS and PS change? Is CS always higher than without the ceiling?", "Set a ceiling at 18 TL. Why does nothing happen?", "Switch to a floor at 20 TL. Who gains, who loses, and how large is the surplus of unsold output?"],
    },
    derive: [
      "Inverse demand: P = 30 − Q/4. Inverse supply: P = 5 + Q/6. Equilibrium: Q = 60, P = 15.",
      "With a binding ceiling P<sub>c</sub> &lt; 15, the quantity traded is what sellers supply: Q = −30 + 6P<sub>c</sub>. With a binding floor P<sub>f</sub> &gt; 15, it is what buyers demand: Q = 120 − 4P<sub>f</sub>.",
      "CS = ∫<sub>0</sub><sup>Q</sup> (30 − q/4) dq − P·Q = 30Q − Q²/8 − PQ.",
      "PS = P·Q − ∫<sub>0</sub><sup>Q</sup> (5 + q/6) dq = PQ − 5Q − Q²/12.",
      "DWL = (maximum total surplus) − (CS + PS) = 750 − CS − PS. Geometrically, it is the triangle between demand and supply from Q to 60.",
    ],
    exercises: [
      { type: "num", q: "With a ceiling of 12 TL, what is the deadweight loss?", a: 67.5, e: "Q = 42; buyers value the 42nd unit at 19.5; DWL = ½ × (19.5 − 12) × (60 − 42) = 67.5." },
      { type: "num", q: "With a price floor of 18 TL, how many units are traded?", a: 48, e: "At 18 TL buyers want 120 − 72 = 48; sellers would offer 78, so only 48 are sold." },
      { type: "num", q: "With the floor of 18 TL, what is the deadweight loss?", a: 30, e: "At Q = 48 the supply price is 5 + 8 = 13; DWL = ½ × (18 − 13) × (60 − 48) = 30." },
      { type: "mc", q: "A price ceiling is binding only if it is set…", o: ["above the equilibrium price", "below the equilibrium price", "equal to the equilibrium price", "above the maximum willingness to pay"], a: 1, e: "A ceiling above equilibrium does not prevent the market from reaching equilibrium." },
    ],
    summary: ["CS: area below demand and above price; PS: area above supply and below price.", "Competitive equilibrium maximizes total surplus.", "Binding ceilings (below P*) cause shortages; binding floors (above P*) cause surpluses.", "Both create a deadweight loss: mutually beneficial trades that no longer happen."],
  });

  /* ================= Taxes ================= */
  Sim.add("tax", {
    title: "Taxes: who really pays?",
    blurb: "Tax incidence, tax revenue and deadweight loss with a per-unit tax.",
    minutes: "Full lesson: about 30 minutes",
    concepts: `
      <p>A <b>per-unit tax</b> (for example, a special consumption tax of <i>t</i> TL per liter) drives a wedge between the price buyers pay (P<sub>b</sub>) and the price sellers keep (P<sub>s</sub>): P<sub>b</sub> − P<sub>s</sub> = t.</p>
      <ul><li><b>Tax incidence</b> is the actual division of the tax burden. It does <b>not</b> depend on who legally pays the tax.</li>
      <li>The side of the market that is <b>less elastic</b> (less able to respond) bears <b>more</b> of the burden.</li>
      <li>The tax reduces the quantity traded and creates a <b>deadweight loss</b> (excess burden): the lost surplus beyond the revenue collected.</li></ul>`,
    example: `
      <p>Market: Q<sub>d</sub> = 120 − 4P, Q<sub>s</sub> = −30 + 6P (P* = 15, Q* = 60). The government imposes <b>t = 5 TL</b> per unit on sellers.</p>
      <p>Sellers receive P<sub>s</sub> = P<sub>b</sub> − 5, so 120 − 4P<sub>b</sub> = −30 + 6(P<sub>b</sub> − 5) ⟹ 10P<sub>b</sub> = 180 ⟹ <b>P<sub>b</sub> = 18</b>, <b>P<sub>s</sub> = 13</b>, <b>Q = 48</b>.</p>
      <ul><li>Buyers pay 3 TL more; sellers keep 2 TL less: buyers bear 60% of the tax.</li>
      <li>Revenue = 5 × 48 = <b>240</b>. DWL = ½ × 5 × (60 − 48) = <b>30</b>.</li></ul>`,
    explore: {
      params: [
        { k: "t", label: "Tax per unit", min: 0, max: 12, step: 0.5, val: 5, show: (v) => fmt(v, 1) + " TL" },
        { k: "b", label: "Demand responsiveness (b)", min: 1, max: 10, step: 0.5, val: 4 },
        { k: "d", label: "Supply responsiveness (d)", min: 1, max: 10, step: 0.5, val: 6 },
      ],
      view(s) {
        const D = (q) => 15 + (60 - q) / s.b, Sup = (q) => 15 + (q - 60) / s.d;
        const Q = 60 - (s.b * s.d * s.t) / (s.b + s.d), Pb = 15 + (s.d * s.t) / (s.b + s.d), Psl = Pb - s.t;
        const p = plot({ xmax: 120, ymax: 36, xlab: "Quantity", ylab: "Price (TL)" });
        p.rect(0, Psl, Q, Pb, "a4").area([[Q, Pb], [60, 15], [Q, Psl]], "a3");
        p.area([[0, D(0)], [Q, Pb], [0, Pb]], "a1").area([[0, Psl], [Q, Psl], [0, Sup(0)]], "a2");
        p.curve(D, 0, 120, "k1").curve(Sup, 0, 120, "k2");
        if (s.t > 0) p.curve((q) => Sup(q) + s.t, 0, 120, "k2d");
        p.dot(Q, Pb, "P<tspan baseline-shift='sub'>b</tspan>").dot(Q, Psl, "P<tspan baseline-shift='sub'>s</tspan>").dot(60, 15, "", "dt2").guide(Q, Psl);
        const share = s.d / (s.b + s.d);
        return {
          svg: p.svg("Per-unit tax", [["k1", "Demand"], ["k2", "Supply"], ["k2d", "Supply + tax"]]),
          read: tbl([row("Price buyers pay", tl(Pb)), row("Price sellers keep", tl(Psl)), row("Quantity", fmt(Q, 1)), row("Tax revenue", fmt(s.t * Q, 1)), row("Deadweight loss", fmt(0.5 * s.t * (60 - Q), 1)), row("Buyers' share of the tax", pct(share)), row("Sellers' share", pct(1 - share))]) +
            `<p class="note"><span class="sw1" style="background:var(--a4)"></span>revenue <span class="sw1" style="background:var(--a3)"></span>DWL. A smaller slope coefficient means a <b>less responsive</b> (more inelastic) side of the market.</p>`,
        };
      },
      tasks: ["Set demand responsiveness to 1 (very inelastic demand, like fuel or cigarettes). Who bears most of the tax?", "Now set supply responsiveness to 1 instead. What changes?", "Double the tax from 4 to 8 TL. Does revenue double? What happens to the deadweight loss?"],
    },
    derive: [
      "Write demand and supply around the no-tax equilibrium: Q<sub>d</sub> = 60 + b(15 − P<sub>b</sub>), Q<sub>s</sub> = 60 + d(P<sub>s</sub> − 15), with P<sub>b</sub> = P<sub>s</sub> + t.",
      "Equate them: b(15 − P<sub>b</sub>) = d(P<sub>b</sub> − t − 15) ⟹ <span class='math'>P<sub>b</sub> = 15 + t · d/(b + d), &nbsp; P<sub>s</sub> = 15 − t · b/(b + d)</span>",
      "Buyers' share of the tax = d/(b + d). It is large when supply is responsive (d large) and demand is unresponsive (b small).",
      "Quantity falls to Q<sub>t</sub> = 60 − t · bd/(b + d). Revenue = t · Q<sub>t</sub>.",
      "DWL = ½ · t · (60 − Q<sub>t</sub>) = ½ · t² · bd/(b + d): it grows with the <b>square</b> of the tax rate.",
    ],
    exercises: [
      { type: "num", q: "In the example market (b = 4, d = 6), a tax of 5 TL is imposed. What price do buyers pay?", a: 18, unit: "TL", e: "P<sub>b</sub> = 15 + 5 × 6/10 = 18." },
      { type: "num", q: "With b = 2, d = 8 and t = 5, what price do buyers pay?", a: 19, unit: "TL", e: "P<sub>b</sub> = 15 + 5 × 8/10 = 19: buyers bear 80% because demand is less responsive." },
      { type: "num", q: "With b = 4, d = 6, what is the deadweight loss of a 10 TL tax?", a: 120, e: "DWL = ½ × 10² × 24/10 = 120 (four times the DWL of a 5 TL tax)." },
      { type: "mc", q: "The tax burden falls mostly on…", o: ["whoever legally pays the tax", "the more elastic side of the market", "the less elastic side of the market", "always the buyers"], a: 2, e: "The side that cannot easily change quantity cannot escape the tax." },
    ],
    summary: ["A tax creates a wedge: P<sub>b</sub> − P<sub>s</sub> = t, and the quantity traded falls.", "Incidence depends on elasticities, not on who writes the check.", "The less elastic side bears more of the burden.", "DWL rises with the square of the tax."],
  });

  /* ================= Externalities ================= */
  Sim.add("extern", {
    title: "Externalities and public goods",
    blurb: "Pollution, Pigouvian taxes, subsidies, and goods that markets underprovide.",
    minutes: "Full lesson: about 30 minutes",
    concepts: `
      <p>An <b>externality</b> is a benefit or cost that affects someone who is not directly involved in the production or consumption of a good.</p>
      <ul><li><b>Negative externality</b> (pollution from a cement plant): marginal social cost MSC = marginal private cost MPC + marginal external cost. The market produces <b>too much</b>.</li>
      <li><b>Positive externality</b> (vaccination, education): marginal social benefit MSB = marginal private benefit + marginal external benefit. The market produces <b>too little</b>.</li></ul>
      <p>A <b>Pigouvian tax</b> equal to the external cost (or a subsidy equal to the external benefit) makes private decision makers face the full social cost or benefit. Alternatives include tradable emission permits and command-and-control regulation. The <b>Coase theorem</b> says that with clear property rights and low transaction costs, private bargaining can reach the efficient outcome.</p>
      <div class="box"><b>Public goods</b> are <b>nonrival</b> (one person's use does not reduce another's) and <b>nonexcludable</b> (people cannot be kept from using them). Because of <b>free riding</b>, markets provide too little of them. <b>Common resources</b> (fish stocks, pastures) are rival but nonexcludable and tend to be overused: the <b>tragedy of the commons</b>.</div>`,
    example: `
      <p>Cement market: demand (marginal benefit) P = 100 − Q; private marginal cost P = 20 + Q. Each unit causes <b>20 TL</b> of pollution damage.</p>
      <ul><li>Market outcome: 100 − Q = 20 + Q ⟹ <b>Q<sub>m</sub> = 40</b>, P = 60.</li>
      <li>Efficient outcome: 100 − Q = 20 + Q + 20 ⟹ <b>Q* = 30</b>, P = 70.</li>
      <li>DWL of the market outcome = ½ × 20 × (40 − 30) = <b>100</b>.</li>
      <li>A Pigouvian tax of <b>20 TL per unit</b> shifts private cost up to MSC and moves the market to Q* = 30.</li></ul>`,
    explore: {
      params: [
        { k: "kind", label: "Type of externality", type: "choice", opts: [["neg", "Negative (pollution)"], ["pos", "Positive (vaccination)"]], val: "neg" },
        { k: "e", label: "External cost/benefit per unit", min: 0, max: 40, step: 2, val: 20, show: (v) => v + " TL" },
        { k: "t", label: "Tax (negative) / subsidy (positive)", min: 0, max: 40, step: 2, val: 0, show: (v) => v + " TL" },
      ],
      view(s) {
        const neg = s.kind === "neg", MB = (q) => 100 - q, MC = (q) => 20 + q;
        const MS = neg ? (q) => MC(q) + s.e : (q) => MB(q) + s.e;
        const qOpt = neg ? (80 - s.e) / 2 : (80 + s.e) / 2, qPol = neg ? (80 - s.t) / 2 : (80 + s.t) / 2, loss = (qPol - qOpt) ** 2;
        const p = plot({ xmax: 100, ymax: 140, xlab: "Quantity", ylab: "TL per unit" });
        if (Math.abs(qPol - qOpt) > 1e-6) {
          const a = Math.min(qPol, qOpt), b = Math.max(qPol, qOpt), top = [], bot = [];
          const hi = neg ? (q) => Math.max(MS(q), MB(q)) : (q) => Math.max(MS(q), MC(q)), lo = neg ? (q) => Math.min(MS(q), MB(q)) : (q) => Math.min(MS(q), MC(q));
          for (let i = 0; i <= 30; i++) { const q = a + ((b - a) * i) / 30; top.push([q, hi(q)]); bot.unshift([q, lo(q)]); }
          p.area(top.concat(bot), "a3");
        }
        p.curve(MB, 0, 100, "k1").curve(MC, 0, 100, "k2").curve(MS, 0, 100, "k3");
        if (s.t > 0) p.curve(neg ? (q) => MC(q) + s.t : (q) => MB(q) + s.t, 0, 100, neg ? "k2d" : "k1d");
        p.dot(40, 60, "market", "dt2").dot(qOpt, neg ? MS(qOpt) : MC(qOpt), "efficient");
        if (s.t > 0) p.vline(qPol, "k4", "with policy");
        return {
          svg: p.svg(neg ? "Negative externality" : "Positive externality", neg ? [["k1", "Demand (MB)"], ["k2", "MPC"], ["k3", "MSC"]] : [["k1", "MPB (demand)"], ["k3", "MSB"], ["k2", "Supply (MC)"]]),
          read: tbl([row("Market quantity (no policy)", "40"), row("Efficient quantity", fmt(qOpt, 1)), row("Quantity with policy", fmt(qPol, 1)), row("Remaining deadweight loss", fmt(loss, 1)), row(neg ? "Optimal Pigouvian tax" : "Optimal subsidy", s.e + " TL")]) +
            `<p class="note">${Math.abs(s.t - s.e) < 1e-9 ? "The policy equals the external effect: the market now reaches the efficient quantity." : s.t < s.e ? (neg ? "Tax too low: still too much output." : "Subsidy too low: still too little output.") : neg ? "Tax too high: output now falls below the efficient level." : "Subsidy too high: output now exceeds the efficient level."}</p>`,
        };
      },
      tasks: ["Start with no tax. How large is the deadweight loss? Then raise the tax until it disappears. What tax did you need?", "Set the tax above the external cost. Is more taxation always better for the environment and for welfare?", "Switch to a positive externality. Why does the market produce too little, and what policy fixes it?"],
    },
    derive: [
      "Market: buyers equate MB to price and sellers equate MPC to price, so MB = MPC: 100 − Q = 20 + Q ⟹ Q<sub>m</sub> = 40.",
      "Society also counts the external cost e: MSC = 20 + Q + e. Efficiency requires MB = MSC: 100 − Q = 20 + Q + e ⟹ <span class='math'>Q* = (80 − e)/2</span>",
      "Every unit between Q* and Q<sub>m</sub> costs society more than it is worth: DWL = ½ · e · (Q<sub>m</sub> − Q*).",
      "A per-unit tax t raises private cost to 20 + Q + t, giving Q<sub>t</sub> = (80 − t)/2. Setting <b>t = e</b> yields Q<sub>t</sub> = Q*.",
      "For a positive externality, MSB = MB + e and the efficient quantity is (80 + e)/2; a subsidy s = e achieves it.",
    ],
    exercises: [
      { type: "num", q: "With MB = 100 − Q, MPC = 20 + Q and an external cost of 30 TL per unit, what is the efficient quantity?", a: 25, e: "100 − Q = 50 + Q ⟹ Q* = 25." },
      { type: "num", q: "In the same market, what is the deadweight loss of the unregulated outcome?", a: 225, e: "Q<sub>m</sub> = 40; DWL = ½ × 30 × (40 − 25) = 225." },
      { type: "num", q: "Which per-unit tax restores efficiency?", a: 30, unit: "TL", e: "A Pigouvian tax equal to the marginal external cost: 30 TL." },
      { type: "mc", q: "A lighthouse is a classic public good because it is…", o: ["rival and excludable", "nonrival and nonexcludable", "rival and nonexcludable", "nonrival and excludable"], a: 1, e: "Ships cannot be kept from seeing the light, and one ship's use does not reduce another's." },
    ],
    summary: ["Negative externalities ⟹ overproduction; positive externalities ⟹ underproduction.", "A Pigouvian tax (or subsidy) equal to the external effect restores efficiency.", "Public goods are nonrival and nonexcludable: free riding leads to underprovision.", "Common resources are rival but nonexcludable: they tend to be overused."],
  });
})();
