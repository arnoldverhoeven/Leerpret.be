# Rex Rangers – de app

De app is hetzelfde spel als op https://leerpret.be/george/rex-rangers. Alle spelcode staat in `../george/rex-rangers/`. Wat je daar aanpast, komt in de website én in de app. Deze map pakt het spel in als app voor Android en iOS (Capacitor), net zoals `../football-fame-app/` dat doet voor Football Fame.

- App-id (Android en iOS): `be.agvit.rexrangers`
- Privacyverklaring: https://leerpret.be/rex-rangers/privacy
- Samen spelen gebruikt het Supabase-project **Leerpret** (dezelfde spelersnamen als de andere games; Realtime-kanalen `rexrangers-XXXX`).
- Contact in de winkels: arnold.verhoeven@agv-it.be
- Het spel heeft WebGL 2 (OpenGL ES 3) nodig.

## Bouwen

GitHub bouwt de app in de cloud (`.github/workflows/rex-rangers.yml`).
- Bij elke push naar `george/rex-rangers/` of `rex-rangers-app/`: enkel bouwen en controleren.
- Nieuwe versie in de winkels: **GitHub → Actions → Rex Rangers app → Run workflow**. Die zet de AAB op de tak `play-aab-rexrangers` (om in Play Console te uploaden) en de iOS-versie in TestFlight.
- Iconen: het originele icoon komt overal volledig in beeld, niet ingezoomd.

## Het spel in het kort

- Bestanden, in volgorde van laden: lang (vertalingen), i18n, engine (eigen 3D-motor, wereldplan `isle`), util, models, landdata (hoogtekaart van de eilanden), sky (dag, avond, nacht), land (grond, zee, rivieren, lava), plants, nature (bossen en het tapijt van gras en bloemen), facts (weetjes, vragen, moppen, opdrachten), sculpt (geboetseerde dieren), dinos, kid (figuurtjes), builds en builds2 (gebouwen), places (de veertien plekken), items, audio, net, state (voortgang, besturing), life (kuddes, vogels, geisers, vulkaan), ride (rijden, babydino's), play (stappen, vliegen, opdrachten), finds (opgraven, museum, nest, hapjestijd, muziek, telescoop, kanon), panels (kaarten), friends (samen spelen), draw (camera en hoofdlus).
- Zeven talen: de Engelse teksten zijn de sleutels in `lang.js`.
- 14 plekken met 42 opdrachten, 24 fossielen (5 skeletten in het museum), 13 rijdieren en een jeep, 14 babydino's, 34 fotoplekken, 12 fossielkisten, 14 gouden ammonieten.
- Beeldkwaliteit: Snel, Mooi, Mooist of Auto (past zich vanzelf aan het toestel aan).
- Testen: `?debug=1` toont snelheid en aantal driehoeken, `?app=1` toont de app-versie met het slot, `?lang=fr` kiest een taal.

## Gratis en betalend

- Gratis: 4 plekken: Ranger Camp, Fern Forest, Red Rock Desert en Egg Beach (12 opdrachten), de dinoballon, het museum, het nest met de babydino's, de jeep en drie rijdieren, dinokaarten, fossielkisten, kleerkast en samen spelen.
- Eenmalige aankoop (niet-verbruikbaar, `be.agvit.rexrangers.full`, €2,99): T-Rex Volcano, Raptor Canyon, Long Neck Lake, Three Horn Plains, Spino Swamp, Pterosaur Peaks, Turtle Bay, Boulder Garden, Honk Valley en Mammoth Glacier (30 opdrachten en tien rijdieren).
- In betalende plekken kan je telkens 30 seconden rondkijken ("proeven"), daarna komt het ontgrendelscherm.
- Knop **Restore purchase** en een beoordelingscode voor de reviewers: **61937284** (knop 🔑 Code in het ontgrendelscherm).
- Op leerpret.be is alles gratis.

## Winkelteksten

In zeven talen in `store/winkelteksten.json` (naam, ondertitel, korte beschrijving, trefwoorden, promotekst, beschrijving en "wat is er nieuw").

**Review notes:** No account or login is needed. To unlock the paid places without buying, fly the balloon (or walk) into a locked place, for example T-Rex Volcano, wait 30 seconds for the "Unlock" screen, tap "🔑 Code" and enter 61937284. Playing together uses a 4-letter code that players share themselves; player names are made of fixed words and there is no chat.
