import {isPhone} from './device.js';
import {heroes} from './data.js';
import {icon} from './icons.js';
import {runeIcon, runes} from './strokes.js';

const $ = selector => document.querySelector(selector);
const gameURL = new URL('mobile/', import.meta.url).href;
const dialog = $('dialog');
const menu = $('.hamburger');
const setMenu = open => {
  menu.setAttribute('aria-expanded',String(open));
  $('#nav').classList.toggle('open',open);
};
menu.onclick = () => setMenu(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('#nav').classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

if (isPhone()) {
  $('.handoff').hidden = true;
  $('.landscape').hidden = false;
  document.querySelectorAll('.gameLink').forEach(link=>{
    link.href = gameURL;
    link.hidden = false;
    const text = link.querySelector('span');
    if(text) text.textContent = 'Chơi ngay';
  });
} else {
  // The scan target and copy button always share this installation's URL.
  import('./qr.js').then(({qrSvg}) => {
    const image = 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(qrSvg(gameURL));
    for (const img of document.querySelectorAll('.qr img, dialog img')) img.src = image;
  }).catch(() => {
    const input = $('#url');
    input.value = gameURL;
    input.hidden = false;
    document.querySelectorAll('.qr, dialog img').forEach(el=>el.hidden = true);
    $('dialog p').textContent = gameURL;
    $('.handoff h2').textContent = 'Mở trên điện thoại';
  });
  for(const target of document.querySelectorAll('.gameLink:not([hidden]), .qr')){
    target.setAttribute('aria-haspopup','dialog');
    target.onclick = e => {
      if(!dialog.showModal) return;
      e.preventDefault();
      dialog.showModal();
    };
  }
  dialog.onclick = e => {
    if (e.target !== dialog) return;
    const b = dialog.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) dialog.close();
  };
  let feedback;
  $('.copy').onclick = async () => {
    const text = $('.copy span');
    try {
      await navigator.clipboard.writeText(gameURL);
      text.textContent = 'Đã sao chép';
    } catch {
      const input = $('#url');
      input.value = gameURL;
      input.hidden = false;
      input.select();
      text.textContent = 'Chọn liên kết bên dưới';
    }
    clearTimeout(feedback);
    feedback = setTimeout(()=>text.textContent='Sao chép liên kết',2600);
  };
}

const links = [...document.querySelectorAll('#nav a')];
let ticking = false;
function markSection(){
  ticking = false;
  let match = links[0];
  for(const link of links) if($(link.hash).getBoundingClientRect().top <= innerHeight*.42) match=link;
  if (window.scrollY+innerHeight >= document.documentElement.scrollHeight-3) match=links.at(-1);
  for(const link of links) {
    if(link===match) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
function schedule(){
  if(!ticking){ticking = true;requestAnimationFrame(markSection)}
}
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',schedule);
markSection();

function choices(container,items,markup,update){
  const buttons = items.map((item,i)=>{
    const button = document.createElement('button');
    button.innerHTML = markup(item,i);
    button.onclick = ()=>{
      buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
      update(item,i);
    };
    container.append(button);
    return button;
  });
  buttons[0].click();
}

const bios=[
  'Ren cân bằng sức bền và tốc độ. Cậu có thể áp sát tung liên kích rồi lùi ra xa để kết ấn.',
  'Yui chạy nhanh nhất và có nhiều chakra nhất. Hãy tận dụng tốc độ để né đòn và chọn thời điểm phản công.',
  'Sora có lượng máu cao nhất. Cậu trụ vững ở cự ly gần, thích hợp để làm quen với những trận đánh giáp lá cà.'
];
choices($('#portraits'),heroes,
  (hero,i)=>`<i style="background-position:${i*50}% center"></i><span>${hero.name}</span>`,
  (hero,i)=>{
    $('#bio').innerHTML=`<h3>${hero.name} <small>· ${hero.role}</small></h3>
      <p>${bios[i]}</p><dl>${[['Máu',hero.hp],['Chakra',hero.mp],['Tốc độ',hero.speed]].map(([key,value])=>`<div><dt>${key}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
  }
);
const places=[
 ['Quảng trường','home','village','Chạm biển để vào từng khu. Đấu tháp có 13 tầng và chế độ solo với 5 ninja, 8 boss.'],
 ['Học viện','book','village','Khởi đầu với 4 thuật cơ bản. Tìm sách và học thêm 30 thuật, trong đó có 4 khế ước triệu hồi linh thú.'],
 ['Sân tập','target','arena','Tập với bia gỗ hoặc mở Thử nghiệm để đối mặt 17 đối thủ, dùng đủ 34 nhẫn thuật và gọi cả 4 linh thú ngay từ đầu.'],
 ['Nhiệm vụ','route','road1','Vượt 8 màn từ hạng D đến S. Dọn đường, đánh bại từng thủ lĩnh rồi mang sách về Học viện. Dùng túi đồ để hồi máu, bổ sung chakra hoặc ném phi tiêu nổ.']
];
choices($('#places'),places,
  ([name,symbol])=>icon(symbol)+'<span>'+name+'</span>',
  ([name,,file,description],index)=>{
    const img=$('#scenery');
    img.src='./'+file+'.webp';img.alt=name+' Làng Lá';
    img.dataset.view=index;
    $('figcaption').innerHTML=`<h3>${name}</h3><p>${description}</p>`;
  }
);
$('.flame').innerHTML=icon('fire');
const seals=['Tỵ','Mùi','Thân','Hợi','Ngọ','Dần'];
$('#sequence').innerHTML=[...'SFZVDE'].map((k,i)=>
  `<span aria-label="${seals[i]} · ${runes[k][0]}">${runeIcon(k)}${seals[i]}</span>`
).join('');
