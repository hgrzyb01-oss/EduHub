// Independent progress model; not yet wired to production or Firestore.
const validId = v => typeof v === "string" && /^[A-Za-z0-9_-]{1,128}$/.test(v);
export function progressKey(uid, course) {
  if (!validId(course) || (uid !== null && !validId(uid))) throw new Error("Invalid progress scope");
  return "naukapro.course.v1:" + (uid === null ? "guest" : "user:" + uid) + ":" + course;
}
export function normalizeCourseProgress(input, allowedIds) {
  const allowed = new Set(allowedIds);
  const items = Object.create(null);
  for (const [id, row] of Object.entries(input?.items ?? {})) {
    if (!allowed.has(id) || !validId(id) || !row || typeof row !== "object") continue;
    const attempts = Number.isSafeInteger(row.attempts) && row.attempts >= 0 ? row.attempts : 0;
    const correct = Number.isSafeInteger(row.correct) && row.correct >= 0 ? Math.min(attempts,row.correct) : 0;
    items[id] = {attempts, correct};
  }
  return {version:1, items};
}
export function recordAnswer(state, id, correct, allowedIds) {
  if (!allowedIds.includes(id) || !validId(id) || typeof correct !== "boolean") throw new Error("Invalid answer");
  const next = normalizeCourseProgress(state, allowedIds);
  const row = next.items[id] ?? {attempts:0,correct:0};
  if (row.attempts === Number.MAX_SAFE_INTEGER) throw new Error("Counter exhausted");
  next.items[id] = {attempts:row.attempts+1,correct:row.correct+Number(correct)};
  return next;
}
export function readLocalProgress(storage, uid, course, allowedIds) {
  const raw = storage.getItem(progressKey(uid,course));
  return normalizeCourseProgress(raw === null ? null : JSON.parse(raw), allowedIds);
}
export function writeLocalProgress(storage, uid, course, state, allowedIds) {
  storage.setItem(progressKey(uid,course),JSON.stringify(normalizeCourseProgress(state,allowedIds)));
}
