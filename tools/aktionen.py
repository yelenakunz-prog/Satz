"""Holt die aktuellen Supermarkt-Aktionen von aktionis.ch und schreibt aktionen.json.
Läuft per GitHub Action einmal am Tag. Nur Lebensmittel und Getränke werden behalten."""
import json, re, sys, time, html, urllib.request, datetime, os

VENDORS = {"migros": "Migros", "coop": "Coop", "denner": "Denner", "lidl": "Lidl", "aldi": "Aldi", "volg": "Volg", "spar": "Spar"}
UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1"
DEBUG = os.environ.get("AKT_DEBUG") == "1"

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "de-CH,de;q=0.9"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", "replace")

def text(s):
    s = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", s, flags=re.S | re.I)
    s = re.sub(r"<br\s*/?>|</(p|div|li|h\d|span)>", "\n", s, flags=re.I)
    s = re.sub(r"<[^>]+>", " ", s)
    s = html.unescape(s)
    return "\n".join(l.strip() for l in re.sub(r"[ \t\xa0]+", " ", s).split("\n") if l.strip())

def parse(page, vendor):
    out, seen = [], set()
    idx = [m.start() for m in re.finditer(r'<a[^>]+href="(?:https://www\.aktionis\.ch)?/deals/[^"#?]+"', page)]
    for i, st in enumerate(idx):
        en = idx[i + 1] if i + 1 < len(idx) else min(len(page), st + 6000)
        blk = page[st:en]
        slug = re.search(r'/deals/([^"#?]+)"', blk).group(1)
        if slug in seen:
            continue
        seen.add(slug)
        t = text(blk)
        title = None
        for pat in (r'title="([^"]{4,120})"', r'alt="([^"]{4,120})"'):
            m = re.search(pat, blk)
            if m:
                title = html.unescape(m.group(1)).strip()
                break
        if not title:
            title = re.sub(r"-\d+$", "", slug).replace("-", " ").strip().capitalize()
        pct = re.search(r"(\d{1,2})\s*%", t)
        price = re.search(r"(\d+\.\d{2})", t)
        val = re.search(r"(\d{1,2}\.\d{1,2}\.(?:\d{4})?)\s*(?:bis|-)\s*(\d{1,2}\.\d{1,2}\.\d{4})", t)
        out.append({"n": title[:80], "st": vendor, "pct": int(pct.group(1)) if pct else None,
                    "pr": price.group(1) if price else None, "bis": val.group(2) if val else None, "slug": slug})
    return out

NONFOOD = re.compile(r"waschmittel|waschpulver|feuerzeug|kapsel ?maschine|kaffeemaschine|pfanne|socken|shirt|jacke|hose|schuh|spielzeug|lego|batterie|staubsauger|toilettenpapier|\bwc\b|zahnpasta|zahnbürste|shampoo|duschgel|deo|windel|tampon|pflanze|blumen|kerze|werkzeug|bohrer|handtuch|bettwäsche|kabel|lampe|katzen|hunde|tierfutter|reinig|spülmittel|geschirrtabs|parfum|creme|rasier|velo|sonnenbrille|kopfhörer|smartphone|bürste|feuerwerk|haushaltpapier|taschentücher|weichspüler|stabfeuerzeug|grillkohle|schneeschaufel|adventskalender deko", re.I)

def main():
    res, dbg, log = [], {}, []
    for key, name in VENDORS.items():
        for p in range(1, 7):
            url = f"https://www.aktionis.ch/vendors/{key}" + (f"/{p}" if p > 1 else "")
            try:
                page = get(url)
            except Exception as e:
                log.append(f"{name} {p} Fehler {e}")
                break
            if DEBUG and p == 1 and key in ("migros", "denner"):
                dbg[key] = page[:250000]
            got = parse(page, name)
            log.append(f"{name} {p} {len(got)}")
            if not got:
                break
            new = [d for d in got if (d["st"], d["slug"]) not in {(x["st"], x["slug"]) for x in res}]
            res += new
            if not new:
                break
            time.sleep(1.5)
    print("\n".join(log))
    today = datetime.date.today()
    def end(d):
        try:
            dd, mm, yy = d["bis"].split(".")
            return datetime.date(int(yy), int(mm), int(dd))
        except Exception:
            return None
    deals = []
    for d in res:
        if NONFOOD.search(d["n"] + " " + d["slug"]):
            continue
        e = end(d)
        if e and e < today:
            continue
        d["bis"] = e.isoformat() if e else ""
        deals.append(d)
    deals.sort(key=lambda d: (d["st"], d["n"]))
    json.dump({"at": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%MZ"), "src": "aktionis.ch", "log": log, "deals": deals},
              open("aktionen.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    if DEBUG:
        os.makedirs("tools/debug", exist_ok=True)
        for k, v in dbg.items():
            open(f"tools/debug/{k}.html", "w", encoding="utf-8").write(v)
    print("Total", len(res), "Lebensmittel", len(deals))

if __name__ == "__main__":
    main()
