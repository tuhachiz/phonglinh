import {heroes} from './data.js';
import {arts} from './leaf.js';
import {icon} from './icons.js';

const stops=[
 ['leafbook','Học viện','book',21,52],
 ['missions','Nhiệm vụ','route',50,36],
 ['yard','Sân tập','target',80,51],
 ['mode-tower','Đấu tháp','tower',50,67]
];
const rank=total=>total===arts.length?'Bậc thầy':total>=18?'Thượng nhẫn':total>=8?'Trung nhẫn':total?'Hạ nhẫn':'Học viên';
export function square(h,learned){
 return `<div class="plaza" id="square">
  ${stops.map(([id,name,pict,x,y])=>`<button class="location" style="left:${x}%;top:${y}%" data-act="${id}">${icon(pict)}${name}</button>`).join('')}
 </div>
 <button class="identity" data-act="profiles" aria-label="Đổi nhẫn giả">
  <span class="portrait p${h}"></span><span><b>${heroes[h].name}</b> · ${rank(learned.size)}<small>${learned.size} / ${arts.length} thuật đã học</small></span>${icon('restore')}
 </button>
 <div class="villageBar">
  <button data-act="intro">${icon('home')}Trang đầu</button>
  <button data-act="drawTraining">${icon('ink')}Luyện 12 ấn</button>
  <button data-act="bag">${icon('bag')}Túi đồ</button>
  <button data-act="leafbook">${icon('book')}Sách thuật</button>
 </div>`;
}
export function roster(h,profiles){
 return `<h2>Nhẫn giả Làng Lá</h2>
 <div class="castList">${heroes.map((a,i)=>`<button data-act="h${i}" aria-pressed="${h===i}">
 <i class="portrait p${i}"></i><b>${a.name}</b><span>${a.role}</span><small>${a.hp} HP · ${a.mp} chakra</small>
 <strong>${profiles[i].length} / ${arts.length} thuật</strong></button>`).join('')}</div>
 <p>Mỗi nhẫn giả có một cuốn sách và tiến độ học riêng.</p>`
}
