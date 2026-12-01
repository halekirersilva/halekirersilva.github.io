"""Download the indicators shown on the Data page from the World Bank WDI API.

Official sources only: Eurostat (greenhouse gas emissions of Türkiye from its national inventory submitted
to the UNFCCC, compiled by TÜİK) and World Bank World Development Indicators (SDG 7, ILO and household-survey data). Values are stored exactly as published.

Run from the site folder, then render:
    python3 data/update_indicators.py
    ~/Applications/quarto/bin/quarto render
"""
import json
import pathlib
import subprocess
from datetime import date

AREAS = {"TUR": "Türkiye", "EUU": "European Union", "OED": "OECD members", "WLD": "World",
         "BRA": "Brazil", "MEX": "Mexico", "ARG": "Argentina (urban)"}
WDI_AREAS = ["TUR", "EUU", "OED", "WLD"]
INDICATORS = [
    # (WDI code, short title, unit label, areas, original source as credited by WDI)
    # Licence rule: only series whose licence explicitly allows reuse in charts (CC BY 4.0 or CC BY-NC).
    # Excluded on purpose: EN.GHG.CO2.* (IEA-EDGAR CO2 is CC BY-NC-ND 4.0) and EG.FEC.RNEW.ZS (IEA data explorer,
    # excluded from CC BY 4.0 by www.iea.org/terms). Checked 2026-11-30.
    ("EG.EGY.PRIM.PP.KD", "Energy intensity of the economy", "MJ per $2021 PPP of GDP", WDI_AREAS,
     "Tracking SDG 7: The Energy Progress Report (IEA, IRENA, UN, World Bank, WHO), CC BY-NC 3.0 IGO"),
    ("SL.TLF.CACT.FE.ZS", "Female labor force participation", "% of women ages 15+", WDI_AREAS,
     "ILO modelled estimates database, ILOSTAT (ilostat.ilo.org/data), CC BY 4.0"),
]
API = "https://api.worldbank.org/v2"
PIP = "https://api.worldbank.org/pip/v1"
# Inequality comes from the World Bank Poverty and Inequality Platform (PIP), CC BY 4.0, survey by survey.
# Peers (objective rule): upper-middle-income G20 economies that measure inequality with income surveys:
# Brazil, Mexico, Argentina. Türkiye's income survey (TÜİK SILC) starts in 2017; its consumption series
# (TÜİK HBS) is shown separately because income- and consumption-based measures are not comparable.
PEERS = ["TUR", "BRA", "MEX", "ARG"]
PIP_CREDIT = "national household surveys compiled by the World Bank Poverty and Inequality Platform (pip.worldbank.org), CC BY 4.0"
EUROSTAT = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/sdg_13_10"
# Eurostat sdg_13_10 (DOI 10.2908/SDG_13_10): Türkiye only (no EU aggregate is published in this dataset).
# Licence: Eurostat re-use policy (commercial and non-commercial re-use with source acknowledged; Türkiye is an EU
# candidate country, so no non-commercial restriction applies); underlying EEA material is CC BY 4.0. Checked 2026-11-30.
EUROSTAT_SERIES = [
    # (unit code, short title, unit label)
    ("T_HAB", "Greenhouse gas emissions per capita", "t CO₂ equivalent per person, excluding LULUCF"),
    ("MTCO2E", "Total greenhouse gas emissions", "Million t CO₂ equivalent, excluding LULUCF"),
]
HERE = pathlib.Path(__file__).parent  # writes indicators.js (read by the page, works offline too) and indicators.csv (download)


PIP_TR = ("ulusal hane halkı anketleri; derleyen: Dünya Bankası Yoksulluk ve Eşitsizlik Platformu (pip.worldbank.org), "
          "CC BY 4.0")
EUROSTAT_TR = ("TÜİK tarafından hazırlanan ve UNFCCC'ye sunulan Türkiye ulusal sera gazı envanteri; "
               "derleyen: Avrupa Çevre Ajansı")
TR = {  # code -> Turkish title, unit, original-source note, publisher, dataset
    "sdg_13_10, T_HAB": dict(title_tr="Kişi başı sera gazı emisyonu", unit_tr="kişi başı ton CO₂ eşdeğeri, AKAKDO hariç",
                             source_tr=EUROSTAT_TR, publisher_tr="Eurostat",
                             dataset_tr="Net sera gazı emisyonları (DOI 10.2908/SDG_13_10)"),
    "sdg_13_10, MTCO2E": dict(title_tr="Toplam sera gazı emisyonu", unit_tr="milyon ton CO₂ eşdeğeri, AKAKDO hariç",
                              source_tr=EUROSTAT_TR, publisher_tr="Eurostat",
                              dataset_tr="Net sera gazı emisyonları (DOI 10.2908/SDG_13_10)"),
    "PIP gini, income surveys": dict(
        title_tr="Gini endeksi, gelire dayalı", unit_tr="0 = tam eşitlik, 100 = tam eşitsizlik",
        source_tr=PIP_TR + ". Karşılaştırma ülkeleri: eşitsizliği gelir anketiyle ölçen üst-orta gelirli G20 ülkeleri. "
                  "Türkiye: TÜİK Gelir ve Yaşam Koşulları Araştırması, 2017'den itibaren. Arjantin: yalnızca kentsel nüfus. "
                  "Çizgideki kesintiler anket karşılaştırılabilirliğindeki değişiklikleri gösterir",
        publisher_tr="Dünya Bankası", dataset_tr="Yoksulluk ve Eşitsizlik Platformu"),
    "PIP top10, income surveys": dict(
        title_tr="En zengin %10'un gelir payı", unit_tr="toplam gelirin %'si",
        source_tr=PIP_TR + ". Karşılaştırma ülkeleri: eşitsizliği gelir anketiyle ölçen üst-orta gelirli G20 ülkeleri. "
                  "Türkiye: TÜİK Gelir ve Yaşam Koşulları Araştırması, 2017'den itibaren. Arjantin: yalnızca kentsel nüfus. "
                  "Çizgideki kesintiler anket karşılaştırılabilirliğindeki değişiklikleri gösterir",
        publisher_tr="Dünya Bankası", dataset_tr="Yoksulluk ve Eşitsizlik Platformu"),
    "PIP gini, consumption surveys": dict(
        title_tr="Gini endeksi, tüketime dayalı (Türkiye)", unit_tr="0 = tam eşitlik, 100 = tam eşitsizlik",
        source_tr=PIP_TR + ". TÜİK Hane Halkı Bütçe Anketi; yukarıdaki gelire dayalı Gini ile karşılaştırılamaz. "
                  "Çizgideki kesintiler anket karşılaştırılabilirliğindeki değişiklikleri gösterir",
        publisher_tr="Dünya Bankası", dataset_tr="Yoksulluk ve Eşitsizlik Platformu"),
    "EG.EGY.PRIM.PP.KD": dict(
        title_tr="Ekonominin enerji yoğunluğu", unit_tr="GSYH'nin 2021 SGP doları başına MJ",
        source_tr="SDG 7 İzleme: Enerji İlerleme Raporu (IEA, IRENA, BM, Dünya Bankası, DSÖ), CC BY-NC 3.0 IGO",
        publisher_tr="Dünya Bankası", dataset_tr="Dünya Kalkınma Göstergeleri"),
    "SL.TLF.CACT.FE.ZS": dict(
        title_tr="Kadınların işgücüne katılım oranı", unit_tr="15 yaş ve üzeri kadınların %'si",
        source_tr="ILO modellenmiş tahminler veri tabanı, ILOSTAT (ilostat.ilo.org/data), CC BY 4.0",
        publisher_tr="Dünya Bankası", dataset_tr="Dünya Kalkınma Göstergeleri"),
}


def get(url):
    # curl uses the macOS system certificate store (python.org Python lacks some CA chains)
    out = subprocess.run(["curl", "-sS", "--fail", "-m", "90", "-A", "academic-site-data-update", url],
                         check=True, capture_output=True)
    return json.loads(out.stdout)


def eurostat_series(unit):
    d = get(f"{EUROSTAT}?geo=TR&unit={unit}&src_crf=TOTX4_MEMO&lang=en")
    years = {v: k for k, v in d["dimension"]["time"]["category"]["index"].items()}
    return d.get("updated", "")[:10], sorted([int(years[int(i)]), v] for i, v in d["value"].items())


def pip_series():
    """Gini and top-10% share per country and welfare type; third element = PIP survey-comparability group
    (charts break the line where the group changes)."""
    rel = get(f"{PIP}/versions?format=json")[0]["release_version"]
    rows = get(f"{PIP}/pip?country={','.join(PEERS)}&year=all&fill_gaps=false&format=json")
    out = {}
    for r in sorted(rows, key=lambda r: r["reporting_year"]):
        key = (r["welfare_type"], r["country_code"])
        g = out.setdefault(key, {"gini": [], "top10": []})
        grp = r.get("survey_comparability")
        g["gini"].append([int(r["reporting_year"]), r["gini"] * 100, grp])
        g["top10"].append([int(r["reporting_year"]), r["decile10"] * 100, grp])
    return f"{rel[:4]}-{rel[4:6]}-{rel[6:]}", out


def main():
    result = {"fetched": date.today().isoformat(), "areas": AREAS, "indicators": []}
    for unit, title, label in EUROSTAT_SERIES:
        updated, pts = eurostat_series(unit)
        result["indicators"].append({
            "code": f"sdg_13_10, {unit}", "title": title, "unit": label,
            "name": f"Net greenhouse gas emissions excluding LULUCF ({label})",
            "publisher": "Eurostat", "dataset": "Net greenhouse gas emissions (DOI 10.2908/SDG_13_10)",
            "source": "national greenhouse gas inventory of Türkiye submitted to the UNFCCC, compiled by TÜİK; "
                      "data collection by the European Environment Agency",
            "wdi_updated": updated, "url": "https://doi.org/10.2908/SDG_13_10", "series": {"TUR": pts},
        })
        print(f"sdg_13_10 {unit}: TUR {pts[0][0]}–{pts[-1][0]}, latest {pts[-1][1]}")
    rel, pip = pip_series()
    pip_common = {"publisher": "World Bank", "dataset": "Poverty and Inequality Platform", "wdi_updated": rel,
                  "url": "https://pip.worldbank.org"}
    for key, title, unit in [("gini", "Gini index, income-based", "0 = full equality, 100 = full inequality"),
                             ("top10", "Income share of the richest 10%", "% of total income")]:
        result["indicators"].append({
            **pip_common, "code": f"PIP {key}, income surveys", "from": 2000, "title": title, "unit": unit, "name": title,
            "source": PIP_CREDIT + ". Peers: upper-middle-income G20 economies with income surveys. "
                      "Türkiye: TÜİK Income and Living Conditions Survey, from 2017. Argentina: urban population only. "
                      "Breaks in a line mark changes in survey comparability",
            "series": {c: pip[("income", c)][key] for c in PEERS if ("income", c) in pip},
        })
    result["indicators"].append({
        **pip_common, "code": "PIP gini, consumption surveys", "title": "Gini index, consumption-based (Türkiye)",
        "unit": "0 = full equality, 100 = full inequality",
        "name": "Gini index, consumption-based",
        "source": PIP_CREDIT + ". TÜİK Household Budget Survey; not comparable with the income-based Gini above. "
                  "Breaks in the line mark changes in survey comparability",
        "series": {"TUR": pip[("consumption", "TUR")]["gini"]},
    })
    for ind in result["indicators"][-3:]:
        print(ind["title"] + ": " + ", ".join(f"{a} {s[0][0]}–{s[-1][0]}" for a, s in ind["series"].items()))
    for code, title, unit, areas, source in INDICATORS:
        meta = get(f"{API}/indicator/{code}?format=json")[1][0]
        page = get(f"{API}/country/{';'.join(areas)}/indicator/{code}?format=json&per_page=2000&date=1990:2030")
        series = {}
        for row in page[1]:
            if row["value"] is not None:
                series.setdefault(row["countryiso3code"], []).append([int(row["date"]), row["value"]])  # as published, unrounded
        for v in series.values():
            v.sort()
        result["indicators"].append({
            "code": code,
            "title": title,
            "unit": unit,
            "name": meta["name"],
            "publisher": "World Bank", "dataset": "World Development Indicators",
            "source": source,
            "wdi_updated": page[0].get("lastupdated"),
            "url": f"https://data.worldbank.org/indicator/{code}",
            "series": {a: series[a] for a in areas if a in series},
        })
        print(f"{code}: " + ", ".join(f"{a} {s[0][0]}–{s[-1][0]}" for a, s in result["indicators"][-1]["series"].items()))
    for ind in result["indicators"]:  # Turkish labels for tr/data.qmd
        ind.update(TR[ind["code"]])
    (HERE / "indicators.js").write_text("window.WDI_DATA = " + json.dumps(result, ensure_ascii=False) + ";\n")
    rows = ["indicator_code,indicator,area_code,area,year,value"]
    for ind in result["indicators"]:
        for a, pts in ind["series"].items():
            rows += [f'"{ind["code"]}","{ind["name"]}",{a},"{AREAS[a]}",{p[0]},{p[1]}' for p in pts]
    (HERE / "indicators.csv").write_text("\n".join(rows) + "\n")
    print("wrote indicators.js and indicators.csv in", HERE)


if __name__ == "__main__":
    main()
