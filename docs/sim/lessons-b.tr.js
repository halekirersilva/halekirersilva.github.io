/* Dersler B (Türkçe): esneklik, sağlık sigortası, bugünkü değer, karşılaştırmalı üstünlük, gümrük vergisi ve kota.
   lessons-b.js'in çevirisidir: hesaplama kodu birebir aynıdır, yalnızca metinler Türkçedir.
   İngilizce dosyada bir hesaplama değişirse burada da aynı değişiklik yapılmalıdır. */
(function () {
  const { plot, fmt, tl, pct } = Sim;
  const row = (k, v) => `<tr><td>${k}</td><td>${v}</td></tr>`;
  const tbl = (rows) => `<table>${rows.join("")}</table>`;

  /* ================= Esneklik ================= */
  Sim.add("elast", {
    title: "Esneklik: alıcılar ne kadar tepki verir?",
    blurb: "Fiyat, gelir ve çapraz fiyat esnekliği; esneklik ve toplam hasılat.",
    minutes: "Tam ders: yaklaşık 30 dakika",
    concepts: `
      <p><b>Talebin fiyat esnekliği</b>, talep edilen miktarın fiyattaki bir değişmeye ne kadar güçlü tepki verdiğini ölçer:</p>
      <div class="math">ε = (talep edilen miktardaki % değişme) / (fiyattaki % değişme)</div>
      <p>Talep eğrisi negatif eğimli olduğu için ε negatiftir; genellikle <b>mutlak değerini</b> karşılaştırırız. |ε| &gt; 1: <b>esnek</b>; |ε| &lt; 1: <b>inelastik (esnek olmayan)</b>; |ε| = 1: <b>birim esnek</b>.</p>
      <p>Fiyat ister artsın ister azalsın aynı sonucu almak için <b>orta nokta formülünü</b> kullanın: %ΔQ = ΔQ / [(Q<sub>1</sub> + Q<sub>2</sub>)/2], %ΔP = ΔP / [(P<sub>1</sub> + P<sub>2</sub>)/2].</p>
      <ul><li><b>Belirleyiciler:</b> yakın ikamelerin varlığı, bütçedeki pay, zorunlu mal ya da lüks mal olması, piyasanın tanımı, uyum için geçen süre.</li>
      <li><b>Toplam hasılat testi:</b> talep esnekse fiyat artışı hasılatı düşürür; inelastikse hasılatı artırır.</li>
      <li><b>Gelir esnekliği</b> (%ΔQ / %ΔGelir): normal mallarda pozitif, düşük mallarda negatiftir. <b>Çapraz fiyat esnekliği</b> (%ΔQ<sub>x</sub> / %ΔP<sub>y</sub>): ikame mallarda pozitif, tamamlayıcı mallarda negatiftir.</li></ul>
      <div class="box">Doğrusal bir talep eğrisi boyunca eğim sabittir ama esneklik sabit değildir: talep yüksek fiyatlarda esnek, orta noktada birim esnek ve düşük fiyatlarda inelastiktir.</div>`,
    example: `
      <p>Bir mal için basitleştirilmiş talep eğrisi: Q = 100 − 5P (P TL, Q günlük birim).</p>
      <p>Fiyat <b>8</b>'den <b>10</b>'a yükseliyor: Q 60'tan 50'ye düşüyor.</p>
      <ul><li>%ΔQ = (50 − 60)/55 = %−18,2; %ΔP = (10 − 8)/9 = %+22,2.</li>
      <li>ε = −18,2/22,2 = <b>−0,82</b>: inelastik.</li>
      <li>Toplam hasılat testinin öngördüğü gibi hasılat 8 × 60 = 480'den 10 × 50 = 500'e yükselir.</li></ul>
      <p>Hasılat, doğrunun orta noktasında, |ε| = 1 olan P = 10'da en yüksektir.</p>`,
    explore: {
      params: [
        { k: "p1", label: "İlk fiyat P₁", min: 1, max: 19, step: 0.5, val: 8, show: (v) => fmt(v, 1) + " TL" },
        { k: "p2", label: "Yeni fiyat P₂", min: 1, max: 19, step: 0.5, val: 10, show: (v) => fmt(v, 1) + " TL" },
        { k: "a", label: "Talep kesişim noktası (P = 0'da Q)", min: 60, max: 160, step: 10, val: 100 },
      ],
      view(s) {
        const b = 5, Q = (P) => Math.max(0, s.a - b * P), q1 = Q(s.p1), q2 = Q(s.p2), choke = s.a / b;
        const arc = q1 + q2 > 0 && s.p1 !== s.p2 ? ((q2 - q1) / ((q1 + q2) / 2)) / ((s.p2 - s.p1) / ((s.p1 + s.p2) / 2)) : NaN;
        const point = q1 > 0 ? (-b * s.p1) / q1 : -Infinity;
        const p = plot({ xmax: 160, ymax: 34, xlab: "Miktar", ylab: "Fiyat (TL)", h: 300 });
        p.rect(0, 0, q1, s.p1, "a1");
        if (s.p1 !== s.p2) p.rect(0, 0, q2, s.p2, "a5");
        p.curve((q) => (s.a - q) / b, 0, 160, "k1").dot(q1, s.p1, "A").dot(q2, s.p2, "B").dot(s.a / 2, choke / 2, "", "dt2");
        p.text(s.a / 2, choke / 2, "|ε| = 1", "lb m", 8, 16);
        const r = plot({ xmax: 34, ymax: Math.max(900, (s.a * s.a) / (4 * b) * 1.1), xlab: "Fiyat (TL)", ylab: "Toplam hasılat", h: 230 });
        r.curve((P) => P * Q(P), 0, choke, "k3").dot(s.p1, s.p1 * q1, "A").dot(s.p2, s.p2 * q2, "B");
        const word = (e) => (!isFinite(e) ? "–" : Math.abs(e) > 1.0001 ? "esnek" : Math.abs(e) < 0.9999 ? "inelastik" : "birim esnek");
        return {
          svg: p.svg("İki fiyat noktalı doğrusal talep", [["k1", "Talep"]]) + r.svg("Fiyata göre toplam hasılat", [["k3", "TR = P × Q"]]),
          read: tbl([row("Q₁ → Q₂", `${fmt(q1, 1)} → ${fmt(q2, 1)}`), row("A→B orta nokta esnekliği", isFinite(arc) ? `${fmt(arc, 2)} (${word(arc)})` : "–"), row("A'daki nokta esnekliği", isFinite(point) ? `${fmt(point, 2)} (${word(point)})` : "–"), row("A'daki hasılat", fmt(s.p1 * q1, 1)), row("B'deki hasılat", fmt(s.p2 * q2, 1)), row("Hasılatı en yüksek yapan fiyat", tl(choke / 2))]) +
            `<p class="note"><span class="sw1" style="background:var(--a1)"></span>A'daki hasılat <span class="sw1" style="background:var(--a5)"></span>B'deki hasılat</p>`,
        };
      },
      tasks: ["P₁ ve P₂'yi birlikte eğri boyunca yukarı taşıyın. Talep nerede inelastikten esneğe geçiyor?", "Orta noktanın üzerinde iki fiyat seçin ve fiyatı artırın. Hasılata ne oluyor? Aynısını orta noktanın altında tekrarlayın.", "Talep kesişim noktasını yükseltin. Hasılatı en yüksek yapan fiyat değişiyor mu?"],
    },
    derive: [
      "Nokta esnekliği: ε = (dQ/dP) · (P/Q). Q = a − bP için dQ/dP = −b, dolayısıyla <span class='math'>ε = −bP / (a − bP)</span>",
      "bP = a − bP olduğunda, yani doğrunun orta noktası olan P = a/(2b)'de |ε| = 1'dir. Bunun üzerinde |ε| &gt; 1, altında |ε| &lt; 1'dir.",
      "Toplam hasılat TR = P · Q = aP − bP². Türevi dTR/dP = a − 2bP = Q(1 + ε)'dur.",
      "Dolayısıyla |ε| &lt; 1 olduğunda dTR/dP &gt; 0 (fiyatı artırmak hasılatı artırır) ve |ε| &gt; 1 olduğunda dTR/dP &lt; 0'dır.",
      "Hasılat P = a/(2b)'de, tam olarak talebin birim esnek olduğu yerde en yüksektir.",
    ],
    exercises: [
      { type: "num", q: "Q = 100 − 5P. Fiyat 12 TL'den 14 TL'ye yükseliyor. Orta nokta formülüyle fiyat esnekliğinin mutlak değeri nedir? (iki ondalık)", a: 1.86, tol: 0.02, e: "Q: 40 → 30. %ΔQ = −10/35 = %−28,6; %ΔP = 2/13 = %15,4; |ε| ≈ 1,86 (esnek)." },
      { type: "num", q: "Q = 100 − 5P için hangi fiyat toplam hasılatı en yüksek yapar?", a: 10, unit: "TL", e: "P = a/(2b) = 100/10 = 10." },
      { type: "mc", q: "Talep esnek ve bir firma fiyatını artırıyor. Toplam hasılat…", o: ["artar", "azalır", "değişmez", "belirlenemez"], a: 1, e: "Miktar, fiyatın arttığından daha büyük bir yüzdeyle azalır." },
      { type: "mc", q: "Kahvenin fiyatı %10 arttığında talep edilen çay miktarı %4 artıyor. Çapraz fiyat esnekliği…", o: ["−0,4: tamamlayıcı", "+0,4: ikame", "+2,5: ikame", "−2,5: tamamlayıcı"], a: 1, e: "%4/%10 = +0,4; pozitif çapraz esneklik malların ikame olduğunu gösterir." },
    ],
    summary: ["Esneklik = miktardaki % değişme / fiyattaki % değişme; orta nokta formülünü kullanın.", "|ε| &gt; 1 esnek, |ε| &lt; 1 inelastik; esneklik doğrusal bir eğri boyunca değişir.", "Esnek: fiyat ↑ ⟹ hasılat ↓. İnelastik: fiyat ↑ ⟹ hasılat ↑.", "Gelir esnekliği normal ve düşük malları, çapraz esneklik ikame ve tamamlayıcı malları ayırır."],
  });

  /* ================= Sağlık sigortası ================= */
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
    title: "Sağlık ekonomisi",
    blurb: "Sigortada asimetrik bilgi: ters seçim, ahlaki tehlike ve zorunlu sigorta.",
    minutes: "Tam ders: yaklaşık 30 dakika",
    concepts: `
      <p>Sağlık hizmetleri piyasaları <b>asimetrik bilgi</b>, <b>dışsallıklar</b> (bulaşıcı hastalıklar) ve <b>üçüncü taraf ödeyicilerin</b> (sigortacılar ve devlet) büyük rolü nedeniyle çoğu piyasadan farklıdır.</p>
      <ul><li><b>Ters seçim:</b> sözleşmeden önce alıcılar kendi sağlık risklerini sigortacıdan daha iyi bilir. Prim ortalama riski yansıtırsa düşük riskli kişiler onu fazla pahalı bulur ve sigortadan çıkar; bu da ortalama riski ve primi yükseltir. Uç durumda piyasa çöker.</li>
      <li><b>Ahlaki tehlike:</b> sözleşmeden sonra sigortalılar (ve doktorlar) tasarruf etmek için daha az teşvike sahiptir, çünkü maliyeti başkası öder. Katkı payları ve muafiyetler bu etkiyi azaltır.</li>
      <li><b>Asil–vekil sorunları:</b> işlem başına ödeme alan doktorlar gerekenden fazla tedavi önerebilir.</li></ul>
      <div class="box">Ters seçime karşı yaygın bir yanıt <b>zorunluluktur</b>: herkes havuza katılmak zorundadır; böylece düşük riskli üyeler havuzda kalır ve primler düşük tutulur. Türkiye'de Genel Sağlık Sigortası (GSS) ülkede ikamet edenler için zorunludur; bu bir zorunluluk biçimidir.</div>`,
    example: `
      <p>100 kişinin yıllık beklenen sağlık harcaması <b>2.000</b> ile <b>10.000 TL</b> arasında eşit biçimde dağılmıştır. Her biri riskten kaçınmak için beklenen maliyetinin <b>%25 fazlasına</b> kadar ödemeye razıdır. Sigortacı, sigorta satın alanların ortalama maliyetini prim olarak ister.</p>
      <ol><li>Herkes satın alırsa prim ortalama maliyettir: 6.000 TL. Beklenen maliyeti 6.000/1,25 = 4.800 TL'nin altında olanlar çıkar.</li>
      <li>Kalan havuzun (4.800–10.000) ortalama maliyeti 7.400 TL'dir. Bu kez 7.400/1,25 = 5.920 TL'nin altındakiler çıkar.</li>
      <li>Bu süreç eşik değer hareket etmeyi bırakana kadar sürer: marjinal alıcının ödeme isteği prime eşittir. Eşik c, 1,25c = (c + 10.000)/2 koşulunu sağlar ⟹ c ≈ <b>6.667 TL</b>, prim ≈ <b>8.333 TL</b> ve kişilerin yalnızca yaklaşık <b>%42</b>'si sigortalıdır.</li></ol>`,
    explore: {
      params: [
        { k: "lo", label: "En düşük beklenen maliyet (bin TL)", min: 1, max: 4, step: 0.5, val: 2 },
        { k: "hi", label: "En yüksek beklenen maliyet (bin TL)", min: 5, max: 16, step: 0.5, val: 10 },
        { k: "r", label: "Kişilerin ödemeye razı olduğu risk primi", min: 0, max: 80, step: 5, val: 25, show: (v) => "%" + v },
        { k: "mandate", type: "check", label: "Zorunluluk: herkes sigorta almalı", val: false },
      ],
      view(s) {
        const R = insurance(s), r = s.r / 100;
        const cost = (x) => s.lo + ((s.hi - s.lo) * x) / 100;
        const p = plot({ xmax: 100, ymax: 30, xlab: "Beklenen maliyete göre sıralanmış kişiler (%)", ylab: "Yıllık bin TL" });
        const x0 = ((R.cut - s.lo) / (s.hi - s.lo)) * 100;
        p.area([[x0, 0], [100, 0], [100, 30], [x0, 30]], "a4");
        p.curve(cost, 0, 100, "k1").curve((x) => cost(x) * (1 + r), 0, 100, "k3").hline(R.prem, "k2");
        if (!s.mandate) p.dot(x0, R.prem, "marjinal alıcı");
        return {
          svg: p.svg("Bir sigorta havuzunda ters seçim", [["k1", "beklenen maliyet"], ["k3", "ödeme isteği"], ["k2", "prim"]]),
          read: tbl([row("Denge primi", fmt(R.prem * 1000, 0) + " TL"), row("Sigortalıların payı", pct(R.share, 0)), row("Sigortalıların ortalama maliyeti", fmt(R.prem * 1000, 0) + " TL")]) +
            (R.rounds.length ? `<p class="note"><b>Adım adım çözülme</b> (prim → sigortalıların payı):<br>${R.rounds.slice(0, 6).map((z, i) => `${i + 1}. ${fmt(z.prem * 1000, 0)} TL → ${pct(z.share, 0)}`).join("<br>")}</p>` : `<p class="note">Zorunlulukla düşük riskli üyeler havuzda kalır; böylece prim nüfus ortalamasına eşit olur.</p>`),
        };
      },
      tasks: ["Risk primini %0 yapın. Piyasaya ne oluyor? Neden?", "Maliyetlerin dağılımını genişletin (en yüksek maliyeti artırın). Ters seçim iyileşiyor mu, kötüleşiyor mu?", "Zorunluluğu açın. Gönüllü piyasaya göre kim kazanıyor, kim kaybediyor?"],
    },
    derive: [
      "Beklenen maliyetler c, [L, H] aralığında eşit dağılmış olsun. Bir kişi (1 + r)c ≥ prim ise satın alır; r risk primidir.",
      "Yalnızca belirli bir c̲ eşiğinin üzerindekiler satın alır. Eşit dağılmış bir havuzda sigortalıların ortalama maliyeti (c̲ + H)/2'dir ve rekabetçi bir sigortacı tam olarak bunu ister.",
      "Marjinal alıcı kayıtsızdır: (1 + r) c̲ = (c̲ + H)/2.",
      "Çözün: <span class='math'>c̲ = H / (1 + 2r)</span> (bu değer L'nin altındaysa herkes satın alır).",
      "r → 0 iken eşik H'ye yaklaşır: piyasa tamamen çöker. Daha fazla riskten kaçınma (daha büyük r) ya da daha dar bir dağılım daha fazla kişinin sigortalı kalmasını sağlar.",
    ],
    exercises: [
      { type: "num", q: "Maliyetler 2 ile 10 bin TL arasında dağılıyor ve r = %25. Denge primi kaç bin TL'dir? (iki ondalık)", a: 8.33, tol: 0.02, e: "c̲ = 10/1,5 = 6,67; prim = (6,67 + 10)/2 = 8,33." },
      { type: "num", q: "Maliyetler 1 ile 9 bin TL arasında, r = %20. Eşik maliyet kaç bin TL'dir? (iki ondalık)", a: 6.43, tol: 0.02, e: "c̲ = 9/1,4 = 6,43; beklenen maliyeti 6,43'ün altında olanlar sigorta almaz." },
      { type: "mc", q: "Bir kişi tam kasko sigortası yaptırdıktan sonra daha dikkatsiz araç kullanıyor. Bu…", o: ["ters seçimdir", "ahlaki tehlikedir", "pozitif dışsallıktır", "kamu malıdır"], a: 1, e: "Maliyet sigortacıya aktarıldığı için davranış sözleşmeden sonra değişir." },
      { type: "mc", q: "Zorunlu sigorta ters seçimi neden azaltır?", o: ["Sağlık fiyatlarını düşürdüğü için", "Düşük riskli kişileri havuzda tuttuğu için", "Ahlaki tehlikeyi ortadan kaldırdığı için", "Sigortayı dışlanabilir yaptığı için"], a: 1, e: "Düşük riskli üyeler içerideyken ortalama maliyet ve prim daha düşük kalır." },
    ],
    summary: ["Asimetrik bilgi sağlık hizmetleri piyasalarının merkezindedir.", "Ters seçim (sözleşmeden önce) gönüllü sigorta piyasalarını çökertebilir.", "Ahlaki tehlike (sözleşmeden sonra) sağlık hizmeti kullanımını artırır; katkı payları ve muafiyetler buna karşı koyar.", "Zorunlu GSS gibi düzenlemeler havuzu geniş, primleri karşılanabilir tutar."],
  });

  /* ================= Bugünkü değer: hisse senetleri ve tahviller ================= */
  const bondP = (C, F, n, i) => (i === 0 ? C * n + F : (C * (1 - Math.pow(1 + i, -n))) / i + F / Math.pow(1 + i, n));
  Sim.add("pv", {
    title: "Firmalar, borsa ve bugünkü değer",
    blurb: "Hisse senedi ve tahvil fiyatları nasıl belirlenir ve neden faizle birlikte hareket eder.",
    minutes: "Tam ders: yaklaşık 25 dakika",
    concepts: `
      <p>Firmalar şahıs işletmesi, ortaklık ya da <b>anonim şirket</b> olarak örgütlenir. Anonim şirketlerin <b>sınırlı sorumluluğu</b> vardır ve <b>hisse senedi</b> (<b>temettü</b> ödeyebilen ortaklık payları) ya da <b>tahvil</b> (sabit <b>kuponlar</b> ve vadede <b>nominal değeri</b> ödeme vaadi) satarak fon toplayabilir.</p>
      <p>Herhangi bir finansal varlığın değeri, vaat ettiği ödemelerin <b>bugünkü değeridir</b>. Gelecekte alınacak para bugünkü paradan daha az değerlidir, çünkü bugünkü para faiz kazanabilir:</p>
      <div class="math">PV = X / (1 + i)<sup>t</sup></div>
      <ul><li><b>Tahvil fiyatları ile faiz oranları ters yönde hareket eder.</b></li>
      <li>Gelecek yıl D<sub>1</sub> temettü ödeyen ve g oranında büyüyen bir hisse senedinin değeri <b>P = D<sub>1</sub> / (r − g)</b>'dir; r yatırımcıların beklediği getiridir (<i>Gordon büyüme modeli</i>).</li></ul>
      <div class="box"><b>Kurumsal yönetim:</b> hissedarlar (asiller) yöneticileri (vekiller) işe alır. Sahiplik ile kontrol ayrıldığı için yöneticiler kendi amaçlarının peşine düşebilir. Yönetim kurulları, denetçiler, finansal raporlama kuralları ve performansa dayalı ücretler teşvikleri uyumlu hâle getirmeye çalışır.</div>`,
    example: `
      <p><b>Tahvil:</b> nominal değer 1.000 TL, yıllık kupon 100 TL, vadeye 5 yıl.</p>
      <ul><li>Piyasa faiz oranı %10 ise fiyat tam olarak <b>1.000 TL</b>'dir (kupon oranı piyasa faizine eşittir).</li>
      <li>Piyasa faizi %20'ye yükselirse: fiyat = 100 × [1 − 1,2<sup>−5</sup>]/0,2 + 1.000/1,2<sup>5</sup> = 299,06 + 401,88 = <b>700,94 TL</b>.</li></ul>
      <p><b>Hisse senedi:</b> gelecek yılın temettüsü 5 TL, yılda %4 büyümesi bekleniyor ve yatırımcılar %14 getiri istiyor: P = 5 / (0,14 − 0,04) = <b>50 TL</b>. İstenen getiri %19'a çıkarsa P = 5/0,15 = 33,33 TL.</p>`,
    explore: {
      params: [
        { k: "m", label: "Varlık", type: "choice", opts: [["bond", "Tahvil"], ["stock", "Hisse senedi"]], val: "bond" },
        { k: "c", label: "Yıllık kupon (nominal değer 1.000)", min: 0, max: 400, step: 10, val: 100, when: (s) => s.m === "bond", show: (v) => v + " TL" },
        { k: "n", label: "Vadeye kalan yıl", min: 1, max: 30, step: 1, val: 5, when: (s) => s.m === "bond" },
        { k: "d1", label: "Sonraki temettü", min: 1, max: 20, step: 0.5, val: 5, when: (s) => s.m === "stock", show: (v) => fmt(v, 1) + " TL" },
        { k: "g", label: "Temettü büyümesi", min: 0, max: 20, step: 0.5, val: 4, when: (s) => s.m === "stock", show: (v) => "%" + fmt(v, 1) },
        { k: "i", label: "Piyasa faiz oranı / istenen getiri", min: 1, max: 50, step: 0.5, val: 14, show: (v) => "%" + fmt(v, 1) },
      ],
      view(s) {
        const i = s.i / 100;
        if (s.m === "bond") {
          const price = bondP(s.c, 1000, s.n, i);
          const p = plot({ xmax: 50, ymax: Math.max(2000, bondP(s.c, 1000, s.n, 0.01) * 1.05), xlab: "Piyasa faiz oranı (%)", ylab: "Tahvil fiyatı (TL)" });
          p.curve((x) => bondP(s.c, 1000, s.n, x / 100), 0.5, 50, "k1").hline(1000, "k4", "nominal değer").dot(s.i, price, "").guide(s.i, price);
          return { svg: p.svg("Tahvil fiyatı ve faiz oranı", [["k1", "tahvil fiyatı"]]), read: tbl([row("Tahvil fiyatı", tl(price)), row("Kupon oranı", pct(s.c / 1000)), row("İşlem gördüğü düzey", price > 1000.5 ? "primli" : price < 999.5 ? "iskontolu" : "nominal değerde")]) + `<p class="note">Vade uzadıkça fiyat faiz oranlarına daha duyarlı hâle gelir: 1 yıl ile 30 yılı karşılaştırın.</p>` };
        }
        const g = s.g / 100, ok = i > g, price = ok ? s.d1 / (i - g) : NaN;
        const p = plot({ xmax: 50, ymax: 200, xlab: "İstenen getiri (%)", ylab: "Hisse senedi fiyatı (TL)" });
        p.curve((x) => (x / 100 > g ? s.d1 / (x / 100 - g) : NaN), 0.5, 50, "k1").vline(s.g, "k4", "büyüme oranı");
        if (ok) p.dot(s.i, Math.min(price, 200), "").guide(s.i, Math.min(price, 200));
        return { svg: p.svg("Hisse senedi fiyatı ve istenen getiri", [["k1", "P = D₁/(r − g)"]]), read: tbl([row("Hisse senedi fiyatı", ok ? tl(price) : "tanımsız (r ≤ g)"), row("Temettü verimi D₁/P", ok ? pct(s.d1 / price) : "–")]) + `<p class="note">Model r &gt; g gerektirir. r, g'ye yaklaştıkça fiyat patlar: beklenen büyümedeki ya da faiz oranlarındaki küçük değişmeler hisse fiyatlarını çok oynatır.</p>` };
      },
      tasks: ["Tahvil: piyasa faizini %10'dan %20'ye çıkarın. 5 yıllık bir tahvilin fiyatına ne oluyor? Şimdi 30 yılla tekrarlayın.", "Tahvil: kuponu 100 yapın ve tahvilin nominal değerinden işlem gördüğü faiz oranını bulun.", "Hisse senedi: beklenen büyümeyi 1 puan artırın. Fiyat ne kadar yükseliyor? Hisse fiyatları haberlere neden bu kadar duyarlı?"],
    },
    derive: [
      "Bugün X'i i faiz oranıyla yatırmak t yıl sonra X(1 + i)<sup>t</sup> verir. Bunu tersine çevirirsek, t yıl sonra yapılacak X ödemesinin bugünkü değeri X/(1 + i)<sup>t</sup>'dir.",
      "Bir tahvilin fiyatı, kuponlarının ve nominal değerinin bugünkü değerlerinin toplamıdır: <span class='math'>P = Σ<sub>t=1..n</sub> C/(1 + i)<sup>t</sup> + F/(1 + i)<sup>n</sup> = C[1 − (1 + i)<sup>−n</sup>]/i + F/(1 + i)<sup>n</sup></span>",
      "i arttığında her terim küçülür; dolayısıyla tahvil fiyatları ile faiz oranları ters yönde hareket eder.",
      "Bir hisse senedi sonsuza kadar D<sub>1</sub>, D<sub>1</sub>(1 + g), D<sub>1</sub>(1 + g)², … öder. Bugünkü değeri bir geometrik seridir: P = D<sub>1</sub>/(1 + r) · Σ [(1 + g)/(1 + r)]<sup>k</sup>.",
      "r &gt; g ise seri <b>P = D<sub>1</sub>/(r − g)</b> değerine yakınsar.",
    ],
    exercises: [
      { type: "num", q: "Faiz oranı %10 iken bir yıl sonra alınacak 1.100 TL'nin bugünkü değeri nedir?", a: 1000, unit: "TL", e: "1.100/1,10 = 1.000 TL." },
      { type: "num", q: "Bir hisse senedi gelecek yıl 6 TL temettü ödeyecek ve temettü yılda %3 büyüyecek. Yatırımcılar %15 getiri istiyor. Fiyatı nedir?", a: 50, unit: "TL", e: "6/(0,15 − 0,03) = 50 TL." },
      { type: "mc", q: "Piyasa faiz oranları yükseldiğinde mevcut tahvillerin fiyatları…", o: ["yükselir", "düşer", "değişmez", "yalnızca uzun vadelilerde yükselir"], a: 1, e: "Yeni tahviller daha fazla öder; eski tahvillerin alıcı bulması için ucuzlaması gerekir." },
      { type: "mc", q: "Anonim şirketlerde sahipliğin kontrolden ayrılması … yaratır.", o: ["ters seçim", "bir asil–vekil sorunu", "bir kamu malı", "sınırlı sorumluluk"], a: 1, e: "Yöneticiler (vekiller) hissedarların (asillerin) çıkarına göre davranmayabilir." },
    ],
    summary: ["Anonim şirketler hisse senedi (ortaklık) ve tahvil (borç) ile fon toplar.", "Bir varlığın fiyatı, gelecekteki ödemelerinin bugünkü değeridir.", "Faiz oranları yükselince tahvil fiyatları düşer; uzun vadeli tahviller daha çok tepki verir.", "Hisse fiyatı = D₁/(r − g); kurumsal yönetim mekanizmaları asil–vekil sorunlarını ele alır."],
  });

  /* ================= Karşılaştırmalı üstünlük ================= */
  Sim.add("compadv", {
    title: "Karşılaştırmalı üstünlük ve ticaretten kazançlar",
    blurb: "Ülkeler neden uzmanlaşır ve ticaretten iki taraf da nasıl kazanır.",
    minutes: "Tam ders: yaklaşık 30 dakika",
    concepts: `
      <p>Bir ülke bir malı daha az kaynakla üretebiliyorsa o malda <b>mutlak üstünlüğe</b> sahiptir. Malı <b>daha düşük fırsat maliyetiyle</b> üretebiliyorsa <b>karşılaştırmalı üstünlüğe</b> sahiptir.</p>
      <ul><li>Hiçbir malda mutlak üstünlüğü olmasa bile her ülkenin bir şeyde karşılaştırmalı üstünlüğü vardır.</li>
      <li>Her ülke karşılaştırmalı üstünlüğe sahip olduğu malda uzmanlaşır ve ticaret yaparsa, ikisi de kendi üretim olanakları eğrilerinin <b>dışında</b> tüketebilir.</li>
      <li>Ticaret iki tarafa da ancak <b>dış ticaret haddi</b> (bir malın diğeri cinsinden fiyatı) iki ülkenin fırsat maliyetlerinin <b>arasında</b> kalırsa yarar sağlar.</li></ul>`,
    example: `
      <p>Her ülkenin <b>400 saat</b> emeği var. Birim başına gereken saat:</p>
      <table class="t"><tr><th></th><th>Fındık (1 ton)</th><th>Makine (1 adet)</th></tr>
      <tr><td>Türkiye</td><td>2</td><td>8</td></tr><tr><td>B ülkesi</td><td>4</td><td>4</td></tr></table>
      <ul><li>Türkiye: bir makine 8/2 = <b>4 ton</b> fındığa mal olur; bir ton <b>0,25</b> makineye mal olur.</li>
      <li>B ülkesi: bir makine 4/4 = <b>1 tona</b> mal olur; bir ton <b>1</b> makineye mal olur.</li></ul>
      <p>Türkiye'nin karşılaştırmalı üstünlüğü fındıkta (0,25 &lt; 1), B ülkesininki makinededir (1 &lt; 4). <b>Makine başına 2 ton</b> dış ticaret haddinde Türkiye, kendisinin 4 tona ürettiği bir makineyi 2 tona satın alabilir; B ülkesi de kendisine yalnızca 1 tona mal olan bir makine için 2 ton fındık alır.</p>`,
    explore: {
      params: [
        { k: "ah", label: "Türkiye: ton fındık başına saat", min: 1, max: 10, step: 1, val: 2 },
        { k: "am", label: "Türkiye: makine başına saat", min: 1, max: 10, step: 1, val: 8 },
        { k: "bh", label: "B ülkesi: ton fındık başına saat", min: 1, max: 10, step: 1, val: 4 },
        { k: "bm", label: "B ülkesi: makine başına saat", min: 1, max: 10, step: 1, val: 4 },
        { k: "tot", label: "Dış ticaret haddi (makine başına ton)", min: 0.25, max: 10, step: 0.25, val: 2 },
      ],
      view(s) {
        const L = 400, ocA = s.am / s.ah, ocB = s.bm / s.bh; // makine başına ton fındık
        const p = plot({ xmax: Math.max(L / s.ah, L / s.bh) * 1.25, ymax: Math.max(L / s.am, L / s.bm) * 1.25, xlab: "Fındık (ton)", ylab: "Makine" });
        p.line(0, L / s.am, L / s.ah, 0, "k1").line(0, L / s.bm, L / s.bh, 0, "k2");
        let note = "", gainsA = "–", gainsB = "–";
        if (Math.abs(ocA - ocB) < 1e-9) note = "Fırsat maliyetleri eşit: karşılaştırmalı üstünlük ve ticaretten kazanç yoktur.";
        else {
          const aHaz = ocA > ocB; // makinesi görece pahalıysa Türkiye fındıkta daha ucuzdur
          const lo = Math.min(ocA, ocB), hi = Math.max(ocA, ocB), inside = s.tot > lo && s.tot < hi;
          if (aHaz) { // Türkiye fındıkta uzmanlaşır: (L/ah, 0) noktasından ton başına 1/tot makine eğimli ticaret doğrusu
            const H = L / s.ah; p.line(0, H / s.tot, H, 0, "k1d"); p.dot(H, 0, "TR üretimi", "dt2");
            const H2 = L / s.bm; p.line(0, H2, H2 * s.tot, 0, "k2d"); p.dot(0, H2, "B üretimi", "dt2");
          } else {
            const M = L / s.am; p.line(0, M, M * s.tot, 0, "k1d"); p.dot(0, M, "TR üretimi", "dt2");
            const H2 = L / s.bh; p.line(0, H2 / s.tot, H2, 0, "k2d"); p.dot(H2, 0, "B üretimi", "dt2");
          }
          note = `Türkiye'nin karşılaştırmalı üstünlüğü <b>${aHaz ? "fındıkta" : "makinede"}</b>, B ülkesininki <b>${aHaz ? "makinede" : "fındıkta"}</b>. ` +
            (inside ? "Dış ticaret haddi fırsat maliyetlerinin arasında: iki ülke de ÜOE'lerinin ötesinde tüketebilir (kesikli ticaret doğruları)." : "Dış ticaret haddi fırsat maliyetleri aralığının <b>dışında</b>: ülkelerden biri ticaret yapmasa daha iyi durumda olur.");
          gainsA = inside ? "evet" : "hayır"; gainsB = gainsA;
        }
        return {
          svg: p.svg("Üretim olanakları ve ticaret", [["k1", "Türkiye ÜOE"], ["k2", "B ülkesi ÜOE"], ["k1d", "Türkiye ticaretle"], ["k2d", "B ticaretle"]]),
          read: tbl([row("Türkiye: 1 makinenin maliyeti", fmt(ocA, 2) + " ton"), row("Türkiye: 1 tonun maliyeti", fmt(1 / ocA, 2) + " makine"), row("B: 1 makinenin maliyeti", fmt(ocB, 2) + " ton"), row("B: 1 tonun maliyeti", fmt(1 / ocB, 2) + " makine"), row("İki ülke de ticaretten kazanıyor mu?", gainsA)]) + `<p class="note">${note}</p>`,
        };
      },
      tasks: ["Türkiye'yi <b>iki malda da</b> daha iyi yapın (her biri için B ülkesinden daha az saat). Ticaret hâlâ kazançlı mı?", "İki ülkenin de kazandığı dış ticaret haddi aralığını bulun. Kaydırıcıyı bu aralığın dışına taşıyın.", "İki ülkenin fırsat maliyetlerini eşitleyin. Ticaretten kazançlara ne oluyor?"],
    },
    derive: [
      "L saat ve birim başına a<sub>H</sub>, a<sub>M</sub> saatle Türkiye'nin ÜOE'si a<sub>H</sub>·H + a<sub>M</sub>·M = L'dir: bir doğru.",
      "Bir makinenin fırsat maliyeti = a<sub>M</sub>/a<sub>H</sub> ton fındık (fındık cinsinden ÜOE'nin eğimi).",
      "a<sub>M</sub>/a<sub>H</sub> ile b<sub>M</sub>/b<sub>H</sub>'yi karşılaştırmak, makineyi fındık cinsinden kimin daha ucuza ürettiğini gösterir. O ülke makinede, diğeri fındıkta uzmanlaşır.",
      "Makine başına T ton dış ticaret haddinde fındıkta uzmanlaşan ülke H ton fındığı H/T makineye çevirebilir. T, kendi makine maliyetinin altındaysa bu, kendi ÜOE'sinden daha iyidir.",
      "Makinede uzmanlaşan ülke, T kendi makine maliyetinin üzerindeyse kazanır. Dolayısıyla ikisi de ancak şu durumda kazanır: <span class='math'>min(fırsat maliyetleri) &lt; T &lt; maks(fırsat maliyetleri)</span>",
    ],
    exercises: [
      { type: "num", q: "Örnekte Türkiye'de bir ton fındığın fırsat maliyeti (makine cinsinden) nedir?", a: 0.25, e: "2 saat/8 saat = 0,25 makine." },
      { type: "mc", q: "Örnekte hangi ülkenin makinede karşılaştırmalı üstünlüğü vardır?", o: ["Türkiye", "B ülkesi", "Hiçbiri", "İkisi de"], a: 1, e: "Bir makine B ülkesine 1 ton fındığa, Türkiye'ye ise 4 tona mal olur." },
      { type: "mc", q: "Örnekte hangi dış ticaret haddi iki ülkeye de yarar sağlar?", o: ["Makine başına 0,5 ton", "Makine başına 2,5 ton", "Makine başına 5 ton", "Makine başına 10 ton"], a: 1, e: "Makine başına 1 ile 4 ton arasında olmalıdır." },
      { type: "mc", q: "İki malda da mutlak üstünlüğe sahip bir ülke…", o: ["ticaretten kazanamaz", "yine de karşılaştırmalı üstünlüğe sahip olduğu malda uzmanlaşarak kazanır", "her şeyi kendisi üretmelidir", "iki malda da karşılaştırmalı üstünlüğe sahiptir"], a: 1, e: "Karşılaştırmalı üstünlük fırsat maliyetlerine bağlıdır ve fırsat maliyeti iki malda birden daha düşük olamaz." },
    ],
    summary: ["Karşılaştırmalı üstünlük = daha az kaynak değil, daha düşük fırsat maliyeti.", "Uzmanlaşma ve ticaret iki ülkenin de ÜOE'sinin ötesinde tüketmesini sağlar.", "İkisi de ancak dış ticaret haddi fırsat maliyetlerinin arasında kalırsa kazanır.", "Her ülkenin bir şeyde karşılaştırmalı üstünlüğü vardır."],
  });

  /* ================= Gümrük vergisi ve ithalat kotası ================= */
  Sim.add("tariff", {
    title: "Gümrük vergileri ve ithalat kotaları",
    blurb: "Küçük bir açık ekonomi ithalatı kısıtladığında kim kazanır, kim kaybeder.",
    minutes: "Tam ders: yaklaşık 25 dakika",
    concepts: `
      <p>Küçük bir açık ekonomi <b>dünya fiyatını</b> P<sub>w</sub> veri olarak alır. P<sub>w</sub> ticaretsiz yurt içi fiyatın altındaysa ülke yurt içi talep ile yurt içi arz arasındaki farkı <b>ithal eder</b>.</p>
      <ul><li><b>Gümrük vergisi</b> ithalata konan bir vergidir. Yurt içi fiyatı P<sub>w</sub> + t'ye yükseltir, yurt içi üretimi artırır, tüketimi ve ithalatı azaltır ve devlete gelir sağlar.</li>
      <li><b>İthalat kotası</b> ithalat miktarını sınırlar. Yurt içi fiyatı gümrük vergisi gibi yükseltir, ancak yurt içi fiyat ile dünya fiyatı arasındaki fark devlete değil, ithalat lisanslarını elinde tutanlara gider (<b>kota rantları</b>).</li>
      <li>İkisi de <b>toplumsal refah kaybı</b> yaratır: bir üretim kaybı (çok maliyetli yurt içi üretim) ve bir tüketim kaybı (fiyat nedeniyle piyasadan çekilen alıcılar).</li></ul>`,
    example: `
      <p>Yurt içi piyasa: Q<sub>d</sub> = 120 − 4P, Q<sub>s</sub> = −30 + 6P (ticaretsiz fiyat 15 TL). Dünya fiyatı <b>10 TL</b>.</p>
      <ul><li>Serbest ticaret: Q<sub>d</sub> = 80, Q<sub>s</sub> = 30, ithalat = <b>50</b>.</li>
      <li><b>2 TL</b> gümrük vergisi: yurt içi fiyat 12; Q<sub>d</sub> = 72, Q<sub>s</sub> = 42, ithalat = <b>30</b>.</li>
      <li>Gümrük vergisi geliri = 2 × 30 = <b>60</b>. Toplumsal refah kaybı = ½ × 2 × (42 − 30) + ½ × 2 × (80 − 72) = 12 + 8 = <b>20</b>.</li></ul>
      <p>30 birimlik bir kota aynı fiyatı ve miktarları doğururdu, ancak 60 birimlik tutar kota rantı olarak lisans sahiplerine giderdi.</p>`,
    explore: {
      params: [
        { k: "pw", label: "Dünya fiyatı", min: 3, max: 15, step: 0.5, val: 10, show: (v) => fmt(v, 1) + " TL" },
        { k: "m", label: "Politika", type: "choice", opts: [["free", "Serbest ticaret"], ["tar", "Gümrük vergisi"], ["quo", "Kota"]], val: "tar" },
        { k: "t", label: "Birim başına gümrük vergisi", min: 0, max: 10, step: 0.5, val: 2, when: (s) => s.m === "tar", show: (v) => fmt(v, 1) + " TL" },
        { k: "qq", label: "İthalat kotası", min: 0, max: 100, step: 5, val: 30, when: (s) => s.m === "quo" },
      ],
      view(s) {
        const Qd = (P) => 120 - 4 * P, Qs = (P) => Math.max(0, -30 + 6 * P);
        let P = s.pw;
        if (s.m === "tar") P = Math.min(15, s.pw + s.t);
        if (s.m === "quo") P = Math.max(s.pw, Math.min(15, (150 - s.qq) / 10));
        const d0 = Qd(s.pw), s0 = Qs(s.pw), d1 = Qd(P), s1 = Qs(P), imp = d1 - s1, wedge = P - s.pw;
        const p = plot({ xmax: 130, ymax: 32, xlab: "Miktar", ylab: "Fiyat (TL)" });
        if (wedge > 0) {
          p.rect(s1, s.pw, d1, P, s.m === "quo" ? "a5" : "a4");
          p.area([[s0, s.pw], [s1, P], [s1, s.pw]], "a3").area([[d1, P], [d0, s.pw], [d1, s.pw]], "a3");
        }
        p.curve((q) => (120 - q) / 4, 0, 130, "k1").curve((q) => (q + 30) / 6, 0, 130, "k2").hline(s.pw, "k6", "dünya fiyatı");
        if (wedge > 0) p.hline(P, "k4", "yurt içi fiyat");
        p.dot(s1, P, "Qs").dot(d1, P, "Qd");
        const cs = (q, pr) => 0.5 * (30 - pr) * q, csLoss = cs(d0, s.pw) - cs(d1, P), psGain = 0.5 * (P - s.pw) * (s0 + s1) - 0;
        const dwl = 0.5 * wedge * (s1 - s0) + 0.5 * wedge * (d0 - d1);
        return {
          svg: p.svg("Küçük bir açık ekonomide gümrük vergisi veya kota", [["k1", "Yurt içi talep"], ["k2", "Yurt içi arz"]]),
          read: tbl([row("Yurt içi fiyat", tl(P)), row("Yurt içi üretim", fmt(s1, 1)), row("Tüketim", fmt(d1, 1)), row("İthalat", fmt(imp, 1)), row(s.m === "quo" ? "Kota rantları" : "Gümrük vergisi geliri", fmt(wedge * imp, 1)), row("Tüketici rantı kaybı", fmt(csLoss, 1)), row("Üretici rantı kazancı", fmt(psGain, 1)), row("Toplumsal refah kaybı", fmt(dwl, 1))]) +
            `<p class="note"><span class="sw1" style="background:var(--${s.m === "quo" ? "a5" : "a4"})"></span>${s.m === "quo" ? "kota rantları" : "gümrük vergisi geliri"} <span class="sw1" style="background:var(--a3)"></span>toplumsal refah kayıpları</p>`,
        };
      },
      tasks: ["İthalat sıfıra inene kadar gümrük vergisini artırın. Bu vergiye ne ad verilir?", "30 birimlik bir kota belirleyin ve 2 TL'lik gümrük vergisiyle karşılaştırın. Ne aynı, ne farklı?", "Dünya fiyatını düşürün. Ucuzlayan ithalattan kim kazanıyor, kim kaybediyor?"],
    },
    derive: [
      "Serbest ticaret: yurt içi fiyat = P<sub>w</sub>; ithalat M = Q<sub>d</sub>(P<sub>w</sub>) − Q<sub>s</sub>(P<sub>w</sub>).",
      "t gümrük vergisiyle yurt içi fiyat P<sub>w</sub> + t olur (ithalat ticaretsiz fiyatta sıfıra inene kadar).",
      "Tüketiciler tüm birimlerde CS kaybeder: iki fiyat arasındaki yamuk. Üreticiler PS kazanır: arz eğrisinin solundaki yamuk.",
      "Devlet t × M<sub>t</sub> tahsil eder. Kalan kayıp iki üçgenden oluşur: <span class='math'>DWL = ½ t (Q<sub>s,t</sub> − Q<sub>s,0</sub>) + ½ t (Q<sub>d,0</sub> − Q<sub>d,t</sub>)</span>",
      "M̄ kotası yurt içi fiyatı Q<sub>d</sub>(P) − Q<sub>s</sub>(P) = M̄ olacak şekilde belirler. Burada 150 − 10P = M̄ ⟹ P = (150 − M̄)/10.",
    ],
    exercises: [
      { type: "num", q: "Dünya fiyatı 10 TL, gümrük vergisi 2 TL. Kaç birim ithal edilir?", a: 30, e: "Yurt içi fiyat 12: Q<sub>d</sub> = 72, Q<sub>s</sub> = 42 ⟹ ithalat 30." },
      { type: "num", q: "Aynı durumda toplam toplumsal refah kaybı nedir?", a: 20, e: "½ × 2 × 12 + ½ × 2 × 8 = 20." },
      { type: "num", q: "Dünya fiyatı 10 TL. Hangi ithalat kotası 13 TL'lik bir yurt içi fiyat doğurur?", a: 20, e: "150 − 10 × 13 = 20 birim." },
      { type: "mc", q: "Bir gümrük vergisi ile ona eşdeğer bir kota arasındaki temel fark…", o: ["kotanın daha düşük bir yurt içi fiyata yol açmasıdır", "kotadaki fiyat farkının devlete değil lisans sahiplerine gitmesidir", "gümrük vergisinin toplumsal refah kaybı yaratmamasıdır", "kotanın ithalatı artırmasıdır"], a: 1, e: "Fiyat ve miktarlar aynıdır, ancak gümrük vergisi geliri kota rantına dönüşür." },
    ],
    summary: ["Küçük açık ekonomiler dünya fiyatını veri alır ve talep fazlasını ithal eder.", "Gümrük vergileri yurt içi fiyatı yükseltir, yurt içi üreticilere yardım eder, tüketicilere zarar verir ve gelir sağlar.", "Kotaların fiyat etkileri aynıdır; gelir kota rantına dönüşür.", "İkisi de üretim ve tüketim toplumsal refah kayıpları yaratır."],
  });
})();
