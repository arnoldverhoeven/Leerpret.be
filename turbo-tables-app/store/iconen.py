# Maakt alle iconen en opstartschermen van de app uit één vierkant icoon (1024 x 1024 of groter).
# Gebruik: python3 store/iconen.py icoon.png [logo.png]
# Het icoon komt overal volledig in beeld (niet ingezoomd), ook in de ronde Android-uitsnede.
import sys, os
from PIL import Image, ImageDraw, ImageFilter
HIER = os.path.dirname(os.path.abspath(__file__)); APP = os.path.dirname(HIER); os.chdir(APP)
BLAUW = (0x1d, 0x2a, 0x5e)
ic = Image.open(sys.argv[1]).convert('RGB'); n = min(ic.size); ic = ic.crop(((ic.width - n) // 2, (ic.height - n) // 2, (ic.width + n) // 2, (ic.height + n) // 2)).resize((1024, 1024), Image.LANCZOS)
logo = Image.open(sys.argv[2] if len(sys.argv) > 2 else 'store/logo.png').convert('RGBA')
R = 'android/app/src/main/res/'
def rond(im, r):  # ronde hoeken (r = deel van de breedte), 4x scherper berekend
    w = im.width; m = Image.new('L', (w * 4, w * 4), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w * 4 - 1, w * 4 - 1), int(w * 4 * r), fill=255); o = im.convert('RGBA'); o.putalpha(m.resize((w, w), Image.LANCZOS)); return o
# achtergrondlaag van Android: 108 van de 108 dp, het masker toont er 72. Het hele icoon staat in die 72, de rand is een vage verlenging
def laag(s):
    k = round(s * 74 / 108); a = ic.resize((k, k), Image.LANCZOS); b = ic.resize((s, s), Image.LANCZOS).filter(ImageFilter.GaussianBlur(s / 14)); p = (s - k) // 2
    m = Image.new('L', (k, k), 0); d = max(2, k // 26); ImageDraw.Draw(m).rectangle((d, d, k - d - 1, k - d - 1), fill=255); b.paste(a, (p, p), m.filter(ImageFilter.GaussianBlur(d / 2))); return b
ic.save('assets/icon-only.png'); laag(1024).save('assets/icon-background.png'); Image.new('RGBA', (1024, 1024), (0, 0, 0, 0)).save('assets/icon-foreground.png')
ic.save('ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png'); ic.save('store/icoon-1024.png'); ic.resize((512, 512), Image.LANCZOS).save('store/icoon-512.png')
for q, k in (('ldpi', .75), ('mdpi', 1), ('hdpi', 1.5), ('xhdpi', 2), ('xxhdpi', 3), ('xxxhdpi', 4)):
    s, g = round(48 * k), round(108 * k); d = f'{R}mipmap-{q}/'
    rond(ic.resize((s, s), Image.LANCZOS), .19).save(d + 'ic_launcher.png'); rond(ic.resize((s, s), Image.LANCZOS), .5).save(d + 'ic_launcher_round.png'); laag(g).save(d + 'ic_launcher_background.png'); Image.new('RGBA', (g, g), (0, 0, 0, 0)).save(d + 'ic_launcher_foreground.png')
x = '<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n    <background android:drawable="@mipmap/ic_launcher_background" />\n    <foreground android:drawable="@mipmap/ic_launcher_foreground" />\n</adaptive-icon>\n'
for f in ('ic_launcher', 'ic_launcher_round'): open(f'{R}mipmap-anydpi-v26/{f}.xml', 'w').write(x)
# opstartscherm: nachtblauw met het logo in het midden
def splash(w, h):
    s = Image.new('RGB', (w, h), BLAUW); k = min(w * .62, h * .62 * logo.width / logo.height, 1500) / logo.width; l = logo.resize((max(1, round(logo.width * k)), max(1, round(logo.height * k))), Image.LANCZOS); s.paste(l, ((w - l.width) // 2, (h - l.height) // 2), l); return s
g = Image.new('RGB', (2732, 2732), BLAUW); k = 1000 / logo.width; l = logo.resize((1000, round(logo.height * k)), Image.LANCZOS); g.paste(l, ((2732 - 1000) // 2, (2732 - l.height) // 2), l); g = g.quantize(255, dither=Image.Dither.NONE).convert('RGB')
for f in ('assets/splash.png', 'assets/splash-dark.png'): g.save(f, optimize=True)
d = 'ios/App/App/Assets.xcassets/Splash.imageset/'
for f in os.listdir(d):
    if f.endswith('.png'): g.save(d + f, optimize=True)
M = {'drawable': (320, 480), 'land-ldpi': (320, 240), 'land-mdpi': (480, 320), 'land-hdpi': (800, 480), 'land-xhdpi': (1280, 720), 'land-xxhdpi': (1600, 960), 'land-xxxhdpi': (1920, 1280), 'port-ldpi': (240, 320), 'port-mdpi': (320, 480), 'port-hdpi': (480, 800), 'port-xhdpi': (720, 1280), 'port-xxhdpi': (960, 1600), 'port-xxxhdpi': (1280, 1920)}
for q, (w, h) in M.items(): splash(w, h).save(f"{R}{'drawable' if q == 'drawable' else 'drawable-' + q}/splash.webp", quality=88)
print('iconen en opstartschermen klaar')
