// The School: classrooms, a locker-lined corridor, a gym, a library upstairs, and air ducts between the rooms.
// The bell still rings when it likes. While it does, nobody can hear anything else.
import{kit,surfaces,namer,MAT}from'./kit.js';
export{MAT};
export const SIZE={x:48,y:9,z:32},UP=3.6,low=true,twist='bell';
const K=kit(19),{M,box,deco,P,wall,door,spot,patch,lamp,prop,mover,chain,stack,rail,deck,stairs,ladder,locker,table,bin,shelf,pick,rnd,plate,pane,strut,tube,slab,ghost,cyl,drum,counter,cabinet,seats,curtain,fill,duct}=K;
export const{boxes,beams,movers,ladders,doors,spots,props,patches,lamps,chains,rots}=K;
const PI=Math.PI,Y=UP,C=M.plaster;
const W=(axis,at,a,b,gaps=[],m=C,t=1)=>wall(axis,at,a,b,3.35,gaps,m,0,t),V=(axis,at,a,b,gaps=[],m=C,t=1)=>wall(axis,at,a,b,3.2,gaps,m,Y,t);
// ground: x 0-18 gym (z 0-19), corridor z 14-18 east of it, classrooms north and south, dining hall in the south-west
box(0,-.3,0,48,0,32,M.lino,{solid:false,tint:.95});deco(0,0,0,18,.006,19,M.parquet,1.15);
const holes=[[0,0,18,19],[25.2,14.3,30,15.7],[42.4,25.4,43.8,30.6]];
plate(0,0,48,32,3.35,Y,M.lino,holes);
{const n=boxes.length;plate(18,0,48,32,Y+3.2,Y+3.4,C,[[31,14.6,36,17.2]]);plate(0,19,18,32,Y+3.2,Y+3.4,C,[]);plate(0,0,18.2,19.2,8.6,8.8,M.roof,[]);for(const b of boxes.slice(n))b.solid=b.walk=b.slab=false,b.tint=.75}
for(let i=0;i<=5;i++)strut([31+i,Y+3.35,14.6],[31+i,Y+3.35,17.2],.05,.09,M.steel,.7);
// ---------- outside walls, windows on both floors ----------
const win=(axis,at,from,len,y0,list,w=2.4,sill=.95,top=2.6,h=3.4)=>{let c=from;const X=(a,b,p,q)=>axis==='x'?box(at-.12,p,a,at+.12,q,b,M.brick,{tint:.95,climb:false}):box(a,p,at-.12,b,q,at+.12,M.brick,{tint:.95,climb:false});for(const p of list){X(c,p,y0,y0+h);X(p,p+w,y0,y0+sill);X(p,p+w,y0+top,y0+h);pane(axis,at,p,p+w,y0+sill,y0+top,.8,M.parquet);c=p+w}X(c,len,y0,y0+h)};
win('z',.12,18,48,0,[19.4,22.6,28.4,31.6,38.4,41.6,44.8]);win('z',.12,18,48,Y,[19.4,22.6,26.4,30,33.6,38.4,41.6,44.8]);win('z',.12,0,18,0,[1.2,4.8,8.4,12,15],2.6,4.4,7.8,8.8);
win('z',31.88,0,48,0,[2,5.4,8.8,12.2,19.6,23,29.4,32.8,38.8]);win('z',31.88,0,48,Y,[2,5.4,8.8,12.2,19.6,23,29.4,32.8,37,40]);
win('x',.12,0,19,0,[2,6.2,10.4,14.4],2.8,4.4,7.8,8.8);win('x',.12,19,32,0,[20.6,24.4,28]);win('x',.12,19,32,Y,[20.6,24.4,28]);
win('x',47.88,0,32,0,[2,6,10,20.6,24.6]);win('x',47.88,0,32,Y,[2,6,10,14.8,20.6,24.6,28.4]);for(const[x0,z0,x1,z1]of[[18,0,48,.25],[0,31.75,48,32],[47.75,0,48,32]])box(x0,3.38,z0,x1,3.62,z1,M.brick,{solid:false,tint:.9});
// ---------- the gym ----------
wall('x',18,0,19,3.6,[[2.9,4.0],[14.6,17.4]],C,0);wall('x',18,0,19,5,[[1.4,12.6,0,1.05]],M.render,3.6);wall('z',19,0,18,3.6,[[4,5.1],[9.3,10.55,0,1.3],[14.4,15.5]],C,0);wall('z',19,0,18,5,[],M.render,3.6);box(17.9,3.6,1.4,18.1,4.65,12.6,M.steel,{hide:true,block:false,climb:false});
door('x',18,3.45,'metal','gym',0);door('z',4.55,19,'metal','gym',0);door('z',14.95,19,'metal','changing room',0);
for(const[z,s]of[[.3,1],[18.7,-1]]){box(8.4,2.75,z+s*.7-.03,10.2,3.95,z+s*.7+.03,M.panel,{climb:false,block:false,solid:false});tube([9.3,3.05,z+s*1.15],[9.32,3.05,z+s*1.15],.0,M.orange,1);for(let i=0;i<10;i++){const a=i*PI/5,b=a+PI/5;tube([9.3+Math.sin(a)*.24,3.05,z+s*1.0+Math.cos(a)*.24],[9.3+Math.sin(b)*.24,3.05,z+s*1.0+Math.cos(b)*.24],.014,M.orange,2)}strut([9.3,3.4,z],[9.3,3.4,z+s*.7],.1,.1,M.steel,.8)}
for(const[a,b,c,d]of[[1,1,16.9,1.06],[1,17.9,16.9,17.96],[1,1,1.06,17.96],[16.84,1,16.9,17.96],[1,9.45,16.9,9.51]])deco(a,.006,b,c,.01,d,M.render,1.6);for(const z of[1.06,14])for(const x of[7.2,11.3])deco(x,.006,z,x+.06,.01,z+3.9,M.render,1.6);
// bleachers along the west wall, with room underneath
for(let i=0;i<7;i++){const x=.3+i*.44,y=2.1-i*.3;box(x,y-.06,3,x+.44,y,15.6,M.parquet,{walk:true,tint:.9});deco(x+.41,y-.3,3,x+.44,y-.06,15.6,M.steel,.7);for(const z of[3.1,7.2,11.3,15.4])deco(x+.02,0,z,x+.08,y,z+.06,M.steel,.7)}box(.3,0,2.94,3.4,.45,3,M.parquet);box(.3,0,15.6,3.4,.45,15.66,M.parquet);
spot('desk',1.4,14.8,1.4,16.4,0,'under the bleachers');
box(13.4,0,.3,17.2,.9,1.7,M.cloth,{tint:1.2});for(let i=0;i<4;i++)deco(13.4,.02+i*.22,.3,17.2+pick(-.1,.05),.2+i*.22,1.7+pick(-.05,.08),[M.teal,M.cloth][i%2],1.3);                 // mats
box(4.6,0,.4,6.4,1.1,1.1,M.parquet,{tint:1.2});deco(4.6,1.1,.4,6.4,1.3,1.1,M.cloth,.9);                                              // vaulting horse
bin(16.4,12.4,15.2,12.4);
// ---------- ground-floor corridor and rooms ----------
W('z',14,18,48,[[20.4,21.5],[27.2,28.45,0,1.3],[33.5,34.6],[43.9,45]]);W('z',18,18,48,[[21.4,22.5],[30.45,31.55],[36.5,37.6],[44.45,45.55]]);
W('x',25.6,0,14,[[5.4,6.5]]);W('x',36.8,0,14,[[9.9,11.2,0,1.3]]);W('x',26.8,18,32,[[24.9,26]]);W('x',36,18,32,[[28.35,29.6,0,1.3]]);W('x',18,19,32,[[20.4,23.2],[27.4,28.5]]);W('z',22,36,48,[[41.45,42.55]]);W('x',44.6,22,32);
door('z',20.95,14,'wood','classroom one',0);door('z',34.05,14,'wood','classroom two',0);door('z',44.45,14,'wood','science room',0);door('x',25.6,5.95,'wood','classroom one',0);door('z',21.95,18,'wood','kitchen',0);door('z',31,18,'wood','art room',0);door('z',37.05,18,'metal','office',0);door('z',45,18,'metal','boiler cupboard',0);door('x',26.8,25.45,'wood','art room',0);door('x',18,27.95,'metal','kitchen',0);door('z',42,22,'metal','back stairs',0);
duct('z',10.4,13.98,27.82,0);duct('x',33.6,39.6,10.55,0);duct('x',34,38,28.97,0);duct('z',19.02,23,9.92,0);
// lockers down the corridor: a few still open
const row=(x0,n,z,s)=>{const keep=[1,Math.floor(n/2)+1,n-2];for(let i=0;i<n;i++){const x=x0+i*.62;if(keep.includes(i)&&n>3)locker(x,z,s>0?0:PI,x,z+s*.9);else{box(x-.3,0,z-.28,x+.3,1.95,z+.28,M.steel,{tint:pick(.8,1.15),climb:false});deco(x-.285,.06,s>0?z+.28:z-.302,x+.285,1.9,s>0?z+.302:z-.28,M.steel,pick(.8,1.2));for(let k=0;k<4;k++)deco(x-.17,1.55+k*.06,s>0?z+.3:z-.306,x+.17,1.572+k*.06,s>0?z+.306:z-.3,M.roof,.2)}}};
row(22.4,7,14.4,1);row(35.6,12,14.4,1);row(23.4,10,17.6,-1);row(38.6,8,17.6,-1);
// desks: rows facing a board
const desks=(x0,z0,nx,nz,Y0,dx=1.55,dz=1.7,hideAt=[])=>{let i=0;for(let b=0;b<nz;b++)for(let a=0;a<nx;a++,i++){const x=x0+a*dx+pick(-.12,.12),z=z0+b*dz+pick(-.12,.12);if(rnd()<.12)continue;if(hideAt.includes(i)){table(x,z,0,1,Y0,{w:1.3,d:.36,m:M.parquet});continue}box(x-.36,Y0+.68,z-.26,x+.36,Y0+.74,z+.26,M.parquet,{tint:pick(.8,1.1),block:false});for(const u of[-.32,.32])for(const v of[-.22,.22])deco(x+u-.015,Y0,z+v-.015,x+u+.015,Y0+.7,z+v+.015,M.steel,.9);deco(x-.32,Y0+.5,z-.22,x+.32,Y0+.64,z+.2,M.steel,.7)}};
const board=(axis,at,a,b,Y0,s)=>{axis==='x'?(deco(at,Y0+.95,a,at+s*.04,Y0+2.15,b,M.teal,.55),deco(at,Y0+.9,a-.05,at+s*.1,Y0+.95,b+.05,M.parquet,1)):(deco(a,Y0+.95,at,b,Y0+2.15,at+s*.04,M.teal,.55),deco(a-.05,Y0+.9,at,b+.05,Y0+.95,at+s*.1,M.parquet,1))};
board('x',25.5,8,11.6,0,-1);desks(20.5,3,3,5,0,1.5,1.9,[4,10]);table(24.4,1.8,1,-1,0,{w:1.7,m:M.parquet});locker(18.45,8.4,PI/2,19.35,8.4,0,'in the cupboard');locker(18.45,9.05,PI/2,19.35,9.05,0,'in the cupboard');shelf(18.2,11,18.6,13.4,1.6,.7,M.parquet);
board('x',36.7,2.4,6,0,-1);desks(27.4,2.6,4,4,0,1.55,1.9,[4,10]);table(35.4,3.4,1,-1,0,{w:1.7,m:M.parquet,sheet:true});shelf(26,8.6,26.4,12.6,1.8,.7,M.parquet);locker(30.4,13.62,PI,30.4,12.72,0,'in the cupboard');locker(31.05,13.62,PI,31.05,12.72,0,'in the cupboard');stack(35.6,12.6,1.2,1.1,1.1);
// science: long benches with sinks
for(const z of[3,6,9]){box(39,0,z-.4,43.4,.92,z+.4,M.parquet,{tint:.8});deco(38.95,.92,z-.45,43.45,.97,z+.45,M.roof,1.6);for(const x of[40,42.4]){tube([x,.97,z],[x,1.3,z],.02,M.steel,1.5);tube([x,1.3,z],[x+.16,1.3,z],.02,M.steel,1.5)}}board('z',.26,39.4,43,0,1);table(45.6,1.6,0,1,0,{w:1.9,sheet:true});locker(47.35,4.6,-PI/2,46.45,4.6,0,'in the cupboard');shelf(46.6,7.4,47.6,7.8,2,.8,M.parquet);shelf(37,1.4,37.4,6.4,2,.8,M.parquet);locker(47.35,12.6,-PI/2,46.45,12.6,0,'in the cupboard');table(40.4,12.2,0,-1,0,{w:1.8});
// changing room and dining hall under the south-west corner
W('x',12.6,19,25,[[21.4,22.5]]);W('z',25,0,18,[[2,4.8],[8.9,10.1]],C);
for(let i=0;i<4;i++)locker(13+.1,23+i*.62-.4,PI/2,14,23+i*.62-.4);box(14.8,.0,20,17.5,.45,20.4,M.parquet,{hide:true,block:false});deco(14.8,.4,20,17.5,.46,20.4,M.parquet);for(const x of[15,17.3])deco(x-.03,0,20.05,x+.03,.4,20.35,M.steel);box(15.2,0,23.9,17.85,2.2,24.85,M.tile,{climb:false});
for(const[x,z]of[[3.6,21],[3.6,23.4],[7,21.6]]){}table(3.2,21,0,1,0,{w:2.6,m:M.parquet});table(6.6,23.6,0,-1,0,{w:2.6,m:M.parquet,sheet:true});stack(11.4,20.2,1.3,1.2,1.4);
table(4,27.4,0,1,0,{w:2.8,m:M.parquet});table(8.6,28.6,0,-1,0,{w:2.8,m:M.parquet});table(13.4,27.2,0,1,0,{w:2.8,m:M.parquet,sheet:true});table(13,30.4,0,-1,0,{w:2.8,m:M.parquet});table(4.2,30.6,0,-1,0,{w:2.8,m:M.parquet,sheet:true});
// kitchen
counter(19,22.4,23.6,23.2,1,M.steel,1.2);counter(18.3,29.6,18.95,31.6,1,M.steel,1.1);counter(20.6,27.2,24.8,28.1,1,M.steel,1.2);cabinet(25.6,18.2,26.7,19.2,2,M.panel,1);cabinet(25.6,19.3,26.7,20.2,2,M.panel,.9);locker(26.4,22,-PI/2,25.5,22,0,'in the pantry');locker(26.4,22.64,-PI/2,25.5,22.64,0,'in the pantry');bin(25.6,30.9,25.6,29.7);for(const x of[21,22.6,24])tube([x,1,27.6],[x,1.28,27.6],.18,M.steel,1.5);table(20.4,19.4,0,1,0,{w:1.8});
// art room
for(const[x,z]of[[29.6,21.4],[33,23.2],[29.4,26.2]])table(x,z,0,z>25?-1:1,0,{w:2.2,d:.6,m:M.parquet,sheet:x===33});shelf(27.2,30.6,32.8,31.2,1.9,.8,M.parquet);locker(35.6,19.4,-PI/2,34.7,19.4,0,'in the cupboard');for(const[x,z]of[[33.8,27.4],[31.8,29]]){strut([x-.3,0,z],[x,1.7,z],.04,.04,M.parquet,1);strut([x+.3,0,z],[x,1.7,z],.04,.04,M.parquet,1);strut([x,0,z+.4],[x,1.7,z],.04,.04,M.parquet,1);slab([x,1.15,z-.05],[.7,.8,.03],[0,.12,0],M.plaster,1.6)}
// office, back stairs, boiler cupboard
table(39,20.6,0,-1,0,{w:1.9,m:M.parquet});cabinet(46.4,20.6,47.7,21.7,1.5,M.steel,1);locker(36.5,20.8,PI/2,37.4,20.8,0,'in the cupboard');seats(41.6,18.6,0,3,1);stack(37.2,30.8,1.3,1.2,1.3);cabinet(40.6,31,42,31.6,2,M.steel,.9);cyl(46.4,29.6,.8,.1,2.6,M.hull,1.2);cyl(46.4,27.4,.6,.1,2.2,M.panel,.8);W('z',25.4,44.6,48,[[45.2,46.3]]);locker(47.35,23.4,-PI/2,46.45,23.4);door('x',44.6,99,'wood','x');doors.pop();
{const i=boxes.findIndex(b=>b.a[0]===44.5&&b.a[2]===22);if(i>=0)boxes.splice(i,1);W('x',44.6,22,32,[[22.8,23.9]]);door('x',44.6,23.35,'rust','boiler cupboard',0)}
// ---------- stairs ----------
stairs('x',30.6,-1,14.35,15.65,18);rail('z',15.68,25.2,30,Y);rail('z',14.32,25.2,30,Y);rail('x',30.03,14.3,15.7,Y);
stairs('z',30.8,-1,42.45,43.75,18);rail('x',42.42,25.4,30.6,Y);rail('x',43.78,25.4,30.6,Y);rail('z',30.63,42.4,43.8,Y);
// ---------- upstairs ----------
V('z',13.2,20.4,48,[[22.4,23.5],[30.4,31.5],[40,41.1]]);V('z',18,18,48,[[20,21.1],[28.4,31.4],[38.45,39.55]]);V('x',20.4,0,13.2,[[10.6,11.7]]);V('x',27.8,0,13.2,[[6.1,7.35,0,1.3]]);V('x',36.4,0,13.2,[[4,5.1]]);V('x',18,19,32,[[24.45,25.55]]);V('x',36.4,18,32,[[23.4,24.65,0,1.3]]);V('z',24,36.4,48,[[43,44.1]]);
boxes.push();door('z',22.95,13.2,'wood','music room',Y);door('z',30.95,13.2,'wood','computer room',Y);door('z',40.55,13.2,'wood','history room',Y);door('z',20.55,18,'wood','library',Y);door('z',39,18,'wood','staff room',Y);door('x',18,25,'wood','reading room',Y);door('x',20.4,11.15,'metal','gym balcony',Y);door('x',36.4,4.55,'wood','history room',Y);
rail('x',18.13,1.4,12.6,Y,1.05);box(18.1,Y,13.1,20.4,Y+3.2,13.3,C);seats(19.7,4.4,1,4,-1,Y,M.parquet,.9);seats(19.7,8,1,4,-1,Y,M.parquet,.9);seats(18.9,6.2,1,4,-1,Y,M.parquet,.9);
duct('x',25.4,30.2,6.72,Y);duct('x',34.4,38.4,24.02,Y);
// music
box(21,Y,.6,22.6,Y+1.25,1.3,M.parquet,{tint:.45});deco(21.05,Y+.72,1.3,22.55,Y+.78,1.55,M.plaster,1.6);for(let i=0;i<14;i++)deco(21.09+i*.104,Y+.78,1.3,21.14+i*.104,Y+.8,1.46,M.roof,.5);table(26.6,2.4,1,-1,Y,{w:1.7,m:M.parquet,sheet:true});locker(27.4,11.6,-PI/2,26.5,11.6,Y,'in the cupboard');for(const[x,z]of[[24,4],[22.6,5.4],[25,8.8]]){tube([x,Y,z],[x,Y+1.05,z],.015,M.steel,1.2);slab([x,Y+1.15,z],[.45,.32,.02],[0,.5,0],M.steel,1)}cyl(22,8.4,.36,Y+.1,Y+.75,M.orange,1);
// computers
for(const z of[2.4,5,8.6]){table(33.4,z,0,1,Y,{w:4,d:.42,m:M.plaster,top:[[-1.4,0,.42,.36,.38,M.steel,1.1],[-.3,0,.42,.36,.38,M.steel,1],[.9,0,.42,.36,.38,M.steel,1.1]]})}locker(28.25,11.4,PI/2,29.15,11.4,Y,'in the cupboard');cabinet(28,.4,29.4,1,1.9,M.steel,1,Y);
// history
board('x',36.5,7.2,11,Y,1);desks(39.6,3,4,5,Y,1.6,1.8,[5,14]);table(38,8.8,1,-1,Y,{w:1.7,m:M.parquet,sheet:true});locker(47.35,2,-PI/2,46.45,2,Y,'in the cupboard');shelf(44,12.6,47.6,13,1.9,.8,M.parquet,Y);
// library: tall shelves, close together
for(const[x,z0,z1]of[[19.4,20.2,24.6],[21.4,19.6,24.2],[23.4,20.2,25],[25.4,19.4,23.8],[21.4,26.4,30.6],[23.4,26.8,31.2],[25.4,26,30]])shelf(x-.22,z0,x+.22,z1,2.25,.95,M.parquet,Y);
table(29,27.4,0,-1,Y,{w:2.4,d:.6,m:M.parquet});table(32.8,25,0,1,Y,{w:2.4,d:.6,m:M.parquet,sheet:true});table(33,29,0,-1,Y,{w:2.4,d:.6,m:M.parquet});counter(32.6,19.6,33.2,22.4,1.05,M.parquet,.7,Y);counter(33.2,21.8,36.2,22.4,1.05,M.parquet,.7,Y);spot('desk',32.9,21,34.2,20.8,PI/2,'behind the library desk',{y:Y});locker(18.45,30.6,PI/2,19.35,30.6,Y,'in the cupboard');
// reading room, above the dining hall
for(const[a,b,c]of[[2,21,24.6],[4.4,20.4,24]])shelf(a-.22,b,a+.22,c,2.2,.85,M.parquet,Y);shelf(6,19.3,12,19.7,2.2,.9,M.parquet,Y);table(8.6,23.4,0,1,Y,{w:2.4,d:.6,m:M.parquet});table(13.4,26.4,0,-1,Y,{w:2.4,d:.6,m:M.parquet,sheet:true});table(4.6,29,0,-1,Y,{w:2.4,d:.6,m:M.parquet});locker(.65,28,PI/2,1.55,28,Y,'in the cupboard');box(14.6,Y,21,16.6,Y+.8,21.8,M.cloth,{tint:.8});box(14.6,Y,30,16.6,Y+.8,30.8,M.cloth,{tint:.8});
// staff room and store
table(44.6,21,0,1,Y,{w:2.2,m:M.parquet,sheet:true});locker(47.35,19.4,-PI/2,46.45,19.4,Y);counter(37,18.4,40-1.6,18.4+.6,.95,M.parquet,.8,Y);boxes.length-=2;box(40.6,Y,22.8,42.6,Y+.8,23.6,M.cloth,{tint:.7});locker(36.85,29.6,PI/2,37.75,29.6,Y);locker(36.85,30.24,PI/2,37.75,30.24,Y);shelf(45.5,25.6,45.9,31,2,.7,M.steel,Y);stack(39.6,30.6,1.4,1.2,1.2,Y);table(39.8,26,0,1,Y,{w:1.8});
// ---------- things to push, kick and step on ----------
for(const[x,z]of[[15.6,5.4],[33.4,16.6],[10.6,23.8],[28.4,29],[45.6,10.8]])mover('crate',x,z);for(const[x,z]of[[20,16.6],[38.2,15.7],[24.6,25.6],[7.4,11.4]])mover('cart',x,z);for(const[x,z]of[[37.4,24.4],[46.8,24.6]])mover('barrel',x,z);mover('crate',26.4,9.6,Y);mover('cart',37.6,15.8,Y);mover('cart',30.2,20.6,Y);mover('crate',12.4,29.8,Y);
patch('water',37.4,15,41,17,0);patch('water',19,24.4,22,26.4);patch('glass',38.6,.4,41,1.6);patch('glass',28.4,.4,30.8,1.4);patch('glass',19.6,.4,21.8,1.6);patch('glass',1.4,25.4,3.6,26.6);patch('carpet',18.4,18.4,36.2,31.6,Y);patch('carpet',.4,19.4,17.6,31.6,Y);patch('water',31.2,14.8,35.6,17,Y);patch('glass',41.6,.4,44,1.6,Y);patch('glass',33.6,.4,35.6,1.4,Y);
export const surfaceAt=surfaces(patches);
for(const[x,z]of[[8.6,5.4],[13.4,9.6],[30.4,16.4],[43.6,16.4],[23,12.6],[34.4,9],[9.2,26.8],[33.4,20.6],[22.6,21],[38.6,28.4]])prop('can',x,z);for(const[x,z]of[[26,16],[5.6,16.8],[45.4,7],[11.4,28.4],[40.4,19.8]])prop('bottle',x,z);for(const[x,z]of[[12,12.6],[31.6,12],[35,24.4]])prop('box',x,z);for(const[x,z]of[[24.4,12.4],[29.2,11],[6.4,29.6],[2.4,28.6],[15.2,28.6],[30.8,24.6],[8.4,21.4]])prop('chair',x,z);
chain(16.4,16.2,3.2);chain(40.9,23.4,3.2);chain(37.6,10-.2,99);chains.pop();
// ---------- light ----------
for(const[x,z]of[[4.6,5],[13.4,5],[4.6,14],[13.4,14]])lamp(x,8.2,z,.85,'room');for(const x of[20.4,26.6,33,39.4,45.6])lamp(x,3.25,16,.36,'room');
for(const[x,z]of[[21.6,4],[21.6,10],[31,4],[31,10.4],[41.4,4.6],[41.4,10.6],[4,22],[9.4,22],[15.4,22],[4.6,28.6],[13,28.6],[22.4,20.4],[22.4,25.4],[31.4,21],[31.4,27.6],[40,20],[40,27],[46.4,23.8],[46.4,28.4]])lamp(x,3.25,z,.27,'room');
for(const[x,z]of[[19.4,6],[24,4],[24,10],[32,3.6],[32,9.8],[42,4],[42,10],[22,16.6],[34,16],[41,16],[46,16],[22.4,22],[22.4,28.6],[31,22],[31,28.6],[5,23],[13,23],[5,29],[13,29],[41.6,21],[40.4,28]])lamp(x,Y+3.1,z,.27,'room');
for(const[x,y,z]of[[17.6,5.4,16],[.5,4,9.4],[18.4,2.9,16],[47.5,2.9,16],[27,2.9,30.6],[17.5,2.9,30.4],[43.1,3-.1,24.6],[18.5,Y+2.8,15.6],[47.5,Y+2.8,16.6],[27.4,Y+2.8,31.2],[1,Y+2.8,26.4]])lamp(x,y,z,.6,'red');
export const look={tone:[1,.70,.40],room:[.98,.94,.78],view:true,fog:.009,up:3.6};
export const bake={sky:1,sun:5.4,skyk:.95,rr:110};
export const beat={first:20,gap:24,rnd:22,list:['bell','bell','bell','outage','crash']};
export const placeAt=namer([[0,0,18.2,19,'the gym'],[18,0,20.4,13.2,'the gym balcony',3],[20.4,0,27.8,13.2,'the music room',3],[27.8,0,36.4,13.2,'the computer room',3],[36.4,0,48,13.2,'the history room',3],[18,13.2,48,18,'the upstairs corridor',3],[18,18,36.4,32,'the library',3],[0,19,18,32,'the reading room',3],[36.4,18,48,32,'the staff room',3],[18,0,25.6,14,'classroom one'],[25.6,0,36.8,14,'classroom two'],[36.8,0,48,14,'the science room'],[18,14,33,18,'the corridor by the gym'],[33,14,48,18,'the corridor, east end'],[0,19,12.6,25,'the dining hall'],[12.6,19,18,25,'the changing room'],[0,25,18,32,'the dining hall'],[18,18,26.8,32,'the kitchen'],[26.8,18,36,32,'the art room']],'the back stairs');
export const START={hunt:[46.8,16.2,-PI/2],hide:[[19.4,15.2],[14.6,13.2],[26.4,16.4],[9.4,7.4],[32.4,15.6],[21.4,16.8],[12,16.6]]};
