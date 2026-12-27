// The warehouse, as plain data. Metres. x runs west to east, z north to south, y up.
// Used by the rules, the lighting and the picture, so all three always agree.
export const SIZE={x:44,y:9,z:30};
export const MAT={concrete:0,wood:1,orange:2,teal:3,corrugated:4,plaster:5,steel:6,roof:7,cloth:8,grate:9};
const M=MAT;
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const pick=(a,b)=>a+(b-a)*rnd();

export const UP=3.4;           // height of the upper floor and the catwalk
export const boxes=[],beams=[],movers=[],ladders=[];   // {a:[x,y,z],b:[x,y,z],m,solid,block,tint}  solid stops people, block stops sight, light and sound
export const doors=[],spots=[],props=[],patches=[],lamps=[],chains=[];
const box=(x0,y0,z0,x1,y1,z1,m,o={})=>{const b={a:[x0,y0,z0],b:[x1,y1,z1],m,solid:o.solid??true,block:o.block??true,tint:o.tint??1,hide:!!o.hide,walk:!!o.walk,slab:!!o.slab,climb:o.climb??true};boxes.push(b);return b};
const deco=(x0,y0,z0,x1,y1,z1,m,tint=1)=>box(x0,y0,z0,x1,y1,z1,m,{solid:false,block:false,tint});

// ---------- shell ----------
box(0,-.3,0,44,0,30,M.concrete,{solid:false});
box(0,9,0,34,9.2,30,M.roof,{solid:false});box(34,3.2,0,44,UP,30,M.concrete,{walk:true,slab:true});box(34,6.4,0,44,6.6,30,M.roof,{solid:false,tint:1.5});
box(-.2,0,-.2,44.2,9,0,M.corrugated);box(-.2,0,30,44.2,9,30.2,M.corrugated);
box(-.2,0,0,0,9,30,M.corrugated);box(44,0,0,44.2,6.6,30,M.plaster);
// a wall along one axis with gaps: [from,to,sill,top]
function wall(axis,at,from,to,h,gaps,m=M.plaster,Y=0){
  const t=.1,put=(p,q,y0,y1)=>{y0+=Y;y1+=Y;if(q-p>.01&&y1-y0>.01)axis==='x'?box(at-t,y0,p,at+t,y1,q,m):box(p,y0,at-t,q,y1,at+t,m)};
  let c=from;for(const[p,q,sill=0,top=2.15]of gaps){put(c,p,0,h);put(p,q,0,sill);put(p,q,top,h);c=q}put(c,to,0,h);
}
wall('x',34,0,30,3.2,[[3.95,5.05],[11.45,12.55],[13.9,16.3,1,2.2],[19.95,21.05],[25.5,28.5,0,3]]);
wall('x',41,0,24,3.2,[[1.95,3.05],[13.95,15.05],[18.45,19.55]]);
const VENT=.66;wall('z',9,34,41,3.2,[[39.65,40.35,0,VENT]]);wall('z',17,34,41,3.2,[[38.95,39.62,0,VENT]]);wall('z',24,34,44,3.2,[[39.95,40.65,0,VENT],[41.95,43.05]]);
for(const[a,b,z]of[[39.65,40.35,9],[38.95,39.62,17],[39.95,40.65,24]]){for(const s of[-1,1]){const p=z+s*.1,q=z+s*.13,l=Math.min(p,q),h=Math.max(p,q);deco(a-.06,0,l,a,VENT+.06,h,M.steel,.9);deco(b,0,l,b+.06,VENT+.06,h,M.steel,.9);deco(a-.06,VENT,l,b+.06,VENT+.06,h,M.steel,.9)}deco(b+.1,0,z-.2,b+.7,.62,z-.16,M.steel,.7)}   // open vents: crawl through
// upstairs: a storeroom, the control room and a workshop, looking down into the warehouse
wall('x',34,0,30,5.6,[[4.2,5.4,0,2.3],[10.6,14.3,.95,2.5],[14.3,15.9,0,2.5],[15.9,19.4,.95,2.5],[22,28,.95,2.4]],M.plaster,UP);
wall('z',10,34,44,3,[[35.95,37.05]],M.plaster,UP);wall('z',20,34,44,3,[[40.95,42.05]],M.plaster,UP);
for(const[a,b]of[[10.6,14.3],[15.9,19.4],[22,28]]){deco(33.86,UP+.93,a,34.14,UP+.98,b,M.steel);for(let z=a;z<=b+.01;z+=(b-a)/Math.round((b-a)/1.5))deco(33.97,UP+.95,z-.03,34.03,UP+2.5,z+.03,M.steel,.8)}
deco(33.96,.98,13.9,34.04,1.02,16.3,M.steel);
const door=(axis,x,z,kind,name,y=0)=>doors.push({id:doors.length,axis,x,z,y,w:1.1,h:2.15,kind,name});
door('x',34,4.5,'metal','locker room');door('x',34,12,'wood','office');door('x',34,20.5,'rust','pump room');
door('x',41,2.5,'metal','back corridor');door('x',41,14.5,'wood','back corridor');door('x',41,19,'rust','back corridor');door('z',42.5,24,'metal','loading dock');door('z',36.5,10,'metal','control room',UP);door('z',41.5,20,'rust','workshop',UP);

// ---------- shelving ----------
const LEVEL=[1.5,3.25,5,6.75],BAY=3,DEEP=1.2;
// `lid` is the part that opens: boxes in the spot's own frame (z points out of it), and how it moves
const P=(x0,y0,z0,x1,y1,z1,m,tint=1)=>({a:[x0,y0,z0],b:[x1,y1,z1],m,tint});
const spot=(type,x,z,ex,ez,yaw,name,o={})=>spots.push({id:spots.length,type,x,z,ex,ez,yaw,name,...o,y:o.y??0});
function crate(x,y,z,w,h,d,tint){deco(x-w/2,y,z-d/2,x+w/2,y+.13,z+d/2,M.wood,.6);deco(x-w/2+.03,y+.13,z-d/2+.03,x+w/2-.03,y+.13+h,z+d/2-.03,M.wood,tint)}
function rack(x0,z0,n,plan,face){
  const z1=z0+DEEP;
  for(let i=0;i<=n;i++)for(const z of[z0+.05,z1-.05]){const x=x0+i*BAY;box(x-.055,0,z-.055,x+.055,7.9,z+.055,M.teal,{solid:false,block:false});}
  for(let i=0;i<=n;i++)for(let k=0;k<6;k++)deco(x0+i*BAY-.02,.5+k*1.2,z0+.1,x0+i*BAY+.02,.55+k*1.2,z1-.1,M.teal,.8);
  for(const y of LEVEL)for(const z of[z0,z1-.09])deco(x0,y-.13,z,x0+n*BAY,y,z+.09,M.orange);
  for(let i=0;i<n;i++){
    const a=x0+i*BAY+.06,b=x0+(i+1)*BAY-.06,c=(a+b)/2,zc=(z0+z1)/2,kind=plan[i];
    LEVEL.forEach((y,l)=>{
      box(a,y-.02,z0+.02,b,y+.03,z1-.02,M.wood,{tint:.55,block:false,climb:false});
      const w=l===3?.6:.86;for(const s of[-.72,.72]){if(rnd()<w){const h=pick(.65,1.3);crate(c+s,y+.03,zc,pick(1.1,1.3),h,1.08,pick(.6,1.15));}}
      box(a+.1,y+.1,z0+.1,b-.1,y+1.1,z1-.1,M.wood,{hide:true,solid:false});   // what the load does to light and sight
    });
    if(kind==='F'){box(a,0,z0+.04,b,1.36,z1-.04,M.wood,{hide:true});for(const s of[-.72,.72]){crate(c+s,0,zc,1.36,pick(.85,1.1),1.12,pick(.65,1.1))}}
    if(kind==='H'){                                     // a bay with a tarp over it: somewhere to hide
      const s=face,zf=s>0?z1-.05:z0+.05;box(a,0,z0+.02,b,1.36,z1-.02,M.cloth,{hide:true});
      deco(a,.02,(s>0?z0:z1)-.02,b,1.38,(s>0?z0:z1)+.02,M.cloth,.8);
      spot('tarp',c,zc,c,s>0?z1+.5:z0-.5,s>0?0:Math.PI,'under the tarp',{lid:{move:'roll',top:1.4,parts:[P(-1.44,.02,.53,1.44,1.38,.57,M.cloth)]}});
    }
    // 'E' stays empty: crouch and crawl straight through to the next aisle
  }
}
//      x  z      bays west            faces
rack(2.5,3.2,4,'FEHF',1);  rack(18.5,3.2,4,'HFEF',1);
rack(2.5,7.6,4,'EFFH',-1); rack(18.5,7.6,4,'FEFH',1);
rack(2.5,12,4,'FHEF',-1);  rack(18.5,12,4,'FFEF',1);
rack(2.5,17,4,'FEFF',1);   rack(18.5,17,4,'FEHF',1);
rack(2.5,21.4,4,'HFEF',1); rack(18.5,21.4,4,'EFFH',-1);
rack(2.5,25.8,4,'FEFH',-1);rack(18.5,25.8,4,'FHEF',-1);

// loose stacks on the floor
const stack=(x,z,w,d,h,Y=0)=>{box(x-w/2,Y,z-d/2,x+w/2,Y+h+.13,z+d/2,M.wood,{hide:true});let y=0;while(y<h-.2){const k=Math.min(h-y,pick(.7,1));crate(x,Y+y,z,w,k-.1,d,pick(.6,1.1));y+=k}};
stack(1.1,1.2,1.6,1.4,1.7);stack(16.5,1,1.5,1.3,2);stack(32.6,1.2,1.4,1.5,1.6);stack(16.6,14,1.4,1.1,1.0);stack(1,14.4,1.3,1.5,1.9);stack(33,22.6,1.2,1.4,1.8);stack(1.1,28.7,1.6,1.6,2.1);stack(16.4,29,1.7,1.4,1.4);stack(16.7,20.1,1.3,1.3,1.8);
// open crates you can climb into
for(const[x,z,ex,ez,y=0]of[[7.5,1.3,7.5,2.5],[24.5,28.7,24.5,27.6],[1,24.2,2,24.2],[1,20,2,20],[42.6,1.2,42.6,2.3,UP],[35.1,29.2,36.3,29.2,UP]]){
  box(x-.62,y,z-.52,x+.62,y+1.02,z+.52,M.wood,{hide:true});for(const s of[-1,1]){deco(x+s*.6-.03,y+.05,z-.5,x+s*.6+.03,y+1.02,z+.5,M.wood,.9);deco(x-.6,y+.05,z+s*.5-.03,x+.6,y+1.02,z+s*.5+.03,M.wood,.9)}deco(x-.6,y+.02,z-.5,x+.6,y+.08,z+.5,M.wood,.5);
  spot('crate',x,z,ex,ez,Math.atan2(ex-x,ez-z),'inside the crate',{y,lid:{move:'slide',flat:true,parts:[P(-.66,1.02,-.56,.66,1.07,.56,M.wood,.8)]}});
}
// forklift, long dead
box(28.6,.25,14.1,31,1.0,15.4,M.orange,{tint:.9});box(29.2,1.0,14.2,30.4,2.05,15.3,M.steel,{hide:true,block:false});for(const x of[29.2,30.4])for(const z of[14.2,15.3])deco(x-.04,1,z-.04,x+.04,2.1,z+.04,M.steel);deco(29.1,2.08,14.1,30.5,2.14,15.4,M.steel);
for(const z of[14.3,15.1])deco(27.2,.08,z-.06,28.6,.14,z+.06,M.steel);for(const z of[14.2,15.2])box(28.5,.05,z-.05,28.62,2.7,z+.05,M.steel,{solid:false,block:false});for(const x of[29,30.6])for(const z of[14.05,15.45])deco(x-.27,.0,z-.09,x+.27,.54,z+.09,M.roof);

// ---------- rooms ----------
const locker=(x,z,yaw,ex,ez,Y=0,name='in the locker')=>{const along=Math.abs(Math.cos(yaw))>.5,w=along?.3:.28,d=along?.28:.3;
  box(x-w,Y,z-d,x+w,Y+1.95,z+d,M.steel,{tint:pick(.8,1.15)});
  const parts=[P(-.285,.06,0,.285,1.9,.022,M.steel,1),P(.17,.95,.022,.2,1.09,.05,M.roof,3)];for(let k=0;k<4;k++)parts.push(P(-.17,1.55+k*.06,.02,.17,1.572+k*.06,.026,M.roof,.2));
  spot('locker',x,z,ex,ez,yaw,name,{y:Y,lid:{move:'swing',hinge:-.285,out:.284,mouth:P(-.27,.07,.281,.27,1.88,.283,M.roof,.06),parts}})};
for(const x of[35.2,35.82,36.44,38.6,39.22,39.84])locker(x,.32,0,x,1.15);
for(const x of[36,36.62,39.1])locker(x,8.58,Math.PI,x,7.7);
box(36.2,0,4,39.6,.46,4.5,M.wood,{block:false});for(const x of[36.4,39.4])deco(x-.05,0,4.05,x+.05,.42,4.45,M.steel);
for(const z of[6.4,11.5])locker(43.68,z,-Math.PI/2,42.8,z);
locker(.32,11.1,Math.PI/2,1.2,11.1);locker(.32,10.4,Math.PI/2,1.2,10.4);
// office
const desk=(x,z,s,Y=0)=>{const d=(x0,y0,z0,x1,y1,z1,m,t)=>deco(x0,Y+y0,z0,x1,Y+y1,z1,m,t);box(x-.8,Y+.71,z-.38,x+.8,Y+.76,z+.38,M.wood,{hide:true,block:false});box(x-.78,Y,z-s*.34-.03,x+.78,Y+.71,z-s*.34+.03,M.steel,{hide:true});d(x-.8,.71,z-.38,x+.8,.76,z+.38,M.wood,.7);d(x-.78,.02,z-s*.34-.02,x+.78,.7,z-s*.34+.02,M.steel,.9);for(const k of[-1,1])d(x+k*.76-.02,0,z-.36,x+k*.76+.02,.71,z+.36,M.steel);
  d(x-.3,.8,z-s*.12-.03,x+.24,1.16,z-s*.12+.03,M.roof,.8);d(x-.06,.76,z-s*.12-.06,x+.02,.82,z-s*.12+.06,M.roof,.8);spot('desk',x,z,x,z+s*.75,s>0?0:Math.PI,'under the desk',{y:Y})};
desk(37,10.4,1);desk(39.2,13.2,-1);desk(36.6,15.7,-1);
box(40.4,0,9.2,40.85,1.35,10.4,M.steel);box(34.15,0,9.15,35.4,1.9,9.55,M.steel,{tint:.9});
// pump room
for(const x of[35.6,38.6]){box(x-.75,.0,22.2,x+.75,1.7,23.6,M.steel,{tint:.75});deco(x-.2,1.7,22.7,x+.2,3.2,23.1,M.orange,.6)}
spot('pump',37.1,23.4,37.1,21.8,Math.PI,'between the pumps',{});
for(const[y,z]of[[2.5,17.3],[2.75,17.45],[2.3,17.2]])deco(34.1,y,z-.07,40.9,y+.14,z+.07,M.steel,.8);
box(39.7,0,17.2,40.8,1.2,18,M.steel);
// loading dock
box(36,0,29.2,43,3,30,M.corrugated,{tint:.8});deco(36.6,0,29.14,42.4,2.8,29.2,M.steel,.9);
for(const[x,z,ex,ez,y=0]of[[35.2,29.2,35.2,27.9],[43.2,26.5,42,26.5],[39.2,29.2,39.2,27.9,UP]]){box(x-.75,y,z-.55,x+.75,y+1.15,z+.55,M.teal,{tint:.9});const side=Math.abs(ex-x)>Math.abs(ez-z),W=side?.6:.8,D=side?.8:.6;spot('bin',x,z,ex,ez,Math.atan2(ex-x,ez-z),'in the dumpster',{y,lid:{move:'lift',back:-D,up:1.155,mouth:P(-W+.09,1.151,-D+.09,W-.09,1.154,D-.09,M.roof,.05),parts:[P(-W,0,0,W,.05,2*D,M.roof,1.3)]}})}
stack(39,25,1.5,1.2,1.2);

// ---------- long tables with a sheet thrown over them: room for one underneath ----------
// turn 0 runs east to west, 1 runs north to south. side says which way you crawl out
function table(x,z,turn,side,Y=0,top=[],w=2.1,sheet=true){
  const D=.44,L=w/2,at=(u0,y0,v0,u1,y1,v1,m,t,o)=>turn?box(x+v0,Y+y0,z+u0,x+v1,Y+y1,z+u1,m,{solid:false,block:false,tint:t,...o}):box(x+u0,Y+y0,z+v0,x+u1,Y+y1,z+v1,m,{solid:false,block:false,tint:t,...o});
  at(-L,.74,-D,L,.82,D,M.steel,1,{solid:true,hide:true});if(sheet)for(const v of[-1,1])at(-L,.2,v*D-.02,L,.8,v*D+.02,M.cloth,1,{block:true,hide:true});at(-L,.76,-D,L,.82,D,M.steel,1.05);
  for(const u of[-L+.06,L-.06])for(const v of[-D+.05,D-.05])at(u-.03,0,v-.03,u+.03,.76,v+.03,M.steel,.7);
  at(-L+.06,.2,-side*D-.02,L-.06,.24,-side*D+.02,M.steel,.7);
  if(sheet){const c=pick(.55,.9);at(-L-.02,.815,-D-.02,L+.02,.83,D+.02,M.cloth,c);for(const v of[-1,1])for(let i=0;i<4;i++){const u=-L+i*w/4;at(u,pick(.12,.26),v*(D+.01)-.012-(i%2)*.012,u+w/4+.01,.82,v*(D+.01)+.012+(i%2)*.012,M.cloth,c*pick(.85,1.05))}}
  for(const[u,v,a,h,b,m,t]of top)at(u-a/2,.83,v-b/2,u+a/2,.83+h,v+b/2,m,t);
  const e=.98;spot('table',x,z,turn?x+side*e:x,turn?z:z+side*e,turn?side*Math.PI/2:side>0?0:Math.PI,'under the table',{y:Y});
}
const TOOLS=[[-.7,.05,.5,.26,.28,M.orange,.8],[-.1,-.12,.34,.12,.26,M.steel,.8],[.55,.02,.4,.34,.34,M.wood,.9]],PARTS=[[-.6,0,.6,.09,.5,M.wood,.7],[.15,-.1,.18,.3,.18,M.roof,2],[.42,.08,.18,.22,.18,M.roof,2.4],[.8,-.05,.24,.16,.4,M.teal,1]],PAPER=[[-.5,.1,.3,.02,.42,M.plaster,1.8],[-.1,-.1,.3,.015,.42,M.plaster,1.6],[.6,0,.42,.3,.3,M.roof,1.6]];
table(.72,6.1,1,1,0,TOOLS);table(10.2,10.4,0,1,0,PARTS);table(27.6,19.8,0,-1,0,TOOLS);table(8.4,24.2,0,1,0,PAPER);table(37.4,17.75,0,1,0,PARTS);table(38.5,28.45,0,-1,0,TOOLS);

// ---------- the way up: a catwalk down the middle, a bridge to the upper floor, four metal stairs ----------
const RISE=.2,RUN=.3,N=17,HR=1;   // HR: rail height
const beam=(p,q,w,m,tint=1)=>beams.push({p,q,w,m,tint});
/** A rail you can lean on, and jump over if you have to. */
function rail(axis,at,from,to,Y=UP){
  const put=(p,q,y0,y1,t,m,o)=>axis==='x'?box(at-t,y0,p,at+t,y1,q,m,o):box(p,y0,at-t,q,y1,at+t,m,o),d={solid:false,block:false};
  put(from,to,Y,Y+HR,.03,M.orange,{hide:true,block:false});put(from,to,Y+HR-.045,Y+HR,.025,M.orange,{...d,tint:.95});put(from,to,Y+.5,Y+.535,.016,M.orange,{...d,tint:.8});put(from,to,Y,Y+.1,.012,M.steel,{...d,tint:.7});
  const n=Math.max(1,Math.round((to-from)/1.5));for(let i=0;i<=n;i++){const c=from+(to-from)*i/n;put(Math.max(from,c-.025),Math.min(to,c+.025),Y,Y+HR,.025,M.orange,{...d,tint:.85})}
}
const deck=(x0,z0,x1,z1)=>{box(x0,UP-.06,z0,x1,UP,z1,M.grate,{walk:true});if(x1-x0>z1-z0){for(const z of[z0+.05,z1-.05])deco(x0,UP-.24,z-.04,x1,UP-.06,z+.04,M.steel,.75);for(let x=x0+.7;x<x1;x+=1.4)deco(x-.03,UP-.16,z0,x+.03,UP-.06,z1,M.steel,.6)}else{for(const x of[x0+.05,x1-.05])deco(x-.04,UP-.24,z0,x+.04,UP-.06,z1,M.steel,.75);for(let z=z0+.7;z<z1;z+=1.4)deco(x0,UP-.16,z-.03,x1,UP-.06,z+.03,M.steel,.6)}};
const leg=(x,z)=>{box(x-.06,0,z-.06,x+.06,UP-.06,z+.06,M.steel,{block:false,tint:.8});deco(x-.14,0,z-.14,x+.14,.03,z+.14,M.steel,.6)};
/** Metal stairs. axis: which way they climb; from: the foot; dir: +1 or -1; a..b: the sides. */
function stairs(axis,from,dir,a,b){
  const at=(p,q,y0,y1,c,d,m,o)=>{const lo=Math.min(p,q),hi=Math.max(p,q);return axis==='x'?box(lo,y0,c,hi,y1,d,m,o):box(c,y0,lo,d,y1,hi,m,o)};
  for(let k=0;k<N;k++){const p=from+dir*k*RUN,q=p+dir*(RUN+.02),y=RISE*(k+1);at(p,q,y-.045,y,a,b,M.grate,{walk:true,block:false,tint:1.1});
    for(const s of[a,b])at(p,q,Math.max(0,y-.1),y+HR,s-.025,s+.025,M.steel,{hide:true,block:false})}
  const V=(u,y,c)=>axis==='x'?[u,y,c]:[c,y,u],top=from+dir*N*RUN;
  for(const s of[a,b]){beam(V(from,RISE-.09,s),V(top,UP+RISE-.15,s),[.05,.24],M.steel,.75);beam(V(from,RISE+HR-.1,s),V(top,UP+HR-.0,s),[.045,.045],M.orange,.95);beam(V(from,RISE+.42,s),V(top,UP+.52,s),[.03,.03],M.orange,.8);
    for(let k=0;k<=N;k+=4){const u=from+dir*k*RUN,y=RISE*k;at(u-.022,u+.022,y,y+HR+.06,s-.022,s+.022,M.orange,{solid:false,block:false,tint:.85})}}
}
deck(15.8,.3,17.4,29.7);deck(17.4,14.3,33.95,15.9);deck(32.4,3.9,33.95,5.6);
for(const z of[2.2,8.3,11.2,19,22,27.4])for(const x of[15.86,17.34])leg(x,z);for(const x of[20.6,24.4,32.2])for(const z of[14.36,15.84])leg(x,z);leg(32.46,3.96);leg(32.46,5.5);
stairs('x',10.7,1,.35,1.7);stairs('x',10.7,1,14.4,15.8);stairs('x',22.5,-1,28.3,29.65);stairs('z',10.7,-1,32.4,33.85);
rail('x',15.83,1.7,14.4);rail('x',15.83,15.8,29.7);rail('x',17.37,.3,14.3);rail('x',17.37,15.9,28.3);rail('z',.33,15.8,17.4);rail('z',29.67,15.8,17.4);
rail('z',14.33,17.4,33.9);rail('z',15.87,17.4,33.9);rail('x',32.43,3.9,5.6);rail('z',3.93,32.4,33.9);
deco(16.2,UP-.42,.3,16.5,UP-.3,29.7,M.steel,.6);for(let z=1;z<29;z+=2.8)deco(16.15,UP-.42,z,16.55,UP-.06,z+.05,M.steel,.6);   // cables under the catwalk

// ---------- ladders: face one and press jump. yaw points at the wall it stands against ----------
const ladder=(x,z,yaw,y0,y1,tx,tz)=>{ladders.push({id:ladders.length,x,z,yaw,y0,y1,tx,tz});const c=Math.cos(yaw),s=Math.sin(yaw),X=(u,v)=>[x+u*c+v*s,z-u*s+v*c];for(const u of[-.22,.22]){const[p,q]=X(u,.28);deco(p-.02,y0,q-.02,p+.02,y1+1,q+.02,M.orange,.8)}for(let y=y0+.25;y<y1+.1;y+=.3){const[a,b]=X(-.22,.28),[e,f]=X(.22,.28);deco(Math.min(a,e)-.012,y,Math.min(b,f)-.012,Math.max(a,e)+.012,y+.025,Math.max(b,f)+.012,M.steel,1)}};
ladder(17.78,24.2,-Math.PI/2,0,UP,16.75,24.2);ladder(15.42,6,Math.PI/2,0,UP,16.45,6);

// ---------- upstairs ----------
{const Y=UP,d=(x0,y0,z0,x1,y1,z1,m,t)=>deco(x0,Y+y0,z0,x1,Y+y1,z1,m,t),shelf=(x,z,w,k)=>{box(x-w/2,Y,z-.3,x+w/2,Y+2.1,z+.3,M.steel,{hide:true});for(const s of[-1,1])for(const v of[-.27,.27])d(x+s*(w/2-.03)-.025,0,z+v-.025,x+s*(w/2-.03)+.025,2.1,z+v+.025,M.teal);for(let l=0;l<4;l++){const y=.12+l*.6;d(x-w/2,y-.03,z-.3,x+w/2,y,z+.3,M.steel,.8);for(let u=-w/2+.3;u<w/2-.2;u+=.55)if(rnd()<k){const h=pick(.2,.45);d(x+u-pick(.16,.24),y,z-.22,x+u+pick(.16,.24),y+h,z+.22,rnd()<.6?M.wood:M.steel,pick(.5,1.1))}}};
 // storeroom
 for(const x of[36.6,39.4])shelf(x,.45,2.5,.75);shelf(38.6,5.2,2.8,.7);shelf(38.6,9.6,2.6,.8);
 for(const z of[4.4,5.02,5.64,6.26])locker(43.68,z,-Math.PI/2,42.8,z,Y);stack(35,1.1,1.4,1.4,1.5,Y);stack(42.9,8.9,1.4,1.3,1.9,Y);stack(35,8.8,1.3,1.3,1.1,Y);
 table(40.6,7.4,0,-1,Y,PARTS);
 // control room: consoles at the glass, a big table, dead machines
 for(const[a,b]of[[10.9,13.9],[16.3,19.1]]){const c=(a+b)/2;box(34.15,Y+.8,a,34.85,Y+.88,b,M.steel,{hide:true,block:false});box(34.15,Y,a,34.24,Y+.8,b,M.steel,{hide:true});d(34.15,.8,a,34.85,.88,b,M.steel,.9);d(34.16,.02,a,34.22,.8,b,M.steel,.7);for(let z=a;z<=b+.01;z+=(b-a)/2)d(34.15,0,z-.03,34.8,.8,z+.03,M.steel,.7);for(let z=a+.25;z<b-.3;z+=.72){d(34.2,.88,z,34.28,1.24,z+.52,M.roof,.9);d(34.45,.88,z+.04,34.72,.905,z+.46,M.roof,1.8);for(let q=0;q<4;q++)d(34.36,.88,z+.05+q*.12,34.4,.915,z+.1+q*.12,q%2?M.orange:M.teal,1.3)}
  for(const z of[a+(b-a)*.25,a+(b-a)*.75])spot('desk',34.55,z,35.5,z,Math.PI/2,'under the controls',{y:Y})}
 table(39.4,15,0,1,Y,PAPER,2.8);
 for(const z of[11,11.8,12.6,17.2,18]){box(43.2,Y,z-.38,43.95,Y+2.05,z+.38,M.roof,{tint:1.5});for(let q=0;q<6;q++)d(43.17,.25+q*.3,z-.3,43.2,.42+q*.3,z+.3,M.steel,q%3?.5:.8)}
 d(37.4,1.1,10.1,41.8,2.5,10.16,M.roof,.8);for(let q=0;q<4;q++)d(37.5+q*1.07,1.18,10.16,38.44+q*1.07,2.42,10.2,M.roof,1.6);
 locker(43.6,14,-Math.PI/2,42.7,14,Y);locker(43.6,14.62,-Math.PI/2,42.7,14.62,Y);
 // workshop
 table(36.6,22.2,0,1,Y,TOOLS);table(42.95,24.8,1,-1,Y,TOOLS);shelf(38.6,20.45,2.4,.7);stack(42.9,29,1.5,1.4,1.7,Y);
 d(41.2,1.1,29.86,43.8,2.2,29.9,M.wood,.6);d(43.86,1.05,23.6,43.9,2.1,26,M.wood,.6);for(let q=0;q<7;q++)d(43.8,1.3+(q%2)*.35,23.8+q*.3,43.86,1.55+(q%2)*.35,23.86+q*.3,M.steel,1.2);
 box(38.4,Y,24.6,39.6,Y+1.3,25.9,M.teal,{tint:.8});d(38.6,1.3,24.8,39.4,1.75,25.7,M.steel,.8);d(38.9,1.75,25.1,39.1,3,25.3,M.steel,.7);                          // a seized-up press
 for(const[y,x]of[[2.6,35],[2.75,35.25]])d(x,y,.1,x+.12,y+.12,29.9,M.steel,.8);d(34.2,2.55,.1,34.7,2.9,9.9,M.steel,.6);
}

// ---------- more to look at downstairs ----------
{const pipe=(z,y,t)=>deco(.1,y,z-.07,33.9,y+.14,z+.07,M.steel,t);pipe(.12,4.6,.8);pipe(.14,4.9,.6);pipe(29.88,4.7,.8);pipe(29.86,5,.6);
 for(const z of[4,9.9,15.1,20.3,25.6]){deco(0,0,z-.12,.14,9,z+.12,M.steel,.6)}for(const x of[6,12,20,26]){deco(x-.12,0,0,x+.12,9,.12,M.steel,.6);deco(x-.12,0,29.88,x+.12,9,30,M.steel,.6)}
 for(const x of[4,12,22,30])deco(x-.4,8.2,.2,x+.4,8.7,29.8,M.steel,.45);                                             // ducts in the roof
 for(const[x,z]of[[13.6,.2],[27.5,.2],[9.5,29.8]]){const f=z<1?1:-1;deco(x-.45,1,Math.min(z,z+f*.16),x+.45,2.1,Math.max(z,z+f*.16),M.teal,1.1);deco(x-.36,1.2,Math.min(z+f*.16,z+f*.18),x-.02,1.95,Math.max(z+f*.16,z+f*.18),M.steel,.9);deco(x+.06,1.5,Math.min(z+f*.16,z+f*.2),x+.34,1.95,Math.max(z+f*.16,z+f*.2),M.roof,2)}
 for(const[x,z]of[[21.2,1.2],[4.1,28.9],[30.2,16.4],[13.4,28.7]]){for(let k=0;k<4;k++){const y=k*.15;box(x-.55,y,z-.5,x+.55,y+.03,z+.5,M.wood,{solid:false,block:false,tint:.6});for(const q of[-.45,0,.45])deco(x-.55,y+.03,z+q-.05,x+.55,y+.12,z+q+.05,M.wood,.5)}box(x-.55,0,z-.5,x+.55,.6,z+.5,M.wood,{hide:true,block:false})}   // empty pallets
 stack(20,1.1,1.3,1.2,1.2);stack(29.6,28.9,1.5,1.3,1.6);stack(1.1,8.2,1.2,1.1,.9);
 for(const[x,z]of[[42.3,1],[43,14]]){box(x-.3,0,z-.3,x+.3,1.1,z+.3,M.steel,{tint:.7,block:false})}
}

// ---------- things you can push. Walk into them ----------
const mover=(kind,x,z,y=0)=>movers.push({id:movers.length,kind,x,z,y,...{crate:{hx:.46,hz:.46,h:.92},cart:{hx:.42,hz:.6,h:1.5},barrel:{hx:.31,hz:.31,h:.94}}[kind]});
for(const[x,z]of[[16.6,10.3],[15.2,6.2],[18.1,22.8],[31.4,12.4],[31.5,18.6],[1.6,16.5],[11.6,6.1],[24.6,10.8],[5.2,23.9],[21.6,24.6],[36.4,26.2]])mover('crate',x,z);
for(const[x,z]of[[31.4,7.6],[21.4,6.3],[6.2,19.6],[28.6,24.3],[41.4,28.2]])mover('cart',x,z);
for(const[x,z]of[[14.9,9.4],[1.2,26.7],[1.9,27.1],[30.9,2.9],[36.2,19.6],[32.9,24.8],[41.7,25.9],[27.4,10.2]])mover('barrel',x,z);
for(const[x,z]of[[36.2,6.7],[41.3,3.2],[41,18.2],[37.4,27.6]])mover('crate',x,z,UP);
for(const[x,z]of[[37.2,18.4],[36.2,24.9]])mover('cart',x,z,UP);
for(const[x,z]of[[43.4,21.2],[42.7,21.5],[35,21],[40.9,1.1]])mover('barrel',x,z,UP);

// ---------- floors that give you away ----------
const patch=(kind,x0,z0,x1,z1,y=0)=>patches.push({kind,x0,z0,x1,z1,y});
patch('water',34.1,17.1,40.9,23.9);patch('metal',34.1,24.1,43.9,29.1);patch('metal',41.1,.1,43.9,23.9);
patch('glass',32.6,13.7,33.9,16.5);patch('glass',4.6,9.6,6.6,11.2);patch('glass',22.4,18.7,24.6,20.6);patch('glass',9.8,4.7,11.4,6.3);patch('carpet',34.1,9.1,40.9,16.9);patch('water',11.6,27.9,14.8,29.6);patch('carpet',36.2,12.6,42.6,17.4,UP);patch('water',40.2,21.4,42.4,23.4,UP);patch('glass',34.9,16.4,36.4,18.6,UP);patch('glass',36.6,3.1,38.2,4.4,UP);patch('glass',25.6,5.0,27.2,6.6);
export const surfaceAt=(x,z,y=0)=>{const l=patches.filter(p=>p.y===y&&x>=p.x0&&x<=p.x1&&z>=p.z0&&z<=p.z1);return(l.find(p=>p.kind!=='carpet')||l[0])?.kind||'concrete'};

// ---------- loose things ----------
const prop=(kind,x,z)=>props.push({id:props.length,kind,x,z,yaw:rnd()*6.28});
for(const[x,z]of[[5,5.8],[13.6,6.6],[21,9.4],[27.6,10.9],[8.4,14.6],[20.4,16.2],[12.4,19.4],[29.4,20.2],[6.2,23.6],[25.6,24.4],[37.6,6.2],[42.2,8.4],[40,26.6],[36,11.8],[16.2,24.6],[31.6,28.2]])prop('can',x,z);
for(const[x,z]of[[7.2,10.2],[23.6,6.2],[33,18],[14.8,15.6],[11.6,24.6],[42.8,16.6],[40.6,27.2],[20,28.6],[37.8,14.6]])prop('bottle',x,z);
for(const[x,z]of[[15,8.1],[18.2,8.6],[31.4,5.6],[17.2,26.8],[8.6,28.6],[33.1,24.2],[35,7],[40.2,16.2]])prop('box',x,z);
for(const[x,z]of[[37.1,11.3],[39.1,12.2],[36.8,14.7],[38.3,5.4]])prop('chair',x,z);
for(const[x,z,y,Y=0]of[[13.2,10.6,8.9],[14.9,20,8.9],[6.4,16.2,8.9],[25.8,16.5,8.9],[37.4,20,3.2],[40.4,22.6,3.2,3.4]])chains.push({id:chains.length,x,z,y,Y});

// ---------- lights ----------
for(const[x,z]of[[39,3.4],[39,7.8],[39,12.8],[39,17.6],[38.6,23.4],[39,27.4]])lamps.push({x,y:UP+2.85,z,k:.3,g:'room'});for(const[x,z]of[[39,10.18],[39,19.82],[43.8,27]])lamps.push({x,y:UP+2.5,z,k:.8,g:'red'});
const lamp=(x,z,y,k=1,g='white')=>lamps.push({x,y,z,k,g});
for(const x of[5,11,17,23,29])lamp(x,15.1,8.4,1.25);
for(const[x,z]of[[8.5,6],[24.5,6],[17,10.4],[8.5,19.8],[24.5,19.8],[17,24.2],[8.5,28.5],[27,28.5],[30.8,10.4]])lamp(x,z,8.4,.8);
for(const[x,z]of[[37.5,4.5],[37.5,13],[37.6,20.4],[39,27],[42.5,5],[42.5,17]])lamp(x,z,3.0,.3,'room');
for(const[x,z]of[[.2,7.4],[.2,22.4],[33.8,8.6],[17,.2],[10,29.8],[31,29.8],[33.8,24.2]])lamp(x,z,2.75,.2,'room');
for(const[x,z,y]of[[.3,15.1,6],[17,.4,6],[33.6,15.1,7.2],[17,29.6,6],[42.5,11.5,2.9],[39,24.3,2.9],[37.4,8.8,2.9]])lamp(x,z,y,1,'red');

// ---------- names for places ----------
export function placeAt(x,z,y=0){
  if(y>3){if(x>34)return z<10?'the upstairs storeroom':z<20?'the control room':'the workshop';return x>17.4&&x<32?'the bridge':x>30?'the upstairs landing':'the catwalk'}
  if(y>.3&&x<34&&(x>10&&x<23||x>32))return'the metal stairs';
  if(x>41&&z<24)return'the back corridor';
  if(x>34)return z<9?'the locker room':z<17?'the office':z<24?'the pump room':'the loading dock';
  const s=x<17?'west':'east';if(z>13.2&&z<17)return'the main aisle, '+s+' end';
  const n=z<3.6?1:z<8?2:z<13.2?3:z<22?4:z<26.4?5:6;return'aisle '+n+' '+s;
}
export const START={hunt:[40,27.4,-Math.PI/2],hide:[[9.4,14.3],[19,14.1],[17.4,16.4],[21.6,16.2],[7.6,15.4],[23.4,14],[9.2,16.1]]};
