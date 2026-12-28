// Building blocks shared by maps: walls with gaps, stairs, rails, ladders, tables, cars.
export const MAT={concrete:0,wood:1,orange:2,teal:3,corrugated:4,plaster:5,steel:6,roof:7,cloth:8,grate:9,asphalt:10,brick:11,paving:12,render:13,tile:14,lino:15,stripe:16,panel:17,parquet:18,hull:19};
export function kit(seed=7){
  const M=MAT,boxes=[],beams=[],movers=[],ladders=[],doors=[],spots=[],props=[],patches=[],lamps=[],chains=[];
  const rots=[],spins=[],bulbs=[],gates=[],dummies=[],vents=[];let into=rots;   // turned and round shapes, moving rides, light bulbs, shutters, mannequins, steam
  const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,pick=(a,b)=>a+(b-a)*rnd();
  const box=(x0,y0,z0,x1,y1,z1,m,o={})=>{const b={a:[x0,y0,z0],b:[x1,y1,z1],m,solid:o.solid??true,block:o.block??true,tint:o.tint??1,hide:!!o.hide,walk:!!o.walk,slab:!!o.slab,climb:o.climb??true};boxes.push(b);return b};
  const deco=(x0,y0,z0,x1,y1,z1,m,tint=1)=>box(x0,y0,z0,x1,y1,z1,m,{solid:false,block:false,tint});
  const P=(x0,y0,z0,x1,y1,z1,m,tint=1)=>({a:[x0,y0,z0],b:[x1,y1,z1],m,tint});
  /** A wall along one axis with gaps: [from,to,sill,top] */
  function wall(axis,at,from,to,h,gaps,m=M.plaster,Y=0,tint=1,t=.1){
    const put=(p,q,y0,y1)=>{y0+=Y;y1+=Y;if(q-p>.01&&y1-y0>.01)axis==='x'?box(at-t,y0,p,at+t,y1,q,m,{tint}):box(p,y0,at-t,q,y1,at+t,m,{tint})};
    let c=from;for(const[p,q,sill=0,top=2.15]of gaps){put(c,p,0,h);put(p,q,0,sill);put(p,q,top,h);c=q}put(c,to,0,h);
  }
  const door=(axis,x,z,kind,name,y=0)=>doors.push({id:doors.length,axis,x,z,y,w:1.1,h:2.15,kind,name});
  const spot=(type,x,z,ex,ez,yaw,name,o={})=>spots.push({id:spots.length,type,x,z,ex,ez,yaw,name,...o,y:o.y??0});
  const patch=(kind,x0,z0,x1,z1,y=0)=>patches.push({kind,x0,z0,x1,z1,y});
  const lamp=(x,y,z,k,g='room',bare=false)=>lamps.push({x,y,z,k,g,bare});
  const prop=(kind,x,z)=>props.push({id:props.length,kind,x,z,yaw:rnd()*6.28});
  const mover=(kind,x,z,y=0)=>movers.push({id:movers.length,kind,x,z,y,...{crate:{hx:.46,hz:.46,h:.92},cart:{hx:.42,hz:.6,h:1.5},barrel:{hx:.31,hz:.31,h:.94}}[kind]});
  const chain=(x,z,y,Y=0)=>chains.push({id:chains.length,x,z,y,Y});
  function crate(x,y,z,w,h,d,tint){deco(x-w/2,y,z-d/2,x+w/2,y+.13,z+d/2,M.wood,.6);deco(x-w/2+.03,y+.13,z-d/2+.03,x+w/2-.03,y+.13+h,z+d/2-.03,M.wood,tint)}
  const stack=(x,z,w,d,h,Y=0)=>{box(x-w/2,Y,z-d/2,x+w/2,Y+h+.13,z+d/2,M.wood,{hide:true});let y=0;while(y<h-.2){const k=Math.min(h-y,pick(.7,1));crate(x,Y+y,z,w,k-.1,d,pick(.6,1.1));y+=k}};
  function rail(axis,at,from,to,Y,HR=1){
    const put=(p,q,y0,y1,t,m,o)=>axis==='x'?box(at-t,y0,p,at+t,y1,q,m,o):box(p,y0,at-t,q,y1,at+t,m,o),d={solid:false,block:false};
    put(from,to,Y,Y+HR,.03,M.steel,{hide:true,block:false});put(from,to,Y+HR-.045,Y+HR,.025,M.steel,{...d,tint:1.1});put(from,to,Y+.5,Y+.535,.016,M.steel,{...d,tint:.9});
    const n=Math.max(1,Math.round((to-from)/1.5));for(let i=0;i<=n;i++){const c=from+(to-from)*i/n;put(Math.max(from,c-.025),Math.min(to,c+.025),Y,Y+HR,.025,M.steel,{...d,tint:.9})}
  }
  const deck=(x0,z0,x1,z1,Y)=>{box(x0,Y-.06,z0,x1,Y,z1,M.grate,{walk:true});for(const z of[z0+.05,z1-.05])deco(x0,Y-.22,z-.04,x1,Y-.06,z+.04,M.steel,.75);for(const x of[x0+.05,x1-.05])deco(x-.04,Y-.22,z0,x+.04,Y-.06,z1,M.steel,.75)};
  /** A plank across a gap. No rails. */
  const plank=(x0,z0,x1,z1,Y)=>{box(x0,Y-.02,z0,x1,Y+.05,z1,M.wood,{walk:true,hide:true});const ew=x1-x0>z1-z0,a=ew?z0:x0,b=ew?z1:x1;for(let i=0;i<3;i++){const p=a+(b-a)*i/3+.015,q=a+(b-a)*(i+1)/3-.015,e=pick(-.12,.12);ew?deco(x0+e,Y,p,x1+e,Y+.05,q,M.wood,pick(.6,1)):deco(p,Y,z0+e,q,Y+.05,z1+e,M.wood,pick(.6,1))}};
  /** Metal stairs. axis: which way they climb; from: the foot; dir: +1 or -1; a..b: the sides. */
  function stairs(axis,from,dir,a,b,n,rails=true,B=0){
    const RISE=.2,RUN=.3,HR=1,TOP=n*RISE,at=(p,q,y0,y1,c,d,m,o)=>{y0+=B;y1+=B;const lo=Math.min(p,q),hi=Math.max(p,q);return axis==='x'?box(lo,y0,c,hi,y1,d,m,o):box(c,y0,lo,d,y1,hi,m,o)};
    for(let k=0;k<n;k++){const p=from+dir*k*RUN,q=p+dir*(RUN+.02),y=RISE*(k+1);at(p,q,y-.045,y,a,b,M.grate,{walk:true,block:false,tint:1.1});if(rails)for(const s of[a,b])at(p,q,Math.max(0,y-.1),y+HR,s-.025,s+.025,M.steel,{hide:true,block:false})}
    const V=(u,y,c)=>axis==='x'?[u,y+B,c]:[c,y+B,u],top=from+dir*n*RUN,beam=(p,q,w,m,t)=>beams.push({p,q,w,m,tint:t});
    for(const s of[a,b]){beam(V(from,RISE-.09,s),V(top,TOP+RISE-.15,s),[.05,.24],M.steel,.75);if(!rails)continue;beam(V(from,RISE+HR-.1,s),V(top,TOP+HR,s),[.045,.045],M.steel,1.1);beam(V(from,RISE+.42,s),V(top,TOP+.52,s),[.03,.03],M.steel,.9);for(let k=0;k<=n;k+=4){const u=from+dir*k*RUN,y=RISE*k;at(u-.022,u+.022,y,y+HR+.06,s-.022,s+.022,M.steel,{solid:false,block:false,tint:.9})}}
  }
  const ladder=(x,z,yaw,y0,y1,tx,tz)=>{ladders.push({id:ladders.length,x,z,yaw,y0,y1,tx,tz});const c=Math.cos(yaw),s=Math.sin(yaw),X=(u,v)=>[x+u*c+v*s,z-u*s+v*c];for(const u of[-.22,.22]){const[p,q]=X(u,.28);deco(p-.02,y0,q-.02,p+.02,y1+1,q+.02,M.steel,1.2)}for(let y=y0+.25;y<y1+.1;y+=.3){const[a,b]=X(-.22,.28),[e,f]=X(.22,.28);deco(Math.min(a,e)-.012,y,Math.min(b,f)-.012,Math.max(a,e)+.012,y+.025,Math.max(b,f)+.012,M.steel,1.3)}};
  const locker=(x,z,yaw,ex,ez,Y=0,name='in the locker')=>{const along=Math.abs(Math.cos(yaw))>.5,w=along?.3:.28,d=along?.28:.3;box(x-w,Y,z-d,x+w,Y+1.95,z+d,M.steel,{tint:pick(.8,1.15)});
    const parts=[P(-.285,.06,0,.285,1.9,.022,M.steel,1),P(.17,.95,.022,.2,1.09,.05,M.roof,3)];for(let k=0;k<4;k++)parts.push(P(-.17,1.55+k*.06,.02,.17,1.572+k*.06,.026,M.roof,.2));
    spot('locker',x,z,ex,ez,yaw,name,{y:Y,lid:{move:'swing',hinge:-.285,out:.284,mouth:P(-.27,.07,.281,.27,1.88,.283,M.roof,.06),parts}})};
  /** A table you can crawl under. turn 0 runs east to west, 1 north to south. */
  function table(x,z,turn,side,Y=0,o={}){
    const D=o.d??.44,L=(o.w??2)/2,m=o.m??M.steel,sheet=o.sheet??false,at=(u0,y0,v0,u1,y1,v1,m,t,q)=>turn?box(x+v0,Y+y0,z+u0,x+v1,Y+y1,z+u1,m,{solid:false,block:false,tint:t,...q}):box(x+u0,Y+y0,z+v0,x+u1,Y+y1,z+v1,m,{solid:false,block:false,tint:t,...q});
    at(-L,.74,-D,L,.82,D,m,1,{solid:true,hide:true});at(-L,.76,-D,L,.82,D,m,o.tint??1);for(const u of[-L+.06,L-.06])for(const v of[-D+.05,D-.05])at(u-.03,0,v-.03,u+.03,.76,v+.03,M.steel,.7);
    if(sheet){const c=pick(.55,.9);for(const v of[-1,1]){at(-L,.2,v*D-.02,L,.8,v*D+.02,M.cloth,1,{block:true,hide:true});for(let i=0;i<4;i++){const u=-L+i*L/2;at(u,pick(.12,.26),v*(D+.01)-.012-(i%2)*.012,u+L/2+.01,.82,v*(D+.01)+.012+(i%2)*.012,M.cloth,c*pick(.85,1.05))}}at(-L-.02,.815,-D-.02,L+.02,.83,D+.02,M.cloth,c)}
    for(const[u,v,a,h,b,k,t]of o.top||[])at(u-a/2,.83,v-b/2,u+a/2,.83+h,v+b/2,k,t);
    const e=D+.54;spot('table',x,z,turn?x+side*e:x,turn?z:z+side*e,turn?side*Math.PI/2:side>0?0:Math.PI,'under the table',{y:Y});
  }
  const bin=(x,z,ex,ez,Y=0)=>{box(x-.75,Y,z-.55,x+.75,Y+1.15,z+.55,M.teal,{tint:.9});const side=Math.abs(ex-x)>Math.abs(ez-z),w=side?.6:.8,D=side?.8:.6;spot('bin',x,z,ex,ez,Math.atan2(ex-x,ez-z),'in the dumpster',{y:Y,lid:{move:'lift',back:-D,up:1.155,mouth:P(-w+.09,1.151,-D+.09,w-.09,1.154,D-.09,M.roof,.05),parts:[P(-w,0,0,w,.05,2*D,M.roof,1.3)]}})};
  /** Tall shelves with things left on them. */
  const shelf=(x0,z0,x1,z1,h,k=.6,m=M.steel,Y=0)=>{const deco=(a,b,c,d,e,f,...r)=>box(a,b+Y,c,d,e+Y,f,r[0],{solid:false,block:false,tint:r[1]??1});box(x0,Y,z0,x1,Y+h,z1,m,{hide:true});const ew=x1-x0>z1-z0;for(const x of[x0,x1-.04])for(const z of[z0,z1-.04])deco(x,0,z,x+.04,h,z+.04,m,.8);if(ew)deco(x0,0,(z0+z1)/2-.01,x1,h,(z0+z1)/2+.01,m,.55);else deco((x0+x1)/2-.01,0,z0,(x0+x1)/2+.01,h,z1,m,.55);
    for(let y=.1;y<h-.1;y+=.45){deco(x0,y-.025,z0,x1,y,z1,m,.8);const L=ew?x1-x0:z1-z0,D=ew?z1-z0:x1-x0;for(let u=.12;u<L-.25;u+=pick(.22,.4))for(const v of[0,1])if(rnd()<k){const w=pick(.12,.24),q=pick(.12,.34),d=D*.36,o=v*D*.52+D*.06,c=[M.wood,M.orange,M.teal,M.plaster,M.cloth][Math.floor(rnd()*5)],t=pick(.5,1.2);ew?deco(x0+u,y,z0+o,x0+u+w,y+q,z0+o+d,c,t):deco(x0+o,y,z0+u,x0+o+d,y+q,z0+u+w,c,t)}}};
  /** A wrecked car. turn 0 points east, 2 west, 1 south, 3 north. hide: 'trunk', 'seat' or nothing. */
  function car(x,z,turn,m,tint,hide,o={}){
    const s=turn===0||turn===1?1:-1,ns=turn%2===1,at=(u0,y0,v0,u1,y1,v1,k,t,q={solid:false,block:false})=>{const a=Math.min(s*u0,s*u1),b=Math.max(s*u0,s*u1);return ns?box(x+v0,y0,z+a,x+v1,y1,z+b,k,{tint:t,...q}):box(x+a,y0,z+v0,x+b,y1,z+v1,k,{tint:t,...q})};
    at(-2.1,.0,-.86,2.1,.9,.86,m,1,{solid:true,hide:true});at(-1.25,.9,-.74,.75,1.42,.74,m,1,{solid:true,block:false,hide:true});
    at(-2.1,.34,-.86,2.1,.72,.86,m,tint);at(.85,.72,-.82,2.05,.9,.82,m,tint*.95);at(-2.05,.72,-.82,-1.3,.92,.82,m,tint*.95);at(-1.35,.72,-.86,.9,.9,.86,m,tint*.85);at(-2.16,.38,-.8,-2.08,.55,.8,M.steel,.6);at(2.08,.38,-.8,2.18,.58,.8,M.steel,.6);
    at(-1.1,1.36,-.7,.5,1.42,.7,m,tint*.9);for(const v of[-.72,.68])for(const u of[-1.22,-.3,.62])at(u-.035,.9,v,u+.035,1.38,v+.04,m,tint*.7);at(-1.2,.92,-.66,.6,1.34,-.65,M.roof,.5);if(rnd()<.6)at(-1.2,.92,.65,.6,1.34,.66,M.roof,.5);at(-.95,.6,-.6,-.8,1.12,.6,M.cloth,.5);at(.0,.6,-.6,.12,1.1,.6,M.cloth,.5);at(-1.2,.72,-.7,.7,.74,.7,M.roof,.4);
    for(const u of[-1.35,1.35])for(const v of[-.84,.66]){if(rnd()<.8){at(u-.3,.03,v,u+.3,.57,v+.18,M.roof,.8);at(u-.36,.1,v+.01,u+.36,.5,v+.17,M.roof,.8);at(u-.14,.18,v-.01,u+.14,.44,v+.19,M.steel,1)}else at(u-.12,0,v,u+.12,.3,v+.18,M.steel,.6)}
    for(const v of[-.62,.42]){at(2.05,.6,v,2.1,.72,v+.2,M.plaster,1.6);at(-2.11,.6,v,-2.06,.7,v+.2,M.orange,.8)}
    const yaw=ns?(s>0?0:Math.PI):s*Math.PI/2,W=(u,v)=>ns?[x+v,z+s*u]:[x+s*u,z+v];
    if(hide==='trunk'){const[a,b]=W(-1.68,0),[e,f]=W(-2.75,0);spot('trunk',a,b,e,f,yaw+Math.PI,'in the trunk',{lid:{move:'lift',back:-.42,up:.93,mouth:P(-.72,.926,-.34,.72,.929,.36,M.roof,.05),parts:[P(-.8,0,0,.8,.04,.84,m,tint)]}})}
    else if(hide==='seat'){const v=(o.side||1);const[a,b]=W(-.45,0),[e,f]=W(-.45,v*1.35);spot('seat',a,b,e,f,Math.atan2(e-a,f-b),'inside the car',{})}
  }
  // ---------- turned and round shapes. Only for looks: anything solid gets a plain box behind it ----------
  /** A bar from p to q. round makes it a pipe. */
  const strut=(p,q,w,h,m,tint=1,round=false,roll=0)=>{const d=q.map((v,i)=>v-p[i]),L=Math.hypot(...d);into.push({p:p.map((v,i)=>v+d[i]/2),s:[L,h,w],r:[Math.atan2(-d[2],d[0]),Math.asin(d[1]/L),roll],m,tint,round})};
  const tube=(p,q,r,m,tint=1)=>strut(p,q,2*r,2*r,m,tint,true);
  /** A box turned about its middle: yaw, then pitch, then roll. */
  const slab=(p,s,r,m,tint=1)=>into.push({p,s,r,m,tint,round:false});
  const ghost=(x0,y0,z0,x1,y1,z1,o={})=>box(x0,y0,z0,x1,y1,z1,o.m??M.steel,{hide:true,...o});
  const cyl=(x,z,r,y0,y1,m,tint=1,o={})=>{tube([x,y0,z],[x,y1,z],r,m,tint);if(o.solid!==false)ghost(x-r*.84,y0,z-r*.84,x+r*.84,y1,z+r*.84,{m,climb:o.climb??false,block:o.block??true})};
  const drum=(axis,a,b,at,y,r,m,tint=1,o={})=>{axis==='x'?tube([a,y,at],[b,y,at],r,m,tint):tube([at,y,a],[at,y,b],r,m,tint);if(o.solid!==false)axis==='x'?ghost(a,y-r*.84,at-r*.84,b,y+r*.84,at+r*.84,{m,climb:o.climb??false}):ghost(at-r*.84,y-r*.84,a,at+r*.84,y+r*.84,b,{m,climb:o.climb??false})};
  /** Something that turns. Inside fn, places are measured from p. hang: {r,n} carries n upright copies round the rim. */
  const spin=(p,axis,rate,fn,o={})=>{const l=[],was=into;into=l;fn();into=was;spins.push({p,axis,rate,idle:o.idle??0,hang:o.hang||null,rots:l})};
  /** A roller shutter. use: people work it by hand. Otherwise the building does. */
  const gate=(axis,x,z,w,h,use=false,y=0,name='')=>{gates.push({id:gates.length,axis,x,z,y,w,h,use,name});for(const s of[-1,1])axis==='x'?deco(x-.1,y,z+s*(w/2+.03)-.04,x+.1,y+h,z+s*(w/2+.03)+.04,M.steel,.8):deco(x+s*(w/2+.03)-.04,y,z-.1,x+s*(w/2+.03)+.04,y+h,z+.1,M.steel,.8);axis==='x'?deco(x-.2,y+h,z-w/2,x+.2,y+h+.34,z+w/2,M.steel,.9):deco(x-w/2,y+h,z-.2,x+w/2,y+h+.34,z+.2,M.steel,.9)};
  const dummy=(x,z,yaw,pose=0,y=0)=>{dummies.push({x,z,y,yaw,pose});ghost(x-.15,y,z-.15,x+.15,y+1.8,z+.15,{climb:false,block:false,solid:true})};
  const vent=(x,y,z,r,period,off,burst=6)=>vents.push({x,y,z,r,period,off,burst});
  const bulb=(x,y,z,c=0)=>bulbs.push({x,y,z,c});
  // ---------- buildings ----------
  /** A floor with holes in it, cut into as few pieces as it takes. holes: [x0,z0,x1,z1] */
  const plate=(x0,z0,x1,z1,y0,y1,m,holes=[],o={})=>{const X=[...new Set([x0,x1,...holes.flatMap(h=>[h[0],h[2]])])].filter(v=>v>=x0&&v<=x1).sort((a,b)=>a-b),Z=[...new Set([z0,z1,...holes.flatMap(h=>[h[1],h[3]])])].filter(v=>v>=z0&&v<=z1).sort((a,b)=>a-b);
    for(let i=0;i<X.length-1;i++){let s=null;for(let j=0;j<Z.length;j++){const cx=(X[i]+X[i+1])/2,cz=(Z[j]+Z[j+1])/2,open=j<Z.length-1&&!holes.some(h=>cx>h[0]&&cx<h[2]&&cz>h[1]&&cz<h[3]);if(open&&s==null)s=Z[j];if(!open&&s!=null){box(X[i],y0,s,X[i+1],y1,Z[j],m,{walk:true,slab:true,...o});s=null}}}};
  /** Glass that stops people but not eyes, light or fingers of wind: bars and a few shards. */
  const pane=(axis,at,from,to,y0,y1,step=1.1,m=M.steel)=>{const x=axis==='x',b=(p,q,a,c,t,mm,tint)=>x?deco(at-t,a,p,at+t,c,q,mm,tint):deco(p,a,at-t,q,c,at+t,mm,tint);x?ghost(at-.06,y0,from,at+.06,y1,to,{block:false,climb:false}):ghost(from,y0,at-.06,to,y1,at+.06,{block:false,climb:false});
    b(from,to,y0,y0+.05,.06,m,.8);b(from,to,y1-.05,y1,.06,m,.8);const n=Math.max(1,Math.round((to-from)/step));for(let i=0;i<=n;i++){const c=from+(to-from)*i/n;b(Math.max(from,c-.025),Math.min(to,c+.025),y0,y1,.045,m,.75);if(i<n&&rnd()<.45){const h=pick(.1,(y1-y0)*.4),up=rnd()<.4;b(c+.05,c+pick(.25,(to-from)/n-.05),up?y1-h:y0,up?y1:y0+h,.01,M.roof,1.8)}}if(y1-y0>1.7)b(from,to,(y0+y1)/2-.02,(y0+y1)/2+.02,.035,m,.75)};
  /** A pipe big enough to crawl through, lying on the floor. */
  const culvert=(axis,a,b,at,m,tint=1,Y=0)=>{const r=.74,w=2*r*Math.tan(Math.PI/8)+.02,mid=(a+b)/2,L=b-a;for(let i=0;i<8;i++){const t=i*Math.PI/4,y=Y+r+Math.cos(t)*(r+.03),q=Math.sin(t)*(r+.03);axis==='x'?slab([mid,y,at+q],[L,.05,w],[0,0,t],m,tint*(1-.05*(i%2))):slab([at-q,y,mid],[L,.05,w],[Math.PI/2,0,t+Math.PI*0],m,tint*(1-.05*(i%2)))}
    for(const s of[-1,1])axis==='x'?ghost(a,Y,at+s*(r+.05)-.05,b,Y+1.55,at+s*(r+.05)+.05,{m}):ghost(at+s*(r+.05)-.05,Y,a,at+s*(r+.05)+.05,Y+1.55,b,{m});axis==='x'?ghost(a,Y+1.45,at-r-.1,b,Y+1.56,at+r+.1,{m}):ghost(at-r-.1,Y+1.45,a,at+r+.1,Y+1.56,b,{m});
    for(let c=a+.02;c<=b;c+=Math.max(1,(b-a-.04)/Math.max(1,Math.round((b-a)/2.4))))for(let i=0;i<8;i++){const t=i*Math.PI/4,y=Y+r+Math.cos(t)*(r+.08),q=Math.sin(t)*(r+.08);axis==='x'?slab([c,y,at+q],[.09,.07,w+.06],[0,0,t],M.steel,.8):slab([at-q,y,c],[.09,.07,w+.06],[Math.PI/2,0,t],M.steel,.8)}};
  /** A square air duct at floor level, tall enough to go through at a crouch. */
  const duct=(axis,a,b,at,Y=0,m=M.steel,t=1.1)=>{const w=.62,h=1.32,X=(p,q,y0,y1,c0,c1,o)=>axis==='x'?box(p,Y+y0,at+c0,q,Y+y1,at+c1,m,o):box(at+c0,Y+y0,p,at+c1,Y+y1,q,m,o);X(a,b,0,h+.05,-w-.05,-w,{tint:t,climb:false});X(a,b,0,h+.05,w,w+.05,{tint:t,climb:false});X(a,b,h,h+.06,-w-.05,w+.05,{tint:t*.9});X(a,b,0,.012,-w,w,{tint:t*.8,solid:false,block:false});for(let c=a;c<=b+.01;c+=Math.max(.8,(b-a)/Math.max(1,Math.round((b-a)/1.2))))X(Math.max(a,c-.03),Math.min(b,c+.03),0,h+.09,-w-.09,-w-.04,{solid:false,block:false,tint:.8}),X(Math.max(a,c-.03),Math.min(b,c+.03),0,h+.09,w+.04,w+.09,{solid:false,block:false,tint:.8}),X(Math.max(a,c-.03),Math.min(b,c+.03),h+.05,h+.09,-w-.09,w+.09,{solid:false,block:false,tint:.8})};
  /** Cloth hung from a rail. You can slip through it, but not see through it. */
  const curtain=(axis,at,from,to,Y=0,h=2.1,t=1,m=M.cloth)=>{const n=Math.max(2,Math.round((to-from)/.16));axis==='x'?ghost(at-.03,Y+.25,from,at+.03,Y+h,to,{solid:false,m}):ghost(from,Y+.25,at-.03,to,Y+h,at+.03,{solid:false,m});for(let i=0;i<n;i++){const p=from+(to-from)*i/n,q=from+(to-from)*(i+1)/n+.01,o=(i%2)*.05-.025;axis==='x'?deco(at+o-.02,Y+.25,p,at+o+.02,Y+h,q,m,t*pick(.85,1.1)):deco(p,Y+.25,at+o-.02,q,Y+h,at+o+.02,m,t*pick(.85,1.1))}axis==='x'?deco(at-.012,Y+h,from-.1,at+.012,Y+h+.03,to+.1,M.steel,1.5):deco(from-.1,Y+h,at-.012,to+.1,Y+h+.03,at+.012,M.steel,1.5)};
  /** Dead earth or building where nobody can go. */
  const fill=(x0,z0,x1,z1,y0,y1,m=M.concrete)=>box(x0,y0,z0,x1,y1,z1,m,{climb:false});
  /** Dead escalator: metal stairs with solid sides and a rubber handrail. */
  const escalator=(axis,from,dir,a,b,n,B=0)=>{stairs(axis,from,dir,a,b,n,false,B);const V=(u,y,c)=>axis==='x'?[u,y+B,c]:[c,y+B,u],end=from+dir*n*.3,top=n*.2;for(const s of[a,b]){const o=s===a?-.12:.12;strut(V(from-dir*.6,.42,s+o),V(end,top+.52,s+o),.16,1.05,M.steel,1.15);strut(V(from-dir*.7,.98,s+o),V(end+dir*.1,top+1.08,s+o),.13,.07,M.roof,1);
      for(let k=0;k<n;k+=2){const u0=from+dir*k*.3,u1=u0+dir*.62,lo=Math.min(u0,u1),hi=Math.max(u0,u1),y=k*.2;axis==='x'?ghost(lo,B,s+o-.09,hi,B+y+1.15,s+o+.09,{block:false,climb:false}):ghost(s+o-.09,B,lo,s+o+.09,B+y+1.15,hi,{block:false,climb:false})}}
    for(let k=2;k<n;k+=2){const u0=from+dir*k*.3,u1=u0+dir*.6;axis==='x'?ghost(Math.min(u0,u1),B+Math.max(0,k*.2-.5),a,Math.max(u0,u1),B+k*.2-.1,b,{climb:false}):ghost(a,B+Math.max(0,k*.2-.5),Math.min(u0,u1),b,B+k*.2-.1,Math.max(u0,u1),{climb:false})}
    strut(V(from,-.12,(a+b)/2),V(end,top-.28,(a+b)/2),b-a,.22,M.steel,.8)};
  // ---------- furniture used in more than one place ----------
  const counter=(x0,z0,x1,z1,h=1.02,m=M.steel,t=.9,Y=0)=>{box(x0,Y,z0,x1,Y+h,z1,m,{tint:t});deco(x0-.04,Y+h,z0-.04,x1+.04,Y+h+.04,z1+.04,M.steel,1.2)};
  /** A bed. side: which side you crawl out of, +1 or -1. */
  const bed=(x,z,turn,side,Y=0,name='under the bed')=>{const L=1,w=.5,none={solid:false,block:false},at=(u0,y0,v0,u1,y1,v1,m,t,o=none)=>turn?box(x+v0,Y+y0,z+u0,x+v1,Y+y1,z+u1,m,{tint:t,...o}):box(x+u0,Y+y0,z+v0,x+u1,Y+y1,z+v1,m,{tint:t,...o});
    at(-L,.56,-w,L,.74,w,M.cloth,1,{solid:true,hide:true,block:false});at(-L,.56,-w,L,.72,w,M.cloth,1.3);at(-L-.05,0,-w,-L,1.05,w,M.steel,.9);at(L,0,-w,L+.05,.8,w,M.steel,.9);at(-L+.1,.72,-.36,-L+.5,.82,.36,M.plaster,1.5);at(-L+.7,.5,-w-.02,L,.735,w+.02,M.cloth,.8);
    turn?spot('bed',x,z,x+side,z,side*Math.PI/2,name,{y:Y}):spot('bed',x,z,x,z+side,side>0?0:Math.PI,name,{y:Y})};
  /** A row of joined seats. Turn 0 runs east to west. face: which way people sat. */
  const seats=(x,z,turn,n,face,Y=0,m=M.steel,t=.7)=>{const L=n*.29,none={solid:false,block:false},at=(u0,y0,v0,u1,y1,v1,mm,tt,o=none)=>{const a=Math.min(v0*face,v1*face),b=Math.max(v0*face,v1*face);turn?box(x+a,Y+y0,z+u0,x+b,Y+y1,z+u1,mm,{tint:tt,...o}):box(x+u0,Y+y0,z+a,x+u1,Y+y1,z+b,mm,{tint:tt,...o})};
    at(-L,0,-.32,L,.46,.3,M.steel,1,{solid:true,block:false,hide:true});at(-L,.46,-.34,L,.92,-.24,M.steel,1,{solid:true,hide:true});at(-L,.3,-.05,L,.35,.05,M.steel,.6);for(const u of[-L+.15,L-.15])at(u-.03,0,-.2,u+.03,.32,.2,M.steel,.6);
    for(let i=0;i<n;i++){if(rnd()<.1)continue;const u=-L+i*.58;at(u+.03,.4,-.26,u+.55,.46,.28,m,t);at(u+.03,.5,-.33,u+.55,.93,-.27,m,t*.9)}};
  /** Upright cabinet, vending machine and the like. */
  const cabinet=(x0,z0,x1,z1,h,m,t=1,Y=0)=>box(x0,Y,z0,x1,Y+h,z1,m,{tint:t,climb:false});
  return{duct,curtain,fill,plate,pane,culvert,escalator,rots,spins,bulbs,gates,dummies,vents,strut,tube,slab,ghost,cyl,drum,spin,gate,dummy,vent,bulb,counter,bed,seats,cabinet,M,boxes,beams,movers,ladders,doors,spots,props,patches,lamps,chains,rnd,pick,box,deco,P,wall,door,spot,patch,lamp,prop,mover,chain,crate,stack,rail,deck,plank,stairs,ladder,locker,table,bin,shelf,car};
}
/** What is underfoot, from a map's patches. */
export const surfaces=patches=>(x,z,y=0)=>{const l=patches.filter(p=>p.y===y&&x>=p.x0&&x<=p.x1&&z>=p.z0&&z<=p.z1);return(l.find(p=>p.kind!=='carpet')||l[0])?.kind||'concrete'};
/** Names for places. list: [x0,z0,x1,z1,name,floor from,floor to]. The first that fits wins. */
export const namer=(list,other)=>(x,z,y=0)=>(list.find(p=>x>=p[0]&&x<=p[2]&&z>=p[1]&&z<=p[3]&&y>=(p[5]??-1)&&y<(p[6]??99))||[0,0,0,0,other])[4];
