import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {summary,result,assignment} from './path.mjs';
import {allows} from '../server/access.mjs';
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url)));
for(const {id} of read('catalog.json')){
  const data=read('content/'+id+'.json');
  const p={read:[],best:[]};
  assert.equal(summary(data,p).done,0);
  p.read=data.sections.map(m=>m.title);
  assert.equal(new Set(p.read).size,p.read.length);
  for(const t of data.tests){
    const params=new URLSearchParams({zadanie:t.title});
    assert.equal(assignment(data,new URLSearchParams(params.toString())),t);
    const total=t.questions.length;
    p.best.push({title:t.title,total,score:Math.ceil(.7*total)});
    assert(result(t,p.best)>=70);
  }
  const {done,total}=summary(data,p);assert.equal(done,total);
}
const g={type:'school',schoolId:'s',id:'g',status:'active',startsAt:1,endsAt:10,courses:['med14'],features:['teacher-ai','classroom']};
const seat={active:true,schoolId:'s',grantId:'g',uid:'a',role:'student'};
const can=(grant=g,s=seat,time=5,feature='teacher-ai')=>allows('a','med14',feature,grant,s,time);
assert(can());assert(!can(g,seat,10));assert(!can(g,seat,0));
assert(!can({...g,status:'revoked'}));assert(!can(g,{...seat,schoolId:'other'}));
assert(!can(g,{...seat,uid:'b'}));assert(!can(g,{...seat,active:false}));
assert(!can(g,seat,5,'classroom'));assert(can(g,{...seat,role:'teacher'},5,'classroom'));
assert(can({...g,type:'personal',uid:'a'},null));assert(!can({...g,type:'personal',uid:'b'},null));
assert(!can({...g,courses:['it']}));assert(!can({...g,features:[]}));
console.log('LMS OK');
