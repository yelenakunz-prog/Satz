/* Brücke zwischen Satz und dem iPhone. Läuft nur in der App, vor dem Code der Web-App.
   1. Mitteilungen  2. Dateien teilen  3. Sicherungskopie des Speichers  4. GPS bei gesperrtem iPhone. Dazu kommen health.js und track.js */
(() => {
  const cap = window.Capacitor;
  if (!cap || !cap.isNativePlatform || !cap.isNativePlatform()) return;
  const P = cap.Plugins, KEY = 'satz.v1', DIR = 'LIBRARY_NO_CLOUD', FILE = 'satz/stand.json', OLD = 'satz/stand-alt.json';
  const N = (window.SatzNative = {});

  /* Mitteilungen: Die Web-App schickt Timer an ntfy.sh. In der App fangen wir das ab, nichts verlässt das Gerät. */
  const NTFY = 'https://ntfy.sh/', realFetch = window.fetch.bind(window);
  const idOf = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h) % 2000000000 + 1; };
  let perm = null;
  const allowed = () => perm || (perm = P.LocalNotifications.requestPermissions().then(r => r.display === 'granted').catch(() => false).then(ok => { if (!ok) perm = null; return ok; }));
  N.notifyOk = () => allowed();
  let chain = Promise.resolve();
  const answer = ok => new Response('', { status: ok ? 200 : 503 });
  const secs = v => { const m = /^(\d+)\s*(s|m|h)?/.exec(v || ''); return m ? +m[1] * ({ m: 60, h: 3600 }[m[2]] || 1) : 1; };
  const notify = (url, body) => {
    const u = new URL(url), parts = u.pathname.split('/').filter(Boolean), seq = parts[1] || 'jetzt', at = new Date(Date.now() + secs(u.searchParams.get('in')) * 1000);
    /* der Reihe nach, damit ein Löschen nie vor dem Planen ankommt */
    return (chain = chain.then(async () => {
      try {
        if (parts[2] === 'delete') { await P.LocalNotifications.cancel({ notifications: [{ id: idOf(seq) }] }); return answer(true); }
        if (!(await allowed())) return answer(false);
        if (at - Date.now() < 500) at.setTime(Date.now() + 1000);
        await P.LocalNotifications.schedule({ notifications: [{ id: idOf(seq), title: u.searchParams.get('title') || 'Satz', body: String(body || '').trim() || ' ', sound: 'default', schedule: { at } }] });
        return answer(true);
      } catch (e) { return answer(false); }
    }));
  };
  window.fetch = (a, o) => { const url = typeof a === 'string' ? a : a && a.url; return url && url.startsWith(NTFY) ? notify(url, o && o.body) : realFetch(a, o); };
  N.pushHTML = s => `<label class="row" style="flex-wrap:nowrap;gap:8px"><input type="checkbox" data-ntfyrest="1" ${s.ntfyRest === false ? '' : 'checked'} style="width:auto"> <span>Melden, wenn die Pause im Training um ist</span></label><label class="row" style="flex-wrap:nowrap;gap:8px;margin-top:6px"><input type="checkbox" data-ntfytm="1" ${s.ntfyTimer === false ? '' : 'checked'} style="width:auto"> <span>Andere Timer melden</span></label><button data-ntfytest="1" style="width:100%;margin-top:10px">Test senden</button>`;

  /* Dateien: in den Zwischenspeicher schreiben und das Teilen-Menü öffnen */
  const b64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(blob); });
  N.saveFile = async (name, blob) => {
    const path = 'teilen/' + String(name).replace(/[^\wäöüÄÖÜéèàç. -]/g, '_');
    try {
      const w = await P.Filesystem.writeFile({ path, data: await b64(blob), directory: 'CACHE', recursive: true });
      await P.Share.share({ files: [w.uri] });
      return 'ok';
    } catch (e) { return 'declined'; }
    finally { P.Filesystem.deleteFile({ path, directory: 'CACHE' }).catch(() => {}); }
  };

  /* Sicherungskopie: Der Speicher der Web-Ansicht kann von iOS geleert werden. Darum liegt eine Kopie als Datei in der App,
     ohne iCloud und ohne Gemini-Schlüssel. Fehlt der Speicher beim Start, wird sie zurückgeholt. */
  const HOLD = 'satz.zurueck', held = sessionStorage.getItem(HOLD);
  if (held && localStorage.getItem(KEY) === null) localStorage.setItem(KEY, held);
  sessionStorage.removeItem(HOLD);
  const read = async path => { try { const r = await P.Filesystem.readFile({ path, directory: DIR, encoding: 'utf8' }); const j = JSON.parse(r.data); return j && typeof j === 'object' && Array.isArray(j.workouts) ? r.data : null; } catch (e) { return null; } };
  const write = (path, data) => P.Filesystem.writeFile({ path, data, directory: DIR, encoding: 'utf8', recursive: true });
  let ready = false, last = '', day = '', busy = false;
  const mirror = async () => {
    if (!ready || busy) return; busy = true;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw && raw !== last) {
        const j = JSON.parse(raw); if (j.settings) delete j.settings.gemKey;
        const d = new Date().toDateString();
        if (day !== d) { const old = await read(FILE); if (old) await write(OLD, old); day = d; }
        await write(FILE, JSON.stringify(j)); last = raw; N.saved = Date.now();
      }
    } catch (e) { N.saveError = String(e && e.message || e); }
    finally { busy = false; }
  };
  N.mirror = mirror;
  const empty = localStorage.getItem(KEY) === null;
  (async () => {
    if (empty) { const data = (await read(FILE)) || (await read(OLD)); if (data) { sessionStorage.setItem(HOLD, data); localStorage.removeItem(KEY); location.reload(); return; } }
    ready = true; mirror();
  })();
  setInterval(mirror, 15000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) mirror(); });
  try { P.App.addListener('pause', mirror); } catch (e) {}

  /* GPS: ersetzt navigator.geolocation. Track.swift zählt die Punkte, hier wird abgeholt, was seit dem letzten Mal dazukam.
     p.seq ist die Nummer des Punkts, p.old heisst: kam verspätet, weil die App nicht offen war. */
  if (P.SatzTrack) {
    const T = P.SatzTrack, W = new Map();
    let nid = 1, cur = 0, keep = false, live = false, ready = Promise.resolve(), off = null, busyPull = null, shown = '';
    const pos = r => ({ coords: { latitude: r[0], longitude: r[1], altitude: r[2] <= -9999 ? null : r[2], accuracy: r[4], altitudeAccuracy: null, heading: null, speed: null }, timestamp: r[3] });
    const fail = (w, e) => { try { w.err && w.err({ code: e === 'denied' ? 1 : 2, message: e }); } catch (x) {} };
    const pull = () => busyPull || (busyPull = (async () => {
      if (!live) return;
      await ready;
      const a = await T.since({ seq: cur }), base = Math.min(cur, a.seq - a.pts.length);
      a.pts.forEach((r, i) => {
        const p = pos(r); p.seq = base + i + 1; p.old = Date.now() - r[3] > 5000;
        for (const w of [...W.values()]) try { w.ok(p); } catch (x) { console.error(x); }
      });
      cur = a.seq;
      if (a.pts.length) shown = '';
      if (a.error && a.error !== shown) { shown = a.error; for (const w of [...W.values()]) fail(w, a.error); }
    })().catch(() => {}).finally(() => { busyPull = null; }));
    const geo = {
      watchPosition(ok, err) {
        const id = nid++; W.set(id, { ok, err }); clearTimeout(off);
        if (!live) { live = true; shown = ''; if (!keep) cur = 0; ready = T.start({ keep }).catch(() => {}); keep = false; }
        return id;
      },
      /* kurz warten: Die Web-App hängt das GPS beim Zurückkommen neu an, dabei darf nichts verloren gehen */
      clearWatch(id) { W.delete(id); if (!W.size && live) { clearTimeout(off); off = setTimeout(() => { if (!W.size) { live = false; T.stop().catch(() => {}); } }, 3000); } },
      getCurrentPosition(ok, err) { T.here().then(r => ok(pos(r.p))).catch(e => fail({ err }, /denied/.test(e && e.message) ? 'denied' : 'signal')); }
    };
    Object.defineProperty(navigator, 'geolocation', { value: geo, configurable: true });
    setInterval(() => { if (live && !document.hidden) pull(); }, 1000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) pull(); });
    N.gpsPull = pull; N.gpsLive = () => live; N.gpsResume = seq => { keep = true; cur = seq; };
  }
})();
