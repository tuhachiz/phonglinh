// Permanent art ids are shared with the academy. Clear a quest once to
// collect its books. Replaying a cleared route only awards supplies.
import {mobBank} from './motion.js';
export const starter=[0,1,4,13];
export const quests=[
 {name:'Dấu chân ven làng',rank:'D',road:0,arena:4,groups:[[2,2]],boss:'Nanh Sắt',bank:'boss0',skin:2,hp:135,pattern:[0,3],
 books:[31,2,3,14],brief:'Dẹp đàn lợn rừng đang chặn xe lương. Rời vòng đỏ trước khi Nanh Sắt giậm đất.'},
 {name:'Mai phục rừng trúc',rank:'D',road:0,arena:0,groups:[[2,1,2]],boss:'Quạ Đen',bank:'boss1',skin:1,hp:205,pattern:[1,3,1,2],
 books:[30,5,7,8],brief:'Mở đường cho người đưa tin. Chạy ngang luồng ngắm để né phi tiêu của Quạ Đen.'},
 {name:'Suối đá mù sương',rank:'C',road:0,arena:3,groups:[[3,3],[1,3]],boss:'Bạch Nha',bank:'boss2',skin:3,hp:270,pattern:[3,0,2],
 books:[32,9,28,20],brief:'Lần theo vết vuốt đến bờ suối. Né sang bên khi Bạch Nha vồ tới.'},
 {name:'Trống trận đèo Đỏ',rank:'C',road:1,arena:4,groups:[[0,2],[1,0,2]],boss:'Quỷ Chùy',bank:'boss3',skin:0,hp:350,pattern:[0,0,3,2],
 books:[33,10,19,17],brief:'Phá vòng vây ở đèo Đỏ. Giữ khoảng cách khi Quỷ Chùy vung gậy hai lần liên tiếp.'},
 {name:'Cầu treo lá phong',rank:'B',road:1,arena:1,groups:[[1,1,2],[0,1,3]],boss:'Hỏa Ô',bank:'boss4',skin:1,hp:425,pattern:[2,1,3,1],
 books:[23,6,15,16],brief:'Đoạt lại mật thư trên cầu treo. Canh khoảng trống giữa các luồng phi tiêu.'},
 {name:'Móng vuốt trong đêm',rank:'B',road:2,arena:3,groups:[[3,1,3],[3,3,0]],boss:'Sói Nguyệt',bank:'boss5',skin:3,hp:510,pattern:[3,3,1,0],
 books:[11,18,24,29],brief:'Băng qua rừng đêm, cứu đội tuần tra. Sói Nguyệt liên tiếp đánh vào vị trí bạn vừa đứng.'},
 {name:'Lò lửa lưng núi',rank:'A',road:1,arena:1,groups:[[0,1,2,0],[1,0,3,1]],boss:'Xích Giáp',bank:'boss6',skin:0,hp:640,pattern:[3,2,0,2],
 books:[12,25,26,22],brief:'Đập tan lớp phòng thủ của sơn trại. Mang theo thuốc và phi tiêu nổ để hạ Xích Giáp.'},
 {name:'Đền trăng khuyết',rank:'S',road:2,arena:2,groups:[[0,1,3,1],[3,1,0,3]],boss:'Hồ Diện',bank:'rival2',guards:true,skin:null,hp:800,pattern:[3,1,2,3,0,2],
 books:[27,21],brief:'Đuổi theo kẻ cướp cấm thư. Vượt qua đội hộ vệ, hạ Hồ Diện và mang hai cuốn cuối về làng.'}
];
export const supplies=[
 ['Bình máu','Hồi 55 HP','heart','#f4675e'],
 ['Bình chakra','Hồi 50 chakra','water','#49c8ff'],
 ['Phi tiêu nổ','Ném vào quái gần nhất, gây 90 sát thương diện rộng','star','#ffba52'],
 ['Bom khói','Tránh sát thương trong 3 giây và dập lửa','dash','#c9a3ff']
];
export const fresh=()=>({cleared:0,bag:[3,2,3,1]});
export function loadRoad(row){
 const profile=fresh();
 if(Number.isInteger(row?.cleared))profile.cleared=Math.min(quests.length,Math.max(0,row.cleared));
 if(Array.isArray(row?.bag))profile.bag=profile.bag.map((n,i)=>Number.isInteger(row.bag[i])?Math.max(0,Math.min(99,row.bag[i])):n);
 return profile
}
export const bookQuest=id=>quests.findIndex(q=>q.books.includes(id));
export const booksFor=(profile,known=[])=>new Set([...starter,...known,...quests.slice(0,profile.cleared).flatMap(q=>q.books)]);
export const canEnter=(profile,i)=>Number.isInteger(i)&&i>=0&&i<quests.length&&i<=profile.cleared;

export function complete(profile,g){
 if(g.result!=='won'||g.reward||!canEnter(profile,g.quest)||g.leg!==g.route.groups.length)return null;
 const first=g.quest===profile.cleared;
 if(first)profile.cleared++;
 const gain=[1,1,1,first?1:0].map((n,i)=>Math.min(n,99-profile.bag[i]));
 gain.forEach((n,i)=>profile.bag[i]+=n);
 return g.reward={first,books:first?g.route.books:[],gain}
}
export function cannotUse(g,bag,i){
 if(!bag[i])return 'Đã hết';
 if(!g?.route||g.result)return 'Dùng trong nhiệm vụ';
 if(g.crossing)return 'Đang đi đường';
 if(i===0&&g.p.hp>=g.hero.hp)return 'Đầy máu';
 if(i===1&&g.p.mp>=g.hero.mp)return 'Đầy chakra';
 if(i===2){
  if(!g.nearest())return 'Chưa có mục tiêu';
  if(g.p.knock)return 'Chờ đứng dậy';
  if(g.p.motion?.bag)return 'Đang rút phi tiêu';
  if(g.p.perform||g.p.rush||g.ritual)return 'Đang thi triển'
 }
 if(i===3&&g.p.inv>.5)return 'Đang được bảo vệ';
 return ''
}
export function consume(g,bag,i){
 if(!supplies[i]||cannotUse(g,bag,i))return false;
 const p=g.p,c=supplies[i][3];
 if(i===0)g.heal(55);
 if(i===1){
  const amount=Math.min(50,g.hero.mp-p.mp);
  p.mp+=amount;g.label(p,'+'+Math.ceil(amount)+' chakra',c)
 }
 if(i===2){
  // Spend the item only when the star actually leaves the hand.
  g.drawStar(p,g.nearest(),bag);
  g.say(supplies[i][0],.75);return true
 }
 if(i===3){p.inv=3;p.fire=0;g.effect('smoke',p,c,125,.66)}
 g.effect('ring',p,c,82,.48);g.sound('gather')
 bag[i]--;g.say(supplies[i][0]+' · Còn '+bag[i],1.15);return true
}

// A quest is a path with a finite roster at each location. Clearing an area
// unlocks the eastern exit. Waiting there never starts the next fight.
export const guardBank=(q,skin)=>q.guards&&skin<2?mobBank(null,skin):mobBank(skin);
export function enter(g,quest,leg=0){
 const q=quests[quest];
 g.quest=quest;g.route=q;g.leg=leg;g.cleared=false;g.crossing=null;
 g.boss=leg===q.groups.length;
 g.scroll=0;g.seals=0;g.sealTime=0;
 g.enemies=[];g.falls=[];g.shots=[];g.timers=[];g.fx=[];g.zones=[];g.squad=[];
 g.clone=g.tether=g.rampart=g.spirit=g.ritual=null;
 Object.assign(g.p,{x:265,y:399,face:1,fromX:265,fromY:399,fromHeight:0,travel:0,lastTravel:0,moving:false,knock:null,bracedUntil:0,impact:null,chain:0,combo:0,buffered:0,inv:leg ? .65 : 0,cast:0,motion:null,swoop:null,perform:null,height:0,rush:null,rotation:0});
 const roster=g.boss?[q.skin]:q.groups[leg];
 roster.forEach((skin,k)=>{
  const type=g.boss?2:skin===1?1:0;
  const hp=g.boss?q.hp:[84,44,48,58][skin]+9*quest+6*leg;
  g.enemies.push({type,hp,max:hp,x:g.boss?860:[713,985,876,1100][k],y:g.boss?390:[400,330,510,475][k],cd:1.15+k*.26,face:-1,stun:0,slow:0,burn:0,turn:0,flash:0,wind:0,phase:k*3,skin:!g.boss&&q.guards&&skin<2?null:skin,bank:g.boss?q.bank:guardBank(q,skin)})
 });
 g.say(g.boss?'Thủ lĩnh · '+q.boss:leg?'Đường vào hang ổ':'Màn '+(quest+1)+' · '+q.name,1.65)
}
export function depart(g){
 if(!g.route||g.boss||!g.cleared||g.crossing||g.result||g.p.knock)return false;
 g.crossing={t:0,from:g.p.x,y:g.p.y};g.msgTime=0;
 g.p.motion=null;g.p.face=1;g.p.moving=true;
 g.input.held.clear();g.input.press.clear();g.sound('dash');return true
}
export function travel(g,dt){
 const trip=g.crossing;
 trip.t=Math.min(1,trip.t+dt/1.14);g.elapsed+=dt;
 const u=trip.t*trip.t*(3-2*trip.t);
 g.p.prevX=g.p.x;g.p.prevY=g.p.y;
 g.p.x=trip.from+(1192-trip.from)*u;g.p.y=trip.y+(395-trip.y)*u;
 g.scroll=u;
 g.fx=g.fx.filter(f=>(f.life-=dt)>0);
 if(trip.t>=1)enter(g,g.quest,g.leg+1)
}
export function checkExit(g){
 if(!g.cleared){
  g.shots=[];g.timers=[];g.zones=[];g.ritual=null;g.p.perform=null;g.p.swoop=null;g.p.height=0;g.p.rush=null;
  g.cleared=true;g.msgTime=0;
  if(g.boss){g.result='won';return}
  const item=(g.quest+g.leg)%4;
  g.pickup=item;g.onPickup?.(item);
  g.effect('pickup',g.p,supplies[item][3],45,1.25,{item});g.sound('perfect')
 }
 if(g.p.x>=1050&&g.input.x>.2)depart(g)
}
