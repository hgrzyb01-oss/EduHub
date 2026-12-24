import { DAY, RETENTION_DAYS } from "./activity.mjs";

export const PROFILE_COURSES = Object.freeze([
  { id: "med14", code: "MED.14", title: "Opiekun medyczny", sims: 8, cards: 5 },
  { id: "med02", code: "MED.02", title: "Higienistka stomatologiczna", lessons: 32 },
  { id: "med12", code: "MED.12", title: "Technik sterylizacji medycznej", lessons: 32 },
  { id: "spo02", code: "SPO.02", title: "Opiekun osoby starszej", lessons: 18 },
  { id: "med22", code: "MED.10", title: "Technik masażysta" },
  { id: "med13", code: "MED.13", title: "Terapeuta zajęciowy" },
  { id: "med01", code: "MED.01", title: "Asystentka stomatologiczna" },
  { id: "dzieciecy", code: "SPO.04", title: "Opiekunka dziecięca" },
  { id: "it", code: "INF.02/03/04", title: "Technik informatyk / programista" }
].map(Object.freeze));

const isMap = v => v !== null && typeof v === "object" && !Array.isArray(v);
const own = (map, key) => isMap(map) && Object.hasOwn(map, key) ? map[key] : undefined;
function count(v) { return Number.isSafeInteger(v) && v >= 0 ? v : null; }

function validMillis(value, now, acceptNumber = true) {
  try {
    const ms = acceptNumber && typeof value === "number" ? value
      : typeof value?.toMillis === "function" ? value.toMillis() : NaN;
    return Number.isFinite(ms) && ms > 0 && ms <= now && ms <= 8640000000000000 ? ms : null;
  } catch { return null; }
}

export function latestSlot(slots, now) {
  if (!isMap(slots) || !Number.isFinite(now)) return null;
  const today = Math.floor(now / DAY);
  let latest = null;
  for (let i = 0; i < RETENTION_DAYS; i++) {
    const day = today - i;
    if (day < 0) break;
    const value = own(slots, "d" + day % RETENTION_DAYS);
    const ms = validMillis(value, now, false);
    if (ms !== null && Math.floor(ms / DAY) === day && (latest === null || ms > latest)) latest = ms;
  }
  return latest;
}

function uniqueLessons(done, total) {
  if (!Array.isArray(done)) return null;
  return new Set(done.filter(x => Number.isInteger(x) && x >= 0 && x < total)).size;
}

export function profileSummary(id, profile, now) {
  const data = isMap(profile) ? profile : {};
  const xp = count(own(data, "xp"));
  const streak = count(own(own(data, "streakData"), "count"));
  const courses = own(data, "courses");
  const completed = own(data, "completedSims"), mastery = own(data, "cardMastery");
  const sims = Array.from({ length: 8 }, (_, i) => "s" + (i + 1))
    .filter(s => ["easy", "standard", "hard"].some(d => own(completed, d + "_" + s) === true)).length;
  const cards = Array.from({ length: 5 }, (_, i) => "fc" + (i + 1))
    .filter(c => own(mastery, c) === "known").length;
  const saved = [];
  for (const course of PROFILE_COURSES) {
    const progress = own(courses, course.id);
    if (course.id === "med14") {
      if ((xp ?? 0) > 0 || sims || cards || isMap(progress)) {
        saved.push({ id: course.id, code: course.code, title: course.title,
          details: "Symulacje " + sims + "/8 · Fiszki " + cards + "/5" });
      }
    } else if (isMap(progress)) {
      const lessons = course.lessons ? uniqueLessons(own(progress, "done"), course.lessons) : null;
      saved.push({ id: course.id, code: course.code, title: course.title,
        details: lessons === null ? "Zapisany profil kursu" : "Lekcje " + lessons + "/" + course.lessons });
    }
  }
  const shortId = typeof id === "string" && id.length > 12 ? id.slice(0, 7) + "…" + id.slice(-4) : String(id ?? "");
  return { shortId, xp, streak, courses: saved, lastSaved: validMillis(own(data, "updatedAt"), now),
    lastSlot: latestSlot(own(data, "activitySlots"), now) };
}

export function filterProfiles(rows, { search = "", course = "", recent = "all", sort = "latest" } = {}, now) {
  const term = String(search).trim().toLocaleLowerCase("pl");
  const day = Math.floor(now / DAY);
  const matching = rows.filter(row => {
    const haystack = [row.shortId, ...row.courses.flatMap(c => [c.code, c.title])].join(" ").toLocaleLowerCase("pl");
    if (term && !haystack.includes(term)) return false;
    if (course === "none" && row.courses.length) return false;
    if (course && course !== "none" && !row.courses.some(c => c.id === course)) return false;
    const last = row.lastSaved;
    if (recent === "unknown") return last === null;
    if (recent === "today") return last !== null && Math.floor(last / DAY) === day;
    if (recent === "week") return last !== null && Math.floor(last / DAY) >= day - 6;
    return true;
  });
  const sortKey = sort === "xp" ? "xp" : sort === "streak" ? "streak" : "lastSaved";
  return matching.sort((a, b) => (b[sortKey] ?? -1) - (a[sortKey] ?? -1) || a.shortId.localeCompare(b.shortId));
}

// Aggregate CSV only. Prevent spreadsheet formula interpretation of any value.
export function csvCell(value) {
  let text = String(value ?? "");
  if (/^[\s\u0000-\u001f]*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}
