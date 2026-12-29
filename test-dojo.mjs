import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {Fight} from './docs/combat.js';
import {arts} from './docs/leaf.js';
import {starter} from './docs/road.js';
import {tower,targets,rivals,configure,allowed,rehearse,advanceTower,loadTowers,still} from './docs/dojo.js';
import {dojoMenu,duelEnd} from './docs/dojo-view.js';
import {manual} from './docs/manual.js';

let depth=0;
const ctx=new Proxy({globalAlpha:1,save(){depth++},restore(){assert(depth-->0)},
 createRadialGradient(){return {addColorStop(){}}}}, {get(o,k){
  if(k in o)return o[k];
  return (...args)=>{
   if(k==='drawImage')assert(args[0]);
   for(const n of args)if(typeof n==='number')assert(Number.isFinite(n),'Bad coordinate '+String(k))
  }
 }});
const el=()=>({parentElement:{style:{}},dataset:{},style:{},getContext:()=>ctx,removeAttribute(){}});
globalThis.document={querySelector:el,createElement:el,getElementById:()=>null};
globalThis.Image=class{
 set src(path){assert.ok(existsSync('docs/'+path),path);this.name=path}
 get src(){return this.name}async decode(){}
};
const {prepare,prepareMatch,prepareBeasts,paint}=await import('./docs/render.js');
await prepare(0,0,true);await prepareBeasts();
const known=new Set(starter);
const make=(mode,foe,progress=0)=>{
 const g=new Fight(0,0,true);g.touch=true;
 configure(g,mode,foe,progress,known);return g
};
const frame=(g,n)=>{for(let i=0;i<n;i++)g.step(1/60)};
assert.equal(targets.length,17);assert.equal(rivals.length,13);
assert.deepEqual(loadTowers([5,-1,'a']),[5,0,0]);
assert.equal(new Set(tower).size,13);
assert.ok(rivals.every(o=>tower.includes(o)));
assert.throws(()=>make('tower',tower[1]));
for(const o of tower.slice(1)){
 assert(!allowed('tower',o,0));
 assert.match(dojoMenu('tower',o,0,'Ren'),/Chọn Solo/);
 for(const mode of ['lab','solo']){
  assert.ok(allowed(mode,o,0));
  assert.ok(dojoMenu(mode,o,0,'Ren').includes('data-act="pick-'+o.id+'" aria-pressed="true"'))
 }
}
assert(!allowed('solo',targets[0],8));
for(const [i,art] of arts.entries()){
 const g=make('lab',targets[2]);still(g);
 assert.equal(g.known.size,34);
 assert.ok(!g.route);
 const book=manual(g.known,i,'Ren','lab',g.books);
 assert.match(book,/Thử ngay/);assert.doesNotMatch(book,/Sách ở màn/);
 const cast=[];
 g.onRelease=id=>cast.push(id);
 g.onLearn=()=>assert.fail('lesson escaped lab');
 assert(rehearse(g,i));frame(g,245);
 assert.deepEqual(cast,[i],art.name);
 if(i>=30)assert.equal(g.spirit.species,i-30);
 assert.equal(g.p.mp,g.hero.mp);assert.equal(g.recovery[i],0);
 assert(rehearse(g,i,false));for(const k of art.seq+' ')g.sign(k);frame(g,205);
 assert.deepEqual(cast,[i,i],art.name);
 g.hit(g.enemies[0],1e9);g.hurt(1e9);frame(g,90);
 assert(!g.result);assert.equal(g.enemies.length,1);assert.equal(g.p.hp,g.hero.hp)
}
assert.deepEqual([...known],starter);
console.log('All 34 auto and 34 drawn casts verified in test mode, including four summons, HP, mana, reuse and isolation');

let cleared=0;
for(const [i,foe] of tower.entries()){
 const g=make('tower',foe,cleared);
 assert.equal(g.enemies.length,1);
 assert(!g.practice&&!g.route&&!g.lab&&!rehearse(g,4));
 assert.equal(g.known.size,starter.length);
 assert.match(dojoMenu('tower',foe,i,'Ren'),/duel-start/);
 const e=g.enemies[0];
 g.hit(e,e.hp);frame(g,2);
 assert.equal(g.result,'won');
 cleared=advanceTower(cleared,g);
 assert.equal(cleared,i+1);
 assert.equal(advanceTower(cleared,g),cleared);
 assert.match(duelEnd(g),i===tower.length-1?/Phá đảo/:/Lên tầng/);
 const solo=make('solo',foe);
 solo.hit(solo.enemies[0],1e4);frame(solo,3);
 assert.equal(advanceTower(i,solo),i);
 const loss=make('tower',foe,i);loss.hurt(1e4);frame(loss,3);
 assert.equal(loss.result,'lost');assert.equal(advanceTower(i,loss),i)
}
assert.equal(cleared,tower.length);
const castByAI=new Set();
for(const foe of targets){
 const g=make('lab',foe);await prepareMatch(g);
 const e=g.enemies[0];
 const used=new Set();
 for(let tick=0;tick<1600;tick++){
  g.step(1/60);
  if(e.attack?.art!=null){used.add(e.attack.art);castByAI.add(e.attack.art)}
  if(tick%30===0){paint(g,.01,false);assert.equal(depth,0)}
  if(tick>=165&&used.size===foe.spells.length)break
 }
 assert.deepEqual(used,new Set(foe.spells),foe.name+' techniques');
 assert.ok(g.p.hp>0&&!g.result&&e.mp>=0);
 still(g);const point=[e.x,e.y,e.casts];frame(g,140);
 assert.deepEqual([e.x,e.y,e.casts],point)
}
console.log('All 17 opponents rendered, '+castByAI.size+' AI jutsu, 13 floor gates, clear, defeat, repeat and free solo passed');
for(const foe of rivals){
 const g=make('solo',foe);frame(g,60*65);
 assert.equal(g.result,'lost',foe.name+' can defeat idle player');
}
const interrupt=make('solo',tower[0]),enemy=interrupt.enemies[0];
while(!enemy.plan&&interrupt.elapsed<4)interrupt.step(1/60);
assert.ok(enemy.plan?.art!=null);
interrupt.hit(enemy,1,{stun:1.3});frame(interrupt,70);
assert(!enemy.plan&&!enemy.attack&&!interrupt.shots.length);
console.log('AI can defeat an idle player in all duels and stun interrupts a cast')

// Tower AI regressions. Use a fixed combat stream so these checks don't
// depend on the number of random particles created by the renderer.
function climb(i,roll=.14){
 const g=make('tower',tower[i],i),ai=g.match.ai;
 ai.random=()=>roll;ai.side=1;ai.callAt=6-i*.29;
 return g
}
for(const mode of ['solo','lab']){
 const g=make(mode,tower.at(-1));assert.equal(g.match.ai,undefined);
 frame(g,540);assert(!g.rivalSpirit);
 assert.doesNotMatch(dojoMenu(mode,tower.at(-1),0,'Ren'),/towerTactics/)
}
const dodgeTest=(i,roll,y=395)=>{
 const g=climb(i,roll),e=g.enemies[0];e.x=704;e.y=y;g.p.y=y;
 g.shoot(g.p,0,680,13,'star',{r:11});
 frame(g,4);assert.equal(g.match.ai.dodges,0);
 frame(g,29);return g
};
const low=dodgeTest(0,.5),high=dodgeTest(12,.5,205);
assert.equal(low.match.ai.dodges,0);assert.equal(low.damage,13);
assert.equal(high.match.ai.dodges,1);assert.equal(high.damage,0);
assert(high.enemies[0].y>320,'dash away from arena edge');
const bait=climb(12);bait.shoot(bait.p,Math.PI,680,13,'star');frame(bait,35);
assert.equal(bait.match.ai.dodges,0,'ignore departing projectile');
const hazard=climb(12),guard=hazard.enemies[0];hazard.effect('ash',guard,'#ffffff',148,.94);
frame(hazard,34);assert(hazard.match.ai.dash);
hazard.hit(guard,5,{stun:2});frame(hazard,2);
assert(!hazard.match.ai.dash&&!guard.plan&&guard.hp===guard.max-5);
const interrupted=climb(12),chief=interrupted.enemies[0];
chief.spellCD=0;interrupted.match.ai.callAt=0;
frame(interrupted,1);assert(chief.plan.art>=30);
interrupted.hit(chief,5,{stun:4});frame(interrupted,92);
assert(!interrupted.rivalSpirit&&!chief.plan&&!interrupted.match.ai.summons);
const linked=climb(11),caster=linked.enemies[0];
for(let t=0;t<280&&!linked.match.ai.follow;t++)frame(linked,1);
assert(linked.match.ai.follow);
linked.tether={enemy:caster,life:1};frame(linked,4);
assert(!caster.plan&&!linked.match.ai.follow);
console.log('Reaction delay, direction, edge escape, stun, tether and mode isolation passed');

// Exercise all four contracts with and without a friendly companion.
for(const [rank,pet] of [[4,1],[5,3],[6,0],[7,2]]){
 const g=climb(rank),e=g.enemies[0],ai=g.match.ai;
 await prepareMatch(g);
 ai.callAt=0;e.spellCD=0;e.hp-=70;e.x=611;
 const hp=e.hp;
 frame(g,1);assert.equal(e.plan.art,30+pet);assert.equal(e.plan.mode,4);
 assert.equal(e.mp,ai.maxMP-arts[30+pet].cost);
 paint(g,.01,false);assert.equal(depth,0);
 frame(g,71);
 assert.equal(g.rivalSpirit?.species,pet);assert.equal(ai.summons,1);
 const rival=g.rivalSpirit;
 // Isolate damage / healing from the owner's attacks.
 e.stun=12;
 g.spirit={x:389,y:385,species:2,age:0,life:10,face:1,c:'#98ffda',trigger:20,turn:0,attack:0};
 const ally=g.spirit;
 for(let n=0;n<165;n++){
  frame(g,1);
  if(n%9===0){paint(g,.008,n%2===0);assert.equal(depth,0)}
 }
 assert.strictEqual(g.spirit,ally);assert.strictEqual(g.rivalSpirit,rival);
 if(pet===2){assert(e.hp>hp&&e.hp<=e.max);assert.equal(g.p.hp,g.hero.hp)}
 else assert(g.p.hp<g.hero.hp);
 frame(g,330);assert(!g.rivalSpirit);assert.strictEqual(g.spirit,ally)
}
for(const [health,d,target] of [[.27,300,32],[1,195,30],[1,600,31],[1,350,33]]){
 const g=climb(12),e=g.enemies[0];g.match.ai.callAt=0;
 e.x=g.p.x+d;e.spellCD=0;e.hp=e.max*health;
 frame(g,1);assert.equal(e.plan.art,target)
}
console.log('Four hostile contracts rendered alongside allies, real damage/healing, expiration and final boss selection passed');

const depths=[],pets=new Set();
let wins=0,attempts=0;
for(const [rank,foe] of tower.entries()){
 let longest=0;
 await prepareMatch(climb(rank));
 for(const style of ['idle','hold','circle','retreat']){
  attempts++;
  const g=climb(rank),ai=g.match.ai,e=g.enemies[0];
  const last=new Map();
  if(style==='hold'||style==='retreat')g.input.held.add(1);
  if(rank){
   const prev=climb(rank-1).match.ai;
   assert(ai.reaction<prev.reaction&&ai.dodgeChance>prev.dodgeChance&&ai.dodgeCD<prev.dodgeCD)
  }
  let plan=null;
  for(let t=0;t<60*48&&!g.result;t++){
   if(style==='circle'||style==='retreat'){
    g.input.y=Math.cos(g.elapsed*1.7);g.input.x=Math.sin(g.elapsed*1.7)
   }
   frame(g,1);
   assert(e.x>=82&&e.x<=1198&&e.y>=204&&e.y<=580);
   assert(e.mp>=0&&e.mp<=ai.maxMP&&Number.isFinite(ai.vx)&&Number.isFinite(ai.vy));
   if(e.plan&&e.plan!==plan&&e.plan.art!=null){
    const art=e.plan.art;
    assert(foe.spells.includes(art)||ai.pets.includes(art-30));
    if(last.has(art))assert(g.elapsed-last.get(art)>=arts[art].cd-.001);
    last.set(art,g.elapsed)
   }
   plan=e.plan;
   if(e.attack?.chain)longest=Math.max(longest,e.attack.chain);
   if(g.rivalSpirit)pets.add(g.rivalSpirit.species);
   if(style==='hold'&&t%23===0){paint(g,.007,false);assert.equal(depth,0)}
  }
  if(g.result==='won')wins++;
  if(style==='idle')assert.equal(g.result,'lost',foe.name);
  assert(longest<=ai.limit)
 }
 depths.push(longest)
}
assert.deepEqual(depths.slice(0,2),[1,1]);
assert.deepEqual(depths.slice(2,9),Array(7).fill(2));
assert(depths.slice(9).includes(3));assert.equal(depths[12],3);
assert.equal(pets.size,4);
console.log(attempts,'tower fights,',wins,'player wins, longest combos by floor',depths.join(' '));


// A playable route through the top floor using ordinary gestures, no lab
// flags, extra health, forced hits or direct casts. Bait then circle the boss.
for(const firstCall of [.9,2.52]){
 const g=new Fight(2,0,true);
 const recipe=[3,33,4],released=[];
 configure(g,'tower',tower[12],12,new Set([...starter,3,33]));
 g.touch=true;
 const ai=g.match.ai;
 ai.side=1;ai.callAt=firstCall;ai.random=()=>.55;
 g.onRelease=i=>released.push(i);
 let index=0,pos=0,last=0;
 for(let t=0;t<60*54&&!g.result;t++){
  const id=recipe[index];
  if(id!=null&&!g.blocked(id)&&!g.p.perform&&!g.p.rush&&t-last>=17){
   g.sign(arts[id].seq[pos]||' ');last=t;
   if(++pos>arts[id].seq.length){index++;pos=0}
   else if(!g.ritual)pos=0
  }else if(!g.ritual&&!g.p.perform&&!g.p.rush&&(id==null||g.blocked(id))){
   g.input.held.add(1);
   g.input.y=Math.cos(g.elapsed*1.7);g.input.x=Math.sin(g.elapsed*1.7)
  }
  frame(g,1)
 }
 assert.deepEqual(released,recipe);
 assert.equal(g.result,'won');
 assert.equal(advanceTower(12,g),13)
}
console.log('Sora beat both final boss openings with shadow binding, snake, fireball and moving throws')
