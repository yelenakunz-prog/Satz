"""Liest einmal am Tag die Preise von Supplement-Shops, die in die Schweiz liefern, und schreibt supps.json.
Welche Supplements jemand hat, weiss nur die App auf dem Handy. Hier landen nur öffentliche Shop-Preise."""
import json, re, html, time, datetime, urllib.request, urllib.error

SHOPS = [("MORE", "https://morenutrition.ch"), ("Unisupps", "https://www.unisupps.com/de-ch"), ("Fitgrade", "https://fitgrade.ch")]
UA = "SatzBot/1.0 (+https://github.com/yelenakunz-prog/Satz)"
SKIP = re.compile(r"shirt|hoodie|legging|socke|cap\b|beanie|hose|jacke|shaker|flasche|becher|tasche|gutschein|gift|probe|sample|versand|sticker|pants|shorts|sweat|\bbra\b|tank ?top|crop|nebbia|gürtel|handschuh|bandage|zughilfe|straps|leggings|oversize|jogger", re.I)

def get(url, again=False):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "de-CH,de;q=0.9", "Cookie": "localization=CH; cart_currency=CHF"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        # Bremst der Shop, einmal so lange warten, wie er verlangt, danach bis morgen aufhören
        if e.code != 429 or again:
            raise
        w = e.headers.get("Retry-After", "")
        time.sleep(min(180, int(w)) if w.isdigit() else 90)
        return get(url, True)

def num(v):
    try:
        return round(float(v), 2)
    except Exception:
        return None

def code(page):
    """Sucht im sichtbaren Text nach einem Rabatt auf alles und dem Code dazu."""
    t = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", page, flags=re.S | re.I)
    t = html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", t)))
    m = re.search(r"(\d{1,2})\s?%\s+(?:Rabatt\s+)?auf\s+alles", t, re.I)
    c = re.search(r"(?i:code):?\s*[\"„«]?([A-Z][A-Z0-9]{3,14})\b", t)
    if not m or not c or c.group(1) in ("CODE", "AKTIV", "EINGEBEN", "EINFÜGEN"):
        return None
    return {"pct": int(m.group(1)), "code": c.group(1)}

def main():
    today = datetime.date.today().isoformat()
    try:
        old = json.load(open("supps.json", encoding="utf-8"))
    except Exception:
        old = {"shops": []}
    before = {(s["st"], i["u"]): i for s in old.get("shops", []) for i in s.get("items", [])}
    out, log = [], []
    for name, base in SHOPS:
        host = re.match(r"https://[^/]+", base).group(0)
        try:
            cur = json.loads(get(base + "/cart.js")).get("currency")
        except Exception as e:
            cur = None
            log.append(f"{name} Währung {e}")
        if cur != "CHF":
            log.append(f"{name} übersprungen, Währung {cur}")
            keep = next((s for s in old.get("shops", []) if s["st"] == name and s.get("at", "") >= (datetime.date.today() - datetime.timedelta(days=3)).isoformat()), None)
            if keep:
                out.append(keep)
            continue
        items, seen = [], set()
        try:
            for p in range(1, 6):
                L = json.loads(get(f"{base}/products.json?limit=250&page={p}")).get("products", [])
                for x in L:
                    n = re.sub(r"\s+", " ", x.get("title", "")).strip()
                    if not n or x.get("handle") in seen or SKIP.search(n):
                        continue
                    seen.add(x["handle"])
                    V = [v for v in x.get("variants", []) if num(v.get("price"))]
                    if not V:
                        continue
                    v = min([v for v in V if v.get("available")] or V, key=lambda v: num(v["price"]))
                    pr, alt = num(v["price"]), num(v.get("compare_at_price"))
                    i = {"n": n[:90], "b": (x.get("vendor") or "")[:30], "p": pr, "u": "/products/" + x["handle"], "ok": 1 if v.get("available") else 0}
                    if alt and alt > pr * 1.03:
                        i["alt"] = alt
                    # Preis gegenüber früher gefallen
                    o = before.get((name, i["u"]))
                    if o:
                        if o["p"] > pr * 1.05:
                            i["war"], i["seit"] = o["p"], today
                        elif o.get("war") and o["p"] == pr and o.get("seit", "") >= (datetime.date.today() - datetime.timedelta(days=30)).isoformat():
                            i["war"], i["seit"] = o["war"], o["seit"]
                    items.append(i)
                if len(L) < 250:
                    break
                time.sleep(8)
        except Exception as e:
            log.append(f"{name} Fehler {e}")
        s = {"st": name, "url": base, "at": today, "items": items}
        try:
            c = code(get(base + "/"))
            if c:
                s["code"] = c
        except Exception as e:
            log.append(f"{name} Startseite {e}")
        log.append(f"{name} {len(items)} Produkte, {sum(1 for i in items if i.get('alt') or i.get('war'))} reduziert, Code {s.get('code')}")
        if items:
            out.append(s)
        else:
            keep = next((s for s in old.get("shops", []) if s["st"] == name), None)
            if keep:
                out.append(keep)
        time.sleep(8)
    print("\n".join(log))
    json.dump({"at": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%MZ"), "log": log, "shops": out}, open("supps.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

if __name__ == "__main__":
    main()
