(()=>{"use strict";
const root=document.getElementById("study"), progress=document.getElementById("progress"), nav=document.getElementById("modes");
let data,mode="",index=0,items=[],answers=[],timer=null,deadline=0,stats={answered:0,correct:0},revealed=false;
const key="naukapro.inf04.device.v1";
try{const s=JSON.parse(localStorage.getItem(key)||"null");if(s&&Number.isInteger(s.answered)&&Number.isInteger(s.correct)&&s.answered>=s.correct&&s.correct>=0)stats=s;}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(stats));}catch{}}
function el(tag,t){const n=document.createElement(tag);n.textContent=t;root.append(n);return n;}
function btn(t,f){const n=el("button",t);n.type="button";n.onclick=f;return n;}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function update(){progress.textContent="Postępy lokalne na urządzeniu (nie są synchronizowane z kontem): "+stats.correct+" / "+stats.answered+" poprawnych odpowiedzi."+(mode==="exam"?" Pozostało: "+Math.max(0,Math.ceil((deadline-Date.now())/1000))+" s":"");}
function stop(){clearInterval(timer);timer=null;}
function finish(){stop();mode="";root.replaceChildren();const score=answers.filter(Boolean).length;el("h4","Wynik egzaminu: "+score+" / "+items.length);el("p",score>=Math.ceil(items.length/2)?"Zaliczony":"Niezaliczony");update();}
function render(){root.replaceChildren();update();const q=items[index];if(!q){el("p","Koniec zestawu.");return;}el("small",(index+1)+" / "+items.length+" · "+q.topic);
if(mode==="cards"){el("h4",q.front);btn("Pokaż odpowiedź",()=>{if(!revealed){el("p",q.back);revealed=true;}});btn("Następna",next);return;}
if(mode==="tasks"){el("h4",q.task);btn("Wskazówka",()=>{if(!revealed){el("p",q.hint);el("pre",JSON.stringify(q.cases,null,2));revealed=true;}});btn("Następne",next);return;}
el("h4",q.question);for(const opt of shuffle(q.options.map((label,i)=>({label,i}))))btn(opt.label,()=>{if(mode==="exam"&&Date.now()>=deadline){finish();return;}if(revealed)return;revealed=true;const ok=opt.i===q.correct;stats.answered++;if(ok)stats.correct++;save();update();if(mode==="exam"){answers.push(ok);next();}else{el("p",(ok?"Poprawnie. ":"Niepoprawnie. Poprawna odpowiedź: "+q.options[q.correct]+". ")+q.explanation);btn("Następne pytanie",next);}});}
function next(){index++;revealed=false;if(mode==="exam"&&index>=items.length){finish();return;}render();}
function start(m){if(mode==="exam"&&!confirm("Przerwać egzamin?"))return;stop();mode=m;index=0;revealed=false;answers=[];items=m==="cards"?shuffle(data.flashcards):m==="tasks"?data.exercises:shuffle(data.questions);if(m==="exam"){items=items.slice(0,40);if(items.length<40){mode="";root.textContent="Za mało pytań.";return;}deadline=Date.now()+3600000;timer=setInterval(()=>{if(Date.now()>=deadline)finish();else update();},1000);}render();}
nav.querySelectorAll("button").forEach(b=>b.disabled=true);
fetch("./inf04-content.json").then(r=>{if(!r.ok)throw Error("HTTP");return r.json();}).then(d=>{if(!Array.isArray(d.questions)||!Array.isArray(d.flashcards)||!Array.isArray(d.exercises))throw Error("data");data=d;nav.querySelectorAll("button").forEach(b=>{b.disabled=false;b.onclick=()=>start(b.dataset.mode);});root.textContent="Wybierz tryb nauki. Egzamin autorski: 40 pytań, 60 minut, próg 50%.";update();}).catch(()=>{root.textContent="Nie udało się wczytać materiałów. Odśwież stronę.";});
})();