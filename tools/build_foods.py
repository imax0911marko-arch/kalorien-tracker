"""Baut data/foods.json aus den kompakten JSON-Dateien des Projekts Purrtion
(https://github.com/Congamer69/Purrtion, Ordner Purrtion/Resources):
bls.json (BLS 4.0), swiss.json (nur fertige Gerichte), restaurants.json.

Aufruf: python3 tools/build_foods.py <Ordner mit den drei Dateien>
Zeile: [id, Name, kcal, Eiweiß, KH, Fett, Zucker, ges. Fett, Ballaststoffe, Salz, Quelle, Portion, Einheit]
"""
import json
import re
import sys
from pathlib import Path

src = Path(sys.argv[1])
KEYS = ["kcal", "protein", "carbs", "fat", "sugar", "saturatedFat", "fiber", "salt"]
out = []


def load(name):
    return json.loads((src / name).read_text(encoding="utf-8"))


def values(keys, vals):
    got = dict(zip(keys, vals))
    r = [None if got.get(k) is None else round(got[k], 0 if k == "kcal" else 2 if k == "salt" else 1) for k in KEYS]
    return [int(x) if x is not None and x == int(x) else x for x in r]


def add(id_, name, vals, source, portion=None, unit=None):
    if vals[0] is None:
        return
    row = [id_, name, *vals, source]
    if portion:
        row += [portion, unit or "g"]
    elif unit == "ml":
        row += [None, "ml"]
    out.append(row)


bls = load("bls.json")
dry = re.compile(r"pulver|trocken|getrocknet|roh|bohne|instant|blätter|konzentrat|sirup", re.I)
for code, name, vals in bls["foods"]:
    drink = code[0] in "NP" and not dry.search(name)
    add(code, name, values(bls["keys"], vals), 0, unit="ml" if drink else None)

swiss = load("swiss.json")
for code, name, vals, cat, _ in swiss["foods"]:
    if cat.startswith("Gerichte"):
        add(code, re.sub(r", zubereitet", "", name), values(swiss["keys"], vals), 1)

rest = load("restaurants.json")
for code, chain, name, _, portion, unit, vals in rest["foods"]:
    label = re.sub(r"[®™]", "", name).strip() + " (" + rest["chains"][chain]["name"] + ")"
    add(code, label, values(rest["keys"], vals), 2, portion, unit)

target = Path(__file__).resolve().parent.parent / "data" / "foods.json"
target.write_text("[\n" + ",\n".join(json.dumps(r, ensure_ascii=False, separators=(",", ":")) for r in out) + "\n]\n", encoding="utf-8")
print(len(out), "Lebensmittel,", target.stat().st_size // 1024, "KB")
