// Short filtered noise sweeps for air, stone, water, lightning and impacts.
let buffer,lastHit=-1;
export function battleSound(ac,type,detail){
 if(!['drawStar','melee','launch','land','slash','throw','dash','impact','hurt','down','cast','ult','gather','seal','inhale','blast','perfect'].includes(type))return false;
 const now=ac.currentTime;
 if(type==='impact'&&now-lastHit<.072)return true;
 if(!buffer){
  buffer=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
  let samples=buffer.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 }
 const layer=(f,to,time,vol,delay=0,mode='bandpass',attack=.012)=>{
  const t=now+delay,n=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
  n.buffer=buffer;n.loop=true;filter.type=mode;filter.Q.value=1.6;
  filter.frequency.setValueAtTime(f,t);filter.frequency.exponentialRampToValueAtTime(to,t+time);
  gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(vol,t+attack);gain.gain.exponentialRampToValueAtTime(.0001,t+time);
  n.connect(filter).connect(gain).connect(ac.destination);n.start(t,Math.random()*.45);n.stop(t+time+.01)
 };
 function rumble(power=.13,delay=0,duration=.24){
  const t=now+delay,n=ac.createOscillator(),g=ac.createGain();
  n.frequency.setValueAtTime(161,t);n.frequency.exponentialRampToValueAtTime(38,t+duration);
  g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(power,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  n.connect(g).connect(ac.destination);n.start(t);n.stop(t+duration)
 }
 if(type==='drawStar'){
  // The dry cloth scrape is followed by a short, higher metallic click.
  layer(1100,3300,.105,.115,0,'highpass',.019);
  layer(7200,4100,.086,.17,.044,'bandpass',.002)
 }else if(type==='melee'){
  // Short glove snap, rising sweep, then a longer rush into the flying kick.
  if(detail===0)layer(3800,660,.105,.25,0,'bandpass',.028);
  else if(detail===1){
   layer(510,3200,.097,.22,0,'bandpass',.062);
   layer(2900,345,.13,.25,.07)
  }else{
   layer(780,135,.08,.24,0,'lowpass',.005);
   layer(1750,180,.23,.33,.06,'bandpass',.083)
  }
 }else if(type==='launch'){
  rumble(.16,0,.15);layer(3600,240,.34,.26,0,'lowpass',.004);
  layer(1800,130,.31,.12,.046,'bandpass',.045)
 }else if(type==='land'){
  rumble(detail?.23:.15,0,.29);layer(800,96,.21,.32,0,'lowpass',.004);
  layer(2300,180,.29,.075,.04)
 }else if(type==='inhale'){
  layer(280,2050,detail,.21,0,'bandpass',detail*.74);layer(1600,4100,detail,.055,0,'highpass',detail*.79)
 }else if(type==='blast'){
  rumble(.26,0,.55);layer(1200,70,.84,.5,0,'lowpass');layer(4100,390,.42,.18,.08)
 }else if(type==='perfect'){
  layer(2300,8100,.22,.11,0,'bandpass',.04);rumble(.092,.02,.17)
 }else if(type==='gather'){
  layer(170,2180,.38,.21,0,'bandpass',.13);rumble(.065,0,.33)
 }else if(type==='seal'){
  // A short hand clap followed by tightening air as chakra accumulates.
  const power=detail||0;
  layer(4700,1150,.064,.27,0,'highpass',.002);
  layer(880,225,.108,.32,0,'bandpass',.003);
  layer(450,1530+power*3200,.2,.16,.02,'bandpass',.055);
  rumble(.052+power*.04,0,.125)
 }else if(type==='impact'||type==='hurt'){
  lastHit=now;rumble(type==='hurt'?.19:.1);layer(3400,530,.11,.16,0,'lowpass',.004);
 }else if(type==='slash'||type==='throw'||type==='dash'){
  layer(type==='throw'?5500:2150,190,type==='dash'?.39:.21,.28,0,'bandpass',.035);
  if(type!=='throw')layer(760,110,.26,.3,.04)
 }else if(type==='down')layer(940,65,.44,.26,0,'lowpass');
 else{
  const big=type==='ult';
  layer(320,3200,.23,.16,0,'bandpass',.085);
  if(big)rumble(.19,.09,.65);
  switch(detail){
   case 0:case 5:layer(1320,165,.63,.42,.052,'bandpass',.083);layer(3300,830,.38,.16,.14);break;
   case 1:layer(1720,78,.64,.39,.078,'lowpass');rumble(.14,.08);break;
   case 2:case 6:for(let j=0;j<5;j++)layer(6300,560,.095,.22,.05+j*.044,'bandpass',.002);rumble(.1,.15);break;
   case 3:case 7:layer(680,4200,.46,.23,.04,'bandpass',.098);for(let j=0;j<7;j++)layer(800+j*310,4000,.11,.11,.13+j*.035);break;
   case 4:layer(980,67,.52,.35,.05,'lowpass');for(let j=0;j<4;j++){rumble(.09,.09+j*.069);layer(1800,240,.14,.14,.09+j*.069)}break;
  }
 }
 return true
}
