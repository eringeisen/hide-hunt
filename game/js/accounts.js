// Accounts. One interface, two homes:
//  "server"  the real game server (server.js) keeps accounts, sessions and password resets
//  "device"  the preview: accounts live only in this browser, and passwords are kept only as salted hashes
const RULES={
  name:v=>/^[A-Za-z0-9_-]{3,16}$/.test(v)?'':'Use 3 to 16 letters or numbers (hyphens and underscores are fine)',
  email:v=>v.length<=254&&/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(v)?'':'Enter a full email address, like name@example.com',
  password:v=>v.length<8?'Use at least 8 characters':v.length>128?'Use 128 characters or fewer':''
};
const fail=(message,field)=>Object.assign(new Error(message),{field});

function server(){
  const call=async(path,body)=>{
    let r;try{r=await fetch('/api/'+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})}
    catch{throw fail('Can’t reach the game server. Check your connection and try again.')}
    const d=await r.json().catch(()=>({}));if(!r.ok)throw fail(d.error||'Something went wrong. Try again.',d.field);return d};
  return{kind:'server',me:async()=>(await call('me')).player,free:async n=>(await call('name?n='+encodeURIComponent(n))).free,
    join:async f=>(await call('join',f)).player,login:async f=>(await call('login',f)).player,leave:()=>call('logout',{}),
    forgot:email=>call('forgot',{email}),reset:async(token,password)=>(await call('reset',{token,password})).player};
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
export const accounts=document.querySelector('meta[name="hh-accounts"]')?.content==='server'?server():device();
