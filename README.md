# GameHub – GitHub-Pages-Spieleportal

## Einmalige Einrichtung

1. Lade den Inhalt dieses Projekts in dein GitHub-Repository hoch.
2. Erstelle im Repository den Ordner `games`.
3. Aktiviere unter **Settings → Pages** die Veröffentlichung über `Deploy from a branch`, Branch `main`, Ordner `/ (root)`.
4. Öffne deine GitHub-Pages-Adresse: `https://DEIN-USERNAME.github.io/REPOSITORY/`.

Das Repository muss **öffentlich** sein, damit die Website die Spieleordner über die GitHub-API lesen kann.

## Neue Spiele hinzufügen

Für jedes Spiel einen eigenen Ordner unter `games/` erstellen:

```text
games/
  mein-neues-spiel/
    index.html
    cover.jpg
```

- `index.html`: Startdatei des Spiels.
- `cover.jpg`: Titelbild (empfohlen: 16:10 oder 16:9).
- Der Ordnername wird automatisch zum angezeigten Titel. Beispiel: `mein-neues-spiel` → „Mein Neues Spiel“.

Unterstützte Titelbilder: `cover.jpg`, `cover.jpeg`, `cover.png`, `cover.webp`.
Die Website ignoriert Ordner ohne `index.html`.

Nach dem Hochladen kann es kurz dauern, bis GitHub Pages aktualisiert ist. Die Spieleübersicht liest die Ordner bei jedem Seitenaufruf neu über die GitHub-API.

## Hinweise

- Die Spiele müssen als Browser-Spiel funktionieren (HTML/CSS/JavaScript und passende Assets).
- Relative Dateipfade im Spiel sollten relativ zum jeweiligen Spieleordner sein.
- Das Repository und der `games`-Ordner müssen öffentlich erreichbar sein.
- Neue Spiele erscheinen automatisch; du musst keine `games.json` bearbeiten.
