// Playing together on one Wi-Fi network. The desktop app can start a game and spot others;
// a browser that opened the host's address can join that one game.
const $=i=>document.getElementById(i);
import{chosenMap}from'./pick.js';
export function setupLan({enter,hh,show,who,logIn,onlineGame}){
  const guest=document.querySelector('meta[name="hh-lan"]')?.content==='guest',root=document.documentElement;
  const mem={get(){try{return localStorage.getItem('hh-lan-name')||''}catch{return''}},set(v){try{localStorage.setItem('hh-lan-name',v)}catch{}}};
  const msg=t=>{$('lan-msg').textContent=t||''};
  const online=!!onlineGame('new'),wifi=!!hh?.lan||guest;$('net-part').hidden=!online;$('wifi-head').hidden=!online;$('wifi-part').hidden=!wifi;
  const open=t=>{if(!online&&!wifi){$('news').textContent=t||'';return}show('');root.dataset.panel='form';$('lan').hidden=false;$('net-in').hidden=!who();$('net-out').hidden=!!who();$('lan-name').value||=who()?.name||mem.get();msg(t);$(online?who()?'net-new':'net-login':'lan-name').focus({preventScroll:true});if(hh?.lan)hh.lan.look(true)};
  const close=()=>{$('lan').hidden=true;root.dataset.panel='';msg();hh?.lan?.look(false)};
  const us=()=>document.querySelector('[name=lan-who]:checked')?.value==='us';try{if(localStorage.getItem('hh-lan-who')==='us')document.querySelector('[name=lan-who][value=us]').checked=true}catch{}
  const name=()=>{const n=$('lan-name').value.trim();if(!/^[A-Za-z0-9_-]{3,16}$/.test(n)){msg('Pick a player name with 3 to 16 letters or numbers.');$('lan-name').focus();return''}mem.set(n);return n};
  const go=(n,opts)=>{close();enter({name:n},opts)};
  const reach=async a=>(await import('./game/net.js')).connect(a);
  const join=url=>{const n=name();if(n)go(n,{connect:()=>reach({url,name:n})})};
  function address(v){v=v.trim().replace(/^\w+:\/\//,'').replace(/\/.*$/,'');if(!/^[\w.-]+(:\d{1,5})?$/.test(v))return'';return'ws://'+(v.includes(':')?v:v+':47800')+'/play'}
  $('lan').onsubmit=async e=>{
    e.preventDefault();if(guest)return join((location.protocol==='https:'?'wss://':'ws://')+location.host+'/play');
    const n=name();if(!n)return;msg();const only=us();try{localStorage.setItem('hh-lan-who',only?'us':'mix')}catch{}
    try{const h=await hh.lan.host(n);go(n,{address:h.address,connect:()=>reach({host:true,url:h.url,name:n,only,map:chosenMap()}),done:()=>hh.lan.stop(),failed:()=>hh.lan.stop()})}catch(x){msg('Couldn’t start a game on this network. '+(x.message||''))}
  };
  $('lan-join').onclick=()=>{const u=address($('lan-addr').value);u?join(u):msg('That doesn’t look like an address. It should look like 192.168.1.20')};
  $('lan-addr').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('lan-join').click()}};
  $('lan-close').onclick=close;$('do-lan').onclick=()=>open();$('do-lan').hidden=!online&&!wifi;
  const play=room=>{close();enter(who(),onlineGame(room))};$('net-new').onclick=()=>play('new');$('net-login').onclick=()=>{close();logIn(()=>open())};
  $('net-join').onclick=()=>{const c=$('net-code').value.toUpperCase().replace(/[^A-Z]/g,'');c.length===5?play(c):msg('A code has five letters.')};$('net-code').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('net-join').click()}};
  for(const b of['do-join','do-login'])$(b).addEventListener('click',()=>{$('lan').hidden=true});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('lan').hidden&&root.dataset.mode==='home')close()});
  if(guest){$('lan-head').textContent='Join this game';$('lan-go').textContent='Join the game';$('lan-more').hidden=$('lan-games').hidden=$('lan-who').hidden=$('map-lan').hidden=$('map-home').hidden=true;$('do-lan').textContent='Join the game';$('do-lan').className='main';$('enter-new').style.display=$('enter-back').style.display='none'}
  const list=games=>{const box=$('lan-games');box.replaceChildren(...games.map(g=>{const b=document.createElement('button');b.type='button';const s=document.createElement('small');b.textContent='Join '+g.name+'’s game';s.textContent=g.players+(g.players===1?' player':' players');b.append(s);b.onclick=()=>join('ws://'+g.ip+':'+g.port+'/play');return b}));
    if(!games.length){const p=document.createElement('p');p.textContent='No games on this Wi-Fi yet. Start one, or wait for one to appear here.';box.append(p)}};
  if(hh?.lan){list([]);hh.lan.found(list)}
  return{open,close};
}
