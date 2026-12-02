# Matematika – az alapoktól a diákolimpiáig

Egymásra épülő, magyar nyelvű matematika-tananyag hét szinten (alapozótól az IMO-szintig), nyolc témakör-szálban.

- **Megnyitás:** `index.html` közvetlenül böngészőben (internet nélkül is működik), vagy helyi szerverrel: `python3 -m http.server` → http://localhost:8000
- **Technika:** sima HTML + JavaScript, build lépés nélkül. Képletek: [KaTeX](https://katex.org) (helyben, `vendor/katex`). Interaktív vektoros geometria: [JSXGraph](https://jsxgraph.org) (helyben, `vendor/jsxgraph`), statikus ábrák: beágyazott SVG. Asztali és mobil nézet, világos/sötét mód, haladás mentése a böngészőben.
- **Haladás átvitele eszközök között** (felső sáv, telefon–laptop ikon): QR-kód (laptopról telefonra), másolható/küldhető haladás-link (telefonról laptopra), és beillesztéses betöltés. Szerver nincs: a haladás a link `#haladas=…` részében utazik (ez a rész nem jut el a tárhelyszolgáltatóhoz), importáláskor összefésül. A QR-kód csak webcímről (http/https) futó oldalon jelenik meg. Kód: `assets/js/sync.js`, QR: `vendor/qrcode-generator`.

## Szerkezet

| Hely | Tartalom |
|---|---|
| `index.html` | főoldal: szintek, szálak, leckelista, haladás |
| `impresszum.html` | impresszum: készítők, licenc |
| `curriculum/curriculum.js` | a tananyag: szintek, szálak, leckék előfeltételekkel (a sorrend érvényes tanulási sorrend) |
| `leckek/<szint>/<id>.html` | a leckék |
| `leckek/_minta/minta.html` | formai minta minden építőelemmel |
| `assets/js/app.js` | oldalmotor: navigáció, dobozok, feladat-ellenőrzés, KaTeX, JSXGraph |
| `assets/js/sync.js` | haladás átvitele (QR-kód / link / kód), igény szerint töltődik be |
| `assets/css/main.css` | stílusok (reszponzív, sötét mód) |
| `assets/js/tags.js` | a feladatcímkék magyarázatai (buborék) |
| `assets/icons/` | a logó mint favicon (`favicon.svg`, `favicon.ico`, `apple-touch-icon.png`) |
| `docs/AUTHORING.md` | szerzői útmutató – leckeírás szabályai |
| `docs/CURRICULUM.md` | a tananyag tervezési elvei |
| `tools/validate.mjs` | statikus ellenőrzés (szerkezet, előfeltétel-sorrend, KaTeX, feladatok, linkek) |
| `tools/shot.mjs` | böngészős ellenőrzés fej nélküli Chrome-mal + képernyőképek |

## Ellenőrzés

```bash
node tools/validate.mjs
node tools/shot.mjs leckek/_minta/minta.html --full
```

## Licencek

A tananyag és a saját kód közkincs (Public Domain, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.hu)); részletek: `impresszum.html`. Kivételek a beépített külső könyvtárak és a versenyfeladatok kitűzései.

KaTeX: MIT, betűtípusai: SIL OFL 1.1. JSXGraph: LGPL / MIT. qrcode-generator (Kazuhiko Arase): MIT (lásd `vendor/*/LICENSE*`).
