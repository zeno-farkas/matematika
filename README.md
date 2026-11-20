# Matematika – az alapoktól a diákolimpiáig

Egymásra épülő, magyar nyelvű matematika-tananyag hét szinten (alapozótól az IMO-szintig), nyolc témakör-szálban.

- **Megnyitás:** `index.html` közvetlenül böngészőben (internet nélkül is működik), vagy helyi szerverrel: `python3 -m http.server` → http://localhost:8000
- **Technika:** sima HTML + JavaScript, build lépés nélkül. Képletek: [KaTeX](https://katex.org) (helyben, `vendor/katex`). Interaktív vektoros geometria: [JSXGraph](https://jsxgraph.org) (helyben, `vendor/jsxgraph`), statikus ábrák: beágyazott SVG. Asztali és mobil nézet, világos/sötét mód, haladás mentése a böngészőben.

## Szerkezet

| Hely | Tartalom |
|---|---|
| `index.html` | főoldal: szintek, szálak, leckelista, haladás |
| `curriculum/curriculum.js` | a tananyag: szintek, szálak, leckék előfeltételekkel (a sorrend érvényes tanulási sorrend) |
| `lessons/<szint>/<id>.html` | a leckék |
| `lessons/_minta/minta.html` | formai minta minden építőelemmel |
| `assets/js/app.js` | oldalmotor: navigáció, dobozok, feladat-ellenőrzés, KaTeX, JSXGraph |
| `assets/css/main.css` | stílusok (reszponzív, sötét mód) |
| `docs/AUTHORING.md` | szerzői útmutató – leckeírás szabályai |
| `docs/CURRICULUM.md` | a tananyag tervezési elvei |
| `tools/validate.mjs` | statikus ellenőrzés (szerkezet, előfeltétel-sorrend, KaTeX, feladatok, linkek) |
| `tools/shot.mjs` | böngészős ellenőrzés fej nélküli Chrome-mal + képernyőképek |

## Ellenőrzés

```bash
node tools/validate.mjs
node tools/shot.mjs lessons/_minta/minta.html --full
```

## Licencek

KaTeX: MIT. JSXGraph: LGPL / MIT (lásd `vendor/*/LICENSE*`).
