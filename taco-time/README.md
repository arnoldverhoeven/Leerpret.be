# Taco Team (eerder Taco Tijd) – de app

Alle spelcode staat in `../george/tacos/`. Wat je daar aanpast, komt in de website én in de app. Deze map pakt het spel in als app voor Android en iOS (Capacitor), net zoals `../planet-hop-app/` dat doet voor Planet Hop.

- App-id (Android en iOS): `be.agvit.tacotime`
- Privacyverklaring: https://leerpret.be/tacos/privacy
- Samen spelen gebruikt het Supabase-project **Leerpret** (dezelfde spelersnamen als de andere games; Realtime-kanalen `tacoteam-XXXX`). De oude versies (tot en met 1.1.0) gebruiken nog de tabel `taco_spelers` en de kanalen `taco-XXXX`.
- Contact in de winkels: arnold.verhoeven@agv-it.be

## Bouwen

GitHub bouwt de app in de cloud (`.github/workflows/taco-time.yml`).
- Bij elke push naar `george/tacos/` of `taco-time/`: enkel bouwen en controleren.
- Nieuwe versie in de winkels: **GitHub → Actions → Taco Tijd app → Run workflow**. Die zet de AAB op de tak `play-aab` (om in Play Console te uploaden) en de iOS-versie in TestFlight.
- Het versienummer staat in `package.json` en `package-lock.json`. Het buildnummer telt vanzelf op.
- Iconen: het originele icoon komt overal volledig in beeld, niet ingezoomd.
- Het spel heeft WebGL 2 (OpenGL ES 3) nodig.

## Het spel in het kort (sinds versie 1.2.0)

- Elke plek is een echte bol: je kan er helemaal rond wandelen. De motor buigt een plat vlak rond de bol (`E.bd`, `bendP` in `engine.js`).
- Bestanden, in volgorde van laden: lang (vertalingen), i18n, engine (eigen 3D-motor), util, models, plants, world, sky, sculpt (de zachte figuren, voorgerekend), chars, kids (George en zijn vrienden, en de mensen van elke plek), food (taco's, tacotruck, tacoauto), data (plekken, opdrachten, vragen, weetjes, winkel), critters (de 36 dieren), state (voortgang, besturing), common, huizen (gebouwen en ritjes), ground (de bol en het licht), minis (basis van de minispelletjes), stand (het tacokraam en het Taco Labo), run (spelletjes waarin je langs een weg racet), p_road (de Tacoweg), p_<plek> (de 10 plekken met hun minispelletjes), audio, net en friends (samen spelen), play, panels (kaart, album, kleerkast, ontgrendelscherm), draw.
- Zeven talen: de Engelse teksten zijn de sleutels in `lang.js`.
- 10 plekken met samen 60 opdrachten, de Tacoweg waar je met je truck rondrijdt, 24 minispelletjes, een tacokraam op elke plek, 24 recepten in het Taco Labo, 36 dieren voor het album, 34 fotoplekken met een weetje, 15 weggelopen pepertjes, 10 gouden stickers, 10 schatkisten en 9 vrienden om mee te spelen.
- Van oudere versies blijven de aankoop (`taco-volledig`) en het uiterlijk van de vrienden (`tacos-looks`) bewaard. De nieuwe voortgang staat in `tacoteam-v2`.
- Beeldkwaliteit: Snel, Mooi, Super of Auto (past zich vanzelf aan het toestel aan).
- Testen: `?debug=1` toont snelheid en aantal driehoeken, `?app=1` toont de app-versie met het slot, `?lang=fr` kiest een taal, `?w=beach` start op een plek (school, farm, market, beach, fair, snow, desert, jungle, spooky, stadium).

## Gratis en betalend

- Gratis: de speelplaats, de boerderij en de markt (18 opdrachten), de hele Tacoweg met de foodtruckrace, de pakjesrit en het Taco Labo, het album, de kleerkast en samen spelen.
- Eenmalige aankoop (niet-verbruikbaar, `be.agvit.tacotime.volledig`, €2,99): strand, kermis, sneeuwberg, cactuscanyon, jungle, spookheuvel en stadion (42 opdrachten).
- Op betalende plekken kan je 30 seconden rondkijken, daarna komt het ontgrendelscherm.
- Knop **Restore purchase** en een beoordelingscode voor de reviewers: **73195046** (knop 🔑 Code in het ontgrendelscherm).
- Om geld te ontvangen moeten de *Overeenkomst voor betaalde apps* (Apple) en het *betalingsprofiel* (Google) in orde zijn.

## Winkelteksten

In zeven talen in `store/winkelteksten.json` (naam, ondertitel, korte beschrijving, trefwoorden, promotekst, beschrijving en "wat is er nieuw").

**Review notes:** No account or login is needed. To unlock the paid places without buying, open the map (🗺️), tap "🌍 Unlock the whole world", then "🔑 Code" and enter 73195046. Playing together uses a 4-letter code that players share themselves. There is no chat: players only see each other's generated name, character and emojis.
