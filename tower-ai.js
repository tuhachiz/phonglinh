import {arts} from './leaf.js';
import {petTurns,blows} from './motion.js';

const {min,max,hypot,sin,cos,atan2,PI,abs}=Math;
const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const angle=(a,b)=>atan2(b.y-a.y,b.x-a.x);
const clamp=(v,a,b)=>min(b,max(a,v));
const bounded=(x,y)=>({x:clamp(x,82,1198),y:clamp(y,204,580)});
const step=(p,a,d)=>bounded(p.x+cos(a)*d,p.y+sin(a)*d);
const move=(p,a,d)=>Object.assign(p,step(p,a,d));
const tint='#ff7254';

// Only a tower match gets a brain. Ranks here and in the floor picker are zero-based.
export function towerStyle(rank){
 const contracts=[[],[],[],[],[1],[3],[0],[2],[0],[3],[1],[2],[0,1,2,3]];
 const skill=rank/12;
 return {rank,skill,pets:contracts[rank],limit:rank>=9?3:rank>=2?2:1,
  maxMP:rank>=9?130:100,
  reaction:.31-.205*skill,dodgeChance:.19+.71*skill,dodgeCD:5.1-3.25*skill}
}
export function startTower(rank){
 // Keep combat choices independent of particle counts and frame rate.
 let seed=(Math.random()*4294967296)>>>0;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 return {...towerStyle(rank),random,ready:[],side:random()<.5?-1:1,
  nextDodge:0,scan:0,recover:0,callAt:rank>=8&&random()<.4?.9:6-rank*.29,follow:null,
  vx:0,vy:0,turn:0,dodges:0,combos:0,summons:0}
}
export function interruptTower(ai){
 ai.dash=ai.reactionTo=ai.follow=null
}

// Time to closest approach along a visible projectile's heading. Ignore
// outgoing and spent missiles, including piercing hits already resolved.
function danger(g,e,ai){
 const margin=e.type===2?35:22;
 let when=.52+.12*ai.skill,found=null;
 for(const s of g.shots){
  if(s.enemy||s.life<=0||s.touched.has(e))continue;
  const dx=e.x-s.x,dy=e.y-s.y,x=cos(s.a),y=sin(s.a);
  const t=(dx*x+dy*y)/s.speed;
  const width=(s.kind==='sun'?78:s.r)+margin;
  if(t<=0||t>when||t>s.life||abs(dx*y-dy*x)>width+9)continue;
  when=t;found={source:s,dir:s.a,side:true}
 }
 if(ai.rank>=4){
  const away=(o,source,r,delay)=>{
   if(delay<=when&&delay>0&&dist(e,o)<r){
    when=delay;found={source,dir:dist(e,o)<8?angle(g.p,e):angle(o,e),side:false}
   }
  };
  for(const f of g.fx)if(f.kind==='ash')away(f,f,180,f.life-.04);
  const leap=g.spirit?.leap;
  if(leap)away(leap.end,leap,180,leap.d+leap.at-g.spirit.age);
  const rush=g.p.rush;
  if(rush&&!rush.hit.has(e))away(rush.to,rush,162,.33-rush.age);
  const jump=g.p.swoop;
  if(jump&&jump.arc)away(jump.to,jump,190,jump.period-jump.age);
  const strike=g.p.motion;
  if(strike?.i===0&&!strike.resolved){
   const {reach,contact}=blows[strike.combo];
   away(g.p,strike,reach+strike.step*(1-strike.travel),contact/60-(g.elapsed-strike.at))
  }
 }
 return found
}

// Reject short paths into corners. Prefer the side with space left for a
// second step, avoiding walls, hostile landing sites and other firing lanes.
function escape(g,e,ai,hazard){
 const heading=hazard.dir,side=ai.side;
 const offsets=hazard.side?[side*1.57,-side*1.57,side*1.04,-side*1.04,side*2.08,-side*2.08]:
  [0,side*.72,-side*.72,side*1.47,-side*1.47,PI];
 let best=null;
 for(const offset of offsets){
  const a=heading+offset,q=step(e,a,125+ai.skill*62),length=dist(e,q);
  if(length<72)continue;
  const w=g.rampart;
  if(w){
   const nx=(q.x-w.x)*w.nx+(q.y-w.y)*w.ny;
   const before=(e.x-w.x)*w.nx+(e.y-w.y)*w.ny;
   if((nx*before<0||abs(nx)<34)&&abs((q.y-w.y)*w.nx-(q.x-w.x)*w.ny)<w.half+34)continue
  }
  let score=length+.25*min(q.x-82,1198-q.x,q.y-204,580-q.y);
  if(hazard.side)score+=.5*abs((q.x-e.x)*sin(heading)-(q.y-e.y)*cos(heading));
  else score+=.24*length*cos(offset);
  for(const s of g.shots)if(!s.enemy&&s.life>0){
   const dx=q.x-s.x,dy=q.y-s.y;
   if(dx*cos(s.a)+dy*sin(s.a)>0&&abs(dx*sin(s.a)-dy*cos(s.a))<s.r+37)score-=85
  }
  if(g.spirit?.leap&&dist(q,g.spirit.leap.end)<150)score-=130;
  if(!best||score>best.score)best={a:angle(e,q),length,score}
 }
 return best
}
function evade(g,e,ai,dt){
 const now=g.elapsed;
 if(!ai.dash&&now>=ai.nextDodge&&now>=ai.scan){
  ai.scan=now+.044;
  const hazard=danger(g,e,ai);
  if(!hazard)ai.reactionTo=null;
  else if(!ai.reactionTo){
   if(ai.random()<ai.dodgeChance)ai.reactionTo={at:now+ai.reaction,source:hazard.source};
   else ai.nextDodge=now+.65
  }else if(now>=ai.reactionTo.at){
   const road=ai.reactionTo.source===hazard.source?escape(g,e,ai,hazard):null;
   ai.reactionTo=null;
   if(road){
    ai.dash={...road,t:0,period:.265-.058*ai.skill};
    ai.nextDodge=now+ai.dodgeCD;ai.side*=-1;ai.dodges++;
    g.effect('smoke',e,tint,42,.29);
    g.effect('dash',e,tint,road.length,.29,{a:road.a});
    g.sound('dash')
   }
  }
 }
 const dash=ai.dash;
 if(!dash)return false;
 const ease=t=>1-(1-min(1,t/dash.period))**2;
 const old=ease(dash.t);dash.t+=dt;
 // Physical movement only. Slow, stun, walls and overlapping hits still work.
 move(e,dash.a,(ease(dash.t)-old)*dash.length*(e.slow?.48:1));
 e.moving=true;e.face=g.p.x>e.x?1:-1;
 if(dash.t>=dash.period){ai.dash=null;ai.recover=now+.23}
 return true
}

// Pair a spread with a focused shot, a gap closer with an area attack,
// or flush a stationary target out of a marked area with a volley.
const links={
 4:[5,6,23,9],5:[4,6,19,23],6:[10,4,5,21],9:[23,4],10:[25,18,16,19,6,21],
 16:[10,18,25,21],18:[10,16,19,25],19:[5,18,10],21:[10,16,6,25],
 23:[9,4,5],25:[21,18,10,16,6]
};
function available(ai,e,i,d,now){
 return (ai.ready[i]||0)<=now&&e.mp>=arts[i].cost&&
  (i===25?d<=207:i===10?d<=635:d<965)
}
function chooseArt(g,e,d,from){
 const {ai,foe}=g.match;
 let best=-Infinity,choice=null;
 for(const i of foe.spells){
  if(!available(ai,e,i,d,g.elapsed))continue;
  const order=from==null?-1:links[from].indexOf(i);
  if(from!=null&&order<0)continue;
  let score=ai.random()*.85+(order>=0?1.8-order*.33:0);
  if(i===ai.last)score-=1.7;
  if(i===25)score+=2.7;
  if(i===10&&d>205&&d<565)score+=.93;
  if(i===6&&ai.rank===12&&from==null&&d<600)score+=1.14;
  if(i===23&&(g.rampart||d<165||g.ritual))score+=1.25;
  if([5,6,9,18,19].includes(i)&&hypot(ai.vx,ai.vy)>105)score+=.88;
  if(i===4&&d>254)score+=.65;
  if(i===21&&d>300&&!g.rampart)score+=.99;
  if(i===16&&d>330)score+=.73;
  if(g.rivalSpirit?.leap&&[4,10,16,18,21].includes(i))score+=.76;
  if(score>best){choice=i;best=score}
 }
 return choice
}
function contract(g,e,d){
 const ai=g.match.ai;
 if(!ai.pets.length||g.rivalSpirit||g.elapsed<ai.callAt)return null;
 // The final guardian adapts its contract to the duel.
 const k=ai.pets.length===1?ai.pets[0]:e.hp<e.max*.36?2:d<235?0:
  hypot(ai.vx,ai.vy)>105||d>535?1:3;
 if(k===2&&e.hp>e.max*.86)return null;
 return k+30
}
export function observe(g,dt,target){
 const ai=g.match.ai;
 if(!dt)return;
 if(ai.target!==target){ai.target=target;ai.vx=ai.vy=ai.turn=0}
 const k=min(1,dt*8);
 // Only sample motion already visible in the arena. Reject teleport jumps.
 const vx=(target.x-target.prevX)/dt,vy=(target.y-target.prevY)/dt;
 const speed=hypot(vx,vy),moving=speed<410;
 // Judge a steady circling opponent by observed turn rate. A quick stop,
 // decoy or direction change can still bait a miss once a seal begins.
 const turn=moving&&speed>90&&hypot(ai.vx,ai.vy)>90?
  (ai.vx*vy-ai.vy*vx)*8/(speed*speed):0;
 ai.turn+=min(1,dt*4)*(clamp(turn,-2.2,2.2)-ai.turn);
 ai.vx+=k*((moving?vx:0)-ai.vx);
 ai.vy+=k*((moving?vy:0)-ai.vy)
}
function steer(g,e,dt,a,d,waiting){
 const ai=g.match.ai;
 if((e.cd<.26&&!waiting)||d>750)return false;
 const prefer=e.type===1?390:e.type===2?181:141;
 const flank=clamp(1.55+(prefer-d)*.004,.58,2.62);
 let dir=a+ai.side*flank;
 const test=step(e,dir,55);
 if(dist(e,test)<36){
  ai.side*=-1;dir=a+ai.side*flank
 }
 move(e,dir,dt*(100+78*ai.skill)*(e.slow?.38:1));
 e.face=cos(a)<0?-1:1;e.moving=true;
 return true
}
// true consumes a movement tick, false hands control to the regular attack
// pattern. A cast request always goes through the shared seal windup.
export function towerDecision(g,e,dt,target,d,a){
 const {ai}=g.match,now=g.elapsed;
 if(evade(g,e,ai,dt)||now<ai.recover)return true;
 // The upper floors can hold a cast briefly to sidestep before committing.
 if(ai.reactionTo&&ai.rank>=5)return true;
 if(ai.follow&&now>ai.follow.until)ai.follow=null;
 const waiting=!!ai.follow;
 if(e.spellCD>0||(e.attack&&now-e.attack.at<.33))
  return steer(g,e,dt,a,d,waiting)||waiting;
 let art=null,chain=1;
 if(waiting){
  art=chooseArt(g,e,d,ai.follow.from);
  if(art!=null)chain=ai.follow.count+1;
  else if(now<ai.follow.until){steer(g,e,dt,a,d,true);return true}
  ai.follow=null
 }
 if(art==null){
  const call=contract(g,e,d);
  if(call!=null){
   // Save chakra for the contract while using ordinary attacks.
   if(e.mp<arts[call].cost)return false;
   art=call
  }else art=chooseArt(g,e,d,null)
 }
 if(art==null)return false;
 const lead=ai.rank<4?0:ai.skill*min(ai.rank>=9?1.08:.68,.48+d/820);
 const curve=ai.rank>=9?ai.turn:0;
 const forward=abs(curve)>.05?sin(lead*curve)/curve:lead;
 const side=abs(curve)>.05?(1-cos(lead*curve))/curve:0;
 const aim=bounded(target.x+forward*ai.vx-side*ai.vy,target.y+forward*ai.vy+side*ai.vx);
 const summon=art>=30;
 const dir=angle(e,aim);
 const loc=summon?step(e,dir+(art===32?PI:0),80):art===23?aim:{x:e.x,y:e.y};
 ai.ready[art]=now+arts[art].cd;
 if(summon)ai.callAt=ai.ready[art];
 return {art,dir,loc,chain}
}
export function towerRelease(g,e,plan){
 const {ai,foe}=g.match,{art,chain,loc}=plan;
 const now=g.elapsed;
 ai.last=art;
 if(chain===2)ai.combos++;
 if(art>=30){
  const species=art-30;
  g.rivalSpirit={...loc,enemy:true,species,face:e.face,c:tint,age:0,
   life:species===2?8:7,attack:0,turn:0,trigger:.57};
  ai.summons++;
  g.effect('seal',loc,tint,103,.71);g.effect('smoke',loc,tint,93,.57);
  e.spellCD=1.13;e.cd=.86;return
 }
 // Re-evaluate range and resources after each hit; an opening does not
 // guarantee the next link, and crowd control breaks the string.
 const chance=.35+ai.skill*.61;
 const next=foe.spells.some(i=>links[art].includes(i)&&
  (ai.ready[i]||0)<=now+1&&e.mp+10>=arts[i].cost);
 if(chain<ai.limit&&next&&ai.random()<chance){
  e.spellCD=.61-.24*ai.skill;
  ai.follow={from:art,count:chain,until:now+1.12};
 }else{
  e.spellCD=chain>1?2.65-.35*ai.skill:3.55-1.74*ai.skill;
  if(chain>1){ai.recover=now+.49;e.cd=1.23}
 }
 ai.side*=-1
}

// The rival and the player each own one independent contract. Attack points
// lock before a leap, so a decoy, substitution or a sidestep can counter it.
const pace=[155,302,254,206],period=[.88,.56,0,.71],radius=[142,78,0,98];
export function rivalCompanion(g,dt){
 const s=g.rivalSpirit;
 if(!s)return;
 const owner=g.enemies[0],k=s.species;
 s.age+=dt;s.life-=dt;s.trigger-=dt;s.attack=max(0,s.attack-dt);
 if(s.life<=0||!owner||owner.hp<=0){
  g.effect('smoke',s,s.c,54,.32);g.rivalSpirit=null;return
 }
 if(s.age<.29)return;
 if(s.leap){
  const l=s.leap,u=min(1,(s.age-l.at)/l.d),v=u*u*(3-2*u);
  s.x=l.x+(l.end.x-l.x)*v;s.y=l.y+(l.end.y-l.y)*v;
  s.height=[98,37,0,19][k]*sin(PI*u);
  if(u>=1){
   s.leap=null;s.height=0;s.attack=.36;
   if(k===0){
    g.effect('ring',s,tint,l.r,.45);g.effect('rubble',s,tint,116,.47);g.shake=.08
   }else g.effect('slash',s,tint,l.r,.34,{a:angle(l,s)});
   if(dist(g.p,s)<l.r){
    const before=g.p.hp;
    g.hurt([13,8,0,15][k],false,dist(s,g.p)>8?angle(s,g.p):angle(l,s),k===0);
    if(k===3&&g.p.hp<before)g.effect('coil',g.p,tint,54,.5,{enemy:g.p})
   }
  }
  return
 }
 const target=k===2?owner:g.clone&&dist(s,g.clone)<dist(s,g.p)+95?g.clone:g.p;
 const d=dist(s,target),a=angle(s,target);
 s.face=cos(a)<0?-1:1;
 s.moving=d>(k===2?82:105)&&s.attack<=0;
 if(s.moving)move(s,a,dt*pace[k]);
 if(s.trigger>0||s.turn>=petTurns[k])return;
 if(k===2){
  if(d>175)return;
  const amount=min(8,owner.max-owner.hp);
  if(amount>0){
   owner.hp+=amount;g.label(owner,'+'+amount,'#abff9c');
   g.effect('ring',owner,'#8afd9c',68,.5);g.effect('arc',s,'#8afd9c',0,.32,{end:{x:owner.x,y:owner.y}})
  }
  s.attack=.58
 }else{
  if(d>470)return;
  s.leap={x:s.x,y:s.y,end:step(target,a+PI,14),at:s.age,d:period[k],r:radius[k]};
  s.moving=false
 }
 s.trigger=[2.03,1.62,1.51,1.94][k];s.turn++
}
