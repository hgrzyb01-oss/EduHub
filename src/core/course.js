import { FIREBASE_CONFIG } from './config.js'
const limits={done:32,cards:200,known:40,errors:200,checked:7,checks:10}
function clean(x={},id){
 const out={}
 for(const [k,max] of Object.entries(limits)){
  const end=id==='spo02'?(k==='done'?18:40):max
  out[k]=[...new Set(Array.isArray(x[k])?x[k].filter(i=>Number.isInteger(i)&&i>=0&&i<end):[])]
 }
 out.days={}
 for(const i of out.done)if(/^\d{4}-\d\d-\d\d$/.test(x.days?.[i]))out.days[i]=x.days[i]
 out.sem=Number.isInteger(x.sem)&&x.sem>=0&&x.sem<=(id==='med02'?4:2)?x.sem:0
 out.pace=[1,2,3,4].includes(x.pace)?x.pace:2
 out.scores=(Array.isArray(x.scores)?x.scores:[]).slice(0,100).map(s=>Object.fromEntries(['title','score','date','t','r','uid'].map(k=>[k,String(s?.[k]??'').slice(0,90)])))
 return out
}
export function reconcile(base,local,remote,id){
 const b=clean(base,id),l=clean(local,id),r=clean(remote,id)
 for(const k in limits){
  const values=new Set(r[k])
  for(const i of b[k])if(!l[k].includes(i))values.delete(i)
  for(const i of l[k])if(!b[k].includes(i))values.add(i)
  r[k]=[...values]
 }
 for(const i of l.done)if(l.days[i]!==b.days[i])r.days[i]=l.days[i]
 for(const k of ['sem','pace'])if(l[k]!==b[k])r[k]=l[k]
 const key=s=>s.uid||JSON.stringify(s)
 const old=new Set(b.scores.map(key)),seen=new Set()
 r.scores=[...l.scores.filter(s=>!old.has(key(s))),...r.scores].filter(s=>!seen.has(key(s))&&seen.add(key(s)))
 return clean(r,id)
}
export async function connect(id,key,state,refresh){
 const status=document.querySelector('#sync'),panel=document.querySelector('#courseBar')
 const show=s=>status.textContent=s
 const read=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}}
 let saveKey=key,baseline={},ref,db,fs,auth,user,busy=false,pending=false,ready=false,failed=false
 const cache=()=>{try{localStorage.setItem(saveKey,JSON.stringify({...state,_base:baseline}));return true}catch{show('Brak zapisu lokalnego');return false}}
 function save(){
  if(!cache()&&!ref)return
  if(ref&&JSON.stringify(clean(state,id))!==JSON.stringify(clean(baseline,id)))sync()
 }
 async function sync(){
  if(!ref||auth.currentUser?.uid!==user)return
  if(busy){pending=true;return}
  busy=true;show('Synchronizuję…')
  const sent=clean(state,id)
  try{
   const result=await fs.runTransaction(db,async tx=>{
    const snap=await tx.get(ref),remote=snap.data()?.courses?.[id]||{}
    const next=reconcile(baseline,sent,remote,id)
    if(JSON.stringify(next)!==JSON.stringify(clean(remote,id)))tx.set(ref,{courses:{[id]:next}},{mergeFields:['courses.'+id]})
    return next
   })
   if(auth.currentUser?.uid!==user)return
   Object.assign(state,reconcile(sent,state,result,id));baseline=result
   show('Zsynchronizowano');cache()
   if(!ready){ready=true;refresh()}
  }catch{ready=true;show('Brak synchronizacji · ponów');failed=true}
  finally{busy=false;panel.inert=false;if(pending){pending=false;sync()}}
 }
 status.onclick=()=>ref?sync():location.reload()
 const fallback=setTimeout(()=>{if(ref){ready=true;panel.inert=false}else{failed=true;panel.inert=false;show('Tryb lokalny · odśwież')}},9000)
 try{
  const path='https://www.gstatic.com/firebasejs/13.5.1/firebase-'
  const [app,login,store]=await Promise.all(['app','auth','firestore'].map(n=>import(path+n+'.js')))
  const client=app.initializeApp(FIREBASE_CONFIG)
  auth=login.getAuth(client);fs=store;db=fs.getFirestore(client)
  login.onAuthStateChanged(auth,u=>{
   clearTimeout(fallback)
   if(failed&&!ref)return
   if(user!==undefined){if(user!==(u?.uid||null))location.reload();return}
   user=u?.uid||null
   if(!user){show('Gość · zapis lokalny');panel.inert=false;return}
   saveKey=key+'.account.'+user
   const mine=read(saveKey),guest=read(key)
   baseline=clean(mine._base,id)
   Object.assign(state,clean(mine,id),{draft:mine.draft??(id==='spo02'?'':{})})
   ref=fs.doc(db,'users',user)
   if(Object.values(clean(guest,id)).some(a=>Array.isArray(a)&&a.length)){
    const b=document.createElement('button');b.textContent='Dołącz postępy gościa'
    b.onclick=()=>{if(confirm('Dodać lokalne wyniki gościa do tego konta? Szkice pozostaną osobno.')){
     Object.assign(state,reconcile({},guest,state,id));save();refresh();b.remove()
    }}
    status.after(b)
   }
   setTimeout(()=>{if(!ready){ready=true;panel.inert=false;show('Zapis lokalny · oczekiwanie na sieć')}},8000)
   refresh();if(!busy)sync()
  })
 }catch{clearTimeout(fallback);panel.inert=false;show('Gość · zapis lokalny')}
 window.addEventListener('online',sync)
 return save
}
