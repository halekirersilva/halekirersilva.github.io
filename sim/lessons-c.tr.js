/* Dersler C (Türkçe): fayda maksimizasyonu, maliyetler, tam rekabet (kısa ve uzun dönem), tekel, oligopol, emek talebi, ücretler, rant ve faiz.
   lessons-c.js'in çevirisidir: hesaplama kodu birebir aynıdır, yalnızca metinler Türkçedir.
   İngilizce dosyada bir hesaplama değişirse burada da aynı değişiklik yapılmalıdır. */
(function () {
  const { plot, fmt, tl, pct, bisect, argmin } = Sim;
  const row = (k, v) => `<tr><td>${k}</td><td>${v}</td></tr>`;
  const tbl = (rows) => `<table>${rows.join("")}</table>`;

  /* ================= Fayda maksimizasyonu ================= */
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
    title: "Tüketici davranışı ve fayda maksimizasyonu",
    blurb: "Fayda maksimizasyonu kuralı: lira başına marjinal faydayı eşitleyin.",
    minutes: "Tam ders: yaklaşık 30 dakika",
    concepts: `
      <p><b>Fayda</b>, tüketicinin bir maldan elde ettiği tatmindir. <b>Toplam fayda</b> (TU) tüketilen tüm birimlerden elde edilen tatmin; <b>marjinal fayda</b> (MU) ise bir birim daha tüketmenin sağladığı ek tatmindir.</p>
      <p><b>Azalan marjinal fayda yasası:</b> tüketici bir maldan daha fazla edindikçe ek birimlerin MU'su azalır.</p>
      <p>Bütçesi sabit olan bir tüketici, her mala harcanan son liranın aynı marjinal faydayı sağladığı noktada toplam faydasını en yüksek düzeye çıkarır:</p>
      <div class="math">MU<sub>A</sub> / P<sub>A</sub> = MU<sub>B</sub> / P<sub>B</sub> &nbsp; ve bütçenin tamamı harcanır</div>
      <p>MU<sub>A</sub>/P<sub>A</sub> &gt; MU<sub>B</sub>/P<sub>B</sub> ise bir lirayı B'den A'ya kaydırmak toplam faydayı artırır. Bu akıl yürütmeyi A'nın farklı fiyatlarında tekrarlamak A'nın <b>talep eğrisini</b> çizer; <b>gelir etkisi</b> ve <b>ikame etkisi</b> eğrinin neden negatif eğimli olduğunu açıklar.</p>`,
    example: `
      <p>Ayşe'nin çaya (bardağı 20 TL) ve <i>simide</i> (tanesi 40 TL) harcayacağı <b>220 TL</b>'si var. Marjinal faydaları (birim fayda cinsinden):</p>
      <table class="t"><tr><th>Birim</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th></tr>
      <tr><td>MU çay</td>${MU_T.map((x) => `<td>${x}</td>`).join("")}</tr><tr><td>MU çay / 20</td>${MU_T.map((x) => `<td>${fmt(x / 20, 2)}</td>`).join("")}</tr>
      <tr><td>MU simit</td>${MU_S.map((x) => `<td>${x}</td>`).join("")}</tr><tr><td>MU simit / 40</td>${MU_S.map((x) => `<td>${fmt(x / 40, 2)}</td>`).join("")}</tr></table>
      <p>Her seferinde lira başına MU'su en yüksek birimi alır: 1. simit (0,75), sonra 1. çay ve 2. simit (0,60), 2. çay ve 3. simit (0,50), 3. çay ve 4. simit (0,40). Bu 3 × 20 + 4 × 40 = 220 TL eder, yani bütçenin tamamı.</p>
      <p>Optimumda <b>3 çay ve 4 simit</b> alır: MU<sub>çay</sub>/P = 8/20 = 0,40 = 16/40 = MU<sub>simit</sub>/P. Toplam fayda = 30 + 90 = <b>120 birim</b>.</p>`,
    explore: {
      params: [
        { k: "pt", label: "Çayın fiyatı", min: 10, max: 40, step: 5, val: 20, show: (v) => v + " TL" },
        { k: "ps", label: "Simidin fiyatı", min: 20, max: 80, step: 5, val: 40, show: (v) => v + " TL" },
        { k: "I", label: "Bütçe", min: 60, max: 400, step: 20, val: 220, show: (v) => v + " TL" },
      ],
      view(s) {
        const b = bestBundle(s.pt, s.ps, s.I);
        const p = plot({ xmin: 0.4, xmax: 7.6, ymax: Math.max(1.6, (MU_S[0] / s.ps) * 1.15, (MU_T[0] / s.pt) * 1.15), xlab: "Birim", ylab: "Lira başına marjinal fayda", xstep: 1, h: 300 });
        for (let i = 1; i <= 7; i++) {
          p.rect(i - 0.36, 0, i - 0.02, MU_T[i - 1] / s.pt, i <= b.t ? "a1" : "a5");
          p.rect(i + 0.02, 0, i + 0.36, MU_S[i - 1] / s.ps, i <= b.s ? "a2" : "a5");
        }
        const dem = []; for (let pt = 10; pt <= 40; pt += 5) dem.push([bestBundle(pt, s.ps, s.I).t, pt]);
        const d = plot({ xmax: 7.5, ymax: 45, xlab: "Bardak çay", ylab: "Çayın fiyatı (TL)", xstep: 1, h: 230 });
        d.path(dem, "k1"); dem.forEach(([q, pr]) => d.dot(q, pr, "")); d.dot(b.t, s.pt, "şimdi", "dt2");
        const lastT = b.t ? MU_T[b.t - 1] / s.pt : NaN, lastS = b.s ? MU_S[b.s - 1] / s.ps : NaN;
        return {
          svg: p.svg("Her birimin lira başına marjinal faydası", [["k1", "çay (mavi = alındı)"], ["k2", "simit (turuncu = alındı)"]]) + d.svg("Ayşe'nin çay talebi", [["k1", "çay talebi"]]),
          read: tbl([row("Çay", b.t + " bardak"), row("Simit", b.s), row("Harcama", tl(b.cost, 0) + " / " + tl(s.I, 0)), row("Toplam fayda", b.u + " birim"), row("Son çay: MU/P", fmt(lastT, 3)), row("Son simit: MU/P", fmt(lastS, 3))]) + `<p class="note">En iyi bileşim, satın alınabilen her bileşim tek tek denenerek bulunur. Tam birimlerle MU/P oranları ancak yaklaşık olarak eşitlenir.</p>`,
        };
      },
      tasks: ["Çayın fiyatını 20 TL'den 30 TL'ye çıkarın. Ayşe şimdi kaç bardak alıyor? Talep eğrisi üzerindeki noktayı bulun.", "Bütçeyi iki katına çıkarın. İki mal da artıyor mu? Çay Ayşe için normal bir mal mı?", "Simidin fiyatını düşürün. Çay tüketimine ne oluyor? İkame ve gelir etkileriyle açıklayın."],
    },
    derive: [
      "Tüketici, P<sub>A</sub>x<sub>A</sub> + P<sub>B</sub>x<sub>B</sub> = I kısıtı altında TU(x<sub>A</sub>) + TU(x<sub>B</sub>)'yi en yüksek yapacak x<sub>A</sub>, x<sub>B</sub> miktarlarını seçer.",
      "A'ya harcanan bir ek lira 1/P<sub>A</sub> birim satın alır ve MU<sub>A</sub>/P<sub>A</sub> fayda ekler; B'ye harcanırsa MU<sub>B</sub>/P<sub>B</sub> ekler.",
      "Oranlar farklıysa bir lirayı oranı yüksek olan mala kaydırmak, ek maliyet olmadan toplam faydayı artırır.",
      "Böyle bir iyileştirme ancak gelirin tamamı harcanmışken <span class='math'>MU<sub>A</sub>/P<sub>A</sub> = MU<sub>B</sub>/P<sub>B</sub></span> olduğunda mümkün değildir.",
      "P<sub>A</sub> artarsa her birim için MU<sub>A</sub>/P<sub>A</sub> düşer; eşitliği yeniden sağlamak için A'dan daha az almak (MU'sunu yükseltmek) gerekir. Bu yüzden talep eğrisi negatif eğimlidir.",
    ],
    exercises: [
      { type: "num", q: "Örnekte (çay 20 TL, simit 40 TL, bütçe 220 TL) Ayşe kaç simit alır?", a: 4, e: "3 çay ve 4 simit MU/P'yi 0,40'ta eşitler ve 220 TL harcar." },
      { type: "num", q: "Optimumdaki toplam faydası nedir?", a: 120, unit: "birim fayda", e: "Çay: 12 + 10 + 8 = 30; simit: 30 + 24 + 20 + 16 = 90; toplam 120." },
      { type: "mc", q: "MU<sub>A</sub>/P<sub>A</sub> = 0,6 ve MU<sub>B</sub>/P<sub>B</sub> = 0,3. Faydasını artırmak için tüketici…", o: ["daha çok B, daha az A almalıdır", "daha çok A, daha az B almalıdır", "aynı bileşimi korumalıdır", "daha az harcamalıdır"], a: 1, e: "A'ya harcanan son lira iki kat fazla fayda sağlar." },
      { type: "mc", q: "Azalan marjinal fayda yasasına göre…", o: ["tüketim arttıkça toplam fayda azalır", "her ek birim bir öncekinden daha az fayda ekler", "marjinal fayda her zaman negatiftir", "miktar arttıkça fiyatlar düşer"], a: 1, e: "Toplam fayda genellikle yine artar, ama giderek daha küçük miktarlarla." },
    ],
    summary: ["Tüketim arttıkça marjinal fayda azalır.", "Fayda, MU/P mallar arasında eşit ve bütçe harcanmış olduğunda en yüksektir.", "Daha yüksek fiyat MU/P'yi düşürür, tüketici daha az alır: talep eğrisi negatif eğimlidir.", "Gelir ve ikame etkileri negatif eğimi açıklar."],
  });

  /* ================= Maliyetler ================= */
  const VC = (q, w = 1) => w * (20 * q - 2 * q * q + 0.1 * q ** 3);
  const MCf = (q, w = 1) => w * (20 - 4 * q + 0.3 * q * q);
  const AVC = (q, w = 1) => w * (20 - 2 * q + 0.1 * q * q);
  Sim.add("costs", {
    title: "İşletmeler ve üretim maliyetleri",
    blurb: "İktisadi maliyetler, azalan verimler ve kısa dönem maliyet eğrileri.",
    minutes: "Tam ders: yaklaşık 30 dakika",
    concepts: `
      <p><b>İktisadi maliyetler</b> hem <b>açık</b> maliyetleri (dışarıya yapılan ödemeler) hem de <b>örtük</b> maliyetleri (sahibinin kendi kaynaklarının fırsat maliyeti, <b>normal kâr</b> dahil) kapsar. İktisadi kâr = toplam hasılat − iktisadi maliyetler.</p>
      <p><b>Kısa dönemde</b> bazı girdiler (tesis) sabittir. Sabit bir tesise işçi eklemek eninde sonunda <b>azalan marjinal verimlere</b> yol açar: emeğin marjinal ürünü düşer.</p>
      <ul><li>TFC (toplam sabit maliyet) sabittir; TVC (toplam değişken maliyet) üretimle artar; TC = TFC + TVC.</li>
      <li>AFC = TFC/Q (her zaman azalır), AVC = TVC/Q, ATC = TC/Q = AFC + AVC.</li>
      <li>MC = ΔTC/ΔQ. MP artarken MC düşer; MP düşerken (azalan verimler) MC artar.</li>
      <li><b>MC, AVC ve ATC'yi en düşük noktalarından keser.</b></li></ul>
      <p><b>Uzun dönemde</b> tüm girdiler değişkendir; uzun dönem ATC eğrisi <b>ölçek ekonomilerini</b> ve <b>ölçek eşitsizliklerini</b> yansıtır.</p>`,
    example: `
      <p>Küçük bir tekstil atölyesinin sabit maliyetleri <b>100</b> (ayda bin TL), değişken maliyeti TVC = 20Q − 2Q² + 0,1Q³'tür (Q yüzlerce gömlek).</p>
      <table class="t"><tr><th>Q</th><th>TVC</th><th>TC</th><th>AFC</th><th>AVC</th><th>ATC</th><th>MC</th></tr>
      ${[2, 5, 10, 15, 20].map((q) => `<tr><td>${q}</td><td>${fmt(VC(q), 1)}</td><td>${fmt(100 + VC(q), 1)}</td><td>${fmt(100 / q, 2)}</td><td>${fmt(AVC(q), 2)}</td><td>${fmt((100 + VC(q)) / q, 2)}</td><td>${fmt(MCf(q), 2)}</td></tr>`).join("")}</table>
      <p>Q = 10'da AVC en düşük değerine (10) ulaşır ve MC de 10'dur: MC, AVC'nin dip noktasından geçer.</p>`,
    explore: {
      params: [
        { k: "v", label: "Görünüm", type: "choice", opts: [["cost", "Maliyet eğrileri"], ["prod", "Ürün eğrileri"]], val: "cost" },
        { k: "fc", label: "Sabit maliyet", min: 0, max: 300, step: 10, val: 100, when: (s) => s.v === "cost" },
        { k: "w", label: "Girdi fiyat endeksi", min: 0.5, max: 2, step: 0.1, val: 1, when: (s) => s.v === "cost" },
        { k: "q", label: "Üretim Q", min: 1, max: 20, step: 0.5, val: 10, when: (s) => s.v === "cost" },
        { k: "L", label: "İşçi sayısı L", min: 1, max: 20, step: 1, val: 10, when: (s) => s.v === "prod" },
      ],
      view(s) {
        if (s.v === "prod") {
          const TP = (L) => 3 * L * L - 0.1 * L ** 3, MP = (L) => 6 * L - 0.3 * L * L, AP = (L) => 3 * L - 0.1 * L * L;
          const a = plot({ xmax: 22, ymax: 450, xlab: "İşçi", ylab: "Toplam ürün", h: 250 });
          a.curve(TP, 0, 22, "k3").dot(s.L, TP(s.L), "").guide(s.L, TP(s.L));
          const b = plot({ xmax: 22, ymax: 35, ymin: -5, xlab: "İşçi", ylab: "İşçi başına birim", h: 250 });
          b.curve(MP, 0, 22, "k2").curve(AP, 0, 22, "k1").dot(s.L, MP(s.L), "MP").dot(s.L, AP(s.L), "AP");
          const stage = s.L < 15 ? "Artan ortalama ürün (MP &gt; AP)" : s.L <= 20 ? "Pozitif MP ile azalan verimler" : "Negatif marjinal ürün";
          return { svg: a.svg("Toplam ürün", [["k3", "TP"]]) + b.svg("Marjinal ve ortalama ürün", [["k2", "MP"], ["k1", "AP"]]), read: tbl([row("Toplam ürün", fmt(TP(s.L), 1)), row("Marjinal ürün", fmt(MP(s.L), 2)), row("Ortalama ürün", fmt(AP(s.L), 2))]) + `<p class="note">${stage}. MP 10 işçide zirve yapar (azalan verimler başlar) ve MP, AP'yi AP'nin en yüksek noktasında (15 işçi) keser.</p>` };
        }
        const ATC = (q) => AVC(q, s.w) + s.fc / q, MC = (q) => MCf(q, s.w), AV = (q) => AVC(q, s.w);
        const p = plot({ xmax: 20, ymax: 60, xlab: "Üretim Q", ylab: "Birim maliyet" });
        p.curve(MC, 0.2, 20, "k2").curve(AV, 0.2, 20, "k1").curve(ATC, 0.5, 20, "k3").curve((q) => s.fc / q, 0.5, 20, "k6");
        const qa = argmin(AV, 1, 20), qt = argmin(ATC, 1, 20);
        p.dot(qa, AV(qa), "en düşük AVC").dot(qt, ATC(qt), "en düşük ATC").vline(s.q, "k4");
        return {
          svg: p.svg("Kısa dönem maliyet eğrileri", [["k2", "MC"], ["k1", "AVC"], ["k3", "ATC"], ["k6", "AFC"]]),
          read: tbl([row("TFC", fmt(s.fc, 1)), row("TVC", fmt(VC(s.q, s.w), 1)), row("TC", fmt(s.fc + VC(s.q, s.w), 1)), row("AFC", fmt(s.fc / s.q, 2)), row("AVC", fmt(AV(s.q), 2)), row("ATC", fmt(ATC(s.q), 2)), row("MC", fmt(MC(s.q), 2)), row("En düşük AVC", `${fmt(AV(qa), 2)}, Q = ${fmt(qa, 1)}`), row("En düşük ATC", `${fmt(ATC(qt), 2)}, Q = ${fmt(qt, 1)}`)]),
        };
      },
      tasks: ["Sabit maliyeti 100'den 250'ye çıkarın. Hangi eğriler hareket ediyor? MC değişiyor mu?", "Girdi fiyat endeksini 1,5'e çıkarın (örneğin ücretler artıyor). Şimdi hangi eğriler kayıyor?", "Ürün eğrilerine geçin. Azalan marjinal verimler kaç işçide başlıyor? Bunu MC'nin en düşük noktasıyla ilişkilendirin."],
    },
    derive: [
      "TC(Q) = TFC + TVC(Q), dolayısıyla MC = dTC/dQ = dTVC/dQ: sabit maliyet MC'yi asla etkilemez.",
      "Tek değişken girdiyle TVC = w · L ve ΔQ = MP · ΔL olduğundan <span class='math'>MC = w · ΔL/ΔQ = w / MP</span> MP düştüğünde (azalan verimler) MC artar.",
      "Benzer biçimde AVC = w · L/Q = w / AP: AVC, AP'nin en yüksek olduğu yerde en düşüktür.",
      "MC &lt; AVC ise bir birim daha üretmek ortalamayı aşağı çeker; MC &gt; AVC ise yukarı çeker. Bu yüzden MC, AVC'yi (ve ATC'yi) en düşük noktalarından keser.",
      "TVC = 20Q − 2Q² + 0,1Q³ için: AVC = 20 − 2Q + 0,1Q²; en düşük değeri Q = 10'dadır ve orada AVC = MC = 10'dur.",
    ],
    exercises: [
      { type: "num", q: "Örnekte (TFC = 100) Q = 20'de AFC nedir?", a: 5, e: "AFC = 100/20 = 5." },
      { type: "num", q: "Q = 10'da toplam maliyet nedir?", a: 200, e: "TVC = 200 − 200 + 100 = 100; TC = 100 + 100 = 200." },
      { type: "num", q: "En düşük ortalama değişken maliyet nedir?", a: 10, e: "Q = 10'da: AVC = 20 − 20 + 10 = 10." },
      { type: "mc", q: "MC eğrisi neden eninde sonunda pozitif eğimli olur?", o: ["Sabit maliyetler arttığı için", "Değişken girdinin azalan marjinal verimleri nedeniyle", "Ölçek ekonomileri nedeniyle", "Fiyatlar arttığı için"], a: 1, e: "MC = w/MP; MP düştüğünde her ek birim daha fazla emek gerektirir." },
    ],
    summary: ["İktisadi maliyetler örtük maliyetleri ve normal kârı kapsar.", "Kısa dönemde azalan verimler MC'yi artırır: MC = w/MP.", "ATC = AFC + AVC; AFC her zaman azalır.", "MC, AVC ve ATC'yi en düşük noktalarından keser."],
  });

  /* ================= Tam rekabet: kısa dönem ================= */
  const qStar = (P) => (P < 10 ? 0 : (4 + Math.sqrt(Math.max(0, 16 - 1.2 * (20 - P)))) / 0.6);
  Sim.add("pcsr", {
    title: "Kısa dönemde tam rekabet",
    blurb: "Fiyat alıcılar, MR = MC kuralı, faaliyeti durdurma ve firmanın arz eğrisi.",
    minutes: "Tam ders: yaklaşık 30 dakika",
    concepts: `
      <p><b>Tam rekabette</b> standart bir ürün satan çok sayıda firma vardır ve piyasaya giriş-çıkış serbesttir. Her firma bir <b>fiyat alıcıdır</b>: talep eğrisi piyasa fiyatında yataydır, dolayısıyla <b>P = MR = AR</b>.</p>
      <ul><li><b>Kâr maksimizasyonu kuralı:</b> MC'nin artan kısmında MR = MC (burada P = MC) olan noktada üretin.</li>
      <li>P &gt; ATC ise firma iktisadi kâr elde eder; AVC &lt; P &lt; ATC ise zarar eder ama <b>üretmeye devam eder</b>, çünkü hasılat tüm değişken maliyetleri ve sabit maliyetlerin bir kısmını karşılar.</li>
      <li>P &lt; en düşük AVC ise firma <b>faaliyetini durdurur</b> ve yalnızca sabit maliyetini kaybeder.</li>
      <li>Firmanın <b>kısa dönem arz eğrisi</b>, MC eğrisinin en düşük AVC'nin üzerindeki kısmıdır.</li></ul>`,
    example: `
      <p>Maliyet dersindeki atölye (TFC = 100, TVC = 20Q − 2Q² + 0,1Q³) birimini <b>27,5</b>'lik piyasa fiyatından satıyor.</p>
      <ul><li>P = MC: 27,5 = 20 − 4Q + 0,3Q² ⟹ 0,3Q² − 4Q − 7,5 = 0 ⟹ <b>Q = 15</b>.</li>
      <li>TR = 27,5 × 15 = 412,5; TVC = 300 − 450 + 337,5 = 187,5; TC = 287,5.</li>
      <li>İktisadi kâr = 412,5 − 287,5 = <b>125</b>.</li></ul>
      <p>Fiyat 15'e düşseydi firma 15 = MC olan yerde (Q ≈ 11,9) üretir, zarar eder ama değişken maliyetini yine karşılardı. 10'un (en düşük AVC) altında faaliyetini durdururdu.</p>`,
    explore: {
      params: [
        { k: "P", label: "Piyasa fiyatı", min: 4, max: 45, step: 0.5, val: 27.5 },
        { k: "fc", label: "Sabit maliyet", min: 0, max: 300, step: 10, val: 100 },
      ],
      view(s) {
        const ATC = (q) => AVC(q) + s.fc / q, q = qStar(s.P), tc = s.fc + VC(q), prof = s.P * q - tc;
        const qt = argmin(ATC, 1, 25), be = ATC(qt);
        const p = plot({ xmax: 22, ymax: 60, xlab: "Üretim Q", ylab: "Birim başına TL" });
        if (q > 0) p.rect(0, ATC(q), q, s.P, prof >= 0 ? "a4" : "a3");
        p.curve(MCf, 0.2, 22, "k2").curve(AVC, 0.2, 22, "k1").curve(ATC, 0.5, 22, "k3").hline(s.P, "k4", "P = MR");
        p.curve(MCf, 10, 22, "k2w");
        if (q > 0) p.dot(q, s.P, "MR = MC").guide(q, s.P);
        p.dot(10, 10, "faaliyeti durdurma", "dt2").dot(qt, be, "başabaş", "dt2");
        const status = s.P < 10 ? "Faaliyeti durdurun: fiyat en düşük AVC'nin altında. Zarar = sabit maliyet." : prof >= 0 ? "İktisadi kâr." : "Zarar var, ancak fiyat AVC'yi karşılıyor: kısa dönemde üretmeye devam edin.";
        return {
          svg: p.svg("Kısa dönemde rekabetçi firma", [["k2", "MC"], ["k2w", "kısa dönem arz"], ["k1", "AVC"], ["k3", "ATC"]]),
          read: tbl([row("Üretim", fmt(q, 2)), row("Toplam hasılat", fmt(s.P * q, 1)), row("Toplam maliyet", fmt(q > 0 ? tc : s.fc, 1)), row("İktisadi kâr", fmt(q > 0 ? prof : -s.fc, 1)), row("Faaliyeti durdurma fiyatı (en düşük AVC)", "10"), row("Başabaş fiyatı (en düşük ATC)", fmt(be, 2))]) + `<p class="note">${status}</p>`,
        };
      },
      tasks: ["Fiyatı 40'tan 5'e indirin ve üretimi izleyin. Firma hangi fiyatta üretimi durduruyor?", "Firmanın zarar ettiği ama yine de ürettiği bir fiyat bulun. Orada üretmek neden faaliyeti durdurmaktan daha iyidir?", "Sabit maliyeti artırın. Kârı en yüksek yapan üretim değişiyor mu? Faaliyeti durdurma fiyatı değişiyor mu?"],
    },
    derive: [
      "Kâr π(Q) = P·Q − TFC − TVC(Q). Birinci sıra koşulu dπ/dQ = P − MC(Q) = 0 ⟹ <b>P = MC</b>.",
      "İkinci sıra koşulu MC'nin artan olmasını gerektirir; bu yüzden büyük kökü alırız.",
      "MC = 20 − 4Q + 0,3Q² ile: <span class='math'>Q*(P) = [4 + √(16 − 1,2(20 − P))] / 0,6</span>",
      "Üretmek π = (P − AVC)Q − TFC verir; faaliyeti durdurmak −TFC verir. Q*'da P ≥ AVC ise, yani P ≥ en düşük AVC = 10 ise üretin.",
      "Dolayısıyla firmanın arz eğrisi P ≥ 10 için Q*(P), altında sıfırdır: en düşük AVC'nin üzerindeki artan MC.",
    ],
    exercises: [
      { type: "num", q: "27,5 fiyatta firma ne kadar üretir?", a: 15, e: "0,3Q² − 4Q − 7,5 = 0 ⟹ Q = 15." },
      { type: "num", q: "Bu fiyatta iktisadi kârı nedir (TFC = 100)?", a: 125, e: "TR = 412,5; TC = 100 + 187,5 = 287,5; kâr = 125." },
      { type: "num", q: "Firma hangi fiyatın altında faaliyetini durdurur?", a: 10, unit: "TL", e: "AVC'nin en düşük değeri 10'dur, Q = 10'da." },
      { type: "mc", q: "Fiyat AVC'nin üzerinde ama ATC'nin altında. Kısa dönemde firma…", o: ["hemen faaliyetini durdurmalıdır", "P = MC olan yerde üretmeli ve sabit maliyetinden küçük bir zararı kabul etmelidir", "fiyatını artırmalıdır", "ATC'nin en düşük olduğu yerde üretmelidir"], a: 1, e: "Hasılat tüm değişken maliyetleri ve sabit maliyetlerin bir kısmını karşılar." },
    ],
    summary: ["Rekabetçi firma fiyat alıcıdır: P = MR.", "MC'nin artan kısmında P = MC olan yerde üretin.", "P &lt; en düşük AVC ise faaliyeti durdurun; aksi hâlde zararla da olsa üretin.", "Kısa dönem arz = en düşük AVC'nin üzerindeki MC."],
  });

  /* ================= Tam rekabet: uzun dönem ================= */
  const minATC = (fc) => { const q = argmin((x) => AVC(x) + fc / x, 1, 30); return { q, p: AVC(q) + fc / q }; };
  function marketP(D, n) { return bisect((P) => D - 20 * P - n * qStar(P), 0, D / 20); }
  Sim.add("pclr", {
    title: "Uzun dönemde tam rekabet",
    blurb: "Piyasaya giriş ve çıkış fiyatı en düşük ortalama toplam maliyete iter.",
    minutes: "Tam ders: yaklaşık 25 dakika",
    concepts: `
      <p>Uzun dönemde firmalar sektöre <b>girebilir</b> ya da sektörden <b>çıkabilir</b> ve her firma tesisini ayarlayabilir.</p>
      <ul><li>Firmalar <b>iktisadi kâr</b> elde ediyorsa yeni firmalar girer; piyasa arzı artar ve fiyat düşer.</li>
      <li>Firmalar <b>zarar</b> ediyorsa bir kısmı çıkar; arz azalır ve fiyat yükselir.</li>
      <li>Giriş ve çıkış <b>P = en düşük ATC</b> olduğunda durur: iktisadi kâr sıfırdır (firmalar yine de normal kâr elde eder).</li></ul>
      <div class="box">Uzun dönem dengesi <b>üretim açısından etkindir</b> (P = en düşük ATC: mallar en düşük maliyetle üretilir) ve <b>tahsis açısından etkindir</b> (P = MC: son birimin alıcılar için değeri maliyetine eşittir).</div>
      <p><b>Sabit maliyetli bir sektörde</b> uzun dönem arz eğrisi en düşük ATC düzeyinde yataydır; <b>artan maliyetli bir sektörde</b> ise giriş girdi fiyatlarını yükselttiği için pozitif eğimlidir.</p>`,
    example: `
      <p>Her firma önceki derslerdeki maliyet eğrilerine sahiptir (TFC = 100); dolayısıyla en düşük ATC ≈ <b>18,59</b>'dur ve q ≈ 12,97'de gerçekleşir. Piyasa talebi Q<sub>d</sub> = 1.000 − 20P'dir.</p>
      <ul><li>30 firmayla piyasa 1.000 − 20P = 30 q(P) olan yerde temizlenir: P = 27,5; her firma 15 birim üretir ve 125 kâr elde eder; bu yüzden yeni firmalar girer.</li>
      <li>Giriş P = 18,59 olana kadar sürer. O zaman Q<sub>d</sub> = 1.000 − 371,8 = 628,2 olur ve firma sayısı 628,2 / 12,97 ≈ <b>48</b>'dir.</li></ul>`,
    explore: {
      params: [
        { k: "D", label: "Piyasa talebi (P = 0'da Q)", min: 600, max: 1600, step: 50, val: 1000 },
        { k: "n", label: "Firma sayısı", min: 5, max: 120, step: 1, val: 30 },
      ],
      init(s) { s.years = 0; },
      actions: [
        { label: "Sonraki yıl: giriş veya çıkış →", run(s) { const P = marketP(s.D, s.n), q = qStar(P), pr = q > 0 ? P * q - 100 - VC(q) : -100; const step = Math.max(1, Math.min(10, Math.round(Math.abs(pr) / 12))); if (pr > 1) s.n = Math.min(120, s.n + step); else if (pr < -1) s.n = Math.max(5, s.n - step); s.years++; } },
        { label: "Sıfırla", run(s) { s.n = 30; s.years = 0; } },
      ],
      view(s) {
        const P = marketP(s.D, s.n), q = qStar(P), pr = q > 0 ? P * q - 100 - VC(q) : -100, lr = minATC(100), nStar = (s.D - 20 * lr.p) / lr.q;
        const m = plot({ xmax: 1400, ymax: 60, xlab: "Piyasa miktarı", ylab: "Fiyat", w: 420, h: 330 });
        const sup = []; for (let pp = 10; pp <= 60; pp += 0.5) sup.push([s.n * qStar(pp), pp]);
        m.curve((Q) => (s.D - Q) / 20, 0, 1400, "k1").path(sup, "k2").hline(lr.p, "k4", "UD arz").dot(s.D - 20 * P, P, "");
        const f = plot({ xmax: 22, ymax: 60, xlab: "Firma üretimi q", ylab: "Birim başına TL", w: 420, h: 330 });
        if (q > 0) f.rect(0, AVC(q) + 100 / q, q, P, pr >= 0 ? "a4" : "a3");
        f.curve(MCf, 0.2, 22, "k2").curve((x) => AVC(x) + 100 / x, 0.5, 22, "k3").hline(P, "k4", "P").dot(q, P, "");
        return {
          svg: `<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px">${m.svg("Piyasa", [["k1", "Talep"], ["k2", "KD arz"]])}${f.svg("Tipik firma", [["k2", "MC"], ["k3", "ATC"]])}</div>`,
          read: tbl([row("Yıl", s.years), row("Firma sayısı", s.n), row("Piyasa fiyatı", tl(P)), row("Firma başına üretim", fmt(q, 2)), row("Firma başına kâr", fmt(pr, 1)), row("Uzun dönem fiyatı (en düşük ATC)", tl(lr.p)), row("Uzun dönem firma sayısı", fmt(nStar, 1))]) +
            `<p class="note">${Math.abs(pr) < 3 ? "Uzun dönem dengesine yakın: iktisadi kâr sıfır, artık giriş ya da çıkış yok." : pr > 0 ? "Kârlar yeni firmaları çekiyor. <b>Sonraki yıl</b>'a basın." : "Zararlar firmaları dışarı itiyor. <b>Sonraki yıl</b>'a basın."}</p>`,
        };
      },
      tasks: ["<b>Sonraki yıl</b>'a art arda basın. Fiyat nerede duruyor? En düşük ATC ile karşılaştırın.", "Denge sağlandıktan sonra talebi 1.400'e çıkarın. Kısa dönemde fiyata ve kâra ne oluyor? Sonra yılların geçmesine izin verin.", "Bu sabit maliyetli sektörde uzun dönem fiyatı talebin büyüklüğünden etkileniyor mu?"],
    },
    derive: [
      "Her firma q(P) arz eder (en düşük AVC'nin üzerindeki MC'si). n özdeş firmayla piyasa arzı n · q(P)'dir.",
      "Kısa dönem dengesi: belirli bir n için D(P) = n · q(P).",
      "Firma başına kâr (P − ATC(q)) · q'dur. Pozitifse n artar; negatifse n azalır.",
      "Giriş ve çıkış kâr sıfır olduğunda durur: P = ATC(q). Firma aynı zamanda P = MC(q) belirlediğinden fiyat, MC = ATC olan yerdeki ATC'ye eşit olmalıdır: <span class='math'>P<sub>UD</sub> = en düşük ATC</span>",
      "Firma sayısı daha sonra talebe göre ayarlanır: n* = D(P<sub>UD</sub>) / q*; q*, en düşük ATC'deki üretimdir.",
    ],
    exercises: [
      { type: "mc", q: "Uzun dönem rekabetçi dengesinde…", o: ["P &gt; ATC ve firmalar iktisadi kâr elde eder", "P = en düşük ATC ve iktisadi kâr sıfırdır", "P &lt; AVC", "firmalar ATC'nin dik biçimde arttığı yerde üretir"], a: 1, e: "Giriş ve çıkış iktisadi kârları ve zararları ortadan kaldırır." },
      { type: "num", q: "Sabit maliyetli bir sektörde her firmanın en düşük ATC'si 25 TL'dir. Uzun dönem denge fiyatı nedir?", a: 25, unit: "TL", e: "Uzun dönem arz eğrisi en düşük ATC düzeyinde yataydır." },
      { type: "num", q: "Uzun dönem fiyatında alıcılar 5.000 birim talep ediyor ve her firma 50 birim üretiyor. Kaç firma vardır?", a: 100, e: "5.000 / 50 = 100 firma." },
      { type: "mc", q: "Sabit maliyetli bir sektörde talep kalıcı olarak artıyor. Uzun dönemde…", o: ["fiyat yüksek kalır", "fiyat daha fazla firmayla en düşük ATC'ye geri döner", "firma sayısı azalır", "firmalar kâr elde etmeye devam eder"], a: 1, e: "Kârlar, fiyat en düşük ATC'ye dönene kadar girişi çeker." },
    ],
    summary: ["Kârlar girişi çeker; zararlar çıkışa yol açar.", "Uzun dönem dengesi: P = MC = en düşük ATC, sıfır iktisadi kâr.", "Bu sonuç hem üretim hem tahsis açısından etkindir.", "Sabit maliyetli sektörlerin uzun dönem arz eğrisi yataydır."],
  });

  /* ================= Tekel ================= */
  Sim.add("monopoly", {
    title: "Tam tekel",
    blurb: "Marjinal hasılat, tekel fiyatı ve piyasa gücünün toplumsal refah kaybı.",
    minutes: "Tam ders: yaklaşık 30 dakika",
    concepts: `
      <p><b>Tam tekel</b>, yakın ikamesi olmayan bir ürünün tek satıcısıdır ve <b>giriş engelleriyle</b> korunur: ölçek ekonomileri (doğal tekel), yasal engeller (patentler, lisanslar), temel kaynakların sahipliği veya stratejik fiyatlama.</p>
      <ul><li>Tekelci negatif eğimli <b>piyasa talep</b> eğrisiyle karşı karşıyadır; daha fazla satmak için tüm birimlerde fiyatı düşürmelidir: <b>MR &lt; P</b>.</li>
      <li>Kârını <b>MR = MC</b> olan yerde en yüksek düzeye çıkarır, sonra alıcıların o miktar için ödeyeceği en yüksek fiyatı (talep eğrisinden okunur) ister.</li>
      <li>Rekabete göre üretim daha düşük, fiyat daha yüksektir ve bir <b>toplumsal refah kaybı (dara kaybı)</b> vardır. Tekelci, talebin inelastik olduğu bölgede asla faaliyet göstermez.</li>
      <li>Düzenleyiciler doğal tekellere <b>sosyal açıdan optimal fiyatlama</b> (P = MC) ya da <b>adil getiri fiyatlaması</b> (P = ATC) uygulayabilir.</li></ul>`,
    example: `
      <p>Talep: P = 100 − Q. Marjinal maliyet 20'de sabittir (sabit maliyet yok).</p>
      <ul><li>TR = 100Q − Q² ⟹ MR = 100 − 2Q.</li>
      <li>MR = MC: 100 − 2Q = 20 ⟹ <b>Q<sub>m</sub> = 40</b>, P<sub>m</sub> = 100 − 40 = <b>60</b>.</li>
      <li>Kâr = (60 − 20) × 40 = <b>1.600</b>.</li>
      <li>Rekabetçi bir sektör P = MC olan yerde üretirdi: Q<sub>c</sub> = 80, P<sub>c</sub> = 20.</li>
      <li>Toplumsal refah kaybı = ½ × (60 − 20) × (80 − 40) = <b>800</b>.</li></ul>`,
    explore: {
      params: [
        { k: "a", label: "Talep kesişim noktası", min: 60, max: 160, step: 5, val: 100 },
        { k: "c", label: "Q = 0'da marjinal maliyet", min: 0, max: 60, step: 2, val: 20 },
        { k: "d", label: "MC'nin eğimi", min: 0, max: 1, step: 0.1, val: 0 },
      ],
      view(s) {
        const D = (q) => s.a - q, MR = (q) => s.a - 2 * q, MC = (q) => s.c + s.d * q;
        const qm = Math.max(0, (s.a - s.c) / (2 + s.d)), pm = D(qm), qc = Math.max(0, (s.a - s.c) / (1 + s.d)), pc = D(qc);
        const tc = s.c * qm + (s.d * qm * qm) / 2, prof = pm * qm - tc, ac = qm > 0 ? tc / qm : s.c;
        const dwl = 0.5 * (pm - MC(qm)) * (qc - qm), eps = qm > 0 ? -pm / qm : -Infinity;
        const p = plot({ xmax: 160, ymax: 170, xlab: "Miktar", ylab: "TL" });
        p.area([[0, s.a], [qm, pm], [0, pm]], "a1").rect(0, ac, qm, pm, "a4").area([[qm, pm], [qc, pc], [qm, MC(qm)]], "a3");
        p.curve(D, 0, 160, "k1").curve(MR, 0, 160, "k1d").curve(MC, 0, 160, "k2");
        p.dot(qm, pm, "tekel").dot(qm, MR(qm), "MR = MC", "dt2").dot(qc, pc, "rekabetçi", "dt2").guide(qm, pm);
        return {
          svg: p.svg("Tekel", [["k1", "Talep"], ["k1d", "MR"], ["k2", "MC"]]),
          read: tbl([row("Tekel üretimi", fmt(qm, 1)), row("Tekel fiyatı", tl(pm)), row("Kâr", fmt(prof, 1)), row("Rekabetçi üretim ve fiyat", `${fmt(qc, 1)}, ${tl(pc)}`), row("Toplumsal refah kaybı", fmt(dwl, 1)), row("Tekel noktasında fiyat esnekliği", fmt(eps, 2)), row("Kâr marjı (P − MC)/P", pct((pm - MC(qm)) / pm))]) +
            `<p class="note"><span class="sw1" style="background:var(--a1)"></span>CS <span class="sw1" style="background:var(--a4)"></span>kâr <span class="sw1" style="background:var(--a3)"></span>DWL. Tekel noktasında esneklik her zaman ≤ −1'dir: tekelci talebin esnek kısmında kalır.</p>`,
        };
      },
      tasks: ["Marjinal maliyeti artırın. Tekel fiyatı maliyet artışının tamamı kadar mı yükseliyor?", "MC'yi sıfıra indirin. Tekelci nerede üretiyor? Oradaki esneklik nedir?", "MC'yi pozitif eğimli yapın. Tekel ve rekabetçi sonuçlar nasıl değişiyor?"],
    },
    derive: [
      "Toplam hasılat TR = P(Q)·Q. P = a − bQ için TR = aQ − bQ², dolayısıyla <span class='math'>MR = a − 2bQ</span> MR'ın kesişim noktası talepte olanla aynı, eğimi ise iki katıdır.",
      "Kâr MR = MC olan yerde en yüksektir: a − 2bQ = c + dQ ⟹ Q<sub>m</sub> = (a − c)/(2b + d).",
      "Fiyat talep eğrisinden gelir: P<sub>m</sub> = a − bQ<sub>m</sub> &gt; MC(Q<sub>m</sub>).",
      "Rekabette P = MC: Q<sub>c</sub> = (a − c)/(b + d) &gt; Q<sub>m</sub>. Q<sub>m</sub> ile Q<sub>c</sub> arasındaki birimler alıcılar için maliyetlerinden daha değerlidir; bu yüzden kayıpları toplumsal refah kaybıdır.",
      "MR = P(1 + 1/ε) ve MC &gt; 0 olduğundan, MR &gt; 0 olması |ε| &gt; 1 gerektirir: tekelci yalnızca talebin esnek olduğu yerde faaliyet gösterir.",
    ],
    exercises: [
      { type: "num", q: "Talep P = 120 − Q, sabit MC = 20. Tekel üretimi nedir?", a: 50, e: "MR = 120 − 2Q = 20 ⟹ Q = 50." },
      { type: "num", q: "Aynı piyasada tekel fiyatı nedir?", a: 70, unit: "TL", e: "P = 120 − 50 = 70." },
      { type: "num", q: "Toplumsal refah kaybı nedir?", a: 1250, e: "Q<sub>c</sub> = 100; toplumsal refah kaybı = ½ × (70 − 20) × (100 − 50) = 1.250." },
      { type: "mc", q: "Doğal tekel esas olarak şunun sonucunda ortaya çıkar:", o: ["patentler", "piyasa talebinin tamamı boyunca ölçek ekonomileri", "devlet mülkiyeti", "inelastik talep"], a: 1, e: "Tek bir firma piyasaya iki ya da daha fazla firmadan daha düşük bir ATC ile arz sağlayabilir." },
    ],
    summary: ["Tekel giriş engellerine dayanır.", "MR talebin altındadır; tekelci MR = MC belirler ve talep fiyatını ister.", "Rekabete göre daha düşük üretim ve daha yüksek fiyat; toplumsal refah kaybıyla birlikte.", "Tekelci her zaman talebin esnek kısmında faaliyet gösterir."],
  });

  /* ================= Oligopol ve oyun teorisi ================= */
  function game(s) {
    const pay = { HH: [s.R, s.R], HL: [s.S, s.T], LH: [s.T, s.S], LL: [s.P, s.P] };
    const brA = { H: s.R >= s.T ? ["H"] : ["L"], L: s.S >= s.P ? ["H"] : ["L"] };
    if (s.R === s.T) brA.H = ["H", "L"]; if (s.S === s.P) brA.L = ["H", "L"];
    const nash = ["HH", "HL", "LH", "LL"].filter((c) => brA[c[1]].includes(c[0]) && brA[c[0]].includes(c[1]));
    const dom = brA.H.length === 1 && brA.L.length === 1 && brA.H[0] === brA.L[0] ? brA.H[0] : null;
    return { pay, brA, nash, dom, pd: s.T > s.R && s.R > s.P && s.P > s.S };
  }
  Sim.add("oligopoly", {
    title: "Tekelci rekabet ve oligopol",
    blurb: "Farklılaştırılmış ürünler, stratejik fiyatlama ve tutsak ikilemi.",
    minutes: "Tam ders: yaklaşık 30 dakika",
    concepts: `
      <p><b>Tekelci rekabet:</b> çok sayıda firma, <b>farklılaştırılmış</b> ürünler, kolay giriş (restoranlar, kuaförler, giyim markaları). Her firmanın biraz fiyat belirleme gücü vardır, bu yüzden talep eğrisi negatif eğimlidir. Uzun dönemde giriş iktisadi kârı ortadan kaldırır: <b>P = ATC</b>, ancak P &gt; MC'dir ve firma en düşük ATC'nin gerisinde üretir (<b>atıl kapasite</b>). Firmalar ürün çeşitliliği ve reklamla rekabet eder.</p>
      <p><b>Oligopol:</b> birkaç büyük firma, yüksek giriş engelleri ve <b>karşılıklı bağımlılık</b>: her firmanın en iyi kararı rakiplerinin ne yaptığına bağlıdır. <b>Oyun teorisi</b> bu tür stratejik seçimleri inceler.</p>
      <ul><li><b>Baskın strateji</b>, rakip ne yaparsa yapsın en iyi olan stratejidir.</li>
      <li><b>Nash dengesi</b>, hiçbir firmanın yalnızca kendi seçimini değiştirerek kazanç sağlayamadığı bir strateji çiftidir.</li>
      <li><b>Tutsak ikileminde</b> iki firmanın da baskın stratejisi vardır (fiyat kırmak), ancak denge ikisini de işbirliği yapmış olmalarına göre daha kötü durumda bırakır. Bu, <b>kartellerin</b> neden istikrarsız olduğunu ve gizli anlaşmanın neden rekabet hukukuna göre yasak olduğunu açıklar.</li>
      <li><b>Tekrarlanan oyunlarda</b> firmalar geleceğe yeterince değer veriyorsa gelecekte cezalandırılma tehdidi işbirliğini sürdürebilir.</li></ul>`,
    example: `
      <p>Aynı hatta uçan iki havayolu <b>Yüksek</b> ya da <b>Düşük</b> bilet fiyatı seçiyor. Kârlar (milyon TL), önce A firmasınınki:</p>
      <table class="t"><tr><th></th><th>B: Yüksek</th><th>B: Düşük</th></tr><tr><th>A: Yüksek</th><td>10, 10</td><td>3, 14</td></tr><tr><th>A: Düşük</th><td>14, 3</td><td>6, 6</td></tr></table>
      <ul><li>B Yüksek fiyat uygularsa A, Düşük ile daha çok kazanır (14 &gt; 10). B Düşük uygularsa A yine Düşük'ü tercih eder (6 &gt; 3). <b>Düşük baskın stratejidir</b> ve aynısı B için de geçerlidir.</li>
      <li>Nash dengesi her birine 6 veren (Düşük, Düşük)'tür; oysa (Yüksek, Yüksek) her birine 10 verirdi: bir tutsak ikilemi.</li>
      <li>Oyun tekrarlanırsa ve bir anlaşmayı bozmak sonsuza kadar düşük fiyatlarla cezalandırılırsa, iskonto faktörü δ ≥ (14 − 10)/(14 − 6) = <b>0,5</b> olduğunda işbirliği sürdürülebilir.</li></ul>`,
    explore: {
      params: [
        { k: "R", label: "İkisi de Yüksek: her biri kazanır", min: 0, max: 24, step: 1, val: 10 },
        { k: "T", label: "Yüksek'e karşı Düşük: fiyat kıran kazanır", min: 0, max: 24, step: 1, val: 14 },
        { k: "S", label: "Düşük'e karşı Yüksek: diğeri kazanır", min: 0, max: 24, step: 1, val: 3 },
        { k: "P", label: "İkisi de Düşük: her biri kazanır", min: 0, max: 24, step: 1, val: 6 },
        { k: "dl", label: "İskonto faktörü δ (tekrarlanan oyun)", min: 0, max: 0.95, step: 0.05, val: 0.6 },
      ],
      view(s) {
        const g = game(s), cells = { HH: [0, 0], HL: [0, 1], LH: [1, 0], LL: [1, 1] };
        let svg = `<svg viewBox="0 0 560 340" class="fig" role="img" aria-label="Ödemeler matrisi"><title>Ödemeler matrisi</title>
          <text x="330" y="28" class="lb b" text-anchor="middle">B firması</text><text x="250" y="58" class="lb" text-anchor="middle">Yüksek</text><text x="420" y="58" class="lb" text-anchor="middle">Düşük</text>
          <text x="40" y="200" class="lb b" text-anchor="middle" transform="rotate(-90 40 200)">A firması</text><text x="120" y="135" class="lb" text-anchor="middle">Yüksek</text><text x="120" y="265" class="lb" text-anchor="middle">Düşük</text>`;
        Object.entries(cells).forEach(([c, [r, k]]) => {
          const x = 165 + k * 170, y = 70 + r * 130, isN = g.nash.includes(c), [a, b] = g.pay[c];
          const brA = g.brA[c[1]].includes(c[0]), brB = g.brA[c[0]].includes(c[1]);
          svg += `<rect x="${x}" y="${y}" width="170" height="130" class="box-n" style="${isN ? "fill:var(--a4);stroke-width:3" : ""}"/>
            <text x="${x + 55}" y="${y + 72}" class="lb ${brA ? "b" : ""}" text-anchor="middle" style="font-size:20px"><tspan class="lb m" style="font-size:12px">A </tspan>${a}${brA ? "✓" : ""}</text>
            <text x="${x + 118}" y="${y + 72}" class="lb ${brB ? "b" : ""}" text-anchor="middle" style="font-size:20px"><tspan class="lb m" style="font-size:12px">B </tspan>${b}${brB ? "✓" : ""}</text>
            ${isN ? `<text x="${x + 85}" y="${y + 112}" class="lb b" text-anchor="middle">Nash dengesi</text>` : ""}`;
        });
        svg += `</svg>`;
        const delta = g.pd ? (s.T - s.R) / (s.T - s.P) : NaN;
        const nm = { HH: "(Yüksek, Yüksek)", HL: "(Yüksek, Düşük)", LH: "(Düşük, Yüksek)", LL: "(Düşük, Düşük)" };
        return {
          svg,
          read: tbl([row("Baskın strateji", g.dom ? (g.dom === "H" ? "Yüksek" : "Düşük") : "yok"), row("Nash dengeleri", g.nash.map((c) => nm[c]).join(", ") || "saf stratejilerde yok"), row("Tutsak ikilemi mi?", g.pd ? "evet" : "hayır"), row("İşbirliği şu durumda sürdürülebilir: δ ≥", isFinite(delta) ? fmt(delta, 2) : "–"), row("δ = " + fmt(s.dl, 2) + " ile", isFinite(delta) ? (s.dl >= delta ? "işbirliği sürdürülebilir" : "işbirliği çöker") : "–")]) +
            `<p class="note">Soldaki sayı: A firmasının ödemesi (A), sağdaki sayı: B firmasınınki (B). ✓ en iyi tepkiyi gösterir. Yeşil hücre bir Nash dengesidir.</p>`,
        };
      },
      tasks: ["Varsayılan sayılarla her hücreyi kontrol edin: hangi firma sapmak istiyor?", "Fiyat kıranın ödemesini 10'un altına indirin. Hâlâ bir tutsak ikilemi mi? Dengeye ne oluyor?", "δ'yı 0,3'ten 0,8'e çıkarın. İki havayolu resmî bir anlaşma olmadan ne zaman yüksek fiyatları koruyabilir?"],
    },
    derive: [
      "A firmasının B'nin Yüksek'ine en iyi tepkisi: R (Yüksek) ile T'yi (Düşük) karşılaştırın. B'nin Düşük'üne: S (Yüksek) ile P'yi (Düşük) karşılaştırın.",
      "T &gt; R ve P &gt; S ise Düşük, iki durumda da A'nın en iyi tepkisidir: baskın bir strateji. Simetri gereği B için de öyledir; dolayısıyla (Düşük, Düşük) tek Nash dengesidir.",
      "Ayrıca R &gt; P ise ikisi de (Yüksek, Yüksek)'i tercih ederdi: bireysel olarak rasyonel seçimler toplu olarak daha kötü bir sonuca yol açar. Bu <b>tutsak ikilemidir</b>.",
      "Tetik stratejili tekrarlanan oyun: sonsuza kadar işbirliği yapmak R/(1 − δ) değerindedir; bir kez sapmak T + δP/(1 − δ) değerindedir.",
      "R/(1 − δ) ≥ T + δP/(1 − δ) ise işbirliği sürdürülebilir; bu da şuna sadeleşir: <span class='math'>δ ≥ (T − R)/(T − P)</span>",
    ],
    exercises: [
      { type: "mc", q: "Örnekteki ödemeler matrisinde her firmanın baskın stratejisi nedir?", o: ["Yüksek", "Düşük", "Baskın strateji yok", "Rakibi taklit etmek"], a: 1, e: "Rakip ne yaparsa yapsın Düşük daha fazla kazandırır (14 &gt; 10 ve 6 &gt; 3)." },
      { type: "num", q: "T = 20, R = 12, P = 8. İşbirliğini sürdüren en düşük iskonto faktörü nedir? (iki ondalık)", a: 0.67, tol: 0.01, e: "(20 − 12)/(20 − 8) = 8/12 ≈ 0,67." },
      { type: "mc", q: "Uzun dönem dengesinde tekelci rekabetçi bir firma…", o: ["iktisadi kâr elde eder", "en düşük ATC'de üretir", "atıl kapasiteyle sıfır iktisadi kâr elde eder", "P = MC belirler"], a: 2, e: "Giriş P'yi ATC'ye kadar düşürür, ancak ATC'nin negatif eğimli kısmında." },
      { type: "mc", q: "Nash dengesi şu durumdur:", o: ["iki oyuncu da mümkün olan en yüksek kazancı elde eder", "hiçbir oyuncu tek başına strateji değiştirerek kazanç sağlayamaz", "oyuncular işbirliği yapar", "oyunculardan birinin baskın stratejisi vardır"], a: 1, e: "Her strateji diğerine karşı en iyi tepkidir." },
    ],
    summary: ["Tekelci rekabet: farklılaştırılmış ürünler, uzun dönemde sıfır kâr, atıl kapasite.", "Oligopol: az sayıda firma ve karşılıklı bağımlılık.", "Baskın stratejiler ve Nash dengeleri stratejik sonuçları öngörür.", "Tutsak ikilemi fiyat savaşlarını ve istikrarsız kartelleri açıklar; tekrar işbirliğini sürdürebilir."],
  });

  /* ================= Kaynak talebi ================= */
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
    title: "Kaynak talebi",
    blurb: "Marjinal hasılat ürünü ve firmanın emek talebi.",
    minutes: "Tam ders: yaklaşık 25 dakika",
    concepts: `
      <p>Bir kaynağa olan talep <b>türev taleptir</b>: firmalar işçileri ürettikleri mallar nedeniyle ister.</p>
      <ul><li><b>Marjinal hasılat ürünü</b> (MRP), kaynağın bir birim daha kullanılmasından elde edilen ek hasılattır: MRP = MP × MR. Rekabetçi bir ürün piyasasında MR = P olduğundan <b>MRP = MP × P</b>.</li>
      <li><b>Marjinal kaynak maliyeti</b> (MRC), kaynağın bir birim daha kullanılmasının ek maliyetidir. Rekabetçi bir emek piyasasında MRC = ücrettir.</li>
      <li>Firma <b>MRP = MRC</b> olan noktaya kadar işçi alır. Dolayısıyla MRP cetveli firmanın emek talep eğrisidir.</li>
      <li>Emek talebi ürün talebiyle (ürün fiyatı), verimlilikle ve diğer kaynakların fiyatlarıyla (ikame ve tamamlayıcılar) kayar.</li>
      <li>Ürün piyasasında tekel gücü olan bir firmanın MRP'si daha düşük ve daha diktir, çünkü ek üretimi satmak için fiyatı düşürmesi gerekir.</li></ul>`,
    example: `
      <p>Bir mobilya atölyesi rekabetçi bir piyasada sandalyeleri <b>10 TL</b>'den (yüzler cinsinden) satıyor. Art arda alınan işçilerin marjinal ürünleri: ${MPL.join(", ")} sandalye.</p>
      <ul><li>MRP: ${MPL.map((m) => m * 10).join(", ")}.</li>
      <li><b>55</b>'lik bir ücrette 5. işçi 60 &gt; 55 ekler, ama 6. işçi yalnızca 50 &lt; 55 ekler: firma <b>5 işçi</b> alır.</li>
      <li>Ücret 35'e düşerse 7 işçi alır. Ücreti alınan işçi sayısına karşı çizmek emek talep eğrisini verir.</li></ul>`,
    explore: {
      params: [
        { k: "p", label: "Ürün fiyatı", min: 2, max: 20, step: 1, val: 10 },
        { k: "w", label: "Ücret", min: 5, max: 200, step: 5, val: 55 },
        { k: "mk", label: "Ürün piyasası", type: "choice", opts: [["comp", "Rekabetçi"], ["mono", "Tekel"]], val: "comp" },
      ],
      view(s) {
        const L = mrpList(s), hired = L.filter((x) => x.mrp >= s.w - 1e-9).length;
        const p = plot({ xmin: 0, xmax: 10.8, ymax: Math.max(220, L[0].mrp * 1.1), ymin: Math.min(0, ...L.map((x) => x.mrp)) - 5, xlab: "İşçi", ylab: "TL", xstep: 1 });
        L.forEach((x) => p.rect(x.L - 0.4, 0, x.L + 0.4, x.mrp, x.L <= hired ? "a4" : "a5"));
        p.hline(s.w, "k2", "ücret = MRC");
        return {
          svg: p.svg("Emeğin marjinal hasılat ürünü", [["k2", "ücret"]]),
          read: tbl([row("Alınan işçi", hired), row("Üretim", hired ? L[hired - 1].tp : 0), row("Alınan son işçinin MRP'si", hired ? fmt(L[hired - 1].mrp, 1) : "–"), row("Sonraki işçinin MRP'si", hired < 10 ? fmt(L[hired].mrp, 1) : "–")]) +
            `<p class="note">Yeşil çubuklar: alınan işçiler (MRP ≥ ücret). ${s.mk === "mono" ? "Tekelde üretim arttıkça fiyat düşer; bu yüzden MRP, MP'den daha hızlı azalır." : "Rekabette MRP = MP × P."}</p>`,
        };
      },
      tasks: ["Ücreti adım adım düşürün ve kaç işçi alındığını kaydedin: emek talep eğrisini çiziyorsunuz.", "Ürün fiyatını 10'dan 15'e çıkarın. Emek talebine ne oluyor?", "Tekel ürün piyasasına geçin. Aynı ücrette neden daha az işçi alınıyor?"],
    },
    derive: [
      "Bir işçi daha MP birim üretim ekler. Her ek birim hasılata MR ekler. Dolayısıyla işçinin kattığı: <span class='math'>MRP = MP × MR</span>",
      "Rekabetçi bir ürün piyasasında MR = P olduğundan MRP = MP × P'dir. Azalan verimler, daha fazla işçi alındıkça MRP'nin düşmesine yol açar.",
      "MRP ≥ MRC ise bir işçi almak kârlıdır. Rekabetçi bir emek piyasasında MRC = w'dir.",
      "Firma MRP = w olana kadar işçi alır. Her ücret için MRP cetveli kaç işçi alınacağını söyler: <b>MRP eğrisi emek talep eğrisidir</b>.",
      "Daha yüksek bir ürün fiyatı ya da verimlilik her L düzeyinde MRP'yi artırır ve emek talebini sağa kaydırır.",
    ],
    exercises: [
      { type: "num", q: "Art arda alınan işçilerin MP'si: 10, 9, 8, 7, 6, 5, 4… Ürün fiyatı 8, ücret 40. Kaç işçi alınır?", a: 6, e: "MRP: 80, 72, 64, 56, 48, 40, 32. 6. işçinin MRP'si ücrete eşittir; 7.'ninki altındadır." },
      { type: "num", q: "Ürün fiyatı 10 iken 3. işçinin MRP'si nedir?", a: 80, e: "MP = 8; 8 × 10 = 80." },
      { type: "mc", q: "Ürünün fiyatı artıyor. Emek talebi…", o: ["sola kayar", "sağa kayar", "değişmez", "dikey hâle gelir"], a: 1, e: "MRP = MP × P her istihdam düzeyinde artar." },
      { type: "mc", q: "Kaynak talebine neden türev talep denir?", o: ["Kaynağın üretimine katkıda bulunduğu ürünlerin talebine bağlı olduğu için", "Ücretten türetildiği için", "Devlet tarafından belirlendiği için", "Kaynaklar kıt olduğu için"], a: 0, e: "Firmalar girdileri yalnızca ürettikleri ürün için ister." },
    ],
    summary: ["Kaynak talebi ürün talebinden türetilir.", "MRP = MP × MR (rekabette = MP × P).", "Firmalar MRP = MRC olana kadar işçi alır; MRP eğrisi emek talebidir.", "Ürün fiyatı, verimlilik ve diğer girdi fiyatları emek talebini kaydırır."],
  });

  /* ================= Ücretlerin belirlenmesi ================= */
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
    title: "Ücretlerin belirlenmesi",
    blurb: "Rekabetçi emek piyasaları, monopson ve asgari ücret.",
    minutes: "Tam ders: yaklaşık 30 dakika",
    concepts: `
      <p><b>Tam rekabetçi bir emek piyasasında</b> çok sayıda firma aynı tür emeği istihdam eder ve her biri ücret alıcıdır. Ücret ve istihdam, piyasa emek talebinin (MRP'lerin toplamı) emek arzıyla kesiştiği yerde belirlenir.</p>
      <p><b>Monopsonda</b> piyasaya tek bir işveren hâkimdir (örneğin küçük bir kasabadaki tek büyük fabrika). Daha fazla işçi almak için <b>tüm</b> işçilerin ücretini artırması gerekir; bu yüzden <b>marjinal kaynak maliyeti ücreti aşar</b>: MRC &gt; w.</p>
      <ul><li>Monopsoncu MRP = MRC olan yerde işçi alır ve o istihdam için arz eğrisindeki en düşük ücreti öder: rekabete göre <b>hem istihdam hem ücret daha düşüktür</b>.</li>
      <li>Rekabetçi ücretin üzerindeki bir <b>asgari ücret</b>, rekabetçi bir piyasada istihdamı azaltır ve işsizlik yaratır.</li>
      <li>Monopsonda iyi seçilmiş bir asgari ücret <b>hem ücreti hem istihdamı artırabilir</b>, çünkü MRC'yi arz eğrisine kadar yatay yapar.</li></ul>
      <p>Sendikalar (meslek ve sanayi sendikaları), ikili tekel ve ücret farklılıkları (beceriler, telafi edici farklar, ayrımcılık, hareketsizlik) bu fikirleri genişletir.</p>`,
    example: `
      <p>Emek arzı: w = 20 + 0,5L. Emek talebi (MRP): w = 200 − L.</p>
      <ul><li><b>Rekabetçi:</b> 20 + 0,5L = 200 − L ⟹ L = 120, w = 80.</li>
      <li><b>Monopson:</b> toplam ücret faturası = wL = 20L + 0,5L², dolayısıyla MRC = 20 + L. MRC = MRP: 20 + L = 200 − L ⟹ L = 90; ücret arzdan: w = 20 + 45 = <b>65</b>.</li>
      <li><b>Monopsonda 75'lik asgari ücret:</b> firma 75'ten 2 × (75 − 20) = 110 işçiye kadar alabilir. 110'da MRP 90 &gt; 75'tir; bu yüzden <b>110</b> işçinin hepsini alır: daha yüksek ücret <i>ve</i> daha yüksek istihdam.</li>
      <li><b>Rekabetçi piyasada 100'lük asgari ücret:</b> firmalar 100 işçi alır, ama 160 kişi çalışmak ister: <b>60 işsiz</b>.</li></ul>`,
    explore: {
      params: [
        { k: "mt", label: "Piyasa yapısı", type: "choice", opts: [["comp", "Rekabetçi"], ["mono", "Monopson"]], val: "mono" },
        { k: "wm", label: "Asgari ücret (0 = yok)", min: 0, max: 140, step: 5, val: 0 },
        { k: "A", label: "Emek talebi kesişim noktası", min: 150, max: 250, step: 10, val: 200 },
      ],
      view(s) {
        const R = labor(s), p = plot({ xmax: 220, ymax: 260, xlab: "İşçi", ylab: "Ücret (saat başına TL)" });
        p.curve((L) => s.A - L, 0, 220, "k1").curve((L) => 20 + 0.5 * L, 0, 220, "k2");
        if (s.mt === "mono") p.curve((L) => 20 + L, 0, 220, "k2d");
        if (s.wm > 0) p.hline(s.wm, "k4", "asgari ücret");
        p.dot(R.L, R.w, "sonuç").guide(R.L, R.w);
        if (s.mt === "mono") p.dot(R.cL, R.cW, "rekabetçi", "dt2");
        if (R.unemp > 0) p.line(R.L, R.w, R.L + R.unemp, R.w, "k3");
        return {
          svg: p.svg("Emek piyasası", [["k1", "MRP (talep)"], ["k2", "Arz"], ...(s.mt === "mono" ? [["k2d", "MRC"]] : []), ...(R.unemp > 0 ? [["k3", "işsizlik"]] : [])]),
          read: tbl([row("İstihdam", fmt(R.L, 1)), row("Ücret", tl(R.w)), row("İşsizlik", fmt(R.unemp, 1)), row("Rekabetçi karşılaştırma", `${fmt(R.cL, 1)} işçi, ${tl(R.cW)}`), row("Monopson karşılaştırması", `${fmt(R.mL, 1)} işçi, ${tl(R.mW)}`)]),
        };
      },
      tasks: ["Monopson: asgari ücreti 0'dan 80'e 5'er 5'er artırın. İstihdamı izleyin. En yüksek nerede?", "Rekabetçi piyasa: 100'lük bir asgari ücret belirleyin. Kim kazanıyor, kim kaybediyor?", "Aynı politika iki piyasa yapısında neden ters istihdam etkileri doğurabilir?"],
    },
    derive: [
      "w = 20 + 0,5L arzı, ücret faturasının W(L) = wL = 20L + 0,5L² olduğu anlamına gelir.",
      "Monopsoncunun marjinal kaynak maliyeti türevdir: <span class='math'>MRC = 20 + L &gt; w</span> çünkü bir işçi daha almak, zaten çalışan herkesin ücretini yükseltir.",
      "Kâr maksimizasyonu: MRP = MRC ⟹ 200 − L = 20 + L ⟹ L = 90; ücret arz eğrisinden okunur: w = 65.",
      "Bir w̄ asgari ücreti, arz eğrisine kadar ücreti istihdamdan bağımsız kılar; dolayısıyla orada MRC = w̄'dir. Firma min{L<sub>s</sub>(w̄), L<sub>d</sub>(w̄)} kadar işçi alır.",
      "Monopson ücreti (65) ile rekabetçi ücret (80) arasında w̄'yi artırmak istihdamı arz eğrisi boyunca artırır; 80'in üzerinde istihdam talep eğrisi boyunca azalır.",
    ],
    exercises: [
      { type: "num", q: "Arz w = 20 + 0,5L ve MRP = 200 − L iken bir monopsoncu kaç işçi alır?", a: 90, e: "MRC = 20 + L = 200 − L ⟹ L = 90." },
      { type: "num", q: "Monopsoncu hangi ücreti öder?", a: 65, unit: "TL", e: "Arz eğrisinden: 20 + 0,5 × 90 = 65." },
      { type: "num", q: "Aynı piyasanın rekabetçi sürümünde 100'lük bir asgari ücret belirleniyor. Kaç işçi işsiz kalır?", a: 60, e: "Talep: 200 − 100 = 100. Arz: 2 × (100 − 20) = 160. İşsizlik: 60." },
      { type: "mc", q: "Bir monopsoncu için emeğin marjinal kaynak maliyeti…", o: ["ücrete eşittir", "ücretin üzerindedir", "ücretin altındadır", "sıfırdır"], a: 1, e: "Bir işçi daha almak tüm işçiler için daha yüksek ücret gerektirir." },
    ],
    summary: ["Rekabetçi emek piyasaları w ve L'yi emek talebinin arzla kesiştiği yerde belirler.", "Monopsoncu MRC &gt; w ile karşılaşır ve daha düşük ücretle daha az işçi alır.", "Rekabetçi ücretin üzerindeki asgari ücret rekabetçi piyasalarda işsizliğe yol açar.", "Monopsonda ılımlı bir asgari ücret hem ücretleri hem istihdamı artırabilir."],
  });

  /* ================= Rant, faiz ve kâr ================= */
  const PROJ = [{ r: 30, m: 10 }, { r: 24, m: 10 }, { r: 18, m: 15 }, { r: 12, m: 20 }, { r: 8, m: 15 }, { r: 5, m: 10 }];
  Sim.add("rent", {
    title: "Rant, faiz ve kâr",
    blurb: "Topraktaki iktisadi rant, faiz oranı ve yatırım ve kârın kaynakları.",
    minutes: "Tam ders: yaklaşık 25 dakika",
    concepts: `
      <p><b>İktisadi rant</b>, toprak ve arzı <b>tam inelastik</b> olan diğer kaynaklar için ödenen fiyattır. Miktar tepki veremediği için rant tamamen talep tarafından belirlenir ve hiçbir teşvik işlevi görmez: bir <b>arz fazlasıdır (rant)</b>. Bu yüzden bazı iktisatçılar (Henry George) toprak rantının vergilendirilmesini önermiştir.</p>
      <p><b>Faiz</b>, paranın kullanımı için ödenen fiyattır. Firmalar bir projenin <b>beklenen getiri oranı</b> <b>reel faiz oranını</b> aştığında yatırım yapmak için borçlanır. Daha düşük reel faizler daha fazla projeyi değerli kılar: yatırım talep eğrisi negatif eğimlidir.</p>
      <div class="math">reel faiz oranı ≈ nominal faiz oranı − beklenen enflasyon</div>
      <p><b>İktisadi kâr</b>, normal kâr dahil tüm maliyetlerden sonra kalan tutardır. Kaynakları <b>sigortalanamaz risk</b>, <b>yenilik</b> ve <b>tekel gücüdür</b>. Kârlar kaynakların en çok nerede değer gördüğünün sinyalini verir ve büyümeyi finanse eder.</p>`,
    example: `
      <p><b>Toprak:</b> arzı sabit 100 bin hektar; talep R = 150 − 0,5Q. Hektar başına rant = 150 − 50 = <b>100</b>. Talep R = 180 − 0,5Q'ya yükselirse rant 130'a çıkar, toprak miktarı ise değişmez.</p>
      <p><b>Yatırım:</b> beklenen getirileri %30, %24, %18, %12, %8 ve %5 olan altı proje. Nominal faiz %45 ve beklenen enflasyon %30 iken reel faiz yaklaşık <b>%15</b>'tir. Yalnızca %30, %24 ve %18'lik projeler kârlıdır: yatırım = 10 + 10 + 15 = <b>35 milyar TL</b>.</p>`,
    explore: {
      params: [
        { k: "mode", label: "Konu", type: "choice", opts: [["land", "Toprak rantı"], ["inv", "Faiz ve yatırım"]], val: "land" },
        { k: "a", label: "Toprak talebi (kesişim noktası)", min: 40, max: 200, step: 5, val: 150, when: (s) => s.mode === "land" },
        { k: "S", label: "Sabit toprak arzı", min: 40, max: 160, step: 10, val: 100, when: (s) => s.mode === "land" },
        { k: "i", label: "Nominal faiz oranı", min: 0, max: 60, step: 1, val: 45, when: (s) => s.mode === "inv", show: (v) => "%" + v },
        { k: "pi", label: "Beklenen enflasyon", min: 0, max: 50, step: 1, val: 30, when: (s) => s.mode === "inv", show: (v) => "%" + v },
      ],
      view(s) {
        if (s.mode === "land") {
          const R = Math.max(0, s.a - 0.5 * s.S), p = plot({ xmax: 180, ymax: 210, xlab: "Toprak (bin hektar)", ylab: "Hektar başına rant (TL)" });
          p.rect(0, 0, s.S, R, "a4").curve((q) => s.a - 0.5 * q, 0, 180, "k1").vline(s.S, "k2", "arz").dot(s.S, R, "").guide(s.S, R);
          return { svg: p.svg("Toprak rantı", [["k1", "Talep"], ["k2", "Arz (sabit)"]]), read: tbl([row("Hektar başına rant", tl(R, 1)), row("Toplam rant", fmt(R * s.S, 0))]) + `<p class="note">Talebi değiştirin: rant hareket eder, toprak miktarı etmez. Taralı alan saf arz fazlasıdır.</p>` };
        }
        const real = s.i - s.pi, fisher = ((1 + s.i / 100) / (1 + s.pi / 100) - 1) * 100;
        const steps = []; let x = 0; PROJ.forEach((pr) => { steps.push([x, pr.r], [x + pr.m, pr.r]); x += pr.m; }); steps.push([x, 0]);
        const inv = PROJ.filter((pr) => pr.r > real).reduce((a, pr) => a + pr.m, 0);
        const p = plot({ xmax: 85, ymin: -20, ymax: 40, xlab: "Yatırım (milyar TL)", ylab: "Oran (%)" });
        p.rect(0, Math.max(-20, real), inv, -20, "a4").path(steps, "k1").hline(real, "k2", "reel faiz oranı");
        return { svg: p.svg("Yatırım talebi", [["k1", "beklenen getiriler"], ["k2", "reel faiz oranı"]]), read: tbl([row("Reel faiz (yaklaşık)", "%" + fmt(real, 1)), row("Reel faiz (tam)", "%" + fmt(fisher, 1)), row("Kârlı projeler", PROJ.filter((pr) => pr.r > real).map((pr) => "%" + pr.r).join(", ") || "yok"), row("Toplam yatırım", fmt(inv, 0) + " milyar TL")]) + `<p class="note">Enflasyon yüksekken yaklaşık formül (i − π) reel faizi olduğundan yüksek gösterir; tam formül (1 + i)/(1 + π) − 1'dir.</p>` };
      },
      tasks: ["Toprak: talep kesişim noktasını iki katına çıkarın. Rant ne kadar değişiyor? Toprak miktarı değişiyor mu?", "Yatırım: nominal faizi %45'te tutun ve beklenen enflasyonu artırın. Yatırıma ne oluyor?", "Yatırım: enflasyon %40 iken yaklaşık ve tam reel faizleri karşılaştırın."],
    },
    derive: [
      "Toprak arzı S̄'de sabittir; bu yüzden denge rantı talep eğrisinden okunur: R = a − bS̄. Arzın, rantın nasıl tepki verdiğinde hiçbir rolü yoktur.",
      "Toprak her rant düzeyinde var olacağı için ödemenin tamamı arz fazlasıdır; toprak rantına konan bir vergi toprak miktarını azaltamaz.",
      "Maliyeti C olan ve bir yıl sonra X getiren bir proje X/(1 + r) &gt; C ise, yani beklenen getiri oranı (X − C)/C r'yi aşıyorsa yapılmaya değer.",
      "Reel yatırım için önemli olan reel faizdir: (1 + i) = (1 + r)(1 + π) ⟹ <span class='math'>r = (1 + i)/(1 + π) − 1 ≈ i − π</span>",
      "Projeleri beklenen getiriye göre sıralayıp maliyetlerini toplamak yatırım talep eğrisini verir; yatırım getirinin r'ye eşit olduğu yere kadar yapılır.",
    ],
    exercises: [
      { type: "num", q: "Toprak arzı 100'de sabit; talep R = 150 − 0,5Q. Hektar başına rant nedir?", a: 100, unit: "TL", e: "150 − 0,5 × 100 = 100." },
      { type: "num", q: "Nominal faiz %45 ve beklenen enflasyon %30 ise yaklaşık formülle reel faiz oranı nedir?", a: 15, unit: "%", e: "45 − 30 = 15 yüzde puan." },
      { type: "num", q: "Örnekte reel faiz oranı %10 ise ne kadar yatırım yapılır?", a: 55, unit: "milyar TL", e: "%30, %24, %18 ve %12 getirili projeler uygundur: 10 + 10 + 15 + 20 = 55." },
      { type: "mc", q: "Toprak rantına arz fazlası denir, çünkü…", o: ["toprak ucuzdur", "toprak arzı tam inelastiktir; bu yüzden ödeme toprağın var olması için gerekli değildir", "toprak devlete aittir", "rant her zaman sıfırdır"], a: 1, e: "Toprak rant ne olursa olsun vardır." },
    ],
    summary: ["İktisadi rant, arzı sabit kaynaklara ödenen bir arz fazlasıdır; yalnızca talep tarafından belirlenir.", "Firmalar beklenen getiri oranı reel faiz oranını aştığında yatırım yapar.", "Reel faiz = (1 + i)/(1 + π) − 1 ≈ i − π.", "İktisadi kâr sigortalanamaz riski, yeniliği ve tekel gücünü ödüllendirir."],
  });
})();
