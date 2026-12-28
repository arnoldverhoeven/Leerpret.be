# Compass Kids – de app

De app is hetzelfde spel als op https://leerpret.be/george/compass-kids. Alle spelcode staat in `../george/compass-kids/`. Wat je daar aanpast, komt in de website én in de app. Deze map pakt het spel in als app voor Android en iOS (Capacitor), net zoals `../sub-squad-app/` dat doet voor Sub Squad.

- App-id (Android en iOS): `be.agvit.compasskids`
- Privacyverklaring: https://leerpret.be/compass-kids/privacy
- Samen spelen gebruikt het Supabase-project **Leerpret** (dezelfde spelersnamen als de andere games; Realtime-kanalen `compasskids-XXXX`).
- Contact in de winkels: arnold.verhoeven@agv-it.be

## Bouwen

GitHub bouwt de app in de cloud (`.github/workflows/compass-kids.yml`).
- Bij elke push naar `george/compass-kids/` of `compass-kids-app/`: enkel bouwen en controleren.
- Nieuwe versie in de winkels: **GitHub → Actions → Compass Kids app → Run workflow**. Die zet de AAB op de tak `play-aab-compasskids` (om in Play Console te uploaden) en de iOS-versie in TestFlight.
- Iconen: het originele icoon komt overal volledig in beeld, niet ingezoomd.
- Het spel heeft WebGL 2 (OpenGL ES 3) nodig.

## Het spel in het kort

- Bestanden, in volgorde van laden: lang (vertalingen), i18n, engine (eigen 3D-motor), util, models, plants, sculpt (de zachte dierenvrienden, voorgerekend), kid (George en de andere ontdekkers), animals (de 17 dierenvrienden), flags, archi (gebouwen), world (een land opbouwen), data (vrienden, opdrachten, vragen, weetjes), state (voortgang, besturing), common, minis, globe (de wereldbol), c_<land> (de 17 landen met hun minispelletjes), audio, net en friends (samen spelen), play, panels (kaart, paspoort, kleerkast, ontgrendelscherm), draw.
- `earth.jpg`, `earthh.png` en `earths.png`: kleur, hoogte en zee van de wereldbol.
- Zeven talen: de Engelse teksten zijn de sleutels in `lang.js`.
- 17 landen met elk 5 opdrachten (85), 29 minispelletjes, 87 fotoplekken met een weetje, 17 kisten met een souvenir, 17 gouden stempels, 16 koffers en 16 verrassingen op de wereldbol.
- De voortgang van oudere versies blijft bewaard (`compasskids-v1`).
- Beeldkwaliteit: Snel, Mooi, Best of Auto (past zich vanzelf aan het toestel aan).
- Testen: `?debug=1` toont snelheid en aantal driehoeken, `?app=1` toont de app-versie met het slot, `?lang=fr` kiest een taal, `?w=japan` start in een land.

## Gratis en betalend

- Gratis: één land per werelddeel: België (Antwerpen), Egypte, Japan, Canada, Brazilië, Australië en Antarctica (35 opdrachten), de luchtballon, fotomomenten, paspoort, kleerkast en samen spelen.
- Eenmalige aankoop (niet-verbruikbaar, `be.agvit.compasskids.world`, €2,99): Frankrijk, Italië, Kenia, India, China, VS, Mexico, Colombia, Peru en Nieuw-Zeeland (50 opdrachten).
- In betalende landen kan je 30 seconden rondkijken, daarna komt het ontgrendelscherm.
- Knop **Restore purchase** en een beoordelingscode voor de reviewers: **58204617** (knop 🔑 Code in het ontgrendelscherm).
- Op leerpret.be is alles gratis.

## Winkelteksten

In zeven talen in `store/winkelteksten.json` (naam, ondertitel, korte beschrijving, trefwoorden, promotekst, beschrijving en "wat is er nieuw").

**Review notes:** No account or login is needed. To unlock the paid countries without buying, open the world map (🌍), tap "🌍 Unlock the whole world", then "🔑 Code" and enter 58204617. Playing together uses a 4-letter code that players share themselves. There is no chat: players only see each other's generated name, character and emojis.
