// The Hospital: long corridors, wards with curtains, an operating wing, and a basement with almost no light.
// The power fails one wing at a time. y 0 is the basement, y 3.6 the ground floor.
import{kit,surfaces,namer,MAT}from'./kit.js';
export{MAT};
export const SIZE={x:44,y:8,z:30},UP=3.6,low=true,twist='wing';
const K=kit(77),{M,box,deco,P,wall,door,spot,patch,lamp,prop,mover,chain,stack,rail,deck,stairs,ladder,locker,table,bin,shelf,pick,rnd,plate,pane,strut,tube,slab,ghost,cyl,drum,counter,cabinet,seats,bed,curtain,fill,duct}=K;
export const{boxes,beams,movers,ladders,doors,spots,props,patches,lamps,chains,rots}=K;
const PI=Math.PI,Y=UP;
const T=M.tile,C=M.plaster,W=(axis,at,a,b,gaps=[],m=C,t=1)=>wall(axis,at,a,b,3.2,gaps,m,Y,t),B=(axis,at,a,b,gaps=[],m=M.brick,t=.8)=>wall(axis,at,a,b,3.35,gaps,m,0,t);
// ---------- earth round the basement, then floors and roof ----------
fill(0,0,8,30,0,3.35);fill(36,0,44,30,0,3.35);fill(8,0,20.4,3,0,3.35);fill(23.6,0,36,3,0,3.35);fill(8,27,36,30,0,3.35);fill(20.4,0,23.6,.3,0,3.35);
box(8,-.3,0,36,0,30,M.concrete,{solid:false,tint:.6});
plate(0,0,44,30,3.35,Y,M.lino,[[10,17,14.8,18.4],[29.3,11.6,34.1,13],[21,.4,23,2.2]]);
{const n=boxes.length;plate(0,0,44,30,Y+3.2,Y+3.4,M.plaster,[]);for(const b of boxes.slice(n))b.solid=b.walk=b.slab=false,b.tint=.7}
// outside walls with windows, some boarded up
const win=(axis,at,len,list)=>{let c=0;const X=(a,b,y0,y1)=>axis==='x'?box(at-.12,y0,a,at+.12,y1,b,C,{tint:.9,climb:false}):box(a,y0,at-.12,b,y1,at+.12,C,{tint:.9,climb:false});for(const p of list){X(c,p,Y,Y+3.2);X(p,p+1.7,Y,Y+.95);X(p,p+1.7,Y+2.55,Y+3.2);pane(axis,at,p,p+1.7,Y+.95,Y+2.55,.85);if(rnd()<.28)for(let i=0;i<3;i++){const y=Y+1.05+i*.5,s=axis==='x'?[.05,.24,2]:[2,.24,.05];slab(axis==='x'?[at+(at<9?.16:-.16),y+.1,p+.85]:[p+.85,y+.1,at+(at<9?.16:-.16)],s,axis==='x'?[0,0,pick(-.1,.1)]:[0,pick(-.1,.1),0],M.parquet,.7)}c=p+1.7}X(c,len,Y,Y+3.2)};
win('z',.12,44,[1.6,4.6,7.6,10.6,13.6,16.8,25.2,28.4,34.6,38,41.2]);win('z',29.88,44,[1.4,6.2,11.4,16.4,25.4,28.6,31.8,35,38.4,41.4]);win('x',.12,30,[2.4,6.4,10,14.2,18.6,23,26.6]);win('x',43.88,30,[2.2,5.6,9,14.2,18,21.6,25.6]);
for(const[x0,z0,x1,z1]of[[0,0,44,.12],[0,29.88,44,30],[0,0,.12,30],[43.88,0,44,30]])box(x0,0,z0,x1,.01,z1,C,{solid:false,block:false});

// ---------- ground floor ----------
// corridors: one the length of the building, one across it
W('z',13.5,0,20.5,[[3.4,5.2],[14.95,16.05]]);W('z',13.5,23.5,44,[[24.45,25.55],[27.95,29.05],[38,39.8]]);W('z',16.5,0,20.5,[[2.45,3.55],[7.2,8.3],[14.95,16.05],[18.2,19.3]]);W('z',16.5,23.5,44,[[25,29],[33,34.1],[38.45,39.55]]);
W('x',20.5,0,13.5,[[5.45,6.55],[10.4,11.5]]);W('x',23.5,0,13.5,[[5.95,7.05],[11.75,12.85]]);W('x',20.5,16.5,30,[[21.45,22.55],[26.45,27.55]]);W('x',23.5,16.5,30,[[19.4,22.6]]);
door('z',15.5,13.5,'wood','north ward',Y);door('z',25,13.5,'metal','scrub room',Y);door('z',28.5,13.5,'metal','stairs',Y);door('z',3,16.5,'wood','private room',Y);door('z',15.5,16.5,'metal','stairs',Y);door('z',39,16.5,'wood','dispensary',Y);door('x',20.5,6,'wood','north ward',Y);door('x',23.5,6.5,'metal','operating theatre',Y);door('x',20.5,22,'wood','private rooms',Y);
// a strip of tile and a handrail along the walls
for(const z of[13.62,16.38]){for(const[a,b]of[[5.4,14.7],[16.3,20.3],[29.3,37.8],[40,43.7]])deco(a,Y+.86,z-.03,b,Y+.96,z+.03,M.parquet,.8)}
for(const[x,z,ew]of[[6.6,16.05,1],[17.6,13.95,1],[31,16.05,1],[36.4,13.95,1]]){box(x-1,Y+.5,z-.32,x+1,Y+.78,z+.32,M.cloth,{tint:1.3,block:false});for(const a of[-.85,.85])for(const b of[-.25,.25])deco(x+a-.02,Y,z+b-.02,x+a+.02,Y+.5,z+b+.02,M.steel,1);deco(x-1,Y+.78,z-.33,x+1,Y+1.0,z-.3,M.steel,1.2);deco(x-.95,Y+.76,z-.26,x-.55,Y+.88,z+.26,M.plaster,1.6)}      // abandoned trolleys
// the north ward: two rows of beds, curtains between them
for(const x of[2.2,5.4,8.6,11.8,15]){bed(x,1.55,1,x>9?1:-1,Y);}
for(const x of[3.6,6.9,10.2,13.4])curtain('x',x,.3,2.9,Y,2.2,pick(1.9,2.5));curtain('z',3.1,.6,3.3,Y,2.2,2.3);curtain('z',3.1,7.2,9,Y,2.2,2.2);curtain('z',3.1,13.7,16.2,Y,2.2,2.4);
for(const x of[2.2,7.2,10.4]){bed(x,11.9,1,x>9?-1:1,Y)}for(const x of[3.9,8.8,12])curtain('x',x,10.7,13.3,Y,2.2,pick(1.9,2.5));curtain('z',10.5,.9,3.5,Y,2.2,2.3);curtain('z',10.5,9,11.6,Y,2.2,2.1);
for(const[x,z]of[[3.2,.6],[6.6,.6],[9.7,.6],[13,.6],[16.2,.6],[1.1,13],[6,13]])box(x-.24,Y,z-.24,x+.24,Y+.75,z+.24,M.steel,{tint:1.2,block:false});
counter(8.4,6.2,12.6,6.9,1.05,M.parquet,.7,Y);counter(8.4,6.9,9.1,8.4,1.05,M.parquet,.7,Y);spot('desk',10.8,6.55,10.8,7.7,0,'behind the nurses’ desk',{y:Y});
W('x',17.2,0,4.4,[[2.6,3.7]],T,1);W('z',4.4,17.2,20.5,[],T,1);locker(19.9,1.2,-PI/2,19,1.2,Y,'in the linen cupboard');locker(19.9,1.82,-PI/2,19,1.82,Y,'in the linen cupboard');shelf(17.5,.3,18.8,.7,1.9,.5,M.steel,Y);
locker(.65,8,PI/2,1.55,8,Y);locker(.65,8.62,PI/2,1.55,8.62,Y);table(17.6,9.6,0,-1,Y,{w:1.8,m:M.parquet,sheet:true});seats(17.4,12.9,0,4,-1,Y);
// the operating wing
W('z',11.2,23.5,35,[[24.45,25.55]],T);W('x',26.8,11.2,13.5,[],T);W('x',35,0,13.5,[[7.95,9.05]],T);
for(const z of[.13,11.09])deco(23.6,Y,z-(z>5?.02:0),34.9,Y+3.2,z+.02,T,1);deco(34.88,Y,.2,34.9,Y+3.2,7.9,T,1);deco(23.6,Y,.2,23.62,Y+3.2,5.9,T,1);
box(28.2,Y+.75,5,30.2,Y+.98,5.75,M.steel,{hide:true,block:false});deco(28.2,Y+.8,5.05,30.2,Y+.98,5.7,M.cloth,1.2);tube([29.2,Y,5.4],[29.2,Y+.8,5.4],.16,M.steel,1);box(28.7,Y,5.1,29.7,Y+.1,5.7,M.steel,{block:false});spot('table',29.2,5.4,29.2,6.5,0,'under the operating table',{y:Y});
tube([29.2,Y+3.2,5.4],[29.2,Y+2.5,5.4],.05,M.steel,1);for(const[a,b]of[[0,0],[.34,0],[-.17,.3],[-.17,-.3]])tube([29.2+a,Y+2.42,5.4+b],[29.2+a,Y+2.52,5.4+b],.16,M.panel,1);
for(const[x,z]of[[26.9,4.2],[31.4,6.6],[31.8,3.4]]){box(x-.35,Y+.0,z-.25,x+.35,Y+.9,z+.25,M.steel,{hide:true,block:false});for(const y of[.2,.55,.88])deco(x-.35,Y+y,z-.25,x+.35,Y+y+.03,z+.25,M.steel,1.4);for(const a of[-.33,.33])for(const b of[-.23,.23])deco(x+a-.015,Y,z+b-.015,x+a+.015,Y+.9,z+b+.015,M.steel,1.2);deco(x-.2,Y+.91,z-.1,x+.1,Y+.98,z+.1,M.teal,1.2)}
cabinet(32.6,.3,34.7,.8,1.9,M.panel,.9,Y);counter(24,.3,27.6,.9,.95,M.steel,1.1,Y);locker(34.55,2.2,-PI/2,33.65,2.2,Y);locker(24.05,9.6,PI/2,24.95,9.6,Y);curtain('x',32.2,7.2,10.9,Y,2.2,2.3);table(33.4,10.2,0,-1,Y,{w:1.7,sheet:true});counter(26.6,10.6,31.6,11.05,.95,M.steel,1.1,Y);
// x-ray and plaster room
bed(41.6,4.2,1,-1,Y);tube([43.2,Y,4.2],[43.2,Y+2.4,4.2],.1,M.steel,1);strut([43.2,Y+2.3,4.2],[41.6,Y+2.3,4.2],.2,.14,M.panel,1);box(41.3,Y+1.8,3.9,41.9,Y+2.25,4.5,M.panel,{solid:false,block:false});box(36.2,Y,2.6,36.35,Y+2.1,5.4,M.steel,{climb:false});table(37.4,.95,0,1,Y,{w:2,m:M.steel,sheet:true});locker(43.3,8.6,-PI/2,42.4,8.6,Y);locker(43.3,9.22,-PI/2,42.4,9.22,Y);curtain('z',7.4,36.6,40.4,Y,2.2,2.2);
bed(36.4,11.8,1,1,Y);box(41.4,Y,12.4,43.4,Y+.9,13.2,M.steel,{tint:1.1});for(let i=0;i<4;i++)deco(38+i*1.1,Y+1.5,.26,38.8+i*1.1,Y+2.3,.28,M.roof,i%2?6:3);
// private rooms
W('z',21.2,0,20.5,[[2,3.1],[6.4,7.5],[11.6,12.7],[17.2,18.3]]);W('z',23,0,20.5,[[3,4.1],[8.2,9.3],[13.4,14.5],[18.2,19.3]]);W('x',5.4,23,30);W('x',10.6,23,30,[[28,29.1]]);W('x',15.8,23,30);W('x',5.4,16.5,21.2);W('x',9,16.5,21.2);W('x',16.9,16.5,21.2);
door('z',3.55,23,'wood','private room',Y);door('z',8.75,23,'wood','private room',Y);door('z',13.95,23,'wood','private room',Y);door('z',18.75,23,'wood','private room',Y);
for(const[x,s]of[[1.1,1],[6.5,1],[14.8,-1],[16.9,1]])bed(x,27.6,1,s,Y);for(const x of[4.9,10.1,11.1,19.9]){const l=x===11.1;locker(x,l?25:24.6,l?PI/2:-PI/2,x+(l?.9:-.9),l?25:24.6,Y,'in the wardrobe')}table(3.6,29.2,0,-1,Y,{w:1.4,d:.36,m:M.parquet});table(18.8,29.2,0,-1,Y,{w:1.4,d:.36,m:M.parquet});
for(const[x,z]of[[1.7,18.4],[3.4,20.2]]){}bed(1.2,18.8,1,1,Y);locker(4.9,17.6,-PI/2,4,17.6,Y,'in the wardrobe');shelf(5.7,20.5,6.2,21,1.8,.4,M.steel,Y);for(const x of[6.2,7.2,8.2])box(x-.2,Y,18.2,x+.2,Y+.42,18.75,T,{tint:1.1,block:false});locker(8.7,19.8,-PI/2,7.8,19.8,Y);
table(18.6,18.6,1,-1,Y,{w:1.8,m:M.parquet});
// waiting hall and dispensary
for(const[z,f]of[[24.2,1],[25.1,-1],[27.6,1]])for(const x of[27.6,31.6])seats(x,z,0,5,f,Y,M.teal,1.1);counter(30.6,18.4,35.4,19.1,1.08,M.parquet,.75,Y);counter(30.6,19.1,31.3,20.4,1.08,M.parquet,.75,Y);spot('desk',33.4,18.75,33.4,17.6,PI,'behind the front desk',{y:Y});
W('x',36.6,16.5,30,[[22.45,23.55],[26,28,1,2.2]]);door('x',36.6,23,'wood','dispensary',Y);for(const z of[19,21])shelf(38.4,z-.28,42.4,z+.28,1.9,.7,M.steel,Y);shelf(37.2,29.2,42.6,29.7,1.9,.6,M.steel,Y);counter(37.2,26,37.8,28.2,1,M.parquet,.7,Y);table(42.9,24.4,1,-1,Y,{w:1.8,sheet:true});locker(43.3,27.2,-PI/2,42.4,27.2,Y);
cabinet(24,28.9,25,29.7,1.95,M.orange,1,Y);cabinet(25.1,28.9,26.1,29.7,1.95,M.teal,1.3,Y);for(const x of[24.1,25.2])deco(x,Y+.7,28.88,x+.55,Y+1.7,28.9,M.roof,2);table(24.6,26.4,1,1,Y,{w:1.6,m:M.parquet});
curtain('z',22.4,32.6,36.4,Y,2.2,2.3);bed(34.4,21.2,0,1,Y);locker(23.95,17.3,PI/2,24.85,17.3,Y);
// the lift: doors jammed open, no lift, a ladder down the shaft
wall('x',20.96,.3,2.3,3.2,[],M.steel,Y,.7);wall('x',23.04,.3,2.3,3.2,[],M.steel,Y,.7);box(20.9,Y+2.15,2.2,23.1,Y+3.2,2.36,M.steel);for(const s of[20.96,22.5])deco(s,Y,2.2,s+.54,Y+2.15,2.3,M.steel,1.1);rail('z',2.25,22.5,23.04,Y);ladder(22,.95,PI,0,Y,22,3);
box(20.4,0,.3,20.9,3.35,3,M.concrete,{climb:false});box(23.1,0,.3,23.6,3.35,3,M.concrete,{climb:false});

// ---------- stairs ----------
stairs('x',9.4,1,17,18.4,18);rail('z',18.43,10,14.8,Y);W('z',18.9,9,16.9,[],M.brick,.8);rail('x',9.97,17,18.4,Y);
stairs('x',34.7,-1,11.6,13,18);rail('z',11.57,29.3,34.1,Y);rail('x',34.13,11.6,13,Y);
// ---------- basement ----------
for(const[x0,z0,x1,z1]of[[8,3,20.9,3.1],[23.1,3,36,3.1],[8,26.9,36,27]])box(x0,0,z0,x1,3.35,z1,M.brick,{tint:.7,climb:false});for(const x of[8,35.9])box(x,0,3,x+.1,3.35,27,M.brick,{tint:.7,climb:false});
B('z',13.5,8,36,[[12,13.1],[21,22.9],[30,31.1],[34.75,35.85]]);B('z',16.5,8,36,[[8.15,9.35],[18,19.1],[21,22.9],[28.4,29.5]]);B('x',20.6,3,13.5,[[6.4,7.5]]);B('x',23.4,3,13.5,[[4.95,6.05]]);B('x',20.6,16.5,27,[[24.4,25.5]]);B('x',23.4,16.5,27,[[22.45,23.55]]);B('z',11.5,28.2,36,[[33.2,34.3]]);B('z',18.7,8,17.2);
door('z',12.55,13.5,'rust','boiler room');door('z',30.55,13.5,'metal','morgue');door('z',18.55,16.5,'metal','laundry');door('z',28.95,16.5,'rust','records');door('x',23.4,5.5,'metal','morgue');door('x',23.4,23,'rust','records');
// boiler room
drum('x',10,14.6,6.2,1.3,1.0,M.hull,1.3);for(const x of[10.4,14.2])box(x-.2,0,5.3,x+.2,.6,7.1,M.brick,{climb:false});for(const x of[10,14.6])tube([x-.05,1.3,6.2],[x+.05,1.3,6.2],1.06,M.steel,1);tube([12.2,2.2,6.2],[12.2,3.35,6.2],.2,M.panel,.8);
for(const[y,z,m]of[[2.9,14,M.orange],[3.05,14.4,M.steel],[2.75,16.1,M.teal]])tube([8.2,y,z],[35.8,y,z],.09,m,1);cyl(18.6,4.8,.8,.1,2.4,M.panel,.8);cyl(18.6,7.2,.8,.1,2.4,M.panel,.7);duct('x',14.8,20.4,11.6,0);box(20.3,0,10.9,20.52,.01,12.3,M.steel,{solid:false,block:false});
stack(9.4,11.4,1.3,1.4,1.6);locker(8.55,8.9,PI/2,9.45,8.9);table(12.6,10,0,-1,0,{w:1.9});bin(16.4,3.9,16.4,5.1);
// morgue: tiled, one wall of drawers
for(const[x0,z0,x1,z1]of[[23.5,3.1,35.9,3.14],[23.5,3.1,23.54,4.9],[35.86,3.1,35.9,11.4]])deco(x0,0,z0,x1,3.35,z1,T,.9);box(27,0,3.12,33.6,2.35,3.9,M.steel,{climb:false,tint:1.1});for(let i=0;i<6;i++)for(let j=0;j<3;j++){deco(27.08+i*1.09,.1+j*.75,3.9,28.0+i*1.09,.78+j*.75,3.93,M.panel,j===1&&i===4?.4:.95);deco(27.42+i*1.09,.44+j*.75,3.93,27.66+i*1.09,.48+j*.75,3.97,M.roof,3)}
for(const x of[26.4,30.4]){box(x-1,.72,7,x+1,.84,7.8,M.steel,{hide:true,block:false});deco(x-1,.76,7,x+1,.84,7.8,M.steel,1.5);tube([x,0,7.4],[x,.76,7.4],.12,M.steel,1.1);curtain('z',7.0,x-1,x+1,-.23,.98,1.6);spot('table',x,7.4,x,8.5,0,'under the slab',{})}
locker(35.45,5.6,-PI/2,34.55,5.6);locker(35.45,6.22,-PI/2,34.55,6.22);cabinet(24,9.6,24.6,11.4,1.8,M.steel,1);table(33.4,9.6,0,-1,0,{w:1.8,sheet:true});patch('water',28.4,8.8,31.6,10.8);
// laundry
for(const x of[10,11.4,12.8,14.2]){box(x-.6,0,25.6,x+.6,1.2,26.8,M.panel,{tint:.9});tube([x,.62,25.54],[x,.62,25.62],.36,M.steel,1);tube([x,.62,25.52],[x,.62,25.55],.27,M.roof,1.5)}
table(11.4,22,0,1,0,{w:2.2,d:.5,sheet:true});table(14.8,22,0,-1,0,{w:2.2,d:.5,sheet:true});bin(18.8,20.2,18.8,21.4);locker(8.55,20,PI/2,9.45,20);for(const x of[17.6,18.9]){box(x-.5,0,25.8,x+.5,.85,26.6,M.cloth,{tint:1.2})}
// records: shelves nearly to the ceiling
for(const x of[25.2,27,28.8,30.6,32.4])shelf(x-.24,18.4,x+.24,24.2,2.4,.9);locker(35.45,18.2,-PI/2,34.55,18.2);table(33.8,26,0,-1,0,{w:1.9,m:M.parquet});stack(25,26,1.3,1.1,1.4);locker(35.45,23.6,-PI/2,34.55,23.6);
stack(22,12.4,1.4,1.2,1.1);cabinet(21.1,25.8,22.9,26.8,1.5,M.steel,.8);

// ---------- things to push and kick ----------
for(const[x,z]of[[10.2,14.6],[26.4,14.4],[33.4,15.6],[21.6,10.2]])mover('cart',x,z,Y);for(const[x,z]of[[13.4,15.6],[30.4,21.8],[40.4,14.4]])mover('cart',x,z,Y);for(const[x,z]of[[16.8,8.2],[19.4,23.4],[17.6,14.6],[28,15.4]])mover(x>20?'cart':'barrel',x,z);mover('crate',10.6,15.6);mover('crate',26,13.0-.2);mover('crate',30.6,5.4+.0);
for(const[x,z]of[[13.4,8.6]])mover('crate',x,z,Y);movers.splice(movers.findIndex(m=>m.x===30.6),1);movers.forEach((m,i)=>m.id=i);
patch('water',5.6,14,8.8,15.6,Y);patch('glass',9.4,.4,11.4,1.0,Y);patch('glass',26.4,13.8,29,15,Y);patch('glass',34.8,16.8,36.4,18.2,Y);patch('glass',1,3.4,2.8,5,Y);patch('water',21,17.6,23,20,Y);patch('carpet',23.8,20.6,30.2,29.6,Y);patch('glass',38.6,22.4,41,23.6,Y);patch('water',16.4,13.9,20.2,15.8);patch('water',24.4,17,27,18);patch('metal',9.4,8.3,16.4,9.2);patch('glass',33.6,27.9,36,29.4,Y);
export const surfaceAt=surfaces(patches);
for(const[x,z]of[[11,12.6],[16.4,15],[25.6,15.2],[33,14.6],[21.4,18.6],[13.6,20.4],[26.4,10.2],[34.6,20.8],[17,19.8]])prop('can',x,z);for(const[x,z]of[[15.4,8.4],[28.6,14.4],[24.6,8.6],[22.2,22]])prop('bottle',x,z);for(const[x,z]of[[17.8,9.8],[31.4,25.4],[16.2,24]])prop('box',x,z);for(const[x,z]of[[10.4,8.2],[25,24.6]])prop('chair',x,z);
chain(18.8,9.6,3.2);chain(22,14.9,3.2);chain(31.6,14.9,3.2);
// ---------- light ----------
for(const x of[3,8.4,13.6,18.6,25.6,31,36.4,41.4])lamp(x,Y+3.1,15,.34,'room');for(const z of[4,9.6,19.4,24.6])lamp(22,Y+3.1,z,.36,'room');
for(const[x,z]of[[4,3],[11,3],[4,8],[11,9.6],[16.4,7],[18.8,2],[27,3.4],[32,8.6],[29.2,5.4],[25,12.4],[39,3],[39.6,10],[3.4,26.4],[8,26.4],[13.2,26.4],[18,26.4],[2.8,19],[7,19],[15.6,17.6],[12,22.1],[18.6,18.8],[27,18.6],[33,21],[27.6,26.4],[33.4,27],[40,20],[40,26]])lamp(x,Y+3.1,z,.21,'room');lamp(30.6,Y+3.1,12.3,.25,'room');
for(const[x,z]of[[9.4,14.9],[33,14.9],[12.6,7.8],[30,8.4]])lamp(x,3.1,z,.16,'room');
for(const[x,y,z]of[[.4,Y+2.7,15],[43.6,Y+2.7,15],[22,Y+2.7,29.6],[22,Y+2.7,13.2],[22,2.9,15],[8.3,2.7,15.4],[35.6,2.7,14.2],[22,2.9,26.6],[14,2.9,18.9],[29.4,2.9,26.6],[16,2.9,3.4]])lamp(x,y,z,.55,'red');
export const look={tone:[.50,.63,.74],room:[.80,1,.93],sky:1,storm:3.2,thunder:.45,fog:.011,up:3.6};
export const bake={sky:1,sun:.9,skyk:.75,rr:90};
export const zones=[{x0:0,z0:0,x1:20.5,z1:15,name:'the north ward'},{x0:23.5,z0:0,x1:44,z1:15,name:'the operating wing'},{x0:0,z0:15,x1:20.5,z1:30,name:'the private rooms'},{x0:23.5,z0:15,x1:44,z1:30,name:'the waiting hall'}];
export const beat={first:22,gap:32,rnd:14,list:['wing','wing','wing','wing','crash']};
export const placeAt=namer([[8,3,20.6,13.5,'the boiler room',-1,2],[23.4,3,36,13.5,'the morgue',-1,2],[8,16.5,20.6,27,'the laundry',-1,2],[23.4,16.5,36,27,'the records room',-1,2],[0,0,44,30,'the basement corridor',-1,2],[0,13.5,20.5,16.5,'the long corridor, west'],[23.5,13.5,44,16.5,'the long corridor, east'],[20.5,0,23.5,30,'the cross corridor'],[0,0,20.5,13.5,'the north ward'],[23.5,0,35,13.5,'the operating theatre'],[35,0,44,13.5,'the X-ray room'],[0,16.5,20.5,30,'the private rooms'],[23.5,16.5,36.6,30,'the waiting hall']],'the dispensary');
export const START={hunt:[42.6,15,-PI/2,Y],hide:[[13,14.6,Y],[21.4,12,Y],[22.4,18,Y],[9.4,4.4,Y],[24.6,18.6,Y],[19.2,15.4,Y],[14,10,Y]]};
