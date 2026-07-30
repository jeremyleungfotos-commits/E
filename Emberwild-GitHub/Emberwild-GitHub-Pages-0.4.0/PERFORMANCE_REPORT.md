# Performancebericht 0.4.0

## Gemessene Buildwerte

| Artefakt | Rohgrösse | Gzip |
| --- | ---: | ---: |
| HTML | 16.08 kB | 4.38 kB |
| CSS | 26.69 kB | 6.92 kB |
| JavaScript inklusive Three.js | 663.91 kB | 176.57 kB |

Produktions-Buildzeit in der Arbeitsumgebung: ungefähr 0.7 Sekunden nach der Typprüfung. Die 28 Unit-Tests laufen innerhalb einer Testausführung von ungefähr einer Sekunde.

## Implementierte Optimierungen

- 16×16-Chunk-Streaming mit konfigurierbarer Sichtweite
- priorisierte Chunk-Warteschlange nach Distanz
- nur ein neuer Hintergrund-Chunk pro Frame
- vollständig verdeckte Blöcke werden nicht als Instanz angelegt
- eine `InstancedMesh`-Gruppe pro Material und Chunk
- gemeinsame Blockgeometrie und wiederverwendete Materialien
- deterministische Grundwelt statt vollständiger Speicherung unveränderter Chunks
- gedeckelte Delta-Zeit gegen Physikexplosionen
- begrenzte Kreaturenzahl und Entfernung ausser Reichweite
- Kreaturenmodelle werden erst beim Spawn erstellt und beim Entfernen vollständig freigegeben
- Gras, Wildblumen und Feldfrüchte verwenden Instancing statt einzelner Meshes
- Gegenstands- und Bestiariumsbilder werden einmal erzeugt und danach als Data-URL zwischengespeichert
- Landmark- und Höhenwerte werden zell- beziehungsweise koordinatenbasiert zwischengespeichert
- Partikel mit kurzer Lebensdauer und sauberer Freigabe
- Pixel-Ratio-Deckel für hochauflösende Monitore

## Noch nicht belastbar gemessen

Die Arbeitsumgebung besitzt keinen grafischen Browser/GPU-Pfad. Deshalb wurden keine FPS-, GPU-Frame-, VRAM- oder acht-Spieler-Serverwerte erfunden. Die Zielwerte 60 FPS bei 1080p und stabile Server-Ticks sind noch nicht als erreicht zu bewerten.

## Empfohlene Profiling-Matrix

1. 1080p, Sichtweite 1–4, Schatten an/aus.
2. 10-minütige Reise über mindestens 2’000 Blöcke.
3. wiederholtes Abbauen/Platzieren an Chunkgrenzen.
4. 30-minütige Nacht mit maximaler Kreaturenzahl.
5. Heap-Snapshots vor und nach drei Weltwechseln.
6. Performance-Trace während Chunkaufbau und Autosave.

Für den Vollumfang sind Greedy Meshing in Worker-Threads, binäre Chunkdaten, asynchrones Licht und räumliche Entity-Indizes vorgesehen.
