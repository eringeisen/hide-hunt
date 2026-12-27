// Join, log in, reset, and the waiting room.
import{accounts,RULES,onlineGame}from'./accounts.js';
const $=i=>document.getElementById(i),root=document.documentElement,online=accounts.kind==='server';
const VIEWS={
  join:{head:'Create your account',fields:['name','email','password'],go:'Create account',links:['login']},
  login:{head:'Log in',fields:['email','password'],go:'Log in',links:['forgot','join']},
  forgot:online?{head:'Forgot your password?',note:'Enter your email and we’ll send a link to set a new one.',fields:['email'],go:'Send link',links:['login']}
    :{head:'Forgot your password?',note:'Reset emails start when the game goes online. In this preview, you can remove the account from this device and create it again.',fields:['email'],go:'Remove account from this device',links:['login']},
  reset:{head:'Set a new password',fields:['password'],go:'Save and log in',links:['login']}};
const LINKS={login:'I already have an account',join:'Create an account',forgot:'Forgot password?'};
let enter=()=>{};let after=null;export const onEnter=f=>{enter=f},who=()=>player,logIn=then=>{after=then;show('login')};
let view='',player=null,busy=false,token='',ask=0;

const err=(f,m='')=>{const e=$(f+'-err');e.textContent=m;$(f).setAttribute('aria-invalid',!!m)};
const say=(m='',good)=>{$('form-msg').textContent=m;$('form-msg').className=good?'good':''};
function label(){for(const e of document.querySelectorAll('.pname'))e.textContent=player?.name||'';
  $('enter-new').hidden=!!player;$('enter-back').hidden=!player}
export function show(v){
  view=v;const V=VIEWS[v];root.dataset.panel=V?'form':'';$('form').hidden=!V;
  if(!V)return;
  $('form-head').textContent=V.head;$('form-note').textContent=V.note||(v==='join'&&!online?'Preview: your account is saved only in this browser.':'');$('form-note').hidden=!$('form-note').textContent;
  for(const f of['name','email','password']){$(f).closest('label').hidden=!V.fields.includes(f);err(f)}
  $('name-hint').textContent='';$('password').value='';$('password').type='password';$('peek').textContent='Show';$('peek').setAttribute('aria-pressed','false');
  $('password').autocomplete=v==='login'?'current-password':'new-password';
  $('form-go').textContent=V.go;say();
  $('form-links').replaceChildren(...V.links.map(k=>{const b=document.createElement('button');b.type='button';b.textContent=LINKS[k];if(k==='login'&&v!=='join')b.textContent='Back to log in';b.onclick=()=>show(k);return b}));
  $(V.fields[0]).focus({preventScroll:true});
}
function check(f){const v=$(f).value.trim();
  if(f==='password')return view==='login'?($('password').value?'':'Enter your password'):RULES.password($('password').value);return RULES[f](v)}

$('name').oninput=()=>{err('name');const n=$('name').value.trim(),mine=++ask;$('name-hint').textContent='';
  if(check('name'))return;
  setTimeout(async()=>{if(mine!==ask)return;try{const ok=await accounts.free(n);if(mine!==ask)return;ok?$('name-hint').textContent='Available':err('name','That name is taken')}catch{}},350)};
for(const f of['name','email','password'])$(f).addEventListener('blur',()=>{if($(f).value&&view!=='login')err(f,$(f+'-err').textContent==='That name is taken'?'That name is taken':check(f))});
for(const f of['email','password'])$(f).addEventListener('input',()=>{err(f);say()});
$('peek').onclick=()=>{const s=$('password').type==='password';$('password').type=s?'text':'password';$('peek').textContent=s?'Hide':'Show';$('peek').setAttribute('aria-pressed',s)};

$('form').onsubmit=async e=>{
  e.preventDefault();if(busy)return;const V=VIEWS[view],bad=V.fields.filter(f=>{const m=check(f);err(f,m);return m});
  if(bad.length){$(bad[0]).focus();return}
  const d={name:$('name').value.trim(),email:$('email').value.trim(),password:$('password').value};
  busy=true;$('form-go').disabled=true;say(view==='forgot'?'Working...':'Checking...',true);
  try{
    if(view==='forgot'){
      if(online){await accounts.forgot(d.email);say('If that email has an account, a link is on its way.',true)}
      else{await accounts.remove(d.email);player=null;label();show('join');say('Account removed. You can create it again now.',true)}
    }else{
      player=view==='join'?await accounts.join(d):view==='login'?await accounts.login({email:d.email,password:d.password}):await accounts.reset(token,d.password);
      if(token){token='';history.replaceState(null,'',location.pathname)}
      $('password').value='';label();show('');if(after){const f=after;after=null;f()}else enter(player,onlineGame('public'));
    }
  }catch(x){say();if(x.field&&V.fields.includes(x.field)){err(x.field,x.message);$(x.field).focus()}else say(x.message||'Something went wrong. Try again.')}
  busy=false;$('form-go').disabled=false;
};
$('do-join').onclick=()=>show('join');$('do-login').onclick=()=>show('login');$('do-back').onclick=()=>enter(player,onlineGame('public'));$('do-alone').hidden=!online;$('do-alone').onclick=()=>enter(player||{name:'Survivor'},null);
$('close').onclick=()=>{after=null;show('')};
$('leave').onclick=async()=>{try{await accounts.leave()}catch{}player=null;label();show('')};
addEventListener('keydown',e=>{if(e.key==='Escape'&&root.dataset.mode==='home'&&root.dataset.panel)show('')});

const m=/^#reset-([a-f0-9]{64})$/.exec(location.hash);if(online&&m)token=m[1];
export const resetting=()=>!!token;
label();accounts.me().then(p=>{player=p;label()}).catch(()=>{});
// A new version reloads the page: put back what was typed, never the password
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({name:$('name').value,email:$('email').value}));
hot?.ready?.(d=>{if(d?.name)$('name').value=d.name;if(d?.email)$('email').value=d.email});
