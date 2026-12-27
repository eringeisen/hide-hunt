// Building blocks shared by maps: walls with gaps, stairs, rails, ladders, tables, cars.
export const MAT={concrete:0,wood:1,orange:2,teal:3,corrugated:4,plaster:5,steel:6,roof:7,cloth:8,grate:9,asphalt:10,brick:11,paving:12,render:13};
export function kit(seed=7){
  const M=MAT,boxes=[],beams=[],movers=[],ladders=[],doors=[],spots=[],props=[],patches=[],lamps=[],chains=[];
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
  const lamp=(x,y,z,k,g='room')=>lamps.push({x,y,z,k,g});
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
  function stairs(axis,from,dir,a,b,n,rails=true){
    const RISE=.2,RUN=.3,HR=1,TOP=n*RISE,at=(p,q,y0,y1,c,d,m,o)=>{const lo=Math.min(p,q),hi=Math.max(p,q);return axis==='x'?box(lo,y0,c,hi,y1,d,m,o):box(c,y0,lo,d,y1,hi,m,o)};
    for(let k=0;k<n;k++){const p=from+dir*k*RUN,q=p+dir*(RUN+.02),y=RISE*(k+1);at(p,q,y-.045,y,a,b,M.grate,{walk:true,block:false,tint:1.1});if(rails)for(const s of[a,b])at(p,q,Math.max(0,y-.1),y+HR,s-.025,s+.025,M.steel,{hide:true,block:false})}
    const V=(u,y,c)=>axis==='x'?[u,y,c]:[c,y,u],top=from+dir*n*RUN,beam=(p,q,w,m,t)=>beams.push({p,q,w,m,tint:t});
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
  const shelf=(x0,z0,x1,z1,h,k=.6,m=M.steel)=>{box(x0,0,z0,x1,h,z1,m,{hide:true});const ew=x1-x0>z1-z0;for(const x of[x0,x1-.04])for(const z of[z0,z1-.04])deco(x,0,z,x+.04,h,z+.04,m,.8);if(ew)deco(x0,0,(z0+z1)/2-.01,x1,h,(z0+z1)/2+.01,m,.55);else deco((x0+x1)/2-.01,0,z0,(x0+x1)/2+.01,h,z1,m,.55);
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
  return{M,boxes,beams,movers,ladders,doors,spots,props,patches,lamps,chains,rnd,pick,box,deco,P,wall,door,spot,patch,lamp,prop,mover,chain,crate,stack,rail,deck,plank,stairs,ladder,locker,table,bin,shelf,car};
}
/** What is underfoot, from a map's patches. */
export const surfaces=patches=>(x,z,y=0)=>{const l=patches.filter(p=>p.y===y&&x>=p.x0&&x<=p.x1&&z>=p.z0&&z<=p.z1);return(l.find(p=>p.kind!=='carpet')||l[0])?.kind||'concrete'};
