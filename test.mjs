import {strict as assert} from 'node:assert';
import {depart} from './docs/road.js';
import {Fight} from './docs/combat.js';
const time=(g,n)=>{for(let k=0;k<n;k++)g.step(1/60)};
let wins=0;
for(let h=0;h<3;h++)for(let v=1;v<5;v++){
 const g=new Fight(h,v,true);
 g.input.x=1;time(g,15);assert(g.p.x>600);
 g.input.x=0;g.cast(2);time(g,15);assert(g.p.inv>0);
 g.cast(4);g.cast(5);g.cast(7);
 assert.equal(g.seals,0);assert(g.p.inv===2);
 time(g,180);assert(g.damage>0);
 g.input.held.add(3);time(g,100);assert.equal(g.p.mp,g.hero.mp);
 for(let i=4;i<=8;i++){
  const t=new Fight(h,v,true);t.p.hp-=65;t.cast(i);
  assert.equal(t.p.mp,t.hero.mp-t.kit[i].cost);
  const mp=t.p.mp;t.cast(i);assert.equal(mp,t.p.mp);
  time(t,180);
  assert(t.damage>0||t.p.shield>0||t.p.regen>0||t.p.aura>0,'skill effect '+t.kit[i].name)
 }
 const inactive=new Fight(h,v,false);time(inactive,3600);assert.equal(inactive.result,'lost');
 const fight=new Fight(h,v,false,undefined,6);
 for(let f=0;f<10800&&!fight.result;f++){
  if(fight.cleared&&!fight.crossing)depart(fight);
  const {p,input}=fight;
  input.x=Math.cos(f*.017);input.y=Math.sin(f*.017);
  if(f%115===0)input.press.add(2);
  if(f%30===0)input.press.add([4,5,7,6,8][Math.floor(f/30)%5]);
  input.held.add(1);fight.step(1/60)
 }
 assert(fight.result);
 if(fight.result==='won'){wins++;assert.equal(fight.kills,9)}
 console.log(g.hero.name,v,fight.result,fight.leg,Math.floor(fight.elapsed)+'s')
}
assert(wins>0);console.log('All combat checks passed.',wins,'wins out of 12 matches with fixed input');
import {arts,signs,meaning} from './docs/leaf.js'
import {poses,transition,HandFlow} from './docs/hands.js';
assert.equal(signs,'QWERASDFZXCV');
assert.equal([...signs].map(meaning).join(' '),'Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi');
assert.equal(new Set([...signs].map(k=>JSON.stringify(poses[k]))).size,12);
for(const k of signs)for(const key of signs){
 assert.deepEqual(transition(k,key,0),poses[k]);
 assert.deepEqual(transition(k,key,1),poses[key]);
 let last=poses[k];
 for(let f=1;f<=60;f++){
  const frame=transition(k,key,f/60);
  assert.equal(frame.length,2);
  for(const [side,hand] of frame.entries()){
   assert.equal(hand.length,6);
   for(const [i,row] of hand.entries()){
    assert.equal(row.length,i?9:8);
    for(const [idx,value] of row.entries()){
     assert(Number.isFinite(value));
     if(idx!==0)assert(Math.abs(value-last[side][i][idx])<9,'discontinuity '+k+' '+key);
    }
   }
  }
  last=frame;
 }
}
for(const rate of [30,60,120]){
 const flow=new HandFlow();
 const keys=signs+'QQ';
 for(const k of keys)flow.push(k);
 let shown='';
 for(let j=0;flow.busy&&j<rate*5;j++){
  flow.tick(1/rate);
  if(flow.landed>shown.length){
   shown+=flow.current;assert.equal(flow.frame,poses[flow.current]);
  }
 }
 assert.equal(shown,keys);
 assert(!flow.busy);
}
const all=()=>new Set(arts.map((_,i)=>i));
const keys=(g,seq)=>{for(const k of seq)g.sign(k)};
function send(g,i,perfect=false){
 const mp=g.p.mp;
 keys(g,arts[i].seq);const r=g.ritual;
 assert(r&&r.timed&&!r.done&&r.id===i,arts[i].name);
 assert.equal(g.p.mp,mp);
 if(perfect)for(let n=0;n<120&&!r.sweet;n++)time(g,1);
 assert(!g.p.perform);g.sign(' ');
 assert(r.done);assert.equal(r.perfect,perfect);
 let shown='';
 for(let n=0;n<180&&g.ritual;n++){
  time(g,1);
  if(r.flow.landed>shown.length)shown+=r.flow.current;
  if(r.flow.busy)assert(g.ritual&&g.p.mp===mp)
 }
 assert(!g.ritual);assert.equal(g.p.perform?.i,i);
 if(!perfect&&i!==11)assert.equal(shown,arts[i].seq);
 assert(Math.abs(g.recovery[i]-(r.lesson?0:arts[i].cd*(perfect?.8:1)))<.04);
 assert(r.lesson?g.p.mp===mp:g.p.mp<mp);
}
for(let h=0;h<3;h++){
 const lesson=new Fight(h,0,true);
 assert(!lesson.learn(12));
 keys(lesson,'SFZVDE ');assert(!lesson.ritual&&!lesson.p.perform);
 assert(lesson.learn(0));lesson.sign('Q');time(lesson,50);assert(!lesson.ritual&&!lesson.known.size);
 for(let i=0;i<arts.length;i++){
  assert(lesson.learn(i));send(lesson,i);assert(lesson.known.has(i));time(lesson,220);
  const g=new Fight(h,0,true);g.known=all();
  send(g,i,h===1);
  time(g,7);assert(!g.shots.length&&!g.damage);
  if(i===4){
   time(g,20);assert(!g.shots.length);time(g,12);
   assert.equal(g.shots[0].kind,'sun');assert(g.shots[0].lift>0);
   const size=g.shots[0].r;time(g,11);assert(g.shots[0].r>size)
  }
  time(g,146);
  if(i===0)assert(g.clone?.fake&&g.damage===0);
  if(i===1)assert(!g.p.substitute&&g.p.x!==570);
  if(i===3)assert(g.tether);
  if(i===8)assert(g.p.shield===60);
  if(i===13)assert(Math.abs(g.p.x-570)>90&&g.damage===0);
  if(i===14)assert(g.p.regen>0);
  if(i===15)assert(g.rampart?.life>0);
  if(![0,1,3,8,13,14,15,22,25,32].includes(i))assert(g.damage>0,'damage '+arts[i].name);
  assert(!g.p.perform&&!g.ritual);
  const live=new Fight(h,0,false);live.known=all();assert(!live.learn(i));send(live,i);
  time(live,115);assert(!live.p.perform&&live.p.hp>0);
 }
}
console.log('34 lessons, casts, perfect timing and combat across 3 characters passed');
const g=new Fight(0,0,true);g.known=all();
g.sign('Q');assert(g.ritual.timed);assert.deepEqual(g.ritual.options,[3,20,5,11]);
g.sign('E');assert(!g.ritual.timed);assert.deepEqual(g.ritual.options,[5]);
g.cancel();keys(g,'FD');assert.deepEqual(g.ritual.options,[9,6]);g.cancel();
keys(g,'S');assert.deepEqual(g.ritual.options,[17,4]);g.sign(' ');assert(!g.ritual&&!g.p.perform);
keys(g,'SV');const failed=g.ritual;assert(failed.error);time(g,60);
assert.equal(failed.flow.current,'V');assert(!g.ritual&&!g.shots.length&&g.p.mp===g.hero.mp);
keys(g,'SFZVDE');time(g,100);assert(g.ritual.timed&&!g.p.perform&&!g.damage);
time(g,155);assert(!g.ritual&&!g.damage);
send(g,4);time(g,77);keys(g,'SFZVDE ');assert(!g.p.perform&&!g.ritual);
send(g,0);time(g,50);assert(g.clone);
g.p.mp=0;keys(g,'Q ');assert(!g.ritual&&!g.p.perform);
const interrupted=new Fight(0,0,false);interrupted.known.add(4);
interrupted.sign('S');interrupted.hurt(20);
assert(!interrupted.ritual&&interrupted.p.mp===interrupted.hero.mp);
time(interrupted,31);
interrupted.p.shield=50;interrupted.p.guard=5;
interrupted.sign('S');interrupted.hurt(12);assert(interrupted.ritual?.pos===1);
const basic=new Fight(0,0,true);
basic.cast(1);time(basic,48);assert.equal(basic.damage,13);
basic.p.x=330;basic.p.y=320;basic.cast(0);assert.equal(basic.damage,13);time(basic,4);assert(basic.damage>13);
console.log('12 seals, 144 transitions, burst, prefix branching, timeout, cooldown, interruption, basic attack and chakra checks passed');
for(const side of [1,-1]){
 const near=new Fight(0,0,true);near.known.add(4);
 near.enemies=[near.enemies[0]];
 Object.assign(near.enemies[0],{x:near.p.x+side*29,y:near.p.y});
 send(near,4);
 time(near,48);assert(near.shots[0].r>65);assert.equal(near.damage,0);
 time(near,10);assert.equal(near.damage,63);assert(near.fx.some(f=>f.kind==='detonate'))
}
console.log('Close-range fireball holds, grows, and detonates on both sides');
