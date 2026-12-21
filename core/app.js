import {result,summary,assignment} from './path.mjs';
import {check,quiz,loadProgress,saveProgress,mark,shuffle} from './engine.mjs';
const $=s=>document.querySelector(s),view=$('#view'),nav=$('nav'),pick=$('#course');
const modes=['Lekcje','Fiszki','Testy','Sytuacje','Postępy','Źródła','Plan kursu','Zadania'];
const memory=new Map();
let courses=[],course,data,p,mode=0,request=0,clock,active=false;
function el(tag,text,parent=view,cls=''){
  const n=document.createElement(tag);n.className=cls;
  if(text!=null)n.textContent=text;parent.append(n);return n;
}
function button(text,fn,parent=view,cls=''){
  const b=el('button',text,parent,cls);b.onclick=fn;return b;
}
function link(a,url){
  if(/^https:\/\//.test(url)){a.href=url;a.target='_blank';a.rel='noopener noreferrer'}
}
function refs(rows,box){
  for(const [name,url] of rows||[])link(el('a',name,el('p',null,box)),url);
}
async function json(url){
  const res=await fetch(url);if(!res.ok)throw Error(res.status);return res.json();
}
function stats(){
  $('#stats').textContent=data.sections.length+' działów · '+p.known.length+'/'+data.cards.length+' fiszek opanowanych · '+p.history.length+' wyników w historii';
}
function save(){
  if(!saveProgress(course.id,p))$('#notice').textContent='Zapis niedostępny. Postępy pozostaną tylko do zamknięcia strony.';
  stats();
}
function leave(){
  if(active&&!confirm('Przerwać test bez zapisywania wyniku?'))return false;
  active=false;clearInterval(clock);return true;
}
function choose(id){
  if(!leave()){pick.value=course.id;return}
  history.replaceState(null,'',location.pathname+(id?'?kurs='+id:''));
  openCourse(id);
}
pick.onchange=()=>choose(pick.value);
async function openCourse(id){
  const ticket=++request;
  course=courses.find(c=>c.id===id);pick.value=course?.id||'';
  view.replaceChildren();nav.replaceChildren();$('#notice').textContent='';
  $('#legacy').hidden=true;$('#stats').textContent='';
  $('#title').textContent=course?.title||'Wybierz kierunek';
  $('#code').textContent=course?.code||'EDUHUB CORE';
  if(!course){
    const grid=el('div',null,view,'grid');
    for(const c of courses)button(c.code+' · '+c.title,()=>choose(c.id),grid);
    return;
  }
  view.textContent='Ładowanie materiałów…';
  try{
    const next=await json('./content/'+course.id+'.json');
    if(ticket!==request)return;
    data=check(next);p=memory.get(id)||loadProgress(id);memory.set(id,p);
    link($('#legacy'),course.original);$('#legacy').hidden=false;
    p.read=Array.isArray(p.read)?p.read:[];
    p.best=Array.isArray(p.best)?p.best:[];
    remember();
    stats();show(new URLSearchParams(location.search).has('zadanie')?7:6);
  }catch{
    if(ticket!==request)return;
    view.textContent='Nie udało się otworzyć kursu. ';button('Ponów',()=>openCourse(id));
  }
}
function show(index,target){
  if(!leave())return;
  mode=index;nav.replaceChildren();view.replaceChildren();
  modes.forEach((name,i)=>{
    const b=button(name,()=>show(i),nav);b.setAttribute('aria-pressed',String(i===index));
    if(i===index)b.scrollIntoView({block:'nearest',inline:'nearest'});
  });
  [lessons,cards,tests,scenarios,progress,sources,plan,tasks][index](target);
}
function lessons(target){
  const input=el('input');input.type='search';input.placeholder='Szukaj w lekcjach';input.setAttribute('aria-label',input.placeholder);
  const box=el('div');
  input.oninput=()=>{
    box.replaceChildren();const q=input.value.trim().toLowerCase();
    for(const m of data.sections){
      if(q&&!JSON.stringify(m).toLowerCase().includes(q))continue;
      const d=el('details',null,box);d.open=!!q||target===m;el('summary',m.title,d);
      for(const [name,value,code] of m.items){
        el('h3',name,d);el('p',value,d);if(code)el('pre',code,d);
      }
      if(m.table){
        const t=el('table',null,el('div',null,d,'table'));
        m.table.forEach((row,i)=>{const tr=el('tr',null,t);row.forEach(x=>el(i?'td':'th',x,tr))});
      }
      refs(m.links,d);
      const toggle=button('',()=>{
        mark(p,'read',m.title,!p.read.includes(m.title));save();label();
      },d);
      function label(){toggle.textContent=p.read.includes(m.title)?'✓ Przeczytano · cofnij':'Oznacz jako przeczytane'}
      label();
      if(target===m)requestAnimationFrame(()=>d.scrollIntoView({block:'start'}));
    }
    if(!box.children.length)el('p','Brak wyników w tym kursie.',box);
  };input.oninput();
  if(data.checklist?.length){el('h2','Lista kontrolna');data.checklist.forEach(item=>el('p','• '+item))}
}
function cards(){
  let list=[...data.cards],i=0;
  const row=el('div',null,view,'row'),box=el('article');
  button('Wszystkie',()=>{list=[...data.cards];i=0;draw()},row);
  button('Do powtórki',()=>{list=data.cards.filter(([q])=>!p.known.includes(q));i=0;draw()},row);
  button('Tasuj',()=>{list=shuffle(list);i=0;draw()},row);
  function draw(){
    box.replaceChildren();
    if(!list[i]){el('p','Koniec zestawu. Wybierz kolejną powtórkę.',box);return}
    const [q,a]=list[i];let flipped=false;
    el('p',(i+1)+' / '+list.length+' · Dotknij karty, aby ją odwrócić',box);
    const b=button(q,()=>{flipped=!flipped;b.textContent=flipped?a:q},box,'card');
    const actions=el('div',null,box,'row');
    for(const yes of [false,true])button(yes?'Umiem':'Powtórz',()=>{
      mark(p,'known',q,yes);mark(p,'repeat',q,!yes);save();i++;draw();
    },actions,yes?'primary':'');
  }draw();
}
function tests(){
  el('p','Trening autorski. Wybierz jedną odpowiedź. Po zakończeniu zobaczysz błędy.');
  for(const t of data.tests){
    const min=t.questions.length===40?60:t.questions.length===4?2:10;
    button(t.title+' · '+t.questions.length+' pytań · '+min+' min',()=>start(t,min),view,'answer');
  }
}
function start(t,min){
  const pool=quiz(t.questions),end=Date.now()+min*60000,errors=[];
  active=true;let score=0,i=0;
  view.replaceChildren();const timer=el('strong'),box=el('article');
  function finish(){
    if(!active)return;
    active=false;clearInterval(clock);errors.push(...pool.slice(i));
    p.history.unshift({title:t.title,score,total:pool.length,date:new Date().toLocaleString('pl-PL')});
    remember();p.history=p.history.slice(0,30);save();
    view.replaceChildren();el('h2','Wynik '+score+' / '+pool.length);
    button('Wybierz kolejny test',()=>show(2));
    if(errors.length)el('h3','Błędy i pominięte pytania');
    for(const x of errors){const d=el('article');el('strong',x.q,d);el('p','Poprawna odpowiedź — '+x.correct,d);el('p',x.explanation,d)}
  }
  function draw(){
    box.replaceChildren();const x=pool[i];el('h3',(i+1)+' / '+pool.length+' · '+x.q,box);
    x.choices.forEach(choice=>button(choice,()=>{
      if(Date.now()>=end)return finish();
      if(choice===x.correct)score++;else errors.push(x);
      if(++i===pool.length)finish();else draw();
    },box,'answer'));
  }
  function tick(){
    const left=Math.ceil((end-Date.now())/1000);
    if(left<=0)return finish();
    timer.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
  }
  clock=setInterval(tick,1000);tick();draw();
}
function scenarios(){
  data.scenarios.forEach(x=>{
    const d=el('article');el('h3',x.title,d);el('p',x.desc,d);
    const msg=el('p',p.passed.includes(x.title)?'Ukończono':'',d);msg.role='status';
    if(!x.options.length)button('Oznacz jako omówione',()=>{mark(p,'passed',x.title,true);msg.textContent='Omówiono';save()},d);
    for(const [label,ok,feedback] of x.options)button(label,()=>{
      msg.textContent=(ok?'Dobrze. ':'Spróbuj ponownie. ')+feedback;
      if(ok){mark(p,'passed',x.title,true);save()}
    },d,'answer');
  })
}
function remember(){
  p.best=data.tests.flatMap(t=>{
    const candidates=[...p.history,...p.best];
    const top=result(t,candidates);
    return top<0?[]:[candidates.find(h=>result(t,[h])===top)];
  });
}
function plan(){
  const {done,total}=summary(data,p);
  el('h2',done===total?'Plan ukończony ✓':'Twój plan nauki');
  const meter=el('progress');meter.max=total;meter.value=done;meter.setAttribute('aria-label','Postęp kursu');
  el('p',done+' z '+total+' kroków · Przeczytaj działy i uzyskaj po 70% w każdym teście. To cel treningowy EduHub.');
  const next=data.sections.find(m=>!p.read.includes(m.title));
  if(next)button('Kontynuuj · '+next.title,()=>show(0,next),view,'primary');
  else button(done===total?'Powtórz fiszki':'Przejdź do testów',()=>show(done===total?1:2),view,'primary');
  const box=el('article');el('h3','Działy',box);
  for(const m of data.sections)button((p.read.includes(m.title)?'✓ ':'')+m.title,()=>show(0,m),box,'answer');
  el('h2','Testy do zaliczenia');
  data.tests.forEach(t=>task(t));
}
function task(t){
  const box=el('article'),score=result(t,p.best);
  el('h3',t.title,box);
  el('p',score<0?'Brak prób':(score>=70?'Zaliczono':'Do poprawy')+' · najlepszy wynik '+Math.floor(score)+'%',box);
  button('Rozpocznij test',()=>start(t,t.questions.length===40?60:t.questions.length===4?2:10),box,'primary');
}
function tasks(){
  const params=new URLSearchParams(location.search),t=assignment(data,params);
  if(t){el('h2','Zadanie z linku');task(t)}
  else if(params.has('zadanie'))el('p','Nie znaleziono zadania w tym kursie. Poproś o aktualny link.');
  el('h2','Udostępnij test grupie');
  el('p','Wybierz test i wyślij link. Uczeń zobaczy własny najlepszy wynik na urządzeniu. Prowadzący nie otrzymuje wyników automatycznie.');
  const select=el('select');select.style.maxWidth='100%';select.setAttribute('aria-label','Test dla grupy');
  for(const x of data.tests)el('option',x.title,select).value=x.title;
  const field=el('input');field.readOnly=true;field.setAttribute('aria-label','Link do zadania');
  select.onchange=()=>{
    const url=new URL(location.pathname,location.origin);
    url.searchParams.set('kurs',course.id);url.searchParams.set('zadanie',select.value);
    field.value=url.href;
  };select.onchange();
  const status=el('p');status.role='status';
  button('Kopiuj link',async()=>{
    try{await navigator.clipboard.writeText(field.value);status.textContent='Skopiowano link.'}
    catch{field.select();status.textContent='Skopiuj zaznaczony adres ręcznie.'}
  },view,'primary');
}
function progress(){
  el('h2','Opanowane fiszki');const meter=el('progress');meter.max=data.cards.length;meter.value=p.known.length;
  el('p','Oznaczone do powtórki — '+p.repeat.length+' · Ukończone sytuacje — '+p.passed.length+'/'+data.scenarios.length);
  el('h2','Ostatnie testy');if(!p.history.length)el('p','Brak ukończonych testów.');
  p.history.forEach(h=>el('p',h.date+' · '+h.title+' · '+h.score+'/'+h.total));
}
function sources(){
  el('h2','EduHub Verify');el('p','Źródła z kursu bazowego. Przeniesienie materiałów do Core nie stanowi nowej recenzji.');
  refs(data.sources,el('article'));
}
json('./catalog.json').then(list=>{
  courses=list.filter(c=>/^[a-z0-9-]+$/.test(c.id));
  for(const c of courses)el('option',c.title,pick).value=c.id;
  openCourse(new URLSearchParams(location.search).get('kurs'));
}).catch(()=>{view.textContent='Nie można pobrać katalogu. ';button('Ponów',()=>location.reload())});
