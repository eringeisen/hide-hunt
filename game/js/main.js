import{makeStage}from'./stage.js';
import{makeSound}from'./sound.js';
import{show,resetting,onEnter,who,logIn}from'./join.js';
import{onlineGame}from'./accounts.js';
import{setupLan}from'./lan.js';
import{mapPicker,chosenMap}from'./pick.js';
import{setupUpdates}from'./updates.js';
import{controls}from'./game/keys.js';

// What to download, and how big each file is, comes from version.json, so the bar measures real bytes.
let FILES={},WORLD={};
const OPENING=['hide.webp','hunt.webp','worn.webp','plant.webp','plant-depth.webp','street.webp','street-depth.webp','trailer.mp4'];
async function manifest(){const r=await fetch('version.json',{cache:'no-cache'});if(!r.ok)throw Error('version.json '+r.status);const m=(await r.json()).files,size=p=>m[p]?.size||1;
  FILES=Object.fromEntries(OPENING.map(f=>['media/'+f,size('media/'+f)]));WORLD=Object.fromEntries(Object.keys(m).filter(p=>/^media\/(world\/|(voice|sfx)\/.*\.mp3$)/.test(p)&&!/light(-dir|-open)?\.webp$/.test(p)).map(p=>[p,size(p)]))}
// each map's light comes in when that map is first played
const lightFile=async n=>{const r=await fetch('media/world/'+n);if(!r.ok)throw Error(n+' '+r.status);return r.blob()};
const TIPS=['You are never as alone as you think.','Listen carefully. Footsteps travel.','A closed door doesn’t mean an empty room.','The environment is your greatest advantage.','When the siren sounds, the hunt begins.','Every hiding place has a weakness.','The last survivor wins.','Stay quiet. Stay hidden.'];

const $=i=>document.getElementById(i),root=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mem={get(k){try{return localStorage.getItem('hh-'+k)}catch{return null}},set(k,v){try{localStorage.setItem('hh-'+k,v)}catch{}}};
const sound=makeSound(),hh=window.hh||null;let vol=clamp0(+(mem.get('volume')??.9)),muted=false;sound.set(vol);
function clamp0(v){return v>=0&&v<=1?v:.9}
for(const e of['pointerdown','keydown','touchend'])addEventListener(e,()=>sound.wake(),{capture:true,passive:true});
let stage=null;try{stage=makeStage($('stage'))}catch(e){console.warn(e)}
if(!stage)root.classList.add('flat');
let mode='load',modeAt=0,clock=()=>performance.now()/1000;
const set=m=>{mode=m;modeAt=clock();root.dataset.mode=m};
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=v=>v*v*(3-2*v),lerp=(a,b,k)=>a+(b-a)*k;

// ---------- loading ----------
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0),DECODE=.04;
let got={},prepared=0,shown=0;
const real=()=>sum(got)/(sum(FILES)||1)*(1-DECODE)+prepared*DECODE;
async function pull(path,got_=got,SIZE=FILES){
  const r=await fetch(path);if(!r.ok)throw Error(path+' '+r.status);
  const type={mp4:'video/mp4',mp3:'audio/mpeg',json:'application/json'}[path.split('.').pop()]||'image/webp',parts=[];got_[path]=0;
  if(r.body?.getReader){const rd=r.body.getReader();for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);got_[path]=Math.min(SIZE[path],got_[path]+value.length)}}
  else parts.push(await r.arrayBuffer());
  got_[path]=SIZE[path];return new Blob(parts,{type});
}
async function still(n){
  const[a,b]=await Promise.all([pull(`media/${n}.webp`),pull(`media/${n}-depth.webp`)]);
  if(!stage)return;const[i,d]=await Promise.all([createImageBitmap(a),createImageBitmap(b)]);stage.depth(n,d);stage.image(n,i);
}
async function getTrailer(){
  const v=document.createElement('video');v.playsInline=true;v.preload='auto';v.src=URL.createObjectURL(await pull('media/trailer.mp4'));
  await new Promise(r=>{v.onloadeddata=r;v.onerror=r;setTimeout(r,8000);v.load()});
  if(v.readyState>=2&&stage){trailer=v;stage.clip('trailer',v)}   // if it can't play here, the game goes straight to the title
}
const say=s=>{if($('status').textContent!==s)$('status').textContent=s};
async function load(){
  got={};prepared=0;$('retry').hidden=true;
  try{
    say('Initializing environment...');await manifest();
    const face=n=>pull(`media/${n}.webp`).then(b=>new Promise(r=>{const i=$(n);i.onload=i.onerror=r;i.src=URL.createObjectURL(b)}));
    await Promise.all([face('hide'),face('hunt'),pull('media/worn.webp'),still('plant')]);
    root.classList.add('lit');
    say('Loading world...');
    await still('street');await getTrailer();
    say('Preparing operation...');
    if(stage)for(const n of['street','plant'])stage.draw({a:{name:n},light:0});
    await document.fonts.ready;prepared=1;
  }catch(e){console.warn(e);say('Connection lost');$('retry').hidden=false}
}
$('retry').onclick=e=>{e.stopPropagation();going?enter(player,line):load()};

// ---------- into the warehouse ----------
// The world starts downloading while the title is up, so joining is quick
let going=false,ggot={},ready3=0,world=null,play3=null,blobs=null,player=null;
function fetchWorld(){return blobs??=Promise.all(Object.keys(WORLD).map(async p=>[p.split('/').pop(),await pull(p,ggot,WORLD)])).then(Object.fromEntries).catch(e=>{blobs=null;throw e})}
const greal=()=>sum(ggot)/sum(WORLD)*.8+ready3*.2;
let line=null;   // how to reach a shared game, or null to play alone
async function enter(p=player,to=null){
  if(!stage){$('tip').textContent='This browser can’t draw the game. Try a current version of Chrome, Edge or Safari on a computer.';return}
  line=to;player=p;going=true;shown=0;if(!world)ready3=0;$('retry').hidden=true;set('load');sound.start();sound.inside(true);say('Loading world...');
  try{
    const b=await fetchWorld();say('Preparing operation...');
    const[{makeWorld},{startGame}]=await Promise.all([import('./game/render.js'),import('./game/play.js')]);ready3=.3;
    if(!world){world=await makeWorld($('world'),b,lightFile);ready3=.6}
    const voices=Object.fromEntries(Object.entries(b).filter(([k])=>k.endsWith('.mp3')).map(([k,v])=>[k.slice(0,-4),v]));
    let net=null;if(line){say('Synchronizing players...');try{net=await line.connect()}catch(e){line.failed?.(e.message);onLeave(e.message);return}}
    play3=await startGame({world,voices,sound,name:player.name,onLeave,net,address:line?.address,map:chosenMap()});play3.tick(0);await world.bring(play3.game.map);ready3=1;
  }catch(e){console.warn(e);say('Connection lost');$('retry').hidden=false}
}
function onLeave(why){play3=null;going=false;line?.done?.();line=null;sound.inside(false);set('home');shown=1;if(why)lan.open(why)}
onEnter((p,to)=>enter(p,to));
mapPicker();
const lan=setupLan({enter,hh,show,who,logIn,onlineGame});setupUpdates(hh);controls(()=>dispatchEvent(new Event('hh-keys')));

// ---------- trailer ----------
// One finished film, cut only from the game's own footage, with its sound inside it.
const FOCUS=[[1.5,0.46],[5.0,0.55],[10.125,0.5],[12.708,0.4],[14.708,0.5],[18.0,0.55],[20.417,0.5],[22.625,0.5],[26.833,0.52],[28.833,0.5],[30.083,0.5],[31.5,0.5],[32.5,0.45],[33.458,0.6],[34.292,0.5]]; // when each shot starts, and what to keep in view on tall screens
const CARDS=[[8.208,10.125,'The world ended.'],[25.125,26.833,'The hunt remains.']];
let seen=mem.get('seen')==='1',trailer=null;
function play(){
  if(!trailer)return home();
  set('film');$('skip').hidden=!seen;sound.duck(true);
  trailer.muted=muted;trailer.volume=vol;trailer.currentTime=0;
  trailer.play().catch(()=>{trailer.muted=true;return trailer.play()}).catch(()=>{if(mode==='film')home()});   // blocked sound still shows the film
}
function home(){
  trailer?.pause();$('card').textContent='';$('card').style.opacity=0;seen=true;mem.set('seen','1');set('home');
  sound.duck(false);sound.siren(.2,7.5);sound.boom(.9);fetchWorld().catch(()=>{});
}
function film(){
  if(trailer.ended){home();return{light:0}}
  const t=trailer.currentTime,card=CARDS.find(c=>t>=c[0]&&t<c[1]),el=$('card');
  if(card){if(el.textContent!==card[2])el.textContent=card[2];const k=(t-card[0])/(card[1]-card[0]);el.style.opacity=clamp(Math.min(k*5,(1-k)*5));el.style.letterSpacing=.04+.05*k+'em'}else el.style.opacity=0;
  const x=FOCUS.findLast(f=>t>=f[0])?.[1]??.5;
  return{a:{name:'trailer',x,y:.5,zoom:1},fog:.35};
}

// ---------- title screen ----------
const wide=()=>innerWidth/innerHeight>1.15;
const HOLD=15,VIEW={ // where the camera rests, on wide screens and on tall ones
  plant:[[.43,.46,1.13],[.61,.5,1.02]],street:[[.37,.47,1.3],[.52,.5,1.02]]};
const mouse={x:0,y:0,sx:0,sy:0};
addEventListener('pointermove',e=>{mouse.x=e.clientX/innerWidth*2-1;mouse.y=e.clientY/innerHeight*2-1});
function view(n,t){const[x,y,z]=VIEW[n][wide()?0:1];return{name:n,x,y,zoom:z*(calm?1:1.035-.035*Math.cos(t*.16))}}
function title(t){
  const names=['plant','street'],i=Math.floor(t/HOLD),k=clamp((t%HOLD-(HOLD-2.4))/2.4);
  return{a:view(names[i%2],t),b:k>0?view(names[(i+1)%2],t):null,mix:ease(k),light:ease(clamp(t/1.3))*(1-.25*Math.exp(-t*2)),alarm:t<8?Math.pow(.5+.5*Math.sin(t*2.6),2)*clamp((8-t)/3)*clamp(t):0,fog:1.1};
}

// ---------- every frame ----------
let last=clock(),litAt=0,dim=1;
function frame(){
  const now=clock(),dt=clamp(now-last,0,.1),t=now-modeAt;last=now;
  if(mode==='game'){play3?.tick(dt);return}
  mouse.sx+=(mouse.x-mouse.sx)*dt*2.5;mouse.sy+=(mouse.y-mouse.sy)*dt*2.5;
  let f;
  if(mode==='load'||mode==='ready'){
    const r=going?greal():real();shown=Math.min(r,shown+dt*Math.max(.25,(r-shown)*3)); // glides toward the true figure, never past it
    const p=Math.floor(shown*100+1e-6);
    $('pct').textContent=p+'%';$('fill').style.transform=`scaleX(${shown})`;$('bar').setAttribute('aria-valuenow',p);
    $('figure').style.setProperty('--p',shown);
    if(mode==='load'&&shown>=.9999&&going){if(play3)set('game')}
    else if(mode==='load'&&shown>=.9999){say('Operation ready');set('ready');$('go').focus({preventScroll:true})}
    if(root.classList.contains('lit')&&!litAt)litAt=now;
    f={a:{name:'plant',x:.42,y:.42,zoom:1.25},light:litAt?.5*ease(clamp((now-litAt)/1.6)):0,blur:2.6,fog:1};
  }else if(mode==='film')f=film();else f=title(t);
  if(stage){
    dim+=((mode==='home'&&root.dataset.panel?.length?.62:1)-dim)*Math.min(1,dt*3);f.light=(f.light??1)*dim;f.t=calm?20:now;f.px=(f.px||0)+(calm?0:mouse.sx*.009+Math.sin(now*.23)*.005);f.py=(f.py||0)+(calm?0:mouse.sy*.007+Math.cos(now*.19)*.003);
    stage.draw(f);
  }
}
let run=true;const spin=()=>{if(run)frame();requestAnimationFrame(spin)};

// ---------- controls ----------
function begin(){if(mode!=='ready')return;sound.start();if(resetting()){home();show('reset')}else calm?home():play()}
$('go').onclick=begin;
if(matchMedia('(pointer:coarse)').matches)for(const i of['go','start'])$(i).textContent='Tap to begin';
const skip=()=>{if(mode==='film'&&!$('skip').hidden)home()};
$('skip').onclick=skip;
$('again').onclick=()=>{sound.start();play()};
function loudness(v,m=muted){vol=v;muted=m;sound.set(m?0:v);if(trailer){trailer.volume=v;trailer.muted=m}mem.set('volume',v);
  for(const e of document.querySelectorAll('.vol')){e.value=Math.round(v*100);e.style.setProperty('--v',m?0:v)}for(const b of document.querySelectorAll('.mute'))b.textContent=m?'Turn sound on':'Mute'}
for(const e of document.querySelectorAll('.vol'))e.oninput=()=>{sound.start();loudness(e.value/100,false)};
for(const b of document.querySelectorAll('.mute'))b.onclick=()=>{sound.start();loudness(vol||.9,!muted)};
for(const b of document.querySelectorAll('.testsound'))b.onclick=()=>{if(muted||vol<.1)loudness(.9,false);sound.test()};
loudness(vol);
if(document.fullscreenEnabled){$('full').hidden=false;
  $('full').onclick=()=>(document.fullscreenElement?document.exitFullscreen():root.requestFullscreen()).catch(()=>{$('full').hidden=true});
  document.onfullscreenchange=()=>{$('full').textContent=document.fullscreenElement?'Exit full screen':'Full screen'}}
addEventListener('keydown',e=>{
  if(mode==='game')return;
  if(e.ctrlKey||e.metaKey||e.altKey||['Tab','Shift','Control','Alt','Meta'].includes(e.key))return;
  if(e.target.closest?.('nav')&&(e.key==='Enter'||e.key===' '))return;
  if(mode==='ready'){e.preventDefault();begin()}else if(mode==='film'&&(e.key==='Escape'||e.key===' '||e.key==='Enter')){e.preventDefault();skip()}});

let tip=Math.floor(Math.random()*TIPS.length);
const nextTip=()=>{const q=$('tip');q.classList.add('out');setTimeout(()=>{tip=(tip+1)%TIPS.length;q.textContent=TIPS[tip];q.classList.remove('out')},700)};
$('tip').textContent=TIPS[tip];setInterval(nextTip,6500);

window.hideAndHunt={enter,sound,get match(){return play3},get world(){return world},tick:()=>frame(),at(m,t){run=false;const base=1000;clock=()=>base;mode=m;root.dataset.mode=m;modeAt=base-t;last=base-.05;if(m==='film'&&trailer){trailer.pause();trailer.currentTime=t}frame()},play,home}; // lets a still of any moment be checked
set('load');load();spin();
