# Kiest op een echte Android-emulator een geboortedatum met de drie lijstjes en bewaart een kind (voorbeeldgezin, geen account).
import subprocess as s, time, re, os
P='be.agvit.wisselweek'; os.makedirs('beelden',exist_ok=True); n=[0]
def a(*c): return s.run(['adb',*c],capture_output=True,text=True).stdout
def foto(t):
    n[0]+=1; open(f'beelden/{n[0]:02d}-{t}.png','wb').write(s.run(['adb','exec-out','screencap','-p'],capture_output=True).stdout)
def boom():
    a('shell','uiautomator','dump','/sdcard/u.xml'); return a('shell','cat','/sdcard/u.xml')
def zoek(t,heel=0):
    for m in re.finditer(r'<node[^>]*?>',boom()):
        q=m.group(0); w=[re.search(k+r'="([^"]*)"',q).group(1) for k in ('text','content-desc')]
        if (t in w) if heel else any(t.lower() in x.lower() for x in w):
            b=list(map(int,re.findall(r'\d+',re.search(r'bounds="([^"]*)"',q).group(1))))
            if b[2]>b[0] and b[3]>b[1]: return b
def tik(t,heel=0,keer=6):
    for i in range(keer):
        b=zoek(t,heel)
        if b: a('shell','input','tap',str((b[0]+b[2])//2),str((b[1]+b[3])//2)); print('tik',t,b); time.sleep(2); return 1
        time.sleep(2)
    print('NIET GEVONDEN',t, re.findall(r'text="([^"]+)"',boom())[:40]); foto('mis-'+re.sub(r'\W','',t)); return 0
def teksten(): return [x for x in re.findall(r'text="([^"]+)"',boom()) if x.strip()]
a('logcat','-c'); a('shell','monkey','-p',P,'-c','android.intent.category.LAUNCHER','1'); time.sleep(20); foto('start')
print('begin',teksten()[:12])
if zoek('Maak je account'): tik('Sluiten')
tik('Toevoegen',keer=3) or tik('+',1); foto('plus'); tik('Kind toevoegen') or tik('Kind'); foto('kind')
print('formulier',teksten()[:30])
b=zoek('Voornaam')
if b: a('shell','input','tap',str((b[0]+b[2])//2),str(b[3]+60)); time.sleep(1); a('shell','input','text','Noor'); time.sleep(1); a('shell','input','keyevent','KEYCODE_BACK'); time.sleep(2)
foto('naam')
for leeg,keuze in (('Jaar','2018'),('Maand','05'),('Dag','09')):
    tik(leeg); foto('lijst-'+leeg.lower()); print(leeg,'keuzes',teksten()[:16]); tik(keuze,1)
foto('gekozen'); print('gekozen',teksten()[:30])
tik('Bewaren'); time.sleep(2); foto('bewaard'); t=teksten(); print('na bewaren',t[:40])
print('GOED' if any('9 mei 2018' in x for x in t) or 'Noor' in ' '.join(t) else 'FOUT')
print('crash:', [l for l in a('logcat','-d','-b','crash').splitlines() if P in l][:10])
