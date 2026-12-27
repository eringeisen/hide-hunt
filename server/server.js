// Hide and Hunt game server: serves the game and keeps player accounts.
// It also runs the online rounds (arena.js). Needs Node 22.13 or newer. Settings are in README.md.
import http from'node:http';import fs from'node:fs';import path from'node:path';import crypto from'node:crypto';
import{promisify}from'node:util';import{makeArena}from'./arena.js';import{DatabaseSync}from'node:sqlite';
const env=process.env,PORT=+env.PORT||3000,HERE=import.meta.dirname,WEB=fs.existsSync(path.join(HERE,'public'))?path.join(HERE,'public'):path.join(HERE,'..','game');
const BASE=(env.BASE_URL||(env.RAILWAY_PUBLIC_DOMAIN&&'https://'+env.RAILWAY_PUBLIC_DOMAIN)||env.RENDER_EXTERNAL_URL||`http://localhost:${PORT}`).replace(/\/$/,''),SECURE=BASE.startsWith('https:'),ORIGIN=new URL(BASE).origin;
// The desktop app's own window. It can't use cookies here, so it carries a token instead.
const APP=new Set([47801,47811,47821].map(p=>'http://127.0.0.1:'+p)),known=o=>o===ORIGIN||APP.has(o);
const DAY=864e5,scrypt=promisify(crypto.scrypt),SC={N:131072,r:8,p:1,maxmem:256*1024*1024};

fs.mkdirSync(env.DATA_DIR||path.join(HERE,'data'),{recursive:true});
const db=new DatabaseSync(path.join(env.DATA_DIR||path.join(HERE,'data'),'players.db'));
db.exec(`PRAGMA journal_mode=WAL;PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS players(id TEXT PRIMARY KEY,name TEXT NOT NULL COLLATE NOCASE UNIQUE,email TEXT NOT NULL COLLATE NOCASE UNIQUE,pass TEXT NOT NULL,created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY,player TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS resets(hash TEXT PRIMARY KEY,player TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,expires INTEGER NOT NULL);`);
const one=(q,...a)=>db.prepare(q).get(...a),run=(q,...a)=>db.prepare(q).run(...a);
const sha=t=>crypto.createHash('sha256').update(t).digest('hex'),rnd=()=>crypto.randomBytes(32).toString('hex');

class Oops extends Error{constructor(code,msg,field){super(msg);this.code=code;this.field=field}}
// scrypt uses 128 MB a time, so only a few run at once
let running=0;const line=[];
async function slow(f){if(running>=3){if(line.length>40)throw new Oops(503,'The server is busy. Try again in a moment.');await new Promise(r=>line.push(r))}running++;try{return await f()}finally{running--;line.shift()?.()}}
const hashPw=async(pw,salt=crypto.randomBytes(16).toString('hex'))=>salt+':'+(await slow(()=>scrypt(pw,salt,64,SC))).toString('hex');
const okPw=async(pw,saved)=>{const a=Buffer.from(await hashPw(pw,saved.split(':')[0])),b=Buffer.from(saved);return a.length===b.length&&crypto.timingSafeEqual(a,b)};
const DUMMY=await hashPw(rnd());

const hits=new Map();setInterval(()=>{const n=Date.now();for(const[k,v]of hits)if(v.until<n)hits.delete(k);run('DELETE FROM sessions WHERE expires<?',n);run('DELETE FROM resets WHERE expires<?',n)},6e4).unref();
function limit(key,max,mins){const n=Date.now();let h=hits.get(key);if(!h||h.until<n)hits.set(key,h={c:0,until:n+mins*6e4});if(++h.c>max)throw new Oops(429,'Too many tries. Wait a few minutes and try again.')}
const ipOf=q=>env.TRUST_PROXY==='1'&&q.headers['x-forwarded-for']?.split(',').pop().trim()||q.socket.remoteAddress;

const text=(v,k)=>{if(typeof v!=='string')throw new Oops(400,'Please fill this in',k);return v};
const nameOf=v=>{v=text(v,'name').trim();if(!/^[A-Za-z0-9_-]{3,16}$/.test(v))throw new Oops(400,'Use 3 to 16 letters or numbers (hyphens and underscores are fine)','name');return v};
const mailOf=v=>{v=text(v,'email').trim();if(v.length>254||!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(v))throw new Oops(400,'Enter a full email address, like name@example.com','email');return v};
const passOf=v=>{v=text(v,'password');if(v.length<8)throw new Oops(400,'Use at least 8 characters','password');if(v.length>128)throw new Oops(400,'Use 128 characters or fewer','password');return v};

const bearer=q=>/^Bearer ([0-9a-f]{64})$/.exec(q.headers.authorization||'')?.[1];
const COOKIE=(SECURE?'__Host-':'')+'hh',tokenOf=q=>q.headers.cookie?.split(/;\s*/).find(c=>c.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);
const bake=(s,v,age)=>s.setHeader('Set-Cookie',`${COOKIE}=${v}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${SECURE?'; Secure':''}`);
function open(s,p){const t=rnd();run('INSERT INTO sessions VALUES(?,?,?)',sha(t),p.id,Date.now()+30*DAY);if(s.app)return{player:{name:p.name},token:t};bake(s,t,30*86400);return{player:{name:p.name}}}
// The one way any part of the game should find out who is asking
const byToken=t=>t?one('SELECT p.id,p.name FROM sessions s JOIN players p ON p.id=s.player WHERE s.hash=? AND s.expires>?',sha(t),Date.now()):undefined;
export const whoIs=q=>byToken(bearer(q)||tokenOf(q));

async function mail(to,link){
  const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json'},
    body:JSON.stringify({from:env.MAIL_FROM,to:[to],subject:'Set a new Hide and Hunt password',text:`Use this link to set a new password. It works once, for the next hour.\n\n${link}\n\nIf you didn't ask for this, ignore this email and your password stays the same.`})});
  if(!r.ok)console.error('Reset email failed',r.status)}

const api={
  'GET health':()=>({ok:true,...arena.stats()}),
  'GET me':q=>{const p=whoIs(q);return{player:p?{name:p.name}:null}},
  'GET name':(q,s,b,u)=>{limit('name'+ipOf(q),120,5);return{free:!one('SELECT 1 FROM players WHERE name=?',nameOf(u.searchParams.get('n')))}},
  'POST join':async(q,s,b)=>{
    const name=nameOf(b.name),email=mailOf(b.email),pw=passOf(b.password);limit('join'+ipOf(q),20,60);
    if(one('SELECT 1 FROM players WHERE name=?',name))throw new Oops(409,'That name is taken','name');
    if(one('SELECT 1 FROM players WHERE email=?',email))throw new Oops(409,'That email already has an account. Log in instead.','email');
    const p={id:crypto.randomUUID(),name},h=await hashPw(pw);
    try{run('INSERT INTO players VALUES(?,?,?,?,?)',p.id,name,email,h,Date.now())}
    catch(e){if(/UNIQUE/.test(e.message))throw /email/.test(e.message)?new Oops(409,'That email already has an account. Log in instead.','email'):new Oops(409,'That name is taken','name');throw e}
    return open(s,p)},
  'POST login':async(q,s,b)=>{
    const email=text(b.email,'email').trim().slice(0,254),pw=text(b.password,'password').slice(0,129);
    limit('login'+ipOf(q),30,15);limit('login:'+email.toLowerCase(),10,15);
    const p=one('SELECT * FROM players WHERE email=?',email);
    if(!await okPw(pw,p?.pass||DUMMY)||!p)throw new Oops(401,'Email or password doesn’t match');
    hits.delete('login:'+email.toLowerCase());return open(s,p)},
  'POST logout':(q,s)=>{const t=bearer(q)||tokenOf(q);if(t)run('DELETE FROM sessions WHERE hash=?',sha(t));bake(s,'',0);return{}},
  'POST forgot':(q,s,b)=>{
    if(!env.RESEND_API_KEY||!env.MAIL_FROM)throw new Oops(503,'Password emails aren’t set up yet');
    const email=mailOf(b.email);limit('forgot'+ipOf(q),10,60);limit('forgot:'+email.toLowerCase(),3,60);
    const p=one('SELECT id,email FROM players WHERE email=?',email);
    if(p){const t=rnd();run('DELETE FROM resets WHERE player=?',p.id);run('INSERT INTO resets VALUES(?,?,?)',sha(t),p.id,Date.now()+36e5);mail(p.email,`${BASE}/#reset-${t}`).catch(e=>console.error('Reset email failed',e.message))}
    return{}},
  'POST reset':async(q,s,b)=>{
    limit('reset'+ipOf(q),20,60);const pw=passOf(b.password),h=await hashPw(pw);
    const x=db.prepare('DELETE FROM resets WHERE hash=? AND expires>? RETURNING player').get(sha(text(b.token)),Date.now());
    if(!x)throw new Oops(400,'That link has expired. Ask for a new one.');
    run('UPDATE players SET pass=? WHERE id=?',h,x.player);run('DELETE FROM sessions WHERE player=?',x.player);
    return open(s,one('SELECT id,name FROM players WHERE id=?',x.player))}
};

const TYPE={html:'text/html; charset=utf-8',js:'text/javascript',webp:'image/webp',mp4:'video/mp4',woff2:'font/woff2',mp3:'audio/mpeg',json:'application/json'};
const CSP="default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; worker-src 'self'; connect-src 'self' ws: wss:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'";
async function body(q){if(!/^application\/json\b/.test(q.headers['content-type']||''))throw new Oops(415,'Send JSON');
  let n=0;const c=[];for await(const d of q){if((n+=d.length)>4096)throw new Oops(413,'Too much data');c.push(d)}
  try{const v=JSON.parse(Buffer.concat(c));if(v&&typeof v==='object')return v}catch{}throw new Oops(400,'Send JSON')}
const srv=http.createServer(async(q,s)=>{
  s.setHeader('X-Content-Type-Options','nosniff');s.setHeader('Referrer-Policy','no-referrer');s.setHeader('Content-Security-Policy',CSP);if(SECURE)s.setHeader('Strict-Transport-Security','max-age=31536000');
  const json=(c,d)=>{s.writeHead(c,{'Content-Type':'application/json','Cache-Control':'no-store'});s.end(JSON.stringify(d))};
  try{
    const u=new URL(q.url,'http://x');
    if(u.pathname.startsWith('/api/')){
      const from=q.headers.origin;if(APP.has(from)){s.app=true;s.setHeader('Access-Control-Allow-Origin',from);s.setHeader('Vary','Origin');s.setHeader('Access-Control-Allow-Headers','content-type, authorization');if(q.method==='OPTIONS')return s.writeHead(204,{'Access-Control-Max-Age':'600'}).end()}
      const f=Object.hasOwn(api,q.method+' '+u.pathname.slice(5))&&api[q.method+' '+u.pathname.slice(5)];if(!f)return json(404,{error:'Not found'});
      if(q.method==='POST'&&from&&!known(from))throw new Oops(403,'Open the game from its own address');
      return json(200,await f(q,s,q.method==='POST'?await body(q):null,u))}
    if(q.method!=='GET'&&q.method!=='HEAD')return json(405,{error:'Not allowed'});
    const file=path.normalize(path.join(WEB,decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname))),ext=path.extname(file).slice(1);
    if(!file.startsWith(WEB+path.sep)||!TYPE[ext]||!fs.existsSync(file))return json(404,{error:'Not found'});
    let d=fs.readFileSync(file);if(ext==='html')d=Buffer.from(String(d).replace('name="hh-accounts" content="device"','name="hh-accounts" content="server"'));
    s.writeHead(200,{'Content-Type':TYPE[ext],'Content-Length':d.length,'Cache-Control':/^(html|js)$/.test(ext)?'no-cache':'public, max-age=86400'});s.end(q.method==='HEAD'?undefined:d);
  }catch(e){if(e instanceof Oops)return json(e.code,{error:e.message,field:e.field});if(e instanceof URIError)return json(400,{error:'Bad address'});console.error(e);json(500,{error:'Something went wrong. Try again.'})}
});
const arena=await makeArena({web:WEB,srv,whoIs,byToken,known,ipOf});
srv.listen(PORT,()=>console.log(`Hide and Hunt is running at ${BASE}`));
