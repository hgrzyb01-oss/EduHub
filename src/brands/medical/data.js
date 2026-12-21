export const DEFAULT_PROFESSIONS = [
  { id: "med14", cat: "Medyczne", code: "MED.14", icon: "🩺", title: "Opiekun medyczny", grad: "linear-gradient(135deg,#0D9488,#0284C7)", modules: 8, lessons: 32, desc: "Pielęgnacja pacjenta, profilaktyka odleżyn, parametry życiowe i egzaminy.", url: "https://hgrzyb01-oss.github.io/Opiekun-med-14/" },
  { id: "med22", cat: "Medyczne", code: "MED.10", icon: "💆", title: "Technik masażysta", grad: "linear-gradient(135deg,#2563EB,#4F46E5)", modules: 5, lessons: 17, desc: "Anatomia palpacyjna, kości czaszki, chwyty masażu klasycznego i drenaż.", url: "https://hgrzyb01-oss.github.io/Technik-masazysta-you-/" },
  { id: "med13", cat: "Medyczne", code: "MED.13", icon: "🎨", title: "Terapeuta zajęciowy", grad: "linear-gradient(135deg,#D97706,#EA580C)", modules: 6, lessons: 28, desc: "Planowanie zajęć terapeutycznych, aktywizacja seniorów i metodyka pracy.", url: "https://hgrzyb01-oss.github.io/Terapeuta-Zaj-ciowy-/" },
  { id: "med01", cat: "Medyczne", code: "MED.01", icon: "🦷", title: "Asystentka stomatologiczna", grad: "linear-gradient(135deg,#0891B2,#0D9488)", modules: 6, lessons: 6, desc: "Gabinet, praca na cztery ręce, autoklaw, diagram FDI i symulator.", url: "https://hgrzyb01-oss.github.io/Asystenrka-Stomatologiczna-/" },
  { id: "dzieciecy", cat: "Opiekuńcze", code: "SPO.04", icon: "🧸", title: "Opiekunka dziecięca", grad: "linear-gradient(135deg,#EC4899,#F43F5E)", modules: 10, lessons: 25, desc: "Rozwój dziecka, higiena, żywienie, pierwsza pomoc (ERC) i egzamin.", url: "https://hgrzyb01-oss.github.io/Opiekun-dzieciecy-/" },
  { id: "spo02", cat: "Opiekuńcze", code: "SPO.02", icon: "🤝", title: "Opiekun osoby starszej", grad: "linear-gradient(135deg,#0F766E,#0891B2)", modules: 9, lessons: 18, desc: "Potrzeby seniora, aktywizacja i plan wsparcia. 40 fiszek, quizy i próbny egzamin.", url: "https://hgrzyb01-oss.github.io/EduHub/spo02.html" },
  { id: "it", cat: "IT i Biznes", code: "INF.02/03/04", icon: "💻", title: "Technik informatyk / programista", grad: "linear-gradient(135deg,#1E293B,#334155)", modules: 10, lessons: 20, desc: "Technik informatyk — INF.02 i INF.03. Technik programista — INF.03 i INF.04.", url: "https://hgrzyb01-oss.github.io/programista-informatyk/" }
];

export const FLASHCARDS = [
  { id: "fc1", q: "Co to jest aseptyka?", a: "Postępowanie zapobiegające przedostaniu się drobnoustrojów do organizmu (np. jałowe rękawiczki)." },
  { id: "fc2", q: "Co to jest antyseptyka?", a: "Niszczenie drobnoustrojów znajdujących się już na skórze, błonach śluzowych lub w ranie." },
  { id: "fc3", q: "Co ile maksymalnie zmieniamy pozycję u chorego zagrożonego odleżynami?", a: "Zazwyczaj co maksymalnie 2 godziny (zgodnie z planem opieki)." },
  { id: "fc4", q: "Co to jest syndrom poszpitalny?", a: "Przejściowe osłabienie i zwiększona podatność na powikłania po pobycie w szpitalu, wynikające m.in. ze stresu, snu i unieruchomienia." },
  { id: "fc5", q: "Jakie są 3 wymiary wypalenia zawodowego wg WHO?", a: "1. Wyczerpanie energii, 2. Dystans psychiczny / cynizm, 3. Spadek poczucia skuteczności." }
];

export const QUIZ_QUESTIONS = [
  { id: "q1", text: "Które działanie należy do profilaktyki wtórnej?", opts: ["Szczepienia ochronne", "Badania przesiewowe (screening)", "Rehabilitacja po udarze"], ans: 1, exp: "Profilaktyka wtórna to wczesne wykrywanie choroby zanim da objawy." },
  { id: "q2", text: "Jaki jest pierwszy etap procesu pielęgnowania?", opts: ["Planowanie opieki", "Ocena stanu pacjenta", "Ocena wyników"], ans: 1, exp: "Proces pielęgnowania zawsze zaczynamy od zebrania danych i oceny stanu pacjenta." },
  { id: "q3", text: "Jaką barwę mają znaki ewakuacyjne w BHP?", opts: ["Czerwoną z białym symbolem", "Zieloną z białym symbolem", "Żółtą z czarnym symbolem"], ans: 1, exp: "Znaki ewakuacyjne są zielone z białym symbolem." },
  { id: "q4", text: "Co oznacza standard SBAR w komunikacji w zespole medycznym?", opts: ["Schemat resuscytacji", "Sytuacja, Tło, Ocena, Rekomendacja", "Zasadę zmiany opatrunku"], ans: 1, exp: "SBAR (Situation, Background, Assessment, Recommendation) to uznany schemat jasnego przekazywania informacji o stanie pacjenta." }
];

export const SIM_STEPS = [
  { id: "s1", title: "07:00 – Przekazanie dyżuru", desc: "• Pan Jan – silna duszność.\n• Pani Maria – poranna toaleta.\n• Pan Marek – nie chce śniadania.\n\nDo kogo idziesz najpierw?", opts: [
    { text: "Do pana Jana – pozycja półwysoka i wezwanie pielęgniarki/lekarza.", ok: true, msg: "Idealny priorytet (ABC)!" },
    { text: "Do pani Marii – toaleta jest w planie.", ok: false, msg: "Higiena czeka, gdy ktoś ma duszność." },
    { text: "Do pana Marka – śniadanie nie może wystygnąć.", ok: false, msg: "Odmowa posiłku nie zagraża życiu w ciągu minut." }
  ]},
  { id: "s2", title: "07:45 – Profilaktyka odleżyn", desc: "Zaczerwienienie nieblednące po ucisku (I stopień). Co robisz?", opts: [
    { text: "Masuję oliwką.", ok: false, msg: "Błąd! Masowanie odleżyny I stopnia pogłębia uszkodzenie." },
    { text: "Odciążam miejsce, osuszam skórę i zgłaszam pielęgniarce.", ok: true, msg: "Świetnie! Odciążenie i zgłoszenie zatrzymują odleżynę." },
    { text: "Zaklejam zwykłym plastrem.", ok: false, msg: "Plaster odcina dostęp powietrza." }
  ]},
  { id: "s3", title: "08:30 – Bezpieczny transfer", desc: "Pacjent z niedowładem prawostronnym. Jak ustawiasz wózek?", opts: [
    { text: "Po chorej stronie i ciągnę za pachy.", ok: false, msg: "Grozi uszkodzeniem stawu barkowego." },
    { text: "Hamulce zablokowane, wózek po zdrowej (lewej) stronie pod kątem 30–45°.", ok: true, msg: "Wzorowo! Bezpieczna ergonomia." },
    { text: "Podnoszę samodzielnie siłą pleców.", ok: false, msg: "Ryzyko urazu kręgosłupa." }
  ]},
  { id: "s4", title: "09:15 – Odmowa posiłku", desc: "Pani Maria mówi: „Nie będę jadła tej zupy”.", opts: [
    { text: "Przypominam, że regulamin wymaga jedzenia.", ok: false, msg: "Autorytarny ton buduje opór." },
    { text: "Siadam na wysokości wzroku i spokojnie pytam, co się dzieje.", ok: true, msg: "Brawo! Empatia buduje zaufanie." },
    { text: "Zabieram tacę bez słowa.", ok: false, msg: "Pomijasz ważny sygnał." }
  ]},
  { id: "s5", title: "10:00 – Kontrola parametrów", desc: "Ciśnienie 165/95 mmHg, tętno 102/min. Co robisz?", opts: [
    { text: "Czekam do wieczora.", ok: false, msg: "Wynik wymaga szybkiej reakcji." },
    { text: "Zapisuję wynik i godzinę, od razu informuję pielęgniarkę.", ok: true, msg: "Działanie zgodne z kompetencjami!" },
    { text: "Podaję podwójną dawkę leku.", ok: false, msg: "Opiekun nie decyduje o dawkach leków." }
  ]},
  { id: "s6", title: "10:30 – Ryzyko upadku", desc: "Pacjent z zawrotami głowy chce sam wstać po mokrej podłodze.", opts: [
    { text: "Pozwalam iść samemu.", ok: false, msg: "Bardzo wysokie ryzyko upadku." },
    { text: "Wycieram podłogę, zabezpieczam otoczenie i asekuruję.", ok: true, msg: "Świetnie! Usunąłeś zagrożenie." },
    { text: "Daję krzesło na kółkach.", ok: false, msg: "Niestabilny sprzęt grozi urazem." }
  ]},
  { id: "s7", title: "11:00 – Higiena jamy ustnej", desc: "Pacjent nieprzytomny. Jaka pozycja głowy?", opts: [
    { text: "Na boku, aby zabezpieczyć przed zachłyśnięciem.", ok: true, msg: "Pozycja boczna chroni drogi oddechowe." },
    { text: "Płasko na wznak.", ok: false, msg: "Ryzyko zachłyśnięcia." },
    { text: "Pomijam higienę.", ok: false, msg: "Higiena jamy ustnej zapobiega infekcjom." }
  ]},
  { id: "s8", title: "11:45 – Raportowanie (SBAR)", desc: "Przekazujesz informację o mniejszej ilości płynów u pani Marii.", opts: [
    { text: "„Pani Maria dziś marudzi”.", ok: false, msg: "To etykieta, nie fakt." },
    { text: "Podaję fakty: ile wypiła, kiedy ostatnio i co mnie niepokoi (SBAR).", ok: true, msg: "Raport oparty na faktach zgodnie ze schematem SBAR!" },
    { text: "Nic nie mówię.", ok: false, msg: "Błąd zaniechania." }
  ]}
];

export const DEFAULT_PLAN = [
  { id: "p1", text: "Powtórz 3 fiszki z kolejki", done: false },
  { id: "p2", text: "Sprawdź zakładkę Moje błędy", done: false },
  { id: "p3", text: "Zalicz 1 sytuację w symulatorze", done: false }
];

