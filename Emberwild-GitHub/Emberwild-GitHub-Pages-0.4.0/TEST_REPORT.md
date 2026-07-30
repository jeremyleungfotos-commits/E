# Testbericht 0.4.0

Datum: 30. Juli 2026  
Umgebung: Node.js 24.14.0, npm 11.9.0

## Ergebnis

| Prüfung | Ergebnis |
| --- | --- |
| strikte TypeScript-Prüfung | bestanden |
| Produktions-Build mit Vite | bestanden |
| automatisierte Testdateien | 1 bestanden |
| automatisierte Einzeltests | 28 von 28 bestanden |
| deterministische Landmark-Geometrie | bestanden |
| substanzielle Geometrie aller zwölf Strukturvorlagen | bestanden |
| Verteilung aller acht Biome in grosser Stichprobenregion | bestanden |
| helles Startgebiet mit begehbarer Oberfläche und nahen Bäumen | für drei feste Seeds bestanden |
| sichere Spawnverdrahtung für neue und alte Weltpositionen | bestanden |
| Referenzintegrität für 129 Items und 74 Rezepte | bestanden |
| Referenzintegrität für Kreaturen- und Blockbeute | bestanden |
| Saat, Wachstumsstufen und fünf Ackerhauen | bestanden |
| sieben Handelsangebote und Inventartausch | bestanden |
| XP-Aufstieg mit Rest-Erfahrung | bestanden |
| vier integrierte Shaderprofile und zugehörige UI | bestanden |
| Feld-/Werkbank-Regeln und Stationssperren | bestanden |
| rückwirkender Tag-1-Fortschritt | bestanden |
| Rüstung: Anlegen, Schutzwert, Speicherrundlauf | bestanden |
| statische UI-ID-Prüfung | bestanden |
| Startseite über Produktionsserver | HTTP 200 |
| gebündeltes CSS und JavaScript | jeweils HTTP 200 |
| Webmanifest | HTTP 200 |
| Service Worker | HTTP 200, Cachekennung `emberwild-v0.4.0` |
| SPA-Fallback | HTTP 200 |
| frische Installation ohne vorhandenes `node_modules` | `npm ci` bestanden |
| GitHub-Pages-Build | `npm run build:pages` bestanden |
| verschachtelte Projektadresse `/emberwild/` | HTML, CSS, JavaScript, Manifest, Symbol, Service Worker und 404 jeweils HTTP 200 |
| absolute, repository-unabhängige Assetpfade | keine gefunden |
| GitHub-Workflow-YAML | syntaktisch gelesen; Jobs `build` und `deploy` vorhanden |
| rohe Pfad-Traversal | blockiert mit HTTP 403 |
| URL-codierte Pfad-Traversal | blockiert mit HTTP 403 |
| ungültige URL-Codierung | HTTP 400 |

## Produktionsartefakte

- `dist/index.html`
- `dist/assets/index-*.css`
- `dist/assets/index-*.js`
- `dist/manifest.webmanifest`
- `dist/sw.js`
- `dist/404.html`
- `dist/.nojekyll`

Die Hashes der Assetnamen ändern sich bei einem neuen Build.

Die Produktionsprüfung vom 30. Juli 2026 meldete ausserdem **0 bekannte npm-Sicherheitslücken**.

## Nicht ausgeführte Prüfungen

Die Arbeitsumgebung stellt keinen grafischen Browser und keinen GPU-Kontext bereit. Eine automatisierte WebGL-Bildprüfung, verlässliche FPS-/VRAM-Messung und mehrstündige Spielsitzung waren deshalb nicht möglich. Diese Punkte sind nicht als bestanden markiert und müssen auf einem Windows- oder Linux-PC manuell geprüft werden.
