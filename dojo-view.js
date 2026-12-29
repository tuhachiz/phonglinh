import {icon} from './icons.js';
import {arts} from './leaf.js';
import {towerStyle} from './tower-ai.js';
import {tower,entries,duelHP,allowed} from './dojo.js';
const button=(action,label,sym,red=false)=>'<button class="big '+(red?'red':'')+'" data-act="'+action+'">'+icon(sym)+label+'</button>';
const modes={lab:'Thử nghiệm',solo:'Solo 1–1',tower:'Đấu tháp'};
const stamp=(index)=>String(index+1).padStart(2,'0');
const sprite=foe=>{
 const bank=foe.bank,hero=foe.hero!=null,mob=bank.startsWith('mob');
 const range=hero?'dojoHero':mob?'dojoMob':'dojoBoss';
 return '<i aria-hidden="true" class="foeSprite '+range+(foe.skin!=null||hero?' mirror':'')+'" style="background-image:url(move-'+bank+'.webp)"></i>'
};
function towerTip(rank){
 const {limit,pets}=towerStyle(rank);
 const name=pets.length===1?arts[pets[0]+30].name:'';
 const line=pets.length===4?'Chọn linh thú theo tình thế':name+(pets[0]===2?' khi bị thương':'');
 const tactics=limit===1?'Né phi tiêu':(rank<5?'Né đòn':'Đón hướng chạy')+' · Liên chiêu ×'+limit;
 return '<div class="towerTactics">'+tactics+(line?'<span>'+icon('paw')+line+'</span>':'')+'</div>'
}
export function dojoMenu(mode,foe,cleared,hero){
 const lab=mode==='lab',climb=mode==='tower',list=entries(mode),rank=list.indexOf(foe);
 const canPlay=allowed(mode,foe,cleared);
 const target=(o,i)=>'<button class="pickFoe" data-act="pick-'+o.id+'" aria-pressed="'+(o===foe)+'">'+
   (climb?'<b>'+stamp(i)+'</b>':'')+sprite(o)+'<span>'+o.name+'</span>'+
   (climb&&i!==cleared?icon(i<cleared?'check':'lock'):'')+'</button>';
 const grid=climb?list.map(target).join(''):['Quái','Ninja','Boss'].map(name=>{
  const row=list.filter(o=>o.group===name);
  return row.length?'<h3>'+name+' <small>· '+row.length+'</small></h3>'+row.map(target).join(''):''
 }).join('');
 const subtitle=climb?(cleared===tower.length?'Đã phá đảo':('Đã vượt '+cleared+' / '+tower.length+' tầng')):
  lab?'34 thuật · 4 linh thú':list.length+' đối thủ';
 const opponent=climb?'Tầng '+stamp(rank)+' / '+tower.length:foe.group;
 return `<div class="dojo">
 <header>${Object.entries(modes).map(([k,name])=>'<button data-act="mode-'+k+'" aria-pressed="'+(mode===k)+'">'+icon(k==='tower'?'tower':k==='lab'?'target':'sword')+name+'</button>').join('')}</header>
 <aside>
  <div class="progressName">${hero} <span>${subtitle}</span></div>
  <div class="foeGrid ${climb?'stairs':''}" aria-label="Chọn đối thủ">${grid}</div>
 </aside>
 <article>
  <div class="rivalStage" style="background-image:url(arena${foe.arena||''}.webp)">
   <div><b>${opponent}</b><h2>${foe.name}</h2><span>${lab?'Không mất máu':duelHP(foe)+' HP'}</span></div>
   <div class="movingFoe">${sprite(foe)}</div>
  </div>
  <div class="rivalInfo">
   ${climb?towerTip(rank):''}
   ${foe.spells.length?'<div class="enemySkills">'+foe.spells.map(i=>'<span><i style="color:'+arts[i].color+'">'+icon(arts[i].icon)+'</i>'+arts[i].name+'</span>').join('')+'</div>':'<strong>'+(foe.type===1?'Tấn công bằng phi tiêu':'Áp sát và tấn công cận chiến')+'</strong>'}
   <p${climb&&canPlay?' class="towerHint"':''}>${lab?'Mở Sách để tự vẽ hoặc thử ngay mọi thuật. Chakra vô hạn, không hồi chiêu.':!canPlay?'Vượt tầng '+(cleared+1)+' trước. Chọn Solo 1–1 để đấu ngay với '+foe.name+'.':climb?(rank===tower.length-1?'Thắng để phá đảo tháp.':'Thắng để lên tầng và hồi đầy máu, chakra.'):'Dùng thuật đã học. Kết quả không tính vào Đấu tháp.'}</p>
  </div>
  <footer>${canPlay?button('duel-start',lab?'Vào thử nghiệm':climb?'Đấu tầng '+(rank+1):'Bắt đầu solo',lab?'target':'sword',true):button('duel-next','Đến tầng '+(cleared+1),'lock')}</footer>
 </article></div>`
}
export function duelEnd(g){
 const {mode,foe,rank}=g.match;
 const won=g.result==='won',climb=mode==='tower',last=climb&&won&&rank===tower.length-1;
 const next=tower[rank+1];
 return `<div class="dojoResult">
 <header style="background-image:url(arena${foe.arena||''}.webp)">
  <div><b>${climb?'Tầng '+(rank+1)+' / '+tower.length:'Solo 1–1'} · ${foe.name}</b>
   <h2>${last?'Phá đảo tháp!':won?'Chiến thắng':'Bại trận'}</h2></div>
   <div class="movingFoe">${sprite(foe)}</div>
 </header>
 <p>${last?'Bạn đã đánh bại cả 13 đối thủ.':won&&climb?'Tầng '+(rank+2)+' · '+next.name:won?'Bạn đã hạ '+foe.name+'.':'Canh vòng đỏ và đường ngắm để né đòn.'}</p>
 <small>${Math.round(g.elapsed)} giây · ${g.damage} sát thương · ${g.match.used||0} lần tung thuật</small>
 ${climb&&g.match.ai?'<small class="towerRecap">'+foe.name+' · '+g.match.ai.dodges+' lần né · '+g.match.ai.combos+' liên chiêu · '+g.match.ai.summons+' lần triệu hồi</small>':''}
 <div>${button('choose','Về làng','home')}${button('duel-menu',climb?'Các tầng':'Đổi đối thủ',climb?'tower':'target')}${won&&climb&&next?button('duel-up','Lên tầng '+(rank+2),'sword',true):button('duel-again','Đấu lại','restore',true)}</div>
 </div>`
}
export function labBar(g){
 return `<button data-act="lab-passive" aria-pressed="${g.match.passive}">${icon('target')}${g.match.passive?'Cho đánh':'Đứng yên'}</button>
 <button data-act="lab-replay">${icon('restore')}Thử lại</button>
 <button data-act="lab-fall" aria-label="Xem động tác ngã">${icon('fall')}Ngã</button>
 <button data-act="lab-slow" aria-pressed="${g.match.slow}" aria-label="Tốc độ phát">${g.match.slow?'0,5×':'1×'}</button>`
}
