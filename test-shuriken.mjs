import assert from 'node:assert/strict';
import {Fight} from './docs/combat.js';
import {configure,tower} from './docs/dojo.js';
import {consume} from './docs/road.js';
import {tableau} from './docs/stance.js';
import {releaseTime,throwDuration,throwPose,spinAngle,flightPoint} from './docs/shuriken.js';

const frames=(g,n)=>{for(let i=0;i<n;i++)g.step(1/60)};
function lane(h=0,side=1,distance=470,dy=0){
 const g=new Fight(h,0,true);
 g.enemies.length=1;
 Object.assign(g.p,{x:630,y:394});
 Object.assign(g.enemies[0],{x:630+side*distance,y:394+dy});
 return g
}

for(const h of [0,1,2]){
 for(const fps of [30,60,90,120]){
  const keys=new Set();
  for(let i=0;i/fps<throwDuration;i++)keys.add(throwPose(h,i/fps,0).key);
  assert.deepEqual([...keys],[0,1,2,3,4,5,-1])
 }
 for(const side of [-1,1])for(const dy of [0,70,-70]){
  const g=lane(h,side,470,dy),sounds=[];
  g.sound=name=>sounds.push(name);
  if(dy)g.input.y=.5;
  g.cast(1);
  frames(g,14);
  assert.equal(g.damage,0);
  assert.equal(g.shots.length,0);
  assert.deepEqual(sounds,['drawStar']);
  frames(g,1);
  assert.deepEqual(sounds,['drawStar','throw']);
  assert.equal(g.shots.length,1);
  const s=g.shots[0],hand=throwPose(h,releaseTime,s.a);
  assert.equal(hand.key,4);
  assert.equal(s.spinSide,side);
  assert.equal(s.dmg,13);
  assert.equal(s.speed,680);
  const start=flightPoint(s,0);
  assert.deepEqual(s.wake,[start]);
  assert(Math.abs(start.x-g.p.x-side*hand.x)<1e-6);
  assert(Math.abs(start.y-g.p.y-hand.y)<1e-6);
  frames(g,16);
  assert.equal(s.wake.length,13);
  assert((s.wake.at(-1).x-s.wake[0].x)*side>0);
  assert((spinAngle(.1,side)-spinAngle(0,side))*side>0);
  frames(g,50);
  assert.equal(g.damage,13);
  assert.equal(g.shots.length,0)
 }
}
{
 const g=lane(0,1,27);
 g.cast(1);frames(g,14);
 assert.equal(g.damage,0);
 frames(g,1);
 assert.equal(g.damage,13);
 assert.equal(g.shots.length,0)
}
{
 const g=lane();
 g.input.held.add(1);frames(g,90);g.input.held.clear();frames(g,80);
 assert.equal(g.damage,39)
}
for(const interrupt of ['fall','seal','lost target']){
 const g=lane();
 g.cast(1);frames(g,12);
 assert.equal(tableau(g).p.motion,null);
 if(interrupt==='fall')g.hurt(35,false,Math.PI,true);
 if(interrupt==='seal'){g.known.add(4);g.sign('S');assert(g.ritual)}
 if(interrupt==='lost target')g.enemies[0].hp=0;
 frames(g,24);
 assert.equal(g.shots.length,0);
 assert.equal(g.damage,0)
}
for(const cancel of [true,false]){
 const g=new Fight(0,0,false),bag=[0,0,1,0];
 let saved=0;g.onSupply=()=>saved++;
 assert(consume(g,bag,2));
 frames(g,14);
 assert.equal(bag[2],1);
 assert(!consume(g,bag,2));
 if(cancel)g.hurt(35,false,Math.PI,true);
 frames(g,1);
 assert.equal(bag[2],cancel?1:0);
 assert.equal(saved,cancel?0:1);
 if(cancel)assert.equal(g.shots.length,0);
 else assert(g.shots[0].explosive)
}
{
 // A guided turn across vertical preserves the angular momentum.
 const g=lane(),target={x:200,y:470,hp:1};
 g.shoot(g.p,Math.PI/2-.1,714,90,'star',{explosive:true,seek:target});
 frames(g,6);
 const s=g.shots[0];
 assert(s.a>Math.PI/2);
 assert.equal(s.spinSide,1);
 assert(s.wake[0].x>s.wake.at(-1).x)
}
{
 const g=lane();
 g.clone={x:520,y:397,life:3,cd:0,face:1};
 g.squad.push({...g.clone,x:525,copy:true});
 frames(g,15);assert.equal(g.shots.length,0);
 frames(g,1);
 assert.deepEqual(g.shots.map(s=>s.dmg),[9,12]);
 assert(g.shots.every(s=>s.hand&&s.wake.length===1))
}
{
 const g=new Fight(0,0,true);
 configure(g,'lab',tower[7],12,new Set([4]));
 const e=g.enemies[0];
 Object.assign(e,{spellCD:5,cd:0,x:g.p.x+382});
 frames(g,1);assert(e.plan.throwing);
 frames(g,30);assert.equal(g.shots.length,0);
 frames(g,5);assert.equal(g.shots.length,1);
 assert(g.shots[0].enemy&&g.shots[0].hand)
}
console.log('Shuriken OK | 3 ninja, mirrored grips, strafing, contact, hold, cancels, supply, clones and rival');
