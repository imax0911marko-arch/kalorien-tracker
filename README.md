# Kalorien-Tracker

Web-App mit Barcode-Scanner. Kein Build nötig, die Dateien laufen direkt über GitHub Pages.

- Die Daten liegen nur im Browser des Geräts (`localStorage`). Unter „Sicherung“ lassen sie sich speichern und laden.
- Nährwerte kommen von [Open Food Facts](https://world.openfoodfacts.org) (ODbL).
- Eingebaute Lebensmittel (`data/foods.json`): Bundeslebensmittelschlüssel 4.0 (Max Rubner-Institut, CC BY 4.0, DOI 10.25826/Data20251217-134202-0, gekürzt und gerundet), Gerichte aus der Schweizer Nährwertdatenbank V 7.1 (BLV) und Angaben von McDonald's und Burger King Deutschland. Aufbereitet aus [Purrtion](https://github.com/Congamer69/Purrtion) mit `tools/build_foods.py`.
- Essen ohne Packung lässt sich über eine private Claude-Seite per Foto schätzen (`GUESS_URL` in `app.js`). Das Ergebnis kommt über die Zwischenablage zurück, die App selbst schickt keine Fotos.
- Barcodes liest [zxing-wasm](https://github.com/Sec-ant/zxing-wasm) 3.1.9 (MIT) direkt auf dem Gerät.
- Wenn sich Dateien in `vendor/`, `fonts/`, `icons/` oder `data/` ändern: `C` in `sw.js` hochzählen.

Kamera und Offline-Modus brauchen HTTPS oder `localhost`.
