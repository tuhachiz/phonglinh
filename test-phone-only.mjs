import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync,statSync} from 'node:fs';
import {isPhone} from './docs/device.js';
import {atlas} from './docs/atlas.js';
import {arts} from './docs/leaf.js';
import {manual} from './docs/manual.js';

const cases=[
 ['iPhone', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) Mobile/15E148 Safari',5,undefined,true],
 ['iPhone', 'Mozilla/5.0 (iPhone; CPU iPhone OS 17 like Mac OS X) AppleWebKit Mobile',5,undefined,true],
 ['Linux armv8l','Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/131.0 Mobile Safari/537',5,true,true],
 ['Linux armv8l','Mozilla/5.0 (Android 12; Mobile; rv:128.0) Firefox/128.0',5,undefined,true],
 ['Linux armv8l','Mozilla/5.0 (Linux; Android 13) Chrome/131.0',5,true,true],
 ['MacIntel','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) Mobile Safari',5,undefined,false],
 ['iPad','Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X) AppleWebKit Mobile',5,undefined,false],
 ['Linux armv8l','Mozilla/5.0 (Linux; Android 11; SM-T510) Chrome/130 Safari/537.36',10,false,false],
 ['Linux armv8l','Mozilla/5.0 (Android 13; Tablet; rv:120.0) Mobile',5,undefined,false],
 ['Linux armv8l','Mozilla/5.0 (Linux; Android 14; Pixel Tablet) Mobile',5,true,false],
 ['Win32','Mozilla/5.0 (Windows NT 10.0; Win64) Chrome/130.0',10,false,false],
 ['Linux x86_64','Mozilla/5.0 (X11; Linux x86_64) Chrome/130.0',0,false,false],
 ['Win32','Mozilla/5.0 (Linux; Android 13) Mobile',5,true,false],
 ['Linux armv8l','Mozilla/5.0 (Linux; Android 14) Mobile',0,true,false],
 ['Linux armv8l','Mozilla/5.0 (Linux; Android 11) Mobile',5,false,false],
 ['','',0,undefined,false],
];
for(const [platform,userAgent,maxTouchPoints,mobile,allowed] of cases){
  const nav={platform,userAgent,maxTouchPoints,userAgentData:mobile===undefined?undefined:{mobile}};
  assert.equal(isPhone(nav),allowed,platform+' '+userAgent);
}
const read=name=>readFileSync('docs/'+name,'utf8');
assert.doesNotMatch(read('index.html'),/<canvas|ui\.js|phone-entry\.js|install\.js|webmanifest/);
assert.doesNotMatch(read('intro.js'),/import .*?(?:ui|render|combat|install|ink|mobile)\.js/);
assert.match(read('intro.js'),/if \(isPhone\(\)\)/);
assert.equal(read('mobile/index.html'),readFileSync('game.html','utf8'));
assert.deepEqual([...read('mobile/index.html').matchAll(/<script[^>]*src="([^"]+)"/g)].map(m=>m[1]),['phone-entry.js']);
assert.ok(read('mobile/index.html').includes('<template id="game">'));
assert.ok(!readdirSync('docs').some(s=>/^qa[.-]/.test(s)));
const config=JSON.parse(read('phong-linh.webmanifest'));
assert.equal(config.start_url,'./mobile/');
assert.equal(config.scope,config.start_url);
assert.equal(config.orientation,'landscape');
// The real non-phone entry should succeed without a DOM, local storage or images.
let redirected=false;
globalThis.location={pathname:'/mobile/',search:'?mobile=true',replace(path){redirected=path}};
await import('./docs/phone-entry.js');
assert.equal(redirected,new URL('./docs/', import.meta.url).href);
console.log(cases.length+' device profiles, mobile-only deep links, launch scope and info page isolation passed');

for(const [i,art] of arts.entries()){
 const book=manual(new Set(),i,'Ren','training');
 assert.equal((book.match(/class="brushStep"/g)||[]).length,art.seq.length);
 assert.doesNotMatch(book,/Space|<kbd>|phím/);
}
const requested=[];
globalThis.Image=class {
 set src(path){requested.push(path);assert.ok(existsSync('docs/'+path),path)}
 async decode(){}
};
globalThis.document={querySelector(){return {getContext:()=>({})}}};
const {prepare}=await import('./docs/render.js');
await prepare(0,0,true);
assert.deepEqual(requested.sort(),['actor0.webp','arena.webp','move-combo0.webp','move-hero0.webp','move-impact0.webp','move-rest0.webp','move-throw0.webp','stances.webp','zodiac.webp']);
const bytes=()=>requested.reduce((sum,p)=>sum+statSync('docs/'+p).size,0);
const practice=bytes();
await prepare(0,0,false);
assert.equal(requested.at(-1),'opponents.webp');
assert.equal(requested.length,10);
console.log('Ren, Leaf Village, asset bytes: practice',practice,'match',bytes());
const throws=statSync('docs/move-throw0.webp').size;
assert.ok(throws<64000);
const kicks=statSync('docs/move-combo0.webp').size;
assert.ok(kicks<100000);
const impact=statSync('docs/move-impact0.webp').size;
assert.ok(impact<36000);
const body=statSync('docs/move-hero0.webp').size;
assert.ok(bytes()-throws-kicks-impact-body<1200000&&body<110000);
const poseBytes=statSync('docs/move-rest0.webp').size;
assert.ok(practice-throws-kicks-impact-poseBytes<1100000&&poseBytes<50000);
for(let i=1;i<5;i++)await prepare(i,i%3,false);
assert.equal(requested.filter(name=>name==='opponents.webp').length,1);
assert.doesNotMatch(read('render.js'),/getImageData|putImageData/);
for(const [name,frames] of Object.entries(atlas)){
  assert.equal(frames.length,name==='stances'?6:name==='opponents'?15:12);
  const webp=readFileSync('docs/'+name+'.webp');
  assert.equal(webp.toString('ascii',12,16),'VP8X');
  const width=webp.readUIntLE(24,3)+1,height=webp.readUIntLE(27,3)+1;
  for(const [x,y,w,h] of frames){
    assert.ok(x>0&&y>0&&w>0&&h>0&&x+w<width&&y+h<height,name);
  }
}
console.log('All mobile book recipes, 57 atlas frames and selective loading passed.');
