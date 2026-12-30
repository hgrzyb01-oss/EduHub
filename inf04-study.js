import {FIREBASE_CONFIG} from "./src/core/config.js";
import {createCourseCloud} from "./src/core/course-progress-cloud.mjs";
import {createStudySession} from "./src/core/course-study-session.mjs";
const $=id=>document.getElementById(id);
const root=$("study"),progress=$("progress"),nav=$("modes"),account=$("accountStatus"),retry=$("retryProgress");
let data,session,auth,sdk,mode="",index=0,items=[],answers=[],timer=null,deadline=0,revealed=false,viewEpoch=0;
function el(tag,t){const n=document.createElement(tag);n.textContent=t;root.append(n);return n;}
function btn(t,f){const n=el("button",t);n.type="button";n.onclick=f;return n;}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function stop(){clearInterval(timer);timer=null;}
function cancel(){viewEpoch++;stop();mode="";index=0;items=[];answers=[];revealed=false;root.replaceChildren();}
function update(){
 const s=session?.snapshot();
 const ready=s?.status==="ready",busy=!!s?.busy;
 nav.querySelectorAll("button").forEach(b=>b.disabled=!ready||busy);
 retry.hidden=!(s?.status==="error"||ready);retry.disabled=busy;
 if(!ready){progress.textContent="";return;}
 const stats=Object.values(s.state.items).reduce((a,r)=>({attempts:a.attempts+r.attempts,correct:a.correct+r.correct}),{attempts:0,correct:0});
 progress.textContent=(s.uid?"Postępy konta":"Postępy gościa (lokalnie)")+": "+stats.correct+" / "+stats.attempts+" poprawnych."+
 (mode==="exam"?" Pozostało: "+Math.max(0,Math.ceil((deadline-Date.now())/1000))+" s":"")+(busy?" Zapisuję…":"");
}
function onSession(s){
 if(s.status!=="ready"){
   cancel();account.textContent=s.status==="loading"?"Sprawdzam konto i postępy…":"Nie udało się potwierdzić zapisu lub odczytu. Odśwież postępy; poprzednia odpowiedź mogła zostać zapisana.";
   root.textContent="Nauka wstrzymana do czasu potwierdzenia konta i zapisu.";
 }else{
   account.textContent=s.uid?"Zalogowano: "+(auth.currentUser?.email||"konto Google"):"Tryb gościa – wyniki nie są przesyłane do konta.";
 }
 update();
}
function finish(){
 stop();mode="";root.replaceChildren();const score=answers.filter(Boolean).length;
 el("h4","Wynik egzaminu: "+score+" / "+items.length);el("p",score>=Math.ceil(items.length/2)?"Zaliczony":"Niezaliczony");update();
}
function render(){
 root.replaceChildren();update();const q=items[index];if(!q){el("p","Koniec zestawu.");return;}
 el("small",(index+1)+" / "+items.length+" · "+q.topic);
 if(mode==="cards"){el("h4",q.front);btn("Pokaż odpowiedź",()=>{if(!revealed){el("p",q.back);revealed=true;}});btn("Następna",next);return;}
 if(mode==="tasks"){el("h4",q.task);btn("Wskazówka",()=>{if(!revealed){el("p",q.hint);el("pre",JSON.stringify(q.cases,null,2));revealed=true;}});btn("Następne",next);return;}
 el("h4",q.question);
 for(const opt of shuffle(q.options.map((label,i)=>({label,i}))))btn(opt.label,async()=>{
   if(mode==="exam"&&Date.now()>=deadline){if(!session.snapshot().busy)finish();return;}
   if(revealed||session.snapshot().busy||session.snapshot().status!=="ready")return;
   revealed=true;const epoch=viewEpoch,ok=opt.i===q.correct;
   root.querySelectorAll("button").forEach(b=>b.disabled=true);
   const result=await session.answer(q.id,ok);
   if(epoch!==viewEpoch||result!=="saved")return;
   if(mode==="exam"){answers.push(ok);if(Date.now()>=deadline)finish();else next();}
   else{el("p",(ok?"Poprawnie. ":"Niepoprawnie. Poprawna odpowiedź: "+q.options[q.correct]+". ")+q.explanation);btn("Następne pytanie",next);}
 });
}
function next(){index++;revealed=false;if(mode==="exam"&&index>=items.length){finish();return;}render();}
function start(m){
 const s=session.snapshot();if(s.status!=="ready"||s.busy)return;
 if(mode==="exam"&&!confirm("Przerwać egzamin?"))return;
 cancel();mode=m;items=m==="cards"?shuffle(data.flashcards):m==="tasks"?data.exercises:shuffle(data.questions);
 if(m==="exam"){items=items.slice(0,40);if(items.length<40){mode="";root.textContent="Za mało pytań.";return;}deadline=Date.now()+3600000;
 timer=setInterval(()=>{if(Date.now()>=deadline&&!session.snapshot().busy)finish();else update();},1000);}
 render();
}
async function open(user){
 cancel();const opening=session.open(user),epoch=viewEpoch; if(await opening&&viewEpoch===epoch&&auth.currentUser===user)root.textContent="Wybierz tryb nauki. Egzamin autorski: 40 pytań, 60 minut, próg 50%.";
}
update();
try{
 const r=await fetch("./inf04-content.json");if(!r.ok)throw Error("HTTP");data=await r.json();
 if(!Array.isArray(data.questions)||!Array.isArray(data.flashcards)||!Array.isArray(data.exercises))throw Error("data");
 const ids=data.questions.map(q=>q.id);if(ids.some(id=>typeof id!=="string"||!/^[A-Za-z0-9_-]{1,128}$/.test(id))||new Set(ids).size!==ids.length)throw Error("ids");
 const base="https://www.gstatic.com/firebasejs/13.5.1/";
 const [appSdk,authSdk,dbSdk]=await Promise.all(["app","auth","firestore"].map(name=>import(base+"firebase-"+name+".js")));
 const app=appSdk.initializeApp(FIREBASE_CONFIG);auth=authSdk.getAuth(app);const db=dbSdk.getFirestore(app);sdk=dbSdk;
 session=createStudySession({course:"inf04",allowedIds:ids,storage:localStorage,activeUser:()=>auth.currentUser,
 makeCloud:(_user,isCurrent)=>createCourseCloud({auth,db,sdk,course:"inf04",allowedIds:ids,isCurrent}),onChange:onSession});
 nav.querySelectorAll("button").forEach(b=>b.onclick=()=>start(b.dataset.mode));
 let authKnown=false;
 retry.onclick=()=>{if(authKnown&&!session.snapshot().busy&&(mode!=="exam"||confirm("Przerwać egzamin i odświeżyć postępy?")))void open(auth.currentUser);};
 authSdk.onAuthStateChanged(auth,user=>{authKnown=true;void open(user);},()=>{authKnown=false;session.invalidate();retry.hidden=true;});
}catch{cancel();account.textContent="Nie udało się uruchomić materiałów lub sprawdzić konta. Odśwież stronę.";root.textContent="Nauka wstrzymana.";retry.hidden=true;update();}
