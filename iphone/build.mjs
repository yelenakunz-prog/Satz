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
