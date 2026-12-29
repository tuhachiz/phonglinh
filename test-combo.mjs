import assert from 'node:assert/strict';
import {Fight} from './docs/combat.js';
import {blows,comboPose} from './docs/motion.js';
import {configure,tower,still} from './docs/dojo.js';
const frames=(g,n)=>{for(let k=0;k<n;k++)g.step(1/60)};
const tap=g=>{g.input.press.add(0);frames(g,1)};
function pair(h=0,side=1,foe=tower[7]){
 const g=new Fight(h,0,true);
 configure(g,'lab',foe,12,new Set([4]));still(g);
 Object.assign(g.p,{x:600,y:397});
 Object.assign(g.enemies[0],{x:600+side*78,y:397});
 return g
}
for(const h of [0,1,2])for(const side of [1,-1]){
 const g=pair(h,side),e=g.enemies[0],sounds=[];
 g.sound=(s,d)=>sounds.push([s,d]);
 g.p.mp=0;
 for(const [i,{contact,end,power}] of blows.entries()){
  const before=g.damage;
  tap(g);
  assert.equal(g.p.motion.combo,i);
  assert.equal(g.p.motion.dir,side);
  frames(g,contact-1);
  assert.equal(g.damage,before);
  assert(!e.knock);
  frames(g,1);
  assert.equal(g.damage,before+Math.round(power*g.hero.power));
  assert.equal(!!e.knock,i===2);
  assert.equal(g.fx.find(f=>f.kind==='spark').combo,i);
  const pose=comboPose(i,g.elapsed-g.p.motion.at);
  assert.equal(pose.key,[2,2,7][i]);
  assert.equal(pose.lift>.95,i===2);
  frames(g,end-contact-1);
  assert.equal(g.damage,before+Math.round(power*g.hero.power))
 }
 assert(g.p.mp>=15);
 assert.deepEqual(sounds.filter(([s])=>s==='melee').map(a=>a[1]),[0,1,2]);
 assert.equal(sounds.filter(([s])=>s==='launch').length,1);
 frames(g,62);assert(!e.knock);assert((e.x-600)*side>260)
}
for(const hz of [30,60,90,120]){
 for(const [combo,move] of blows.entries()){
  const seen=new Set();
  for(let i=0;i<hz*move.end/60;i++){
   const pose=comboPose(combo,i/hz);
   seen.add(pose.key);assert(Object.values(pose).every(Number.isFinite))
  }
  for(const key of [[1,2,0],[0,1,2,3,4],[5,6,7,8,9]][combo])assert(seen.has(key))
 }
}
// Three quick taps must be enough, without authorizing a fourth strike.
for(const count of [1,2,3]){
 const g=pair();const hits=[];
 g.sound=s=>{if(s==='impact')hits.push(g.p.combo)};
 for(let i=0;i<count;i++){tap(g);frames(g,4)}
 frames(g,110);
 assert.deepEqual(hits,[0,1,2].slice(0,count))
}
const reset=pair();tap(reset);frames(reset,55);tap(reset);
assert.equal(reset.p.combo,0);
const evade=pair();tap(evade);evade.enemies[0].x+=190;frames(evade,21);
assert.equal(evade.damage,0);
for(const action of ['knock','seal','throw']){
 const g=pair();tap(g);tap(g);tap(g);
 if(action==='knock')g.hurt(30,false,Math.PI,true);
 if(action==='seal')g.sign('S');
 if(action==='throw')g.cast(1);
 assert(!g.p.buffered&&!g.p.chain);
 frames(g,100);
 assert.equal(g.damage,action==='throw'?13:0)
}
// All ninja opponents can telegraph a melee attack, even the ranged one.
// No extra attacks or damage are added while the follow-through plays.
for(const foe of [tower[4],tower[7],tower[9]]){
 const g=pair(0,1,foe),e=g.enemies[0];
 still(g);e.spellCD=30;
 for(let i=0;i<3;i++){
  e.cd=0;e.x=g.p.x+72;e.y=g.p.y;frames(g,1);
  assert.equal(e.plan.combo,i);
  frames(g,34);assert.equal(e.attack.combo,i);
  assert.equal(!!g.p.knock,i===2);
  frames(g,29)
 }
}
console.log('Three strikes, early taps, exact contact, whiffs, interrupts, both directions, four frame rates and three ninja rivals passed')
