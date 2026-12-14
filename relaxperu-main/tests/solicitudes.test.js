import test from 'node:test';
import assert from 'node:assert/strict';
import handler,{validate} from '../api/solicitudes.js';
const body={name:'Prueba',title:'Ensayo',message:'Mensaje de prueba',email:'a@example.org',consent:true,type:'contacto'};
test('No aceptar datos incompletos ni estados elegidos por la persona solicitante',()=>{
 for(const bad of [{type:'eventos'},{type:'turismo'},{type:'otro'},{consent:false},{email:'x'},{link:'javascript:foo'},{trap:'spam'}])assert.equal(validate({...body,...bad}),undefined);
 assert.equal(validate({...body,status:'aprobada'}).status,undefined);
});
test('Falla cerrada, autorización y recepción con almacenamiento simulado',async()=>{
 const res={setHeader(){},status(n){this.code=n;return this},json(v){this.value=v}};
 const req={headers:{'content-type':'application/json'},method:'GET'};
 delete process.env.RELAX_ADMIN_KEY;await handler(req,res);assert.equal(res.code,503);
 Object.assign(process.env,{RELAX_ADMIN_KEY:'x'.repeat(32),UPSTASH_REDIS_REST_TOKEN:'test',UPSTASH_REDIS_REST_URL:'https://example.org'});
 await handler(req,res);assert.equal(res.code,401);
 let calls=0;global.fetch=async(_,opts)=>{const a=JSON.parse(opts.body);calls++;return {ok:true,json:async()=>({result:calls===1?1:'OK'})}};
 await handler({...req,body,method:'POST'},res);assert.equal(res.code,201);assert.ok(res.value.id);assert.equal(calls,2)
});
