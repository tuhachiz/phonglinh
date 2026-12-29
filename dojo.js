import {arts} from './leaf.js';
import {quests} from './road.js';
import {heroes} from './data.js';
import {startTower,towerDecision,towerRelease,observe} from './tower-ai.js';

// Stable opponent IDs keep free duels and test selections independent of the
// tower order. Spell numbers are permanent academy IDs, not new bindings.
const ninja=(id,name,hero,type,arena,spells)=>({
 id,name,hero,type,skin:null,arena,bank:hero==null?'rival'+type:'hero'+hero,spells,group:'Ninja'
});
const opponents=[
 ninja('shadow','Ảnh Vệ',null,0,0,[19,5]),
 ninja('mist','Lam Ảnh',null,1,3,[18,16]),
 ninja('ren',heroes[0].name,0,0,1,[4,23,5]),
 ninja('yui',heroes[1].name,1,1,2,[18,10,19]),
 ninja('sora',heroes[2].name,2,0,3,[16,25,21])
];
const bossArts=[[23,9],[19,5],[16,10],[9,23],[5,4,6],[10,18,25],[23,9,4],[10,21,6,25]];
const bosses=quests.map((q,i)=>({
 id:'chief'+i,name:q.boss,bank:q.bank,skin:q.skin,type:2,arena:q.arena,
 pattern:q.pattern,spells:bossArts[i],group:'Boss',quest:i
}));
const mobs=['Quỷ sừng','Quạ tím','Lợn rừng','Sói băng'].map((name,i)=>({
 id:'mob'+i,name,bank:'mob'+i,skin:i,type:i===1?1:0,arena:0,group:'Quái',spells:[]
}));
export const tower=[opponents[0],bosses[0],opponents[1],bosses[1],opponents[2],bosses[2],
 bosses[3],opponents[3],bosses[4],opponents[4],bosses[5],bosses[6],bosses[7]];
export const rivals=[...opponents,...bosses];
export const targets=[...mobs,...rivals];
export const entries=mode=>mode==='lab'?targets:mode==='solo'?rivals:mode==='tower'?tower:[];
export const floorOf=foe=>tower.indexOf(foe);
export const fullBook=()=>new Set(arts.keys());
export const progress=n=>Number.isInteger(n)?Math.max(0,Math.min(n,tower.length)):0;
export function loadTowers(value){
 return heroes.map((_,i)=>progress(value?.[i]))
}
export function allowed(mode,foe,cleared){
 return !!foe&&entries(mode).includes(foe)&&(mode!=='tower'||floorOf(foe)<=progress(cleared))
}
export function advanceTower(cleared,g){
 const n=progress(cleared);
 return g.match?.mode==='tower'&&g.result==='won'&&g.match.rank===n&&!g.enemies.length?
  progress(n+1):n
}
export const duelHP=foe=>112+floorOf(foe)*25+(foe.type===2?38:0);
export function configure(g,mode,foe,cleared,known){
 if(!g.practice||g.route||!allowed(mode,foe,cleared))throw Error('Invalid duel');
 const lab=mode==='lab',rank=Math.max(0,floorOf(foe));
 g.match={mode,foe,rank,slow:false,passive:false};
 if(mode==='tower')g.match.ai=startTower(rank);
 g.practice=lab;g.lab=lab;
 g.known=lab?fullBook():new Set(known);
 g.books=new Set(g.known);
 g.p.x=382;g.p.y=397;g.p.face=1;
 const hp=lab?9999999:duelHP(foe);
 g.enemies=[{bank:foe.bank,skin:foe.skin,ninja:foe.hero,type:foe.type,
  hp,max:hp,x:865,y:398,face:-1,phase:.4,turn:0,stun:0,slow:0,burn:0,flash:0,wind:0,
  mp:g.match.ai?.maxMP??100,spellCD:1.1,casts:0,cd:.82}];
 if(lab){g.reference=4;g.say('Mở Sách để thử 34 thuật',2.8)}
 else g.say((mode==='tower'?'Tầng '+(rank+1):'Solo 1–1')+' · '+foe.name,1.8)
}

// Replay the real seal path on the practice field. It never invokes learn()
// or an unlock callback, and is only available to the test mode.
export function rehearse(g,i,auto=true){
 if(!g.lab||!arts[i]||g.result)return false;
 g.reference=i;
 if(g.ritual)g.cancel();
 if(g.p.knock||g.p.perform||g.p.rush){g.pendingTest={i,auto};return true}
 g.pendingTest=null;
 if(!g.startFlow([i]))return false;
 g.ritual.auto=auto;
 return true
}
export function labStep(g){
 if(g.pendingTest&&!g.p.knock&&!g.p.perform&&!g.p.rush)rehearse(g,g.pendingTest.i,g.pendingTest.auto);
 const r=g.ritual;
 if(r?.auto&&!r.done&&!r.error&&r.since>=(r.timed?.22:.158))g.sign(r.art.seq[r.pos]||' ',false)
}
export function still(g){
 if(!g.lab)return;
 const e=g.enemies[0],m=g.match;
 m.passive=!m.passive;
 if(m.passive&&e){
  e.plan=null;e.attack=null;e.wind=e.lunge=0;e.moving=false;
  g.shots=g.shots.filter(s=>!s.enemy)
 }
}

// An enemy commits to an aim point before releasing. Dodge after the warning,
// block with an earth wall, redirect missiles or interrupt a cast with stun.
const {min,max,cos,sin,PI,hypot}=Math;
const pos=o=>({x:o.x,y:o.y});
const reach=(o,a,d)=>({x:max(82,min(1198,o.x+cos(a)*d)),y:max(204,min(580,o.y+sin(a)*d))});
const range=(a,b)=>hypot(a.x-b.x,a.y-b.y);
export function scaleDamage(g,n){
 return Math.round(n*(.51+.043*g.match.rank))
}
export function tactics(g,e,dt,target,d,a){
 const {rank,foe,ai}=g.match;
 if(ai)observe(g,dt,target);
 e.mp=min(ai?.maxMP??100,e.mp+dt*(7+rank*.23));
 e.spellCD=max(0,e.spellCD-dt);
 if(e.wind)return true;
 if(e.plan?.art!=null){release(g,e,e.plan);return true}
 if(e.plan||!foe.spells.length)return false;
 const intent=ai?towerDecision(g,e,dt,target,d,a):null;
 if(ai&&typeof intent==='boolean')return intent;
 const art=intent?.art??foe.spells[e.casts%foe.spells.length],s=arts[art];
 const close=art===25;
 if(intent||!e.spellCD&&e.mp>=s.cost&&(!close||d<230)&&d<975&&(!e.attack||g.elapsed-e.attack.at>.38)){
  const dir=intent?.dir??a,chain=intent?.chain??1;
  e.face=cos(dir)<0?-1:1;
  const mode=art>=30?4:art===23?3:close?2:1;
  const duration=mode===4?1.16:max(.72,1.15-rank*.031+(s.seq.length-6)*.035);
  const loc=intent?.loc??pos(mode===3?target:e);
  e.wind=duration;
  e.plan={mode,art,duration,dir,loc,chain,r:close?208:123,
   end:art===10?reach(e,dir,min(605,d+38)):null};
  e.mp-=s.cost;e.casts++;
  e.spellCD=duration+max(1.65,3.65-rank*.15);
  g.effect('sign',e,s.color,42,.38,{dx:e.face*12});
  g.sound('seal',.6);return true
 }
 // Ranged fighters sidestep between casts, melee fighters close the gap.
 if(e.cd>.38&&d>155&&d<665&&e.type!==2){
  const side=(e.turn+e.casts)%2?1:-1;
  const direction=a+side*(e.type===1?1.66:.78);
  Object.assign(e,reach(e,direction,dt*(111+rank*5)*(e.slow?.38:1)));
  e.moving=true;e.face=cos(a)<0?-1:1;return true
 }
 return false
}
function release(g,e,plan){
 const {art,loc,dir:a,end,r}=plan,c=arts[art].color;
 const hit=n=>scaleDamage(g,n*(plan.chain>1?.83:1));
 e.plan=null;e.attack={at:g.elapsed,mode:plan.mode,dir:a,art,chain:plan.chain};
 e.lunge=.2;e.cd=.88;
 const shot=(kind,speed,power,size,da=0,extra={})=>
  g.shoot(e,a+da,speed,hit(power),kind,{enemy:true,r:size,c,...extra});
 g.sound('cast',art===10||art===25?2:art===16?3:art===23?4:1);
 g.effect('sign',e,c,49,.36,{dx:e.face*12});
 if(g.match.ai)towerRelease(g,e,plan);
 switch(art){
  case 4:shot('sun',310,29,18,0,{burn:true,lift:23});break;
  case 5:for(let j=-1;j<=1;j++)shot('petal',418,21,16,j*.24,{burn:true});break;
  case 6:for(let j=-2;j<=2;j++)shot('stream',445,26,24,j*.155,{head:j===0,burn:true});break;
  case 9:g.effect('dragon',e,c,51,1.1,{dir:e.face});
   for(let j=-1;j<=1;j++)shot('rock',380,23,20,j*.28);break;
  case 10:{
   const start=pos(e),dx=end.x-start.x,dy=end.y-start.y;
   const t=max(0,min(1,((g.p.x-start.x)*dx+(g.p.y-start.y)*dy)/(dx*dx+dy*dy||1)));
   g.effect('thunderPath',start,c,47,.5,{end});
   g.effect('smoke',start,c,54,.38);Object.assign(e,end);
   if(hypot(g.p.x-start.x-dx*t,g.p.y-start.y-dy*t)<60)g.hurt(hit(33),false,a,true);
   break
  }
  case 16:shot('tidal',385,27,39);break;
  case 18:for(let i=-1;i<=1;i++)shot('needle',550,20,12,i*.19);break;
  case 19:for(let i=-2;i<=2;i++)shot('star',391,18,13,i*PI/11);break;
  case 21:shot('vortex',370,32,42);break;
  case 23:g.effect('blossom',loc,c,r,.72);g.effect('spike',loc,c,r,.5);
   if(range(g.p,loc)<r+12)g.hurt(hit(30),false,range(g.p,loc)>6?Math.atan2(g.p.y-loc.y,g.p.x-loc.x):a,true);break;
  case 25:g.effect('current',e,c,r,.69);
   if(g.match.ai)for(const s of g.shots)if(!s.enemy&&s.life>0&&range(s,e)<r){
    s.life=0;g.effect('spark',s,c,35,.25)
   }
   if(range(g.p,e)<r+12)g.hurt(hit(28),false,Math.atan2(g.p.y-e.y,g.p.x-e.x),true);break
 }
}
