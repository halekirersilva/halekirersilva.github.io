"""Download the indicators shown on the Data page from the World Bank WDI API.

Official source only: World Bank World Development Indicators (which compiles UNFCCC/EDGAR,
IEA/IRENA/UN, ILO and national household-survey data). Values are stored exactly as published.

Run from the site folder, then render:
    python3 data/update_indicators.py
    ~/Applications/quarto/bin/quarto render
"""
import json
import pathlib
import urllib.request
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
HERE = pathlib.Path(__file__).parent  # writes indicators.js (read by the page, works offline too) and indicators.csv (download)


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "academic-site-data-update"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


def main():
    result = {"fetched": date.today().isoformat(), "areas": AREAS, "indicators": []}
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
