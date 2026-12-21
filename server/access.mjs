// Call only with verified identity, trusted database records and server time.
export function allows(uid,course,feature,grant,seat,now=Date.now()){
  if(typeof uid!=='string'||!uid||typeof course!=='string'||!course||
     !['teacher-ai','classroom'].includes(feature)||grant?.status!=='active'||
     !Number.isSafeInteger(now)||!Number.isSafeInteger(grant.startsAt)||
     !Number.isSafeInteger(grant.endsAt)||now<grant.startsAt||now>=grant.endsAt||
     !Array.isArray(grant.courses)||!grant.courses.includes(course)||
     !Array.isArray(grant.features)||!grant.features.includes(feature))return false;
  if(grant.type==='personal')return grant.uid===uid&&feature==='teacher-ai';
  return grant.type==='school'&&!!grant.schoolId&&!!grant.id&&seat?.active===true&&
    seat.uid===uid&&seat.schoolId===grant.schoolId&&seat.grantId===grant.id&&
    (seat.role==='teacher'||(seat.role==='student'&&feature==='teacher-ai'));
}
