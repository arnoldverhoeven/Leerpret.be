# Football Fame – de app

De app is hetzelfde spel als op https://leerpret.be/george/football-fame. Alle spelcode staat in `../george/football-fame/`. Wat je daar aanpast, komt in de website én in de app. Deze map pakt het spel in als app voor Android en iOS (Capacitor), net zoals `../turbo-tables-app/` dat doet voor Turbo Tables.

- App-id (Android en iOS): `be.agvit.footballfame`
- Privacyverklaring: https://leerpret.be/football-fame/privacy
- Samen spelen gebruikt het Supabase-project **Leerpret** (dezelfde spelersnamen als de andere games; Realtime-kanalen `footballfame-XXXX`).
- Contact in de winkels: arnold.verhoeven@agv-it.be
- Het spel heeft WebGL 2 (OpenGL ES 3) nodig.

## Bouwen

GitHub bouwt de app in de cloud (`.github/workflows/football-fame.yml`).
- Bij elke push naar `george/football-fame/` of `football-fame-app/`: enkel bouwen en controleren.
- Nieuwe versie in de winkels: **GitHub → Actions → Football Fame app → Run workflow**. Die zet de AAB op de tak `play-aab-footballfame` (om in Play Console te uploaden) en de iOS-versie in TestFlight.
- Iconen: het originele icoon komt overal volledig in beeld, niet ingezoomd.

## Het spel in het kort

- Bestanden, in volgorde van laden: lang (vertalingen), i18n, engine (eigen 3D-motor), models, util, audio, net, env (weer en licht), kid (figuurtjes), world, learn (vragen, clubs, ploegen), hats (31 hoeden), rooms, interior, game, play (matchen en trainingen), panels (kaarten), town2, album, scene, extras, toys, draw.
- Zeven talen: de Engelse teksten zijn de sleutels in `lang.js`.
- Clubs: Hove Sport, Scheldt City, Royal Diamonds, Atlético Sol, London Lightning en World Stars. 31 tegenstanders, elk met een eigen hoed die je kan winnen. 97 stickers.

## Gratis en betalend

- Gratis: Hove Sport en Scheldt City, het hele stadje, alle trainingen, twee huizen (appartement en huis met tuin), drie voertuigen (fiets, scooter, kart), puppy en kitten, en samen spelen.
- Eenmalige aankoop (niet-verbruikbaar, `be.agvit.footballfame.allclubs`, €2,99): Royal Diamonds, Atlético Sol, London Lightning en World Stars, de villa en het kasteel, de raceauto en de helikopter, de papegaai en alle leuke tenues.
- Tenues en hoeden kan je telkens 30 seconden uitproberen.
- Knop **Restore purchase** en een beoordelingscode voor de reviewers: **58204617** (knop 🔑 Code in het ontgrendelscherm).
- Op leerpret.be is alles gratis.

## Winkelteksten

In zeven talen in `store/winkelteksten.json` (naam, ondertitel, korte beschrijving, trefwoorden, promotekst, beschrijving en "wat is er nieuw").

**Review notes:** No account or login is needed. To unlock the paid part without buying: open the Dream Shop (the orange awning on the square), tap "Villa with pool", then "🔑 Code" in the unlock screen and enter 58204617. Playing together uses a 4-letter code that players share themselves; player names are made of fixed words and there is no chat.
