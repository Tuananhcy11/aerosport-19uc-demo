import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';
import {Shop} from './domain.mjs';
import {createSeed} from './seed.mjs';

const types={
 '.html':'text/html; charset=utf-8',
 '.mjs':'text/javascript; charset=utf-8',
 '.css':'text/css; charset=utf-8',
 '.webp':'image/webp',
 '.jpg':'image/jpeg',
 '.png':'image/png',
 '.woff2':'font/woff2'
};
const files=new Set(['index.html','style.css','app.mjs','art.mjs','domain.mjs','seed.mjs','views.mjs','fbshop-data.mjs']);
const sessions=new Map();
let shop=new Shop(await createSeed());
let pending=Promise.resolve();

function json(response,status,data){
 response.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
 response.end(JSON.stringify(data));
}

async function body(request){
 if(!request.headers['content-type']?.startsWith('application/json'))throw Error('Yêu cầu phải là JSON.');
 const chunks=[];
 let size=0;
 for await(const chunk of request){
  size+=chunk.length;
  if(size>65536)throw Error('Yêu cầu vượt kích thước cho phép.');
  chunks.push(chunk);
 }
 return JSON.parse(Buffer.concat(chunks).toString());
}

async function api(request,response,path){
 const token=request.headers['x-aerosport-session'];
 if(typeof token!=='string'||!/^[-0-9a-f]{36}$/.test(token))return json(response,400,{error:'Thiếu mã phiên demo.'});
 const payment=path.match(/^\/api\/payments\/(AS\d+)(?:\/(report|confirm))?$/);
 const read=request.method==='GET'&&(path==='/api/demo'||payment&&!payment[2]);
 const write=request.method==='POST'&&(path==='/api/demo'||payment?.[2]);
 if(!read&&!write)return json(response,404,{error:'Không tìm thấy API.'});
 let input;
 if(write){
  try{input=await body(request)}
  catch(err){return json(response,400,{error:err.message})}
 }
 const result=pending.then(async()=>{
  shop.s.session=sessions.get(token)||null;
  try{
   if(read){
    if(payment)shop.order(payment[1],'customer');
    return json(response,200,{state:shop.s});
   }
   const action=payment?'payment-'+payment[2]:input?.action;
   const data=payment?{...input,id:payment[1]}:input?.data;
   let result;
   if(action==='demo-reset'){
    shop=new Shop(await createSeed());
    sessions.clear();
   }else if(action==='demo-advance'){
    shop.s.clock+=49*3600000;
    shop.expire();
    shop.s.rev++;
   }else if(action==='demo-fault'){
    if(!['merge','checkout','label'].includes(data?.key))throw Error('Kịch bản lỗi không hợp lệ.');
    shop.s.faults[data.key]=!shop.s.faults[data.key];
    shop.s.rev++;
   }else{
    result=await shop.run(action,data);
   }
   json(response,200,{state:shop.s,result});
  }catch(err){
   json(response,400,{error:err.message,state:shop.s});
  }finally{
   if(shop.s.session)sessions.set(token,shop.s.session);
   else sessions.delete(token);
   shop.s.session=null;
  }
 });
 pending=result.catch(err=>console.error(err));
 await result;
}

const port=Number(process.argv[2]||4180);
createServer(async(request,response)=>{
 try{
  const path=new URL(request.url,'http://localhost').pathname;
  if(path.startsWith('/api/'))return await api(request,response,path);
  const file=path==='/'?'index.html':path.slice(1);
  const type=types[extname(file)];
  const asset=/^assets\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.(?:jpg|webp|png|woff2)$/.test(file);
  if(request.method!=='GET'||!type||!files.has(file)&&!asset)return response.writeHead(404).end();
  const contents=await readFile(new URL('./'+file,import.meta.url));
  response.writeHead(200,{'Content-Type':type,'Cache-Control':asset?'public, max-age=86400':'no-store'});
  response.end(contents);
 }catch(err){
  if(!response.headersSent)response.writeHead(err.code==='ENOENT'?404:500);
  response.end();
 }
}).listen(port,'127.0.0.1',()=>console.log('AEROSPORT demo: http://127.0.0.1:'+port+'/'));
