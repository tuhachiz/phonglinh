import {quests,supplies,booksFor,canEnter,cannotUse} from './road.js';
import {arts} from './leaf.js';
import {icon} from './icons.js';

const two=i=>String(i+1).padStart(2,'0');
const command=(id,label,sym,red=false)=>'<button class="big '+(red?'red':'')+'" data-act="'+id+'">'+icon(sym)+label+'</button>';
const face=q=>'<i aria-hidden="true" class="beastFace'+(q.skin==null?' maskFace':'')+'" style="background-image:url(move-'+q.bank+'.webp)"></i>';
function itemArt(i){
 const col=supplies[i][3];
 if(i===2)return '<div class="emblem blast">'+icon('star')+'</div>';
 if(i===3)return '<div class="emblem smoke">'+icon('dash')+'</div>';
 return '<div class="emblem"><svg viewBox="0 0 48 48" fill="none" stroke="#1a1d2d" stroke-width="2" aria-hidden="true"><path fill="#cb8852" d="M18 4h12v9H18z"/><path fill="#f0fbef" d="M17 10h14v7a15 15 0 1 1-14 0z"/><path fill="'+col+'" stroke="none" d="M12 25q6 3 12 0t12 0a12.4 12.4 0 1 1-24 0"/><rect fill="#ffda8c" x="15" y="10" width="18" height="5" rx="2"/><path stroke="#ffffff" stroke-width="3" stroke-linecap="round" d="M16 23q-3 3-2 8"/><path stroke="#fff" stroke-width="3" d="M19 31h10'+(i?'':'m-5-5v10')+'"/></svg></div>'
}
export const bookList=(ids,known,selectable=true)=>ids.map(id=>{
 const a=arts[id],tag=selectable?'button':'span';
 return '<'+tag+(selectable?' data-act="page'+id+'"':'')+' class="lootBook"><i style="color:'+a.color+'">'+icon(a.icon)+'</i>'+a.name+(known.has(id)?icon('check'):'')+'</'+tag+'>'
}).join('');
export function journal(profile,selected,known){
 const q=quests[selected],open=canEnter(profile,selected),done=selected<profile.cleared;
 return `<div class="journal">
 <aside><h2>${icon('route')} Nhiệm vụ</h2>
 <div class="trailStat">Đã qua ${profile.cleared} / ${quests.length} màn</div>
 <div class="trailList">${quests.map((v,i)=>`<button class="stageChoice" data-act="inspect${i}" aria-pressed="${i===selected}">
  <b>${two(i)}</b><span>${v.name}<small>Hạng ${v.rank} · ${v.boss}</small></span>
  ${i<profile.cleared?icon('check'):i>profile.cleared?icon('lock'):'<i></i>'}
 </button>`).join('')}</div>
 <button data-act="bag" class="packLink">${icon('bag')} Túi đồ</button></aside>
 <article>
  <div class="landscapeBanner" style="background-image:url(road${q.road}.webp)">
    <div><b>MÀN ${two(selected)} · HẠNG ${q.rank}</b><h2>${q.name}</h2><span>Thủ lĩnh · ${q.boss}</span></div>${face(q)}
  </div>
  <div class="briefing">
   <p>${q.brief}</p>
   <h3>${icon('book')}${done?'Sách đã nhận':'Sách khi thắng lần đầu'}</h3>
   <div class="relics">${bookList(q.books,known,false)}</div>
  </div>
  <div class="deploy">
   <span>${done?'Đánh lại để lấy vật phẩm':q.groups.length+' chặng đường · 1 boss'}</span>
   ${open?command('launch'+selected,done?'Đánh lại':'Xuất phát','sword',true):'<b>'+icon('lock')+' Qua màn '+two(selected-1)+'</b>'}
  </div>
 </article></div>`
}
export function backpack(profile,g,known,tab){
 const books=[...booksFor(profile,known)].filter(i=>!known.has(i));
 const playing=g?.route&&!g.result;
 return `<div class="pack">
  <header><h2>${icon('bag')} Túi đồ</h2>
   <button data-act="items" aria-pressed="${!tab}">Vật phẩm</button>
   <button data-act="volumes" aria-pressed="${tab}">Sách mới · ${books.length}</button>
  </header>
  <div class="packBody">
  ${tab?`<p>${books.length?(playing?'Xem sách tại đây, về Học viện để học sau nhiệm vụ.':'Chạm một cuốn sách để mở bài học tại Học viện.'):'Chưa có sách mới. Hạ boss ở màn chưa hoàn thành để nhận sách.'}</p>
   <div class="relics">${bookList(books,known)}</div>`:`
  <p>${playing?'Trận đấu đang dừng. Chọn vật phẩm để dùng ngay.':'Dùng vật phẩm trong nhiệm vụ. Vượt chặng và hạ boss để nhận thêm.'}</p>
  <div class="provisions">${supplies.map(([name,desc],i)=>{
    const why=cannotUse(g,profile.bag,i);
    return `<button class="provision" data-act="take${i}" ${why?'disabled':''}>${itemArt(i)}
     <span><b>${name}<strong>×${profile.bag[i]}</strong></b><small>${desc}</small></span>
     ${playing?'<em>'+(why||'Dùng')+'</em>':''}</button>`
   }).join('')}</div>`}
  </div></div>`
}
export function results(g,known){
 const won=g.result==='won',last=g.quest===quests.length-1,loot=g.reward;
 const title=won?(last?'Bảo vệ thành công Làng Lá!':'Hoàn thành màn '+two(g.quest)):'Nhiệm vụ thất bại';
 const next=won&&!last?command('launch'+(g.quest+1),'Màn kế tiếp','sword',true):command('retry','Thử lại','restore',!won);
 return `<div class="outcome">
 <div class="outHead"><b>${g.route.name} · Hạng ${g.route.rank}</b><h2>${title}</h2>
 <span>${g.kills} hạ gục · ${Math.ceil(g.elapsed)} giây · ${g.damage} sát thương</span></div>
 <div class="resultBody">${won?`
  ${loot.first?'<h3>Đã nhận sách · Chạm để học</h3><div class="relics">'+bookList(loot.books,known)+'</div>':''}
  <div class="spoils">${loot.gain.map((n,i)=>n?'<span title="'+supplies[i][0]+'">'+itemArt(i)+' +'+n+'</span>':'').join('')||'Túi đồ đã đầy'}</div>`:
  `<p>${g.boss?'Bạn đã gặp '+g.route.boss+'. ':'Chặng '+(g.leg+1)+' · '}${g.route.brief}</p><p>Dùng vật phẩm trong túi khi cần hồi phục.</p>`}</div>
  <div class="outControls">${command('choose','Về làng','home')}${command('missions','Nhiệm vụ','route')}${next}</div></div>`
}
