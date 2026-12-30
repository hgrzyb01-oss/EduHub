import test from "node:test";
import assert from "node:assert/strict";
import {createCourseCloud} from "../src/core/course-progress-cloud.mjs";
function fixture(){
 const data=new Map(),auth={currentUser:{uid:"A"}};
 const sdk={
   collection:(_,...p)=>p.join("/"),doc:(_,...p)=>p.join("/"),
   serverTimestamp:()=>42,
   getDocsFromServer:async prefix=>({docs:[...data].filter(([p])=>p.startsWith(prefix+"/")).map(([p,row])=>({id:p.split("/").at(-1),data:()=>row}))}),
   runTransaction:async(_,fn)=>fn({get:async p=>({exists:()=>data.has(p),data:()=>data.get(p)}),set:(p,row)=>data.set(p,row)})
 };
 const make=(course="inf04",authOverride=auth)=>createCourseCloud({auth:authOverride,db:{},sdk,course,allowedIds:["q1","q2"]});
 return {data,auth,sdk,make};
}
test("two devices preserve existing attempts",async()=>{const f=fixture();await f.make().record("q1",true);await f.make("inf04",{currentUser:{uid:"A"}}).record("q1",false);assert.deepEqual((await f.make().read()).items.q1,{attempts:2,correct:1});});
test("different qualifications keep separate counters",async()=>{const f=fixture();await f.make().record("q1",true);assert.equal((await f.make("inf03").read()).items.q1,undefined);});
test("different accounts use separate paths",async()=>{const f=fixture();await f.make().record("q1",true);f.auth.currentUser={uid:"B"};assert.equal((await f.make().read()).items.q1,undefined);});
test("stale session cannot start read or write",async()=>{const f=fixture(),old=f.make();f.auth.currentUser={uid:"B"};await assert.rejects(old.read());await assert.rejects(old.record("q1",true));assert.equal(f.data.size,0);});
test("guest and unsupported courses rejected",()=>{const f=fixture();assert.throws(()=>f.make("med14"));f.auth.currentUser=null;assert.throws(()=>f.make());});
test("unknown item and nonboolean answer rejected",async()=>{const f=fixture();await assert.rejects(f.make().record("bad",true));await assert.rejects(f.make().record("q1","true"));assert.equal(f.data.size,0);});
test("account change during remote read hides previous result",async()=>{const f=fixture(),old=f.make();f.sdk.getDocsFromServer=async()=>{f.auth.currentUser={uid:"B"};return {docs:[]};};await assert.rejects(old.read());});
test("account change during transaction read prevents write",async()=>{const f=fixture(),old=f.make();f.sdk.runTransaction=async(_,fn)=>fn({get:async()=>{f.auth.currentUser={uid:"B"};return {exists:()=>false};},set:()=>assert.fail("stale write")});await assert.rejects(old.record("q1",true));});
test("corrupt remote counters do not get overwritten",async()=>{const f=fixture();f.data.set("users/A/courseProgress/inf04/items/q1",{attempts:1,correct:2});await assert.rejects(f.make().record("q1",true));assert.equal(f.data.get("users/A/courseProgress/inf04/items/q1").correct,2);});
test("server failure propagates",async()=>{const f=fixture();f.sdk.runTransaction=async()=>{throw Error("offline")};await assert.rejects(f.make().record("q1",true),/offline/);});
