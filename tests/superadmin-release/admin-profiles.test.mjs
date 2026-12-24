import assert from "node:assert/strict";
import { test } from "node:test";
const DAY = 86400000;
import { profileSummary, filterProfiles, csvCell } from "../../src/core/admin-profiles.mjs";

const now = 22000 * DAY + 10000;

test("summary projects only allowed fields; no email, full UID, opinion or other private content", () => {
  const full = "ABCDEF0123456789xyzQ";
  const row = profileSummary(full, {
    email: "private@example.invalid", pilotOpinion: { text: "private" }, historyLog: [{ label: "private" }],
    xp: 225, streakData: { count: 2 }, updatedAt: now - 100,
    courses: { med02: { done: [0, 0, 3, 31, 32, -1, "1"] }, arbitrary: { done: [0] } }
  }, now);
  assert.equal(row.shortId, "ABCDEF0…xyzQ");
  assert.equal(row.xp, 225);
  assert.equal(row.streak, 2);
  assert.deepEqual(row.courses.map(c => [c.code, c.details]), [["MED.14", "Symulacje 0/8 · Fiszki 0/5"], ["MED.02", "Lekcje 3/32"]]);
  assert.equal(row.lastSaved, now - 100);
  const json = JSON.stringify(row);
  assert.ok(!json.includes(full) && !json.includes("private") && !json.includes("arbitrary"));
});

test("MED.14 progress counts known unique simulations and flashcards, not a fictional completion percentage", () => {
  const row = profileSummary("test", { xp: 0, completedSims: { easy_s1: true, hard_s1: true, standard_s8: true, easy_s999: true },
    cardMastery: { fc1: "known", fc2: "repeat", fc999: "known" } }, now);
  assert.equal(row.courses[0].details, "Symulacje 2/8 · Fiszki 1/5");
  assert.deepEqual(profileSummary("empty", { xp: 0, courses: { med02: [], unknown: {} } }, now).courses, []);
});

test("malformed fields, unknown course keys, malformed or future dates are ignored", () => {
  const row = profileSummary("test", { xp: -2, streakData: { count: "20" }, updatedAt: now + 1, courses: { "=FORMULA": { done: [1] }, spo02: { done: "bad" } } }, now);
  assert.equal(row.xp, null);
  assert.equal(row.streak, null);
  assert.equal(row.lastSaved, null);
  assert.equal(row.courses.length, 1);
  assert.equal(row.courses[0].details, "Zapisany profil kursu");
  assert.equal(profileSummary("bad", null, now).lastSaved, null);
});

test("search, course filters, recent save UTC windows and sorting work without modifying original data", () => {
  const rows = [
    profileSummary("first-profile-A11", { xp: 20, updatedAt: now - 10, courses: { med02: { done: [1] } } }, now),
    profileSummary("second-profile-B22", { xp: 100, updatedAt: now - DAY * 8 }, now),
    profileSummary("third-profile-C33", { xp: 0 }, now)
  ];
  assert.deepEqual(filterProfiles(rows, { search: "higienistka" }, now).map(x => x.shortId), ["first-p…-A11"]);
  assert.deepEqual(filterProfiles(rows, { course: "none" }, now).map(x => x.shortId), ["third-p…-C33"]);
  assert.deepEqual(filterProfiles(rows, { recent: "today" }, now).map(x => x.shortId), ["first-p…-A11"]);
  assert.deepEqual(filterProfiles(rows, { recent: "week" }, now).map(x => x.shortId), ["first-p…-A11"]);
  assert.deepEqual(filterProfiles(rows, { recent: "unknown" }, now).map(x => x.shortId), ["third-p…-C33"]);
  assert.deepEqual(filterProfiles(rows, { sort: "xp" }, now).map(x => x.shortId), ["second-…-B22", "first-p…-A11", "third-p…-C33"]);
  assert.deepEqual(rows.map(x => x.shortId), ["first-p…-A11", "second-…-B22", "third-p…-C33"]);
});

test("CSV escaping prevents formula injection and preserves delimiters", () => {
  assert.equal(csvCell('=HYPERLINK("x")'), '"\'=HYPERLINK(""x"")"');
  assert.equal(csvCell("  +1"), '"\'  +1"');
  assert.equal(csvCell("MED.14"), '"MED.14"');
  assert.equal(csvCell('a;"b"'), '"a;""b"""');
});

test("no activity history is read and even short UIDs are masked", () => {
  const row=profileSummary("abcd", { activitySlots: { d1: now }, updatedAt: now }, now);
  assert.equal(row.shortId,"a…");
  assert.ok(!Object.hasOwn(row,"lastSlot"));
});
