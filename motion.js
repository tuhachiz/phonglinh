// Motion is sampled from simulation events and distance, never from draw count.
// A frame key >= 0 selects the matching row of move-<bank>.webp.
// Legacy poses have explicit names so frames can be mixed within a clip.
const clamp=t=>Math.min(1,Math.max(t,0));
const loop=t=>t-Math.floor(t);
const ease=t=>clamp(t)**2*(3-2*clamp(t));
const {sin,cos,PI}=Math;
export const petTurns=[3,4,5,3];
export const mobBank=(skin,type)=>skin!=null?'mob'+skin:'rival'+type;
export const petBank=k=>'pet'+k;
export const heroBank=h=>'hero'+h;

// Store a separate graphics snapshot. prevX and prevY are also used by wall
// collision and the shadow tether, so changing those would alter gameplay.
export function snapshot(o){
 if(!o)return;
 o.fromX=o.x;o.fromY=o.y;o.fromHeight=o.height||0;
 o.lastTravel=o.travel||0
}
export function stride(o){
 if(!o||o.fromX===undefined)return;
 const length=Math.hypot(o.x-o.fromX,o.y-o.fromY);
 // Never run in place through a teleport or during a knockback.
 if(length<27&&(o.moving||o.copy||o.origin)&&!o.leap)o.travel=o.lastTravel+length
}
export function samplePosition(o,alpha){
 const t=o.fromX===undefined||Math.abs(o.fromX-o.x)+Math.abs(o.fromY-o.y)>80?1:clamp(alpha);
 const mix=(a,b)=>t===1?b:a+(b-a)*t;
 return {x:mix(o.fromX,o.x),y:mix(o.fromY,o.y),height:mix(o.fromHeight,o.height||0),travel:mix(o.lastTravel,o.travel||0)}
}
function at(clip,t){
 for(const [end,key] of clip)if(t<end)return key;
 return clip.at(-1)[1]
}
export const heroHeights=[96,93,92,102,97,82,94,87,96,85,87,96];
export const heroPivots=[.55,.56,.53,.53,.54,.59,.56,.57,.58,.53,.57,.58];
// Timings in 60 Hz simulation ticks. Contact starts on the extended limb,
// independent of screen refresh rate, the practice speed and visual settings.
export const comboBank=h=>'combo'+h;
export const blows=[
 {contact:4,end:20,reach:118,power:16},
 {contact:6,end:20,reach:118,power:16},
 {contact:10,end:27,reach:141,power:27}
];
// Jab keys use the hero strip. The two kicks use the combo strip,
// with negative keys borrowing the original knee and landing poses.
const forms=[
 [[4,1],[10,2],[14,1],[20,0]],
 [[3,0],[6,1],[11,2],[14,3],[20,4]],
 [[4,5],[10,6],[14,7],[17,8],[20,-3],[23,9],[25,-5],[27,0]]
];
export function comboPose(combo,age,range=80){
 const {contact,end}=blows[combo];
 const t=clamp(age*60/end+1e-8)*end;
 const key=at(forms[combo],t);
 const phase=t-contact;
 const coil=sin(PI*clamp(t/contact));
 const extension=ease((t-contact*.38)/(contact*.62));
 const drive=extension*(1-ease((phase-2)/(end-contact-2)));
 const lift=combo===2?sin(PI*clamp((t-3)/17)):0;
 // At point blank range shorten the step, keeping the striking foot in
 // front of the opponent instead of sending the whole body through them.
 const step=clamp((range-51)/62);
 const reach=combo===0?1+step*46:combo===1?-13+step*43:-3+step*54;
 return {
  key,phase,lift,drive,
  dx:reach*drive-coil*(combo===2?8:4),
  dy:combo===2?-29*lift:combo===1?-2*coil:-2*drive,
  tilt:combo===0?.066*drive-.055*coil:combo===1?-.065*drive+.04*coil:
    -.075*lift+.12*sin(PI*clamp((t-16)/8))
 }
}
export function sprint(distance){
 const t=loop(distance/91);
 // Two foot contacts per stride. The outstretched poses pass above the floor.
 return {key:6+Math.floor(t*6),lift:(.5+.5*cos(4*PI*(t+.02)))*7,t}
}
const petHeight=[
 [.77,.79,.73,.62,.94,.85],[.79,.78,.76,.7,.99,.84],
 [.91,1.08,.82,.68,1.1,.95],[.97,1,.82,.6,1.04,.93]
];
const bound=[0,1,2,3];
const swim=[3,2,0,1,0,2];
const glide=[3,2,1,0,1,2];
export function familiar(o,pos,sub){
 const k=o.species,time=o.age+sub;
 const t=loop(pos.travel/[95,116,129,139][k]);
 let lift=0,key='idle',reach=0;
 if(time<.27)key=time<.15?3:4;
 else if(o.leap){
  const u=clamp((time-o.leap.at)/o.leap.d);
  key=u<.13?3:u<.38?0:u<.65?1:u<.83?2:5;
  reach=9*ease(u)
 }else if(o.attack>0){
  const u=1-clamp((o.attack-sub)/(k===2?.58:.36));
  key=k===2?(u<.24?5:u<.66?'strike':u<.85?1:4):
   u<.23?'strike':u<.48?5:u<.74?3:4;
  reach=10*(1-ease(u))
 }else if(o.trigger<.21&&o.turn<petTurns[k]){
  key=o.trigger<.088?3:4
 }else if(o.moving){
  const gait=k===2?swim:k===3?glide:bound;
  key=gait[Math.floor(t*gait.length)];
  if(k<2)lift=(k===0?19:8)*sin(PI*clamp(t/.78))
 }else if(sin(time*4)>.43)key=4;
 const size=key==='idle'?1:key==='strike'?[.81,.76,1.05,.91][k]:petHeight[k][key];
 return {key,size,lift,reach}
}
// Base height relative to the actor's idle silhouette. Regulate the height
// manually to keep the same head scale even in crouching and flying poses.
const monsterHeights=[
 [.98,.95,.95,1.06,.87,1],[1,.98,.95,.85,.95,.99],
 [.82,.81,.79,.73,.77,.9],[.91,.93,.89,.82,.8,1]
];
const rivalHeights=[.98,1,.95,.88,.82,.98];
const strideKeys=[0,1,2,1];
const bossSteps=[1,2,1,0];
const bossHeights=[
 [1,.95,.96,1.04,.87,1],[.99,.91,.96,.94,.94,.95],
 [.93,.84,.92,.78,.78,.94],[.94,.91,.94,.8,.84,.99]
];
export function adversary(o,time,pos,sub){
 const boss=o.type===2,rival=o.skin==null,k=o.skin,unique=boss&&!rival;
 const start=o.attack?time-o.attack.at:10;
 const hit=o.impact?time-o.impact.at:10;
 const t=loop(pos.travel/(boss?106:rival?87:k===1?94:75)+(o.phase||0)*.137);
 const charge=o.wind&&o.plan?clamp(1-(o.wind-sub)/o.plan.duration):0;
 const base=unique?0:'idle';
 let key=base,dx=0,dy=-1.4*sin(time*4+(o.phase||0)),lean=0;
 if(o.moving){
  key=(unique?bossSteps:strideKeys)[Math.floor(t*4)];
  dy=-(k===1?9:5)*(.5+.5*sin(4*PI*t));lean=.025*sin(t*2*PI)
 }
 if(o.stun){key=hit<.2?5:3;lean=.04*sin(time*13)}
 else if(o.wind){
  const pull=ease(charge*2.3),swell=ease((charge-.64)/.36);
  key=charge<.18?base:charge<.44?(unique?2:1):charge<.71&&!unique&&k===0?'strike':3;
  dx=-pull*(boss?13:8);dy=-(o.plan?.mode===3?19:3)*swell;
  lean=-.07*pull
 }else if(start<.35){
  const impact=clamp(start/.35);
  const thrust=ease(impact*5)*(1-ease((impact-.35)/.65));
  key=impact<.5?4:impact<.72?(unique?1:rival||k!==0?'strike':4):impact<.9?2:base;
  dx=thrust*(boss?30:19);dy=-sin(impact*PI)*(k===1||k===3?13:5);
  lean=thrust*.045
 }
 if(hit<.145&&(!o.wind||o.stun)&&start>.12){key=5;lean=-.06}
 const size=key==='idle'?(k===2?.84:1):key==='strike'?(rival?.8:k===2?.81:.95):
  (rival?rivalHeights:unique?bossHeights[k]:monsterHeights[k])[key];
 return {key,size,dx,dy,lean,charge,start}
}
