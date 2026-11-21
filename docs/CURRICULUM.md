# A tananyag felépítése

Ez a dokumentum a tananyag tervezési elveit írja le: mit tud a tanuló az egyes szintek végén, hogyan halad végig egy-egy témakör (szál) a hét szinten, és hogyan működnek az előfeltételek. A tananyag adatai a [`curriculum/curriculum.js`](../curriculum/curriculum.js) fájlban vannak. A leckék írásának szabályait a [`docs/AUTHORING.md`](AUTHORING.md) tartalmazza.

## 1. Tervezési elvek

1. **Csak arra építünk, ami már megvolt.** Egy adott szinten álló tanuló minden leckét megért pusztán a korábbi leckék alapján. A tananyag ezért egy *előfeltétel-gráf* (irányított, körmentes gráf). Minden lecke felsorolja a közvetlen előfeltételeit, és az előfeltételek tranzitív lezártja tartalmaz minden fogalmat, jelölést, tételt és módszert, amelyet a lecke használ.
2. **A sorrend maga is tanulási út.** A `lessons` tömb sorrendje érvényes tanulási sorrend. Minden előfeltétel korábban szerepel, mint a rá épülő lecke. A leckék szint szerint növekvő sorrendben követik egymást (előbb az összes 1. szintű, aztán a 2. szintűek, …). Előfeltétel csak azonos vagy alacsonyabb szintű lecke lehet.
3. **Egy lecke egy tanulási alkalom.** Egy lecke 30–60 perc olvasás és feladatmegoldás, egyetlen összefüggő témával. Kerüljük az óriásleckéket, amelyekbe négy-öt külön fejezetnyi anyag zsúfolódik (ezeket kettébontottuk, pl. a deriválási szabályokat és az elemi függvények deriváltját, vagy a határértéket és a folytonosságot). Kerüljük a túl vékony szeleteket is (ezeket összevontuk, pl. a bijektív összeszámlálást és a kombinatorikus bizonyítást).
4. **Minden fogalomnak egy „gazdája” van.** Egy fogalmat egy lecke vezet be (`introduces`). A későbbi leckék erre hivatkoznak, és legfeljebb ismétlik vagy továbbfejlesztik. Ha egy későbbi lecke ugyanazt a témát magasabb szinten veszi elő, akkor az `introduces` mezőjében csak az új elemek szerepelnek (pl. a 4. szint a kongruencia elméletét vezeti be, az 5. szint a versenyalkalmazásait, a 6. szint a Fermat–Euler-elméletet).
5. **Hazai hagyomány és követelmények.** A NAT 2020, a kerettantervek, valamint a közép- és emelt szintű érettségi követelményei mind lefedettek, a magyar iskolai szaknyelvvel (befogó, átfogó, lnko, lkkt, számtani és mértani sorozat, tg, ctg, …).
6. **A versenymatematika nem szakadék.** A versenyízű gondolkodást korán, az életkornak megfelelő formában vezetjük be: logikai fejtörők, paritás, skatulya-elv és egyszerű játékok már az 1. szinten; invariánsok, színezések, gráfok és nyerő stratégiák a 3. szinten; indukció, extremális elv, közepek közötti egyenlőtlenség, kongruencia, nem szokványos egyenletek és elemi diofantoszi módszerek a 4. szinten. Így a 6–7. szint ezekre épít, nem a semmiből indul.
7. **Teljes olimpiai lefedettség.** A 6–7. szint az IMO mind a négy területét lefedi. *Algebra:* egyenlőtlenségek (A–G, Cauchy–Schwarz, rendezési, Jensen, Schur, Muirhead, SOS, érintő-trükk, Hölder, Karamata), polinomok, Viète, egységgyökök, függvényegyenletek, rekurziók. *Számelmélet:* kongruenciák, Fermat, Euler, kínai maradéktétel, rend és primitív gyök, kvadratikus maradékok, LTE, p-adikus értékelés, diofantoszi és Pell-egyenletek, Zsigmondy-tétel, Vieta-ugrás. *Kombinatorika:* bijekciók, szita, generátorfüggvények, skatulya-elv, invariánsok, extremális elv, kettős leszámlálás, gráfok, Ramsey, Turán, Hall, játékok, kombinatorikus geometria, valószínűségi módszer. *Geometria:* szögszámolás, húrnégyszögek, hatvány, Ceva–Menelaosz, nevezetes pontok és körök, hasonlóság, forgatva nyújtás, inverzió, projektív módszerek, komplex, baricentrikus és trigonometrikus számolás, geometriai egyenlőtlenségek, valamint térgeometria az OKTV-hez.

## 2. A szintek

| Szint | Név | Korosztály | Leckék |
|---|---|---|---|
| 1 | Alapozó | ≈ 1–4. osztály | 33 |
| 2 | Felső tagozat I. | ≈ 5–6. osztály | 37 |
| 3 | Felső tagozat II. | ≈ 7–8. osztály | 37 |
| 4 | Középiskola – alapok | ≈ 9–10. osztály | 50 |
| 5 | Középiskola – emelt szint | 11–12. osztály, emelt érettségi | 48 |
| 6 | Versenymatematika | OKTV, Arany Dániel, KöMaL | 47 |
| 7 | Diákolimpia | IMO-szint | 40 |
| | | **összesen** | **292** |

**1. szint – Alapozó.** A számfogalom kiépítése a számlálástól a 10 000-es számkörig, a négy alapművelet fejben és írásban (írásbeli szorzás, majd külön leckében az írásbeli osztás), a műveleti tulajdonságok és a római számok. A geometriában a tájékozódás, a síkidomok és a testek, a merőleges és a párhuzamos, a mérés (hosszúság, majd tömeg, űrtartalom, idő és pénz), a tükrözés és a nagyítás a négyzetrácson, végül a kerület és a terület. Már itt megjelennek a nyitott mondatok, a szabálygép, a Venn-diagram, a logikai fejtörők, a „legalább hány?” típusú kérdések (a skatulya-elv csírája) és az egyszerű elvevős játékok. A cél: a tanuló biztosan számol, és rendszeresen, ellenőrizve gondolkodik.

**2. szint – Felső tagozat I.** A törtek, a tizedes törtek, a negatív számok és a százalék, az arány és az arányos osztás. Az oszthatóság, a prímek, az lnko és az lkkt. A geometria pontos alapfogalmakkal indul (térelemek, távolság, a kör), aztán jönnek a szögek, a szögpárok, a tengelyes tükrözés, a háromszögek és a négyszögek, az alapszerkesztések, a terület és a téglatest. Megjelenik a betű mint változó: képletek, egyszerű egyenletek mérlegelvvel, egyszerű egyenlőtlenségek, szöveges feladatok. A logikában a tagadás, a halmazok és az érvelés („miért nem elég tíz példa?”), a kombinatorikában a szorzási szabály, a skatulya-elv és a paritás.

**3. szint – Felső tagozat II.** A racionális számok, a hatványozás azonosságai, a normálalak és a négyzetgyök. Az algebrai kifejezések, a nevezetes azonosságok, az elsőfokú egyenletek, egyenlőtlenségek és szöveges feladatok. A függvény fogalma, a lineáris, az abszolútérték- és a négyzetfüggvény, a grafikus egyenletmegoldás és a sorozatok. A geometriában az egybevágósági transzformációk, az egybevágóság, a háromszög nevezetes vonalai, Thalész és Pitagorasz tétele, a kör és a hasáb. Az első rendszeres bizonyítási módszerek: direkt, indirekt, esetszétválasztás, oszthatósági bizonyítás maradékokkal, invariánsok, nyerő stratégiák, gráfok.

**4. szint – Középiskola, alapok.** Halmazok és matematikai logika, bizonyítási módszerek (köztük a legkisebb ellenpélda) és a teljes indukció. A valós számok és a gyökvonás. Az euklideszi algoritmus, a számelmélet alaptétele, a kongruenciák és a diofantoszi egyenletek (a lineárisak és az elemi nemlineáris módszerek). Polinomok, algebrai törtek, egyenletrendszerek, másodfokú egyenletek a megoldóképlettel és a Viète-formulákkal, gyökös és abszolútértékes egyenletek, a számtani és a mértani közép, nem szokványos egyenletek. A függvénytranszformációk és a függvényjellemzés, a másodfokú, gyök-, reciprok- és egészrészfüggvény. A geometriában a hasonlóság, a trigonometria, a kerületi szögek, a húrnégyszögek, a vektorok, valamint a húrok, szelők és érintők szakaszainak tételei. A kombinatorikában a binomiális tétel, a rekurzió, a fák, a skatulya-elv, az extremális elv és a monovariánsok.

**5. szint – Középiskola, emelt szint.** Az emelt érettségi teljes anyaga. Racionális kitevő, az exponenciális és a logaritmusfüggvény, ezek egyenletei. Trigonometrikus azonosságok, függvények és egyenletek, a szinusz- és a koszinusztétel, a koordinátageometria (az egyenes, a kör és a parabola), a térelemek, a gúla, a kúp, a csonka testek és a gömb. Sorozatok és pénzügyi számítások. Az analízis: a sorozat és a függvény határértéke, a folytonosság, a derivált és alkalmazásai, a primitív függvény és a határozott integrál. A valószínűségszámításban a feltételes valószínűség, a nevezetes eloszlások, a várható érték és a geometriai valószínűség. Ezen felül a komplex számok, a polinomok, a nevezetes közepek, az ismétléses kombináció és az Euler-vonalak, mint a versenyszint előkészítése.

**6. szint – Versenymatematika.** Az OKTV, az Arany Dániel-verseny és a KöMaL feladatainak eszköztára. A számelméletben a moduláris inverz, a Fermat-, a Wilson- és az Euler-tétel, a kínai maradéktétel, a multiplikatív függvények, a Legendre-formula, a diofantoszi módszerek és a pitagoraszi számhármasok. Az algebrában a szimmetrikus polinomok, a polinomok gyökei és interpolációja, az A–G, a Cauchy–Schwarz- és a rendezési egyenlőtlenség, a függvényegyenletek, a lineáris rekurziók, a versenyszintű egyenletek és a trigonometria. Az analízisben a konvexitás, a Jensen-egyenlőtlenség, a sorozatok és a középértéktételek. A geometriában a szögszámolás, a hatvány, Ceva és Menelaosz, a nevezetes körök, Ptolemaiosz, a transzformációk, a hasonlóság, a geometriai egyenlőtlenségek, a koordináta-módszer és a térgeometria. A kombinatorikában a bijekciók, a szita, a skatulya-elv, az invariánsok, a lefedések, az extremális elv, a kettős leszámlálás, a gráfelmélet (síkgráfokkal), a játékok és a Catalan-számok. Végül a mérlegeléses és kérdezős fejtörők, valamint a valószínűség versenyfeladatokban.

**7. szint – Diákolimpia.** Az IMO-feladatok haladó módszerei. Algebra: egyenlőtlenség-technikák (homogenizálás, érintő-trükk, SOS), Schur, Muirhead, Hölder, Karamata, egységgyökök, polinomok ℂ felett, irreducibilitás, függvényegyenletek ℝ-en és ℤ-n, olimpiai sorozatfeladatok. Számelmélet: rend és primitív gyök, kvadratikus maradékok, p-adikus értékelés, LTE, Pell-egyenlet, Zsigmondy-tétel, Vieta-ugrás. Kombinatorika: generátorfüggvények, Ramsey, Turán, Hall, halmazrendszerek, kombinatorikus geometria, folyamatok, Sprague–Grundy-elmélet, becslés és konstrukció, a valószínűségi módszer. Geometria: forgatva nyújtás és Miquel-pont, az inverzió alapjai és alkalmazásai, kettősviszony, pólus és poláris, projektív tételek, komplex, baricentrikus és trigonometrikus számolás, izogonális konjugáltak, nevezetes konfigurációk, geometriai egyenlőtlenségek. A záró lecke a feladatmegoldási stratégiát és a pontozásra kész bizonyításírást foglalja össze.

## 3. A szálak

A nyolc szál nem minden szinten van jelen: a számelmélet a 2. szinten kezdődik, a „Számok és műveletek” szál az 5. szinten véget ér, mert onnan a számfogalom az algebrába és az analízisbe olvad.

| Szál | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| Logika, halmazok, bizonyítás | 3 | 3 | 2 | 4 | 1 | 2 | 1 |
| Számok és műveletek | 14 | 11 | 4 | 2 | 3 | – | – |
| Számelmélet | – | 3 | 3 | 5 | 1 | 8 | 7 |
| Algebra | 2 | 3 | 6 | 12 | 7 | 10 | 9 |
| Függvények és analízis | 2 | 3 | 5 | 6 | 19 | 3 | 1 |
| Geometria | 7 | 9 | 10 | 13 | 11 | 11 | 12 |
| Kombinatorika és gráfok | 3 | 3 | 5 | 6 | 2 | 11 | 9 |
| Valószínűség és statisztika | 2 | 2 | 2 | 2 | 4 | 2 | 1 |

**Logika, halmazok, bizonyítás.** Az igaz és hamis állításoktól, a csoportosítástól és a logikai fejtörőktől (1.) az állítások tagadásán és a halmazokon át az érvelésig és az ellenpéldáig jut el (2.). A 3. szinten jönnek a logikai műveletek és az első bizonyítási módszerek, a 4. szinten a halmazműveletek, a kvantorok, a kontrapozíció, a legkisebb ellenpélda és a teljes indukció. Az 5. szinten a leképezések (injektív, szürjektív, bijektív), a 6. szinten a haladó indukció és az algoritmikus fejtörők (mérlegelés, barkochba) következnek. A szál a 7. szinten az olimpiai bizonyításírás összegzésével zárul.

**Számok és műveletek.** A 20-as, 100-as, 1000-es és 10 000-es számkör az alapműveletekkel, a fejszámolással, az írásbeli műveletekkel és a törtrészekkel (1.). Utána a nagy számok, a hatvány, a törtek, a tizedes törtek, az egész számok, az arány és a százalék (2.). A 3. szinten a racionális számok, a hatványazonosságok, a normálalak, a gyakorlati százalékszámítás és a négyzetgyök, a 4. szinten a valós számok és az n-edik gyök. A szál az 5. szinten a racionális kitevővel és a komplex számokkal (algebrai és trigonometrikus alakkal) zárul.

**Számelmélet.** Az oszthatósági szabályokkal, a prímekkel, az lnko-val és az lkkt-vel indul (2.). A 3. szinten a maradékok számtana, a számrendszerek és az oszthatósági bizonyítások jönnek. A 4. szinten az euklideszi algoritmus, a számelmélet alaptétele, a kongruenciák és a diofantoszi egyenletek, az 5. szinten a kongruenciák versenyalkalmazásai. A 6. szinten az OKTV-szintű elmélet (Fermat, Wilson, kínai maradéktétel, Euler-féle φ, Legendre-formula, diofantoszi módszerek), a 7. szinten az olimpiai eszközök (rend, kvadratikus maradékok, vₚ, LTE, Pell, Zsigmondy, Vieta-ugrás).

**Algebra.** A nyitott mondatokkal és a szöveges feladatok megoldási tervével indul (1.), majd a betűs kifejezésekkel és az egyszerű egyenletekkel folytatódik (2.). A 3. szinten az algebrai átalakítások és az elsőfokú egyenletek, egyenlőtlenségek, a 4. szinten a polinomok, az algebrai törtek, a másodfokú egyenletek és a Viète-formulák, a különféle egyenlettípusok és a közepek. Az 5. szinten az exponenciális, logaritmusos és trigonometrikus egyenletek, a polinomok és a nevezetes közepek. A 6. szinten a versenyalgebra (szimmetrikus polinomok, klasszikus egyenlőtlenségek, függvényegyenletek, rekurziók, versenytrigonometria), a 7. szinten a haladó egyenlőtlenség-technikák, a polinomelmélet és az olimpiai függvényegyenletek.

**Függvények és analízis.** A mintákkal, a sorozatok szabályával és a szabálygéppel kezdődik (1.), a koordináta-rendszerrel, a grafikonokkal és az arányosságokkal folytatódik (2.). A 3. szinten a függvény fogalma és az első függvények, a 4. szinten a transzformációk, a függvényjellemzés, a másodfokú és további elemi függvények. Az 5. szinten az exponenciális, logaritmus- és trigonometrikus függvények, a sorozatok, a határérték, a folytonosság, a deriválás és az integrálás (a szál legnagyobb blokkja, az emelt érettségi analízise). A 6. szinten a konvexitás és a Jensen-egyenlőtlenség, a versenyszintű sorozatok és a középértéktételek, a 7. szinten Karamata egyenlőtlensége.

**Geometria.** A tájékozódással, a síkidomokkal és a testekkel, a méréssel, a tükrözéssel és a területtel indul (1.). A 2. szinten a térelemek, a távolság és a kör, a szögek, a háromszögek és a négyszögek, a szerkesztések és a téglatest. A 3. szinten az egybevágóság, a nevezetes vonalak, Thalész és Pitagorasz tétele, a kör és a hasáb. A 4. szinten a hasonlóság, a trigonometria, a kerületi szögek, a húr- és érintőnégyszögek, a vektorok és a szelőtételek, az 5. szinten az ívmérték, a szinusz- és a koszinusztétel, a koordinátageometria és a térgeometria. A 6. szinten a szintetikus versenygeometria eszköztára, a 7. szinten az inverzió, a projektív módszerek és a számolásos technikák (komplex, baricentrikus, trigonometrikus).

**Kombinatorika és gráfok.** A rendszeres összeszámlálással, a „legalább hány?” kérdéssel és az egyszerű játékokkal indul (1.), majd a szorzási szabállyal, a skatulya-elvvel és a paritással folytatódik (2.). A 3. szinten a sorbarendezések és kiválasztások, az első gráfok, az invariánsok és a nyerő stratégiák, a 4. szinten a binomiális tétel, a rekurzió, a fák, az extremális elv és a monovariánsok. Az 5. szinten az ismétléses kombináció és az Euler-vonalak, a 6. szinten a versenykombinatorika teljes eszköztára, a 7. szinten a generátorfüggvények, az extremális gráf- és halmazrendszer-elmélet, a játékelmélet és a valószínűségi módszer.

**Valószínűség és statisztika.** A „biztos, lehetséges, lehetetlen” kategóriákkal és az adatgyűjtéssel indul (1.), majd az átlaggal, a diagramokkal és a relatív gyakorisággal folytatódik (2.). A 3. szinten a statisztikai mutatók és a klasszikus valószínűség, a 4. szinten a szóródás és a kombinatorikus valószínűség. Az 5. szinten a feltételes valószínűség, a nevezetes eloszlások, a várható érték és a geometriai valószínűség, a 6. szinten a várható érték linearitása és a versenyszintű valószínűség. A szál a 7. szinten a valószínűségi módszerrel zárul.

## 4. Hogyan működnek az előfeltételek?

Minden lecke rekordja (`curriculum.js`, `lessons` tömb) a következő mezőket tartalmazza:

| Mező | Jelentés |
|---|---|
| `id` | `<szint>-<szál>-<NN>`, pl. `3-geometria-04`. Az `NN` szintenként és szálanként, a tanulási sorrendben folytonosan számoz. |
| `prereqs` | A **közvetlen** előfeltételek azonosítói. |
| `introduces` | A lecke által bevezetett fogalmak, jelölések, tételek, módszerek (3–8 elem). Ezekre építhetnek a későbbi leckék. |
| `summary` | Egymondatos leírás a tanulónak. |
| `outline` | 3–7 vázlatpont: mit tárgyal a lecke, és mit NEM (hatókör-határok). |
| `minutes` | A becsült idő (30–60 perc). |

**A lezárt elve.** Egy lecke mindent használhat, amit a saját `introduces` mezője vagy az előfeltételeinek *tranzitív lezártja* bevezet. Más leckék anyagát nem használhatja, még akkor sem, ha azok a listában korábban szerepelnek. A `node tools/context.mjs <id>` parancs kiírja a lecke rekordját, a közvetlen előfeltételeit, a lezárt összes bevezetett fogalmát, a rá épülő leckéket és az azonos szálon később következő leckéket. A leckeíró ebből dolgozik.

**Minimális, de elégséges.** A `prereqs` csak a közvetlen előfeltételeket sorolja fel. Ha egy előfeltétel egy másik előfeltételen keresztül már a lezártban van, nem írjuk ki újra (tranzitív redukció). A szálak között szabadon lehet hivatkozni: egy geometriai lecke előfeltétele lehet algebrai lecke, ha egyenletet kell megoldani benne.

**Hatókör-jelzések.** Az `outline` pontjai jelzik, mi marad ki szándékosan („megoldóképlet még NEM”, „derivált nélkül”, „(kitekintés)”). Ami kitekintés, az a leckében `details.more` blokkba kerül, és a megértéshez nem szükséges.

**Ellenőrzés.** A `node tools/validate.mjs` ellenőrzi a szerkezetet: létező és korábban szereplő előfeltételek, nem magasabb szintű előfeltétel, szint szerinti sorrend, fájlhelyek. A terv módosításakor ezen felül ellenőrizni kell, hogy a számozás folytonos, és hogy egyetlen lecke vázlata sem használ olyan fogalmat, amelyet nem a saját lezártja vezet be. Új lecke beszúrásakor vagy lecke kettébontásakor újra kell számozni az adott szál későbbi leckéit, és az összes hivatkozást frissíteni kell.
