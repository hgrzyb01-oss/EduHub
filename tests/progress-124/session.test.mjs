import test from "node:test";
import assert from "node:assert/strict";
import {ProgressSession,normalizeProgress,planProgressWrite,GUEST_KEY,escapeText} from "../../src/core/progress-session.mjs";
const day=()=> "2026-12-24";
const fresh=x=>normalizeProgress(x,day());
function setup(initial={}) {
 let uid=null,fail=false,blockRead=null,blockCommit=null;
 const docs=new Map(Object.entries(initial)),cache=new Map(),writes=[],statuses=[];
 const session=new ProgressSession({
  storage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v)},
  activeUid:()=>uid,day,delay:999999,
  read:async u=>{if(blockRead)await blockRead(u);if(fail)throw Error("offline");return structuredClone(docs.get(u)||{})},
  commit:async(u,req,valid)=>{
   if(blockCommit)await blockCommit(u);if(!valid()||fail)throw Error("offline or changed");
   const result=planProgressWrite({...req,remote:docs.get(u)||{}});
   if(result.write){writes.push(u);docs.set(u,{...docs.get(u),...structuredClone(result.state),med14Generation:result.generation})}
   return result;
  },onState:()=>{},onStatus:m=>statuses.push(m)
 });
 return {session,docs,cache,writes,statuses,setUid:u=>{uid=u},open:u=>{uid=u;return session.open(u)},fail:v=>fail=v,blockRead:v=>blockRead=v,blockCommit:v=>blockCommit=v};
}
test("guest and two authenticated accounts never share progress; old global keys ignored",async()=>{
 const h=setup({a:{xp:100},b:{xp:7}});
 h.cache.set("eduhub_xp","9999");
 await h.open(null);assert.equal(h.session.context.state.xp,0);
 h.session.context.state.xp=12;h.session.changed();assert.equal(JSON.parse(h.cache.get(GUEST_KEY)).xp,12);
 await h.open("a");assert.equal(h.session.context.state.xp,100);
 h.session.context.state.xp+=4;h.session.changed();await h.session.flush();
 await h.open("b");assert.equal(h.session.context.state.xp,7);
 await h.open(null);assert.equal(h.session.context.state.xp,12);
 assert.deepEqual(h.writes,["a"]);assert.equal(h.docs.get("a").xp,104);
 assert.equal(h.cache.get("eduhub_xp"),"9999");
});
test("delayed read for A cannot overwrite B",async()=>{
 const h=setup({a:{xp:54},b:{xp:3}});let release;
 h.blockRead(u=>u==="a"?new Promise(r=>release=r):undefined);
 const a=h.open("a");assert.equal(h.session.ready,false);
 await h.open("b");release();assert.equal(await a,false);
 assert.equal(h.session.context.state.xp,3);
});
test("queued save cancelled on logout; B never receives A's changes",async()=>{
 const h=setup({a:{xp:5},b:{xp:2}});await h.open("a");
 h.session.context.state.xp=150;h.session.changed();
 await h.open("b");await h.session.flush();assert.deepEqual(h.writes,[]);
 assert.equal(h.session.context.state.xp,2);
});
test("in-flight A write cannot target B or change B's display",async()=>{
 const h=setup({a:{xp:5},b:{xp:2}});await h.open("a");let release;
 h.blockCommit(()=>new Promise(r=>release=r));h.session.context.state.xp=50;h.session.changed();
 const pending=h.session.flush();await h.open("b");release();assert.equal(await pending,false);
 assert.equal(h.session.context.state.xp,2);assert.deepEqual(h.writes,[]);
});
test("offline initial account read fails closed and never uploads guest values",async()=>{
 const h=setup();await h.open(null);h.session.context.state.xp=27;h.session.changed();
 h.fail(true);assert.equal(await h.open("a"),false);assert.equal(h.session.ready,false);
 assert.equal(await h.session.flush(),false);assert.deepEqual(h.writes,[]);
 h.fail(false);await h.open("a");assert.equal(h.session.context.state.xp,0);
});
test("account reset persists after relogin and preserves course/profile data",async()=>{
 const h=setup({a:{xp:200,cardMastery:{fc1:"known"},wrongAnswers:[{q:"old",exp:"x"}],courses:{med02:{done:[0]}},role:"student",aiQuota:7,pilotOpinion:{text:"test"}}});
 await h.open("a");assert.equal(await h.session.reset(),true);
 assert.equal(h.docs.get("a").med14Generation,1);
 assert.deepEqual(h.docs.get("a").cardMastery,{});assert.deepEqual(h.docs.get("a").wrongAnswers,[]);
 assert.equal(h.docs.get("a").xp,0);assert.equal(h.docs.get("a").aiQuota,7);
 assert.deepEqual(h.docs.get("a").courses,{med02:{done:[0]}});assert.equal(h.docs.get("a").pilotOpinion.text,"test");
 await h.open(null);await h.open("a");assert.equal(h.session.context.state.xp,0);
});
test("reset fails without changing local or remote data when offline",async()=>{
 const h=setup({a:{xp:200}});await h.open("a");h.fail(true);
 assert.equal(await h.session.reset(),false);assert.equal(h.session.context.state.xp,200);
 assert.equal(h.docs.get("a").xp,200);assert.equal(h.session.ready,true);
});
test("stale second device cannot restore reset progress",async()=>{
 const h=setup({a:{xp:200,med14Generation:0}});await h.open("a");
 h.session.context.state.xp=220;h.session.changed();
 h.docs.set("a",{...fresh({}),med14Generation:1});
 await h.session.flush();assert.equal(h.docs.get("a").xp,0);
 assert.equal(h.session.context.state.xp,0);assert.deepEqual(h.writes,[]);
});
test("guest reset persists without touching an account",async()=>{
 const h=setup({a:{xp:31}});await h.open(null);h.session.context.state.xp=9;h.session.changed();
 assert.equal(await h.session.reset(),true);await h.open(null);
 assert.equal(h.session.context.state.xp,0);assert.equal(h.docs.get("a").xp,31);
});
test("reset waits for an in-flight write, then clears confirmed progress",async()=>{
 const h=setup({a:{xp:10}});await h.open("a");let release;
 h.blockCommit(()=>new Promise(r=>release=r));h.session.context.state.xp=20;h.session.changed();
 const saving=h.session.flush();const reset=h.session.reset();h.blockCommit(null);release();
 await saving;assert.equal(await reset,true);assert.equal(h.docs.get("a").xp,0);
 assert.equal(h.docs.get("a").med14Generation,1);
});
test("changes while saving are not overwritten or re-counted",async()=>{
 const h=setup({a:{xp:5}});await h.open("a");let release;
 h.blockCommit(()=>new Promise(r=>release=r));h.session.context.state.xp=10;h.session.changed();
 const saving=h.session.flush();h.session.context.state.xp=15;h.session.changed();
 h.blockCommit(null);release();await saving;assert.equal(h.docs.get("a").xp,15);
});
test("regular transaction incorporates new progress from both devices and preserves removals",()=>{
 const base=fresh({xp:100,wrongAnswers:[{q:"q",exp:"e"}]}),local=fresh({xp:120,cardMastery:{fc1:"known"}}),remote={...fresh({xp:140,wrongAnswers:[{q:"q",exp:"e"},{q:"new",exp:"e"}]}),med14Generation:0};
 const r=planProgressWrite({remote,expected:0,base,local,day:day()});assert.equal(r.state.xp,160);
 assert.deepEqual(r.state.wrongAnswers,[{q:"new",exp:"e"}]);assert.equal(r.state.cardMastery.fc1,"known");
});
test("malformed fields normalized, canonical plan, injected content escaped",()=>{
 const bad='<img src=x onerror=alert(1)>';
 const s=fresh({xp:-100,historyLog:[null,{label:bad,time:bad}],wrongAnswers:[{q:bad,exp:bad}],cardMastery:{fc1:"wat",__proto__:{evil:true}},dailyPlan:{date:day(),tasks:[{id:"p1",done:true,text:bad}]}});
 assert.equal(s.xp,0);assert.deepEqual(s.cardMastery,{});assert.equal(s.dailyPlan.tasks[0].done,true);
 assert.ok(!s.dailyPlan.tasks[0].text.includes("<"));assert.ok(escapeText(s.historyLog[0].time).includes("&lt;"));
 assert.ok(!escapeText(s.wrongAnswers[0].q).includes("<"));
});
test("two devices earn a simulation once while independent exam XP survives",()=>{
 const base=fresh({xp:100});
 const result=planProgressWrite({expected:0,base,day:day(),
   local:fresh({xp:150,completedSims:{standard_s1:true},dailyXP:{date:day(),amount:50}}),
   remote:fresh({xp:130,completedSims:{standard_s1:true},dailyXP:{date:day(),amount:30}})});
 assert.equal(result.state.xp,150);
 assert.equal(result.state.dailyXP.amount,50);
});
