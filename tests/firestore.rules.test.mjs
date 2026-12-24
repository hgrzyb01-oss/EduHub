import { initializeTestEnvironment, assertSucceeds, assertFails } from "@firebase/rules-unit-testing";
import { collection, deleteDoc, deleteField, doc, getDoc, getDocs, limit, query, serverTimestamp, setDoc, Timestamp, updateDoc } from "firebase/firestore";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { test, before, beforeEach, after } from "node:test";
import { activitySlot, DAY } from "../src/core/activity.mjs";

const PROJECT = "demo-naukapro";
let env;
const context = (uid, claims = {}) => env.authenticatedContext(uid, claims).firestore();
const profile = (db, uid = "alice") => doc(db, "users", uid);
const key = ms => Object.keys(activitySlot(ms))[0];

before(async () => {
  // Refuse to run against any non-local endpoint or a real Firebase project.
  assert.match(process.env.FIRESTORE_EMULATOR_HOST ?? "", /^(?:127\.0\.0\.1|localhost):8080$/);
  env = await initializeTestEnvironment({
    projectId: PROJECT,
    firestore: { rules: readFileSync("firestore.rules", "utf8") }
  });
});
beforeEach(async () => { await env.clearFirestore(); });
after(async () => { await env?.cleanup(); });

test("profile creation forbids all protected fields, including aiQuota", async () => {
  const ref = profile(context("alice"));
  for (const field of ["role", "plan", "aiQuota", "activitySlots", "activityDays"]) {
    await assertFails(setDoc(ref, { xp: 1, [field]: "forged" }));
  }
  await assertSucceeds(setDoc(ref, { xp: 1 }));
});

test("protected values cannot be added, changed, removed or removed by replacement", async () => {
  await env.withSecurityRulesDisabled(async ctx => {
    await setDoc(profile(ctx.firestore()), { xp: 1, role: "student", plan: "free", aiQuota: 5 });
  });
  const ref = profile(context("alice"));
  for (const field of ["role", "plan", "aiQuota"]) {
    await assertFails(updateDoc(ref, { [field]: "forged" }));
    await assertFails(updateDoc(ref, { [field]: deleteField() }));
  }
  await assertFails(setDoc(ref, { xp: 2 }));
  await assertSucceeds(setDoc(ref, { xp: 2 }, { merge: true }));
  assert.equal((await getDoc(ref)).data().aiQuota, 5);
});

test("guest and other users cannot read, write, list or delete private profiles", async () => {
  const alice = context("alice"), bob = context("bob"), guest = env.unauthenticatedContext().firestore();
  await assertSucceeds(setDoc(profile(alice), { xp: 1 }));
  await assertSucceeds(getDoc(profile(alice)));
  for (const outsider of [bob, guest]) {
    await assertFails(getDoc(profile(outsider)));
    await assertFails(setDoc(profile(outsider), { xp: 0 }, { merge: true }));
    await assertFails(getDocs(collection(outsider, "users")));
    await assertFails(deleteDoc(profile(outsider)));
  }
  await assertFails(getDocs(collection(alice, "users")));
  await assertFails(deleteDoc(profile(alice)));
});

test("admin and superadmin can read existing profiles, but do not get arbitrary client writes", async () => {
  await assertSucceeds(setDoc(profile(context("alice")), { xp: 1 }));
  for (const role of ["admin", "superadmin"]) {
    const admin = context(role, { role });
    await assertSucceeds(getDoc(profile(admin)));
    await assertSucceeds(getDocs(collection(admin, "users")));
    await assertFails(setDoc(profile(admin), { aiQuota: 999 }, { merge: true }));
  }
  await assertSucceeds(deleteDoc(profile(context("root", { role: "superadmin" }))));
});

test("activity requires a server timestamp in the current UTC slot", async () => {
  const ref = profile(context("alice"));
  const now = Date.now(), current = key(now), yesterday = key(now - DAY);
  await assertSucceeds(setDoc(ref, { xp: 1 }));
  for (const bad of [
    { [current]: new Date(0) },
    { [current]: new Date(now + DAY) },
    { [yesterday]: serverTimestamp() },
    { fake: serverTimestamp() },
    { [current]: serverTimestamp(), fake: serverTimestamp() },
    { [current]: 123 },
    "not-a-map",
    []
  ]) await assertFails(setDoc(ref, { activitySlots: bad }, { merge: true }));
  await assertFails(setDoc(ref, { activityDays: ["1999-01-01"] }, { merge: true }));
  await assertSucceeds(setDoc(ref, { activitySlots: { [current]: serverTimestamp() } }, { merge: true }));
  const saved = (await getDoc(ref)).data().activitySlots[current];
  assert.ok(saved instanceof Timestamp);
  assert.equal(key(saved.toMillis()), current);
});

test("two devices writing today preserve yesterday, and cannot delete or rewrite historical days", async () => {
  const now = Date.now(), current = key(now), previous = key(now - DAY);
  const old = Timestamp.fromMillis(now - DAY);
  await env.withSecurityRulesDisabled(async ctx => {
    await setDoc(profile(ctx.firestore()), { xp: 1, activitySlots: { [previous]: old } });
  });
  const a = profile(context("alice")), b = profile(context("alice"));
  await Promise.all([assertSucceeds(setDoc(a, { activitySlots: { [current]: serverTimestamp() } }, { merge: true })),
    assertSucceeds(setDoc(b, { activitySlots: { [current]: serverTimestamp() } }, { merge: true }))]);
  await assertFails(updateDoc(a, { ["activitySlots." + previous]: deleteField() }));
  await assertFails(updateDoc(a, { ["activitySlots." + previous]: serverTimestamp() }));
  await assertFails(updateDoc(a, { activitySlots: {} }));
  await assertFails(updateDoc(a, { activitySlots: deleteField() }));
  await assertSucceeds(setDoc(a, { xp: 2 }, { merge: true }));
  const saved = (await getDoc(b)).data();
  assert.equal(Object.keys(saved.activitySlots).length, 2);
  assert.ok(saved.activitySlots[previous].isEqual(old));
  assert.equal(saved.xp, 2);
});

test("90-slot cap and reusing a slot from 90 days ago", async () => {
  const now = Date.now(), current = key(now);
  const slots = {};
  for (let i = 1; i <= 90; i++) slots[key(now - i * DAY)] = Timestamp.fromMillis(now - i * DAY);
  await env.withSecurityRulesDisabled(async ctx => {
    await setDoc(profile(ctx.firestore()), { xp: 1, activitySlots: slots });
  });
  const ref = profile(context("alice"));
  await assertFails(setDoc(ref, { activitySlots: { extra: serverTimestamp() } }, { merge: true }));
  await assertSucceeds(setDoc(ref, { activitySlots: { [current]: serverTimestamp() } }, { merge: true }));
  const data = (await getDoc(ref)).data().activitySlots;
  assert.equal(Object.keys(data).length, 90);
  assert.equal(key(data[current].toMillis()), current);
  assert.ok(data[key(now - DAY)].isEqual(slots[key(now - DAY)]));
});

test("license access is exclusive to superadmin; revisions must increment and deletion is denied", async () => {
  const root = context("root", { role: "superadmin" }), regular = context("alice"),
    admin = context("admin", { role: "admin" }), guest = env.unauthenticatedContext().firestore();
  const license = db => doc(db, "schoolLicenses", "school-a");
  await assertFails(setDoc(license(root), { version: 2 }));
  await assertSucceeds(setDoc(license(root), { version: 1 }));
  for (const outsider of [regular, admin, guest]) {
    await assertFails(getDoc(license(outsider)));
    await assertFails(setDoc(license(outsider), { version: 2 }));
    await assertFails(getDocs(collection(outsider, "schoolLicenses")));
  }
  await assertFails(setDoc(license(root), { version: 3 }));
  await assertFails(setDoc(license(root), { version: 1 }));
  await assertSucceeds(setDoc(license(root), { version: 2 }));
  await assertSucceeds(getDoc(license(root)));
  await assertFails(deleteDoc(license(root)));
});

test("public catalog is read-only for guests; audit logs are immutable even for admins", async () => {
  const root = context("root", { role: "superadmin" }), guest = env.unauthenticatedContext().firestore(), alice = context("alice");
  for (const name of ["config", "brands", "professions", "content_sources", "questions", "flashcards", "simulations"]) {
    await assertSucceeds(setDoc(doc(root, name, "example"), { title: "Test" }));
    await assertSucceeds(getDoc(doc(guest, name, "example")));
    await assertFails(setDoc(doc(guest, name, "example"), { title: "Changed" }));
    await assertFails(setDoc(doc(alice, name, "example"), { title: "Changed" }));
  }
  const audit = db => doc(db, "audit_logs", "entry");
  await assertSucceeds(setDoc(audit(root), { event: "test" }));
  await assertSucceeds(getDoc(audit(root)));
  await assertFails(getDoc(audit(alice)));
  await assertFails(setDoc(audit(alice), { event: "forged" }));
  await assertFails(setDoc(audit(root), { event: "modified" }));
  await assertFails(deleteDoc(audit(root)));
  await assertFails(setDoc(doc(root, "unlisted", "example"), { value: 1 }));
});

test("bounded profile directory query is denied to students and guests; existing admin read access stays intact", async () => {
  await assertSucceeds(setDoc(profile(context("alice")), { xp: 1 }));
  await assertSucceeds(setDoc(profile(context("bob"), "bob"), { xp: 2 }));
  const directory = db => getDocs(query(collection(db, "users"), limit(501)));
  await assertFails(directory(env.unauthenticatedContext().firestore()));
  await assertFails(directory(context("alice", { role: "student" })));
  await assertSucceeds(directory(context("school-admin", { role: "admin" })));
  const result = await assertSucceeds(directory(context("root", { role: "superadmin" })));
  assert.equal(result.size, 2);
});
