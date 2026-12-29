// Rows in the same bank append in reading order. Heroes are loaded one at a time.
const cast=['hero0','hero1','hero2'];
const kicks=['combo0','combo1','combo2'];
export const sheets=[
 {name:'throw',rows:['throw0','throw1','throw2'],maxSide:144},
 {name:'snap',rows:kicks,cols:5,maxSide:144},
 {name:'fly',rows:kicks,cols:5,maxSide:144},
 {name:'impact',rows:['impact0','impact1','impact2'],cols:4,maxSide:144},
 {name:'rest',rows:['rest0','rest1','rest2'],maxSide:149},
 {name:'down',rows:['downMob','downChief','downElite','downRival'],cols:4,maxSide:182,order:{2:[0,1,2],3:[0,1,2]}},
 {name:'hero',rows:cast},
 {name:'run',rows:cast},
 {name:'rivals',rows:['rival0','rival1','rival2'],maxSide:140},
 {name:'pets',rows:['pet0','pet1','pet2','pet3'],maxSide:142},
 {name:'chiefs',rows:['boss0','boss1','boss2','boss3'],maxSide:174},
 {name:'elites',rows:['boss4','boss5','boss6'],maxSide:174},
 {name:'monsters',rows:['mob0','mob1','mob2','mob3'],maxSide:155},
 {name:'base',rows:['pet0','pet1','pet2','pet3','mob0','mob1','mob2','mob3'],cols:2,layout:[4,4],maxSide:142}
];
