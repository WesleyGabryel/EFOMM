import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { randomBytes, randomUUID, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { mkdirSync, readFileSync, statSync, chmodSync } from 'node:fs';
import { homedir } from 'node:os';
import { resolve, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { initialState, sanitizeState } from '../public/engine.js';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'../public');
const dataDir=resolve(process.env.EFOMM_DATA_DIR || resolve(homedir(),'.local/share/wesley-efomm'));
mkdirSync(dataDir,{recursive:true,mode:0o700});chmodSync(dataDir,0o700);
const db=new DatabaseSync(resolve(dataDir,'estudos.sqlite'));
chmodSync(resolve(dataDir,'estudos.sqlite'),0o600);
db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS account(id INTEGER PRIMARY KEY CHECK(id=1),email TEXT NOT NULL UNIQUE,salt TEXT NOT NULL,password TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY,expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS study(id INTEGER PRIMARY KEY CHECK(id=1),json TEXT NOT NULL,revision INTEGER NOT NULL DEFAULT 0);
`);
const getAccount=()=>db.prepare('SELECT * FROM account WHERE id=1').get();
const random=()=>randomBytes(32).toString('base64url');
let setupCode=getAccount()?null:randomBytes(12).toString('hex');
const hash=s=>createHash('sha256').update(s).digest('hex');
const passHash=(password,salt)=>scryptSync(password,salt,64).toString('hex');
function equal(a,b){const x=Buffer.from(String(a)),y=Buffer.from(String(b));return x.length===y.length&&timingSafeEqual(x,y)}
const validEmail=e=>typeof e==='string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)&&e.length<255;
const sessions=86400*30*1000;
const attempts=new Map();
function throttle(key){const now=Date.now();const old=attempts.get(key)||{n:0,until:now+15*60*1000};const a=old.until<now?{n:0,until:now+15*60*1000}:old;if(a.n>=8)return false;a.n++;attempts.set(key,a);return true}
function cookie(req){return (req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith('efomm_session='))?.split('=')[1]}
function authenticated(req){const token=cookie(req);if(!token||token.length>128)return false;return !!db.prepare('SELECT hash FROM sessions WHERE hash=? AND expires>?').get(hash(token),Date.now())}
function newSession(res){const token=random();db.prepare('DELETE FROM sessions WHERE expires<=?').run(Date.now());db.prepare('INSERT INTO sessions(hash,expires) VALUES(?,?)').run(hash(token),Date.now()+sessions);res.setHeader('Set-Cookie',`efomm_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${sessions/1000}`)}
function reply(res,status,body){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(body))}
async function body(req){if(!String(req.headers['content-type']||'').startsWith('application/json'))throw Object.assign(new Error('JSON obrigatório.'),{status:415});let size=0;const chunks=[];for await(const chunk of req){size+=chunk.length;if(size>32_000_000)throw Object.assign(new Error('Solicitação grande demais.'),{status:413});chunks.push(chunk)}try{return JSON.parse(Buffer.concat(chunks).toString()||'{}')}catch{throw Object.assign(new Error('JSON inválido.'),{status:400})}}
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.json':'application/json; charset=utf-8','.ico':'image/x-icon','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json; charset=utf-8'};
function security(res){res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Cross-Origin-Resource-Policy','same-origin');res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; frame-src https://www.youtube-nocookie.com; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'")}
let port=Number(process.env.PORT||4177);
const server=http.createServer(async(req,res)=>{
 security(res);
 try{
  const allowed=new Set([`127.0.0.1:${port}`,`localhost:${port}`]);
  if(!allowed.has(req.headers.host))return reply(res,403,{error:'Acesso permitido apenas via localhost.'});
  const url=new URL(req.url,`http://127.0.0.1:${port}`);
  if(req.method!=='GET'&&req.method!=='HEAD'){
   const origin=req.headers.origin;
   if(origin&&!allowed.has(new URL(origin).host))return reply(res,403,{error:'Origem não autorizada.'});
   if(req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin'&&req.headers['sec-fetch-site']!=='none')return reply(res,403,{error:'Requisição externa bloqueada.'});
  }
  if(url.pathname==='/api/status'&&req.method==='GET')return reply(res,200,{setup:!getAccount(),authenticated:authenticated(req),email:authenticated(req)?getAccount()?.email:null});
  if(url.pathname==='/api/setup'&&req.method==='POST'){
   if(getAccount())return reply(res,409,{error:'Conta já configurada.'});
   if(!throttle('setup'))return reply(res,429,{error:'Muitas tentativas. Aguarde 15 minutos.'});
   const b=await body(req);if(!setupCode||!equal(b.code,setupCode))return reply(res,403,{error:'Código de configuração incorreto. Veja o terminal.'});
   if(!validEmail(b.email)||typeof b.password!=='string'||b.password.length<12||b.password.length>200)return reply(res,400,{error:'Informe e-mail válido e senha de 12 a 200 caracteres.'});
   if(getAccount())return reply(res,409,{error:'Conta já configurada.'});
   const salt=random();db.exec('BEGIN IMMEDIATE');try{db.prepare('INSERT INTO account(id,email,salt,password) VALUES(1,?,?,?)').run(b.email.trim().toLowerCase(),salt,passHash(b.password,salt));db.prepare('INSERT INTO study(id,json,revision) VALUES(1,?,0)').run(JSON.stringify(initialState()));db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}
   setupCode=null;newSession(res);return reply(res,200,{ok:true});
  }
  if(url.pathname==='/api/login'&&req.method==='POST'){
   if(!throttle('login'))return reply(res,429,{error:'Muitas tentativas. Aguarde 15 minutos.'});
   const b=await body(req),a=getAccount();if(!a||typeof b.password!=='string'||b.password.length>200||typeof b.email!=='string'||!equal(a.email,b.email.trim().toLowerCase())||!equal(a.password,passHash(b.password,a.salt)))return reply(res,401,{error:'E-mail ou senha incorretos.'});
   attempts.delete('login');newSession(res);return reply(res,200,{ok:true});
  }
  if(url.pathname==='/api/logout'&&req.method==='POST'){
   if(cookie(req))db.prepare('DELETE FROM sessions WHERE hash=?').run(hash(cookie(req)));
   res.setHeader('Set-Cookie','efomm_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');return reply(res,200,{ok:true});
  }
  if(url.pathname.startsWith('/api/')){
   if(!authenticated(req))return reply(res,401,{error:'Entre na sua conta.'});
   if(url.pathname==='/api/state'&&req.method==='GET'){
    const row=db.prepare('SELECT * FROM study WHERE id=1').get();return reply(res,200,{state:JSON.parse(row.json),revision:row.revision});
   }
   if(url.pathname==='/api/state'&&req.method==='PUT'){
    const b=await body(req);let state;try{state=sanitizeState(b.state)}catch(e){return reply(res,400,{error:e.message})}
    if(!Number.isInteger(b.revision))return reply(res,400,{error:'Revisão inválida.'});
    const result=db.prepare('UPDATE study SET json=?,revision=revision+1 WHERE id=1 AND revision=?').run(JSON.stringify(state),b.revision);
    if(!result.changes)return reply(res,409,{error:'Dados atualizados em outra aba. Recarregue antes de salvar.'});
    return reply(res,200,{ok:true,revision:b.revision+1});
   }
   if(url.pathname==='/api/password'&&req.method==='POST'){
    const b=await body(req),a=getAccount();
    if(!throttle('password'))return reply(res,429,{error:'Aguarde para tentar novamente.'});
    if(typeof b.current!=='string'||b.current.length>200||!equal(a.password,passHash(b.current,a.salt)))return reply(res,403,{error:'Senha atual incorreta.'});
    if(typeof b.password!=='string'||b.password.length<12||b.password.length>200)return reply(res,400,{error:'Escolha uma senha de 12 a 200 caracteres.'});
    const salt=random();db.prepare('UPDATE account SET salt=?,password=? WHERE id=1').run(salt,passHash(b.password,salt));db.exec('DELETE FROM sessions');newSession(res);attempts.delete('password');return reply(res,200,{ok:true});
   }
   return reply(res,404,{error:'Rota não encontrada.'});
  }
  if(req.method!=='GET'&&req.method!=='HEAD')return reply(res,405,{error:'Método não permitido.'});
  const pathname=url.pathname==='/'?'/index.html':url.pathname;
  const path=resolve(root,'.'+decodeURIComponent(pathname));
  if(!path.startsWith(root+'/')||!MIME[extname(path)])return reply(res,404,{error:'Não encontrado.'});
  try{if(!statSync(path).isFile())throw Error();const content=readFileSync(path);res.writeHead(200,{'Content-Type':MIME[extname(path)],'Cache-Control':'no-cache'});res.end(req.method==='HEAD'?undefined:content)}catch{return reply(res,404,{error:'Arquivo não encontrado.'})}
 }catch(e){if(e.status)return reply(res,e.status,{error:e.message});console.error(e.message);return reply(res,500,{error:'Falha no servidor. Confira o terminal.'})}
});
server.listen(port,'127.0.0.1',()=>{port=server.address().port;console.log(`\nWesley rumo à aprovação EFOMM: http://127.0.0.1:${port}\nDados: ${dataDir}`);if(setupCode)console.log(`\nPrimeiro acesso: código único ${setupCode}\nUse-o no navegador para criar sua conta. Não compartilhe.\n`)});
