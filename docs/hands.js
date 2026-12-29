// The seal is always seen from in front of the shinobi. Screen left is the
// character's right hand. Wrist, palm heel and knuckles define a hand axis.
// Each following row is one digit, starting with the thumb: draw depth,
// metacarpal, middle joint, distal joint and fingertip. Depth determines which
// fingers pass behind the opposing palm or through a gap in its fingers.
const reflect=(hand,...layers)=>hand.map(([z,...coords],i)=>[
 layers[i]??z,...coords.map((v,n)=>n%2===0&&n<6+(i?2:0)?-v:v)
]);
const pair=(hand,...layers)=>[hand,reflect(hand,...layers)];
const palmUp=[
 [1,-74,41,-48,38,-38,4,50],
 [3,-46,20,-23,21,-19,11,-13,0],
 [2,-44,2,-31,-24,-23,-34,-16,-46],
 [2,-52,6,-50,-15,-46,-26,-40,-32],
 [2,-55,12,-62,0,-60,-11,-54,-14],
 [2,-58,19,-69,10,-70,3,-67,-3]
];
export const poses={
 '':pair(palmUp),
 Q:[ // Rat. Two vertical fingers locked in the opposite grip.
  [[4,-65,6,-34,2,-22,-26,54],
   [3,-26,-3,1,6,15,-3,17,-15],
   [5,-33,-39,0,-65,16,-56,25,-46],
   [6,-30,-25,10,-39,25,-35,27,-24],
   [7,-30,-11,11,-17,25,-15,28,-4],
   [8,-29,2,7,3,20,7,23,16]],
  [[1,55,63,24,55,16,13,48],
   [10,24,21,-8,9,-20,15,-27,27],
   [2,20,5,17,-25,12,-42,10,-53],
   [2,5,3,4,-24,0,-41,-1,-52],
   [3,1,16,-5,34,-16,36,-22,29],
   [3,9,31,1,41,-11,44,-16,38]]
 ],
 W:[ // Ox. One horizontal comb threaded through two upright fingers.
  [[3,-91,9,-56,7,-13,1,58],
   [2,-42,19,-19,23,-1,14,7,3],
   [4,-19,-17,16,-20,39,-22,55,-22],
   [6,-14,-5,19,-7,43,-8,62,-12],
   [4,-10,9,21,10,41,9,56,6],
   [8,-13,22,12,31,31,34,44,33]],
  [[1,43,65,13,55,7,19,49],
   [2,19,31,26,10,24,-1,14,-8],
   [7,14,29,13,10,12,-4,11,-10],
   [1,3,8,1,-19,1,-43,2,-62],
   [5,0,16,-13,-4,-19,-9,-27,-8],
   [2,11,24,-8,14,-13,18,-15,22]]
 ],
 E:pair([ // Tiger. Index and middle fingers extended, the other digits clasp.
  [1,-60,58,-25,53,-21,8,44],
  [0,-21,41,-7,24,4,18,15,21],
  [2,-26,-3,-16,-33,-11,-54,-7,-72],
  [1,-13,-3,-8,-33,-7,-54,-6,-71],
  [4,-30,1,-4,-20,13,-14,29,-2],
  [6,-27,27,0,12,15,15,28,23]
 ],1,0,2,1,3,5),
 R:[ // Hare. Opposing index fingers with a raised thumb.
  [[2,-91,-20,-53,-22,-14,-21,54],
   [1,-36,-7,-14,9,-1,17,16,16],
   [6,-21,-4,21,-7,49,-9,73,-15],
   [2,-11,-33,16,-34,24,-21,13,-16],
   [1,-12,-18,13,-18,19,-8,8,-3],
   [1,-24,-9,0,-6,6,3,-2,9]],
  [[4,84,34,52,37,10,22,56],
   [3,45,19,32,-5,20,-32,19,-49],
   [5,15,13,-21,14,-48,15,-73,15],
   [5,17,25,-8,28,-8,39,5,43],
   [4,23,35,1,41,3,49,13,54],
   [4,33,46,15,49,18,58,30,60]]
 ],
 A:pair([ // Dragon. Little fingers meet below the clasp, thumbs touch on top.
  [1,-76,0,-46,1,-22,-1,66],
  [6,-39,-15,-23,-44,-12,-54,7,-47],
  [4,-35,-19,-8,-21,16,-19,37,-13],
  [5,-34,2,-7,-1,16,-2,37,0],
  [3,-29,18,-7,22,19,21,30,15],
  [2,-28,20,-17,42,-10,57,-5,71]
 ],1,7,3,4,6,2),
 S:pair([ // Snake. Low, compact interlaced hands, no raised fingers.
  [1,-58,50,-27,45,-19,2,47],
  [0,-15,18,-12,1,0,-5,14,-8],
  [2,-28,-16,-6,-48,10,-45,27,-31],
  [4,-26,-7,0,-30,17,-27,32,-15],
  [6,-30,3,-3,-13,12,-10,33,5],
  [8,-27,21,-2,4,15,7,29,19]
 ],1,0,3,5,7,9),
 D:pair([ // Horse. Diamond under the two index fingers, thumbs folded away.
  [2,-94,21,-64,16,-43,8,65],
  [1,-74,7,-61,-25,-53,-32,-39,-21],
  [3,-52,-8,-29,-30,-15,-46,-5,-58],
  [5,-45,0,-28,-3,-14,-7,-3,-10],
  [7,-44,18,-27,12,-4,10,7,14],
  [5,-47,33,-28,33,-7,34,7,36]
 ],2,1,3,4,6,4),
 F:[ // Ram. Vertical pair with an asymmetric overlapping grip.
  [[2,-55,63,-28,51,-26,12,47],
   [1,-27,23,-4,14,11,6,9,-10],
   [2,-25,0,-17,-27,-13,-44,-10,-57],
   [2,-13,0,-6,-31,-2,-47,0,-61],
   [4,-16,19,4,18,7,27,0,34],
   [4,-19,30,-8,37,-2,40,6,36]],
  [[5,66,29,37,23,17,-3,47],
   [3,37,0,19,-7,8,2,4,17],
   [6,20,-10,10,-41,5,-60,0,-77],
   [7,21,-9,-13,-22,-27,-17,-35,-7],
   [8,22,5,-9,-5,-25,1,-32,12],
   [9,15,16,-7,13,-15,18,-23,20]]
 ],
 Z:[ // Monkey. Stacked flat hands, thumbs and little fingers hooked.
  [[4,-101,-5,-60,-5,-21,-6,51],
   [6,-38,9,-9,19,15,28,33,28],
   [5,-24,-21,13,-22,43,-20,61,-12],
   [5,-18,-10,16,-11,42,-11,69,-6],
   [4,-17,1,19,1,39,1,58,2],
   [3,-16,11,7,12,26,10,43,4]],
  [[2,101,6,60,6,22,6,49],
   [7,38,-9,7,-15,-7,-17,-20,-14],
   [2,22,18,-13,20,-41,19,-64,15],
   [2,25,11,-13,10,-41,9,-70,7],
   [2,21,-1,-7,2,-33,0,-61,3],
   [1,21,-12,3,-11,-22,-11,-44,-7]]
 ],
 X:pair([ // Bird. Two open sides, index and little fingertips touching.
  [2,-87,50,-61,46,-44,10,44],
  [1,-54,43,-31,37,-17,36,-5,31],
  [4,-51,0,-28,-30,-14,-54,-5,-72],
  [0,-41,2,-19,0,-13,12,-12,26],
  [0,-41,-2,-23,-15,-11,-9,-10,2],
  [3,-32,6,-21,-13,-14,-26,-5,-38]
 ],2,1,4,0,0,3),
 C:[ // Dog. Fist below the open palm.
  [[1,-91,3,-49,3,-6,18,56],
   [2,-38,11,-26,28,-23,42,-13,47],
   [3,17,15,22,42,19,57,11,57],
   [4,4,18,7,46,3,61,-6,60],
   [5,-11,20,-7,44,-12,58,-20,55],
   [6,-24,17,-21,38,-24,51,-30,45]],
  [[7,91,-25,53,-23,12,-18,50],
   [0,42,-26,20,-35,-5,-37,-29,-33],
   [7,19,-32,-12,-32,-43,-25,-63,-18],
   [8,13,-24,-18,-22,-47,-15,-70,-8],
   [9,14,-14,-15,-12,-42,-4,-62,0],
   [10,16,-4,-11,1,-27,5,-41,9]]
 ],
 V:pair([ // Boar. Both wrists turned down, fists adjacent.
  [1,-81,-39,-41,-30,-28,8,59],
  [0,-22,-10,-7,6,-8,19,-18,25],
  [5,-10,5,-9,31,-12,44,-18,45],
  [4,-24,5,-23,36,-26,48,-32,48],
  [3,-38,5,-38,32,-40,45,-46,44],
  [2,-50,2,-52,24,-53,37,-58,34]
 ]),
 J:pair([ // Separate cross seal for Shadow Clone.
  [2,-77,43,-56,38,-29,22,50],
  [4,-41,26,-20,37,-14,30,-12,21],
  [6,-35,9,-9,-15,9,-34,25,-55],
  [6,-22,13,1,-10,20,-27,36,-46],
  [3,-22,16,-9,26,-11,34,-26,35],
  [3,-31,24,-24,37,-31,44,-42,36]
 ],2,4,1,1,3,3)
};

const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t;
// A slight fan of the knuckles breaks the old seal before threading the new
// grip. The palms lead the fingertips. In the middle of the motion the hands
// are apart, so changing the occlusion order doesn't cut across a held pose.
export function transition(from,to,progress){
 if(progress<=0)return poses[from];
 if(progress>=1)return poses[to];
 const release=Math.sin(Math.PI*progress)**2;
 return poses[from].map((hand,side)=>{
  const dest=poses[to][side],dir=side?1:-1;
  return hand.map((row,i)=>{
   let result=[(progress<.5?row:dest[i])[0]];
   const delay=i?(.04+.009*i):0;
   const phase=ease(clamp((progress-delay)/(.94-delay)));
   for(let j=1;j<row.length-1;j+=2){
    const joint=i?(j-1)/2:-1;
    const u=joint>0?ease(clamp((progress-delay-joint*.017)/(.985-delay-joint*.017))):phase;
    const lift=release*(i?1:.54+j*.075);
    const rest=poses[''][side][i];
    const x=mix(row[j],dest[i][j],u),y=mix(row[j+1],dest[i][j+1],u);
    const open=(from===to?.32:.60)*release;
    // Trace an arc at the wrist. Fingers fan apart slightly before closing.
    const arc=Math.sin(progress*2*Math.PI)*release;
    result.push(mix(x,rest[j],open)+dir*lift*(22+4.5*arc)+dir*release*joint*1.3,
                mix(y,rest[j+1],open)+lift*(side?7:-9)+arc*(4+joint*1.3));
   }
   if(!i)result.push(mix(row[7],dest[0][7],phase));
   return result
  })
 })
}
export class HandFlow{
 constructor(start=''){
  this.current=start;this.key=start;this.queue=[];this.elapsed=0;this.duration=0;this.hold=0;
  this.frame=poses[start];this.landed=0;this.sinceLanding=Infinity
 }
 get busy(){return !!(this.duration||this.queue.length||this.hold>0)}
 push(k){
  if(!Object.hasOwn(poses,k))return;
  this.queue.push(k);
  if(!this.duration&&!this.hold)this.start();
 }
 start(){
  this.key=this.queue.shift();this.elapsed=0;
  const palm=key=>poses[key][0][0];
  const a=palm(this.current),b=palm(this.key);
  this.duration=this.key===this.current?.146:.18+Math.min(.068,Math.hypot(a[1]-b[1],a[2]-b[2])*.0012)
 }
 tick(dt){
  this.sinceLanding+=dt;
  if(!this.busy)return;
  const tempo=1+Math.min(1.35,this.queue.length*.58);
  if(this.duration){
   this.elapsed+=dt*tempo;
   this.frame=transition(this.current,this.key,this.elapsed/this.duration);
   if(this.elapsed+1e-7<this.duration)return;
   this.current=this.key;this.duration=0;this.frame=poses[this.key];this.landed++;this.sinceLanding=0;
   this.hold=.058;
   return
  }
  this.hold=Math.max(0,this.hold-dt*tempo);
  if(this.hold===0&&this.queue.length)this.start()
 }
}
export const clothes=[
 ['#1d203b','#374476','#637aca','#c93831'],
 ['#381a45','#743c79','#ab69b7','#cc8eee'],
 ['#103345','#146063','#249e91','#5ad6c8']
];
const ink='#421e27',tone='#ffcf98',shade='#d98761',shine='#fff0c3';
function line(c,p,w,color){
 c.beginPath();c.moveTo(...p[0]);
 for(let i=1;i<p.length;i++)c.lineTo(...p[i]);
 c.lineWidth=w;c.strokeStyle=color;c.stroke()
}
// Build the outline on both sides of a chain of joints. Tapered segments
// share their hinge and a rounded cap, avoiding gaps at curled knuckles.
function contour(c,points,radii,extra=0){
 const left=[],right=[];
 for(let j=0;j<points.length;j++){
  const a=points[Math.max(0,j-1)],b=points[Math.min(j+1,points.length-1)];
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
  const r=radii[j]+extra,nx=Math.sin(angle)*r,ny=-Math.cos(angle)*r;
  const [x,y]=points[j];left.push([x+nx,y+ny]);right.push([x-nx,y-ny])
 }
 const last=points.length-1;
 c.beginPath();
 function rim(pts){
  for(let j=1;j<last;j++){
   const [x,y]=pts[j],q=pts[j+1];
   c.quadraticCurveTo(x,y,x*.68+q[0]*.32,y*.68+q[1]*.32)
  }
  c.lineTo(...pts[last])
 }
 c.moveTo(...left[0]);rim(left);
 const [x,y]=points[last],a=points[last-1];
 const d=Math.atan2(y-a[1],x-a[0]);
 c.arc(x,y,radii[last]+extra,d-Math.PI/2,d+Math.PI/2);
 rim(right.reverse());c.closePath()
}
function band(c,a,b,radius,colors){
 const d=Math.atan2(b[1]-a[1],b[0]-a[0]);
 const dist=Math.max(1,Math.hypot(b[0]-a[0],b[1]-a[1]));
 c.save();c.translate(...a);c.rotate(d);
 const [dark,cloth,edge,thread]=colors;
 line(c,[[0,0],[dist,0]],radius*2+6,'#1a1525');
 line(c,[[0,0],[dist,0]],radius*2,dark);
 line(c,[[0,-3],[dist,-3]],radius*1.6,cloth);
 line(c,[[0,-radius*.66],[dist,-radius*.66]],radius*.22,edge);
 for(const [x,col,w] of [[dist-16,'#1a1525',12],[dist-17,thread,4],[dist-6,'#1a1624',9],[dist-6,edge,3]]){
  c.beginPath();c.moveTo(x,-radius+1);c.quadraticCurveTo(x-6,0,x,radius-1);
  c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 c.restore()
}
function palm(c,[z,wx,wy,x,y,kx,ky,width],dir,detail){
 const points=[[wx+dir*18,wy],[wx,wy],[x,y],[kx,ky]],rr=[21,21,width*.51,width*.44];
 contour(c,points,rr,2.3);c.fillStyle=ink;c.fill();
 contour(c,points,rr);c.fillStyle=shade;c.fill();
 c.save();c.clip();c.translate(-1,-6);contour(c,points,rr,-.6);
 c.fillStyle=tone;c.fill();c.restore()
}
function finger(c,points,index,detail){
 const radius=index===0?10:index===4?7.6:8.5;
 const rr=[radius*1.23,radius,radius*.92,radius*.78];
 // The base of each digit blends into the metacarpals.
 contour(c,points,rr,detail?1.45:1.95);c.fillStyle='#713931';c.fill();
 contour(c,points,rr);c.fillStyle=shade;c.fill();
 c.save();c.clip();c.translate(0,-2.8);contour(c,points,rr,-.35);c.fillStyle=tone;c.fill();c.restore();
 const [a,b,d,e]=points;
 line(c,[a,[mix(a[0],b[0],.48),mix(a[1],b[1],.48)]],radius*1.63,tone);
 if(!detail)return;
 const angle=Math.atan2(e[1]-d[1],e[0]-d[0]);
 if(Math.hypot(d[0]-e[0],d[1]-e[1])>9){
  c.save();c.translate(...e);c.rotate(angle);
  c.beginPath();c.moveTo(-6,-3.5);
  c.quadraticCurveTo(5,-6,3,1);c.quadraticCurveTo(3,4,-6,3);
  c.fillStyle='#ffe2b8';c.fill();c.strokeStyle='#b96648';c.lineWidth=.85;c.stroke();c.restore()
 }
 const bend=Math.atan2(d[1]-a[1],d[0]-a[0]);
 c.save();c.translate(...b);c.rotate(bend);
 line(c,[[-1,1],[0,3],[0,radius-2]],1.1,'#c58158');
 line(c,[[-4,-radius*.6],[2,-radius*.6]],1.8,shine);c.restore()
}
export function hands(c,rig,hero=0,detail=true){
 c.save();c.lineJoin=c.lineCap='round';
 const pieces=[];
 for(const [side,hand] of rig.entries()){
  const dir=side?1:-1;
  const [,x,y]=hand[0];
  const elbow=detail?[dir*197,y*.72+15]:[dir*142,32+y*.46];
  const cuff=[x+dir*19,y];
  band(c,elbow,cuff,detail?29:30,clothes[hero]);
  for(let i=0;i<hand.length;i++)pieces.push({i,dir,v:hand[i]})
 }
 pieces.sort((a,b)=>a.v[0]-b.v[0]||a.i-b.i);
 for(const {i,dir,v} of pieces){
  if(!i){palm(c,v,dir,detail);continue}
  const p=[[v[1],v[2]],[v[3],v[4]],[v[5],v[6]],[v[7],v[8]]];
  finger(c,p,i-1,detail)
 }
 c.restore()
}

// Replace the chest region in the existing standing sprite with a rigged
// jacket, scarf, arms and hands. Feet stay at the same world coordinate.
export function shinobi(c,base,rig,h,height,face,breath=0,lift=0){
 const [dark,cloth,edge,thread]=clothes[h];
 const s=height/100,dx=[12.3,12.8,10.3][h],w=base.width/base.height*100;
 c.save();c.scale(s,s);c.lineCap=c.lineJoin='round';
 c.save();c.scale(face,1);
 c.translate(dx,0);
 c.beginPath();c.rect(-85,-101,145,102);
 c.moveTo(-20,-36);c.lineTo(-21,-46);c.lineTo(-15,-51);
 c.lineTo(-6,-53);c.lineTo(6,-53);c.lineTo(16,-51);c.lineTo(21,-46);c.lineTo(20,-36);
 c.closePath();c.clip('evenodd');
 c.drawImage(base.source,base.x,base.y,base.width,base.height,-w/2-dx,-100,w,100);
 c.restore();
 // Keep handedness fixed even when the scarf trails towards the other side.
 c.translate(dx*face,0);
 const jacket=[[-13,-49],[-8,-54],[8,-54],[13,-49],[10,-37],[-10,-37]];
 function clothPanel(p,col,l=1.1){
  c.beginPath();for(const a of p)c.lineTo(...a);
  c.closePath();c.fillStyle=col;c.fill();c.lineWidth=l;c.strokeStyle='#160f24';c.stroke()
 }
 clothPanel(jacket,dark);
 for(const side of [-1,1]){
  line(c,[[side*10,-49],[side*9,-43],[side*8,-38]],1.5,cloth);
  line(c,[[side*8,-40],[side*9,-44]],.6,edge);
 }
 line(c,[[-9,-38],[9,-38]],1.3,'#171123');clothPanel([[-10,-50],[7,-51],[-4,-38],[-9,-38]],cloth,.65);
 line(c,[[-6,-37],[10,-50]],1.7,h===0?'#cc8c48':edge);
 const scarf=h===0?'#d43130':h===1?'#a04fae':'#1d9b95';
 clothPanel([[-12,-55],[-5,-53],[4,-53],[12,-55],[13,-51],[2,-47],[-8,-49],[-13,-51]],scarf);
 line(c,[[-10,-53],[-3,-51],[4,-51],[10,-53]],.9,h===0?'#fe6041':thread);
 const rise=breath*.64-lift;
 c.translate(0,-45+rise);c.scale(.116,.116);
 for(let i=0;i<2;i++){
  const side=i?1:-1,ey=32+rig[i][0][2]*.46;
  const bend=Math.min(17,Math.abs(rig[i][0][1])*.28);
  const arm=[[side*95,-17+lift*8],[side*(121+bend*.6),-5+lift*5+breath*3],[side*142,ey]];
  line(c,arm,74,'#171222');line(c,arm,57,cloth);
  line(c,[[side*96,-22],[side*119,-13]],12,edge)
 }
 hands(c,rig,h,false);c.restore()
}
export function closeup(canvas,rig,hero){
 const c=canvas.getContext('2d');
 const {width:w,height:h}=canvas;
 c.clearRect(0,0,w,h);c.save();c.translate(w*.5,h*.5);
 const scale=Math.min(w/308,h/185);
 c.scale(scale,scale);hands(c,rig,hero,true);c.restore()
}
