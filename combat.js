import {arts,Ritual,missing,matching,signs,meaning} from './leaf.js';
import {tactics,scaleDamage,labStep} from './dojo.js';
import {fallRecord,fallDuration,launchRecord,advanceLaunch} from './stance.js';
import {snapshot,stride,blows} from './motion.js';
import {drawTime,releaseTime,handOffset,traceStar} from './shuriken.js';
import {rivalCompanion,interruptTower} from './tower-ai.js';
import {enter,travel,checkExit} from './road.js';
import {timing,windup,fieldStep,blockAdvance,intercept,detonate,perform,companion} from './advanced.js';
import {heroes,villages,loadout} from './data.js';
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
const spot=(o,r,a)=>({x:o.x+Math.cos(a)*r,y:o.y+Math.sin(a)*r});
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const confine=o=>{o.x=clamp(o.x,82,1198);o.y=clamp(o.y,204,580);return o};
const move=(o,r,a)=>Object.assign(o,confine(spot(o,r,a)));
const tick=(o,fields,dt)=>{for(const k of fields) o[k]=Math.max(0,(o[k]||0)-dt)};
const point=o=>({x:o.x,y:o.y});
const gold='#ffbd47',ice='#6febff',red='#f94634';
export class Fight{
 constructor(h,v,practice,sound=()=>{},quest=0){
  this.known=new Set();this.recovery=arts.map(()=>0);this.ritual=null;
  this.h=h;this.v=v;this.practice=practice;this.sound=sound;
  this.hero=heroes[h];this.kit=loadout(h,v);this.color=villages[v].color;
  this.p={x:570,y:396,face:1,hp:this.hero.hp,mp:this.hero.mp,shield:0,guard:0,combo:0,inv:0,dash:0};
  this.squad=[];this.enemies=[];this.falls=[];this.fx=[];this.shots=[];this.timers=[];this.zones=[];
  this.cd=Array(9).fill(0);this.elapsed=0;this.kills=0;this.damage=0;
  this.shake=0;this.input={x:0,y:0,press:new Set(),held:new Set()};
  if(!practice)enter(this,quest);
  else{
   this.seals=0;this.sealTime=0;
   const hp=9999999;
   this.enemies=[[300,320],[875,300],[980,476]].map(([x,y])=>({
    type:3,hp,max:hp,x,y,cd:0,face:-1,stun:0,slow:0,burn:0,turn:0,flash:0,wind:0,phase:0
   }))
  }
 }
 say(text,duration=1.1){this.msg=text;this.msgTime=duration}
 after(delay,fn){this.timers.push({delay,fn})}
 effect(kind,o,c=this.color,r=45,time=.38,extra={}){
  this.fx.push({kind,...point(o),c,r,time,life:time,seed:Math.random()*10,...extra})
 }
 label(o,str,c='#fff'){this.effect('text',o,c,0,.82,{str,x:o.x+Math.random()*28-14})}
 heal(n){
  const old=this.p.hp;
  this.p.hp=Math.min(this.hero.hp,this.p.hp+n);
  if(old<this.p.hp)this.label(this.p,'+'+Math.round(this.p.hp-old),'#91ff8c')
 }
 active(){return this.enemies.filter(e=>e.hp>0)}
 nearest(o=this.p){return this.active().sort((a,b)=>dist(o,a)-dist(o,b))[0]}
 // A second hit can still deal damage, but never restarts the fall.
 launch(o,power,push=0){
  if(o.knock||o.type===3||o.bracedUntil>this.elapsed||this.tether?.enemy===o)return false;
  const f=o.knock=launchRecord(this,o,o.impact.a,power,push);
  o.face=f.face;o.moving=false;
  o.bracedUntil=this.elapsed+f.flight.duration+(f.heavy?2.1:1.35);
  if(o===this.p){
   const motion=o.perform;
   if(motion&&!motion.launched&&!this.practice){
    o.mp=Math.min(this.hero.mp,o.mp+arts[motion.i].cost);
    this.recovery[motion.i]=0
   }
   o.motion=o.swoop=o.perform=o.rush=null;
   o.chain=o.combo=o.buffered=o.dash=o.height=o.cast=0;o.charge=false;
   this.input.press.clear();
   o.inv=Math.max(o.inv,f.flight.duration+.23)
  }else{
   o.attack=o.plan=null;o.wind=o.lunge=0;
   if(this.match?.ai)interruptTower(this.match.ai)
  }
  this.thump=.14;this.sound('launch');
  return true
 }
 drop(o){
  // A lethal follow-up continues the airborne pose and ends on the floor.
  const f=o.knock;
  if(!f){this.falls.push(fallRecord(this,o));return}
  this.falls.push({...f,at:this.elapsed,terminal:true,
   x:o.x-f.dx*f.flight.progress,y:o.y-f.dy*f.flight.progress});
  o.knock=null
 }
 hit(e,dmg,opt={},o=this.p){
  if(e.hp<=0)return;
  const n=Math.min(e.hp,Math.round(dmg));
  const heading=opt.dir??angle(o,e);
  if(!opt.tick)e.impact={at:this.elapsed,a:heading,force:Math.min(1,.43+n/38),x:e.x,y:e.y};
  if(!this.lab)e.hp-=n;
  e.flash=.105;this.damage+=n;
  if(opt.burn){e.burn=3;e.tick=.45}
  if(opt.slow)e.slow=3;
  if(opt.stun){e.stun=Math.max(e.stun,opt.stun*(e.type===2?.42:1));e.wind=0}
  // Binding and long stun techniques keep their target in place.
  const strong=opt.launch??(dmg>=45&&!(opt.stun>=1.8));
  if(!opt.tick&&strong)this.launch(e,dmg,opt.launchDistance??opt.push);
  if(!e.knock&&e.type!==3&&!opt.tick&&this.tether?.enemy!==e){
   const push=opt.push??(strong?16:0);
   if(push)move(e,push*(e.type===2?.3:1),heading)
  }
  // Coalesce overlapping hits on this target without altering combat results.
  const tag=e.damageText;
  if(tag&&tag.life>.57){
   tag.str+=n;tag.c='#fff095';tag.life=Math.min(tag.life+.04,tag.time)
  }else{
   this.label(e,n,opt.burn?'#ffbc61':n>35?'#fff095':'#fff');
   e.damageText=this.fx.at(-1);
   e.damageText.x=e.x+(e.side=-(e.side||1))*19;
  }
  if(!opt.tick){
   const strike=opt.combo!=null;
   const radius=strike?[17,22,31][opt.combo]:14+Math.min(46,n);
   this.effect('spark',e.impact,opt.c||this.color,radius,strike?.245:.33,{a:heading,power:n,combo:opt.combo})
  }
  if(n>=10)this.sound('impact',n);
  if(n>=35)this.thump=.11;
  if(e.hp<=0){
   this.kills++;
   if(e.type!==3)this.drop(e);
   this.sound('down');
  }
 }
 area(o,r,n,opt={}){
  this.effect(opt.kind||'ring',o,opt.c||this.color,r,opt.time||.45);
  for(const e of this.active())if(dist(o,e)<=r+22)this.hit(e,n,opt,o);
 }
 hurt(n,burn=false,dir,heavy,combo){
  const p=this.p;if(p.inv>0||p.hp<=0||p.knock)return;
  if(p.substitute){
   p.substitute=0;
   const e=this.nearest(),a=e?angle(p,e):0,origin=point(p);
   this.effect('leaves',origin,'#7dd668',128,.64);
   this.effect('log',origin,'#b77a3a',49,.92);
   this.effect('smoke',origin,'#fff7da',75,.55);
   Object.assign(p,confine(spot(e||p,85,a)));p.inv=.75;this.sound('dash');return
  }
  const block=Math.min(n,p.shield);n-=block;
  if(!this.lab)p.shield-=block;
  p.inv=this.lab?.42:.49;
  const a=dir??(p.face>0?Math.PI:0);
  if(!this.lab)this.label(p,n?'-'+n:'Chặn',n?'#ff897a':ice);
  this.effect('spark',p,n?red:ice,14+Math.min(36,n),.31,{a,power:n,combo});
  if(!n){this.sound('impact',8);return}
  // Practice lets the player finish rehearsing without losing their seals.
  if(this.lab&&(this.ritual||p.perform||p.rush))return;
  if(this.ritual)this.cancel('Trúng đòn · Mất tập trung');
  p.impact={at:this.elapsed,a,force:Math.min(1,.53+n/42),x:p.x,y:p.y};
  p.hurt=.24;p.charge=false;this.shake=.12;
  if(!this.lab){p.hp=Math.max(0,p.hp-n);if(burn)p.fire=2}
  const strong=heavy??(n>=25);
  if(!strong||!this.launch(p,n+15)){
   if(!p.swoop&&!p.rush)move(p,Math.min(16,5+n*.46),a);
   this.sound('hurt')
  }
 }
 // The actor owns the pending throw. Dropping the motion (fall, hand
 // seal or stage transition) cancels it without an orphaned timer.
 drawStar(o,target,bag=null){
  const a=angle(o,target),dir=Math.cos(a)<0?-1:1;
  o.face=dir;
  o.motion={at:this.elapsed,i:1,dir,a,target,bag,explosive:!!bag};
  if(o===this.p){
   o.buffered=o.chain=0;o.cast=releaseTime+.095;o.charge=false
  }
 }
 toss(o,a,distance,speed,power,properties){
  const reach=Math.min(42,distance);
  const hand=handOffset(o.ninja??this.h,a,reach);
  this.shoot(spot(o,reach,a),a,speed,power,'star',{hand,...properties});
  if(o===this.p||o.ninja!=null)this.sound('throw')
 }
 advanceThrow(o){
  const m=o.motion;
  if(m?.i!==1||m.released||o.knock||o.hp<=0)return;
  const age=this.elapsed-m.at;
  if(!m.drawn&&age+1e-8>=drawTime){
   m.drawn=true;
   if(o===this.p)this.sound('drawStar')
  }
  if(age+1e-8<releaseTime)return;
  const target=m.target?.hp>0?m.target:this.nearest(o);
  if(!target){o.motion=null;return}
  // Re-aim once from the current hand so strafing doesn't detach the
  // projectile. Regular stars then travel straight and can be dodged.
  const a=angle(o,target),d=dist(o,target);
  m.released=true;m.a=a;m.dir=o.face=Math.cos(a)<0?-1:1;
  m.target=null;
  if(m.explosive){
   if(!m.bag[2]){o.motion=null;return}
   m.bag[2]--;m.bag=null;
   this.toss(o,a,d,714,90,{r:19,c:gold,blast:158,explosive:true,seek:target,push:72});
   this.onSupply?.()
  }else if(o===this.p)this.toss(o,a,d,680,13,{r:11,c:'#f9f1d6'});
  else this.toss(o,a,d,610,o.copy?9:12,{r:o.copy?12:13,c:ice})
 }
 shoot(o,a,speed,dmg,kind,more={}){
  const s={...point(o),a,speed,dmg,kind,born:this.elapsed,life:2.2,c:this.color,r:16,touched:new Set(),...more};
  if(kind==='star')s.spinSide=Math.cos(a)<0?-1:1;
  this.shots.push(s)
 }
 projectile(s,dt){
  if(s.life<=0)return;
  s.life-=dt;
  if(s.seek?.hp>0){
   const delta=angle(s,s.seek)-s.a;
   s.a+=clamp(Math.atan2(Math.sin(delta),Math.cos(delta)),-4.8*dt,4.8*dt)
  }
  if(s.kind==='sun'){
   // Inflate on the jet before accelerating, even against a point-blank target.
   const age=this.elapsed-s.born,u=clamp(age/.32,0,1);
   s.r=18+60*(1-(1-u)**2);s.speed=305+195*u*u;
  }
  if(!s.hand||s.born!==this.elapsed)Object.assign(s,spot(s,s.speed*dt,s.a));
  if(s.kind==='star')traceStar(s,this.elapsed);
  if(s.x<-60||s.x>1340||s.y<60||s.y>760)s.life=0;
  if(!this.v&&intercept(this,s))return;
  if(s.enemy){
   if(this.clone&&dist(s,this.clone)<s.r+22){s.life=0;this.effect('smoke',s);return}
   if(dist(s,this.p)<s.r+20){
    this.hurt(s.dmg,!!s.burn,s.a,['sun','tidal','vortex'].includes(s.kind)||s.explosive||s.dmg>=28);
    if(s.kind==='sun')this.effect('detonate',s,s.c,123,.65);
    if(s.kind==='tidal')this.effect('splash',s,s.c,135,.55);
    if(s.kind==='vortex')this.effect('razor',s,s.c,124,.68);
    s.life=0
   }
   return;
  }
  if(s.kind==='sun'&&this.elapsed-s.born<.27){
   // Remember enemies swept up by the expanding flame before it can burst.
   if(!s.contact)s.contact=this.active().find(e=>dist(e,s)<=s.r+(e.type===2?35:22));
   return
  }
  for(const e of this.active()){
   const contact=s.contact===e&&dist(e,s)<=s.blast;
   if(s.touched.has(e)||(!contact&&dist(e,s)>s.r+(e.type===2?35:22)))continue;
   s.touched.add(e);
   if(s.blast){
    this.area(s,s.blast,s.dmg,{...s,kind:'burst',time:.42,dir:s.a});
    detonate(this,s);
    if(s.explosive){this.effect('detonate',s,'#ff7d19',168,.72);this.sound('blast');this.shake=.18}
    if(s.kind==='sun'){this.effect('detonate',s,'#ff6931',s.blast,.88);this.shake=.24;this.sound('blast')}
   }
   else this.hit(e,s.dmg,{...s,dir:s.a},s);
   if(!s.pierce){s.life=0;break}
  }
 }
 // Never reserve an art from the book. Only lessons are bound to a chapter.
 learn(i){
  if(this.books&&!this.books.has(i)){this.say('Hãy thu thập sách trong nhiệm vụ');return false}
  if(this.v||!this.practice||!arts[i]||missing(i,this.known).length||this.known.has(i))return false;
  return this.startFlow([i],true)
 }
 startFlow(options,lesson=false){
  if(this.v||this.crossing||this.result||this.ritual||this.p.knock||this.p.rush||this.p.perform||!options.length)return false;
  if(!this.nearest()){this.say('Đường đã thông');return false}
  this.ritual=new Ritual(options,lesson,this.touch);
  this.p.face=this.nearest().x<this.p.x?-1:1;
  this.msgTime=0;this.p.motion=null;this.p.moving=false;this.p.buffered=this.p.chain=0;
  this.input.held.clear();this.input.press.clear();this.p.charge=false;
  this.sound('gather');return true
 }
 cancel(reason='Đã hủy kết ấn'){
  if(!this.ritual)return;
  this.ritual=null;this.effect('smoke',this.p,'#eadfc5',35,.33);
  this.say(reason,1.55);this.sound('dash')
 }
 blocked(i){
  if(this.lab&&arts[i])return '';
  if(!this.known.has(i))return 'Chưa học '+arts[i].name+' · Mở sách';
  if(this.recovery[i]>0)return 'Hồi '+this.recovery[i].toFixed(1)+'s';
  if(this.p.mp<arts[i].cost)return 'Cần '+arts[i].cost+' chakra';
  return ''
 }
 sign(key,sweet){
  if(this.v||this.result||this.p.knock||this.p.perform||this.p.rush)return;
  if(!this.ritual){
   if(key===' '){this.say('Vẽ đủ ấn rồi chạm để thi triển');return}
   if(!signs.includes(key))return;
   const pool=matching(this.known,key);
   if(!pool.length){
    const locked=arts.find(s=>s.seq.startsWith(key));
    this.say(locked?'Chưa học '+locked.name+' · Mở sách':'Không có thuật mở đầu bằng '+(this.touch?meaning(key):key));
    return
   }
   if(!this.startFlow(pool))return
  }
  const r=this.ritual;
  if(r.done||r.error)return;
  r.press(key,sweet);
  if(r.error){if(key===' '||!r.flow.busy)this.cancel(r.error);return}
  this.sound('seal',r.pos/r.art.seq.length);
  if(r.id===11||key===' ')this.effect('sign',this.p,r.art.color,40,.26,{dx:11*this.p.face});
  if(r.done){
   const reason=r.lesson?'':this.blocked(r.id);
   if(reason){this.cancel(reason);return}
   if(!r.flow.busy)this.finishSeal(r)
  }
 }
 finishSeal(r){
  if(!r.done||r.error||this.ritual!==r)return;
  this.ritual=null;
  if(r.lesson){
   this.known.add(r.id);this.onLearn?.(r.id);
   this.say('Đã học '+r.art.name+(this.touch?' · Vẽ lại để thử chiêu':' · '+r.art.seq.split('').join(' ')+' + Space'),3.5);
   this.sound('win')
  }else{
   const blocked=this.blocked(r.id);
   if(blocked){this.say(blocked);return}
   if(r.perfect&&!this.lab)this.say('Hoàn hảo!  ·  Giảm 20% thời gian hồi',1.45)
  }
  this.#prepare(r)
 }
 #prepare(r){
  const i=r.id,s=arts[i],p=this.p,target=this.nearest();
  if(!target){this.say('Không còn mục tiêu');return}
  // A successful lesson demonstrates the move once for free in the yard.
  if(!r.lesson&&!this.lab){this.recovery[i]=s.cd*(r.perfect?.8:1);p.mp-=s.cost}
  const [wind,follow]=timing[i];
  p.face=target.x<p.x?-1:1;
  p.perform={i,wind,follow,age:0,dir:p.face,a:angle(p,target),perfect:r.perfect,
   target,frame:r.flow.frame,lesson:r.lesson,launched:false};
  p.cast=wind+follow;p.moving=false;p.motion=null;
  this.effect('seal',p,r.perfect?gold:s.color,r.perfect?102:72,.58,{slot:5});
  windup(this,p.perform);
  if(i>=4&&i<=7||i===17)this.sound('inhale',wind);
  else this.sound('gather');
  if(r.perfect){this.sound('perfect');this.effect('spark',p,gold,48,.31,{power:32})}
 }
 #release(move){
  const {i,dir}=move,s=arts[i],p=this.p,target=move.target.hp>0?move.target:this.nearest();
  if(!target)return;
  const c=s.color,origin=point(p);
  const mouth={x:p.x+dir*34,y:p.y};
  const a=move.a=angle(i>=4&&i<=7&&dist(p,target)>60?mouth:p,target);
  this.sound(s.level>=4?'ult':'cast',timing[i][2]);
  this.label(p,s.name,move.perfect?'#ffe182':'#fff5de');this.fx.at(-1).skillName=true;
  if(s.level>=4||i===4){this.ultimate={at:this.elapsed,...origin,a};this.shake=.14}
  this.onRelease?.(i,move);
  if(i>=13){perform(this,move,target,c);return}
  switch(i){
   case 0:case 2:{
    this.squad=[];
    const fake=i===0;
    this.clone={...confine(spot(p,112,a+.5)),life:fake?5:9,cd:0,face:dir,fake,at:this.elapsed,origin};
    this.effect('smoke',this.clone,c,62,.52);
    this.effect('split',origin,c,54,.55,{end:point(this.clone),fake,dir});break
   }
   case 1:
    p.substitute=4;
    this.effect('leaves',origin,c,98,.74);
    if(this.practice)this.after(1.5,()=>{if(p.substitute)this.hurt(0)});
    break;
   case 3:
    this.tether={enemy:target,life:4};target.plan=null;target.wind=0;break;
   case 4:
    this.shoot(mouth,a,305,63,'sun',{r:18,c,burn:true,blast:145,lift:26,contact:dist(p,target)<60?target:null});
    break;
   case 5:
    for(const [j,lane] of [2,3,1,4,0,5].entries()){
     this.after(j*.075,()=>this.shoot(mouth,a+(lane-2.5)*.156,530,26,'petal',{r:16,burn:true,c,lift:26}))
    }break;
   case 6:
    for(let j=0;j<7;j++)this.after(j*.1,()=>{
     for(let d=-1;d<=1;d++)this.shoot(mouth,a+d*(.145+.06*Math.sin(j)),490,14,'stream',{burn:true,pierce:true,r:31,c,life:1.36,lift:26,head:j===0})
    });break;
   case 7:
    for(const e of this.active())if(Math.cos(angle(p,e)-a)>.25&&dist(p,e)<680)this.hit(e,47,{push:167,stun:.5,c},p);
    this.effect('gale',mouth,c,610,.75,{a});break;
   case 8:
    p.rock=false;p.shield=60;p.guard=6;p.wall=6;
    this.area(p,150,20,{push:115,c});this.effect('splash',p,c,140,.82);break;
   case 9:{
    const head=confine(spot(p,68,a));
    this.effect('dragon',head,c,48,1.15,{dir});
    this.effect('spike',head,c,110,.64);
    for(let j=0;j<5;j++)this.after(.18+j*.133,()=>{
     const e=this.nearest(head);if(e)this.shoot(head,angle(head,e),520,19,'rock',{r:21,c,slow:true,lift:18})
    });break
   }
   case 10:case 11:{
    const lightning=i===10,reach=lightning?540:430;
    const dest=confine(spot(p,Math.min(dist(p,target)+(lightning?42:-38),reach),a));
    p.rush={from:origin,to:dest,age:0,index:i,hit:new Set()};
    p.inv=.41;
    this.effect('blink',p,c,50,.38,{end:dest,dir});
    this.effect(lightning?'thunderPath':'vortexPath',p,c,45,.54,{end:dest});break
   }
   case 12:
    for(const e of this.active().sort((a,b)=>dist(p,a)-dist(p,b)).slice(0,4)){
     this.effect('root',origin,c,70,3.1,{enemy:e});
     this.after(.2,()=>{if(e.hp>0){this.hit(e,81,{stun:3,c});e.rooted=e.stun;this.effect('leaves',e,c,86,.78)}})
    }break;
  }
 }
 leafStep(dt){
  const p=this.p,r=this.ritual;
  this.focus=clamp((this.focus||0)+(r||p.perform&&!p.perform.launched?3.3:-4.5)*dt,0,1);
  if(r){
   const previous=r.flow.landed;
   r.tick(dt);
   if(previous!==r.flow.landed&&!r.error){
    this.effect('sign',p,r.art.color,40,.26,{dx:11*p.face});
    r.pulse=.29;
   }
   if(r.error&&(r.settled>.085||r.remaining<=0))this.cancel(r.error);
   else if(r.done&&r.settled>=.085)this.finishSeal(r)
  }
  if(!this.practice&&r)dt*=.36;
  this.recovery=this.recovery.map(n=>Math.max(0,n-dt));
  tick(p,['substitute','wall'],dt);
  if(this.tether){
   const k=this.tether;
   if((k.life-=dt)<=0||k.enemy.hp<=0)this.tether=null
  }
  fieldStep(this,dt);
  const motion=p.perform;
  if(motion){
   motion.age+=dt;
   if(!motion.launched&&motion.age>=motion.wind){
    motion.launched=true;this.#release(motion)
   }
   if(motion.age>=motion.wind+motion.follow)p.perform=null
  }
  const rush=p.rush;
  if(rush){
   rush.age+=dt;const u=clamp((rush.age-.1)/.23,0,1);
   p.x=rush.from.x+(rush.to.x-rush.from.x)*u;
   p.y=rush.from.y+(rush.to.y-rush.from.y)*u;
   if(rush.index===10&&u>0){
    for(const e of this.active())if(!rush.hit.has(e)&&dist(e,p)<66){
     this.hit(e,138,{stun:1.4,c:'#aaacff'});this.effect('bolt',e,'#aaacff',75,.32);rush.hit.add(e)
    }
   }
   if(u===1){
    if(rush.index===11)this.area(p,116,160,{push:140,stun:1.2,c:'#31dfff',kind:'orb'});
    p.rush=null;this.shake=.16
   }
  }
  return dt
 }
 // Each tap commits one move. Up to two early taps can complete this
 // sequence. A throw, hand seal, knockdown or change of stage cancels them.
 tapMelee(){
  const p=this.p;
  if(p.knock||p.perform||p.rush||this.ritual||this.result||this.crossing)return;
  if(this.cd[0]<=.001&&!p.buffered){this.cast(0);return}
  if(p.motion?.i===0&&p.chain>0&&p.combo<2)
   p.buffered=Math.min(2-p.combo,(p.buffered||0)+1)
 }
 advanceStrike(){
  const p=this.p,m=p.motion;
  if(!m||m.i!==0||m.resolved||p.knock||p.hp<=0)return;
  const {combo,a}=m,{contact,reach,power}=blows[combo];
  const u=clamp((this.elapsed-m.at)*60/contact+1e-8,0,1);
  const travel=u*u*(3-2*u);
  if(m.step)move(p,m.step*(travel-m.travel),a);
  m.travel=travel;
  if(u<1)return;
  m.resolved=true;
  const final=combo===2;
  for(const e of this.active()){
   const d=dist(p,e);
   if(d>=reach||Math.cos(angle(p,e)-a)<=-.25)continue;
   this.hit(e,Math.round(this.hero.power*power),{combo,push:final?26:8,launchDistance:final?196:0,
    stun:final?.13:0,launch:final,c:final?gold:ice});
   p.mp=Math.min(this.hero.mp,p.mp+5)
  }
 }
 cast(i){
  if(this.p.knock||this.result)return;
  if(!this.v&&(i>1||this.ritual||this.p.rush||this.p.perform))return;
  const p=this.p,skill=this.kit[i],c=this.color;
  if(!skill||p.dash>0||this.cd[i]>.001||i===3||i===1&&p.motion?.bag)return;
  if(p.mp<skill.cost){this.say('Thiếu chakra · Giữ nút Tụ khí');return}
  const target=this.nearest(),a=target?angle(p,target):p.face===1?0:Math.PI;
  const origin=point(p),end=target?point(target):confine(spot(p,230,a));
  if(!target&&i!==2)return;
  p.mp-=skill.cost;this.cd[i]=skill.cd;p.charge=false;p.cast=i>=4?.26:.15;
  if(i===1){this.drawStar(p,target);return}
  if(i!==0)p.buffered=p.chain=0;
  p.motion={at:this.elapsed,i,a,origin,dir:Math.cos(a)<0?-1:1};
  if(i!==2)p.face=Math.cos(a)<0?-1:1;
  if(i===0){
   p.combo=p.chain>0?(p.combo+1)%3:0;p.chain=.85;
   const {combo}=p,range=dist(p,target);
   const step=clamp(range-80,0,18);
   Object.assign(p.motion,{combo,range:range-step,step,travel:0,resolved:false});
   p.cast=blows[combo].contact/60+.09;
   this.cd[0]=Math.max(skill.cd,blows[combo].end/60);
   this.sound('melee',combo);return
  }
  if(i===2){
   const {x,y}=this.input;
   p.da=x||y?Math.atan2(y,x):a+Math.PI;p.dash=.17;p.inv=Math.max(.32,p.inv);p.cast=0;
   this.effect('smoke',p,'#fffad9');
   this.effect('dash',p,'#a9ffff',168,.38,{a:p.da});this.sound('dash');return
  }
  this.sound(i===7?'ult':'cast',i===8?this.h+5:this.v);
  this.effect('seal',p,i===8?['#ffac44','#db8aff','#34eccd'][this.h]:c,i===7?108:69,i===7?.85:.54,{a,slot:i});
  this.fx=this.fx.filter(f=>!f.skillName);
  this.label(p,skill.name,i===8?'#ffde90':'#ffffff');
  this.fx.at(-1).skillName=true;
  if(i===4){this.seals=1;this.sealTime=4}
  if(i===5&&this.seals===1)this.seals=2;
  if(i===7){
   this.shake=.22;
   this.ultimate={at:this.elapsed,...origin,a};
   if(this.seals===2){
    p.mp=Math.min(this.hero.mp,p.mp+30);p.inv=2;
    this.say('Tam liên · +30 chakra · Bất tử 2 giây',2);
    this.effect('seal',p,gold,108,.85)
   }
   this.seals=0
  }
  if(i===8){
   if(this.h===0)this.clone={...confine(spot(p,96,a+.8)),life:7,cd:0,face:p.face};
   if(this.h===0)this.effect('smoke',this.clone,'#ffd877',75,.6);
   if(this.h===1){
    this.effect('smoke',p,'#c88cff');Object.assign(p,confine(spot(target,55,a+Math.PI)));p.inv=1;
    this.effect('blink',origin,'#e19bff',55,.42,{end:point(p)});
    for(let j=0;j<3;j++)this.after(j*.15,()=>{this.effect('slash',p,'#e4acff',113,.21,{a:a+(j-1)*.6,flip:j%2,final:j===2});this.hit(target,28,{stun:.24})})
   }
   if(this.h===2){this.heal(35);p.rock=false;p.shield=Math.max(45,p.shield);p.guard=Math.max(p.guard,6)}
   return;
  }
  // Each art has its own travel, range and timing.
  switch(this.v*4+i-4){
   case 0:this.shoot(p,a,630,37,'blade',{r:35,pierce:true});break;
   case 1:this.zones.push({...end,life:3,tick:0});break;
   case 2:p.haste=5;p.auto=0;break;
   case 3:
    for(let j=0;j<3;j++)this.after(j*.57,()=>this.area(p,380,46,{push:39,stun:.7,kind:'gust',time:.57}));break;
   case 4:this.shoot(p,a,590,34,'fire',{burn:true,blast:98,r:22});break;
   case 5:for(let j=-2;j<=2;j++)this.shoot(p,a+.19*j,530,21,'fire',{burn:true});break;
   case 6:p.aura=5;p.pulse=0;break;
   case 7:
    for(let j=0;j<4;j++)this.after(j*.42,()=>{
     const loc=point(this.active()[j%Math.max(1,this.active().length)]||end);
     this.effect('meteor',loc,c,171,.5);this.after(.5,()=>{this.area(loc,171,50,{burn:true,kind:'burst'});this.shake=.14})
    });break;
   case 8:this.effect('bolt',target,c,75);this.hit(target,36,{stun:.6});break;
   case 9:{
    let prev=origin;
    const left=this.active();
    for(let k=0;k<5&&left.length;k++){
     const last=prev,e=left.sort((u,v)=>dist(last,u)-dist(last,v))[0];left.splice(left.indexOf(e),1);
     this.after(.11*k,()=>{this.effect('arc',last,c,0,.4,{end:point(e)});this.hit(e,48,{stun:1.1})});prev=e;
    } break}
   case 10:{
    const dest=confine(spot(p,Math.min(475,dist(target,p)+70),a));
    this.effect('arc',p,c,0,.45,{end:dest});
    for(const e of this.active())if(dist(e,p)+dist(e,dest)<dist(p,dest)+35)this.hit(e,62,{stun:.8});
    this.effect('blink',origin,c,55,.38,{end:dest});
    Object.assign(p,dest);p.inv=.66;break}
   case 11:for(let j=0;j<4;j++)this.after(j*.45,()=>this.active().forEach(e=>{this.effect('bolt',e,c,95);this.hit(e,30,{stun:.42})}));break;
   case 12:this.shoot(p,a,740,35,'water',{slow:true,r:22});break;
   case 13:this.area(end,170,41,{stun:2,kind:'ring'});for(const e of this.active())if(dist(end,e)<192)this.effect('bubble',e,c,55,e.stun);break;
   case 14:p.regen=5;p.fire=0;this.heal(10);for(let j=1;j<5;j++)this.after(j,()=>this.heal(10));break;
   case 15:for(let j=0;j<3;j++)this.after(j*.35,()=>this.shoot(origin,a,590,48,'wave',{slow:true,r:115,pierce:true,push:60}));break;
   case 16:this.shoot(p,a,490,43,'rock',{r:25,blast:83,push:65});break;
   case 17:for(let j=0;j<5;j++)this.after(j*.12,()=>this.area(spot(origin,77+j*105,a),77,36,{stun:.8,kind:'spike'}));break;
   case 18:p.rock=true;p.shield=60;p.guard=7;this.area(p,146,26,{push:130});break;
   case 19:for(let j=0;j<3;j++)this.after(j*.53,()=>{this.shake=.21;this.area(p,1300,39,{stun:.62,kind:'quake'});for(const e of this.active())this.effect('spike',e,c,70)});break;
  }
 }

 ai(e,dt){
  const p=this.p;
  tick(e,['wind','flash','stun','slow','burn','cd','lunge'],dt);
  if(e.burn&&(e.tick-=dt)<=0){e.tick=.5;this.hit(e,4,{c:'#f76c23',tick:true})}
  e.moving=false;
  if(e.knock||this.lab&&this.match.passive)return;
  if(this.match?.ai&&(e.stun||this.tether?.enemy===e)){
   e.wind=0;e.plan=null;interruptTower(this.match.ai)
  }
  if(this.tether?.enemy===e){
   if(e.type!==3)Object.assign(e,confine({x:e.x+p.x-p.prevX,y:e.y+p.y-p.prevY}));
   return
  }
  if(e.type===3||e.hp<=0)return;
  if(e.stun){e.plan=null;return}
  const boss=e.type===2,ranged=e.type===1,rank=this.quest??0;
  const damage=n=>this.match?scaleDamage(this,n):this.route?Math.round(n*(.54+.076*rank)):n;
  const target=this.clone&&dist(e,this.clone)<dist(e,p)+150?this.clone:p;
  const d=dist(e,target),a=angle(e,target);
  if(e.plan?.combo!=null&&!e.plan.swung&&e.wind<=blows[e.plan.combo].contact/60){
   e.plan.swung=true;this.sound('melee',e.plan.combo)
  }
  if(e.plan?.throwing&&!e.plan.drawn&&e.wind<=releaseTime-drawTime){
   e.plan.drawn=true;this.sound('drawStar')
  }
  if(this.match&&tactics(this,e,dt,target,d,a))return;
  if(e.wind)return;
  if(e.plan){
   const {mode,loc,dir,r,combo}=e.plan;
   e.attack={at:this.elapsed,dir,mode,combo,range:d,throwing:e.plan.throwing};
   if(combo!=null)e.nextBlow=(combo+1)%3;
   if(e.attack.throwing){
    this.toss(e,dir,d,325+rank*8,damage(15),{c:red,enemy:true,r:11})
   }else if(mode===1){
    for(const spread of boss?[-.20,0,.20]:[0])this.shoot(e,dir+spread,325+rank*8,damage(15),'star',{c:red,enemy:true,r:11})
   }
   else if(mode===2){
    for(let i=0;i<10;i++)this.shoot(e,dir+i*Math.PI/5,307,damage(19),'star',{c:red,enemy:true,r:13})
   }else{
    if(mode===3){
     if(e.skin===2||e.skin===3){this.effect('blink',e,'#ffd398',65,.38,{end:loc,dir:e.face,bank:e.bank,skin:e.skin,type:e.type});Object.assign(e,confine(loc))}
     this.effect('burst',loc,red,r,.4,{enemy:true});this.shake=.13
    }
    else if(combo==null)this.effect('slash',e,red,r,.25,{a:dir});
    if(dist(loc,p)<=r+15&&(combo==null||Math.cos(angle(loc,p)-dir)>-.25))
     this.hurt(damage(boss?28:14),mode===3&&e.skin!==3&&e.skin!==2,mode===3&&dist(loc,p)>6?angle(loc,p):dir,boss||mode===3||combo===2,combo)
   }
   e.plan=null;e.lunge=.2;e.cd=boss?(e.hp<e.max*.5?.72:1.16)+(.18-.037*rank):ranged?1.8:1;return
  }
  e.face=Math.cos(a)>0?1:-1;
  const modes=this.match?.foe.pattern||this.route?.pattern||[3,0,2];
  const mode=ranged&&!(e.ninja!=null&&d<=83)?1:boss?modes[e.turn%modes.length]:0;
  const range=mode===0?(boss?115:83):mode===1?(boss?755:480):950;
  if(d<=range&&e.cd<=0){
   e.wind=(mode===3?1:boss?.79:.55)+(this.route?.rank==='D'?.15:0);
   e.plan={mode,loc:point(mode===3?target:e),dir:a,r:mode===3?123:boss?146:104,duration:e.wind};
   if(mode===0&&e.ninja!=null){e.plan.combo=e.nextBlow??0;e.plan.range=d}
   if(mode===1&&e.ninja!=null)e.plan.throwing=true
   e.turn++;return
  }
  if(d>range*.82||(ranged&&d<200)){
   move(e,(ranged&&d<200?-1:1)*(boss?172:ranged?88:105+rank*6)*dt*(e.slow?.38:1),a);
   e.moving=true
  }
  for(const other of this.enemies)if(other!==e&&dist(e,other)<58)move(e,58*dt,angle(other,e))
 }
 step(dt){
  if(this.result)return;
  snapshot(this.p);
  if(this.crossing){travel(this,dt);stride(this.p);return}
  for(const o of [...this.enemies,this.clone,this.spirit,this.rivalSpirit,...this.squad])snapshot(o);
  if(this.lab)labStep(this);
  const realDt=dt;
  if(!this.v)dt=this.leafStep(dt);
  this.speedRatio=dt/realDt||1;
  this.elapsed+=dt;
  if(this.falls.length)this.falls=this.falls.filter(f=>this.elapsed-f.at<fallDuration);
  for(const o of [this.p,...this.enemies,this.clone,...this.squad])if(o){o.prevX=o.x;o.prevY=o.y}
  const p=this.p,inp=this.input;
  tick(this,['shake','thump','msgTime','sealTime'],dt);
  if(p.knock)advanceLaunch(this,p);
  for(const e of this.enemies)if(e.knock)advanceLaunch(this,e);
  if(!this.sealTime)this.seals=0;
  tick(p,['cast','dash','inv','hurt','fire','guard','regen','haste','aura','chain','pulse','auto'],dt);
  if(!p.guard)p.shield=0;
  if(p.fire>0&&!p.inv)p.hp=Math.max(0,p.hp-dt*4);
  this.cd=this.cd.map(t=>Math.max(t-dt,0));
  const moveSize=Math.hypot(inp.x,inp.y);
  p.moving=!p.knock&&!this.ritual&&!p.rush&&!p.perform&&moveSize>.08;
  if(p.buffered&&this.cd[0]<=.001){
   p.buffered--;this.cast(0)
  }
  for(const i of inp.press)if(i===0)this.tapMelee();else this.cast(i);
  inp.press.clear();
  if(inp.held.has(0))this.cast(0);
  else if(inp.held.has(1))this.cast(1);
  p.charge=!p.knock&&this.v!==0&&inp.held.has(3)&&!p.moving&&!p.dash&&!p.cast&&!p.hurt;
  p.mp=Math.min(this.hero.mp,p.mp+dt*(p.charge?40:this.practice?(this.v?11:19):this.v?4:6));
  if(p.dash){
   if(this.elapsed-(p.lastEcho??-1)>.03){
    this.effect('echo',p,'#85ffff',0,.23,{dir:Math.cos(p.da)<0?-1:1});p.lastEcho=this.elapsed
   }
   move(p,dt*1030,p.da)
  }
  else if(p.moving){
   if(!p.cast&&Math.abs(inp.x)>.1)p.face=Math.sign(inp.x);
   move(p,dt*this.hero.speed*Math.min(1,moveSize)*(p.haste?1.55:1),Math.atan2(inp.y,inp.x))
  }
  this.advanceStrike();
  this.advanceThrow(p);
  if(p.moving&&p.haste&&this.elapsed-(p.lastEcho??-1)>.064){
   this.effect('echo',p,this.color,0,.21,{dir:p.face});p.lastEcho=this.elapsed
  }
  if(!p.knock&&p.haste&&!p.auto&&this.nearest()){
   this.shoot(p,angle(p,this.nearest()),630,16,'blade',{r:25,pierce:true});p.auto=.78
  }
  if(p.aura&&!p.pulse){this.area(p,128,12,{burn:true,kind:'ring'});p.pulse=.55}
  for(const cl of this.squad){
   cl.life-=dt;cl.cd-=dt;
   if(cl.life<=0){this.effect('smoke',cl);continue}
   const en=this.nearest(cl);if(!en)continue;
   cl.face=en.x>cl.x?1:-1;
   if(dist(en,cl)>210)move(cl,dt*138,angle(cl,en));
   if(cl.cd<=0){
    this.drawStar(cl,en);cl.cd=.91
   }
   this.advanceThrow(cl)
  }
  if(this.squad.length)this.squad=this.squad.filter(cl=>cl.life>0);
  if(this.clone){
   const cl=this.clone;
   cl.life-=dt;cl.cd-=dt;const en=this.nearest(cl);
   if(cl.life<=0){this.effect('smoke',cl);this.clone=null}
   else if(en){cl.face=en.x>cl.x?1:-1;if(dist(en,cl)>210)move(cl,dt*151,angle(cl,en));
    if(!cl.fake&&cl.cd<=0){this.drawStar(cl,en);cl.cd=.72}
    this.advanceThrow(cl)
   }
  }
  companion(this,dt);
  if(this.rivalSpirit)rivalCompanion(this,dt);
  const scheduled=this.timers;this.timers=[];
  for(const t of scheduled){t.delay-=dt;if(t.delay<=0)t.fn();else this.timers.push(t)}
  for(const z of this.zones){
   z.life-=dt;z.tick-=dt;
   for(const e of this.active())if(dist(e,z)<174){
    if(dist(e,z)>18&&e.type!==3)move(e,dt*190,angle(e,z));
    if(z.tick<=0)this.hit(e,11,{slow:true})
   }
   if(z.tick<=0)z.tick=.42
  }
  this.zones=this.zones.filter(z=>z.life>0);
  for(const e of this.enemies){this.ai(e,dt);if(this.rampart)blockAdvance(this,e)}
  for(const s of this.shots)this.projectile(s,dt);
  this.shots=this.shots.filter(s=>s.life>0);
  this.fx=this.fx.filter(f=>(f.life-=dt)>0);
  this.enemies=this.active();
  for(const o of [this.p,...this.enemies,this.clone,this.spirit,this.rivalSpirit,...this.squad])stride(o);
  if(this.fx.length>180)this.fx.splice(0,this.fx.length-180);
  if(p.hp<=0){this.drop(p);this.result='lost';return}
  if(this.match&&!this.lab&&!this.enemies.length)this.result='won';
  if(this.route&&!this.enemies.length)checkExit(this)
 }
}
