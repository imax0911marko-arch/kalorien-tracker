# Kalorien-Tracker

Web-App mit Barcode-Scanner. Kein Build nötig, die Dateien laufen direkt über GitHub Pages.

- Die Daten liegen nur im Browser des Geräts (`localStorage`). Unter „Sicherung“ lassen sie sich speichern und laden.
- Nährwerte kommen von [Open Food Facts](https://world.openfoodfacts.org) (ODbL).
- Barcodes liest [zxing-wasm](https://github.com/Sec-ant/zxing-wasm) 3.1.9 (MIT) direkt auf dem Gerät.
- Wenn sich Dateien in `vendor/`, `fonts/` oder `icons/` ändern: `C` in `sw.js` hochzählen.

Kamera und Offline-Modus brauchen HTTPS oder `localhost`.
