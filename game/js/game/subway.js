// The Subway: two platforms, a dead train between them, service tunnels behind the walls and a ticket hall above.
// Every sound comes back off the tiles, so you hear that someone is near but not where.
// y 0 is the track, y 1 the platforms, y 4.6 the ticket hall.
import{kit,surfaces,namer,MAT}from'./kit.js';
export{MAT};
export const SIZE={x:54,y:8,z:30},UP=4.6,low=true,twist='echo';
const K=kit(53),{M,box,deco,P,wall,door,spot,patch,lamp,prop,mover,chain,stack,rail,deck,stairs,escalator,ladder,locker,table,bin,shelf,pick,rnd,plate,pane,strut,tube,slab,ghost,cyl,drum,counter,cabinet,seats,curtain,fill,duct,culvert}=K;
export const{boxes,beams,movers,ladders,doors,spots,props,patches,lamps,chains,rots}=K;
const PI=Math.PI,Y=UP,F=1,T=M.tile,C=M.concrete;
box(0,-.3,0,54,0,30,M.concrete,{solid:false,tint:.45});
// ---------- platforms, tracks, tunnel mouths ----------
box(4,0,2.8,50,F,9,M.paving,{walk:true,slab:true,tint:.9});box(4,0,17,50,F,23.2,M.paving,{walk:true,slab:true,tint:.9});
for(const[z,s]of[[9,-1],[17,1]]){deco(4,F,Math.min(z,z+s*.5),50,F+.012,Math.max(z,z+s*.5),M.panel,1.3);deco(4,F,Math.min(z+s*.5,z+s*.62),50,F+.014,Math.max(z+s*.5,z+s*.62),M.orange,1.5);deco(4,F-.14,Math.min(z,z-s*.05),50,F,Math.max(z,z-s*.05),C,1.2)}
for(const z of[9.9,11.5,14.3,15.9]){strut([0,.16,z],[54,.16,z],.07,.13,M.steel,1.3)}for(let x=.4;x<54;x+=.75){if(Math.abs(x-27)>21||rnd()<1)for(const z of[10.7,15.1])deco(x,0,z-1.25,x+.26,.09,z+1.25,M.parquet,.5)}
fill(0,0,4,9,0,8,C);fill(50,0,54,9,0,8,C);fill(0,17,4,30,0,8,C);fill(50,17,54,30,0,8,C);
for(const e of[0,1]){const x=e?53:0;box(x,0,9,x+1,8,17,C,{climb:false,tint:.4});for(let i=0;i<26;i++){const a=rnd(),b=9.4+rnd()*7.2;slab([e?52.7-a*.7:1.3+a*.6,(1-a)*1.2,b],[pick(.5,1.3),pick(.3,.8),pick(.5,1.2)],[rnd()*3,rnd(),rnd()],[M.concrete,M.brick,M.tile][i%3],pick(.5,.9))}ghost(e?52.1:.9,0,9.4,e?53:1.8,1.1,16.6,{m:C,climb:false});
  box(e?50:0,4.4,9,e?54:4,8,17,C,{climb:false,solid:true,tint:.7});}                       // the tunnel is lower than the station
// steps from the track to the platforms at both ends
for(const[x,d]of[[5.2,1],[48.8,-1]]){}
const cut=(x0,z0,x1,z1)=>{};                                        // (kept simple: short stairs stand on the track beside each platform end)
for(let k=0;k<5;k++)box(2.6+k*.3,0,7.95,4.05,.2*(k+1),9,C,{walk:true,tint:.9});{const i=boxes.findIndex(b=>b.a[0]===0&&b.a[2]===0&&b.b[0]===4&&b.b[1]===8);boxes.splice(i,1);fill(0,0,4,7.9,0,8,C);box(0,4.4,7.9,4,8,9,C,{climb:false});box(0,0,7.9,1.6,4.4,9,C,{climb:false})}
for(let k=0;k<5;k++)box(49.95,0,17,51.4-k*.3,.2*(k+1),18.05,C,{walk:true,tint:.9});{const i=boxes.findIndex(b=>b.a[0]===50&&b.a[2]===17&&b.b[1]===8);boxes.splice(i,1);fill(50,18.1,54,30,0,8,C);box(50,4.4,17,54,8,18.1,C,{climb:false});box(52.4,0,17,54,4.4,18.1,C,{climb:false})}
// ---------- station walls: white tile, a teal band, the arch overhead ----------
const wallT=(z,gaps,dir)=>{let c=4;for(const[a,b]of[...gaps,[50,50]]){box(c,0,z-.12,a,8,z+.12,T,{climb:false});const f=z+dir*.12;deco(c,F+1.5,Math.min(f,f+dir*.02),a,F+1.72,Math.max(f,f+dir*.02),M.teal,1.2);deco(c,F+2.6,Math.min(f,f+dir*.03),a,F+2.68,Math.max(f,f+dir*.03),M.teal,.9);if(b>a)box(a,F+2.15,z-.12,b,8,z+.12,T,{climb:false}),box(a,0,z-.13,b,F,z+.13,C,{walk:true});c=b}};
wallT(2.68,[[6.45,7.55],[27.4,28.65],[46.45,47.55]],1);wallT(23.32,[[9.45,10.55],[21.45,22.55],[33.45,34.55],[44.45,45.55]],-1);
const arch=(x0,x1)=>{const n=9,R=11.5,cz=13,cy=-3.6,a0=Math.asin(10.2/R);for(let i=0;i<n;i++){const a=-a0+2*a0*(i+.5)/n;slab([(x0+x1)/2,cy+Math.cos(a)*R,cz+Math.sin(a)*R],[x1-x0,.12,2*R*Math.tan(a0/n)+.03],[0,0,a],T,.8)}for(let x=x0+.4;x<x1;x+=3.2)for(let i=0;i<n;i++){const a=-a0+2*a0*(i+.5)/n;slab([x,cy+Math.cos(a)*(R-.12),cz+Math.sin(a)*(R-.12)],[.34,.2,2*R*Math.tan(a0/n)+.02],[0,0,a],C,1)}};
arch(4,16);arch(38,50);ghost(4,7.85,2.6,16,8,23.4,{solid:false,m:T});ghost(38,7.85,2.6,50,8,23.4,{solid:false,m:T});
// ---------- the ticket hall, over the middle of the station ----------
plate(16,2.8,38,23.2,Y-.35,Y,M.lino,[]);box(16,Y+2.9,2.8,38,8,23.2,C,{solid:false,tint:.7});
for(const x of[16,38]){box(x-.12,Y,2.8,x+.12,8,5.4,T,{climb:false});box(x-.12,Y,20.6,x+.12,8,23.2,T,{climb:false});box(x-.12,Y+2.3,5.4,x+.12,8,20.6,T,{climb:false});box(x-.12,Y,x<20?7.2:5.4,x+.12,Y+1,x<20?20.6:18.8,T,{climb:false});}
for(const x of[19,24.5,30,35])for(const z of[8.3,17.7]){box(x-.3,0,z-.3,x+.3,Y-.35,z+.3,T,{climb:false});deco(x-.36,F,z-.36,x+.36,F+.3,z+.36,C,.8)}
for(const x of[7,12,42,47])for(const z of[8.3,17.7]){}
for(let x=9;x<50;x+=5.5)if(x<16||x>38)box(x-.2,0,12.75,x+.2,7.4,13.15,M.steel,{climb:false,tint:.8});for(const x of[19,24.5,30,35])box(x-.2,0,12.75,x+.2,Y-.35,13.15,M.steel,{climb:false,tint:.8});
stairs('x',10.6,1,5.5,7.1,18,true,F);stairs('x',43.4,-1,18.9,20.5,18,true,F);
// turnstiles across the hall, a ticket office, machines, a kiosk
for(let z=6.2;z<20.4;z+=1.55){if(z>12.4&&z<13.6)continue;box(26.2,Y,z-.14,27.6,Y+1,z+.14,M.steel,{tint:1.2});tube([26.9,Y+.82,z+.14],[26.9,Y+.82,z+.9],.022,M.steel,1.6)}
wall('x',22,2.8,7.4,2.9,[[4.3,5.4]],M.plaster,Y);wall('z',7.4,16,22,2.9,[[16.9,20.9,1.05,2.1]],M.plaster,Y);door('x',22,4.85,'metal','ticket office',Y);table(17.6,4.9,1,1,Y,{w:1.8,m:M.parquet,sheet:true});locker(21.4,3.2,0,21.4,4.1,Y);cabinet(18.6,3,20,3.6,1.4,M.steel,1,Y);
{const l=boxes.filter(b=>b.a[2]===5.4&&b.a[1]===Y&&b.b[1]===Y+1);}
for(let i=0;i<5;i++)cabinet(29.4+i*1.0,2.9,30.2+i*1.0,3.6,1.9,M.teal,1.3,Y),deco(29.5+i,Y+1,3.6,30.1+i,Y+1.6,3.62,M.roof,3);
counter(30.4,14,34.4,14.6,1,M.parquet,.8,Y);counter(30.4,16.8,34.4,17.4,1,M.parquet,.8,Y);counter(34,14.6,34.6,16.8,1,M.parquet,.8,Y);box(30.2,Y+2.3,13.8,34.8,Y+2.5,17.6,M.stripe,{solid:false});for(const x of[30.4,34.5])for(const z of[14,17.4])deco(x-.03,Y+1,z-.03,x+.03,Y+2.3,z+.03,M.steel,1);spot('desk',32,14.4,32,15.6,0,'behind the kiosk counter',{y:Y});
seats(20,14,1,4,1,Y,M.parquet,1);seats(20,18.4,1,4,1,Y,M.parquet,1);table(35.8,10.4,1,-1,Y,{w:1.8,sheet:true});bin(36.6,22.4,36.6,21.2,Y);locker(23.6,22.7,PI,23.6,21.8,Y);locker(24.22,22.7,PI,24.22,21.8,Y);locker(24.84,22.7,PI,24.84,21.8,Y);
// the way out: stairs to the street, choked with rubble, a little daylight
wall('z',20.2,28,34.6,2.9,[[29,33.4]],T,Y);for(let i=0;i<34;i++){const a=rnd();slab([29.2+rnd()*4,Y+a*1.9,23.1-a*-.0-(1-a)*1.9],[pick(.4,1.1),pick(.3,.7),pick(.4,1)],[rnd()*3,rnd(),rnd()],[M.concrete,M.brick,M.tile][i%3],pick(.7,1.1))}ghost(28.8,Y,21.3,33.6,Y+2.6,23.2,{m:C,climb:false});lamp(31.2,Y+2.7,20.8,.8,'room',true);
// ---------- the train: three cars, doors open, stopped where the power died ----------
const TF=F+.05;
const car=(x0,x1,dead)=>{const z0=9.35,z1=12.25,b=(a,c,d,e,f,g,m,t,o)=>box(a,c,d,e,f,g,m,{tint:t,...o});
  b(x0,TF-.12,z0,x1,TF,z1,M.lino,.8,{walk:true,slab:true});deco(x0,.55,z0+.1,x1,TF-.12,z1-.1,M.steel,.6);for(const x of[x0+1.6,x1-1.6]){b(x-.9,0,z0+.35,x+.9,.7,z1-.35,M.steel,.6,{climb:false})}
  ghost(x0,0,9.0,x1,TF-.13,z1,{walk:true,climb:true});
  const L=x1-x0,D=[.18,.5,.82].map(f=>x0+L*f),side=(z,open)=>{let c=x0;for(const d of D){const p=d-.65,q=d+.65;b(c,TF,z-.05,p,TF+.85,z+.05,M.panel,1.1,{climb:false});b(c,TF+1.75,z-.05,p,TF+2.35,z+.05,M.panel,1.1,{climb:false});for(let x=c;x<=p+.01;x+=Math.max(.7,(p-c)/Math.max(1,Math.round((p-c)/1.2))))deco(x-.05,TF+.85,z-.045,x+.05,TF+1.75,z+.045,M.panel,.9);ghost(c,TF+.85,z-.05,p,TF+1.75,z+.05,{block:false,climb:false});deco(c,TF+.62,z-.056,p,TF+.8,z+.056,M.teal,1.6);
      if(open)for(const s of[-1,1])deco(d+s*.42-.2,TF,z-.03,d+s*.42+.24*s+(s>0?0:.2),TF+2,z+.03,M.panel,.85);else b(p,TF,z-.04,q,TF+2,z+.04,M.panel,.95,{climb:false});b(p,TF+2,z-.05,q,TF+2.35,z+.05,M.panel,1,{climb:false});c=q}
      b(c,TF,z-.05,x1,TF+.85,z+.05,M.panel,1.1,{climb:false});b(c,TF+1.75,z-.05,x1,TF+2.35,z+.05,M.panel,1.1,{climb:false});ghost(c,TF+.85,z-.05,x1,TF+1.75,z+.05,{block:false,climb:false});deco(c,TF+.62,z-.056,x1,TF+.8,z+.056,M.teal,1.6);for(const x of[c+.05,(c+x1)/2,x1-.05])deco(x-.05,TF+.85,z-.045,x+.05,TF+1.75,z+.045,M.panel,.9)};
  side(z0,true);side(z1,dead);
  b(x0,TF+2.35,z0,x1,TF+2.5,z1,M.panel,.8,{climb:false});for(const s of[z0+.25,z1-.25])strut([x0,TF+2.46,s],[x1,TF+2.46,s],.6,.12,M.panel,.8,false,s<11?.45:-.45);
  for(const x of[x0,x1]){for(const[p,q]of[[z0,10.3],[11.3,z1]])b(x-.05,TF,p,x+.05,TF+2.4,q,M.panel,.9,{climb:false});b(x-.05,TF+2.05,10.3,x+.05,TF+2.4,11.3,M.panel,.9,{climb:false})}
  const S=[[x0+.25,D[0]-.75],[D[0]+.75,D[1]-.75],[D[1]+.75,D[2]-.75],[D[2]+.75,x1-.25]];S.forEach(([p,q],i)=>{for(const[z,o]of[[z0+.1,.45],[z1-.55,.45]]){if(q-p<.5)continue;b(p,TF+.12,z,q,TF+.46,z+o,M.teal,1.1,{block:false});deco(p,TF+.46,o&&z<11?z:z+.38,q,TF+.9,z<11?z+.07:z+.45,M.teal,1)}for(const x of[p,q])tube([x,TF,10.0],[x,TF+2.35,10.0],.018,M.steel,1.9)});
  for(const z of[10.1,11.5])tube([x0+.3,TF+2.05,z],[x1-.3,TF+2.05,z],.015,M.steel,1.9);for(const d of D)box(d-.62,TF-.08,8.96,d+.62,TF,9.4,M.grate,{walk:true});for(const x of D)lamp(x,TF+2.28,10.8,dead?.16:.07,'room');return D};
const D1=car(8,20,false),D2=car(20.5,32.5,true),D3=car(33,45,false);for(const x of[20.25,32.75])box(x-.26,TF-.1,10.2,x+.26,TF,11.4,M.grate,{walk:true});
spot('seat',(D1[0]+D1[1])/2,11.95,(D1[0]+D1[1])/2,10.9,PI,'behind the train seats',{y:TF});spot('seat',(D2[1]+D2[2])/2,9.65,(D2[1]+D2[2])/2,10.7,0,'behind the train seats',{y:TF});spot('seat',(D3[0]+D3[1])/2,11.95,(D3[0]+D3[1])/2,10.9,PI,'behind the train seats',{y:TF});
wall('x',43.2,9.35,12.25,2.35,[[10.25,11.35]],M.panel,TF);locker(44.5,9.75,0,44.5,10.65,TF,'in the driver’s cupboard');           // cab
for(const z of[9.9,11.7])tube([45,1.1,z],[45.06,1.1,z],.14,M.plaster,2);
// ---------- behind the north wall: a service passage with its own way through ----------
box(4,0,.2,50,F,2.56,C,{walk:true,slab:true,tint:.7});box(4,F+2.4,.2,50,8,2.56,C,{climb:false,tint:.6});box(4,0,0,50,8,.2,M.brick,{tint:.6,climb:false});
door('z',7,2.68,'metal','service passage',F);door('z',47,2.68,'metal','service passage',F);duct('z',2.5,2.86,28.02,F);
for(const[y,m,r]of[[F+2.1,M.orange,.09],[F+1.85,M.steel,.07],[F+2.28,M.teal,.06]])tube([4.2,y,.42],[49.8,y,.42],r,m,1);
for(const x of[12.4,13.02,35.4,41.2])locker(x,.5,0,x,1.4,F);stack(20,.9,1.2,1,1.1,F);stack(31.6,.86,1.3,.9,1.3,F);cabinet(24.4,.22,25.8,.7,1.9,M.steel,1.1,F);culvert('x',15,19,1.74,M.steel,1,F);boxes.at(-1);
// ---------- behind the south wall: rooms ----------
box(4,0,23.44,50,F,29.8,C,{walk:true,slab:true,tint:.75});box(4,F+2.7,23.44,50,8,29.8,C,{climb:false,tint:.6});box(4,0,29.8,50,8,30,M.brick,{tint:.6,climb:false});
door('z',10,23.32,'metal','staff room',F);door('z',22,23.32,'rust','pump room',F);door('z',34,23.32,'metal','signal room',F);door('z',45,23.32,'rust','store',F);
for(const[x,g]of[[16,[[27.4,28.5]]],[28,[[26.4,27.65,0,1.3]]],[40,[[24.9,26]]]])wall('x',x,23.44,29.8,2.7,g,M.brick,F,.8);door('x',16,27.95,'metal','staff room',F);door('x',40,25.45,'metal','store',F);duct('x',26.4,30,27.02,F);
table(7,26.6,0,-1,F,{w:2,m:M.parquet,sheet:true});locker(4.6,24.4,PI/2,5.5,24.4,F);locker(4.6,25.02,PI/2,5.5,25.02,F);box(11.6,F,28.6,13.8,F+.8,29.5,M.cloth,{tint:.8});counter(4.4,29,8.4,29.6,.95,M.steel,1.1,F);locker(15.45,24.4,-PI/2,14.55,24.4,F);
for(const x of[18.6,20.6]){box(x-.7,F,27.8,x+.7,F+.3,29.2,C);drum('z',27.9,29,x,F+.85,.45,M.teal,1.2);tube([x,F+1.3,28.4],[x,F+2.7,28.4],.12,M.steel,1)}spot('pump',19.6,28.5,19.6,27.2,PI,'between the pumps',{y:F});cyl(24.8,28.6,.75,F,F+2.3,M.hull,1.2);bin(24.6,24.4,23.2,24.4,F);patch('water',16.6,24,22.6,26.8,F);
for(const x of[31.4,34])cabinet(x,29,x+1.9,29.7,2,M.steel,1.1,F);for(let i=0;i<16;i++)deco(31.6+(i%8)*.56+(i%8>2?.0:0),F+.6+(i>>3)*.5,28.96,31.7+(i%8)*.56,F+.68+(i>>3)*.5,29,i%3?M.orange:M.plaster,3);table(37.6,27.4,1,-1,F,{w:2});locker(28.65,24.6,PI/2,29.55,24.6,F);
shelf(41.4,28.9,48.8,29.5,2,.7,M.steel,F);shelf(42.6,26.2,46.8,26.7,2,.6,M.steel,F);table(48.8,25.4,1,-1,F,{w:1.8,sheet:true});stack(41,24.2,1.2,1.1,1,F);
// ---------- on the platforms ----------
for(const x of[17.6,22,33,40])seats(x,3.3,0,4,1,F,M.parquet,1);for(const x of[7.4,14,26.6,37])seats(x,22.7,0,4,-1,F,M.parquet,1);cabinet(24,2.9,25,3.7,1.95,M.orange,1,F);cabinet(30.4,22.3,31.4,23.1,1.95,M.teal,1.3,F);
counter(42.6,4.6,46,5.1,1,M.parquet,.8,F);counter(42.6,3,43.1,4.6,1,M.parquet,.8,F);box(42.4,F+2.3,2.9,46.2,F+2.45,5.3,M.orange,{solid:false});spot('desk',44.6,4.85,44.6,3.7,PI,'behind the news stand',{y:F});bin(16.8,4,16.8,99);spots.pop();boxes.pop();
bin(5,21.6,6.4,21.6,F);bin(48.8,4.2,47.4,4.2,F);table(12.2,19.4,0,1,F,{w:1.9,sheet:true});table(30,5.6,0,-1,F,{w:1.8});locker(39.2,22.9,PI,39.2,22,F);
for(const[x,z]of[[18,3],[29.4,3],[36.4,3]])deco(x,F+1.1,2.8,x+1.4,F+2.4,2.84,[M.stripe,M.cloth,M.plaster][Math.floor(x)%3],1.1);for(const x of[11,20,29,38])deco(x,F+1,23.16,x+1.5,F+2.4,23.2,[M.plaster,M.stripe,M.parquet][x%3],1.1);
// ---------- things to push and kick ----------
for(const[x,z]of[[14.4,8],[33.6,18.4],[21,22]])mover('crate',x,z,F);for(const[x,z]of[[27.6,6.4],[9.4,18.6],[36.4,5]])mover('cart',x,z,F);for(const[x,z]of[[45.8,21.4],[23.4,18.6]])mover('barrel',x,z,F);mover('barrel',6.4,15);mover('crate',47,14.8);mover('cart',29.6,11.0,Y);mover('crate',24.4,10,Y);
patch('water',12,13.2,22,16.6);patch('water',30,13.4,37,16.4);patch('water',4.4,9.4,7.4,12);patch('glass',10.4,3.4,12.8,5,F);patch('glass',30.6,19.8,33,21.4,F);patch('glass',17,9.6,19.4,20.4-8.4,TF);patch('metal',20.4,.4,26,2.4,F);patch('glass',29,18.2,32,19.8,Y);patch('water',38.6,3.2,41.6,5.4,F);
export const surfaceAt=surfaces(patches);
for(const[x,z]of[[8.4,14.6],[25.4,15],[41,15.4],[48,11]])prop('can',x,z);for(const[x,z]of[[33.4,15.6],[17.4,14]])prop('bottle',x,z);prop('box',45.6,14);
chain(22,1.5,2.2,F);chain(9.4,8.2,3.2,99);chains.pop();chain(24.8,14,2.7,Y);chain(43.6,14.6,4.2);
// ---------- light: most of it is dead ----------
for(const[x,z]of[[7.6,6],[13.4,7.8],[21,6],[27.4,7],[33.6,6],[41.4,7],[47,6.6],[7.6,20],[14,19],[21,20],[27.6,19],[34,20],[40.6,21.6],[47.4,20]])lamp(x,x>16&&x<38?3.95:5.4,z,x%3<1?.12:.34,'room');
for(const[x,z]of[[18.6,11],[24,5.6],[24,12],[24,19],[31,9.4],[35.6,14.4],[35.4,6],[19,5]])lamp(x,Y+2.75,z,.24,'room');
for(const x of[7,18,29,40,47])lamp(x,F+2.3,1.4,.24,'room');for(const[x,z]of[[7.4,27],[12.6,26],[22,26.6],[33.4,26],[44.4,25]])lamp(x,F+2.6,z,.26,'room');
for(const[x,y,z]of[[4.5,4,13],[49.5,4,13],[16.4,6.9,13],[37.6,6.9,13],[27,3.9,3.2],[27,3.9,22.8],[2.6,3.6,13],[51.4,3.6,13],[22,3.4,29.4],[31,Y+2.6,22]])lamp(x,y,z,.8,'red');
export const look={tone:[1,.86,.66],room:[.95,.98,.80],fog:.014,up:99};
export const bake={rr:130};
export const beat={first:30,gap:36,rnd:24,list:['rumble','outage','rumble','crash']};
export const placeAt=namer([[16,2,38,24,'the ticket hall',4],[4,0,50,2.68,'the service passage'],[4,23.3,16,30,'the staff room'],[16,23.3,28,30,'the pump room'],[28,23.3,40,30,'the signal room'],[40,23.3,50,30,'the store'],[8,9.3,45,12.3,'the train',.9],[4,2.6,27,9,'the north platform, west end'],[27,2.6,50,9,'the north platform, east end'],[4,17,27,23.4,'the south platform, west end'],[27,17,50,23.4,'the south platform, east end']],'the tracks');
export const START={hunt:[48.6,21.6,-PI/2,F],hide:[[15.4,7.8,F],[25,20.6,F],[18,18.6,F],[31,7.6,F],[22.6,4.8,F],[10.4,21.2,F],[27.4,18,F]]};
