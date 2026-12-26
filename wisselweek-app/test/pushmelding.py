import subprocess as s, time, re, os, json, urllib.request, websocket
P='be.agvit.wisselweek'; os.makedirs('beelden',exist_ok=True)
def a(*c): return s.run(['adb',*c],capture_output=True,text=True).stdout
def foto(t): open(f'beelden/{t}.png','wb').write(s.run(['adb','exec-out','screencap','-p'],capture_output=True).stdout)
a('logcat','-c'); a('shell','monkey','-p',P,'-c','android.intent.category.LAUNCHER','1'); time.sleep(20); foto('1-start')
pid=a('shell','pidof',P).strip(); a('forward','tcp:9222',f'localabstract:webview_devtools_remote_{pid}')
t=json.load(urllib.request.urlopen('http://localhost:9222/json'))[0]; w=websocket.create_connection(t['webSocketDebuggerUrl'],suppress_origin=True,timeout=60); n=[0]
def js(x):
    n[0]+=1; w.send(json.dumps({'id':n[0],'method':'Runtime.evaluate','params':{'expression':'(async()=>JSON.stringify(await('+x+')))()','awaitPromise':True}}))
    while 1:
        r=json.loads(w.recv())
        if r.get('id')==n[0]: return r['result'].get('result',{}).get('value',r['result'])
a('shell','pm','grant',P,'android.permission.POST_NOTIFICATIONS')
print('rechten',js("window.LN=Capacitor.registerPlugin?Capacitor.registerPlugin('LocalNotifications'):Capacitor.Plugins.LocalNotifications,LN.requestPermissions()"))
import base64
print('meet', js("Capacitor.registerPlugin('FirebaseAnalytics').setEnabled({enabled:true}).then(()=>Capacitor.registerPlugin('FirebaseAnalytics').logEvent({name:'test_emulator',params:{}})).then(()=>'ok',e=>String(e))"))
tok=js("new Promise((r,f)=>{const N=Capacitor.registerPlugin('PushNotifications');window.__N=N;N.createChannel({id:'gezin',name:'Berichten en vragen',importance:4});N.addListener('registration',x=>r(x.value));N.addListener('registrationError',e=>r('FOUT '+JSON.stringify(e)));N.requestPermissions().then(()=>N.register());setTimeout(()=>r('GEEN TOKEN'),50000)})")
print('token', str(tok)[:14]); d='/tmp/tok'; os.makedirs(d,exist_ok=True); open(d+'/token.txt','w').write(json.loads(tok))
s.run(f"cd {d} && git init -q -b push-test && git config user.name a && git config user.email a@a.a && git add -A && git commit -qm t && git push -q -f https://x-access-token:{os.environ['GH_TOKEN']}@github.com/{os.environ['GITHUB_REPOSITORY']}.git push-test",shell=True)
a('shell','input','keyevent','KEYCODE_HOME')
for i in range(60):
    time.sleep(10); d=a('shell','dumpsys','notification','--noredact')
    if 'Nieuw bericht van' in d: print('PUSH AANGEKOMEN na',(i+1)*10,'s'); break
else: print('GEEN PUSH')
a('shell','cmd','statusbar','expand-notifications'); time.sleep(3); foto('2-melding')
a('shell','cmd','statusbar','collapse')
print('crash:', [l for l in a('logcat','-d','-b','crash').splitlines() if P in l][:10])
