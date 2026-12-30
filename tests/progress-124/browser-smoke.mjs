import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {chromium} from "playwright";
const root=new URL("../../",import.meta.url);
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,"http://127.0.0.1").pathname;
 try{
  if(path==="/src/core/config.js"){
   // Retain the real UI config but replace Firebase project, no production requests.
   const body=await readFile(new URL(path.slice(1),root),"utf8");
   res.writeHead(200,{"content-type":"text/javascript"});return res.end(body);
  }
  if(path==="/sw.js"){res.writeHead(404);return res.end();}
  if(path!=="/"&&!/^\/(?:index\.html|assets\/|src\/|manifest\.json)/.test(path)){res.writeHead(404);return res.end();}
  const rel=path==="/"?"index.html":path.slice(1),type=rel.endsWith(".html")?"text/html":/\.m?js$/.test(rel)?"text/javascript":rel.endsWith(".css")?"text/css":rel.endsWith(".svg")?"image/svg+xml":"application/octet-stream";
  const body=await readFile(new URL(rel,root));res.writeHead(200,{"content-type":type});res.end(body);
 }catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const url="http://127.0.0.1:"+server.address().port;
const app="export const initializeApp=()=>({});";
const auth=`
const f=window.fixture={listeners:[],auth:{currentUser:null},docs:{a:{xp:80,wrongAnswers:[{q:'<img src=x onerror=alert(1)>',exp:'<b>bad</b>'}],historyLog:[{label:'test',time:'<img src=x onerror=alert(1)>'}],courses:{med02:{done:[0]}}},b:{xp:5}},writes:[]};
export const getAuth=()=>f.auth;
export const GoogleAuthProvider=class{};
export const onAuthStateChanged=(a,cb)=>{f.listeners.push(cb);queueMicrotask(()=>cb(a.currentUser));};
f.switch=uid=>{f.auth.currentUser=uid?{uid,displayName:uid,getIdTokenResult:async()=>({claims:{}})}:null;for(const cb of f.listeners)cb(f.auth.currentUser);};
export const signInWithPopup=async()=>f.switch("a");
export const signOut=async()=>f.switch(null);
`;
const fs=`
export const getFirestore=()=>({});
export const doc=(db,c,id)=>id;
export const collection=(db,c)=>c;
export const getDocs=async()=>({empty:true});
export const getDocsFromServer=async()=>({docs:[]});
export const query=(...v)=>v;
export const orderBy=(...v)=>v;
export const limit=n=>n;
export const serverTimestamp=()=>({fixture:true});
export const getDocFromServer=async id=>({data:()=>structuredClone(window.fixture.docs[id]||{})});
export const setDoc=async()=>{};
export const runTransaction=async(db,fn)=>fn({
 get:async id=>({data:()=>structuredClone(window.fixture.docs[id]||{})}),
 set:(id,payload,opts)=>{if(window.fixture.auth.currentUser?.uid!==id)throw Error("wrong account");if(!opts.mergeFields)throw Error("missing field mask");window.fixture.writes.push(id);window.fixture.docs[id]={...window.fixture.docs[id],...structuredClone(payload)};}
});
`;
const chrome=await chromium.launch({headless:true,args:["--no-sandbox"],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
try{
 const page=await chrome.newPage({viewport:{width:360,height:800},serviceWorkers:"block"}),errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 await page.addInitScript(()=>localStorage.setItem("eduhub_xp","9999"));
 await page.route("**/*",route=>{
  const u=new URL(route.request().url());
  if(u.hostname==="127.0.0.1")return route.continue();
  if(u.hostname==="www.gstatic.com"){
   const body=u.pathname.endsWith("firebase-app.js")?app:u.pathname.endsWith("firebase-auth.js")?auth:u.pathname.endsWith("firebase-firestore.js")?fs:null;
   if(body)return route.fulfill({status:200,contentType:"text/javascript",headers:{"access-control-allow-origin":"*"},body});
  }
  return route.abort();
 });
 await page.goto(url);
 const xp=async n=>page.waitForFunction(v=>!document.querySelector("main").inert&&document.getElementById("profXP").textContent===v+" XP",n);
 await xp(0);
 await page.waitForFunction(()=>window.fixture?.listeners.length);
 await page.evaluate(()=>window.fixture.switch("a"));await xp(80);
 await page.fill("#catalogSearch","MED.14");
 await page.click('[data-key="med14"] .btn-primary');
 await page.click("#stab-mistakes");
 assert.equal(await page.locator("#studyPanel img").count(),0);
 assert.match(await page.locator("#studyPanel").textContent(),/<img src=x/);
 assert.equal(await page.locator("#recentHistoryList img").count(),0);
 await page.click("#stab-exam");
 await page.click('[data-action="startExam"]');
 await page.waitForSelector("#examTimerEl");
 await page.evaluate(()=>window.fixture.switch("b"));
 await xp(5);assert.equal(await page.locator("#examTimerEl").count(),0);
 await page.evaluate(()=>window.fixture.switch(null));await xp(0);
 await page.evaluate(()=>window.fixture.switch("a"));await xp(80);
 await page.click('[data-view="profile"]');
 page.once("dialog",d=>d.accept());
 await page.locator("#resetMed14").click();await xp(0);
 const snapshot=await page.evaluate(()=>window.fixture.docs.a);
 assert.equal(snapshot.med14Generation,1);assert.deepEqual(snapshot.courses,{med02:{done:[0]}});
 await page.evaluate(()=>window.fixture.switch("b"));await xp(5);
 await page.evaluate(()=>window.fixture.switch("a"));await xp(0);
 assert.deepEqual(await page.evaluate(()=>window.fixture.writes),["a"]);
 assert.equal(errors.length,0,errors.join("\n"));

 // Gość musi móc się uczyć mimo blokady CDN oraz pamięci przeglądarki.
 const guest=await chrome.newPage({timezoneId:"UTC",viewport:{width:360,height:800},serviceWorkers:"block"});
 guest.setDefaultTimeout(5000);
 guest.on("pageerror",e=>errors.push(e.message));
 await guest.addInitScript(()=>Object.defineProperty(window,"localStorage",{get(){throw Error("blocked")}}));
 await guest.route("**/*",route=>new URL(route.request().url()).hostname==="127.0.0.1"?route.continue():route.abort());
 await guest.clock.install({time:new Date("2026-03-10T23:59:30Z")});
 await guest.goto(url);
 await guest.fill("#catalogSearch","MED.14");
 await guest.click('[data-key="med14"] .btn-primary');
 await guest.focus(".flashcard");
 await guest.keyboard.press("Space");
 assert.equal(await guest.getAttribute(".flashcard","aria-pressed"),"true");
 await guest.focus("#stab-flashcards");
 await guest.keyboard.press("ArrowRight");
 await guest.keyboard.press("Enter");
 assert.equal(await guest.getAttribute("#stab-quiz","aria-selected"),"true");
 await guest.click("#stab-exam");
 await guest.click('[data-action="startExam"]');
 await guest.click('[data-action="examAnswer"][data-correct="true"]');
 const question=await guest.textContent("#studyPanel h2");
 await guest.click('[data-view="progress"]');
 await guest.click("#dailyPlanList input");
 await guest.clock.fastForward(150000);
 assert.equal(await guest.textContent("#profXP"),"0 XP");
 assert.match(await guest.textContent("#planCounter"),/0\/3/);
 await guest.click('[data-view="study"]');
 assert.equal(await guest.textContent("#studyPanel h2"),question);
 await guest.clock.fastForward(125000);
 assert.equal(await guest.textContent("#profXP"),"10 XP");
 await guest.click('.study-links [data-value="simulator"]');
 for(const level of ["easy","hard"]){
   await guest.click("#diff-"+level);
   assert.ok(await guest.isVisible("#simIntro"));
   await guest.click("#simIntro button");
   await guest.click('#simOptions [data-index="0"]');
 }
 assert.equal(await guest.textContent("#profSims"),"1");
 assert.equal(await guest.textContent("#profXP"),"75 XP");
 await guest.click("#themeToggle");
 assert.match(await guest.getAttribute("#themeToggle","aria-label"),/jasny/);
 assert.equal(errors.length,0,errors.join("\n"));
 console.log("Browser smoke passed: guest and A/B, XSS rendered as text, exam cancelled on account switch, reset and other course preservation.");
}finally{await chrome.close();server.close();}
