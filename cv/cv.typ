// Academic CV — Hale Kırer Silva Lecuna
// Build: ~/Applications/quarto/bin/quarto typst compile cv/cv.typ files/cv.pdf

#let accent = rgb("#1f4e79")
#let muted = rgb("#5b6573")
#let updated = "November 2026"

#set document(title: "Curriculum Vitae — Hale Kırer Silva Lecuna", author: "Hale Kırer Silva Lecuna")
#set page(
  paper: "a4",
  margin: (x: 2.1cm, top: 2cm, bottom: 2cm),
  footer: context [
    #set text(size: 8pt, fill: muted, font: "Avenir Next")
    Hale Kırer Silva Lecuna — Curriculum Vitae
    #h(1fr)
    #counter(page).display("1 / 1", both: true)
  ],
)
#set text(font: "Charter", size: 9.8pt, lang: "en", region: "US")
#set par(justify: false, leading: 0.55em)
#show link: set text(fill: accent)

#let section(title) = {
  v(0.9em)
  block(below: 0.55em, sticky: true, {
    text(font: "Avenir Next", weight: "semibold", size: 10.5pt, fill: accent, tracking: 0.06em, upper(title))
    v(-0.65em)
    line(length: 100%, stroke: 0.6pt + accent)
  })
}
#let sub(title) = block(above: 0.7em, below: 0.4em, sticky: true,
  text(font: "Avenir Next", weight: "medium", size: 9.5pt, fill: muted, title))

// dated entry: left column date, right column content
#let entry(date, body) = grid(
  columns: (2.6cm, 1fr), column-gutter: 0.4cm, row-gutter: 0pt,
  text(size: 9pt, fill: muted, date), body,
)
#let entries(..items) = {
  for it in items.pos() { block(below: 0.5em, entry(it.at(0), it.at(1))) }
}
#let me = strong[Kırer Silva Lecuna, H.]
#let pubs(..items) = {
  set enum(numbering: n => text(size: 8.5pt, fill: muted, str(n) + "."), body-indent: 0.5em, spacing: 0.55em)
  enum(..items)
}

// ---------------- Header ----------------
#align(left)[
  #text(font: "Avenir Next", size: 22pt, weight: "medium")[Hale Kırer Silva Lecuna]
  #v(-0.5em)
  #text(font: "Avenir Next", size: 11pt, fill: accent)[Associate Professor of Economics]
  #v(0.2em)
  #set text(size: 9pt, fill: muted)
  Department of Economics, Faculty of Economics and Administrative Sciences \
  Bandırma Onyedi Eylül University, 10200 Bandırma, Balıkesir, Türkiye \
  #link("mailto:hkirer@bandirma.edu.tr")[hkirer\@bandirma.edu.tr] #h(0.6em)·#h(0.6em)
  ORCID #link("https://orcid.org/0000-0002-1879-3315")[0000-0002-1879-3315] #h(0.6em)·#h(0.6em)
  #link("https://www.linkedin.com/in/hkirer/")[linkedin.com/in/hkirer] #h(0.6em)·#h(0.6em)
  #link("https://scholar.google.com/citations?user=BPRIsYwAAAAJ&hl=en")[Google Scholar] \
  Web of Science ResearcherID #link("https://www.webofscience.com/wos/author/record/LIF-0945-2024")[LIF-0945-2024] #h(0.6em)·#h(0.6em)
  Scopus Author ID #link("https://www.scopus.com/authid/detail.uri?authorId=60005097800")[60005097800] #h(0.6em)·#h(0.6em)
  #link("https://akademik.yok.gov.tr/academician-details?authorGuidId=C95BE586F879550F")[YÖK Akademik]
]

// ---------------- Positions ----------------
#section[Academic Positions]
#entries(
  ("2021–present", [*Associate Professor*, Department of Economics, Bandırma Onyedi Eylül University]),
  ("2025–present", [*Deputy Director*, Graduate School, Bandırma Onyedi Eylül University]),
  ("2015–2017", [*Postdoctoral Researcher*, Department of Economics, The New School for Social Research, New York (with Prof. Anwar Shaikh); TÜBİTAK International Postdoctoral Research Fellowship]),
  ("2016–2017", [*Adjunct Professor*, Economics and Finance, Peter J. Tobin College of Business, St. John's University, New York]),
  ("2016", [*Adjunct Professor*, Henry George School of Social Science, New York]),
  ("2012–2021", [*Assistant Professor*, Department of Econometrics, Bandırma Faculty of Economics and Administrative Sciences, Balıkesir University (Bandırma Onyedi Eylül University from 2015)]),
  ("2012", [*Assistant Professor*, Department of Economics, Istanbul Kültür University]),
  ("2005–2012", [*Research and Teaching Assistant*, Department of Economics, Istanbul Kültür University]),
)

// ---------------- Education ----------------
#section[Education]
#entries(
  ("2007–2011", [*PhD in Economics*, Yıldız Technical University, Istanbul \
    _Dissertation:_ An econophysics approach to the personal income distribution in Turkey and Germany. Supervisor: Prof. Ercan Eren]),
  ("2009–2010", [*Exchange PhD Student*, Quantitative Economics, Christian-Albrechts-Universität zu Kiel, Germany (Erasmus)]),
  ("2005–2007", [*MA in Economic Theory*, Marmara University, Istanbul \
    _Thesis:_ Data envelopment analysis and an application to the insurance sector. Supervisor: Prof. Murat Çokgezen]),
  ("2001–2005", [*BA in Economics*, Istanbul Kültür University — ranked first in class; full scholarship]),
  ("2002–2005", [*BSc in Mathematics and Computer Science* (double major), Istanbul Kültür University — ranked first in class]),
)

// ---------------- Research interests ----------------
#section[Research Interests]
Applied panel and time-series econometrics · Energy and environmental economics (ecological footprint, CO₂ emissions, energy poverty) · Income distribution, inequality and poverty · Econophysics and complexity economics · Efficiency and productivity analysis (DEA, Malmquist indices) · Banking · Labor markets and gender

// ---------------- Fellowships ----------------
#section[Fellowships, Grants and Projects]
#entries(
  ("2015–2016", [TÜBİTAK International Postdoctoral Research Fellowship (2219), The New School for Social Research]),
  ("2015–2016", [Researcher, _Statistical equilibrium analysis of the labor market in Turkey and the effects of social differentials on the distribution of employment outcomes_, TÜBİTAK project]),
  ("2009–2010", [Erasmus Scholarship, European Union (University of Kiel)]),
  ("2007–2011", [TÜBİTAK Doctoral Scholarship]),
)

// ---------------- Publications ----------------
#section[Publications]
#sub[Journal articles]
#pubs(
  [#me & Beken, H. G. (forthcoming). Energy poverty in the CEE11 countries: A two-way fixed-effects analysis with a Türkiye extension. _Sosyoekonomi_.],
  [#me & Beken, H. G. (2026). Determinants of ecological footprint in Türkiye: The roles of renewable energy and human capital (1990–2023). _Anadolu Üniversitesi İktisadi ve İdari Bilimler Fakültesi Dergisi_, 27(3), 1554–1573. #link("https://doi.org/10.53443/anadoluibfd.1913222")[doi:10.53443/anadoluibfd.1913222]],
  [#me & Çalışkan, M. M. T. (2026). Türkiye'de sermaye yeterliliği ve banka kârlılığı: Sistem GMM bulguları. _Business and Economics Research Journal_, 17(3), 447–461. #link("https://doi.org/10.20409/berj.2026.506")[doi:10.20409/berj.2026.506]],
  [#me, Kevser, M. & Bingöl, U. (2026). Socio-economic determinants of CO₂ emissions: Evidence from ARDL panel data analysis in BRICS-T countries. _Ekonomski vjesnik_, 39(1), 65–79. #link("https://doi.org/10.51680/ev.39.1.5")[doi:10.51680/ev.39.1.5]],
  [Beken, H. G. & #me (2026). Fertility, family structure, and female labor force participation: Evidence from Southern Europe and Türkiye. _Journal of Population Research_, 43, 11. #link("https://doi.org/10.1007/s12546-026-09419-z")[doi:10.1007/s12546-026-09419-z]],
  [#me & Cohen, B. (2025). Income inequality and water quality in the U.S.: An empirical analysis of economic disparities and environmental outcomes. _Atlantic Economic Journal_, 53(3), 197–212. #link("https://doi.org/10.1007/s11293-025-09827-1")[doi:10.1007/s11293-025-09827-1]],
  [Kevser, M., #me, Bingöl, U., İnce Yenilmez, M. & Darıcı, B. (2025). How much do financial indicators contribute to resource consumption and environmental sustainability in China? _Nişantaşı Üniversitesi Sosyal Bilimler Dergisi_, 13(1), 175–187. #link("https://doi.org/10.52122/nisantasisbd.1622160")[doi:10.52122/nisantasisbd.1622160]],
  [#me & Ertekin, M. N. (2023). Exploring the relationship between energy sources, CO₂ emissions and sustainable development in Türkiye. _The Journal of International Scientific Researches_, 8(3), 323–332. #link("https://doi.org/10.23834/isrjournal.1312250")[doi:10.23834/isrjournal.1312250]],
  [#me & Şahin, S. (2020). The level of competition in the banking sector and economic growth: An empirical analysis of the Turkish case. _Uygulamalı Ekonomi ve Sosyal Bilimler Dergisi_, 2(2), 56–62. #link("https://doi.org/10.11611/jeess.786091")[doi:10.11611/jeess.786091]],
  [Çalışkan, M. M. T. & #me (2020). The determinants of banking sector profitability in Turkey. _Business and Economics Research Journal_, 11(1), 161–167. #link("https://doi.org/10.20409/berj.2020.242")[doi:10.20409/berj.2020.242]],
  [Çiçek, C. & #me (2019). Türkiye'deki bölgelerin elektrik tüketim etkinliklerinin veri zarflama analizi ile değerlendirilmesi. _Akıllı Ulaşım Sistemleri ve Uygulamaları Dergisi_, 2(2), 27–48.],
  [Eser, R. & #me (2017). Mekânsal iktisat ve mekânsal kompleksite üzerine bir değerlendirme. _Yıldız Social Science Review_, 3(2), 137–156.],
  [#me (2016). İşgücü piyasasında istatistiksel denge analizi. _Yönetim ve Ekonomi Araştırmaları Dergisi_, 14(2), 214–231. #link("https://doi.org/10.11611/JMER866")[doi:10.11611/JMER866]],
  [#me & Çırpıcı, Y. A. (2016). A survey of agent based approach of complex networks. _Ekonomik Yaklaşım_, 27(98), 1–28. #link("https://doi.org/10.5455/ey.35900")[doi:10.5455/ey.35900]],
  [#me & Eren, E. (2015). İktisat-fizik ilişkisine tarihsel bakış. _Ekonomi-tek_, 4(2), 25–60.],
  [#me (2013). Malmquist indices of productivity change in Turkish banking sector for the period between 2002–2011. _Sosyal Siyaset Konferansları Dergisi_, 75–86.],
  [#me & Eren, E. (2012). Türkiye ve Almanya'nın kişisel gelir dağılımına ekonofizik yaklaşım. _Marmara Üniversitesi İ.İ.B. Dergisi_, 33(2), 19–46.],
  [Eser, R. & #me (2009). İktisat ve fizik ilişkisinden ekonofizik kavramına. _İktisat, İşletme ve Finans_, 24(284), 46–76.],
)

#sub[Books]
#pubs(
  [#me & Beken, H. G. (2023). _Income Distribution and Energy Poverty: A General Overview_. London: IJOPEC Publication. ISBN 978-1-913809-41-6.],
)

#sub[Edited volumes]
#pubs(
  [#me (Ed.) (2020). _Dynamic Optics in Economics: Quantitative, Experimental and Econometric Analyses_. Berlin: Peter Lang. ISBN 978-3-631-83191-5.],
  [#me (Ed.) (2019). _Smaller World, Bigger Issues: Growth, Unemployment, Inequality, and Poverty_. Berlin: Peter Lang. ISBN 978-3-631-80205-2.],
  [Alçın, S., #me, Girgin, D. D. & Bozkurt Çakır, N. (Eds.) (2014). _Bir Ömür Boyu İktisat: Prof. Dr. Ali Özgüven'e Armağan_. Istanbul Kültür University.],
)

#sub[Book chapters]
#pubs(
  [#me (2025). Yapay zekâ, ekonomik eşitsizlik ve karmaşık sistemler: Ekonofizik perspektifi. In Ö. İskenderoğlu (Ed.), _Makro İktisat Alanında Uluslararası Derleme, Araştırma ve Çalışmalar_. Serüven.],
  [#me (2024). Göçün gelir eşitsizliği üzerindeki çok boyutlu etkileri. In İ. Yıldız & S. Batal (Eds.), _Sosyal ve Beşerî Bilimlerde Uluslararası Araştırma ve Değerlendirmeler_. Serüven.],
  [#me & Çalışkan, M. M. T. (2024). Sürdürülebilir bankacılık: Kârlılık ve çevresel sorumluluk arasındaki ilişki. In G. İşseveroğlu & S. Batal (Eds.), _İktisadi ve İdari Bilimler Alanında Uluslararası Araştırma ve Değerlendirmeler_. Serüven.],
  [Kalp, C. & #me (2024). Yerel yönetim kurumlarından halkın beklentileri: Manyas Belediyesi örneği. In C. Kalp (Ed.), _Çok Disiplinli Manyas Araştırmaları III_. Ekin.],
  [Beken, H. G. & #me (2023). Türkiye'de enerji yoksulluğu ve ekonomik büyüme ile ilişkisi: Eş bütünleşme analizi. In M. Zuhal (Ed.), _Yerelden Küresele Farklı Boyutlarıyla Enerji Ekonomisi_. Ekin.],
  [#me & Beken, H. G. (2023). Türkiye'de işgücü dinamiklerinin dönüşümünde kadının değişen rolü. In S. Korkmaz, E. İpek & H. Güvenoğlu (Eds.), _Türkiye'nin Ekonomik Sorunları ve Çözüm Önerileri_. Gazi Kitabevi.],
  [Eser, R. & #me (2021). Türkiye'de ve seçili ülkelerde gelir eşitsizliği ve enerji kullanımına etkileri: Kompleksite yaklaşımı. In S. Alçın et al. (Eds.), _Gelecekte Ekonomi_. Istanbul Kültür University.],
  [#me & Eser, R. (2021). İktisat literatüründe ekonofizik yaklaşım. In C. C. Aktan (Ed.), _İktisat ve Doğa Bilimleri_. Astana.],
  [#me & Çalışkan, M. M. T. (2020). Efficiency analysis of the banking sector in Eastern European countries and a comparison with Turkey. In M. Mercier, H. Şimşek & İ. Şiriner (Eds.), _Contemporary Issues in Economics & Business_ (Global Studies Vol. 7). IJOPEC.],
  [#me & Eser, R. (2020). Income inequality in Turkey: A fractal point of view. In H. Kırer Silva Lecuna (Ed.), _Dynamic Optics in Economics_. Peter Lang.],
  [#me & Eser, R. (2019). Energy consumption, carbon emissions and income inequality in Turkey. In H. Kırer Silva Lecuna (Ed.), _Smaller World, Bigger Issues_. Peter Lang.],
  [#me & Çalışkan, M. M. T. (2019). The efficiency and profitability of the Turkish banking sector. In Ç. Başarır (Ed.), _Current Issues in Finance, Economy and Politics_ (pp. 105–118). Peter Lang.],
  [Eren, E. & #me (2017). Eski fizik – eski iktisat ve yeni fizik – yeni iktisat. In Ç. Boz, K. Öğüt & A. D. Bozkurt (Eds.), _İktisat ve Diğer Bilimler_. İletişim.],
  [#me (2017). Ekonofizik. In E. Eren & S. Şahin (Eds.), _Kompleksite ve İktisat_. Efil.],
  [Şahin, S., Sunal, S., Öğüt, K. İ., Çırpıcı, Y. A., #me & Eser, R. (2017). Kompleksite olgusu ve kompleksite teorisinin gelişimi. In E. Eren & S. Şahin (Eds.), _Kompleksite ve İktisat_ (pp. 1–44). Efil.],
  [Güner, B. & #me (2014). Rasyonalite kavramı ve rasyonaliteden sapmaların ekonomi üzerine etkileri. In S. Alçın et al. (Eds.), _Bir Ömür Boyu İktisat_. Istanbul Kültür University.],
  [Eren, E., Eser, R. & #me (2011). Kompleksite iktisadı ve ekonofizik. In M. Kaynak & A. Şahinöz (Eds.), _Darwin ve Evrimsel İktisat Sempozyumu_ (pp. 127–140). Hacettepe University.],
)

#sub[Theses]
#pubs(
  [#me (2011). _Türkiye ve Almanya'nın kişisel gelir dağılımına ekonofizik yaklaşım_ [An econophysics approach to the personal income distribution in Turkey and Germany]. PhD dissertation, Yıldız Technical University.],
  [#me (2007). _Veri zarflama analizi ve sigorta sektörü üzerine bir uygulama_ [Data envelopment analysis and an application to the insurance sector]. MA thesis, Marmara University.],
)

// ---------------- Conferences ----------------
#section[Conference Presentations]
#{
  set text(size: 9pt)
  pubs(
    [Cohen, B., #me & Beken, H. G. (2026). Balancing public health and environmental sustainability: The roles of biocapacity and renewable energy in G20 economies. _ICOAEF XVI_.],
    [Waffiya, D. & #me (2025). The circular transitions and green employment in ASEAN economies: Insights from a decade of change (2000–2023). _ICOAEF XIV_, Madrid.],
    [Bingöl, U., Kevser, M. & #me (2025). Energy, water and food nexus: Evidence from Türkiye. _ICOAEF XIII_, Thessaloniki.],
    [#me, Kevser, M. & Bingöl, U. (2024). Sustainable development in BRICS-T countries: The dual role of education and human development in CO₂ emissions. _ICOAEF XII_.],
    [Kevser, M., #me & Bingöl, U. (2024). Assessing uncertainty and fear corridor: An econometric approach to the nexus among FDI, trade openness, and economic growth in USA. _ICOAEF XI_, Greece.],
    [#me, Kevser, M. & Bingöl, U. (2024). Clean environment and sustainability dilemma in the quadrant of financial development, economic growth, energy consumption and population density. _ICOAEF XI_, Greece.],
    [Cohen, B. & #me (2024). Water quality, urbanization, and economic growth: Empirical evidence from the United States. _11th International Conference on Energy and Environmental Research_, Coimbra (poster).],
    [Silva Lecuna, E. E., Bingöl, U. & #me (2020). An analysis of the Venezuelan economy and a brief comparison with Turkey from a macroeconomic perspective. _eICEESS'20_.],
    [#me & Eser, R. (2020). The nature of firm size distribution in Turkey. _ICEESS'20_.],
    [Aydın, B. & #me (2019). Efficiency analysis in the healthcare sector: The case of Marmara region. _ICEESS'19_.],
    [Çalışkan, M. M. T. & #me (2019). The determinants of banking sector profitability in Turkey. _ICEESS'19_ and _ICOAEF'19_.],
    [Çiçek, C. & #me (2019). Türkiye'deki bölgelerin elektrik tüketim etkinliklerinin veri zarflama analizi ile değerlendirilmesi. _ICEESS'19_.],
    [Aydın, B. & #me (2019). Gelişen ve gelişmekte olan ülkelerde sağlık iktisadının önemi üzerine literatür taraması. _ICOAEF VI_.],
    [#me & Şahin, S. (2019). The level of competition in the banking sector and economic growth: An empirical analysis of the Turkish case. _ICOAEF'19_.],
    [Çalışkan, M. M. T. & #me (2018). The efficiency analysis of the banking sector in Eastern European countries and a comparison with Turkey. _ICOAEF'18_.],
    [#me & Kızılgöl, Ö. (2018). The effect of human capital on human development index in Turkey: An empirical analysis. _ICOAEF IV_.],
    [Shaikh, A. & #me (2018). Distribution of labor income in Turkey: Gender, urbanization and geographical region differences. _ICEESS'18_.],
    [Çavdar, S. & #me (2018). İktisat biliminde istatistiksel denge yaklaşımı üzerine bir literatür çalışması. _ICEESS'18_.],
    [#me & Şahin, S. (2016). The eigenvalue moduli frequency distribution of input-output matrices. _AICSS 2016_.],
    [Çırpıcı, Y. A. & #me (2015). An agent based complex network approach to extra-EU international trade. _1st AICSS_.],
    [#me & Eren, E. (2014). Modelling two class structure of personal income distribution in Turkey: Econophysics approach. _Turkish Economic Association 4th International Conference on Economics_.],
    [Çokgezen, M. & #me (2014). Türk iktisatçılarının ortak yazarlık karakteristikleri ve trendler. _Turkish Economic Association 4th International Conference on Economics_.],
    [#me, Çırpıcı, Y. A. & Eren, E. (2013). Complex networks analysis of European international trade: An agent based model. _EY International Congress on Economics I_.],
    [#me, Çırpıcı, Y. A. & Eren, E. (2013). Agent based modelling in complex networks: A literature survey. _EconAnadolu 2013_.],
    [Eser, R. & #me (2013). Yatırım fonlarının büyüklük dağılımları üzerine ampirik çalışma. _EconAnadolu 2013_.],
    [Şeniğne, B. & #me (2012). Deviations from homo economicus and its impacts on the economy. _ICAPE Third Triennial Research Conference_.],
    [Donduran, M., #me & Eser, R. (2012). 1980 sonrası Türkiye ekonomisinde firma büyümesi. _ICE-TEA 2012_.],
    [#me, Şeniğne, B. & Atılga, Ö. (2012). The efficiency of the Turkish banking system: An application of Malmquist indices for 2001–2011. _13th International Conference on Econometrics, Operations Research and Statistics_.],
    [#me & Şeniğne, B. (2012). Evaluating the efficiency of the insurance sector in Turkey with Malmquist indices, 2002–2010. _FIBAC 2012_.],
    [#me & Eren, E. (2011). A new approach to the personal income distribution in Turkey: Econophysics. _2nd International Conference in Economics_.],
    [#me, Eser, R. & Eren, E. (2011). The firm size distribution in Turkey's top 1000. _2nd International Conference in Economics_; _International Conference on Econophysics_.],
    [Yavuz Tiftikçigil, B., #me & Güner, B. (2011). Regional development agencies in Turkey. _Humboldt Kolleg_; _EBES 2010_.],
    [#me, Güner, B. & Yavuz Tiftikçigil, B. (2011). The measurement of efficiency in the Turkish financial sector using data envelopment analysis for 2009. _12th International Econometrics, Operations Research and Statistics Symposium_.],
    [#me & Eren, E. (2010). An econophysics approach to the personal income distribution in Turkey. _ICE-TEA 2010_.],
    [#me & Güner, B. (2010). Bankacılık ve sigorta sektörlerinin etkinliğinin veri zarflama analizi ile ölçümü (2008). _METU Muhan Soysal Business Conference_.],
    [Güner, B., #me & Yavuz Tiftikçigil, B. (2009). The effects of the 2008 global crisis on Turkey's and Germany's trade. _Beitrittsprozess der Türkei zur EU_.],
    [#me (2008). 2006 yılında hayat dışı alanda faaliyet gösteren sigorta şirketlerinin etkinliklerinin veri zarflama analizi ile ölçümü. _IX. Ekonometri ve İstatistik Sempozyumu_.],
    [#me (2007). İktisat biliminde matematiğin varlık ve önemi. _Mantık, Matematik ve Felsefe Sempozyumu_.],
  )
}

// ---------------- Teaching ----------------
#section[Teaching]
#entries(
  ("Bandırma Onyedi Eylül Univ.", [_In English:_ Introduction to Economics I–II, Microeconomics I–II, Mathematical Economics I–II, Econometrics I–II, Income Distribution and Poverty (undergraduate); Time Series Analysis, Research Methods in Social Sciences and Publishing Ethics (graduate)]),
  ("St. John's Univ.", [Principles of Economics I–II]),
  ("Henry George School", [Microeconomics for Political Economy]),
  ("Balıkesir Univ.", [_In Turkish:_ Mathematics I–II, Advanced Mathematics I–II, Mathematical Economics, Operations Research I–II, Network Economics, Economic Modeling, Economic Policy, International Finance]),
  ("Istanbul Kültür Univ.", [Mathematics for Economists, Introduction to Economics, Econometrics, Microeconomics, Macroeconomics (instructor and teaching assistant)]),
)
#sub[Visiting teaching]
#entries(
  ("2025", [University of Foggia, Italy]),
  ("2018", [Bydgoszcz University of Science and Technology, Poland]),
  ("2014", [VŠB – Technical University of Ostrava, Czech Republic]),
)

// ---------------- Supervision ----------------
#section[Supervision — Master's Theses]
#{
  set text(size: 9.5pt)
  pubs(
    [Waffiya, D. (2026). The impact of circular economy strategies on employment: Evidence from selected ASEAN countries.],
    [Rahmayudha, A. S. (2025). The effect of foreign debt, investment, and commodity exports on Indonesia's GDP in the era of president Jokowi Dodo.],
    [Kone, B. (2025). Para arzının temel ekonomik göstergeler ile ilişkisi: Türkiye örneği.],
    [Barry, O. K. (2025). Relationship between gross domestic product, foreign direct investment and net migration: An empirical analysis of Guinea.],
    [Cengiz, B. (2024). Seçili makroekonomik değişkenlerin BİST 100 endeksi üzerindeki etkisi.],
    [Ertekin, M. N. (2023). Yenilenebilir ve yenilenemeyen enerji tüketimi, CO₂ salımı ve sürdürülebilir kalkınma ilişkisi: Türkiye örneği.],
    [Khattarou, A. S. (2023). The relationship between trade openness, FDI, and economic growth: An empirical analysis of Morocco.],
    [Aydın, B. (2022). Sağlık işletmelerinde etkinlik analizi: Marmara bölgesi örneği.],
    [Çavdar, S. (2021). Türkiye'de kadın işgücünü etkileyen bölgesel farklılıklar: Ampirik çalışma.],
  )
}

// ---------------- Service ----------------
#section[Academic Service]
#sub[Administrative]
#entries(
  ("2025–present", [Deputy Director, Graduate School, Bandırma Onyedi Eylül University]),
  ("2023–present", [Erasmus Coordinator, Department of Economics and Graduate School]),
  ("2018–2022", [Deputy Head, Department of Econometrics]),
  ("2013–2021", [Erasmus Coordinator, Department of Econometrics; Farabi and Mevlana Coordinator (2013–2015)]),
)
#sub[Editorial]
#entries(
  ("2025–present", [Editor, _Bandırma Onyedi Eylül Üniversitesi Sosyal Bilimler Araştırmaları Dergisi_]),
  ("2017–2020", [Editor, _Yönetim ve Ekonomi Araştırmaları Dergisi_ (Journal of Management and Economics Research, TR Dizin)]),
)
#sub[Referee for]
_Bulletin of Economic Theory and Analysis_ · _The Journal of International Scientific Researches_ · _Global Journal of Economics and Business Studies_ · _Yıldız Social Science Review_ · _Fiscaoeconomia_ · _Environmental Research and Technology_

#sub[Conference organization]
#entries(
  ("2010", [Organizing Committee, Annual Conference of the Verein für Socialpolitik, Kiel, Germany]),
  ("2008–2010", [Organizing Committee, Logic, Mathematics and Philosophy National Symposia VI–VII, İzmir]),
  ("2006–2008", [Organization of six panels on the Turkish economy, Istanbul]),
)

// ---------------- Memberships ----------------
#section[Memberships]
#entries(
  ("2026–", [COST Action CA24163 – CROSS-CASCADE: Modeling cross-sectoral cascading climate impacts on Europe]),
  ("2012–", [Turkish Economic Association]),
)

// ---------------- Training ----------------
#section[Training]
#entries(
  ("2020", [Machine Learning, İMO2020, Mimar Sinan Fine Arts University, Istanbul]),
  ("2014", [Evolutionary Economics (G. M. Hodgson), INET Young Scholars Initiative Workshop, Antalya]),
  ("2012", [ARCH/GARCH Modeling and Cointegration with EViews; Financial Time Series Analysis, Bahçeşehir University]),
  ("2012", [Barcelona Tutorials in Efficiency and Productivity: Topics in DEA, Kadir Has University]),
  ("2008", [Econometrics with EViews; GAUSS I, Summer Economy Seminars, Pamukkale University]),
)

// ---------------- Skills ----------------
#section[Languages and Skills]
#entries(
  ("Languages", [Turkish (native), English (advanced), Spanish (upper intermediate), German (elementary)]),
  ("Software", [R, Python, EViews, Stata, LaTeX, MS Office]),
)

#v(1em)
#align(right, text(size: 8pt, fill: muted)[Last updated: #updated])
