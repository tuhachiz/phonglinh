import assert from 'node:assert/strict';
import {Fight} from './docs/combat.js';
import {configure,targets,tower,advanceTower} from './docs/dojo.js';
import {enter,depart,loadRoad,complete} from './docs/road.js';
import {contact,fallDuration,fallRecord,fallPose,idlePose,tableau,advanceTableau} from './docs/stance.js';
import {labBar} from './docs/dojo-view.js';
const dt=1/60;
const trial=(mode,foe,h=0,sound)=>{
 const g=new Fight(h,0,true,sound);configure(g,mode,foe,0,[]);return g
};
for(let h=0;h<3;h++){
 const poses=new Set(),breath=new Set();
 for(let i=0;i<360;i++){
  const t=i*dt,b=idlePose(t,h,.2);
  poses.add(b.frame);breath.add(b.height);
  assert.equal(idlePose(t,h,.2,true).lean>.035,true);
  assert.deepEqual(idlePose(t,h,.2),b)
 }
 assert.equal(poses.size,3);assert(breath.size>50)
}
for(const [i,foe] of targets.entries()){
 const impacts=[];
 const g=trial('lab',foe,i%3,name=>impacts.push(name));
 assert.match(labBar(g),/lab-fall/);
 g.after(.02,()=>assert.fail('combat timer advanced'));
 g.hit(g.enemies[0],250);g.step(dt);impacts.length=0;
 const before=JSON.stringify(g);
 const scene=tableau(g,true);
 assert.equal(scene.falls.length,2);
 const p=scene.falls[0],e=scene.falls[1];
 for(const f of [p,e]){
  const at=t=>fallPose(f,scene.elapsed+t);
  assert.equal(at(.1).key,'hit');assert.equal(at(.28).key,'knee');
  assert.equal(at(.39).key,'brace');assert.equal(at(.53).key,'down');
  assert.equal(at(.75).lift,0);assert.equal(at(1.45).key,'idle');
  assert.equal(at(.8).alpha,1);assert.equal(at(1.3).x,f.x);
  assert(at(.15).lift>0);assert.equal(fallPose(f,scene.elapsed+.15,true).lift,0)
 }
 while(!advanceTableau(scene,dt/2))assert(scene.sceneTime<1.5);
 assert.deepEqual(impacts,['impact']);
 assert.equal(JSON.stringify(g),before)
}
for(const fps of [30,60,90,120]){
 const g=trial('tower',tower[0]);
 const e=g.enemies[0];
 g.hit(e,999,{push:120,dir:0});g.hit(e,999);g.step(dt);
 assert.equal(g.result,'won');assert.equal(g.kills,1);
 assert.equal(g.falls.length,1);assert.equal(advanceTower(0,g),1);
 const f=g.falls[0];
 assert(fallPose(f,f.at+.8).x>f.x);
 const view=tableau(g);
 while(!advanceTableau(view,1/fps))assert(view.sceneTime<1.1);
 assert(view.sceneTime>=1.08&&view.sceneTime<1.12);
 assert.equal(g.elapsed,dt);
 assert.equal(fallPose(f,f.at+fallDuration+.01).alpha,0);
 const defeat=trial('solo',tower[0],2);
 defeat.hurt(999);defeat.step(dt);defeat.step(dt);
 assert.equal(defeat.result,'lost');
 assert.equal(defeat.falls.length,1);
 assert.equal(defeat.falls[0].ninja,2);
 assert.equal(tableau(defeat).p.fallen,true)
}
const g=new Fight(0,0,false);
const target=g.enemies[0];
for(const face of [-1,1]){
 const f=fallRecord(g,{...target,face,x:face===1?82:1198});
 assert(fallPose(f,contact).x>=78&&fallPose(f,contact).x<=1202)
}
g.area(g.p,1800,999);g.step(dt);
assert.equal(g.falls.length,2);assert.equal(g.enemies.length,0);assert.equal(g.cleared,true);
assert(depart(g));
for(let i=0;i<70;i++)g.step(dt);
assert(g.boss);assert.equal(g.falls.length,0);
g.hit(g.enemies[0],999);g.step(dt);
assert.equal(g.result,'won');assert(g.falls[0].heavy);
const profile=loadRoad();assert(complete(profile,g));
const scene=tableau(g);
while(!advanceTableau(scene,dt))assert(scene.sceneTime<1.1);
assert.equal(complete(profile,g),null);assert.equal(profile.cleared,1);
enter(g,0);
assert.equal(g.falls.length,0);
console.log('Three idle loops, 17 fall replays, hit direction, reduced motion, four refresh rates, win/loss, group KOs, stage reset and single reward passed');
