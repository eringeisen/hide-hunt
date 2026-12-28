// The Ship: a freighter adrift in a storm. Engine room and cargo hold at the bottom, cabins above, containers on deck.
// She rolls. Anything heavy that isn't tied down slides, and it doesn't care who is in the way.
// y 0 hold, 3.6 cabins, 7.2 open deck, 10.8 bridge.
import{kit,surfaces,namer,MAT}from'./kit.js';
export{MAT};
export const SIZE={x:60,y:15,z:22},UP=3.6,low=true,twist='tilt';
const K=kit(131),{M,box,deco,P,wall,door,spot,patch,lamp,prop,mover,chain,stack,rail,deck,stairs,ladder,locker,table,bin,shelf,pick,rnd,plate,pane,strut,tube,slab,ghost,cyl,drum,counter,cabinet,seats,bed,curtain,fill,duct,culvert}=K;
export const{boxes,beams,movers,ladders,doors,spots,props,patches,lamps,chains,rots}=K;
const PI=Math.PI,B=3.6,D=7.2,T=10.8,S=M.panel,H=M.hull;
const W=(axis,at,a,b,gaps=[],Y=0,m=S,t=.9,h=3.35)=>wall(axis,at,a,b,h,gaps,m,Y,t);
box(0,-.3,0,60,0,22,M.steel,{solid:false,tint:.9});
// ---------- hull: straight sides, then the bow closing in ----------
box(0,0,0,.8,D-.02,22,H,{climb:false});for(const[z0,z1]of[[0,.35],[21.65,22]])box(0,0,z0,46,D-.02,z1,H,{climb:false,tint:1.1});
const inset=x=>x<46?.35:.35+Math.pow((x-46)/12.5,1.7)*10;
for(let x=46;x<59.2;x+=1.1){const i=inset(x+.55),x1=x+1.1;for(const[z0,z1]of[[0,Math.min(11,i)],[Math.max(11,22-i),22]]){ghost(x,0,z0,x1,D-.02,z1,{m:H,climb:false});const e=z0?z0:z1;deco(x,0,z0?e:e-.05,x1,D-.02,z0?e+.05:e,H,1)}if(x>46){const p=inset(x-.55);deco(x-.03,0,p-.05,x+.03,D-.02,i,H,1);deco(x-.03,0,22-i,x+.03,D-.02,22-p+.05,H,1)}
  for(const s of[0,1]){const z=s?22-i:i;box(x,D,z-.06,x1,D+1.05,z+.06,H,{climb:false,tint:1.2});deco(x,D+1.05,z-.12,x1,D+1.12,z+.12,M.steel,1);if(i>.4)ghost(x,D,s?z:0,x1,D+3,s?22:z,{climb:false,block:false})}}
box(59,0,0,60,D+1.1,22,H,{climb:false,solid:true});ghost(58.6,D,0,60,D+3,22,{climb:false,block:false});
for(let x=1.4;x<46;x+=2.9)for(const y of[0,B])for(const z of[.35,21.65])deco(x-.07,y,z-(z>9?.22:0),x+.07,y+3.35,z+(z<9?.22:0),M.steel,.8);              // ribs
const portholes=(z,list,y)=>{for(const x of list)for(let i=0;i<8;i++){const a=i*PI/4,b=a+PI/4,q=z+(z<9?.03:-.03);tube([x+Math.sin(a)*.24,y+1.75+Math.cos(a)*.24,q],[x+Math.sin(b)*.24,y+1.75+Math.cos(b)*.24,q],.035,M.orange,.9)}for(const x of list)tube([x,y+1.75,z-.02],[x,y+1.75,z+.02],.2,M.roof,2)};portholes(.36,[3,7.6,12.4,17,20,24,28,31.6,36,40,44],B);portholes(21.64,[3,7.6,12.4,17,20,24,28,31.6,36,40,44],B);
// ---------- decks ----------
const hatch=[18,7,30,15];
plate(.8,0,58,22,B-.22,B,M.steel,[hatch,[5,8,11,12.4],[4.6,17,9.4,18.4],[44.1,11.15,48.9,12.5]],{tint:.85});
plate(0,0,59,22,D-.25,D,M.steel,[hatch,[7.2,13.2,12,14.6],[36.6,13,41.4,14.4]],{tint:.7});
// ---------- bottom: engine room ----------
W('x',15.5,.35,21.65,[[4.4,5.5],[16.9,18]]);W('x',42,.35,21.65,[[9.2,10.3],[17.4,18.5]]);door('x',15.5,4.95,'metal','engine room');door('x',15.5,17.45,'metal','engine room');door('x',42,9.75,'metal','bow store');door('x',42,17.95,'rust','bow store');
for(const z of[8.9,11.5]){box(5.2,0,z-.75,11.4,.9,z+.75,M.teal,{tint:.9,climb:false});box(5.4,.9,z-.55,11.2,1.9,z+.55,M.steel,{tint:.9,climb:false});for(let i=0;i<6;i++){tube([5.9+i*.98,1.9,z],[5.9+i*.98,2.5,z],.3,M.steel,1.2);tube([5.9+i*.98,2.5,z],[5.9+i*.98,2.62,z],.2,M.orange,1)}tube([5.6,2.3,z+.5],[11.2,2.3,z+.5],.14,M.panel,.9);tube([11.2,2.3,z+.5],[11.2,D-.2,z+.5],.14,M.panel,.9);tube([1,.6,z],[5.2,.6,z],.16,M.steel,1.5);ghost(1,0,z-.2,5.2,.78,z+.2)}
drum('x',2,5,3,1.2,.95,M.panel,.8);box(2.2,0,2.4,2.6,.6,3.6,M.steel);box(4.4,0,2.4,4.8,.6,3.6,M.steel);cyl(8,2.6,.8,.1,2.7,H,1.4);cyl(10.4,2.6,.8,.1,2.7,H,1.3);for(const[y,z,m]of[[3,.8,M.orange],[2.8,.6,M.teal],[3.05,21.3,M.steel]])tube([1,y,z],[42,y,z],.08,m,1.1);
table(12.8,3.2,1,-1,0,{w:2,top:[[-.6,.05,.5,.26,.28,M.orange,.8]]});locker(13.6,21.3,PI,13.6,20.4);locker(12.98,21.3,PI,12.98,20.4);cabinet(1,14,1.8,16.4,1.9,M.steel,1.1);for(let i=0;i<8;i++)tube([1.8,1+(i>>2)*.4,14.3+(i%4)*.55],[1.83,1+(i>>2)*.4,14.3+(i%4)*.55],.11,M.plaster,1.7);spot('pump',9.2,2.6,9.2,4,0,'between the tanks');stack(2,20,1.3,1.4,1.3);
stairs('x',4,1,17,18.4,18);rail('z',16.97,4.6,9.4,B);rail('z',18.43,4.6,9.4,B);rail('x',4.57,17,18.4,B);
// ---------- bottom: the hold ----------
for(const[x,z,w,d,h]of[[17.4,2,2.2,2.2,2.4],[21.4,1.8,2,1.9,1.3],[25,2,2.2,2.2,2.4],[34.6,2,2.2,2.2,2.6],[38.6,1.9,2,2,1.3],[19,20.2,2.2,2,2.4],[24,20.2,2,2,1.3],[31,20.2,2.4,2,2.4],[36,20.3,2,1.9,1.3],[33.6,10,2.2,2.4,2.6],[38,12.6,2.2,2.2,2.4],[36,6,1.6,1.6,1.1]])stack(x,z,w,d,h);
culvert('x',27.4,33.4,2.25,H,1.3);for(const[x,z]of[[16.6,8.6],[16.6,14.6],[31.4,7],[31.4,15.4],[36,9],[36,16]]){box(x-.12,0,z-.12,x+.12,3.38,z+.12,M.steel,{climb:false})}
bin(29,20.6,29,19.4);locker(41.6,3,-PI/2,40.7,3);locker(41.6,3.62,-PI/2,40.7,3.62);table(41.2,13.6,1,-1,0,{w:2,sheet:true});patch('water',19,8,25,13);patch('water',34,16,40,19);patch('water',4,13,8,16);
ladder(18.5,11,-PI/2,0,D,17.2,11);
// ---------- bottom: bow store, chain locker ----------
stairs('x',49.5,-1,11.15,12.5,18);rail('z',11.12,44.1,48.9,B);rail('x',48.93,11.15,12.5,B);
shelf(42.6,1,46.4,1.5,2.2,.6);stack(44,20.6,1.4,1.3,1.2);table(44.6,5.6,0,1,0,{w:1.9});locker(42.45,14.6,PI/2,43.35,14.6);W('x',51.6,2,20,[[8.2,9.3]],0,H,1.2);for(let i=0;i<14;i++){const a=rnd()*6.28,r=pick(.1,.9);tube([54+Math.cos(a)*r,.1+i*.05,11.6+Math.sin(a)*r],[54+Math.cos(a+1)*r,.18+i*.05,11.6+Math.sin(a+1)*r],.09,M.steel,1.3)}ghost(53,0,10.6,55,.8,12.6);
// ---------- cabins, aft: one deck up ----------
rail('z',7.97,5,11,B);rail('z',12.43,5,11,B);rail('x',4.97,8,12.4,B);rail('x',11.03,8,12.4,B);
W('z',6.6,.8,15.5,[[2.4,3.5],[7.2,8.3],[12.2,13.3]],B);W('x',5.5,.35,6.6,[],B);W('x',10.3,.35,6.6,[],B);W('x',15.5,.35,21.65,[[2.9,4],[7,8.1],[13.6,14.7],[19,20.1]],B);
for(const[x,n]of[[2.95,'crew cabin'],[7.75,'crew cabin'],[12.75,'crew cabin']])door('z',x,6.6,'wood',n,B);door('x',15.5,3.45,'metal','crew cabin',B);door('x',15.5,7.55,'metal','engine stairs',B);door('x',15.5,14.15,'metal','engine stairs',B);door('x',15.5,19.55,'metal','galley',B);
const bunk=(x,z,turn,s)=>{bed(x,z,turn,s,B,'under the bunk');const w=turn?[.5,1]:[1,.5];deco(x-w[0],B+1.45,z-w[1],x+w[0],B+1.6,z+w[1],M.cloth,1.3);for(const a of[-1,1])for(const b of[-1,1])deco(x+a*w[0]-.03,B,z+b*w[1]-.03,x+a*w[0]+.03,B+1.95,z+b*w[1]+.03,M.steel,1.1)};
bunk(2,1,0,1);bunk(7,1,0,1);bunk(11.9,1,0,1);locker(5.1,2.6,-PI/2,4.2,2.6,B);locker(9.9,2.6,-PI/2,9,2.6,B);locker(9.9,3.22,-PI/2,9,3.22,B);table(1.4,4.6,1,1,B,{w:1.5,d:.36,m:M.parquet});table(14.6,1.4,0,1,B,{w:1.4,d:.4,m:M.parquet,sheet:true});locker(10.75,5.2,PI/2,11.65,5.2,B);
W('z',15.6,.8,15.5,[[1.6,2.7],[11.4,12.5]],B);W('x',10.3,15.6,21.65,[[19.6,20.7]],B);door('z',2.15,15.6,'metal','stairs',B);door('z',11.95,15.6,'metal','galley',B);door('x',10.3,20.15,'metal','galley',B);
counter(11,21,15,21.6,.95,M.steel,1.2,B);counter(12.6,17.4,14.4,18.4,.95,M.steel,1.3,B);cabinet(10.5,16.2,11,18.6,1.9,S,.9,B);table(13.5,19.4,0,1,B,{w:1.6});spots.at(-1).ez-=0;for(const x of[12.9,13.5,14.1])tube([x,B+.99,17.9],[x,B+1.2,17.9],.15,M.steel,1.5);
stairs('x',12.6,-1,13.2,14.6,18,true,B);
// ---------- the passages round the open hatch ----------
rail('z',6.97,18,30,B);rail('z',15.03,18,30,B);rail('x',17.97,7,10.3,B);rail('x',17.97,11.7,15,B);rail('x',30.03,7,15,B);
for(const[x,z]of[[20,1.2],[26.6,1.2],[22,20.8],[29,20.8]]){}shelf(18.6,.4,22.4,.9,2,.6,M.steel,B);shelf(24,21.1,28,21.6,2,.6,M.steel,B);table(26,1.4,0,1,B,{w:2,sheet:true});table(20,20.4,0,-1,B,{w:2,sheet:true});stack(30.8,1.6,1.3,1.4,1.2,B);stack(16.8,18,1.2,1.3,1.1,B);locker(16,5.4,PI/2,16.9,5.4,B);locker(30.6,21.3,PI,30.6,20.4,B);
// hammocks
for(const[x,z]of[[19.6,3.4],[23.4,18.2]]){tube([x,B,z-1.4],[x,B+3.3,z-1.4],.05,M.steel,1);tube([x,B,z+1.4],[x,B+3.3,z+1.4],.05,M.steel,1);for(let i=0;i<8;i++){const u=-1.3+i*.325,f=v=>B+.75+.75*Math.pow(v/1.3,2);strut([x,f(u),z+u],[x,f(u+.325),z+u+.325],.75,.03,M.cloth,1.5)}}
// ---------- forward: a passage with rooms each side ----------
W('x',33,.35,21.65,[[9.6,12.4]],B);W('z',9.4,33,52,[[35,36.1],[41.4,42.5],[46.4,47.5]],B);W('z',12.6,33,52,[[34.2,35.3],[43.2,44.3]],B);W('x',39.6,.35,9.4,[[3.4,4.65,0,1.3]],B);W('x',45,.35,9.4,[],B);W('x',42.2,12.6,21.65,[[18.6,19.7]],B);W('x',52,3,19,[[10.4,11.5]],B,H,1.2);
door('z',35.55,9.4,'wood','sick bay',B);door('z',41.95,9.4,'wood','laundry',B);door('z',46.95,9.4,'metal','rope store',B);door('z',43.75,12.6,'metal','cold store',B);door('x',42.2,19.15,'metal','cold store',B);door('x',52,10.95,'rust','bow',B);duct('x',38.2,41,4.02,B);
bed(34.2,2,1,1,B);bed(37.6,1.6,0,1,B);curtain('x',35.9,.6,3.4,B,2.2,2.2);cabinet(33.2,6,33.8,8,1.9,S,1,B);locker(39.2,7.4,-PI/2,38.3,7.4,B);
for(const x of[40.6,41.9,43.2]){box(x-.55,B,.5,x+.55,B+1.2,1.5,S,{tint:.9});tube([x,B+.62,1.5],[x,B+.62,1.54],.34,M.roof,1.5)}table(43.8,7.4,1,-1,B,{w:1.8,sheet:true});stack(46.2,1.8,1.3,1.3,1.1,B);for(const[x,z]of[[49.8,4.6],[48.4,3.2]])for(let i=0;i<7;i++)for(let k=0;k<10;k++){const a=k*.628,b=a+.63,r=.5-.0*i;if(i%2&&k%2)continue;tube([x+Math.cos(a)*r,B+.06+i*.09,z+Math.sin(a)*r],[x+Math.cos(b)*r,B+.06+i*.09,z+Math.sin(b)*r],.05,M.parquet,1.2)}for(const[x,z]of[[49.8,4.6],[48.4,3.2]])ghost(x-.42,B,z-.42,x+.42,B+.65,z+.42);locker(51.6,7.6,-PI/2,50.7,7.6,B);
// mess hall and cold store
stairs('x',36,1,13,14.4,18,true,B);for(const z of[17,19.8]){table(38.4,z,0,z<18?1:-1,B,{w:3,d:.45,m:M.parquet,sheet:z>18});for(const s of[-.85,.85])box(36.9,B,z+s-.14,39.9,B+.45,z+s+.14,M.parquet,{block:false,tint:.8});}spots.at(-1).ez-=.55;spots.at(-2).ez+=.55;locker(33.45,20.4,PI/2,34.35,20.4,B);table(34.2,17,1,1,B,{w:1.6});
for(const x of[43.6,46,48.4])tube([x-.8,B+2.7,18],[x+.8,B+2.7,18],.03,M.steel,1.4);for(const x of[43.2,44,45.8,46.4,48.6])tube([x,B+1.1,18],[x,B+2.6,18],.22,M.cloth,1.4),ghost(x-.15,B+1.1,17.85,x+.15,B+2.6,18.15,{solid:false});shelf(44.6,20.4,48.4,20.9,2,.5,M.steel,B);locker(51.6,14.4,-PI/2,50.7,14.4,B);stack(50.4,16.8,1.2,1.3,1.2,B);table(47,14.4,0,1,B,{w:1.8});
// ---------- open deck ----------
for(const z of[.3,21.7]){rail('z',z,1,46,D,1.05)}rail('x',.7,.3,21.7,D,1.05);
for(const[x0,z0,x1,z1]of[[17.8,6.8,30.2,7],[17.8,15,30.2,15.2],[30,7,30.2,15],[17.8,7,18,10.3],[17.8,11.7,18,15]])box(x0,D,z0,x1,D+.8,z1,M.orange,{tint:.8});
for(let i=0;i<3;i++)slab([24.6+i*.5,D+1.0+i*.05,18.6],[1.9,.14,5],[0,0,0],M.steel,1);for(let i=0;i<3;i++)box(23.4+i*.05,D,16.2,26.9,D+1.05,20.9,M.steel,{hide:true});boxes.length-=2;
// house: walls, rooms, stairs to the bridge
W('x',2.4,4,18,[[10.4,11.5]],D,S,1.1,3.4);W('x',14,4,18,[[7,8.1],[15.4,16.5]],D,S,1.1,3.4);W('z',4,2.4,14,[[9.6,10.7]],D,S,1.1,3.4);W('z',18,2.4,14,[[4,5.1]],D,S,1.1,3.4);door('x',2.4,10.95,'metal','deck house',D);door('x',14,7.55,'metal','deck house',D);door('x',14,15.95,'metal','deck house',D);door('z',10.15,4,'metal','deck house',D);door('z',4.55,18,'metal','deck house',D);
W('z',8,2.4,14,[[2.7,3.8],[11.6,12.7]],D,S,1,3.4);W('z',12.6,2.4,14,[[3,4.1],[12.3,13.4]],D,S,1,3.4);W('x',8,8,12.6,[[9.7,10.8]],D,S,1,3.4);door('z',12.15,8,'wood','captain’s cabin',D);door('x',8,10.25,'wood','radio room',D);
bed(12.8,10.6,1,-1,D);table(9.2,9,0,1,D,{w:1.6,m:M.parquet,sheet:true});locker(13.6,8.7,-PI/2,12.7,8.7,D,'in the captain’s wardrobe');table(5.4,11.9,0,-1,D,{w:1.8});cabinet(2.7,9,3.3,10,1.9,M.steel,1,D);for(let i=0;i<6;i++)deco(3.3,D+.8+(i%3)*.35,9.1+(i>2?.45:0),3.33,D+1.05+(i%3)*.35,9.45+(i>2?.45:0),M.roof,3);rail('z',13.17,7.2,12,D);rail('z',14.63,7.2,12,D);rail('x',12.03,13.2,14.6,D);locker(6.2,17.6,PI,6.2,16.7,D);stack(12.8,17.2,1.1,1.1,1,D);
stairs('x',4,1,5,6.4,18,true,D);plate(2.2,3.8,14.2,18.2,T-.2,T,M.steel,[[4.6,5,9.4,6.4]],{tint:.8});rail('z',4.97,4.6,9.4,T);rail('z',6.43,4.6,9.4,T);rail('x',4.57,5,6.4,T);
const top=(axis,at,a,b)=>{const g=axis==='x'?[[at,a,at,b]]:0;wall(axis,at,a,b,1,[],S,T,1.1);pane(axis,at,a,b,T+1,T+2.4,1.3,M.steel);wall(axis,at,a,b,.4,[],S,T+2.4,1.1)};
top('x',13.9,4,18);top('z',4,2.4,14);top('z',18,2.4,14);W('x',2.4,4,18,[[14.4,15.5]],T,S,1.1,2.8);box(2.2,T+2.8,3.8,14.2,T+2.95,18.2,M.steel,{solid:false});door('x',2.4,14.95,'metal','bridge',T);deck(.8,13.2,2.4,18.2,T);rail('x',.83,13.2,18.2,T);rail('z',13.23,.8,2.4,T);rail('z',18.17,.8,2.4,T);ladder(1.4,12.4,0,D,T,1.5,14);boxes.length;
box(11.8,T,7.6,12.7,T+.95,14.4,M.steel,{tint:1});for(let z=8;z<14.2;z+=.5)deco(11.95,T+.95,z,12.3,T+1.02,z+.16,[M.orange,M.plaster,M.teal][Math.floor(rnd()*3)],2);tube([11.2,T,11],[11.2,T+1,11],.1,M.steel,1);for(let i=0;i<10;i++){const a=i*PI/5,b=a+PI/5;tube([11.05,T+1.15+Math.cos(a)*.36,11+Math.sin(a)*.36],[11.05,T+1.15+Math.cos(b)*.36,11+Math.sin(b)*.36],.022,M.parquet,1.3)}for(let i=0;i<5;i++){const a=i*PI/2.5;tube([11.05,T+1.15,11],[11.05,T+1.15+Math.cos(a)*.44,11+Math.sin(a)*.44],.015,M.parquet,1.3)}
table(4.6,10.4,1,1,T,{w:2,m:M.parquet,sheet:true});locker(2.85,7.6,PI/2,3.75,7.6,T);locker(2.85,8.22,PI/2,3.75,8.22,T);cabinet(5.4,17,7.6,17.8,1.3,M.steel,1,T);
tube([8,T+2.95,11],[8,14.9,11],.09,M.panel,1);strut([8,14.2,9.4],[8,14.2,12.6],.06,.1,M.panel,1);cyl(4.4,11,1.0,T+2.95,14.8,M.orange,.8,{solid:false});
// containers, open at one end
const cont=(x0,z,m,t,open)=>{const x1=x0+5.4,z0=z-1.2,z1=z+1.2,y1=D+2.5;for(const q of[z0,z1])box(x0,D,q-.04,x1,y1,q+.04,m,{climb:false,tint:t});box(x0,y1,z0,x1,y1+.08,z1,m,{climb:false,tint:t});box(open>0?x0:x1-.08,D,z0,open>0?x0+.08:x1,y1,z1,m,{climb:false,tint:t});for(const q of[z0,z1])for(let x=x0+.15;x<x1;x+=.34)deco(x,D+.05,q-.075,x+.15,y1,q+.075,m,t*.85);const e=open>0?x1:x0;for(const q of[-1,1])slab([e+open*.55,D+1.25,z+q*1.5],[1.15,2.4,.05],[q*open*.5,0,0],m,t)};
cont(32,3.2,M.orange,1.1,1);cont(32,18.8,M.teal,1.3,-1);cont(39.4,18.8,H,1.8,1);cont(39.2,7.2,M.panel,.8,-1);cont(40.4,3,M.teal,.9,1);stack(33.2,3.2,1.5,1.4,1.3,D);stack(36.4,18.8,1.4,1.2,1.1,D);locker(39.8,18,0,39.8,18.9,D);
// cover for the forward stairs
W('z',12.8,36,42.4,[],D,S,1,2.4);W('z',14.6,36,42.4,[],D,S,1,2.4);W('x',36,12.8,14.6,[],D,S,1,2.4);box(35.9,D+2.4,12.7,42.5,D+2.5,14.7,S,{climb:false});
// lifeboats: under the cover there is room for one
const boat=(x,z)=>{const s=z<11?1:-1;box(x-2.4,D,z-.75,x+2.4,D+.95,z+.75,M.orange,{hide:true});for(let i=0;i<6;i++){const u=-2.4+i*.8;const w=.35+.4*Math.sin(PI*(i+.5)/6);box(x+u,D+.3,z-w,x+u+.8,D+.95,z+w,M.orange,{solid:false,block:false,tint:1.2});deco(x+u+.1,D+.12,z-w*.6,x+u+.7,D+.3,z+w*.6,M.orange,.9)}slab([x,D+1.06,z],[4.4,.05,1.1],[0,0,0],M.cloth,1.2);for(const u of[-1.7,1.7]){strut([x+u,D,z-s*.9],[x+u,D+2.6,z-s*.8],.1,.12,M.steel,1);strut([x+u,D+2.6,z-s*.8],[x+u,D+2.4,z+s*.1],.1,.1,M.steel,1);tube([x+u,D+1,z],[x+u,D+2.4,z],.015,M.steel,1)}spot('tarp',x,z,x,z+s*1.35,s>0?0:PI,'in the lifeboat',{y:D,lid:{top:1.1,parts:[P(-1.3,.72,.0,1.3,1.1,.8,M.cloth,1.4)]}})};
boat(20,2.2);boat(26.6,2.2);boat(20.6,19.6);
// mast, crane, winches, bollards
cyl(31.4,11,.35,D,14.6,M.panel,.9);strut([31.4,D+1.6,11],[22,14.4,11],.3,.4,M.orange,1);tube([22,14.4,11],[22,D+3,11],.02,M.steel,1.4);strut([31.4,14.4,11],[22,14.4,11],.03,.03,M.steel,1.2);strut([31.3,12,7],[31.3,12,15],.14,.14,M.panel,.9);
for(const z of[7.6,14.4]){box(47.6,D,z-.7,49.6,D+.4,z+.7,M.steel);drum('z',z-.55,z+.55,48.6,D+.85,.5,M.teal,1.1);for(const s of[-1,1])tube([48.6,D+.85,z+s*.56],[48.6,D+.85,z+s*.62],.62,M.steel,1.1)}tube([49,D+.5,7.6],[56.4,D+.1,10.4],.07,M.steel,1.3);tube([49,D+.5,14.4],[56.4,D+.1,11.6],.07,M.steel,1.3);cyl(54,11,.3,D,D+3.2,M.panel,.9);
for(const[x,z]of[[45,1.4],[45,20.6],[16,20.8],[52,5.4],[52,16.6]]){tube([x-.25,D,z],[x-.25,D+.5,z],.12,M.steel,1.1);tube([x+.25,D,z],[x+.25,D+.5,z],.12,M.steel,1.1);ghost(x-.4,D,z-.14,x+.4,D+.5,z+.14)}table(46,11,1,1,D,{w:1.8});spot('tarp',50.8,11,50.8,12.4,0,'under the deck cover',{y:D,lid:{top:.95,parts:[P(-.75,.05,-.5,.75,.95,.62,M.cloth,1.2)]}});ghost(50.1,D,10.5,51.5,D+.9,11.5);
// ---------- loose things: these slide when she rolls ----------
for(const[x,z]of[[20,11],[22.4,8.6],[25,13],[28,10],[33,6],[37.6,9.6]])mover('crate',x,z);for(const[x,z]of[[19.4,14],[23.6,11],[27,7.4],[30.2,12],[35.4,13.6],[39.8,7],[13.4,13]])mover('barrel',x,z);for(const[x,z]of[[26,16.6],[34.4,16.4],[45.6,14.6]])mover('cart',x,z);
for(const[x,z]of[[17,12.6],[32,4.4],[26,18.4]])mover('barrel',x,z,B);mover('cart',21.6,4.6,B);mover('crate',14.4,11.2,B);for(const[x,z]of[[16.4,9],[31.8,14],[45.4,8],[15.6,4.4],[37.6,10.4]])mover('barrel',x,z,D);mover('crate',34.6,9.6,D);mover('crate',16,17.6,D);mover('cart',8,16.4,D);mover('cart',8.4,13.6,T);
patch('metal',.8,.4,58,21.6);patch('metal',.8,.4,58,21.6,B);patch('metal',0,.3,58.6,21.7,D);patch('metal',2.4,4,14,18,T);patch('water',44,4,47,9,D);patch('water',17,16,22,18.4,D);patch('carpet',8.1,8.1,13.9,12.5,D);patch('glass',33.4,3.6,35.6,5.4,B);patch('glass',10,15.2,13,16.8,T);patch('water',19,17,23,20.4,B);
export const surfaceAt=(x,z,y=0)=>{const l=patches.filter(p=>p.y===y&&p.kind!=='metal'&&x>=p.x0&&x<=p.x1&&z>=p.z0&&z<=p.z1);return l[0]?.kind||'metal'};
for(let i=patches.length-1;i>=0;i--)if(patches[i].kind==='metal')patches.splice(i,1);
for(const[x,z]of[[18.6,9.4],[22,14.4],[29,14],[32.6,12.4],[13.6,8],[39.4,15.6],[46.4,8.4],[24.4,16.8]])prop('can',x,z);for(const[x,z]of[[27,12],[34.6,7.4],[3.4,13]])prop('bottle',x,z);for(const[x,z]of[[21,16.4],[47.4,7.4]])prop('box',x,z);
chain(24,9,6.6);chain(27,13,6.6);chain(14.4,9.4,3.1,B);chain(38,11,3.1,B);chain(36,4.2,3);chain(22.6,11.4,3,99);chains.pop();
// ---------- light ----------
for(const[x,z]of[[3.4,6],[8.2,5.6],[8.2,14.6],[13.4,18.6],[20,4],[28,4.4],[20,18],[28,18],[35.6,8],[35.6,14],[40,4],[45.4,8],[46,16]])lamp(x,3.1,z,.24,'room');
for(const[x,z]of[[3,3],[7.8,3.6],[12.8,3.8],[3,14],[13.4,10],[13,18.6],[17,4],[24,4.4],[17,17.6],[25,18],[32,11],[36,5],[42,5],[48.6,5.8],[37,11],[44,11],[50,11],[36,18.6],[46.6,16.4],[54,11]])lamp(x,B+3.1,z,.25,'room');
for(const[x,z]of[[5,10.2],[11,10.2],[8,6.9],[5.4,15.6],[12.6,15.4]])lamp(x,D+3.2,z,.26,'room');lamp(6.4,T+2.6,13,.14,'room');lamp(38,D+2.3,13.7,.16,'room');for(const[x,y,z]of[[14.4,D+3.1,11],[31.4,12,8.4],[31.4,12,13.6]])lamp(x,y,z,.9,'room');lamp(53.9,D+3.1,11,.4,'room');
for(const[x,y,z]of[[14.9,2.9,11],[1.2,3,11],[41.6,3,11],[16.2,B+2.9,1],[32.6,B+2.9,20.6],[51.6,B+2.9,11],[2.2,D+3,8],[31.4,14.4,11],[54,D+3.3,11],[42.4,D+2.3,13.7],[11.6,T+2.6,5]])lamp(x,y,z,.6,'red');
export const look={tone:[.50,.62,.74],room:[1,.84,.58],sky:2,storm:4,thunder:.6,rain:true,fog:.010,up:99,out:.25};
export const bake={sky:1,sun:.8,skyk:.8,rr:160};
/** Quiet water, then one big slow roll to each side. */
export const tiltAt=t=>{const p=((t%44)+44)%44,e=p>26?Math.sin((p-26)/18*PI):0;return .018*Math.sin(t*.55)+.185*e*Math.sin((p-26)/18*4*PI)};
export const beat={first:40,gap:46,rnd:26,list:['outage','crash','crash']};
export const placeAt=namer([[0,0,14.4,22,'the bridge',10],[2.4,4,14,18,'the deck house',7,10],[0,0,18,22,'the stern',7,10],[18,0,32,22,'the hatch, up on deck',7,10],[32,0,46,22,'the containers',7,10],[46,0,60,22,'the bow',7],[0,0,15.5,6.6,'the crew cabins',3.4],[0,6.6,15.5,22,'the engine stairs',3.4],[15.5,0,33,22,'the passages round the hold',3.4],[33,0,39.6,9.4,'the sick bay',3.4],[39.6,0,60,9.4,'the laundry',3.4],[33,12.6,42.2,22,'the mess hall',3.4],[33,0,60,22,'the forward passage',3.4],[0,0,15.5,22,'the engine room'],[15.5,0,42,22,'the cargo hold']],'the bow store');
export const START={hunt:[56,11,-PI/2,D],hide:[[16.6,11.6,D],[24,5.6,D],[33,11.6,D],[16.6,14.4,D],[28.4,16.4,D],[44.4,11,D],[20.4,5.6,D]]};
