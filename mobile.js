import {icon} from './icons.js';
import {supplies} from './road.js';
import {arts,meaning} from './leaf.js';
import {inkPad,hint} from './ink.js';
import {runeIcon,runes} from './strokes.js';

const $=id=>document.getElementById(id);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const show=(el,str)=>{if(el.textContent!==str)el.textContent=str};
const html=(el,str)=>{if(el.cache!==str){el.innerHTML=str;el.cache=str}};

// Keep the drawing surface in place across all states and branching paths.
const attack=(i,id,name)=>`<button data-skill="${i}" aria-label="${name}">${icon(id)}<span>${name}</span><b></b></button>`;
const marks=Object.fromEntries(Object.keys(runes).map(key=>[key,runeIcon(key)]));
const combo=(seq,index)=>[...seq].map((k,n)=>`<span aria-label="${meaning(k)}" class="runeChip ${n<index?'past':n===index?'now':''}">${marks[k]}</span>`).join('');
function nextRune(r){
 if(r.done||r.error)return '';
 const next=new Set(r.options.map(i=>arts[i].seq[r.pos]).filter(Boolean));
 return next.size===1?[...next][0]:''
}
export function mountTouch(g){
 const area=$('bar');
 area.panel=null;
 $('play').classList.toggle('other',!!g.v);
 $('play').classList.remove('forming','lowCast','highHero');
 $('mobileGuide').cache=null;
 $('mobileHands').innerHTML=g.v?'':`<div class="gripView"><canvas id="handView" width="320" height="176"></canvas><strong id="handName">Chuẩn bị</strong></div>`;
 area.innerHTML=g.v?
  '<div class="artSlots">'+[4,5,6,7,8,3,2,1,0].map(i=>attack(i,g.kit[i].icon,i===0?'Đánh':g.kit[i].name)).join('')+'</div>':
  inkPad(true);
 $('play').classList.remove('leftHero');
 updateTouch(g)
}

function route(i,r){
 const a=arts[i],ready=a.seq===r.keys;
 if(r.options.length>1){
  const next=a.seq[r.pos];
  return `<div class="branchRow ${ready?'valid':''}"><i style="color:${a.color}">${icon(a.icon)}</i><strong>${a.name}</strong>
   ${ready?'<b>Chạm</b>':'<span class="runeChip now" aria-label="'+meaning(next)+'">'+marks[next]+'</span>'}</div>`
 }
 return `<div class="touchRoute ${ready?'valid':''}"><span style="color:${a.color}">${icon(a.icon)}</span><strong>${a.name}</strong><div>${combo(a.seq,r.pos)}</div></div>`
}
function guide(g){
 const r=g.ritual,el=$('mobileGuide');
 if(!r){
  const retry=g.practice&&g.retryLesson!=null&&!g.known.has(g.retryLesson);
  const first=g.practice&&!g.known.size;
  const last=arts[g.reference];
  let body='';
  if(g.crossing){body=''}
  else if(g.cleared&&!g.boss){
   body='<button class="learning onward" data-act="advance">'+icon('route')+' Đi tiếp</button>';
   if(g.pickup!=null)body+='<div class="dropNote">+1 '+supplies[g.pickup][0]+'</div>'
  }else if(g.msgTime>0&&!retry){
   body='<div class="touchMessage">'+g.msg+'</div>'
  }else if(g.v&&(g.seals||g.practice&&g.elapsed<6)){
   body=g.seals?'<div class="touchMessage">Tam liên · '+g.kit[g.seals===1?5:7].name+' · '+Math.ceil(g.sealTime)+'s</div>':
    '<div class="touchMessage">Giữ Tụ khí khi đứng yên để hồi chakra</div>'
  }else if(!g.v&&(first||retry)){
   const id=retry?g.retryLesson:4;
   body=`<button class="learning" data-act="lesson${id}">${icon(arts[id].icon)}<span>${retry?'Thử lại':'Học'} ${arts[id].name}</span></button>`
  }else if(!g.v&&g.practice&&last&&g.known.has(g.reference)){
   body=`<div class="lastSpell">${last.name} · Vẽ trong vòng tròn<div>${combo(last.seq,0)}</div></div>`
  }else if(!g.v&&!g.route&&!g.match&&(g.practice||g.elapsed<6)){
   body='<div class="touchMessage">'+(g.known.size?'Vẽ ấn trong vòng tròn':'Chạm để đánh · Giữ để ném phi tiêu')+'</div>'
  }
  html(el,body);return
 }
 const finish=r.timed,blocked=r.lesson?'':g.blocked(r.id);
 const next=nextRune(r);
 const label=r.auto?'Tự kết ấn':r.error||(r.done?(r.perfect?'Hoàn hảo!':'Đã chốt'):finish?(blocked||'Chạm khi vạch vào vùng vàng'):next?(r.lesson&&!r.pos?'Vẽ trong vòng':meaning(next))+' · '+runes[next][0]: 'Chọn nét tiếp theo');
 // Keep the timing cursor mounted while the explanatory text changes.
 const view=`<div class="touchList ${r.options.length>1?'branchList':''}">${r.options.map(i=>route(i,r)).join('')}</div>
 <div class="meterNote"><b></b><span></span></div>
 <div class="mobileTime${finish?' finish':''}"><i></i>${finish?'<b id="marker"></b>':''}</div>`;
 html(el,view);
 show(el.querySelector('.meterNote b'),label);
 show(el.querySelector('.meterNote span'),r.done?'':Math.max(0,r.remaining).toFixed(1)+'s');
 const strip=el.querySelector('.mobileTime i');
 if(finish){
  strip.style.left=100*(r.center-r.width/2)+'%';
  strip.style.width=100*r.width+'%';
  if(!r.done)$('marker').style.left=r.marker*100+'%'
 }else strip.style.width=100*clamp(r.remaining/r.limit,0,1)+'%'
}

export function updateTouch(g){
 const el=$('bar'),r=g.ritual;
 $('play').classList.toggle('forming',!!r);
 guide(g);
 if(!g.v){
  const pad=el.querySelector('.inkPad');
  const ready=r?.timed&&!r.done&&!r.error;
  const blocked=ready&&!r.lesson&&g.blocked(r.id);
  pad.classList.toggle('onBeat',!!(ready&&!blocked&&r.sweet));
  if(g.p.knock){
   const f=g.p.knock.flight;
   const progress=clamp((g.elapsed-f.start)/f.duration,0,1);
   pad.style.setProperty('--stand',Math.round(progress*360)+'deg');
   hint(pad,'',progress<.58?'Bị đánh văng':'Đứng dậy','knock')
  }else if(!r){
   hint(pad,'','Chạm để đánh','idle','Giữ để ném')
  }else if(r.auto){
   hint(pad,nextRune(r),'Tự kết ấn','forming',r.pos+' / '+r.art.seq.length);
   $('mobileHands').querySelector('.gripView').hidden=r.id===11
  }else{
   const next=nextRune(r);
   const label=r.done?'Đã chốt':r.error?'Sai ấn':ready?(blocked?'Chờ':'Thi triển'):
    (next?meaning(next)+' · ':'')+r.pos+' / '+r.art.seq.length;
   hint(pad,ready?'':next,label,ready&&!blocked?'ready':'forming',
    r.done||r.error?'':ready&&!blocked?(next?'Hoặc vẽ '+meaning(next):r.options.length>1?'Hoặc vẽ tiếp':'Chạm ngay'):'Giữ để hủy');
   $('mobileHands').querySelector('.gripView').hidden=r.id===11
  }
 }
 for(const b of el.querySelectorAll('[data-skill]')){
  const n=+b.dataset.skill,time=g.cd[n]||0;
  b.classList.toggle('waiting',time>.02||g.kit[n].cost>g.p.mp);
  b.classList.toggle('holding',g.input.held.has(n));
  b.classList.toggle('follow',!!g.seals&&n===(g.seals===1?5:7));
  show(b.querySelector('b'),time>.02?time.toFixed(1):'')
 }
}

export const steerAxis=(x,y,r)=>{
 const d=Math.hypot(x,y),amount=clamp((d/r-.10)/.9,0,1);
 return {x:d?x*amount/d:0,y:d?y*amount/d:0}
};

// A single uniform scale fills the viewport. Extra scenery at the sides
// lets the camera follow a player at the boundary without moving the keys.
let box=null, camera=null;
export function measureArena(){
 const frame=$('arenaFrame'),pan=$('pan');
 camera=box=null;
 const w=frame.clientWidth,h=frame.clientHeight;
 if(!w||!h)return;
 const scale=Math.max(w/1344,h/696);
 const info=$('status'),bar=$('bar');
 const toolsWidth=$('tools').offsetWidth;
 if(toolsWidth)$('play').style.setProperty('--tools-width',toolsWidth+'px');
 const left=Math.min(w*.30,info.offsetLeft+info.offsetWidth*.91+6);
 const right=Math.max(w*.58,bar.offsetLeft-8);
 const margin=Math.min(54*scale,(right-left)*.21);
 box={w,h,scale,left,right,margin};
 pan.style.width=1280*scale+'px';pan.style.height=720*scale+'px';
 $('offLeft').style.left=left+'px';
 $('offRight').style.right=(w-right)+'px'
}
export function followPlayer(g,dt){
 if(!box)measureArena();
 if(!box)return;
 const {w,h,scale:s,left,right,margin}=box,p=g.p;
 const width=w/s,height=h/s;
 const lo=(left+margin)/s,hi=(right-margin)/s;
 const enemies=g.enemies;
 const balance=enemies.length?enemies.reduce((n,e)=>n+e.x-p.x,0)/enemies.length:0;
 const bias=clamp(balance*.28,(lo-hi)*.32,(hi-lo)*.32);
 const center=(lo+hi)*.5;
 // Fit the group between both thumbs whenever possible, favouring the
 // side with more buttons if all three targets cannot fit at once.
 let minX=p.x,maxX=p.x;
 for(const e of enemies){minX=Math.min(minX,e.x);maxX=Math.max(maxX,e.x)}
 const near=maxX-right/s+46,far=minX-left/s-46;
 const solo=p.x-center+bias;
 const group=near<=far?clamp(solo,near,far):Math.min(near,(near+far)*.5+width*.065);
 const mix=clamp((width*.4-(near-far))/(width*.20),0,1);
 const goalX=clamp(solo+(group-solo)*mix,p.x-hi,p.x-lo);
 const goalY=p.y*.72+96-height*.56;
 if(!camera)camera={x:goalX,y:goalY};
 const ease=1-Math.exp(-dt*6);
 camera.x=clamp(camera.x+(goalX-camera.x)*ease,p.x-hi,p.x-lo);
 camera.y=clamp(clamp(camera.y+(goalY-camera.y)*ease,p.y-height+40,p.y-Math.min(165,height*.67)),8,712-height);
 const offsetX=-camera.x*s,offsetY=-camera.y*s;
 $('pan').style.transform='translate3d('+offsetX.toFixed(2)+'px,'+offsetY.toFixed(2)+'px,0)';
 // Put the sequence on the side of the screen opposite the player's hands.
 const handY=(p.y-60)*s+offsetY;
 $('play').classList.toggle('lowCast',!!g.ritual&&handY>h*.53);
 $('play').classList.toggle('highHero',handY<Math.min(111,h*.42));
 for(const side of [-1,1]){
  const mark=$(side===-1?'offLeft':'offRight');
  const edge=side===-1?0:width;
  let nearest=null,count=0;
  for(const e of enemies)if(side*(e.x-camera.x-edge)>6){
   count++;
   if(!nearest||Math.abs(e.x-p.x)<Math.abs(nearest.x-p.x))nearest=e
  }
  mark.hidden=!nearest;
  if(nearest){
   mark.style.top=clamp((nearest.y-40-camera.y)*s,42,h-26)+'px';
   show(mark,(side<0?'‹ ':'')+count+(side>0?' ›':''))
  }
 }
}
