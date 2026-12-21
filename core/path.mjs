export function result(test,history){
  return history.reduce((best,h)=>h?.title===test.title && h.total===test.questions.length &&
    Number.isInteger(h.score)&&h.score>=0&&h.score<=h.total ? Math.max(best,100*h.score/h.total):best,-1);
}
export function summary(data,p){
  const read=data.sections.filter(s=>p.read.includes(s.title)).length;
  const passed=data.tests.filter(t=>result(t,p.best)>=70).length;
  return {done:read+passed,total:data.sections.length+data.tests.length};
}
export function assignment(data,params){
  const key=params.get('zadanie');
  return data.tests.find(t=>t.title===key);
}
