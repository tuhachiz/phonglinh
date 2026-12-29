// Smoke-test the geometry of every new cast with a recording canvas stub.
// No browser state or network access is needed.
import {strict as assert} from 'node:assert';
import {Fight} from './docs/combat.js';
import {arts} from './docs/leaf.js';
let depth=0,frames=0;
const recorder=new Proxy({
 globalAlpha:1,
 save(){depth++},restore(){assert(depth-->0)},
 getImageData(x,y,w,h){return {data:new Uint8Array(w*h*4)}},
 createRadialGradient(){return {addColorStop(){}}},
 createLinearGradient(){return {addColorStop(){}}}
},{get(o,key){
 if(Object.hasOwn(o,key))return o[key];
 return (...args)=>{
  for(const a of args)if(typeof a==='number')assert(Number.isFinite(a),'invalid coordinate at '+key);
  if(key==='ellipse'||key==='arc')assert(args[2]>=0&&(key==='arc'||args[3]>=0),'negative radius');
  if(key==='drawImage')assert(args[0])
 }
}});
const element=()=>({width:128,height:96,dataset:{},style:{},removeAttribute(){},parentElement:{style:{},removeAttribute(){}},getContext:()=>recorder});
globalThis.document={createElement:element,querySelector:element,getElementById:element};
globalThis.Image=class {width=128;height=96;async decode(){}};
const {paint,prepare,prepareBeasts}=await import('./docs/render.js');
await prepareBeasts();
for(let hero=0;hero<3;hero++){
 await prepare(0,hero);
 for(const [i,s] of arts.entries()){
  const g=new Fight(hero,0,true);g.known=new Set(arts.keys());
  if(hero===2)g.p.x=810;
  for(const k of s.seq+' ')g.sign(k);
  for(let n=0;n<225;n++){
   g.step(1/60);
   if(n%3===0){paint(g,.008,hero===1);frames++;assert.equal(depth,0)}
  }
 }
}
console.log('Verified animation coordinates in '+frames+' sampled frames across all 34 arts');

// Run through the same timed demonstration the learner sees in the book.
// A stalled long sequence must fail even if every sampled coordinate was legal.
const {Sample}=await import('./docs/lesson-demo.js');
const nodes={sample:element(),sampleHint:{},sampleHands:element()};
document.getElementById=id=>nodes[id];
for(const [id,art] of arts.entries()){
 let lit=0;
 document.querySelectorAll=()=>[...art.seq].map(()=>({classList:{add(){lit++}}}));
 const preview=new Sample(id%3,id,()=>{},false);
 const releases=[];
 preview.g.onRelease=i=>releases.push(i);
 await new Promise(resolve=>setImmediate(resolve));
 assert(preview.ready);
 for(let frame=0;frame<430&&!preview.finished;frame++)preview.update(1/24);
 assert(preview.finished,art.name);
 assert.equal(lit,art.seq.length);
 assert.deepEqual(releases,[id],art.name);
 assert.equal(depth,0)
}
console.log('All 34 isolated academy previews completed with exactly one cast each');

// A boss and its road use different backgrounds. Draw each part, including
// the departure pan, the last hit and a visit to the demonstration yard.
const {quests,depart,consume,fresh}=await import('./docs/road.js');
for(const [i,q] of quests.entries()){
 const g=new Fight(0,0,false,undefined,i);g.touch=true;
 await prepare(0,0,false,q);
 for(let n=0;n<=q.groups.length;n++){
  paint(g);
  if(n===0){
   assert(consume(g,fresh().bag,2));g.step(1/60);paint(g);
   await prepare(0,0,true);paint(g)
  }
  for(const e of g.enemies)g.hit(e,e.hp);
  g.step(1/60);paint(g);
  if(g.boss)assert.equal(g.result,'won');
  else{
   assert(depart(g));
   for(let k=0;k<72;k++){g.step(1/60);if(k%6===0)paint(g)}
  }
  assert.equal(depth,0)
 }
}
console.log('All 8 quest backdrops, pickups, explosive throws, transitions and bosses painted');
