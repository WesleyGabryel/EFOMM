// Site-hosted persistence. Access identity is supplied by Sites dispatch, never by the client body.
const MAX_BYTES=8*1024*1024;
const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
const json=(payload,status=200)=>new Response(JSON.stringify(payload),{status,headers});
const error=(message,status)=>json({error:message},status);
const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
function validateState(state){
 if(!object(state)||state.schema!==1||!object(state.profile)||!object(state.settings)||!object(state.routine)||!Array.isArray(state.attempts)||!Array.isArray(state.sessions)||!Array.isArray(state.writings))throw new Error('Formato de progresso inválido.');
 if(state.attempts.length>100000||state.sessions.length>30000||state.writings.length>1000)throw new Error('Limite de registros atingido. Exporte uma cópia do progresso.');
 return state;
}
function split(text){
 const parts=[];
 for(let i=0;i<text.length;){let end=Math.min(text.length,i+250000);if(end<text.length&&text.charCodeAt(end-1)>=0xD800&&text.charCodeAt(end-1)<=0xDBFF)end--;parts.push(text.slice(i,end));i=end}
 return parts;
}
async function read(db,owner){
 const result=await db.prepare('SELECT h.revision,h.write_id,h.updated_at,c.part,c.payload FROM progress_heads h JOIN progress_chunks c ON h.owner_id=c.owner_id AND h.revision=c.revision WHERE h.owner_id=? ORDER BY c.part').bind(owner).all();
 if(!result.results?.length)return {exists:false,revision:0,state:null,writeId:null};
 const rows=result.results,first=rows[0];
 if(rows.some((r,i)=>r.part!==i||r.revision!==first.revision))throw Error('Registros inconsistentes');
 return {exists:true,revision:first.revision,state:JSON.parse(rows.map(r=>r.payload).join('')),writeId:first.write_id,updatedAt:first.updated_at};
}
async function put(db,owner,body){
 if(!object(body)||!Number.isSafeInteger(body.revision)||body.revision<0||typeof body.writeId!=='string'||!/^[a-zA-Z0-9-]{8,100}$/.test(body.writeId))return error('Revisão inválida.',400);
 let state;try{state=validateState(body.state)}catch(e){return error(e.message,400)}
 const payload=JSON.stringify(state);
 if(new TextEncoder().encode(payload).byteLength>MAX_BYTES)return error('Progresso acima do limite de 8 MB. Exporte uma cópia e entre em contato antes de continuar.',413);
 const existing=await read(db,owner);
 if(existing.writeId===body.writeId)return json({ok:true,revision:existing.revision,writeId:body.writeId,updatedAt:existing.updatedAt});
 if(existing.revision!==body.revision)return error('Seu progresso foi atualizado em outro dispositivo. A cópia local foi preservada; recarregue para ver a versão da nuvem.',409);
 const rev=body.revision+1,writeId=body.writeId,now=new Date().toISOString(),parts=split(payload);
 const head=body.revision===0?db.prepare('INSERT OR IGNORE INTO progress_heads (owner_id,revision,write_id,updated_at) VALUES (?,?,?,?)').bind(owner,rev,writeId,now):db.prepare('UPDATE progress_heads SET revision=?,write_id=?,updated_at=? WHERE owner_id=? AND revision=?').bind(rev,writeId,now,owner,body.revision);
 const statements=[head,...parts.map((p,i)=>db.prepare('INSERT OR IGNORE INTO progress_chunks (owner_id,revision,part,payload) SELECT ?,?,?,? WHERE EXISTS (SELECT 1 FROM progress_heads WHERE owner_id=? AND revision=? AND write_id=?)').bind(owner,rev,i,p,owner,rev,writeId)),db.prepare('DELETE FROM progress_chunks WHERE owner_id=? AND revision<? AND EXISTS (SELECT 1 FROM progress_heads WHERE owner_id=? AND revision=? AND write_id=?)').bind(owner,rev,owner,rev,writeId)];
 await db.batch(statements);
 const after=await db.prepare('SELECT revision,write_id,updated_at FROM progress_heads WHERE owner_id=?').bind(owner).first();
 if(after?.write_id!==writeId)return error('Seu progresso foi atualizado em outro dispositivo. Nenhum dado remoto foi substituído.',409);
 return json({ok:true,revision:after.revision,writeId,updatedAt:after.updated_at});
}
async function dailyLessons(request,db,url){
 if(request.method==='GET'){
  const result=await db.prepare('SELECT payload FROM daily_lessons ORDER BY day DESC LIMIT 90').bind().all();
  return json({items:(result.results||[]).map(r=>JSON.parse(r.payload))});
 }
 if(request.method!=='POST')return error('Método não permitido.',405);
 if(request.headers.has('Origin')&&request.headers.get('Origin')!==url.origin)return error('Origem não autorizada.',403);
 if(!request.headers.get('content-type')?.startsWith('application/json'))return error('Tipo inválido.',415);
 const text=await request.text();if(text.length>16000)return error('Conteúdo muito longo.',413);
 let body;try{body=JSON.parse(text)}catch{return error('JSON inválido.',400)}
 if(!object(body)||!/^\d{4}-\d{2}-\d{2}$/.test(body.day)||!['mat','fis','por','eng','red','mot'].includes(body.subject)||!['zero','base','intermediário','avançado'].includes(body.level))return error('Data, matéria ou nível inválido.',400);
 const entry={day:body.day,subject:body.subject,level:body.level};
 for(const [key,max] of [['title',160],['lesson',3000],['question',1000],['solution',4000]]){
  if(typeof body[key]!=='string'||!body[key].trim()||body[key].length>max)return error('Campo inválido: '+key,400);
  entry[key]=body[key].trim();
 }
 if(body.source){
  try{const src=new URL(body.source);if(src.protocol!=='https:'||src.username||src.password||String(body.source).length>1200)throw Error();entry.source=src.href}catch{return error('Fonte inválida.',400)}
 }
 await db.batch([db.prepare('INSERT OR IGNORE INTO daily_lessons(day,payload) VALUES (?,?)').bind(entry.day,JSON.stringify(entry))]);
 const row=await db.prepare('SELECT payload FROM daily_lessons WHERE day=?').bind(entry.day).first();
 return json({ok:true,item:JSON.parse(row.payload)});
}

export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(!url.pathname.startsWith('/api/')){
   if(env.ASSETS)return env.ASSETS.fetch(request);
   return new Response('Arquivo não encontrado.',{status:404});
  }
  // This educational feed contains no user-owned or sensitive records. The confirmed owner-private
  // Sites access boundary allows unattended service access; do not enable on a public Site.
  if(url.pathname==='/api/daily-lesson'){
   if(!env.DB)return error('Banco de dados indisponível.',503);
   try{return await dailyLessons(request,env.DB,url)}catch{return error('Não foi possível acessar as novidades.',503)}
  }
  const owner=request.headers.get('oai-authenticated-user-id');
  if(!owner)return error('Entre pela sua conta do ChatGPT.',401);
  if(!env.DB)return error('Banco de dados da nuvem indisponível.',503);
  if(request.method!=='GET'&&request.headers.get('Origin')!==url.origin)return error('Origem não autorizada.',403);
  try{
   if(url.pathname==='/api/status'&&request.method==='GET')return json({authenticated:true,setup:false,preview:true,cloud:true,email:null});
   if(url.pathname==='/api/state'&&request.method==='GET')return json(await read(env.DB,owner));
   if(url.pathname==='/api/state'&&request.method==='PUT'){
    if(!request.headers.get('content-type')?.startsWith('application/json'))return error('Tipo inválido.',415);
    const len=Number(request.headers.get('content-length')||0);if(len>MAX_BYTES+4096)return error('Progresso excede o limite do banco.',413);
    const text=await request.text();if(new TextEncoder().encode(text).byteLength>MAX_BYTES+4096)return error('Progresso excede o limite do banco.',413);
    let body;try{body=JSON.parse(text)}catch{return error('JSON inválido.',400)}return await put(env.DB,owner,body);
   }
   return error('Função não disponível.',404);
  }catch(e){console.error('EFOMM persistence:',e?.name||'Error');return error('Não foi possível acessar o banco de dados. Sua cópia local continua disponível.',503)}
 }
};
