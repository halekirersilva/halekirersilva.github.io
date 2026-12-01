/* Dersler A (Türkçe): marjinal analiz, ÜOE, döngüsel akım, arz ve talep, fiyat denetimleri, vergiler, dışsallıklar.
   lessons-a.js'in çevirisidir: hesaplama kodu birebir aynıdır, yalnızca metinler Türkçedir.
   İngilizce dosyada bir hesaplama değişirse burada da aynı değişiklik yapılmalıdır. */
(function () {
  const { plot, fmt, tl, pct } = Sim;
  const row = (k, v) => `<tr><td>${k}</td><td>${v}</td></tr>`;
  const tbl = (rows) => `<table>${rows.join("")}</table>`;

  /* ================= Marjinal analiz ================= */
  Sim.add("marginal", {
    title: "Marjinal düşünmek",
    blurb: "Optimal kararlar marjinal faydanın marjinal maliyete eşit olduğu noktada verilir.",
    minutes: "Tam ders: yaklaşık 20 dakika",
    concepts: `
      <p>İktisat, insanların <b>kıtlık</b> altında nasıl seçim yaptığını inceler. Dersi üç fikir düzenler:</p>
      <ol><li><b>İnsanlar rasyoneldir:</b> amaçlarına ulaşmak için sahip oldukları bilgiyi kullanırlar.</li>
      <li><b>İnsanlar teşviklere tepki verir:</b> maliyetler veya faydalar değiştiğinde davranış da değişir.</li>
      <li><b>Optimal kararlar marjinde verilir:</b> soru nadiren "hep ya da hiç"tir; genellikle "biraz daha mı, biraz daha az mı" sorusudur.</li></ol>
      <p>Bir eylemin <b>marjinal faydası</b> (MB) onu bir kez daha yapmanın getirdiği ek faydadır; <b>marjinal maliyeti</b> (MC) ise ek maliyettir. MB &gt; MC olduğu sürece devam edin; <b>MB = MC</b> olduğunda durun.</p>
      <div class="box"><b>İktisadi modeller</b> bir soruyu cevaplamak için gerçekliği basitleştirir. Varsayımları belirtir, bir hipotez kurar ve onu veriyle sınarız. <b>Pozitif</b> önermeler ("asgari ücretin artması gençlerin istihdamını azaltır") sınanabilir; <b>normatif</b> önermeler ("asgari ücret daha yüksek olmalı") değer yargısı içerir.</div>`,
    example: `
      <p>Bandırma'daki bir fırın her sabah kaç parti ek <i>simit</i> pişireceğine karar veriyor. Fırın müşterilerine doydukça <i>Q</i>'ncu partiden elde edilen ek gelir azalır; fırın daha uzun çalıştıkça ek maliyet artar:</p>
      <div class="math">MB(Q) = 100 − 5Q &nbsp;&nbsp;&nbsp; MC(Q) = 20 + 3Q &nbsp;&nbsp; (parti başına TL)</div>
      <table class="t"><tr><th>Parti</th><th>MB</th><th>MC</th><th>MB − MC</th><th>Karar</th></tr>
      <tr><td>4</td><td>80</td><td>32</td><td>+48</td><td>pişir</td></tr>
      <tr><td>8</td><td>60</td><td>44</td><td>+16</td><td>pişir</td></tr>
      <tr><td>10</td><td>50</td><td>50</td><td>0</td><td>pişirmeye değecek son parti</td></tr>
      <tr><td>12</td><td>40</td><td>56</td><td>−16</td><td>pişirme</td></tr></table>
      <p>Optimum <b>Q* = 10</b>'dur. Toplam net fayda, Q*'a kadar MB ile MC arasındaki alandır: ½ × (100 − 20) × 10 = <b>400 TL</b>.</p>`,
    explore: {
      params: [
        { k: "a", label: "MB kesişim noktası", min: 40, max: 140, step: 2, val: 100 },
        { k: "b", label: "MB eğimi (azalma)", min: 1, max: 10, step: 0.5, val: 5 },
        { k: "c", label: "MC kesişim noktası", min: 0, max: 60, step: 2, val: 20 },
        { k: "d", label: "MC eğimi (artış)", min: 1, max: 10, step: 0.5, val: 3 },
        { k: "q", label: "Sizin seçiminiz: Q", min: 0, max: 30, step: 1, val: 6 },
      ],
      view(s) {
        const MB = (q) => s.a - s.b * q, MC = (q) => s.c + s.d * q;
        const qs = Math.max(0, (s.a - s.c) / (s.b + s.d)), NB = (q) => (s.a - s.c) * q - ((s.b + s.d) * q * q) / 2;
        const p = plot({ xmax: 30, ymax: 160, xlab: "Miktar Q (parti)", ylab: "Parti başına TL" });
        const band = (a, b) => { const top = [], bot = []; for (let i = 0; i <= 40; i++) { const x = a + ((b - a) * i) / 40; top.push([x, MB(x)]); bot.unshift([x, MC(x)]); } return top.concat(bot); };
        p.area(band(0, Math.min(s.q, qs)), "a4");
        if (s.q > qs) p.area(band(qs, s.q), "a3");
        p.curve(MB, 0, 30, "k1").curve(MC, 0, 30, "k2").vline(s.q, "k4");
        p.dot(qs, MB(qs), "MB = MC").guide(qs, MB(qs));
        const adv = s.q < qs - 1e-9 ? "MB &gt; MC: bir birim daha net faydayı artırır. Q'yu artırın." : s.q > qs + 1 - 1e-9 ? "MB &lt; MC: son birim zarar ettirdi. Q'yu azaltın." : "Optimumdasınız (veya ona çok yakınsınız).";
        return {
          svg: p.svg("Marjinal fayda ve marjinal maliyet", [["k1", "MB"], ["k2", "MC"], ["k4", "sizin Q"]]),
          read: tbl([row("Sizin Q'nuzda MB", tl(MB(s.q))), row("Sizin Q'nuzda MC", tl(MC(s.q))), row("Sizin Q'nuzda net fayda", tl(NB(s.q))), row("Optimal Q*", fmt(qs)), row("En yüksek net fayda", tl(NB(qs)))]) + `<p class="note">${adv} Yeşil alan: kazanılan net fayda; kırmızı alan: fazla ileri gidilerek kaybedilen net fayda.</p>`,
        };
      },
      tasks: ["<b>Sizin seçiminiz: Q</b> kaydırıcısını 0'dan başlayarak adım adım ilerletin ve net faydayı izleyin. Net fayda nerede artmayı bırakıyor?", "MC kesişim noktasını yükseltin (örneğin un pahalanıyor). Q*'a ne olur?", "MB'yi daha yatık hâle getirin (eğimi küçültün). Q* artar mı, azalır mı? Neden?"],
    },
    derive: [
      "Q birim üretmenin net faydası, marjinal fayda ile marjinal maliyet arasındaki farkların toplamıdır: NB(Q) = Σ [MB(q) − MC(q)].",
      "Her ek birim net faydayı MB(Q) − MC(Q) kadar değiştirir. Bu fark pozitif olduğu sürece Q'yu artırmak NB'yi yükseltir.",
      "Son birim hiçbir şey katmadığında net fayda artmayı bırakır: <span class='math'>MB(Q*) = MC(Q*)</span>",
      "MB = a − bQ ve MC = c + dQ ise: a − bQ* = c + dQ* ⟹ <b>Q* = (a − c)/(b + d)</b>.",
      "En yüksek net fayda, eğriler arasındaki üçgendir: NB* = ½ (a − c) Q*. Q*'ın ötesinde üretim, maliyeti faydasını aşan birimler ekler.",
    ],
    exercises: [
      { type: "num", q: "MB = 84 − 4Q ve MC = 12 + 2Q. Optimal miktar Q* kaçtır?", a: 12, e: "84 − 4Q = 12 + 2Q ⟹ 72 = 6Q ⟹ Q* = 12.", h: "MB'yi MC'ye eşitleyin." },
      { type: "num", q: "Aynı problemde en yüksek toplam net fayda nedir?", a: 432, unit: "TL", e: "½ × (84 − 12) × 12 = 432 TL.", h: "0'dan Q*'a kadar MB ile MC arasındaki üçgenin alanı." },
      { type: "mc", q: "Mevcut üretim düzeyinde MB = 70 TL ve MC = 55 TL'dir. Firma…", o: ["üretimi azaltmalıdır", "üretimi artırmalıdır", "üretimi değiştirmemelidir", "faaliyetini durdurmalıdır"], a: 1, e: "Sonraki birim maliyetinden 15 TL fazla fayda sağlar; bu yüzden daha fazla üretmek net faydayı artırır." },
      { type: "mc", q: "Hangi önerme <b>normatiftir</b>?", o: ["Akaryakıt vergilerinin artması akaryakıt tüketimini azaltır.", "Türkiye gıdadaki KDV'yi düşürmelidir.", "Kira tavanları kıtlık yaratır.", "Nominal ücretler sabitken enflasyon reel ücretleri düşürür."], a: 1, e: "\"-meli/-malı\" bir değer yargısı bildirir; diğerleri ilke olarak veriyle sınanabilir." },
    ],
    summary: ["İktisat kıtlık altındaki seçimlerle ilgilenir: insanlar rasyoneldir, teşviklere tepki verir ve marjinde karar verir.", "MB &gt; MC olduğu sürece bir faaliyeti artırın; optimum <b>MB = MC</b> olan noktadır.", "Net fayda MB ile MC arasındaki alandır; optimumun ötesine geçmek kayıp ekler.", "Pozitif önermeler sınanabilir; normatif önermeler değer yargısı içerir."],
  });

  /* ================= Üretim olanakları eğrisi ================= */
  const ppfY = (x, s) => s.ym * Math.pow(Math.max(0, 1 - Math.pow(x / s.xm, s.k)), 1 / s.k);
  Sim.add("ppf", {
    title: "Kıtlık ve üretim olanakları eğrisi",
    blurb: "ÜOE üzerinde ödünleşimler, fırsat maliyeti ve iktisadi büyüme.",
    minutes: "Tam ders: yaklaşık 25 dakika",
    concepts: `
      <p>Kaynaklar (toprak, emek, sermaye, girişimcilik) <b>kıttır</b>; bu nedenle bir maldan daha fazla üretmek, başka bir maldan daha az üretmek demektir. <b>Üretim olanakları eğrisi (ÜOE)</b>, bir ekonominin kaynakları ve teknolojisiyle üretebileceği iki malın en yüksek bileşimlerini gösterir.</p>
      <ul><li>ÜOE'nin <b>üzerindeki</b> noktalar etkindir; <b>içindeki</b> noktalar kaynakları israf eder (işsizlik, atıl fabrikalar); <b>dışındaki</b> noktalara bugün ulaşılamaz.</li>
      <li>Bir malın <b>fırsat maliyeti</b>, onu elde etmek için vazgeçilen şeydir. ÜOE üzerinde bu, eğimin (mutlak) değeridir.</li>
      <li><b>Dışa doğru bükülmüş</b> bir ÜOE <b>artan fırsat maliyetini</b> gösterir: kaynaklar iki malın üretimine eşit derecede uygun değildir; bu yüzden bir malın her ek birimi diğer maldan daha fazlasına mal olur.</li>
      <li><b>İktisadi büyüme</b> (daha fazla kaynak veya daha iyi teknoloji) ÜOE'yi dışa kaydırır.</li></ul>`,
    example: `
      <p>Bir ekonomi traktör ve buğday üretiyor:</p>
      <table class="t"><tr><th>Nokta</th><th>Traktör</th><th>Buğday (bin ton)</th><th>Sonraki traktörün fırsat maliyeti</th></tr>
      <tr><td>A</td><td>0</td><td>100</td><td>5</td></tr><tr><td>B</td><td>1</td><td>95</td><td>10</td></tr>
      <tr><td>C</td><td>2</td><td>85</td><td>25</td></tr><tr><td>D</td><td>3</td><td>60</td><td>60</td></tr><tr><td>E</td><td>4</td><td>0</td><td>–</td></tr></table>
      <p>İlk traktör yalnızca 5 bin ton buğdaya mal olur, çünkü tarıma pek uygun olmayan işçileri ve toprağı kullanır. Dördüncüsü 60 bin tona mal olur, çünkü artık en verimli tarım arazileri dönüştürülmektedir. Artan fırsat maliyeti ÜOE'yi <b>dışa doğru bükük</b> yapar.</p>`,
    explore: {
      params: [
        { k: "k", label: "Eğrilik (1 = doğru)", min: 1, max: 3, step: 0.1, val: 2 },
        { k: "xm", label: "En fazla traktör", min: 20, max: 60, step: 1, val: 40 },
        { k: "ym", label: "En fazla buğday", min: 50, max: 150, step: 5, val: 100 },
        { k: "x", label: "Üretilen traktör", min: 0, max: 60, step: 1, val: 20 },
        { k: "u", label: "Kullanılan kaynaklar", min: 50, max: 100, step: 5, val: 100, show: (v) => "%" + v },
        { k: "g", label: "İktisadi büyüme", min: 0, max: 40, step: 5, val: 0, show: (v) => "+%" + v },
      ],
      view(s) {
        const x = Math.min(s.x, s.xm), y = ppfY(x, s), h = 0.01;
        const oc = (ppfY(Math.max(0, x - h), s) - ppfY(Math.min(s.xm, x + h), s)) / (Math.min(s.xm, x + h) - Math.max(0, x - h));
        const next5 = ppfY(x, s) - ppfY(Math.min(s.xm, x + 5), s);
        const p = plot({ xmax: 90, ymax: 220, xlab: "Traktör", ylab: "Buğday (bin ton)" });
        if (s.g > 0) { const t = { ...s, xm: s.xm * (1 + s.g / 100), ym: s.ym * (1 + s.g / 100) }; p.curve((v) => ppfY(v, t), 0, t.xm, "k3"); }
        p.curve((v) => ppfY(v, s), 0, s.xm, "k1");
        p.dot(x, y, "ÜOE üzerinde").guide(x, y);
        if (s.u < 100) p.dot((x * s.u) / 100, (y * s.u) / 100, "fiilî", "dt2");
        return {
          svg: p.svg("Üretim olanakları eğrisi", [["k1", "ÜOE"], ...(s.g ? [["k3", "Büyüme sonrası ÜOE"]] : [])]),
          read: tbl([row("ÜOE üzerindeki buğday", fmt(y, 1)), row("Bir traktör daha üretmenin fırsat maliyeti", fmt(oc, 2) + " buğday"), row("Sonraki 5 traktörün maliyeti", fmt(next5, 1) + " buğday"), row("Fiilî üretim", s.u < 100 ? `${fmt((x * s.u) / 100, 1)} traktör, ${fmt((y * s.u) / 100, 1)} buğday` : "eğrinin üzerinde")]) + `<p class="note">${s.k > 1.05 ? "Dışa bükük ÜOE: daha fazla traktör ürettikçe fırsat maliyeti artar." : "Doğrusal ÜOE: sabit fırsat maliyeti."}</p>`,
        };
      },
      tasks: ["Eğrilik 2 iken traktör sayısını 0'dan 40'a çıkarın. Fırsat maliyeti nasıl değişiyor?", "Eğriliği 1 yapın. Fırsat maliyetine şimdi ne oluyor? Bu, kaynaklar hakkında neyi varsayar?", "<b>Kullanılan kaynakları</b> %80'e düşürün. Fiilî üretim nerede? Buna ne yol açmış olabilir?", "%20 büyüme ekleyin. Hangi bileşimlere ulaşılabilir hâle geliyor?"],
    },
    derive: [
      "ÜOE üzerinde 1. noktadan 2. noktaya giderken ekonomi ΔX traktör kazanır ve −ΔY buğdaydan vazgeçer.",
      "Bir traktörün fırsat maliyeti = (vazgeçilen buğday)/(kazanılan traktör) = −ΔY/ΔX; bu, ÜOE'nin eğiminin mutlak değeridir.",
      "Her kaynak iki malda da eşit derecede verimli olsaydı, her traktör aynı miktarda buğdaya mal olurdu: ÜOE bir doğru olurdu, Y = Y<sub>max</sub> − (Y<sub>max</sub>/X<sub>max</sub>)X ve fırsat maliyeti sabit Y<sub>max</sub>/X<sub>max</sub> olurdu.",
      "Gerçekte kaynaklar uzmanlaşmıştır. İlk traktörler tarıma en az uygun kaynakları kullanır, bu yüzden az buğdaya mal olur; sonraki traktörler en iyi tarım arazilerini ve deneyimli çiftçileri çeker, bu yüzden daha pahalıdır. Eğim dikleşir: ÜOE <b>içbükeydir (dışa bükük)</b>.",
      "Buğdayın fırsat maliyeti bunun tersidir: bir ton buğday ΔX/ΔY traktöre mal olur.",
    ],
    exercises: [
      { type: "num", q: "Örnek tabloya göre 2 traktörden 3 traktöre geçmenin fırsat maliyeti nedir?", a: 25, unit: "bin ton buğday", e: "Buğday 85'ten 60'a düşer: 25 bin ton." },
      { type: "num", q: "Doğrusal bir ÜOE, 200 ton buğdaydan (traktör yokken) 50 traktöre (buğday yokken) uzanıyor. Bir traktörün fırsat maliyeti nedir?", a: 4, unit: "ton buğday", e: "200/50 = traktör başına 4 ton buğday; doğru boyunca sabittir." },
      { type: "mc", q: "ÜOE'nin içindeki bir nokta şu anlama gelir:", o: ["ekonomi etkin üretim yapıyor", "bazı kaynaklar atıl ya da etkin olmayan biçimde kullanılıyor", "ekonomi büyümüş", "noktaya ulaşılamaz"], a: 1, e: "İçteki noktalar üretim potansiyelini boşa harcar: bir maldan, diğerinden vazgeçmeden daha fazla üretmek mümkündür." },
      { type: "mc", q: "ÜOE neden genellikle dışa doğru bükülmüştür?", o: ["İktisadi büyüme nedeniyle", "Kaynaklar iki malı üretmeye eşit derecede uygun olmadığı için", "Enflasyon nedeniyle", "Tüketiciler bir malı tercih ettiği için"], a: 1, e: "Uzmanlaşmış kaynaklar, üretim bir mala kaydıkça fırsat maliyetinin artmasına yol açar." },
    ],
    summary: ["Kıtlık ödünleşimleri zorunlu kılar; ÜOE ulaşılabilecek en iyi bileşimleri gösterir.", "Fırsat maliyeti = ÜOE'nin eğimi (bir birim daha için vazgeçilen şey).", "Dışa bükük ÜOE ⟹ kaynaklar uzmanlaştığı için artan fırsat maliyeti.", "İçteki noktalar etkin değildir; dıştaki noktalara ulaşılamaz; büyüme ÜOE'yi dışa kaydırır."],
  });

  /* ================= Döngüsel akım ================= */
  Sim.add("circular", {
    title: "Piyasa sistemi ve döngüsel akım",
    blurb: "Hane halkları ve işletmeler ürün ve kaynak piyasaları aracılığıyla nasıl bağlanır.",
    minutes: "Tam ders: yaklaşık 20 dakika",
    concepts: `
      <p><b>Piyasa sistemi</b> özel mülkiyete, girişim ve seçim özgürlüğüne, kişisel çıkara, rekabete ve fiyatlara dayanır. Piyasalar <b>beş temel soruyu</b> cevaplar: Ne üretilecek? Nasıl? Üretimi kim alacak? Sistem değişime nasıl uyum sağlayacak? İlerlemeyi nasıl destekleyecek?</p>
      <p><b>Döngüsel akım şeması</b> iki karar alıcı grubu ve iki piyasayı gösterir:</p>
      <ul><li><b>Hane halkları</b> kaynakların (toprak, emek, sermaye, girişimcilik) sahibidir ve onları <b>kaynak piyasasında</b> satar. Mal ve hizmetleri <b>ürün piyasasında</b> satın alır.</li>
      <li><b>İşletmeler</b> kaynakları kaynak piyasasında satın alır ve ürettiklerini ürün piyasasında satar.</li>
      <li><b>Reel akımlar</b> (kaynaklar, mal ve hizmetler) bir yönde, <b>parasal akımlar</b> (gelir ve harcama) diğer yönde akar.</li></ul>`,
    example: `
      <p>Bir yılda işletmelerin <b>600</b> ücret, <b>100</b> rant, <b>100</b> faiz ve <b>200</b> kâr ödediğini varsayalım (hepsi milyar TL).</p>
      <ul><li>Hane halkı geliri = 600 + 100 + 100 + 200 = <b>1.000</b>.</li>
      <li>Hane halkları gelirin tamamını harcarsa ürün piyasasındaki tüketim harcaması 1.000 olur; bu da tam olarak işletmelerin hasılatıdır.</li>
      <li>İşletmeler bu hasılatı yeniden kaynaklara ödeme yapmak için kullanır: akım <b>döngüseldir</b>.</li></ul>
      <p>Harcanan her lira birinin gelirdir: <b>toplam harcama = toplam gelir</b>.</p>`,
    explore: {
      params: [
        { k: "w", label: "Ücretler", min: 0, max: 1500, step: 50, val: 600 },
        { k: "r", label: "Rant", min: 0, max: 400, step: 25, val: 100 },
        { k: "i", label: "Faiz", min: 0, max: 400, step: 25, val: 100 },
        { k: "pr", label: "Kârlar", min: 0, max: 600, step: 25, val: 200 },
        { k: "sv", label: "Gelirin tasarruf edilen payı", min: 0, max: 30, step: 5, val: 0, show: (v) => "%" + v },
        { k: "real", type: "check", label: "Reel akımları göster", val: true },
      ],
      view(s) {
        const Y = s.w + s.r + s.i + s.pr, C = Y * (1 - s.sv / 100);
        const box = (x, y, w, h, t) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" class="box-n"/><text x="${x + w / 2}" y="${y + h / 2 + 5}" class="lb b" text-anchor="middle">${t}</text>`;
        const arrow = (d, cls, label, lx, ly) => `<path d="${d}" class="arr ${cls}" marker-end="url(#ah-${cls})"/>${label ? `<text x="${lx}" y="${ly}" class="lb" text-anchor="middle">${label}</text>` : ""}`;
        const mk = (c) => `<marker id="ah-${c}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--${c === "k1" ? "c1" : "c3"})"/></marker>`;
        let g = `<defs>${mk("k1")}${mk("k3")}</defs>`;
        g += box(215, 20, 170, 54, "Ürün piyasası") + box(215, 326, 170, 54, "Kaynak piyasası") + box(20, 173, 150, 54, "Hane halkları") + box(430, 173, 150, 54, "İşletmeler");
        // parasal akımlar (saat yönünün tersine): hane halkları → ürün piyasası → işletmeler → kaynak piyasası → hane halkları
        g += arrow("M 70 173 C 70 90, 150 52, 213 52", "k1", `Harcama ${fmt(C, 0)}`, 112, 96);
        g += arrow("M 387 52 C 450 52, 530 90, 530 171", "k1", `Hasılat ${fmt(C, 0)}`, 500, 96);
        g += arrow("M 530 229 C 530 310, 450 352, 387 352", "k1", `Maliyetler ${fmt(Y, 0)}`, 503, 318);
        g += arrow("M 213 352 C 150 352, 70 310, 70 229", "k1", `Gelir ${fmt(Y, 0)}`, 108, 318);
        if (s.real) {
          g += arrow("M 213 64 C 160 70, 120 110, 112 171", "k3", "mal ve hizmetler", 200, 130);
          g += arrow("M 470 171 C 460 110, 430 70, 387 64", "k3", "mal ve hizmetler", 410, 130);
          g += arrow("M 112 229 C 120 290, 160 330, 213 340", "k3", "toprak, emek, sermaye, girişimcilik", 300, 290);
          g += arrow("M 387 340 C 430 330, 460 290, 470 229", "k3", "", 0, 0);
        }
        const svg = `<svg viewBox="0 0 600 400" class="fig" role="img" aria-label="Döngüsel akım şeması"><title>Döngüsel akım şeması</title>${g}</svg>`;
        return {
          svg,
          read: tbl([row("Hane halkı geliri", fmt(Y, 0)), row("Tüketim harcaması", fmt(C, 0)), row("Tasarruf", fmt(Y - C, 0)), row("İşletme hasılatı", fmt(C, 0))]) +
            `<p class="note"><span class="sw1" style="background:var(--c1)"></span>parasal akımlar &nbsp; <span class="sw1" style="background:var(--c3)"></span>reel akımlar. ${s.sv > 0 ? "Tasarruf varken işletme hasılatı ödenen gelirin altında kalır. Bu fark harcama olarak geri dönmelidir (örneğin tasarrufla finanse edilen yatırım); aksi hâlde üretim daralır." : "Gelirin tamamı harcanır; bu yüzden hasılat gelire eşittir."}</p>`,
        };
      },
      tasks: ["Ücretleri artırın. Hangi parasal akımlar ve ne kadar değişiyor?", "Tasarrufu açın (%10). Hasılat neden artık gelirin altında kalabilir? Akımın sabit kalması için ne olması gerekir?", "Bir liranın hane halkının ücretinden işletmenin hasılatına ve geri dönüşünü izleyin."],
    },
    derive: [
      "İşletmelerin maliyetleri kaynaklara yapılan ödemelerdir: ücretler + rant + faiz + kârlar.",
      "Bu ödemelerin her biri kaynağın sahibi olan hane halkı için gelirdir: <b>gelir = ücretler + rant + faiz + kârlar</b>.",
      "Basit modelde hane halkları gelirin tamamını mal ve hizmetlere harcar: harcama = gelir.",
      "Harcama işletmeler için hasılattır: hasılat = harcama = gelir.",
      "Dolayısıyla basit modelde parasal akım kapalı bir döngüdür: <span class='math'>toplam harcama = toplam gelir = üretimin toplam değeri</span> Bu özdeşlik makroiktisatta milli gelir hesaplamalarının temelidir.",
    ],
    exercises: [
      { type: "num", q: "Ücretler 700, rant 80, faiz 120, kârlar 300 (milyar TL). Toplam hane halkı geliri nedir?", a: 1200, e: "700 + 80 + 120 + 300 = 1.200." },
      { type: "mc", q: "Kaynak piyasasında hane halkları…", o: ["alıcıdır", "satıcıdır", "ikisi de değildir", "devlettir"], a: 1, e: "Hane halkları kaynakların sahibidir ve onları işletmelere satar." },
      { type: "mc", q: "Hangi akım ürün piyasası üzerinden işletmelerden hane halklarına gider?", o: ["Tüketim harcaması", "Mal ve hizmetler", "Emek", "Ücretler"], a: 1, e: "Reel akım: işletmeler hane halklarına mal ve hizmet teslim eder; para ters yönde akar." },
      { type: "mc", q: "Hangisi piyasa sisteminin bir özelliği <b>değildir</b>?", o: ["Özel mülkiyet", "Üretimin merkezî planlanması", "Rekabet", "Kişisel çıkar"], a: 1, e: "Merkezî planlama komuta sistemini niteler." },
    ],
    summary: ["Piyasa sistemi özel mülkiyet, özgürlük, kişisel çıkar, rekabet ve fiyatlar üzerine kuruludur.", "Hane halkları kaynak satar ve ürün alır; işletmeler kaynak alır ve ürün satar.", "Reel akımlar ile parasal akımlar ters yönlerde hareket eder.", "Basit modelde toplam harcama = toplam gelir = üretimin değeri."],
  });

  /* ================= Arz ve talep ================= */
  const sdQ = (s) => { const P = (150 + s.dD - s.dS) / 10; return { P, Q: 120 + s.dD - 4 * P }; };
  Sim.add("sd", {
    title: "Talep, arz ve piyasa dengesi",
    blurb: "Fiyatlar nereden gelir ve talep ya da arz kaydığında ne olur.",
    minutes: "Tam ders: yaklaşık 30 dakika",
    concepts: `
      <p><b>Talep yasası:</b> diğer her şey sabitken fiyat yükseldikçe talep edilen miktar azalır. <b>Arz yasası:</b> fiyat yükseldikçe arz edilen miktar artar.</p>
      <div class="box"><b>Talep edilen miktardaki değişme</b> = eğri <i>üzerinde</i> bir hareket; yalnızca malın kendi fiyatından kaynaklanır. <b>Talepteki değişme</b> = eğrinin <i>kayması</i>; başka herhangi bir etkenden kaynaklanır.</div>
      <ul><li><b>Talebi kaydıran etkenler:</b> gelir (normal ve düşük mallar), ikame ve tamamlayıcı malların fiyatları, zevkler, alıcı sayısı, beklenen gelecek fiyatlar.</li>
      <li><b>Arzı kaydıran etkenler:</b> girdi fiyatları, teknoloji, firmanın üretebileceği diğer malların fiyatları, satıcı sayısı, beklenen gelecek fiyatlar, vergiler ve sübvansiyonlar.</li></ul>
      <p><b>Denge</b>, talep edilen miktarın arz edilen miktara eşit olduğu fiyattır. Bu fiyatın üzerinde <b>arz fazlası</b>, altında <b>talep fazlası (kıtlık)</b> oluşur. Arz fazlası fiyatları aşağı, kıtlık yukarı iter.</p>`,
    example: `
      <p>Bir kasabadaki günlük <i>simit</i> piyasası (miktarlar yüzler cinsinden, fiyat TL):</p>
      <div class="math">Q<sub>d</sub> = 120 − 4P &nbsp;&nbsp;&nbsp; Q<sub>s</sub> = −30 + 6P</div>
      <p>Q<sub>d</sub> = Q<sub>s</sub> eşitlenirse: 120 − 4P = −30 + 6P ⟹ 150 = 10P ⟹ <b>P* = 15 TL</b> ve Q* = 120 − 60 = <b>60</b>.</p>
      <p>P = 10 TL'de: Q<sub>d</sub> = 80 ve Q<sub>s</sub> = 30; <b>50 birimlik kıtlık</b> vardır. Alıcılar kıt simit için rekabet eder ve fiyatı 15 TL'ye doğru yükseltir.</p>
      <p>Gelirler artar ve talep Q<sub>d</sub> = 140 − 4P olursa: 140 − 4P = −30 + 6P ⟹ P* = 17, Q* = 72. Hem fiyat hem miktar artar.</p>`,
    explore: {
      params: [
        { k: "dD", label: "Talepteki kayma", min: -40, max: 40, step: 5, val: 0, show: (v) => (v > 0 ? "+" : "") + v },
        { k: "dS", label: "Arzdaki kayma", min: -40, max: 40, step: 5, val: 0, show: (v) => (v > 0 ? "+" : "") + v },
        { k: "fix", type: "check", label: "Fiyatı kendiniz belirleyin", val: false },
        { k: "p", label: "Fiyat", min: 5, max: 30, step: 0.5, val: 10, when: (s) => s.fix, show: (v) => fmt(v, 1) + " TL" },
      ],
      view(s) {
        const e = sdQ(s), Dinv = (q) => (120 + s.dD - q) / 4, Sinv = (q) => (q + 30 - s.dS) / 6;
        const p = plot({ xmax: 180, ymax: 40, xlab: "Miktar (günlük, yüzler)", ylab: "Fiyat (TL)" });
        if (s.dD) p.curve((q) => (120 - q) / 4, 0, 180, "k1d");
        if (s.dS) p.curve((q) => (q + 30) / 6, 0, 180, "k2d");
        p.curve(Dinv, 0, 180, "k1").curve(Sinv, 0, 180, "k2");
        let extra = "";
        if (s.fix) {
          const qd = Math.max(0, 120 + s.dD - 4 * s.p), qs = Math.max(0, -30 + s.dS + 6 * s.p);
          p.hline(s.p, "k4").dot(qd, s.p, "Qd").dot(qs, s.p, "Qs");
          extra = row("Talep edilen miktar", fmt(qd, 1)) + row("Arz edilen miktar", fmt(qs, 1)) + row(qd > qs ? "Kıtlık" : qd < qs ? "Arz fazlası" : "Piyasa temizleniyor", fmt(Math.abs(qd - qs), 1));
        }
        p.dot(e.Q, e.P, "E").guide(e.Q, e.P);
        return {
          svg: p.svg("Arz ve talep", [["k1", "Talep"], ["k2", "Arz"], ...(s.dD || s.dS ? [["k1d", "ilk eğriler"]] : [])]),
          read: tbl([row("Denge fiyatı", tl(e.P)), row("Denge miktarı", fmt(e.Q, 1)), extra]) + `<p class="note">${s.fix ? (s.p < e.P ? "Dengenin altında alıcılar kıt mal için rekabet eder: fiyat yükselme eğilimindedir." : s.p > e.P ? "Dengenin üzerinde satıcılar her şeyi satamaz: fiyat düşme eğilimindedir." : "") : "Eğrileri kaydırın, sonra yeni dengeyi ilk dengeyle karşılaştırın."}</p>`,
        };
      },
      tasks: ["Talebi +20 artırın (gelirler yükseliyor). Fiyata ve miktara ne olur?", "Arzı −20 azaltın (un pahalanıyor). Önceki durumla karşılaştırın.", "İki eğriyi de aynı miktarda sağa kaydırın. Hangi değişkenin değişeceği kesindir, hangisininki belirsizdir?", "<b>Fiyatı kendiniz belirleyin</b> kutusunu işaretleyin ve 10 TL seçin. Kıtlık ne kadar büyük?"],
    },
    derive: [
      "Talep: Q<sub>d</sub> = a − bP. Arz: Q<sub>s</sub> = c + dP; b, d &gt; 0.",
      "Denge Q<sub>d</sub> = Q<sub>s</sub> gerektirir: a − bP = c + dP.",
      "Fiyat için çözün: <span class='math'>P* = (a − c)/(b + d)</span>",
      "Yerine koyun: Q* = a − bP* = (ad + bc)/(b + d).",
      "Talep artışı a'yı yükseltir: P* ve Q* ikisi de artar. Arz artışı c'yi yükseltir: P* düşer, Q* artar. İkisi birlikte kaydığında değişkenlerden birinin yönü kaymaların göreli büyüklüğüne bağlıdır.",
    ],
    exercises: [
      { type: "num", q: "Q<sub>d</sub> = 140 − 4P ve Q<sub>s</sub> = −30 + 6P. Denge fiyatı nedir?", a: 17, unit: "TL", e: "140 − 4P = −30 + 6P ⟹ 170 = 10P ⟹ P* = 17." },
      { type: "num", q: "İlk piyasada (Q<sub>d</sub> = 120 − 4P, Q<sub>s</sub> = −30 + 6P), P = 12'de kıtlık ne kadardır?", a: 30, e: "Q<sub>d</sub> = 72, Q<sub>s</sub> = 42 ⟹ kıtlık = 30." },
      { type: "mc", q: "Çayın fiyatı artıyor. Şeker (tamamlayıcı mal) için bunun sonucu…", o: ["şeker talep eğrisi üzerinde bir hareket", "şeker talebinin sola kayması", "şeker arzının sağa kayması", "değişiklik olmaz"], a: 1, e: "Tamamlayıcı mallar birlikte kullanılır; çayın pahalanması her fiyatta şeker talebini azaltır." },
      { type: "mc", q: "Talep ve arz aynı anda artıyor. Hangisi kesindir?", o: ["Fiyat artar", "Fiyat düşer", "Miktar artar", "Miktar azalır"], a: 2, e: "İki kayma da miktarı artırır; fiyat üzerindeki etkileri ise ters yönlerdedir." },
    ],
    summary: ["Talep eğrisi negatif, arz eğrisi pozitif eğimlidir; kesiştikleri nokta dengedir.", "Malın kendi fiyatı sizi eğri <i>üzerinde</i> hareket ettirir; diğer tüm etkenler eğriyi <i>kaydırır</i>.", "Doğrusal eğrilerde P* = (a − c)/(b + d).", "Kıtlık fiyatları yukarı, arz fazlası aşağı iter."],
  });

  /* ================= Fiyat denetimleri ================= */
  const Pd = (q) => 30 - q / 4, Ps = (q) => 5 + q / 6;
  function welfare(pc) {
    const q = pc < 15 ? Math.max(0, -30 + 6 * pc) : pc > 15 ? Math.max(0, 120 - 4 * pc) : 60, price = pc === 15 ? 15 : pc;
    const cs = 30 * q - (q * q) / 8 - price * q, ps = price * q - 5 * q - (q * q) / 12;
    return { q, price, cs, ps, dwl: 750 - cs - ps };
  }
  Sim.add("controls", {
    title: "Etkinlik ve fiyat denetimleri",
    blurb: "Tüketici ve üretici rantı, tavan fiyat, taban fiyat ve toplumsal refah kaybı.",
    minutes: "Tam ders: yaklaşık 30 dakika",
    concepts: `
      <p><b>Tüketici rantı (tüketici artığı, CS)</b>, alıcıların ödemeye razı oldukları tutar ile fiilen ödedikleri tutar arasındaki farktır: talep eğrisinin altında, fiyatın üzerinde kalan alan. <b>Üretici rantı (üretici artığı, PS)</b>, fiyat ile satıcıların marjinal maliyeti arasındaki farktır: arz eğrisinin üzerinde, fiyatın altında kalan alan.</p>
      <p>Rekabetçi bir piyasa <b>toplam rantı</b> (CS + PS) en yüksek düzeye çıkarır: <b>iktisadi açıdan etkindir</b>. Miktarı dengeden uzaklaştıran her politika bir <b>toplumsal refah kaybı (dara kaybı, DWL)</b> yaratır.</p>
      <ul><li><b>Tavan fiyat:</b> yasal en yüksek fiyat. Yalnızca dengenin <i>altında</i> belirlenirse bağlayıcıdır ve kıtlığa yol açar. Örnek: kira artışlarına getirilen sınırlar.</li>
      <li><b>Taban fiyat:</b> yasal en düşük fiyat. Yalnızca dengenin <i>üzerinde</i> belirlenirse bağlayıcıdır ve arz fazlasına yol açar. Örnek: asgari ücret, tarımsal destekleme fiyatları.</li></ul>`,
    example: `
      <p>Q<sub>d</sub> = 120 − 4P, Q<sub>s</sub> = −30 + 6P piyasasını kullanın (denge P = 15, Q = 60). Talep P = 30'da sıfıra ulaşır, arz P = 5'te başlar.</p>
      <ul><li>Denetim yokken: CS = ½(30 − 15)(60) = <b>450</b>, PS = ½(15 − 5)(60) = <b>300</b>, toplam rant <b>750</b>.</li>
      <li><b>12 TL tavan fiyat:</b> satıcılar yalnızca 42 birim arz eder, alıcılar 72 birim ister: 30 birimlik kıtlık. Q = 42'de alıcılar 30 − 42/4 = 19,5 TL'ye kadar ödemeye razıdır.
        CS = 535,5, PS = 147, DWL = ½(19,5 − 12)(60 − 42) = <b>67,5</b>.</li></ul>
      <p>Bazı alıcılar düşük fiyattan kazanır, ancak satıcılar daha fazlasını kaybeder ve alıcılar için değeri üretim maliyetinden yüksek olan 18 birim artık el değiştirmez.</p>`,
    explore: {
      params: [
        { k: "m", label: "Politika", type: "choice", opts: [["none", "Yok"], ["ceil", "Tavan fiyat"], ["floor", "Taban fiyat"]], val: "ceil" },
        { k: "pc", label: "Yasal fiyat", min: 5, max: 28, step: 0.5, val: 12, when: (s) => s.m !== "none", show: (v) => fmt(v, 1) + " TL" },
      ],
      view(s) {
        const pc = s.m === "none" || (s.m === "ceil" && s.pc >= 15) || (s.m === "floor" && s.pc <= 15) ? 15 : s.pc;
        const w = welfare(pc), q = w.q, price = w.price;
        const p = plot({ xmax: 120, ymax: 32, xlab: "Miktar", ylab: "Fiyat (TL)" });
        p.area([[0, 30], [q, Pd(q)], [q, price], [0, price]], "a1").area([[0, price], [q, price], [q, Ps(q)], [0, 5]], "a2");
        if (q < 60) p.area([[q, Pd(q)], [60, 15], [q, Ps(q)]], "a3");
        p.curve(Pd, 0, 120, "k1").curve(Ps, 0, 120, "k2");
        if (s.m !== "none") p.hline(s.pc, "k4", s.m === "ceil" ? "tavan" : "taban");
        p.dot(60, 15, "E");
        const qd = 120 - 4 * s.pc, qs = -30 + 6 * s.pc;
        const binding = pc !== 15;
        return {
          svg: p.svg("Tüketici rantı, üretici rantı ve toplumsal refah kaybı", [["k1", "Talep"], ["k2", "Arz"]]),
          read: tbl([row("El değiştiren miktar", fmt(q, 1)), row("Tüketici rantı", fmt(w.cs, 1)), row("Üretici rantı", fmt(w.ps, 1)), row("Toplam rant", fmt(w.cs + w.ps, 1)), row("Toplumsal refah kaybı", fmt(w.dwl, 1)),
            binding ? row(s.m === "ceil" ? "Kıtlık" : "Arz fazlası", fmt(Math.abs(qd - qs), 1)) : ""]) +
            `<p class="note"><span class="sw1" style="background:var(--a1)"></span>CS <span class="sw1" style="background:var(--a2)"></span>PS <span class="sw1" style="background:var(--a3)"></span>DWL. ${s.m !== "none" && !binding ? "Bu denetim <b>bağlayıcı değil</b>: piyasa fiyatı zaten izin verilen taraftadır." : ""}${s.m === "ceil" && binding ? " CS, kıt birimlerin onlara en çok değer veren alıcılara gittiğini varsayar; kuyruklar veya karaborsa varsa kayıp daha büyüktür." : ""}</p>`,
        };
      },
      tasks: ["Bir tavan fiyat belirleyin ve onu 15 TL'den 8 TL'ye indirin. CS ve PS nasıl değişiyor? CS her zaman tavan fiyat yokken olduğundan yüksek mi?", "18 TL'de bir tavan fiyat belirleyin. Neden hiçbir şey olmuyor?", "20 TL'lik taban fiyata geçin. Kim kazanıyor, kim kaybediyor ve satılamayan ürün fazlası ne kadar?"],
    },
    derive: [
      "Ters talep: P = 30 − Q/4. Ters arz: P = 5 + Q/6. Denge: Q = 60, P = 15.",
      "Bağlayıcı bir P<sub>c</sub> &lt; 15 tavan fiyatında el değiştiren miktar, satıcıların arz ettiği miktardır: Q = −30 + 6P<sub>c</sub>. Bağlayıcı bir P<sub>f</sub> &gt; 15 taban fiyatında ise alıcıların talep ettiği miktardır: Q = 120 − 4P<sub>f</sub>.",
      "CS = ∫<sub>0</sub><sup>Q</sup> (30 − q/4) dq − P·Q = 30Q − Q²/8 − PQ.",
      "PS = P·Q − ∫<sub>0</sub><sup>Q</sup> (5 + q/6) dq = PQ − 5Q − Q²/12.",
      "DWL = (en yüksek toplam rant) − (CS + PS) = 750 − CS − PS. Geometrik olarak, Q'dan 60'a kadar talep ile arz arasındaki üçgendir.",
    ],
    exercises: [
      { type: "num", q: "12 TL'lik tavan fiyatta toplumsal refah kaybı nedir?", a: 67.5, e: "Q = 42; alıcılar 42. birime 19,5 TL değer biçer; DWL = ½ × (19,5 − 12) × (60 − 42) = 67,5." },
      { type: "num", q: "18 TL'lik taban fiyatta kaç birim el değiştirir?", a: 48, e: "18 TL'de alıcılar 120 − 72 = 48 birim ister; satıcılar 78 birim sunar, bu yüzden yalnızca 48 birim satılır." },
      { type: "num", q: "18 TL'lik taban fiyatta toplumsal refah kaybı nedir?", a: 30, e: "Q = 48'de arz fiyatı 5 + 8 = 13'tür; DWL = ½ × (18 − 13) × (60 − 48) = 30." },
      { type: "mc", q: "Bir tavan fiyat yalnızca şu durumda bağlayıcıdır: fiyat…", o: ["denge fiyatının üzerinde belirlenirse", "denge fiyatının altında belirlenirse", "denge fiyatına eşit belirlenirse", "en yüksek ödeme isteğinin üzerinde belirlenirse"], a: 1, e: "Dengenin üzerindeki bir tavan fiyat, piyasanın dengeye ulaşmasını engellemez." },
    ],
    summary: ["CS: talebin altında ve fiyatın üzerindeki alan; PS: arzın üzerinde ve fiyatın altındaki alan.", "Rekabetçi denge toplam rantı en yüksek düzeye çıkarır.", "Bağlayıcı tavan fiyatlar (P*'ın altında) kıtlığa, bağlayıcı taban fiyatlar (P*'ın üzerinde) arz fazlasına yol açar.", "İkisi de toplumsal refah kaybı yaratır: karşılıklı yarar sağlayan alışverişler artık gerçekleşmez."],
  });

  /* ================= Vergiler ================= */
  Sim.add("tax", {
    title: "Vergiler: aslında kim öder?",
    blurb: "Birim vergide vergi yükü, vergi geliri ve toplumsal refah kaybı.",
    minutes: "Tam ders: yaklaşık 30 dakika",
    concepts: `
      <p><b>Birim vergi</b> (örneğin litre başına <i>t</i> TL'lik bir özel tüketim vergisi), alıcıların ödediği fiyat (P<sub>b</sub>) ile satıcıların elinde kalan fiyat (P<sub>s</sub>) arasına bir takoz koyar: P<sub>b</sub> − P<sub>s</sub> = t.</p>
      <ul><li><b>Vergi yükü</b>, vergi yükünün fiilî paylaşımıdır. Vergiyi yasal olarak kimin ödediğine <b>bağlı değildir</b>.</li>
      <li>Piyasanın <b>daha az esnek</b> (tepki verme imkânı daha az olan) tarafı yükün <b>daha büyük</b> kısmını taşır.</li>
      <li>Vergi el değiştiren miktarı azaltır ve bir <b>toplumsal refah kaybı</b> (aşırı yük) yaratır: toplanan gelirin ötesinde kaybedilen rant.</li></ul>`,
    example: `
      <p>Piyasa: Q<sub>d</sub> = 120 − 4P, Q<sub>s</sub> = −30 + 6P (P* = 15, Q* = 60). Devlet satıcılara birim başına <b>t = 5 TL</b> vergi koyuyor.</p>
      <p>Satıcılar P<sub>s</sub> = P<sub>b</sub> − 5 alır; dolayısıyla 120 − 4P<sub>b</sub> = −30 + 6(P<sub>b</sub> − 5) ⟹ 10P<sub>b</sub> = 180 ⟹ <b>P<sub>b</sub> = 18</b>, <b>P<sub>s</sub> = 13</b>, <b>Q = 48</b>.</p>
      <ul><li>Alıcılar 3 TL fazla öder; satıcıların elinde 2 TL az kalır: verginin %60'ını alıcılar taşır.</li>
      <li>Gelir = 5 × 48 = <b>240</b>. DWL = ½ × 5 × (60 − 48) = <b>30</b>.</li></ul>`,
    explore: {
      params: [
        { k: "t", label: "Birim başına vergi", min: 0, max: 12, step: 0.5, val: 5, show: (v) => fmt(v, 1) + " TL" },
        { k: "b", label: "Talebin duyarlılığı (b)", min: 1, max: 10, step: 0.5, val: 4 },
        { k: "d", label: "Arzın duyarlılığı (d)", min: 1, max: 10, step: 0.5, val: 6 },
      ],
      view(s) {
        const D = (q) => 15 + (60 - q) / s.b, Sup = (q) => 15 + (q - 60) / s.d;
        const Q = 60 - (s.b * s.d * s.t) / (s.b + s.d), Pb = 15 + (s.d * s.t) / (s.b + s.d), Psl = Pb - s.t;
        const p = plot({ xmax: 120, ymax: 36, xlab: "Miktar", ylab: "Fiyat (TL)" });
        p.rect(0, Psl, Q, Pb, "a4").area([[Q, Pb], [60, 15], [Q, Psl]], "a3");
        p.area([[0, D(0)], [Q, Pb], [0, Pb]], "a1").area([[0, Psl], [Q, Psl], [0, Sup(0)]], "a2");
        p.curve(D, 0, 120, "k1").curve(Sup, 0, 120, "k2");
        if (s.t > 0) p.curve((q) => Sup(q) + s.t, 0, 120, "k2d");
        p.dot(Q, Pb, "P<tspan baseline-shift='sub'>b</tspan>").dot(Q, Psl, "P<tspan baseline-shift='sub'>s</tspan>").dot(60, 15, "", "dt2").guide(Q, Psl);
        const share = s.d / (s.b + s.d);
        return {
          svg: p.svg("Birim vergi", [["k1", "Talep"], ["k2", "Arz"], ["k2d", "Arz + vergi"]]),
          read: tbl([row("Alıcıların ödediği fiyat", tl(Pb)), row("Satıcıların elinde kalan fiyat", tl(Psl)), row("Miktar", fmt(Q, 1)), row("Vergi geliri", fmt(s.t * Q, 1)), row("Toplumsal refah kaybı", fmt(0.5 * s.t * (60 - Q), 1)), row("Verginin alıcılara düşen payı", pct(share)), row("Satıcıların payı", pct(1 - share))]) +
            `<p class="note"><span class="sw1" style="background:var(--a4)"></span>gelir <span class="sw1" style="background:var(--a3)"></span>DWL. Daha küçük bir eğim katsayısı, piyasanın <b>daha az duyarlı</b> (daha inelastik) tarafı demektir.</p>`,
        };
      },
      tasks: ["Talebin duyarlılığını 1 yapın (akaryakıt ya da sigara gibi çok inelastik talep). Verginin büyük kısmını kim taşıyor?", "Şimdi bunun yerine arzın duyarlılığını 1 yapın. Ne değişiyor?", "Vergiyi 4 TL'den 8 TL'ye iki katına çıkarın. Gelir iki katına çıkıyor mu? Toplumsal refah kaybına ne oluyor?"],
    },
    derive: [
      "Talebi ve arzı vergisiz denge etrafında yazın: Q<sub>d</sub> = 60 + b(15 − P<sub>b</sub>), Q<sub>s</sub> = 60 + d(P<sub>s</sub> − 15); P<sub>b</sub> = P<sub>s</sub> + t.",
      "İkisini eşitleyin: b(15 − P<sub>b</sub>) = d(P<sub>b</sub> − t − 15) ⟹ <span class='math'>P<sub>b</sub> = 15 + t · d/(b + d), &nbsp; P<sub>s</sub> = 15 − t · b/(b + d)</span>",
      "Verginin alıcılara düşen payı = d/(b + d). Arz duyarlı (d büyük) ve talep duyarsız (b küçük) olduğunda bu pay büyüktür.",
      "Miktar Q<sub>t</sub> = 60 − t · bd/(b + d) düzeyine düşer. Gelir = t · Q<sub>t</sub>.",
      "DWL = ½ · t · (60 − Q<sub>t</sub>) = ½ · t² · bd/(b + d): vergi oranının <b>karesiyle</b> büyür.",
    ],
    exercises: [
      { type: "num", q: "Örnek piyasada (b = 4, d = 6) 5 TL'lik bir vergi konuluyor. Alıcılar hangi fiyatı öder?", a: 18, unit: "TL", e: "P<sub>b</sub> = 15 + 5 × 6/10 = 18." },
      { type: "num", q: "b = 2, d = 8 ve t = 5 iken alıcılar hangi fiyatı öder?", a: 19, unit: "TL", e: "P<sub>b</sub> = 15 + 5 × 8/10 = 19: talep daha az duyarlı olduğu için yükün %80'ini alıcılar taşır." },
      { type: "num", q: "b = 4, d = 6 iken 10 TL'lik bir verginin toplumsal refah kaybı nedir?", a: 120, e: "DWL = ½ × 10² × 24/10 = 120 (5 TL'lik verginin toplumsal refah kaybının dört katı)." },
      { type: "mc", q: "Vergi yükü çoğunlukla … düşer.", o: ["vergiyi yasal olarak ödeyene", "piyasanın daha esnek tarafına", "piyasanın daha az esnek tarafına", "her zaman alıcılara"], a: 2, e: "Miktarını kolayca değiştiremeyen taraf vergiden kaçamaz." },
    ],
    summary: ["Vergi bir takoz yaratır: P<sub>b</sub> − P<sub>s</sub> = t ve el değiştiren miktar azalır.", "Vergi yükü, çeki kimin yazdığına değil esnekliklere bağlıdır.", "Daha az esnek taraf yükün daha büyük kısmını taşır.", "Toplumsal refah kaybı verginin karesiyle artar."],
  });

  /* ================= Dışsallıklar ================= */
  Sim.add("extern", {
    title: "Dışsallıklar ve kamu malları",
    blurb: "Kirlilik, Pigou vergileri, sübvansiyonlar ve piyasaların yetersiz sağladığı mallar.",
    minutes: "Tam ders: yaklaşık 30 dakika",
    concepts: `
      <p><b>Dışsallık</b>, bir malın üretimine veya tüketimine doğrudan katılmayan birini etkileyen fayda ya da maliyettir.</p>
      <ul><li><b>Negatif dışsallık</b> (bir çimento fabrikasının yol açtığı kirlilik): marjinal sosyal maliyet MSC = marjinal özel maliyet MPC + marjinal dışsal maliyet. Piyasa <b>gereğinden fazla</b> üretir.</li>
      <li><b>Pozitif dışsallık</b> (aşı, eğitim): marjinal sosyal fayda MSB = marjinal özel fayda + marjinal dışsal fayda. Piyasa <b>gereğinden az</b> üretir.</li></ul>
      <p>Dışsal maliyete eşit bir <b>Pigou vergisi</b> (ya da dışsal faydaya eşit bir sübvansiyon), özel karar alıcıların tam sosyal maliyet ya da faydayla yüzleşmesini sağlar. Alternatifler arasında alınıp satılabilir emisyon izinleri ve emir-komuta düzenlemeleri vardır. <b>Coase teoremi</b>, mülkiyet hakları açık ve işlem maliyetleri düşükse özel pazarlığın etkin sonuca ulaşabileceğini söyler.</p>
      <div class="box"><b>Kamu malları</b> <b>rakip olmayan</b> (bir kişinin kullanımı başkasınınkini azaltmayan) ve <b>dışlanamaz</b> (insanların kullanımı engellenemeyen) mallardır. <b>Bedavacılık</b> nedeniyle piyasalar bunları gereğinden az sağlar. <b>Ortak kaynaklar</b> (balık stokları, meralar) rakip ama dışlanamazdır ve aşırı kullanılma eğilimindedir: <b>ortak malların trajedisi</b>.</div>`,
    example: `
      <p>Çimento piyasası: talep (marjinal fayda) P = 100 − Q; özel marjinal maliyet P = 20 + Q. Her birim <b>20 TL</b>'lik kirlilik zararına yol açıyor.</p>
      <ul><li>Piyasa sonucu: 100 − Q = 20 + Q ⟹ <b>Q<sub>m</sub> = 40</b>, P = 60.</li>
      <li>Etkin sonuç: 100 − Q = 20 + Q + 20 ⟹ <b>Q* = 30</b>, P = 70.</li>
      <li>Piyasa sonucunun toplumsal refah kaybı = ½ × 20 × (40 − 30) = <b>100</b>.</li>
      <li><b>Birim başına 20 TL</b>'lik bir Pigou vergisi özel maliyeti MSC'ye kadar yükseltir ve piyasayı Q* = 30'a taşır.</li></ul>`,
    explore: {
      params: [
        { k: "kind", label: "Dışsallık türü", type: "choice", opts: [["neg", "Negatif (kirlilik)"], ["pos", "Pozitif (aşı)"]], val: "neg" },
        { k: "e", label: "Birim başına dışsal maliyet/fayda", min: 0, max: 40, step: 2, val: 20, show: (v) => v + " TL" },
        { k: "t", label: "Vergi (negatif) / sübvansiyon (pozitif)", min: 0, max: 40, step: 2, val: 0, show: (v) => v + " TL" },
      ],
      view(s) {
        const neg = s.kind === "neg", MB = (q) => 100 - q, MC = (q) => 20 + q;
        const MS = neg ? (q) => MC(q) + s.e : (q) => MB(q) + s.e;
        const qOpt = neg ? (80 - s.e) / 2 : (80 + s.e) / 2, qPol = neg ? (80 - s.t) / 2 : (80 + s.t) / 2, loss = (qPol - qOpt) ** 2;
        const p = plot({ xmax: 100, ymax: 140, xlab: "Miktar", ylab: "Birim başına TL" });
        if (Math.abs(qPol - qOpt) > 1e-6) {
          const a = Math.min(qPol, qOpt), b = Math.max(qPol, qOpt), top = [], bot = [];
          const hi = neg ? (q) => Math.max(MS(q), MB(q)) : (q) => Math.max(MS(q), MC(q)), lo = neg ? (q) => Math.min(MS(q), MB(q)) : (q) => Math.min(MS(q), MC(q));
          for (let i = 0; i <= 30; i++) { const q = a + ((b - a) * i) / 30; top.push([q, hi(q)]); bot.unshift([q, lo(q)]); }
          p.area(top.concat(bot), "a3");
        }
        p.curve(MB, 0, 100, "k1").curve(MC, 0, 100, "k2").curve(MS, 0, 100, "k3");
        if (s.t > 0) p.curve(neg ? (q) => MC(q) + s.t : (q) => MB(q) + s.t, 0, 100, neg ? "k2d" : "k1d");
        p.dot(40, 60, "piyasa", "dt2").dot(qOpt, neg ? MS(qOpt) : MC(qOpt), "etkin");
        if (s.t > 0) p.vline(qPol, "k4", "politikayla");
        return {
          svg: p.svg(neg ? "Negatif dışsallık" : "Pozitif dışsallık", neg ? [["k1", "Talep (MB)"], ["k2", "MPC"], ["k3", "MSC"]] : [["k1", "MPB (talep)"], ["k3", "MSB"], ["k2", "Arz (MC)"]]),
          read: tbl([row("Piyasa miktarı (politikasız)", "40"), row("Etkin miktar", fmt(qOpt, 1)), row("Politikayla miktar", fmt(qPol, 1)), row("Kalan toplumsal refah kaybı", fmt(loss, 1)), row(neg ? "Optimal Pigou vergisi" : "Optimal sübvansiyon", s.e + " TL")]) +
            `<p class="note">${Math.abs(s.t - s.e) < 1e-9 ? "Politika dışsal etkiye eşit: piyasa artık etkin miktara ulaşıyor." : s.t < s.e ? (neg ? "Vergi çok düşük: üretim hâlâ fazla." : "Sübvansiyon çok düşük: üretim hâlâ az.") : neg ? "Vergi çok yüksek: üretim artık etkin düzeyin altına düşüyor." : "Sübvansiyon çok yüksek: üretim artık etkin düzeyi aşıyor."}</p>`,
        };
      },
      tasks: ["Vergisiz başlayın. Toplumsal refah kaybı ne kadar? Sonra vergiyi kayıp ortadan kalkana kadar yükseltin. Hangi vergi gerekti?", "Vergiyi dışsal maliyetin üzerine çıkarın. Daha fazla vergi çevre ve refah için her zaman daha mı iyidir?", "Pozitif dışsallığa geçin. Piyasa neden gereğinden az üretiyor ve hangi politika bunu düzeltir?"],
    },
    derive: [
      "Piyasa: alıcılar MB'yi fiyata, satıcılar MPC'yi fiyata eşitler; dolayısıyla MB = MPC: 100 − Q = 20 + Q ⟹ Q<sub>m</sub> = 40.",
      "Toplum dışsal maliyet e'yi de hesaba katar: MSC = 20 + Q + e. Etkinlik MB = MSC gerektirir: 100 − Q = 20 + Q + e ⟹ <span class='math'>Q* = (80 − e)/2</span>",
      "Q* ile Q<sub>m</sub> arasındaki her birim topluma değerinden fazlaya mal olur: DWL = ½ · e · (Q<sub>m</sub> − Q*).",
      "Birim başına t vergisi özel maliyeti 20 + Q + t'ye yükseltir ve Q<sub>t</sub> = (80 − t)/2 verir. <b>t = e</b> seçilirse Q<sub>t</sub> = Q* olur.",
      "Pozitif dışsallıkta MSB = MB + e ve etkin miktar (80 + e)/2'dir; s = e sübvansiyonu bunu sağlar.",
    ],
    exercises: [
      { type: "num", q: "MB = 100 − Q, MPC = 20 + Q ve birim başına 30 TL dışsal maliyet varsa etkin miktar nedir?", a: 25, e: "100 − Q = 50 + Q ⟹ Q* = 25." },
      { type: "num", q: "Aynı piyasada düzenlenmemiş sonucun toplumsal refah kaybı nedir?", a: 225, e: "Q<sub>m</sub> = 40; DWL = ½ × 30 × (40 − 25) = 225." },
      { type: "num", q: "Hangi birim vergi etkinliği yeniden sağlar?", a: 30, unit: "TL", e: "Marjinal dışsal maliyete eşit bir Pigou vergisi: 30 TL." },
      { type: "mc", q: "Deniz feneri klasik bir kamu malıdır, çünkü…", o: ["rakip ve dışlanabilirdir", "rakip değildir ve dışlanamaz", "rakiptir ve dışlanamaz", "rakip değildir ve dışlanabilir"], a: 1, e: "Gemilerin ışığı görmesi engellenemez ve bir geminin kullanımı diğerininkini azaltmaz." },
    ],
    summary: ["Negatif dışsallıklar ⟹ aşırı üretim; pozitif dışsallıklar ⟹ yetersiz üretim.", "Dışsal etkiye eşit bir Pigou vergisi (veya sübvansiyon) etkinliği yeniden sağlar.", "Kamu malları rakip olmayan ve dışlanamaz mallardır: bedavacılık yetersiz sağlamaya yol açar.", "Ortak kaynaklar rakip ama dışlanamazdır: aşırı kullanılma eğilimindedir."],
  });
})();
