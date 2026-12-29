import assert from 'node:assert/strict';
import {Fight} from './docs/combat.js';
import {arts,chapters,missing} from './docs/leaf.js';
import {blockAdvance} from './docs/advanced.js';
import {roster,square} from './docs/village.js';

const ids=chapters.flatMap(([,ids])=>ids);
assert.deepEqual([...ids].sort((a,b)=>a-b),[...arts.keys()]);
const known=new Set();
for(const i of ids){
 assert.deepEqual(missing(i,known),[],arts[i].name);
 known.add(i)
}
assert.match(square(1,known),/Bậc thầy/);
assert.match(roster(1,[[],[0,1],[]]),/2 \/ 34 thuật/);


const advance=(game,n)=>{for(let i=0;i<n;i++)game.step(1/60)};
function perform(id,x=810){
 const g=new Fight(0,0,true);
 g.touch=true;g.known=known;
 const t=g.enemies[0];g.enemies=[t];
 t.x=x;t.y=g.p.y;
 if(id===14)g.p.hp-=67;
 for(const key of arts[id].seq+' ')g.sign(key);
 for(let i=0;i<230&&!g.p.perform?.launched;i++)g.step(1/60);
 assert.equal(g.p.perform?.i,id);
 return g
}
const blink=perform(13);
advance(blink,15);
assert(blink.p.x>810&&blink.p.inv>0);
const healing=perform(14);
advance(healing,192);assert.equal(healing.p.hp,healing.hero.hp-22);
const defense=perform(15),wall=defense.rampart;
defense.shoot(defense.enemies[0],Math.PI,320,12,'star',{enemy:true});
advance(defense,37);assert(!defense.shots.length);assert.equal(defense.p.hp,defense.hero.hp);
const npc={x:wall.x+15,prevX:wall.x+32,y:wall.y,prevY:wall.y,type:0};
blockAdvance(defense,npc);assert(npc.x>=wall.x+30);
advance(defense,300);assert(!defense.rampart);
const ash=perform(17);advance(ash,42);assert.equal(ash.damage,0);
advance(ash,22);assert(ash.damage>=89);
const wind=perform(21);advance(wind,110);assert(wind.damage>200);
const turn=perform(22);
turn.shoot(turn.enemies[0],Math.PI,455,12,'star',{enemy:true});
advance(turn,17);assert(!turn.shots[0].enemy);
advance(turn,30);assert(turn.damage>=32);
const lightning=perform(25,690);assert(lightning.damage>0&&lightning.enemies[0].stun>0);
const mass=perform(26);assert.equal(mass.squad.length,4);
advance(mass,440);assert.equal(mass.squad.length,0);
const warp=perform(27);warp.enemies[0].x+=235;
advance(warp,15);assert.equal(warp.p.x,570);
advance(warp,17);assert.equal(warp.p.x,856);assert.equal(warp.damage,0);
console.log('Nine chapters, prerequisites, progression, healing, barriers, counters, delayed hits, summons and teleport mark passed');
