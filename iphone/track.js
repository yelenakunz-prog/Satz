/* Aufzeichnen bei gesperrtem iPhone: Track.swift sammelt die Punkte, native.js reicht sie als navigator.geolocation weiter.
   Hier: vor dem Beenden alles abholen, nach einem Neustart weitermachen. Signale für Abschnitte kommen über die Timer-Mitteilungen der Web-App (ntfyWant). */
(() => {
  const N = window.SatzNative, P = window.Capacitor && window.Capacitor.Plugins;
  if (!N || !N.gpsPull) return;
  /* Punkte an eine gesicherte Strecke anhängen, mit denselben Regeln wie gpsStart */
  const add = (g, pts) => {
    for (const r of pts) {
      if (r[4] > 40) continue;
      const q = [r[0], r[1], r[2] <= -9999 ? null : r[2], r[3]], l = g.pts.at(-1);
      if (l) { const d = hav(l, q), dt = (q[3] - l[3]) / 1000; if (d < 3 || (dt > 0 && d / dt > 12)) continue; g.dist += d; }
      g.pts.push(q);
    }
  };
  N.recRestore = async () => {
    try {
      const K = JSON.parse(localStorage.getItem(RKEY) || 'null');
      if (!K || K.s !== 'run' || !K.rec || !K.rec.gps) await P.SatzTrack.stop();
      else {
        const sq = K.rec.sq || 0, a = await P.SatzTrack.since({ seq: sq }), last = a.pts.at(-1);
        if (a.active) K.at = Date.now(); else if (last) K.at = Math.max(K.at, last[3]);
        if (Date.now() - K.at > 216e5) { if (!K.paused && K.g) add(K.g, a.pts); await P.SatzTrack.stop(); } else N.gpsResume(Math.min(sq, a.seq));
        localStorage.setItem(RKEY, JSON.stringify(K));
      }
    } catch (e) {}
    recRestore();
  };
  { const q = recFinish; recFinish = async function () { await N.gpsPull(); return q.apply(this, arguments); }; }
  { const q = runFreeEnd; runFreeEnd = async function () { await N.gpsPull(); return q.apply(this, arguments); }; }
  { const q = runEnd; runEnd = function (done) {
    const T = runT; if (!T || T.ending) return; T.ending = true;
    N.gpsPull().finally(() => {
      if (runT !== T) return;
      /* War das iPhone am Schluss gesperrt, gehört der Heimweg nicht mehr zum Lauf */
      if (done && !T.free && G && Date.now() - T.end > 15000) { const pts = G.pts.filter(p => p[3] <= T.end); let d = 0; for (let i = 1; i < pts.length; i++) d += hav(pts[i - 1], pts[i]); G.pts = pts; G.dist = d; }
      q(done);
    });
  }; }
  { const q = runGo; runGo = function () { N.notifyOk(); return q.apply(this, arguments); }; }
})();
