// Accounts. One interface, two homes:
//  "server"  the real game server (server.js) keeps accounts, sessions and password resets
//  "device"  the preview: accounts live only in this browser, and passwords are kept only as salted hashes
const RULES={
  name:v=>/^[A-Za-z0-9_-]{3,16}$/.test(v)?'':'Use 3 to 16 letters or numbers (hyphens and underscores are fine)',
  email:v=>v.length<=254&&/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(v)?'':'Enter a full email address, like name@example.com',
  password:v=>v.length<8?'Use at least 8 characters':v.length>128?'Use 128 characters or fewer':''
};
const fail=(message,field)=>Object.assign(new Error(message),{field});

/** base is '' on the game's own website, where a cookie remembers you. The app keeps a token instead. */
function server(base){
  const KEY='hh-online',app=!!base;let saved={};if(app)try{saved=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
  const keep=d=>{if(app&&d.token){saved={token:d.token,name:d.player.name};try{localStorage.setItem(KEY,JSON.stringify(saved))}catch{}}return d.player};
  const call=async(path,body)=>{
    let r;try{r=await fetch(base+'/api/'+path,{method:body?'POST':'GET',headers:{...(body?{'Content-Type':'application/json'}:{}),...(saved.token?{Authorization:'Bearer '+saved.token}:{})},...(body?{body:JSON.stringify(body)}:{})})}
    catch{throw Object.assign(fail('Can’t reach the game server. Check your connection and try again.'),{offline:true})}
    const d=await r.json().catch(()=>({}));if(!r.ok)throw fail(d.error||'Something went wrong. Try again.',d.field);return d};
  const forget=()=>{saved={};if(app)try{localStorage.removeItem(KEY)}catch{}};
  return{kind:'server',get token(){return saved.token},ws:(base||location.origin).replace(/^http/,'ws')+'/play',
    async me(){if(app&&!saved.token)return null;try{const p=(await call('me')).player;if(!p)forget();return p}catch(e){if(e.offline&&saved.name)return{name:saved.name};throw e}},
    free:async n=>(await call('name?n='+encodeURIComponent(n))).free,
    join:async f=>keep(await call('join',f)),login:async f=>keep(await call('login',f)),leave:async()=>{try{await call('logout',{})}finally{forget()}},
    forgot:email=>call('forgot',{email}),reset:async(token,password)=>keep(await call('reset',{token,password}))};
}

function device(){
  const KEY='hh-accounts',SES='hh-session',ROUNDS=600000;
  const read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch{return[]}};
  const put=(k,v)=>{try{localStorage.setItem(k,v)}catch{throw fail('This browser isn’t letting the game save. Turn off private browsing and try again.')}};
  const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
  const hash=async(pw,salt)=>{const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);
    return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt),iterations:ROUNDS},k,256))};
  const same=(a,b)=>a.toLowerCase()===b.toLowerCase(),show=a=>({name:a.name});
  return{kind:'device',
    async me(){let id;try{id=localStorage.getItem(SES)}catch{}const a=id&&read().find(a=>a.id===id);return a?show(a):null},
    async free(n){return!read().some(a=>same(a.name,n))},
    async join({name,email,password}){
      const clash=()=>{const all=read();if(all.some(a=>same(a.name,name)))throw fail('That name is taken','name');
        if(all.some(a=>same(a.email,email)))throw fail('That email already has an account. Log in instead.','email');return all};
      clash();const salt=hex(crypto.getRandomValues(new Uint8Array(16))),h=await hash(password,salt),all=clash();
      const a={id:hex(crypto.getRandomValues(new Uint8Array(16))),name,email,salt,hash:h};
      put(KEY,JSON.stringify([...all,a]));put(SES,a.id);return show(a)},
    async login({email,password}){const a=read().find(a=>same(a.email,email)),h=await hash(password,a?.salt||'none');
      if(!a||h!==a.hash)throw fail('Email or password doesn’t match');put(SES,a.id);return show(a)},
    async leave(){try{localStorage.removeItem(SES)}catch{}},
    async remove(email){const all=read(),rest=all.filter(a=>!same(a.email,email));
      if(rest.length===all.length)throw fail('No account with that email on this device','email');put(KEY,JSON.stringify(rest));await this.leave()}
  };
}
export{RULES};
// online.json names the internet server the app should use. Empty means there isn't one yet.
let base=null;if(document.querySelector('meta[name="hh-accounts"]')?.content==='server')base='';
else if(window.hh)try{const u=(await(await fetch('online.json',{cache:'no-cache'})).json()).server;if(/^https:\/\/[\w.-]+$/.test(u)||/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(u))base=u}catch{}
export const accounts=base!==null?server(base):device();
/** How to reach an online game: 'public' drops you into one, 'new' makes a private one, or give a friend's code. */
export const onlineGame=room=>accounts.kind!=='server'?null:{online:true,connect:async()=>(await import('./game/net.js')).connect({url:accounts.ws,token:accounts.token,name:'',room})};
