import subprocess as s, time, re, os
P='be.agvit.wisselweek'; os.makedirs('beelden',exist_ok=True); n=[0]
def a(*c): return s.run(['adb',*c],capture_output=True,text=True).stdout
def foto(t):
    n[0]+=1; open(f'beelden/{n[0]:02d}-{t}.png','wb').write(s.run(['adb','exec-out','screencap','-p'],capture_output=True).stdout)
def boom():
    a('shell','uiautomator','dump','/sdcard/u.xml'); return a('shell','cat','/sdcard/u.xml')
def tik(t):
    for i in range(8):
        x=boom()
        for m in re.finditer(r'<node[^>]*?>',x):
            q=m.group(0); v=re.search(r'text="([^"]*)"',q).group(1)+' '+re.search(r'content-desc="([^"]*)"',q).group(1)
            if t.lower() in v.lower():
                b=list(map(int,re.findall(r'\d+',re.search(r'bounds="([^"]*)"',q).group(1))))
                if b[2]>b[0] and b[3]>b[1]:
                    a('shell','input','tap',str((b[0]+b[2])//2),str((b[1]+b[3])//2)); print('tik',t,b); return 1
        time.sleep(3)
    print('NIET GEVONDEN',t); print(re.findall(r'text="([^"]+)"',boom())[:40]); return 0
def voor(): return re.findall(r'mCurrentFocus=.*|topResumedActivity=.*',a('shell','dumpsys','activity','activities')+a('shell','dumpsys','window'))[:2]
a('logcat','-c')
# Chrome eenmalig instellen, zoals op een gewone telefoon
a('shell',"am start -a android.intent.action.VIEW -d https://wisselweek.be com.android.chrome"); time.sleep(25)
for t in ('Use without an account','No thanks','Got it','Continue'):
    if t.lower() in boom().lower(): tik(t); time.sleep(6)
foto('chrome-klaar'); print('chrome',voor())
# Tweede ronde: Chrome is nu ingesteld, zoals bij een gewone gebruiker
def taken(): print('taken:', [l.strip()[:150] for l in a('shell','dumpsys','activity','activities').splitlines() if re.search(r'\* Hist|\* Task\{',l)][:14])
for ronde in (2,3):
    a('shell','am','force-stop',P); a('shell','input','keyevent','KEYCODE_HOME'); time.sleep(2)
    a('shell','monkey','-p',P,'-c','android.intent.category.LAUNCHER','1'); time.sleep(15)
    foto(f'app{ronde}')
    if 'Verder met Google' not in boom(): tik('Begin met jouw gezin'); time.sleep(4)
    foto(f'account{ronde}')
    tik('Google'); time.sleep(20); foto(f'google{ronde}'); print(ronde,'google open',voor()); taken()
    if ronde==2 and 'Google' in boom(): pass
    # de browser stuurt na het inloggen deze link; de code is bewust ongeldig
    print(a('shell',"am start -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d 'be.agvit.wisselweek://login?code=test-ongeldig'").strip())
    for w in (2,6): time.sleep(w); foto(f'terug{ronde}'); print(ronde,'terug',voor())
    taken(); print(re.findall(r'text="([^"]+)"',boom())[:30])
for t in ('Kalender','Kosten','Berichten'): tik(t); time.sleep(3); foto(t.lower())
print('webweergave', re.findall(r'versionName=\S+',a('shell','dumpsys','package','com.google.android.webview'))[:1])
print('fouten:', [l[:220] for l in a('logcat','-d').splitlines() if re.search(r'Capacitor|Browser|CustomTab',l) and re.search(r' [EW] ',l)][:20])
print('crash:', [l for l in a('logcat','-d','-b','crash').splitlines() if P in l][:10])
