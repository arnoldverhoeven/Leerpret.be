# Turbo Tables – de app

De app is hetzelfde spel als op https://leerpret.be/george/turbo-tables. Alle spelcode staat in `../george/turbo-tables/`. Wat je daar aanpast, komt in de website én in de app. Deze map pakt het spel in als app voor Android en iOS (Capacitor), net zoals `../rex-rangers-app/` dat doet voor Rex Rangers.

- App-id (Android en iOS): `be.agvit.turbotables`
- Privacyverklaring: https://leerpret.be/turbo-tables/privacy
- Samen spelen gebruikt het Supabase-project **Leerpret** (dezelfde spelersnamen als de andere games; Realtime-kanalen `turbotables-XXXX`).
- Contact in de winkels: arnold.verhoeven@agv-it.be
- Het spel heeft WebGL 2 (OpenGL ES 3) nodig; Android vraagt dat in het manifest.

## Bouwen

GitHub bouwt de app in de cloud (`.github/workflows/turbo-tables.yml`).
- Bij elke push naar `george/turbo-tables/` of `turbo-tables-app/`: enkel bouwen en controleren.
- Nieuwe versie in de winkels: **GitHub → Actions → Turbo Tables app → Run workflow**. Die zet de AAB op de tak `play-aab-turbotables` (om in Play Console te uploaden) en de iOS-versie in TestFlight.
- Iconen en opstartscherm: `python3 store/iconen.py icoon.png` maakt alle maten uit één vierkant icoon (het icoon komt overal volledig in beeld, niet ingezoomd).
- Test in de simulator: `.github/workflows/turbo-tables-test.yml` (de app speelt zichzelf met `store/demo-tour.js`; handig voor een video voor App Review).

## Gratis en betalend

- Gratis: Waffle Valley, Bubble Bath en Toybox Town, alle maaltafels (met delen), de Grand Prix om de Waffle Cup, het racedorp, de garage en samen spelen (op één scherm en online).
- Eenmalige aankoop (niet-verbruikbaar, `be.agvit.turbotables.full`, €2,99): Candy Canyon, Lava Loop, Penguin Peak, Spooky Castle en Cosmic Coaster, met de Volcano Cup en de Moon Cup.
- In betalende werelden kan je telkens 30 seconden rondrijden, daarna komt het ontgrendelscherm.
- Knop **Restore purchase** en een beoordelingscode voor de reviewers: **61937284** (knop 🔑 Code in het ontgrendelscherm).
- Op leerpret.be is alles gratis.

## Winkelteksten

In zeven talen in `store/winkelteksten.json` (naam, ondertitel, korte beschrijving, trefwoorden, promotekst en beschrijving). Banner voor Play: `store/play-feature-1024x500.png`.

**Review notes:** No account or login is needed. Tap "Let's race!", choose tables and press Start. To unlock the paid worlds without buying: tap "Let's race!", choose a locked world (for example Candy Canyon), tap "🔓 Unlock", then "🔑 Code" and enter 61937284. You can also tap "Look for 30 seconds" first. Playing together online uses a 4-letter code that players share themselves; player names are made of fixed words and there is no chat.
