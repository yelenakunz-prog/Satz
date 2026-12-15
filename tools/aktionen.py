"""Holt die aktuellen Supermarkt-Aktionen von aktionis.ch und schreibt aktionen.json.
Läuft per GitHub Action einmal am Tag. Nur Lebensmittel und Getränke werden behalten."""
import json, re, sys, time, html, urllib.request, urllib.parse, datetime, os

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
    starts = [m.start() for m in re.finditer(r'<div data-upox-id="\d+" class="card dealtype-deal', page)]
    for i, st in enumerate(starts):
        blk = page[st:starts[i + 1] if i + 1 < len(starts) else st + 8000]
        m = re.search(r'href="/deals/([^"#?]+)"', blk)
        if not m or m.group(1) in seen:
            continue
        slug = m.group(1)
        seen.add(slug)
        def one(pat):
            x = re.search(pat, blk, re.S)
            return html.unescape(re.sub(r"\s+", " ", x.group(1))).strip() if x else ""
        title = one(r'<h3 class="card-title[^"]*">(.*?)</h3>') or one(r'title="Mehr Infos über ([^"]+)"')
        desc = one(r'<p class="card-description[^"]*">(.*?)</p>')
        pr = one(r'<span class="price-new">([^<]+)</span>')
        old = one(r'<span class="price-old">([^<]+)</span>')
        pct = one(r'<span class="price-discount"[^>]*>(\d+)\s*%')
        val = re.search(r"(\d{1,2}\.\d{1,2}\.\d{4})", desc.split("bis")[-1]) if "bis" in desc else None
        if not title:
            continue
        out.append({"n": title[:90], "d": re.sub(r",?\s*Angebot gilt.*$", "", desc)[:90], "st": vendor,
                    "pct": int(pct) if pct else None, "pr": pr or None, "alt": old or None,
                    "bis": val.group(1) if val else None, "slug": slug})
    return out

NONFOOD = re.compile(r"gerät|fryer|kontaktgrill|optigrill|tischgrill|trisa|tefal|solis|ninja|caps\b|tabs\b|kehricht|slipeinlage|airfryer|tassimo|nespresso maschine|kreide|slipper|bonboniere|christrose|in schale|pflege|spülung|haushaltspapier|zewa|\bhaut\b|75\s*cl|0\.75\s*l|chardonnay|shiraz|primitivo|merlot|pinot|sauvignon|cabernet|rioja|chianti|amarone|cornalin|malbec|riesling|tempranillo|syrah|valpolicella|bordeaux|\baoc\b|\bdoc\b|\bdocg\b|\bigt\b|eau de|vapo\b|batterie|duschcreme|geschirrspül|handspül|pyjama|puppe|plüsch|baby ?born|geschirr|trinkglas|küchenmesser|messer|schere|kochgeschirr|portemonnaie|kleinleder|feuchttücher|geschenkpapier|geschenkbeutel|kopierpapier|klingen|nivea|gillette|duschen|zahnpasta|deko|weihnachtsbaum|lichterkette|bekleidung|damen|herren|kinder-|unterwäsche|strumpf|topf|teller|vase|kissen|decke|wein\b|weisswein|rotwein|roséwein|schaumwein|spumante|prosecco|champagne|sekt\b|bier\b|lagerbier|weissbier|whisky|vodka|wodka|\bgin\b|\brum\b|likör|cognac|grappa|aperitif|waschmittel|waschpulver|feuerzeug|kapsel ?maschine|kaffeemaschine|pfanne|socken|shirt|jacke|hose|schuh|spielzeug|lego|batterie|staubsauger|toilettenpapier|\bwc\b|zahnpasta|zahnbürste|shampoo|duschgel|deo|windel|tampon|pflanze|blumen|kerze|werkzeug|bohrer|handtuch|bettwäsche|kabel|lampe|katzen|hunde|tierfutter|reinig|spülmittel|geschirrtabs|parfum|creme|rasier|velo|sonnenbrille|kopfhörer|smartphone|bürste|feuerwerk|haushaltpapier|taschentücher|weichspüler|stabfeuerzeug|grillkohle|schneeschaufel|adventskalender deko", re.I)

WEIGHT = re.compile(r"\d\s*(?:g|kg|ml|cl|dl|l)\b|per 100 ?g|per kg|100 ?g =", re.I)
FOODW = re.compile(r"dattel|avocado|fenchel|kiwi|pizzen|sinalco|limonade|tee\b|birne|trauben|zitrone|limette|ananas|mango|melone|kürbis|lauch|sellerie|kohl|brokkoli|spinat|pilz|champignon|peperoni|gurke|zucchetti|zucchini|aubergine|randen|rüebli|nüsslisalat|rucola|clementine|grapefruit|poulet|huhn|rind|schwein|kalb|lamm|lachs|fisch|thon|crevett|käse|mozzarella|milch|joghurt|jogurt|quark|skyr|butter|rahm|brot|teigwaren|pasta|spaghetti|penne|fusilli|nudel|reis|gemüse|salat|obst|frucht|früchte|apfel|äpfel|banan|orange|mandarin|beere|tomat|kartoffel|zwiebel|karotte|eier|\bei\b|schoko|schoggi|glace|kaffee|\btee\b|saft|mineral|wasser|cola|sirup|tonic|ice tea|eistee|müesli|flocken|cracker|guetzli|biscuit|pralin|schinken|wurst|salami|fleisch|hack|filet|steak|entrecôte|braten|plätzli|nüsse|nuss|mandel|sauce|pizza|lasagne|tiramis|croissant|kuchen|cake|chips|mais|bohnen|linsen|olivenöl|\böl\b|essig|honig|konfitüre|mehl|zucker|gewürz|kapern|raclette|fondue|tofu|energy|smoothie|bouillon|suppe|gnocchi|ravioli|tortellini|wrap|tortilla|baguette|zopf|gipfeli|babynahrung|proteinriegel|riegel", re.I)
BEER = re.compile(r"birra|\bbeer\b|\blager|bière|\bcider|feldschlösschen|heineken|corona extra|moretti|calanda|cardinal|eichhof|quöllfrisch|appenzeller bier|\bbier", re.I)

def isfood(d):
    t = d["n"] + " " + d["d"] + " " + d["slug"]
    if BEER.search(t) or NONFOOD.search(t):
        return bool(re.search(r"schoko|guetzli|biscuit|praline", d["n"], re.I)) and not BEER.search(t)
    return bool(WEIGHT.search(t) or FOODW.search(t))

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
            if DEBUG and p == 1 and key in ("migros", "denner", "coop", "lidl"):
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
    deals, dup = [], set()
    for d in res:
        k = (d["st"], d["n"].lower(), d["d"].lower())
        if k in dup:
            continue
        dup.add(k)
        if not isfood(d):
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

def norm(t):
    return re.sub(r"[\s\-_.]+", "", (t or "").lower())

def notify(deals):
    """Schickt eine ntfy-Mitteilung, wenn ein Produkt aus watch.json neu in Aktion ist."""
    try:
        cfg = json.load(open("watch.json", encoding="utf-8"))
    except Exception:
        return
    topic, words = cfg.get("ntfy"), [w for w in cfg.get("watch", []) if len(norm(w)) >= 3]
    if not topic or not words:
        return
    try:
        sent = set(json.load(open("tools/sent.json", encoding="utf-8")))
    except Exception:
        sent = set()
    hits = []
    for d in deals:
        t = norm(d["n"] + " " + d.get("d", ""))
        w = next((w for w in words if norm(w) in t), None)
        key = d["st"] + "|" + d["slug"]
        if w and key not in sent:
            hits.append((w, d))
            sent.add(key)
    for w, d in hits[:10]:
        parts = [d["st"]]
        if d.get("pct"):
            parts.append(f"-{d['pct']} %")
        if d.get("pr"):
            parts.append(f"{d['pr']} Fr.")
        if d.get("bis"):
            y, m, dd = d["bis"].split("-")
            parts.append(f"bis {dd}.{m}.")
        body = d["n"] + "\n" + ", ".join(parts)
        q = urllib.parse.urlencode({"title": f"{w} in Aktion", "tags": "bell,shopping_cart"})
        req = urllib.request.Request(f"https://ntfy.sh/{topic}?{q}", data=body.encode("utf-8"), method="POST")
        try:
            urllib.request.urlopen(req, timeout=20).read()
            print("Mitteilung", w, d["st"])
        except Exception as e:
            print("ntfy Fehler", e)
    json.dump(sorted(sent)[-500:], open("tools/sent.json", "w", encoding="utf-8"))

if __name__ == "__main__":
    main()
    try:
        notify(json.load(open("aktionen.json", encoding="utf-8"))["deals"])
    except Exception as e:
        print("Benachrichtigung übersprungen", e)
