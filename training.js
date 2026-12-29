import {HandFlow,closeup} from './hands.js';
import {meaning} from './leaf.js';
import {prepareHands,drawStudent} from './render.js';
import {inkPad,bindInk,hint} from './ink.js';
import {runeIcon,runes} from './strokes.js';

const order='SFZVDEQWAXCR';
export function traceStudio(close){
 return close+`<div class="traceStudio">
 <header><h2>Luyện vẽ ấn</h2><span id="inkTotal">0 / 12</span>
 <button data-act="inkBook" class="textbtn">Sách Làng Lá</button></header>
 <div class="inkTutor">
 <div class="showPose"><canvas width="720" height="576" id="student"></canvas>
 <canvas width="620" height="366" id="practiceHands"></canvas></div>
 <div class="samples"><p id="traceTip"></p>
 <div class="reference">${[...order].map(k=>'<button data-model="'+k+'" aria-label="Mẫu ấn '+meaning(k)+'">'+runeIcon(k)+'<span>'+meaning(k)+'</span></button>').join('')}</div>
 <p id="traceMsg" role="status">Vẽ theo mẫu trong vòng tròn bên phải.</p></div>
 <div class="traceTarget">${inkPad()}<span>Nhấc tay sau mỗi nét</span></div>
 </div></div>`
}
export class InkPractice{
 constructor(hero,sound){
  this.hero=hero;this.time=0;this.done=new Set();this.motion=new HandFlow('S');
  this.actor=document.getElementById('student');this.hands=document.getElementById('practiceHands');
  this.buttons=[...document.querySelectorAll('[data-model]')];
  this.pad=document.querySelector('.traceStudio .inkPad');
  this.msg=document.getElementById('traceMsg');
  prepareHands().then(()=>{this.ready=true}).catch(()=>{this.msg.textContent='Chưa tải được nhân vật.'});
  for(const b of this.buttons)b.onclick=()=>{this.choose(b.dataset.model);this.msg.textContent='Bắt đầu từ chấm tròn và vẽ theo mũi tên.'};
  this.choose('S');
  bindInk(this.pad,()=>this.pad.isConnected&&this.target,k=>{
   if(k!==this.target){
    this.msg.textContent='Vừa vẽ '+meaning(k)+'. Hãy thử lại ấn '+meaning(this.target)+'.';
    return 'Thử lại'
   }
   this.done.add(k);this.motion.push(k);sound('seal',this.done.size/12);
   this.buttons.find(b=>b.dataset.model===k).classList.add('traced');
   document.getElementById('inkTotal').textContent=this.done.size+' / 12';
   this.msg.textContent=this.done.size===12?'Đủ 12 ấn! Mở sách để học nhẫn thuật.':'Đúng ấn '+meaning(k)+'!';
   this.nextAt=this.time+.7;
   return true
  });
  this.update(0)
 }
 choose(k){
  this.nextAt=null;
  this.target=k;hint(this.pad,k);
  if(this.motion.key!==k)this.motion.push(k);
  this.buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.model===k)));
  document.getElementById('traceTip').textContent=meaning(k)+' · '+runes[k][0];
 }
 update(dt){
  this.time+=dt;const flow=this.motion;flow.tick(Math.min(dt,.05));
  if(this.nextAt&&this.time>=this.nextAt){
   this.nextAt=null;
   const k=[...order].find(key=>!this.done.has(key));
   if(k){this.choose(k);this.msg.textContent='Vẽ trong vòng tròn theo hướng mũi tên.'}
  }
  if(this.ready)drawStudent(this.actor,this.hero,flow.frame,this.time);
  if(this.last!==flow.frame){closeup(this.hands,flow.frame,this.hero);this.last=flow.frame}
 }
}
