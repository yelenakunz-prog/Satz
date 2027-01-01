/* Baut aus der Web-App (../index.html) die Dateien für die iPhone-App (www).
   Die Web-App selbst bleibt unverändert. Passt eine Stelle nicht mehr, bricht der Bau mit einer Meldung ab. */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync, cpSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..'), out = join(here, 'www'), nm = join(here, 'node_modules');
let t = readFileSync(join(root, 'index.html'), 'utf8');
const swap = (alt, neu, n = 1) => {
  const c = t.split(alt).length - 1;
  if (c !== n) throw new Error(`Stelle ${c}x statt ${n}x gefunden: ${alt.slice(0, 90)}`);
  t = t.split(alt).join(neu);
};
const all = (re, neu) => { if (!re.test(t)) throw new Error('Nicht gefunden: ' + re); t = t.replace(new RegExp(re.source, 'g'), neu); };
/* Bibliotheken mitliefern statt aus dem Netz laden (Apple 2.5.2) */
all(/https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/leaflet\/1\.9\.4\/leaflet\.min\.css/, 'lib/leaflet.css');
all(/https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/leaflet\/1\.9\.4\/leaflet\.min\.js/, 'lib/leaflet.js');
all(/https:\/\/cdn\.jsdelivr\.net\/npm\/html5-qrcode@2\.3\.8\/html5-qrcode\.min\.js/, 'lib/html5-qrcode.min.js');
all(/https:\/\/cdn\.jsdelivr\.net\/npm\/fflate@0\.8\.2\/umd\/index\.js/, 'lib/fflate.js');
/* Lebensmittel liegen in der App */
swap("const SFC_URL=/github\\.io$/.test(location.hostname)?'sfc.json':", "const SFC_URL=window.SatzNative?'sfc.json':");
swap("if(/^http/.test(location.protocol))fetch('sfcdb.json')", "if(window.SatzNative||/^http/.test(location.protocol))fetch('sfcdb.json')");
/* Updates kommen über den App Store, nicht von der Website */
swap("function updCheck(){", "function updCheck(){if(window.SatzNative)return;");
/* Mitteilungen direkt vom iPhone statt über ntfy */
swap("function ntfyOk(){return ", "function ntfyOk(){return !!window.SatzNative||");
swap("function pushSetHTML(){", "function pushSetHTML(){if(window.SatzNative)return SatzNative.pushHTML(S.settings);");
swap("Test gesendet. Kam er in ntfy an?", "Test gesendet.");
/* Dateien über das Teilen-Menü sichern */
swap("async function dlSave(name,blob){", "async function dlSave(name,blob){if(window.SatzNative)return SatzNative.saveFile(name,blob);");
/* Hinweis "zum Home-Bildschirm" braucht es nicht */
swap("function safariHint(){", "function safariHint(){if(window.SatzNative)return '';");
swap("const rtWeb=()=>", "const rtWeb=()=>!window.SatzNative&&");
swap('<link rel="manifest" href="manifest.webmanifest">', '<script src="native.js"></script>');
/* Aufzeichnen läuft bei gesperrtem iPhone weiter (Track.swift, native.js, track.js). Verspätete Punkte zählen mit ihrer eigenen Uhrzeit. */
swap("G.watch=navigator.geolocation.watchPosition(p=>{if(!G||!runT)return;", "G.watch=navigator.geolocation.watchPosition(p=>{if(!G||!runT)return;if(p.seq&&runT.rec)runT.rec.sq=p.seq;");
swap("sp=Math.round((Date.now()-G.kT)/1000);G.kT=Date.now();G.nextK+=1000;setTimeout(", "sp=Math.round((q[3]-G.kT)/1000);G.kT=q[3];G.nextK+=1000;if(G.kms&&G.kms.length<k)G.kms.push(Math.max(0,Math.floor((q[3]-runT.t0-(runT.pTot||0))/1000)));if(!p.old)setTimeout(");
swap("n-rkLast>30000)", "n-rkLast>30000&&!(window.SatzNative&&SatzNative.gpsLive&&SatzNative.gpsLive()&&runT.rec.gps))");
swap("setTimeout(recRestore,0);", "setTimeout(()=>window.SatzNative&&SatzNative.recRestore?SatzNative.recRestore():recRestore(),0);");
swap("T.i++;T.end=Date.now()+T.st[T.i][1]*1000;runSay(T.st[T.i][0]);return runDraw()", "T.i++;T.end+=T.st[T.i][1]*1000;if(T.end>Date.now())runSay(T.st[T.i][0]);return runDraw()");
swap("min=Math.max(1,Math.round((Date.now()-T.t0)/60000));\nconst pb=runPRs();if(done||", "min=Math.max(1,Math.round(((done?T.end:Date.now())-T.t0)/60000));\nconst pb=runPRs();if(done||");
swap("Bildschirm bleibt an. Sperr das Handy nicht, sonst stoppt das GPS.", "Läuft auch bei gesperrtem iPhone weiter.");
swap(" insgesamt · Bildschirm bleibt an</p>", " insgesamt</p>");
swap("TR.walk.push([me[0],me[1],p.coords.altitude!=null?Math.round(p.coords.altitude):null]);let best", "TR.walk.push([me[0],me[1],p.coords.altitude!=null?Math.round(p.coords.altitude):null]);if(p.old)return;let best");
/* Apple Health direkt statt über Export oder Kurzbefehl. health.js und track.js brauchen die Variablen der Web-App, darum kommen sie in deren Skript. */
swap("function importH(t){snap();", "function importH(t){if(!(window.SatzNative&&SatzNative.still))snap();");
swap("function hsyncHTML(){return `", "function hsyncHTML(){if(window.SatzNative)return SatzNative.healthHTML();return `");
swap('${HK_HOWTO}<input type="file" id="su_hk" accept=".zip,.xml,application/zip,text/xml"><p id="su_hkmsg" class="mute" style="margin:6px 0 0"></p>', '${SatzNative.healthHTML(1)}', 2);
swap('<div style="margin-top:12px;border-top:1px solid var(--line);padding-top:10px"><strong>Apple Health</strong> <span class="mute">Schlaf, Puls, HRV, Schritte, Gewicht, Workouts, Zyklus</span>${HK_HOWTO}<input type="file" id="hkz" accept=".zip,.xml,application/zip,text/xml"><p id="hkmsg" class="mute" style="margin:6px 0 0"></p></div>${ghHTML(0)}', '${ghHTML(0)}');
swap("(S.settings.lastSync?'<button data-hsclip", "(!window.SatzNative&&S.settings.lastSync?'<button data-hsclip");
swap('Schlaf eintragen oder Apple Health importieren.', 'Schlaf eintragen oder Apple Health verbinden.');
swap('Der Wert kommt über den Import aus Apple Health.', 'Der Wert kommt aus Apple Health.');
swap('morgens eintragen oder im Kurzbefehl <code>bett=</code> und <code>auf=</code> ergänzen', 'morgens eintragen oder Apple Health verbinden');
swap("if(x.rpe&&SPINTL[x.rpe])o.push(['Intensität',SPINTL[x.rpe]]);", "if(x.eff)o.push(['Anstrengung',x.eff+' / 10']);if(x.rpe&&SPINTL[x.rpe]&&!(x.eff&&x.rpeH))o.push(['Intensität',SPINTL[x.rpe]]);if(x.stp)o.push(['Schrittlänge',fmtW(x.stp)+' m']);if(x.gct)o.push(['Bodenkontakt',x.gct+' ms']);if(x.vos)o.push(['Auf und ab',fmtW(x.vos)+' cm']);");
swap("['kcal',w.watch.kcal]].filter(", "['kcal',w.watch.kcal],['Anstrengung',w.watch.eff?w.watch.eff+' / 10':'']].filter(");
swap('${D.per?`<div class="cyg">Blutung</div>', '${D.per||cy.fl?`<div class="cyg">Blutung</div>');
swap('Zum Import ›', 'Verbinden ›');
swap('<p><strong>Was das Handy verlässt:</strong></p>', '<p><strong>Apple Health:</strong> Satz liest nur, was du freigibst, und schreibt nichts hinein.</p><p><strong>Was das Handy verlässt:</strong></p>');
swap('\nrender();\n}\n</script>', '\n' + readFileSync(join(here, 'track.js'), 'utf8') + '\n' + readFileSync(join(here, 'health.js'), 'utf8') + '\nrender();\n}\n</script>');
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'lib'), { recursive: true });
writeFileSync(join(out, 'index.html'), t);
copyFileSync(join(here, 'native.js'), join(out, 'native.js'));
for (const f of ['apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'sfc.json', 'sfcdb.json', 'wger.json']) copyFileSync(join(root, f), join(out, f));
copyFileSync(join(nm, 'leaflet/dist/leaflet.css'), join(out, 'lib/leaflet.css'));
copyFileSync(join(nm, 'leaflet/dist/leaflet.js'), join(out, 'lib/leaflet.js'));
cpSync(join(nm, 'leaflet/dist/images'), join(out, 'lib/images'), { recursive: true });
copyFileSync(join(nm, 'html5-qrcode/html5-qrcode.min.js'), join(out, 'lib/html5-qrcode.min.js'));
copyFileSync(join(nm, 'fflate/umd/index.js'), join(out, 'lib/fflate.js'));
console.log('www gebaut aus Satz v' + (/const APPV='(\d+)'/.exec(t) || [])[1]);
