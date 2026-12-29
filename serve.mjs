// Only expose the playable directory, even if the project includes a Git checkout.
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {stat,realpath} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {extname,resolve,sep} from 'node:path';
import {networkInterfaces} from 'node:os';
const root=await realpath(fileURLToPath(new URL('./docs',import.meta.url)));
const port=Number(process.env.PORT || 8080);
const lan=process.argv.includes('--lan');
const types={
 '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8',
 '.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2',
 '.webmanifest':'application/manifest+json','.txt':'text/plain; charset=utf-8'
};
const server=createServer(async (req,res)=>{
 const stop=code=>{res.writeHead(code);res.end()};
 if(req.method!=='GET' && req.method!=='HEAD')return stop(405);
 try{
  const url=new URL(req.url,'http://localhost');
  let path=decodeURIComponent(url.pathname);
  if(path==='/mobile'){res.writeHead(301,{Location:'/mobile/'+url.search});return res.end()}
  if(path.endsWith('/'))path+='index.html';
  const file=await realpath(resolve(root,'.'+path));
  const mime=types[extname(file)];
  if(!file.startsWith(root+sep)||!mime||!(await stat(file)).isFile())return stop(404);
  res.writeHead(200,{'Content-Type':mime,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
  if(req.method==='HEAD')return res.end();
  createReadStream(file).on('error',()=>res.destroy()).pipe(res)
 }catch{return stop(404)}
});
server.listen(port,lan?'0.0.0.0':'127.0.0.1',()=>{
 console.log('Phong Linh · http://127.0.0.1:'+port+'/');
 if(lan)for(const net of Object.values(networkInterfaces()).flat()){
  if(net.family==='IPv4'&&!net.internal)console.log('Wi-Fi · http://'+net.address+':'+port+'/')
 }
});
