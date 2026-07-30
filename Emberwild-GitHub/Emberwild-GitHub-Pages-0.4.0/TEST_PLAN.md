# Testplan

## Automatisierte Tests

Ausführung:

```bash
npm test
```

Aktueller Stand: **28 Tests, 28 bestanden**.

| Bereich | Abdeckung |
| --- | --- |
| Seed | gleicher Text ergibt dieselbe Zahl; verschiedene Texte unterscheiden sich |
| Noise | identische Koordinaten und Seeds bleiben stabil |
| Weltgeneration | Biome und Höhen reproduzierbar; alle acht Biome verteilt; Grundstein/Oberfläche/Luftraum plausibel; helles Startgebiet mit Bäumen |
| Landmarken | reproduzierbare Position, tatsächlich erzeugte Strukturgeometrie und substanzielle Vorlagen für alle zwölf Familien |
| Inhaltskatalog | Mindestumfang; eindeutige Rezept-IDs; gültige Zutaten, Ausgaben, Kreaturenbeute, Bonusbeute, Saat und Werkzeuge |
| Inventar | Hinzufügen, Entfernen, unbegrenzter Kreativbestand, Schnellleiste |
| Rüstung | Slots, Schutzwert und Speicherrundlauf |
| Fertigung | Zutatenverbrauch, Ausgabe, Abweisung bei fehlenden Zutaten und falscher Arbeitsstation |
| Landwirtschaft | Saat-Zuordnung, junge/reife Wachstumsblöcke und fünf Ackerhauen |
| Handel | gültige Angebote, Warenprüfung, Verbrauch und Ausgabe |
| Erfahrung | mehrstufiger Aufstieg und Rest-XP |
| Tag-1-Pfad | früh ausgeführte Handlungen werden gespeichert und beim späteren Ziel berücksichtigt |
| Speicherung | Roundtrip, Index, Löschung, Ablehnung beschädigter/fremder Formate |
| UI | alle statisch abgefragten HTML-ID-Selektoren, Handels-/XP-Elemente und vier Shaderoptionen existieren |
| Spawn | neue Welten verwenden eine Sicherheitsmarke und der Spielstart ruft die Boden-/Kollisionsprüfung auf |

Typ- und Produktionsprüfung:

```bash
npm run build
```

Dieser Befehl führt die strikte TypeScript-Prüfung aus und erzeugt den optimierten Vite-Build.

## Manuelle Abnahme 0.4.0

- neue Welt in allen drei sichtbaren Modi erstellen
- Start in einem hellen Sonnenhain mit erreichbaren Bäumen und Steinaufschlüssen prüfen
- Holz, Dielen und Feldwerkbank ohne Station fertigen
- Feldwerkbank platzieren, rechtsklicken und Holz-/Steinwerkzeuge herstellen
- Lagerfeuer platzieren, lokales Licht prüfen, Nahrung zubereiten und nachts ruhen
- den vollständigen zwölfteiligen Tag-1-Plan bis zum Morgen abschliessen
- denselben Seed zweimal erstellen und Startlandschaft vergleichen
- laufen, sprinten, springen, schwimmen, tauchen, Perspektive wechseln
- in „Freies Formen“ Flug umschalten
- alle Blockgruppen abbauen und platzieren; Bonusbeute prüfen
- Kollision an Chunkgrenzen prüfen
- Werkzeuge aller fünf Stufen, beide Bögen und drei Rüstungssets herstellen
- Inventarsuche, Kategorien, Schnellleistenbelegung und Ausrüstungsanzeige prüfen
- Nahrung bei reduziertem Hunger benutzen
- alte Welt mit im Boden gespeicherter Position laden und automatische Versetzung prüfen
- Ackerhaue herstellen, Boden bearbeiten, beide Saatarten pflanzen, Wachstum abwarten und ernten
- Sonnenweilersiedlung finden, Feldfrüchte und Häuser prüfen, Wanderhändler rechtsklicken und alle sieben Angebote testen
- XP aus Ernte, Handel, Fertigung, Erzabbau und Kampf gewinnen; mindestens einen Stufenaufstieg prüfen
- alle zwölf Landmarkfamilien mit passenden Test-Seeds prüfen
- Klassisch, Weiches Licht, Lebendige Farben und Filmisch vergleichen; Einstellung neu laden
- Tag/Nacht abwarten; friedliche, neutrale, fliegende, schwimmende, Distanz- und Explosions-KI prüfen
- Tod, Respawn und „Letzte Glut“ prüfen
- manuell speichern, Seite neu laden, fortsetzen
- Sichtweite, FOV, Helligkeit, Lautstärke und Barrierefreiheit ändern
- PWA installieren und Offline-Start nach erstem vollständigem Laden prüfen

## Noch erforderliche Tests für den Vollumfang

- echte Flüssigkeits- und Lichtsimulation
- komplexe Blockzustände, Behälter, Tierzucht, Effekte und Automatisierung
- Struktur-Schnittstellen und grosse Weltreisen
- Speicherquota, Migration, Chunkkorruption und Recovery
- Controller und vollständige Tastenneubelegung
- Multiplayer-Synchronität, Rechte, ungültige Pakete, Latenz und Paketverlust
- mehrstündige Soak-Tests und Speicherleckanalyse
