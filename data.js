// Skill definitions are shared by the scroll, the action bar and the combat simulation.
const art=(name,cost,cd,icon,desc)=>({name,cost,cd,icon,desc});
export const heroes=[
 {name:'Ren',role:'Tiên phong',hp:160,mp:110,speed:236,power:1.1,skill:art('Ảnh song hành',28,14,'clone','Tạo một phân thân trong 7 giây. Bản sao thu hút địch và tự ném phi tiêu.')},
 {name:'Yui',role:'Thích khách',hp:130,mp:140,speed:271,power:1,skill:art('Tử ảnh',25,10,'star','Biến đến sát mục tiêu, chém 3 nhát và miễn sát thương trong 1 giây.')},
 {name:'Sora',role:'Hộ vệ',hp:205,mp:100,speed:208,power:1.15,skill:art('Ngọc giáp',26,14,'shield','Hồi 35 máu và chặn 45 sát thương trong 6 giây.')}
];
export const villages=[
 {name:'Làng Lá',element:'Kết ấn',color:'#27d5a3',dark:'#146951',icon:'wind',skills:[
 art('Phong nhận',12,2,'wind','Phóng một lưỡi gió xuyên qua nhiều kẻ địch.'),
 art('Lốc cuốn',24,6,'spiral','Dựng lốc xoáy hút và cắt kẻ địch trong 3 giây.'),
 art('Vũ bộ',20,10,'wing','Tăng 55% tốc độ và tự phóng lưỡi gió trong 5 giây.'),
 art('Bão thiên không',52,17,'storm','Gọi ba đợt gió lớn quanh người, đẩy lùi và làm choáng.') ]},
 {name:'Hồng Diệm',element:'Hỏa',color:'#ff6939',dark:'#ad321b',icon:'fire',skills:[
 art('Hỏa cầu',14,2.2,'fire','Bắn cầu lửa phát nổ, thiêu đốt trong 3 giây.'),
 art('Phượng vũ',23,6,'wing','Tung năm đốm lửa hình quạt, mỗi đốm gây bỏng.'),
 art('Hồng liên',24,9,'spiral','Tạo vòng lửa quanh mình, đốt địch áp sát trong 5 giây.'),
 art('Thiên thạch',55,18,'meteor','Gọi mưa thiên thạch vào vị trí đối thủ. Mỗi vụ nổ gây bỏng.') ]},
 {name:'Lôi Vân',element:'Lôi',color:'#b189ff',dark:'#693ac0',icon:'bolt',skills:[
 art('Điện quang',13,2,'bolt','Đánh sét tức thì, làm choáng đối thủ trong chốc lát.'),
 art('Lôi liên',25,6,'chain','Sét truyền giữa tối đa năm đối thủ, làm choáng từng mục tiêu.'),
 art('Chớp tím',22,8,'wing','Lướt xuyên đội hình, gây sát thương dọc đường và né đòn.'),
 art('Thiên lôi trận',54,17,'storm','Đánh bốn lượt sét xuống tất cả kẻ địch, kèm choáng.') ]},
 {name:'Thủy Nguyệt',element:'Thủy',color:'#32b5ff',dark:'#1464ae',icon:'water',skills:[
 art('Thủy tiễn',12,2,'water','Bắn tia nước nén làm chậm mục tiêu trong 3 giây.'),
 art('Thủy lao',23,6,'spiral','Nhốt kẻ địch gần điểm ngắm trong bong bóng nước 2 giây.'),
 art('Suối nguồn',25,12,'heal','Hồi 50 máu trong 5 giây và xóa bỏng.'),
 art('Đại hồng triều',52,17,'wave','Tung ba đợt sóng rộng xuyên qua, làm chậm và đẩy lùi địch.') ]},
 {name:'Thạch Sơn',element:'Thổ',color:'#efa83c',dark:'#905218',icon:'earth',skills:[
 art('Thạch pháo',13,2.1,'earth','Ném đá nặng vỡ khi va chạm, đẩy đối thủ ra xa.'),
 art('Địa gai',23,6,'spike','Gọi năm gai đá liên tiếp theo đường thẳng, gây choáng.'),
 art('Thiết bích',25,11,'shield','Dựng giáp đá chặn 60 sát thương trong 7 giây và đẩy địch ra.'),
 art('Địa chấn',54,18,'crack','Ba chấn động trên toàn sân, gây sát thương và làm choáng.') ]}
];
export const base=[
 art('Liên kích',0,.32,'sword','Chạm ba lần để đấm thẳng, đá ngang rồi bật nhảy đá văng đối thủ. Đánh trúng hồi chakra.'),
 art('Phi tiêu',0,.58,'star','Giữ nút để ném liên tục. Ưu tiên mục tiêu gần nhất.'),
 art('Lướt',0,1.6,'dash','Né đòn theo hướng chạy, hoặc lướt lùi khi đứng yên.'),
 art('Tụ khí',0,0,'flame','Giữ khi đứng yên để hồi nhanh chakra. Bị đánh sẽ ngắt tụ khí.')
];
export const keys=['J','K','Space','C','Q','E','R','F','T'];
export const loadout=(h,v)=>v===0?base.slice(0,2):[...base,...villages[v].skills,heroes[h].skill];
