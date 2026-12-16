#!/usr/bin/env python3
"""Maakt het wekelijkse app-rapport (PDF) voor de Leerpret-games.

Gebruik:  python3 rapport/weekrapport.py data.json "uit.pdf"
Zie rapport/voorbeeld-data.json voor de structuur. Een onbekend cijfer = null (toont "?").
"""
import html, json, pathlib, sys

HIER = pathlib.Path(__file__).resolve().parent
ROOT = HIER.parent
GAMES = {  # sleutel: (naam, icoon)
    'tacotijd': ('Taco Tijd', 'tacotijd-icoon.jpg'),
    'wackyisle': ('Wacky Isle', 'wackyisle-icoon.jpg'),
    'planethop': ('Planet Hop', 'planethop-icoon.jpg'),
    'subsquad': ('Sub Squad', 'subsquad-icoon.jpg'),
    'compasskids': ('Compass Kids', 'compasskids-icoon.jpg'),
}
e = html.escape


def getal(v):
    return '?' if v is None else ('–' if v == '-' else f'{v:,}'.replace(',', '.'))


def euro(v):
    if v is None: return '?'
    if v == 0 or v == '-': return '–'
    return '€' + f'{v:,.2f}'.replace(',', 'X').replace('.', ',').replace('X', '.')


def som(rows, k):
    vals = [r.get(k) for r in rows if r.get(k) not in (None, '-')]
    return sum(vals) if vals else None


def naam(r):
    return GAMES.get(r['game'], (r['game'], None))[0]


def tabel(rows):
    out = ['<table><tr><th>Game</th><th>Status</th><th>Downloads 7 d</th><th>Totaal</th><th>Kopers 7 d</th><th>Totaal</th><th>Omzet 7 d</th></tr>']
    for r in rows:
        cls = 'live' if r.get('status_type', 'live') == 'live' else 'review'
        out.append(f"<tr><td>{e(naam(r))}</td><td><span class='status {cls}'>{e(r.get('status',''))}</span></td>"
                   f"<td>{getal(r.get('dl7'))}</td><td>{getal(r.get('dl_tot'))}</td><td>{getal(r.get('kopers7'))}</td>"
                   f"<td>{getal(r.get('kopers_tot'))}</td><td>{euro(r.get('omzet7'))}</td></tr>")
    out.append(f"<tr class='totaal'><td>Totaal</td><td></td><td>{getal(som(rows,'dl7'))}</td><td>{getal(som(rows,'dl_tot'))}</td>"
               f"<td>{getal(som(rows,'kopers7'))}</td><td>{getal(som(rows,'kopers_tot'))}</td><td>{euro(som(rows,'omzet7'))}</td></tr></table>")
    return ''.join(out)


def grafiek(d):
    g = {r['game']: r.get('dl7') or 0 for r in d['winkels'].get('google', []) if isinstance(r.get('dl7'), int)}
    a = {r['game']: r.get('dl7') or 0 for r in d['winkels'].get('apple', []) if isinstance(r.get('dl7'), int)}
    keys = [k for k in GAMES if k in g or k in a] + [k for k in {**g, **a} if k not in GAMES]
    tot = {k: g.get(k, 0) + a.get(k, 0) for k in keys}
    mx = max(tot.values() or [1]) or 1
    out = ['<div class="grafiek">']
    for k in sorted(keys, key=lambda k: -tot[k]):
        t = tot[k]; n, ic = GAMES.get(k, (k, None))
        img = f'<img src="{(ROOT/"assets/games"/ic).as_uri()}" alt="">' if ic else ''
        gw = 100 * g.get(k, 0) / t if t else 0
        out.append(f'<div class="rij"><div class="naam">{img}{e(n)}</div><div class="balk" style="width:{max(100*t/mx,1):.1f}%">'
                   f'<div class="g" style="width:{gw:.1f}%"></div><div class="a" style="width:{100-gw:.1f}%"></div></div><div class="tot">{getal(t)}</div></div>')
    out.append('<div class="legende"><span><i style="background:var(--google)"></i>Google Play</span><span><i style="background:#4a4f63"></i>App Store</span></div></div>')
    return ''.join(out)


def tegels(k):
    dl, vor = k.get('downloads'), k.get('downloads_vorige')
    if dl is not None and vor:
        p = round(100 * (dl - vor) / vor)
        verschil = f"<span class='up'>▲ {p}%</span> t.o.v. vorige week" if p >= 0 else f"<span style='color:var(--red);font-weight:700'>▼ {-p}%</span> t.o.v. vorige week"
    else:
        verschil = 'eerste week' if not vor else ''
    conv = k.get('conversie')
    conv_s = '?' if conv is None else f'{conv:.1f}%'.replace('.', ',')
    t = [('Nieuwe downloads', getal(dl), verschil), ('Aankopen', getal(k.get('aankopen')), 'volledige versie, €2,99'),
         ('Omzet', euro(k.get('omzet')) if k.get('omzet') else '€0', 'betaald door klanten'), ('Koopt de volledige versie', conv_s, 'van de nieuwe spelers')]
    return '<div class="tegels">' + ''.join(f'<div class="tegel"><div class="label">{a}</div><div class="getal">{b}</div><div class="sub">{c}</div></div>' for a, b, c in t) + '</div>'


def main(data_path, pdf_path):
    d = json.loads(pathlib.Path(data_path).read_text(encoding='utf-8'))
    css = (HIER / 'weekrapport.css').read_text(encoding='utf-8')
    fonts = ROOT / 'george/compass-kids/fonts'
    css = css.replace('url(../george/compass-kids/fonts/baloo2-800.woff)', f'url({(fonts/"baloo2-800.woff").as_uri()})')
    css = css.replace('url(../george/compass-kids/fonts/baloo2-700.woff)', f'url({(fonts/"baloo2-700.woff").as_uri()})')
    voorbeeld = '<div class="voorbeeld">VOORBEELD: alle cijfers in dit rapport zijn verzonnen, om de opmaak te tonen.</div>' if d.get('voorbeeld') else ''
    sterren = lambda n: '★' * n + '☆' * (5 - n)
    reviews = ''.join(f"<div class='review-item'><span class='sterren'>{sterren(int(r['sterren']))}</span> <span class='bron'>{e(r['game'])} · {e(r['winkel'])}</span><br><q>{e(r['tekst'])}</q></div>" for r in d.get('reviews', [])) \
        or '<p style="margin:0;color:var(--muted)">Geen nieuwe reviews deze week.</p>'
    wie = {'claude': '<span class="wie claude">Claude kan dit doen</span>', 'arnold': '<span class="wie arnold">Arnold</span>', 'akkoord': '<span class="wie arnold">Jouw akkoord nodig</span>'}
    acties = ''.join(f"<div class='actie'><div class='ic'>{a.get('icoon','•')}</div><div><b>{e(a['titel'])}</b> {e(a.get('tekst',''))}{wie.get(a.get('wie'),'')}</div></div>" for a in d.get('acties', [])) \
        or '<p style="margin:0;color:var(--muted)">Niets bijzonders deze week.</p>'
    uitleg = ''.join(f'<li>{x}</li>' for x in d.get('goed_om_te_weten', []))
    uitleg += ('<li><b>Kopers:</b> het aantal mensen dat de volledige versie kocht (één aankoop van €2,99 per game).</li>'
               '<li><b>Omzet:</b> wat klanten betaalden. Apple en Google trekken daar btw en 15% commissie van af, dus wat je zelf ontvangt ligt lager.</li>'
               '<li><b>Op leerpret.be</b> zijn de games gratis; die spelers tellen hier niet mee.</li>')
    voet = lambda n: f'<div class="voet"><span>Leerpret games · wekelijks app-rapport{" · VOORBEELD" if d.get("voorbeeld") else ""}</span><span>Pagina {n} van 2</span></div>'
    doc = f"""<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8"><title>Wekelijks app-rapport</title><style>{css}</style></head><body>
<section class="page"><div class="kop"><div><h1>Wekelijks app-rapport</h1><div class="periode">Week van {e(d['periode'])}</div></div><div class="merk">Leer<span>pret</span> games</div></div>
{voorbeeld}{tegels(d['kpi'])}<p class="samenvatting">{d.get('samenvatting','')}</p>
<h2>Downloads deze week per game</h2>{grafiek(d)}
<h2><span class="winkel"><span class="dot" style="background:var(--google)"></span>Google Play</span></h2>{tabel(d['winkels'].get('google', []))}{voet(1)}</section>
<section class="page"><h2><span class="winkel"><span class="dot" style="background:#4a4f63"></span>App Store</span></h2>{tabel(d['winkels'].get('apple', []))}
<h2>Nieuwe reviews</h2><div class="blok">{reviews}</div><h2>Opvallend en acties</h2><div class="blok">{acties}</div>
<h2>Goed om te weten</h2><ul class="uitleg">{uitleg}</ul>{voet(2)}</section></body></html>"""
    tmp = pathlib.Path(pdf_path).with_suffix('.html'); tmp.write_text(doc, encoding='utf-8')
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page()
        pg.goto(tmp.resolve().as_uri()); pg.wait_for_timeout(800)
        h = pg.evaluate("[...document.querySelectorAll('.page')].map(s=>s.scrollHeight>s.clientHeight+2)")
        pg.pdf(path=str(pdf_path), format='A4', print_background=True, margin={'top': '0', 'bottom': '0', 'left': '0', 'right': '0'})
        b.close()
    tmp.unlink()
    print('TE LANG: maak teksten korter' if any(h) else 'OK', pdf_path)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
