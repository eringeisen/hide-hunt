// One player's view of a game: controls, screen text, camera, and what they hear.
import{Game,RULES,SPOTS,ray,NAMES}from'./sim.js';
import{MAPS}from'./maps.js';
import{gait}from'./render.js';
import{makeSounds}from'./sounds.js';
import{action,label,ACTIONS}from'./keys.js';
const $=i=>document.getElementById(i),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,k)=>a+(b-a)*k,hyp=Math.hypot,ease=v=>v*v*(3-2*v);
const angle=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
const HIDE={locker:[1,.34,1.5],tarp:[2,.68,.72],crate:[3,.66,.9],desk:[4,.45,.5],table:[2,.42,.55],bin:[5,.82,.95],trunk:[5,.3,.74],seat:[4,.3,.95],bed:[4,.42,.3],pump:[6,.5,1.2]};
const WORD={desk:'Hide under the desk',table:'Crawl under the table',bed:'Hide under the bed',seat:'Hide in the back seat',pump:'Squeeze between the pumps'};
const OPEN={locker:'Open the locker',tarp:'Lift the tarp',crate:'Open the crate',bin:'Open the dumpster',trunk:'Open the trunk'};
const SHUT={locker:'Shut the locker',tarp:'Pull the tarp down',crate:'Close the crate',bin:'Close the dumpster',trunk:'Shut the trunk'};
const LOOK={locker:'Search the locker',tarp:'Look under the tarp',crate:'Search the crate',desk:'Look under the desk',table:'Look under the table',bed:'Look under the bed',seat:'Search the seats',trunk:'Search the trunk',bin:'Search the dumpster',pump:'Look between the pumps'};

export async function startGame({world:w,voices,sound,name,onLeave,net,address,map='random'}){
  const bus=sound.bus(),fx=bus?await makeSounds(bus.c,bus.out,bus.hall,voices):null;
  const shared=!!net,game=net?net.game:new Game({map}),KEY='me';let me=net?net.me:game.join(name,KEY);if(net)name=net.name;
  const keys={},st={yaw:me.yaw,pitch:0,crouch:false,eye:1.66,bob:0,torch:true,free:false,paused:true,started:false,over:false,alarm:0,breath:0,ex:0,heart:0,fear:0,hint:0,fade:0,white:.9,red:0,room:1,glow:0,flick:null,next:0,reach:0,tx:0,ty:0};
  // ---------- the things that move ----------
  const M4=w.T.Matrix4,rot=new M4(),bodies=game.bodies.map(()=>({m:w.body(),ph:0,cr:0,sp:0,yaw:0})),arms=w.arms();
  let doors=[],lids=[],props=[],chain=[],heavy=[],gates=[],still=[],shown='',site=null;
  /** Put the right place on screen, with everything in it that moves. */
  function furnish(){for(const m of[...doors,...lids,...props,...chain,...heavy,...gates,...still])if(m)w.scene.remove(m);game.here();shown=game.map;site=MAPS[shown];st.fade=0;w.setMap(shown);
    doors=game.doors.map(d=>w.door(d));lids=SPOTS.map(s=>s.lid?w.lid(s):null);props=game.props.map(p=>w.prop(p.kind));chain=game.chains.map(()=>w.chain());heavy=game.movers.map(m=>{const v=w.mover(m);v.px=m.x;v.pz=m.z;return v});gates=game.gates.map(g=>w.gate(g));
    still=site.dummies.map((d,i)=>{const m=w.body(),u=m.material.uniforms;u.uModel.value.makeRotationY(d.yaw).setPosition(d.x,d.y,d.z);u.uWipe.value=-.2;const g=gait(0,0,0,i*2.7,{seed:i,turn:[0,.5,-.45,.2][i%4],reach:d.pose===1?.95:0,nod:d.pose===2?.35:0});if(d.pose===2){g.rot[3][0]-=.5;g.rot[4][0]-=1.1}m.pose(g.rot,g.root);return m});w.compile()}
  furnish();const outdoors=()=>!!site.sky;
  const tv=new w.V3(),HANDS=[1,-1].map(q=>({w:new w.V3(q*.2,-.5,-.35),L:new w.V3(-q*.3,.2,-1),P:new w.V3(-q,-.5,0),e:new w.V3(q*.33,-.7,-.17),pose:'rest'}));
  const mine=()=>[...bodies.map(b=>b.m),arms,...doors,...lids.filter(Boolean),...props,...chain,...heavy,...gates,...still];
  const prev=()=>{for(const b of game.bodies){b.px=b.x;b.pz=b.z;b.pyy=b.y||0}for(const p of game.props){p.px=p.x;p.pz=p.z}};prev();

  // ---------- words on screen ----------
  let queue=[],showing=null;const say=(h,p='',team='',d=3.4,now=false)=>{const m={h,p,team,d,keep:now};if(now){queue=[];showing=null}queue.push(m)};
  function words(dt){const el=$('announce');if(!showing&&queue.length){showing=queue.shift();showing.t=0;$('an-h').textContent=showing.h;$('an-p').textContent=showing.p;el.dataset.team=showing.team;el.className='';void el.offsetWidth;el.className='on'}
    if(showing&&(showing.t+=dt)>(queue.length&&!showing.keep?Math.min(1.7,showing.d):showing.d)){el.className='off';if(showing.t>showing.d+.4||queue.length)showing=null}}
  const left=(n=game.hiders.length)=>{return n===1?'1 survivor left.':n+' survivors left.'};
  const tell=()=>game.phase==='wait'?say('Waiting for players','The round starts when one more person joins. Have a look around.','',5):me.team==='hide'?say('You are hiding',game.phase==='hide'?'Find somewhere to disappear.':left()+' Stay quiet.','hide',4):say('You are hunting',game.phase==='hide'?'Eyes closed until the siren.':left()+' Listen for them.','hunt',4);
  let tagged='';function hud(){
    const hide=me.team==='hide',n=game.hiders.length,T=Math.max(0,Math.ceil(game.left)),tm=`${Math.floor(T/60)}:${String(T%60).padStart(2,'0')}`;
    if(tagged!==me.team){tagged=me.team;$('hud-team').textContent=hide?'Hide':'Hunt';$('game').dataset.team=me.team}
    const idle=game.phase==='end'||game.phase==='wait';$('hud-time').textContent=idle?'':tm;$('hud-phase').textContent=game.phase==='wait'?'Waiting for one more person':game.phase==='hide'?'until the hunt begins':game.phase==='hunt'?(T<=RULES.lastCall?'final minute':'until time runs out'):'';
    $('hud-count').textContent=idle?'':`${n} hiding, ${game.hunters.length} hunting`;const pips=$('pips').children,here=game.bodies.filter(b=>b.team!=='out');for(let i=0;i<8;i++)pips[i].hidden=i>=here.length;here.sort((a,b)=>(a.team==='hunt')-(b.team==='hunt')||a.caughtAt-b.caughtAt).forEach((b,i)=>{pips[i].className=b.team+(b===me?' me':'')});
    const f=game.phase!=='end'&&!(game.phase==='hide'&&!hide)&&!me.searching?game.focus(me):null;let t='',sub='',key='use';
    if(f){if(f.type==='door'){t=f.door.to?'Close the door':'Open the door';sub=st.crouch?'Slow and quiet':'Crouch first to do it quietly'}else if(f.type==='hide'){if(f.spot.lid){t=(f.open?SHUT:OPEN)[f.spot.type];sub='Hold to hide inside'}else t=WORD[f.spot.type]}else if(f.type==='shut'){t=SHUT[f.spot.type];sub='Empty'}else if(f.type==='gate'){t=f.gate.to?'Lift the shutter':'Pull the shutter down';sub=st.crouch?'Slow and quiet':'Loud. Crouch first to do it quietly'}else if(f.type==='exit'){t='Climb out'}else{t=LOOK[f.spot.type]}}
    if(!t&&!me.searching&&!me.go&&!me.prone&&!(me.slide>0)&&me.spot==null&&game.phase!=='end'&&!(game.phase==='hide'&&!hide)&&(me.y-(me.floor||0))<.05){const g=game.hurdle(me);if(g){t=g.k==='ladder'?(g.y1>g.y0?'Climb up the ladder':'Climb down the ladder'):g.k==='mantle'?'Climb up':'Vault over';key='jump'}}$('prompt-k').textContent=label(key);
    $('prompt').hidden=!t&&!me.searching;if(t){$('prompt-t').textContent=t;$('prompt-s').textContent=sub}if(me.searching){$('prompt-t').textContent='Searching';$('prompt-s').textContent=''}$('prompt-bar').style.transform=`scaleX(${me.searching?me.searching.t/RULES.search:me.press?clamp((me.press.t-.06)/(RULES.hold-.06)):0})`;
    $('loud').style.setProperty('--v',clamp(me.loud/16));$('loud').hidden=!hide||game.phase==='end';
    $('dot').hidden=me.spot!=null||game.phase==='end';$('blind').hidden=!(game.phase==='hide'&&!hide);$('blind-t').textContent=T;
  }

  // ---------- what the building tells us ----------
  const chirp=(p,big)=>{sound.siren(big?.24:.13,big?8.5:3.6)};
  function hear(e){
    if(e.t==='noise'&&fx){const own=e.id===me.id,near=hyp(e.x-me.x,e.z-me.z);if(own)fx.play(e,true);else if(near<40){const r=game.reach(e.x,e.z,me.x,me.z,e.y>3?e.y-.3:0,me.y),q=Math.min(game.hush(e.x,e.z),game.hush(me.x,me.z));fx.play(e,false,{d:r.d+Math.min(30,(1/q-1)*3.6),near,echo:site.twist==='echo'})}}
    else if(e.t==='round'){if(shared&&e.wait)game.phase='wait';else{if(shared)game.phase='hide';fx?.say('hiding',.55,.6)}st.alarm=0;if(st.started){if(!shared)me=game.bodies.find(b=>b.key===KEY);st.yaw=me.yaw;st.pitch=0;st.crouch=st.prone=false;st.fade=0;st.over=false;if(e.map!==st.mapWas)say(NAMES[e.map],'','',2.2);st.mapWas=e.map;tell()}}
    else if(e.t==='hunt'){st.alarm=1;st.long=game.time+7;chirp(0,true);fx?.say('hunt',.6,2.6);say('The hunt begins','No one is safe.','hunt',3.6,true)}
    else if(e.t==='caught'){
      const own=e.id===me.id,by=e.by===me.id;st.alarm=1;sound.siren(.15,4.2);sound.boom(.75);
      if(own){st.crouch=st.prone=false;st.yaw=me.yaw;st.hit=game.time;say('You’re caught',e.byName+' found you. Now you hunt with them.','hunt',2.6,true);if(e.left>1)say('You are hunting',left(e.left)+' Listen for them.','hunt',3.4)}
      else say(e.name+' caught',(by?'You found them. ':'Another survivor has joined the hunt. ')+left(e.left),'hunt',3.6,true);
      if(e.left>1)fx?.say('left'+Math.min(6,e.left),.7,.5);
    }else if(e.t==='end'){
      st.over=true;st.endAt=game.time;st.alarm=1;chirp(0,true);const win=e.ids.includes(me.id);
      if(e.found){fx?.say('over',.6,2.2);say('Everyone found',win?'You win the round.':e.names[0]+' wins the round.','hunt',5,true)}else if(e.names.length===1){fx?.say('final',.65,2.2);say('Final survivor',win?name+'. That’s you.':e.names[0],'hide',5,true)}else{fx?.say('over',.6,2.2);say('Time’s up',(win?'You survived with ':'Still hidden: ')+e.names.filter(n=>!win||n!==name).join(', '),'hide',5,true)}
      say('Round complete','Preparing the next operation.','',3.5);
    }else if(e.t==='risk'&&e.id===me.id)[0,()=>note('The lights flicker. You’ve been here a while.'),()=>note('The building is giving you away. Move soon.'),()=>note('They know which area to search. Get out.')][e.stage]?.();
    else if(e.t==='fresh'&&e.id===me.id)note('New ground. The trail behind you is cold.',2.5);
    else if(e.t==='flicker')st.flick={...e,until:game.time+2.6};
    else if(e.t==='radio'){fx?.say('report',.4);if(me.team==='hunt')note('Movement reported near '+e.place+'.',7);else note('The speakers just reported movement near '+e.place+'.',5)}
    else if(e.t==='event'){if(e.kind==='outage'){fx?.flat('slam',.5,.6);fx?.say('power',.5,1.2);note('Power failure.',4)}else if(e.kind==='vent'){fx?.say('vent',.45,.4);wind(14);note(site.windNote||'The fans are roaring. It’s harder to hear anyone.',4.5)}
      else if(e.kind==='rumble'){fx?.flat('train',.9);note('A train somewhere in the dark. It covers every sound.',4.5)}
      else if(e.kind==='blackout'){fx?.flat('slam',.6,.55);fx?.say('power',.5,1.2);note('The power is out. Fifteen seconds of darkness.',5)}
      else if(e.kind==='shutters'){fx?.flat('alarm',.55);note('Emergency power. The security shutters are coming down.',5)}
      else if(e.kind==='wing'){fx?.flat('slam',.45,.6);note('Power failure in '+site.zones[e.arg].name+'.',4.5)}
      else if(e.kind==='bell'){fx?.flat('bell',.95);note('The bell. Nobody can hear you move.',3.5)}
      else if(e.kind==='fair'){fx?.flat('fair',.6);note('The carnival wakes up. Music hides your steps, but the lights can show you.',6)}}
    else if(e.t==='eventEnd'){if(e.kind==='shutters')note('The shutters are lifting.',3.5);else if(e.kind==='wing')note('The power is back.',3);else if(e.kind==='fair')note('The rides are slowing down.',3)}
    else if(e.t==='join'&&e.id!==me.id)note(e.name+' joined the game.',4);
    else if(e.t==='leave'&&e.id!==me.id)note(e.name+' left the game.',4);
    else if(e.t==='taken'&&e.id===me.id)note('Someone is already hiding in there.',2.2);
    else if(e.t==='empty'&&e.id===me.id)note('Empty.',1.4);
    else if(e.t==='spot'&&e.by===me.id&&me.spot!=null)st.yaw=SPOTS[me.spot].yaw;
  }
  let noteT=0;function note(t,d=4.5){$('note').textContent=t;$('note').className='on';noteT=d}
  function wind(d){if(!bus)return;const c=bus.c,b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime;s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=130;f.Q.value=.5;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.2,t+2);g.gain.setValueAtTime(.2,t+d-2.5);g.gain.linearRampToValueAtTime(0,t+d);s.connect(f).connect(g).connect(bus.out);s.start();s.stop(t+d+.1)}

  // ---------- hands on the controls ----------
  const down=e=>{if(st.paused){return}const k=action(e.code);if(k){e.preventDefault();if(!keys[k]&&(k==='use'||k==='jump'||k==='dodge'))me.in[k]=true;keys[k]=true}if(e.repeat)return;if(k==='crouch'){st.cAt=performance.now();if(st.prone){st.prone=false;st.crouch=true;st.cAt=0}else st.crouch=!st.crouch}if(k==='jump'&&(st.crouch||st.prone)&&!me.slide){me.in.jump=false;if(st.prone){st.prone=false;st.crouch=true}else st.crouch=false}if(k==='duck')st.crouch=true;if(k==='torch'){st.torch=!st.torch;fx?.flat('click',.12)}if(k==='help'){st.caps=!st.caps;try{localStorage.setItem('hh-caps',st.caps?1:0)}catch{}}if(e.code==='Escape'&&st.free)pause()};
  const up=e=>{const k=action(e.code);if(k){if(k==='duck'&&keys.duck)st.crouch=false;if(k==='crouch')st.cAt=0;keys[k]=false}};
  const cv=$('world'),turn=(x,y)=>{st.yaw-=x*.0021;st.pitch=clamp(st.pitch-y*.0021,-1.35,1.3)};
  const move=e=>{if(st.paused)return;if(document.pointerLockElement===cv||(st.free&&(e.buttons&3)))turn(clamp(e.movementX,-160,160),clamp(e.movementY,-160,160))};
  const press=e=>{if(!st.paused&&e.button===0)me.in.tag=true};
  const lock=()=>{if(document.pointerLockElement!==cv&&!st.free&&st.wasLocked&&!st.paused)pause()};
  const blur=()=>{for(const k in keys)keys[k]=false;if(st.started&&!st.paused)pause()};
  async function resume(){
    st.paused=false;$('pause').hidden=true;$('game').classList.add('live');if(document.activeElement)document.activeElement.blur();bus?.c.resume();
    if(!st.started){st.started=true;st.mapWas=game.map;tell()}
    try{const p=cv.requestPointerLock();if(p?.then)await p;st.wasLocked=true}catch{st.free=true;note('Hold the mouse button and drag to look around.',6)}
    setTimeout(()=>{if(document.pointerLockElement===cv)st.wasLocked=true;else if(!st.wasLocked&&!st.free){st.free=true;note('Hold the mouse button and drag to look around.',6)}},700);
  }
  function pause(){st.paused=true;st.wasLocked=false;for(const k in keys)keys[k]=false;$('pause-h').textContent=shared?'Game menu':'Paused';$('resume').textContent='Back to the game';$('pause').hidden=false;$('game').classList.remove('live');document.exitPointerLock?.();$('resume').focus({preventScroll:true})}
  const on=[[window,'keydown',down],[window,'keyup',up],[document,'mousemove',move],[cv,'mousedown',press],[document,'pointerlockchange',lock],[window,'blur',blur]];for(const[a,b,c]of on)a.addEventListener(b,c);
  $('resume').onclick=resume;$('quit').onclick=()=>{game.leave(KEY);stop();onLeave()};
  net?.onLost(why=>{stop();onLeave(why)});net?.onNews(t=>note(t,5));$('pause-lan').hidden=!shared;$('pause-lan').textContent=address?'Others on your Wi-Fi can join: open Hide and Hunt and press Play with others, or go to '+address+' in a browser.':net?.code?'Friends can join with the code '+net.code+'. The game keeps going while you’re here.':net?.online?'You’re playing online. The game keeps going while you’re here.':shared?'This is a shared game, so it keeps going while you’re here.':'';
  $('hud-name').textContent=name;$('pause-h').textContent=game.phase==='wait'?'Waiting for players':me.team==='hide'?'You are hiding':'You are hunting';$('resume').textContent='Enter '+NAMES[game.map].replace(/^The/,'the');$('pause').hidden=false;$('resume').focus({preventScroll:true});

  // ---------- the keys along the bottom, lit while they are held ----------
  try{st.caps=localStorage.getItem('hh-caps')!=='0'}catch{st.caps=true}
  const CAP=[['Move',['f','l','b','r']],...ACTIONS.filter(a=>a[3]&&!a[0].startsWith('lean')).map(a=>[a[3],[a[0]]])];CAP.splice(5,0,['Lean',['leanl','leanr']]);const lit=[];
  function drawCaps(){lit.length=0;$('keys').replaceChildren(...CAP.map(([w,l])=>{const d=document.createElement('div'),r=document.createElement('span'),t=document.createElement('small');for(const a of l){const k=document.createElement('kbd');k.textContent=label(a);r.append(k);lit.push([a,k])}t.textContent=w;d.append(r,t);d.dataset.a=l[0];return d}));$('prompt-k').textContent=label('use')}
  function caps(){$('keys').className=st.caps?'on':'';for(const[a,k]of lit)k.className=(a==='dodge'?game.time<me.dodgeAt:a==='back'?keys.back:a==='crouch'?me.crouch:a==='torch'?st.torch&&me.team==='hunt':keys[a])?'lit':'';$('who').hidden=!(keys.who&&!st.paused);if(keys.who&&!$('who').hidden)who()}
  let whoWas='';function who(){const l=game.bodies.filter(b=>b.team!=='out').sort((a,b)=>(a.team==='hunt')-(b.team==='hunt')),k=l.map(b=>b.name+b.team).join();if(k===whoWas)return;whoWas=k;$('who').replaceChildren(...l.map(b=>{const p=document.createElement('p'),s=document.createElement('span');p.textContent=b.name+(b===me?' (you)':'');s.textContent=b.team==='hide'?'Hiding':'Hunting';p.className=b.team;p.append(s);return p}))}
  addEventListener('hh-keys',drawCaps);drawCaps();

  // ---------- each frame ----------
  let acc=0,slow=0,frames=0,spent=0;const STEP=1/60;
  function input(){const i=me.in;i.yaw=st.yaw;i.pitch=st.pitch;i.f=(keys.f?1:0)-(keys.b?1:0);i.s=(keys.r?1:0)-(keys.l?1:0);i.run=!!keys.run&&(!st.crouch||me.slide>0);if(st.cAt&&keys.crouch&&performance.now()-st.cAt>280&&!(me.slide>0)){st.prone=true;st.crouch=true;st.cAt=0}if(keys.run&&keys.f&&(st.crouch||st.prone)&&!st.held&&!(me.slide>0)){st.crouch=st.prone=false}i.prone=!!st.prone;st.held=keys.run;i.crouch=st.crouch;i.walk=!!keys.walk;i.hold=!!keys.use}
  function tick(dt){
    if(shared&&net.me)me=net.me;
    if(!st.paused||shared){if(st.paused)for(const k in keys)keys[k]=false;acc+=Math.min(dt,.1);while(acc>=STEP){acc-=STEP;prev();input();const wasSpot=me.spot;game.step(STEP);for(const e of game.drain())hear(e);if(wasSpot!=null&&me.spot==null)st.crouch=st.prone=false}}
    else for(const e of game.drain())if(e.t==='noise'){}else hear(e);
    if(game.phase==='hunt'&&game.left<=RULES.lastCall&&st.lastIn!==game.round){st.lastIn=game.round;fx?.say('last',.55);note('Final minute. The speakers will report where survivors are.',6)}
    const a=st.paused&&!shared?1:acc/STEP;frame(dt,a);if(!st.paused)words(dt);hud();if(noteT>0&&(noteT-=dt)<=0)$('note').className='';
    caps();
    // keep it smooth on slower computers by drawing fewer pixels
    if(!st.paused&&dt<.5){spent+=dt;if(++frames===45){const f=spent/45;if(f>1/42&&w.scale>.5)w.scale=Math.max(.5,w.scale-.12);else if(f<1/58&&w.scale<1&&++slow>6){w.scale=Math.min(1,w.scale+.08);slow=0}frames=0;spent=0}}
  }
  function frame(dt,a){
    if(game.map!==shown){furnish();prev();a=1;st.fy=null}   // a new round somewhere else
    const U=w.U,t=game.time,O=w.out;U.uT.value=t;
    // lights: the siren takes the lamps down and brings the red up
    const surge=t<(st.long||0)?1:st.alarm;st.alarm=Math.max(0,st.alarm-dt/3.6);const ek=game.event?.kind,dead=ek==='outage'||ek==='blackout'?1:0,hunt=game.phase!=='hide'&&game.phase!=='wait';
    st.white=lerp(st.white,outdoors()?(st.over?1:dead?.7:(hunt?.82:1)*(1-.3*surge)):st.over?.75:dead?.0:(hunt?.55:.72)*(1-.8*surge),1-Math.exp(-dt*(dead?14:5)));st.red=lerp(st.red,st.over?.25:dead?.3:Math.max(hunt?.13:0,surge*.72),1-Math.exp(-dt*6));st.room=lerp(st.room,dead?0:1-.7*surge,1-Math.exp(-dt*8));
    const LK=site.look;if(LK){                                       // newer maps: sky and lamps are separate lights, so the storm goes on when the power fails
      const dim=st.over?.85:ek==='blackout'?0:dead?.04:ek==='shutters'?.12:(hunt?.78:1)*(1-.55*surge);st.room=lerp(st.room,dim,1-Math.exp(-dt*(dead?16:5)));st.white=lerp(st.white,ek==='blackout'?.5:1,1-Math.exp(-dt*6));
      st.red=lerp(st.red,st.over?.2:ek==='blackout'?0:ek==='fair'?.3:Math.max(ek==='shutters'?.85:dead?.35:hunt?.12:0,surge*.72),1-Math.exp(-dt*(ek==='shutters'?1.6:5)));
      const zk=ek==="wing"?.92:0,z=site.zones[game.event?.arg||0];U.uZk.value=lerp(U.uZk.value,zk,1-Math.exp(-dt*9));if(zk&&z)U.uZone.value.set(z.x0,z.z0,z.x1,z.z1);
      st.fest=lerp(st.fest||0,ek==='fair'?1:0,1-Math.exp(-dt*2.5));U.uFest.value=st.fest;w.turnRides(st.paused&&!shared?0:dt,st.fest);
      if(LK.storm){const c=Math.floor(t/11),h=Math.abs(Math.sin(c*127.1)*43758.5)%1,q=t-c*11-1-h*7;let b=q>0&&q<.9?Math.max(0,Math.exp(-q*7)+.7*Math.exp(-Math.pow((q-.32)*13,2))):0;if(q>0&&st.boltAt!==c){st.boltAt=c;if(!st.paused&&q<1)fx?.flat('thunder',(LK.thunder??.5)*(.5+.5*h),.8+h*.3,.7+h*1.6)}st.bolt=b}else st.bolt=0;U.uBolt.value=st.bolt;st.white1=st.white*(1+st.bolt*(LK.storm||0))}
    U.uWhite.value=(LK?st.white1:st.white)*(LK?1:1-.12*(Math.sin(t*37)>.97));U.uRed.value=st.red;U.uRoom.value=st.room*(Math.sin(t*1.7)+Math.sin(t*23)>1.72?.35:1);
    const fl=st.flick;{const g=game.fog,b=LK?.fog??(outdoors()?.0065:.0125);w.fog.value=b+g*g*.15;const up=g>(st.fogWas||0)+1e-5;if(up&&g>.12&&!st.fogIn){st.fogIn=true;note('Fog is rolling in.',4)}if(!up&&g<.6&&st.fogIn){st.fogIn=false;note('The fog is lifting.',4)}st.fogWas=g}
    if(site.vents.length){const l=game.steam().map(q=>({...q,d:hyp(q.v.x-me.x,q.v.z-me.z)+Math.abs(q.v.y-1.2-(me.y||0))*2})).sort((a,b)=>a.d-b.d);for(let i=0;i<6;i++){const q=l[i];q&&q.d<34?w.puff(i,q.v.x,q.v.y,q.v.z,q.k*1.5,q.v.r):w.puff(i,0,0,0,0)}for(const q of l){const c=Math.floor((t+q.v.off)/q.v.period);if(q.v.heard!==c&&q.k>0){q.v.heard=c;if(q.d<26&&!st.paused){const r=game.reach(q.v.x,q.v.z,me.x,me.z,Math.max(0,q.v.y-1.2),me.y);fx?.play({kind:'steam',x:q.v.x,y:q.v.y,z:q.v.z,r:13,v:1},false,{d:r.d,near:hyp(q.v.x-me.x,q.v.z-me.z)})}}}}else if(st.puffed!==shown){for(let i=0;i<6;i++)w.puff(i,0,0,0,0)}st.puffed=shown;
    game.gates.forEach((g,i)=>gates[i].set(g.v));
    const lean=game.tilt;U.uTilt.value=lean;
    U.uFlick.value.set(fl?.x||0,fl?.z||0,fl?.s||1,fl&&t<fl.until?.35+.6*(Math.sin(t*41)*Math.sin(t*17)>0?1:0):0);
    // everybody else
    game.bodies.forEach((b,i)=>{const v=bodies[i],m=v.m,x=lerp(b.px,b.x,a),z=lerp(b.pz,b.z,a);v.sp=lerp(v.sp,b.sp,1-Math.exp(-dt*10));v.cr=lerp(v.cr,b.crouch?1:0,1-Math.exp(-dt*9));v.yaw=angle(v.yaw,b.yaw,1-Math.exp(-dt*14));v.ph+=v.sp*dt*(b.crouch?4.6:v.sp>3.4?2.15:3.6);
      m.visible=b.team!=='out'&&b.spot==null&&(b!==me||st.over);v.y=Math.abs((v.y??0)-(b.y||0))>.6?b.y||0:lerp(v.y??0,b.y||0,1-Math.exp(-dt*(Math.abs(b.vy||0)>.1?60:16)));const u=m.material.uniforms;{v.pr=lerp(v.pr||0,b.prone&&!(b.slide>0)?1:0,1-Math.exp(-dt*8));v.sl=lerp(v.sl||0,b.slide>0?1:0,1-Math.exp(-dt*14));v.go=lerp(v.go||0,b.go?1:0,1-Math.exp(-dt*12));const M=u.uModel.value;M.makeRotationY(v.yaw);const A=v.pr*1.46-v.sl*.95+v.go*.35,k=v.pr*.9-v.sl*.55;M.multiply(rot.makeRotationX(A));M.setPosition(x-Math.sin(v.yaw)*k,v.y+v.pr*.09+v.sl*.16,z-Math.cos(v.yaw)*k)}u.uWipe.value=b.team==='hide'?-.2:b.caughtAt?lerp(-.2,2.1,clamp((t-b.caughtAt)/1.1)):2.2;
      v.air=lerp(v.air||0,(b.y||0)>(b.floor||0)+.06?1:0,1-Math.exp(-dt*12));const g=gait(v.ph,v.sp*(1-v.air),Math.max(v.cr*(1-v.pr)*(1-v.sl),v.air*.4,v.go*.7),t,{nod:v.pr*-.8+v.sl*.5,prone:v.pr>.01?v.pr:0,seed:i*2,reach:b.team==='hunt'&&hunt?.9:0,turn:b.sp<.2?Math.sin(t*.6+i*3)*.45:0});m.grip=b.team==='hunt'&&hunt;m.pose(g.rot,g.root);w.feet(i,x,z,m.visible?1:0,b.y||0)});
    game.doors.forEach((d,i)=>{const o=ease(d.v)*1.62,m=doors[i].material.uniforms.uModel.value;d.axis==='x'?m.makeRotationY(o).setPosition(d.x,d.y,d.z-.545):m.makeRotationY(-o).setPosition(d.x-.545,d.y,d.z)});
    game.movers.forEach((m,i)=>{const v=heavy[i],k=Math.hypot(m.x-v.px,m.z-v.pz)>1.5?1:1-Math.exp(-dt*(shared?16:30));v.px=lerp(v.px,m.x,k);v.pz=lerp(v.pz,m.z,k);v.material.uniforms.uModel.value.makeTranslation(v.px,m.y,v.pz)});
    lids.forEach((l,i)=>l?.set(game.lids[i].v));
    game.props.forEach((p,i)=>{const m=props[i].material.uniforms.uModel.value,x=lerp(p.px,p.x,a),z=lerp(p.pz,p.z,a);if(p.kind==='can'||p.kind==='bottle'){const v=hyp(p.vx,p.vz);p.rollA=(p.rollA||0)+v*dt/.037;if(v>.2)p.dir=Math.atan2(p.vx,p.vz);m.makeRotationY(p.dir??p.yaw).multiply(rot.makeRotationX(p.rollA))}else m.makeRotationY(p.yaw);m.setPosition(x,props[i].y,z)});
    game.chains.forEach((c,i)=>{const top=(site.old?Math.min(c.y,3.6):c.y)+(c.Y||0);chain[i].material.uniforms.uModel.value.makeRotationZ(c.swing*.32*Math.sin(t*3.1+i)).multiply(rot.makeRotationX(c.swing*.2*Math.cos(t*2.7)-lean*1.5)).setPosition(c.x,top,c.z)});
    // me
    const mx=lerp(me.px,me.x,a),mz=lerp(me.pz,me.z,a),cam=w.cam,spot=me.spot!=null?SPOTS[me.spot]:null;let hideType=0;
    {const y=lerp(me.pyy||0,me.y||0,a),air=(me.y||0)>(me.floor||0)+.03;st.fy=st.fy==null||air||me.go||Math.abs(y-st.fy)>.7?y:lerp(st.fy,y,1-Math.exp(-dt*15))}   // steps feel like a slope, not a ladder
    st.eye=lerp(st.eye,me.go?(me.go.k==='ladder'?1.55:1.05):me.slide>0?.52:me.prone?.36:me.crouch?.93:1.66,1-Math.exp(-dt*(me.slide>0?15:9)));const run=me.sp>3.4;st.bob+=me.sp*dt*(run?2.15:3.6);const by=Math.abs(Math.cos(st.bob))*(run?.055:.028)*clamp(me.sp/2.5),bx=Math.sin(st.bob)*(run?.035:.018)*clamp(me.sp/2.5);
    let yaw=st.yaw,pitch=st.pitch,ex=mx+(game.ox||0),ey=st.eye+by+st.fy,ez=mz+(game.oz||0),roll=-bx*.35;
    const air=(me.y||0)>(me.floor||0)+.03;if(!air&&st.air)st.dip=.09;st.air=air;st.dip=lerp(st.dip||0,0,1-Math.exp(-dt*9));ey-=st.dip;
    st.lean=lerp(st.lean||0,spot||st.over||st.paused?0:(keys.leanr?1:0)-(keys.leanl?1:0),1-Math.exp(-dt*10));if(Math.abs(st.lean)>.01){const lx=-Math.cos(yaw)*st.lean,lz=Math.sin(yaw)*st.lean,k=Math.min(1,ray(ex,ey,ez,ex+lx*.62,ey,ez+lz*.62,game.doors))*.62-.14;ex+=lx*Math.max(0,Math.min(.46,k));ez+=lz*Math.max(0,Math.min(.46,k));ey-=.05*Math.abs(st.lean);roll-=st.lean*.17}
    if(spot){const[k,off,h]=HIDE[spot.type];hideType=k;const d=clamp(Math.atan2(Math.sin(st.yaw-spot.yaw),Math.cos(st.yaw-spot.yaw)),-.95,.95);st.yaw=spot.yaw+d;st.pitch=clamp(st.pitch,-.45,.5);yaw=st.yaw;pitch=st.pitch;ex=spot.x+Math.sin(spot.yaw)*off;ez=spot.z+Math.cos(spot.yaw)*off;ey=spot.y+h;roll=0}
    const hit=me.caughtAt&&st.hit&&t-st.hit<1.5?t-st.hit:-1;if(hit>=0){const k=Math.exp(-hit*3);yaw+=Math.sin(hit*30)*.05*k;pitch=lerp(pitch,-.62,Math.sin(clamp(hit/1.5)*Math.PI));roll+=Math.sin(hit*22)*.06*k}
    if(st.over&&game.winner?.length){const b=game.winner[0],s=b.spot!=null?SPOTS[b.spot]:null,q=t-st.endAt,cx=st.wx=s?s.ex:b.x,cz=st.wz=s?s.ez:b.z,cy=st.wy=s?s.y:b.y||0;if(st.camFor!==game.round){st.camFor=game.round;let k=-9;for(let i=0;i<24;i++){const a=b.yaw+(i%2?1:-1)*(i>>1)*.27+.45;let c=1;for(const da of[-.16,0,.16])for(const y of[.7,1.45])c=Math.min(c,ray(cx,cy+y,cz,cx+Math.sin(a+da)*3.1,cy+y,cz+Math.cos(a+da)*3.1,game.doors));const v=Math.min(1,c)-i*.012;if(v>k){k=v;st.camA=a}}}
      const an=st.camA+Math.sin(q*.3)*.12;let R=2.7-.05*q;const f=ray(cx,cy+1.4,cz,cx+Math.sin(an)*R,cy+1.5,cz+Math.cos(an)*R,game.doors);if(f<1)R=Math.max(.9,R*f-.15);ex=cx+Math.sin(an)*R;ez=cz+Math.cos(an)*R;ey=cy+1.45;yaw=an+Math.PI;pitch=-.04;roll=0;hideType=0;if(s){b.spot=null;b.x=b.px=s.ex;b.z=b.pz=s.ez;b.y=s.y}}
    {const q=me.slide>0?1:0;st.tilt=lerp(st.tilt||0,q,1-Math.exp(-dt*10));roll+=st.tilt*.07;if(lean){roll+=lean*Math.sin(yaw)*.0-lean*Math.cos(yaw+Math.PI/2)*.6;pitch+=lean*Math.cos(yaw)*.35}if(me.dodging>0)roll+=.09*Math.sin((me.ddir||0)-yaw);if(me.go&&me.go.k!=='ladder')pitch-=.10*Math.sin(Math.PI*clamp(me.go.t/me.go.T))}
    st.back=lerp(st.back||0,keys.back&&!spot&&!st.over&&!st.paused?1:0,1-Math.exp(-dt*16));if(st.back>.004){yaw+=Math.PI*ease(st.back);pitch*=1-st.back}   // a glance over the shoulder: you keep running the way you were
    cam.position.set(ex,ey,ez);cam.rotation.set(pitch,yaw+Math.PI,roll,'YXZ');const fov=(run?76:72)+(spot?-4:0);if(Math.abs(cam.fov-fov)>.05){cam.fov=lerp(cam.fov,fov,1-Math.exp(-dt*6));cam.updateProjectionMatrix()}
    if(!st.over)fx?.ears(ex,ey,ez,yaw);
    // torches: only hunters carry one, so a hider can see them coming
    const T=[];st.tx=lerp(st.tx,yaw,1);if(me.team==='hunt'&&hunt&&st.torch&&!st.over&&hit<0)T.push({x:ex-Math.cos(yaw)*.2,y:ey-.22,z:ez+Math.sin(yaw)*.2,yaw:yaw+Math.sin(st.bob)*.012*clamp(me.sp),p:pitch,k:1,d:0});
    if(st.over){const kx=ex+Math.cos(yaw)*.7,kz=ez-Math.sin(yaw)*.7,d=hyp(st.wx-kx,st.wz-kz);T.push({x:kx,y:(st.wy||0)+1.9,z:kz,yaw:Math.atan2(st.wx-kx,st.wz-kz),p:-Math.atan2(.75,d),k:.8,d:0})}
    else if(hunt)for(const b of game.bodies)if(b.team==='hunt'&&b!==me&&t-b.caughtAt>2){const v=bodies[b.id];T.push({x:b.x+Math.sin(v.yaw)*.42-Math.cos(v.yaw)*.2,y:(b.y||0)+(b.crouch?.8:1.22),z:b.z+Math.cos(v.yaw)*.42+Math.sin(v.yaw)*.2,yaw:v.yaw+Math.sin(v.ph)*.05+(b.sp<.2?Math.sin(t*.9+b.id*2)*.5:0),p:-.09+Math.cos(v.ph*2)*.03,k:.8,d:hyp(b.x-ex,b.z-ez,((b.y||0)-(me.y||0))*2)})}
    T.sort((p,q)=>p.d-q.d);for(let i=0;i<4;i++){const q=T[i],P=U.uFp.value[i],D=U.uFd.value[i];if(!q||q.d>32){D.w=0;continue}const c=Math.cos(q.p),dx=Math.sin(q.yaw)*c,dy=Math.sin(q.p),dz=Math.cos(q.yaw)*c;P.set(q.x,q.y,q.z,Math.min(22,ray(q.x,q.y,q.z,q.x+dx*22,q.y+dy*22,q.z+dz*22,game.doors)*22));D.set(dx,dy,dz,q.k)}
    // my own hands and sleeves
    const hunting=me.team==='hunt',look=hunting&&hunt&&st.torch;st.reach=lerp(st.reach,hit>=0?1:0,1-Math.exp(-dt*8));st.show=lerp(st.show||0,!spot&&!st.over&&st.back<.05?1:0,1-Math.exp(-dt*9));arms.visible=st.show>.02;
    if(arms.visible){const s=Math.sin(st.bob),c2=Math.cos(st.bob*2),go=clamp(me.sp/2.5),mv=Math.hypot(Math.sin(yaw),1)&&(keys.f||keys.b||keys.l||keys.r)&&me.sp>.2,fx1=Math.sin(yaw),fz1=Math.cos(yaw);
      const pushing=keys.f&&mv&&game.movers.some(m=>{const dx=clamp(me.x,m.x-m.hx,m.x+m.hx)-me.x,dz=clamp(me.z,m.z-m.hz,m.z+m.hz)-me.z,d=hyp(dx,dz);return Math.abs(m.y-(me.y||0))<.5&&d<.45&&(dx*fx1+dz*fz1)/(d||1)>.6});
      const breath=Math.sin(t*1.5)*.004,arm=(q,i)=>{const h=HANDS[i],k=1-Math.exp(-dt*(q.fast||11));for(const n of['w','L','P','e'])h[n].lerp(tv.set(...q[n]),k);h.pose=q.pose;h.torch=!!q.torch};
      for(const i of[0,1]){const S=i?-1:1,sw=s*S*go;let q;
        if(hit>=0)q={w:[S*.17,-.05,-.36],L:[-S*.15,1,-.15],P:[0,-.1,-1],e:[S*.27,-.29,-.2],pose:'flat',fast:16};
        else if(me.go&&me.go.k==='ladder'){const r=Math.sin(me.go.t*7+(i?Math.PI:0));q={w:[S*.17,-.02+.13*r,-.38],L:[-S*.1,1,-.35],P:[0,-.3,-1],e:[S*.27,-.29+.1*r,-.2],pose:'grip',fast:22}}
        else if(me.go){const u=clamp(me.go.t/me.go.T);q={w:[S*.21,-.14-.16*u,-.40],L:[-S*.25,.25,-1],P:[0,-1,-.2],e:[S*.33,-.36-.1*u,-.17],pose:'flat',fast:24}}
        else if(me.slide>0)q=i?{w:[-.30,-.30,-.30],L:[-.6,-.3,-.7],P:[.1,-1,0],e:[-.36,-.45,-.05],pose:'flat',fast:16}:{w:[.20,-.17,-.38],L:[-.3,.5,-.8],P:[-.9,-.3,.1],e:[.32,-.4,-.17],pose:'rest',fast:16};
        else if(me.prone){const r=mv?Math.sin(t*5+(i?Math.PI:0)):0;q={w:[S*.20,-.19,-.40-.07*r],L:[-S*.35,.08,-1],P:[0,-1,.05],e:[S*.36,-.23,-.18-.07*r],pose:'flat',fast:12}}
        else if(pushing)q={w:[S*.17,-.20+breath,-.37+.012*sw],L:[-S*.12,1,-.35],P:[0,-.35,-1],e:[S*.28,-.40,-.14],pose:'flat',fast:14};
        else if((me.searching||me.press)&&!i)q={w:[.13,-.13,-.47+.02*Math.sin(t*9)],L:[-.15,.12,-1],P:[-.3,-1,0],e:[.27,-.31,-.26],pose:'rest',fast:14};
        else if(look&&!i)q={w:[.205+.006*s*go,-.205+.007*c2*go+breath,-.37],L:[-.86,.36,-.02],P:[.38,.86,.05],e:[.31,-.44,-.2],pose:'grip',torch:true};
        else if(run)q={w:[S*.235-S*.03*Math.max(0,sw),-.225+.06*sw,-.35-.09*sw],L:[-S*.35,.55+.25*sw,-.8],P:[-S*.95,-.3,.1],e:[S*.31,-.42+.02*sw,-.12-.05*sw],pose:'grip',fast:22};
        else q={w:[S*(me.crouch?.18:.215)+.004*s*go,(me.crouch?-.225:-.245)+.010*sw+breath+(st.air?.045:0),-.385-.022*sw],L:[-S*.34,.20,-1],P:[-S*.80,-.60,.05],e:[S*.33,-.43,-.17],pose:'rest'};
        arm(q,i)}
      const drop=(1-st.show)*.35;for(const h of HANDS){h.w.y-=drop;h.e.y-=drop}
      cam.updateMatrixWorld();arms.place(cam.matrixWorld,HANDS);for(const h of HANDS){h.w.y+=drop;h.e.y+=drop}
      arms.material.uniforms.uWipe.value=me.team==='hide'?-.2:me.caughtAt?lerp(.75,1.65,clamp((t-me.caughtAt-.25)/1.0)):2.2}
    // the mask: breath on the glass, fear at the edges
    st.ex=clamp(st.ex+(run?dt*.16:-dt*.09));let near=99;if(me.team==='hide'&&hunt&&!st.over)for(const h of game.hunters)near=Math.min(near,game.reach(h.x,h.z,me.x,me.z,h.y||0,me.y).d);st.fear=lerp(st.fear,clamp((11-near)/8),1-Math.exp(-dt*3));
    st.next-=dt;if(st.next<0&&!st.paused&&st.started&&!st.over){const e=Math.max(st.ex,st.fear*.6);st.inh=!st.inh;st.next=(st.inh?1.25:1.9)/(1+1.3*e)}st.breath=lerp(st.breath,st.inh?.15:.55+.6*st.ex,1-Math.exp(-dt*2.2));
    st.fade=w.lit?clamp(st.fade+(st.started?dt/1.6:0),st.started?0:.28,1):0;for(const m of still){const g=m.material.uniforms.uModel.value.elements,d=hyp(g[12]-ex,g[14]-ez);m.visible=d<30;for(const h of m.gloves)h.visible=d<8}
    O.uCam.value=st.over?0:1;O.uHide.value=st.over?0:hideType;U.uWhite.value*=hideType?1.5:1;U.uRoom.value*=hideType?1.7:1;O.uBreath.value=st.breath;O.uFear.value=st.fear;O.uAlarm.value=lerp(O.uAlarm.value,surge*.3*(st.over?0:1)*(.6+.4*Math.sin(t*5.2)),1-Math.exp(-dt*8));O.uFade.value=st.paused?.42*st.fade:st.fade;
    const g=hit>=0?.95:0;st.glow=lerp(st.glow,g,1-Math.exp(-dt*5));O.uTeam.value=1+st.glow*.26;if(st.glow<.01)O.uTeam.value=0;O.uT.value=t%50+Math.random();w.draw();
  }
  function stop(){for(const[a,b,c]of on)a.removeEventListener(b,c);for(const m of mine())w.scene.remove(m);fx?.stop();document.exitPointerLock?.();if(shared)net.close();$('announce').className='';$('note').className='';$('keys').className='';$('who').hidden=true;removeEventListener('hh-keys',drawCaps);$('game').classList.remove('live')}
  return{tick,stop,game,st,resume,pause,keys,get me(){return me}};
}
