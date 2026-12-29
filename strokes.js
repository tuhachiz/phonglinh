// One pen-down/pen-up path per seal. Templates use a 100-unit square, input uses screen pixels.
// Use the same paths for comparison, live guidance, the scroll and training.
export const runes={
 Q:['Vẽ mái nhọn từ trái sang phải',[[14,77],[50,18],[86,77]]],
 W:['Vẽ chữ V từ trái sang phải',[[14,22],[50,82],[86,22]]],
 E:['Vuốt lên',[[50,86],[50,14]]],
 R:['Vẽ chữ Z từ góc trên trái',[[19,20],[81,20],[19,80],[81,80]]],
 A:['Xuống rồi sang phải',[[23,15],[23,81],[82,81]]],
 S:['Vuốt sang phải',[[14,50],[86,50]]],
 D:['Vuốt sang trái',[[86,50],[14,50]]],
 F:['Vuốt xuống',[[50,14],[50,86]]],
 Z:['Chéo lên bên phải',[[21,79],[79,21]]],
 X:['Từ trên, gấp sang trái rồi về phải',[[76,14],[21,50],[76,86]]],
 C:['Từ trên, gấp sang phải rồi về trái',[[24,14],[79,50],[24,86]]],
 V:['Chéo xuống bên phải',[[21,21],[79,79]]]
};
const distance=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const steps=32;
function describe(path){
 if(!path||path.length<2)return;
 const lens=[0],clean=[path[0]];
 let length=0;
 for(let i=1;i<path.length;i++){
  const d=distance(path[i],clean.at(-1));
  if(d<.5)continue;
  length+=d;lens.push(length);clean.push(path[i])
 }
 if(!Number.isFinite(length)||length<1)return;
 const samples=[];
 let segment=1;
 for(let n=0;n<=steps;n++){
  const at=n*length/steps;
  while(segment<lens.length-1&&lens[segment]<at)segment++;
  const a=clean[segment-1],b=clean[segment],t=(at-lens[segment-1])/(lens[segment]-lens[segment-1]);
  const p=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
  samples.push(p)
 }
 // Smooth in arc-length space so a slow thumb and a quick flick get the
 // same treatment. Preserve both endpoints and the order of the corners.
 const points=samples.map((p,i)=>{
  const r=Math.min(i,steps-i,2);
  if(!r)return p;
  const avg=[0,0];
  for(let j=i-r;j<=i+r;j++){
   const w=(1+r-Math.abs(j-i))/(1+r)**2;
   avg[0]+=w*samples[j][0];avg[1]+=w*samples[j][1]
  }
  return avg
 });
 let x=0,y=0,smoothLength=0;
 points.forEach((p,i)=>{
  x+=p[0];y+=p[1];
  if(i)smoothLength+=distance(points[i-1],p)
 });
 if(smoothLength<length*.56)return;
 x/=points.length;y/=points.length;
 const size=Math.sqrt(points.reduce((d,[i,j])=>d+(i-x)**2+(j-y)**2,0)/points.length);
 if(size<.01)return;
 return {points:points.map(([i,j])=>[(i-x)/size,(j-y)/size]),size,length:smoothLength,ratio:smoothLength/size}
}
// Corners are often rounder, taller or flatter when drawn with a thumb.
// Keep the six straight gestures directional: never stretch a diagonal into a line.
const patterns=Object.entries(runes).map(([key,[,path]])=>{
 const line=path.length===2;
 const refs=(line?[1]:[1,.64,1.56]).map(scale=>describe(path.map(([x,y])=>[x*scale,y])));
 return {key,line,refs}
});
export function readStroke(path,preferred=''){
 const trace=describe(path);
 if(!trace||trace.length<16||trace.size<4.2)return '';
 const direct=distance(trace.points[0],trace.points.at(-1))/trace.ratio;
 const scores=patterns.map(({key,line,refs})=>{
  if(line&&direct<.78)return {key,score:Infinity,line};
  const score=Math.min(...refs.map(ref=>{
   // For compound shapes, allow a small tilt about the centroid. Both
   // patterns already have unit RMS radius, so the dot product gives
   // the squared error after a rotation without allocating more points.
   let dot=0,cross=0;
   trace.points.forEach(([x,y],i)=>{
    const [u,v]=ref.points[i];
    dot+=x*u+y*v;cross+=x*v-y*u
   });
   const turn=line?0:Math.max(-.20,Math.min(.20,Math.atan2(cross,dot)));
   const aligned=(dot*Math.cos(turn)+cross*Math.sin(turn))/trace.points.length;
   const rms=Math.sqrt(Math.max(0,2-2*aligned))+.24*Math.abs(turn);
   return rms+(ref===refs[0]?0:.046)+.25*Math.abs(Math.log(trace.ratio/ref.ratio))
  }));
  // Only break close calls with a unique hint. Free entry never targets
  // the most recently practised spell.
  return {key,score:score-(key===preferred ? .105 : 0),line}
 }).sort((a,b)=>a.score-b.score);
 const [best,second]=scores;
 if(best.score>(best.line ? .46 : .49)||second.score-best.score<.032)return '';
 return best.key
}

export function runeIcon(key,animated=false){
 const [name,points]=runes[key];
 const [a]=points,[x,y]=points.at(-1),penult=points.at(-2);
 const angle=Math.atan2(y-penult[1],x-penult[0])*180/Math.PI;
 const d='M'+points.join(' L');
 const motion=animated?'<path class="trailDemo" d="'+d+'" pathLength="1"/>':'';
 return '<svg class="rune" viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="8"><title>'+name+'</title><path d="'+d+'"/>'+motion+'<path d="M-14 -12L0 0 -14 12" transform="translate('+x+' '+y+') rotate('+angle+')"/><circle cx="'+a[0]+'" cy="'+a[1]+'" r="9" stroke="none" fill="currentColor"/></svg>'
}
export const sealTime=art=>Number((art.limit+art.seq.length*.52).toFixed(1));
