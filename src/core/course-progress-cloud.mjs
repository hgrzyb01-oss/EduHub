// Candidate adapter. Use only after deploying and testing the matching rules.
import {normalizeCourseProgress,recordAnswer} from "./course-progress.mjs";
const courses=new Set(["inf03","inf04"]);
const validId=id=>typeof id==="string"&&/^[A-Za-z0-9_-]{1,128}$/.test(id);
export function createCourseCloud({auth,db,sdk,course,allowedIds,isCurrent=()=>true}) {
  const user=auth.currentUser,uid=user?.uid;
  if(!validId(uid)||!courses.has(course)||!Array.isArray(allowedIds)||!allowedIds.every(validId)) throw Error("Invalid course session");
  const ids=[...new Set(allowedIds)];
  const current=()=>auth.currentUser===user&&isCurrent();
  const guard=()=>{if(!current())throw Error("Course session changed");};
  const path=["users",uid,"courseProgress",course,"items"];
  return {
    async read(){
      guard();
      const snap=await sdk.getDocsFromServer(sdk.collection(db,...path));
      guard();
      return normalizeCourseProgress({items:Object.fromEntries(snap.docs.map(d=>[d.id,d.data()]))},ids);
    },
    async record(id,correct){
      guard();
      if(!ids.includes(id)||typeof correct!=="boolean")throw Error("Invalid answer");
      const ref=sdk.doc(db,...path,id);
      const row=await sdk.runTransaction(db,async tx=>{
        guard();
        const snap=await tx.get(ref);
        guard();
        const previous=snap.exists()?snap.data():null;
        if(previous&&(!Number.isSafeInteger(previous.attempts)||previous.attempts<1||
          !Number.isSafeInteger(previous.correct)||previous.correct<0||previous.correct>previous.attempts))throw Error("Invalid remote counters");
        const updated=recordAnswer({items:previous?{[id]:previous}:{}},id,correct,ids).items[id];
        tx.set(ref,{...updated,updatedAt:sdk.serverTimestamp()});
        return updated;
      });
      // A late successful write belongs to the old UID, not the new session.
      return current()?{status:"saved",row}:{status:"saved-stale"};
    }
  };
}
