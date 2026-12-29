import assert from 'node:assert/strict';
const storage=new Map();
globalThis.localStorage={getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)};
const {normalize,bindControls,applyControls,saveControls}=await import('./docs/controls.js');
assert.deepEqual(normalize({joy:{size:0,fade:90},circle:{size:220,fade:-20}}),{
 joy:{size:65,fade:70},circle:{size:115,fade:0},grid:{size:100,fade:0}
});
assert.deepEqual(normalize({circle:{size:NaN,fade:'70'}}),normalize());
const style=()=>({setProperty(key,val){this[key]=val}});
const play={style:style()};
const el=()=>({style:style(),dataset:{},setAttribute(k,v){this[k]=v},parentElement:{querySelector:()=>({})}});
const left=el(),right=el(),size=el(),fade=el(),restore=el();
left.dataset.side='left';right.dataset.side='right';
const panel={...el(),querySelectorAll:()=>[left,right],
 querySelector:s=>({'#padSize':size,'#padFade':fade,'[data-restore]':restore})[s]};
const modal={querySelector:()=>panel};
bindControls(modal,play,false);
assert.equal(left['aria-pressed'],'true');
assert.equal(size.value,85);assert.equal(fade.value,10);
function adjust(el,value){
 el.value=String(value);el.oninput();el.onchange()
}
adjust(size,70);adjust(fade,35);right.onclick();
assert.equal(size.value,85);assert.equal(fade.value,10);
adjust(size,115);adjust(fade,25);
assert.equal(play.style['--joy-size'],'0.7');assert.equal(play.style['--joy-opacity'],'0.65');
assert.equal(play.style['--circle-size'],'1.15');assert.equal(play.style['--circle-opacity'],'0.75');
const reload=await import('./docs/controls.js?reload');
const again={style:style()};reload.applyControls(again);
for(const key of Object.keys(play.style))if(key.startsWith('--'))assert.equal(again.style[key],play.style[key]);
restore.onclick();assert(restore.disabled);assert.equal(size.value,85);assert.equal(fade.value,10);
left.onclick();assert.equal(size.value,70);assert.equal(fade.value,35);
bindControls(modal,play,true);right.onclick();
assert.equal(size.value,100);adjust(size,90);
assert.equal(play.style['--grid-size'],'0.9');assert.equal(play.style['--circle-size'],'0.85');
localStorage.setItem=()=>{throw new Error('disabled')};
assert.equal(saveControls(),false);
applyControls(play);assert.equal(play.style['--joy-size'],'0.7');
console.log('Control defaults, limits, separate previews, reload, reset, grid and storage failure passed')
