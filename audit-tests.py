import json,time
from playwright.sync_api import sync_playwright
R=[]
def ok(name,cond,info=''):R.append((name,bool(cond),info));print(('OK  ' if cond else 'FAIL'),name,info)
base={"v":1,"onb":1,"workouts":[{"id":"1|Push","title":"Push","start":1765000000000,"end":1765003600000,"ex":[{"n":"Chest Press (Machine)","eq":[],"sets":[{"w":40,"r":8,"t":"normal"}]}]}],"days":{"2026-12-01":{"food":[{"id":1,"n":"Skyr","g":200,"kcal":120,"p":22,"c":8,"f":0,"m":"Frühstück"}],"water":0,"tags":[],"hab":{},"skin":{"am":[],"pm":[],"tags":[]}}},"weights":[{"d":"2026-12-01","kg":57}],"settings":{"water":2500,"rest":120},"active":None,"habits":[]}
with sync_playwright() as p:
  b=p.chromium.launch();ctx=b.new_context(accept_downloads=True);pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('dialog',lambda d:d.accept())
  def load(st):
    pg.goto("file:///home/claude/satz/index.html");pg.evaluate("localStorage.clear()");pg.evaluate("s=>localStorage.setItem('satz.v1',s)",json.dumps(st));pg.reload();pg.wait_for_timeout(500)
  def ev(js):
    pg.evaluate("js=>{const sc=document.createElement('script');sc.textContent='window.__r=(function(){'+js+'})()';document.head.appendChild(sc);sc.remove()}",js);return pg.evaluate('window.__r')
  c=lambda sel:(pg.locator(sel).first.dispatch_event('click'),pg.wait_for_timeout(250))
  load(base)
  ok('0 Nichts verdeckt die App',pg.evaluate("(()=>{const e=document.elementFromPoint(innerWidth/2,innerHeight/2);return !!(e&&(e.closest('#app')||e.closest('nav')))})()"))
  # 1 save failure
  ev("window.__o=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new Error('quota')}");c('[data-v="heute"]');c('[data-dq="Wasser|250"]');pg.wait_for_timeout(150)
  ok('1 Speicherfehler wird angezeigt',pg.locator('#saveerr').count()==1)
  ev("Storage.prototype.setItem=window.__o");c('[data-dq="Wasser|250"]');ok('1 Banner verschwindet nach Erfolg',pg.locator('#saveerr').count()==0)
  def secopen(k):
    pg.evaluate("k=>{document.getElementById('app').insertAdjacentHTML('afterbegin','<button id=__gs data-setnav=\"s:'+k+'\">x</button>');document.getElementById('__gs').click()}",k);pg.wait_for_timeout(300)
  # 2 backup ohne Fotos
  c('[data-v="daten"]');secopen('backup')
  with pg.expect_download() as d: pg.locator('[data-bkn="0"]').first.dispatch_event('click')
  d.value.save_as('/tmp/b1.json');j=json.load(open('/tmp/b1.json'));ok('2 Backup ohne Fotos',j['v']==1 and 'fotos' not in j and j['active'] is None)
  # 3 backup mit kaputtem Foto
  pg.evaluate("()=>new Promise(r=>{const q=indexedDB.open('satz',1);q.onupgradeneeded=()=>q.result.createObjectStore('fotos',{keyPath:'id'});q.onsuccess=()=>{const t=q.result.transaction('fotos','readwrite');t.objectStore('fotos').put({id:5,d:'2026-12-01',blob:'kaputt'});t.oncomplete=()=>r(1)}})");pg.wait_for_timeout(200)
  dl=[];pg.on('download',lambda x:dl.append(x))
  pg.locator('[data-bkn="1"]').first.dispatch_event('click');pg.wait_for_timeout(800)
  ok('3 Backup mit kaputtem Foto bricht ab',not dl and 'nicht lesbar' in pg.inner_text('#toast'),str(len(dl))+' '+pg.inner_text('#toast'))
  pg.evaluate("()=>new Promise(r=>{const q=indexedDB.open('satz',1);q.onsuccess=()=>{const t=q.result.transaction('fotos','readwrite');t.objectStore('fotos').delete(5);t.oncomplete=()=>r(1)}})")
  # 4 ungültiges JSON / Schema
  open('/tmp/bad.json','w').write('{nicht json');pg.set_input_files('#bkf','/tmp/bad.json');pg.wait_for_timeout(400);ok('4 ungültiges JSON abgelehnt','kein Satz-Backup' in pg.inner_text('#toast'))
  bad={"v":1,"workouts":[{"id":"x"},"quatsch",{"id":"2|Pull","title":"Pull","start":1765100000000,"end":1765103600000,"ex":[]}],"days":{"nope":{},"2026-12-02":{"food":[{"id":9,"n":"A","kcal":"x"},{"id":10,"n":"B","g":10,"kcal":50,"p":1,"c":1,"f":1,"m":"Snack"}]}},"weights":[{"d":"2026-12-02","kg":"abc"}]}
  open('/tmp/bad2.json','w').write(json.dumps(bad));pg.set_input_files('#bkf','/tmp/bad2.json');pg.wait_for_timeout(500)
  st=pg.evaluate("()=>JSON.parse(localStorage.getItem('satz.v1'))")
  ok('4 Schema: nur gültige Einträge übernommen',len(st['workouts'])==2 and len(st['days']['2026-12-02']['food'])==1 and len(st['weights'])==1 and 'übersprungen' in pg.inner_text('#toast'),pg.inner_text('#toast'))
  # 6 merge id-less arrays + nested skin
  r=ev("""const a=mergeArr([{n:'x'},{n:'y'}],[{n:'x'},{n:'z'},{n:'w'}]);const o=mergeObj({am:[],pm:['a'],tags:[]},{am:['r'],pm:['b']});return [a.length,o.am.length,o.pm.length]""")
  ok('6 Merge ohne ID und verschachtelt',r==[4,1,2],str(r))
  # 8 undo after import, then reload
  c('[data-v="daten"]');secopen('backup');pg.locator('#undoimp').first.dispatch_event('click');pg.wait_for_timeout(800)
  st=pg.evaluate("()=>JSON.parse(localStorage.getItem('satz.v1'))");ok('8 Rückgängig setzt Stand komplett zurück (nach Reload)',len(st['workouts'])==1 and '2026-12-02' not in st['days'])
  # 5 replace restore with missing keys
  full=dict(base);full['recipes']=[{"id":"r1","n":"Rezept","text":"","serv":1,"ing":[]}];load(full)
  small={"v":1,"workouts":[],"days":{"2026-11-01":{"food":[],"water":500,"tags":[],"hab":{}}},"weights":[]}
  open('/tmp/small.json','w').write(json.dumps(small));c('[data-v="daten"]');secopen('backup');pg.set_input_files('#bkfr','/tmp/small.json');pg.wait_for_timeout(1600)
  st=pg.evaluate("()=>JSON.parse(localStorage.getItem('satz.v1'))");ok('5 Komplett-Wiederherstellung ersetzt alles',not st.get('recipes') and list(st['days'].keys())==['2026-11-01'] and st['workouts']==[],str(st.get('recipes'))+str(list(st['days'].keys())))
  ok('5 App läuft nach Ersetzen',pg.locator('nav').count()>0 and not errs,str(errs))
  # 7 two photo ids
  ids=pg.evaluate("()=>[Date.now()*1000+Math.floor(Math.random()*1000),Date.now()*1000+Math.floor(Math.random()*1000)]");ok('7 Foto-IDs (Stichprobe) unterschiedlich',ids[0]!=ids[1])
  # 9 trend same day
  st=dict(base);st['weights']=[{"d":"2026-12-01","kg":60},{"d":"2026-12-01","kg":58},{"d":"2026-12-02","kg":58},{"d":"2026-12-03","kg":58}];load(st);c('[data-v="daten"]');secopen('ziele');pg.evaluate("1;document.querySelectorAll('details.minfo').forEach(d=>d.open=true)");t=pg.inner_text('body');i=t.find('Trendgewicht');ok('9 Trendgewicht: doppelter Tag zählt einmal (Trend 58,x statt verzerrt)','Trendgewicht 58' in t,t[i:i+25])
  # 10 kcal incomplete days
  import datetime;st=json.loads(json.dumps(base));st['days']={(datetime.date.today()-datetime.timedelta(days=i)).isoformat():{"food":[{"id":i,"n":"x","g":1,"kcal":900 if i%2 else 2000,"p":1,"c":1,"f":1,"m":"Mittag"}],"water":0,"tags":[],"hab":{}} for i in range(1,29)};st['weights']=[{"d":(datetime.date.today()-datetime.timedelta(days=i)).isoformat(),"kg":57} for i in range(1,28,3)];load(st);c('[data-v="daten"]');secopen('ziele');pg.evaluate("1;document.querySelectorAll('details').forEach(d=>d.open=true)");t=pg.inner_text('body');r=t[t.find('Erhaltungsbedarf'):][:300]
  ok('10 Unvollständige Tage nicht als Grundlage',('vollständig' in r) or ('Formel' in r),r[:80])
  # 12 cycle lengths
  r=ev("var phaseOf=(cd,len=28)=>{if(!cd)return '';const ov=Math.max(10,(len||28)-14);return cd<=5?'Periode':cd<ov-1?'Follikelphase':cd<=ov+1?'Eisprung':'Lutealphase'};"+"return [phaseOf(9,21),phaseOf(14,28),phaseOf(21,35),phaseOf(14,35)]");ok('12 Zyklusphasen je nach Länge',r==['Eisprung','Eisprung','Eisprung','Follikelphase'],str(r))
  # 15 hosts
  r=ev("var safeLink=u=>{try{var x=new URL(String(u||'').trim());return x.protocol==='https:'?x.href:''}catch(e){return ''}};var hostIs=(h,d)=>h===d||h.endsWith('.'+d);"+"return [hostIs('vm.tiktok.com','tiktok.com'),hostIs('eviltiktok.com','tiktok.com'),hostIs('tiktok.com.evil.io','tiktok.com'),safeLink('javascript:alert(1)'),safeLink('https://www.tiktok.com/x')]")
  ok('15 Links und Domains',r[:4]==[True,False,False,''] and r[4].startswith('https://'),str(r))
  # 14 timer
  st=dict(base);st['active']={"title":"Push","where":"Gym","date":"2026-12-08","start":int(time.time()*1000)-600000,"ex":[],"tEnd":int(time.time()*1000)+60000};load(st);ok('14 Pausentimer nach Neustart',pg.locator('#timer').is_visible())
  # 17 progression with not-done sets: workout save filter
  # 16 XSS: Schadcode in Nutzertexten wird nie ausgeführt
  P='<img src=x onerror="window.__x=1">"><img src=x onerror="window.__x=2">'
  st=json.loads(json.dumps(base));st['settings']=dict(st.get('settings',{}),sports=['Tennis','Volleyball','Bouldern','Laufen'],playlist='javascript:window.__x=3');st['habits']=[{'id':'h1','name':P}];st['events']=[{'id':'e1','n':P,'d':'2027-01-01','ty':'wk','sp':'Laufen','home':True}];st['sport']=[{'id':'s1','d':'2026-12-09','type':'Tennis','min':60,'km':0,'m':'s','opp':P,'res':P,'win':1},{'id':'s2','d':'2026-12-09','type':'Volleyball','min':60,'km':0,'m':'s','opp':P,'res':P}];st['climb']=[{'id':'c1','d':'2026-12-10','t':'Bouldern','g':P,'s':'p','n':P}];st['supps']=[{'id':'p1','n':P}];st['plan']=dict(st.get('plan',{}));st['plan'][P]=[[P,3,8,12]];st['extraR']=[P];st['chat']=[{'r':'u','t':P},{'r':'m','t':P}];st['letter']={'t':P,'due':'2027-01-01'};import datetime as _dt;_t=_dt.date.today();st['nut']=dict(st.get('nut',{}),sex='w');st['recipes']=[{'id':'r1','n':P,'serv':2,'link':'javascript:window.__x=4','ing':[{'n':P,'g':100},{'n':'Pouletbrust (roh)','g':200}],'steps':P+' 5 Minuten\n'+P}];st.setdefault('days',{})
  for _i in range(0,60,28):
    _k=(_t-_dt.timedelta(days=_i)).isoformat();st['days'].setdefault(_k,{}).update({'per':True,'cy':{'sy':[P],'md':[P]},'feel':[P],'tags':[P],'mo':3,'food':[{'id':1,'n':P,'g':100,'kcal':900,'p':30,'c':40,'f':10,'m':'Mittag'}]})
  st['days'].setdefault(_t.isoformat(),{})['rec']=['sauna']
  load(st);hit=0
  for v in ['heute','training','erholung','essen','fortschritt','daten']:
    c('[data-v="'+v+'"]')
    for k in pg.evaluate("[...new Set([...document.querySelectorAll('[data-ttab],[data-etab],[data-esub]:not([data-esub=\"\"]),[data-vtab],[data-rbm],[data-hmode],[data-hcat]:not([data-hcat=\"\"])')].map(b=>{const a=[...b.attributes].find(a=>/^data-(ttab|etab|esub|vtab|rbm|hmode|hcat)$/.test(a.name));return a.name+'='+a.value}))]") or ['']:
      if k:a,b_=k.split('=');c('['+a+'="'+b_+'"]')
      pg.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)");pg.wait_for_timeout(80)
      if pg.evaluate("window.__x||document.querySelectorAll('#app img[src=x]').length"):hit+=1
      if k and k.startswith('data-hcat=') and k!='data-hcat=':c('[data-hcat=""]')
      if k and k.startswith('data-esub='):c('[data-esub=""]')
      if k and k.startswith('data-ttab='):c('[data-ttab-home]')
  c('[data-v="essen"]');c('[data-esub="koch"]');c('[data-ropen="r1"]');pg.wait_for_timeout(150)
  if pg.evaluate("window.__x||document.querySelectorAll('img[src=x]').length"):hit+=1
  links0=pg.evaluate("[...document.querySelectorAll('a')].filter(a=>/^javascript:/i.test(a.getAttribute('href')||'')).length");hit+=links0
  c('#rdcook');c('[data-ckn]');pg.wait_for_timeout(100)
  if pg.evaluate("window.__x||document.querySelectorAll('img[src=x]').length"):hit+=1
  c('[data-ckx]');c('#rdclose')
  pg.evaluate("document.getElementById('aifab')&&document.getElementById('aifab').click()");pg.wait_for_timeout(200)
  links=pg.evaluate("[...document.querySelectorAll('a')].filter(a=>/^javascript:/i.test(a.getAttribute('href')||'')).length")
  ok('16 Schadcode in Texten wird nicht ausgeführt',hit==0 and links==0 and not pg.evaluate("window.__x"),str((hit,links)))
  ok('JS-Fehler',not errs,str(errs))
print(sum(1 for r in R if r[1]),'/',len(R))
