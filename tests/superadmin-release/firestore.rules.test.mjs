import assert from "node:assert/strict";
import { before, after, test } from "node:test";
import { readFileSync } from "node:fs";
import { initializeTestEnvironment, assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { collection, doc, getDoc, getDocsFromServer, query, limit, setDoc } from "firebase/firestore";
let env;
const PROJECT="demo-naukapro";
before(async () => {
  assert.match(process.env.FIRESTORE_EMULATOR_HOST ?? "", /^(?:127\.0\.0\.1|localhost):8080$/);
  env=await initializeTestEnvironment({ projectId: PROJECT, firestore:{ rules:readFileSync("production-baseline.rules","utf8") } });
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async c => {
    await setDoc(doc(c.firestore(),"users","alpha"), { xp: 100, updatedAt: 1798090000000 });
    await setDoc(doc(c.firestore(),"users","beta"), { xp: 20, updatedAt: 1798080000000 });
  });
});
after(async()=>await env?.cleanup());
const db=(uid,role)=>env.authenticatedContext(uid,role?{role}:{}).firestore();
const load=database=>getDocsFromServer(query(collection(database,"users"),limit(501)));
test("same bounded query as existing panel is permitted for superadmin and existing admin",async()=>{
  for(const role of ["superadmin","admin"]){
    const result=await assertSucceeds(load(db(role,role)));
    assert.equal(result.size,2);
  }
});
test("guest and student cannot list profiles or see other students",async()=>{
  const guest=env.unauthenticatedContext().firestore(),alpha=db("alpha","student");
  await assertFails(load(guest));
  await assertFails(load(alpha));
  await assertFails(getDoc(doc(alpha,"users","beta")));
  await assertSucceeds(getDoc(doc(alpha,"users","alpha")));
});
test("profile field cannot be used to escalate role, and no new permissions are required",async()=>{
  const alpha=db("alpha","student");
  await assertFails(setDoc(doc(alpha,"users","alpha"),{role:"superadmin"},{merge:true}));
  await assertFails(load(alpha));
  await assertFails(setDoc(doc(db("root","superadmin"),"users","alpha"),{xp:999},{merge:true}));
});
