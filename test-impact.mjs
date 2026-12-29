import assert from 'node:assert/strict';
import {Fight} from './docs/combat.js';
import {configure,targets,tower,still} from './docs/dojo.js';
import {fallPose,tableau,advanceTableau} from './docs/stance.js';
import {consume} from './docs/road.js';
const frames=(g,n)=>{for(let i=0;i<n;i++)g.step(1/60)};
const setup=(foe=tower[7],mode='lab',sound)=>{
 const g=new Fight(0,0,true,sound);
 configure(g,mode,foe,12,new Set([4]));
 if(g.lab)still(g);
 return g
};
// Confirm three taps, including the gap between strikes and the combo reset.
const combo=setup(),enemy=combo.enemies[0];
enemy.x=combo.p.x+73;
for(let i=0;i<2;i++){
 const x=enemy.x;
 combo.cast(0);frames(combo,20);
 assert(!enemy.knock&&enemy.x>x&&enemy.x-x<20)
}
const begin=enemy.x;
combo.cast(0);frames(combo,9);
assert(!enemy.knock);frames(combo,1);
assert(enemy.knock);
frames(combo,12);
assert(enemy.x>begin+45);
const pose=fallPose(enemy.knock,combo.elapsed);
assert.equal(pose.key,'air');assert(pose.lift>40);
frames(combo,23);assert.equal(fallPose(enemy.knock,combo.elapsed).key,'down');
frames(combo,37);
assert(!enemy.knock&&enemy.x>begin+145&&enemy.hp===enemy.max&&!combo.result);
const missed=setup();missed.enemies[0].x=450;
for(let i=0;i<3;i++){missed.cast(0);frames(missed,58)}
assert(!missed.enemies[0].knock);

// Test in-game distance, facing, reaction ordering, and interruption.
for(const a of [0,Math.PI,Math.PI/2,-Math.PI/2]){
 const sounds=[];
 const g=setup(tower[7],'solo',name=>sounds.push(name));
 const p=g.p;p.x=620;p.y=397;g.enemies[0].stun=9;
 const point=[p.x,p.y];
 g.hurt(11,false,a,false);
 assert(!p.knock);
 assert(Math.hypot(p.x-point[0],p.y-point[1])<20);
 frames(g,36);g.sign('S');assert(g.ritual);
 const hp=p.hp;
 g.hurt(31,false,a,true);
 assert(p.knock&&!g.ritual&&p.hp===hp-31);
 const start=p.knock.flight.start;g.hurt(55);
 assert.equal(p.knock.flight.start,start);
 const phases=new Set();
 for(let j=0;j<68;j++){
  const v=fallPose(p.knock,g.elapsed);
  phases.add(v.key);
  assert(v.lift>=0);assert(Number.isFinite(v.lean));
  if(j===12)assert(fallPose(p.knock,g.elapsed,true).lift<v.lift);
  g.sign('S');g.cast(1);g.input.x=1;
  frames(g,1);
  assert(!p.moving&&!g.ritual&&!g.shots.length)
 }
 assert.deepEqual([...phases],['hit','air','dive','brace','down','push','knee','rise','up','idle']);
 assert.equal(sounds.filter(k=>k==='land').length,1);
 assert.equal(sounds.filter(k=>k==='launch').length,1);
 g.input.x=0;frames(g,2);assert(!p.knock);
 const range=(p.x-point[0])*Math.cos(a)+(p.y-point[1])*Math.sin(a);
 assert(range>148&&range<240);
 g.cast(1);assert.equal(g.shots.length,0);assert.equal(g.p.motion.i,1);
 g.hurt(36);assert.equal(p.hp,hp-31);
 frames(g,18);assert(g.p.motion.released);g.hurt(29,false,0,true);
 assert(!p.knock&&p.hp<hp-31);
 frames(g,76);g.hurt(27,false,0,true);assert(p.knock)
}

const shield=setup(tower[0],'solo'),p=shield.p;
p.guard=5;p.shield=50;
shield.sign('S');shield.hurt(30,false,0,true);
assert(!p.knock&&shield.ritual&&!p.impact&&p.shield===20&&p.hp===shield.hero.hp);
const lab=setup();lab.hurt(35,false,Math.PI,true);
assert(lab.p.knock);frames(lab,80);assert.equal(lab.p.hp,lab.hero.hp);assert(!lab.p.knock);
const training=new Fight(0,0,true);
training.hit(training.enemies[0],200,{push:155});
assert(!training.enemies[0].knock);
const trapped=setup();
trapped.hit(trapped.enemies[0],81,{stun:3});
assert(!trapped.enemies[0].knock);
const bag=[0,0,1,0],road=new Fight(0,0,false);
road.hurt(32);
assert(!consume(road,bag,2));assert.equal(bag[2],1);
frames(road,75);assert(consume(road,bag,2));frames(road,75);
assert(road.kills>0);

// Interrupted AI cannot dodge or release a spell during flight. A second
// heavy blow may finish a downed target but cannot queue an extra stand.
const duel=setup(tower[12],'tower'),boss=duel.enemies[0];
boss.x=607;boss.plan={art:5};boss.wind=.3;
duel.match.ai.dash={};duel.hit(boss,70,{dir:0});
assert(boss.knock&&!boss.plan&&!duel.match.ai.dash);
frames(duel,33);assert(!boss.attack&&!duel.shots.length);
assert(boss.x>670&&boss.x<755);
const previous=boss.knock;duel.hit(boss,50,{dir:Math.PI});assert.equal(boss.knock,previous);
duel.hit(boss,999);frames(duel,1);
assert.equal(duel.kills,1);assert.equal(duel.result,'won');
const end=tableau(duel);
while(!advanceTableau(end,1/60))assert.equal(fallPose(end.falls[0],end.elapsed).key,'down');
for(const foe of targets){
 const g=setup(foe),e=g.enemies[0];e.x=1192;e.y=576;
 g.hit(e,87,{dir:.61});
 for(let j=0;j<75;j++){
  frames(g,1);
  assert(e.x<=1198&&e.y<=580);
  if(e.knock)assert(!e.moving)
 }
 assert(!e.knock&&!g.result)
}
// A fatal hit while airborne must not flip or restart the original arc.
for(const foe of tower){
 const g=setup(foe,'solo'),e=g.enemies[0];
 g.hit(e,49,{dir:0});frames(g,10);
 const start=fallPose(e.knock,g.elapsed);
 assert(start.key==='air'&&start.lift>18);
 g.hit(e,999,{dir:Math.PI});frames(g,1);
 const board=tableau(g);
 assert.equal(board.result,'won');
 const after=fallPose(board.falls[0],board.elapsed);
 assert(after.key==='air'&&after.x>=start.x);
 while(!advanceTableau(board,1/60)){
  const current=fallPose(board.falls[0],board.elapsed);
  if(current.t>.46)assert.equal(current.key,'down')
 }
}
const loss=setup(tower[0],'solo');loss.p.x=85;
loss.hurt(999,false,Math.PI,true);frames(loss,1);
assert.equal(loss.result,'lost');assert.equal(loss.falls.length,1);
assert.equal(fallPose(loss.falls[0],loss.elapsed+.93).key,'down');
assert(fallPose(loss.falls[0],loss.elapsed+.8).x>=82);
console.log('Light and heavy hits, combo timing, four directions, contacts, shields, input gates, recovery, all 17 edge cases and no revival after lethal blows passed');
