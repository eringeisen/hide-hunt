// A player's side of a shared game. Looks exactly like the local rules to the rest of the code:
// your own movement answers at once, everyone else is shown a tenth of a second late so they glide.
import{Game,SPOTS}from'./sim.js';
import{PROTO}from'./match.js';
const angle=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
class RemoteGame extends Game{
  constructor(post){super();this.post=post;this.snaps=[];this.seq=0;this.out=[];this.hist=[];this.live=false;this.my=-1;this.shift=0;this.ev=[]}
  // only the host may do these
  use(){}search(){}catchBody(){return false}join(){return null}
  leave(){this.post({t:'bye'})}
  noise(kind,x,z,r,o={}){if(this.mine&&(kind==='step'||kind==='land')){this.bodies[this.my].loud=Math.max(this.bodies[this.my].loud,r);this.emit('noise',{kind,x,z,r,y:o.y??.1,id:o.id??-1,v:o.v??1})}}
  event_(list){for(const e of list){if(e.t==='noise'&&e.id===this.my&&(e.kind==='step'||e.kind==='land'))continue;
    if(e.t==='round')this.hist=[];if(e.t==='join'||e.t==='leave'){}this.ev.push(e)}}
  snap(s){
    s.at=performance.now()/1000;this.snaps.push(s);if(this.snaps.length>40)this.snaps.shift();const first=!this.live;this.live=true;
    this.round=s.rd;this.left=s.left;this.phase=s.ph;this.event=s.ev?{kind:s.ev}:null;this.winner=s.win?s.win.map(i=>this.bodies[i]):null;
    if(first||Math.abs(this.time-s.time)>.5)this.time=s.time;else this.time+=(s.time-this.time)*.08;
    if(s.names)s.names.forEach((n,i)=>this.bodies[i].name=n);
    s.b.forEach((q,i)=>{const b=this.bodies[i],f=q[4];b.team=f&1?'hunt':'hide';b.key=f&4?'p':null;b.caughtAt=q[7];b.spot=q[5]<0?null:q[5];b.searching=q[6]?{spot:SPOTS[q[6][0]],t:q[6][1]}:null;if(i!==this.my){b.crouch=!!(f&2);b.loud=q[8]}else b.loud=Math.max(b.loud,0)});
    for(const[id,x,z,yaw,vx,vz]of s.p){const p=this.props[id];p.tx=x;p.tz=z;p.vx=vx;p.vz=vz;p.yaw=yaw;if(first||s.names&&Math.hypot(p.x-x,p.z-z)>1){p.x=p.px=x;p.z=p.pz=z}}
    s.d.forEach(([v,to],i)=>{const d=this.doors[i];d.tv=v;d.to=to;if(first)d.v=v});s.c.forEach((v,i)=>{this.chains[i].swing=v});
    // compare where the host says I was with where I thought I was, and fix the difference
    const me=this.bodies[this.my],q=s.b[this.my];if(!me)return;
    if(first||me.spot!=null||s.ph!=='hide'&&s.ph!=='hunt'||s.names||this.was!==me.spot){me.x=q[0];me.z=q[1];me.y=q[9]||0;if(first||s.names)me.yaw=q[2];this.hist=[];this.fix=null}
    else{while(this.hist.length&&this.hist[0][0]<s.ack)this.hist.shift();const h=this.hist[0];if(h&&h[0]===s.ack){const dx=q[0]-h[1],dz=q[1]-h[2],e=Math.hypot(dx,dz);if(e>1.2){me.x+=dx;me.z+=dz;this.hist=[]}else if(e>.004){for(const k of this.hist){k[1]+=dx;k[2]+=dz}this.fix=[dx+(this.fix?.[0]||0)*0,dz+(this.fix?.[1]||0)*0]}}}
    this.was=me.spot;
  }
  step(dt){
    this.time+=dt;this.left-=dt;const me=this.bodies[this.my],now=performance.now()/1000;
    if(me){const i=me.in;this.out.push([++this.seq,i.f||0,i.s||0,+(i.yaw??me.yaw).toFixed(4),+(i.pitch||0).toFixed(3),(i.run?1:0)|(i.crouch?2:0)|(i.hold?4:0)|(i.use?8:0)|(i.tag?16:0)|(i.jump?32:0)|(i.walk?64:0)]);i.use=i.tag=false;
      this.mine=true;const s=me.searching;if(!s)this.move(me,dt);else{me.yaw=i.yaw;me.sp=0}this.mine=false;i.jump=false;
      if(this.fix){const k=Math.min(1,dt*18);me.x+=this.fix[0]*k;me.z+=this.fix[1]*k;this.fix=[this.fix[0]*(1-k),this.fix[1]*(1-k)];if(Math.hypot(...this.fix)<.001)this.fix=null}
      this.hist.push([this.seq,me.x,me.z]);if(this.hist.length>240)this.hist.shift();if(this.seq%2===0){this.post({t:'in',k:this.out});this.out=[]}}
    // everybody else, a moment ago
    const t=now-.1,S=this.snaps;let k=S.length-1;while(k>0&&S[k-1].at>t)k--;const B=S[k],A=S[k-1]||B;if(B){const u=B===A?1:Math.min(1.25,Math.max(0,(t-A.at)/Math.max(.001,B.at-A.at)));
      for(const b of this.bodies){if(b.id===this.my)continue;const p=A.b[b.id],q=B.b[b.id];const jump=p[0]<-5||q[0]<-5||Math.hypot(p[0]-q[0],p[1]-q[1])>1.5;const v=jump?1:u;if(q[0]>-5){b.x=p[0]+(q[0]-p[0])*v;b.z=p[1]+(q[1]-p[1])*v;if(jump||b.hidden){b.px=b.x;b.pz=b.z}b.hidden=false}else b.hidden=true;b.yaw=angle(p[2],q[2],Math.min(1,v));b.sp=q[3];b.y=(p[9]||0)+((q[9]||0)-(p[9]||0))*Math.min(1,v)}}
    for(const p of this.props)if(p.tx!=null){const k=1-Math.exp(-dt*22);p.x+=(p.tx-p.x)*k;p.z+=(p.tz-p.z)*k}
    for(const d of this.doors)if(d.tv!=null)d.v+=(d.tv-d.v)*(1-Math.exp(-dt*30));
  }
}
const KEY=()=>{const k='hh-seat';try{let v=sessionStorage.getItem(k);if(!v){v=[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join('');sessionStorage.setItem(k,v)}return v}catch{return Math.random().toString(36).slice(2)+Date.now()}};
/** kind 'host': run the game here. Otherwise join the one at `url`. Resolves once you have a body. */
export function connect({host,url,name}){return new Promise((ok,no)=>{
  let link,done=false,closed=false;const lost=[];const post=m=>host?link.postMessage(m):link.readyState===1&&link.send(JSON.stringify(m));
  const game=new RemoteGame(post);let id=-1;const end=why=>{if(closed)return;closed=true;if(!done)no(new Error(why));else for(const f of lost)f(why)};
  const got=m=>{
    if(m.t==='you'){id=game.my=m.id;api.name=m.name}else if(m.t==='no'){end(m.why);api.close()}else if(m.t==='ev'){if(done)game.event_(m.e)}
    else if(m.t==='s'&&id>=0){game.snap(m);if(!done){done=true;game.drain();ok(api)}}else if(m.t==='closed')end('The connection to this game closed.')};
  const hello=()=>post({t:'hello',proto:PROTO,name,key:KEY()});
  const api={game,host:!!host,get me(){return game.bodies[game.my]},onLost:f=>lost.push(f),close(){closed=true;try{post({t:'bye'})}catch{}setTimeout(()=>host?link.terminate():link.close(),80)}};
  if(host){link=new Worker(new URL('./match.js',import.meta.url),{type:'module'});link.onmessage=e=>e.data.t==='opened'?hello():got(e.data);link.onerror=()=>end('The game couldn’t start.');link.postMessage({t:'open',url})}
  else{link=new WebSocket(url);link.onopen=hello;link.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}got(m)};link.onclose=()=>end(done?'The host closed the game, or the network dropped.':'Couldn’t reach that game. Check that you’re on the same network.');link.onerror=()=>{}}
  setTimeout(()=>{if(!done)end('That game didn’t answer.')},9000)})}
