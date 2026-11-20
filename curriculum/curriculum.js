/* A tananyag szerkezete. A leckék sorrendje egyben érvényes tanulási sorrend:
   minden lecke előfeltételei (prereqs) korábban szerepelnek a listában.
   status: "ready" = elkészült, "planned" = tervezett. */
window.CURRICULUM = {
  levels: [
    { id: 1, name: "Alapozó", grades: "≈ 1–4. osztály", description: "Számok, a négy alapművelet, mérés, egyszerű alakzatok és az első logikai feladványok.", goal: "" },
    { id: 2, name: "Felső tagozat I.", grades: "≈ 5–6. osztály", description: "Törtek, tizedes törtek, negatív számok, oszthatóság, szögek, terület és térfogat.", goal: "" },
    { id: 3, name: "Felső tagozat II.", grades: "≈ 7–8. osztály", description: "Betűs kifejezések, egyenletek, arányosság, Pitagorasz-tétel, függvények első lépései.", goal: "" },
    { id: 4, name: "Középiskola – alapok", grades: "≈ 9–10. osztály", description: "Halmazok és logika, másodfokú egyenletek, függvények, hasonlóság, trigonometria, kombinatorika.", goal: "" },
    { id: 5, name: "Középiskola – emelt szint", grades: "≈ 11–12. osztály, emelt érettségi", description: "Exponenciális és logaritmus, vektorok és koordinátageometria, sorozatok, analízis, valószínűség.", goal: "" },
    { id: 6, name: "Versenymatematika", grades: "OKTV, Arany Dániel, KöMaL", description: "Bizonyítási technikák, számelmélet, egyenlőtlenségek, gráfok, geometriai versenymódszerek.", goal: "" },
    { id: 7, name: "Diákolimpia", grades: "IMO-szint", description: "Haladó olimpiai módszerek mind a négy nagy területen: algebra, kombinatorika, geometria, számelmélet.", goal: "" },
  ],
  strands: [
    { id: "logika", name: "Logika, halmazok, bizonyítás", short: "Logika" },
    { id: "szam", name: "Számok és műveletek", short: "Számok" },
    { id: "szamelmelet", name: "Számelmélet", short: "Számelmélet" },
    { id: "algebra", name: "Algebra", short: "Algebra" },
    { id: "fuggveny", name: "Függvények és analízis", short: "Függvények" },
    { id: "geometria", name: "Geometria", short: "Geometria" },
    { id: "kombinatorika", name: "Kombinatorika és gráfok", short: "Kombinatorika" },
    { id: "valszam", name: "Valószínűség és statisztika", short: "Valószínűség" },
  ],
  lessons: [],
};
