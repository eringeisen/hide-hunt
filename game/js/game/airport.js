// The Airport: a dead terminal in a storm. Baggage hall below, gates above, two airliners on the wet apron, a control tower.
// Then the power goes. Fifteen seconds of darkness, red emergency lights, and the security shutters start to come down.
// y 0 is the apron and the baggage hall, y 4 the departure hall.
import{kit,surfaces,namer,MAT}from'./kit.js';
export{MAT};
export const SIZE={x:72,y:13,z:46},UP=4,low=true,twist='shutters';
const K=kit(211),{M,box,deco,P,wall,door,spot,patch,lamp,prop,mover,chain,stack,rail,deck,stairs,escalator,ladder,locker,table,bin,shelf,car,pick,rnd,plate,pane,strut,tube,slab,ghost,cyl,drum,counter,cabinet,seats,bed,curtain,fill,duct,culvert,gate}=K;
export const{boxes,beams,movers,ladders,doors,spots,props,patches,lamps,chains,rots,gates}=K;
const PI=Math.PI,Y=UP,H=3.76,C=M.render,FL=3;                       // FL: the cabin floor of the aircraft
const N0=.3,F0=22,X0=1,X1=62;                                       // the terminal
box(0,-.3,0,72,0,46,M.asphalt,{solid:false,tint:.9});deco(X0,0,N0,X1,.006,F0,M.concrete,.95);
// ---------- outside edges: blast fences and dark hangars ----------
box(0,0,0,X0,9,24,C,{climb:false,tint:.7});box(0,0,0,72,9,N0,C,{climb:false,tint:.7});box(X1,0,0,72,6.5,19,C,{climb:false,tint:.6});
for(let x=0;x<72;x+=2.4){slab([x+1.2,1.6,45.7],[2.3,.06,3.4],[0,PI/2-.25,0],M.corrugated,.9)}for(let x=0;x<72;x+=2.4)slab([x+1.2,1.7,45.6],[2.3,3.4,.08],[0,0,-.2],M.corrugated,1);ghost(0,0,45.2,72,3.4,46,{climb:false,m:M.corrugated});
for(let z=24;z<45;z+=2.4){slab([.35,1.7,z+1.2],[2.3,3.4,.08],[PI/2,0,.2],M.corrugated,1);slab([71.65,1.7,z+1.2],[2.3,3.4,.08],[PI/2,0,-.2],M.corrugated,1)}ghost(0,0,24,.7,3.4,46,{climb:false,m:M.corrugated});ghost(71.3,0,19,72,3.4,46,{climb:false,m:M.corrugated});
// ---------- the terminal shell ----------
const holes=[[24.6,9.3,30.6,10.7],[36.4,12.3,42.4,13.7],[56.4,1.2,57.8,6.6],[3.4,17.6,8.8,19]];
plate(X0,N0,X1,F0,H,Y,M.lino,holes,{tint:1});
// ground floor face to the apron: doors big enough for baggage tugs
wall('z',F0-.1,X0,X1,H,[[6,10,0,3],[22.4,23.6],[33,37,0,3],[52,53.2]],C,0,.95,.14);door('z',23,F0-.1,'metal','baggage hall');door('z',52.6,F0-.1,'rust','workshop');gate('z',8,F0-.1,4,3);gate('z',35,F0-.1,4,3);
// upper floor: glass from end to end, with openings for the two jet bridges
const G1=16.25,G2=46.25;
{const g=[[G1-1.1,G1+1.1],[G2-1.1,G2+1.1]];let c=X0;for(const[a,b]of[...g,[X1,X1]]){pane('z',F0-.1,c,a,Y+.5,Y+4.2,2.2);box(c,Y,F0-.2,a,Y+.5,F0,M.panel,{climb:false});c=b}for(const[a,b]of g)box(a,Y+2.45,F0-.2,b,Y+4.2,F0,M.panel,{climb:false});}
for(let x=X0+.1;x<=X1;x+=5.08)box(x-.12,Y,F0-.34,x+.12,Y+4.6,F0-.04,M.steel,{climb:false,tint:1});box(X1-.2,Y,N0,X1,Y+4.6,F0,C,{climb:false});box(X0,Y,N0,X0+.12,Y+4.6,F0,C,{climb:false});box(X0,Y,N0,X1,Y+4.6,N0+.12,C,{climb:false});
{const n=boxes.length;plate(X0,N0,X1,F0+.8,Y+4.5,Y+4.7,M.panel,[[8,8,14,14],[24,8,30,14],[42,8,52,14]]);for(const b of boxes.slice(n))b.solid=b.walk=b.slab=false,b.tint=.7}for(const[a,b]of[[8,14],[24,30],[42,52]])for(let x=a;x<=b;x+=1.5)strut([x,Y+4.6,8],[x,Y+4.6,14],.05,.12,M.steel,.8);
for(let x=4;x<60;x+=8){if(Math.abs(x-28)<3)continue;for(const z of[7,15.6])cyl(x+.6,z,.32,Y,Y+4.5,M.panel,1.1)}
// ---------- upstairs: check-in, security, gates ----------
// the two dividing walls each have a pair of shuttered openings; the staff corridor along the back never shuts
wall('x',20,N0,F0-.2,4.5,[[1,2.1],[5.6,9.2,0,2.7],[14,17.6,0,2.7]],M.panel,Y,1);wall('x',43.4,N0,F0-.2,4.5,[[1,2.1],[5.6,9.2,0,2.7],[14.6,18.2,0,2.7]],M.panel,Y,1);
gate('x',20,7.4,3.6,2.7,false,Y);gate('x',20,15.8,3.6,2.7,false,Y);gate('x',43.4,7.4,3.6,2.7,false,Y);gate('x',43.4,16.4,3.6,2.7,false,Y);gate('z',G1,F0-.1,2.2,2.4,false,Y);gate('z',G2,F0-.1,2.2,2.4,false,Y);
wall('z',3,X0,X1,4.5,[[9,10.1],[16.6,17.7],[28.4,29.5],[38,39.1],[48,49.1],[59.4,60.5]],C,Y);for(const[x,n]of[[9.55,'staff corridor'],[28.95,'staff corridor'],[48.55,'staff corridor'],[59.95,'staff corridor']])door('z',x,3,'metal',n,Y);door('x',20,1.55,'metal','staff corridor',Y);door('x',43.4,1.55,'metal','staff corridor',Y);
for(const x of[5,13,24.4,33,46.4,52])lamp(x,Y+3.6,1.6,.2,'room');locker(3,.72,0,3,1.62,Y);locker(3.62,.72,0,3.62,1.62,Y);locker(34,.72,0,34,1.62,Y);locker(34.62,.72,0,34.62,1.62,Y);cabinet(23,.5,24.6,1.1,1.9,M.steel,1,Y);stack(51,1.2,1.2,1.2,1.1,Y);
// check-in: a long row of desks, belts behind them
for(let i=0;i<4;i++){const x=4+i*3.2;box(x-1.1,Y,5.6,x+.6,Y+1.05,6.2,M.panel,{tint:1.1});deco(x-1.14,Y+1.05,5.55,x+.64,Y+1.1,6.25,M.steel,1.3);box(x+.6,Y,5.2,x+1.4,Y+.4,6.6,M.steel,{block:false});deco(x+.65,Y+.4,5.2,x+1.35,Y+.43,6.6,M.roof,1.4);deco(x-.9,Y+2.5,3.14,x+.5,Y+3.2,3.2,M.roof,2.6);if(i!==1)spot('desk',x-.3,5.9,x-.3,4.7,PI,'behind the check-in desk',{y:Y})}
for(const[a,b]of[[2.6,8.6],[10.5,15.6]]){box(a,Y,3.3,b,Y+.4,4.1,M.steel,{block:false});deco(a,Y+.4,3.35,b,Y+.43,4.05,M.roof,1.4)}
for(const[x,z]of[[4.6,9],[7.6,9],[10.6,9],[4.6,10.6],[7.6,10.6],[10.6,10.6]]){tube([x,Y,z],[x,Y+.95,z],.03,M.steel,1.5);tube([x,Y,z],[x,Y+.04,z],.16,M.steel,1.2)}for(const z of[9,10.6])strut([4.6,Y+.88,z],[10.6,Y+.88,z],.012,.05,M.orange,1.2);
seats(5,13.4,0,5,1,Y,M.teal,1);seats(5,14.4,0,5,-1,Y,M.teal,1);seats(11.6,13.4,0,5,1,Y,M.teal,1);cabinet(1.2,8,2,9,1.95,M.orange,1,Y);cabinet(1.2,9.1,2,10.1,1.95,M.teal,1.2,Y);bin(18.6,12,18.6,13.2,Y);table(17.4,4.6,0,1,Y,{w:1.8,sheet:true});
counter(12,17.6,16,18.2,1,M.parquet,.8,Y);counter(12,20.6,16,21.2,1,M.parquet,.8,Y);counter(12,18.2,12.5,20.6,1,M.parquet,.8,Y);box(11.7,Y+2.4,17.3,16.3,Y+2.55,21.4,M.stripe,{solid:false});for(const x of[12,15.9])for(const z of[17.7,21.1])deco(x-.03,Y+1,z-.03,x+.03,Y+2.4,z+.03,M.steel,1);spot('desk',13.6,17.9,13.6,19.2,0,'behind the coffee counter',{y:Y});
// security: arches, belts, trays
for(const z of[7.4,15.6]){for(const s of[-.55,.55])box(25.2,Y,z+s-.09,25.8,Y+2.2,z+s+.09,M.panel,{climb:false,tint:1.2});box(25.2,Y+2.2,z-.64,25.8,Y+2.45,z+.64,M.panel,{climb:false,tint:1.2});box(22.6,Y,z+1.0,24.6,Y+.75,z+1.7,M.steel,{block:false});box(24.6,Y,z+.95,26.4,Y+1.45,z+1.75,M.panel,{climb:false});box(26.4,Y,z+1.0,28.6,Y+.75,z+1.7,M.steel,{block:false});for(const x of[23,23.7,27.2])deco(x,Y+.76,z+1.08,x+.5,Y+.86,z+1.6,M.plaster,1);for(const q of[24.6,26.4])deco(q-.01,Y+.76,z+1.1,q+.01,Y+1.3,z+1.6,M.roof,1.5)}
rail('z',9.27,24.6,30.6,Y);rail('z',10.73,24.6,30.6,Y);rail('x',24.57,9.3,10.7,Y);rail('z',12.27,36.4,42.4,Y);rail('z',13.73,36.4,42.4,Y);rail('x',42.43,12.3,13.7,Y);
escalator('x',24.6+6.0,-1,9.4,10.6,20);boxes;
for(const x of[32.6,37.6])seats(x,18.6,0,5,-1,Y,M.teal,1);seats(32.6,19.6,0,5,1,Y,M.teal,1);counter(32,4,38,4.6,1,M.panel,1.1,Y);for(const x of[33,34.6,36.2,37.8])deco(x-.5,Y+1.5,3.12,x+.5,Y+2.6,3.16,M.stripe,1);shelf(32.6,6.8,36.6,7.3,1.8,.8,M.steel,Y);shelf(32.6,9,36.6,9.5,1.8,.8,M.steel,Y);table(40.6,5,0,1,Y,{w:1.9,sheet:true});locker(42.95,10.4,-PI/2,42.05,10.4,Y);spot('desk',35,4.3,35,5.5,0,'behind the shop counter',{y:Y});
table(28.6,19.6,1,-1,Y,{w:1.9});bin(21.4,12,21.4,13.2,Y);stack(31.4,14.4,1.2,1.2,1.1,Y);
// gates
for(const[z,f]of[[8,1],[9,-1],[12.4,1],[13.4,-1]])for(const x of[48.4,53.4])seats(x,z,0,6,f,Y,M.teal,1);counter(48.4,19.6,51,20.2,1.1,M.panel,1.1,Y);counter(41.0-.6,19.8,42.6,20.4,1.1,M.panel,1.1,Y);spot('desk',49.7,19.9,49.7,18.7,PI,'behind the gate desk',{y:Y});deco(44.6,Y+2.6,F0-.5,47.4,Y+3.2,F0-.42,M.roof,2.6);deco(14.6,Y+2.6,F0-.5,17.4,Y+3.2,F0-.42,M.roof,2.6);
cabinet(60.6,8,61.6,9,1.95,M.orange,1,Y);cabinet(60.6,9.1,61.6,10.1,1.95,M.teal,1.2,Y);table(58.6,17.6,0,1,Y,{w:2,sheet:true});locker(61.4,13,-PI/2,60.5,13,Y);locker(61.4,13.62,-PI/2,60.5,13.62,Y);bin(56.6,20.9,56.6,19.7,Y);rail('x',56.37,1.2,6.6,Y);
{const i=boxes.length;}
// departure boards, dead
for(const[x,z]of[[12,11.6],[32,12],[54,10.8]]){for(const s of[-1,1])tube([x+s*1.4,Y+3.5,z],[x+s*1.4,Y+4.5,z],.03,M.steel,1);box(x-2,Y+2.7,z-.1,x+2,Y+3.6,z+.1,M.roof,{solid:false,tint:1.2});for(let i=0;i<5;i++)deco(x-1.85,Y+2.8+i*.15,z+.1,x-1.85+pick(1.2,3.4),Y+2.87+i*.15,z+.11,M.orange,rnd()<.3?1.6:.5)}
// ---------- stairs and escalators ----------
stairs('z',7.2,-1,56.45,57.75,20);rail('x',57.83,1.2,6.6,Y);rail('z',6.63,56.4,57.8,Y);escalator('x',36.4,1,12.4,13.6,20);
stairs('x',9.4,-1,17.65,18.95,20);rail('z',17.57,3.4,8.8,Y);rail('z',19.03,3.4,8.8,Y);rail('x',8.83,17.6,19,Y);
// ---------- below: baggage hall, workshop, plant ----------
wall('x',43,N0,F0-.2,H,[[3,4.1],[10,11.25,0,1.3],[17,18.1]],M.brick,0,.8);door('x',43,3.55,'metal','workshop corridor');door('x',43,17.55,'metal','workshop');wall('x',11.4,N0,14,H,[[6,7.1]],M.brick,0,.8);wall('z',14,X0,11.4,H,[[3,4.1]],M.brick,0,.8);door('x',11.4,6.55,'metal','lost luggage');door('z',3.55,14,'rust','lost luggage');duct('x',41.2,44.8,10.62,0);
for(const x of[14,22,31,38])for(const z of[5.4,16])box(x-.25,0,z-.25,x+.25,H,z+.25,M.concrete,{climb:false});
const belt=(x0,z0,x1,z1,y=.55)=>{const ew=x1-x0>z1-z0;box(x0,0,z0,x1,y,z1,M.steel,{hide:true,block:false});deco(x0,y-.14,z0,x1,y,z1,M.roof,1.5);for(const s of[0,1])ew?deco(x0,y-.22,s?z1-.05:z0,x1,y+.05,s?z1:z0+.05,M.steel,1.2):deco(s?x1-.05:x0,y-.22,z0,s?x1:x0+.05,y+.05,z1,M.steel,1.2);const L=ew?x1-x0:z1-z0;for(let u=.3;u<L;u+=1.6)ew?deco(x0+u,0,z0+.1,x0+u+.08,y-.14,z1-.1,M.steel,.7):deco(x0+.1,0,z0+u,x1-.1,y-.14,z0+u+.08,M.steel,.7)};
const bag=(x,z,y)=>{const w=pick(.5,.8),h=pick(.35,.6),d=pick(.25,.4);deco(x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,[M.cloth,M.teal,M.orange,M.roof,M.hull][Math.floor(rnd()*5)],pick(.8,2));deco(x-.1,y+h,z-.02,x+.1,y+h+.05,z+.02,M.steel,1)};
belt(13,3.2,23.4,4.2);belt(22.4,4.2,23.4,8.2);belt(13,7.2,22.4,8.2);belt(26,14.6,40,15.6);belt(33,1.4,34,14.6-2.2);belt(13,11.6,21,12.6);for(let i=0;i<26;i++){const[a,b,c,d]=[[13,3.4,23,4],[13,7.4,22,8],[26,14.8,40,15.4],[13,11.8,21,12.4]][i%4];bag(a+rnd()*(c-a),b+rnd()*(d-b),.55)}
for(const[x,z]of[[17,3.7],[30,15.1],[16,12.1]])spot('table',x,z,x,z+1.05,0,'under the baggage belt',{});for(const z of[2.9,6])0;
shelf(1.2,1.2,1.8,8,2.2,.9);shelf(3.4,3,8.6,3.6,2.2,.9);shelf(3.4,6,8.6,6.6,2.2,.9);shelf(3.4,9,8.6,9.6,2.2,.9);table(9.4,12.2,0,-1,0,{w:1.8,sheet:true});locker(10.95,1.2,-PI/2,10.05,1.2);locker(10.95,1.82,-PI/2,10.05,1.82);
for(const[x,z]of[[26.6,3],[28.6,3.4],[27.4,18.6],[15,18.6],[38.6,19.4]])stack(x,z,1.4,1.3,pick(1,1.8));bin(40.6,1.4,40.6,2.6);locker(24.9,.62,0,24.9,1.52);locker(25.5,.62,0,25.5,1.52);table(37.4,4.2,1,1,0,{w:2,sheet:true});table(19.4,20.6,0,-1,0,{w:2});culvert('z',4.6,11,30.25,M.panel,.9);
// workshop side
wall('z',9,43.2,X1,H,[[47,48.1],[59.6,60.7]],M.brick,0,.8);wall('x',54,9,F0-.2,H,[[14,15.1]],M.brick,0,.8);door('z',47.55,9,'metal','workshop');door('x',54,14.55,'rust','plant room');door('z',60.15,9,'metal','plant room');
for(const x of[44.6,45.22,49,52.4])locker(x,.62,0,x,1.52);seats(45.2,8.4,0,4,-1);table(52.6,8.2,0,-1,0,{w:1.8});cabinet(53.6,.4,55.6,1.1,1.9,M.steel,1.1);
table(46.4,13,0,1,0,{w:2.2,top:[[-.7,.05,.5,.26,.28,M.orange,.8],[.5,0,.34,.2,.3,M.steel,1]]});table(50.4,20.8,0,-1,0,{w:2.2,sheet:true});shelf(43.3,12.8,43.8,16.4,2.1,.7);drum('x',48,51.6,16.6,.95,.72,M.panel,1);for(let i=0;i<9;i++){const a=i*PI/4.5;strut([48,.95,16.6],[48,.95+Math.cos(a)*.62,16.6+Math.sin(a)*.62],.12,.03,M.steel,1.4)}box(48.3,0,16.1,51.3,.35,17.1,M.steel);stack(52.8,10.4,1.3,1.3,1.2);locker(53.6,19,-PI/2,52.7,19);
for(const z of[11.4,13.6])drum('x',57,60.6,z,1,.75,M.teal,1.1),box(57.6,0,z-.5,60,.35,z+.5,M.concrete);spot('pump',58.8,12.5,56.2,12.5,-PI/2,'between the chillers');cyl(60.4,19.8,.9,.1,2.8,M.panel,.9);cyl(57.6,20,.7,.1,2.5,M.hull,1.3);locker(54.45,18,PI/2,55.35,18);for(const[y,m]of[[3.4,M.orange],[3.2,M.teal]])tube([43.4,y,9.5],[61.6,y,9.5],.09,m,1);
// ---------- two airliners, and the bridges to them ----------
const plane=(cx,t,tint)=>{
  const R=1.95,cy=FL+.95,z0=27.4,z1=42.6,Dz=29.6,n=14;                                          // nose towards the terminal
  // cabin: floor, sides, ceiling you can hide between
  box(cx-1.6,FL-.14,z0+.6,cx+1.6,FL,z1-.6,M.cloth,{walk:true,slab:true,tint:1.2});
  for(const s of[-1,1]){const g=s<0?[[Dz-.55,Dz+.55]]:[[40-.55,40+.55]];let c=z0+.6;const x=cx+s*1.62;for(const[a,b]of[...g,[z1-.6,z1-.6]]){box(Math.min(x,x+s*.1),FL-.14,c,Math.max(x,x+s*.1),FL+.85,a,M.panel,{climb:false,tint:1.1});box(Math.min(x,x+s*.1),FL+1.25,c,Math.max(x,x+s*.1),FL+2.1,a,M.panel,{climb:false,tint:1.1});for(let q=c;q<a;q+=.62)box(Math.min(x,x+s*.1),FL+.85,q,Math.max(x,x+s*.1),FL+1.25,Math.min(a,q+.34),M.panel,{climb:false,tint:1.1});ghost(Math.min(x,x+s*.1),FL+.85,c,Math.max(x,x+s*.1),FL+1.25,a,{block:false,climb:false});if(b>a)box(Math.min(x,x+s*.1),FL+2.02,a,Math.max(x,x+s*.1),FL+2.1,b,M.panel,{climb:false});c=b}}
  box(cx-1.6,FL+2.1,z0+.6,cx+1.6,FL+2.18,z1-.6,M.panel,{climb:false,tint:.9});for(const s of[-1,1])box(cx+s*1.2-.4,FL+1.55,z0+3.6,cx+s*1.2+.4,FL+2.02,z1-3,M.panel,{climb:false,solid:false,tint:1});
  for(const z of[z0+.55,z1-.65])box(cx-1.6,FL-.14,z,cx+1.6,FL+2.1,z+.1,M.panel,{climb:false,tint:1});
  // the skin: long panels round the cabin, leaving the doors and windows
  for(let i=0;i<n;i++){const a=(i+.5)*2*PI/n,w=2*R*Math.tan(PI/n)+.02,p=[cx+Math.sin(a)*R,cy+Math.cos(a)*R],side=Math.abs(Math.sin(a))>.86;if(side)continue;slab([p[0],p[1],(z0+z1)/2],[z1-z0,.05,w],[PI/2,0,a],Math.abs(Math.cos(a))<.55&&Math.cos(a)<0?t:M.panel,Math.cos(a)<-.5?.8:1.25)}
  for(const s of[-1,1])for(const[y0,y1]of[[FL-.55,FL-.14],[FL+2.1,FL+2.3]])deco(cx+s*1.72-.06,y0,z0,cx+s*1.72+.06,y1,z1,y0<FL?t:M.panel,1.2);
  // nose and tail
  for(let k=0;k<6;k++){const r=R*Math.sqrt(1-Math.pow(k/6,2)),r2=R*Math.sqrt(Math.max(.02,1-Math.pow((k+1)/6,2)));tube([cx,cy-.12*k*.5,z0-k*.42],[cx,cy-.12*k*.5,z0-(k+1)*.42-.02],(r+r2)/2,M.panel,1.2)}for(const s of[-1,0,1])slab([cx+s*.75,cy+.75,z0-.72],[.66,.42,.06],[s*-.5,0,.75],M.roof,2);
  for(let k=0;k<7;k++){const r=R*(1-k/8);if(z1+k*.42>45)break;tube([cx,cy+.1*k,z1+k*.42],[cx,cy+.1*k,z1+(k+1)*.42+.02],r*.97,M.panel,1.2)}slab([cx,cy+3.4,z1+.9],[.18,3.6,2.4],[0,0,-0],t,1.3);for(const s of[-1,1])slab([cx+s*1.9,cy+.9,z1+1.3],[3,.1,1.4],[s*.25,0,0],M.panel,1.1);
  ghost(cx-1.5,FL-.75,z0-2.2,cx+1.5,FL+2.2,z0+.5,{climb:false,m:M.panel});ghost(cx-1.4,FL-.4,z1-.5,cx+1.4,FL+2.2,45.2,{climb:false,m:M.panel});ghost(cx-1.3,FL-.85,z0,cx+1.3,FL-.2,z1,{climb:false,m:M.panel});
  // wings, engines, wheels
  for(const s of[-1,1]){for(let k=0;k<3;k++)slab([cx+s*(2.9+k*2.1),FL-.35+k*.1,34.6+k*.75],[2.2,.24-.05*k,3.5-k*.7],[s*-.32,s*.05,0],M.panel,1.1);ghost(cx+s*4.6-2.9,FL-.5,33.2,cx+s*4.6+2.9,FL-.2,36.6,{climb:false,m:M.panel});drum('z',32,35,cx+s*4.4,FL-1.45,.72,M.panel,1.1);tube([cx+s*4.4,FL-1.45,31.95],[cx+s*4.4,FL-1.45,32.02],.62,M.roof,1);tube([cx+s*4.4,FL-1.45,31.9],[cx+s*4.4,FL-1.45,32],.16,M.steel,1.4);strut([cx+s*4.4,FL-.8,33.4],[cx+s*4.4,FL-.4,34],.14,.4,M.panel,1);
    for(const z of[35.4,36.2])tube([cx+s*1.5-.16,.46,z],[cx+s*1.5+.16,.46,z],.46,M.roof,1.1);strut([cx+s*1.5,.5,35.8],[cx+s*1.3,FL-.5,35.8],.16,.16,M.steel,1.2);ghost(cx+s*1.5-.2,0,35,cx+s*1.5+.2,.9,36.6)}
  for(const s of[-.16,.16])tube([cx+s-.08,.34,28.6],[cx+s+.08,.34,28.6],.34,M.roof,1.1);strut([cx,.4,28.6],[cx,FL-.5,28.6],.12,.12,M.steel,1.2);ghost(cx-.3,0,28.3,cx+.3,.68,28.9);
  // rows of seats, some torn out
  for(let k=0;k<11;k++){const z=31.4+k*.86;for(const s of[-1,1]){if(rnd()<.14||(s>0&&Math.abs(z-40)<.75))continue;const a=cx+s*.42,b=cx+s*1.55;box(Math.min(a,b),FL,z-.25,Math.max(a,b),FL+.45,z+.22,t,{tint:.9,block:false});box(Math.min(a,b),FL,z+.2,Math.max(a,b),FL+1.12,z+.32,t,{tint:1,climb:false})}}
  spot('seat',cx-1,31.85,cx,31.85,PI/2,'between the aircraft seats',{y:FL});spot('seat',cx+1,35.3,cx,35.3,-PI/2,'between the aircraft seats',{y:FL});spot('seat',cx-1,38.75,cx,38.75,PI/2,'between the aircraft seats',{y:FL});locker(cx+1.3,30.2,-PI/2,cx+.45,30.2,FL,'in the galley cupboard');cabinet(cx-1.6,28.1,cx-.5,28.7,1.9,M.steel,1.3,FL);spots.at(-1);
  for(const z of[29.6,33.4,37.2,41])lamp(cx,FL+2,z,.16,'room');
  // the bridge from the gate: down a few steps, then across to the door
  const bx=cx-2.75;box(cx-1.05,Y-.2,F0,cx+1.05,Y,24.4,M.lino,{walk:true,slab:true});box(cx-1.15,Y-.2,F0,cx-1.05,Y+2.5,24.4,M.panel,{climb:false});box(cx+1.05,Y-.2,F0,cx+1.15,Y+2.5,24.4,M.panel,{climb:false});box(cx-1.15,Y+2.4,F0,cx+1.15,Y+2.5,25.6,M.panel,{climb:false});
  box(cx-3.75,Y-.2,24.2,cx+1.05,Y,25.5,M.lino,{walk:true,slab:true});box(cx-3.85,Y-.2,25.5,cx-3.75,Y+2.5,24.1+1.4,M.panel,{climb:false});box(cx+1.05,Y-.2,24.4,cx+1.15,Y+2.5,25.6,M.panel,{climb:false});box(cx-1.75,Y-.2,25.5,cx+1.15,Y+2.5,25.6,M.panel,{climb:false});box(cx-3.85,Y-.2,24.1,cx-1.15,Y+2.5,24.2,M.panel,{climb:false});box(cx-3.85,Y+2.4,24.1,cx-1.15,Y+2.5,30.4,M.panel,{climb:false});
  for(let k=0;k<5;k++)box(cx-3.75,Y-.4-k*.2,25.5+k*.34,cx-1.75,Y-.2-k*.2+.0,25.5+(k+1)*.34,M.grate,{walk:true});box(cx-3.75,FL-.2,27.1,cx-1.75,FL,30.3,M.lino,{walk:true,slab:true});box(cx-3.85,FL-.2,24.1,cx-3.75,Y+2.5,30.4,M.panel,{climb:false});box(cx-1.75,FL-.2,25.5,cx-1.65,Y+2.5,Dz-.6,M.panel,{climb:false});box(cx-3.85,FL-.2,30.3,cx-1.7,Y+2.5,30.4,M.panel,{climb:false});
  for(const[x,z]of[[cx-2.75,24.6],[cx-2.75,29.8],[cx,23]]){box(x-.22,0,z-.22,x+.22,FL-.25,z+.22,M.steel,{climb:false})}lamp(cx,Y+2.3,23.6,.18,'room');lamp(bx,Y+2.3,27.6,.18,'room');
  // steps down to the apron at the back
  stairs('x',cx+6.6,-1,39.45,40.55,15);box(cx+1.6,FL-.1,39.4,cx+2.12,FL,40.6,M.grate,{walk:true});rail('z',39.43,cx+1.75,cx+2.1,FL);rail('z',40.57,cx+1.75,cx+2.1,FL)};
plane(G1,M.orange,1);plane(G2,M.teal,1);
// ---------- the apron ----------
for(const cx of[G1,G2]){for(let z=23;z<44;z+=1.8)deco(cx-.06,.004,z,cx+.06,.009,z+1.2,M.orange,2);}deco(1,.004,43.9,71,.009,44.02,M.render,1.6);deco(1,.004,23.4,61,.009,23.5,M.orange,1.6);
const trolley=(x,z,ns)=>{const w=ns?.75:1.3,d=ns?1.3:.75;box(x-w,.0,z-d,x+w,.5,z+d,M.steel,{hide:true});deco(x-w,.32,z-d,x+w,.46,z+d,M.steel,1);for(const a of[-1,1])for(const b of[-1,1]){deco(x+a*(w-.05)-.03,.46,z+b*(d-.05)-.03,x+a*(w-.05)+.03,1.9,z+b*(d-.05)+.03,M.steel,1);tube(ns?[x+a*w*.8-.06,.17,z+b*d*.7]:[x+a*w*.7,.17,z+b*d*.8-.06],ns?[x+a*w*.8+.06,.17,z+b*d*.7]:[x+a*w*.7,.17,z+b*d*.8+.06],.17,M.roof,1)}deco(x-w,1.88,z-d,x+w,1.94,z+d,M.stripe,.8);for(let i=0;i<5;i++)bag(x+pick(-w*.7,w*.7),z+pick(-d*.6,d*.6),.46);ghost(x-w*.85,.5,z-d*.8,x+w*.85,1.0,z+d*.8)};
trolley(8.4,26.6,0);trolley(5.6,26.8,0);trolley(28.4,27.6,1);trolley(28.4,30.6,1);trolley(36.4,41.6,0);trolley(57.4,27.8,0);trolley(9,36.6,1);
{ // a tug and a fuel truck
  box(2.4,.3,29.6,4.2,1,31.8,M.orange,{tint:1.1});box(2.5,1,30.9,4.1,1.35,31.7,M.orange,{tint:.9});for(const x of[2.5,4.1])for(const z of[30.1,31.3])tube([x-.12,.34,z],[x+.12,.34,z],.34,M.roof,1);
  const x0=29,x1=36.6,z=36.4;drum('x',x0+2.2,x1,z,1.75,1.05,M.panel,1.1);box(x0,.55,z-1,x0+1.9,2.4,z+1,M.orange,{tint:1,climb:false});deco(x0-.02,1.5,z-.85,x0,2.2,z+.85,M.roof,2);box(x0+1.9,.55,z-.8,x1,.8,z+.8,M.steel,{climb:false});for(const x of[x0+.9,x0+4.6,x0+6.4])for(const s of[-1,1]){tube([x,.46,z+s*.85-.14],[x,.46,z+s*.85+.14],.46,M.roof,1.1);ghost(x-.4,0,z+s*.85-.15,x+.4,.85,z+s*.85+.15)}}
const crateU=(x,z,m)=>{box(x-1.1,0,z-.9,x+1.1,1.75,z+.9,m,{tint:1.1});for(const s of[-1,1])deco(x-1.1,.8,z+s*.91-.01,x+1.1,.86,z+s*.91+.01,M.steel,1)};crateU(23,41.4,M.panel);crateU(25.6,41,M.steel);crateU(55.8,42,M.panel);crateU(39,26.6,M.steel);crateU(60.4,38.6,M.panel);
for(const[x,z]of[[12,30.6],[20.6,43.6],[33.4,25.4],[42,31.4],[52,43.4],[58,34],[25,33.4]]){for(let k=0;k<4;k++)tube([x,.02+k*.16,z],[x,.18+k*.16,z],.17-.04*k,k%2?M.plaster:M.orange,1.8)}
bin(65,21.6,65,22.8);bin(3,24.8,4.2,24.8);spot('tarp',61,24.4,61,25.7,0,'under the tarp',{lid:{top:1.0,parts:[P(-1,.05,-.55,1,1,.65,M.cloth,1.1)]}});ghost(60,0,23.8,62,.95,25);spot('tarp',69.6,40,68.2,40,-PI/2,'under the tarp',{lid:{top:1.0,parts:[P(-1,.05,-.55,1,1,.65,M.cloth,1.1)]}});ghost(69,0,39,70.2,.95,41);car(64.6,41.6,0,M.panel,1.2,'trunk');table(2.6,39,1,1,0,{w:2});stack(2.4,43,1.6,1.4,1.5);stack(66.6,37,1.5,1.4,1.2);
for(const[x,z]of[[12,44.4],[30.6,44.4],[66,24.4],[41,44.4]]){box(x-.12,0,z-.12,x+.12,10.6,z+.12,M.steel,{climb:false,block:false});for(const s of[-.5,.5]){deco(x+s-.3,10.5,z-.3,x+s+.3,10.7,z+.3,M.steel,1.2)}lamp(x,10.4,z,1.5,'room',true);deco(x-.7,10.44,z-.2,x+.7,10.49,z+.2,M.plaster,4)}
// ---------- the control tower ----------
{const x0=62.4,x1=70.4,z0=27,z1=34,TT=7.2,h=TT;wall('x',x0,z0,z1,TT-.2,[[31.6,32.7]],C,0,.9,.14);wall('x',x1,z0,z1,TT-.2,[],C,0,.9,.14);wall('z',z0,x0,x1,TT-.2,[[68.9,70]],C,0,.9,.14);wall('z',z1,x0,x1,TT-.2,[],C,0,.9,.14);door('x',x0,32.15,'metal','control tower');door('z',69.45,z0,'rust','control tower');
  stairs('x',63.8,1,27.5,28.7,18);box(69.1,3.4,27.1,70.3,3.6,33.9,M.concrete,{walk:true,slab:true});box(62.5,3.4,31,69.1,3.6,33.9,M.concrete,{walk:true,slab:true});rail('x',69.07,28.7,29.3,3.6);rail('z',30.97,62.5,69.1,3.6);stairs('x',69.1,-1,29.4,30.6,18,true,3.6);
  plate(61.4,26,71.4,35,TT-.2,TT,M.lino,[[63.7,29.2,68.6,30.8]]);rail('z',29.17,63.7,68.6,TT);rail('z',30.83,63.7,68.6,TT);rail('x',68.63,29.2,30.8,TT);
  for(const[ax,at,a,b]of[['x',61.5,26,35],['x',71.3,26,35],['z',26.1,61.4,71.4],['z',34.9,61.4,71.4]]){wall(ax,at,a,b,.95,[],M.panel,TT,1.1);pane(ax,at,a,b,TT+.95,TT+2.7,1.5);wall(ax,at,a,b,.3,[],M.panel,TT+2.7,1)}box(61.2,TT+3,25.8,71.6,TT+3.2,35.2,M.roof,{solid:false});tube([66.4,TT+3.2,30.4],[66.4,12.9,30.4],.08,M.panel,1.2);tube([68.6,TT+3.2,32],[68.6,TT+4.4,32],.7,M.panel,1);
  counter(62.6,33.8,70.2,34.5,.85,M.panel,1,TT);counter(62,27.6,62.7,32.6,.85,M.panel,1,TT);for(let i=0;i<9;i++)slab([63+i*.8,TT+1.05,34.2],[.5,.36,.06],[0,0,-.4],M.roof,2.6);for(const[x,z]of[[65,33],[68,33]]){tube([x,TT,z],[x,TT+.45,z],.04,M.steel,1);deco(x-.24,TT+.42,z-.24,x+.24,TT+.5,z+.24,M.cloth,1);deco(x-.24,TT+.5,z-.26,x+.24,TT+1.05,z-.2,M.cloth,1)}table(69.8,28,1,-1,TT,{w:1.8,sheet:true});locker(70.9,31.4,-PI/2,70,31.4,TT);
  table(64.4,33.2,0,-1,0,{w:1.8});locker(70,33,-PI/2,69.1,33);stack(67.6,33,1.2,1.2,1.2);locker(63,33.4,PI,63,32.5,3.6);
  for(const[y,x,z]of[[3.2,66,32.4],[6.7,66,32.4],[TT+2.8,66.4,28]])lamp(x,y,z,.3,'room');lamp(66.4,TT+4,30.4,1,'red')}
// ---------- things to push, kick and step on ----------
for(const[x,z]of[[25.2,18.6],[16,16.4],[41,8.6],[21,27.4],[11.4,41.4],[55.4,31],[44.6,20.4-.0]])mover('crate',x,z);for(const[x,z]of[[20.6,18],[29,20],[36.6,10.4],[31.6,32.4],[7.4,31.4],[59.6,41.4],[45.6,6]])mover('cart',x,z);for(const[x,z]of[[26,11.6],[13.6,9.6],[27.6,24.6],[40,39],[63.8,36],[56,18.6]])mover('barrel',x,z);
for(const[x,z]of[[9.6,16],[23,18.6],[40,16.4],[55.6,16.4],[46.4,10.8]])mover('cart',x,z,Y);mover('crate',14.4,9.6,Y);mover('crate',37.6,16.2,Y);
patch('water',10.6,24,13,33);patch('water',21,35.4,27.6,40);patch('water',37,28.6,41,35);patch('water',52,24,60,26.6);patch('water',61,42.6,70,44.6);patch('water',2,33,6.6,37.4);patch('water',24,2,29.4,6);patch('glass',2.6,20,9,21.6,Y);patch('glass',24,20.4,30,21.6,Y);patch('glass',51.6,20.4,55.6,21.6,Y);patch('carpet',44,6.6,60,14.8,Y);patch('water',25,8,29.6,8.9,Y);patch('glass',38.4,6.4,41.6,7.8,Y);patch('metal',44.4,10.2,46,11.8);
export const surfaceAt=surfaces(patches);
for(const[x,z]of[[24,20],[17,10],[32,17.4],[11.4,28.4],[24.6,37],[38.4,31],[50.4,30],[62,40],[45.4,16],[59.4,6]])prop('can',x,z);for(const[x,z]of[[36.4,18],[14.4,15.4],[34,29],[55,37],[19.4,39.4]])prop('bottle',x,z);for(const[x,z]of[[24.6,13],[41,17],[39,23.4],[6,40]])prop('box',x,z);for(const[x,z]of[[45.4,18.8],[8,11.4]])prop('chair',x,z);
chain(28,17,3.4);chain(46.6,18.8,3.4);chain(33.4,16.4,4.3,Y);
// ---------- light ----------
for(const x of[5,12,18])for(const z of[8,16.6])lamp(x,Y+4.3,z,.62,'room');for(const x of[23.6,32.4,39.6])for(const z of[7,17])lamp(x,Y+4.3,z,.55,'room');for(const x of[46.6,53,59])for(const z of[7,17])lamp(x,Y+4.3,z,.62,'room');
for(const[x,z]of[[6,4],[6,11],[15,6],[20,16],[27.6,7.4],[36,7.6],[34,18.6],[47,4.6],[57,4.6],[48,13],[50,19],[58,16],[5,20.4]])lamp(x,3.5,z,.34,'room');lamp(8,3.4,22.6,.5,'room');lamp(35,3.4,22.6,.5,'room');lamp(52.6,3.2,22.5,.35,'room');
for(const[x,y,z]of[[1.4,Y+3,11],[20.3,Y+3.4,11.6],[43,Y+3.4,11.8],[61.6,Y+3,18],[30,Y+3.4,21.4],[4,Y+2.6,1.8],[30,Y+2.6,1.8],[55,Y+2.6,1.8],[11.8,3.1,12],[42.6,3.1,8],[30,3.2,21],[53.6,3.1,12],[61.4,3.1,5]])lamp(x,y,z,.95,'red');for(const cx of[G1,G2]){lamp(cx,FL+1.96,31.6,.3,'red');lamp(cx,FL+1.96,39,.3,'red');lamp(cx,.95,34.6,.3,'red')}
export const look={tone:[.48,.60,.74],room:[1,.92,.74],sky:1,storm:4.5,thunder:.6,rain:true,fog:.009,up:99,out:.25};
export const bake={sky:1,sun:.8,skyk:.8,rr:260};
export const beat={first:32,gap:78,rnd:26,list:['blackout']};
export const placeAt=namer([[61.4,26,71.4,35,'the control tower'],[14.2,27,17.8,45,'the orange aircraft',2.5],[44.2,27,47.8,45,'the green aircraft',2.5],[12,22,18,30.5,'the jet bridge at gate one',2.5],[42,22,48,30.5,'the jet bridge at gate two',2.5],[0,0,62,3,'the staff corridor',3.5],[0,3,20,22.2,'check-in',3.5],[20,3,43.4,22.2,'security',3.5],[43.4,3,62,22.2,'the departure gates',3.5],[0,0,11.4,14,'lost luggage'],[0,0,43,22,'the baggage hall'],[43,0,62,9,'the workshop corridor'],[43,9,54,22,'the workshop'],[54,9,62,22,'the plant room'],[0,22,30,46,'the apron, by the orange aircraft'],[30,22,60,46,'the apron, by the green aircraft']],'the apron, by the tower');
export const START={hunt:[60,14.6,-PI/2,Y],hide:[[16,12.4,Y],[22,20,Y],[35,16.2,Y],[10,20.4,Y],[30.6,5.4,Y],[18.6,19.4,Y],[34.4,21.2,Y]]};
