import assert from 'node:assert/strict';
import {arts} from './docs/leaf.js';
import {Fight} from './docs/combat.js';
import {quests,starter,fresh,loadRoad,canEnter,booksFor,complete,depart,consume} from './docs/road.js';
import {journal,backpack,results} from './docs/journal.js';
import {manual} from './docs/manual.js';

const frames=(g,n)=>{for(let f=0;f<n;f++)g.step(1/60)};
const type=(g,i)=>{for(const k of arts[i].seq+' ')g.sign(k)};
assert.deepEqual([...starter,...quests.flatMap(q=>q.books)].sort((a,b)=>a-b),[...arts.keys()]);
const prof=fresh(),school=new Fight(0,0,true);
school.touch=true;
school.known=new Set(starter);school.books=booksFor(prof);
assert(!school.learn(31));
assert(!canEnter(prof,1));
assert(booksFor(prof,[29]).has(29));
assert.match(manual(school.known,31,'Ren','',school.books),/Sách ở màn 1/);
assert.doesNotMatch(manual(school.known,31,'Ren','',school.books),/data-act="study"/);
assert(!consume(school,prof.bag,0));
const failed=new Fight(0,0,false);
frames(failed,60*70);assert.equal(failed.result,'lost');assert(!complete(prof,failed));
assert.equal(prof.cleared,0);
for(const [i,q] of quests.entries()){
 assert(canEnter(prof,i)&&!canEnter(prof,i+1));
 assert.match(journal(prof,i,school.known),new RegExp('launch'+i));
 const g=new Fight(0,0,false,undefined,i);
 let pickups=0;g.onPickup=id=>{prof.bag[id]++;pickups++};
 for(let j=0;j<q.groups.length;j++){
  assert(!g.boss&&!depart(g));assert.equal(g.enemies.length,q.groups[j].length);
  for(const e of g.enemies)g.hit(e,e.hp);
  frames(g,360);
  assert.equal(g.leg,j);assert.equal(g.enemies.length,0);
  assert.equal(pickups,j+1);assert(!g.result);
  if(j===0){g.p.x=1070;g.input.x=1;g.step(1/60);g.input.x=0;assert(g.crossing)}
  else assert(depart(g));
  frames(g,71)
 }
 assert(g.boss&&!depart(g));
 assert.equal(g.enemies[0].hp,q.hp);
 g.hit(g.enemies[0],q.hp);frames(g,1);
 assert.equal(g.result,'won');
 assert.deepEqual(complete(prof,g).books,q.books);
 assert.equal(complete(prof,g),null);
 assert.equal(prof.cleared,i+1);
 assert.deepEqual(loadRoad(JSON.parse(JSON.stringify(prof))),prof);
 assert(!results(g,school.known).includes('undefined'));
 assert.match(backpack(prof,null,school.known,true),/data-act="page/);
 school.books=booksFor(prof);
 for(const id of q.books){
  assert(!school.known.has(id));type(school,id);frames(school,140);
  assert(!school.recovery[id]&&!school.known.has(id),'receiving a book cannot cast '+id);
  assert(school.learn(id),'reachable book '+id);
  type(school,id);frames(school,190);
  assert(school.known.has(id));assert(!school.ritual)
 }
}
assert.equal(school.known.size,34);
const redo=new Fight(0,0,false);
for(const e of redo.enemies)redo.hit(e,e.hp);
frames(redo,2);depart(redo);frames(redo,71);
redo.hit(redo.enemies[0],999);frames(redo,1);
assert.deepEqual(complete(prof,redo).books,[]);
assert.equal(prof.cleared,8);

const game=new Fight(0,0,false),bag=fresh().bag;
assert(!consume(game,bag,0)&&!consume(game,bag,1));
game.p.hp-=70;game.p.mp-=60;
assert(consume(game,bag,0));assert.equal(game.p.hp,game.hero.hp-15);
assert(consume(game,bag,1));assert.equal(game.p.mp,game.hero.mp-10);
game.p.fire=3;assert(consume(game,bag,3));assert(!game.p.fire);
game.hurt(30);assert.equal(game.p.hp,game.hero.hp-15);
Object.assign(game.enemies[1],{x:714,y:424});
assert(consume(game,bag,2));frames(game,60);assert.equal(game.kills,2);
assert(!consume(game,bag,2));assert.deepEqual(bag,[2,1,2,0]);
for(const id of [30,31,32,33]){
 const g=new Fight(2,0,true);g.touch=true;g.known=school.known;g.p.hp-=80;
 type(g,id);frames(g,119);assert.equal(g.spirit?.species,id-30);
 if(id===32)assert.equal(g.p.shield,36);
 frames(g,320);
 if(id===32)assert(g.p.hp>g.hero.hp-40);
 else assert(g.damage>0);
 frames(g,230);assert.equal(g.spirit,null)
}
console.log('Verified 8 quest paths and bosses, one-time books, learning locks, all supplies, replay, saving and 4 summon contracts');
