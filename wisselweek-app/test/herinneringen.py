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
print('gepland',js("LN.schedule({notifications:[{id:1,title:'Wisselweek',body:'Morgen mee: badmuts (Zwemmen, Mats).',schedule:{at:new Date(Date.now()+20000),allowWhileIdle:true},isExactNotification:false,extra:{tab:'nu'}},{id:2,title:'Wisselweek',body:'later',schedule:{at:new Date(Date.now()+864e5)},isExactNotification:false}]})"))
print('wacht',js("LN.getPending()"))
a('shell','input','keyevent','KEYCODE_HOME')
for i in range(20):
    time.sleep(15); d=a('shell','dumpsys','notification','--noredact')
    if 'Morgen mee' in d: print('getoond na ongeveer',(i+1)*15,'s'); break
else: print('NIET GETOOND')
a('shell','cmd','statusbar','expand-notifications'); time.sleep(3); foto('2-melding')
print('annuleren',js("LN.cancel({notifications:[{id:2}]}).then(()=>LN.getPending())"))
print('exacte wekker gevraagd:', 'SCHEDULE_EXACT_ALARM' in a('shell','dumpsys','package',P))
print('crash:', [l for l in a('logcat','-d','-b','crash').splitlines() if P in l][:10])
