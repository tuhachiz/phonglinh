import {Fight} from './combat.js';
import {arts,meaning} from './leaf.js';
import {paintSample,prepare,prepareBeasts} from './render.js';
import {runeIcon} from './strokes.js';
import {icon} from './icons.js';
import {closeup} from './hands.js';

// An isolated demonstration fight shares the real animation and collision code.
// It never writes the player's moves, health, chakra, lessons or cooldowns.
export function sampleMarkup(i){
 const s=arts[i];
 return `<div class="preview">
   <canvas id="sample" width="1280" height="720"></canvas>
   <canvas id="sampleHands" style="opacity:0" width="320" height="176"></canvas>
   <div class="sampleTop"><h2>${s.name}</h2><button data-act="back">${icon('book')} Về sách</button></div>
   <div class="sampleSteps"><div>${[...s.seq].map(k=>`<i>${runeIcon(k)}</i>`).join('')}</div>
   <span id="sampleHint" aria-live="polite">Đang chuẩn bị…</span>
   <button data-act="demo">${icon('restore')} Xem lại</button></div>
 </div>`
}
export class Sample {
 constructor(h,id,sound,light){
  this.id=id;this.sound=sound;this.light=light;this.age=0;this.index=0;
  this.chips=[...document.querySelectorAll('.sampleSteps i')];
  this.label=document.getElementById('sampleHint');
  this.canvas=document.getElementById('sample');
  const stage=this.g=new Fight(h,0,true,sound);
  this.hands=document.getElementById('sampleHands');
  stage.touch=true;stage.preview=true;stage.known=new Set([id]);stage.p.x=486;stage.p.y=409;
  stage.enemies.splice(0,1);
  Object.assign(stage.enemies[0],{x:[22,25].includes(id)?585:785,y:409});
  Object.assign(stage.enemies[1],{x:890,y:489});
  if(id===14||id===32)stage.p.hp-=58;
  Promise.all([prepare(0,h,true),id>=30?prepareBeasts([id-30]):null]).then(()=>{this.ready=true}).catch(()=>{this.label.textContent='Không tải được mẫu. Chọn Xem lại để thử lại.';this.finished=true})
 }
 update(dt){
  if(!this.ready||this.finished)return;
  const g=this.g,art=arts[this.id];
  this.age+=dt;
  if(this.index<=art.seq.length&&this.age>=.39+this.index*.46){
   const k=art.seq[this.index];
   if(k){
    g.sign(k);
    this.chips[this.index].classList.add('lit');
    this.label.textContent=art.input.startsWith('Nhịp')?'Tụ chakra':meaning(k)
   }else{
    this.label.textContent='Chạm để thi triển';g.sign(' ',true);
    if(this.id===15||this.id===22)g.after(.72,()=>g.shoot(g.enemies[0],Math.PI,335,12,'star',{enemy:true,c:'#ff3939'}))
   }
   this.index++
  }
  if(g.p.perform?.launched&&this.label.textContent!==art.name)this.label.textContent=art.name;
  let left=dt;while(left>0){const delta=Math.min(1/60,left);g.step(delta);left-=delta}
  const showHands=g.ritual&&this.id!==11;
  if(showHands)closeup(this.hands,g.ritual.flow.frame,g.h);
  const opacity=showHands?'1':'0';
  if(this.hands.style.opacity!==opacity)this.hands.style.opacity=opacity;
  paintSample(this.canvas,g,this.light);
  if(this.age>(this.id>=30?9.2:4.85)+art.seq.length*.46){this.finished=true;this.label.textContent='Đã xem hết'}
 }
}
