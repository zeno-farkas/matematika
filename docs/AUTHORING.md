# Szerzői útmutató – leckék írása

Ez a dokumentum minden lecke írójára (emberre és AI-ügynökre egyaránt) kötelező. A formai minta: [leckek/_minta/minta.html](../leckek/_minta/minta.html) – ebben minden építőelem szerepel.

## 1. Az alapelv: csak arra építünk, ami már megvolt

A tananyag célja, hogy egy adott szinten álló tanuló **minden** leckét megértsen pusztán a korábbi leckék alapján.

- A lecke csak olyan fogalmat, jelölést, tételt, módszert használhat, amelyet
  (a) ez a lecke vezet be és megmagyaráz, vagy
  (b) a lecke előfeltételeinek (`prereqs`) **tranzitív lezártja** már bevezetett (a `curriculum.js` `introduces` mezői szerint).
- A hétköznapi tudás (pl. idő, pénz, hosszúság mint tapasztalat) az alsóbb szinteken is használható, de matematikai fogalomként csak bevezetés után.
- Ha egy feladathoz vagy bizonyításhoz kellene valami, ami még nem volt: vagy hagyd ki, vagy vezesd be röviden itt (és jelezd a `notes`-ban), vagy tedd „Kitekintés” (`details.more`) blokkba, egyértelműen jelezve, hogy későbbi anyag.
- A feladatok megoldásai is csak a megengedett eszközöket használhatják. (Pl. 3. szinten nincs másodfokú megoldóképlet, 4. szint előtt nincs trigonometria, 5. szint előtt nincs derivált.)
- Előre-hivatkozás („később látni fogjuk…”) megengedett, de a megértéshez nem lehet szükséges.

## 2. Fájl és keret

- Hely: `leckek/<szint>/<id>.html`, pl. `leckek/3/3-geometria-04.html`. Az `id` a `curriculum.js`-ből jön.
- A fej pontosan a mintáé (relatív útvonalak `../../`-vel), a `<body data-lesson="<id>">` kötelező.
- Egy `<main class="lesson">`, benne pontosan egy `<h1>` (a lecke címe, egyezzen a tananyagbelivel), utána `<p class="lead">` (1–3 mondat: miről szól a lecke).
- A szintet, szálat, előfeltételeket, lapozót, „kész” gombot **a motor generálja** – ne írd bele.
- Nincs külső hivatkozás (CDN, kép URL). Minden ábra beágyazott (SVG vagy JSXGraph).
- Más leckére hivatkozni relatív linkkel lehet: `<a href="../2/2-szam-03.html">…</a>` – csak a tananyagban létező leckére.

## 3. Ajánlott szerkezet (`<h2>` szakaszok)

1. **Bevezető / Miért érdekes?** – motiváló kérdés, probléma vagy jelenség.
2. **Elmélet** – fogalmak (`.box.def`), tételek (`.box.thm`), bizonyítások (`.box.proof`), magyarázó ábrák. Akár több `<h2>`-re bontva.
3. **Kidolgozott példák** – legalább 2–4 `.box.example`, lépésről lépésre, a gondolatmenetet is megmutatva („Mire figyeljünk?”, „Miért jó ez az ötlet?”).
4. **Gyakori hibák** (`.box.warn`) – ahol releváns.
5. **Feladatok** – lásd 5. pont.
6. **Összefoglalás** (`.box.summary`) – a lecke lényege pontokba szedve.

Opcionális: `.box.history` (érdekesség, történet), `.box.method` (módszer/stratégia, főleg versenyszinten), `<details class="more">` (kitekintés).

## 4. Építőelemek

| Elem | HTML |
|---|---|
| Definíció | `<div class="box def" data-title="név">…</div>` |
| Tétel / segédtétel / következmény | `.box.thm`, `.box.lemma`, `.box.cor` |
| Bizonyítás | `<div class="box proof">…</div>` (a ∎ jelet a CSS teszi ki) |
| Példa | `.box.example` |
| Megjegyzés / gyakori hiba / érdekesség / módszer / összefoglalás | `.box.note`, `.box.warn`, `.box.history`, `.box.method`, `.box.summary` |
| Kinyitható kitekintés | `<details class="more"><summary>Cím</summary>…</details>` |

A számozást és a címkét („2. tétel”) a motor teszi ki; a `data-title` HTML-t is tartalmazhat (pl. `$…$`).

### Feladat

```html
<div class="exercise" data-key="7" data-difficulty="2" data-tag="bizonyítás">
  <p>Feladat szövege…</p>
  <div class="check" data-answer="5/6" data-unit="cm"></div>   <!-- opcionális automatikus ellenőrzés -->
  <details class="hint"><p>Tipp…</p></details>                 <!-- opcionális, többször is -->
  <details class="solution"><p>Teljes megoldás…</p></details>  <!-- KÖTELEZŐ -->
</div>
```

- `data-key` (KÖTELEZŐ): a feladat állandó azonosítója, ehhez kötődik a tanuló mentett „megoldva” jelölése (localStorage és a haladás-átviteli kód). Leckén belül egyedi egész 1 és 64 között. **Soha ne számozd át:** új feladat (bárhová szúrod be) az eddigi legnagyobb + 1 értéket kapja; törölt feladat kulcsát ne használd újra. A megjelenő sorszám („3. feladat”) ettől függetlenül a helyét követi. A `validate.mjs` ellenőrzi.
- `data-difficulty`: 1 = gyakorló, 2 = haladó, 3 = kihívás. `data-tag` (opcionális): pl. „bizonyítás”, „szöveges”, „verseny”, „OKTV 2019” stb. Ha van illő meglévő címke, azt használd. Minden címkéhez kell magyarázat az `assets/js/tags.js`-ben (kulcs: a címke pontos szövege). Ez buborékban jelenik meg, ha az olvasó a címke fölé viszi az egeret, billentyűzettel rálép, vagy megérinti. Sima szöveg legyen, HTML és `$…$` képlet nélkül, 1–2 mondat, és ne árulja el a megoldást. Forrásnál írd ki a verseny nevét és a feladat számát. A `validate.mjs` jelzi, ha egy címkének nincs magyarázata.
- `.check` – egyetlen szám/kifejezés: `data-answer="12"`, `"5/6"`, `"sqrt(2)"`, `"2*pi"`; alternatívák `|`-vel: `"0.5|1/2"`.
  - Tűrés: `data-tol="1e-3"` (ekkor |eltérés| ≤ tol·max(1,|válasz|), azaz 1 alatti válasznál abszolút!). Alapból relatív 1e-6 (+1e-9) – nagyon kicsi válaszoknál ne adj meg nagy `data-tol`-t, inkább a kitevőt kérdezd. A tanuló írhat tizedesvesszőt, törtet, `sqrt`, `pi`, `^` jelet.
  - Több érték (sorrend nélkül): `data-type="set" data-answer="2;-3"` – a tanuló `;`-vel választja el őket.
  - Szöveges válasz: `data-type="text" data-answer="igen|igaz"` (kis/nagybetű nem számít).
  - `data-label="$x=$"`, `data-unit="cm²"`, `data-placeholder` opcionális.
  - Csak akkor használd, ha a válasz egyértelműen beírható. Bizonyítási feladatnál ne.
- Feleletválasztós: `<ul class="mc"><li>…</li><li data-correct>…</li></ul>` (egy vagy több helyes).
- Minden feladatnak **teljes, érthető megoldása** legyen (nem csak végeredmény), a lecke szintjén és eszközeivel.

### Mennyiség

- Feladatok: legalább **8**, ajánlott 10–15, mindhárom nehézségi szintből; a sorrend nehézség szerint növekvő. Versenyszinten (6–7.) kevesebb, de mélyebb feladat is elég (min. 6), részletes megoldással.
- Kidolgozott példák: legalább 2 (versenyszinten 3–5, a módszer több arcát mutatva).
- Egy lecke ≈ egy alapos tanulási alkalom (30–60 perc olvasás + feladatmegoldás).

## 5. Képletek (KaTeX)

- Szövegközi: `$…$`, kiemelt: `$$…$$`. Csak KaTeX által támogatott parancsok.
- **HTML-csapda:** képletben a `<` és `>` jel helyett `\lt` és `\gt` (vagy `&lt;`, `&gt;`) kell, különben a böngésző tagnak nézi. `\le`, `\ge`, `\ne` nyugodtan.
- Szöveges `$` jel (pénz) ne legyen – Ft-ot használunk.
- Saját makrók: `\N \Z \Q \R \C`, `\lnko(a;\,b)` (pontosvesszővel, mint a koordinátáknál), `\lkkt`, `\tg`, `\ctg`, `\arctg`, `\abs{x}`, `\floor{x}`, `\ceil{x}`, `\vek{AB}`, `\szakasz{AB}`, `\dd x`, `\P(A)`, `\E(X)`, `\D(X)`.
- Magyar jelölések:
  - tizedesvessző: `$3{,}14$` (a `{,}` kell, hogy ne legyen utána szóköz); ezres tagolás: `$12\,345$`;
  - pont koordinátái: `$A(2;\,3)$`; intervallum makróval: `$\intcc{a}{b}$` = [a; b], `$\intoo{a}{b}$` = ]a; b[, `$\intco{a}{b}$` = [a; b[, `$\intoc{a}{b}$` = ]a; b] – ezek helyes térközt adnak (`M = \intoo{-2}{3}`), a nyers `]-2;3[` írásmód rosszul szedődik;
  - két intervallum uniójánál a `\cup` köré tegyél `\;`-t: `\intoo{-\infty}{4}\;\cup\;\intoo{4}{\infty}`;
  - abszolútérték-jel vagy `]` utáni negatív előjel: `|{-}x|` (különben kivonásjelként tágan szedi), vagy `\abs{-x}`;
  - `\tg x`, `\ctg x`; lnko, lkkt; `$a \mid b$` (osztója); `$a \equiv b \pmod{m}$`;
  - szorzás alsóbb szinteken `\cdot`, osztás `:` is lehet; halmazok: `\cup`, `\cap`, `\setminus`, `\emptyset`.
- Feladatszövegben a számok is képletben legyenek ($5$ cm), hogy egységes legyen a betűtípus.
- A képlet és az utána közvetlenül következő írásjel vagy rag (`$5$-öt.`), illetve az előtte álló nyitó zárójel vagy idézőjel (`($x$`, `„$3$`) sorvégi szétválását a motor automatikusan megakadályozza – ehhez nem kell kézzel `nowrap`-ot írni; a ragot sima kötőjellel (`-`) írd. A hosszú képlet belül (`=`, `+` után) ettől még törhet.
- Hosszú, vesszővel elválasztott számsorban a KaTeX nem tör: írj `,\allowbreak\ ` elválasztót (`$1,\allowbreak\ 3,\allowbreak\ 5$`), vagy írd a számokat külön képletekbe.
- Igazságtáblához, sok oszlopos kis táblázathoz: `<table class="truth">` (vagy `class="compact"`) – tömör, mobilon is elfér.
- Két képlet közötti nagykötőjel (`$9$–$9$`) mobilon megtörhet – írd egy képletbe: `$9\text{–}9$`.
- Szám és mértékegység közé `&nbsp;` (`$400$&nbsp;m²`) – a motor ezt is egyben tartja.
- Szövegközi `\dfrac` mobilon összeér a szomszédos sorokkal – magas törtet inkább kiemelt képletbe tegyél.
- Mobilon (390 px) a hosszú soron belüli láncot (`… = … = …`) inkább bontsd kiemelt `aligned` blokkba; a `shot.mjs` jelzi, ha egy soron belüli képlet kilóg.
- A `<summary>` címben is lehet képlet.

## 6. Ábrák

Minden geometria-lecke és a legtöbb függvény-lecke kapjon ábrát; ahol a mozgatás segít a megértésben, legyen interaktív.

### Interaktív (JSXGraph)

```html
<figure class="geo" data-bbox="-1,6,8,-1" data-axis="false" data-grid="false">
  <script type="text/geo">
    const A = b.create('point', [0, 0], {name: 'A'});
    const B = b.create('point', [5, 1], {name: 'B'});
    b.create('segment', [A, B]);
  </script>
  <figcaption>Mit mutat az ábra, mit érdemes kipróbálni.</figcaption>
</figure>
```

- A kódban elérhető: `b` (a tábla), `C` (téma-színek: `C.fg, C.muted, C.blue, C.red, C.green, C.orange, C.purple, C.teal, C.yellow, C.gray, C.fill`), `JXG`.
- **Színt mindig `C.*`-ból** adj (a sötét mód miatt); ne írj be hex kódot.
- `data-bbox="xmin,ymax,xmax,ymin"`; a képarány ebből jön (vagy `data-ratio`). `data-axis="true"` tengelyek, `data-grid="true"` rács, `data-nav="true"` nagyítás/mozgatás.
- Szabad (mozgatható) pont alapból kék. Ami nem mozgatható: `{fixed: true}` vagy származtatott pont (`midpoint`, `intersection`, `glider`…). Ha nincs mozgatható elem: `data-interactive="false"`; saját tipp: `data-hint="…"`.
- Dinamikus szöveg: `b.create('text', [x, y, () => '…'])`. Feliratban KaTeX: `{useKatex: true}` a szövegnél; egyszerű betűnevekhez nem kell.
- Osztályok: `figure.geo.small` (keskeny), `figure.geo.wide` (teljes szélesség).
- Hasznos elemek: `point, glider, segment, line, circle, polygon, angle, midpoint, perpendicular, parallel, intersection, functiongraph, curve, slider, text, arrow, integral, riemannsum, tangent, reflection, transform, inequality`.
- Csúszka: `const s = b.create('slider', [[x1,y],[x2,y],[min, kezdő, max]], {name: 'a', snapWidth: 1});` majd `s.Value()`. A felirat a csúszka végénél kezdődik – hagyj neki helyet a bbox-ban.
- A csúszka feliratának `offset`-je nem hat; ha a gomb maximumnál takarja a feliratot, `withLabel: false` és saját `text`. Egy-egy tengelyfelirat elrejtése (a `v` lehet `null`, ezért az eredetire delegálj): `const yt = b.defaultAxes.y.defaultTicks, gen = yt.generateLabelText.bind(yt); yt.generateLabelText = (t, z, v) => { const x = v ?? yt.getDistanceFromZero(z, t); return Math.abs(x + 1) < 1e-9 ? '' : gen(t, z, v); };`
- A tengely- és csúszkafeliratok automatikusan tizedesvesszővel jelennek meg (magyar `intl`). Saját dinamikus szövegben a számot magad alakítsd: `x.toFixed(2).replace('.', ',')`. A negatív előjel is automatikusan valódi mínuszjel (U+2212); saját szövegben: `.replace('-', '−')`. A csúszka beosztása alapból ritka, felirat nélküli – nem kell `ticks: {visible: false}`-szal kerülni.
- Rétegek: a `segment` alapból a `curve` fölött van; ha egy görbének takarnia kell, adj `layer`-t. Gomb (`button`) `y` koordinátája a függőleges közepe. JSXGraph-szövegben a többszörös szóköz összeesik.
- A `≠` jel a tábla betűtípusában rosszul jelenhet meg – használj `{useKatex: true}` szöveget `\ne`-vel.

### Statikus SVG

```html
<figure class="svg small">
  <svg viewBox="0 0 240 170" role="img" aria-label="rövid leírás">…</svg>
  <figcaption>…</figcaption>
</figure>
```

- Színek: `currentColor` (szövegszín) és CSS-változók: `var(--def)`, `var(--thm)`, `var(--example)`, `var(--warn)`, `var(--note)`, `var(--accent)`, `var(--fg-muted)`, `var(--def-soft)` stb. Élénk rajzszínek (mindkét témában felismerhetők, pl. színfelismeréshez): `var(--red)`, `var(--yellow)`, `var(--green)`, `var(--blue)`, `var(--orange)`, `var(--purple)`, `var(--pink)`, `var(--brown)`. Hex kód ne legyen.
- Feliratok `<text>`-tel, `font-size` 13–18 a viewBox-hoz mérten; dőlt (`font-style="italic"`) a változóneveknél.
- Ne szélesebb 560 px-nél logikailag; mobilon kicsinyedik.

## 7. Stílus és nyelv

- Magyar nyelv, helyes matematikai szaknyelvvel (a magyar iskolai hagyomány szerinti elnevezésekkel: befogó, átfogó, lnko, számtani sorozat, mértani közép, …).
- A hangnem a szinthez igazodjon:
  - **1. szint:** rövid mondatok, közvetlen megszólítás („Számold meg…”), sok kép, konkrét tárgyak, kis számok. Kerüld a formális jelölést, ahol nem kell.
  - **2–3. szint:** barátságos, de pontos; minden új szakszó definícióval; sok kidolgozott példa.
  - **4–5. szint:** érettségi pontosság, a tételek bizonyítással (ahol a szinten bizonyítható), alkalmazási feladatok.
  - **6–7. szint:** versenyszemlélet: ötletek, módszerek, „hogyan jöhetünk rá?”, teljes, szigorú bizonyítások; klasszikus versenyfeladatok forrásmegjelöléssel (pl. „IMO 1988/6”, „KöMaL B. 4321”, „OKTV 2015/16, II. kat.”) – a **megoldást saját szavaiddal** írd.
- Eredeti szöveg: tankönyvekből, honlapokról ne másolj. Közismert tételek, definíciók és klasszikus feladatok természetesen szerepelhetnek.
- Minden matematikai állítás legyen helyes. Számold újra a példákat és a `data-answer` értékeket!

## 8. Ellenőrzés (kötelező, mielőtt késznek jelölöd)

```bash
node tools/validate.mjs leckek/3/3-geometria-04.html        # szerkezet, KaTeX, feladatok, linkek
SHOT_DIR=<saját, leckénkénti scratch-könyvtár> node tools/shot.mjs leckek/3/3-geometria-04.html --full --open-details
                                                             # böngészős futtatás: JS/KaTeX/ábrahibák,
                                                             # túlcsordulás 1280 és 390 px-en, képernyőképek
```

Mindkettőnek hiba nélkül kell lefutnia, és a `shot.mjs` figyelmeztetései (túl széles kiemelt vagy kilógó soron belüli képlet) is legyenek kijavítva. Minden ideiglenes fájlod (szkript, kép) a saját, leckénkénti scratch-alkönyvtáradba kerüljön – a párhuzamosan dolgozó szerzők felülírnák a közös nevű fájlokat. A képernyőképeket nézd meg (ábrák olvashatók, semmi nem lóg ki). Ezután a `curriculum.js`-ben a lecke `status` mezője `"ready"` lehet (ezt a koordinátor állítja).
