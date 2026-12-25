# Purgo Deutschland – Weihnachtsbilder 2026

Vier Motive und eine Variante „Frohe Weihnachten wünscht Purgo Deutschland“, jeweils als Story (1080 × 1920, Instagram und WhatsApp) und als Instagram-Beitrag (1080 × 1350).

Die fertigen Bilder liegen in `Purgo_Weihnachten/`:

1. Pink
2. Weiß mit pinken Akzenten, dazu Variante 2b mit kleinem Zahn mit Schleife
3. Weihnachtszahn
4. Netzwerkbaum

## Bilder ändern

`quelle/` enthält Fotohintergründe, Logos, Schriften und die Skripte. Texte, Größen und Positionen stehen in `quelle/build.js`.

```sh
cd quelle
python3 prep.py   # Hintergründe vorbereiten (braucht Pillow und NumPy)
node build.js     # Bilder rendern (braucht Playwright mit Chromium)
```

`build.js` überschreibt die Bilder in `Purgo_Weihnachten/`.

## Herkunft

- Die Fotohintergründe der Motive 1 bis 3 sind KI-generiert (Magnific). Motiv 4 wird vollständig in `build.js` gezeichnet.
- Die Schriften Great Vibes und Poppins stehen unter der SIL Open Font License, siehe `quelle/schriften/`.
- Das Purgo-Logo ist Eigentum des Markeninhabers.
