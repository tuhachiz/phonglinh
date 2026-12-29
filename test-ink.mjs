// Stroke templates are tested independently of UI layout or event rate.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {readStroke,runes,sealTime} from './docs/strokes.js';
import {Fight} from './docs/combat.js';
import {signs,arts} from './docs/leaf.js';
let seed=739;
const noise=()=>((seed=(1664525*seed+1013904223)>>>0)/2**31)-1;
function finger(points){
 const angle=noise()*.21,sx=.88+.23*noise(),sy=sx*(1+.2*noise()),ox=noise()*17,oy=noise()*21;
 const pts=[];
 for(let i=0;i<points.length-1;i++){
  const [x,y]=points[i],[u,v]=points[i+1];
  const steps=12+Math.floor(8*noise()),bend=noise()*5;
  for(let j=0;j<=steps;j++){
   const t=(j/steps)**1.3;
   const a=sx*(x+t*(u-x))+noise()+Math.sin(Math.PI*t)*bend;
   const b=sy*(y+t*(v-y))+noise()+Math.sin(Math.PI*t)*bend;
   pts.push([ox+Math.cos(angle)*a-Math.sin(angle)*b,oy+Math.sin(angle)*a+Math.cos(angle)*b])
  }
 }
 return pts
}
assert.equal(Object.keys(runes).join(''),signs);
let total=0;
for(const k of signs){
 const path=runes[k][1];
 assert.equal(readStroke(path),k);
 let n=0,wrong=0;
 for(let i=0;i<500;i++){
  const result=readStroke(finger(path));
  if(result===k)n++;else if(result)wrong++
 }
 total+=n;
 console.log(k,n,'of 500 / mislabelled',wrong);
 assert(n>=470&&wrong<5)
}
console.log('Noisy gestures recognised',total,'/ 6000');
// Simulate thumb sweeps with a shorter reach, rounded corners, noise and tilt.
seed=1975;
const rand=()=>((seed=1664525*seed+1013904223>>>0)/2**31)-1;
function thumb(points){
 const angle=rand()*.34,sx=.62+.38*rand(),sy=points.length===2?sx:sx*1.7**rand();
 let pts=[];
 for(let i=0;i<points.length-1;i++){
  const [x,y]=points[i],[u,v]=points[i+1];
  const steps=12+Math.floor(6*rand()),bend=rand()*(points.length===2?11:6);
  for(let j=0;j<=steps;j++){
   const t=j/steps;
   const a=sx*(x+t*(u-x)+Math.sin(Math.PI*t)*bend);
   const b=sy*(y+t*(v-y)+Math.sin(Math.PI*t)*bend);
   pts.push([600+Math.cos(angle)*a-Math.sin(angle)*b,160+Math.sin(angle)*a+Math.cos(angle)*b])
  }
 }
 for(let i=0;i<4;i++)pts=pts.map((p,n)=>n===0||n===pts.length-1?p:p.map((v,j)=>(v*2+pts[n-1][j]+pts[n+1][j])/4));
 return pts.map(p=>p.map(v=>v+rand()*1.1))
}
let free=0,guided=0,wrong=0;
for(const [key,[,path]] of Object.entries(runes)){
 for(let i=0;i<500;i++){
  const p=thumb(path),k=readStroke(p);
  if(k===key)free++;else if(k)wrong++;
  if(readStroke(p,key)===key)guided++
 }
 for(const other of signs)assert.equal(readStroke(path,other),key,'a hint must not override an exact sign')
}
console.log('Thumb gestures out of 6000',{free,wrong,guided});
assert(free>5900&&wrong<10&&guided>5970);
assert.equal(readStroke([[421,10],[439,12]]),'S','short flick');
assert.equal(readStroke([[770,330],[343,305],[120,320]]),'D','cross the middle');
assert.equal(readStroke([[0,0],[100,42]],'S'),'S','slanted swipe with a unique hint');
assert.equal(readStroke([[0,0],[80,83]],'S'),'V','clear diagonal beats hint');
for(const path of [[],[[10,10],[22,11]],[[0,0],[10,10],[20,-10],[30,10],[40,-10],[50,10],[60,0]],[[3,3]],[[10,12],[11,14]],[[0,0],[0,70],[0,1]],[[0,0],[50,50],[0,0],[0,60],[75,1]],Array.from({length:26},(_,n)=>[35+32*Math.cos(n*.25),35+32*Math.sin(n*.25)])])
 for(const hint of ['',...signs])assert.equal(readStroke(path,hint),'');
for(const [i,art] of arts.entries()){
 const g=new Fight(0,0,true);g.touch=true;
 g.known=new Set(arts.keys());g.known.delete(i);
 assert(g.learn(i));
 for(let pass=0;pass<2;pass++){
  for(const key of art.seq){
   g.sign(readStroke(runes[key][1]));
   for(let j=0;j<26;j++)g.step(1/60)
  }
  assert.equal(g.ritual.id,i);
  assert(g.ritual.timed);
  if(!pass)assert(g.ritual.lesson);
  else assert(g.ritual.limit>=sealTime(art));
  g.sign(' ');
  for(let j=0;j<110;j++)g.step(1/60);
  assert(g.known.has(i));assert(!g.ritual);
  if(pass)assert(g.recovery[i]>0)
 }
}
console.log('All 34 gesture lessons and casts passed');
const webapp=JSON.parse(readFileSync('docs/phong-linh.webmanifest'));
assert.equal(webapp.orientation,'landscape');
assert(existsSync('docs/'+webapp.start_url+'index.html'));
for(const {src,sizes} of webapp.icons.concat({src:'./seal-180.png',sizes:'180x180'})){
 const icon=readFileSync('docs/'+src);
 assert.equal(icon.readUInt32BE(16)+'x'+icon.readUInt32BE(20),sizes)
}
console.log('Installable launch path and app icons passed')
// Exercise the install prompt and manual help without requesting a real install.
const handlers={},buttons=[{},{}];
const guide={open:false,showModal(){this.open=true},close(){this.open=false},classList:{add(){}}};
globalThis.document={querySelector:()=>guide,querySelectorAll:()=>buttons};
globalThis.matchMedia=()=>({matches:false});
globalThis.addEventListener=(key,f)=>{handlers[key]=f};
await import('./docs/install.js');
await buttons[0].onclick();
assert(guide.open);guide.close();
let prompts=0;
const offer=outcome=>handlers.beforeinstallprompt({
 preventDefault(){},async prompt(){prompts++},userChoice:Promise.resolve({outcome})
});
offer('dismissed');await buttons[1].onclick();
assert(buttons.every(b=>!b.hidden));
await buttons[1].onclick();assert.equal(prompts,1);
assert(guide.open);
offer('accepted');await buttons[1].onclick();
assert(buttons.every(b=>b.hidden)&&!guide.open);
assert.equal(prompts,2);
console.log('Install prompt, dismissal, fallback instructions and installed states passed with mock browser events');
