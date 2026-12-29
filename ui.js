import {mountTouch,updateTouch,measureArena,followPlayer,steerAxis} from './mobile.js';
const portrait=matchMedia('(orientation: portrait)');
const mustRotate=()=>portrait.matches;
let waitingForTurn=false;
import {controlsPanel,bindControls,applyControls,saveControls} from './controls.js';
import {clearInk,bindCombatPad} from './ink.js';
import {traceStudio,InkPractice} from './training.js';
import {arts} from './leaf.js';
import {manual} from './manual.js';
import {battleSound} from './audio.js';
import {journal,backpack,results} from './journal.js';
import {starter,loadRoad,quests,canEnter,booksFor,complete,consume,depart} from './road.js';
import {square,roster} from './village.js';
import {sampleMarkup,Sample} from './lesson-demo.js';
import {heroes,villages} from './data.js';
import {icon} from './icons.js';
import {entries,tower,allowed,configure,loadTowers,advanceTower,rehearse,still,fullBook} from './dojo.js';
import {dojoMenu,duelEnd,labBar} from './dojo-view.js';
import {Fight} from './combat.js';
import {tableau,advanceTableau} from './stance.js';
import {prepare,paint,prepareBeasts,prepareMatch} from './render.js';
const $=id=>document.getElementById(id);
const btn=(id,label,sym='',red=false)=>`<button data-act="${id}" class="big ${red?'red':''}">${sym?icon(sym):''}${label}</button>`;
const circle=(id,label,sym=id)=>`<button class="round" title="${label}" aria-label="${label}" data-act="${id}">${icon(sym)}</button>`;
const close='<button aria-label="Đóng" class="close" data-act="back">'+icon('close')+'</button>';
let page='intro',dialog='',parent='',h=0,v=0,game=null,loading=false;
let light=matchMedia('(prefers-reduced-motion: reduce)').matches;
let audio,muted=false,stick=null,saved=0;
let training=null,fromIntro=false,sample=null,scene=null;
let practiceLog=[[],[],[]],victories=[0,0,0];
let profiles=[[],[],[]],reading=0;
let levels=loadTowers(),mode='lab',foe,labArt=4;
let journeys=Array.from({length:3},()=>loadRoad()),selected=0,bagFrom='';
const current=()=>journeys[h];
const collected=()=>booksFor(current(),profiles[h]);
const learned=()=>new Set(profiles[h]);
const touches=new Map(),heldButtons=new Map();
try{const values=JSON.parse(localStorage.getItem('phongLinh'));if(values){light=values.light??light;muted=!!values.muted;h=heroes[values.h]?values.h:0;// Keep the original save indexes and retire the multi-village switcher.
 levels=loadTowers(values.levels);
 if(values.journeys?.length===3)journeys=values.journeys.map(loadRoad);
 if(values.practiceLog?.length===3)practiceLog=values.practiceLog.map(a=>a.filter(n=>arts[n]));
 if(values.victories?.length===3)victories=values.victories;
 if(values.profiles?.length===3){profiles=values.profiles.map(a=>a.filter(i=>arts[i]))}saved=values.wins||0}}catch{}
profiles=profiles.map(ids=>[...new Set([...starter,...ids])]);
function save(){try{localStorage.setItem('phongLinh',JSON.stringify({h,v,muted,wins:saved,light,profiles,practiceLog,victories,journeys,levels}))}catch{}}
function enableAudio(){
 if(muted)return;
 try{if(!audio)audio=new AudioContext();if(audio.state==='suspended')audio.resume()}catch{}
}
function sound(type='tap',detail){
 if(!audio||muted)return;
 if(battleSound(audio,type,detail))return;
 const [a,b,d]=({tap:[720,410,.075],slash:[230,47,.14],dash:[560,71,.15],cast:[166,830,.26],ult:[60,450,.6],throw:[650,312,.09],hurt:[120,32,.2],down:[233,66,.14],win:[250,950,.55]})[type];
 const t=audio.currentTime,osc=audio.createOscillator(),g=audio.createGain();
 osc.type=['hurt','dash','slash'].includes(type)?'sawtooth':'triangle';osc.frequency.setValueAtTime(a,t);osc.frequency.exponentialRampToValueAtTime(b,t+d);
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.09,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 osc.connect(g).connect(audio.destination);osc.start();osc.stop(t+d+.02)
}
let toastId;
function toast(s){$('toast').hidden=false;$('toast').textContent=s;clearTimeout(toastId);toastId=setTimeout(()=>$('toast').hidden=true,2100)}
const inFull=()=>document.fullscreenElement||document.webkitFullscreenElement;
const canFill=()=>document.fullscreenEnabled||document.webkitFullscreenEnabled;
const fullButton=()=>canFill()?circle('full',inFull()?'Thu nhỏ':'Toàn màn hình',inFull()?'small':'full'):'';
let triedFull=false;
async function fullscreen(automatic=false){
 if(!canFill()||automatic&&(triedFull||inFull()))return;
 triedFull=true;
 try{
  const root=document.documentElement;
  if(inFull())await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
  else if(root.requestFullscreen)await root.requestFullscreen({navigationUI:'hide'});
  else await root.webkitRequestFullscreen()
 }catch{
  if(!automatic)toast('Trình duyệt chưa cho phép toàn màn hình')
 }
}
function tools(){
 if(game){
  applyControls($('play'));
  $('tools').innerHTML=(game.match?circle('duel-menu','Đổi đối thủ','target'):game.route?circle('bag','Túi đồ','bag'):'')+'<button class="round openBook" data-act="help" aria-label="Sách nhẫn thuật">'+icon('book')+'<span>Sách</span></button>'+(game.route||game.match?'':fullButton())+circle('controls','Chỉnh nút điều khiển')+circle('pause','Tạm dừng');
  return
 }
 $('tools').innerHTML=circle('help','Hướng dẫn','help')+circle('audio',muted?'Bật âm thanh':'Tắt âm thanh',muted?'mute':'sound')+fullButton()
}
function reset(){
 prev=null;lag=0;wake();
 clearInk();
 heldButtons.clear();document.querySelectorAll('.touchDown').forEach(b=>b.classList.remove('touchDown'));
 $('joy').classList.remove('steering');
 touches.clear();stick=null;$('joy').firstElementChild.style.transform='';
 if(game){game.p.buffered=0;game.input.held.clear();game.input.press.clear();game.input.x=game.input.y=0}
}
function screen(id){
 reset();page=id;dialog=parent='';$('modal').hidden=true;document.body.dataset.page=id;
 for(let name of ['intro','choose','play'])$(name).hidden=name!==id;
 if(id!=='play')game=null;
 $('labBar').hidden=!game?.lab;
 $('labBar').innerHTML=game?.lab?labBar(game):'';
 if(id==='choose'){choices();$('choose').scrollTop=0}
 tools();
}
function choices(){
 $('choose').innerHTML=square(h,learned());
}
function modal(id,content,small=false){
 reset();dialog=id;$('modal').hidden=false;$('modal').innerHTML='<section role="dialog" aria-modal="true" class="panel '+(small?'small':'')+'">'+content+'</section>';$('modal').scrollTop=0;$('modal').dataset.kind=id;
 document.querySelector('main:not([hidden])').inert=true;$('tools').inert=true;
}
function free(){for(const el of document.querySelectorAll('main,nav'))el.inert=false}
function showArena(next,selection){
 const list=entries(next);
 if(!list.length)return;
 const grid=document.querySelector('.foeGrid');
 const scroll=dialog==='dojo'&&mode===next&&grid?grid.scrollTop:null;
 mode=next;
 foe=list.includes(selection)?selection:next==='tower'?tower[Math.min(levels[h],tower.length-1)]:list[0];
 modal('dojo',close+dojoMenu(mode,foe,levels[h],heroes[h].name));
 const panel=document.querySelector('.foeGrid'),current=panel.querySelector('[aria-pressed=true]');
 if(scroll!=null)panel.scrollTop=scroll;
 if(current.offsetTop<panel.scrollTop||current.offsetTop+current.offsetHeight>panel.scrollTop+panel.clientHeight)
  panel.scrollTop=Math.max(0,current.offsetTop-panel.clientHeight*.36)
}
function duel(kind,opponent){
 if(!allowed(kind,opponent,levels[h]))return;
 return start(true,0,{kind,opponent})
}
function missions(i=Math.min(current().cleared,quests.length-1)){
 if(!quests[i])return;
 if(game){free();screen('choose')}
 const prior=dialog==='missions'?document.querySelector('.trailList').scrollTop:0;
 selected=i;parent='';
 modal('missions',close+journal(current(),i,learned()));
 const list=document.querySelector('.trailList'),entry=list.querySelector('[aria-pressed=true]');
 list.scrollTop=prior;
 if(entry.offsetTop<prior||entry.offsetTop+entry.offsetHeight>prior+list.clientHeight)
  list.scrollTop=Math.max(0,entry.offsetTop-list.clientHeight/2)
}
function inventory(tab=false){
 if(dialog!=='bag'&&dialog!=='library')bagFrom=dialog;
 modal('bag',close+backpack(current(),game,learned(),tab))
}
function pauseTools(){
 return '<div class="pauseTools">'+circle('audio',muted?'Bật âm thanh':'Tắt âm thanh',muted?'mute':'sound')+fullButton()+'</div>'
}
function pause(){
 if(!game||game.result)return;
 if(scene)closeScene();
 modal('pause',close+'<h2>Tạm dừng</h2>'+pauseTools()+'<p>'+heroes[h].name+' · '+(v?'Làng ':'')+villages[v].name+(game.match?' · '+game.match.foe.name:game.practice?' · Sân tập':' · Màn '+(game.quest+1)+' · '+game.route.name)+'</p><div class="actions">'+btn('back','Tiếp tục','',true)+btn('scroll','Sách Làng Lá','book')+(game.match?btn('duel-menu','Đổi đối thủ','target')+btn('duel-again',game.lab?'Đặt lại':'Đấu lại','restore'):game.practice?btn('missions','Nhiệm vụ','route'):btn('retry','Đấu lại'))+btn('choose','Về làng')+'<button class="textbtn" data-act="effects">Hiệu ứng · '+(light?'Nhẹ':'Đầy đủ')+'</button><button class="textbtn" data-act="intro">Màn hình chính</button></div>',true)
}
function library(i=reading){
 const list=document.querySelector('.allArts'),old=dialog==='library'?list:null;
 const top=old?.scrollTop||0,left=old?.scrollLeft||0;
 reading=i;
 modal('library',close+manual(game?.lab?game.known:learned(),i,heroes[h].name,game?.lab?'lab':game?(game.practice?'training':'fight'):'',game?.lab?game.books:collected()));
 const nav=document.querySelector('.allArts'),entry=nav.querySelector('.current');
 nav.scrollTop=top;nav.scrollLeft=left;
 if(old)nav.closest('.panel').classList.add('turnPage');
 if(entry.offsetLeft<left||entry.offsetLeft+entry.offsetWidth>left+nav.clientWidth)nav.scrollLeft=entry.offsetLeft+(entry.offsetWidth-nav.clientWidth)/2;
 if(entry.offsetTop<nav.scrollTop||entry.offsetTop+entry.offsetHeight>nav.scrollTop+nav.clientHeight)nav.scrollTop=Math.max(0,entry.offsetTop-nav.clientHeight/2);
}
async function lesson(i){
 v=0;reading=i;
 if(!game)await start(true);
 if(!game?.practice||game.v||loading||dialog)return;
 if(game.p.perform||game.p.rush){game.say('Chờ dứt chiêu rồi thử lại');return}
 game.reference=i;
 if(!game.known.has(i)){game.retryLesson=i;game.learn(i)}else game.startFlow([i],true)
 dock()
}
async function study(){
 if(game?.match){back();return}
 const known=learned().has(reading);
 if(!collected().has(reading)||(!known&&game?.route))return;
 if(!game){
  await start(true);if(!game||!game.practice)return
 }else{free();dialog=parent='';$('modal').hidden=true;reset()}
 if(game.practice){game.reference=reading;game.retryLesson=null}
 if(!known){
  if(game.p.perform||game.p.rush){game.say('Chờ dứt chiêu rồi học tiếp');return}
  game.retryLesson=reading;game.learn(reading)
 }else if(game.practice)game.startFlow([reading],true)
 dock()
}
function dock(){updateTouch(game)}
function help(){
 modal('help',close+'<h2>Bước đầu ở Làng Lá</h2><div class="directions"><p><b>Quảng trường</b> · Chạm biển để vào ngay từng khu. Chạm chân dung để đổi nhẫn giả.</p><p><b>Học viện</b> · Bạn đã biết Phân thân, Thế thân, Thuấn thân và Hào hỏa cầu. Hạ boss để nhận sách, sau đó hoàn thành bài học để mở thuật mới.</p><p><b>Thử nghiệm</b> · Trong Sân tập, chọn đối thủ rồi mở Sách để dùng đủ 34 thuật. Chạm Thử lại để tự kết ấn lần nữa. Chạm Ngã để xem cả hai bên ngã và đứng dậy. Có thể giảm tốc độ xuống 0,5×.</p><p><b>Đấu tháp</b> · Chọn Solo để đấu tự do hoặc vượt 13 tầng với các thuật đã học. Từ tầng 3, đối thủ có thể nối chiêu. Từ tầng 5, hãy tránh vòng đỏ của linh thú địch. Dùng đòn gây choáng để ngắt kết ấn.</p><p><b>Sân tập</b> · Kéo cần trái để chạy. Chạm nút phải để đánh, giữ để ném phi tiêu. Áp sát rồi chạm ba lần để đấm thẳng, đá ngang và bật nhảy đá văng đối thủ. Nếu bị ngã, đợi vòng vàng đầy để phản công. Vẽ các ấn đã học rồi chạm để thi triển. Chạm đúng vùng vàng để giảm 20% thời gian hồi.</p><p><b>Nhiệm vụ</b> · Hạ quái rồi đi sang phải hoặc chạm Đi tiếp. Mở túi để dùng thuốc, phi tiêu nổ và bom khói. Giữ nút để hủy kết ấn.</p></div><div class="actions">'+btn('scroll','Sách Làng Lá','book',true)+btn('back','Đóng')+'</div>');
}
function showFall(replay){
 reset();
 scene=tableau(game,replay);
 document.body.classList.add('watchingFall');
 $('play').inert=$('tools').inert=true;
 paint(scene,0,light)
}
function closeScene(){
 scene=null;document.body.classList.remove('watchingFall');free();reset()
}
function finish(){
 // Commit rewards before the animation, including if the phone is locked.
 if(game.result==='won'){
  if(game.match?.mode==='tower'){levels[h]=advanceTower(levels[h],game);save()}
  else if(!game.match){complete(current(),game);saved++;victories[h]++;save()}
 }
 showFall(false)
}
function playFall(dt){
 const done=advanceTableau(scene,game.match?.slow?dt*.5:dt);
 paint(scene,0,light);
 if(!done)return;
 closeScene();
 if(game.result){
  sound(game.result==='won'?'win':'down');
  modal('end',game.match?duelEnd(game):results(game,learned()))
 }else{
  paint(game,0,light);hud()
 }
}
function back(){
 if(dialog==='dojo'&&game?.result){modal('end',duelEnd(game));return}
 if(dialog==='bag'&&bagFrom==='missions'){missions(selected);return}
 if(dialog==='library'&&parent==='bag'){parent='';inventory(true);return}
 if(dialog==='demo'){sample=null;library(reading);return}
 if(dialog==='controls'){
  $('play').classList.remove('tuning');
  if(!saveControls())toast('Máy không lưu được cài đặt. Thay đổi chỉ áp dụng lần này.');
  measureArena();followPlayer(game,0)
 }
 if(dialog==='training'){
  training=null;
  if(!fromIntro){library(reading);return}
  fromIntro=false
 }
 if(dialog==='end')return;
 if((dialog==='help'||dialog==='library')&&parent==='pause'){parent='';pause();return}
 if(dialog){dialog=parent='';free();$('modal').hidden=true;reset();return}
 if(page==='choose')screen('intro');else if(game?.ritual){game.cancel();reset();dock()}else if(game)pause()
}
async function start(practice,quest=selected,extra=null){
 if(loading||!practice&&!canEnter(current(),quest))return;
 loading=true;
 if(!practice)selected=quest;
 const old=dialog;
 const next=new Fight(h,v,practice,sound,quest);
 if(extra)configure(next,extra.kind,extra.opponent,levels[h],learned());
 modal('loading','<h2>Đang lên đường…</h2><p>'+(extra?extra.opponent.name:practice?'Sân tập':quests[quest].name)+'</p>',true);
 const contracts=[...(next.lab?fullBook():collected())].filter(id=>id>=30&&id<=33).map(id=>id-30);
 try{await Promise.all([prepare(v,h,practice,practice?null:quests[quest]),prepareBeasts(contracts),extra?prepareMatch(next):null])}
 catch(e){free();dialog='';$('modal').hidden=true;toast('Không tải được sân đấu. Hãy thử lại.');if(extra)showArena(extra.kind,extra.opponent);else if(old==='pause')pause();else if(old==='end')screen('choose');loading=false;return}
 if(!extra)save();
 free();game=next;
 if(game.lab){game.reference=labArt;reading=labArt}
 screen('play');loading=false;
 const a=heroes[h],l=villages[v];
 $('bar').classList.toggle('leaf',!v);$('play').classList.remove('forming');$('bar').panel=null;
 game.touch=true;
 if(!game.match){
 game.books=collected();game.known=learned();
 game.onSupply=save;
 game.onPickup=i=>{
  if(current().bag[i]>=99){game.pickup=null;return}
  current().bag[i]++;save()
 };
 game.onLearn=i=>{game.reference=i;game.retryLesson=null;profiles[h]=Array.from(game.known);save()};
 }
 $('status').innerHTML=`<span class="portrait p${h}"></span><div><b>${a.name} · ${l.name}</b><div class="meter"><div id="hp"></div><span id="hpText"></span></div><div class="meter"><div id="mp"></div><span id="mpText"></span></div></div>`;
 game.onRelease=(i,m)=>{
  if(game.match){
   game.match.used=(game.match.used||0)+1;
   if(game.lab)game.reference=labArt=i;
   return
  }
  if(!game.practice||m.lesson||practiceLog[h].includes(i))return;
  practiceLog[h].push(i);save();

 };
 refreshDeck();paint(game,0,light);hud();
 if(document.hidden)pause()
}
function refreshDeck(){
 $('play').classList.toggle('other',!!v);
 mountTouch(game);
 if(!v)bindCombatPad($('bar').querySelector('.inkPad'),game,{
   live,enableAudio,touches,refresh:()=>dock(),
   stopSteering(){
    stick=null;$('joy').classList.remove('steering');$('joy').firstElementChild.style.transform='';
    touches.clear()
   }
  });
 measureArena();followPlayer(game,0)
}
function label(id,value){
 const node=$(id);
 if(node.textContent!==value)node.textContent=value;
}
function hud(){
 const hp=Math.ceil(game.p.hp),mp=Math.floor(game.p.mp);
 const life=Math.round(1000*hp/game.hero.hp)/10+'%',chakra=Math.round(1000*mp/game.hero.mp)/10+'%';
 if($('hp').style.width!==life)$('hp').style.width=life;
 if($('mp').style.width!==chakra)$('mp').style.width=chakra;
 label('hpText','HP  '+hp+' / '+game.hero.hp);
 label('mpText',game.lab?'Chakra  ∞':'Chakra  '+mp+' / '+game.hero.mp);
 label('goal',game.match?(game.lab?'Thử · '+game.damage+' sát thương':game.match.mode==='tower'?'Tầng '+(game.match.rank+1)+' / '+tower.length:'Solo 1–1'):game.practice?'Sân tập  ·  '+game.damage+' sát thương':'Màn '+(game.quest+1)+' · '+(game.crossing?'Đang đi…':game.boss?'Boss · '+game.route.boss:game.cleared?'Đường đã thông':'Còn '+game.enemies.length+' quái'));
 label('notice',game.msgTime?game.msg:game.seals?'Tam liên · '+game.seals+' / 3  ·  '+Math.ceil(game.sealTime)+'s':'');
 updateTouch(game)
}
function act(id){
 if(loading||mustRotate()||scene)return;
 if(!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches&&['choose','startFire','practice','study','drawTraining'].includes(id))fullscreen(true);
 enableAudio();if(id!=='audio')sound();
 if(id==='back')back();
 else if(id.startsWith('mode-'))showArena(id.slice(5),dialog==='dojo'&&id!=='mode-tower'?foe:null)
 else if(id==='duel-menu'&&game?.match)showArena(game.match.mode,game.match.foe)
 else if(id.startsWith('pick-')&&dialog==='dojo')showArena(mode,entries(mode).find(o=>o.id===id.slice(5)))
 else if(id==='duel-start'&&dialog==='dojo')duel(mode,foe)
 else if(id==='duel-next'&&dialog==='dojo')showArena('tower')
 else if(id==='duel-again'&&game?.match)duel(game.match.mode,game.match.foe)
 else if(id==='duel-up'&&game?.match?.mode==='tower'&&game.result==='won')duel('tower',tower[game.match.rank+1])
 else if(game?.lab&&id.startsWith('lab-')){
  if(id==='lab-fall'&&live()){showFall(true);return}
  if(id==='lab-slow'||id==='lab-passive'){
   if(id==='lab-slow')game.match.slow=!game.match.slow;else still(game);
   $('labBar').innerHTML=labBar(game)
  }else{
   if(id!=='lab-replay')labArt=reading;
   free();dialog=parent='';$('modal').hidden=true;reset();
   rehearse(game,labArt,id!=='lab-draw');dock()
  }
 }
 else if(id==='profiles')modal('profiles',close+roster(h,profiles))
 else if(id==='demo'){
  modal('demo',sampleMarkup(reading));sample=new Sample(h,reading,sound,light)
 }
 else if(id==='startFire')lesson(4)
 else if(id.startsWith('lesson'))lesson(+id.slice(6))
 else if(id==='leafbook'){v=0;parent='';library()}
 else if(id.startsWith('page')){
  if(dialog==='end'){free();screen('choose')}
  if(dialog==='bag')parent='bag';
  library(+id.slice(4))
 }
 else if(id==='train'||id==='drawTraining'){
  fromIntro=id==='drawTraining';
  modal('training',traceStudio(close));training=new InkPractice(h,sound)
 }
 else if(id==='inkBook'){training=null;fromIntro=false;v=0;library(reading)}
 else if(id==='toBook')back()
 else if(id==='study')study()
 else if(id==='stopseal'){reset();game.cancel();dock()}
 else if(id==='intro'||id==='choose'){free();screen(id)}
 else if(id==='missions')missions()
 else if(id==='yard')modal('yard',close+'<h2>Sân tập</h2><p>Thử đủ 34 thuật và chọn đối thủ bất kỳ, kể cả boss chưa gặp.</p><div class="actions">'+btn('mode-lab','Thử nghiệm','target',true)+btn('mode-solo','Solo 1–1','sword')+btn('practice','Tập tự do','target')+btn('startFire','Thử Hào hỏa cầu','fire')+btn('drawTraining','Luyện 12 ấn','ink')+'</div>')
 else if(id.startsWith('inspect'))missions(+id.slice(7))
 else if(id.startsWith('launch'))start(false,+id.slice(6))
 else if(id==='retry')start(false,game.quest)
 else if(id==='practice')start(true)
 else if(id==='bag'||id==='items'||id==='volumes')inventory(id==='volumes')
 else if(id.startsWith('take')&&dialog==='bag'){
  if(consume(game,current().bag,+id.slice(4))){save();back();hud()}
 }
 else if(id==='advance'&&live()&&depart(game)){reset();dock()}
 else if(id==='controls'&&live()){
  modal('controls',controlsPanel());
  $('play').classList.add('tuning');
  bindControls($('modal'),$('play'),!!game.v)
 }
 else if(id==='pause')pause();
 else if(id==='effects'){light=!light;save();pause()}
 else if(id==='help'||id==='scroll'){
  if(game?.ritual){game.cancel();dock()}
  parent=dialog==='pause'?'pause':'';
  if(page==='intro'&&id==='scroll')v=0;
  if(game||id==='scroll')library();else help()
 }
 else if(id==='audio'){muted=!muted;enableAudio();sound();tools();save();if(dialog==='pause')pause()}
 else if(id==='full')fullscreen()
 else if(/^h[012]$/.test(id)){
  h=+id[1];reading=0;save();back();choices()
 }
}
document.addEventListener('click',e=>{
 if(mustRotate())return;
 const id=e.target.closest('[data-act]')?.dataset.act;
 if(id)act(id);else if(e.target===$('modal')&&!loading)back()
});
for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,()=>{
 tools();if(dialog==='pause')pause();adjustLayout()
});
function adjustLayout(){
 const turning=mustRotate();
 if(turning!==waitingForTurn){
  reset();
  waitingForTurn=turning;
  if(turning){
   $('rotateLine').textContent=game&&!game.result?'Trận đấu đang tạm dừng.':'Đặt máy nằm ngang để vào game.';
  }else if(game&&!dialog&&!loading){
   // Returning to a running match is deliberate, even with a single seal left.
   pause()
  }
 }
 if(turning)return;
 if(!game){tools();return}
 measureArena();
 followPlayer(game,0)
}
portrait.addEventListener('change',adjustLayout);
addEventListener('resize',adjustLayout);
addEventListener('orientationchange',()=>{if(game)reset()});
if('ResizeObserver' in window)new ResizeObserver(()=>{measureArena();if(game)followPlayer(game,0)}).observe($('arenaFrame'));

const visible=()=>game&&!dialog&&!loading&&!waitingForTurn&&!mustRotate()&&!document.hidden;
const live=()=>visible()&&!scene&&!game.result;
// Leaf Village uses the single drawing pad. Other villages use dedicated buttons.
$('bar').addEventListener('pointerdown',e=>{
 const b=e.target.closest('[data-skill]');
 if(!b||!live()||b.disabled||e.button!==0)return;
 e.preventDefault();
 if(b.hasPointerCapture?.(e.pointerId)===false)b.setPointerCapture(e.pointerId);
 pressCombat(b,e.pointerId)
});
function pressCombat(b,id){
 enableAudio();
 b.classList.add('touchDown');heldButtons.set(id,b);
 if(game.ritual)return;
 const i=+b.dataset.skill;
 game.input.press.add(i);touches.set(id,i)
}
$('bar').addEventListener('click',e=>{
 if(!live()||e.detail!==0)return;
 const b=e.target.closest('[data-skill]');
 if(!b||b.disabled)return;
 if(!game.ritual)game.input.press.add(+b.dataset.skill)
});
function steer(e){
 if(!stick||stick.id!==e.pointerId)return;
 const axis=steerAxis(e.clientX-stick.cx,e.clientY-stick.cy,stick.r);
 stick.x=axis.x;stick.y=axis.y;
 $('joy').firstElementChild.style.transform='translate3d('+stick.x*stick.r+'px,'+stick.y*stick.r+'px,0)'
}
$('joy').onpointerdown=e=>{
 if(!live()||stick||game.ritual)return;
 e.preventDefault();enableAudio();
 const b=$('joy').getBoundingClientRect();
 stick={id:e.pointerId,cx:b.left+b.width/2,cy:b.top+b.height/2,r:b.width*.35};
 $('joy').classList.add('steering');$('joy').setPointerCapture(e.pointerId);steer(e)
};
addEventListener('pointermove',steer);
for(const event of ['pointerup','pointercancel','lostpointercapture'])addEventListener(event,e=>{
 touches.delete(e.pointerId);
 heldButtons.get(e.pointerId)?.classList.remove('touchDown');heldButtons.delete(e.pointerId);
 if(stick?.id===e.pointerId){stick=null;$('joy').firstElementChild.style.transform='';$('joy').classList.remove('steering')}
});
$('play').addEventListener('contextmenu',e=>e.preventDefault());
function suspend(){
 if(game&&!dialog&&!loading&&!game.result)pause();else reset()
}
addEventListener('blur',suspend);
addEventListener('pagehide',suspend);
addEventListener('pageshow',wake);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)suspend();else wake()
});
function controls(){
 const inp=game.input;
 inp.x=stick?.x||0;inp.y=stick?.y||0;
 inp.held.clear();for(const n of touches.values())inp.held.add(n)
}
// At most one scheduled frame. Idle menus and the background need no game loop.
let prev=null,lag=0,update=0,scheduled=false,nextPaint=0;
function wake(){
 if(!scheduled&&!document.hidden){scheduled=true;requestAnimationFrame(loop)}
}
function loop(t){
 scheduled=false;
 const lesson=dialog==='training'&&!mustRotate();
 const demo=dialog==='demo'&&sample&&!sample.finished&&!mustRotate();
 if(document.hidden||(!demo&&!lesson&&!visible())){prev=null;return}
 wake();
 // Full effects follow display refresh. The light preset conserves battery.
 if(light&&prev!==null&&t+1<nextPaint)return;
 const dt=prev===null?0:Math.min(.1,(t-prev)/1000);
 nextPaint=!light||prev===null||t-nextPaint>16.67?t+1000/60:nextPaint+1000/60;
 prev=t;
 if(lesson)training?.update(dt);
 if(demo)sample.update(dt);
 if(scene&&visible()){playFall(dt);return}
 if(live()){
  controls();lag+=dt*(game.match?.slow?.5:1);
  while(lag>=1/60){game.step(1/60);lag-=1/60}
  if(game.p.knock&&game.p.knock!==game.lastKnock)clearInk();
  game.lastKnock=game.p.knock;
  followPlayer(game,dt);paint(game,lag,light);
  if(t-update>65||game.result){hud();update=t}
  else if(game.ritual?.timed&&$('marker')&&!game.ritual.done)$('marker').style.left=game.ritual.marker*100+'%'
  if(game.result)finish()
 }
}
for(let i=0;i<12;i++){
 let b=document.createElement('b');b.style.cssText='left:'+Math.random()*134+'%;animation-duration:'+(7+Math.random()*9)+'s;animation-delay:-'+Math.random()*16+'s;opacity:'+(Math.random()*.55+.4);$('petals').append(b)
}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
screen('intro');adjustLayout();
