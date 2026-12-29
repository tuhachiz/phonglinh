import {arts,meaning} from './leaf.js';
import {runes,readStroke,runeIcon} from './strokes.js';
import {icon} from './icons.js';

export const THROW_DELAY=350,CANCEL_DELAY=650;
export function inkPad(combat=false){
 const tag=combat?'button':'div';
 const attrs=combat?'type="button"':'role="group" aria-label="Mẫu thủ ấn"';
 return '<'+tag+' class="inkPad" '+attrs+'>'+
  '<span class="inkGhost"></span><span class="inkLabel"></span>'+
  (combat?'<span class="inkSub"></span><span class="inkHold">'+icon('star')+'<b>Phi tiêu</b></span>'+
   '<svg class="holdMeter" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" pathLength="1"/></svg>':'')+
  '<svg class="inkStroke" viewBox="0 0 100 100" aria-hidden="true"><path/><path/><circle r="3" fill="#fff6c5"/></svg>'+
  '<span class="inkResponse" role="status"></span></'+tag+'>'
}
const brush='<svg viewBox="0 0 64 64" class="brush" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 52Q18 48 23 50T46 48M20 40q-5 1-9-2 4-1 5-6c1-9 14-8 12 1q-1 6-8 7ZM26 26 47 6q5-4 8 1t-3 8L32 32Zm6-5 6 6"/></svg>';
export function hint(pad,key='',label='',mode='practice',sub=''){
 pad.preferred=mode==='idle'?'':key;
 const id=[key,label,sub,mode].join('|');
 if(pad.hint===id)return;
 pad.hint=id;pad.dataset.mode=mode;
 const symbol=mode==='knock'?icon('fall'):mode==='ready'?icon('flame'):mode==='idle'?icon('sword'):brush;
 pad.querySelector('.inkGhost').innerHTML=key?runeIcon(key,true):symbol;
 pad.querySelector('.inkLabel').textContent=label||(key?meaning(key):'Vẽ ấn');
 if(mode!=='practice')pad.querySelector('.inkSub').innerHTML=(mode==='idle'?icon('star'):'')+sub;
 const help=key?'Vẽ ấn '+meaning(key)+' · '+runes[key][0]:'Vẽ ấn trong vòng tròn';
 pad.setAttribute('aria-label',mode==='knock'?label:mode==='idle'?'Chạm để đánh, giữ để ném phi tiêu, vẽ để kết ấn':
  mode==='ready'?'Chạm để thi triển, giữ để hủy':mode==='practice'?help:help+', giữ để hủy')
}

// The pad owns one pointer until release. The left thumb is independent.
let active,feedback;
export function clearInk(){
 active?.abort();feedback?.()
}
function respond(pad,key,answer){
 feedback?.();
 const ok=answer===true,result=pad.querySelector('.inkResponse');
 pad.classList.add(ok?'signed':'missed');
 result.textContent=ok?'✓ '+meaning(key):answer||'Vẽ lại';
 const timer=setTimeout(clear,ok?440:880);
 function clear(){
  clearTimeout(timer);feedback=null;
  pad.classList.remove('signed','missed');result.textContent=''
 }
 feedback=clear
}

// Once a stroke reaches the rim, only its in-circle portion counts. Use
// the intersection of the last segment with the circle, even on fast swipes.
function rim(a,b,c,r){
 const x=a[0]-c,y=a[1]-c,dx=b[0]-a[0],dy=b[1]-a[1];
 const dot=x*dx+y*dy,d=dx*dx+dy*dy;
 const t=(Math.sqrt(Math.max(0,dot*dot+d*(r*r-x*x-y*y)))-dot)/d;
 return [a[0]+t*dx,a[1]+t*dy]
}

export function bindInk(pad,canStart,commit,actions){
 const trace=pad.querySelector('.inkStroke'),lines=trace.querySelectorAll('path'),tip=trace.querySelector('circle');
 const tap=controls=>{
  const message=controls?.tap();
  if(message)respond(pad,'',message)
 };
 pad.oncontextmenu=e=>e.preventDefault();
 // Keyboard / assistive activation only. Pointer taps resolve on release.
 pad.onclick=e=>{if(e.detail===0&&!active&&canStart())tap(actions?.())};
 pad.onpointerdown=e=>{
  if(active||e.button!==0)return;
  const context=canStart();
  if(!context)return;
  const box=pad.getBoundingClientRect(),c=box.width/2;
  const start=[e.clientX-box.left,e.clientY-box.top];
  if(!c||Math.hypot(start[0]-c,start[1]-c)>c)return;
  e.preventDefault();
  const id=e.pointerId,controls=actions?.(),path=[start];
  let drawing=false,held=false,ended=false,hold,frame;
  pad.setPointerCapture(id);feedback?.();
  active={id,move,finish,abort};
  if(controls){
   pad.style.setProperty('--hold-time',controls.delay+'ms');
   pad.classList.add('pressing');
   hold=setTimeout(()=>{
    if(canStart()!==context){abort();return}
    held=true;pad.classList.add('held');controls.hold(id)
   },controls.delay)
  }
  function stop(){
   clearTimeout(hold);cancelAnimationFrame(frame);
   active=null;
   pad.classList.remove('drawing','pressing','held');
   if(held)controls.release(id)
  }
  function abort(){
   stop();
   if(pad.hasPointerCapture(id))pad.releasePointerCapture(id)
  }
  function take(p){
   if(held||ended)return;
   const point=[p.clientX-box.left,p.clientY-box.top],last=path.at(-1);
   const outside=Math.hypot(point[0]-c,point[1]-c)>c;
   if(!outside&&Math.hypot(point[0]-last[0],point[1]-last[1])<1.3)return;
   // Leave room for natural tap jitter. A drag can never become a tap.
   if(!drawing&&(outside||Math.hypot(point[0]-start[0],point[1]-start[1])>=8)){
    drawing=true;clearTimeout(hold);
    pad.classList.remove('pressing');pad.classList.add('drawing')
   }
   if(path.length>=400)path.splice(0,path.length,...path.filter((_,i)=>i%2===0));
   path.push(outside?rim(last,point,c,c):point);
   ended=outside
  }
  function paint(){
   frame=null;
   const unit=50/c;
   const d='M'+path.map(([x,y])=>(x*unit).toFixed(1)+','+(y*unit).toFixed(1)).join(' L');
   for(const p of lines)p.setAttribute('d',d);
   const [x,y]=path.at(-1);tip.setAttribute('cx',x*unit);tip.setAttribute('cy',y*unit)
  }
  function move(p){
   for(const point of p.getCoalescedEvents?.()||[])take(point);
   take(p);
   if(drawing&&!frame)frame=requestAnimationFrame(paint)
  }
  function finish(p){
   take(p);stop();
   if(held||canStart()!==context)return;
   if(!drawing){tap(controls);return}
   paint();
   const key=readStroke(path,pad.preferred);
   respond(pad,key,key?commit(key):'Vẽ lại')
  }
 };
 pad.onpointermove=e=>{if(e.pointerId===active?.id)active.move(e)};
 pad.onpointerup=e=>{if(e.pointerId===active?.id)active.finish(e)};
 pad.onlostpointercapture=pad.onpointercancel=e=>{if(e.pointerId===active?.id)active.abort()}
}

// Branching sequences remain drawable after a shorter spell is ready.
// Resolve a tap on release, but award timing for the instant of contact.
export function bindCombatPad(pad,game,{live,enableAudio,touches,refresh,stopSteering}){
 function available(){
  return live()&&!game.p.knock&&!game.ritual?.auto&&!game.p.rush&&!game.p.perform&&!game.ritual?.done&&!game.ritual?.error&&(game.ritual||game)
 }
 function sign(key){
  const r=game.ritual;
  if(r?.timed&&!r.options.some(i=>arts[i].seq.length>r.pos))return 'Chạm để thi triển';
  if(r?.lesson&&r.art.seq[r.pos]!==key)return 'Cần '+meaning(r.art.seq[r.pos]);
  game.sign(key);
  if(!r&&game.ritual)stopSteering();
  refresh();
  return game.ritual&&!game.ritual.error?true:r?'Sai ấn':meaning(key)
 }
 bindInk(pad,available,sign,()=>{
  enableAudio();
  const r=game.ritual,sweet=r?.sweet;
  return {
   // Give a new student time to trace the ghost stroke before cancelling.
   delay:r?.lesson?1100:r?CANCEL_DELAY:THROW_DELAY,
   tap(){
    if(!r){game.input.press.add(0);return}
    if(!r.timed)return 'Chưa đủ ấn';
    const reason=!r.lesson&&game.blocked(r.id);
    if(reason)return reason;
    game.sign(' ',sweet);refresh()
   },
   hold(id){
    if(r){clearInk();game.cancel();refresh();return}
    game.input.press.add(1);touches.set(id,1)
   },
   release(id){touches.delete(id)}
  }
 })
}
