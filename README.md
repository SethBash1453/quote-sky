# Quote Sky

A quote book kept in three illustrated night skies: a woodblock sea, a seventies sci-fi planet and a pixel campsite. Every quote is a star, and every theme is a constellation.

It is a static web app with no server and no accounts. Quotes are stored only in the browser on your own device, and nothing is sent anywhere. This repository contains the app and a few famous sample quotes, never anyone's personal quote book.

- `index.html`: the app and its artwork
- `store.js`: on-device storage, backup and restore
- `extra.js`: install steps and backup buttons
- `sw.js`: keeps the app working offline

Backup files (`quote-sky-*.json`) hold personal quotes. Don't commit them.

The fonts in `fonts/` (Fraunces, Jersey 20, Shrikhand and Yuji Syuku) come from Google Fonts under the SIL Open Font License 1.1.
