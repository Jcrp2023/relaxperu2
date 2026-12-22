import {randomUUID,createHmac,timingSafeEqual} from 'node:crypto';
const limits={type:15,name:95,email:150,phone:32,title:115,category:100,date:120,place:160,price:100,audience:140,map:360,media:360,social:360,link:360,message:1000};
export function validate(body){
 if(!body||body.trap||body.consent!==true)return;
 const data={};
 for(const [k,max] of Object.entries(limits)){
  const s=body[k]??'';
  if(typeof s!=='string'||s.length>max)return;
  data[k]=s.trim();
 }
 if(!['contacto','eventos','turismo','alianzas','publicidad','correccion'].includes(data.type)||!data.name||!data.title||data.message.length<10||!/^\S+@[^@\s]+\.[^@\s]+$/.test(data.email))return;
 if(['eventos','turismo'].includes(data.type)&&['category','place','date','price','link','audience'].some(k=>!data[k]))return;
 if(data.type==='correccion'&&!data.link)return;
 for(const k of ['link','media','map','social'])if(data[k]){
  try{const u=new URL(data[k]);if(u.protocol!=='https:'||u.username||u.password)return}catch{return}
 }
 return data;
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');
 const {KV_REST_API_URL:url,KV_REST_API_TOKEN:token,RELAX_ADMIN_KEY:key}=process.env;
 const fail=n=>res.status(n).json({ok:false});
 if(process.env.VERCEL_ENV && process.env.VERCEL_ENV!=='production')return fail(503);
 if(!url?.startsWith('https://')||!token||!key||key.length<32)return fail(503);
 async function db(...args){
  const r=await fetch(url,{method:'POST',headers:{authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(args),signal:AbortSignal.timeout(5000)});
  const j=await r.json();if(!r.ok||j.error)throw Error();return j.result;
 }
 try{
  if(req.method!=='GET'&&!/^application\/json\b/.test(req.headers['content-type']||''))return fail(415);
  const day=(n=0)=>new Date(Date.now()-18000000-86400000*n).toISOString().slice(0,10);
 if(req.method==='GET' && req.query?.popular==='1'){
   const days=Array.from({length:7},(_,i)=>'rp:views:'+day(i));
   const rows=await db('EVAL',"local r={};for i,k in ipairs(KEYS) do r[i]=redis.call('ZRANGE',k,0,-1,'WITHSCORES') end;return r",7,...days);
   const totals=new Map();
   for(const row of rows)for(let i=0;i<row.length;i+=2)totals.set(row[i],(totals.get(row[i])||0)+Number(row[i+1]));
   const ids=[...totals.keys()].sort((a,b)=>totals.get(b)-totals.get(a)).slice(0,30);
   res.setHeader('Cache-Control','public, max-age=60, s-maxage=300');
   return res.json({ids:Array.isArray(ids)?ids:[]});
 }
 if(req.method==='POST' && req.query?.view==='1'){
   const id=req.body?.id;
   if(typeof id!=='string'||!/^[a-z0-9-]{1,220}$/.test(id))return fail(400);
   const bucket=createHmac('sha256',key).update(req.headers['x-real-ip']||'unknown').digest('hex');
   await db('EVAL',"local n=redis.call('SADD',KEYS[1],ARGV[1]); if n==1 then if redis.call('SCARD',KEYS[1])==1 then redis.call('EXPIRE',KEYS[1],60) end;if redis.call('SCARD',KEYS[1])<=30 and redis.call('ZCARD',KEYS[2])<5000 then redis.call('ZINCRBY',KEYS[2],1,ARGV[1]);redis.call('EXPIRE',KEYS[2],604800) end end;return n",2,'rp:seen:'+bucket,'rp:views:'+day(),id);
   return res.status(204).end();
 }
 const actions=['ficha','entradas','fuente','publicidad','solicitudes','comerciales','turismo'];
 if(req.method==='POST'&&req.query?.metric==='1'){
  const action=req.body?.action;
  if(!['ficha','entradas','fuente','publicidad','turismo'].includes(action))return fail(400);
  const bucket=createHmac('sha256',key).update(req.headers['x-real-ip']||'unknown').digest('hex');
  await db('EVAL',"local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],60) end; if n<=45 then redis.call('HINCRBY',KEYS[2],ARGV[1],1);redis.call('EXPIRE',KEYS[2],1728000) end;return n",2,'rp:click:'+bucket,'rp:day:'+day(),action);
  return res.status(204).end();
 }
 if(req.method==='POST'){
   const fields=validate(req.body);if(!fields)return fail(400);
   const client=createHmac('sha256',key).update(req.headers['x-real-ip']||req.socket?.remoteAddress||'unknown').digest('hex');
   const n=await db('EVAL',"local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],600) end;return n",1,'rp:limit:'+client);
   if(n>8)return fail(429);
   const id=randomUUID(),now=Date.now(),record={id,created:new Date(now).toISOString(),status:'pendiente',...fields};
   const ok=await db('EVAL',"redis.call('ZREMRANGEBYSCORE',KEYS[1],0,ARGV[1]-2592000000);redis.call('ZADD',KEYS[1],ARGV[1],ARGV[2]);redis.call('HINCRBY',KEYS[3],'solicitudes',1);if ARGV[4]=='publicidad' or ARGV[4]=='alianzas' then redis.call('HINCRBY',KEYS[3],'comerciales',1) end;redis.call('EXPIRE',KEYS[3],1728000);return redis.call('SET',KEYS[2],ARGV[3],'EX',2592000)",3,'rp:index','rp:'+id,'rp:day:'+day(),now,id,JSON.stringify(record),fields.type);
   if(ok!=='OK')return fail(503);
   // The stored request remains accessible even if email delivery fails.
   const {RESEND_API_KEY:api,RELAX_FROM:from}=process.env;
   if(api && from && /^[a-z0-9._+-]+@(?:[a-z0-9-]+\.)*relaxperu\.com$/i.test(from)){
    try{
     const day=new Date(now).toISOString().slice(0,10);
     const count=await db('EVAL',"local n=redis.call('INCR',KEYS[1]);if n==1 then redis.call('EXPIRE',KEYS[1],172800) end;return n",1,'rp:notice:'+day);
     if(count<=80){
      const mail=await fetch('https://api.resend.com/emails',{method:'POST',signal:AbortSignal.timeout(3500),
       headers:{'Content-Type':'application/json',Authorization:'Bearer '+api,'Idempotency-Key':id},
       body:JSON.stringify({from,to:['contacto@relaxperu.com'],subject:'RelaxPerú · '+fields.type+' · '+id.slice(0,8),
        text:'Nueva solicitud '+id+' disponible en https://www.relaxperu.com/revision.html'})});
      if(!mail.ok)console.warn('Aviso no aceptado',mail.status);
     }
    }catch{console.warn('Aviso no confirmado')}
   }
   return res.status(201).json({id});
  }
  const a=Buffer.from(req.headers.authorization||''),b=Buffer.from('Bearer '+key);
  if(a.length!==b.length||!timingSafeEqual(a,b))return fail(401);
  if(req.method==='GET'){
   if(req.query?.summary==='1'){
    const dates=Array.from({length:15},(_,i)=>day(i));
    const counts=await db('EVAL',"local r={};for i,k in ipairs(KEYS) do r[i]=redis.call('HMGET',k,unpack(ARGV)) end;return r",dates.length,...dates.map(d=>'rp:day:'+d),...actions);
    return res.json({dates,counts});
   }
   const offset=Math.max(0,parseInt(req.query?.offset,10)||0);
   const ids=await db('ZREVRANGEBYSCORE','rp:index','+inf',Date.now()-2592000000,'LIMIT',offset,51);
   const rows=ids.length?await db('MGET',...ids.slice(0,50).map(id=>'rp:'+id)):[];
   return res.json({rows:rows.filter(Boolean).map(s=>JSON.parse(s)),more:ids.length>50});
  }
  if(req.method!=='PATCH')return fail(405);
  const {id,status}=req.body||{};
  if(!/^[a-f0-9-]{36}$/.test(id)||!['aprobada','rechazada','pendiente','contactada','cerrada'].includes(status))return fail(400);
  const result=await db('EVAL',"local v=redis.call('GET',KEYS[1]);if not v then return 0 end;local o=cjson.decode(v);o.status=ARGV[1];return redis.call('SET',KEYS[1],cjson.encode(o),'KEEPTTL')",1,'rp:'+id,status);
  return result?res.json({ok:true}):fail(404);
 }catch{return fail(503)}
}
