// Run with node test-mobile.mjs. Camera, input lock and fullscreen adapter
// checks with geometry and browser capabilities provided by small test doubles.
import assert from 'node:assert/strict';
import {Fight} from './docs/combat.js';
const events={},portrait={matches:false,addEventListener(_,handler){this.update=handler}};
const phone={matches:true,addEventListener(){}};
globalThis.matchMedia=q=>q.includes('orientation:')?portrait:q.includes('pointer:coarse')?phone:{matches:false};
globalThis.window=globalThis;
globalThis.addEventListener=(id,handler)=>{events[id]=handler};
const framesPending=[];
globalThis.requestAnimationFrame=fn=>framesPending.push(fn);
function drainIdle(t){
 assert.equal(framesPending.length,1);
 framesPending.shift()(t);
 assert.equal(framesPending.length,0,'menu must not paint continuously');
}
const ids={};
const el=()=>({
 style:{},dataset:{},classList:{toggle(){},remove(){}},firstElementChild:{style:{}},
 addEventListener(){},append(){},getContext(){return {}}
});
const get=id=>ids[id]??=el();
const doc=globalThis.document={
 getElementById:get,createElement:el,querySelector:el,querySelectorAll(){return []},
 body:el(),documentElement:el(),addEventListener,fullscreenEnabled:true
};
const {steerAxis,measureArena,followPlayer}=await import('./docs/mobile.js');
assert.deepEqual(steerAxis(0,0,30),{x:0,y:0});
assert.deepEqual(steerAxis(1,0,30),{x:0,y:0});
assert.deepEqual(steerAxis(50,0,30),{x:1,y:0});
let frames=0;
for(const [w,h,inset,info,rack] of [
 [568,320,9,131,191],[667,315,9,131,191],[740,360,9,131,191],[812,375,60,171,227],
 [844,390,17,177,236],[844,255,17,177,194],[915,412,18,192,256],[1024,768,20,204,287]
]){
 Object.assign(get('arenaFrame'),{clientWidth:w,clientHeight:h});
 Object.assign(get('status'),{offsetLeft:inset,offsetWidth:info});
 get('bar').offsetLeft=w-rack-inset;
 for(const practice of [true,false]){
  const g=new Fight(0,0,practice);
  measureArena();
  const s=parseFloat(get('pan').style.width)/1280;
  assert(Math.abs(s-parseFloat(get('pan').style.height)/720)<1e-6);
  for(const x of [570,82,1198,640,310,1020,82])for(const y of [396,204,580,360]){
   Object.assign(g.p,{x,y});
   followPlayer(g,1/60);
   const [dx,dy]=get('pan').style.transform.slice(12).split(',').map(parseFloat);
   assert(dx-704*s<=0&&dx+1984*s>=w&&dy<=0&&dy+720*s>=h,'ground covers screen');
   assert(x*s+dx>inset+info&&x*s+dx<w-rack-inset,'hero between controls');
   assert((y-120)*s+dy>0&&y*s+dy<h,'hero vertically visible');
   if(!practice&&w>=844&&h<=412&&x===570&&y===396){
    for(const e of g.enemies)assert(e.x*s+dx<w-rack-inset,'starting area in view')
   }
   frames++
  }
 }
}
console.log(frames+' camera projections passed, including corners and dashes');
await import('./docs/ui.js');
drainIdle(0);
assert.equal(events.keydown,undefined);
doc.hidden=true;events.visibilitychange();
assert.equal(framesPending.length,0);
doc.hidden=false;events.visibilitychange();
drainIdle(100);
const tap=act=>events.click({target:{closest:q=>q==='[data-act]'?{dataset:{act}}:null}});
let requests=0;
doc.documentElement.requestFullscreen=async()=>{requests++;throw new Error('denied')};
portrait.matches=true;portrait.update();
tap('choose');tap('full');assert.equal(requests,0);assert.equal(doc.body.dataset.page,'intro');
portrait.matches=false;portrait.update();
tap('choose');await Promise.resolve();
assert.equal(doc.body.dataset.page,'choose');assert.equal(requests,1);
tap('choose');assert.equal(requests,1,'no repeated automatic request');
doc.documentElement.requestFullscreen=async()=>{doc.fullscreenElement=doc.documentElement};
doc.exitFullscreen=async()=>{doc.fullscreenElement=null};
tap('full');assert.equal(doc.fullscreenElement,doc.documentElement);
tap('full');assert.equal(doc.fullscreenElement,null);
drainIdle(200);
console.log('Portrait input block, fullscreen denial, entry and exit branches passed with mocked capabilities');
