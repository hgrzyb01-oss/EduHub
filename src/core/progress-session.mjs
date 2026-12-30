import { PLATFORM_CONFIG } from "./config.js";
import { DEFAULT_PLAN, FLASHCARDS, SIM_STEPS } from "../brands/medical/data.js";
import { todayStr } from "./utils.js";

export const GUEST_KEY = "naukapro.med14.guest.v2";
export const PROGRESS_FIELDS = ["xp","streakData","dailyXP","historyLog","completedSims","wrongAnswers","cardMastery","dailyPlan"];
const eq = (a,b) => JSON.stringify(a) === JSON.stringify(b);
const count = n => Number.isSafeInteger(n) && n >= 0 ? Math.min(n, 1000000000) : 0;
const date = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "";
const str = (v,max) => typeof v === "string" ? v.slice(0,max) : "";
const obj = v => v && typeof v === "object" && !Array.isArray(v) ? v : {};
const simKeys = ["easy","standard","hard"].flatMap(d=>SIM_STEPS.map(s=>d+"_"+s.id));
const cardKeys = FLASHCARDS.map(c=>c.id);
const rows = (v,limit,clean) => Array.isArray(v) ? v.slice(0,limit).map(clean).filter(Boolean) : [];
const map = (v,keys,valid) => Object.fromEntries(keys.filter(k=>Object.hasOwn(obj(v),k)&&valid(v[k])).map(k=>[k,v[k]]));
export const escapeText = v => String(v ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

export function normalizeProgress(input, day=todayStr()) {
  const x=obj(input), streak=obj(x.streakData), daily=obj(x.dailyXP), plan=obj(x.dailyPlan);
  return {
    xp:count(x.xp),
    streakData:{count:count(streak.count),lastDate:date(streak.lastDate)},
    dailyXP:{date:day,amount:daily.date===day?count(daily.amount):0},
    historyLog:rows(x.historyLog,15,h=>h&&typeof h.label==="string"&&typeof h.time==="string"?{label:str(h.label,300),time:str(h.time,40)}:null),
    completedSims:map(x.completedSims,simKeys,v=>v===true),
    wrongAnswers:rows(x.wrongAnswers,200,w=>w&&typeof w.q==="string"&&typeof w.exp==="string"?{q:str(w.q,600),exp:str(w.exp,2000)}:null),
    cardMastery:map(x.cardMastery,cardKeys,v=>v==="known"||v==="repeat"),
    dailyPlan:{date:day,tasks:DEFAULT_PLAN.map(t=>({...t,done:plan.date===day&&Array.isArray(plan.tasks)&&plan.tasks.some(a=>a?.id===t.id&&a.done===true)}))}
  };
}
export function generation(x) {
  if (x?.med14Generation === undefined) return 0;
  if (!Number.isSafeInteger(x.med14Generation) || x.med14Generation<0) throw Error("Invalid MED.14 generation");
  return x.med14Generation;
}
function diffMap(base,local,remote) {
  const next={...remote};
  for(const key of new Set([...Object.keys(base),...Object.keys(local)])) {
    if(eq(base[key],local[key]))continue;
    if(Object.hasOwn(local,key))next[key]=local[key];else delete next[key];
  }
  return next;
}
function diffRows(base,local,remote,key) {
  const b=new Map(base.map(v=>[key(v),v])),l=new Map(local.map(v=>[key(v),v])),r=new Map(remote.map(v=>[key(v),v]));
  for(const k of b.keys())if(!l.has(k))r.delete(k);
  const added=local.filter(v=>!eq(b.get(key(v)),v));
  return [...new Map([...added,...[...r.values()].filter(v=>!added.some(a=>key(a)===key(v)))].map(v=>[key(v),v])).values()];
}
export function reconcileProgress(base,local,remote,day=todayStr()) {
  const b=normalizeProgress(base,day),l=normalizeProgress(local,day),r=normalizeProgress(remote,day);
  // Preserve changes from both devices; XP is a monotonic cumulative counter, not a balance.
  // A concurrent device may already have earned the same one-time reward.
  let duplicateXP = 0;
  for (const key of Object.keys(l.completedSims)) {
    if (!b.completedSims[key] && r.completedSims[key]) {
      duplicateXP += PLATFORM_CONFIG.difficultyXp[key.split("_")[0]];
    }
  }
  r.xp=count(r.xp+Math.max(0,l.xp-b.xp-duplicateXP));
  r.dailyXP.amount=count(r.dailyXP.amount+Math.max(0,l.dailyXP.amount-b.dailyXP.amount-duplicateXP));
  if(l.streakData.lastDate>r.streakData.lastDate || (l.streakData.lastDate===r.streakData.lastDate&&l.streakData.count>r.streakData.count))r.streakData=l.streakData;
  r.completedSims=diffMap(b.completedSims,l.completedSims,r.completedSims);
  r.cardMastery=diffMap(b.cardMastery,l.cardMastery,r.cardMastery);
  r.wrongAnswers=diffRows(b.wrongAnswers,l.wrongAnswers,r.wrongAnswers,v=>v.q);
  // History is bounded; dropping a local old entry must not remove a concurrent entry.
  const historyKey=v=>JSON.stringify([v.label,v.time]);
  r.historyLog=[...new Map([...l.historyLog.filter(v=>!b.historyLog.some(a=>historyKey(a)===historyKey(v))),...r.historyLog].map(v=>[historyKey(v),v])).values()].slice(0,15);
  r.dailyPlan.tasks=r.dailyPlan.tasks.map((t,i)=>l.dailyPlan.tasks[i].done!==b.dailyPlan.tasks[i].done?l.dailyPlan.tasks[i]:t);
  return normalizeProgress(r,day);
}

// Called inside the Firestore transaction after reading the current document.
// A reset advances the generation; stale sessions cannot reintroduce old progress.
export function planProgressWrite({remote,expected,base,local,reset=false,day=todayStr()}) {
  const rev=generation(remote);
  if(rev!==expected)return {state:normalizeProgress(remote,day),generation:rev,write:false,stale:true};
  if(reset&&rev===Number.MAX_SAFE_INTEGER)throw Error("Generation exhausted");
  return {state:reset?normalizeProgress({},day):reconcileProgress(base,local,remote,day),generation:reset?rev+1:rev,write:true,stale:false};
}

export class ProgressSession {
  constructor({storage,read,commit,activeUid,onState,onStatus,day=todayStr,delay=600}) {
    Object.assign(this,{storage,read,commit,activeUid,onState,onStatus,day,delay});
    this.context=null;
  }
  matches(c) { return this.context===c && this.activeUid()===c.uid; }
  notify(c,reason) { if(this.matches(c))this.onState(c.state,reason); }
  status(c,message) { if(this.matches(c))this.onStatus(message); }
  get ready() { return !!this.context?.ready && this.matches(this.context) && !this.context.resetting; }
  get dirty() { const c=this.context;return !!c?.ready&&c.uid!==null&&(!!c.inflight||c.resetting||!eq(c.state,c.base)); }
  clear() { if(this.context)clearTimeout(this.context.timer);this.context=null; }
  async open(uid) {
    this.clear();
    const c={uid,state:normalizeProgress({},this.day()),base:null,generation:0,ready:false,resetting:false,timer:null,inflight:null};
    this.context=c;this.notify(c,"opening");this.status(c,"Łączenie…");
    try {
      if(uid===null) {
        let v=null;
        try{v=JSON.parse(this.storage.getItem(GUEST_KEY)||"null")}catch{}
        c.state=normalizeProgress(v,this.day());
      } else {
        const profile=await this.read(uid);
        if(!this.matches(c))return false;
        c.generation=generation(profile);c.state=normalizeProgress(profile,this.day());
        c.profile=profile;
      }
      if(!this.matches(c))return false;
      c.base=normalizeProgress(c.state,this.day());c.ready=true;
      this.notify(c,"loaded");this.status(c,uid===null?"Lokalnie":"Zsynchronizowano");
      return true;
    } catch {this.status(c,"Błąd odczytu · ponów");return false;}
  }
  changed() {
    const c=this.context;
    if(!this.ready)return;
    if(c.uid===null) {
      try {this.storage.setItem(GUEST_KEY,JSON.stringify(normalizeProgress(c.state,this.day())));this.status(c,"Lokalnie");}
      catch {this.status(c,"Brak zapisu lokalnego");}
      return;
    }
    clearTimeout(c.timer);this.status(c,"Oczekuje na zapis");
    c.timer=setTimeout(()=>{if(this.matches(c))void this.flush();},this.delay);
  }
  async flush() {
    const c=this.context;
    if(!c?.ready||!this.matches(c)||c.resetting)return false;
    if(c.uid===null)return true;
    clearTimeout(c.timer);
    if(c.inflight)return c.inflight;
    if(eq(c.state,c.base))return true;
    const run=async()=>{
      try{
        while(this.matches(c)&&!c.resetting&&!eq(c.state,c.base)){
          const day=this.day(),sent=normalizeProgress(c.state,day),base=normalizeProgress(c.base,day);
          this.status(c,"Zapisywanie…");
          const result=await this.commit(c.uid,{expected:c.generation,base,local:sent,day},()=>this.matches(c));
          if(!this.matches(c))return false;
          c.generation=result.generation;c.base=result.state;
          if(result.stale){
            c.state=normalizeProgress(result.state,this.day());
            clearTimeout(c.timer);this.notify(c,"remote-reset");this.status(c,"Postępy odświeżone po resecie");return true;
          }
          c.state=eq(c.state,sent)?normalizeProgress(result.state,day):reconcileProgress(sent,c.state,result.state,day);
          this.notify(c,"saved");
        }
        if(!this.matches(c))return false;
        clearTimeout(c.timer);this.status(c,"Zsynchronizowano");return true;
      }catch{this.status(c,"Błąd zapisu · ponów");return false;}
    };
    c.inflight=run();
    try{return await c.inflight;}finally{c.inflight=null;}
  }
  async reset() {
    const c=this.context;
    if(!this.ready)return false;
    c.resetting=true;clearTimeout(c.timer);
    try {
      if(c.uid===null){
        const fresh=normalizeProgress({},this.day());
        this.storage.setItem(GUEST_KEY,JSON.stringify(fresh));
        c.state=fresh;c.base=normalizeProgress(fresh,this.day());
      }else{
        if(c.inflight)await c.inflight;
        if(!this.matches(c))return false;
        this.status(c,"Resetowanie…");
        const result=await this.commit(c.uid,{expected:c.generation,reset:true,day:this.day()},()=>this.matches(c));
        if(!this.matches(c))return false;
        c.generation=result.generation;c.state=normalizeProgress(result.state,this.day());c.base=normalizeProgress(result.state,this.day());
        this.notify(c,result.stale?"remote-reset":"reset");
        this.status(c,result.stale?"Postępy odświeżone · ponów reset":"Zsynchronizowano");
        return !result.stale;
      }
      this.notify(c,"reset");this.status(c,"Lokalnie");return true;
    }catch{this.status(c,"Reset niepotwierdzony · ponów");return false;}
    finally{c.resetting=false;}
  }
}
