# Emberwild – Shards of Aestra

Emberwild ist ein eigenständiges, prozedurales 3D‑Voxel‑Survival-Spiel. Version **0.4.0 – Harvest & Trade** erweitert den vollständigen ersten Spieltag um sicheren Weltstart, Landwirtschaft, Erfahrung, Händler, deutlich mehr Kreaturen und Strukturen, eigene Pixelgrafiken für sämtliche Gegenstände sowie vier integrierte Grafikprofile.

Es werden keine Originaldateien, Texturen, Modelle, Namen, Sounds, Quelltexte oder Netzwerkprotokolle anderer Spiele verwendet.

## Auf GitHub Pages veröffentlichen

Diese Ausgabe ist für GitHub vorbereitet. Die enthaltene GitHub-Aktion prüft und baut das Spiel bei jedem Hochladen auf den Hauptbranch automatisch. Der Repository-Name muss nirgendwo im Code eingetragen werden; sowohl `benutzername.github.io` als auch `benutzername.github.io/emberwild/` werden unterstützt.

Die kurze Klick-für-Klick-Anleitung steht in [`GITHUB_UPLOAD_ANLEITUNG.md`](GITHUB_UPLOAD_ANLEITUNG.md).

Kurzfassung:

1. Auf GitHub ein neues **öffentliches** Repository erstellen.
2. Unter **Settings → Pages → Source** die Option **GitHub Actions** wählen.
3. Den **Inhalt** dieses Ordners hochladen und auf den Hauptbranch übernehmen.
4. Unter **Actions** warten, bis „Emberwild auf GitHub Pages veröffentlichen“ grün ist.

Danach lautet die Adresse normalerweise:

```text
https://DEIN-NAME.github.io/DEIN-REPOSITORY/
```

Bei einem Repository namens `DEIN-NAME.github.io` lautet sie stattdessen:

```text
https://DEIN-NAME.github.io/
```

## Sofort spielen

Voraussetzung: Node.js 20.19 oder neuer und ein moderner Browser mit WebGL 2.

### Windows

1. Den Ordner vollständig entpacken.
2. `start-windows.bat` doppelklicken.
3. Falls der Browser nicht automatisch startet, `http://127.0.0.1:4173` öffnen.
4. Das Konsolenfenster während des Spielens geöffnet lassen.

### Linux

```bash
chmod +x start-linux.sh
./start-linux.sh
```

### Entwicklung

```bash
npm install
npm run dev
```

## Steuerung

| Aktion | Eingabe |
| --- | --- |
| Bewegen | `W`, `A`, `S`, `D` |
| Springen / im Wasser aufsteigen | `Leertaste` |
| Sprinten | `Umschalt links` |
| Schleichen / im Flug sinken | `Strg links` oder `C` |
| Abbauen / angreifen / Bogen abfeuern | linke Maustaste halten |
| Platzieren / essen / Rüstung anlegen | rechte Maustaste |
| Ackerland bearbeiten / Saat pflanzen | Hacke beziehungsweise Saat wählen und rechtsklicken |
| Mit Wanderhändlern handeln | Wanderhändler ansehen und rechtsklicken |
| Werkbank, Lagerfeuer oder Esse benutzen | rechte Maustaste auf die Station |
| Rucksack, Suche, Fertigung und Bestiarium | `E` |
| Schnellleiste | `1`–`9` oder Mausrad |
| Perspektive | `V` |
| Flug im freien Modus | `F` |
| Pause | `Esc` |

Im Rucksack legt ein Klick auf einen Gegenstand ihn auf den aktuell markierten Schnellleistenplatz. Ein Klick auf ein Rüstungsteil legt es direkt an.

Erstelle für Version 0.4.0 am besten eine neue Welt. Alte Welten bleiben lesbar; unsichere oder im Boden liegende Spielerpositionen werden beim Laden automatisch an einen sicheren Startplatz versetzt.

## Inhalt von Version 0.4.0

- 8 Biome mit eigenen Oberflächen, Vegetation, Ressourcen, Farben, Musikgrundtönen und Kreaturen
- 12 grosse, seed-reproduzierbare Bauwerktypen, darunter Sonnenweilersiedlung, Dünenwacht, Eiskuppel und überwucherte Ruine
- 56 Blockdefinitionen mit Ackerland und vier sichtbaren Pflanzen-Wachstumsstufen
- prozedurale 64×64-Seitentexturen, eigene Ober-/Unterseiten, transparente Materialien und Instanzvariationen
- 129 Gegenstände in sechs Kategorien sowie Inventarsuche und Filter
- 74 Fertigungsrezepte in vier Arbeitskontexten: Feld, Werkbank, Lagerfeuer und Esse
- 5 vollständige Werkzeugstufen mit Spitzhacke, Axt, Schaufel, Klinge und Ackerhaue
- 2 Bögen mit echtem erweitertem Zielbereich
- 3 vollständige Rüstungssets mit vier Slots, Haltbarkeit und Schadensreduktion
- 32 modellierte Kreaturentypen mit friedlichen, neutralen, handelnden und feindlichen Verhaltensweisen
- Nahkampf, Fernkampf, Verfolgung, Flucht, Flug, Schwimmen, Distanzangriffe und Explosionsangriffe
- Wanderhändler mit 7 geprüften Tauschangeboten und eigener Sonnenmünzen-Währung
- Sonnenweizen und Glutwurzel: Boden bearbeiten, pflanzen, wachsen lassen, ernten, kochen und verkaufen
- Erfahrungssystem mit Stufenaufstieg aus Fertigung, Bergbau, Ernte, Kampf, Aufgaben und Handel
- vier integrierte Grafikprofile: Klassisch, Weiches Licht, Lebendige Farben und Filmisch
- für jeden Gegenstand automatisch erzeugte, individuelle 32×32-Pixelgrafik; Werkzeuge, Rüstung, Nahrung, Saat, Materialien und Blöcke besitzen eigene Silhouetten
- sichtbarer Block beziehungsweise sichtbares Werkzeug in der Spielerhand mit neuen Aktionsschwüngen
- detailliertere Kreaturenmodelle mit Augen, Ohren, Schnauzen, Schwänzen, Flügeln, Händlerausrüstung und erweiterten Lauf-/Fluganimationen
- sichtbare Spielerhand bei leerem Schnellleistenplatz und markierter Zielblock
- dichteres Gras und Wildblumen als performante Kreuzflächen-Instanzen
- deutlich hellere Tages-, Dämmerungs- und Nachtbeleuchtung, warmes Lagerfeuerlicht und einstellbare Helligkeit
- garantiertes, kollisionsgeprüftes Startgebiet im Sonnenhain mit nahen Bäumen und natürlichen Steinaufschlüssen
- Höhlen, Seen, gefrorene Wasserflächen und sieben unterirdische Ressourcentypen
- Überleben, freies Formen, Ein-Leben- und Zuschauermodus
- Gesundheit, Hunger, Ausdauer, Sauerstoff, Fallschaden, Regeneration und Rüstungsschutz
- 18 aufeinanderfolgende Expeditionsziele, darunter ein vollständiger zwölfteiliger erster Spieltag
- Autosave, manuelles Speichern, Weltarchiv und versionierte Spielstände
- installierbare PWA mit Offline-Grundgerüst

## Qualität

```bash
npm test
npm run build
npm run build:pages
```

Die automatisierte Suite umfasst 28 Prüfungen und kontrolliert unter anderem Seeds, alle acht Biome, die Geometrie aller zwölf Strukturvorlagen, Spawn-Sicherheit, Inhaltsreferenzen, Beutetabellen, Pflanzen, Handel, Erfahrung, Rezepte, Inventar, Rüstung, Spielstände und UI-IDs. Der Produktions-Build wird vollständig typgeprüft. `build:pages` ergänzt den GitHub-Pages-Fallback und deaktiviert die Jekyll-Verarbeitung für die fertigen Dateien.

## Ehrlicher Projektstatus

Version 0.4.0 ist eine grosse spielbare Alpha, aber noch kein vollständiges kommerzielles Sandbox-Spiel. Es fehlen unter anderem Behälter, Tierzucht, echte Voxel-Lichtausbreitung, fliessende Flüssigkeiten, weitere Reiche, Bosse und Multiplayer. Die exakten Grenzen stehen in `KNOWN_LIMITATIONS.md`; der langfristige Umfang steht in `MASTER_SCOPE.md`.
