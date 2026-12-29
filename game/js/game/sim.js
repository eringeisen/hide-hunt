// The rules. No graphics, no browser: the same file can run on a server.
// Eight bodies are always in play. A person or the computer drives each one through the same inputs.
import{MAPS,NAMES}from'./maps.js';
// The map in use. A server can run games on different maps, so every way into the rules first calls here()
let boxes,DOORS,SPOTS,PROPS,CHAINS,MOVERS,LADDERS,surfaceAt,placeAt,fogAt,START,SIZE,solidAt,blockAt,DB,W,H,NN,level,links,G,FROM,MAP,HM,cur='';
const SITES={};
export const RULES={seats:8,hide:30,hunt:270,end:10,lastCall:60,walk:2.5,run:4.7,hunterRun:4.85,crouch:1.25,quiet:1.5,jump:4.25,fall:12,crawl:.85,slide:.72,dodge:8,reach:1.7,touch:.95,search:.9,hold:.28,grace:4,risk:[40,68,95]};
const STEP=.32,R=.27,   // STEP: the highest step you can walk up without jumping
  BOTS=['Rook','Wren','Flint','Sable','Moss','Juno','Bracken','Ash','Corvid','Tamsin','Holt','Vesper','Dray','Lark'];
const hyp=Math.hypot,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));

// ---------- the building: who can stand where, what blocks sight and sound ----------
const LV=4,bucket=()=>Array.from({length:SIZE.x+2},()=>Array.from({length:SIZE.z+2},()=>[]));
const cellOf=(g,x,z)=>g[clamp(Math.floor(x),-1,SIZE.x)+1][clamp(Math.floor(z),-1,SIZE.z)+1];
const doorBox=d=>d.axis==='x'?{a:[d.x-.1,d.y,d.z-.55],b:[d.x+.1,d.y+2.15,d.z+.55]}:{a:[d.x-.55,d.y,d.z-.1],b:[d.x+.55,d.y+2.15,d.z+.1]};
const gateBox=g=>{const b=g.y+g.h*(1-g.v),t=g.y+g.h+.01;return g.axis==='x'?{a:[g.x-.07,b,g.z-g.w/2],b:[g.x+.07,t,g.z+g.w/2]}:{a:[g.x-g.w/2,b,g.z-.07],b:[g.x+g.w/2,t,g.z+.07]}};
const moverBox=m=>({a:[m.x-m.hx,m.y,m.z-m.hz],b:[m.x+m.hx,m.y+m.h,m.z+m.hz],m:1});
const apart=(p,q)=>hyp(p.x-q.x,p.z-q.z,((p.y||0)-(q.y||0))*2.5);       // being on another floor counts as far away
function boxT(b,ox,oy,oz,dx,dy,dz){let t0=0,t1=1;
  for(const[o,d,a,c]of[[ox,dx,b.a[0],b.b[0]],[oy,dy,b.a[1],b.b[1]],[oz,dz,b.a[2],b.b[2]]]){if(Math.abs(d)<1e-9){if(o<a||o>c)return 9;continue}let u=(a-o)/d,v=(c-o)/d;if(u>v)[u,v]=[v,u];if(u>t0)t0=u;if(v<t1)t1=v;if(t0>t1)return 9}return t0}
/** First thing in the way from A to B, as a fraction of the way. 9 means clear. `count` collects walls, for sound. */
function ray(ax,ay,az,bx,by,bz,doorState,count){
  const dx=bx-ax,dy=by-ay,dz=bz-az,n=Math.max(1,Math.ceil(hyp(dx,dz)*1.6)),seen=new Set();let best=9;
  for(let i=0;i<=n;i++){const x=ax+dx*i/n,z=az+dz*i/n;for(const b of cellOf(blockAt,x,z)){if(seen.has(b))continue;seen.add(b);const t=boxT(b,ax,ay,az,dx,dy,dz);if(t<9){if(count){b.m===5||b.m===4?count.walls++:count.goods++}if(t<best)best=t}}if(best<i/n&&!count)return best}
  for(let i=0;i<DB.length;i++)if(doorState[i].v<.5){const t=boxT(DB[i],ax,ay,az,dx,dy,dz);if(t<9){if(count)count.doors++;if(t<best)best=t}}
  if(doorState.gates)for(const g of doorState.gates)if(g.v>.02){const t=boxT(gateBox(g),ax,ay,az,dx,dy,dz);if(t<9){if(count)count.doors++;if(t<best)best=t}}
  const M=doorState.movers;if(M)for(const m of M){const t=boxT(moverBox(m),ax,ay,az,dx,dy,dz);if(t<9){if(count)count.goods++;if(t<best)best=t}}
  return best;
}
// Where people can walk: half a metre a square, with a height for every level that square has
const free=(x,z,h=1.75,y=0)=>{if(x<R||z<R||x>SIZE.x-R||z>SIZE.z-R)return false;for(const b of cellOf(solidAt,x,z))if(b.b[1]>y+STEP&&b.a[1]<y+h&&x>b.a[0]-R&&x<b.b[0]+R&&z>b.a[2]-R&&z<b.b[2]+R)return false;return true};
const floorAt=(x,z,y)=>{let g=0;for(const b of cellOf(solidAt,x,z))if(b.walk&&b.b[1]<=y+STEP&&b.b[1]>g&&x>=b.a[0]&&x<=b.b[0]&&z>=b.a[2]&&z<=b.b[2])g=b.b[1];return g};
// can feet really get from here to there, one step at a time?
const stepTo=(x,z,y,X,Z,Y)=>{if(Math.abs(Y-y)<.02)return true;for(let k=1;k<=6;k++){const f=floorAt(x+(X-x)*k/6,z+(Z-z)*k/6,y);if(f<y-STEP-.01)return false;y=f}return Math.abs(y-Y)<.05};
function useMap(id){
  if(cur===id)return;MAP=MAPS[id];HM=MAP.low?1.2:1.75;if(!SITES[id]){const M=MAP;({boxes,surfaceAt,placeAt,START,SIZE}=M);DOORS=M.doors;SPOTS=M.spots;PROPS=M.props;CHAINS=M.chains;MOVERS=M.movers;LADDERS=M.ladders;fogAt=M.fogAt||(()=>0);
    solidAt=bucket();blockAt=bucket();
    for(const b of boxes)for(const[flag,g]of[['solid',solidAt],['block',blockAt]])if(b[flag])
      for(let x=Math.floor(b.a[0]-(g===solidAt?R:0));x<=Math.floor(b.b[0]+(g===solidAt?R:0));x++)for(let z=Math.floor(b.a[2]-(g===solidAt?R:0));z<=Math.floor(b.b[2]+(g===solidAt?R:0));z++)
        if(x>=-1&&x<=SIZE.x&&z>=-1&&z<=SIZE.z)g[x+1][z+1].push(b);
    DB=DOORS.map(doorBox);W=SIZE.x*2;H=SIZE.z*2;NN=W*H*LV;level=new Float32Array(NN).fill(-1);links=[];G=new Float32Array(NN);FROM=new Int32Array(NN);
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=i/2+.25,z=j/2+.25,t=new Set([0]);for(const b of cellOf(solidAt,x,z))if(b.walk&&x>=b.a[0]&&x<=b.b[0]&&z>=b.a[2]&&z<=b.b[2])t.add(b.b[1]);
      let k=0;for(const y of[...t].sort((p,q)=>p-q))if(k<LV&&floorAt(x,z,y)<=y+.001&&free(x,z,HM,y))level[(j*W+i)*LV+k++]=y}
    for(let n=0;n<NN;n++){const l=links[n]=[];if(level[n]<0)continue;const c=(n/LV)|0,i=c%W,j=(c/W)|0,y=level[n],ok=(I,J)=>{if(I<0||J<0||I>=W||J>=H)return -1;for(let k=0;k<LV;k++){const q=(J*W+I)*LV+k;if(level[q]>=0&&Math.abs(level[q]-y)<=.45&&stepTo(i/2+.25,j/2+.25,y,I/2+.25,J/2+.25,level[q]))return q}return -1};
      for(let q=-1;q<=1;q++)for(let p=-1;p<=1;p++){if(!p&&!q)continue;const k=ok(i+p,j+q);if(k<0||p&&q&&(ok(i+p,j)<0||ok(i,j+q)<0))continue;l.push(k,p&&q?1.414:1)}}
    SITES[id]=[boxes,DOORS,SPOTS,PROPS,CHAINS,MOVERS,LADDERS,surfaceAt,placeAt,fogAt,START,SIZE,solidAt,blockAt,DB,W,H,NN,level,links,G,FROM]}
  else[boxes,DOORS,SPOTS,PROPS,CHAINS,MOVERS,LADDERS,surfaceAt,placeAt,fogAt,START,SIZE,solidAt,blockAt,DB,W,H,NN,level,links,G,FROM]=SITES[id];
  cur=id;
}
const near=(x,z,y=0)=>{const ci=clamp(Math.floor(x*2),0,W-1),cj=clamp(Math.floor(z*2),0,H-1);let b=-1,bd=99;for(let r=0;r<5&&b<0;r++)for(let q=-r;q<=r;q++)for(let p=-r;p<=r;p++){const I=ci+p,J=cj+q;if(I<0||J<0||I>=W||J>=H)continue;for(let k=0;k<LV;k++){const n=(J*W+I)*LV+k;if(level[n]<0||Math.abs(level[n]-y)>2.4)continue;const d=hyp(I/2+.25-x,J/2+.25-z)+Math.abs(level[n]-y);if(d<bd){bd=d;b=n}}}return b};
/** Corners to walk through, as [x,z,y]. avoid: keep away from these. extra: a cost for squares with things in them. */
export function path(ax,az,bx,bz,avoid,ay=0,by=0,extra){
  const s=near(ax,az,ay),e=near(bx,bz,by);if(s<0||e<0)return null;if(s===e)return[[bx,bz,by]];
  const g=G.fill(1e9),from=FROM.fill(-1),heap=[[0,s]];g[s]=0;const X=n=>((n/LV)|0)%W/2+.25,Z=n=>(((n/LV)|0)/W|0)/2+.25,ex=X(e),ez=Z(e);
  const push=v=>{let i=heap.push(v)-1;while(i){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}};
  const pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=heap[i][0])break;[heap[c],heap[i]]=[heap[i],heap[c]];i=c}}return t};
  while(heap.length){const[f,c]=pop();if(c===e)break;if(f>g[c]+hyp(X(c)-ex,Z(c)-ez)*2+.01)continue;const l=links[c];
    for(let q=0;q<l.length;q+=2){const k=l[q];let w=l[q+1];if(avoid)for(const a of avoid){const d=hyp(X(k)-a.x,Z(k)-a.z,(level[k]-(a.y||0))*2);if(d<7)w+=(7-d)*1.6}if(extra)w+=extra.get(k)||0;if(HM<1.5&&!free(X(k),Z(k),1.75,level[k]))w+=1.2;
      const n=g[c]+w;if(n<g[k]-1e-4){g[k]=n;from[k]=c;push([n+hyp(X(k)-ex,Z(k)-ez)*2,k])}}}
  if(from[e]<0||g[e]>390&&g[e]<1e8)return null;const out=[];for(let c=e;c!==s&&c>=0;c=from[c])out.push([X(c),Z(c),level[c]]);out.reverse();
  // keep only the corners
  const clear=(a,b)=>{const n=Math.ceil(hyp(b[0]-a[0],b[1]-a[1])*5);let y=a[2];for(let i=1;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n,f=floorAt(x,z,y);if(Math.abs(f-y)>.42||!free(x,z,HM,f))return false;y=f;if(extra?.size&&extra.has(near(x,z,y)))return false}return Math.abs(y-b[2])<.45};
  if(avoid)return out;const r=[];let a=[ax,az,ay],i=0;while(i<out.length){let k=Math.min(out.length-1,i+14);while(k>i&&!clear(a,out[k]))k--;r.push(out[k]);a=out[k];i=k+1}return r;
}

/** For checking maps: every square somebody could stand on, and whether feet can get there from here. */
export const flood=(x,z,y=0)=>{const on=new Set([near(x,z,y)]),q=[...on];while(q.length){const l=links[q.pop()];for(let i=0;i<l.length;i+=2)if(!on.has(l[i])){on.add(l[i]);q.push(l[i])}}const o=[];for(let n=0;n<NN;n++)if(level[n]>=0){const c=(n/LV)|0;o.push([c%W/2+.25,((c/W)|0)/2+.25,level[n],on.has(n)])}return o};

const BIG=1e3;
export class Game{
  constructor({random=Math.random,only=false,map='warehouse'}={}){
    this.choice=map==='random'||MAPS[map]?map:'random';this.map='';this.next='';this.bag=[];this.rnd=random;this.only=only;this.goal=1;   // only: nobody but real people. Empty seats sit out as team 'out'
    this.slack=0;this.time=0;this.round=0;this.ev=[];this.gone=new Map();
    const names=[...BOTS].sort(()=>random()-.5);
    this.bodies=Array.from({length:RULES.seats},(_,id)=>({id,bot:names[id],name:names[id],key:null,x:0,z:0,yaw:0,pitch:0,sp:0,y:0,vy:0,in:{},skill:.7+random()*.4}));
    this.newRound();
  }
  here(){useMap(this.map)}
  /** Furnish the building: a new map means new doors, lids and heavy things. */
  setMap(id){this.map=id;this.here();this.doors=DOORS.map(d=>({...d,v:0,to:0,rate:2.6,at:-99}));this.movers=this.doors.movers=MOVERS.map(m=>({...m}));this.gates=this.doors.gates=MAP.gates.map(g=>({...g,v:0,to:0,rate:1,at:0}));this.lids=SPOTS.map(()=>({v:0,to:0,been:false}));this.loose()}
  loose(){this.props=PROPS.map(p=>({...p,vx:0,vz:0,spin:0,roll:0,tip:0,next:0}));this.chains=CHAINS.map(c=>({...c,swing:0,next:0,hits:0}))}
  /** How thick the fog is right now, 0 to 1. */
  get fog(){this.here();return fogAt(this.time)}
  /** How far the floor leans right now, in radians. Only a ship does this. */
  get tilt(){this.here();return MAP.tiltAt?MAP.tiltAt(this.time):0}
  /** Steam vents that are blowing right now, each with how hard, 0 to 1. */
  steam(){this.here();const l=[];for(const v of MAP.vents){const p=((this.time+v.off)%v.period+v.period)%v.period;if(p<v.burst)l.push({v,k:Math.min(1,p/.5,(v.burst-p)/1.2)})}return l}
  /** How well sound carries from here: 1 is normal, less means something is drowning it out. */
  hush(x,z){const k=this.event?.kind;let m=k==='vent'||k==='rumble'?.55:k==='fair'?.42:k==='bell'?.06:1;if(MAP.vents.length)for(const{v,k}of this.steam())if(k>.3&&hyp(v.x-x,v.z-z)<8)m=Math.min(m,.32);return m}
  /** How well someone at o can be seen, given what the building is doing. */
  lit(o){const e=this.event,k=e?.kind;if(k==='outage')return .6;if(k==='blackout')return .3;if(k==='fair')return 1.35;if(k==='wing'){const z=MAP.zones[e.arg];if(z&&o.x>z.x0&&o.x<z.x1&&o.z>z.z0&&o.z<z.z1)return .4}return 1}
  emit(t,o={}){this.ev.push({t,...o})}
  drain(){const e=this.ev;this.ev=[];return e}
  get hiders(){return this.bodies.filter(b=>b.team==='hide')}
  get hunters(){return this.bodies.filter(b=>b.team==='hunt')}
  get people(){return this.bodies.filter(b=>b.key)}

  // ---------- rounds ----------
  newRound(){
    // a new game is always somewhere else. Only a game that was still waiting for people starts where they are
    const next=!this.map?(this.choice==='random'?this.nextMap():this.choice):this.phase==='wait'?this.map:this.next||this.nextMap();this.next='';this.bag=this.bag.filter(k=>k!==next);if(next!==this.map)this.setMap(next);else this.here();
    const wait=this.only&&this.people.length<2;if(!wait)this.round++;this.phase=wait?'wait':'hide';this.left=wait?0:RULES.hide;this.goal=1;this.winner=null;this.event=null;this.nextEvent=(MAP.beat?.first??35)+this.rnd()*20;this.nextCall=0;this.gone.clear();
    const B=this.only?this.people:this.bodies,last=B.filter(b=>b.started),pool=B.filter(b=>!b.started),h=wait?null:(pool.length?pool:B)[Math.floor(this.rnd()*(pool.length?pool.length:B.length))];last.forEach(b=>b.started=pool.length?b.started:false);if(h)h.started=true;
    const at=[...START.hide].sort(()=>this.rnd()-.5);let k=0;
    for(const b of this.bodies){const q=at[k++]||at[0],s=b===h?START.hunt:[q[0],q[1],this.rnd()*6.28,q[2]];if(b===h)k--;Object.assign(b,{team:b===h?'hunt':this.only&&!b.key?'out':'hide',x:s[0],z:s[1],yaw:s[2],pitch:0,sp:0,y:s[3]||0,floor:s[3]||0,vy:0,spot:null,crouch:false,searching:null,press:null,prone:false,slide:0,dodging:0,dodgeAt:0,go:null,wasC:false,stride:0,loud:0,anchor:null,risk:0,stage:0,safe:0,caughtAt:0,mind:{next:this.rnd()*.4,route:null},caught:0})}
    this.loose();for(const d of this.doors){d.v=d.to=0;d.at=-99}for(const l of this.lids){l.v=l.to=0;l.been=false}
    for(const g of this.gates){g.v=g.to=0;g.rate=1}for(const m of this.movers){const o=MOVERS[m.id];m.x=o.x;m.z=o.z;m.slid=m.v=0}this.seenSpots=new Map();this.emit('round',{n:this.round,wait,map:this.map});
  }
  /** Which map comes next. Every map gets its turn before any comes round again. */
  nextMap(){if(!this.bag.length)this.bag=Object.keys(MAPS).filter(k=>k!==this.map);return this.bag[Math.floor(this.rnd()*this.bag.length)]}
  startHunt(){this.goal=this.hiders.length>1?1:0;this.phase='hunt';this.left=RULES.hunt;this.emit('hunt')}
  /** list: who won. found: the last hider was caught, so the win belongs to the hunt. */
  finish(list,found=false){this.phase='end';this.left=RULES.end;this.winner=list;this.next=this.nextMap();this.emit('end',{next:this.next,names:list.map(b=>b.name),ids:list.map(b=>b.id),found})}
  /** The only way anybody changes team during a round. */
  catchBody(b,by){
    this.here();    if(this.phase!=='hunt'||b.team!=='hide'||by.team!=='hunt'||this.time<b.safe)return false;
    if(b.spot!=null){const s=SPOTS[b.spot];b.x=s.ex;b.z=s.ez;b.y=s.y;b.spot=null}
    b.team='hunt';b.caughtAt=this.time;b.crouch=b.prone=false;b.slide=0;b.go=null;b.mind={next:1.6,route:null};b.risk=b.stage=0;by.caught++;
    const left=this.hiders.length;this.emit('caught',{id:b.id,name:b.name,by:by.id,byName:by.name,left,x:b.x,y:b.y,z:b.z});
    if(left<=this.goal)left?this.finish(this.hiders):this.finish([by],true);return true;
  }

  // ---------- people coming and going ----------
  /** Puts a person into the body that makes sense and returns it, or null if every seat is taken. */
  join(name,key){
    this.here();    const mine=this.bodies.find(b=>b.key===key);if(mine)return mine;
    const seats=this.bodies.filter(b=>!b.key);if(!seats.length)return null;
    const old=this.gone.get(key);let b=null;if(this.only)return this.sit(name,key,old,seats);
    if(old&&old.round===this.round&&!old.body.key){
      if(this.time-old.at<60)b=old.body;                                  // a dropped connection: same spot back
      else if(old.team==='hide')b=seats.find(s=>s.team==='hide')||null;    // never hide, look around, then return as a hunter
      if(!b&&old.team==='hide')return null;
    }
    if(!b){
      const left=[...this.gone.values()].filter(g=>g.round===this.round&&!g.body.key).sort((p,q)=>q.at-p.at)[0];
      const fewHiders=this.phase==='hunt'&&this.hiders.length<=2;
      const want=fewHiders?'hunt':left?left.body.team:this.phase==='hide'?'hide':'hunt';
      b=(left&&left.body.team===want&&left.body)||seats.find(s=>s.team===want)||seats[0];
    }
    b.key=key;b.name=name;b.in={yaw:b.yaw,pitch:0};b.mind={next:0,route:null};this.gone.delete(key);if(b.team==='hide')b.safe=this.time+RULES.grace;
    this.emit('join',{id:b.id,name,team:b.team});return b;
  }
  /** Taking a seat when only real people play. */
  sit(name,key,old,seats){
    const hunting=this.phase==='hunt'||this.phase==='end';let b=old&&old.round===this.round&&!old.body.key&&this.time-old.at<60?old.body:null;
    if(b)b.team=old.team;else{
      if(old?.round===this.round&&old.team==='hide'&&this.phase==='hunt')return null;b=seats[0];
      const q=START.hide.find(q=>!this.people.some(p=>hyp(p.x-q[0],p.z-q[1])<.7))||START.hide[0],s=hunting?START.hunt:[q[0],q[1],undefined,q[2]];b.y=b.floor=s[3]||0;
      Object.assign(b,{team:hunting?'hunt':'hide',x:s[0],z:s[1],yaw:s[2]??this.rnd()*6.28,pitch:0,caughtAt:0,started:false})}
    Object.assign(b,{key,name,in:{yaw:b.yaw,pitch:0},sp:0,vy:0,spot:null,searching:null,press:null,prone:false,slide:0,dodging:0,dodgeAt:0,go:null,wasC:false,anchor:null,risk:0,stage:0});this.gone.delete(key);if(b.team==='hide')b.safe=this.time+RULES.grace;
    this.emit('join',{id:b.id,name,team:b.team});return b;
  }
  /** After somebody real leaves and nobody takes over: is there still a round to play? */
  settle(){
    if(this.phase!=='hide'&&this.phase!=='hunt')return;const n=this.hiders.length;
    if(this.people.length<2||!this.hunters.length)this.newRound();else if(this.phase==='hunt'&&n<=this.goal)n?this.finish(this.hiders):this.finish(this.hunters.slice(0,1),true);
  }
  /** The computer takes over on the spot, so leaving never saves you and never stalls a round. */
  leave(key){this.here();const b=this.bodies.find(b=>b.key===key);if(!b)return;this.gone.set(key,{body:b,team:b.team,at:this.time,round:this.round});b.key=null;const n=b.name;b.name=b.bot;b.in={};b.mind={next:.5,route:null};this.emit('leave',{id:b.id,name:n});if(this.only){b.team='out';b.spot=b.searching=b.press=null;b.sp=0;this.settle()}}

  // ---------- sound ----------
  /** How far a sound feels: distance, plus walls, shut doors and shelves in between. */
  reach(ax,az,bx,bz,ay=0,by=0){this.here();const c={walls:0,doors:0,goods:0},d=hyp(ax-bx,az-bz,ay-by);if(d>45)return{d,c};ray(ax,ay+1.4,az,bx,by+1.4,bz,this.doors,c);return{d:d+(Math.abs(ay-by)>2?1.5:0)+c.walls*4.5+c.doors*3+Math.min(4,c.goods)*.9,c}}
  noise(kind,x,z,r,o={}){
    this.emit('noise',{kind,x,z,r,y:o.y??.1,id:o.id??-1,v:o.v??1});
    const src=o.id!=null?this.bodies[o.id]:null;if(src)src.loud=Math.max(src.loud,r);
    if(this.phase!=='hunt'||src?.team==='hunt')return;
    const mask=this.hush(x,z);
    for(const h of this.bodies)if(h.team==='hunt'&&!h.key){const fy=Math.max(0,(o.y??.1)-(o.up??.1)),e=this.reach(x,z,h.x,h.z,fy,h.y).d,range=r*mask*h.skill*.72;
      if(e<range){const w=1-e/range,m=h.mind;if(!m.heard||w>m.heard.w*.7||this.time-m.heard.t>3){const err=(.6+e*.22)*(MAP.twist==='echo'?2.3:1);m.heard={x:clamp(x+(this.rnd()-.5)*2*err,.6,SIZE.x-.6),z:clamp(z+(this.rnd()-.5)*2*err,.6,SIZE.z-.6),w,y:fy,t:this.time};m.next=Math.min(m.next,.25)}}}
  }

  // ---------- what someone can use ----------
  focus(b){
    this.here();    if(b.spot!=null)return{type:'exit',spot:SPOTS[b.spot]};let best=null,bd=50;const fx=Math.sin(b.yaw),fz=Math.cos(b.yaw);
    const look=(x,z,max)=>{const dx=x-b.x,dz=z-b.z,d=hyp(dx,dz);if(d>max)return 99;const c=(dx*fx+dz*fz)/(d||1);return c<.45&&d>.5?99:d*(1+6*(1-c))};
    for(const d of this.doors){if(Math.abs(d.y-b.y)>1)continue;const k=look(d.x,d.z,RULES.reach);if(k<bd){bd=k;best={type:'door',door:d}}}
    for(const s of SPOTS){if(Math.abs(s.y-b.y)>.8||hyp(s.ex-b.x,s.ez-b.z)>1.25)continue;const k=look(s.x,s.z,2.1)+.1;if(k<bd){bd=k;const open=!!(s.lid&&this.lids[s.id].to);best={type:b.team==='hunt'?(open?'shut':'search'):'hide',spot:s,open}}}
    for(const g of this.gates)if(g.use&&Math.abs(g.y-b.y)<1){const u=g.w/2-.2,x=g.axis==='x'?g.x:clamp(b.x,g.x-u,g.x+u),z=g.axis==='x'?clamp(b.z,g.z-u,g.z+u):g.z,k=look(x,z,1.5)+.35;if(k<bd){bd=k;best={type:'gate',gate:g}}}
    return best;
  }
  use(b,f){
    if(!f)return;
    if(f.type==='door'){const d=f.door,to=d.to?0:1,soft=b.crouch;d.to=to;d.rate=soft?.6:to?3:4.2;d.at=this.time;const base={metal:12,rust:15,wood:9}[d.kind]*(b.sp>3.4?1.35:1);if(b.sp>3.4)d.rate=8;this.noise(soft?'creak':(to?'door':'slam')+{metal:'M',rust:'R',wood:'W'}[d.kind],d.x,d.z,soft?base*.3:to?base:base*1.25,{id:b.id,y:d.y+1.2,up:1.2})}
    else if(f.type==='gate'){const g=f.gate;g.to=g.to?0:1;g.rate=b.crouch?.4:1.15;g.by=b.id;this.noise('gate',g.x,g.z,b.crouch?8:17,{id:b.id,y:g.y+1.2,up:1.2})}
    else if(f.type==='shut'||f.type==='lid'){const l=this.lids[f.spot.id];if(f.type==='lid'&&this.bodies.some(o=>o.spot===f.spot.id)){this.emit('taken',{id:b.id});return}l.to=l.to?0:1;this.noise(LID(f.spot,l.to),f.spot.x,f.spot.z,LOUD[f.spot.type]*(b.crouch?.35:.8),{id:b.id,y:f.spot.y+.9,up:.9})}
    else if(f.type==='hide'){if(this.bodies.some(o=>o.spot===f.spot.id)){this.emit('taken',{id:b.id});return}b.spot=f.spot.id;const l=this.lids[f.spot.id];if(f.spot.lid){l.v=1;l.to=0}b.x=f.spot.x;b.z=f.spot.z;b.yaw=f.spot.yaw;b.crouch=false;b.sp=0;b.y=f.spot.y;b.vy=0;this.noise(LID(f.spot,0),f.spot.x,f.spot.z,b.wasCrouch?3:LOUD[f.spot.type],{id:b.id,y:f.spot.y+.9,up:.9});this.emit('spot',{id:f.spot.id,by:b.id})}
    else if(f.type==='exit'){const s=f.spot;b.spot=null;if(s.lid)this.lids[s.id].to=1;b.x=s.ex;b.z=s.ez;b.y=s.y;b.vy=0;b.wasCrouch=false;this.noise(LID(s,1),s.x,s.z,LOUD[s.type],{id:b.id,y:s.y+.9,up:.9});this.emit('spot',{id:s.id,by:b.id})}
  }
  search(b,s){this.noise(LID(s,1),s.x,s.z,9,{id:b.id,y:s.y+.9,up:.9});this.emit('spot',{id:s.id,by:b.id,search:true});this.seenSpots.set(s.id,this.time);if(s.lid){this.lids[s.id].to=1;this.lids[s.id].been=true}const f=this.bodies.find(o=>o.team==='hide'&&(o.spot===s.id||o.spot==null&&o.prone&&!s.lid&&Math.abs(o.y-s.y)<.5&&hyp(o.x-s.x,o.z-s.z)<1.25));if(f)this.catchBody(f,b);else this.emit('empty',{id:b.id})}

  // ---------- one tick ----------
  step(dt){
    this.here();    this.time+=dt;this.left=Math.max(this.phase==='wait'?0:-1,this.left-dt);
    if(this.phase==='wait'){if(this.people.length>1){this.newRound();return}}
    else if(this.left<=0){if(this.phase==='hide')this.startHunt();else if(this.phase==='hunt')this.finish(this.hiders);else{this.newRound();return}}
    if(this.phase==='hunt')this.pressure(dt);
    for(const b of this.bodies){if(b.team==='out')continue;if(!b.key)this.think(b,dt);this.move(b,dt)}
    this.things(dt);
    if(this.phase==='hunt')for(const h of this.bodies)if(h.team==='hunt'&&this.time-h.caughtAt>1.5)for(const b of this.bodies){
      if(b.team!=='hide'||b.spot!=null||Math.abs(b.y-h.y)>1.1||b.dodging>.06)continue;const d=hyp(b.x-h.x,b.z-h.z,(b.y-h.y)*.5);
      if(d<(h.in.tag||!h.key&&!free(b.x,b.z,1.2,b.y)?RULES.reach+.25:RULES.touch)+(h.key?this.slack:0)&&(d<.8||(Math.sin(h.yaw)*(b.x-h.x)+Math.cos(h.yaw)*(b.z-h.z))/d>.35)&&ray(h.x,h.y+1.1,h.z,b.x,b.y+(b.prone?.25:.8),b.z,this.doors)>=1)this.catchBody(b,h);if(this.phase!=='hunt')return}
    for(const b of this.bodies)b.in.use=b.in.tag=b.in.jump=b.in.dodge=false;
  }
  move(b,dt){
    const i=b.in;b.loud=Math.max(0,b.loud-dt*9);
    if(i.yaw!=null)b.yaw=i.yaw;if(i.pitch!=null)b.pitch=i.pitch;
    const frozen=this.phase==='end'||(this.phase==='hide'&&b.team==='hunt')||(b.caughtAt&&this.time-b.caughtAt<1.4&&b.team==='hunt');
    if(frozen){b.sp=0;b.searching=null;b.go=null;b.slide=0;return}
    if(b.go){this.carry(b,dt);return}
    if(i.use&&!b.searching){const f=this.focus(b);if(f?.type==='search')b.searching={spot:f.spot,t:0};else if(f?.type==='hide'&&f.spot.lid)b.press={spot:f.spot,t:0};else{b.wasCrouch=b.crouch;this.use(b,f)}}
    // tap to open or shut it, hold to climb in
    if(b.press&&!this.replaying){const p=b.press,s=p.spot;p.t+=dt;if(hyp(s.ex-b.x,s.ez-b.z)>1.5||b.team!=='hide')b.press=null;else if(p.t>=RULES.hold){b.press=null;b.wasCrouch=b.crouch;this.use(b,{type:'hide',spot:s})}else if(!i.hold){b.press=null;this.use(b,{type:'lid',spot:s})}if(b.spot!=null)return}
    if(b.searching){b.sp=0;const s=b.searching;if(i.f||i.s)b.searching=null;else if((s.t+=dt)>=RULES.search){b.searching=null;this.search(b,s.spot)}return}
    if(b.spot!=null){b.sp=0;return}
    const low=b.y-(b.floor||0)<.05;
    // crouching at a run turns into a slide
    if(i.crouch&&!b.wasC&&b.sp>3.4&&low&&b.slide<=-.7){b.slide=RULES.slide;b.sdir=b.yaw+Math.atan2(-(i.s||0),i.f||1);if(!this.replaying)this.noise('land',b.x,b.z,7,{id:b.id,y:b.y+.1,v:this.ground(b)})}
    b.wasC=!!i.crouch;b.slide=Math.max(-1,b.slide-dt);const sliding=b.slide>0;
    b.prone=(!!i.prone&&!sliding&&low)||(b.prone||b.crouch||sliding)&&!free(b.x,b.z,1.2,b.y);
    b.crouch=!!i.crouch||b.prone||sliding||!free(b.x,b.z,1.75,b.y)&&!!b.crouch;
    if(i.jump&&!b.prone&&low&&!sliding){const g=this.hurdle(b);if(g){b.go=g;b.crouch=false;this.carry(b,dt);return}}
    this.fall(b,i,dt);const grounded=b.y-b.floor<.03;const mag=Math.min(1,hyp(i.f||0,i.s||0));
    if(i.dodge&&grounded&&!b.prone&&!sliding&&this.time>=b.dodgeAt){b.dodgeAt=this.time+RULES.dodge;b.dodging=.24;b.ddir=mag?b.yaw+Math.atan2(-(i.s||0),i.f||0):b.yaw+Math.PI;if(!this.replaying)this.noise('step',b.x,b.z,9,{id:b.id,y:b.y+.1,v:this.ground(b)})}
    if(sliding||b.dodging>0){const dash=!sliding;b.dodging=Math.max(0,b.dodging-dt);const v=dash?8.2:2.1+3.7*Math.pow(b.slide/RULES.slide,.7),a=dash?b.ddir:b.sdir;b.sp=dash?2.4:v;this.slide(b,Math.sin(a)*v*dt,Math.cos(a)*v*dt,dash?1.75:.62,null);return}
    const v=mag*(b.prone?RULES.crawl:b.crouch?RULES.crouch:i.walk?RULES.quiet:i.run&&(i.f||0)>0?(b.team==='hunt'?RULES.hunterRun:RULES.run):RULES.walk);b.sp+=(v-b.sp)*Math.min(1,dt*9);
    if(b.sp<.05||!mag){if(!mag&&b.sp<.3)b.sp=0;if(!mag)return}
    const a=b.yaw+Math.atan2(-(i.s||0),i.f||0);const dx=Math.sin(a)*b.sp*dt,dz=Math.cos(a)*b.sp*dt,h=b.prone?.52:b.crouch?1.2:1.75,ox=b.x,oz=b.z;
    this.slide(b,dx,dz,h,grounded?b:null);const went=hyp(b.x-ox,b.z-oz);
    if(grounded)b.stride+=went;const len=b.prone?.55:b.crouch?.62:b.sp>3.4?1.45:b.sp<1.8?.68:.82;
    if(b.stride>len){b.stride=0;const s=this.under(b),k={concrete:1,metal:1.3,water:1.35,glass:1.9,carpet:.55}[s],base=b.prone?1.4:b.crouch?2.1:b.sp>3.4?13:b.sp<1.8?3.2:6;b.foot=!b.foot;this.noise('step',b.x,b.z,base*k,{id:b.id,y:b.y+.1,v:s==='concrete'?0:{metal:1,water:2,glass:3,carpet:4}[s]})}
    // things you brush against
    if(!this.replaying)if(b.y<.4)for(const p of this.props){const dx=p.x-b.x,dz=p.z-b.z,d=hyp(dx,dz),r=R+PR[p.kind];if(d<r&&d>.001){const f=b.sp;p.x=b.x+dx/d*r;p.z=b.z+dz/d*r;if(this.time>p.next&&f>.5){p.vx=dx/d*f*KICK[p.kind];p.vz=dz/d*f*KICK[p.kind];p.spin=(this.rnd()-.5)*f*4;p.next=this.time+.45;p.tip=1;this.noise(p.kind,p.x,p.z,NOISY[p.kind]*(.35+f*.28),{id:b.id,v:clamp(f/4,.2,1)});p.roll=this.time+.35}}}
    if(!this.replaying)for(const c of this.chains)if(Math.abs(c.Y-b.y)<1&&hyp(c.x-b.x,c.z-b.z)<.42&&this.time>c.next){c.swing=clamp(b.sp/3,.3,1);c.next=this.time+3.2;c.hits=4;c.beat=this.time+.5;this.noise('chain',c.x,c.z,5+b.sp*2.2,{id:b.id,y:c.Y+1.6,up:1.6})}
  }
  // ---------- over, up and along ----------
  /** The highest solid thing at this point that is in the way of someone standing at height y. */
  topAt(x,z,y){let t=0;const see=(q,c)=>{if(q.b[1]>y+STEP&&q.a[1]<y+1.5&&x>q.a[0]-.02&&x<q.b[0]+.02&&z>q.a[2]-.02&&z<q.b[2]+.02)t=Math.max(t,c?q.b[1]:BIG)};
    for(const q of cellOf(solidAt,x,z))see(q,q.climb);for(const m of this.movers)if(Math.abs(m.x-x)<1&&Math.abs(m.z-z)<1)see(moverBox(m),true);for(let j=0;j<DB.length;j++)if(this.doors[j].v<.55)see(DB[j],false);for(const g of this.gates)if(g.v>.02)see(gateBox(g),false);return t}
  room(x,z,h,y){return free(x,z,h,y)&&!this.movers.some(m=>m.y+m.h>y+STEP&&m.y<y+h&&Math.abs(m.x-x)<m.hx+R&&Math.abs(m.z-z)<m.hz+R)}
  /** What pressing jump would do here: vault it, climb onto it, or take a ladder. null: just jump. */
  hurdle(b){
    this.here();    const fx=Math.sin(b.yaw),fz=Math.cos(b.yaw),y=b.y,at=(k,x1,z1,y1,top,T)=>({k,t:0,T,x0:b.x,z0:b.z,y0:y,x1,z1,y1,top});
    for(const l of LADDERS){if(Math.abs(l.y0-y)<.5&&hyp(l.x-b.x,l.z-b.z)<.75&&fx*Math.sin(l.yaw)+fz*Math.cos(l.yaw)>.4)return at('ladder',l.tx,l.tz,l.y1,l.y1,.5+(l.y1-l.y0)*.42);
      if(Math.abs(l.y1-y)<.5&&hyp(l.tx-b.x,l.tz-b.z)<1.1&&fx*Math.sin(l.yaw)+fz*Math.cos(l.yaw)<-.5)return at('ladder',l.x,l.z,l.y0,l.y1,.5+(l.y1-l.y0)*.3)}
    let d0=0,top=0;for(let d=.1;d<.86&&!top;d+=.04){top=this.topAt(b.x+fx*d,b.z+fz*d,y);d0=d}
    const h=top-y;if(!top||h>2.3)return null;
    if(h<=1.25){let far=top;for(let d=d0+.3;d<=d0+1.75;d+=.09){const x=b.x+fx*d,z=b.z+fz*d,t=this.topAt(x,z,y);if(t>top+.25)break;far=Math.max(far,t);if(t)continue;const f=floorAt(x,z,y),y1=f>y-.5?f:y;if(!this.room(x,z,1.2,y1))continue;const mx=b.x+fx*(d0+.05),mz=b.z+fz*(d0+.05);if(!free(mx,mz,.95,top))break;return at('vault',x,z,y1,far,.34+.09*d)}}
    for(const u of[.4,.32,.5]){const x=b.x+fx*(d0+u),z=b.z+fz*(d0+u),t=this.topAt(x,z,y);if(!t||Math.abs(t-top)>.3||!this.room(x,z,1.2,t))continue;return at('mantle',x,z,t,t,.34+.26*h)}
    return null;
  }
  /** Carry someone through a vault, a climb or a ladder. */
  carry(b,dt){
    const g=b.go;if(!g.t&&!this.replaying)this.noise('soft',b.x,b.z,g.k==='ladder'?7:5,{id:b.id,y:b.y+.8,up:.8});g.t+=dt;const u=Math.min(1,g.t/g.T),e=u*u*(3-2*u);let k,y;
    if(g.k==='vault'){k=e;y=g.y0+(g.y1-g.y0)*u+(g.top+.06-Math.max(g.y0,g.y1))*Math.pow(Math.sin(Math.PI*u),.75)}
    else if(g.k==='mantle'){const r=Math.min(1,u/.68);y=g.y0+(g.y1-g.y0)*r*r*(3-2*r);k=Math.max(0,(u-.5)/.5);k=k*k*(3-2*k)}
    else{const up=g.y1>g.y0,r=up?Math.min(1,u/.82):Math.max(0,(u-.18)/.82);y=g.y0+(g.y1-g.y0)*r;k=up?Math.max(0,(u-.8)/.2):Math.min(1,u/.2);if(!this.replaying&&Math.floor(u*9)!==Math.floor((u-dt/g.T)*9))this.noise('step',b.x,b.z,7,{id:b.id,y,v:1})}
    b.x=g.x0+(g.x1-g.x0)*k;b.z=g.z0+(g.z1-g.z0)*k;b.y=y;b.floor=y;b.vy=0;b.sp=g.k==='vault'?3:0;b.stride=0;b.wasC=!!b.in.crouch;
    if(u>=1){b.go=null;b.y=g.y1;b.floor=g.y1;b.crouch=!free(b.x,b.z,1.75,b.y);if(!this.replaying&&g.k!=='ladder')this.noise('land',b.x,b.z,6,{id:b.id,y:b.y+.1,v:this.ground(b)})}
  }
  /** Jumping, falling, steps, and standing on low things. */
  fall(b,i,dt){
    let g=0,on=null;const was=b.y-(b.floor||0)<.03&&b.vy<=0,up=was?STEP:.12,test=q=>{if(q.b[1]<=b.y+up&&q.b[1]>g&&b.x>q.a[0]-.12&&b.x<q.b[0]+.12&&b.z>q.a[2]-.12&&b.z<q.b[2]+.12){g=q.b[1];on=q}};
    for(const q of cellOf(solidAt,b.x,b.z))if(!was||q.walk||q.b[1]<=b.y+.12)test(q);for(const m of this.movers)if(Math.abs(m.x-b.x)<1&&Math.abs(m.z-b.z)<1&&m.y+m.h<=b.y+.12)test(moverBox(m));
    b.floor=g;b.on=on;
    if(i.jump&&b.y-g<.03&&!b.crouch){b.vy=RULES.jump;b.y=g;this.noise('land',b.x,b.z,3.5,{id:b.id,y:b.y+.1,v:this.ground(b)});}
    if(was&&b.vy<=0&&Math.abs(b.y-g)<=STEP+.02){b.y=g;b.vy=0;return}                       // up or down a step
    if(b.y>g||b.vy>0){b.vy-=RULES.fall*dt;b.y+=b.vy*dt;if(b.y<=g){const hit=-b.vy;b.y=g;b.vy=0;if(hit>1.5)this.noise('land',b.x,b.z,Math.min(19,4+hit*1.7)*{concrete:1,metal:1.3,water:1.35,glass:1.9,carpet:.6}[this.under(b)],{id:b.id,y:b.y+.1,v:this.ground(b)})}}
  }
  /** What is underfoot. */
  under(b){const q=b.on;return!q?surfaceAt(b.x,b.z):q.slab?surfaceAt(b.x,b.z,q.b[1]):q.m===9?'metal':'concrete'}
  ground(b){return{concrete:0,metal:1,water:2,glass:3,carpet:4}[this.under(b)]}
  slide(b,dx,dz,h,who){const Y=b.y||0,M=this.movers.filter(m=>Math.abs(m.x-b.x)<m.hx+R+.3&&Math.abs(m.z-b.z)<m.hz+R+.3&&m.y+m.h>Y+STEP&&m.y<Y+h&&!(Math.abs(m.x-b.x)<m.hx+R-.06&&Math.abs(m.z-b.z)<m.hz+R-.06));   // one you are already inside lets you out
    const n=Math.ceil(hyp(dx,dz)/.12)||1;for(let i=0;i<n;i++){let x=b.x+dx/n,z=b.z+dz/n;
      const fix=q=>{if(q.b[1]<=Y+STEP||q.a[1]>=Y+h)return;const px=clamp(x,q.a[0],q.b[0]),pz=clamp(z,q.a[2],q.b[2]);let ex=x-px,ez=z-pz,d=hyp(ex,ez);if(d>=R)return;if(d>1e-5){x=px+ex/d*R;z=pz+ez/d*R}else{const l=x-q.a[0],r=q.b[0]-x,u=z-q.a[2],w=q.b[2]-z,m=Math.min(l,r,u,w);if(m===l)x=q.a[0]-R;else if(m===r)x=q.b[0]+R;else if(m===u)z=q.a[2]-R;else z=q.b[2]+R}};
      if(who)for(const m of M){const q=moverBox(m),px=clamp(x,q.a[0],q.b[0]),pz=clamp(z,q.a[2],q.b[2]),ex=px-x,ez=pz-z;if(hyp(ex,ez)>=R)continue;
        const side=Math.abs(ex)>Math.abs(ez);if(Math.min(Math.abs(ex),Math.abs(ez))>.16)continue;const pen=(R-Math.abs(side?ex:ez))*EASE[m.kind];if(side)this.shove(m,Math.sign(ex)*pen,0,who);else this.shove(m,0,Math.sign(ez)*pen,who)}
      for(let k=0;k<2;k++){for(const m of M)fix(moverBox(m));for(const q of cellOf(solidAt,x,z))fix(q);for(let j=0;j<DB.length;j++)if(this.doors[j].v<.55)fix(DB[j]);for(const g of this.gates)if(g.v>.02)fix(gateBox(g))}
      b.x=clamp(x,R,SIZE.x-R);b.z=clamp(z,R,SIZE.z-R)}
  }
  /** Move something heavy a little way, if there is room for it. */
  shove(m,dx,dz,who){
    const q={a:[m.x+dx-m.hx,m.y,m.z+dz-m.hz],b:[m.x+dx+m.hx,m.y+m.h,m.z+dz+m.hz]},hit=o=>o.b[1]>m.y+.06&&o.a[1]<m.y+m.h&&o.b[0]>q.a[0]&&o.a[0]<q.b[0]&&o.b[2]>q.a[2]&&o.a[2]<q.b[2];
    if(q.a[0]<0||q.a[2]<0||q.b[0]>SIZE.x||q.b[2]>SIZE.z)return false;
    for(let X=Math.floor(q.a[0]);X<=Math.floor(q.b[0]);X++)for(let Z=Math.floor(q.a[2]);Z<=Math.floor(q.b[2]);Z++)for(const o of cellOf(solidAt,X+.5,Z+.5))if(hit(o))return false;
    for(let j=0;j<DB.length;j++)if(this.doors[j].v<.9&&hit(DB[j]))return false;for(const g of this.gates)if(g.v>.02&&hit(gateBox(g)))return false;
    for(const o of this.movers)if(o!==m&&hit(moverBox(o)))return false;
    for(const o of this.bodies)if(o!==who&&o.team!=='out'&&o.spot==null&&o.y<m.y+m.h+.1&&o.y+1.7>m.y&&o.x+R*.8>q.a[0]&&o.x-R*.8<q.b[0]&&o.z+R*.8>q.a[2]&&o.z-R*.8<q.b[2])return false;
    if(m.y>0)for(const u of[q.a[0]+.02,q.b[0]-.02])for(const v of[q.a[2]+.02,q.b[2]-.02])if(Math.abs(floorAt(u,v,m.y)-m.y)>.05)return false;
    m.x+=dx;m.z+=dz;m.slid=(m.slid||0)+Math.abs(dx+dz);if(m.slid>SLIDE[m.kind]){m.slid=0;if(!this.replaying)this.noise('push'+m.kind,m.x,m.z,HEAVY[m.kind]*(who?.sp<1.6?.5:1),{id:who?.id,y:m.y+.3,up:.3})}
    return true;
  }
  /** Squares with something heavy in them, so the computer's survivors walk round if they can. */
  clutter(b){const e=new Map();for(const m of this.movers){const w=b?.mind?.jam===m.id&&this.time<b.mind.jamT?90:7;for(let X=m.x-m.hx-.2;X<=m.x+m.hx+.2;X+=.25)for(let Z=m.z-m.hz-.2;Z<=m.z+m.hz+.2;Z+=.25){const n=(clamp(Math.floor(Z*2),0,H-1)*W+clamp(Math.floor(X*2),0,W-1))*LV;for(let k=0;k<LV;k++)if(level[n+k]>=0&&Math.abs(level[n+k]-m.y)<.3)e.set(n+k,w)}}
    for(const g of this.gates)if(g.to||g.v>.4)for(let u=-g.w/2;u<=g.w/2;u+=.25)for(const d of[-.3,0,.3]){const X=g.axis==='x'?g.x+d:g.x+u,Z=g.axis==='x'?g.z+u:g.z+d,n=(clamp(Math.floor(Z*2),0,H-1)*W+clamp(Math.floor(X*2),0,W-1))*LV;for(let k=0;k<LV;k++)if(level[n+k]>=0&&Math.abs(level[n+k]-g.y)<.4)e.set(n+k,g.use?3:400)}
    return e}
  things(dt){
    for(const d of this.doors){if(d.v!==d.to){const s=Math.sign(d.to-d.v);d.v=clamp(d.v+s*d.rate*dt,0,1)}}   // whatever is opened stays open until someone shuts it
    for(const g of this.gates)if(g.v!==g.to){const s=Math.sign(g.to-g.v);g.v=clamp(g.v+s*g.rate*dt,0,1);if(!g.use&&this.time>g.at){g.at=this.time+1.1;this.emit('noise',{kind:'shutter',x:g.x,z:g.z,r:9,y:g.y+1.5,id:-1,v:1})}if(!g.use&&g.v===1)this.emit('noise',{kind:'gate',x:g.x,z:g.z,r:9,y:g.y+.3,id:-1,v:1})}
    // a rolling floor sends heavy things sliding
    if(MAP.tiltAt&&this.phase!=='wait'){const a=this.tilt;for(const m of this.movers){const grip={crate:.085,cart:.03,barrel:.045}[m.kind],pull=Math.abs(a)>grip?(a-Math.sign(a)*grip)*11:0;m.v=((m.v||0)+pull*dt)*Math.exp(-dt*(pull?.7:3));if(Math.abs(m.v)<.02)continue;if(!this.shove(m,0,m.v*dt,null)){if(Math.abs(m.v)>.55)this.noise('push'+m.kind,m.x,m.z,8,{y:m.y+.3,up:.3});m.v*=-.12}}
      for(const p of this.props)if(p.kind==='can'||p.kind==='bottle')if(Math.abs(a)>.03)p.vz+=a*7*dt}
    for(const l of this.lids)if(l.v!==l.to)l.v=l.to>l.v?Math.min(1,l.v+dt*3.4):Math.max(0,l.v-dt*4.5);
    for(const p of this.props){const v=hyp(p.vx,p.vz);if(v<.05){p.vx=p.vz=0;continue}const q={x:p.x,z:p.z,y:0},ox=p.x,oz=p.z;this.slide(q,p.vx*dt,p.vz*dt,.5);const hitx=Math.abs(q.x-ox-p.vx*dt)>.004,hitz=Math.abs(q.z-oz-p.vz*dt)>.004;p.x=q.x;p.z=q.z;if(hitx)p.vx*=-.45;if(hitz)p.vz*=-.45;if((hitx||hitz)&&v>.9)this.noise(p.kind,p.x,p.z,NOISY[p.kind]*.5,{v:.4});
      p.yaw+=p.spin*dt;const k=Math.exp(-dt*DRAG[p.kind]);p.vx*=k;p.vz*=k;p.spin*=k;if((p.kind==='can'||p.kind==='bottle')&&v>.35&&this.time>p.roll){p.roll=this.time+.3;this.noise('roll',p.x,p.z,2+v*2.4,{v:p.kind==='can'?1:.5})}}
    for(const c of this.chains){c.swing*=Math.exp(-dt*.7);if(c.hits&&this.time>c.beat){c.hits--;c.beat=this.time+.62;this.noise('chain',c.x,c.z,1.5+c.hits*1.6,{y:c.Y+1.8,up:1.8,v:.3+c.hits*.12})}}
  }
  /** Nowhere is safe for ever: staying in one area leaks clues, never an exact position. */
  pressure(dt){
    const late=this.left<RULES.lastCall;
    for(const b of this.hiders){const p=b.anchor;if(!p)b.anchor={x:b.x,z:b.z,y:b.y};else if(apart(b,p)>11){b.anchor={x:b.x,z:b.z,y:b.y};b.risk*=.2;if(b.key&&b.stage)this.emit('fresh',{id:b.id});b.stage=0}
      b.risk+=dt*(late?2:1);const st=RULES.risk.filter(r=>b.risk>r).length;
      if(st>b.stage){b.stage=st;if(b.key)this.emit('risk',{id:b.id,stage:st});
        if(st===1){this.emit('flicker',{x:b.x+(this.rnd()-.5)*4,z:b.z+(this.rnd()-.5)*4,s:7});this.noise('groan',clamp(b.x+(this.rnd()-.5)*6,1,SIZE.x-1),clamp(b.z+(this.rnd()-.5)*6,1,SIZE.z-1),7,{y:b.y+3,up:3})}
        if(st===2){this.emit('flicker',{x:b.x,z:b.z,s:10});this.noise('knock',clamp(b.x+(this.rnd()-.5)*5,1,SIZE.x-1),clamp(b.z+(this.rnd()-.5)*5,1,SIZE.z-1),15,{y:b.y+1.5,up:1.5})}
        if(st===3)this.radio(b)}
      if(b.stage===3&&b.risk>RULES.risk[2]+22){b.risk=RULES.risk[1]+1;b.stage=2}}
    if(late&&(this.nextCall-=dt)<=0){this.nextCall=13;const h=this.hiders;if(h.length)this.radio(h[Math.floor(this.rnd()*h.length)])}
    const beat=MAP.beat||{gap:38,rnd:30,list:MAP.sky?['crash']:['outage','vent','crash','vent','outage']};
    if((this.nextEvent-=dt)<=0){this.nextEvent=beat.gap+this.rnd()*beat.rnd;const k=beat.list[Math.floor(this.rnd()*beat.list.length)];
      if(k==='crash'){const x=3+this.rnd()*(SIZE.x-6),z=2+this.rnd()*(SIZE.z-4);this.noise('crash',x,z,14,{y:2})}else this.begin(k)}
    if(this.event&&this.time>this.event.until)this.finishEvent()
  }
  /** The building does something. arg: which part of it. */
  begin(kind){if(this.event)this.finishEvent(true);let arg=0;
    if(kind==='wing'){arg=Math.floor(this.rnd()*MAP.zones.length);if(arg===this.wing)arg=(arg+1)%MAP.zones.length;this.wing=arg}
    if(kind==='shutters')for(const g of this.gates)if(!g.use&&this.rnd()<.7){g.to=1;g.rate=.07}
    this.event={kind,arg,until:this.time+LASTS[kind]};this.emit('event',{kind,arg})}
  finishEvent(cut){const k=this.event.kind;this.emit('eventEnd',{kind:k});this.event=null;if(k==='shutters')for(const g of this.gates)if(!g.use){g.to=0;g.rate=.2}if(k==='blackout'&&!cut)this.begin('shutters')
  }
  radio(b){const place=placeAt(b.x,b.z,b.y);this.emit('radio',{place});for(const h of this.hunters)if(!h.key&&this.rnd()<.6)h.mind.tip={place,y:b.y,x:clamp(b.x+(this.rnd()-.5)*8,1,SIZE.x-1),z:clamp(b.z+(this.rnd()-.5)*6,1,SIZE.z-1)}}

  // ---------- the computer's survivors ----------
  sees(a,b,range){const d=hyp(b.x-a.x,b.z-a.z,b.y-a.y);if(b.spot!=null||d>range)return false;if(d>1.6){const c=((b.x-a.x)*Math.sin(a.yaw)+(b.z-a.z)*Math.cos(a.yaw))/d;if(c<.42)return false}if(MAP.vents.length&&d>2)for(const{v,k}of this.steam())if(k>.4){const u=clamp(((v.x-a.x)*(b.x-a.x)+(v.z-a.z)*(b.z-a.z))/(d*d),0,1);if(hyp(a.x+(b.x-a.x)*u-v.x,a.z+(b.z-a.z)*u-v.z)<v.r*.8&&Math.abs(a.y+1-v.y)<2.6)return false}return ray(a.x,a.y+1.6,a.z,b.x,b.y+(b.prone?.25:b.crouch?.75:1.45),b.z,this.doors)>=1}
  go(b,x,z,avoid,y=0){const m=b.mind;m.route=path(b.x,b.z,x,z,avoid,b.y,y,this.clutter(b));m.i=0;m.stuck=0;m.goal=[x,z,y];return!!m.route}
  think(b,dt){
    const i=b.in={yaw:b.yaw,pitch:0,f:0,s:0,run:false,crouch:false,use:false,hold:false,tag:false},m=b.mind;
    if(this.phase==='end'||(this.phase==='hide'&&b.team==='hunt'))return;
    if((m.next-=dt)<=0){m.next=.18+this.rnd()*.1;b.team==='hunt'?this.hunter(b,m):this.hider(b,m)}
    if(m.look!=null&&!m.route)i.yaw=b.yaw+clamp(wrap(m.look-b.yaw),-3*dt,3*dt);
    if(b.go)return;if(m.climb>this.time){const o=this.bodies[m.chase];i.yaw=Math.atan2(o.x-b.x,o.z-b.z);i.f=1;i.jump=true;if(b.y>o.y-.4)m.climb=0;return}
    if(m.searchFor){i.hold=true;i.use=!b.searching;i.yaw=Math.atan2(m.searchFor.x-b.x,m.searchFor.z-b.z);if((m.searchT-=dt)<=0)m.searchFor=null;return}
    if(!m.route)return;
    const p=m.route[m.i];if(!p){m.route=null;return}
    const dx=p[0]-b.x,dz=p[1]-b.z,d=hyp(dx,dz);if(d<(m.i===m.route.length-1?.22:.38)){if(++m.i>=m.route.length)m.route=null;return}
    const want=Math.atan2(dx,dz),turn=wrap(want-b.yaw);i.yaw=b.yaw+clamp(turn,-9*dt,9*dt);const al=Math.cos(turn);i.f=al>.2?al:.15;i.run=!!m.run&&al>.6;i.crouch=!!m.creep;if(HM<1.5&&(!free(b.x,b.z,1.75,b.y)||!free(b.x+Math.sin(b.yaw)*.55,b.z+Math.cos(b.yaw)*.55,1.75,b.y)&&free(b.x+Math.sin(b.yaw)*.55,b.z+Math.cos(b.yaw)*.55,1.2,b.y)))i.crouch=true;
    for(const g of this.gates)if(g.use&&(g.to||g.v>.45)&&Math.abs(g.y-b.y)<1){const u=g.w/2,gx=g.axis==='x'?g.x:clamp(b.x,g.x-u,g.x+u),gz=g.axis==='x'?clamp(b.z,g.z-u,g.z+u):g.z;if(hyp(gx-b.x,gz-b.z)<1.1&&dx*(gx-b.x)+dz*(gz-b.z)>0){if(g.to)this.use(b,{type:'gate',gate:g});i.f=0}}
    for(const o of this.doors)if(!o.to&&Math.abs(o.y-b.y)<1&&hyp(o.x-b.x,o.z-b.z)<1.15&&(dx*(o.x-b.x)+dz*(o.z-b.z))>0){b.crouch=!!m.creep;this.use(b,{type:'door',door:o})}
    m.stuck=(m.stuck||0)+dt;if(m.stuck>.8){if(m.px!=null&&hyp(b.x-m.px,b.z-m.pz)<.18){const g=m.goal,jam=this.movers.find(q=>Math.abs(q.y-b.y)<1&&Math.abs(q.x-b.x)<q.hx+.6&&Math.abs(q.z-b.z)<q.hz+.6);if(jam){m.jam=jam.id;m.jamT=this.time+12}b.x+=(this.rnd()-.5)*.1;b.z+=(this.rnd()-.5)*.1;if((m.fails=(m.fails||0)+1)>4){m.route=null;m.fails=0}else this.go(b,g[0],g[1],null,g[2])}m.px=b.x;m.pz=b.z;m.stuck=0}
  }
  hunter(b,m){
    const still=o=>MAP.dummies.length&&o.sp<.1&&!(m.chase===o.id&&this.time-(m.seen?.t??-9)<2.5)?.3:1,dark=1-.62*fogAt(this.time),see=this.hiders.filter(o=>this.time>o.safe&&this.sees(b,o,this.lit(o)*still(o)*(o.prone?(o.sp<.1?3:5):o.crouch?(o.sp<.1?5:8):15)*b.skill*dark)).sort((p,q)=>apart(p,b)-apart(q,b))[0];
    if(see){m.searchFor=null;m.chase=see.id;m.seen={x:see.x,z:see.z,y:see.y,t:this.time};m.run=true;m.job='chase';if(see.on&&!see.on.walk&&see.y-b.y>.45&&see.y-b.y<2.4&&hyp(see.x-b.x,see.z-b.z)<1.7){m.climb=this.time+.7;m.next=.4}this.go(b,see.x,see.z,null,see.y);if(!m.route||apart(see,b)<1.2)m.route=[[see.x,see.z]],m.i=0;m.next=.12;return}
    if(m.searchFor)return;
    if(m.job==='chase'){const o=this.bodies[m.chase];                         // they ducked in somewhere: check right there
      if(o.team==='hide'&&o.spot!=null&&this.time-m.seen.t<1.2&&apart(o,m.seen)<2.5){m.list=[SPOTS[o.spot]];m.job='check';m.route=null}
      else if(m.route)return;else{m.list=this.spotsNear(b.x,b.z,5,2,b.y);m.job='check'}}
    if(m.heard&&this.time-m.heard.t<6&&m.job!=='check'){const h=m.heard;m.heard=null;m.run=h.w>.45;m.job='listen';m.list=this.rnd()<.6?this.spotsNear(h.x,h.z,3.8,h.w>.5?2:1,h.y):[];if(this.go(b,h.x,h.z,null,h.y))return}
    if(m.job==='listen'&&!m.route)m.job='check';
    if(m.job==='check'){if(m.route)return;while(m.list?.[0]&&this.isOpen(m.list[0]))m.list.shift();const s=m.list?.[0];if(!s){m.job=null;m.look=b.yaw+(this.rnd()-.5)*3;m.next=1.4+this.rnd()*1.6;return}
      if(hyp(s.ex-b.x,s.ez-b.z,(s.y-b.y)*2)<.8){m.list.shift();m.searchFor=s;m.searchT=RULES.search+.25;return}
      m.run=false;if(!this.go(b,s.ex,s.ez,null,s.y))m.list.shift();return}
    if(m.route)return;
    if(m.tip){const t=m.tip;m.tip=null;m.run=true;m.job='listen';m.list=this.spotsNear(t.x,t.z,5,2,t.y);this.go(b,t.x,t.z,null,t.y);return}
    const c=SPOTS.map(s=>({s,k:apart(s,b)*.35+this.rnd()*12-Math.min(60,this.time-(this.seenSpots.get(s.id)??-60))*.22+(this.isOpen(s)?6:this.lids[s.id].been?-3:0)})).sort((p,q)=>p.k-q.k)[0].s;   // one that was searched and is shut again looks suspicious
    m.list=!this.isOpen(c)&&this.rnd()<(this.lids[c.id].been?.5:.24)*b.skill?[c]:[];this.seenSpots.set(c.id,this.time-22);m.run=false;m.job='check';this.go(b,c.ex,c.ez,null,c.y);
  }
  isOpen(s){return !!(s.lid&&this.lids[s.id].to)}
  spotsNear(x,z,r,n,y=0){return SPOTS.filter(s=>Math.abs(s.y-y)<1.8&&hyp(s.x-x,s.z-z)<r&&!this.isOpen(s)&&this.time-(this.seenSpots.get(s.id)??-99)>9).sort((p,q)=>hyp(p.x-x,p.z-z)-hyp(q.x-x,q.z-z)).slice(0,n)}
  hider(b,m){
    const H=this.phase==='hunt'?this.hunters:[],danger=H.filter(h=>apart(h,b)<16&&(b.spot==null?ray(h.x,h.y+1.5,h.z,b.x,b.y+1,b.z,this.doors)>=1:apart(h,b)<9)),close=danger.sort((p,q)=>apart(p,b)-apart(q,b))[0];
    if(b.spot!=null){m.stay=(m.stay??(28+this.rnd()*45))-.23;if((m.stay<0||b.stage>=2)&&!close){m.stay=null;b.in.use=true;m.creep=this.rnd()<.75;m.run=false;m.plan=this.pickSpot(b,H,b.spot)}return}
    if(close&&apart(close,b)<13){if(!m.flee||!m.route||this.time-m.flee>2.2){m.flee=this.time;m.creep=false;m.run=true;let best=null,bk=-1e9;for(let k=0;k<14;k++){const s=SPOTS[Math.floor(this.rnd()*SPOTS.length)],far=Math.min(...H.map(h=>apart(h,s))),v=far-apart(s,b)*.35;if(v>bk){bk=v;best=s}}m.plan=best;this.go(b,best.ex,best.ez,H,best.y)}return}
    m.flee=0;if(!m.plan)m.plan=this.pickSpot(b,H,-1);const s=m.plan;if(!s)return;
    const d=hyp(s.ex-b.x,s.ez-b.z,(s.y-b.y)*2);
    if(d<.7){if(this.bodies.some(o=>o.spot===s.id)){m.plan=this.pickSpot(b,H,s.id);m.route=null;return}b.wasCrouch=true;b.crouch=true;this.use(b,{type:'hide',spot:s});m.plan=null;m.route=null;m.stay=null;return}
    m.run=this.phase==='hide'?d>4:false;m.creep=this.phase==='hunt'&&(m.creep??true);if(!m.route)if(!this.go(b,s.ex,s.ez,H.length?H:null,s.y))m.plan=null;
  }
  pickSpot(b,H,not){const free=SPOTS.filter(s=>s.id!==not&&!this.bodies.some(o=>o!==b&&(o.spot===s.id||o.mind.plan?.id===s.id)));return free.map(s=>({s,k:this.rnd()*14+(H.length?Math.min(14,Math.min(...H.map(h=>apart(h,s)))):0)-Math.max(0,apart(s,b)-(this.phase==='hide'?24:15))+(not>=0&&apart(s,b)<11?-8:0)})).sort((p,q)=>q.k-p.k)[0]?.s}
}
const LASTS={outage:11,vent:14,rumble:13,blackout:15,shutters:38,fair:26,wing:24,bell:7};   // seconds
const EASE={crate:.42,cart:.8,barrel:.62},SLIDE={crate:.34,cart:.42,barrel:.36},HEAVY={crate:9.5,cart:8,barrel:7.5};   // how easily each slides, and how far it is heard
const PR={can:.05,bottle:.05,box:.27,chair:.25},KICK={can:1.15,bottle:.95,box:.45,chair:.4},DRAG={can:.75,bottle:.6,box:4,chair:5},NOISY={can:11,bottle:9,box:4.5,chair:9};
const HAS={locker:'lock',crate:'crate',bin:'bin',trunk:'bin'},LID=(s,open)=>HAS[s.type]?HAS[s.type]+(open?'O':'S'):'soft',LOUD={locker:8,tarp:3.5,crate:6,desk:3,table:3,bed:3,seat:4,trunk:7.5,bin:9,pump:3};
export{SPOTS,ray,free,placeAt,floorAt,moverBox,useMap,NAMES};
