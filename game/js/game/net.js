// A player's side of a shared game. Looks exactly like the local rules to the rest of the code:
// your own movement answers at once, everyone else is shown a tenth of a second late so they glide.
import{Game,SPOTS,floorAt}from'./sim.js';
import{PROTO}from'./match.js';
const angle=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
class RemoteGame extends Game{
  constructor(post,behind=.1){super();this.post=post;this.behind=behind;this.snaps=[];this.seq=0;this.out=[];this.pend=[];this.ox=this.oz=0;this.live=false;this.my=-1;this.shift=0;this.ev=[]}
  // only the host may do these
  use(){}search(){}catchBody(){return false}join(){return null}
  leave(){this.post({t:'bye'})}
  noise(kind,x,z,r,o={}){if(this.mine&&(kind==='step'||kind==='land')){this.bodies[this.my].loud=Math.max(this.bodies[this.my].loud,r);this.emit('noise',{kind,x,z,r,y:o.y??.1,id:o.id??-1,v:o.v??1})}}
  event_(list){for(const e of list){if(e.t==='noise'&&e.id===this.my&&(e.kind==='step'||e.kind==='land'))continue;
this.ev.push(e)}}
  /** After a dropped connection: forget what was in flight and start from the next picture. */
  again(){this.snaps=[];this.pend=[];this.out=[];this.live=false;this.ox=this.oz=0}
  snap(s){
    s.at=performance.now()/1000;this.snaps.push(s);if(this.snaps.length>40)this.snaps.shift();const first=!this.live;this.live=true;
    if(this.map!==s.map)this.setMap(s.map);this.here();
    this.round=s.rd;this.left=s.left;this.phase=s.ph;this.event=s.ev?{kind:s.ev[0],arg:s.ev[1]}:null;this.winner=s.win?s.win.map(i=>this.bodies[i]):null;
    if(first||Math.abs(this.time-s.time)>.5)this.time=s.time;else this.time+=(s.time-this.time)*.08;
    if(s.names)s.names.forEach((n,i)=>this.bodies[i].name=n);
    s.b.forEach((q,i)=>{const b=this.bodies[i],f=q[4];b.team=f&8?'out':f&1?'hunt':'hide';b.key=f&4?'p':null;b.caughtAt=q[7];b.spot=q[5]<0?null:q[5];b.searching=q[6]?{spot:SPOTS[q[6][0]],t:q[6][1]}:null;if(i!==this.my){b.crouch=!!(f&2);b.prone=!!(f&16);b.slide=f&32?.4:0;b.dodging=f&128?.1:0;b.go=f&64?b.go||{k:'vault',T:9,t:0}:null;b.loud=q[8]}else b.loud=Math.max(b.loud,0)});
    for(const[id,x,z,yaw,vx,vz]of s.p){const p=this.props[id];p.tx=x;p.tz=z;p.vx=vx;p.vz=vz;p.yaw=yaw;if(first||s.names&&Math.hypot(p.x-x,p.z-z)>1){p.x=p.px=x;p.z=p.pz=z}}
    for(const[id,x,z]of s.m||[]){const m=this.movers[id];m.sx=x;m.sz=z}
    for(let i=0;i<this.lids.length;i++){const l=this.lids[i];l.to=+s.l[i];if(first)l.v=l.to}
    s.d.forEach(([v,to],i)=>{const d=this.doors[i];d.tv=v;d.to=to;if(first)d.v=v});s.c.forEach((v,i)=>{this.chains[i].swing=v});(s.g||[]).forEach(([v,to],i)=>{const g=this.gates[i];g.tv=v;g.to=to;if(first)g.v=v});
    // go back to where the host says I was, then replay the keys it hasn't seen yet
    const me=this.bodies[this.my],q=s.b[this.my];if(!me)return;while(this.pend.length&&this.pend[0].q<=s.ack)this.pend.shift();
    const x0=me.x,z0=me.z,t=q[10],jump=first||s.names||this.was!==me.spot||s.ph==='end'||this.team!==me.team;
    [me.x,me.z,me.y,me.vy,me.sp]=t;me.crouch=!!t[5];me.prone=!!t[6];me.slide=t[7];me.sdir=t[8];me.dodging=t[9];me.dodgeAt=t[10];me.ddir=t[11];me.wasC=!!t[12];me.go=t[14]?{...t[14]}:null;for(const m of this.movers)if(m.sx!=null){m.x=m.sx;m.z=m.sz}me.floor=t[13];if(first||this.rd!==s.rd)me.yaw=q[2];this.rd=s.rd;this.team=me.team;
    if(me.spot==null&&!me.searching){this.replaying=true;const keep=[me.stride,me.foot,me.loud,me.in,me.yaw];for(const k of this.pend){me.in={...k.i};this.move(me,k.dt)}[me.stride,me.foot,me.loud,me.in,me.yaw]=keep;this.replaying=false}
    const dx=me.x-x0,dz=me.z-z0;me.px+=dx;me.pz+=dz;if(jump||Math.hypot(dx,dz)>1.5){this.ox=this.oz=0;if(jump){me.px=me.x;me.pz=me.z}}else{this.ox-=dx;this.oz-=dz}
    this.was=me.spot;
  }
  step(dt){
    this.here();    this.time+=dt;if(this.phase!=='wait')this.left-=dt;const me=this.bodies[this.my],now=performance.now()/1000;
    if(me){const i=me.in;this.out.push([++this.seq,i.f||0,i.s||0,+(i.yaw??me.yaw).toFixed(4),+(i.pitch||0).toFixed(3),(i.run?1:0)|(i.crouch?2:0)|(i.hold?4:0)|(i.use?8:0)|(i.tag?16:0)|(i.jump?32:0)|(i.walk?64:0)|(i.prone?128:0)|(i.dodge?256:0)]);const rec={f:i.f||0,s:i.s||0,yaw:+(i.yaw??me.yaw).toFixed(4),pitch:0,run:i.run,crouch:i.crouch,walk:i.walk,hold:i.hold,jump:i.jump,prone:i.prone,dodge:i.dodge};i.use=i.tag=false;
      this.mine=true;const s=me.searching;if(!s)this.move(me,dt);else{me.yaw=i.yaw;me.sp=0}this.mine=false;i.jump=i.dodge=false;
      this.pend.push({q:this.seq,dt,i:rec});if(this.pend.length>90)this.pend.shift();const k=Math.exp(-dt*11);this.ox*=k;this.oz*=k;
      if(this.seq%2===0){this.post({t:'in',k:this.out});this.out=[]}}
    // everybody else, a moment ago
    const t=now-this.behind,S=this.snaps;let k=S.length-1;while(k>0&&S[k-1].at>t)k--;const B=S[k],A=S[k-1]||B;if(B){const u=B===A?1:Math.min(1.25,Math.max(0,(t-A.at)/Math.max(.001,B.at-A.at)));
      for(const b of this.bodies){if(b.id===this.my)continue;const p=A.b[b.id],q=B.b[b.id];const jump=p[0]<-5||q[0]<-5||Math.hypot(p[0]-q[0],p[1]-q[1])>1.5;const v=jump?1:u;if(q[0]>-5){b.x=p[0]+(q[0]-p[0])*v;b.z=p[1]+(q[1]-p[1])*v;if(jump||b.hidden){b.px=b.x;b.pz=b.z}b.hidden=false}else b.hidden=true;b.yaw=angle(p[2],q[2],Math.min(1,v));b.sp=q[3];b.y=(p[9]||0)+((q[9]||0)-(p[9]||0))*Math.min(1,v);b.floor=Math.abs((q[9]||0)-(p[9]||0))<.004?b.y:floorAt(b.x,b.z,b.y)}}
    for(const p of this.props)if(p.tx!=null){const k=1-Math.exp(-dt*22);p.x+=(p.tx-p.x)*k;p.z+=(p.tz-p.z)*k}
    for(const l of this.lids)if(l.v!==l.to)l.v=l.to>l.v?Math.min(1,l.v+dt*3.4):Math.max(0,l.v-dt*4.5);
    for(const g of this.gates)if(g.tv!=null)g.v+=(g.tv-g.v)*(1-Math.exp(-dt*24));
    for(const d of this.doors)if(d.tv!=null)d.v+=(d.tv-d.v)*(1-Math.exp(-dt*30));
  }
}
const KEY=()=>{const k='hh-seat';try{let v=sessionStorage.getItem(k);if(!v){v=[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join('');sessionStorage.setItem(k,v)}return v}catch{return Math.random().toString(36).slice(2)+Date.now()}};
/** host: run the game here. Otherwise join the one at `url`. Online games also send who you are and which room you want.
 *  Resolves once you have a body. */
export function connect({host,url,name,token,room,only,map}){return new Promise((ok,no)=>{
  let link,done=false,closed=false,tries=0,refused='',giveUp=0;const lost=[],news=[],online=!!room;const post=m=>host?link.postMessage(m):link.readyState===1&&link.send(JSON.stringify(m));
  const game=new RemoteGame(m=>post(m),online?.13:.1);let id=-1;const end=why=>{if(closed)return;closed=true;if(!done)no(new Error(why));else for(const f of lost)f(why)};
  const got=m=>{
    if(m.t==='you'){id=game.my=m.id;api.name=m.name;if(tries){tries=0;clearTimeout(giveUp);for(const f of news)f('You’re back in the game.')}}
    else if(m.t==='room'){api.code=m.code||'';room=m.id}
    else if(m.t==='no'){refused=m.why;end(m.why);api.close()}else if(m.t==='ev'){if(done&&game.live)game.event_(m.e)}
    else if(m.t==='s'&&id>=0){game.snap(m);if(!done){done=true;game.drain();ok(api)}}else if(m.t==='closed')end('The connection to this game closed.')};
  const hello=()=>post({t:'hello',proto:PROTO,name,key:KEY(),token,room});
  const api={game,host:!!host,online,code:'',get me(){return game.bodies[game.my]},onLost:f=>lost.push(f),onNews:f=>news.push(f),close(){closed=true;try{post({t:'bye'})}catch{}setTimeout(()=>host?link.terminate():link.close(),80)}};
  const dial=()=>{link=new WebSocket(url);const mine=link;link.onopen=hello;link.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}got(m)};link.onerror=()=>{};
    link.onclose=()=>{if(closed||mine!==link)return;if(online&&done&&!refused){if(!tries++){for(const f of news)f('Connection lost. Reconnecting...');giveUp=setTimeout(()=>{end('The connection to the game dropped.');api.close()},25000)}id=-1;game.again();setTimeout(()=>closed||dial(),1200)}
      else end(done?online?'The connection to the game dropped.':'The host closed the game, or the network dropped.':online?'Couldn’t reach the game server. Check your internet and try again.':'Couldn’t reach that game. Check that you’re on the same network.')}};
  if(host){link=new Worker(new URL('./match.js',import.meta.url),{type:'module'});link.onmessage=e=>e.data.t==='opened'?hello():got(e.data);link.onerror=()=>end('The game couldn’t start.');link.postMessage({t:'open',url,only,map})}else dial();
  setTimeout(()=>{if(!done){end('That game didn’t answer.');api.close()}},10000)})}
