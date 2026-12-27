# Two players race each other over the real live server (Supabase Realtime). Runs in GitHub Actions (turbo-tables-net.yml).
# The names are made up here, so no player name is stored.
import asyncio, time, sys
from playwright.async_api import async_playwright
U = 'http://127.0.0.1:8080/george/turbo-tables/index.html?lang='
PREP = """()=>{ const rq=window.requestAnimationFrame.bind(window); window.requestAnimationFrame=f=>f===mainLoop?0:rq(f); window.__run=(sec)=>{ const n=Math.max(1,Math.round(sec*30)); for(let k=0;k<n;k++){ const q=E.render; E.render=()=>{E.list.length=0;E.rC=0;E.lights.length=0;}; stepScene(sec/n); E.render=q; } };
 NET.check=()=>Promise.resolve(true); NET.claim=(a,b,c)=>Promise.resolve({id:'test-'+Math.random().toString(36).slice(2,10),naam:a+' '+b+' '+c,geheim:'x'}); }"""
async def main():
    ok = True
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); P = []
        for k in range(2):
            c = await b.new_context(viewport={'width': 640, 'height': 360}); pg = await c.new_page()
            pg.on('pageerror', lambda e, k=k: print('ERR', k, str(e)[:500])); pg.on('console', lambda m, k=k: print('LOG', k, m.text[:300]) if m.type == 'error' else None)
            await pg.goto(U + ('nl' if k == 0 else 'en')); await pg.wait_for_function("typeof MODE!=='undefined' && MODE==='title' && document.querySelector('#laad').classList.contains('dicht')", timeout=180000); await pg.evaluate(PREP); P.append(pg)
        A, B = P
        for pg, kid, kart in ((A, 'george', 'toilet'), (B, 'rania', 'duck')):
            await pg.evaluate("([k,q])=>{ S.kid=k; S.kart=q; ME=null; openFriends(); }", [kid, kart]); await pg.click('#samen .rij .k:nth-child(2)'); await asyncio.sleep(.3); await pg.click('#samen .k.ja'); await asyncio.sleep(.6)
        t = time.time(); await A.click('#samen .k.ja'); await A.wait_for_function("()=>NETS&&NETS.kamer&&spView==='lobby'", timeout=30000); code = await A.evaluate("()=>NETS.code"); print('room open after', round(time.time() - t, 1), 's')
        await B.click('#samen .rij .k:nth-child(2)'); await asyncio.sleep(.3); await B.fill('#sIn', code); await B.click('#samen .k.ja')
        for pg in P: await pg.wait_for_function("()=>NETS&&NETS.L.length===2", timeout=30000)
        print('both in the room', await A.evaluate("()=>NETS.L.map(q=>q.name).join(', ')"))
        await A.click('#samen .k.ja'); await asyncio.sleep(.4); await A.click('#bGo')
        for pg in P: await pg.wait_for_function("MODE==='race' && document.querySelector('#laad').classList.contains('dicht')", timeout=120000)
        ST = "()=>({ph:RC.ph,go:RC.cfg.netGo,t:Math.round(RC.R.time*10)/10,R:RC.R.R.map(r=>[r.kind,r.uid||r.kart,Math.round(r.d*10)/10,r.fin?Math.round(r.ft*10)/10:0])})"
        t0 = last = time.time(); mx = 0; q = 0
        while time.time() - t0 < 300:
            now = time.time(); dt = min(.5, now - last); last = now; q += 1
            await asyncio.gather(*[pg.evaluate("(s)=>{ if (RC.R) RC.R.auto=1; __run(s); }", dt) for pg in P])
            if q % 25 == 0 and (await A.evaluate("()=>MODE")) == 'race' and (await B.evaluate("()=>MODE")) == 'race':
                a, c = await asyncio.gather(A.evaluate(ST), B.evaluate(ST))
                me = [r for r in a['R'] if r[0] == 'me'][0]; other = [r for r in c['R'] if r[0] == 'net' and r[1] == me[1]]
                d = abs(me[2] - other[0][2]) if other else -1; mx = max(mx, d if a['t'] > 3 else 0)
                if q % 100 == 0: print(round(now - t0), 's', a['ph'], a['go'], c['go'], 'A at', me[2], 'as seen by B', other[0][2] if other else None)
            m = [await pg.evaluate("()=>MODE") for pg in P]
            if m == ['podium', 'podium']: print('finished after', round(time.time() - t0), 's'); break
            await asyncio.sleep(max(0, .1 - (time.time() - now)))
        else: ok = False; print('NOT FINISHED', m)
        print('largest difference in metres', round(mx, 1)); await asyncio.sleep(2)
        for pg in P: await pg.evaluate("()=>__run(1.5)"); print((await pg.evaluate("()=>document.querySelector('#uit').innerText")).replace('\n', ' | ')[:300])
        await B.evaluate("()=>{ leaveRoom(); closeFriends(); }"); await asyncio.sleep(3); n = await A.evaluate("()=>NETS?NETS.L.length:-1"); print('players left in the room', n); ok = ok and n == 1 and mx < 25
        await b.close()
    print('RESULT', 'GOOD' if ok else 'BAD'); sys.exit(0 if ok else 1)
asyncio.run(main())
