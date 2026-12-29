# rec.py <game> [shots,..]   env PRE=1 small and 8 pictures a shot (sheet only)
import asyncio,sys,os,re,time,base64,subprocess
from playwright.async_api import async_playwright
g=sys.argv[1]; only=sys.argv[2].split(',') if len(sys.argv)>2 and '/' not in sys.argv[2] else None; PART=[int(x) for x in sys.argv[2].split('/')] if len(sys.argv)>2 and '/' in sys.argv[2] else None; PRE=os.environ.get('PRE'); H='/home/claude/'
DIR={'tc':'tacos','wi':'wacky','ph':'planet-hop','ss':'sub-squad','ck':'compass-kids','rw':'robo-wobble','rr':'rex-rangers','ff':'football-fame','tt':'turbo-tables'}[g]; W0={'tc':'school','wi':'coconut','ph':'cheese','ss':'cheese','ck':'belgium','rw':'junk'}.get(g,'')
rd=lambda f: open(H+f).read()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        w,h,k=(1920,1200,1) if not PRE else (480,300,1)
        c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=k); pg=await c.new_page(); pg.set_default_timeout(600000); pg.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        if g=='ff':
            async def h(q):
                t=rd('wt/george/football-fame/world.js').replace("'SHOPZO.BE'","'LET\u2019S GO!'").replace("'shop online'","'play fair'").replace('App Store · Google Play','fun for kids').replace("'HOVE SPORT'","'FOOTBALL FAME'").replace("'LEERPRET.BE'","'LEARN AND PLAY'").replace('C.name.toUpperCase()',"'FOOTBALL FAME'"); await q.fulfill(body=t,content_type='application/javascript')
            await pg.route('**/world.js*',h)
        if g in ('rr','ff','tt'):
            await pg.goto(f'http://127.0.0.1:8790/george/{DIR}/index.html?lang=en')
            await pg.wait_for_function("typeof MODE!=='undefined' && MODE==='title' && document.querySelector('#laad').classList.contains('dicht')" if g=='tt' else "typeof READY!=='undefined' && READY && document.querySelector('#laad').classList.contains('dicht')",timeout=200000)
            await pg.evaluate("()=>{ const s=document.createElement('style'); s.id='hid'; document.head.append(s); }")
            if g=='rr': await pg.evaluate('()=>{'+rd('rr/bot.js').replace('window.setTimeout=(f,t,...a)=>_st(f,(t||0)/10,...a);','')+'}')
            await pg.evaluate("k=>{ window.KK=k; "+rd(f'film/{g}_op.js')+" }",k); await pg.evaluate('()=>{'+rd('film/rec.js')+'}'); await pg.evaluate('()=>{'+rd(f'film/{g}.js')+'}')
        else:
            await pg.goto(f'http://127.0.0.1:8790/george/{DIR}/index.html?debug=1&w={W0}&lang=en'); await pg.wait_for_function("typeof READY!=='undefined' && READY && document.querySelector('#laad').classList.contains('dicht')",timeout=200000)
            await pg.evaluate("k=>{ const s=document.createElement('style'); s.textContent='body>*:not(canvas):not(script){visibility:hidden!important}*{animation:none!important;transition:none!important}'; s.id='hid'; document.head.append(s); S.q_=2; S.intro=true; E.setQ(2); (bakeNow=1); E.scale=1; E.resize=()=>{ const W_=Math.round(innerWidth*k), H=Math.round(innerHeight*k); if(E.w!==W_||E.h!==H){ E.cv.width=E.w=W_; E.cv.height=E.h=H; } }; document.querySelector('#start').click(); }",k)
            sn=rd(g+'/snap.js').replace("window.setTimeout=(f,t,...a)=>_st(f,(t||0)/10,...a);",""); await pg.evaluate('()=>{'+sn+'}'); await pg.evaluate("()=>{ READY=false; E.resize(); let n=0; while(makeLow(20)&&n++<60); }")
            await pg.evaluate('()=>{'+rd(g+'/scenes.js')+'}')
            for f in ('solve.js','jobs.js'):
                if os.path.exists(H+g+'/'+f): await pg.evaluate('()=>{'+rd(g+'/'+f)+'}')
            await pg.evaluate('()=>{'+rd('film/rec.js')+'}'); await pg.evaluate('()=>{'+rd(f'film/{g}.js')+'}')
        L=await pg.evaluate("()=>Object.entries(SHOTS).map(([k,v])=>[k,v.d||3])"); D=H+f'film/out/{g}'; os.makedirs(D,exist_ok=True)
        DOM={x for x in await pg.evaluate("()=>Object.keys(SHOTS).filter(k=>SHOTS[k].dom)")}
        async def grab(n):
            if n not in DOM: return await pg.evaluate("()=>FRAME(1)")
            await pg.evaluate("()=>FRAME(2)"); return base64.b64encode(await pg.screenshot(type='jpeg',quality=93))
        ORD=(await pg.evaluate("()=>ORDE")).split(); open(D+'/orde.txt','w').write(' '.join(ORD))
        keuze=only
        if PART: keuze=[x for i,x in enumerate(ORD) if i%PART[1]==PART[0]]
        if not keuze: keuze=ORD
        for n,d in L:
            await pg.evaluate("d=>{ document.querySelector('#hid').textContent='body>*:not(canvas):not(script)'+(d?':not(#merkers)':'')+'{visibility:hidden!important}*{animation:none!important;transition:none!important}#merkers b{font-size:'+Math.round(innerHeight*.036)+'px!important}'; }",n in DOM)
            if n not in keuze: continue
            t0=time.time(); r=await pg.evaluate("async n=>{ OFF(); window.BOTF=null; window.PRE_=null; window.STAT=0; window.ZM=1; window.KLOK=0; const q=SHOTS[n]; window.DUUR=q.d||3; const r=await q.go(); hintT=0; sayT=0; HUSH(); KLOK=0; window.CUT_=0; if(q.z) ZM=q.z; window.FDT=(q.slow||1)/30; STAT=q.s||0; for(let i=0;i<(q.warm||2);i++) FRAME(0); KLOK=0; return String(r); }",n)
            N=round(d*30); t1=time.time()
            if PRE:
                for i in range(N):
                    s=await grab(n) if i%(N//6)==0 else await pg.evaluate('()=>FRAME(0)')
                    if s: open(D+f'/p_{n}_{i//(N//6)}.jpg','wb').write(base64.b64decode(s))
            else:
                f=D+f'/{n}.tmp.mp4'; ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','14','-preset','veryfast','-pix_fmt','yuv420p','-r','30',f],stdin=subprocess.PIPE)
                for i in range(N): ff.stdin.write(base64.b64decode(await grab(n)))
                ff.stdin.close(); 
                if ff.wait()==0: os.replace(f,D+f'/{n}.mp4')
            print(g,n,r[:70],'setup',round(t1-t0,1),'film',round(time.time()-t1,1),'for',N,flush=True)
        await b.close()
asyncio.run(main())
