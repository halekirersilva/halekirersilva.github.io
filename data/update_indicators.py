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

AREAS = {"TUR": "Türkiye", "EUU": "European Union", "OED": "OECD members", "WLD": "World"}
INDICATORS = [
    # (WDI code, short title, unit label, areas, original source as credited by WDI)
    # Licence rule: only series whose licence explicitly allows reuse in charts (CC BY 4.0 or CC BY-NC).
    # Excluded on purpose: EN.GHG.CO2.* (IEA-EDGAR CO2 is CC BY-NC-ND 4.0) and EG.FEC.RNEW.ZS (IEA data explorer,
    # excluded from CC BY 4.0 by www.iea.org/terms). Checked 2026-11-30.
    ("EG.EGY.PRIM.PP.KD", "Energy intensity of the economy", "MJ per $2021 PPP of GDP", list(AREAS),
     "Tracking SDG 7: The Energy Progress Report (IEA, IRENA, UN, World Bank, WHO), CC BY-NC 3.0 IGO"),
    ("SL.TLF.CACT.FE.ZS", "Female labor force participation", "% of women ages 15+", list(AREAS),
     "ILO modelled estimates database, ILOSTAT (ilostat.ilo.org/data), CC BY 4.0"),
    ("SI.POV.GINI", "Gini index", "0 = full equality, 100 = full inequality", ["TUR"],
     "World Bank Poverty and Inequality Platform (pip.worldbank.org), from national household surveys, CC BY 4.0"),
    ("SI.DST.10TH.10", "Income share of the richest 10%", "% of total income", ["TUR"],
     "World Bank Poverty and Inequality Platform (pip.worldbank.org), from national household surveys, CC BY 4.0"),
]
API = "https://api.worldbank.org/v2"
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


def get(url):
    # curl uses the macOS system certificate store (python.org Python lacks some CA chains)
    out = subprocess.run(["curl", "-sS", "--fail", "-m", "90", "-A", "academic-site-data-update", url],
                         check=True, capture_output=True)
    return json.loads(out.stdout)


def eurostat_series(unit):
    d = get(f"{EUROSTAT}?geo=TR&unit={unit}&src_crf=TOTX4_MEMO&lang=en")
    years = {v: k for k, v in d["dimension"]["time"]["category"]["index"].items()}
    return d.get("updated", "")[:10], sorted([int(years[int(i)]), v] for i, v in d["value"].items())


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
    (HERE / "indicators.js").write_text("window.WDI_DATA = " + json.dumps(result, ensure_ascii=False) + ";\n")
    rows = ["indicator_code,indicator,area_code,area,year,value"]
    for ind in result["indicators"]:
        for a, pts in ind["series"].items():
            rows += [f'{ind["code"]},"{ind["name"]}",{a},"{AREAS[a]}",{y},{v}' for y, v in pts]
    (HERE / "indicators.csv").write_text("\n".join(rows) + "\n")
    print("wrote indicators.js and indicators.csv in", HERE)


if __name__ == "__main__":
    main()
