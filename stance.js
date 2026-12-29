// All animation clocks use simulation seconds. No randomness or combat input here.
const {sin,cos,PI,min,max}=Math;
const unit=x=>min(1,max(0,x));
const ease=x=>unit(x)**2*(3-2*unit(x));
const arc=t=>4*unit(t)*(1-unit(t));
export const restBank=h=>'rest'+h;
export function downKey(bank){
 const i=Number(bank.slice(-1));
 if(bank.startsWith('hero'))return [restBank(i),5];
 if(bank.startsWith('rival'))return ['downRival',i];
 if(bank.startsWith('mob'))return ['downMob',i];
 return i<4?['downChief',i]:['downElite',i-4]
}

// Offset breathing between the fighters, even in a mirror match. The shorter
// cycle below 1/4 health changes the pose only, never speed or damage.
export function idlePose(time,style,phase,tired=false){
 const pace=[2.36,2.7,2.12,2.96,1.84,2.28][style];
 const t=time/(pace*(tired?.71:1))+phase;
 const inhale=.5-.5*cos(t*PI*2);
 const rock=sin(t*PI-.7);
 const blink=(time+.37+phase*3.1)%(3.72+.21*style);
 const eyes=blink<.112||(style===1&&blink>.22&&blink<.31);
 return {inhale,rock,eyes,frame:eyes?2:inhale>.7?1:0,
  height:1+(inhale-.5)*(tired?.049:.026)-(tired?.023:0),
  lean:rock*.018+(tired?.058:0)}
}

export const contact=.48,fadeAt=.86,fallDuration=1.22;
export function fallRecord(g,o,replay=false){
 const hero=o===g.p,ninja=hero?g.h:o.ninja;
 const {face,type,skin,x,y}=o;
 const impact=replay||!o.impact||g.elapsed-o.impact.at>.1?null:o.impact;
 const heavy=type===2;
 const a=impact?.a??(face===1?PI:0);
 // The original hit point comes before combat pushback. Only move the art,
 // and stop inside the arena, even when a hit came from the far edge.
 const fromX=impact?.x??x,fromY=impact?.y??y;
 const distance=replay?0:(heavy?12:23)+11*(impact?.force||0);
 const dx=min(1202,max(78,x+cos(a)*distance))-fromX;
 const dy=min(584,max(204,y+sin(a)*distance*.52))-fromY;
 return {fallen:true,at:g.elapsed,x:fromX,y:fromY,dx,dy,face,type,skin,ninja,hero,
  bank:ninja!=null?'hero'+ninja:o.bank??(skin!=null?'mob'+skin:'rival'+type),heavy,replay,altitude:o.height||0,
  seed:fromX*.41+fromY*.28,dir:Math.sign(cos(a))||-face}
}

// Four stages with a short recoil, knees, forearms and a grounded pose.
// The smaller second arc starts exactly at the first impact.
export function fallPose(f,time,light=false){
 if(f.flight)return launchPose(f,time,light);
 const t=max(0,time-f.at),recovery=f.replay?ease((t-.89)/.52):0;
 const u=recovery?contact*(1-recovery):min(contact,t);
 const flight=unit((u-.042)/.208);
 const slide=1-(1-unit((t-.036)/.58))**2;
 const hit=sin(PI*flight),settle=t-contact;
 const bounce=arc(settle/.128)*(f.heavy?2.5:4.5);
 const lift=f.altitude*(1-flight**2)+(light||recovery?0:(f.heavy?9:16)*arc(flight)+bounce);
 const key=recovery>.975?'idle':recovery>.83?'up':recovery>.63?'rise':recovery>.39?'knee':
  recovery>.16?'push':u<.225?'hit':u<.355?'knee':u<contact-.012?'brace':'down';
 const lean=light?0:hit*f.dir*(recovery?.04:.22)+f.face*(.16*ease((u-.215)/.238)*(1-ease((u-.416)/.061)));
 return {t,key,lift,lean,x:f.x+slide*f.dx,y:f.y+slide*f.dy,
  dust:unit(settle/.39),settle,recovery,alpha:f.replay?1:1-ease((t-fadeAt)/(fallDuration-fadeAt))}
}

// A detached view lets the result be saved immediately. No AI, ticks, timer
// callbacks, changes to HP, or loot are processed while the camera lingers.
export function tableau(g,replay=false){
 const falls=replay?[g.p,...g.enemies].map(o=>fallRecord(g,o,true)):[...g.falls];
 const rest=o=>({...o,wind:0,plan:null,moving:false,stun:0,fire:0,burn:0,slow:0,inv:0,
  height:0,attack:null,perform:null,rush:null,charge:false,wall:0,substitute:0,hurt:0});
 const view={...g,p:rest(g.p),enemies:replay?[]:g.enemies.map(rest),falls,
  shots:[],zones:[],squad:[],tether:null,clone:null,spirit:null,rivalSpirit:null,
  ritual:null,focus:0,ultimate:null,shake:0,thump:0,speedRatio:1,
  fx:replay?[]:g.fx.filter(f=>['spark','slash','text','smoke'].includes(f.kind)).map(f=>({...f})),
  elapsed:g.elapsed,sceneTime:0,replay,sceneDuration:replay?1.46:1.08};
 view.p.fallen=replay||g.p.hp<=0;
 const drawing=g.p.motion?.i===1&&!g.p.motion.released;
 view.p.motion=replay||drawing?null:g.p.motion;
 return view
}
export function advanceTableau(view,dt){
 const old=view.sceneTime;
 view.sceneTime+=dt;view.elapsed+=dt;
 if(old<contact&&view.sceneTime>=contact)view.sound('impact',view.falls.some(f=>f.heavy)?30:17);
 if(view.fx.length)view.fx=view.fx.filter(f=>(f.life-=dt)>0);
 return view.sceneTime>=view.sceneDuration
}

// Horizontal travel belongs to the simulation. Vertical motion and the
// individual drawings are sampled at render time from the same contact clock.
export const hitBank=h=>'impact'+h;
export function launchRecord(g,o,a,power,push=0){
 const f=fallRecord(g,o);
 const strength=unit((power-26)/80);
 const length=max(155+72*strength,push)*(f.heavy?.62:1);
 const dx=cos(a)*length,dy=sin(a)*length;
 const duration=f.heavy?.94:1.14;
 // A victim looks back towards the blow, including when hit from behind.
 const face=Math.abs(cos(a))>.08?(cos(a)>0?-1:1):o.face;
 return {...f,x:o.x,y:o.y,face,dir:-face,dx,dy,
  flight:{start:g.elapsed,duration,peak:(54+strength*32)*(f.heavy?.68:1),progress:0}}
}
const travelAt=t=>{
 const air=unit((t-.042)/.396),skid=unit((t-.438)/.172);
 return air*(1.08-.19*air)+.11*(1-(1-skid)**2)
};
export function advanceLaunch(g,o){
 const f=o.knock;
 if(!f)return;
 const flight=f.flight,t=(g.elapsed-flight.start)*1.14/flight.duration;
 const progress=travelAt(t),delta=progress-flight.progress;
 // Apply a delta so neither a boundary nor an earth wall can be bypassed
 // by interpolating the actor back to an old target position.
 o.x=min(1198,max(82,o.x+f.dx*delta));
 o.y=min(580,max(204,o.y+f.dy*delta));
 flight.progress=progress;
 if(t>=.438&&!flight.landed){
  flight.landed=true;
  g.thump=max(g.thump||0,f.heavy?.115:.078);
  if(!g.lastLanding||g.elapsed-g.lastLanding>.09){
   g.sound('land',f.heavy);g.lastLanding=g.elapsed
  }
 }
 if(t>=1.14){
  o.knock=null;o.impact=null;
  if(o!==g.p)o.cd=max(.18,o.cd||0)
 }
}
export function launchPose(f,time,light=false){
 const {start,duration,peak}=f.flight;
 const t=max(0,time-start)*1.14/duration,air=unit((t-.042)/.396),settle=t-.438;
 const progress=travelAt(t),recovery=f.terminal?0:unit((t-.663)/.477);
 const rise=recovery<.19?'brace':recovery<.4?'push':recovery<.58?'knee':
  recovery<.8?'rise':recovery<.95?'up':'idle';
 const key=t<.083?'hit':t<.273?'air':t<.393?'dive':t<.438?'brace':
  recovery>0?rise:'down';
 const bounce=arc(settle/.144)*(f.heavy?5:9);
 const lift=f.altitude*(1-air**2)+(peak*arc(air)+bounce)*(light?.42:1);
 const lean=light?0:f.dir*(.29*sin(PI*unit(air*1.66))-.17*arc((air-.53)/.47))
  +f.face*(.064*sin(PI*recovery)-.035*arc((recovery-.74)/.26));
 const alpha=f.terminal?1-ease((time-f.at-fadeAt)/(fallDuration-fadeAt)):1;
 return {t,key,lift,lean,x:min(1198,max(82,f.x+progress*f.dx)),y:min(580,max(204,f.y+progress*f.dy)),
  dust:unit(settle/.39),settle,recovery,alpha,air}
}
