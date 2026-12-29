import {arts,meaning,missing,chapters,masters} from './leaf.js';
import {bookQuest,quests} from './road.js';
import {runeIcon,sealTime} from './strokes.js';
import {icon} from './icons.js';

export function manual(known,id,hero,battle,books=new Set(arts.keys())){
 const lab=battle==='lab';
 const s=arts[id],waiting=missing(id,known),learned=known.has(id);
 const locked=!books.has(id)&&!learned;
 const sourceQuest=bookQuest(id);
 const entries=chapters.map(([name,ids])=>`<div class="school">${name}<span>${ids.filter(n=>known.has(n)).length}/${ids.length}</span></div>`+ids.map(i=>{
  const a=arts[i];
  return `<button class="entry ${i===id?'current':''}" data-act="page${i}" aria-pressed="${id===i}">
   <i style="color:${a.color}">${icon(a.icon)}</i><span>${a.name}</span><strong>${known.has(i)?icon('check'):!books.has(i)?icon('lock'):icon('book')}</strong></button>`
 }).join('')).join('');
 const cta=learned?(battle==='fight'?'Trở lại':'Luyện tại sân'):'Bắt đầu học';
 const source=(url,name)=>`<a target="_blank" rel="noopener noreferrer" href="${url}">${name}</a>`;
 return `<div class="bookShell touchBook">
 <aside><div><h3>${icon('book')} ${lab?'Sách thử':'Sách Làng Lá'}</h3><span>${hero} · ${known.size} / ${arts.length} thuật</span>
 <progress value="${known.size}" max="${arts.length}"></progress></div>
 <div class="allArts" aria-label="Danh sách nhẫn thuật">${entries}</div>
 <button class="trainBtn" data-act="${lab?(id>=30?'page4':'page31'):'train'}">${lab?(id>=30?icon('book')+' Nhẫn thuật':icon('paw')+' Linh thú'):icon('ink')+' Luyện 12 ấn'}</button></aside>
 <article><div class="pageContent">
 <div class="cat">${s.type} <span>Độ khó ${s.level}/5</span></div>
 <h2>${s.name}</h2><div class="roman">${s.jp}</div>
 <div class="metrics">${icon('flame')} ${lab?'Vô hạn chakra · Không hồi chiêu':s.cost+' chakra · Hồi '+s.cd+'s'} <b>·</b> ${sealTime(s)}s để vẽ</div>
 <p>${s.desc}</p>
 <h4>${s.input} · ${s.seq.length} nét</h4>
 <div class="recipe">${[...s.seq].map(k=>'<span class="brushStep">'+runeIcon(k)+'<small>'+meaning(k)+'</small></span>').join('')}</div>
 <p class="notes">${s.note}</p>
 <div class="sources">Tư liệu&nbsp; ${source(s.link,'Naruto Wiki')}${masters.has(id)?' · '+source(masters.get(id),'Naruto Official'):''}</div>
 </div>
 <div class="foot">
 ${lab?'<button class="big" data-act="lab-draw">'+icon('ink')+'Tự vẽ</button><button class="big red" data-act="lab-cast">'+icon('flame')+'Thử ngay</button>':'<button data-act="demo" class="big">'+icon('target')+' Xem mẫu</button>'}
 ${lab?'':locked?'<div class="requires">'+icon('lock')+' Sách ở màn '+(sourceQuest+1)+' · '+quests[sourceQuest].name+'</div>':
 !learned&&battle==='fight'?'<div class="requires">Đã có sách · Về Học viện để học</div>':
 !learned&&waiting.length?'<div class="requires">Học trước '+waiting.map(n=>'<button data-act="page'+n+'" class="textbtn">'+arts[n].name+'</button>').join(' · ')+'</div>':
 `<button data-act="study" class="big red">${icon(learned?'check':'book')}${cta}</button>`}</div>
 </article></div>`
}
