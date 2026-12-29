// Run the actual pad handlers, recognizer and game with two simulated pointers.
import assert from 'node:assert/strict';
import {bindInk,bindCombatPad,clearInk,inkPad,THROW_DELAY,CANCEL_DELAY} from './docs/ink.js';
import {runes} from './docs/strokes.js';
import {Fight} from './docs/combat.js';
import {arts} from './docs/leaf.js';
assert.equal(inkPad(true).match(/<button/g).length,1);
const trail={setAttribute(k,v){this[k]=v}},tip={...trail};
const trace={querySelectorAll:()=>[trail],querySelector:()=>tip},status={};
const classes=new Set(),touches=new Map();
const pad={
 classList:{add(...keys){keys.forEach(k=>classes.add(k))},remove(...keys){keys.forEach(k=>classes.delete(k))}},
 getBoundingClientRect:()=>({width:180,height:180,left:613,top:198}),
 style:{setProperty(){}},querySelector:key=>key==='.inkStroke'?trace:status,
 setPointerCapture(id){this.id=id},hasPointerCapture(id){return this.id===id},
 releasePointerCapture(){this.id=null}
};
globalThis.requestAnimationFrame=fn=>{fn();return 1};
globalThis.cancelAnimationFrame=()=>{};
const point=(x,y,id=2)=>({clientX:613+1.8*x,clientY:198+1.8*y,pointerId:id,button:0,preventDefault(){}});
const down=(...args)=>pad.onpointerdown(point(...args)),up=(...args)=>pad.onpointerup(point(...args));
const move=(...args)=>pad.onpointermove(point(...args));
const wait=ms=>new Promise(done=>setTimeout(done,ms));
const draw=key=>{
 const path=runes[key][1];
 down(...path[0]);
 for(const p of path.slice(1))move(...p);
 up(...path.at(-1));
 pad.onclick({detail:1})
};
const tap=()=>{down(50,50);up(52,51);pad.onclick({detail:1})};
function gameFor(ids){
 clearInk();
 const g=new Fight(0,0,true);g.known=new Set(ids);g.touch=true;
 bindCombatPad(pad,g,{live:()=>true,touches,enableAudio(){},refresh(){},stopSteering(){}});
 return g
}
const chain=gameFor([4]);
Object.assign(chain.p,{x:382,y:320});
for(let i=0;i<80;i++){
 if(i===0||i===5||i===12)tap();
 chain.step(1/60)
}
assert.equal(chain.damage,66);
assert.equal(chain.p.combo,2);
assert(!chain.shots.length&&!chain.ritual);
const g=gameFor([4]);
down(5,5);move(60,50);up(90,50);
down(-120,50);up(72,50);
assert(!g.ritual&&!g.input.press.size,'empty corners and outside starts ignored');
tap();assert.deepEqual([...g.input.press],[0]);g.input.press.clear();
down(50,50);move(51,52);await wait(THROW_DELAY+20);
assert.equal(touches.get(2),1);assert.deepEqual([...g.input.press],[1]);g.input.press.clear();
move(7,50);up(7,50);assert(!touches.size&&!g.ritual&&!g.input.press.size);
down(20,50);move(36,50);move(13,15,1);up(40,30,1);
await wait(THROW_DELAY+20);
assert(!touches.size&&!g.input.press.size,'slow drawing never throws');
up(190,50);
assert.equal(g.ritual.keys,'S','outward swipe clipped at rim');
assert.equal(tip.cx,100);assert.equal(tip.cy,50);
tap();assert.equal(g.ritual.keys,'S');assert(!g.input.press.size);
down(50,50);await wait(CANCEL_DELAY+20);up(50,50);
assert(!g.ritual&&!g.input.press.size&&!touches.size,'cancel is not a tap');
down(50,50);move(80,50);pad.onpointercancel(point(80,50));up(80,50);
down(50,50);clearInk();up(50,50);
assert(!g.ritual&&!g.input.press.size&&!classes.size);
for(const [i,art] of arts.entries()){
 const f=gameFor(arts.keys());
 for(const key of art.seq)draw(key);
 const r=f.ritual;
 assert(r.timed&&!r.done&&r.id===i&&!f.input.press.size,art.name);
 r.since=.72/(.72+art.level*.12);
 down(50,50);r.since=0;up(50,50);
 assert(r.done&&r.perfect,'deliberate tap uses the contact beat');
 assert(!f.input.press.size)
}
// Rehearsal and a real cast share the same pad. A slow start to a training
// stroke does not cancel the lesson and the free cast counts only once.
const student=gameFor([]);
const releases=[];
student.onRelease=(id,m)=>releases.push([id,m.lesson]);
assert(student.learn(13));
down(50,72);await wait(CANCEL_DELAY+50);move(50,40);up(50,18);tap();
for(let n=0;n<100;n++)student.step(1/60);
assert(student.known.has(13));
draw('E');tap();
for(let n=0;n<100;n++)student.step(1/60);
assert.deepEqual(releases,[[13,true],[13,false]]);
const training=[];
bindInk(pad,()=>true,key=>{training.push(key);return true});
tap();down(101,15);up(20,20);draw('R');assert.deepEqual(training,['R']);
clearInk();
console.log('Single pad passed taps, hold, cancellation, rim, two fingers, all 34 routes, beat timing and practice')
