/* Apple Health: Health.swift liefert die Werte, eingeordnet werden sie mit demselben Code wie beim Import der Web-App
   (hkCollector, importH). Nur lesen. Was schon übernommen wurde, steht in S.hkSeen: Gelöschtes kommt so nicht zurück. */
(() => {
  const N = window.SatzNative, P = window.Capacitor && window.Capacitor.Plugins;
  if (!N || !P) return;
  const DAY = 864e5, SLEEP = ['InBed', 'AsleepUnspecified', 'Awake', 'AsleepCore', 'AsleepDeep', 'AsleepREM'], CAT = new Set(['SleepAnalysis', 'MenstrualFlow', 'MindfulSession', 'AppleStandHour']);
  const ONCE = new Set(['BodyMass', 'BodyFatPercentage', 'LeanBodyMass', 'MenstrualFlow']), OUT = new Set(['Running', 'Walking', 'Hiking', 'Cycling', 'CrossCountrySkiing', 'DownhillSkiing', 'Snowboarding']);
  const two = n => String(n).padStart(2, '0'), day0 = ms => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return +d; };
  /* gleiche Schreibweise wie im Export: 2027-01-01 07:30:00 +0100 */
  const stamp = ms => { const d = new Date(ms), o = -d.getTimezoneOffset(), a = Math.abs(o); return `${dk(d)} ${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())} ${o < 0 ? '-' : '+'}${two(Math.floor(a / 60))}${two(a % 60)}`; };
  const attrs = o => Object.entries(o).map(([k, v]) => `${k}="${String(v == null ? '' : v).replace(/["<>&]/g, ' ')}"`).join(' ');
  const record = (x, src) => {
    const v = x.n === 'SleepAnalysis' ? 'HKCategoryValueSleepAnalysis' + (SLEEP[x.v] || 'InBed')
      : x.n === 'MenstrualFlow' ? 'HKCategoryValueMenstrualFlow' + (x.v === 5 ? 'None' : 'Unspecified')
      : x.n === 'AppleStandHour' ? 'HKCategoryValueAppleStandHourStood' : x.v;
    return `<Record ${attrs({ type: (CAT.has(x.n) ? 'HKCategoryTypeIdentifier' : 'HKQuantityTypeIdentifier') + x.n, sourceName: src, unit: x.u || '', value: v, startDate: stamp(x.s), endDate: stamp(x.e || x.s) })}/>`;
  };
  const workout = w => {
    const st = [];
    if (w.km > 0) st.push({ type: 'HKQuantityTypeIdentifierDistanceWalkingRunning', sum: w.km, unit: 'km' });
    if (w.hr > 0) st.push({ type: 'HKQuantityTypeIdentifierHeartRate', average: w.hr, maximum: w.hrmax || w.hr, unit: 'count/min' });
    if (w.kcal > 0) st.push({ type: 'HKQuantityTypeIdentifierActiveEnergyBurned', sum: w.kcal, unit: 'kcal' });
    return `<Workout ${attrs({ workoutActivityType: 'HKWorkoutActivityType' + w.ty, duration: w.dur, durationUnit: 's', sourceName: w.src, startDate: stamp(w.s), endDate: stamp(w.e) })}>${st.map(x => `<WorkoutStatistics ${attrs(x)}/>`).join('')}</Workout>`;
  };
  const collect = (r, seen) => {
    const C = hkCollector(), rows = [
      ...r.days.map(x => record(x, 'Apple Health')),
      ...r.samples.filter(x => !(ONCE.has(x.n) && seen.has(x.id))).map(x => record(x, x.src)),
      /* Krafttrainings immer: Die Watch kann vor dem Training in Satz fertig sein, angehängt wird höchstens einmal */
      ...r.workouts.filter(w => HK_GYM.has(w.ty) || !seen.has(w.id)).map(workout)];
    for (let i = 0; i < rows.length; i += 2000) C.feed(rows.slice(i, i + 2000).join('\n'), i + 2000 >= rows.length);
    const out = C.result();
    delete out.watch; if (r.watch && r.watch.t) out.watch = r.watch;
    return out;
  };

  /* GPS-Strecken, nur für Trainings draussen, die noch keine haben */
  const hasRoute = w => (S.sport || []).some(y => y.route && y.t && Math.abs(y.t - w.s) < 15 * 6e4);
  const routes = async (list, say) => {
    let n = 0, i = 0;
    for (const w of list) {
      i++; if (say && list.length > 3) say(`Hole Strecken… ${i} von ${list.length}`);
      try {
        const { pts } = await P.SatzHealth.route({ id: w.id });
        if (!pts || pts.length < 5) continue;
        const g = routeParse('<gpx>' + pts.map(p => `<trkpt lat="${p[0]}" lon="${p[1]}"><ele>${p[2]}</ele><time>${new Date(p[3]).toISOString()}</time></trkpt>`).join('') + '</gpx>');
        if (g) n += await routeAttach(g, null);
      } catch (e) {}
    }
    return n;
  };

  const conn = () => (S.settings && S.settings.hk && S.settings.hk.on ? S.settings.hk : null);
  let run = null, lastTry = 0, err = '';
  /* first: 400 Tage mit Vorschau. Sonst die Tage seit dem letzten Abgleich und 7 davor, weil Uhren verspätet liefern. */
  const work = async (first, say) => {
    const now = Date.now(), c = conn(), from = day0(first ? now - 400 * DAY : Math.min(c && c.last || now, now) - 7 * DAY), S0 = S;
    const r = await P.SatzHealth.read({ from, sleepFrom: from - 6 * 36e5, bodyFrom: first ? 0 : from, workoutFrom: first ? +new Date(2024, 0, 1) : from });
    if (S !== S0) throw new Error('Der Stand in Satz hat sich inzwischen geändert.');
    if (!(r.days.length + r.samples.length + r.workouts.length)) { if (r.errors && r.errors.length) throw new Error(r.errors[0]); return { n: 0 }; }
    const seen = new Set(S.hkSeen || []), out = collect(r, seen), k0 = dk(new Date(from)), cut = now - 14 * DAY, kc = dk(new Date(cut));
    /* Die Nacht vor dem ersten Tag ist angeschnitten und gehört nicht dazu */
    for (const k of Object.keys(out.days)) if (k < k0 || k > today()) delete out.days[k];
    if (first && !confirm(hkPreview(out, 0))) return { n: -1 };
    for (const [k, v] of Object.entries(out.days)) {
      const D = S.days[k];
      if (v.hwater && D && D.water && +D.water === +String(D.hwater || '').replace(',', '.')) D.water = v.hwater;
      if (v.bps > 0 && seen.has('bp' + k) && !(S.bp || []).some(x => x.d === k)) { delete v.bps; delete v.bpd; }
    }
    let n; N.still = !first;
    try { n = importH(JSON.stringify(out)); } finally { N.still = false; }
    S.hkSeen = [...new Set([
      ...r.samples.filter(x => ONCE.has(x.n) && x.s >= cut).map(x => x.id),
      ...r.workouts.filter(w => w.s >= cut).map(w => w.id),
      ...Object.keys(out.days).filter(k => out.days[k].bps > 0 && k >= kc).map(k => 'bp' + k),
      ...(S.hkSeen || []).filter(x => /^bp/.test(x) && x.slice(2) >= kc)])];
    S.settings.hk = { on: 1, last: now }; save();
    const nr = await routes(r.workouts.filter(w => OUT.has(w.ty) && w.s >= now - 400 * DAY && !hasRoute(w)), first ? say : null);
    if (nr) save();
    return { n, w: out.weights.length, sp: out.workouts.length, nr };
  };
  const sync = (first, say) => run || (run = work(first, say || (() => {})).finally(() => { run = null; }));

  /* Beim Öffnen, höchstens alle 5 Minuten. Neu gezeichnet wird nur, wenn es nicht stört. */
  const calm = () => { const a = document.activeElement; return S.onb && !S.active && !runT && view !== 'daten' && !(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)); };
  const auto = async () => {
    if (document.hidden || !conn() || Date.now() - lastTry < 3e5) return;
    lastTry = Date.now();
    try { const r = await sync(false); err = ''; if (r.n > 0 && calm()) { const y = scrollY; render(); scrollTo(0, y); } } catch (e) { err = String(e && e.message || e); }
  };

  N.healthHTML = su => {
    const c = conn(), t = c && c.last ? new Date(c.last).toLocaleString('de-CH', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
    return `<div data-hkbox="${su ? 1 : 0}" style="${su ? 'margin-top:10px' : 'margin-bottom:14px;border-bottom:1px solid var(--line);padding-bottom:14px'}">${su ? '' : '<strong>Apple Health</strong>'}` + (c
      ? `<p class="keep" style="margin:4px 0 8px;font-size:14px;color:var(--ok);font-weight:600">Verbunden ✓ <span class="mute" style="font-weight:400">${t ? 'zuletzt ' + t : ''}</span></p><div class="row"><button data-hknow="1">Jetzt abgleichen</button><button data-hkoff="1">Trennen</button></div>`
      : `<p class="mute keep" style="margin:4px 0 8px;font-size:14px">Schlaf, Puls, HRV, Schritte, Gewicht, Workouts und Zyklus. Satz liest nur und schreibt nichts hinein.</p><button class="pri" data-hkcon="1" style="width:100%">Mit Apple Health verbinden</button>`)
      + `<p class="mute keep" data-hkmsg="1" role="status" style="margin:6px 0 0;font-size:13px">${err ? 'Letzter Abgleich ging nicht: ' + esc(err) : ''}</p></div>`;
  };
  const say = t => document.querySelectorAll('[data-hkmsg]').forEach(x => { x.textContent = t; });
  const paint = () => document.querySelectorAll('[data-hkbox]').forEach(x => { x.outerHTML = N.healthHTML(x.dataset.hkbox === '1'); });
  const onTap = async b => {
    if (b.dataset.hkoff) { if (confirm('Apple Health trennen? Was schon in Satz ist, bleibt.')) { delete S.settings.hk; save(); paint(); } return; }
    b.disabled = true;
    const first = !conn();
    try {
      if (run) await run.catch(() => {});
      if (first) { say('Warte auf deine Freigabe…'); await P.SatzHealth.connect(); }
      say(first ? 'Lese Apple Health…' : 'Gleiche ab…');
      const r = await sync(first, say); err = ''; lastTry = Date.now(); paint();
      if (r.n < 0) return say('Abgebrochen.');
      if (!r.n) return say('Keine Werte bekommen. Prüf die Freigabe: Health-App, Profilbild, Apps, Satz.');
      const t = first ? `Fertig: ${r.n} Tage, ${r.w} Gewichte, ${r.sp} Sport-Einheiten${r.nr ? ', ' + r.nr + ' GPS-Strecken' : ''} übernommen.` : 'Aktuell ✓', w = hkWatchTxt(S.hkWatch);
      say(t + (w ? ' ' + w : '')); toast(t);
    } catch (x) { b.disabled = false; say('Ging nicht: ' + (x && x.message || x)); }
  };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-hkcon],[data-hknow],[data-hkoff]'); if (b) onTap(b); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(auto, 400); });
  setTimeout(auto, 1500);
  N.healthAuto = () => { lastTry = 0; return auto(); };
})();
