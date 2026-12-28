# Sub Squad – de app

Alle spelcode staat in `../george/sub-squad/`. Wat je daar aanpast, komt in de website én in de app. Deze map pakt het spel in als app voor Android en iOS (Capacitor), net zoals `../planet-hop-app/` dat doet voor Planet Hop.

- App-id (Android en iOS): `be.agvit.subsquad`
- Privacyverklaring: https://leerpret.be/sub-squad/privacy
- Samen spelen gebruikt het Supabase-project **Leerpret** (dezelfde spelersnamen als de andere games; Realtime-kanalen `subsquad-XXXX`).
- Contact in de winkels: arnold.verhoeven@agv-it.be

## Bouwen

GitHub bouwt de app in de cloud (`.github/workflows/sub-squad.yml`).
- Bij elke push naar `george/sub-squad/` of `sub-squad-app/`: enkel bouwen en controleren.
- Nieuwe versie in de winkels: **GitHub → Actions → Sub Squad app → Run workflow**. Die zet de AAB op de tak `play-aab-subsquad` (om in Play Console te uploaden) en de iOS-versie in TestFlight.
- Iconen: het originele icoon komt overal volledig in beeld, niet ingezoomd.
- Het spel heeft WebGL 2 (OpenGL ES 3) nodig.

## Het spel in het kort

- Bestanden, in volgorde van laden: lang (vertalingen), i18n, engine (eigen 3D-motor), util, models, plants, ocean (de zee, het water en het licht), reef (koraal, wier en rotsen), sculpt (de zachte zeevrienden, voorgerekend), kid (George en de andere duikers), chars (de 10 zeevrienden en de duikboot), fish (de 48 zeedieren), data (vrienden, opdrachten, vragen, weetjes), state (voortgang, besturing), common, minis, sea (de open zee, de eilanden, de dolfijnenrit), p_<plek> (de 10 plekken met hun minispelletjes), audio, net en friends (samen spelen), play, panels (kaart, album, kleerkast, ontgrendelscherm), draw.
- Zeven talen: de Engelse teksten zijn de sleutels in `lang.js`.
- 10 plekken met samen 55 opdrachten, 21 minispelletjes, 48 zeedieren voor het album, 37 fotoplekken met een weetje, 15 babyschildpadjes, 10 gouden stickers, 10 schatkisten en 9 duikers.
- De voortgang van oudere versies blijft bewaard (`subsquad-v2`).
- Beeldkwaliteit: Snel, Mooi, Best of Auto (past zich vanzelf aan het toestel aan).
- Testen: `?debug=1` toont snelheid en aantal driehoeken, `?app=1` toont de app-versie met het slot, `?lang=fr` kiest een taal, `?w=pirate` start op een plek (cheese = Sunny Shallows, jelly = Kelp Forest, fizz = Coral Castle, disco = Jelly Lagoon, volcano = Volcano Vents, icecream = Frosty Fjord, dino = Treasure Trench, pirate = Shipwreck Bay, toy = Lost City, rainbow = Rainbow Reef).

## Gratis en betalend

- Gratis: Sunny Shallows, Kelp Forest en Coral Castle (15 opdrachten, 7 minispelletjes), de hele open zee, de duikboot, de eilanden, het album, de kleerkast en samen spelen.
- Eenmalige aankoop (niet-verbruikbaar, `be.agvit.subsquad.ocean`, €2,99): Jelly Lagoon, Volcano Vents, Frosty Fjord, Treasure Trench, Shipwreck Bay, Lost City en Rainbow Reef (40 opdrachten).
- In betalende plekken kan je 30 seconden rondkijken, daarna komt het ontgrendelscherm.
- Knop **Restore purchase** en een beoordelingscode voor de reviewers: **58204617** (knop 🔑 Code in het ontgrendelscherm).

## Winkelteksten

In zeven talen in `store/winkelteksten.json` (naam, ondertitel, korte beschrijving, trefwoorden, promotekst, beschrijving en "wat is er nieuw").

**Review notes:** No account or login is needed. To unlock the paid places without buying, open the map (🗺️), tap "🌊 Unlock the whole ocean", then "🔑 Code" and enter 58204617. Playing together uses a 4-letter code that players share themselves. There is no chat: players only see each other's generated name, character and emojis.
