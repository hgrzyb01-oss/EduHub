import { PLATFORM_CONFIG, FIREBASE_CONFIG } from "./core/config.js";
import { $, todayStr, yesterdayStr, shuffle, showToast } from "./core/utils.js";
import { ProgressSession, normalizeProgress, planProgressWrite, escapeText } from "./core/progress-session.mjs";
import { DEFAULT_PROFESSIONS, FLASHCARDS, QUIZ_QUESTIONS, SIM_STEPS } from "./brands/medical/data.js";

let courseStats = {};
const additionalCourses = [
  {id:"med02",code:"MED.02",title:"Higienistka stomatologiczna",desc:"Profilaktyka, edukacja pacjenta i dokumentacja stomatologiczna."},
  {id:"med12",code:"MED.12",title:"Technik sterylizacji medycznej",desc:"Terminologia, dokumentacja i kontrola jakości."}
].map(p=>({...p,cat:"Medyczne",paths:["policealna"],modules:8,lessons:32,url:new URL("./src/learn.html?course="+p.id,location.href).href}));
additionalCourses.push({id:"technik-elektryk",code:"ELE.02 / ELE.05",title:"Technik elektryk",desc:"Instalacje, maszyny i urządzenia elektryczne. Lekcje wprowadzające.",cat:"Technika",industry:"Elektrotechnika",paths:["technikum","kkz"],modules:2,lessons:6,url:new URL("./technik-elektryk.html",location.href).href});
additionalCourses.push({id:"technik-mechatronik",code:"ELM.03 / ELM.06",title:"Technik mechatronik",desc:"Mechanika, elektronika, pneumatyka i sterowniki PLC. Materiały w przygotowaniu.",cat:"Technika",industry:"Mechatronika",paths:["technikum","kkz"],modules:2,lessons:6,url:new URL("./technik-mechatronik.html",location.href).href});
additionalCourses.push({id:"technik-programista",code:"INF.03 / INF.04",title:"Technik programista",desc:"Strony WWW, bazy danych, programowanie i testowanie aplikacji. Materiały w przygotowaniu.",cat:"IT i Biznes",industry:"Informatyka",paths:["technikum","kkz"],modules:2,lessons:12,url:new URL("./technik-programista.html",location.href).href});
additionalCourses.push({id:"technik-informatyk",code:"INF.02 / INF.03",title:"Technik informatyk",desc:"Sprzęt, systemy, sieci, strony WWW i bazy danych. Podgląd programu – materiały w przygotowaniu.",cat:"IT i Biznes",industry:"Informatyka",paths:["technikum","kkz"],modules:2,lessons:48,url:new URL("./technik-informatyk.html",location.href).href});
additionalCourses.push({id:"technik-automatyk",code:"ELM.01 / ELM.04",title:"Technik automatyk",desc:"Sterowanie, regulacja i diagnostyka automatyki przemysłowej.",cat:"Technika",industry:"Automatyka",paths:["technikum","kkz"],modules:2,lessons:6,url:new URL("./technik-automatyk.html",location.href).href});
additionalCourses.push({id:"technik-elektronik",code:"ELM.02 / ELM.05",title:"Technik elektronik",desc:"Układy elektroniczne, montaż, pomiary i diagnostyka. Lekcje wprowadzające.",cat:"Technika",industry:"Elektronika",paths:["technikum","kkz"],modules:2,lessons:6,url:new URL("./technik-elektronik.html",location.href).href});
additionalCourses.push({id:"technik-mechanik",code:"MEC.03 / MEC.05 / MEC.08 + MEC.09",title:"Technik mechanik",desc:"Montaż, obróbka, naprawy i organizacja produkcji. Trzy alternatywne ścieżki.",cat:"Technika",industry:"Mechanika",paths:["technikum","kkz"],modules:4,lessons:8,url:new URL("./technik-mechanik.html",location.href).href});
let PROFESSIONS = [...DEFAULT_PROFESSIONS,...additionalCourses];
let state = normalizeProgress({});

let activeCat = "Wszystkie", studyTab = "flashcards";
let fcQueue = [], fcIdx = 0, fcFlipped = false;
let quizIdx = 0;
let examTimer = null, examDeadline = 0, pausedTime = null, examScore = 0, examIdx = 0, examQuestions = [];
let difficulty = "standard", simIdx = 0, simMistakes = 0, simAnswered = false;

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const btn = $("themeToggle"), meta = $("themeColorMeta");
  if (btn) btn.setAttribute("aria-label", theme === "dark" ? "Przełącz na tryb jasny" : "Przełącz na tryb ciemny");
  if (btn) btn.innerHTML = theme === "dark" ? '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/></svg>' : '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/></svg>';
  if (meta) meta.setAttribute("content", theme === "dark" ? "#0B1120" : "#FFFFFF");
}
let storage;
try { storage = window.localStorage; } catch {}
let theme = "light";
try { theme = storage.getItem("eduhub_theme") || theme; } catch {}
applyTheme(theme);

const toggleTheme = () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  try { storage.setItem("eduhub_theme", next); } catch {}
  applyTheme(next);
};
function selectTab(tabs, selected) {
  tabs.forEach(tab => {
    const active = tab === selected;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active || (!selected && tab === tabs[0]) ? 0 : -1;
  });
}




const switchView = (view) => {
  if (view === "study" || view === "simulator") remember({id:"med14"});
  refreshDay();
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  $("view-" + view).classList.add("active");
  const current=view==="simulator"?"study":view;
  document.querySelectorAll(".main-tab").forEach(t => { t.classList.toggle("active", t.dataset.view === current); t.setAttribute("aria-current", t.dataset.view === current ? "page" : "false"); });
  const selected = document.querySelector(".main-tab.active");
  if (selected) selected.parentElement.scrollLeft = selected.getBoundingClientRect().left - selected.parentElement.getBoundingClientRect().left + selected.parentElement.scrollLeft - 12;
  if ($("pageHeroTitle") && PLATFORM_CONFIG.viewTitles[view]) $("pageHeroTitle").textContent = PLATFORM_CONFIG.viewTitles[view];
  updateExamClock();
  if (view === "study" && !$("studyPanel").hasChildNodes()) renderStudyPanel();
  if (view === "progress") { updateUI(); renderDailyPlan(); }
  if (view === "profile") updateProfileUI();
  if (view === "catalog") renderGrid();
  window.scrollTo({ top: 0, behavior: "smooth" });
};

const schools = [
  ["policealna","Szkoły policealne","M3 9l9-5 9 5-9 5zM6 11v6q6 5 12 0v-6M21 9v7"],
  ["technikum","Technika","M3 4h18v13H3zM8 21h8M12 17v4M9 8l-3 3 3 3M15 8l3 3-3 3"],
  ["branzowa","Szkoły branżowe","M4 20a2 2 0 0 1 0-3l8-8A6 6 0 0 1 20 3l-4 4 2 2 4-4a6 6 0 0 1-8 8l-7 7a2 2 0 0 1-3 0Z"],
  ["kkz","Kursy zawodowe","M4 3h16v18H4zM8 8h8M8 12h8M8 16h4"]
];
const paths = {
  "MED.14":["policealna"],"MED.10":["policealna","technikum"],"MED.13":["policealna"],
  "MED.01":["policealna"],"SPO.04":["policealna"],"SPO.02":["policealna","kkz"],
  "INF.02/03/04":["technikum","kkz"]
};
const routesFor = p => Array.isArray(p.paths) ? p.paths : Object.hasOwn(paths, p.code) ? paths[p.code] : [];
const branchFor = p => p.industry || (p.id==="it" ? "Informatyka" : p.cat) || "Inne";
const normalize = v => String(v).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ł/g,"l").replace(/[^a-z0-9]/g,"");
// Medical and care presentation mode; technical course files remain available for later restoration.
const courses = () => PROFESSIONS.filter(p => p && ["Medyczne","Opiekuńcze"].includes(p.cat) && [p.id,p.title,p.code,p.desc].every(v => typeof v==="string"));
let school="", favoritesOnly=false, limit=9;
let saved=new Set(), last="";
try {
  last=localStorage.getItem("eh.last") || "";
  const ids=JSON.parse(localStorage.getItem("eh.saved") || "[]");
  if(Array.isArray(ids)) saved=new Set(ids);
} catch {}
function remember(p) {
  last=p.id;
  try {localStorage.setItem("eh.last",last)} catch {}
  recent();
}
const openRecentStudy = () => {
  // Kurs mógł zostać otwarty w innej karcie; odczytaj aktualny wybór.
  try { last=localStorage.getItem("eh.last") || last; } catch {}
  if (last === "med14") { switchView("study"); return; }
  const p=courses().find(x=>x.id===last);
  const url=p && courseURL(p.url);
  if (!url) {
    switchView("catalog");
    showToast("Wybierz kierunek, aby rozpocząć naukę.");
    return;
  }
  if (new URL(url).origin === location.origin) location.assign(url);
  else window.open(url,"_blank","noopener,noreferrer");
};
function recent(){
  const p=courses().find(x=>x.id===last);
  const url=p && p.id!=="med14" && courseURL(p.url);
  $("recentCourse").innerHTML=url ? `<a href="${cardText(url)}" target="_blank" rel="noopener noreferrer">Kontynuuj naukę · ${cardText(p.title)}</a>` : "";
}
function refreshCatalog(){
  limit=9;
  renderPills();
  renderGrid();
}

$("resetCatalog").onclick=()=>{
  $("catalogSearch").value="";school="";activeCat="Wszystkie";favoritesOnly=false;
  refreshCatalog(); $("catalogSearch").focus();
};
$("favorites").onclick=()=>{favoritesOnly=!favoritesOnly;refreshCatalog()};
function renderPills(){
  const all=courses();
  const host=$("schools"), pills=$("pillBar");
  const focus=document.activeElement;
  const key=focus?.dataset.filterKey;
  host.replaceChildren(); pills.replaceChildren();
  function choice(parent,key,label,on,click){
    const el=document.createElement("button");
    el.type="button";el.dataset.filterKey=key;el.className="pill"+(on?" active":"");
    el.setAttribute("aria-pressed",String(on));el.textContent=label;el.onclick=click;parent.append(el);return el;
  }
  host.add(new Option(window.matchMedia?.("(max-width:660px)").matches?"Szkoła":"Wszystkie szkoły",""));
  for(const [id,title] of schools){
    const enabled=all.some(p=>routesFor(p).includes(id));
    const opt=new Option(title+(enabled?"":" – wkrótce"),id);
    opt.disabled=!enabled;host.add(opt);
  }
  host.value=school;
  host.onchange=()=>{school=host.value;activeCat="Wszystkie";refreshCatalog()};
  const cats=[...new Set(all.filter(p=>!school||routesFor(p).includes(school)).map(branchFor))];
  if(!cats.includes(activeCat)) activeCat="Wszystkie";
  const branch=$("mobileBranch");
  branch.replaceChildren(new Option("Branża","Wszystkie"));
  for(const c of cats)branch.add(new Option(c,c));
  branch.value=activeCat;
  branch.onchange=()=>{activeCat=branch.value;refreshCatalog()};
  ["Wszystkie",...cats].forEach(c=>choice(pills,"cat-"+c,c,activeCat===c,()=>{activeCat=c;refreshCatalog()}));
  if(key) [...host.children,...pills.children].find(el=>el.dataset.filterKey===key)?.focus({preventScroll:true});
  recent();
}


function getMed14Progress() {
  const uniqueSims = SIM_STEPS.filter(step =>
    Object.keys(PLATFORM_CONFIG.difficultyXp).some(level => state.completedSims[`${level}_${step.id}`])
  ).length;
  const knownCards = FLASHCARDS.filter(c => state.cardMastery[c.id] === "known").length;
  const total = SIM_STEPS.length + FLASHCARDS.length;
  return { uniqueSims, knownCards, pct: total ? Math.round(((uniqueSims + knownCards) / total) * 100) : 0 };
}

const icons = new Map(Object.entries({
  "spo02": "M9 10a4 4 0 1 0 0-8 4 4 0 1 0 0 8ZM2 21v-2a7 7 0 0 1 13-4M18 21v-8a2 2 0 0 1 4 0v1",
  "med14": "M12 21S2 15 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 7-10 13-10 13ZM5 12h4l2-3 2 6 2-3h4",
  "med22": "M3 16h18v4H3zM6 20v2M18 20v2M5 12c-3-3 3-5 0-8M12 12c-3-3 3-5 0-8M19 12c-3-3 3-5 0-8",
  "med13": "M3 21l2-6L17 3a3 3 0 0 1 4 4L9 19zM14 6l4 4M5 15l4 4",
  "med01": "M12 5C5 0 1 6 4 12c1 3 1 9 4 9s1-8 4-8 1 8 4 8 3-6 4-9c3-6-1-12-8-7Z",
  "dzieciecy": "M21 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 12h.01M15 12h.01M9 16q3 3 6 0M12 4c-4-4-6 4-1 4",
  "it": "M2 4h20v14H2zM8 22h8M12 18v4M9 8l-3 3 3 3M15 8l3 3-3 3"
}));
icons.set("med10", icons.get("med22"));
icons.set("spo04", icons.get("dzieciecy"));
const cardText = escapeText;
icons.set("med02",icons.get("med01"));
icons.set("med12","M4 3h16v18H4zM8 8h8M8 13l3 3 5-6");
function courseURL(raw) {
  try {
    if (raw === "https://hgrzyb01-oss.github.io/EduHub/spo02.html") return new URL("./spo02.html",location.href).href;
    const u = new URL(raw);
    if (u.protocol === "https:" && !u.username && !u.password) return u.href;
    if (u.origin === location.origin && additionalCourses.some(course => course.url === u.href)) return u.href;
  } catch {}
  return "";
}
function countLabel(value,one,few,many) {
  const n = Number(value);
  if (!Number.isSafeInteger(n) || n < 0) return "—";
  return n+" "+(n===1 ? one : n%10>=2 && n%10<=4 && !(n%100>=12 && n%100<=14) ? few : many);
}
const courseTotals = new Map([["med02",32],["med12",32],["spo02",18]]);
const renderGrid = () => {
  const query = normalize($("catalogSearch").value);
  const list = courses().filter(p =>
    (!school || routesFor(p).includes(school)) &&
    (activeCat === "Wszystkie" || branchFor(p) === activeCat) &&
    (!favoritesOnly || saved.has(p.id)) &&
    (!query || [p.title,p.code,p.desc,branchFor(p)].some(v=>normalize(v).includes(query))));
  $("favorites").innerHTML='<span aria-hidden="true">♡</span><span class="saved-label"> Zapisane</span> '+saved.size;
  $("favorites").setAttribute("aria-label","Zapisane kierunki: "+saved.size);
  $("favorites").classList.toggle("active",favoritesOnly);
  $("favorites").setAttribute("aria-pressed",String(favoritesOnly));
  $("results").textContent=String(list.length);
  $("resetCatalog").hidden=!(school||favoritesOnly||activeCat!=="Wszystkie"||$("catalogSearch").value);
  if (!list.length) {
    $("professionGrid").innerHTML = `<div class="panel empty-state" style="grid-column:1/-1;"><span>${favoritesOnly&&!saved.size?"Dodaj kierunek serduszkiem na karcie kursu.":"Brak wyników. Zmień filtry lub wpisz inną nazwę."}</span></div>`;
    return;
  }
  const m14 = getMed14Progress();
  $("professionGrid").innerHTML = list.slice(0,limit).map(p => {
    const isMed14 = p.id === "med14";
    const total = courseTotals.get(p.id);
    const done=courseStats[p.id]?.done
    const progressHtml = total && Array.isArray(done) ? '<p class="card-progress">Zaliczone lekcje · '+Math.min(done.length,total)+' / '+total+'</p>' : isMed14 ? `<div class="card-progress"><div class="card-progress-top"><span>Postęp: ${m14.pct}%</span><span>Symulacje ${m14.uniqueSims}/${SIM_STEPS.length} • Fiszki ${m14.knownCards}/${FLASHCARDS.length}</span></div><div class="progress-track"><div class="progress-fill" style="width:${m14.pct}%"></div></div></div>` : "";
    const category = p.cat === "IT i Biznes" ? "it" : p.cat === "Opiekuńcze" ? "care" : "medical";
    const icon = icons.get(p.id) || icons.get(["technik-informatyk","technik-programista"].includes(p.id) ? "it" : "med14");
    const url = courseURL(p.url);
    const medActions = `<button class="btn btn-primary" data-action="switchView" data-value="study">${m14.pct>0?'Kontynuuj':'Zacznij naukę'}</button><button class="btn btn-soft" data-action="switchView" data-value="simulator">Symulator</button>`;
    const external = isMed14 ? medActions : url ? `<a href="${cardText(url)}" target="_blank" rel="noopener noreferrer" class="btn btn-soft" aria-label="Otwórz kurs ${cardText(p.title)} w nowej karcie">Otwórz kurs</a>` : "";
    return `<article class="tpl-card ${category}" data-key="${cardText(p.id)}">
      <div class="tpl-preview">
        <span class="code-tag" title="Kod kwalifikacji zawodowej">${cardText(p.code)}</span>
        <button type="button" class="save-course" aria-pressed="${saved.has(p.id)}" aria-label="Ulubione: ${cardText(p.title)}"><svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 5.5a5 5 0 0 0-7.5 0l-1 1-1-1a5 5 0 0 0-7.5 7L12 21l8.5-8.5a5 5 0 0 0 0-7Z"/></svg></button>
        <span class="big-icon" aria-hidden="true"><svg width="29" height="29" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icon}"/></svg></span>
      </div>
      <div class="tpl-body">
        <h3>${cardText(p.title)}</h3><p>${cardText(p.desc)}</p>
        ${school==="technikum" && p.code==="MED.10" ? "<p>W technikum ścieżka dla osób niewidomych lub słabowidzących.</p>" : ""}
        ${!isMed14 || m14.pct>0 ? progressHtml : ""}
        <div class="tpl-meta">${countLabel(p.modules,'moduł','moduły','modułów')} • ${countLabel(p.lessons,'lekcja','lekcje','lekcji')}</div>
        <div class="tpl-actions">${external}</div>
      </div>
    </article>`;
  }).join("");
  const grid=$("professionGrid");
  grid.querySelectorAll(".tpl-card").forEach((el,i)=>{
    const p=list[i];
    el.querySelector("a")?.addEventListener("click",()=>remember(p));
    el.querySelector(".save-course").onclick=()=>{
      if(saved.has(p.id))saved.delete(p.id);else saved.add(p.id);
      try { localStorage.setItem("eh.saved",JSON.stringify([...saved])) } catch {showToast("Zmiana tylko na czas sesji")}
      renderGrid();
      (grid.querySelectorAll(".save-course")[i]||$("favorites")).focus({preventScroll:true});
    };
  });
  if(list.length>limit){
    const more=document.createElement("button");
    more.className="btn btn-soft more-courses";more.textContent="Pokaż więcej kierunków";
    more.onclick=()=>{const start=limit;limit+=9;renderGrid();grid.querySelectorAll(".save-course")[start]?.focus()};
    grid.append(more);
  }
};

function refreshDay() {
  const day = todayStr();
  if (!progressSession.ready || state.dailyXP.date === day && state.dailyPlan.date === day) return;
  if (state.dailyXP.date !== day) state.dailyXP = { date: day, amount: 0 };
  if (state.dailyPlan.date !== day) state.dailyPlan = normalizeProgress({}, day).dailyPlan;
  progressSession.changed();
  renderDailyPlan();
  updateUI();
}

function scheduleMidnight() {
  const midnight = new Date();
  midnight.setHours(24, 0, 0, 0);
  setTimeout(() => { refreshDay(); scheduleMidnight(); }, midnight.getTime() - Date.now());
}

function addXP(val, reason) {
  if (!progressSession.ready || val <= 0) return;
  refreshDay();
  state.xp += val;
  state.dailyXP.amount += val;
  const t = todayStr();
  if (state.streakData.lastDate !== t) {
    state.streakData.count = state.streakData.lastDate === yesterdayStr() ? state.streakData.count + 1 : 1;
    state.streakData.lastDate = t;
  }
  state.historyLog.unshift({ label: `${reason} (+${val} XP)`, time: new Date().toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" }) });
  if (state.historyLog.length > 15) state.historyLog = state.historyLog.slice(0, 15);
  progressSession.changed();
  updateUI();
  showToast(`+${val} XP • ${reason}`, "ok");
}

function updateUI() {
  const lvl = Math.floor(state.xp / PLATFORM_CONFIG.xpPerLevel) + 1;
  const pct = Math.floor((state.xp % PLATFORM_CONFIG.xpPerLevel) * 100 / PLATFORM_CONFIG.xpPerLevel);
  $("statLevel").textContent = `Poz. ${lvl}`;
  $("statXP").textContent = `${state.xp} XP zebranych`;
  $("statStreak").textContent = `${state.streakData.count} dni`;
  $("dashTodayXP").textContent = `${state.dailyXP.amount} / ${PLATFORM_CONFIG.dailyXpGoal}`;
  $("overallPctLabel").textContent = `${pct}%`;
  $("levelProgressBar").style.width = `${pct}%`;
  $("mistakesTabCount").textContent = state.wrongAnswers.length;
  $("recentHistoryList").innerHTML = state.historyLog.length
    ? state.historyLog.slice(0, 5).map(h => `<li class="list-item"><span>${cardText(h.label)}</span><small style="color:var(--muted);">${escapeText(h.time)}</small></li>`).join("")
    : `<li class="empty-state"><span>Zacznij od 3 fiszek – zajmie to tylko 2 minuty!</span><button type="button" class="btn btn-primary" style="flex:0;" data-action="openFlashcards">Rozpocznij fiszki</button></li>`;
  updateProfileUI();
  renderGrid();
}

function updateProfileUI() {
  const lvl = Math.floor(state.xp / PLATFORM_CONFIG.xpPerLevel) + 1;
  $("profLevel").textContent = `Poz. ${lvl}`;
  $("profXP").textContent = `${state.xp} XP`;
  $("profStreak").textContent = `${state.streakData.count} dni`;
  $("profSims").textContent = getMed14Progress().uniqueSims;
  $("profWrong").textContent = state.wrongAnswers.length;
}

const resetLocalProgress = async () => {
  if (!progressSession.ready) return;
  const scope = currentUser ? "na koncie i w chmurze" : "gościa w tej przeglądarce";
  if (!confirm("Nieodwracalnie wyzerować postępy MED.14 "+scope+"? Inne kursy, opinie i licencje pozostaną bez zmian.")) return;
  const context=progressSession.context;
  document.querySelector("main").inert=true;
  cancelLearning();
  const ok=await progressSession.reset();
  if(progressSession.context!==context)return;
  document.querySelector("main").inert=!progressSession.ready;
  showToast(ok?"Postępy MED.14 wyzerowane":"Nie potwierdzono resetu. Sprawdź połączenie i spróbuj ponownie.",ok?"ok":"err");
};

function renderDailyPlan() {
  const tasks = Array.isArray(state.dailyPlan.tasks) ? state.dailyPlan.tasks : [];
  if ($("planCounter")) $("planCounter").textContent = `${tasks.filter(t => t.done).length}/${tasks.length} zrobione`;
  $("dailyPlanList").innerHTML = tasks.map((t, i) => `
    <li><label class="list-item ${t.done ? "done" : ""}" style="justify-content:flex-start;cursor:pointer;">
      <input type="checkbox" ${t.done ? "checked" : ""} data-task="${i}" />
      <span>${escapeText(t.text)}</span>
    </label></li>`).join("");
}

const togglePlanTask = (i) => {
  refreshDay();
  state.dailyPlan.tasks[i].done = !state.dailyPlan.tasks[i].done;
  progressSession.changed();
  renderDailyPlan();
  $("dailyPlanList").querySelectorAll("input")[i].focus({ preventScroll: true });
};

function buildFlashcardQueue() {
  const rank = id => state.cardMastery[id] === "repeat" ? 0 : !state.cardMastery[id] ? 1 : 2;
  fcQueue = [...FLASHCARDS].sort((a, b) => rank(a.id) - rank(b.id));
  fcIdx = 0; fcFlipped = false;
}
const switchStudyTab = (tab) => {
  if (tab === studyTab && (examTimer !== null || pausedTime !== null)) return;
  if (examTimer !== null || pausedTime !== null) {
    if (!confirm("Zakończyć egzamin bez zapisywania wyniku?")) return;
    clearInterval(examTimer);
    examTimer = null;
    pausedTime = null;
  }
  studyTab = tab;
  selectTab(document.querySelectorAll("#view-study [role=tab]"), $("stab-" + tab));
  $("studyPanel").setAttribute("aria-labelledby", "stab-" + tab);
  if (tab === "flashcards") buildFlashcardQueue();
  renderStudyPanel();
};
function flipFc() {
  fcFlipped = !fcFlipped;
  renderStudyPanel();
  document.querySelector(".flashcard").focus({ preventScroll: true });
}
const rateFc = (id, r) => {
  state.cardMastery[id] = r;
  progressSession.changed();
  fcFlipped = false;
  updateUI();
  if (fcIdx + 1 < fcQueue.length) fcIdx++;
  else {
    showToast("Koniec sesji fiszek! Układam nową kolejkę.", "ok");
    buildFlashcardQueue();
  }
  renderStudyPanel();
  document.querySelector(".flashcard").focus({ preventScroll: true });
};
const removeMistake = (i) => { state.wrongAnswers.splice(i, 1); progressSession.changed(); updateUI(); renderStudyPanel(); };
const nextQuiz = () => { quizIdx++; renderStudyPanel(); };
const answerQuiz = (btnEl, isCorrect, qid) => {
  const q = QUIZ_QUESTIONS.find(x => x.id === qid);
  document.querySelectorAll("#quizOpts .opt-btn").forEach(b => b.disabled = true);
  btnEl.classList.add(isCorrect ? "ok" : "err");
  const fb = $("quizFb"); fb.className = "feedback " + (isCorrect ? "ok" : "err"); fb.textContent = (isCorrect ? "Dobrze! " : "Błąd! ") + q.exp;
  if (!isCorrect && !state.wrongAnswers.some(w => w.q === q.text)) { state.wrongAnswers.unshift({ q: q.text, exp: q.exp }); progressSession.changed(); updateUI(); }
  $("quizNext").style.display = "inline-flex";
};
function updateExamClock() {
  const visible = !document.hidden && $("view-study").classList.contains("active");
  if (!visible && examTimer !== null) {
    pausedTime = Math.max(0, examDeadline - Date.now());
    clearInterval(examTimer);
    examTimer = null;
  } else if (visible && pausedTime !== null) {
    examDeadline = Date.now() + pausedTime;
    pausedTime = null;
    examTimer = setInterval(tickExam, 1000);
    tickExam();
  }
}

function tickExam() {
  if (examTimer === null || !progressSession.ready) return;
  const seconds = Math.max(0, Math.ceil((examDeadline - Date.now()) / 1000));
  if (!seconds) return finishExam();
  const timer = $("examTimerEl");
  if (timer) timer.textContent = `⏱️ ${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function finishExam() {
  if (examTimer === null || !progressSession.ready) return;
  clearInterval(examTimer);
  examTimer = null;
  addXP(examScore * 10, `Egzamin (${examScore}/${examQuestions.length})`);
  $("studyPanel").innerHTML = `<h2>Egzamin zakończony!</h2><p class="sub">Wynik: <strong>${examScore} / ${examQuestions.length}</strong></p><button type="button" class="btn btn-primary" style="flex:0;" data-action="startExam">Spróbuj ponownie</button>`;
}

function renderOptions(question, action) {
  const options = shuffle(question.opts.map((text, idx) => ({ text, isCorrect: idx === question.ans })));
  return options.map(option => `
    <button type="button" class="opt-btn" data-action="${action}" data-correct="${option.isCorrect}">
      ${escapeText(option.text)}
    </button>`).join("");
}

function renderExamStep() {
  const q = examQuestions[examIdx];
  if (!q) return finishExam();
  $("studyPanel").innerHTML = `
    <div style="display:flex;justify-content:space-between;margin-bottom:10px;font-weight:700;">
      <span>Pytanie ${examIdx + 1} / ${examQuestions.length}</span>
      <span id="examTimerEl" style="color:var(--red);"></span>
    </div>
    <h2>${escapeText(q.text)}</h2>
    <div>${renderOptions(q, "examAnswer")}</div>`;
  tickExam();
}

const examAnswer = (isCorrect) => {
  if (examTimer === null || Date.now() >= examDeadline) return finishExam();
  if (isCorrect) examScore++;
  examIdx++;
  renderExamStep();
};
const startExam = () => {
  if (examTimer !== null || pausedTime !== null) return;
  examDeadline = Date.now() + 120000;
  examIdx = 0;
  examScore = 0;
  examQuestions = shuffle(QUIZ_QUESTIONS);
  examTimer = setInterval(tickExam, 1000);
  renderExamStep();
};

function renderStudyPanel() {
  const p = $("studyPanel");
  if (studyTab === "flashcards") {
    if (!fcQueue.length) buildFlashcardQueue();
    const c = fcQueue[fcIdx];
    const status = state.cardMastery[c.id];
    p.innerHTML = `
      <div style="display:flex;justify-content:space-between;margin-bottom:12px;font-size:0.84rem;color:var(--muted);font-weight:700;">
        <span>Fiszka ${fcIdx + 1} / ${fcQueue.length}</span>
        <span>${status === "repeat" ? "🔁 Do powtórki" : status === "known" ? "✓ Opanowane" : "Nowa"}</span>
      </div>
      <button type="button" class="flashcard ${fcFlipped ? "flipped" : ""}" aria-pressed="${fcFlipped}" data-action="flipFc">
        <span style="font-size:1.15rem;font-weight:700;">${escapeText(fcFlipped ? c.a : c.q)}</span>
        <small style="color:var(--muted);margin-top:10px;">Obróć fiszkę</small>
      </button>
      <div style="display:flex;gap:10px;margin-top:16px;">
        <button type="button" class="btn btn-amber" data-action="rateFc" data-value="repeat">🔁 Powtórz</button>
        <button type="button" class="btn btn-primary" data-action="rateFc" data-value="known">✓ Umiem</button>
      </div>`;
  } else if (studyTab === "quiz") {
    const q = QUIZ_QUESTIONS[quizIdx % QUIZ_QUESTIONS.length];
    p.innerHTML = `
      <h2 style="margin-bottom:10px;">${escapeText(q.text)}</h2>
      <div id="quizOpts">${renderOptions(q, "answerQuiz")}</div>
      <div id="quizFb" class="feedback" role="status"></div>
      <button type="button" class="btn btn-primary" id="quizNext" style="display:none;margin-top:14px;flex:0;" data-action="nextQuiz">Następne pytanie →</button>`;
  } else if (studyTab === "exam") {
    p.innerHTML = `<h2>⏱️ Egzamin próbny (MED.14)</h2><p class="sub">${QUIZ_QUESTIONS.length} pytania z limitem 2 minut. Zdobywaj XP za poprawne odpowiedzi.</p><button type="button" class="btn btn-primary" style="flex:0;" data-action="startExam">Rozpocznij egzamin</button>`;
  } else {
    p.innerHTML = state.wrongAnswers.length
      ? `<h2 style="margin-bottom:12px;">Moje błędy (${state.wrongAnswers.length})</h2><ul class="list">${state.wrongAnswers.map((w,i) => `<li class="list-item"><div><strong>${escapeText(w.q)}</strong><div style="font-size:0.82rem;color:var(--muted);">${escapeText(w.exp)}</div></div><button type="button" class="btn btn-soft" style="flex:0;" data-action="removeMistake" data-index="${i}">Umiem ✓</button></li>`).join("")}</ul>`
      : `<h2>Moje błędy</h2><p class="sub">Świetna robota! Lista błędów jest pusta 🎉</p>`;
  }
}

function showSimIntro() {
  $("simIntro").style.display = "block";
  $("simActive").style.display = $("simSummary").style.display = "none";
}

function setDifficulty(level) {
  if (level === difficulty) return;
  difficulty = level;
  for (const key of Object.keys(PLATFORM_CONFIG.difficultyXp)) {
    const button = $("diff-" + key);
    button.classList.toggle("active", key === level);
    button.setAttribute("aria-pressed", String(key === level));
  }
  showSimIntro();
}

const startSim = () => { simIdx = 0; simMistakes = 0; $("simIntro").style.display = "none"; $("simSummary").style.display = "none"; $("simActive").style.display = "block"; renderSim(); };
function renderSim() {
  const s = SIM_STEPS[simIdx]; if (!s) return;
  simAnswered = false;
  $("simStepLabel").textContent = `Sytuacja ${simIdx + 1} / ${SIM_STEPS.length}`;
  $("simTitle").textContent = s.title; $("simDesc").textContent = s.desc;
  $("simFeedback").className = "feedback"; $("simNextBtn").style.display = "none";
  const shuffledOpts = shuffle(s.opts.map((o, origIdx) => ({ ...o, origIdx })));
  $("simOptions").innerHTML = shuffledOpts.map(o => `<button type="button" class="opt-btn" data-action="answerSim" data-index="${o.origIdx}">${escapeText(o.text)}</button>`).join("");
}
const answerSim = (btnEl, origIdx) => {
  if (simAnswered) return;
  const s = SIM_STEPS[simIdx], opt = s.opts[origIdx];
  simAnswered = true;
  document.querySelectorAll("#simOptions .opt-btn").forEach(b => b.disabled = true);
  btnEl.classList.add(opt.ok ? "ok" : "err");
  const fb = $("simFeedback");
  if (opt.ok) {
    const key = `${difficulty}_${s.id}`;
    if (!state.completedSims[key]) { state.completedSims[key] = true; addXP(PLATFORM_CONFIG.difficultyXp[difficulty], "Symulator MED.14"); }
    fb.className = "feedback ok"; fb.textContent = opt.msg;
    $("simNextBtn").style.display = "inline-flex";
  } else {
    simMistakes++; fb.className = "feedback err"; fb.textContent = opt.msg;
    document.querySelectorAll("#simOptions .opt-btn").forEach(b => { if (b !== btnEl && !b.classList.contains("err")) b.disabled = false; });
    simAnswered = false;
  }
};
const nextSim = () => {
  if (simIdx + 1 < SIM_STEPS.length) { simIdx++; renderSim(); }
  else if (simAnswered) { $("simActive").style.display = "none"; $("simSummaryText").textContent = `Liczba błędów: ${simMistakes}. Łącznie masz ${state.xp} XP.`; $("simSummary").style.display = "block"; }
};

let auth = null, db, firestore;
let currentUser = null;
let handleAuthClick = () => showToast("Trwa łączenie z Google. Spróbuj za chwilę.");

function cancelLearning() {
  clearInterval(examTimer); examTimer=null;pausedTime=null;examQuestions=[];examIdx=0;examScore=0;
  fcQueue=[];fcIdx=0;fcFlipped=false;quizIdx=0;
  simIdx=0;simMistakes=0;simAnswered=false;
  $("simIntro").style.display="block";$("simActive").style.display="none";$("simSummary").style.display="none";
  $("simOptions").replaceChildren();$("simSummaryText").textContent="";
  $("simFeedback").textContent="";
}
const progressSession=new ProgressSession({
  storage,
  activeUid:()=>auth?.currentUser?.uid??null,
  read:async uid=>(await firestore.getDocFromServer(firestore.doc(db,"users",uid))).data()??{},
  commit:(uid,request,isCurrent)=>firestore.runTransaction(db,async tx=>{
    const { doc, serverTimestamp } = firestore;
    if(!isCurrent())throw Error("Session changed");
    const ref=doc(db,"users",uid),snap=await tx.get(ref);
    if(!isCurrent())throw Error("Session changed");
    const result=planProgressWrite({...request,remote:snap.data()??{}});
    if(result.write){
      const payload={...result.state,med14Generation:result.generation,med14WriteAt:serverTimestamp(),updatedAt:Date.now()};
      // Replace only the named MED.14 fields, even when maps become empty.
      // Preserve other courses, opinions, roles, plan and quota.
      tx.set(ref,payload,{mergeFields:Object.keys(payload)});
    }
    return result;
  }),
  onState:(next,reason)=>{
    state=next;
    if(reason!=="saved"){
      cancelLearning();
      courseStats=reason==="loaded"?progressSession.context.profile?.courses??{}:reason==="opening"?{}:courseStats;
      renderStudyPanel();
      if(reason==="remote-reset")showToast("Postępy zostały odświeżone po resecie na innym urządzeniu.");
    }
    updateUI();renderDailyPlan();
    if(reason==="opening")document.querySelector("main").inert=true;
    if(reason==="loaded")document.querySelector("main").inert=false;
  },
  onStatus:message=>{
    $("statSync").textContent=message;
    $("progressAccessText").textContent=message;
    const problem=/Błąd|Brak|niepotwierdzony|ponów/.test(message);
    $("progressAccess").hidden=!problem&&message!=="Łączenie…";
    $("retryProgress").hidden=!problem;
  }
});
$("retryProgress").onclick=async()=>{
  if(progressSession.ready && !currentUser) progressSession.changed();
  else if(progressSession.ready)await progressSession.flush();
  else if(!progressSession.context?.resetting)await progressSession.open(auth?.currentUser?.uid??null);
};
window.addEventListener("online",()=>{if(progressSession.ready)void progressSession.flush();});
window.addEventListener("beforeunload",e=>{if(progressSession.dirty){e.preventDefault();e.returnValue="";}});
async function connectFirebase() {
  const base = "https://www.gstatic.com/firebasejs/13.5.1/";
  const [{initializeApp}, authSdk, dbSdk] = await Promise.all(
    ["app", "auth", "firestore"].map(name => import(`${base}firebase-${name}.js`))
  );
  const { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } = authSdk;
  const { getFirestore, getDocs, collection } = dbSdk;
  const app = initializeApp(FIREBASE_CONFIG);
  const provider = new GoogleAuthProvider();
  firestore = dbSdk;
  db = getFirestore(app);
  auth = getAuth(app);
  getDocs(collection(db, "professions")).then(snap => {
    if (snap.empty) return;
    const remote = snap.docs.map(d => ({ ...d.data(), id: d.id })).filter(p =>
      [p.title,p.code,p.desc].every(v => typeof v === "string") &&
      [p.cat,p.industry].every(v => v == null || typeof v === "string")
    );
    if (!remote.length) return;
    for (const course of [...DEFAULT_PROFESSIONS, ...additionalCourses]) {
      if (!remote.some(p => p.id === course.id || p.code === course.code)) remote.push(course);
    }
    PROFESSIONS = remote;
    renderPills();
    renderGrid();
  }).catch(() => console.warn("Korzystam z lokalnego katalogu."));
  let authKnown=false,authBusy=false;
  onAuthStateChanged(auth, async (user) => {
    authKnown=true;currentUser=user;courseStats={};
    $("opinionAdmin").hidden=true;$("opinionList").replaceChildren();
    $("opText").value="";$("opResult").textContent="";
    $("sendOpinion").hidden=!user;$("opLogin").hidden=!!user;
    if($("opinion").open)$("opinion").close();
    if(user?.getIdTokenResult)user.getIdTokenResult().then(token=>{
      if(currentUser===user && token.claims.role==="superadmin")$("opinionAdmin").hidden=false;
    }).catch(()=>{});
    const btn=$("authBtn"), badge=$("syncBadge"),pName=$("profileName"),pEmail=$("profileEmail"),pAvatar=$("profileAvatar"),pAuthBtn=$("profileAuthBtn");
    btn.disabled=authBusy;btn.textContent=user?"Wyloguj":"Zaloguj";
    pAuthBtn.textContent=user?"Wyloguj się":"Zaloguj się";
    badge.textContent=user?(user.displayName||user.email||"Konto"):"Tylko w tej przeglądarce";
    pName.textContent=user?(user.displayName||"Użytkownik NaukaPRO"):"Gość";
    pEmail.textContent=user?(user.email||""):"Tryb lokalny • Zaloguj się, aby synchronizować postępy";
    pAvatar.textContent=(user?.displayName||user?.email||"G").charAt(0).toUpperCase();
    try{
      const url=new URL(user?.photoURL||"");
      if(url.protocol==="https:" && !url.username && !url.password){
        const img=document.createElement("img");img.src=url.href;img.alt="Avatar";img.referrerPolicy="no-referrer";
        img.style.cssText="width:100%;height:100%;object-fit:cover";pAvatar.replaceChildren(img);
      }
    }catch{}
    if (user || progressSession.context?.uid !== null) await progressSession.open(user?.uid??null);
  });

  handleAuthClick = async () => {
    if(!authKnown||authBusy||progressSession.context?.resetting)return;
    authBusy=true;$("authBtn").disabled=true;
    try {
      if (currentUser) {
        document.querySelector("main").inert=true;cancelLearning();renderStudyPanel();
        if(progressSession.dirty && !(await progressSession.flush()) && !confirm("Zapis nie został potwierdzony. Wylogować się mimo ryzyka utraty niezapisanych zmian?"))return;
        await signOut(auth);showToast("Wylogowano");
      } else { await signInWithPopup(auth, provider); showToast("Zalogowano", "ok"); }
    } catch { showToast("Logowanie lub wylogowanie nie powiodło się", "err"); }
    finally{authBusy=false;$("authBtn").disabled=false;document.querySelector("main").inert=!progressSession.ready;}
  };
}

$("openOpinion").onclick=()=>{
  $("sendOpinion").hidden=!currentUser;
  $("opLogin").hidden=!!currentUser;
  $("opinion").showModal();
};
$("closeOpinion").onclick=()=>$("opinion").close();
$("opLogin").onclick=async()=>{if(!currentUser)await handleAuthClick()};
$("opText").oninput=()=>$("opResult").textContent="";
$("opForm").onsubmit=async e=>{
  e.preventDefault();
  const user=currentUser, text=$("opText").value.trim(), button=$("sendOpinion"), topic=$("opTopic").value;
  const allowedTopics=["Materiały do nauki","Egzaminy i praktyka","Obsługa strony","Problem techniczny","Pomysł na zmianę","Inne"];
  if(!user||button.disabled)return;
  if(!allowedTopics.includes(topic)){$("opResult").textContent="Wybierz prawidłowy temat.";return}
  if(!text||text.length>1000){$("opResult").textContent="Wpisz treść opinii.";return}
  if(navigator.onLine===false){$("opResult").textContent="Brak internetu. Spróbuj po połączeniu.";return}
  button.disabled=true;$("opText").readOnly=true;$("opTopic").disabled=true;
  $("opResult").textContent="Czekam na potwierdzenie zapisu…";
  try{
    const { setDoc, doc, serverTimestamp } = firestore;
    await setDoc(doc(db,"users",user.uid),{pilotOpinion:{topic,text,at:serverTimestamp()}},{mergeFields:["pilotOpinion"]});
    if(currentUser===user){$("opText").value="";$("opResult").textContent="Dziękujemy! Opinia została zapisana."}
  }catch{if(currentUser===user)$("opResult").textContent="Nie udało się zapisać opinii. Spróbuj ponownie."}
  finally{button.disabled=false;$("opText").readOnly=false;$("opTopic").disabled=false}
};
$("loadOpinions").onclick=async()=>{
  const user=currentUser, box=$("opinionList");
  if(!user||$("opinionAdmin").hidden)return;
  box.textContent="Wczytuję…";
  try{
    const { getDocsFromServer, query, collection, orderBy, limit } = firestore;
    const result=await getDocsFromServer(query(collection(db,"users"),orderBy("pilotOpinion.at","desc"),limit(50)));
    if(currentUser!==user)return;
    box.replaceChildren();
    for(const row of result.docs){
      const o=row.data().pilotOpinion;
      if(typeof o?.text!=="string"||typeof o.topic!=="string")continue;
      const item=document.createElement("section"),title=document.createElement("strong"),body=document.createElement("p");
      title.textContent=o.topic.slice(0,80)+(typeof o.at?.toDate==="function"?" · "+o.at.toDate().toLocaleDateString("pl-PL"):"");
      body.textContent=o.text.slice(0,1000);item.append(title,body);box.append(item);
    }
    if(!box.childElementCount)box.textContent="Nie ma jeszcze opinii.";
  }catch{if(currentUser===user)box.textContent="Nie udało się pobrać opinii."}
};
if(typeof ResizeObserver!=="undefined"){
  const bar=document.querySelector(".topbar nav");
  if(bar)new ResizeObserver(()=>document.documentElement.style.setProperty("--dock-h",Math.ceil(bar.getBoundingClientRect().height)+"px")).observe(bar);
}
const actions = {
  switchView: el => switchView(el.dataset.value),
  switchStudyTab: el => switchStudyTab(el.dataset.value),
  openRecentStudy,
  resetCatalogView: () => { switchView("catalog"); $("resetCatalog").click(); },
  toggleTheme,
  handleAuthClick: () => handleAuthClick(),
  openFlashcards: () => { switchView("study"); switchStudyTab("flashcards"); },
  flipFc,
  rateFc: el => rateFc(fcQueue[fcIdx].id, el.dataset.value),
  answerQuiz: el => answerQuiz(el, el.dataset.correct === "true", QUIZ_QUESTIONS[quizIdx % QUIZ_QUESTIONS.length].id),
  nextQuiz,
  removeMistake: el => removeMistake(Number(el.dataset.index)),
  startExam,
  examAnswer: el => examAnswer(el.dataset.correct === "true"),
  setDifficulty: el => setDifficulty(el.dataset.value),
  startSim,
  nextSim,
  answerSim: el => answerSim(el, Number(el.dataset.index)),
  resetLocalProgress,
  notice: el => showToast(el.dataset.message)
};

document.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button || !Object.hasOwn(actions, button.dataset.action)) return;
  event.preventDefault();
  if (button.closest("main") && !progressSession.ready) return;
  actions[button.dataset.action](button);
});

$("catalogSearch").addEventListener("input", refreshCatalog);
$("dailyPlanList").addEventListener("change", event => {
  if (progressSession.ready && event.target.matches("input[data-task]")) togglePlanTask(Number(event.target.dataset.task));
});

document.querySelectorAll('[role="tablist"]').forEach(list => {
  list.addEventListener("keydown", event => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const index = tabs.indexOf(event.target);
    if (index < 0) return;
    const positions = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    };
    if (!Object.hasOwn(positions, event.key)) return;
    event.preventDefault();
    tabs[positions[event.key]].focus();
  });
});

// Uruchamiaj gościa niezależnie od dostępności usług Google.
renderPills();
progressSession.open(null);
scheduleMidnight();
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refreshDay();
  updateExamClock();
});
connectFirebase().catch(() => {
  $("authBtn").disabled = false;
  handleAuthClick = () => showToast("Logowanie niedostępne. Sprawdź połączenie i odśwież stronę.", "err");
});
