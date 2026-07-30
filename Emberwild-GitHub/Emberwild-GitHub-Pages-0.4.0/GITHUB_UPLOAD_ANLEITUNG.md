# Emberwild auf GitHub veröffentlichen

Du brauchst dafür kein Terminal und musst im Code keinen Benutzernamen oder Repository-Namen eintragen.

## 1. Repository erstellen

1. Öffne [github.com/new](https://github.com/new).
2. Trage als Namen zum Beispiel `emberwild` ein.
3. Wähle **Public**.
4. Aktiviere **Add a README file**, damit sofort ein Hauptbranch erstellt wird.
5. Klicke auf **Create repository**.

## 2. GitHub Pages einschalten

1. Öffne im neuen Repository **Settings**.
2. Klicke links unter **Code and automation** auf **Pages**.
3. Wähle bei **Build and deployment → Source** den Eintrag **GitHub Actions**.

## 3. Dateien hochladen

1. Entpacke das gelieferte ZIP auf deinem PC.
2. Öffne im Repository **Add file → Upload files**.
3. Ziehe den gesamten **Inhalt** des entpackten Ordners in das Upload-Feld. Lade nicht nur die ZIP-Datei hoch.
4. Wichtig: `package.json`, `index.html`, `src`, `public`, `tools` und `.github` müssen direkt auf der obersten Ebene des Repositorys liegen.
5. Klicke unten auf **Commit changes**.

## 4. Veröffentlichung abwarten

1. Öffne oben den Tab **Actions**.
2. Klicke auf **Emberwild auf GitHub Pages veröffentlichen**.
3. Warte, bis beide Schritte **build** und **deploy** grün sind.
4. Den fertigen Link findest du im Schritt **deploy** oder unter **Settings → Pages**.

Bei einem Repository namens `emberwild` ist die Adresse normalerweise:

```text
https://DEIN-GITHUB-NAME.github.io/emberwild/
```

Wenn dein Repository exakt `DEIN-GITHUB-NAME.github.io` heisst, ist die Adresse:

```text
https://DEIN-GITHUB-NAME.github.io/
```

## Spätere Aktualisierungen

Wenn du geänderte Dateien wieder auf den Hauptbranch hochlädst, testet, baut und veröffentlicht GitHub das Spiel automatisch neu. Gespeicherte Welten liegen im Browser des jeweiligen Geräts. Ein neues Deployment löscht sie nicht.

## Falls die Aktion rot wird

- Prüfe unter **Settings → Pages**, ob als Quelle wirklich **GitHub Actions** eingestellt ist.
- Prüfe, ob die Dateien direkt im Repository liegen und nicht in einem zusätzlichen Unterordner.
- Öffne den roten Schritt unter **Actions**; dort zeigt GitHub die genaue Fehlermeldung.
- Nach einer Korrektur kannst du unter **Actions → Run workflow** die Veröffentlichung erneut starten.
