import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {qrSvg} from './docs/qr.js';
const read=name=>readFileSync('docs/'+name,'utf8');
const manifest=JSON.parse(read('phong-linh.webmanifest'));
const views=['index.html','mobile/index.html'];
for(const prefix of ['/','/phonglinh/','/games/test/']){
 const base=new URL(prefix,'https://example.org');
 const mobile=new URL('mobile/',base);
 for(const page of views){
  const html=read(page);
  const pageURL=new URL(page,base);
  const docRoot=new URL(html.match(/<base href="([^"]+)"/)?.[1]??'./',pageURL);
  assert.equal(docRoot.href,base.href);
  for(const [,path] of html.replace(/<base [^>]*>/,"").matchAll(/(?:src|srcset|href)="([^"]+)"/g)){
   if(path.startsWith('#')||path.startsWith('data:'))continue;
   const url=new URL(path,docRoot);
   assert(url.href.startsWith(base.href),url.href);
   assert(existsSync('docs/'+url.href.slice(base.href.length)),url.href);
  }
 }
 for(const name of readdirSync('docs').filter(name=>name.endsWith('.css'))){
  for(const [,path] of read(name).matchAll(/url\(['"]?([^'")]+)['"]?\)/g)){
   if(path.startsWith('data:'))continue;
   const url=new URL(path,new URL(name,base));
   assert(url.href.startsWith(base.href)&&existsSync('docs/'+url.href.slice(base.href.length)),url.href);
  }
 }
 assert.equal(new URL(manifest.start_url,base).href,mobile.href);
 assert.equal(new URL(manifest.scope,base).href,mobile.href);
 assert.equal(new URL('./',new URL('phone-entry.js',base)).href,base.href);
 for(const {src} of manifest.icons)assert(new URL(src,base).href.startsWith(base.href));
 assert.match(qrSvg(mobile.href),/^<svg.*<path .*M4 4h1v1h-1z/);
}
assert.notEqual(qrSvg('https://example.org/mobile/'),qrSvg('https://example.org/phonglinh/mobile/'));
console.log('Relative assets, mobile entry, redirect, local QR and install scope passed on three base paths');
