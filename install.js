// A browser install prompt can only be used once, from a real user action.
// Safari uses its own share sheet. No account or game data is cached here.
const dialog=document.querySelector('#installGuide');
const buttons=document.querySelectorAll('[data-install]');
const standalone=matchMedia('(display-mode: standalone)');
const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
if(apple)dialog.classList.add('ios');
let offer=null,added=!!navigator.standalone||standalone.matches||
 (matchMedia('(display-mode: fullscreen)').matches&&!document.fullscreenElement);
function sync(){
 buttons.forEach(b=>{b.hidden=added});
 if(added&&dialog.open)dialog.close()
}
sync();
addEventListener('beforeinstallprompt',e=>{
 e.preventDefault();offer=e
});
addEventListener('appinstalled',()=>{added=true;offer=null;sync()});
async function install(){
 if(added)return;
 if(offer){
  const task=offer;offer=null;
  try{
   await task.prompt();
   if((await task.userChoice).outcome==='accepted'){added=true;sync()}
   return
  }catch{/* The browser may have withdrawn its prompt. Use the manual steps. */}
 }
 if(!dialog.open)dialog.showModal()
}
buttons.forEach(b=>b.onclick=install);
dialog.onclick=e=>{if(e.target===dialog){
 const b=dialog.getBoundingClientRect();
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()
}};
