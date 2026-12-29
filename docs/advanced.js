// Each action has its own anticipation, follow-through and sound family.
// The simulation owns contacts, queued attacks and counters, independent of frame rate.
import {petTurns} from './motion.js';
export const timing=[
 [.23,.22,0],[.23,.2,0],[.34,.25,0],[.34,.25,6],[.59,.44,1],[.38,.59,1],
 [.65,.94,1],[.42,.41,0],[.34,.35,3],[.46,.31,4],[.48,.32,2],[.56,.32,3],
 [.48,.52,4],[.18,.25,0],[.42,.55,3],[.46,.32,4],[.64,.54,3],[.52,.46,1],
 [.37,.38,2],[.4,.56,0],[.34,.42,6],[.78,.56,0],[.29,1.5,3],[.63,.39,4],
 [.4,.57,0],[.45,.36,2],[.52,.4,0],[.33,.68,2],[.35,.48,0],[.54,1.17,6],
 [.55,.37,4],[.42,.36,0],[.5,.43,3],[.58,.39,6]
];
const {sin,cos,hypot,atan2,min,max,PI}=Math;
const aim=(p,q)=>atan2(q.y-p.y,q.x-p.x);
const dist=(p,q)=>hypot(q.x-p.x,q.y-p.y);
const pos=p=>({x:p.x,y:p.y});
const shift=(o,d,a)=>({x:max(82,min(1198,o.x+cos(a)*d)),y:max(204,min(580,o.y+sin(a)*d))});
const move=(p,to)=>Object.assign(p,pos(to));
const swoop=(p,to,period,arc=0)=>{p.swoop={from:pos(p),to,period,age:0,arc}};
export function windup(g,m){
 const p=g.p,t=m.target;
 if(m.i===23||m.i===28){
  const distance=min(m.i===23?380:310,max(0,dist(p,t)-43));
  swoop(p,shift(p,distance,m.a),m.wind,m.i===23?88:34);
  g.effect('leaves',p,'#a5df89',68,.43);
 }
 if(m.i===21)for(const side of [-1,1])g.effect('assistant',p,'#bafcff',84,m.wind+.12,{dir:side});
}
function withinWall(w,p,margin){
 const dx=p.x-w.x,dy=p.y-w.y;
 return Math.abs(dx*w.nx+dy*w.ny)<margin+12&&Math.abs(dx*w.ny-dy*w.nx)<w.half+margin
}
export function fieldStep(g,dt){
 const p=g.p;
 if(p.swoop){
  const s=p.swoop,t=min(1,(s.age+=dt)/s.period),k=t*t*(3-2*t);
  p.x=s.from.x+(s.to.x-s.from.x)*k;p.y=s.from.y+(s.to.y-s.from.y)*k;
  p.height=s.arc*sin(PI*t);
  if(t>=1){p.swoop=null;p.height=0}
 }
 if(g.rampart&&(g.rampart.life-=dt)<=0){
  g.effect('rubble',g.rampart,'#ebb775',115,.48);g.rampart=null
 }
 if(p.rotation>0)p.rotation=max(0,p.rotation-dt)
}
export function blockAdvance(g,e){
 const w=g.rampart;
 if(!w||e.type===3||!withinWall(w,e,19))return;
 const dx=e.x-w.x,dy=e.y-w.y;
 const side=Math.sign((e.prevX-w.x)*w.nx+(e.prevY-w.y)*w.ny)||1;
 const slide=(Math.sign(dy*w.nx-dx*w.ny)||1)*1.65;
 const delta=side*31-dx*w.nx-dy*w.ny;
 e.x=max(82,min(1198,e.x+delta*w.nx-slide*w.ny));
 e.y=max(204,min(580,e.y+delta*w.ny+slide*w.nx))
}
export function intercept(g,s){
 if(s.enemy){
  if(g.p.rotation>0&&dist(g.p,s)<134){
   s.enemy=false;s.a+=PI;s.dmg=32;s.life=1.6;s.c='#71efff';s.speed=580;
   if(s.kind==='star'){s.wake=[];s.hand=null}
   g.effect('spark',s,s.c,36,.23);return true
  }
  if(g.rampart&&withinWall(g.rampart,s,s.r)){
   g.effect('rubble',s,'#eca665',30,.27);s.life=0;return true
  }
 }else if(s.kind==='needle'){
  for(const other of g.shots)if(other.enemy&&other.life>0&&dist(s,other)<25){
   other.life=0;g.effect('spark',other,s.c,22,.23);
  }
 }
 return false
}
export function detonate(g,s){
 if(s.kind==='tidal'){
  g.effect('splash',s,s.c,178,.77);g.sound('cast',3);g.shake=.15
 }
 if(s.kind==='vortex'){
  const loc=pos(s);
  g.effect('razor',loc,s.c,183,1.07);g.sound('gather');
  for(let j=0;j<6;j++)g.after(.09+j*.117,()=>{
   for(const e of g.active())if(dist(loc,e)<192){
    if(e.type!==3)move(e,shift(e,min(26,dist(e,loc)),aim(e,loc)));
    g.hit(e,14,{c:s.c,stun:.32},loc)
   }
  });
  g.after(.84,()=>{g.area(loc,179,71,{c:s.c,push:145});g.sound('blast');g.shake=.23})
 }
}
export function perform(g,m,t,c){
 const p=g.p,here=pos(p),end=pos(t),{i,a,dir}=m;
 const closest=n=>g.active().sort((l,r)=>dist(p,l)-dist(p,r)).slice(0,n);
 switch(i){
  case 30:case 31:case 32:case 33:{
   if(g.spirit)g.effect('smoke',g.spirit,g.spirit.c,55,.3);
   const species=i-30,anchor=shift(p,85,a+(species===2?PI:0));
   g.spirit={...anchor,species,c,age:0,life:species===2?8:7,turn:0,face:dir,trigger:.44,attack:0};
   g.effect('seal',anchor,c,107,.75);g.effect('smoke',anchor,c,94,.63);
   if(species===2){p.shield=Math.max(36,p.shield);p.guard=Math.max(p.guard,8)}
   break
  }
  case 13:{
   const to=shift(p,min(380,dist(p,t)+63),a);
   p.inv=.51;swoop(p,to,.208);g.effect('blink',here,c,74,.41,{dir,end:to});
   g.effect('leaves',here,c,123,.65);g.sound('dash');break
  }
  case 14:
   p.fire=0;p.regen=3.2;g.heal(15);g.effect('medicine',p,c,69,3.1);
   for(let j=1;j<=3;j++)g.after(j,()=>g.heal(10));
   break;
  case 15:{
   const center=shift(p,88,a);
   g.rampart={...center,life:5,nx:cos(a),ny:sin(a),half:109};
   g.effect('wall',center,c,109,5,{a});g.effect('rubble',center,c,105,.58);
   for(const e of g.active())if(withinWall(g.rampart,e,24)&&e.type!==3)move(e,shift(e,56,a));
   break
  }
  case 16:g.shoot(p,a,429,107,'tidal',{r:42,c,blast:147,slow:true,push:107,seek:t,life:3.2});break;
  case 17:
   g.effect('ash',end,c,148,.94,{start:here});
   g.after(.9,()=>{
    g.area(end,155,89,{kind:'detonate',time:.8,burn:true,c});
    g.sound('blast');g.shake=.2
   });break;
  case 18:
   for(let j=-4;j<=4;j++)g.shoot(here,a+j*.094,843,23,'needle',{c,r:10,pierce:true,stun:.42});
   break;
  case 19:
   g.effect('multiply',here,c,74,.48,{a});
   for(let j=0;j<3;j++)g.after(.11+.15*j,()=>{
    g.sound('throw');
    for(let k=-2;k<=2;k++)g.shoot(shift(here,48,a),a+k*.14+(1-j)*.043,627,16,'star',{c,r:12})
   });break;
  case 20:
   for(const e of closest(3)){
    g.effect('stitch',here,c,42,2.7,{enemy:e});
    g.after(.21,()=>{if(e.hp>0){g.hit(e,45,{c,stun:2.4});e.plan=null;e.wind=0}})
   }break;
  case 21:
   g.shoot(here,a,534,54,'vortex',{r:57,c,blast:115,stun:.8,lift:54});break;
  case 22:
   p.inv=1.5;p.rotation=1.5;g.effect('rotation',here,c,143,1.5);
   for(let j=0;j<5;j++)g.after(j*.28,()=>g.area(here,141,19,{kind:'silent',push:87,c}));break;
  case 23:
   g.area(p,166,84,{push:134,stun:.77,c,kind:'blossom',time:.86});
   g.effect('spike',p,'#edc097',129,.56);g.shake=.23;break;
  case 24:
   g.effect('insects',here,c,62,3.23,{enemy:t});
   for(let j=0;j<6;j++)g.after(.32+j*.48,()=>{
    if(t.hp<=0)return;
    g.hit(t,12,{c,slow:true});p.mp=min(g.hero.mp,p.mp+5);
    g.effect('drain',t,c,16,.4)
   });break;
  case 25:
   g.area(here,245,76,{kind:'current',c,stun:1.9,time:.74});
   for(const e of g.active())if(dist(e,here)<267)g.effect('bolt',e,c,64,.4);
   for(const s of g.shots)if(s.enemy&&dist(s,here)<267){g.effect('spark',s,c);s.life=0}
   break;
  case 26:
   g.clone=null;
   g.squad=Array.from({length:4},(_,j)=>{
    const cl={...shift(p,114,a+(j+.5)*PI/2),life:7,cd:.18+j*.12,face:dir,at:g.elapsed,origin:here,copy:true};
    g.effect('smoke',cl,c,57,.51);g.effect('split',here,c,60,.44,{end:pos(cl),dir});return cl
   });
   break;
  case 27:{
   // The thrown kunai lands on a fixed point. The jump does not track a fleeing enemy.
   const mark=shift(t,46,a);
   g.effect('kunai',here,c,58,.48,{end:mark,a});
   g.after(.35,()=>{
    g.effect('flashMark',mark,c,84,.6);
    g.after(.081,()=>{
     if(p.knock)return;
     move(p,mark);p.inv=.61;p.face=-dir;g.sound('dash');
     g.effect('flashMark',here,c,78,.4);g.effect('slash',p,c,132,.31,{a:a+PI,final:true});
     g.area(p,116,135,{c,stun:1,push:67})
    })
   });break
  }
  case 28:
   g.effect('leaves',here,c,143,.67);
   for(let j=0;j<2;j++)g.after(.01+j*.22,()=>{
    g.area(here,127,j?36:24,{c,stun:j?.68:.29,push:j?62:0,launch:!!j,kind:'silent'});
    g.effect('slash',here,c,117,.32,{a:a+(j?-.15:.25),flip:j===1,final:j===1});g.sound('slash')
   });break;
  case 29:
   t.plan=null;t.wind=0;t.stun=2;p.inv=1.16;
   g.effect('phantomTree',t,c,71,1.65);g.effect('leaves',here,c,85,.7);
   g.after(.83,()=>{
    if(p.knock)return;
    move(p,shift(t,45,a));p.face=-dir;
    g.effect('slash',p,c,103,.33,{a:a+PI});g.hit(t,114,{c,stun:.84},p);g.sound('slash')
   });break;
 }
}

// A single contract is active at once. Movement, healing and contacts run on
// simulation time, so opening the bag, book or pause screen freezes them.
export function companion(g,dt){
 const s=g.spirit;if(!s)return;
 s.age+=dt;s.life-=dt;s.trigger-=dt;s.attack=Math.max(0,s.attack-dt);
 if(s.life<=0){g.effect('smoke',s,s.c,54,.32);g.spirit=null;return}
 const k=s.species,p=g.p,target=k===2?p:g.nearest(s);
 if(!target||s.age<.27){s.moving=false;return}
 const range=dist(s,target),a=aim(s,target);
 s.face=target.x>s.x?1:-1;
 if(s.leap){
  const l=s.leap,u=Math.min(1,(s.age-l.at)/l.d);
  s.x=l.x+(l.end.x-l.x)*u;s.y=l.y+(l.end.y-l.y)*u;s.height=(k===0?108:k===1?34:15)*sin(PI*u);
  if(u>=1){
   s.leap=null;s.height=0;s.attack=.36;
   if(k===0){
    g.area(s,162,34,{kind:'ring',stun:.68,c:s.c,push:35});
    g.effect('rubble',s,s.c,120,.53);g.shake=.12
   }else{
    const victim=g.nearest(s);
    if(victim&&dist(s,victim)<138){
     g.hit(victim,k===1?20:41,{c:s.c,stun:k===1?.9:1.42,slow:k===3},s);
     if(k===3)g.effect('coil',victim,s.c,55,1.12,{enemy:victim});
     else g.effect('slash',s,s.c,75,.3,{a})
    }
   }
  }
  return
 }
 const step=[158,308,260,210][k];
 s.moving=range>(k===2?90:82)&&!s.attack;
 if(s.moving)move(s,shift(s,dt*step,a));
 if(s.trigger>0||s.turn>=petTurns[k])return;
 if(k===2){
  g.heal(12);s.attack=.58;g.effect('ring',p,s.c,71,.45);
  g.effect('arc',s,s.c,0,.31,{end:pos(p)})
 }else{
  s.leap={...pos(s),end:shift(target,32,a+PI),at:s.age,d:[.56,.27,0,.34][k]}
 }
 s.trigger=[1.78,1.54,1.52,1.89][k];s.turn++
}
