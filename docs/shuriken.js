// A common clock for the hand, release and spinning blade. Rendering may
// sample between simulation ticks, but never creates or advances a shot.
const {min,max,sin,cos,PI}=Math;
const unit=t=>max(0,min(1,t));
const smooth=t=>unit(t)**2*(3-2*unit(t));
export const throwBank=h=>'throw'+h;
export const drawTime=4/60,releaseTime=15/60,throwDuration=29/60;
// The last four ticks blend back into the shared guard pose (key -1).
const frames=[4,8,12,15,20,25];
// x, y of the star centre in the sprite's local facing-right coordinates.
// Upper frames leave the eyes clear. The last point sits past the fingertips.
const grip=[
 [[-22,-26],[-36,-37],[-27,-73],[-6,-76],[58,-43]],
 [[-23,-25],[-35,-37],[-23,-71],[-5,-74],[58,-45]],
 [[-25,-27],[-38,-41],[-26,-78],[-8,-76],[56,-49]]
];
export const throwHeights=[95,95,98,98,92,86];
export const throwPivots=[.56,.58,.55,.52,.462,.46];
export function throwPose(n,age,a){
 const t=unit(age/throwDuration)*29+1e-7;
 const key=frames.findIndex(stop=>t<stop);
 const coil=smooth(t/9)*(1-smooth((t-10)/5));
 const swing=smooth((t-11)/4)*(1-smooth((t-17)/11));
 const drop=sin(PI*unit((t-18)/9));
 const dx=9*swing-5*coil,dy=1.6*drop;
 const tilt=-.058*coil+.053*swing+.07*drop+.19*swing*sin(a);
 const [x,y]=grip[n][min(4,key<0?4:key)];
 const radius=14.4*smooth((t-2)/3);
 return {key,dx,dy,tilt,t,swing,radius,
  x:dx+x*cos(tilt)-y*sin(tilt),y:dy+y*cos(tilt)+x*sin(tilt)}
}
// Collision stays on the ground plane. The projected position starts on
// the actual fingertip, converging on the flight line over the first 160 ms.
export function handOffset(n,a,reach){
 const hand=throwPose(n,releaseTime,a);
 return {x:hand.x*(cos(a)<0?-1:1)-reach*cos(a),y:hand.y+39-reach*sin(a)}
}
export function flightPoint(s,age,sub=0){
 const ease=s.hand?1-smooth(age/.16):0;
 return {x:s.x+cos(s.a)*s.speed*sub+(s.hand?.x||0)*ease,
  y:s.y-39+sin(s.a)*s.speed*sub+(s.hand?.y||0)*ease}
}
// Sample the real path, including turns of guided explosive shuriken.
// The first wind streak begins at the hand, never behind the thrower.
export function traceStar(s,now){
 const wake=s.wake ??= [];
 if(wake.length>=13)wake.shift();
 wake.push(flightPoint(s,now-s.born))
}
export function spinAngle(age,side){
 return side*(.37+age*18.9)
}

// One four-point steel star, shared by the held and airborne drawings.
// Only one blade flashes at a time, so a quarter turn remains readable.
export function steel(c,radius,angle,enemy=false,explosive=false,simple=false){
 if(radius<=0)return;
 const edge=enemy?'#ffcab3':explosive?'#fff4a9':'#f5ffff';
 const bevel=enemy?'#ea4935':explosive?'#ff9235':'#8cc5dd';
 const dark=enemy?'#63152a':explosive?'#713420':'#263451';
 c.save();c.rotate(angle);c.scale(radius/20,radius/20);
 c.lineJoin='round';
 c.beginPath();
 for(let i=0;i<4;i++){
  c.lineTo(1,-20);c.lineTo(4,-9);c.lineTo(7,-6);
  c.rotate(PI/2)
 }
 c.closePath();c.fillStyle=dark;c.fill();c.strokeStyle='#121526';c.lineWidth=2.5;c.stroke();
 for(let i=0;i<4;i++){
  const shine=sin(angle+PI*i/2);
  c.beginPath();c.moveTo(1,-20);c.lineTo(4,-10);c.lineTo(8,-6);c.lineTo(1,-3);
  c.closePath();c.fillStyle=shine>-.25?edge:bevel;c.fill();
  if(!simple){
   c.beginPath();c.moveTo(1,-20);c.lineTo(-6,-6);c.lineTo(-4,-6);
   c.fillStyle=shine>.35?edge:bevel;c.fill()
  }
  c.rotate(PI/2)
 }
 c.beginPath();c.arc(0,0,5.7,0,2*PI);
 c.fillStyle='#161828';c.fill();c.lineWidth=1.5;c.strokeStyle=bevel;c.stroke();
 c.beginPath();c.arc(0,0,2.9,0,2*PI);
 c.strokeStyle=explosive?'#ff6d2b':'#ffdb7a';c.lineWidth=1.6;c.stroke();
 if(!simple){
  const flash=max(0,cos(angle*2-.85))**4;
  if(flash>.08){
   c.globalAlpha*=flash;
   c.beginPath();c.moveTo(0,-24);c.lineTo(1.9,-17);c.lineTo(7,-16);c.lineTo(2,-15);
   c.lineTo(0,-8);c.lineTo(-1.6,-15);c.lineTo(-7,-16);c.lineTo(-1.6,-17);
   c.closePath();c.fillStyle='#fff';c.fill()
  }
 }
 c.restore()
}

// Taper the wake over samples of the actual path. The blade spins in a
// separate coordinate system so its wind never rotates around its centre.
export function drawWind(c,s,tip,age,simple){
 const wake=s.wake;
 if(!wake||age<=0||!wake.length)return;
 const count=min(wake.length,simple?8:13);
 const width=unit((count-1)/6);
 if(!width)return;
 const tint=s.explosive?'#ff9642':s.enemy?'#ff6c61':'#6de5fe';
 const pale=s.enemy?'#ffcec6':s.explosive?'#ffea9e':'#edffff';
 const spin=age*24;
 c.save();
 function band(side,w,alpha,col){
  c.globalAlpha=alpha*width;
  c.beginPath();
  for(let pass=0;pass<2;pass++){
   for(let j=0;j<=count;j++){
    const k=pass?count-j:j;
    const p=k?wake[wake.length-k]:tip;
    const after=k>1?wake[wake.length-k+1]:tip;
    const before=k<count?wake[wake.length-k-1]:p;
    const dx=after.x-before.x,dy=after.y-before.y;
    const len=Math.hypot(dx,dy);
    const nx=len>.02?-dy/len:-sin(s.a),ny=len>.02?dx/len:cos(s.a);
    const u=k/count,thin=(1-u)*(1-u*.48);
    const curl=side?(side*(11+6*sin(PI*u))*(1-u*u)+4*sin(7*u+spin+side)*u):0;
    const dist=(curl+(pass?-1:1)*w*thin)*width;
    c.lineTo(p.x+nx*dist,p.y+ny*dist)
   }
  }
  c.closePath();c.fillStyle=col;c.fill()
 }
 band(0,7,.39,tint);band(0,2.3,.92,pale);
 band(-1,2.3,.82,pale);
 if(!simple){band(1,2.5,.79,tint);band(1,1,.93,pale)}
 c.restore()
}
