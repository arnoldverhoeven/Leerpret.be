# Wacky Isle – de app

Alle spelcode staat in `../george/wacky/`. Wat je daar aanpast, komt in de website én in de app. Deze map pakt het spel in als app voor Android en iOS (Capacitor), net zoals `../taco-time/` dat doet voor Taco Team.

- App-id (Android en iOS): `be.agvit.wackyisle`
- Privacyverklaring: https://leerpret.be/wacky/privacy
- Samen spelen gebruikt het Supabase-project **Leerpret** (dezelfde spelersnamen als de andere games; Realtime-kanalen `wackyisle3-XXXX`). De oude versies (tot en met 1.1.0) gebruiken nog de tabel `wacky_spelers` en de kanalen `wacky-XXXX`.
- Contact in de winkels: arnold.verhoeven@agv-it.be

## Bouwen

GitHub bouwt de app in de cloud (`.github/workflows/wacky-isle.yml`).
- Bij elke push naar `george/wacky/` of `wacky-isle/`: enkel bouwen en controleren.
- Nieuwe versie in de winkels: **GitHub → Actions → Wacky Isle app → Run workflow**. Die zet de AAB op de tak `play-aab-wacky` (om in Play Console te uploaden) en de iOS-versie in TestFlight.
- Het versienummer staat in `package.json` en `package-lock.json`. Het buildnummer telt vanzelf op.
- Iconen: het originele icoon komt overal volledig in beeld, niet ingezoomd.
- Het spel heeft WebGL 2 (OpenGL ES 3) nodig.

## Het spel in het kort (sinds versie 1.2.0)

- Elk eiland is een echte bol: je kan er helemaal rond wandelen. De motor buigt een plat vlak rond de bol (`E.bd`, `bendP` in `engine.js`).
- Bestanden, in volgorde van laden: lang (vertalingen), i18n, engine (eigen 3D-motor), util, models, plants, world, sky, sculpt (de zachte figuren, voorgerekend), chars, kids (George en zijn vrienden), dieren (de 48 dieren met hun weetjes), kleren (hoeden, brillen, capes ...), wezens (tekent elk beestje: lijf + kop + kleren), data (eilanden, opdrachten, vragen, raadsels), state (voortgang, besturing), common, huizen, ground (de bol en het licht), bouw (dingen die op meer eilanden staan), minis (basis van de minispelletjes), run (spelletjes waarin je langs een weg racet), maat (je beestje: meelopen en erop rijden, en Wally de walvis), leven (de dieren op het eiland), kamp (eierennest, mixmachine, verkleedtent), p_sea (de Gekke Oceaan), p_<eiland> (de 8 eilanden met hun minispelletjes), audio, net en friends (samen spelen), play, panels (kaart, dierenboek, beestjes, ontgrendelscherm), draw.
- Zeven talen: de Engelse teksten zijn de sleutels in `lang.js`.
- 8 eilanden met samen 48 opdrachten, een oceaan waar je op Wally de walvis rondvaart, 24 minispelletjes, 48 dieren (2.256 mixen), rijden op je beestje (vliegen, zwemmen, klimmen, springen, graven), 24 gouden schelpen, 8 schatkisten, 12 raadsels in flessen, 34 fotoplekken met een weetje, 12 medailles en 10 rangen.
- Van oudere versies blijven de beestjes, de schelpen, het dierenboek en de aankoop bewaard (`wacky-spel`, `wacky-volledig`). De nieuwe voortgang staat in `wackyisle-v3`.
- Beeldkwaliteit: Snel, Mooi, Mooist of Auto (past zich vanzelf aan het toestel aan).
- Testen: `?debug=1` toont snelheid en aantal driehoeken, `?app=1` toont de app-versie met het slot, `?lang=fr` kiest een taal, `?w=jungle` start op een eiland (coconut, mushroom, bubble, jungle, frost, safari, dino, rainbow).

## Gratis en betalend

- Gratis: Kokosbaai, Paddenstoelendal en Kauwgombaai (18 opdrachten, 18 dieren, 9 minispelletjes), de hele Gekke Oceaan, het kamp met het eierennest, de mixmachine en de verkleedtent, het dierenboek en samen spelen.
- Eenmalige aankoop (niet-verbruikbaar, `be.agvit.wackyisle.volledig`, €2,99): jungle, fjord, safari, dinovulkaan en regenboogrijk (30 opdrachten, 30 dieren, 15 minispelletjes).
- Op betalende eilanden kan je 30 seconden rondkijken, daarna komt het ontgrendelscherm.
- Knop **Aankoop herstellen** en een beoordelingscode voor de reviewers: **73195046** (knop 🔑 Code in het ontgrendelscherm).
- Om geld te ontvangen moeten de *Overeenkomst voor betaalde apps* (Apple) en het *betalingsprofiel* (Google) in orde zijn.

## Winkelteksten

In zeven talen in `store/winkelteksten.json` (naam, ondertitel, korte beschrijving, trefwoorden, promotekst, beschrijving en "wat is er nieuw").

**Review notes:** No account or login is needed. To unlock the paid islands without buying, open the map (🗺️), tap "🏝️ Unlock all the islands", then "🔑 Code" and enter 73195046. Playing together uses a 4-letter code that players share themselves. There is no chat: players only see each other's generated name, character, critters and emojis.
