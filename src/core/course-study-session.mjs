import {normalizeCourseProgress,recordAnswer,readLocalProgress,writeLocalProgress} from "./course-progress.mjs";
// Authentication observer owns the session. No fallback to guest when auth/cloud fails.
export function createStudySession({course,allowedIds,storage,activeUser,makeCloud,onChange=()=>{}}){
 let ctx=null,state=normalizeCourseProgress(null,allowedIds),status="loading",busy=false;
 const current=c=>ctx===c&&activeUser()===c.user;
 const snapshot=()=>({status,busy,state,uid:ctx?.user?.uid??null});
 const emit=()=>onChange(snapshot());
 async function open(user){
   const c={user,cloud:null};ctx=c;state=normalizeCourseProgress(null,allowedIds);status="loading";busy=false;emit();
   if(!current(c))return false;
   try{
     if(user)c.cloud=makeCloud(user,()=>current(c));
     const next=user?await c.cloud.read():readLocalProgress(storage,null,course,allowedIds);
     if(!current(c))return false;
     state=next;status="ready";emit();return true;
   }catch{if(current(c)){status="error";emit();}return false;}
 }
 function invalidate(){
   ctx=null;state=normalizeCourseProgress(null,allowedIds);status="error";busy=false;emit();
 }
 async function answer(id,correct){
   const c=ctx;if(!c||!current(c)||status!=="ready"||busy)return "blocked";
   busy=true;emit();
   try{
     if(c.user){
       const result=await c.cloud.record(id,correct);
       if(!current(c)||result.status!=="saved")return "stale";
       state=normalizeCourseProgress({items:{...state.items,[id]:result.row}},allowedIds);
     }else{
       const next=recordAnswer(state,id,correct,allowedIds);
       writeLocalProgress(storage,null,course,next,allowedIds);state=next;
     }
     return "saved";
   }catch{
     if(current(c)){status="error";state=normalizeCourseProgress(null,allowedIds);}
     return current(c)?"error":"stale";
   }finally{
     if(current(c)){busy=false;emit();}
   }
 }
 return {open,invalidate,answer,snapshot};
}
