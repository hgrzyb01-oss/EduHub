import test from "node:test";
import assert from "node:assert/strict";
import {createStudySession} from "../src/core/course-study-session.mjs";
const defer=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};};
const empty=()=>({version:1,items:{}});
function fixture(){
 let user=null;const values=new Map(),storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)},clouds=new Map();
 const session=createStudySession({course:"inf04",allowedIds:["q1"],storage,activeUser:()=>user,makeCloud:u=>clouds.get(u.uid)});
 const switchTo=u=>{user=u;return session.open(u);};
 return {session,storage,values,clouds,switchTo};
}
test("guest only uses local storage after auth resolves",async()=>{const f=fixture();assert.equal(await f.session.answer("q1",true),"blocked");await f.switchTo(null);assert.equal(await f.session.answer("q1",true),"saved");assert.match([...f.values.keys()][0],/guest:inf04$/);});
test("guest results never upload to account",async()=>{const f=fixture();await f.switchTo(null);await f.session.answer("q1",true);f.clouds.set("B",{read:async()=>empty()});await f.switchTo({uid:"B"});assert.equal(f.session.snapshot().state.items.q1,undefined);});
test("late read from old account cannot replace new account state",async()=>{const f=fixture(),late=defer();f.clouds.set("A",{read:()=>late.promise});f.clouds.set("B",{read:async()=>({version:1,items:{q1:{attempts:2,correct:1}}})});const old=f.switchTo({uid:"A"});await f.switchTo({uid:"B"});late.resolve({version:1,items:{q1:{attempts:99,correct:99}}});assert.equal(await old,false);assert.equal(f.session.snapshot().state.items.q1.attempts,2);});
test("late old account write does not update new account or busy flag",async()=>{const f=fixture(),late=defer();f.clouds.set("A",{read:async()=>empty(),record:()=>late.promise});f.clouds.set("B",{read:async()=>empty()});await f.switchTo({uid:"A"});const saving=f.session.answer("q1",true);await f.switchTo({uid:"B"});late.resolve({status:"saved",row:{attempts:1,correct:1}});assert.equal(await saving,"stale");assert.equal(f.session.snapshot().state.items.q1,undefined);assert.equal(f.session.snapshot().busy,false);});
test("double click while saving blocked",async()=>{const f=fixture(),late=defer();f.clouds.set("A",{read:async()=>empty(),record:()=>late.promise});await f.switchTo({uid:"A"});const first=f.session.answer("q1",true);assert.equal(await f.session.answer("q1",true),"blocked");late.resolve({status:"saved",row:{attempts:1,correct:1}});assert.equal(await first,"saved");});
test("cloud read failure does not fall back to guest",async()=>{const f=fixture();f.clouds.set("A",{read:async()=>{throw Error("denied")}});await f.switchTo({uid:"A"});assert.equal(f.session.snapshot().status,"error");assert.equal(await f.session.answer("q1",true),"blocked");assert.equal(f.values.size,0);});
test("uncertain write failure blocks further answers; no local fallback",async()=>{const f=fixture();f.clouds.set("A",{read:async()=>empty(),record:async()=>{throw Error("offline")}});await f.switchTo({uid:"A"});assert.equal(await f.session.answer("q1",true),"error");assert.equal(f.session.snapshot().status,"error");assert.equal(await f.session.answer("q1",true),"blocked");assert.equal(f.values.size,0);});
test("account invalidation clears previous stats",async()=>{const f=fixture();await f.switchTo(null);await f.session.answer("q1",true);f.session.invalidate();assert.equal(f.session.snapshot().state.items.q1,undefined);assert.equal(f.session.snapshot().status,"error");});
