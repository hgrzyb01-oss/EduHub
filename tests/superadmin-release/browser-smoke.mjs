import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { chromium } from "playwright";
const base = new URL("../../", import.meta.url);
const server = createServer(async (req,res)=>{
  const path = new URL(req.url,"http://127.0.0.1").pathname;
  try {
    if(path==="/src/core/config.js"){res.writeHead(200,{"content-type":"text/javascript"});return res.end("export const FIREBASE_CONFIG={projectId:'demo-fixture'};");}
    if(path==="/assets/naukapro.svg"){res.writeHead(200,{"content-type":"image/svg+xml"});return res.end('<svg xmlns="http://www.w3.org/2000/svg" width="42" height="42"><rect width="42" height="42" fill="#6248db" rx="8"/></svg>');}
    if(!["/src/superadmin.html","/src/core/admin-profiles.mjs"].includes(path)){res.writeHead(404);return res.end();}
    res.writeHead(200,{"content-type":path.endsWith(".html")?"text/html; charset=utf-8":"text/javascript; charset=utf-8"});
    res.end(await readFile(new URL(path.slice(1),base)));
  }catch{res.writeHead(500);res.end();}
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const url="http://127.0.0.1:"+server.address().port+"/src/superadmin.html";
const mockApp="export const initializeApp = ()=>({});";
const mockAuth=`const role = new URLSearchParams(location.search).get("role");
const user={uid:"admin-fixture-0000",async getIdTokenResult(){return {claims:{role:window.__fixture.role}}}};
window.__fixture={role,calls:0,auth:{currentUser:role==="guest"?null:user},listeners:[]};
export const getAuth=()=>window.__fixture.auth;
export const onAuthStateChanged=(a,cb)=>{window.__fixture.listeners.push(cb);queueMicrotask(()=>cb(a.currentUser));};
export const GoogleAuthProvider=class{};
export const signInWithPopup=async()=>{};
export const signOut=async a=>{a.currentUser=null;for(const cb of window.__fixture.listeners)cb(null);};
`;
const mockStore=`export const getFirestore=()=>({});
export const collection=(d,name)=>name;
export const limit=n=>n;
export const query=(c,n)=>({c,n});
export async function getDocsFromServer(q){
  if(window.__fixture.role!=="superadmin")throw new Error("permission-denied");
  window.__fixture.calls++;
  const now=Date.now()-1000;
  const docs = Array.from({length:31},(_,i)=>({id:"profile-"+String(i).padStart(6,"0")+"-X"+String(i).padStart(3,"0"),data:()=>({xp:i*10,updatedAt:now-i*86400000,streakData:{count:i%5},courses:i===1?{med02:{done:[0,1,1,9]}}:i===2?{spo02:{done:[2]}}:{},email:"fixture@example.invalid",pilotOpinion:{text:"fixture opinion"},img:"<img onerror=alert(1)>"})}));
  docs.push({id:"admin-fixture-0000",data:()=>({xp:9999,updatedAt:now})});
  return {docs,size:docs.length};
}`;
const chrome=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:["--no-sandbox"]});
try{
  const page=await chrome.newPage({viewport:{width:360,height:800}});
  const failures=[];page.on("pageerror",err=>failures.push(err.message));
  await page.route("**/*",route=>{
    const u=new URL(route.request().url());
    if(u.hostname==="127.0.0.1")return route.continue();
    if(u.hostname==="www.gstatic.com"){
      const body=u.pathname.endsWith("firebase-app.js")?mockApp:u.pathname.endsWith("firebase-auth.js")?mockAuth:u.pathname.endsWith("firebase-firestore.js")?mockStore:null;
      if(body)return route.fulfill({status:200,contentType:"text/javascript",headers:{"access-control-allow-origin":"*"},body});
    }
    return route.abort();
  });
  const wait=()=>page.locator("#profileList .profile-card").first().waitFor({state:"visible"});
  await page.goto(url+"?role=superadmin");await wait();
  assert.equal(await page.locator("#profileList .profile-card").count(),25);
  assert.match(await page.locator("#profileCount").textContent(),/31 z 31/);
  assert.equal(await page.evaluate(()=>window.__fixture.calls),1);
  assert.ok(!(await page.locator("#profiles").textContent()).includes("fixture@example.invalid"));
  await page.locator("#profileNext").click();assert.equal(await page.locator("#profileList .profile-card").count(),6);
  await page.locator("#profileCourse").selectOption("med02");assert.equal(await page.locator("#profileList .profile-card").count(),1);
  assert.match(await page.locator("#profileList").textContent(),/Lekcje 3\/32/);
  await page.locator("#profileSearch").fill("does-not-exist");assert.equal(await page.locator("#profileList .profile-card").count(),0);
  await page.locator("#profileSearch").fill("");await page.locator("#profileCourse").selectOption("");
  await page.locator("#profileSort").selectOption("xp");assert.match(await page.locator("#profileList .profile-card").first().textContent(),/300 XP/);
  assert.equal(await page.evaluate(()=>window.__fixture.calls),1);
  for(const width of [360,768,1280]){
    await page.setViewportSize({width,height:900});
    await page.locator("#profiles").scrollIntoViewIfNeeded();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"page overflow "+width);
    assert.ok(await page.locator("#profileList").evaluate(e=>e.scrollWidth<=e.clientWidth+1),"profile overflow "+width);
    if(process.env.SMOKE_SCREENSHOT)await page.screenshot({path:process.env.SMOKE_SCREENSHOT+"-"+width+".png"});
  }
  await page.locator("#exclude").uncheck();await wait();assert.match(await page.locator("#profileCount").textContent(),/32 z 32/);
  await page.locator("#logout").click();assert.equal(await page.locator("#profileList .profile-card").count(),0);assert.ok(await page.locator("#dashboard").isHidden());
  for(const role of ["student","admin","guest"]){
    await page.goto(url+"?role="+role);
    await page.waitForFunction(()=>window.__fixture&&document.getElementById("status").textContent!=="Sprawdzanie uprawnień…");
    assert.ok(await page.locator("#dashboard").isHidden());assert.equal(await page.evaluate(()=>window.__fixture.calls),0);
  }
  await page.goto(url+"?role=superadmin");await wait();
  await page.evaluate(()=>window.__fixture.role="student");await page.locator("#refresh").click();
  await page.waitForFunction(()=>document.getElementById("status").textContent.includes("Brak uprawnień"));
  assert.equal(await page.locator("#profileList .profile-card").count(),0);
  assert.equal(failures.length,0,failures.join("\n"));
  console.log("Browser smoke passed: 360/768/1280px, filters, pagination, sorting, no extra reads, exclusion, sign-out, forbidden roles, role loss.");
}finally{await chrome.close();server.close();}
