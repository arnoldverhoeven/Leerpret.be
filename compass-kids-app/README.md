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
- Iconen en opstartscherm: `assets/` (gemaakt van het ChatGPT-icoon), daarna `npm run assets`.

## Gratis en betalend

- Gratis: één land per werelddeel: België (Antwerpen), Egypte, Japan, Canada, Brazilië, Australië en Antarctica (21 opdrachten), de luchtballon, fotomomenten, paspoort, kleerkast en samen spelen.
- Eenmalige aankoop (niet-verbruikbaar, `be.agvit.compasskids.world`, €2,99): Frankrijk, Italië, Kenia, India, China, VS, Mexico, Colombia, Peru en Nieuw-Zeeland (30 opdrachten). In betalende landen kan je 45 seconden rondkijken.
- Knop **Restore purchase** en een beoordelingscode voor de reviewers: **58204617** (knop 🔑 Code in het ontgrendelscherm).
- Op leerpret.be is alles gratis.
