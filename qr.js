import {QRCode, QRErrorCorrectLevel} from './vendor/qrcode.js';

export function qrSvg(href){
  const qr = new QRCode(0, QRErrorCorrectLevel.M);
  qr.addData(new URL(href).href);
  qr.make();
  const width = qr.getModuleCount();
  const side = width + 8;
  let path = '';
  for(let y=0;y<width;y++)for(let x=0;x<width;x++){
    if(qr.isDark(y,x))path+='M'+(x+4)+' '+(y+4)+'h1v1h-1z';
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+side+' '+side+'" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path fill="#101934" d="'+path+'"/></svg>';
}
