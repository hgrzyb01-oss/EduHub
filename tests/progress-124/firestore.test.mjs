import test,{before,after} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {initializeTestEnvironment,assertFails,assertSucceeds} from "@firebase/rules-unit-testing";
import {doc,collection,getDocs,getDoc,setDoc,serverTimestamp,runTransaction,deleteDoc} from "firebase/firestore";
import {normalizeProgress,planProgressWrite} from "../../src/core/progress-session.mjs";
const day="2026-12-24",fresh=x=>normalizeProgress(x,day);
let env;
before(async()=>{
 assert.match(process.env.FIRESTORE_EMULATOR_HOST??"",/^(127\.0\.0\.1|localhost):8080$/);
 env=await initializeTestEnvironment({projectId:"demo-naukapro",firestore:{rules:readFileSync("candidate.rules","utf8")}});
 await env.clearFirestore();
});
after(async()=>await env?.cleanup());
const db=(u,role)=>env.authenticatedContext(u,role?{role}:{}).firestore();
const ref=(d,u)=>doc(d,"users",u);
const payload=(state,gen)=>({...fresh(state),med14Generation:gen,med14WriteAt:serverTimestamp(),updatedAt:Date.now()});
const write=(d,u,state,g)=>{const p=payload(state,g);return setDoc(ref(d,u),p,{mergeFields:Object.keys(p)})};
test("owners only: read/write own profile, no student list, no unauthenticated access",async()=>{
 const a=db("a"),b=db("b"),guest=env.unauthenticatedContext().firestore();
 await assertSucceeds(write(a,"a",{xp:8},0));
 await assertFails(getDoc(ref(b,"a")));await assertFails(write(b,"a",{xp:9},0));
 await assertFails(getDoc(ref(guest,"a")));await assertFails(getDocs(collection(a,"users")));
 await assertSucceeds(getDoc(ref(a,"a")));
});
test("protected profile fields denied on create and update",async()=>{
 for(const key of ["role","plan","aiQuota"]){
  const u="protected-"+key,d=db(u);
  await assertFails(setDoc(ref(d,u),{[key]:key==="aiQuota"?500:"superadmin"}));
  await assertSucceeds(write(d,u,{},0));
  await assertFails(setDoc(ref(d,u),{[key]:key==="aiQuota"?500:"superadmin"},{merge:true}));
 }
});
test("reset replaces maps and lists without touching course progress, opinions, entitlements",async()=>{
 const u="reset",d=db(u);
 await env.withSecurityRulesDisabled(async c=>setDoc(ref(c.firestore(),u),{...fresh({xp:100,completedSims:{standard_s1:true},cardMastery:{fc1:"known"},wrongAnswers:[{q:"old",exp:"old"}]}),aiQuota:7,plan:"free",courses:{med02:{done:[1]}},pilotOpinion:{text:"test"}}));
 await assertSucceeds(runTransaction(d,async tx=>{
  const r=ref(d,u),remote=(await tx.get(r)).data(),result=planProgressWrite({remote,expected:0,reset:true,day});
  const p=payload(result.state,result.generation);tx.set(r,p,{mergeFields:Object.keys(p)});
 }));
 const r=(await getDoc(ref(d,u))).data();
 assert.equal(r.xp,0);assert.equal(r.med14Generation,1);assert.deepEqual(r.cardMastery,{});assert.deepEqual(r.completedSims,{});assert.deepEqual(r.wrongAnswers,[]);
 assert.equal(r.aiQuota,7);assert.equal(r.plan,"free");assert.deepEqual(r.courses,{med02:{done:[1]}});assert.equal(r.pilotOpinion.text,"test");
 await assertFails(setDoc(ref(d,u),{xp:100,updatedAt:Date.now()},{merge:true})); // pre-1.2.4 PWA
 await assertFails(write(d,u,{xp:100},0)); // stale modern client
 await assertFails(write(d,u,{xp:100},2)); // cannot advance generation without reset
 await assertSucceeds(write(d,u,{xp:10},1));
});
test("candidate blocks client clock, generation removal, invalid types; preserves unrelated writes",async()=>{
 const u="invalid",d=db(u);
 await assertSucceeds(write(d,u,{},0));
 await assertFails(setDoc(ref(d,u),{xp:7,med14WriteAt:new Date()},{merge:true}));
 await assertFails(setDoc(ref(d,u),{xp:"7",med14WriteAt:serverTimestamp()},{merge:true}));
 await assertFails(setDoc(ref(d,u),{courses:{med02:{done:[1]}}})); // full overwrite removes marker
 await assertSucceeds(setDoc(ref(d,u),{courses:{med02:{done:[1]}}},{mergeFields:["courses.med02"]}));
 await assertSucceeds(setDoc(ref(d,u),{pilotOpinion:{text:"sample",topic:"Inne",at:serverTimestamp()}},{mergeFields:["pilotOpinion"]}));
 await assertFails(deleteDoc(ref(d,u)));
});
test("profile can be created by another course before MED.14; first reset of absent profile works",async()=>{
 const u="course-first",d=db(u);
 await assertSucceeds(setDoc(ref(d,u),{courses:{med02:{done:[0]}}},{mergeFields:["courses.med02"]}));
 await assertSucceeds(write(d,u,{xp:10},0));
 const r="reset-first";await assertSucceeds(write(db(r),r,{},1));
});
test("catalog and admin role permissions unchanged",async()=>{
 const student=db("student"),admin=db("admin","admin"),superadmin=db("superadmin","superadmin");
 await assertFails(setDoc(doc(student,"professions","med14"),{title:"bad"}));
 await assertSucceeds(setDoc(doc(admin,"professions","med14"),{title:"sample"}));
 await assertSucceeds(getDoc(doc(student,"professions","med14")));
 await assertSucceeds(getDocs(collection(superadmin,"users")));
 await assertFails(write(superadmin,"a",{xp:9},0));
});

test("opinion requires the expected topic, length, fields and server time",async()=>{
 const uid="opinion", user=db(uid);
 const save=patch=>setDoc(ref(user,uid),{pilotOpinion:{text:"ok",topic:"Inne",at:serverTimestamp(),...patch}},{mergeFields:["pilotOpinion"]});
 await assertFails(save({topic:"invalid"}));
 await assertSucceeds(save({}));
 for(const patch of [{text:""},{text:"a".repeat(1001)},{extra:true},{at:new Date(0)}]) await assertFails(save(patch));
 await assertSucceeds(save({text:"a".repeat(1000)}));
});
