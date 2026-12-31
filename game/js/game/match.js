// The host's side of a shared game. Runs in its own worker so a hidden or busy window never slows anyone down.
// It alone decides positions, teams, catches and the clock. Players only send which keys they are holding.
import{Game,SPOTS}from'./sim.js';
export const PROTO=9;
const STEP=1/60,num=(v,a,b)=>typeof v==='number'&&isFinite(v)?Math.min(b,Math.max(a,v)):0,r3=v=>Math.round(v*1000)/1000;

export class Match{
  constructor(send,{random,slack=0,only=false,map='random'}={}){this.game=new Game({random,only,map});this.game.slack=slack;this.send=send;this.peers=new Map();this.n=0;this.sentProps=new Map()}
  hello(id,m){
    const no=this.refuse(id,m);if(no)this.send(id,{t:'no',why:no})}
  /** Seats someone, or says why not. */
  refuse(id,m){
    if(m.proto!==PROTO)return'This game is on a different version. Update both, then try again.';
    if(this.peers.has(id))return'';
    let name=String(m.name||'').replace(/[^A-Za-z0-9_-]/g,'').slice(0,16)||'Survivor';const key=String(m.key||id).slice(0,64);
    for(const[old,p]of this.peers)if(p.key===key){this.send(old,{t:'no',why:'You joined this game from somewhere else.'});this.bye(old)}   // a fresh connection replaces a stale one
    const taken=n=>this.game.bodies.some(b=>b.key&&b.key!==key&&b.name.toLowerCase()===n.toLowerCase());let k=2,base=name.slice(0,14);while(taken(name))name=base+k++;
    const b=this.game.join(name,key);if(!b)return this.game.bodies.every(b=>b.key)?'This game is full.':'You can rejoin when the next round starts.';
    this.peers.set(id,{key,body:b.id,q:[],ack:0,credit:12,fresh:true});this.send(id,{t:'you',id:b.id,name});this.names();return'';
  }
  bye(id){const p=this.peers.get(id);if(p){this.game.leave(p.key);this.peers.delete(id)}}
  message(id,m){
    if(!m||typeof m!=='object')return;if(m.t==='hello')return this.hello(id,m);if(m.t==='bye')return this.bye(id);const p=this.peers.get(id);if(!p)return;
    if(m.t==='in'&&Array.isArray(m.k))for(const k of m.k.slice(0,20)){if(!Array.isArray(k)||p.q.length>40)break;const s=k[0]|0;if(s<=(p.last||0))continue;p.last=s;p.q.push({s,f:num(k[1],-1,1),r:num(k[2],-1,1),yaw:num(k[3],-1e4,1e4),pitch:num(k[4],-1.5,1.5),b:k[5]|0})}
  }
  apply(b,k){b.in={f:k.f,s:k.r,yaw:k.yaw,pitch:k.pitch,run:!!(k.b&1),crouch:!!(k.b&2),hold:!!(k.b&4),use:!!(k.b&8),tag:!!(k.b&16),jump:!!(k.b&32),walk:!!(k.b&64),prone:!!(k.b&128),dodge:!!(k.b&256)}}
  tick(){
    const g=this.game;
    for(const p of this.peers.values()){const b=g.bodies[p.body];p.credit=Math.min(14,p.credit+1);
      // catch up if packets bunched together, but never faster than real time overall
      while(p.q.length>4&&p.credit>1){const k=p.q.shift();this.apply(b,k);const keep=b.in.use||b.in.tag||b.in.jump||b.in.dodge;if(keep){p.q.unshift({...k,b:k.b});break}g.move(b,STEP);p.ack=k.s;p.credit--}
      const k=p.q.shift();if(k&&p.credit>0){this.apply(b,k);p.ack=k.s;p.credit--}else b.in={yaw:b.yaw,pitch:b.pitch,f:0,s:0,crouch:b.crouch,prone:b.prone,hold:!!b.searching||!!b.press}}
    g.step(STEP);const ev=g.drain(),round=ev.some(e=>e.t==='round');if(round)this.sentProps.clear();if(ev.length)this.send('*',{t:'ev',e:ev.map(slim)});
    if(round)for(const p of this.peers.values())p.fresh=true;
    if(++this.n%2===0)this.snapshot();
  }
  snapshot(){
    const g=this.game,over=g.phase==='end',props=[];
    for(const p of g.props){const k=r3(p.x)+','+r3(p.z);if(this.sentProps.get(p.id)!==k){this.sentProps.set(p.id,k);props.push([p.id,r3(p.x),r3(p.z),r3(p.yaw),r3(p.vx),r3(p.vz)])}}
    const mv=[];for(const m of g.movers){const k=r3(m.x)+','+r3(m.z),i='m'+m.id;if(this.sentProps.get(i)!==k){this.sentProps.set(i,k);mv.push([m.id,r3(m.x),r3(m.z)])}}
    const base={t:'s',map:g.map,n:this.n,time:r3(g.time),left:r3(g.left),ph:g.phase,rd:g.round,ev:g.event?[g.event.kind,g.event.arg||0]:0,win:g.winner?g.winner.map(b=>b.id):0,l:g.lids.map(l=>l.to).join(''),d:g.doors.map(d=>[r3(d.v),d.to]),c:g.chains.map(c=>r3(c.swing)),g:g.gates.map(q=>[r3(q.v),q.to])};
    for(const[id,p]of this.peers){
      // where someone is hiding stays between them and the host
      const b=g.bodies.map(o=>{const secret=o.spot!=null&&o.id!==p.body&&!over;return[secret?-9:r3(o.x),secret?-9:r3(o.z),r3(o.yaw),r3(o.sp),(o.team==='hunt'?1:0)|(o.crouch?2:0)|(o.key?4:0)|(o.team==='out'?8:0)|(o.prone?16:0)|(o.slide>0?32:0)|(o.go?64:0)|(o.dodging>0?128:0),o.spot==null?-1:secret?99:o.spot,o.searching?[o.searching.spot.id,r3(o.searching.t)]:0,r3(o.caughtAt),r3(o.loud),r3(o.y),o.id===p.body?[o.x,o.z,o.y,o.vy,o.sp,o.crouch?1:0,o.prone?1:0,o.slide,o.sdir||0,o.dodging,o.dodgeAt,o.ddir||0,o.wasC?1:0,o.floor||0,o.go?{...o.go}:0]:0]});
      const m={...base,b,ack:p.ack,m:p.fresh?g.movers.map(m=>[m.id,r3(m.x),r3(m.z)]):mv,p:p.fresh?g.props.map(p=>[p.id,r3(p.x),r3(p.z),r3(p.yaw),r3(p.vx),r3(p.vz)]):props};if(p.fresh){m.names=g.bodies.map(o=>o.name);p.fresh=false}this.send(id,m)}
  }
  names(){for(const p of this.peers.values())p.fresh=true}
}
const slim=e=>{const o={};for(const k in e)o[k]=typeof e[k]==='number'?r3(e[k]):e[k];return o};

// ---------- when this file is the worker ----------
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){
  let ws=null,match=null,last=0,acc=0;
  const send=(id,m)=>{if(id==='*'||id==='me')postMessage(m);if(id!=='me'&&ws?.readyState===1)ws.send(JSON.stringify({to:id,m}))};
  onmessage=({data:m})=>{
    if(m.t==='open'){
      match=new Match(send,{only:!!m.only,map:m.map});ws=new WebSocket(m.url);
      ws.onmessage=e=>{let d;try{d=JSON.parse(e.data)}catch{return}if(d.gone)match.bye(d.from);else match.message(d.from,d.m);if(d.gone||d.m?.t==='hello')match.names();count()};
      ws.onclose=()=>postMessage({t:'closed'});ws.onopen=()=>{postMessage({t:'opened'});count()};
      last=performance.now();setInterval(()=>{const t=performance.now();acc=Math.min(.25,acc+(t-last)/1000);last=t;while(acc>=STEP){acc-=STEP;match.tick()}},8);
    }else if(match){match.message('me',m);if(m.t==='hello')count()}
  };
  const count=()=>{if(ws?.readyState===1)ws.send(JSON.stringify({players:match.peers.size}))};
}
