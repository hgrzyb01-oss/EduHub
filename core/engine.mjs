export function check(data){
  if(data.version!==1 || !data.sections?.length || !data.cards?.length || !data.tests?.length ||
     !Array.isArray(data.scenarios) || !Array.isArray(data.sources)) throw Error('Format kursu');
  for(const [q,a] of data.cards) if(!q||!a)throw Error('Fiszka');
  for(const {questions} of data.tests){
    if(!questions.length || new Set(questions.map(x=>x[0])).size!==questions.length)throw Error('Pytania');
    for(const [q,options,correct] of questions){
      if(!q||!Number.isInteger(correct)||!options[correct]||new Set(options).size!==options.length ||
        (questions.length===40 && options.length!==4))throw Error('Klucz odpowiedzi');
    }
  }
  for(const s of data.scenarios)if(s.options.length&&!s.options.some(x=>x[1]))throw Error('Scenariusz');
  return data;
}
export function shuffle(values){
  const copy=[...values];
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}
export function quiz(questions){
  return shuffle(questions).map(([q,options,a,e])=>({q,choices:shuffle(options),correct:options[a],explanation:e}));
}
export function loadProgress(id){
  try{
    const p=JSON.parse(localStorage.getItem('eduhub.core.1.'+id));
    if(p&&['known','repeat','passed','history'].every(k=>Array.isArray(p[k])))return p;
  }catch{}
  return {known:[],repeat:[],passed:[],history:[]};
}
export function saveProgress(id,p){
  try{localStorage.setItem('eduhub.core.1.'+id,JSON.stringify(p));return true}catch{return false}
}
export function mark(p,key,item,yes){
  p[key]=p[key].filter(x=>x!==item);
  if(yes)p[key].push(item);
}
