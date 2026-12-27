// The warehouse, as plain data. Metres. x runs west to east, z north to south, y up.
// Used by the rules, the lighting and the picture, so all three always agree.
export const SIZE={x:44,y:9,z:30};
export const MAT={concrete:0,wood:1,orange:2,teal:3,corrugated:4,plaster:5,steel:6,roof:7,cloth:8,grate:9};
const M=MAT;
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const pick=(a,b)=>a+(b-a)*rnd();

export const boxes=[];   // {a:[x,y,z],b:[x,y,z],m,solid,block,tint}  solid stops people, block stops sight, light and sound
export const doors=[],spots=[],props=[],patches=[],lamps=[],chains=[];
const box=(x0,y0,z0,x1,y1,z1,m,o={})=>{const b={a:[x0,y0,z0],b:[x1,y1,z1],m,solid:o.solid??true,block:o.block??true,tint:o.tint??1,hide:!!o.hide};boxes.push(b);return b};
const deco=(x0,y0,z0,x1,y1,z1,m,tint=1)=>box(x0,y0,z0,x1,y1,z1,m,{solid:false,block:false,tint});

// ---------- shell ----------
box(0,-.3,0,44,0,30,M.concrete,{solid:false});
box(0,9,0,34,9.2,30,M.roof,{solid:false});box(34,3.2,0,44,3.4,30,M.roof,{solid:false,tint:1.6});
box(-.2,0,-.2,44.2,9,0,M.corrugated);box(-.2,0,30,44.2,9,30.2,M.corrugated);
box(-.2,0,0,0,9,30,M.corrugated);box(44,0,0,44.2,3.4,30,M.plaster);
// a wall along one axis with gaps: [from,to,sill,top]
function wall(axis,at,from,to,h,gaps,m=M.plaster){
  const t=.1,put=(p,q,y0,y1)=>{if(q-p>.01&&y1-y0>.01)axis==='x'?box(at-t,y0,p,at+t,y1,q,m):box(p,y0,at-t,q,y1,at+t,m)};
  let c=from;for(const[p,q,sill=0,top=2.15]of gaps){put(c,p,0,h);put(p,q,0,sill);put(p,q,top,h);c=q}put(c,to,0,h);
}
wall('x',34,0,30,9,[[3.95,5.05],[11.45,12.55],[13.9,16.3,1,2.2],[19.95,21.05],[25.5,28.5,0,3]]);
wall('x',41,0,24,3.2,[[1.95,3.05],[13.95,15.05],[18.45,19.55]]);
wall('z',9,34,41,3.2,[]);wall('z',17,34,41,3.2,[]);wall('z',24,34,44,3.2,[[41.95,43.05]]);
deco(33.96,.98,13.9,34.04,1.02,16.3,M.steel);
const door=(axis,x,z,kind,name)=>doors.push({id:doors.length,axis,x,z,w:1.1,h:2.15,kind,name});
door('x',34,4.5,'metal','locker room');door('x',34,12,'wood','office');door('x',34,20.5,'rust','pump room');
door('x',41,2.5,'metal','back corridor');door('x',41,14.5,'wood','back corridor');door('x',41,19,'rust','back corridor');door('z',42.5,24,'metal','loading dock');

// ---------- shelving ----------
const LEVEL=[1.5,3.25,5,6.75],BAY=3,DEEP=1.2;
// `lid` is the part that opens: boxes in the spot's own frame (z points out of it), and how it moves
const P=(x0,y0,z0,x1,y1,z1,m,tint=1)=>({a:[x0,y0,z0],b:[x1,y1,z1],m,tint});
const spot=(type,x,z,ex,ez,yaw,name,o={})=>spots.push({id:spots.length,type,x,z,ex,ez,yaw,name,y:o.y??1.25,...o});
function crate(x,y,z,w,h,d,tint){deco(x-w/2,y,z-d/2,x+w/2,y+.13,z+d/2,M.wood,.6);deco(x-w/2+.03,y+.13,z-d/2+.03,x+w/2-.03,y+.13+h,z+d/2-.03,M.wood,tint)}
function rack(x0,z0,n,plan,face){
  const z1=z0+DEEP;
  for(let i=0;i<=n;i++)for(const z of[z0+.05,z1-.05]){const x=x0+i*BAY;box(x-.055,0,z-.055,x+.055,7.9,z+.055,M.teal,{solid:false,block:false});}
  for(let i=0;i<=n;i++)for(let k=0;k<6;k++)deco(x0+i*BAY-.02,.5+k*1.2,z0+.1,x0+i*BAY+.02,.55+k*1.2,z1-.1,M.teal,.8);
  for(const y of LEVEL)for(const z of[z0,z1-.09])deco(x0,y-.13,z,x0+n*BAY,y,z+.09,M.orange);
  for(let i=0;i<n;i++){
    const a=x0+i*BAY+.06,b=x0+(i+1)*BAY-.06,c=(a+b)/2,zc=(z0+z1)/2,kind=plan[i];
    LEVEL.forEach((y,l)=>{
      box(a,y-.02,z0+.02,b,y+.03,z1-.02,M.wood,{tint:.55,block:false});
      const w=l===3?.6:.86;for(const s of[-.72,.72]){if(rnd()<w){const h=pick(.65,1.3);crate(c+s,y+.03,zc,pick(1.1,1.3),h,1.08,pick(.6,1.15));}}
      box(a+.1,y+.1,z0+.1,b-.1,y+1.1,z1-.1,M.wood,{hide:true,solid:false});   // what the load does to light and sight
    });
    if(kind==='F'){box(a,0,z0+.04,b,1.36,z1-.04,M.wood,{hide:true});for(const s of[-.72,.72]){crate(c+s,0,zc,1.36,pick(.85,1.1),1.12,pick(.65,1.1))}}
    if(kind==='H'){                                     // a bay with a tarp over it: somewhere to hide
      const s=face,zf=s>0?z1-.05:z0+.05;box(a,0,z0+.02,b,1.36,z1-.02,M.cloth,{hide:true});
      deco(a,.02,(s>0?z0:z1)-.02,b,1.38,(s>0?z0:z1)+.02,M.cloth,.8);
      spot('tarp',c,zc,c,s>0?z1+.5:z0-.5,s>0?0:Math.PI,'under the tarp',{y:.72,lid:{move:'roll',top:1.4,parts:[P(-1.44,.02,.53,1.44,1.38,.57,M.cloth)]}});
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
const stack=(x,z,w,d,h,o={})=>{box(x-w/2,0,z-d/2,x+w/2,h+.13,z+d/2,M.wood,{hide:true});let y=0;while(y<h-.2){const k=Math.min(h-y,pick(.7,1));crate(x,y,z,w,k-.1,d,pick(.6,1.1));y+=k}};
stack(1.1,1.2,1.6,1.4,1.7);stack(16.5,1,1.5,1.3,2);stack(32.6,1.2,1.4,1.5,1.6);stack(16.6,14,1.4,1.1,1.0);stack(1,14.4,1.3,1.5,1.9);stack(32.9,22.6,1.2,1.4,1.8);stack(1.1,28.7,1.6,1.6,2.1);stack(16.4,29,1.7,1.4,1.4);stack(16.7,20.1,1.3,1.3,1.8);
// open crates you can climb into
for(const[x,z,ex,ez]of[[7.5,1.3,7.5,2.5],[24.5,28.7,24.5,27.6],[32.8,9.9,31.8,9.9],[1,20,2,20]]){
  box(x-.62,0,z-.52,x+.62,1.02,z+.52,M.wood,{hide:true});for(const s of[-1,1]){deco(x+s*.6-.03,.05,z-.5,x+s*.6+.03,1.02,z+.5,M.wood,.9);deco(x-.6,.05,z+s*.5-.03,x+.6,1.02,z+s*.5+.03,M.wood,.9)}deco(x-.6,.02,z-.5,x+.6,.08,z+.5,M.wood,.5);
  spot('crate',x,z,ex,ez,Math.atan2(ex-x,ez-z),'inside the crate',{y:.85,lid:{move:'slide',flat:true,parts:[P(-.66,1.02,-.56,.66,1.07,.56,M.wood,.8)]}});
}
// forklift, long dead
box(28.6,.25,14.1,31,1.0,15.4,M.orange,{tint:.9});box(29.2,1.0,14.2,30.4,2.05,15.3,M.steel,{hide:true,block:false});for(const x of[29.2,30.4])for(const z of[14.2,15.3])deco(x-.04,1,z-.04,x+.04,2.1,z+.04,M.steel);deco(29.1,2.08,14.1,30.5,2.14,15.4,M.steel);
for(const z of[14.3,15.1])deco(27.2,.08,z-.06,28.6,.14,z+.06,M.steel);for(const z of[14.2,15.2])box(28.5,.05,z-.05,28.62,2.7,z+.05,M.steel,{solid:false,block:false});for(const x of[29,30.6])for(const z of[14.05,15.45])deco(x-.27,.0,z-.09,x+.27,.54,z+.09,M.roof);

// ---------- rooms ----------
const locker=(x,z,yaw,ex,ez,name='in the locker')=>{const along=Math.abs(Math.cos(yaw))>.5,w=along?.3:.28,d=along?.28:.3;
  box(x-w,0,z-d,x+w,1.95,z+d,M.steel,{tint:pick(.8,1.15)});
  const parts=[P(-.285,.06,0,.285,1.9,.022,M.steel,1),P(.17,.95,.022,.2,1.09,.05,M.roof,3)];for(let k=0;k<4;k++)parts.push(P(-.17,1.55+k*.06,.02,.17,1.572+k*.06,.026,M.roof,.2));
  spot('locker',x,z,ex,ez,yaw,name,{y:1.5,lid:{move:'swing',hinge:-.285,out:.284,mouth:P(-.27,.07,.281,.27,1.88,.283,M.roof,.06),parts}})};
for(const x of[35.2,35.82,36.44,38.6,39.22,39.84])locker(x,.32,0,x,1.15);
for(const x of[36,36.62,39.1])locker(x,8.58,Math.PI,x,7.7);
box(36.2,0,4,39.6,.46,4.5,M.wood,{block:false});for(const x of[36.4,39.4])deco(x-.05,0,4.05,x+.05,.42,4.45,M.steel);
for(const z of[6.4,11.5])locker(43.68,z,-Math.PI/2,42.8,z);
locker(33.6,8.1,-Math.PI/2,32.7,8.1);locker(.32,10.4,Math.PI/2,1.2,10.4);
// office
const desk=(x,z,s)=>{box(x-.8,0,z-.38,x+.8,.76,z+.38,M.wood,{hide:true,block:false});deco(x-.8,.71,z-.38,x+.8,.76,z+.38,M.wood,.7);deco(x-.78,.02,z-s*.34-.02,x+.78,.7,z-s*.34+.02,M.steel,.9);for(const k of[-1,1])deco(x+k*.76-.02,0,z-.36,x+k*.76+.02,.71,z+.36,M.steel);
  deco(x-.3,.8,z-s*.12-.03,x+.24,1.16,z-s*.12+.03,M.roof,.8);deco(x-.06,.76,z-s*.12-.06,x+.02,.82,z-s*.12+.06,M.roof,.8);spot('desk',x,z,x,z+s*.75,s>0?0:Math.PI,'under the desk',{y:.5})};
desk(37,10.4,1);desk(39.2,13.2,-1);desk(36.6,15.7,-1);
box(40.4,0,9.2,40.85,1.35,10.4,M.steel);box(34.15,0,9.15,35.4,1.9,9.55,M.steel,{tint:.9});
// pump room
for(const x of[35.6,38.6]){box(x-.75,.0,22.2,x+.75,1.7,23.6,M.steel,{tint:.75});deco(x-.2,1.7,22.7,x+.2,3.2,23.1,M.orange,.6)}
spot('pump',37.1,23.4,37.1,21.8,Math.PI,'between the pumps',{y:1.15});
for(const[y,z]of[[2.5,17.3],[2.75,17.45],[2.3,17.2]])deco(34.1,y,z-.07,40.9,y+.14,z+.07,M.steel,.8);
box(39.7,0,17.2,40.8,1.2,18,M.steel);
// loading dock
box(36,0,29.2,43,3,30,M.corrugated,{tint:.8});deco(36.6,0,29.14,42.4,2.8,29.2,M.steel,.9);
for(const[x,z,ex,ez]of[[35.2,29.2,35.2,27.9],[43.2,25.2,42,25.2]]){box(x-.75,0,z-.55,x+.75,1.15,z+.55,M.teal,{tint:.9});const side=Math.abs(ex-x)>Math.abs(ez-z),W=side?.6:.8,D=side?.8:.6;spot('bin',x,z,ex,ez,Math.atan2(ex-x,ez-z),'in the dumpster',{y:.95,lid:{move:'lift',back:-D,up:1.155,mouth:P(-W+.09,1.151,-D+.09,W-.09,1.154,D-.09,M.roof,.05),parts:[P(-W,0,0,W,.05,2*D,M.roof,1.3)]}})}
stack(39,25,1.5,1.2,1.2);

// ---------- floors that give you away ----------
const patch=(kind,x0,z0,x1,z1)=>patches.push({kind,x0,z0,x1,z1});
patch('water',34.1,17.1,40.9,23.9);patch('metal',34.1,24.1,43.9,29.1);patch('metal',41.1,.1,43.9,23.9);
patch('glass',32.6,13.7,33.9,16.5);patch('glass',4.6,9.6,6.6,11.2);patch('glass',22.4,18.7,24.6,20.6);patch('glass',9.8,4.7,11.4,6.3);patch('carpet',34.1,9.1,40.9,16.9);patch('water',12,28,15,29.6);patch('glass',25.6,5.0,27.2,6.6);
export const surfaceAt=(x,z)=>{for(const p of patches)if(p.kind!=='carpet'&&x>=p.x0&&x<=p.x1&&z>=p.z0&&z<=p.z1)return p.kind;for(const p of patches)if(x>=p.x0&&x<=p.x1&&z>=p.z0&&z<=p.z1)return p.kind;return'concrete'};

// ---------- loose things ----------
const prop=(kind,x,z)=>props.push({id:props.length,kind,x,z,yaw:rnd()*6.28});
for(const[x,z]of[[5,5.8],[13.6,6.6],[21,9.4],[27.6,10.9],[8.4,14.6],[20.4,16.2],[12.4,19.2],[29.4,20.2],[6.2,23.6],[25.6,24.4],[37.6,6.2],[42.2,8.4],[40,26.6],[36,11.8],[16.2,24.6],[31.6,28.2]])prop('can',x,z);
for(const[x,z]of[[7.2,10.2],[23.6,6.2],[33,18],[14.8,15.6],[10.6,24.2],[42.8,16.6],[38.2,27.8],[20,28.6],[37.8,14.6]])prop('bottle',x,z);
for(const[x,z]of[[15.9,8.2],[17.4,8.5],[31.4,5.6],[17.2,26.8],[8.6,28.6],[33.1,24.2],[35,7],[40.2,16.2]])prop('box',x,z);
for(const[x,z]of[[37.1,11.3],[39.1,12.2],[36.8,14.7],[38.3,5.4]])prop('chair',x,z);
for(const[x,z,y]of[[16.6,5.8,8.9],[16.4,19,8.9],[12.2,15.1,8.9],[24.8,15.1,8.9],[37.4,20,3.2]])chains.push({id:chains.length,x,z,y});

// ---------- lights ----------
const lamp=(x,z,y,k=1,g='white')=>lamps.push({x,y,z,k,g});
for(const x of[5,11,17,23,29])lamp(x,15.1,8.4,1.25);
for(const[x,z]of[[8.5,6],[24.5,6],[17,10.4],[8.5,19.8],[24.5,19.8],[17,24.2],[8.5,28.5],[27,28.5],[30.8,10.4]])lamp(x,z,8.4,.8);
for(const[x,z]of[[37.5,4.5],[37.5,13],[37.6,20.4],[39,27],[42.5,5],[42.5,17]])lamp(x,z,3.0,.3,'room');
for(const[x,z,y]of[[.3,15.1,6],[17,.4,6],[33.6,15.1,6.4],[17,29.6,6],[42.5,11.5,2.9],[39,24.3,2.9],[37.4,8.8,2.9]])lamp(x,z,y,1,'red');

// ---------- names for places ----------
export function placeAt(x,z){
  if(x>41&&z<24)return'the back corridor';
  if(x>34)return z<9?'the locker room':z<17?'the office':z<24?'the pump room':'the loading dock';
  const s=x<17?'west':'east';if(z>13.2&&z<17)return'the main aisle, '+s+' end';
  const n=z<3.6?1:z<8?2:z<13.2?3:z<22?4:z<26.4?5:6;return'aisle '+n+' '+s;
}
export const START={hunt:[40,27.4,-Math.PI/2],hide:[[14.6,15.1],[18.6,14.4],[16.6,16],[20.6,15.6],[12.4,14.4],[22.6,14.6],[10.4,15.6]]};
