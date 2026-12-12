# Ährlich

Sicher essen mit Zöliakie – ährlich geprüft.

Ährlich ist eine kuratierte Website für Menschen mit Zöliakie: geprüfte Restaurants in München mit Sicherheitsstufe und Belegen, dazu eine Einkaufshilfe mit glutenfreien Alternativen.

## MVP-Umfang

Drin:

- Restaurant-Karte und -Liste für München, filterbar nach Sicherheitsstufe und „Ganzes Angebot glutenfrei“
- Eine Detailseite pro Restaurant mit Begründung der Stufe, Prüfdatum, Fakten und Quellen
- Einkaufshilfe „Statt … greif zu …“ und Etikett-Erklärung
- Seite „So prüfen wir“ mit Kriterien und Haftungshinweis
- Impressum und Datenschutz (Entwürfe mit Platzhaltern)

Bewusst nicht drin: Rezepte, Nutzerkonten, Bewertungen, Formulare mit Backend, CMS, weitere Städte, Monetarisierung.

## Technik

- [Astro](https://astro.build), statisch vorgerendert
- Daten als JSON-Dateien im Repo, beim Build mit [zod](https://zod.dev) geprüft
- Karte: [Leaflet](https://leafletjs.com) mit OpenStreetMap-Kacheln
- Design System „Ährlich“: `src/styles/tokens.css` (unverändert übernommen)
- Hosting: GitHub Pages über GitHub Actions

```sh
npm install
npm run dev      # http://localhost:4321/aehrlich/
npm run build    # baut nach dist/ und prüft alle Daten
```

## Daten pflegen

Jedes Restaurant ist eine Datei in `src/data/restaurants/<id>.json`. Der Dateiname ist die URL (`/restaurants/<id>/`).

Regeln, die der Build prüft (`src/lib/restaurants.ts`):

- `level` ist `safe`, `caution` oder `risk`.
- `safe` braucht mindestens eine Quelle vom Typ `betrieb` (eigene Angabe des Restaurants). Gästeberichte allein reichen nicht.
- Jeder Eintrag in `facts[].sources` muss eine `id` aus `sources` sein.
- Nirgends darf „100 % sicher“ stehen.

Quellentypen: `betrieb` (Website, Speisekarte, Antwort des Restaurants), `presse` (Stadtmagazine, Zeitungen), `community` (Gästeberichte auf Plattformen).

Prüfmethoden: `online`, `anfrage`, `besuch`.

Koordinaten (`geo`) werden beim Anlegen eingetragen, nicht zur Laufzeit gesucht.

Die Einkaufshilfe steht in `src/data/einkaufen.json`.

### Fotos

Ohne Foto zeigt jede Karte eine geometrische Bildfläche im Stil des Design-System-Covers. Ein Foto ersetzt sie, wenn es im Eintrag steht:

```json
"image": {
  "file": "palmtreeclub.webp",
  "alt": "Bowl mit Reis, Gemüse und Kräutern auf einem Holztisch",
  "credit": "Palmtreeclub",
  "license": "Freigabe per E-Mail vom 15.12.2026",
  "sourceUrl": "https://…"
}
```

Die Datei liegt in `public/fotos/`. Nur Fotos mit geklärten Rechten: eigene Fotos (ohne erkennbare Personen), Fotos mit schriftlicher Freigabe des Restaurants oder frei lizenzierte Fotos. Keine Fotos von Google, Instagram oder Bewertungsportalen ohne Freigabe. Laut Design System: echte Gerichte bei Tageslicht, nie glutenhaltige Lebensmittel als Deko.

## Design System

Farben, Schriften, Abstände, Radien und Schatten kommen nur aus den Variablen in `src/styles/tokens.css`. Feste Werte in `src/styles/global.css` gibt es nur dort, wo das Design System sie selbst vorgibt (1px-Ränder, 2px-Fokusring, Mobil-Schriftgrößen, Breakpoints).

Abweichung: Die Schriften (Fraunces, Atkinson Hyperlegible Next) liegen auf dem eigenen Server statt bei Google Fonts. Es sind dieselben Schriften, aber beim Laden gehen keine IP-Adressen an Google.

## Datenschutz

- Keine Cookies, kein localStorage, kein Tracking.
- Die Karte lädt erst nach Klick auf „Karte laden“. Vorher geht keine Anfrage an `tile.openstreetmap.org`.
- Nach dem Klick steht `aehrlich:karte` im sessionStorage, bis der Tab geschlossen wird. Der Hinweis vor dem Klick sagt das (Einwilligung nach § 25 Abs. 1 TDDDG). Widerruf über „Karte ausblenden“ unter jeder Karte oder auf der Datenschutzseite.
- Wer einen neuen Dienst einbindet (Statistik, Formular, eingebettete Inhalte), muss `src/pages/datenschutz.astro` anpassen.

## Vor dem Livegang

1. Impressum und Datenschutz (`src/pages/impressum.astro`, `src/pages/datenschutz.astro`) sind ausgefüllt. Empfehlung: rechtlich prüfen lassen.
2. Repo öffentlich machen (GitHub Pages ist im kostenlosen Plan nur für öffentliche Repos verfügbar) und unter Settings → Pages als Quelle „GitHub Actions“ wählen.
3. Unter Actions → „Build und Veröffentlichen“ → „Run workflow“ starten. Danach liegt die Seite unter https://christianeder.github.io/aehrlich/.
4. Automatisch bei jedem Push veröffentlichen: In `.github/workflows/pages.yml` die Zeile `if: github.event_name == 'workflow_dispatch'` entfernen.

Eigene Domain: In `astro.config.mjs` `site` auf die Domain und `base` auf `'/'` setzen, eine Datei `public/CNAME` mit der Domain anlegen und die Domain in Settings → Pages eintragen.
