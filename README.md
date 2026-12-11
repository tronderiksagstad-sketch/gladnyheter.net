# Gladnyheter.net

Norske gladnyheter, hentet fra NRK og TV 2, uten politikk og uten betalingsmur.

## Slik fungerer det

1. `scripts/fetch.mjs` leser RSS-feedene i `scripts/config.mjs` (NRK nasjonalt, sport, kultur, viten, livsstil, mat, 14 regioner, og TV 2).
2. Utvelgelse:
   - **Med `ANTHROPIC_API_KEY`:** Claude vurderer bare nye saker som har passert et hardt filter mot politikk og negative ord. Kostnaden er lav fordi hver sak vurderes én gang (`data/seen.json`).
   - **Uten nøkkel, eller hvis AI feiler:** nøkkelordlistene i `config.mjs` brukes.
3. Hver sak sjekkes for betalingsmur (feed-tegn og `isAccessibleForFree` på artikkelsiden). Usikre saker fra andre enn NRK droppes.
4. `scripts/build.mjs` bygger `dist/index.html` og `dist/news.json`.
5. `.github/workflows/update.yml` kjører hver time, lagrer data, deler nye saker i en GitHub-sak (du får e-post) og publiserer til GitHub Pages.

## Kjøre lokalt

```bash
node scripts/fetch.mjs && node scripts/build.mjs
```

## Moderering

Legg en del av tittelen eller lenken i `data/blocklist.json` for å fjerne en sak:

```json
["barnehage", "nrk.no/noe/en-sak-123"]
```

## Domene

Når du har kjøpt gladnyheter.net: i GitHub, Settings → Pages → Custom domain, og pek DNS dit.
