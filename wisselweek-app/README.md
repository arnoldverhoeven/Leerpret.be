# Wisselweek – de app

Kalender, kosten en berichten voor ouders die apart wonen. Website: https://wisselweek.be. Deze map pakt de webapp in voor Android en iOS (Capacitor), net zoals de spelletjes.

- App-id (Android en iOS): `be.agvit.wisselweek`
- Privacy: https://wisselweek.be/privacy/ – account verwijderen: https://wisselweek.be/privacy/#verwijderen
- Contact: arnold.verhoeven@agv-it.be (winkels), info@wisselweek.be (gebruikers)
- `web/` is de gebouwde webapp, dezelfde als op https://wisselweek.be/app/. Niet met de hand aanpassen.
- Inloggen met Google opent de browser en keert terug via `be.agvit.wisselweek://login` (staat bij Supabase in de redirect-URL's).
- Inloggen met Apple zit in `plugins/apple-login` (alleen iOS). Bij Supabase, provider Apple, staat `be.agvit.wisselweek` als client ID.
- De app is gratis en heeft geen aankopen.

## Bouwen

GitHub Actions, `Wisselweek app`. Bij een push: enkel bouwen. Met **Run workflow**: AAB op tak `play-aab-wisselweek` en Google Play (interne test), iOS naar TestFlight.
