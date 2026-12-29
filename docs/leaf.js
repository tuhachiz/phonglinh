// Local key layout. The ranks in this course are gameplay difficulties.
import {sealTime} from './strokes.js';
import {HandFlow} from './hands.js';
export const signs='QWERASDFZXCV';
export const animals=['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
export const meaning=k=>k==='J'?'Chéo':animals[signs.indexOf(k)];
const fire='#ff7236',wind='#20dfac',earth='#e9a242',water='#47caff',dark='#c18cff',sage='#7be584';
const course=(name,jp,type,icon,color,seq,cost,cd,level,desc,note,link,requires=[])=>({
 name,jp,type,icon,color,seq,cost,cd,level,desc,note,link:'https://narutowiki.org/jutsu/'+link,requires,
 limit:[0,6,5.5,5,4.6,4.2][level]
});
export const arts=[
 course('Phân thân','Bunshin no Jutsu','Học viện','clone',wind,'FSE',10,4,1,
 'Tạo một ảo ảnh trong 5 giây để đánh lạc hướng địch. Ảo ảnh không gây sát thương.','Phân thân thường không có cơ thể vật chất.','clone-technique'),
 course('Thế thân','Kawarimi no Jutsu','Học viện','dash',wind,'EVWCS',14,6,1,
 'Trong 4 giây, đòn trúng đầu tiên sẽ đánh vào khúc gỗ. Bạn thoát ra phía sau kẻ địch.','Canh lúc địch chuẩn bị đánh. Thời gian chờ là quy ước trong game.','body-replacement-technique'),
 course('Ảnh phân thân','Kage Bunshin no Jutsu','Phân thân','clone','#ffca56','FF',28,12,3,
 'Tạo một bản thể chiến đấu, tự ném phi tiêu và thu hút địch trong 9 giây.','Vẽ ấn Mùi hai lần để chuyển sang ấn chéo đặc biệt khi thi triển. Đây là quy ước của game.','shadow-clone-technique',[0]),
 course('Ảnh mô phỏng','Kagemane no Jutsu','Bí thuật Nara','spiral',dark,'Q',22,9,2,
 'Nối bóng với địch gần nhất trong 4 giây. Địch bị khóa đòn và di chuyển theo bước chân bạn.','Bí thuật của tộc Nara. Canh nhịp chakra để bắt bóng.','shadow-imitation-technique'),
 course('Hào hỏa cầu','Katon · Gōkakyū no Jutsu','Hỏa độn','fire',fire,'SFZVDE',21,4,2,
 'Thổi quả cầu lửa lớn về phía mục tiêu, phát nổ và gây bỏng trong vùng va chạm.','Dùng chuỗi sáu ấn phổ biến. Thuật gắn với truyền thống tộc Uchiha.','fire-release-great-fireball-technique'),
 course('Phượng tiên hỏa','Katon · Hōsenka no Jutsu','Hỏa độn','wing',fire,'QECWRE',26,6,3,
 'Bắn sáu đốm lửa tỏa hình quạt. Đứng gần để nhiều đốm cùng trúng một mục tiêu.','Những đốm lửa nhỏ tách hướng, khác với một quả cầu lửa lớn.','fire-release-phoenix-sage-fire-technique'),
 course('Hỏa long viêm đạn','Katon · Karyū Endan','Hỏa độn','meteor',fire,'FDSAQWE',48,14,4,
 'Phun luồng lửa liên tiếp theo ba hướng. Mỗi đợt thiêu đốt những kẻ lọt vào luồng lửa.','Bài nâng cao sau hai thuật Hỏa độn.','fire-release-fire-dragon-flame-bullet',[4,5]),
 course('Đại đột phá','Fūton · Daitoppa','Phong độn','wind',wind,'EWCRS',19,5,2,
 'Thổi một cơn gió mạnh về phía trước, đẩy lùi nhiều đối thủ để lấy khoảng cách.','Chọn hướng theo mục tiêu gần nhất khi kết ấn xong.','wind-release-great-breakthrough'),
 course('Thủy trận bích','Suiton · Suijinheki','Thủy độn','water',water,'ESQSE',26,10,3,
 'Dựng màn nước trong 6 giây, chặn 60 sát thương và đẩy đối thủ đang áp sát ra xa.','Hàng rào nước được mô phỏng bằng điểm chắn.','water-release-water-formation-wall'),
 course('Thổ long đạn','Doton · Doryūdan','Thổ độn','earth',earth,'FDA',25,7,3,
 'Dựng đầu rồng bằng đất, phóng năm viên đạn bùn vào mục tiêu. Đạn làm chậm kẻ địch.','Thuật xuất hiện trong anime. Trong game, đất dưới chân được dùng trực tiếp.','earth-release-earth-dragon-bullet'),
 course('Thiên điểu','Chidori','Lôi độn','bolt','#c196ff','ZAQXWSCEZ',46,13,4,
 'Tụ sét vào bàn tay rồi lao thẳng, đâm xuyên những kẻ địch trên đường đi.','Bài này dùng chuỗi chín ấn. Trong truyện cần Sharingan để tránh phản đòn. Trong game, cả ba nhẫn giả luyện thuật.','chidori'),
 course('Loa toàn hoàn','Rasengan','Biến đổi hình thái','spiral','#65eaff','QWERFVCXZA',50,13,5,
 'Nén chakra xoay trong lòng bàn tay, áp sát rồi đánh bật mục tiêu bằng một cú xoáy.','Không có thủ ấn. Vẽ các nét theo vòng để mô phỏng xoay chakra.','rasengan'),
 course('Đại thụ lâm','Mokuton · Daijurin no Jutsu','Mộc độn · Thổ + Thủy','spike',sage,'EDES',57,17,5,
 'Từ cánh tay, các nhánh gỗ cùng vươn tới tối đa bốn đối thủ, gây sát thương và trói chân.','Mộc độn là huyết kế giới hạn. Game mở bài sau hai bài Thổ và Thủy. Chốt nhịp để hợp nhất hai nguyên tố.','wood-release-great-forest-technique',[8,9]),
 // Entries are append-only so that learned indexes in existing saves never change.
 course('Thuấn thân','Shunshin no Jutsu','Di chuyển','dash',wind,'E',12,4,1,
 'Lướt nhanh qua vị trí đối thủ gần nhất, tối đa 380 bước. Né đòn trong lúc lướt.','Dùng ấn Dần. Hãy đổi vị trí ngay trước khi địch vung tay.','body-flicker-technique'),
 course('Chưởng tiên thuật','Shōsen Jutsu','Y thuật','heal','#6bf9bd','WE',25,14,2,
 'Dập lửa và hồi tổng cộng 45 máu trong 3 giây.','Ấn Sửu biến thể được rút gọn thành Sửu. Hãy chữa trị trước khi địch áp sát.','mystical-palm-technique'),
 course('Thổ lưu bích','Doton · Doryūheki','Thổ độn','shield',earth,'FADE',24,10,3,
 'Dựng tường đất trong 5 giây để cản phi tiêu và chặn đường tiến của địch.','Tường mọc giữa bạn và mục tiêu. Địch có thể vòng qua hai mép.','earth-release-earth-style-wall',[9]),
 course('Thủy long đạn','Suiton · Suiryūdan no Jutsu','Thủy độn','wave',water,'WZEXWSEAR',45,12,4,
 'Rồng nước đuổi theo đối thủ, vỡ thành sóng lớn làm chậm cả nhóm.','Có nhiều cách kết ấn trong tư liệu. Đây là chuỗi rút gọn để vẽ trên điện thoại.','water-release-water-dragon-bullet-technique',[8]),
 course('Hôi tích thiêu','Katon · Haisekishō','Hỏa độn','fire',fire,'SQSE',31,8,3,
 'Phun mây tro nóng quanh vị trí địch. Sau 0,9 giây, tro bùng nổ và gây bỏng.','Khóa chân bằng Ảnh mô phỏng trước khi châm lửa để giữ mục tiêu trong tầm nổ.','fire-release-ash-pile-burning',[4]),
 course('Thiên điểu thiên bản','Chidori Senbon','Lôi độn','bolt','#90caff','ZSSVE',32,7,4,
 'Phóng một quạt kim sét xuyên mục tiêu và đánh tan phi tiêu trên đường bay.','Biến thể tầm xa của Thiên điểu. Đứng gần để nhiều mũi kim cùng trúng.','chidori-senbon',[10]),
 course('Phi tiêu ảnh phân thân','Shuriken Kage Bunshin no Jutsu','Nhẫn cụ','star','#ffd675','WCAQCVSE',36,9,4,
 'Nhân một phi tiêu thành ba loạt, mỗi loạt năm chiếc phủ rộng phía trước.','Mở màn từ xa để cả ba loạt bay qua đội hình địch.','shuriken-shadow-clone-technique',[2]),
 course('Ảnh phùng','Kage Nui no Jutsu','Bí thuật Nara','spike',dark,'QX',28,9,3,
 'Tách bóng thành các mũi nhọn, ghim tối đa ba mục tiêu trong 2,4 giây.','Tý rồi Dậu. Sau ấn Tý, vẽ tiếp để phân nhánh từ Ảnh mô phỏng.','shadow-sewing-technique',[3]),
 course('Loa toàn thủ lý kiếm','Fūton · Rasenshuriken','Phong độn','storm','#77ffe6','RQWERFVCXZA',72,20,5,
 'Hai phân thân phụ tụ chakra. Ném đĩa gió xoáy, hút đối thủ vào tâm rồi bùng nổ.','Kết hợp biến đổi hình thái với thuộc tính gió. Vẽ theo vòng tích tụ, sau đó chạm để ném.','wind-release-rasenshuriken',[2,7,11]),
 course('Bát quái hồi thiên','Hakkeshō Kaiten','Nhu quyền Hyūga','spiral','#8bddff','CZXD',33,11,4,
 'Xoay người tạo vòm chakra trong 1,5 giây. Hất lùi kẻ áp sát và phản phi tiêu.','Nhu quyền dùng chakra từ các huyệt. Các nét vẽ mô tả nhịp xoay của cơ thể.','eight-trigrams-palms-revolving-heaven'),
 course('Anh hoa xung','Ōkashō','Thể thuật','crack','#ff97b6','AVF',28,7,3,
 'Bật tới mục tiêu rồi dồn chakra vào nắm tay, đấm vỡ mặt đất và hất văng địch.','Đòn thể thuật tăng cường bằng chakra. Vẽ nét cuối hướng xuống để hạ quyền.','cherry-blossom-impact',[14]),
 course('Trùng ngọc','Hijutsu · Mushidama','Bí thuật Aburame','wing','#bbd754','XSWZF',24,12,3,
 'Bầy côn trùng bám theo mục tiêu, hút năng lượng sáu lần và hoàn tối đa 30 chakra.','Ký hoại trùng hấp thụ chakra. Lượng chakra nhận lại là quy ước trong game.','secret-technique-insect-sphere'),
 course('Thiên điểu lưu','Chidori Nagashi','Lôi độn','chain','#b9a3ff','ZFDSE',37,11,4,
 'Phóng điện quanh người, làm choáng đối thủ ở gần và xóa các phi tiêu trong vùng điện.','Khác với đòn lao của Thiên điểu, bạn đứng tại chỗ để giải vây.','chidori-current',[10]),
 course('Đa trọng ảnh phân thân','Tajū Kage Bunshin no Jutsu','Cấm thuật','clone','#ffd06d','FFF',64,20,5,
 'Triệu hồi bốn bản thể trong 7 giây. Mỗi bản thể tự tìm địch và ném phi tiêu.','Bản thể mới thay thế phân thân cũ. Ba nét Mùi gợi nhịp khóa ấn chéo.','multiple-shadow-clone-technique',[2]),
 course('Phi Lôi Thần','Hiraishin no Jutsu','Không gian','dash','#ffe07c','CERSZXE',47,13,5,
 'Phóng kunai có thuật thức. Khi dấu ấn hiện lên, dịch chuyển đến đó và chém ngang.','Cần một điểm đã đánh dấu. Game ghép ném kunai và dịch chuyển thành một lượt.','flying-thunder-god-technique',[13,19]),
 course('Mộc Diệp toàn phong','Konoha Senpū','Thể thuật','wind','#acfa8e','DZE',15,4,2,
 'Áp sát, tung cú đá cao rồi quét chân làm choáng đối thủ.','Các nét mô phỏng nhịp lấy đà, bật lên và xoay đá. Dùng để thu hẹp khoảng cách.','leaf-whirlwind'),
 course('Ma huyễn thụ phược sát','Magen · Jubaku Satsu','Ảo thuật','spiral','#f2a4ff','CSZWE',39,13,4,
 'Ẩn mình trong cánh hoa, khiến mục tiêu mắc kẹt trong ảo ảnh thân cây. Xuất hiện phía sau để đánh úp.','Ảo giác khống chế một đối thủ. Cây trong ảo ảnh không thuộc Mộc độn.','demonic-illusion-tree-binding-death',[0]),
 course('Triệu hồi Cóc','Kuchiyose · Gama','Thông linh thuật','frog','#98ed86','VCXZFE',38,17,3,
 'Cóc Đá nhảy vào giữa đàn quái, giậm đất ba lần. Mỗi lần gây 34 sát thương và làm choáng trong vùng.','Vẽ năm ấn khế ước rồi thêm ấn Dần để chọn Cóc. Mỗi lần chỉ có một linh thú đồng hành.','summoning-technique',[13]),
 course('Triệu hồi Nhẫn khuyển','Kuchiyose · Ninken','Thông linh thuật','paw','#8fe5ff','VCXZF',29,14,2,
 'Nhẫn khuyển đuổi theo quái gần nhất, cắn và giữ chân tối đa bốn lần trong 7 giây.','Chạm ngay sau ấn Mùi để gọi nhẫn khuyển. Vẽ tiếp một nét để gọi loài khác đã học.','summoning-technique',[0]),
 course('Triệu hồi Sên','Kuchiyose · Namekuji','Thông linh thuật','heal','#8bf6d6','VCXZFW',42,22,4,
 'Sên Ngọc đi theo bạn. Tạo lá chắn 36 điểm và hồi 12 HP mỗi nhịp, tối đa 5 nhịp.','Thêm ấn Sửu để gọi linh thú hỗ trợ. Sên thay thế linh thú đang có mặt.','summoning-technique',[14]),
 course('Triệu hồi Rắn','Kuchiyose · Hebi','Thông linh thuật','snake','#e2beff','VCXZFS',48,20,4,
 'Bạch Xà lao tới và siết chặt mục tiêu. Ba lần tấn công gây 41 sát thương mỗi lần kèm hiệu ứng làm chậm.','Thêm ấn Tỵ để gọi Bạch Xà. Boss thoát khống chế nhanh hơn quái thường.','summoning-technique',[3])
];
// Every book entry is reachable, in the order of its school rather than its save id.
export const chapters=[
 ['Học viện',[0,1,13,14]],['Phân thân và nhẫn cụ',[2,19,26]],
 ['Hỏa độn',[4,5,17,6]],['Thủy, Thổ và Mộc',[8,16,9,15,12]],
 ['Phong và hình thái',[7,11,21]],['Lôi độn',[10,18,25]],
 ['Bí thuật và ảo thuật',[3,20,24,29]],['Thể thuật và không gian',[28,23,22,27]],
 ['Thông linh thuật',[31,30,32,33]]
];
const documented=new Set([0,1,3,4,5,6,7,8,9,10,12,13,17,19,20,29]);
const moves=new Set([11,21,22,23,28]);
for(const [i,art] of arts.entries()){
 art.input=i>=30?'Khế ước trong game':documented.has(i)?'Chuỗi ấn tham khảo':moves.has(i)?'Nhịp chakra trong game':'Chuỗi vẽ trong game';
}
export const masters=new Map([
 [10,'https://naruto-official.com/en/news/01_1715'],
 [14,'https://naruto-official.com/en/news/01_1743'],
 [21,'https://naruto-official.com/en/news/01_1521']
]);
export const missing=(i,known)=>arts[i].requires.filter(n=>!known.has(n));
// The book supplies a single route only while learning. In combat all learned
// routes stay live until the prefix and the final Space resolve the choice.
export const matching=(pool,keys)=>[...pool].filter(i=>arts[i]?.seq.startsWith(keys))
 .sort((a,b)=>arts[a].seq.length-arts[b].seq.length||a-b);
export class Ritual{
 constructor(pool,lesson=false,touch=false){
  this.touch=touch;
  this.lesson=lesson;this.keys='';this.options=matching(pool,'');
  this.elapsed=0;this.since=0;this.pulse=0;this.flow=new HandFlow();this.settled=0;
  this.done=false;this.error='';this.perfect=false
 }
 get id(){return this.options[0]}
 get art(){return arts[this.id]}
 get pos(){return this.keys.length}
 get timed(){return this.keys===this.art.seq}
 get limit(){
  if(this.lesson)return this.touch?Math.max(22,this.art.seq.length*4):Math.max(14,this.art.seq.length*2.2);
  return Math.max(...this.options.map(i=>this.touch?sealTime(arts[i]):arts[i].limit))
 }
 get marker(){return 1-Math.abs(1-this.since*(this.lesson?.67:1)*(.72+this.art.level*.12)%2)}
 get center(){return .72}
 get width(){return (this.lesson?.32:.27)-this.art.level*.03}
 get sweet(){return Math.abs(this.marker-this.center)<=this.width/2}
 get remaining(){return this.timed?(this.lesson?10:4)-this.since:this.limit-this.elapsed}
 tick(dt){
  this.elapsed+=dt;this.since+=dt;this.pulse=Math.max(0,this.pulse-dt);
  this.flow.tick(dt);
  if(this.done||this.error){
   if(!this.flow.busy)this.settled+=dt;
   return
  }
  if(this.remaining<=0)this.error='Hết thời gian'
 }
 press(k,sweet){
  if(this.done||this.error)return;
  if(k===' '){
   if(!this.timed){this.error='Chưa đủ ấn';return}
   // A touch on a branching route resolves on release. Score its down beat.
   this.perfect=sweet??this.sweet;
   this.done=true;this.pulse=.29;return
  }
  const next=matching(this.options,this.keys+k);
  if(!next.length){
   if(signs.includes(k)&&this.id!==11)this.flow.push(k);
   this.error='Sai ấn';return
  }
  this.keys+=k;this.options=next;
  if(this.id!==11)this.flow.push(k);
  this.pulse=.29;this.since=0;
 }
}
