// The Plant: a dead power station. Two boilers, a turbine, gantries over everything, pipes you can crawl through.
// Steam bursts out of the old lines: for a few seconds nobody can see through it or hear past it.
import{kit,surfaces,namer,MAT}from'./kit.js';
export{MAT};
export const SIZE={x:50,y:13,z:34},UP=4,low=true,twist='steam';
const K=kit(41),{M,box,deco,P,wall,door,spot,patch,lamp,prop,mover,chain,stack,rail,deck,stairs,ladder,locker,table,bin,shelf,pick,rnd,plate,pane,culvert,strut,tube,slab,ghost,cyl,drum,spin,vent,counter,cabinet,seats}=K;
export const{boxes,beams,movers,ladders,doors,spots,props,patches,lamps,chains,rots,spins,vents}=K;
const PI=Math.PI;
// ---------- shell: brick below, tin above, a saw-tooth roof with half its glass gone ----------
box(0,-.3,0,50,0,34,M.concrete,{solid:false,tint:.85});
for(const[x0,z0,x1,z1]of[[0,0,50,.25],[0,33.75,50,34],[0,0,.25,34],[49.75,0,50,34]])box(x0,0,z0,x1,4.2,z1,M.brick,{tint:.8,climb:false});
const ew=(z,g)=>{let c=0;for(const[a,b]of g){box(c,4.2,z-.12,a,12.6,z+.12,M.corrugated);box(a,4.2,z-.12,b,5.6,z+.12,M.corrugated);box(a,9.6,z-.12,b,12.6,z+.12,M.corrugated);pane('z',z,a,b,5.6,9.6,1.2);c=b}box(c,4.2,z-.12,50,12.6,z+.12,M.corrugated)};
ew(.12,[[4,9],[13,18],[22,27],[31,35]]);ew(33.88,[[10,15],[26,31]]);
for(const x of[.12,49.88]){box(x-.12,4.2,0,x+.12,12.6,6,M.corrugated);box(x-.12,4.2,28,x+.12,12.6,34,M.corrugated);box(x-.12,4.2,6,x+.12,5.6,28,M.corrugated);box(x-.12,9.6,6,x+.12,12.6,28,M.corrugated);pane('x',x,6,28,5.6,9.6,1.6)}
{const cut=[[7,5,10,15],[7,19,10,28],[17,6,20,14],[17,18,20,24],[27,5,30,17],[27,21,30,28],[37,6,40,15]];let id=0;const n=boxes.length;plate(0,0,50,34,12.6,12.85,M.roof,cut);for(const b of boxes.slice(n))b.solid=b.walk=b.slab=false;for(const[x0,z0,x1,z1]of cut)for(let z=z0;z<=z1;z+=1.5)strut([x0,12.7,z],[x1,12.7,z],.06,.1,M.steel,.7)}
for(const x of[12.5,25,37.5])for(const z of[1,17,33]){box(x-.16,0,z-.16,x+.16,12.6,z+.16,M.steel,{climb:false,tint:.8});}for(const x of[12.5,25,37.5]){strut([x,12.1,.2],[x,12.1,33.8],.2,.45,M.steel,.7);for(let z=1;z<33;z+=2)strut([x,11.1,z],[x,11.95,z+1],.08,.08,M.steel,.7),strut([x,11.95,z+1],[x,11.1,z+2],.08,.08,M.steel,.7);strut([x,11.05,.2],[x,11.05,33.8],.12,.12,M.steel,.7)}

// ---------- two boilers on brick saddles ----------
for(const z of[9.6,23.6]){
  drum('x',6,17,z,2.75,2.05,M.hull,1.5);for(const x of[6,17])tube([x-.08,2.75,z],[x+.08,2.75,z],2.16,M.steel,.9);for(const x of[8.6,11.5,14.4])tube([x-.05,2.75,z],[x+.05,2.75,z],2.1,M.steel,.75);
  for(const x of[7.4,11.5,15.6]){box(x-.35,0,z-1.7,x+.35,1.15,z+1.7,M.brick,{tint:.8,climb:false})}
  tube([17.05,2.75,z],[17.5,2.75,z],1.2,M.steel,.9);for(let i=0;i<10;i++){const a=i*PI/5;tube([17.5,2.75+Math.cos(a)*1.0,z+Math.sin(a)*1.0],[17.6,2.75+Math.cos(a)*1.0,z+Math.sin(a)*1.0],.06,M.steel,1.4)}
  tube([9.6,4.6,z],[9.6,9.2,z],.34,M.panel,.9);tube([9.6,9.2,z],[9.6,9.2,16.6],.34,M.panel,.9);tube([13.8,4.6,z],[13.8,7.4,z],.22,M.orange,.8);tube([13.8,7.4,z],[24,7.4,z],.22,M.orange,.8);tube([24,7.4,z],[24,7.4,16.6],.22,M.orange,.8);
  for(const y of[7.4])for(const x of[16.5,20,23.5])strut([x,y+.2,z],[x,12.1,z],.03,.03,M.steel,.8);
  // furnace doors at the west end
  for(const s of[-.8,.8]){tube([5.9,1.9,z+s],[5.98,1.9,z+s],.5,M.steel,.7);tube([5.86,1.9,z+s],[5.9,1.9,z+s],.12,M.steel,1.5)}
}
tube([9.6,9.2,16.6],[9.6,12.6,16.6],.5,M.panel,.8);
// ---------- the turbine, low and long in the middle ----------
box(21,0,14.6,34,.3,18.6,M.concrete,{walk:true,tint:.95});for(let x=21;x<34;x+=.6)deco(x,.2,14.56,x+.3,.3,14.62,M.orange,1.3),deco(x,.2,18.58,x+.3,.3,18.64,M.orange,1.3);
drum('x',22,25.6,16.6,1.75,1.25,M.teal,1.5);drum('x',25.6,29.4,16.6,1.9,1.5,M.teal,1.35);drum('x',29.6,32.6,16.6,1.7,1.15,M.panel,.8);for(const x of[22,25.6,29.4,32.6])tube([x-.07,1.8,16.6],[x+.07,1.8,16.6],1.6,M.steel,.9);tube([32.6,1.7,16.6],[33.6,1.7,16.6],.25,M.steel,1.4);
for(let i=0;i<9;i++)tube([25.6+i*.42,1.9,16.6],[25.7+i*.42,1.9,16.6],1.56,M.teal,1);tube([24,2.9,16.6],[24,7.4,16.6],.3,M.orange,.8);
// ---------- tanks in the north-east corner ----------
for(const[x,z,r,h]of[[40.4,4.2,1.9,7.4],[45.4,4.2,1.9,7.4],[42.9,8.7,1.6,5.8]]){cyl(x,z,r,.3,h,M.panel,.85);tube([x,0,z],[x,.3,z],r+.12,M.concrete,1);tube([x,h,z],[x,h+.25,z],r*.7,M.panel,.8);for(const y of[2.2,4.4])tube([x,y,z],[x,y+.09,z],r+.05,M.steel,.8);for(let y=.5;y<h;y+=.35)deco(x+r*.0-.2,y,z+r-.02,x+.2,y+.03,z+r+.1,M.steel,1.3)}
tube([40.4,7.6,4.2],[40.4,8.6,4.2],.2,M.teal,1);tube([45.4,7.6,4.2],[45.4,8.6,4.2],.2,M.teal,1);tube([24,8.6,4.2],[46,8.6,4.2],.2,M.teal,1.1);tube([24,8.6,4.2],[24,8.6,16.6],.2,M.teal,1.1);
// ---------- pipes to crawl through ----------
culvert('x',19.2,26.4,8.25,M.hull,1.3);culvert('z',20.2,27.2,20.25,M.panel,.75);culvert('x',27.6,35,29.25,M.teal,1.3);culvert('z',10.6,17.2,46.75,M.panel,.8);
box(27.2,0,7.3,29.4,1.6,9.2,M.steel,{tint:.9});tube([28.3,1.6,8.25],[28.3,8.6,8.25],.35,M.hull,1.3);        // pump at the end of the first
// ---------- pumps and valves along the south wall ----------
for(const x of[3.4,6.4,9.4]){box(x-.8,0,30.6,x+.8,.35,32.4,M.concrete);drum('x',x-.7,x+.5,31.5,.95,.5,M.teal,1.2);tube([x+.5,.95,31.5],[x+.75,.95,31.5],.25,M.steel,1);tube([x,1.4,31.5],[x,3.3,31.5],.14,M.steel,1);tube([x,3.3,31.5],[x,3.3,33.7],.14,M.steel,1);slab([x-.02,2.2,31.32],[.5,.5,.03],[0,0,0],M.orange,1.1)}
const wheel=(x,y,z,ax)=>{for(let i=0;i<8;i++){const a=i*PI/4,b=(i+1)*PI/4,r=.22,V=t=>ax==='x'?[x,y+Math.cos(t)*r,z+Math.sin(t)*r]:[x+Math.sin(t)*r,y+Math.cos(t)*r,z];tube(V(a),V(b),.018,M.orange,1.5)}tube(ax==='x'?[x-.12,y,z]:[x,y,z-.12],ax==='x'?[x+.02,y,z]:[x,y,z+.02],.03,M.steel,1.2)};
wheel(17.8,1.5,9.6,'x');wheel(17.8,1.5,23.6,'x');
// pipes along the walls, stacked
for(const[y,r,m,t]of[[5,.16,M.steel,1],[4.6,.12,M.orange,.9],[4.25,.09,M.teal,1.2]]){tube([.3,y,.55],[36,y,.55],r,m,t);tube([.55,y,.5],[.55,y,33.4],r,m,t)}

// ---------- gantries, four metres up ----------
const Y=UP;
deck(1.2,1.2,36,2.6,Y);deck(1.2,2.6,2.6,31.4,Y);deck(2.6,15.9,21.4,17.3,Y);deck(18.6,2.6,20,15.9,Y);deck(18.6,17.3,20,31.4,Y);deck(2.6,30,34,31.4,Y);deck(34.6,2.6,36,20,Y);
rail('z',1.23,1.2,36,Y);rail('z',2.57,2.6,18.6,Y);rail('z',2.57,20,34.6,Y);rail('x',35.97,1.2,4.2,Y);rail('x',35.97,5.4,20,Y);rail('x',34.63,2.6,12.4,Y);rail('x',34.63,13.7,20,Y);
rail('x',1.23,1.2,31.4,Y);rail('x',2.57,2.6,15.9,Y);rail('x',2.57,17.3,30,Y);rail('z',31.37,1.2,34,Y);rail('z',30.03,2.6,11,Y);rail('z',30.03,12.3,18.6,Y);rail('z',30.03,20,34,Y);
rail('z',15.93,2.6,18.6,Y);rail('z',17.27,2.6,18.6,Y);rail('z',15.93,20,21.4,Y);rail('z',17.27,20,21.4,Y);rail('x',21.37,15.93,17.27,Y);rail('x',18.63,2.6,15.9,Y);rail('x',19.97,2.6,15.9,Y);rail('x',18.63,17.3,30,Y);rail('x',19.97,17.3,30,Y);
for(const[x,z]of[[1.9,2],[10,2],[27,2],[35.3,2],[1.9,16.6],[1.9,30.7],[12,30.7],[26,30.7],[35.3,11],[35.3,19]])strut([x,Y,z],[x,12.4,z],.05,.05,M.steel,.8);
stairs('z',19.7,-1,33.2,34.5,20);           // in the middle, climbing north beside the turbine
stairs('x',4.9,1,28.55,29.85,20);           // over the south pumps
// their tops meet the decks: a landing for each
deck(33.2,12.4,34.6,13.7,Y);rail('x',33.23,12.4,13.7,Y);rail('z',12.43,33.2,34.6,Y);
deck(10.9,28.55,12.3,30,Y);rail('z',28.58,10.9,12.3,Y);rail('x',12.27,28.55,30,Y);
ladder(36.45,5,-PI/2,0,Y,35.3,4.8);

// ---------- east side: control room above, stores, workshop and changing room below ----------
wall('z',20,37,50,3.8,[[38.2,39.3],[44.6,45.7]],M.plaster);wall('x',37,20,34,3.8,[[23,24.1],[30.4,31.5]],M.plaster);wall('x',43.4,20,34,3.8,[[27.45,28.55]],M.plaster);wall('z',27,37,43.4,3.8,[],M.plaster);
{const n=boxes.length;plate(36,20,49.9,33.9,3.8,Y,M.concrete,[[44.4,31.6,49.9,33.2]],{tint:.8})}
door('z',38.75,20,'metal','workshop');door('z',45.15,20,'rust','changing room');door('x',37,23.55,'rust','workshop');door('x',37,30.95,'metal','stores');door('x',43.4,28,'metal','changing room');
stairs('x',43.8,1,31.75,33.05,20);rail('z',31.57,44.4,49.7,Y);rail('x',44.37,31.6,33.2,Y);
wall('z',20,36,50,3.2,[[36.2,37.3],[38.2,43.8,.95,2.5],[45,49,.95,2.5]],M.plaster,Y);wall('x',36,20,34,3.2,[[21.4,25.6,.95,2.5],[29.9,31.2]],M.plaster,Y);wall('x',43.6,20,30.4,3.2,[[24.4,25.5]],M.plaster,Y);box(36,Y+3.2,20,50,Y+3.4,34,M.roof,{solid:false});
pane('z',20,38.2,43.8,Y+.95,Y+2.5,.95);pane('z',20,45,49,Y+.95,Y+2.5,.95);pane('x',36,21.4,25.6,Y+.95,Y+2.5,.95);
rail('z',29.98,34,36,Y);deck(34,30,36,31.4,Y);rail('z',31.37,34,36,Y);deck(36,17.9,37.4,20,Y);rail('z',17.93,36,37.4,Y);rail('x',37.37,17.9,20,Y);
// control room
const desk=(x0,x1,z)=>{box(x0,Y,z,x1,Y+.8,z+.75,M.panel,{tint:.5});strut([x0,Y+.98,z+.2],[x1,Y+.98,z+.2],.5,.05,M.steel,1.2);for(let x=x0+.2;x<x1-.2;x+=.32)deco(x,Y+.99,z+.06,x+.12,Y+1.05,z+.16,[M.orange,M.plaster,M.steel][Math.floor(rnd()*3)],2)};
desk(38.4,41,20.6);cabinet(36.3,26.6,37.0,29.2,2.1,M.steel,1.1,Y);for(let i=0;i<8;i++)deco(37.0,Y+.5+(i%4)*.38,26.8+(i>>2)*1.2,37.02,Y+.74+(i%4)*.38,27.7+(i>>2)*1.2,M.roof,i%3?1:3);
table(40.4,25,0,1,Y,{w:2.2,d:.5,m:M.wood,sheet:true});locker(43.2,21.4,-PI/2,42.3,21.4,Y);locker(43.2,22.02,-PI/2,42.3,22.02,Y);table(39.6,32.9,0,-1,Y,{w:1.8,m:M.wood});cabinet(41.6,30.6,43.2,31.1,1.2,M.steel,.9,Y);
table(47.4,20.75,0,1,Y,{w:1.8,sheet:true});locker(49.4,24,-PI/2,48.5,24,Y);locker(49.4,24.62,-PI/2,48.5,24.62,Y);stack(48.6,28.6,1.4,1.3,1.1,Y);
// workshop, stores, changing room
table(40.6,26.3,0,-1,0,{w:2.2,top:[[-.7,.05,.5,.26,.28,M.orange,.8],[.5,0,.34,.2,.3,M.steel,1]]});shelf(41.4,20.4,43,20.8,2.1,.6);locker(42.95,23.6,-PI/2,42.05,23.6);cabinet(37.3,25,38,26.6,1.9,M.teal,1);
shelf(38.4,27.4,41.6,27.95,2.1,.6);shelf(38.6,30.2,42,30.75,2.1,.5);stack(42.4,33,1.3,1.2,1.4);table(38.9,33.2,0,-1,0,{w:1.8,sheet:true});
for(let i=0;i<4;i++)locker(48.1+i*0,21.2+i*.62,-PI/2,47.2,21.2+i*.62),spots.at(-1).x=48.1;box(48.4,0,20.2,49.75,2.3,23.6,M.tile,{climb:false});for(const x of[44.1,45.9]){box(x-.02,.42,26.2,x+1.2,.5,26.6,M.wood,{hide:true,block:false});deco(x-.02,.42,26.2,x+1.2,.5,26.6,M.wood)}
patch('water',44.4,23.4,47,25.6);

// ---------- more to hide in on the main floor ----------
locker(.65,6.4,PI/2,1.55,6.4);locker(.65,7.02,PI/2,1.55,7.02);locker(36.6,21.7,-PI/2,35.7,21.7);locker(36.6,22.32,-PI/2,35.7,22.32);locker(27.4,33.4,PI,27.4,32.5);locker(28.02,33.4,PI,28.02,32.5);
bin(23.4,32.6,23.4,31.4);bin(31.6,4.4,31.6,5.6);bin(3,20.2,4.2,20.2);bin(48.6,14.2,48.6,13);
table(4,13.4,1,1,0,{w:1.9,sheet:true});table(16.4,28.2,0,-1,0,{w:2});table(27.5,12.2,0,-1,0,{w:2,sheet:true});table(40.2,15.4,1,-1,0,{w:1.8});table(23.8,21.4,0,1,0,{w:2,sheet:true});
spot('pump',7.9,31.5,7.9,30.1,PI,'between the pumps');spot('pump',4.9,31.5,4.5,30.2,PI,'between the pumps');spot('pump',42.9,5.6,42.9,6.4,0,'between the tanks');
stack(30.4,24.6,1.5,1.4,2);stack(32.2,25.2,1.4,1.4,1.1);stack(29.6,22.6,1.3,1.4,1.1);stack(14.6,13.6,1.4,1.3,1.1);stack(4,26.6,1.4,1.4,1.6);stack(24.4,27.4,1.3,1.4,1.1);stack(44.6,18.4,1.4,1.4,1.2);
// coal: a sloping heap by the west wall, and the belt that fed it
for(let i=0;i<22;i++){const a=rnd()*6.28,d=1.5*Math.sqrt(rnd());slab([2.4+Math.cos(a)*d*.8,.5*(1-d/1.8),23.6+Math.sin(a)*d*1.3],[pick(.5,1),pick(.4,.7),pick(.5,1)],[rnd()*3,rnd(),rnd()],M.roof,pick(.7,1.3))}ghost(1.4,0,22.2,3.5,.7,25,{m:M.roof});
// ---------- things to push, kick and walk into ----------
for(const[x,z]of[[21.5,12.6],[31.2,20.8],[4.6,17.8],[14,18.6],[37.9,12],[33.4,8],[26.2,25.2]])mover('crate',x,z);for(const[x,z]of[[18.6,19.6],[29.6,20],[43.4,14.6],[12,4.6]])mover('cart',x,z);for(const[x,z]of[[5,5],[20.4,5.4],[33.2,22.4],[8.8,15.4],[39.6,18.4],[16.6,30.6],[36.2,27.6],[48.6,18.4]])mover('barrel',x,z);mover('crate',42.4,28.6,Y);mover('cart',46.4,23.2,Y);
patch('water',19.6,10.4,24,12.6);patch('water',5.2,18.2,8.6,20);patch('water',30.4,26,33.6,28);patch('water',38,9.6,41,11.4);patch('metal',22.4,19.4,27.4,20.4);patch('metal',3.2,14.6,5.6,15.8);patch('glass',7,6,9.6,7);patch('glass',27.4,10,29.8,11.2);patch('glass',17.4,20.8,19.4,22);patch('glass',38.6,20.9,41.4,22,Y);patch('carpet',38,23,43,26.6,Y);
export const surfaceAt=surfaces(patches);
for(const[x,z]of[[4.6,8.6],[18.6,12.6],[12,14.4],[28,21.6],[35.4,15],[41.8,14.4],[22.6,25.4],[12.6,20],[34.4,26.6],[41.4,23],[45.6,29.6]])prop('can',x,z);for(const[x,z]of[[3.2,10.6],[24.8,13.6],[31.4,11],[17,16.6],[38.4,29.2],[30,31.4]])prop('bottle',x,z);for(const[x,z]of[[11,12.4],[36,24.8],[21.8,29.2],[47,12]])prop('box',x,z);for(const[x,z]of[[40.8,22.6],[44.8,25.4]])prop('chair',x,z);
chain(18.2,14.2,9);chain(30.2,13.2,9);chain(14.4,18.2,9);chain(31.4,30.4,9);chain(9.8,16.6,3.6,Y);chain(45.4,26.4,3,Y);

// ---------- steam ----------
vent(18.4,1.2,6.8,1.7,31,0);vent(4.6,1.4,16.6,1.7,34,9);vent(28.4,1.6,20.4,1.8,29,17);vent(13.8,1.2,27,1.6,37,4);vent(34.4,1.3,10.6,1.6,33,22);vent(37.4,1.2,17.4,1.5,41,13);vent(19.3,Y+1,24,1.4,36,27);vent(10.4,Y+1,16.6,1.4,43,20);
// ---------- light ----------
for(const[x,z]of[[6,6],[18.6,6],[31,6],[6,16.6],[27,12.4],[27.6,21],[6,27.6],[20,29],[31,27]])lamp(x,9.6,z,1.5,'room');for(const[x,z]of[[40,12.6],[46,14]])lamp(x,7,z,1.1,'room');
for(const[x,z]of[[40.4,23.4],[40.6,30],[46.4,24]])lamp(x,3.4,z,.3,'room');for(const[x,z]of[[40,24],[46.6,24],[40,31]])lamp(x,Y+2.9,z,.32,'room');
for(const[x,y,z]of[[.5,6,17],[25,6,.5],[25,6,33.5],[36.8,3.4,26],[43.2,3.4,30],[49.5,6,10],[43.4,Y+2.8,29]])lamp(x,y,z,1,'red');
export const look={tone:[.86,.66,.40],room:[.95,.92,.72],view:true,fog:.013,up:4};
export const bake={sky:1,sun:5.2,skyk:1.1,rr:170};
export const placeAt=namer([[36,20,43.6,34,'the control room',3],[43.6,20,50,34,'the upper stores',3],[0,0,50,34,'the gantry',3],[37,20,43.4,27,'the workshop'],[37,27,43.4,34,'the parts store'],[43.4,20,50,34,'the changing room'],[36,0,50,10.6,'the tanks'],[36,10.6,50,20,'the east bay'],[20.6,13.6,36,20,'the turbine'],[0,0,18,14,'the north boiler'],[0,19.6,18,28.4,'the south boiler'],[0,14,20.6,19.6,'between the boilers'],[0,28.4,20,34,'the pumps'],[18,0,36,13.6,'the north pipes']],'the south pipes');
export const START={hunt:[48.4,31,-PI/2],hide:[[17.4,19.2],[21.5,6.6],[12,16.4],[24.8,22.6],[8,14.4],[30.6,9.2],[22.6,28.8]]};
