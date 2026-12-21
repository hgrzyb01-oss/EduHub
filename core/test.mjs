import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {check,quiz,loadProgress,saveProgress,mark} from './engine.mjs';
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url)));
const db=new Map();
globalThis.localStorage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)};
const courses=read('./catalog.json');
assert.equal(new Set(courses.map(c=>c.id)).size,courses.length);
for(const {id} of courses){
 const data=check(read('./content/'+id+'.json'));
 const p=loadProgress(id);
 assert.deepEqual(p.known,[]);
 const q=data.cards[0][0];
 mark(p,'known',q,true);mark(p,'known',q,true);
 assert.equal(p.known.length,1);
 for(const t of data.tests){
   const pool=quiz(t.questions);
   assert.equal(pool.length,t.questions.length);
   for(const x of pool){
     const raw=t.questions.find(y=>y[0]===x.q);
     assert.equal(x.correct,raw[1][raw[2]]);
     assert(x.choices.includes(x.correct));
   }
   p.history.push({title:t.title,total:pool.length});
 }
 assert(saveProgress(id,p));
 assert.deepEqual(loadProgress(id),p);
 console.log(id,data.cards.length,data.tests.map(t=>t.questions.length));
}
assert.equal(db.size,courses.length);
delete globalThis.localStorage;
assert.equal(saveProgress('demo',{}),false);
assert.deepEqual(loadProgress('demo').history,[]);
