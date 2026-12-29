import {icon} from './icons.js';

// Percentages are relative to each screen's original responsive layout.
// The nine-button grid keeps its own range and never shrinks to a single-button size.
const storageKey='phongLinh.controls.v1';
const ranges={
 joy:{min:65,max:115,size:85,fade:10},
 circle:{min:65,max:115,size:85,fade:10},
 grid:{min:85,max:110,size:100,fade:0}
};
const value=(n,min,max,fallback)=>Number.isFinite(n)?Math.min(max,Math.max(min,5*Math.round(n/5))):fallback;
export function normalize(raw){
 const result={};
 for(const [key,base] of Object.entries(ranges)){
  const item=raw?.[key];
  result[key]={
   size:value(item?.size,base.min,base.max,base.size),
   fade:value(item?.fade,0,70,base.fade)
  }
 }
 return result
}
function load(){
 try{return normalize(JSON.parse(localStorage.getItem(storageKey)))}
 catch{return normalize()}
}
const prefs=load();
export function saveControls(){
 try{localStorage.setItem(storageKey,JSON.stringify(prefs));return true}
 catch{return false}
}
export function applyControls(play){
 for(const [key,{size,fade}] of Object.entries(prefs)){
  play.style.setProperty('--'+key+'-size',String(size/100));
  play.style.setProperty('--'+key+'-opacity',String((100-fade)/100))
 }
}
const range=(id,label)=>'<div class="tuneRow"><div><label for="'+id+'">'+label+'</label><output for="'+id+'"></output></div>'+
 '<input type="range" id="'+id+'" step="5" /></div>';
export function controlsPanel(){
 return '<h2 id="controlTitle">Nút điều khiển</h2>'+
  '<div class="controlTabs" role="group" aria-label="Chọn nút cần chỉnh">'+
  '<button type="button" data-side="left">'+icon('move')+'Di chuyển</button>'+
  '<button type="button" data-side="right">'+icon('sword')+'Chiến đấu</button></div>'+
  range('padSize','Kích thước')+range('padFade','Độ mờ')+
  '<div class="controlActions"><button type="button" data-restore title="Đặt lại nút đang chọn">'+icon('restore')+'Mặc định</button>'+
  '<button type="button" data-act="back">'+icon('check')+'Xong</button></div>'
}
export function bindControls(modal,play,other){
 const panel=modal.querySelector('.panel');
 panel.setAttribute('aria-labelledby','controlTitle');
 const tabs=panel.querySelectorAll('[data-side]');
 const size=panel.querySelector('#padSize'),fade=panel.querySelector('#padFade');
 const restore=panel.querySelector('[data-restore]');
 let key;
 function reflect(el,current,min,max){
  el.min=min;el.max=max;el.value=current;
  el.style.setProperty('--filled',100*(current-min)/(max-min)+'%');
  el.setAttribute('aria-valuetext',current+'%');
  el.parentElement.querySelector('output').textContent=current+'%'
 }
 function draw(){
  const base=ranges[key],current=prefs[key];
  reflect(size,current.size,base.min,base.max);
  reflect(fade,current.fade,0,70);
  restore.disabled=current.size===base.size&&current.fade===base.fade;
  applyControls(play)
 }
 function select(tab){
  for(const item of tabs)item.setAttribute('aria-pressed',String(item===tab));
  key=tab.dataset.side==='left'?'joy':other?'grid':'circle';
  draw()
 }
 for(const tab of tabs)tab.onclick=()=>select(tab);
 size.oninput=()=>{prefs[key].size=Number(size.value);draw()};
 fade.oninput=()=>{prefs[key].fade=Number(fade.value);draw()};
 size.onchange=fade.onchange=saveControls;
 restore.onclick=()=>{prefs[key]=normalize()[key];draw();saveControls()};
 select(tabs[0])
}
