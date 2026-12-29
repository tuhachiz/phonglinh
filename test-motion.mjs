import assert from 'node:assert/strict';
import {readFileSync,statSync,existsSync} from 'node:fs';
import {moves} from './docs/motion-atlas.js';
import {square} from './docs/village.js';
import {Fight} from './docs/combat.js';
import {quests,enter} from './docs/road.js';
import {snapshot,stride,samplePosition,sprint} from './docs/motion.js';

const menu=square(0,new Set());
assert.doesNotMatch(menu,/canvas|walker|data-place/);
for(const id of ['leafbook','missions','yard','profiles'])assert(menu.includes('data-act="'+id+'"'));
assert.doesNotMatch(readFileSync('docs/village.js','utf8'),/requestAnimationFrame|new Image/);
const registry=new Map();
for(const [key,cells] of Object.entries(moves)){
 const file='move-'+key+'.webp';
 const buf=readFileSync('docs/'+file);
 assert.equal(buf.toString('ascii',12,16),'VP8X');
 assert.ok(buf[20]&16,file+' needs alpha');
 const width=buf.readUIntLE(24,3)+1,height=buf.readUIntLE(27,3)+1;
 assert.ok(buf.length<118000,file);
 const slots=new Map();
 cells.forEach((box,i)=>{
  const [x,y,w,h]=box;
  assert.ok(x>=4&&y>=4&&w>=65&&h>=65&&x+w+4<=width&&y+h+4<=height,key+' '+i);
  for(const [a,b,c,d] of cells.slice(0,i))assert.ok(a+c<x||x+w<a||b+d<y||y+h<b,file+' overlap');
  slots.set(box.join(),i)
 });
 registry.set(file,slots)
}
assert.equal(new Set(quests.map(q=>q.bank)).size,quests.length);
for(const q of quests)assert.equal(moves[q.bank].length,6,q.name);
const actor={x:0,y:10,height:0,moving:true};
snapshot(actor);actor.x=6;actor.height=8;stride(actor);
assert.deepEqual(samplePosition(actor,.5),{x:3,y:10,height:4,travel:3});
snapshot(actor);actor.x=355;stride(actor);
assert.equal(samplePosition(actor,.5).x,355);
assert.equal(actor.travel,6);
for(const fps of [30,60,90,120]){
 const keys=new Set();
 for(let frame=0;frame<fps;frame++)keys.add(sprint(236*frame/fps).key);
 assert.equal(keys.size,6)
}

const requests=[],used=new Map(),refused=new Set();
globalThis.Image=class {
 set src(path){assert.ok(existsSync('docs/'+path));requests.push(path);this.path=path}
 get src(){return this.path}
 async decode(){if(refused.has(this.src))throw Error('optional asset failed')}
};
const canvas=()=>({dataset:{},style:{},removeAttribute(){},getContext:()=>pen});
const pen=new Proxy({
 globalAlpha:1,createRadialGradient(){return {addColorStop(){}}},
 drawImage(img,x,y,w,h,...dest){
  assert(img);
  if(!registry.has(img.src))return;
  const k=registry.get(img.src).get([x,y,w,h].join());
  assert.ok(Number.isInteger(k),img.src);
  assert.ok(dest.every(Number.isFinite),img.src);
  if(!used.has(img.src))used.set(img.src,new Set());
  used.get(img.src).add(k)
 }
},{get(o,k){return k in o?o[k]:()=>{}}});
globalThis.document={querySelector:canvas,createElement:canvas,getElementById:()=>null};
const {prepare,paint,prepareBeasts}=await import('./docs/render.js');
await prepare(0,0,false,quests[0]);
const supplemental=requests.filter(p=>registry.has(p));
assert.deepEqual(supplemental.sort(),['move-boss0.webp','move-combo0.webp','move-downChief.webp','move-downMob.webp','move-hero0.webp','move-impact0.webp','move-mob2.webp','move-rest0.webp','move-throw0.webp']);
const sizeOf=paths=>paths.reduce((n,p)=>n+statSync('docs/'+p).size,0);
const preThrow=supplemental.filter(p=>!p.startsWith('move-throw'));
const prior=preThrow.filter(p=>!p.startsWith('move-combo'));
const previous=prior.filter(p=>!p.startsWith('move-impact'));
assert.ok(sizeOf(previous.filter(p=>!/^move-(down|rest)/.test(p)))<250000);
assert.ok(sizeOf(previous)<360000&&sizeOf(prior)<396000&&sizeOf(preThrow)<496000&&sizeOf(supplemental)<560000);
assert(!requests.includes('spirits.webp'));
refused.add('move-hero1.webp');refused.add('move-combo1.webp');refused.add('move-throw1.webp');
await prepare(0,1,true);
const fallback=new Fight(1,0,true);
fallback.input.x=1;fallback.step(1/60);paint(fallback);
for(let i=0;i<71;i++){
 if(i<3)fallback.input.press.add(0);
 fallback.step(1/60);paint(fallback)
}
fallback.cast(1);
for(let i=0;i<30;i++){fallback.step(1/60);paint(fallback)}
refused.clear();
for(let h=0;h<3;h++){
 await prepare(0,h,true);
 const g=new Fight(h,0,true);
 const sample=n=>{for(let i=0;i<n;i++){g.step(1/60);paint(g,.006)}};
 g.input.x=1;sample(32);g.input.x=0;
 for(let n=0;n<3;n++){g.cast(0);sample(n===2?28:21)}
 g.cast(1);sample(28);g.hurt(6);sample(14)
}
for(const [i,q] of quests.entries()){
 await prepare(0,0,false,q);
 const g=new Fight(0,0,false,undefined,i);
 for(let leg=0;leg<=q.groups.length;leg++){
  enter(g,i,leg);
  for(const o of g.enemies){
   const {x,y}=o;
   o.moving=true;
   for(let t=0;t<120;t+=4){o.travel=t;paint(g,0,true)}
   o.moving=false;
   o.plan={loc:{x,y},mode:0,dir:0,r:83,duration:.8};o.wind=.14;
   paint(g);o.wind=0;o.plan=null;
   o.attack={at:g.elapsed-.07,mode:0,dir:0};paint(g);
   delete o.attack;
   o.impact={at:g.elapsed,force:.5,a:0};paint(g);delete o.impact
  }
 }
}
await prepareBeasts();
for(let k=0;k<4;k++){
 const g=new Fight(0,0,true),s=g.spirit={species:k,c:'#61fed5',face:1,x:300,y:401,age:1,life:3,attack:0,trigger:1,turn:0,moving:true};
 for(let i=0;i<160;i+=5){s.travel=i;paint(g)}
 s.moving=false;s.trigger=.15;paint(g);
 s.attack=k===2?.52:.24;paint(g)
}
// Every new idle and collapse frame must be drawn for its own bank.
const {tableau,advanceTableau}=await import('./docs/stance.js');
const {targets,configure,still}=await import('./docs/dojo.js');
const {prepareMatch}=await import('./docs/render.js');
for(const [i,foe] of targets.entries()){
 const h=i%3;
 await prepare(0,h,true);
 const g=new Fight(h,0,true);
 configure(g,'lab',foe,0,[]);still(g);
 await prepareMatch(g);
 for(let j=0;j<310;j++){g.step(1/60);paint(g)}
 const clip=tableau(g,true);
 for(let j=0;j<88;j++){advanceTableau(clip,1/60);paint(clip,0,i%2===0)}
 g.hurt(28,false,Math.PI,true);g.hit(g.enemies[0],75,{dir:0});
 for(let j=0;j<80;j++){g.step(1/60);paint(g,.007,i%2===0)}
 assert(!g.p.knock&&!g.enemies[0].knock);
}
let total=0;
for(const [file,slots] of registry){
 const seen=used.get(file);
 assert.ok(seen,file+' was never drawn');
 const extra=file.includes('hero')?12:/^move-(down|impact|combo)/.test(file)?slots.size:6;
 for(let i=0;i<extra;i++)assert(seen.has(i),file+' frame '+i);
 total+=extra
}
console.log('All '+total+' new keyframes reached via renderer. Atlas padding, selective loading, fallback, distance sampling and direct menus passed.')
