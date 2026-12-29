// Sprite frames and effects in a 1280 x 720 logical viewport.

let cvs=document.querySelector('#field'),c=cvs.getContext('2d');
const tau=Math.PI*2,white='#fffdf1',red='#ff4531',gold='#ffd760',ink='#221b2d',blue='#40dfff';
const loaded=new Map();
function asset(name){
 if(!loaded.has(name)){
  let img=new Image();img.src=name+'.webp';loaded.set(name,img.decode().then(()=>img).catch(e=>{loaded.delete(name);throw e}))
 }
 return loaded.get(name)
}
import {throwBank,releaseTime,throwDuration,throwPose,throwHeights,throwPivots,steel,drawWind,flightPoint,spinAngle} from './shuriken.js';
import {blows,comboPose,comboBank,sprint,adversary,familiar,heroHeights,heroPivots,samplePosition,heroBank,petBank,mobBank} from './motion.js';
import {guardBank} from './road.js';
import {moves} from './motion-atlas.js';
import {restBank,downKey,idlePose,fallPose,fallDuration,hitBank} from './stance.js';
import {shinobi,closeup,poses,transition} from './hands.js';
import {arts,signs,meaning} from './leaf.js';
let mudra,zodiac;
let actors=[],foes,grounds=[],simple=false,clock=0,sub=0,blend=1;
const {sin,cos,PI,abs,min,max}=Math,unit=n=>min(1,max(0,n)),out=t=>1-(1-unit(t))**3;
const frac=n=>n-Math.floor(n),noise=i=>frac(sin(i*126.71+731)*43174.55);
const themes=[
 ['#076b76','#15d6aa','#b2ffda'],['#a6231b','#ff6923','#fff694'],['#5420af','#af63ff','#ccfaff'],
 ['#1346a7','#159ff7','#8cffff'],['#6b3824','#db8128','#ffdc73']
];
let palette=themes[0],beasts,terrain;
const bounds=[
 [11,55,275,244],[317,34,299,271],[637,52,288,257],[964,9,266,296],
 [0,332,313,254],[315,332,312,251],[636,314,300,294],[939,316,315,289],
 [0,613,308,305],[309,620,315,298],[626,648,314,258],[941,613,313,310],
 [0,920,302,334],[307,927,318,319],[625,985,314,260],[941,925,313,300]
];
// Load only the selected fighter, active contracts and the current route.
const banks=new Map();
async function loadMotion(key){
 if(banks.has(key))return;
 try{
  const source=await asset('move-'+key);
  banks.set(key,moves[key].map(([x,y,width,height])=>({source,x,y,width,height})))
 }catch{
  // A stale/missing strip must not block a fight. The base atlas still has
  // an idle and strike pose. A later visit can retry the missing strip.
  if(/^(pet|mob|boss)/.test(key))await baseBeasts()
 }
}
function loadFighter(key){
 const extra=key.startsWith('hero')?[hitBank,comboBank,throwBank].map(bank=>loadMotion(bank(Number(key.slice(4))))):[];
 return Promise.all([loadMotion(key),loadMotion(downKey(key)[0]),...extra])
}
export function prepareBeasts(ids=[0,1,2,3]){
 return Promise.all(ids.map(k=>loadMotion(petBank(k))))
}
async function baseBeasts(){
 if(!beasts){
  const source=await asset('spirits');
  beasts=bounds.map(([x,y,width,height])=>({source,x,y,width,height}))
 }
}
export async function prepareMatch(g){
 const {foe}=g.match;
 const [scene]=await Promise.all([
  asset('arena'+(foe.arena||'')),loadFighter(foe.bank),
  g.match.ai?prepareBeasts(g.match.ai.pets):null,
  foe.hero!=null?frames('actor'+foe.hero).then(row=>actors[foe.hero]=row):null,
  !foes&&foe.skin==null?frames('opponents').then(row=>foes=row):null
 ]);
 g.match.scene=scene
}
export async function preparePath(q){
 const roster=new Set(q.groups.flat().map(skin=>guardBank(q,skin)));
 roster.add(q.bank);
 const [lane,lair]=await Promise.all([asset('road'+q.road),asset('arena'+(q.arena||'')),...[...roster].map(loadFighter)]);
 for(const key of loaded.keys())if(key.startsWith('road')&&key!=='road'+q.road)loaded.delete(key);
 terrain={lane,lair}
}
import {atlas} from './atlas.js';
async function frames(name){
 const source=await asset(name);
 return atlas[name].map(([x,y,width,height])=>({source,x,y,width,height}))
}
export async function prepareHands(){
 if(!mudra)mudra=await frames('stances')
}
export function drawStudent(canvas,h,rig,time){
 if(!mudra)return;
 const ctx=canvas.getContext('2d'),{width:w,height:height}=canvas;
 ctx.clearRect(0,0,w,height);ctx.save();
 ctx.translate(w*.5-12*height/81,height*1.28);
 shinobi(ctx,mudra[h*2],rig,h,height/0.81,1,Math.sin(time*4));
 ctx.restore()
}
export async function prepare(v,h,practice=false,quest=null){
 const name='arena'+((quest?.arena??v)||'');
 const [scene,hero,opponents,marks]=await Promise.all([
  asset(name),actors[h]||frames('actor'+h),practice||quest?.skin!=null?null:(foes||frames('opponents')),
  v===0?asset('zodiac'):null,v===0?prepareHands():null,quest?preparePath(quest):null,loadFighter(heroBank(h))
 ]);
 // Keep only the current full-resolution backdrop in the in-memory cache.
 for(const key of loaded.keys())if(key.startsWith('arena')&&key!==name)loaded.delete(key);
 grounds=[];grounds[v]=scene;
 actors[h]=hero;
 if(opponents)foes=opponents;
 if(marks)zodiac=marks;
}

function at(x,y,fn){c.save();c.translate(x,y);fn();c.restore()}
function ellipse(x,y,rx,ry,col,line=0){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);
 if(line){c.strokeStyle=col;c.lineWidth=line;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function path(points,col,l=0){
 c.beginPath();for(const p of points)c.lineTo(...p);
 if(l){c.strokeStyle=col;c.lineWidth=l;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function text(x,y,s,color=white,size=20){
 c.textAlign='center';c.font='700 '+size+'px Nunito,sans-serif';c.lineWidth=5;c.strokeStyle='#22182b';
 c.strokeText(s,x,y);c.fillStyle=color;c.fillText(s,x,y)
}
function rays(r,n,c1,seed=0){
 for(let k=0;k<n;k++){
  let a=tau*k/n+seed,d=r*(.86+.18*Math.sin(k*1.78+seed));
  path([[Math.cos(a)*d*.63,Math.sin(a)*d*.63],[Math.cos(a)*d,Math.sin(a)*d]],c1,3)
 }
}
function enemiesTelegraph(e){
 if(!e.plan||e.stun)return;
 const {loc,dir,r,mode,duration}=e.plan;
 const t=1-e.wind/duration;
 at(loc.x,loc.y,()=>{
  if(mode===4){
   const r=69+8*t;
   light(0,0,r*1.24,'#f462ab',.39,.55);
   ellipse(0,0,r,r*.51,'#4515346e');
   arc(0,0,r,-PI/2,t*tau,'#ffc9f0',4,.51);
   arc(0,0,r*.77,t*5,tau*.84,'#ff71ba',3,.51);
   for(let k=0;k<6;k++){
    const a=t*2+k*tau/6;
    shard(r*cos(a),r*.51*sin(a),a,10,4,'#fff0bf')
   }
  }else if(mode===1&&e.plan.art!=null){
   const id=e.plan.art,spread=({5:.24,6:.155,9:.28,18:.19,19:PI/11})[id];
   const count=spread?(id===19||id===6?2:1):0;
   const len=e.plan.end?Math.hypot(e.plan.end.x-e.x,e.plan.end.y-e.y):1020;
   const width=({4:72,10:54,16:51,21:54})[id]||18;
   for(let k=-count;k<=count;k++){
    c.save();c.rotate(dir+(spread||0)*k);
    c.fillStyle='#aa0f233d';c.fillRect(0,-width,len,2*width);
    c.fillStyle='#ff574c';c.fillRect(0,-2,len*t,4);
    c.restore()
   }
  }else if(mode===1){
   if(e.type===2)for(const side of [-1,1])path([[0,0],[830*cos(dir+side*.20),830*sin(dir+side*.20)]],'#d82d385a',13);
   c.rotate(dir);c.fillStyle='#9a0f1e77';c.fillRect(0,-14,830,28);c.fillStyle='#ff5444';c.fillRect(0,-3,t*830,6)
  }else{
   ellipse(0,0,r,r,'#8f0b1a45');ellipse(0,0,r*t,r*t,'#ff402e66');
   ellipse(0,0,r,r,'#bc1e29',4);ellipse(0,0,r-4,r-4,'#ffdfab',2);
   if(mode===2)rays(160,10,red,dir)
  }
 })
}

// Reuse baked falloff textures. No full-screen blur pass per particle.
const lights=new Map();
function light(x,y,r,col,strength=.8,sy=1){
 if(r<=0||strength<=0)return;
 if(!lights.has(col)){
  const a=document.createElement('canvas');a.width=a.height=128;
  const q=a.getContext('2d'),f=q.createRadialGradient(64,64,0,64,64,64);
  f.addColorStop(0,col);f.addColorStop(.4,col+'80');f.addColorStop(1,col+'00');
  q.fillStyle=f;q.fillRect(0,0,128,128);lights.set(col,a)
 }
 const old=c.globalAlpha;c.globalAlpha*=unit(strength);
 c.drawImage(lights.get(col),x-r,y-r*sy,2*r,2*r*sy);c.globalAlpha=old
}
function arc(x,y,r,start,len,col,width,s=1){
 if(r<=0||width<=0)return;
 c.beginPath();c.ellipse(x,y,r,r*s,0,start,start+len);c.lineWidth=width;c.strokeStyle=col;c.stroke()
}
function shard(x,y,ang,len,w,col){
 const vx=cos(ang),vy=sin(ang);
 path([[x+len*vx,y+len*vy],[x-vy*w,y+vx*w],[x-len*vx*.38,y-len*vy*.38],[x+vy*w,y-vx*w]],col)
}
// Tapered ink ribbons, usable as slashes, waves and spiralling air currents.
function ribbon(cx,cy,r,s,a,len,w,col,lift=0){
 if(r<=0)return;
 const n=18;
 c.beginPath();
 for(let k=0;k<=n;k++){
  const u=k/n,b=a+u*len;
  c.lineTo(cx+cos(b)*r,cy+sin(b)*r*s-lift*u)
 }
 for(let k=n;k>=0;k--){
  const u=k/n,b=a+u*len,d=r-w*sin(PI*u);
  c.lineTo(cx+cos(b)*d,cy+sin(b)*d*s-lift*u)
 }
 c.fillStyle=col;c.fill()
}
function swirl(x,y,r,s,u,col,width=4){
 for(let k=0;k<3;k++){
  const a=k*tau/3+u;
  ribbon(x,y,r,s,a,1.88,width,col);
  ribbon(x,y,r*.93,s,a-.15,1.5,width*.43,white)
 }
}
function grit(x,y,r,u,seed,col,n=16,gravity=64){
 for(let k=0;k<n;k+=simple?2:1){
  const t=unit(u*(.85+noise(k+seed)*.45)),a=seed+2.4*k;
  const d=(.3+noise(14*k+seed)*.8)*r*(1-(1-t)**2);
  const xx=x+d*cos(a),yy=y+d*sin(a)*.78+gravity*t*t;
  shard(xx,yy,a+t*1.1,2+(1-t)*r*.13,1+(1-t)*2,k%3?col:white)
 }
}
function plume(x,y,r,t,seed,col='#fff0cd'){
 const alpha=c.globalAlpha;
 for(let i=0;i<(simple?4:9);i++){
  let a=seed+i*2.4,q=noise(seed+i),s=r*(.12+.18*q)*(.66+t);
  const dx=x+cos(a)*r*out(t)*(.3+q*.64),dy=y+sin(a)*r*.31*out(t)-t*r*(.34+q*.42);
  c.globalAlpha=alpha*.68*(1-t);
  ellipse(dx,dy,s,s*.89,'#79616b');ellipse(dx,dy-4,s,s*.87,col)
 }
 c.globalAlpha=alpha
}
function stone(x,y,r,a){
 at(x,y,()=>{
  c.rotate(a);c.scale(r/20,r/20);
  path([[-23,-9],[-4,-23],[16,-18],[23,8],[5,22],[-15,15]],'#452731');
  path([[-20,-8],[-3,-20],[14,-15],[20,7],[3,19],[-13,13]],'#89412c');
  path([[-20,-8],[-3,-20],[14,-15],[6,1],[-13,13]],'#c7763b');
  path([[-20,-8],[-3,-20],[14,-15],[3,-11]],'#ffe996');
  path([[14,-15],[6,1],[3,19],[10,1]],'#f39a32')
 })
}
function flame(x,y,r,phase){
 const s=sin(phase)*r*.57;
 c.beginPath();c.moveTo(x-r,y);
 c.bezierCurveTo(x-1.35*r,y-r,x+s,y-2.1*r,x+s,y-3.8*r);
 c.bezierCurveTo(x+r*.5,y-2.4*r,x+r*1.68,y-.9*r,x+r,y);
 c.quadraticCurveTo(x,y+1.2*r,x-r,y);c.fillStyle='#fb4114';c.fill();
 path([[x-r*.79,y],[x+s*.65,y-2.7*r],[x+r*.79,y],[x,y+r*.4]],'#ffb518');
 ellipse(x,y-r*.39,.46*r,.85*r,'#fff5ab')
}
function halo(o,front){
 const z=clock,sign=front?1:-1;
 if(o.charge||o.haste||o.regen){
  const color=o.haste?'#59ffc6':o.regen?'#5cffb0':'#32d5ff';
  if(!front){
   light(0,-48,95,color,.9);
   for(let k=0;k<3;k++){
    const t=frac(z*1.8+k/3);arc(0,0,29+t*47,0,tau,color,4*(1-t),.32)
   }
  }
  for(let k=0;k<12;k++){
   const t=frac(z*(1+noise(k)*.45)+k*.33),a=z*4+k*1.92;
   if(sin(a)*sign<0)continue;
   const x=cos(a)*(32+t*31),y=-t*121;
   if(o.regen){path([[x-4,y],[x+4,y]],'#bcfff0',2);path([[x,y+4],[x,y-4]],'#bcfff0',2)}
   else shard(x,y,-1.57+cos(a)*.24,7+21*(1-t),2*(1-t),k%3?color:white)
  }
  for(let k=0;k<2;k++){
   const t=frac(z*1.35+k/2);
   ribbon(0,-9-t*64,56-t*10,.27,front?0:PI,PI,5,color,19)
  }
 }
 if(o.aura){
  if(!front){light(0,0,145,'#ff570c',.56,.65);swirl(0,0,125,.82,z*3,'#ff6729',11)}
  for(let k=0;k<16;k++){
   const a=k*tau/16+z*1.86;if(sin(a)*sign<0)continue;
   flame(121*cos(a),95*sin(a),8+3*sin(k+z*14),z*10+k)
  }
 }
 if(o.shield){
  const rock=o.rock;
  if(!front){light(0,-46,85,rock?'#ff993b':'#55faff');ellipse(0,-46,54,57,rock?'#ff993b33':'#55faff33')}
  else{
   const col=rock?'#ffda83':'#9effff';
   for(let i=0;i<6;i++)arc(0,-46,55,z*1.2+i*PI/3,.91,col,3,1.04);
   for(let i=0;i<3;i++){
    const a=z*2+i*tau/3,x=52*cos(a),y=-41+30*sin(a);
    if(rock)stone(x,y,10,z*4+i);else shard(x,y,z*5,9,4,white)
   }
   text(0,-109,'+'+o.shield,col,16)
  }
 }
}
function drawSprite(img,x,y,height,face=1,rotation=0,pivot=.5){
 const w=img.width*height/img.height;
 c.save();c.translate(x,y);c.rotate(rotation);c.scale(face,1);
 c.drawImage(img.source,img.x,img.y,img.width,img.height,-w*pivot,-height,w,height);c.restore()
}
const sizes=[.94,.985,.94,.985,1,.99,.96,.96,.79,.96,1,.76];
const classic={idle:4,fist:9,foot:10,palm:7};
const fallback=[4,6,9,10,8,8,0,1,2,2,3,1];
function fighter(h,key,x,y,face,tilt=0){
 const art=banks.get(heroBank(h))?.[key];
 if(art)drawSprite(art,x,y,heroHeights[key],face,tilt,heroPivots[key]);
 else{
  const pose=classic[key]??fallback[key]??4;
  drawSprite(actors[h][pose],x,y,sizes[pose]*100,face,tilt)
 }
}
// Ground the feet at the same point across all three breathing drawings.
const stancePivot=[.606,.65,.65];
function resting(o,g,n){
 const other=o.ninja!=null,phase=n*.21+(other?.46:o===g.p?0:.24);
 const tired=o.hp<(other?o.max:g.hero.hp)*.25;
 const b=idlePose(clock,n,phase,tired),d=o.face;
 const img=banks.get(restBank(n))?.[b.frame];
 if(!img){fighter(n,'idle',0,0,d,d*b.lean);return}
 c.save();
 c.scale(1,simple?1+(b.height-1)*.48:b.height);
 drawSprite(img,0,0,100,d,d*b.lean*(simple?.45:1),stancePivot[n]);
 c.restore();
 // Short, staggered glints follow the cloth on the exhale, never the hitbox.
 if(!simple&&o===g.p){
  const u=frac(clock/(tired?1.52:2.61)+phase);
  if(u>.46){
   const t=(u-.46)/.54;
   c.save();c.globalAlpha*=.67*sin(t*PI);
   const tint=['#ffad60','#f8a6ff','#7afffd'][n];
   for(let j=0;j<3;j++){
    const x=-d*(37+t*(26+7*j)),y=-48-t*(28+8*j)+sin(t*7+j*3)*6+6*j;
    shard(x,y,-d*.52,3.8-1.6*t,1.6,tint)
   }
   c.restore()
  }
 }
}
// The pivot tracks the planted ankle in the snap kick, then the hips
// during the jump. Splitting these is important for the long scarves.
const kickPivots=[.56,.51,.37,.29,.52,.54,.55,.494,.448,.53];
const kickHeights=[97,100,98,96,91,82,85,86,78,76];
const kickFallback=[0,3,'foot','foot',0,5,3,'foot','foot',5];
const accents=['#ff7954','#df91ff','#4deee4'];
function meleeArt(n,combo,age,a,range){
 const pose=comboPose(combo,age,range);
 const {phase,key,drive}=pose,fin=combo===2;
 const dir=cos(a)<0?-1:1,accent=accents[n];
 const x=pose.dx*(.46+.54*abs(cos(a)));
 const y=pose.dy*(simple?.68:1)+pose.dx*sin(a)*.59;
 const tilt=pose.tilt*(simple?.45:1)+sin(a)*.14*drive;
 const img=combo&&key>=0?banks.get(comboBank(n))?.[key]:null;
 const draw=(dx,dy)=>{
  if(img)drawSprite(img,dx,dy,kickHeights[key],1,tilt,kickPivots[key]);
  else fighter(n,combo===0?key:key<0?-key:kickFallback[key],dx,dy,1,tilt)
 };
 c.save();c.scale(dir,1);
 if(fin){
  const t=phase+10;
  if(t>=3&&t<16)plume(-18,0,27,(t-3)/13,3);
  if(t>=19)plume(12,0,19,(t-19)/8,7);
  if(!simple&&pose.lift>.18){
   c.save();
   const alpha=c.globalAlpha;
   for(let k=2;k>=1;k--){
    c.globalAlpha=alpha*(k===2?.08:.16)*pose.lift;
    draw(x-k*14,y+(phase<3?5:-3)*k)
   }
   c.restore()
  }
 }
 // Motion streaks follow the elbow or leg from behind. Leave the face,
 // fist, contact point and the stance of the other player unobscured.
 const start=fin?-2:-3,stop=fin?10:7;
 if(phase>start&&phase<stop){
  const u=out((phase-start)/(2-start)),fade=1-unit((phase-1)/(stop-1));
  c.save();c.translate(x,y);c.rotate(tilt);
  c.globalAlpha*=fade*(simple?.67:1);
  if(combo===0){
   for(let i=-1;i<=1;i++){
    const front=14+40*u-i*i*7;
    shard(front-19,-41+i*8,-.055,22*u,2.8*u,i?accent:white)
   }
  }else if(combo===1){
   // A short upward crescent leading to a waist-high horizontal snap.
   const start=1.31-.32*u;
   ribbon(6,-36,67,.74,start,-1.61*u,10,accent);
   ribbon(6,-36,65,.74,start-.11,-1.48*u,4.7,white);
   if(!simple)ribbon(6,-36,74,.74,start-.19,-1.32*u,2,white)
  }else{
   const sweep=phase<3?0:unit((phase-3)/5);
   c.translate(6,-22);c.rotate(-.54+.49*sweep);
   for(let i=-2;i<=2;i++){
    const end=60*u-i*i*8;
    shard(end-51*u,8*i,0,51*u,(i===0?7:3.2)*u,i%2?accent:gold);
    if(!simple)shard(end-37*u,8*i,0,38*u,1.8*u,white)
   }
   ribbon(6,5,65,.87,1.46,-1.95*u,14,gold);
   ribbon(6,5,64,.87,1.38,-1.8*u,6,white)
  }
  c.restore()
 }
 draw(x,y);
 c.restore()
}
// Draw the actual weapon on the pulling hand, then let the projectile
// take over on the release frame. The same strip handles either facing.
function throwArt(n,age,a,enemy=false,explosive=false){
 const d=cos(a)<0?-1:1,pose=throwPose(n,age,a);
 const {t,key,dx,dy,tilt,radius,x,y}=pose;
 const tint=explosive?'#ffa64a':enemy?'#ff7870':'#77e1ff';
 const img=banks.get(throwBank(n))?.[key];
 c.save();c.scale(d,1);
 if(!simple&&t>10&&t<21){
  const wind=unit((t-10)/9);
  c.save();c.globalAlpha*=sin(PI*wind)*.76;
  ribbon(-1,-43,58,.87,-2.14+.87*wind,2.25*out(wind*1.55),6,tint);
  ribbon(-1,-43,58,.87,-2.14+wind,2.23*out(wind*1.45),2.25,white);
  c.restore()
 }
 if(img)drawSprite(img,dx,dy,throwHeights[key],1,tilt,throwPivots[key]);
 else fighter(n,key<0?0:key<2?1:key<4?3:key===4?'palm':5,dx,dy,1,tilt);
 if(key>=0&&key<4&&radius>0){
  if(!simple&&t>4&&t<10){
   const u=(t-4)/6;
   ribbon(-12,-41,29,1,.58*PI+.74*u,1.12,4*sin(PI*u),tint)
  }
  at(x,y,()=>{
   light(0,0,radius*1.7,tint,.38);
   steel(c,radius,.37-.055*(15-t),enemy,explosive,simple);
   if(!simple&&t<9){
    const glint=sin(PI*unit((t-3)/6));
    shard(-6,-10,1.82,13*glint,1.9*glint,white);
    shard(-6,-10,.25,8*glint,1.6*glint,white)
   }
  })
 }else if(key===4){
  const u=unit((t-15)/5);
  light(x-8,y,22,tint,.43*(1-u));
  if(!simple)for(const side of [-1,1]){
   shard(x-8+u*10,y+side*(6+u*5),.2*sin(a),14*(1-u),1.7*(1-u),white)
  }
 }
 c.restore()
}
function heroPose(o,g,clone,pos){
 if(!clone&&g.ritual){weaving(g);return}
 if(!clone&&o.rush){rushArt(o,g);return}
 if(!clone&&o.perform){performanceArt(o,g);return}
 const z=clock,m=o.motion,age=m?z-m.at:5;
 let n=4,x=0,y=-1.18*sin(z*4.2),dir=o.face,tilt=0;
 if(m?.i===1&&age<throwDuration){
  throwArt(g.h,age,m.a,false,m.explosive);return
 }
 if(o.impact&&z-o.impact.at<.16&&age>.12&&!(m?.i===0&&age<blows[m.combo].end/60)){
  fighter(g.h,4,0,0,dir);return
 }
 if(o.charge){n=5;y=-2+2*cos(z*8)}
 else if(m&&m.i===2&&age<.26){
  n=age<.174?11:8;dir=cos(o.da)<0?-1:1;y=-8*sin(PI*age/.26)
 }else if(m?.i===0&&age<blows[m.combo].end/60){
  meleeArt(g.h,m.combo,age,m.a,m.range);return
 }else if(m&&m.i>=4&&age<(m.i===7?.63:.46)){
  const u=age/(m.i===7?.63:.46);
  dir=m.dir;
  if(m.i===8&&g.h===1){
   n=[11,9,10,9][min(3,Math.floor(u*4))];x=dir*18*sin(PI*3*u);y=-14*abs(sin(PI*3*u))
  }else if(m.i===6&&g.v===2){n=u<.46?11:8;y=-6*sin(PI*u)}
  else{
   n=u<.22?5:u<.37?6:u<.83?(m.i===8?5:7):4;
   const release=sin(PI*unit((u-.25)/.75));
   x=dir*(-5*sin(PI*min(1,u/.37))+release*8);y=-(m.i===7?22:4)*sin(PI*u);
   if(u<.58){
    const tx=dir*(u<.37?12:40);light(tx,y-46,40+26*u,m.color||(m.i===8?'#ffe381':g.color),1);
    light(tx,y-46,21,white)
   }
  }
 }else if(o.moving||clone&&o.travel>o.lastTravel){
  const run=sprint(pos.travel);
  fighter(g.h,run.key,0,-run.lift,dir);
  return
 }else if((m&&age<.53)||o.impact&&z-o.impact.at<.34){
  fighter(g.h,0,0,y,dir);return
 }else{
  resting(o,g,g.h);return
 }
 drawSprite(actors[g.h][n],x,y,100*sizes[n],dir,tilt);
 if(m&&m.i>=4&&age<.33&&!simple){
  const signX=dir*(n===7?38:9)+x,fy=y-(n===7?52:45);
  const tint=m.color|| (m.i===8?['#ffaa50','#ed9cff','#64ffe9'][g.h]:g.color);
  const v=sin(PI*age/.33);
  light(signX,fy,29*v,tint);light(signX,fy,14*v,white);
  if(v>.18)swirl(signX,fy,16*v,1,age*22,white,3)
 }
}
function spiritSprite(o,pos){
 const k=o.species,t=o.age+sub;
 const {key,size,lift,reach}=familiar(o,pos,sub);
 const index=key==='idle'?6:key==='strike'?7:key;
 const f=banks.get(petBank(k))?.[index]||beasts?.[k+(o.attack||o.leap?4:0)];
 if(!f)return;
 const h=[98,73,68,99][k];
 at(pos.x,pos.y,()=>{
  const rise=pos.height+lift;
  const dim=1-unit(rise*.006);
  ellipse(0,0,h*.42*dim,10*dim,'#12222877');
  swirl(0,0,h*.46,.32,t*3,o.c,3);
  c.globalAlpha*=unit(min(t*5,o.life*3));
  if(t<.65)light(0,-24,95,o.c,.78*(1-unit(t/.65)));
  if(o.attack&&k===0&&!simple){
   const u=unit(1-o.attack/.36);
   c.save();c.globalAlpha*=1-u;grit(0,0,112,u,8,o.c,17,21);
   arc(0,0,32+84*out(u),0,tau,'#fffed7',5*(1-u),.28);c.restore()
  }
  c.translate(o.face*reach,-rise);
  if(!o.moving&&!o.attack&&!o.leap&&t>.3){
   const b=idlePose(t,k,k*.163);
   c.rotate(o.face*b.lean*(k===3?2:1));c.scale(1,1+(b.height-1)*(k===0?2.4:1.5))
  }
  if(o.leap&&!simple){
   const u=unit((t-o.leap.at)/o.leap.d);
   c.save();c.scale(o.face,1);c.globalAlpha*=sin(PI*u);
   const a=Math.atan2(pos.y-o.leap.y-rise,abs(pos.x-o.leap.x)+1);
   c.rotate(a);
   for(let i=0;i<3;i++){
    const len=(80+i*15)*sin(PI*u);
    shard(-38,-h*.25-i*11,PI,len,3.4-i*.7,i===1?white:o.c)
   }
   c.restore()
  }
  if(o.attack&&k===2){
   const u=unit(1-o.attack/.58);
   light(0,-40,78,o.c,sin(PI*u));
   if(!simple)for(let i=0;i<3;i++)ribbon(0,-12-49*u,40,.36,i*2+u*6,1.94,5*sin(PI*u),white,16)
  }
  drawSprite(f,0,0,h*size,o.face);
  if(o.enemy){
   const y=-h*size-16;
   path([[-10,y-4],[10,y-4],[0,y+8]],'#36132a');
   path([[-7,y-2],[7,y-2],[0,y+6]],'#ff634a');
   path([[-6,y-2],[0,y+4],[6,y-2]],'#ffcca0',2)
  }else path([[-5,-h*size-13],[0,-h*size-8],[5,-h*size-13]],'#81ffe1',3)
 })
}
const crest=['#ffbe6b','#a48aff','#74f3ff','#ff8442','#ff6435','#bc86ff','#ffc34e','#ff5559'];
function enemyImage(o,key){
 const rival=o.skin==null,idx=key==='idle'?6:key==='strike'?7:key;
 const bank=banks.get(o.bank||mobBank(o.skin,o.type));
 if(bank?.[idx])return bank[idx];
 const strike=idx===7||idx===4||idx===3;
 if(!rival)return beasts?.[8+o.skin+(strike?4:0)];
 return foes?.[o.type+3*(idx===6?0:strike?4:o.moving?1:0)]
}
function foePose(o,g,pos,h){
 const b=o.type===2,d=o.face;
 const {key,size,dx,dy,lean,charge,start}=adversary(o,clock,pos,sub);
 const art=enemyImage(o,key);
 if(!art)return;
 const color=b?crest[g.match?.foe.quest??g.quest]||red:red;
 if(b){
  light(0,-.37*h,112+charge*14,color,.36+charge*.34);
  if(!simple)swirl(0,0,66,.29,clock*2.4,color,4)
 }
 if(charge>0){
  light(-d*9,-h*.42,56+29*charge,red,.46*charge);
  if(!simple)for(let j=0;j<(b?8:4);j++){
   const u=frac(charge*1.55+j*.618),a=2.4*j+charge;
   const r=34+(1-u)*h*.56;
   shard(r*cos(a),-h*.43+r*.74*sin(a),a+PI,16*u,2*sin(PI*u),color)
  }
 }
 const actual=h*size;
 const waiting=!o.moving&&!o.stun&&!o.wind&&start>=.35&&(!o.impact||clock-o.impact.at>=.16);
 c.save();
 if(waiting){
  const air=o.skin===1,breathe=idlePose(clock,b?3:air?4:5,(o.phase||0)*.18+.49,o.hp<o.max*.25);
  if(air)c.translate(0,-6-6*breathe.rock);
  c.rotate(d*breathe.lean*(simple?.5:1));c.scale(1,1+(breathe.height-1)*(b?1.55:1.17))
 }
 drawSprite(art,d*dx,waiting?0:dy,actual,o.skin==null?-d:d,d*lean,
  o.skin==null&&key===4?.59:key===4&&o.skin===0?.38:.5);
 c.restore();
 if(start>=0&&start<.29&&!simple){
  const u=unit(start/.29);
  c.save();c.scale(d,1);c.globalAlpha*=sin(PI*u);
  if(o.skin===0||o.skin==null){
   ribbon(0,-.46*h,.82*h,.84,-2.7+u*1.2,3.1,14*(1-u),color);
   ribbon(0,-.46*h,.83*h,.84,-2.6+u*1.2,3,6*(1-u),white)
  }else if(o.skin===1){
   for(let j=0;j<5;j++){
    const a=j*1.26;
    shard(15-83*u+27*cos(a),-h*.5+47*sin(a)+u*u*28,a+u*3,13,4,j%2?color:ink)
   }
  }else for(let j=0;j<3;j++){
   shard(15+51*u,-27-12*j,-.34,38,3.1,j===1?white:color)
  }
  c.restore()
 }
}

function duelFoe(o,g,pos,h){
 const plan=o.plan,spell=arts[plan?.art];
 const d=o.face,n=o.ninja,time=o.attack?clock-o.attack.at:10;
 const u=spell?unit(1-(o.wind-sub)/plan.duration):0;
 if(spell){
  const a=clock*4;
  light(0,-h*.41,82,spell.color,.38+u*.52);
  swirl(0,0,53+26*u,.31,a,spell.color,5)
 }
 if(n==null)foePose(o,g,pos,h);
 else if(spell){
  const seq=spell.seq,at=unit(u*.999)*seq.length,i=Math.floor(at);
  shinobi(c,mudra[2*n],transition(seq[max(0,i-1)],seq[i],out(frac(at))),n,103,d,sin(clock*5),sin(PI*frac(at))*1.9)
 }else if(!o.stun&&plan?.throwing&&o.wind-sub<=releaseTime){
  throwArt(n,releaseTime-o.wind+sub,plan.dir,true)
 }else if(!o.stun&&o.attack?.throwing&&time<throwDuration-releaseTime){
  throwArt(n,releaseTime+time,o.attack.dir,true)
 }else if(o.impact&&clock-o.impact.at<.155)fighter(n,4,0,0,d);
 else if(!o.stun&&plan?.combo!=null){
  const age=blows[plan.combo].contact/60-o.wind+sub;
  if(age<0)fighter(n,1,-5*d,0,d);
  else meleeArt(n,plan.combo,age,plan.dir,plan.range)
 }else if(!o.stun&&o.attack?.combo!=null&&time<(blows[o.attack.combo].end-blows[o.attack.combo].contact)/60){
  const {combo,dir,range}=o.attack;
  meleeArt(n,combo,time+blows[combo].contact/60,dir,range)
 }else if(o.stun||o.wind)fighter(n,o.stun?5:1,-5*d,0,d);
 else if(time<.33&&!o.attack.throwing&&o.attack.combo==null)fighter(n,time>.23?0:o.attack.art===10?2:o.attack.art!=null||o.type===1?'palm':2,d*12*sin(time*PI/.33),0,d);
 else if(o.moving){const s=sprint(pos.travel);fighter(n,s.key,0,-s.lift,d)}
 else resting(o,g,n);
 if(spell){
  const x=d*16,y=-h*.44;
  light(x,y,27+16*u,spell.color,.85);
  ribbon(x,y,16+9*u,.65,clock*6,4.2,3,white,8);
  if(!simple)for(let j=0;j<6;j++){
   const a=2.4*j+u*5,r=(1-u)*49+17;
   shard(x+r*cos(a),y+r*sin(a)*.71,a+PI,11,2,spell.color)
  }
 }
}
const airborneFrame={air:0,dive:1,push:2,rise:3};
const airborneHeight=[[91,77,68,84],[90,81,68,85],[89,75,66,83]];
function fallArt(f,pose,h){
 const n=f.ninja,d=f.face;
 let step=pose.key;
 if(n!=null){
  const i=airborneFrame[step],img=banks.get(hitBank(n))?.[i];
  if(img){
   drawSprite(img,0,0,airborneHeight[n][i],d,0,i===3?.53:.5);return
  }
 }
 // Reuse the stagger and crouch drawings on the other body types, and
 // as a fallback if a supplementary strip failed to download.
 if(step==='air')step='hit';
 if(step==='dive'||step==='push')step='brace';
 if(step==='rise')step='knee';
 if(n!=null){
  const row=banks.get(restBank(n));
  if(step==='hit'||step==='up'||!row){
   fighter(n,step==='hit'?4:step==='up'||step==='idle'?0:5,0,0,d);return
  }
  const i=step==='idle'?0:step==='knee'?3:step==='brace'?4:5;
  const heights=n===1?[100,100,100,83,69,57]:[100,100,100,83,66,52];
  drawSprite(row[i],0,0,heights[i],d,0,i===0?stancePivot[n]:i===3?.54:.49);
  return
 }
 const rival=f.skin==null;
 const [bank,index]=downKey(f.bank);
 const prone=banks.get(bank)?.[index];
 const key=step==='hit'?5:step==='idle'||step==='up'?(f.heavy&&!rival?0:'idle'):3;
 const ground=step==='down'&&prone;
 const art=ground||enemyImage(f,key);
 if(!art)return;
 // Use body length to scale the horizontal silhouette, so low characters
 // such as the wolf keep their proportions once they land.
 const width=h*(rival?1.19:[1.31,1.46,1.36,1.6][f.skin]);
 const size=ground?width*art.height/art.width:h*(step==='brace'?.74:step==='knee'?.86:1);
 drawSprite(art,0,0,size,rival?-d:d)
}
function fallen(f,g,livePose){
 if(!livePose&&clock-f.at>=fallDuration&&!f.replay)return;
 const pose=livePose||fallPose(f,clock,simple),h=f.ninja!=null?100:f.heavy?124:86;
 const {t,lift,lean,alpha,dust,settle}=pose;
 const spread=unit((t-.2)/.29)*(1-pose.recovery);
 at(pose.x,pose.y,()=>{
  // End-of-match bodies remain on the ground until the scorecard opens.
  const hold=g.result&&g.elapsed-g.sceneTime-f.at<.1;
  c.globalAlpha*=hold?1:alpha;
  const shadow=h*(.38+.14*spread)*(1-min(.42,lift*.008));
  ellipse(0,2,shadow,10,'#32182650');ellipse(0,1,shadow*.76,6,'#32152560');
  if(f.hero&&livePose){
   ellipse(0,1,39,12,'#fff9c9',2.6);ellipse(0,1,40,13,'#483027',1)
  }
  if(f.flight&&!simple&&pose.air>0&&pose.air<1){
   // Air streaks follow the tangent of the trajectory, including vertical hits.
   const u=pose.air,dir=Math.atan2(f.dy-4*f.flight.peak*(1-2*u),f.dx);
   c.save();c.translate(0,-lift-h*.43);c.rotate(dir);
   c.globalAlpha*=sin(PI*u)*.83;
   for(let i=-2;i<=2;i++){
    const len=(i%2===0?45:69)*sin(PI*u);
    shard(-36-i*i*4,i*h*.153,PI,len,2.2,i%2===0?'#ffdf9e':white)
   }
   c.restore()
  }
  if(settle>=0&&dust<1){
   c.save();c.globalAlpha*=1-dust;
   ellipse(0,0,h*(.43+.45*out(dust)),6+10*out(dust),'#ffebae',3*(1-dust));
   c.restore()
  }
  c.save();c.translate(0,-lift);c.rotate(lean);
  if(t<.068&&!simple&&!f.replay)c.filter='brightness(1.6) sepia(.3)';
  fallArt(f,pose,h);
  c.restore();
  if(settle>=0&&dust<1){
   for(const dir of [-1,1]){
    const side=dir*h*.36;
    plume(side,-3,h*(f.heavy?.5:.32),dust,f.seed+dir,'#f9deab');
    if(!simple){
     c.save();c.globalAlpha*=1-dust;
     for(let j=0;j<(f.heavy?7:4);j++){
      const u=unit(dust*(1.1+noise(f.seed+j)*.7));
      const x=side+dir*(9+noise(f.seed+dir*j)*48)*u;
      const y=-4*u*(1-u)*(7+noise(j*13+f.seed)*24);
      shard(x,y,dir*(u*4+j),4,2,j%2?'#ffefa3':'#97614a')
     }
     c.restore()
    }
   }
  }
  if(f.flight&&pose.recovery>.34&&pose.recovery<.84&&!simple){
   const u=(pose.recovery-.34)*2;
   plume(f.face*19,0,21,u,f.seed+8,'#fff5d9')
  }
  if(!hold&&alpha<1&&!f.replay)plume(0,-11,h*.62,1-alpha,f.seed)
 })
}
function actor(o,g){
 const pos=samplePosition(o,blend);
 if(o.species!==undefined)return spiritSprite(o,pos);
 const p=o===g.p,clone=o===g.clone||o.copy,boss=o.type===2,dummy=o.type===3;
 const z=clock,h=p||clone||o.ninja!=null?100:boss?124:dummy?84:86;
 const launch=o.knock;
 const pose=launch?fallPose(launch,z,simple):null;
 if(pose){pose.x=pos.x;pose.y=pos.y;fallen(launch,g,pose)}
 const strike=o.impact,dt=strike?z-strike.at:10,t=unit(dt/.235);
 const recoil=strike?sin(PI*unit(t/.79))*(1-t*.67)*strike.force:0;
 let {x,y}=pos;
 if(clone&&o.origin&&clock-o.at<.32){
  const u=out((clock-o.at)/.32);
  x=o.origin.x+(x-o.origin.x)*u;y=o.origin.y+(y-o.origin.y)*u-24*sin(PI*u)
 }
 if(!launch&&strike&&dt<.14&&strike.x!==undefined){
  const ease=out(dt/.14);
  x=strike.x+(x-strike.x)*ease;y=strike.y+(y-strike.y)*ease
 }
 at(x,y,()=>{
  if(!launch){
   if(o.moving&&!simple&&o.prevX!==undefined){
    const dx=o.x-o.prevX,dy=o.y-o.prevY;
    if(Math.hypot(dx,dy)>1)for(let i=0;i<3;i++){
     const u=frac(z*2.4+i/3);plume(-dx*9*u,-dy*9*u,17,u,i)
    }
   }
   ellipse(0,1,h*.39,10,'#2a163440');ellipse(0,0,h*.27,6,'#32163549');
   if(p){
    ellipse(0,1,39,12,'#fff9c9',2.6);ellipse(0,1,40,13,'#483027',1);halo(o,false)
   }
   c.save();
   if(p&&pos.height)c.translate(0,-pos.height);
   if(recoil>0){
    const power=recoil*(simple?.55:1);
    c.translate(18*power*cos(strike.a),power*(12*sin(strike.a)-6));
    c.rotate(.23*power*cos(strike.a));
    if(!simple&&!dummy){
     c.save();c.globalAlpha*=1-t;
     for(let k=0;k<3;k++){
      const a=strike.a+PI+(k-1)*.31;
      shard(cos(a)*(24+t*32),-h*.48+sin(a)*(24+t*32),a,19*recoil,1.7,k===1?white:gold)
     }
     c.restore()
    }
   }
   if(clone)c.globalAlpha=o.fake?.43:.79;
   if(o.inv>.05&&!simple)c.globalAlpha=.84+.15*cos(z*24);
   if(dt<.105&&!simple)c.filter='brightness(1.65) sepia(.52)';
   if(dummy){
    c.fillStyle='#693c31';c.fillRect(-8,-64,16,64);c.fillStyle='#cc9051';c.fillRect(-4,-64,6,62);
    path([[-21,1],[0,-21],[21,1]],'#663824',6);
    for(let i=0;i<7;i++)ellipse(0,-54,34-i*5,34-i*5,[ink,'#a45c28','#ffe2a8','#be3623','#fff2c3','#be3623',gold][i])
   }else if(p||clone)heroPose(o,g,clone,pos);
   else if(g.match)duelFoe(o,g,pos,h);
   else foePose(o,g,pos,h);
   c.restore();
   if(p&&o.substitute>0){swirl(0,0,50,.3,clock*3,'#ffc771');text(0,-122,'Thế thân',gold,17)}
   if(p&&o.wall>0&&o.shield>0)waterBarrier(o);
   if(p){halo(o,true);if(o.charge)text(0,-121,o.mp>=g.hero.mp?'Đã đầy':'Tụ khí',blue,17)}
  }
  if(!p&&!clone&&!dummy){
   if(pose)c.translate(0,-pose.lift);
   const w=boss?121:62;c.fillStyle=ink;c.fillRect(-w/2-2,-h-18,w+4,10);
   c.fillStyle=boss?'#ff5b29':'#ff5650';c.fillRect(-w/2,-h-16,w*(o.hp/o.max),6);
   if(g.match){
    const spell=arts[o.plan?.art];
    if(g.match.foe.spells.length){
     c.fillStyle=ink;c.fillRect(-w/2-2,-h-9,w+4,6);
     c.fillStyle=blue;c.fillRect(-w/2,-h-8,w*o.mp/(g.match.ai?.maxMP??100),3)
    }
    const combo=o.plan?.chain>1?'×'+o.plan.chain+' · ':'';
    const dodging=g.match.ai?.dash;
    text(0,-h-25,dodging?'Né đòn':spell?combo+spell.name:(o.wind?'!  ':'')+g.match.foe.name,
     dodging?'#b1f5ff':spell?'#ffe398':white,18)
   }else{
    if(boss)text(0,-h-24,g.route?.boss||'Hồ Diện',white,19);
    if(o.wind)text(0,-h-(boss?47:24),'!',gold,26)
   }
  }
  if(!launch&&(o.burn||o.fire||o.slow||o.stun))for(let i=0;i<7;i++){
   const a=i*tau/7+z*4;
   if(o.burn||o.fire)flame(26*cos(a),-8-15*frac(z+i*.38),5+2*sin(a),z*10+i);
   if(o.stun)shard(27*cos(a),-h+6*sin(a),a,6,3,gold);
   if(o.slow)ellipse(33*cos(a),11*sin(a),5,3,blue)
  }
 })
}


// Projectile trails are drawn in local flight space, anchored to the cast point.
function comet(r,d,seed){
 light(0,0,3.6*r,'#ff4808');light(-d*.45,0,d*.86,'#ff8212',.78,.45);
 for(let i=0;i<9;i++){
  const u=frac(clock*2.8+i*.155),x=-u*d,y=r*sin(i*1.71+seed)*(1-.4*u);
  ellipse(x,y,r*(1.35-u),r*(1-u)*.72,i%2?'#ff4910':'#ff941c')
 }
 for(let j=0;j<3;j++){
  const s=1-.27*j;
  c.beginPath();c.moveTo(0,-r*s);
  c.quadraticCurveTo(-d*.32,-r*s*(.5+.7*sin(clock*26)),-d*s,0);
  c.quadraticCurveTo(-d*.3,r*s*1.25,0,r*s);c.arc(0,0,r*s,PI/2,-PI/2,true);
  c.fillStyle=['#fa3910','#ffbe12','#fffccd'][j];c.fill()
 }
 ellipse(3,0,r*.48,r*.45,white);
 for(let i=0;i<15;i++){
  const t=frac(i*.27+clock*1.7);
  shard(-d*t,r*sin(i*51.5+seed)*(1+t),0,12*(1-t),2,i%2?gold:white)
 }
}
function wave(s,d){
 const r=s.r;
 light(0,0,r*1.2,'#35f5ff',.66);
 for(let i=0;i<6;i++){
  const a=clock*8+i*2.62;
  ribbon(-i*12,0,r*.92,1.11,-1.31+.05*sin(a),2.61,35,i%2?'#1368dba8':'#0ecaffbd');
  ribbon(-i*12,0,r*.92,1.11,-1.3+.09*sin(a),2.6,6,'#c2ffff')
 }
 for(let i=0;i<9;i++){
  const a=(i-4)*.306,x=cos(a)*r*.82,y=sin(a)*r;
  const t=clock*4+i;
  for(let j=0;j<3;j++)arc(x-6*j,y,13+j*3+sin(t)*3,t+j*.47,3.7,[white,'#86ffff','#e4ffff'][j],4)
 }
 for(let i=0;i<36;i++){
  const t=frac(clock*2+i*.22),a=sin(i*13.6)*1.5;
  ellipse((r*.91+24*t)*cos(a)-d*.5*t*t,r*(1+t*.24)*sin(a),5-t*4,3-t*2,i%2?white:'#5de7ff')
 }
}
function shot(s){
 const elapsed=clock-s.born,d=min(s.speed*elapsed,148),r=s.r,b=clock*19;
 if(s.kind==='star'){
  const tip=flightPoint(s,elapsed,sub);
  drawWind(c,s,tip,elapsed,simple);
  const col=s.explosive?'#ff883a':s.enemy?red:'#8cecff';
  const radius=(s.explosive?24:s.enemy?19:20)*(s.hand ? .72+.28*out(elapsed/.073) : 1);
  const spin=spinAngle(elapsed,s.spinSide??(cos(s.a)<0?-1:1));
  at(tip.x,tip.y,()=>{
   light(0,0,radius*1.8,col,s.explosive?.84:.49);
   if(!simple&&elapsed>.02){
    for(let j=0;j<2;j++){
     const a=spin+j*PI;
     ribbon(0,0,radius*1.12,.94,a,.94,2.3,white);
     ribbon(0,0,radius*1.21,.94,a-.34,.78,1.8,col)
    }
   }
   steel(c,radius,spin,s.enemy,s.explosive,simple)
  });
  return
 }
 const lift=s.kind==='sun'?s.lift:s.lift*(1-unit(elapsed*2));
 if(s.kind==='sun')light(s.x,s.y+1,1.66*r,'#ff710b',.87,.38);
 at(s.x+sub*cos(s.a)*s.speed,s.y-39-(lift||0)+sub*sin(s.a)*s.speed,()=>{
  c.rotate(s.a);
  if(s.kind==='tidal')waterWyrm(elapsed);
  else if(s.kind==='vortex')razorDisc(52,clock);
  else if(s.kind==='needle'){
   light(0,0,44,'#6296ff');shard(8,0,PI,90,4,s.c);shard(16,0,PI,69,2,white)
  }
  else if(s.kind==='sun')solarFlame(r,elapsed);
  else if(s.kind==='petal'){
   comet(15,min(d,76),s.born);ribbon(-5,0,21,.81,elapsed*16,4.2,5,'#ffdf66');
  }else if(s.kind==='stream'){
   if(s.head)dragonFlame(elapsed);else comet(28+sin(elapsed*15)*5,88,s.born)
  }else if(s.kind==='fire')comet(r,d,1);
  else if(s.kind==='wave')wave(s,d);
  else if(s.kind==='blade'){
   light(0,0,58,'#3afcee',.72);
   for(let i=0;i<4;i++){
    const x=-r*.55-i*12;
    ribbon(x,0,r*1.23,1.28,-1.35,2.7,18-i*3,i?'#34ebba99':'#087676');
    ribbon(x+2,0,r*1.23,1.28,-1.27,2.54,9-i*2,'#defff9');
   }
   for(let i=0;i<9;i++)shard(-frac(clock*4+i*.46)*d,cos(i*13+b*.5)*r,0,18,1.4,white)
  }else if(s.kind==='rock'){
   for(let i=0;i<9;i++){
    const u=frac(i*.45+clock*3);stone(-d*u,32*sin(i*7),8*(1-u),b+i)
   }
   light(0,0,52,'#ff9e33');stone(0,0,27,b*.52)
  }else{
   light(-22,0,78,'#2ecbff');
   for(let j=0;j<4;j++){
    c.beginPath();for(let i=0;i<25;i++)c.lineTo(-d*i/24,sin(b+j*1.57-i*.26)*(13-i*.32));
    c.strokeStyle=['#175acd','#40d8ff','#b3ffff',white][j];c.lineWidth=10-j*2;c.stroke()
   }
   path([[34,0],[-16,-18],[-30,0],[-16,18]],'#187dcc');
   path([[27,0],[-16,-14],[-24,0],[-16,14]],'#5ef5ff');path([[26,0],[-13,-4],[-20,7]],white)
  }
 })
}
function discharge(dx,dy,t,seed){
 const len=Math.hypot(dx,dy),count=Math.ceil(len/23)+1;
 const charge=seed+Math.floor(t*6)*11,pts=[[0,0]];
 at(0,0,()=>{
  c.rotate(Math.atan2(dy,dx));
  for(let j=1;j<count;j++){
   const u=j/count,x=u*len,y=(noise(j+charge)-.5)*51*sin(PI*u);
   pts.push([x,y]);
   if(j%3===1&&!simple){
    const k=noise(j*4+charge)>.5?-1:1;
    const arm=[[x,y],[x-22,y+23*k],[x+9,y+30*k],[x-37,y+69*k]];
    path(arm,'#7022c8',5);path(arm,'#c4f8ff',1.8)
   }
  }
  pts.push([len,0]);
  for(let i=0;i<4;i++)path(pts,['#5a169e4d','#8028e8cf','#69ccff','#ffffff'][i],[28,14,7,3][i]*(1-t*.65))
 });
 light(0,0,106,'#8d62ff');light(0,0,59,'#e4faff');
 shard(0,0,charge,54*(1-t),6,white);shard(0,0,charge+PI/2,54*(1-t),6,white)
}
function cyclone(k,front){
 const age=3-k.life,amp=min(1,age*5,k.life*3),phase=clock*7;
 at(k.x,k.y,()=>{
  c.globalAlpha*=amp;c.scale(.78+amp*.22,amp);
  if(!front){
   light(0,-68,184,'#16e9b6',.59);swirl(0,0,164,.68,phase,'#148075',11);
   ellipse(0,-3,105,42,'#23544939')
  }
  for(let j=0;j<10;j++){
   const y=7-j*17,r=36+j*11+7*sin(phase+j);
   const x=sin(phase*.69+j*.35)*14;
   const a=phase+j*.66;
   const side=frac(a/tau)*PI+(front?0:PI);
   ribbon(x,y,r,.4,side,2.2,11,j%2?'#0f9584ae':'#52fcdabf',23);
   ribbon(x,y,r,.4,side+.3,2.3,5,'#eafff9',23)
  }
  for(let i=0;i<30;i++){
   const u=frac(i*.618+clock*.77),a=phase+i*3.3;
   if((sin(a)>0)!==front)continue;
   const r=59+u*116;
   shard(cos(a)*r,-u*184+sin(a)*r*.44,a+PI/2,10,3,i%3?'#baffeb':'#0d8060')
  }
 })
}
function crack(seed,r,t){
 for(let i=0;i<8;i++){
  const a=seed+i*.785,start=noise(seed+i)*.4;
  const d=r*out(t*2.9)*(1-start),points=[[0,0]];
  for(let j=1;j<=6;j++){
   const b=a+(noise(seed+i*10+j)-.5)*.37;
   points.push([cos(b)*d*j/6,sin(b)*d*j/7])
  }
  path(points,'#512522',7*(1-t)+1);path(points,'#ffbe4b',2*(1-t)+.5)
 }
}
function erupt(r,t,seed){
 const h=out(t*4)*(1-unit((t-.62)*2.65));
 ellipse(0,0,r*.84,17,'#4e292462');
 for(let i=-2;i<=2;i++){
  const x=i*r*.29,y=(1-abs(i)*.23)*r*1.65*h;
  path([[x-24,0],[x+i*9,-y],[x+10+i*9,-y+10],[x+22,0]],'#5c3229');
  path([[x-20,-5],[x+i*9,-y],[x+5,-y*.33],[x,0]],'#c16a2f');
  path([[x-16,-5],[x+i*9,-y+3],[x-6,-y*.36]],'#ffdd77')
 }
 for(let i=0;i<10;i++)stone((noise(seed+i)-.5)*r*2.4*out(t),-sin(t*PI)*r*noise(i+seed*3),9*(1-t),i+t*6)
}
function glyph(f,t){
 const r=f.r*(.2+.8*out(t*3)),a=t*3,col=f.c;
 light(0,0,r*1.5,col,.76,.46);
 ellipse(0,0,r,r*.47,'#1d153067');
 c.scale(1,.47);
 arc(0,0,r,0,tau,col,5);arc(0,0,r-3,0,tau,white,1.8);arc(0,0,r*.69,0,tau,white,1.7);
 for(let i=0;i<8;i++){
  const b=a+i*tau/8;
  arc(0,0,r*.84,b,.60,col,5);
  shard(r*cos(b),r*sin(b),b,r*.14,4,white);
  const h=-a+i*tau/8;
  path([[r*.69*cos(h),r*.69*sin(h)],[r*.69*cos(h+2.36),r*.69*sin(h+2.36)]],white,1.4)
 }
}
function explode(f,t){
 const rock=!f.enemy&&palette===themes[4];
 const r=f.r*out(t*1.6);
 light(0,0,r*1.46,rock?'#ffad35':'#ff531a',1);
 arc(0,0,r,0,tau,'#fff2b0',6*(1-t),.72);
 if(rock){crack(f.seed,f.r,t);plume(0,0,r,t,f.seed);for(let i=0;i<15;i++)stone(r*.78*cos(i*2.4),r*.52*sin(i*2.4)-92*t*(1-t),15*(1-t),i+t*7)}
 else{
  for(let i=0;i<13;i++){
   const a=i*2.4+f.seed,x=cos(a)*r*.68,y=sin(a)*r*.5;
   flame(x,y,(1-.65*t)*r*(.12+.13*noise(i)),a+t*6)
  }
  light(0,-26,r*.88,'#ff9316');light(0,-28,r*.57,'#fff7b3');
  grit(0,0,r*1.25,t,f.seed,gold,24,38)
 }
}


function effect(f,g,under){
 const t=unit(1-(f.life-sub)/f.time),r=f.r*out(t),a=f.a||0,col=f.c;
 at(f.x,f.y,()=>{
  c.globalAlpha*=unit((1-t)*3.5);
  if(under){
   switch(f.kind){
    case 'seal':glyph(f,t);break;
    case 'quake':crack(f.seed,950,t);swirl(0,0,r,.74,t,'#f2a92d',34);break;
    case 'spike':crack(f.seed,f.r,t);break;
    case 'meteor':swirl(0,0,f.r,.68,clock*6,'#ff7d1a',15);ellipse(0,0,f.r*.8,f.r*.53,'#ef481e44');break;
    case 'echo':case 'blink':{
     if(simple)return;
     const dx=f.end?f.end.x-f.x:0,dy=f.end?f.end.y-f.y:0;
     const count=f.end?min(8,Math.ceil(Math.hypot(dx,dy)/70)):1;
     for(let j=0;j<count;j++){
      const u=j/count;
      c.globalAlpha=(.46+.15*u)*(1-t)**2;light(dx*u,dy*u-38,66,col);
      const stamp=f.bank?enemyImage(f,4):actors[g.h][11];
      if(stamp)drawSprite(stamp,dx*u,dy*u,f.bank?96:77,f.dir||Math.sign(dx)||1)
     }
     if(f.end)path([[0,-39],[dx,dy-39]],col,6*(1-t));break}
    case 'dash':
     c.rotate(a);c.translate(0,-13);
     for(let j=0;j<12;j++){
      const u=noise(j),y=(u-.5)*88;
      shard(f.r*t*.85,y,0,f.r*(.65-u*.42),2*(1-t),j%3?white:col)
     }break;
    case 'ring':
     light(0,0,r,col,.5,.82);swirl(0,0,r,.82,t*3,col,13);
     if(g.v===3)for(let i=0;i<12;i++)ellipse(r*cos(i*2.4),r*.82*sin(i*2.4),7*(1-t),11*(1-t),'#b4faff');
     break;
    case 'gust':
     light(0,0,r,col,.52);swirl(0,0,r,.9,t*3,col,22);swirl(0,0,r*.8,.9,t*5,'#ddfff0',10);break;
   }
   return
  }
  switch(f.kind){
   case 'assistant':case 'rubble':case 'wall':case 'ash':case 'medicine':case 'multiply':
   case 'stitch':case 'razor':case 'rotation':case 'blossom':case 'insects':case 'drain':
   case 'current':case 'kunai':case 'flashMark':case 'phantomTree':
    schoolEffect(g,f,t);break;
   case 'text':{
    const name=f.skillName,numeric=typeof f.str==='number',strong=numeric&&f.str>=34;
    const sz=name?20:strong?24:numeric?19:18;
    if(g.match?.ai&&!name){
     // Keep damage and healing beside the fighter, below the cast label.
     const side=f.x<170?1:f.x>1110?-1:f.x<g.p.x?-1:1;
     text(side*(57+14*out(t)),-53-24*out(t),f.str,col,sz*(1+.15*sin(t*PI)));break
    }
    const y=name?-131:-100;
    text(max(0,(name?88:30)-f.x)-max(0,f.x-(name?1192:1250)),max(87-f.y,y-out(t)*36-t*25),f.str,col,sz*(1+.17*sin(min(1,t*4)*PI)));break
   }
   case 'split':case 'splash':case 'leaves':case 'detonate':case 'thunderPath':case 'vortexPath':
    leafEffect(f,t,g);break;
   case 'sign':c.translate(f.dx,-46);swirl(0,0,12+r,.52,t*6,col,5);grit(0,0,47,t,f.seed,col,simple?3:8,6);break;
   case 'log':c.translate(0,-31-sin(PI*t)*42);c.rotate(t*4);c.fillStyle='#76432b';c.fillRect(-14,-38,28,67);for(let j=0;j<5;j++)path([[-10+5*j,-35],[-10+5*j,28]],'#b77d4a',2);ellipse(0,-38,14,6,'#f5d18f');ellipse(0,-38,8,3,'#703722',1.5);break;
   case 'orb':light(0,-39,r*1.45,col);swirl(0,-35,r,1,clock*12,white,14);swirl(0,-35,r*.67,.64,clock*16,col,11);grit(0,-35,r*1.5,t,f.seed,col,25,12);break;
   case 'gale':windRush(t,a);break;
   case 'root':branch(f,t);break;
   case 'dragon':earthDragon(f,t);break;
   case 'coil':{
    c.translate(f.enemy.x-f.x,f.enemy.y-f.y);
    for(let j=0;j<4;j++)ribbon(0,-j*17,43*(1-t*.45),.33,t*10+j,5,8,j%2?'#72bf99':'#ffeebe',9);
    break
   }
   case 'pickup':{
    c.translate(0,-104-63*out(t));light(0,0,56,col,.91);
    ellipse(0,0,21,21,'#102f31');ellipse(0,0,21,21,col,3);
    text(0,7,['+','C','✦','≈'][f.item],col,23);
    for(let j=0;j<6;j++)shard(34*cos(t*4+j),34*sin(t*4+j),t*4+j,9,2,white);
    break
   }
   case 'smoke':plume(0,-10,f.r,t,f.seed);break;
   case 'spark':{
    const power=f.power||22;
    if(f.combo!=null){
     const end=f.combo===2;
     c.translate(-cos(a)*9,-[44,38,79][f.combo]-sin(a)*13);
     const pop=unit(1-t*3.4);
     light(0,0,r*1.17,col,.62);
     if(pop)for(let i=0;i<4;i++)shard(0,0,a+i*PI*.5+.26,f.r*pop,3.6*pop,white);
     for(let i=0;i<(simple?4:end?13:7);i++){
      const ray=a+(noise(i+f.seed)-.5)*5.5,d=f.r*(.32+out(t)*(.9+noise(i)*.9));
      shard(cos(ray)*d,sin(ray)*d+16*t*t,ray,(end?10:6)*(1-t),2*(1-t),i%2?white:col)
     }
     if(end)arc(0,0,r*1.22,0,tau,white,2*(1-t));
     break
    }
    c.translate(0,-43);
    light(0,0,r*1.65,col,.74);
    const peak=unit(1-t*2.5);
    if(peak){
     for(let i=0;i<4;i++)shard(0,0,a+i*PI*.5+.26,f.r*peak*1.34,5*peak,white)
    }
    grit(0,0,r*1.54,t,f.seed,power>26?gold:col,power>26?17:8,22);
    if(power>=24)arc(0,0,r*.92,0,tau,white,3*(1-t));break
   }
   case 'slash':{
    c.translate(0,-41);c.rotate(a);c.scale(1,f.flip?-1:1);
    const enemy=col===red,base=enemy?'#cb111c':f.final?'#ff7711':col==='#e4acff'?'#a342ff':'#21cef2';
    const start=-1.67+1.04*t,span=out(t*2.6)*2.5;
    light(f.r*.65,0,f.r,base,.42);
    for(let j=0;j<3;j++)ribbon(0,0,f.r*(.85+.25*t)-j*12,1,start-j*.2,span,21-j*6,[base,white,col][j]);
    ribbon(0,0,f.r*(.84+.25*t),1,start+.17,span-.09,11,white);
    for(let j=0;j<9;j++){const u=start+span*noise(j),d=f.r*(.73+t*.54);shard(cos(u)*d,sin(u)*d,u+1.5,11,2,white)}
    break
   }
   case 'seal':{
    const k=f.slot===7?1.52:1;
    light(0,-48,75*k,col,.5);
    for(let j=0;j<(simple?8:20);j++){
     const u=frac(j*.432+t),b=j*2.4+t*4,s=34*k+u*25;
     shard(cos(b)*s,-u*137*k+sin(b)*9,-1.57+cos(b)*.5,14*(1-u),2.1*(1-u),j%3?col:white)
    }
    if(f.slot===7||f.slot===8){
     for(let j=0;j<3;j++)ribbon(0,-28-t*84,85+j*16,.25,t*7+j*2,2.65,7,j===1?white:col,55)
    }
    break
   }
   case 'gust':
    for(let j=0;j<24;j++){
     const b=j*2.4+t*1.4,rr=r*(.53+.51*noise(j));
     shard(rr*cos(b),rr*.89*sin(b)-66*t,b+PI/2,21,4,j%3?'#e0fffe':'#12bc91')
    }break;
   case 'bolt':case 'arc':
    c.translate(0,-39);
    discharge(f.end?f.end.x-f.x:80,f.end?f.end.y-f.y:-760,t,f.seed);
    if(f.kind==='bolt')grit(0,0,r,t,f.seed,'#ddacff',16,48);
    break;
   case 'meteor':
    c.translate(230*(1-t),-740*(1-t*t)-18);c.rotate(1.84);comet(47,256,f.seed);break;
   case 'burst':explode(f,t);break;
   case 'spike':erupt(f.r,t,f.seed);break;
   case 'bubble':{
    const size=out(t*6)*55;
    ellipse(0,-46,size,size*1.06,'#28cfff54');ellipse(0,-46,size,size*1.06,'#d0ffff',3);
    ribbon(0,-46,size*.93,1.06,3.4,1.6,7,white);
    for(let k=0;k<9;k++){const u=frac(k*.423+clock*.92);ellipse(sin(k+u*3)*33,-8-u*84,4,4,white,1.6)}
    break
   }
  }
 })
}
function atmosphere(g){
 for(let i=0;i<(simple?15:45);i++){
  const k=noise(i),y=frac(i*.351+clock*(.039+k*.054)),x=frac(i*.55+clock*(.016+.016*k));
  at(x*1300+sin(clock*1.64+i)*17,(g.v===1?1-y:y)*740,()=>{
   c.rotate(clock*2+i);ellipse(0,0,2+k*4,1+k*abs(cos(i+clock))*2,['#ffbfd7','#ffb534','#ddaaff','#dbf6ff','#ffcf44'][g.v])
  })
 }
}
function ultimate(g,age){
 const m=g.ultimate,power=sin(PI*unit(age/.79));
 if(simple||power<=0)return;
 const tint=c.createRadialGradient(m.x,m.y,42,m.x,m.y,670);
 tint.addColorStop(0,'#12112500');tint.addColorStop(1,'#120b2ba6');
 c.save();c.globalAlpha=.87*power;c.fillStyle=tint;c.fillRect(0,0,1280,720);
 for(let i=0;i<42;i++){
  const a=tau*i/42+noise(i)*.08,d=465+noise(i*8)*360-age*166;
  shard(m.x+d*cos(a),m.y+d*sin(a)*.75,Math.atan2(.75*sin(a),cos(a))+PI,90+noise(i*126)*118,2.6,i%4?palette[2]+'83':white)
 }
 c.restore()
}
const floorFx=new Set(['echo','blink','dash','quake','ring']);
const bothFx=new Set(['seal','meteor','gust','spike']);
export function paintSample(target,g,lightMode){
 const old=cvs,ctx=c;
 try{cvs=target;c=target.getContext('2d');paint(g,0,lightMode)}
 finally{cvs=old;c=ctx}
}
export function paint(g,lag=0,lightMode=false){
 simple=lightMode;blend=g.preview||g.result?1:unit(60*lag);
 sub=lag*(g.speedRatio??1);clock=g.elapsed+sub;palette=themes[g.v];
 const age=g.ultimate?clock-g.ultimate.at:10;
 const recoil=simple?0:(g.shake||0)*20+(g.thump||0)*13;
 const focus=g.focus||0,zoom=simple?0:focus*.095+.044*sin(PI*unit(age/.65))+.002*recoil;
 // Move the ground and its margins with the effects, including during zoom.
 const surface=g.touch&&!g.preview?cvs.parentElement:cvs;
 const sceneId=(g.touch?'touch':'wide')+g.v+(g.match?.foe.id||'')+(g.route?'q'+g.quest+'-'+g.leg:'');
 if(cvs.dataset.village!==sceneId){
  cvs.dataset.village=sceneId;
  if(!g.preview&&cvs.parentElement)(g.touch?cvs:cvs.parentElement).removeAttribute('style');
  const stage=g.match?.scene||(g.route?(g.boss?terrain.lair:terrain.lane):grounds[g.v]);
  const lane=g.route&&!g.boss;
  surface.style.background='url('+stage.src+') center / '+(lane?'150%':'100%')+' 100% no-repeat';
  if(lane)surface.style.backgroundPosition=(g.leg?70:0)+'% center'
 }
 if(g.crossing)surface.style.backgroundPosition=((g.leg?70:0)+g.scroll*(g.leg?30:70)).toFixed(2)+'% center';
 const anchor=focus?(g.p.x/12.8)+'% '+min(100,(g.p.y+202)/7.2)+'%':'';
 if(surface.style.transformOrigin!==anchor)surface.style.transformOrigin=anchor;
 const view=zoom||recoil?'translate('+(recoil*sin(clock*105))+'px,'+(recoil*cos(clock*132))+'px) scale('+(1+zoom)+')':'';
 if(surface.style.transform!==view)surface.style.transform=view;
 c.clearRect(0,0,1280,720);
 c.lineJoin='round';c.lineCap='round';
 atmosphere(g);
 if(focus>0){
  const x=g.p.x,y=g.p.y-52;
  const tint=c.createRadialGradient(x,y,20,x,y,550);
  tint.addColorStop(0,'#19244600');tint.addColorStop(.28,'#15173147');tint.addColorStop(1,'#130f27a8');
  c.save();c.globalAlpha=focus*(simple?.45:.83);c.fillStyle=tint;c.fillRect(0,0,1280,720);c.restore()
 }
 if(age<.79)ultimate(g,age);
 for(const f of g.fx)if(floorFx.has(f.kind)||bothFx.has(f.kind))effect(f,g,true);
 for(const k of g.zones)cyclone(k,false);
 if(g.tether)shadowLine(g.p,g.tether.enemy,4-g.tether.life);
 for(const e of g.enemies)enemiesTelegraph(e);
 if(g.rivalSpirit?.leap){
  const s=g.rivalSpirit,{end,r,at:began,d}=s.leap;
  const u=unit((s.age+sub-began)/d);
  at(end.x,end.y,()=>{
   ellipse(0,0,r,r,'#a30e284d');
   ellipse(0,0,r,r,'#ff5539',3);
   arc(0,0,r,-PI/2,tau*u,'#fff3b7',5);
   ellipse(0,0,max(1,r*(1-u)),max(1,r*(1-u)),'#ffdca788',2)
  })
 }
 // Within the same lane, keep the striking limb visible across the hit.
 const depth=o=>{
  const m=o.motion?.i===0?o.motion:o.attack;
  if(m?.combo==null)return o.y;
  const {contact}=blows[m.combo];
  const phase=(clock-m.at)*60-(m===o.motion?contact:0);
  return o.y+(phase>=-5&&phase<=9?26:0)
 };
 const cast=[...g.enemies,g.p.fallen?null:g.p,g.clone,g.spirit,g.rivalSpirit,...g.squad,...(g.falls||[])];
 for(const o of cast.filter(Boolean).sort((a,b)=>depth(a)-depth(b))){
  if(o.fallen)fallen(o,g);
  else actor(o,g)
 }
 for(const s of g.shots)shot(s);
 for(const k of g.zones)cyclone(k,true);
 for(const f of g.fx)if(f.kind!=='text'&&!floorFx.has(f.kind))effect(f,g,false);
 for(const f of g.fx)if(f.kind==='text')effect(f,g,false);
 if(g.cleared&&!g.boss&&!g.crossing){
  const u=sin(clock*5)*6;
  at(1101+u,376,()=>{
   light(0,0,90,'#ffc953',.7);
   for(const d of [0,26]){
    path([[d-10,-27],[d+12,0],[d-10,27]],'#612a14',16);
    path([[d-10,-27],[d+12,0],[d-10,27]],'#ffe48a',9)
   }
  })
 }
 if(g.crossing){
  const u=g.crossing.t;
  if(!simple)for(let i=0;i<29;i++)shard(1340-1470*frac(i*.17+2*u),noise(i)*720,PI,115,1.7,'#fff6c981');
  c.fillStyle='#102326';c.fillRect(1280*(1-out(unit((u-.64)/.36))),0,1280,720)
 }
 if(g.p.hurt&&!simple){
  const edge=c.createRadialGradient(640,360,185,640,360,730);
  edge.addColorStop(0,'#cc000000');edge.addColorStop(1,'#fb1e1860');c.fillStyle=edge;c.fillRect(0,0,1280,720)
 }
}

// The seal animation is anchored to the feet. Input advances the pose and halo.
function weaving(g){
 const r=g.ritual,s=r.art,col=s.color,z=r.elapsed+sub/(g.speedRatio||1),spin=r.id===11;
 const power=r.pos/s.seq.length,charge=unit(r.pulse/.29);
 const size=54+24*power;
 light(0,-54,116,col,.43+power*.37);
 ellipse(0,0,size,size*.34,'#14253285');
 swirl(0,0,size,.34,2*z,col,9);
 swirl(0,0,size*.74,.34,-2*z,white,4);
 for(let i=0;i<18;i++){
  const u=frac(i*.62+z*.76),a=i*2.4+z*3;
  const x=cos(a)*size*(1-u*.4);
  shard(x,-110*u+sin(a)*14,-1.6,3+8*(1-u),2,i%3?col:white)
 }
 if(!simple&&power)elementCharge(r,z,size,power);
 const dir=g.p.face;
 const kick=simple?0:sin(PI*charge)*charge;
 const hand=dir*[13,13,11][g.h],y=-48;
 const open=r.flow.duration?sin(PI*unit(r.flow.elapsed/r.flow.duration)):0;
 const snap=simple?0:sin(unit(r.flow.sinceLanding/.23)*PI);
 sealWake(g,r,hand,y,col);
 if(spin)drawSprite(mudra[g.h*2+1],0,0,106+1.2*sin(z*4.5)-kick*4,dir,kick*dir*.035);
 else{
  c.save();c.rotate(dir*(.024*snap-.028*open));
  const breath=sin(z*4.1);
  shinobi(c,mudra[g.h*2],r.flow.frame,g.h,108+1.2*breath-3*snap+open*1.8,dir,breath,open*2.7+snap*.68);
  c.restore();
  const canvas=g.preview?null:document.getElementById('handView');
  if(canvas&&canvas.shown!==r.flow.frame){
   closeup(canvas,r.flow.frame,g.h);canvas.shown=r.flow.frame;
   const name=document.getElementById('handName');
   name.textContent=r.flow.key?meaning(r.flow.key)+(g.touch?'':' · '+r.flow.key):'Chuẩn bị'
  }
 }
 const rr=8+power*8+charge*5;
 if(r.flow.current&&!spin&&!simple)stamp(r,dir,col);
 c.save();c.translate(hand,0);
 light(0,y,rr*1.85,col,.36);light(0,y,rr*.65,white,.09+charge*.28);
 if((r.id===10||r.id===18||r.id===25)&&power>.2)at(0,y,()=>{
  const cycle=Math.floor(z*13),n=1+Math.floor(3*power);
  light(0,0,50*power,'#49bfff');
  for(let i=0;i<n;i++){
   const a=tau*i/n+sin(z*3)+.28*noise(cycle+i);
   const d=22+power*(27+noise(cycle*2+i)*16),jump=8*noise(cycle*3+i)+2;
   const bolt=[[0,0],[d*.4,-jump],[d*.43,jump],[d*.72,4-jump],[d,3]];
   at(0,0,()=>{c.rotate(a);path(bolt,'#5146d3',5);path(bolt,'#bafaff',2.5);path(bolt,white,1.25)})
  }
 });
 if(spin)ball(0,y,rr);
 else{
  swirl(0,y,rr+4,.89,z*5,white,2);
  if(r.timed)swirl(0,y,rr*1.3,.82,-z*6,r.id===12?(sin(z*12)>0?'#40dfff':'#ffac48'):col,6)
 }
 c.restore();
 if(!simple&&power>.01){
  for(let j=0;j<8;j++){
   const u=frac(z*1.45+j*.17),a=j*2.4+z*2.7;
   const reach=(1-u)*(47+power*42);
   const x=hand+cos(a)*reach,dy=y+sin(a)*reach*.75;
   shard(x,dy,a,2+u*5,1.45,j%3?col:white);
  }
 }
 for(let k=0;k<s.seq.length;k++){
  const a=-PI*.5+tau*k/s.seq.length+z*.7,x=cos(a)*size,y=-53+sin(a)*size*.91;
  ellipse(x,y,5,5,ink);ellipse(x,y,4,4,k<r.pos?col:'#fffbde');
  if(k<r.pos)light(x,y,12,col)
 }
}
// Orbiting elemental details sit behind the silhouette and grow with the input.
function elementCharge(r,z,size,power){
 const id=r.id;
 if([10,11,18,25].includes(id))return;
 const n=3+Math.floor(power*6);
 for(let i=0;i<n;i++){
  const u=frac(i*.618+z*.87),a=i*2.4+z*2.1;
  const x=cos(a)*size*(1-.23*u),y=sin(a)*.28*size-u*65;
  const k=sin(PI*u)*power;
  if(id>=4&&id<=6||id===17){
   flame(x,y,1+4.7*k,z*16+i)
  }else if(id===9||id===15||id===12&&r.timed&&i%2){
   stone(x,y,1+6*k,z*5+i)
  }else if(id===8||id===16||id===12&&r.timed&&!(i%2)){
   ellipse(x,y,2+4*k,2+6*k,'#0b77d9');
   ellipse(x-1,y-1,1+3*k,1+4*k,'#7eecff');
   ellipse(x-2,y-2,1,1,white)
  }else if([7,12,13,21,28].includes(id)){
   shard(x,y,a+z,4+7*k,1.5+2*k,'#1a7537');
   shard(x,y-1,a+z,2+5*k,1.3,'#bdef72')
  }else if(id===3||id===20){
   ribbon(0,-2,size*(.65+.3*u),.27,2*a,2.2,6*k,'#1a1032')
  }else{
   arc(x,y,3+5*k,a,3.2,white,2,.7)
  }
 }
}
// The stamp follows the fingers, even when the player has queued more input.
function stamp(r,dir,col){
 const index=signs.indexOf(r.flow.current),t=unit(r.flow.sinceLanding/.55);
 const x=-dir*(88+11*out(t)),y=-78-12*out(t),size=23+4*(1-unit(r.flow.sinceLanding/.22));
 at(x,y,()=>{
  c.globalAlpha*=1-.26*t;
  light(0,0,size*2.6,col);
  ellipse(0,0,size+3,size+3,ink);
  ellipse(0,0,size+1,size+1,gold);
  if(index>=0){
   const w=zodiac.width/4,h=zodiac.height/3;
   c.save();c.beginPath();c.arc(0,0,size,0,tau);c.clip();
   c.drawImage(zodiac,index%4*w,Math.floor(index/4)*h,w,h,-size,-size,size*2,size*2);
   c.restore()
  }else text(0,9,'×',white,29);
  arc(0,0,size+7,t*3,4.18*(1-t),white,2);
  text(0,size+20,meaning(r.flow.current),white,16)
 })
}
function ball(x,y,r){
 light(x,y,r*2.3,'#20bfff');ellipse(x,y,r,r,'#076dc4');
 light(x,y,r,'#baffff');
 at(x,y,()=>{
  for(let i=0;i<5;i++){
   c.rotate(1.77);swirl(0,0,r*.97,.32+i*.13,clock*11+i*2,i%2?'#42ddff':white,2.6)
  }
 })
}
function rushArt(o,g){
 const r=o.rush,v=r.index===10;
 const dir=o.face;
 const age=r.age+sub,u=unit((age-.1)/.23);
 if(age<.065)drawSprite(actors[g.h][6],0,0,96,dir);
 else if(u<.13)fighter(g.h,1,-4*dir,0,dir);
 else if(u<.79)drawSprite(actors[g.h][11],0,-6*sin(PI*u),78,dir);
 else fighter(g.h,2,6*dir,0,dir);
 if(!simple&&u>0){
  c.save();c.scale(dir,1);c.globalAlpha*=sin(PI*u);
  for(let i=0;i<5;i++){
   const y=-16-12*i;
   const length=74+noise(i)*133;
   shard(-length*.2,y,PI,length,2.7,i%2?white:v?'#817cff':'#3feaff')
  }
  c.restore()
 }
 const x=dir*(32+16*out(u));
 if(v)at(x,-44,()=>{
  light(0,0,55,'#3abadf');
  for(let i=0;i<6;i++){
   const a=i*1.05+clock*6;
   path([[0,0],[cos(a)*24,sin(a)*24],[cos(a+.4)*35,sin(a+.4)*35],[cos(a)*55,sin(a)*55]],'#c4f9ff',3)
  }
 });
 else ball(x,-40,29)
}
function branch(f,t){
 const e=f.enemy,dx=e.x-f.x,dy=e.y-f.y;
 const k=out(t*9);
 for(let i=-1;i<=1;i++){
  const pts=[[0,-46]];
  for(let n=1;n<=8;n++){
   const u=n*k/8,x=u*dx+i*13*sin(u*8),y=u*dy-46+sin(u*11+i*1.4)*12;
   pts.push([x,y]);
   if(n%2===0)shard(x,y,i*1.14+n,15,6,'#2e9b50')
  }
  if(k>.6)for(let n=2;n<8;n+=3){
   const [x,y]=pts[n],d=n===2?-1:1;
   path([[x,y],[x+d*13,y-18],[x+d*11,y-31]],'#854526',4);
   shard(x+d*11,y-27,-1.26,16,5,'#59bf5b')
  }
  path(pts,'#4a311e',11);path(pts,'#ae6931',6);path(pts,'#e1a45f',2)
 }
 if(k>.98)for(let j=0;j<4;j++){
  ribbon(dx,dy-7-j*14,42,.42,clock+j*2,4.1,10,'#774126',12);
  shard(dx+38*cos(j+clock),dy-j*16-15,-1.4+j*.85,15,6,'#57c85a')
 }
}
function earthDragon(f,t){
 const r=out(t*5),y=42*r;c.scale(f.dir,1);
 plume(0,0,64,t,f.seed);
 for(let j=0;j<5;j++)stone(-14*sin(j*.7),-y*j/4,22+r*5,j);
 c.translate(0,-y-12);
 path([[-32,-36],[-12,-22],[-2,-34],[22,-15],[43,-8],[44,4],[14,4],[41,17],[37,24],[-14,16],[-31,-7]],'#532b20');
 path([[-24,-23],[6,-17],[30,-9],[39,0],[10,0],[-12,12]],'#bf7031');
 path([[-12,-15],[14,-9],[2,-6]],gold);
 const open=sin(unit(t*1.5)*PI)*(.6+.4*sin(t*54));
 path([[0,2],[28,7+open*17],[40,11+open*21],[24,18+open*19],[-8,8]],'#995028');
 path([[25,3],[33,3],[29,12]],'#fff9d7');
 for(let n=0;n<3;n++)shard(-22-n*7,-18+n*8,-2.3,18+n*4,5,'#f2b558');
 light(0,-10,17,'#ff2c04',open);
 light(22,7,23,'#ff9f30',.72)
}

// Each artwork runs on the simulation's wind-up / launch / follow-through
// clock. Projectiles and bursts are emitted by combat.js, never by paint().
// Art-aligned motion. Close two helices around the seal, then fan them
// outward on the simulation's release event. Keep the face and aim line clear.
function castFlow(m,u,v,color){
 const d=m.dir;
 if(!m.launched){
  const rise=out(u),reach=82-59*rise;
  c.save();c.globalAlpha*=.85*sin(PI*u);
  for(let side=0;side<2;side++){
   const a=side*PI+u*4.8;
   ribbon(d*11*rise,-5-36*rise,reach,.46,a,2.64,5,color,24-9*rise);
   ribbon(d*11*rise,-5-36*rise,reach+3,.46,a-.2,2.34,1.65,white,24-9*rise)
  }
  c.restore();return
 }
 const t=unit(v*m.follow/.28);
 if(t>=1)return;
 const ring=out(t),f=1-t;
 c.save();c.globalAlpha*=f*f;
 light(0,-11,107,color,.75,.44);
 for(let i=0;i<3;i++){
  ribbon(0,-5,42+69*ring,.3,i*tau/3-d*t,2.02,6*f,color,13*ring);
  ribbon(0,-5,39+66*ring,.3,i*tau/3-d*t,1.82,2.5*f,white,13*ring)
 }
 for(let j=0;j<7;j++){
  const a=j*tau/7+.28*m.i,r=34+(46+44*noise(j+m.i))*ring;
  shard(r*cos(a),r*sin(a)*.27-4-sin(PI*t)*12*noise(j),a,8+10*ring,2*f,j%2?white:color)
 }
 c.restore()
}
function performanceArt(p,g){
 const m=p.perform,{i,dir}=m,h=g.h;
 const age=m.age+sub,u=unit(age/m.wind),v=unit((age-m.wind)/m.follow);
 const load=sin(PI*.5*u),drive=out(v*4),settle=sin(PI*v),easeOff=1-out((v-.64)/.36);
 const pose=mudra[2*h],z=clock;
 if(!simple)castFlow(m,u,v,arts[i].color);
 if(i>=13){schoolPose(p,g,m,u,v);return}
 if(i>=4&&i<=7){
  // Hips stay planted. The torso hinges backwards, pauses on a full breath
  // and tilts into the stream. Draw the nozzle from the transformed lips.
  const fill=sin(unit(u*1.15)*PI*.5)*(1-drive);
  const lean=dir*(-.155*fill+.235*drive*easeOff+.018*sin(v*15)*settle);
  const height=107+9*fill-5*settle;
  const mx=dir*[.123,.128,.103][h]*height,my=-height*.587;
  const lipX=mx*cos(lean)-my*sin(lean),lipY=my*cos(lean)+mx*sin(lean);
  c.save();c.rotate(lean);
  shinobi(c,pose,m.frame,h,height,dir,0,(6.8*load+2*drive)*easeOff);
  ellipse(mx,my,2+1.1*fill,1.5+1.7*load,'#4e1726');
  ellipse(mx,my+.95,1.8,1.1,'#ed8261');c.restore();
  if(!m.launched){
   light(lipX,lipY+9,24+23*u,i===7?'#9afede':'#ff7826',u*.8);
   at(lipX,lipY,()=>{
    c.scale(dir,1);
    for(let j=0;j<(simple?5:15);j++){
     const t=frac(u*1.4+j*.363),a=(noise(j)-.5)*2.4;
     const d=(1-t)**1.5*(68+noise(j+1)*84);
     const x=cos(a)*d,y=sin(a)*d;
     const length=2+18*sin(t*PI);
     shard(x,y,a,length,1.28*sin(t*PI),j%4?white:'#ffdf97')
    }
    for(let j=0;j<3;j++){
     const t=frac(u*1.8+j/3);
     ribbon(0,0,6+95*(1-t),.86,-.93,1.85,2*sin(PI*t),'#fff6dbbc')
    }
   });
  }else{
   // Align with the flight vector, including diagonal shots.
   at(lipX,lipY,()=>{
    c.rotate(m.a);const wind=i===7;
    const wave=i===5?.54+.46*Math.cos((age-m.wind)*tau/.075):1;
    const length=(i===6?167:i===5?75:112)*easeOff*(.74+wave*.26);
    light(0,0,54*easeOff,wind?'#39ebda':'#ff6c0f',.92);
    for(let n=0;n<3;n++){
     const r=(22+wave*9)*easeOff*(1-n*.34),l=length*(1-.1*n);
     c.beginPath();c.moveTo(0,-2);
     c.bezierCurveTo(l*.45,1,l*.65,-r*1.5,l,-r);
     c.quadraticCurveTo(l*1.13,0,l,r);
     c.bezierCurveTo(l*.58,r*.7,l*.43,3,0,2);
     c.fillStyle=(wind?['#3fddce77','#85fff2ca',white]:['#f13a0c','#ffae14','#fff8ac'])[n];
     c.fill()
    }
    if(!simple)grit(30,0,65,v,m.i,wind?white:gold,14,0)
   })
  }
  return
 }
 if(i<4){
  const rise=sin(u*PI)*3,tilt=(i===3?.16:-.05)*load*easeOff;
  c.save();c.rotate(dir*tilt);
  const rig=i===2?transition('F','J',unit(u*1.45)):m.frame;
  shinobi(c,pose,rig,h,108+rise-6*settle,dir,0,load*2);c.restore();
  if(i===3){
   ellipse(0,0,56*load,14*load,'#1a1538ca');ribbon(0,0,72*load,.32,-z*5,5,6,'#bc8bfa')
  }else{
   const s=i===1?'#86e683':i===2?'#ffb226':'#86ffff';
   for(const side of [-1,1])ribbon(0,-43,30+19*load,.94,side*z*6+side,2.6,4,s,9);
   light(dir*12,-51,36*load,s,.6)
  }
 }else if(i===10||i===11){
  const x=dir*(18+16*load),y=-44+8*load;
  drawSprite(actors[h][6],0,0,101-4*load,dir,-dir*.04*load);
  if(i===11){
   ball(x,y,9+24*load);
   for(let j=0;j<6;j++)ribbon(x,y,65-24*load,.66,z*10+j,1.6,3,'#a3f9ff',7)
  }else at(x,y,()=>{
   light(0,0,95*load,'#318aff');light(0,0,38*load,white);
   for(let j=0;j<8;j++){
    const a=j*2.4+z*5,d=(33+noise(Math.floor(z*20)+j)*68)*load;
    at(0,0,()=>{c.rotate(a);const b=[[0,0],[d*.38,-8],[d*.41,4],[d*.8,-6],[d,0]];
     path(b,'#5d57d6',7);path(b,'#66efff',3);path(b,white,1.6)})
   }
  })
 }else{
  const slam=out((u-.62)/.38)*easeOff;
  const earth=i===9,water=i===8;
  if(earth&&u>.77)fighter(h,v>.75?0:5,9*dir*slam,0,dir);
  else drawSprite(actors[h][u<.38?5:u<.78?6:7],dir*9*slam,0,106-6*slam,dir,dir*.11*slam);
  if(m.launched)return;
  for(let j=0;j<12;j++){
   const a=tau*j/12+z*3,x=cos(a)*(61-14*u),y=sin(a)*16;
   const v=frac(j*.73+u*1.5);
   if(earth)stone(x,y-sin(PI*v)*26,2+5*u,a);
   else if(water)ellipse(x,y-v*96*u,2,6,white);
   else shard(x,y-v*68,a+z,12*load,4*load,j%2?'#8de561':'#368641')
  }
 }
}
// A turbulent corona, three rolling fronts, incandescent core and sparks.
function solarFlame(r,elapsed){
 const size=r*(.73+.43*out((elapsed-.16)/.22));
 const tail=min(max(0,elapsed*335-size*.4),174);
 light(0,0,size*2.4,'#ff3000',.86);
 light(-tail*.4,0,size*1.68,'#ff9b10',.91,.79);
 for(let j=0;j<(simple?9:22);j++){
  const t=frac(elapsed*2.14+j*.361);
  const y=(noise(j+4)-.5)*size*1.68;
  const tip=-tail*(.36+t*.62)-size*.36;
  c.beginPath();c.moveTo(4,y-size*.24);
  c.quadraticCurveTo(tip*.58,y-size*.38,tip,y*1.36+12*sin(j+clock*12));
  c.quadraticCurveTo(tip*.42,y+size*.1,4,y+size*.28);
  c.fillStyle=['#d72b14','#fe4612','#ff9611'][j%3];c.fill()
 }
 for(let j=0;j<4;j++){
  const scale=size*(1-j*.187),q=clock*(j%2?7:-6)+j*2;
  c.beginPath();
  for(let n=0;n<=72;n++){
   const a=n*tau/72;
   const d=scale*(1+.075*sin(6*a+q)+.05*cos(11*a-q*1.7)+.033*sin(16*a+q));
   c.lineTo(d*cos(a)+j*size*.049,d*sin(a))
  }
  c.fillStyle=['#d92c10','#ff6510','#ffb619','#fff280'][j];c.fill();
  for(let n=0;n<3;n++)ribbon(0,0,scale*1.11,.97,q*.48+n*2.1,1.93,scale*.105,j>1?'#fffed3':'#ffb529')
 }
 light(size*.17,0,size*.72,'#fffde1');
 ellipse(size*.22,0,size*.27,size*.23,'#fffbd3');
 for(let i=0;i<(simple?8:31);i++){
  const u=frac(clock*1.3+noise(i)*2),a=i*2.4+clock*.33;
  shard(cos(a)*size*(1.08+u*.39)-tail*u,sin(a)*size*(1+.55*u),-.2*sin(a),14*(1-u),2*(1-u),i%2?gold:white)
 }
}
function dragonFlame(t){
 const q=sin(19*t)*6;
 comet(38,111,t);
 for(const d of [-1,1]){
  path([[-15,d*29],[-62,d*52+q],[14,d*25],[48,d*15],[4,d*5]],'#ff6414');
  path([[18,d*15],[3,d*24],[-32,d*34],[0,d*15]],'#ffdc29');
  path([[7,d*15],[20,d*8],[0,d*7]],'#772228')
 }
 path([[10,-8],[49,-9],[48,-2],[14,0],[46,6],[37,10],[8,7]],'#ffb70c')
}
function leafEffect(f,t,g){
 const r=f.r*out(t),q=sin(t*PI);
 switch(f.kind){
  case 'leaves':
   for(let j=0;j<(simple?7:19);j++){
    const a=j*2.4+t*1.65,d=r*(.5+noise(j)*.62);
    const x=cos(a)*d,y=sin(a)*d*.58-35-q*42+t*t*45;
    shard(x,y,a+1.75,16*(1-t),5*(1-t),j%3?'#377b2c':'#9dea5a');
    shard(x,y-1,a+1.75,13*(1-t),2*(1-t),'#daec64')
   }break;
  case 'split':{
   const x=f.end.x-f.x,y=f.end.y-f.y;
   for(let j=0;j<3;j++){
    const u=out(unit(t*1.56-j*.12));
    if(!simple&&t<.61)at(x*u,y*u-22*sin(PI*u),()=>{
     c.globalAlpha*=(.61-t)*.74;drawSprite(actors[g.h][4],0,0,102,f.dir)
    });
    ribbon(x*u,y*u-23,r*.81,.55,j*2.1+t*8,2.23,6,f.fake?'#bcfff6':'#ffe0a7',25)
   }
   plume(x,y-35,85,t,f.seed,f.fake?'#cafffe':'#fff5e5');break
  }
  case 'detonate':
   if(t<.4)at(0,-58,()=>{
    c.globalAlpha*=1-(t/.4)**2;
    c.scale(1+t,1-.28*t);solarFlame(77+23*t,.27+t*.15)
   });
   light(0,-52,196*(1-t),'#fff879');
   if(t<.32)ellipse(0,-46,97*sin(t/.32*PI),78*sin(t/.32*PI),'#fffad398');
   for(let j=0;j<6;j++){
    ribbon(0,-26,r*1.26,.61,j*1.05+t,1,11*(1-t),j%2?'#ffa014':'#fff5a3',18);
    const a=j*2.4;
    plume(r*.67*cos(a),-52+sin(a)*r*.34-t*63,69,unit(t+.02),j,'#be7050');
    if(t<.78)at(cos(a)*r*.53,-24-t*67+24*sin(a),()=>{
     c.rotate(cos(a)*.69);
     flame(0,0,(23+13*noise(j))*(1-t),clock*8+j)
    })
   }
   grit(0,-53,r*1.51,t,1,gold,38,51);break;
  case 'splash':
   for(let j=0;j<33;j++){
    const a=j*2.4,x=cos(a)*r,y=sin(a)*r*.38-q*(42+66*noise(j));
    ellipse(x,y,3,7,j%3?'#57dbff':white);
    if(j%4===0)ribbon(0,0,r,.42,a,1.6,9*(1-t),'#a3f8ff',q*37)
   }break;
  case 'thunderPath':case 'vortexPath':{
   const dx=f.end.x-f.x,dy=f.end.y-f.y,d=Math.hypot(dx,dy),progress=unit((t-.17)*2.42);
   c.translate(0,-39);c.rotate(Math.atan2(dy,dx));
   if(!progress)break;
   if(f.kind==='thunderPath'){
    for(let j=0;j<4;j++){
     const pts=[];
     for(let k=0;k<=18;k++)pts.push([d*progress*k/18,(noise(j*24+k+Math.floor(clock*18))-.5)*63*sin(PI*k/18)]);
     path(pts,'#664affbb',7);path(pts,'#83edff',4);path(pts,white,1.6)
    }
    if(progress>.8)grit(d,0,92,t,7,'#8af8ff')
   }else{
    for(let k=0;k<8;k++){
     const x=d*k/8;
     if(x<progress*d)ribbon(x,0,45*(1-t*.44),1.2,clock*15-k,4.75,7,k%2?'#63e5ff':white,12)
    }
   }break
  }
 }
}
function shadowLine(p,e,age){
 const dx=e.x-p.x,dy=e.y-p.y,u=out(age/.32);
 ellipse(p.x,p.y,36,12,'#1e143de0');
 for(let k=-1;k<=1;k++){
  const curve=[];
  for(let i=0;i<=25;i++){
   const f=i/25*u;
   curve.push([p.x+dx*f+sin(f*12+clock*4)*7*sin(f*PI),p.y+dy*f+sin(f*PI)*(k*17+cos(f*19+clock*3)*6)])
  }
  path(curve,'#170d2cee',k?6:17);path(curve,k?'#563880':'#302447',k?1:4)
 }
 if(u>.9){
  ellipse(e.x,e.y,46,14,'#201333ee');
  for(let j=0;j<5;j++)ribbon(e.x,e.y,47,.36,clock*3+j*1.25,1.8,7,'#ba95ff',11+5*cos(j+clock*6))
 }
}
function waterBarrier(o){
 const strength=unit(o.wall*4)*out((6-o.wall)*4);
 for(let j=0;j<4;j++){
  const y=-19*j*strength;
  ribbon(0,y,74+j*3,.37,clock*4+j*1.5,4.81,15,j%2?'#bdf9ff':'#199be4aa',17*strength)
 }
 for(let j=0;j<26;j++){
  const x=cos(clock*2.4+j*2.4)*73,u=frac(clock*1.1+j*.44);
  const y=-104*u*strength+16*sin(clock*2.4+j*2.4);
  ellipse(x,y,2,4,j%3?'#9df7ff':white)
 }
}
function windRush(t,a){
 c.translate(0,-61);c.rotate(a);
 for(let j=0;j<9;j++){
  const u=unit(t*1.38-j*.048),r=21+141*u,x=605*out(u*.81);
  ribbon(x-r*.8,0,r,.94,-1.26,2.52,17,j%2?'#f4fffacc':'#44eac777');
  ribbon(x-r*.8,0,r*.89,.94,-1.12,2.24,4,white)
 }
 for(let j=0;j<30;j++){
  const x=660*t*(.5+.64*noise(j)),y=sin(j*4+clock*3)*t*181;
  shard(x,y,-.2+noise(j)*.42,19+33*noise(j),1.8,white);
  if(!simple)shard(x+14,y+12,j+clock*12,17,5,j%2?'#9bea70':'#50a848')
 }
}

// Secondary motion on the wrist and sleeve follows the palms. A short breath
// precedes release, and the body settles before returning to the run cycle.
function sealWake(g,r,x,y,color){
 if(simple)return;
 const flow=r.flow,phase=flow.duration?unit(flow.elapsed/flow.duration):0;
 const t=unit(flow.sinceLanding/.32),open=sin(PI*phase),strength=r.pos/r.art.seq.length;
 const band=(id,start)=>ribbon(x,y,22+open*23+id*8,.47,start+phase*2.55,2.9,1+open*4,id?white:color,open*16);
 if(open){band(0,.3);band(1,PI)}
 if(t<1){
  c.save();c.globalAlpha*=(1-t)**2;
  ellipse(x,y,14+63*out(t),13+33*out(t),color,3);
  for(let j=0;j<8;j++){
   const a=j*PI/4+flow.landed,d=(26+strength*30)*out(t);
   shard(x+cos(a)*d,y+sin(a)*d*.78,a,11*(1-t),2.5,white)
  }
  c.restore()
 }
 if(r.timed){
  for(let i=0;i<3;i++)ribbon(0,-10,62+i*7,.26,r.elapsed*4+2.094*i,1.72,5,color,18)
 }
}
function schoolPose(p,g,m,u,v){
 const {i,dir,launched}=m,z=clock,load=sin(u*PI*.5),settle=sin(v*PI),release=out(v*4);
 const col=arts[i].color,h=g.h,form=mudra[2*h];
 const body=(n,dx,dy,tilt,size=103,face=dir)=>drawSprite(actors[h][n],dx*dir,dy,size,face,tilt*dir);
 const grip=(lift=0,tilt=0)=>{
  c.save();c.rotate(tilt*dir);
  const rig=i===26?transition('F','J',unit(u*1.7)):m.frame;
  shinobi(c,form,rig,h,108+2*sin(u*PI)-4*settle,dir,cos(z*4),lift);
  c.restore()
 };
 const arcPath=(col,r)=>{for(let k=0;k<3;k++)ribbon(8*dir,-48,r+k*5,.6,k*2+z*8,2.3,3,col)};
 let glow=load*(1-v);
 if(i>=30){
  const touch=out((u-.44)/.56)*(1-v);
  if(u<.46)grip(4*load,-.05);
  else if(u<.68)fighter(h,1,0,0,dir);
  else if(u<.85)body(8,7*touch,0,.06,84);
  else fighter(h,v<.7?5:0,16*dir*touch,0,dir);
  at(40*dir,0,()=>{
   c.globalAlpha*=1-v;
   glyph({r:100,c:col},unit(.08+u*.95));
   light(0,0,88*touch,col)
  });
  return
 }
 if(i===13){
  if(u<.48)fighter(h,1,-6*dir,0,dir);
  else if(!launched||v>.74)fighter(h,5,dir*9*load,0,dir);
  else body(11,9,1,.05,79);
  for(let j=0;j<4;j++)shard(-dir*(14+j*16),-20-j*10,dir>0?0:PI,45*glow,2*glow,col);
  return
 }
 if(i===23||i===28){
  const kick=i===28,coil=sin(PI*u);
  const impact=sin(PI*unit(v*1.7));
  const pose=kick?(u<.38?1:u<.92?3:v<.25?'foot':v<.45?3:v<.75?'foot':v<.9?5:0):
   u<.3?0:u<.69?1:u<.93?2:v<.65?5:0;
  fighter(h,pose,12*impact*dir,0,dir,dir*(kick?-.12*coil+.09*sin(PI*v*2):-.15*coil+.06*impact));
  const x=(kick?36:19+impact*28)*dir,y=kick?-45-18*cos(v*PI*2):-70+impact*50;
  light(x,y,48*glow,col);ribbon(x,y,23,.64,z*13,4.6,5,white);
  if(kick&&launched)ribbon(0,y,71,.45,v*12,4.8,10,col,14);
  return
 }
 if(i===22){
  const phase=v*PI*15;
  if(!launched)grip();
  else fighter(h,v>.93?0:abs(cos(phase))<.57?3:'foot',0,-3*abs(cos(phase)),cos(phase)>0?1:-1);
  arcPath(col,33+load*13);return
 }
 if(i===21){
  body(v>.02?7:6,release*6,0,(-.11*load+.25*release)*(1-v));
  if(!launched){const y=-55-load*76;light(0,y,92*load,col);windDisc(load*41);function windDisc(r){at(0,y,()=>razorDisc(r,z))}}
  return
 }
 if(i===29){
  if(launched&&v<.705)c.globalAlpha*=.16;
  if(v>.705)body(9,-10,0,-.21,99,-dir);else grip(4*glow,-.03);
  arcPath(col,23+load*12);return
 }
 if(i===27&&v>.6){body(9,-16*settle,0,-.18,104,-dir);return}
 if(i===19||i===18||i===27){
  const throwBeat=i===19?sin(v*3*PI):settle;
  if(u<.49)grip();
  else fighter(h,u<.77?1:v<.1?2:v<.58?'palm':0,10*throwBeat*dir,0,dir*(-.1*glow+.06*throwBeat));
  light(27*dir,-48,56*glow,col);
  for(let j=-2;j<=2;j++)shard(26*dir,-48,(dir===1?0:PI)+j*.53,37*glow,1.9,col);
  return
 }
 if(i===15||i===16){
  const slam=out((u-.57)/.43)*(1-v);
  if(i===15&&u>=.68)fighter(h,v>.78?0:5,12*slam*dir,0,dir);
  else body(u<.32?5:u<.68?6:7,12*slam,0,slam*.12,106-9*slam);
  for(let j=0;j<10;j++){
   const a=tau*j/10+z*3,x=cos(a)*48,y=sin(a)*14;
   if(i===15)stone(x,y-sin(PI*u)*23,5*glow,a);
   else ribbon(0,y,45+u*29,.4,a,1.53,9*glow,j%2?white:col,52*glow)
  }
  return
 }
 grip(3*glow,i===17?-.13*load+.28*release*(1-v):i===20?.12*load:-.035);
 if(i===17&&launched){
  for(let j=0;j<7;j++)plume(dir*(22+j*15),-65+sin(z*7+j)*7,7+j*5,v,j,'#5a4755')
 }
 if(i===14){light(12*dir,-45,69*glow,col);arcPath(col,21)}
 if(i===25)for(let j=0;j<(simple?2:5);j++){
  const a=j*2.4+z*4;
  at(0,-41,()=>discharge(cos(a)*73*glow,sin(a)*59*glow,u*.7,Math.floor(z*12)+j))
 }
 if(i===26)for(const side of [-1,1])ribbon(0,-41,54*glow,.84,side*z*7,3.2,8,col,17);
 if(i===20||i===24)for(let j=0;j<12;j++){
  const a=j*2.4+z*5;ellipse(cos(a)*48,-34+33*sin(a),2,4,i===20?'#43255b':'#133731')
 }
}
function razorDisc(r,z){
 if(r<.5)return;
 light(0,0,r*2,'#27dfda',.77);
 for(let j=0;j<4;j++)at(0,0,()=>{
  c.rotate(j*PI*.5+z*11);
  path([[0,0],[r*.58,-r*.38],[r*1.66,-r*.12],[r*.6,r*.15]],'#23cfc8');
  path([[0,0],[r*.58,-r*.26],[r*1.7,-r*.13],[r*.59,.05*r]],'#edffff');
  ribbon(0,0,r*1.53,1,-.96,.83,4,'#a7fff3')
 });
 ball(0,0,r*.61)
}
function waterWyrm(t){
 const length=min(226,t*484);
 // Overlapping segments sweep from tail to head, with paired fins and a crest.
 for(let k=14;k>=0;k--){
  const x=-length*k/14,y=sin(t*11-k*.65)*min(25,k*5),r=32-1.65*k;
  ellipse(x,y,r*1.25,r,'#1164c2');ellipse(x,y-4,r*1.16,r*.85,'#2bbdf1');
  arc(x,y-4,r*.89,-2.5,1.65,'#c6fcff',3);
  if(k%2===0)shard(x,y-r*.73,3.9,19,5,'#b7ffff')
 }
 light(0,0,75,'#44d4ff');
 for(const side of [-1,1]){
  path([[-6,side*17],[-45,side*59],[13,side*27],[48,side*14],[23,side*4]],'#78f4ff');
  path([[1,side*14],[43,side*10],[23,side*2]],'#103b9e');
  path([[6,side*18],[28,side*11],[20,side*18]],'#fffbc0');
  ribbon(-21,side*7,45,.98,t*8*side,3,5,'#d7faff')
 }
 path([[5,-10],[52,-9],[44,1],[26,2],[44,10],[6,14]],'#e4ffff');
}
function schoolEffect(g,f,t){
 const z=clock,q=sin(PI*t),r=f.r,col=f.c,s=f.seed;
 const follow=o=>c.translate(o.x-f.x,o.y-f.y);
 switch(f.kind){
  case 'assistant':{
   const dir=f.dir,x=dir*72*out(t*5);
   c.globalAlpha*=.76;ellipse(x,0,30,9,'#1e243c55');
   drawSprite(actors[g.h][6],x,0,94,-dir,-dir*.14);
   ribbon(x,-72,50,.7,dir*z*9,4,5,col,34);break
  }
  case 'medicine':{
   follow(g.p);light(0,-45,106,col,.41);
   for(let j=0;j<8;j++){
    const k=frac(j*.71+z*.86),a=j*2.4+z*3,x=cos(a)*(39+9*k),y=-k*115;
    c.save();c.globalAlpha*=sin(k*PI);ellipse(x,y,5,5,col);
    ellipse(x,y,2.5,2.5,white);ribbon(0,y,48,.24,a,1.65,4,col);c.restore()
   }break
  }
  case 'rubble':
   for(let j=0;j<(simple?5:13);j++){
    const a=j*2.4,d=r*out(t)*noise(j+s);
    stone(cos(a)*d,sin(a)*d*.42-57*q,4+noise(j)*9*(1-t),a+t*6)
   }break;
  case 'wall':{
   const n=cos(f.a),d=sin(f.a);
   for(let j=-4;j<=4;j++){
    const x=-d*j*24,y=n*j*24;
    const h=(78+noise(j)*24)*out((t*18-abs(j)*.06))*min(1,(1-t)*12);
    at(x,y,()=>{
     path([[-24,1],[-21,-h*.8],[-9,-h],[20,-h+4],[24,0]],'#502916');
     path([[-19,0],[-17,-h*.8],[-7,-h+4],[15,-h+8],[19,0]],'#9b5537');
     path([[-16,-h*.8],[-7,-h+4],[18,-h+7],[7,-h*.77]],'#f9bf6d');
     path([[-10,0],[-3,-h*.55],[6,-h*.42],[3,-h*.75]],'#6b4029',3)
    })
   }break
  }
  case 'ash':{
   const k=out(t*2.5);
   ellipse(0,0,r*k,r*k*.65,'#4b354454');ellipse(0,0,r*k,r*k*.65,'#fa9250',3);
   for(let j=0;j<(simple?9:24);j++){
    const a=j*2.4+z*.42,d=noise(j+s)*r*k;
    const x=cos(a)*d+(f.start.x-f.x)*(1-k),y=sin(a)*d*.48-51+(f.start.y-f.y)*(1-k);
    ellipse(x,y,23+16*k,20+13*k,j%3?'#392e3cbc':'#6b5765a0');
    shard(x,y,a+t*2,8,2,gold)
   }
   light(0,-36,184,'#ff651b',t*t);break
  }
  case 'multiply':
   for(let j=-2;j<=2;j++)at(cos(f.a+j*.22)*86*t,sin(f.a+j*.22)*86*t-43,()=>{
    c.rotate(z*23);for(let k=0;k<4;k++){c.rotate(PI/2);path([[-7,2],[3,-25],[6,-2]],ink)}
    ellipse(0,0,4,4,gold)
   });break;
  case 'stitch':{
   const x=f.enemy.x-f.x,y=f.enemy.y-f.y,k=out(t*12);
   for(let j=0;j<4;j++){
    const a=j*1.57+z*.6,tx=x*k+cos(a)*29,ty=y*k+sin(a)*18;
    const pts=[[0,0],[tx*.4+sin(a)*47,ty*.4-18],[tx,ty],[tx+sin(a)*7,ty-89*out((t-.06)*14)]];
    path(pts,'#16102c',9);path(pts,col,1.6)
   }break
  }
  case 'razor':
   light(0,-41,229,col,.61);
   for(let j=0;j<(simple?7:16);j++){
    const k=frac(t*2+j*.31),a=j*2.4+z*14;
    ribbon(0,-k*143,r*(.56+.4*q)*(1-.53*k),.46,a,3,k*11+2,j%2?white:col,38)
   }break;
  case 'rotation':
   light(0,-43,r*1.4,col,.45);
   for(let j=0;j<9;j++){
    const k=frac(z*2+j*.31);
    ribbon(0,-k*118,r*Math.sqrt(1-k*k),.47,z*17+j*2,4,15,j%3?col:white,22)
   }break;
  case 'blossom':
   crack(s,r*1.3,t);swirl(0,0,r*out(t),.53,t*4,col,16);
   for(let j=0;j<(simple?9:30);j++){
    const a=j*2.4+t*.6,d=r*out(t)*(.48+.57*noise(j));
    const x=d*cos(a),y=d*sin(a)*.51-q*(55+noise(j)*61);
    if(j%3===0)stone(x,y,6+noise(j)*11,a+t*6);
    else at(x,y,()=>{c.rotate(a+t*4);ellipse(0,0,9,4,j%2?'#ffccdd':col)})
   }break;
  case 'insects':
   for(let j=0;j<(simple?20:52);j++){
    const a=j*2.4+z*5,d=(18+37*noise(j))*min(1,(1-t)*8),k=out(t*9-j*.005);
    const x=(f.enemy.x-f.x)*k+d*cos(a),y=(f.enemy.y-f.y)*k-46+d*sin(a+j*.45);
    ellipse(x,y,4,3,'#161532');ellipse(x-1,y-2,1.5,1,col)
   }break;
  case 'drain':{
   const x=(g.p.x-f.x)*t,y=(g.p.y-f.y)*t-42-64*q;
   light(x,y,33,col);ellipse(x,y,5,5,white);break
  }
  case 'current':
   light(0,-29,269,col,.66);
   for(let j=0;j<(simple?4:9);j++)at(0,-38,()=>{
    const a=j*2.4+.44;
    discharge(cos(a)*r*out(t*3),sin(a)*r*.72*out(t*3),t,j+s)
   });break;
  case 'kunai':{
   const k=unit(t*1.37),dx=f.end.x-f.x,dy=f.end.y-f.y;
   c.translate(dx*k,dy*k-48*(1-k)-28*q);
   c.rotate(f.a);shard(0,0,PI,87,3,gold);
   path([[-9,0],[4,-7],[32,0],[4,7]],ink);path([[-5,0],[3,-5],[30,0]],white);
   ellipse(-14,0,5,5,ink,3);break
  }
  case 'flashMark':
   ellipse(0,0,r*out(t),r*.34*out(t),gold,3);
   for(let j=0;j<9;j++)shard(0,-42,j*2.4,r*q,j%2?3:7,j%2?white:col);
   light(0,-41,185,col);break;
  case 'phantomTree':{
   const h=159*out(t*4);
   light(0,-63,118,'#932ca4');
   for(let j=0;j<7;j++){
    const x=(j-3)*23,y=-h+abs(j-3)*16;
    const pts=[[sin(j)*40,3],[cos(j)*8,-h*.4],[sin(j)*32,-h*.68],[x,y]];
    path(pts,'#32183a',14);path(pts,'#91577e',6);
    ellipse(x,y,27,19,j%2?'#972e75':'#e684bf')
   }
   for(let j=0;j<3;j++)ribbon(0,-21-j*23,39,.56,z*5+j,5,9,col,22);break
  }
 }
}
