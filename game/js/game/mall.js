// The Mall: two floors round a glass-roofed hall, dead escalators, shops with shutters you can pull down.
// Shop dummies stand everywhere in the same coats as you, so someone standing still is hard to pick out.
import{kit,surfaces,namer,MAT}from'./kit.js';
export{MAT};
export const SIZE={x:56,y:10,z:36},UP=4,low=true,twist='dummies';
const K=kit(97),{M,box,deco,P,wall,door,spot,patch,lamp,prop,mover,chain,stack,rail,deck,stairs,escalator,ladder,locker,table,bin,shelf,pick,rnd,plate,pane,strut,tube,slab,ghost,cyl,drum,counter,cabinet,seats,bed,curtain,fill,duct,gate,dummy}=K;
export const{boxes,beams,movers,ladders,doors,spots,props,patches,lamps,chains,rots,gates,dummies}=K;
const PI=Math.PI,Y=UP,C=M.plaster,H=3.7;
box(0,-.3,0,56,0,36,M.lino,{solid:false,tint:1.1});
plate(0,0,56,36,H-.02,Y,M.lino,[[6,14.5,26,21.5],[30,14.5,50,21.5],[53,15.4,54.4,20.8],[1.6,15.2,3,20.6]],{tint:1.05});
{const n=boxes.length;plate(0,0,56,36,Y+3.6,Y+3.8,C,[[7,13.6,49,22.4]]);for(const b of boxes.slice(n))b.solid=b.walk=b.slab=false,b.tint=.7}
// outer walls, and the long skylight
for(const[x0,z0,x1,z1]of[[0,0,56,.2],[0,35.8,56,36],[0,0,.2,36],[55.8,0,56,36]])box(x0,0,z0,x1,8,z1,M.render,{climb:false,tint:.9});
for(const[x0,z0,x1,z1]of[[7,13.5,49,13.7],[7,22.3,49,22.5],[6.9,13.5,7.1,22.5],[48.9,13.5,49.1,22.5]])box(x0,Y+3.6,z0,x1,9,z1,C,{solid:false,tint:.9});
for(let x=7;x<=49;x+=2.1){strut([x,8.9,13.6],[x,9.85,18],.07,.12,M.steel,.7);strut([x,9.85,18],[x,8.9,22.4],.07,.12,M.steel,.7)}for(const[y,z]of[[9.85,18],[9.38,15.8],[9.38,20.2]])strut([7,y,z],[49,y,z],.06,.08,M.steel,.7);
for(let x=7;x<48;x+=2.1)for(const[z0,y0,z1,y1]of[[13.7,8.95,15.8,9.4],[20.2,9.4,22.3,8.95]])if(rnd()<.4)strut([x+1.05,y0,z0],[x+1.05,y1,z1],2,.02,M.roof,1.6);
// ---------- shop fronts: a shutter, a window, a sign. n: north side, s: south side, both floors ----------
const shop=(x0,x1,z,y,gx,gw,m,t)=>{const dir=z<18?1:-1,ex=gx-gw/2,fx=gx+gw/2,h=y?3.6:H,top=2.6;wall('z',z,x0,x1,h,[...(ex-x0>1.6?[[x0+.6,ex-.5,.45,2.5]]:[]),[ex,fx,0,top],...(x1-fx>1.6?[[fx+.5,x1-.6,.45,2.5]]:[])],C,y,1.1);
  if(ex-x0>1.6)pane('z',z,x0+.6,ex-.5,y+.45,y+2.5,1.6);if(x1-fx>1.6)pane('z',z,fx+.5,x1-.6,y+.45,y+2.5,1.6);gate('z',gx,z,gw,top,true,y);
  const a=z+dir*.12,b=z+dir*.24;deco(x0+.8,y+2.75,Math.min(a,b),x1-.8,y+3.4,Math.max(a,b),m,t);deco(x0+1.2,y+2.92,Math.min(b,b+dir*.03),x1-1.2,y+3.22,Math.max(b,b+dir*.03),M.roof,.8)};
const N=11,S=25;
shop(0,14,N,0,9,3,M.orange,1);shop(14,28,N,0,19,3.4,M.teal,1.5);shop(28,42,N,0,37,3,M.plaster,1.5);shop(42,56,N,0,47,3.2,M.parquet,.9);
shop(28,42,S,0,34,3.4,M.teal,1.4);shop(42,56,S,0,49,3,M.orange,.9);
shop(0,14,N,Y,6,3,M.teal,1.4);shop(14,28,N,Y,22,3.4,M.parquet,1);shop(28,42,N,Y,34,3,M.orange,1);shop(42,56,N,Y,49,3.2,M.plaster,1.5);
shop(0,14,S,Y,8.6,3.2,M.orange,.9);shop(14,28,S,Y,20,3.4,M.plaster,1.4);shop(28,42,S,Y,37,3,M.parquet,.9);shop(42,56,S,Y,47,3.2,M.teal,1.4);
for(const y of[0,Y]){const h=y?3.6:H;wall('x',14,.2,N,h,y?[[2.4,3.65,0,1.3]]:[[8,9.1]],C,y);wall('x',28,.2,N,h,y?[[7,8.1]]:[[2.4,3.65,0,1.3]],C,y);wall('x',42,.2,N,h,y?[[2.4,3.65,0,1.3]]:[[7.4,8.5]],C,y);wall('x',28,S,35.8,h,y?[[31.4,32.65,0,1.3]]:[[27,28.1]],C,y);wall('x',42,S,35.8,h,y?[[28,29.1]]:[[31.4,32.65,0,1.3]],C,y)}wall('x',14,S,35.8,3.6,[[30.4,31.5]],C,Y);
for(const[x,z,y,n]of[[14,8.55,0,'clothes shop'],[42,7.95,0,'toy shop'],[28,27.55,0,'shoe shop'],[28,7.55,Y,'book shop'],[42,28.55,Y,'music shop'],[14,30.95,Y,'furniture shop']])door('x',x,z,'metal',n,y);
duct('x',12.6,15.4,3.02,Y);duct('x',26.6,29.4,3.02,0);duct('x',40.6,43.4,3.02,Y);duct('x',26.6,29.4,32.02,Y);duct('x',40.6,43.4,32.02,0);
for(const x of[14,28,42])for(const z of[N+3.2,S-3.2]){box(x-.24,0,z-.24,x+.24,H,z+.24,M.panel,{climb:false,tint:1.1});}for(const x of[7,49])for(const z of[13.6,22.4])box(x-.24,Y,z-.24,x+.24,Y+3.6,z+.24,M.panel,{climb:false,tint:1.1});
// ---------- the hall: gallery rails, bridge, escalators, two plain staircases ----------
rail('z',14.47,6,26,Y);rail('z',14.47,30,50,Y);rail('z',21.53,6,26,Y);rail('z',21.53,30,50,Y);rail('x',5.97,14.5,21.5,Y);rail('x',50.03,14.5,21.5,Y);
rail('x',26.03,14.5,16.1,Y);rail('x',26.03,17.9,21.5,Y);rail('x',29.97,14.5,18.1,Y);rail('x',29.97,19.9,21.5,Y);
for(let x=6;x<50;x+=2){if(x>25.9&&x<29.9)continue;for(const z of[14.5,21.5])deco(x,H-.3,z-.06,Math.min(x+2,x<26?26:50),Y,z+.06,M.plaster,1.4)}
escalator('x',20,1,16.3,17.7,20);escalator('x',36,-1,18.3,19.7,20);stairs('z',21.4,-1,53,54.4,20);rail('x',52.97,15.4,20.8,Y);rail('z',20.83,53,54.4,Y);stairs('z',14.6,1,1.6,3,20);rail('x',3.03,15.2,20.6,Y);rail('z',15.17,1.6,3,Y);
// dry fountain, planters, kiosks, benches
cyl(13,18,1.9,0,.5,M.tile,1,{climb:true});tube([13,.5,18],[13,.52,18],1.7,M.steel,.5);tube([13,.5,18],[13,1.5,18],.5,M.tile,1);tube([13,1.5,18],[13,1.6,18],1,M.tile,1);tube([13,1.6,18],[13,2.2,18],.2,M.tile,1);ghost(12.6,0,17.6,13.4,2.2,18.4,{climb:false});
const planter=(x,z)=>{box(x-.8,0,z-.8,x+.8,.6,z+.8,M.tile,{tint:1});for(let i=0;i<9;i++){const a=rnd()*6.28;strut([x,.55,z],[x+Math.cos(a)*pick(.3,.9),pick(.9,1.9),z+Math.sin(a)*pick(.3,.9)],.03,.02,M.parquet,.5)}};
planter(42.6,18);planter(46.4,16.4);planter(8.4,20.4);for(const[x,z,f]of[[13,15.2,1],[13,20.8,-1],[42.4,20.4,-1],[42.4,15.4,1]])seats(x,z,0,4,f,0,M.parquet,1);
const kiosk=(x,z,m,Y0=0)=>{counter(x-1.4,z-1,x+1.4,z-.5,1,m,1,Y0);counter(x-1.4,z+.5,x+1.4,z+1,1,m,1,Y0);counter(x-1.4,z-.5,x-.95,z+.5,1,m,1,Y0);box(x-1.6,Y0+2.35,z-1.2,x+1.6,Y0+2.5,z+1.2,M.stripe,{solid:false});for(const a of[-1.45,1.45])for(const b of[-1.05,1.05])deco(x+a-.03,Y0+1,z+b-.03,x+a+.03,Y0+2.35,z+b+.03,M.steel,1);spot('desk',x-.3,z-.72,x+.4,z,PI/2,'inside the kiosk',{y:Y0});spots.at(-1).yaw=0;spots.at(-1).ex=x+.1;spots.at(-1).ez=z};
kiosk(32.6,16.1,M.teal);kiosk(23.6,20.4,M.orange);
// ---------- ground floor, north ----------
const rack=(x0,z,x1,Y0=0,h=1.45)=>{tube([x0,Y0+h,z],[x1,Y0+h,z],.018,M.steel,1.6);for(const x of[x0,x1]){tube([x,Y0,z],[x,Y0+h,z],.018,M.steel,1.4);strut([x,Y0+.03,z-.25],[x,Y0+.03,z+.25],.04,.03,M.steel,1.2)}for(let x=x0+.12;x<x1-.1;x+=pick(.09,.2))deco(x,Y0+pick(.45,.75),z-.24,x+.07,Y0+h-.04,z+.24,[M.cloth,M.cloth,M.teal,M.orange,M.plaster,M.roof][Math.floor(rnd()*6)],pick(.6,1.3));ghost(x0,Y0+.4,z-.24,x1,Y0+h,z+.24,{m:M.cloth,climb:false});spot('table',(x0+x1)/2,z,(x0+x1)/2,z+.95,0,'behind the coats',{y:Y0})};
for(const[x0,z,x1]of[[2,3,4.6],[2,6,4.6],[7.4,3,10],[7.4,6,10]])rack(x0,z,x1);for(const x of[11.6,12.9]){curtain('z',1.9,x-.55,x+.55,0,2.1,1.4);box(x-.68,0,.3,x-.6,2.1,1.9,C)}box(13.5,0,.3,13.58,2.1,1.9,C);locker(.65,9.4,PI/2,1.55,9.4,0,'in the cupboard');counter(11.2,5.6,13.6,6.2,1,M.parquet,.8);
for(const x of[15.4,18.2,21,23.8,26.4])shelf(x-.26,2.4,x+.26,8,1.9,.55);counter(23.2,9.2,26.6,9.8,1,M.steel,1);locker(14.5,.9,PI/2,15.4,.9);boxes.length-=1;spots.pop();table(24.6,1.1,0,1,0,{w:1.8,sheet:true});bin(15.6,1,17.0,1);
for(const x of[30,33,36,39])for(const z of[4,7.4])if(!(x===36&&z===7.4))counter(x-.9,z-.35,x+.9,z+.35,.95,M.panel,1.1);table(33.4,1,0,1,0,{w:2.4,sheet:true});shelf(36,.3,41.4,.75,2.1,.7);locker(41.35,9.6,-PI/2,40.45,9.6);locker(28.65,9.4,PI/2,29.55,9.4);
for(const x of[44.6,47.4,50.2])shelf(x-.3,3,x+.3,7.6,1.8,.7,M.parquet);shelf(44,.3,54,.75,2.1,.8,M.parquet);box(52.6,0,4,54.8,1.2,6.4,M.cloth,{tint:1.6});for(let i=0;i<20;i++)tube([52.8+rnd()*1.8,1.2,4.3+rnd()*1.9],[52.95+rnd()*1.8,1.32,4.4+rnd()*1.9],.1,[M.orange,M.teal,M.plaster][i%3],1.8);locker(55.35,8.6,-PI/2,54.45,8.6,0,'in the cupboard');table(43.6,9.6,0,-1,0,{w:1.6,m:M.parquet});
// ground floor, south-west: food hall, open to the front
wall('z',S,0,28,H,[[.6,12.6,0,2.9],[14.6,26.6,0,2.9]],C,0,1.1);counter(1,31.4,12.6,32,1.05,M.tile,1);counter(15,31.4,27,32,1.05,M.tile,1);for(const x of[1.4,7.2,15.4,21.4]){box(x,2.5,31,x+4.6,3.3,31.3,[M.orange,M.teal,M.stripe,M.parquet][Math.floor(x)%4],{solid:false,tint:1.2})}
for(const[x,z]of[[2.8,27],[6,29],[9.2,27],[12.4,29],[17,27],[20,29],[23.2,27]]){tube([x,0,z],[x,.72,z],.05,M.steel,1);tube([x,.72,z],[x,.77,z],.62,M.panel,1.2);ghost(x-.5,.7,z-.5,x+.5,.77,z+.5,{block:false});for(const s of[-1,1]){if(rnd()<.25)continue;box(x+s*.95-.2,0,z-.2,x+s*.95+.2,.46,z+.2,M.teal,{block:false,tint:1.2});deco(x+s*1.13-.02,.46,z-.2,x+s*1.13+.03,.9,z+.2,M.teal,1.2)}}
table(5.4,34.6,0,-1,0,{w:2.4,sheet:true});table(19.6,34.6,0,-1,0,{w:2.4,sheet:true});locker(13.2,35.4,PI,13.2,34.5);locker(13.82,35.4,PI,13.82,34.5);bin(26.8,34.9,25.6,34.9);cabinet(9,34.6,10.6,35.7,2,M.panel,1);cabinet(23,34.6,24.2,35.7,2,M.panel,.9);spot('desk',9.8,31.7,9.8,33,0,'behind the food counter');spot('desk',22.4,31.7,22.4,33,0,'behind the food counter');
// ground floor, south-east: shoes and sports
for(const z of[28.6,31])for(const x of[31.4,35.8,39.6])seats(x,z,0,3,z<30?1:-1,0,M.cloth,1.4);shelf(28.4,35.2,41.6,35.7,2.2,.9,M.parquet);shelf(28.2,29.6,28.7,34,2.2,.85,M.parquet);table(38,34.2,0,-1,0,{w:1.8,m:M.parquet,sheet:true});locker(41.35,26.2,-PI/2,40.45,26.2,0,'in the cupboard');
for(const[x0,z,x1]of[[44,28,46.6],[44,33,46.6],[51,28,53.6]])rack(x0,z,x1);shelf(48,34.9,55.4,35.5,2.1,.6);locker(55.35,31,-PI/2,54.45,31);locker(55.35,31.62,-PI/2,54.45,31.62);counter(49.6,31,52.4,31.6,1,M.steel,1.1);stack(43,26.2,1.2,1.2,1.1);
// ---------- upstairs, north: arcade, books, homeware, phones ----------
for(const[x,z]of[[1.4,3],[1.4,4.6],[1.4,6.2],[12.6,5.4],[12.6,7],[12.6,8.6],[5.6,1.1],[7.2,1.1],[8.8,1.1]]){const w=z===1.1;box(x-.4,Y,z-.4,x+.4,Y+1.75,z+.4,[M.teal,M.orange,M.roof][Math.floor(x+z*2)%3],{climb:false,tint:1.2});const f=w?[x-.3,z+.4,x+.3,z+.42]:x<6?[x+.4,z-.3,x+.42,z+.3]:[x-.42,z-.3,x-.4,z+.3];deco(f[0],Y+1,f[1],f[2],Y+1.45,f[3],M.roof,3)}for(const z of[4,6.6]){box(5.4,Y,z-.6,8.4,Y+.82,z+.6,M.parquet,{tint:.8,hide:true});deco(5.4,Y+.6,z-.6,8.4,Y+.84,z+.6,M.parquet,.8);deco(5.5,Y+.84,z-.5,8.3,Y+.85,z+.5,M.teal,1.4)}table(3.4,9.8,0,-1,Y,{w:1.7});locker(.65,8.4,PI/2,1.55,8.4,Y,'in the cupboard');
for(const x of[16.4,18.4,20.4,24.4,26.4])shelf(x-.2,2,x+.2,8.4,2.15,.95,M.parquet,Y);table(22.4,3.4,1,1,Y,{w:2,m:M.parquet});counter(15,.4,19,1,1,M.parquet,.8,Y);locker(25.4,.65,0,25.4,1.55,Y,'in the cupboard');
bed(31,2,1,1,Y,'under the show bed');bed(34.6,2,1,-1,Y,'under the show bed');bed(38.6,3,0,1,Y,'under the show bed');box(29.2,Y,6,31.6,Y+.8,7,M.cloth,{tint:1.2});box(37.6,Y,7.4,40.4,Y+.8,8.4,M.cloth,{tint:.8});locker(41.35,6,-PI/2,40.45,6,Y,'in the wardrobe');locker(41.35,6.62,-PI/2,40.45,6.62,Y,'in the wardrobe');table(33.6,7.4,0,-1,Y,{w:2,m:M.parquet,sheet:true});
for(const[x,z]of[[45,4],[48.6,4],[52.2,4],[46.6,7.4]])counter(x-.9,z-.35,x+.9,z+.35,.95,M.panel,1.1,Y);shelf(44.6,.3,54.6,.75,2,.5,M.steel,Y);table(54.6,6.6,1,-1,Y,{w:1.8,sheet:true});locker(42.65,9.6,PI/2,43.55,9.6,Y);
// ---------- upstairs, south: furniture, formal wear, music, security ----------
bed(2,28.6,0,1,Y,'under the show bed');bed(2,33.4,0,-1,Y,'under the show bed');for(const[x,z]of[[6.4,30],[10.6,33.6]])box(x-1.1,Y,z-.45,x+1.1,Y+.8,z+.45,M.cloth,{tint:pick(.7,1.4)});table(6.2,33.8,0,-1,Y,{w:2.2,d:.55,m:M.parquet});table(11,28.6,0,1,Y,{w:2.2,d:.55,m:M.parquet,sheet:true});locker(13.35,33.8,-PI/2,12.45,33.8,Y,'in the wardrobe');locker(13.35,34.42,-PI/2,12.45,34.42,Y,'in the wardrobe');
for(const[x0,z,x1]of[[15.6,28.4,18.2],[15.6,32,18.2],[22.6,28.4,25.2],[22.6,32,25.2]])rack(x0,z,x1,Y);for(const x of[19.6,20.9,22.2])curtain('z',34.2,x-.6,x+.6,Y,2.1,1.4);counter(24.6,34.6,27.6,35.2,1,M.parquet,.8,Y);
for(const z of[28.4,30.4])for(const x of[30.6,34])counter(x-1.1,z-.4,x+1.1,z+.4,.95,M.parquet,.8,Y);shelf(28.4,34.9,41.4,35.5,2.1,.9,M.parquet,Y);table(39.4,31.4,1,-1,Y,{w:1.9,m:M.parquet,sheet:true});locker(41.35,26.2,-PI/2,40.45,26.2,Y,'in the cupboard');cyl(36.8,33.4,.34,Y+.1,Y+.8,M.orange,1.2);
wall('z',30,49,55.8,3.6,[[50,51.1]],C,Y);wall('x',49,30,35.8,3.6,[],C,Y);door('z',50.55,30,'metal','security room',Y);table(53.6,33.2,1,-1,Y,{w:1.8,m:M.parquet});cabinet(49.2,34.8,52,35.7,1.9,M.steel,1.1,Y);for(let i=0;i<8;i++)deco(49.3+(i%4)*.68,Y+.8+(i>>2)*.5,34.76,49.9+(i%4)*.68,Y+1.2+(i>>2)*.5,34.8,M.roof,3.4);locker(55.35,30.8,-PI/2,54.45,30.8,Y);for(const[x,z]of[[44.6,28.4],[52.6,27.6]])counter(x-1,z-.35,x+1,z+.35,.95,M.panel,1,Y);table(46.6,34,0,-1,Y,{w:2,sheet:true});stack(43.2,33.4,1.3,1.2,1.2,Y);
seats(20,12.4,0,4,1,Y,M.parquet,1);seats(38,23.6,0,4,-1,Y,M.parquet,1);bin(4.4,24.2,4.4,23,Y);bin(51.6,11.9,51.6,13.1,Y);bin(54.9,12.2,53.6,12.2);
// ---------- the dummies ----------
for(const[x,z,a,p]of[[2.2,10,0,0],[3.6,10.1,.4,2],[5.2,9.9,-.3,0],[6.4,4.6,1.2,1],[10.8,7.6,2.4,0],[5.6,1.6,.2,2],[15.9,10,0,0],[44,10.1,.2,1],[52,10.1,-.4,0],[29.4,10,0,2],[31.2,10.1,.5,0],[29.6,26,3.1,0],[31,26.1,2.8,1],[43.2,30.6,1.5,0],[48,27.2,3.4,2],[52.4,26,3.1,0],[50,29.4,.8,0],[16.4,17,1.1,0],[39.4,15.2,2.6,2],[47.6,20.6,-2,0],[9.6,16,.6,1],[30.6,21,2.2,0]])dummy(x,z,a,p);
for(const[x,z,a,p]of[[15.6,26,3.1,0],[17,26.1,3.4,2],[24,26,2.8,0],[26,26.1,3.2,1],[19.4,30.2,1.2,0],[21.4,30.4,-1.4,0],[16.6,34,.4,2],[17.4,10,0,0],[9.8,10.1,.2,2],[30.4,10,0,0],[36.4,12.6,2.8,0],[12.4,23.8,.6,1],[28,20.4,3,0],[44.6,26,3.1,0],[7.4,12.4,-.8,2],[45.4,23.4,1.9,0]])dummy(x,z,a,p,Y);
// ---------- things to push, kick and step on ----------
for(const[x,z]of[[18.4,13],[44.8,23.4],[34.6,29.8],[21.6,34]])mover('crate',x,z);for(const[x,z]of[[10.6,12.6],[27,23.2],[38.4,22.4],[50.4,14.2],[4.4,30.4],[25.4,30]])mover('cart',x,z);for(const[x,z]of[[25,12.6],[13,24],[42.6,24.0],[26.8,30.4]])mover(z>25?'crate':'cart',x,z,Y);
patch('glass',15,14.8,19,16.4);patch('glass',37,19.8,41,21.4);patch('glass',30,9.2,32.4,10.4);patch('glass',.8,11.4,3.4,12.6);patch('water',10,21,16,23.4);patch('water',43.6,12.4,48,14.6);patch('glass',16,11.4,19,12.6,Y);patch('glass',30.6,23.2,34,24.6,Y);patch('carpet',14.4,25.4,27.6,35.4,Y);patch('carpet',28.4,.4,41.6,10.6,Y);patch('carpet',.6,.6,13.6,10.6,0);patch('carpet',28.6,25.6,41.6,34.6);patch('glass',46,23.4,48,24.8,Y);
export const surfaceAt=surfaces(patches);
for(const[x,z]of[[7.4,13.4],[22,15],[34.6,13],[40.8,17],[45,24],[8,25.8],[18.4,29.8],[33,24.2],[51.6,22.4],[17,5]])prop('can',x,z);for(const[x,z]of[[11.4,16],[25.8,22.4],[14.8,29.2],[47.6,13],[37.6,28]])prop('bottle',x,z);for(const[x,z]of[[20,11.8],[31,23.2],[46.2,9],[6.2,8.6]])prop('box',x,z);for(const[x,z]of[[10.6,29.6],[25,28.6],[15.4,24]])prop('chair',x,z);
chain(16.4,6,99);chains.pop();chain(28,16,3.4,0);chain(49.8,12.8,3.3,Y);
// ---------- light ----------
for(const x of[5,16,28,40,51])for(const z of[12.7,23.3])lamp(x,3.6,z,.34,'room');for(const x of[6,18,30,42,52])for(const z of[12.7,23.3])lamp(x,Y+3.5,z,.32,'room');
for(const[x,z]of[[7,5],[21,5],[35,5],[49,5],[6,28.6],[20,28.6],[34.6,30],[49,30],[6.4,33.6],[20.6,33.6]])lamp(x,3.6,z,.52,'room');for(const[x,z]of[[7,5],[21,5.6],[35,5],[49,5.6],[7,30],[21,30],[35,32],[47,27],[52.4,33],[45.6,32.6]])lamp(x,Y+3.5,z,.5,'room');
for(const[x,y,z]of[[.5,3,18],[55.4,3,18],[28,3.5,18],[28,Y+3.3,10.6],[28,Y+3.3,25.4],[.5,Y+3,18],[55.4,Y+3,18],[13.7,3,33.6],[41.7,3,2],[42.3,Y+3,34.6]])lamp(x,y,z,.8,'red');
export const look={tone:[.62,.70,.72],room:[1,.93,.76],view:true,sky:1,fog:.009,up:4};
export const bake={sky:1,sun:1.1,skyk:1.5,rr:120};
export const beat={first:30,gap:34,rnd:26,list:['outage','vent','crash','outage']};
export const windNote='The air system roars back on. It’s harder to hear anyone.';
export const placeAt=namer([[0,0,14,11,'the arcade',3],[14,0,28,11,'the book shop',3],[28,0,42,11,'the bed shop',3],[42,0,56,11,'the phone shop',3],[0,25,14,36,'the furniture shop',3],[14,25,28,36,'the suit shop',3],[28,25,42,36,'the music shop',3],[42,25,56,36,'the security room',3],[26,14,30,22,'the bridge',3],[0,11,28,25,'the upper gallery, west',3],[28,11,56,25,'the upper gallery, east',3],[0,0,14,11,'the clothes shop'],[14,0,28,11,'the electronics shop'],[28,0,42,11,'the perfume shop'],[42,0,56,11,'the toy shop'],[0,25,28,36,'the food hall'],[28,25,42,36,'the shoe shop'],[42,25,56,36,'the sports shop'],[0,11,28,25,'the main hall, west']],'the main hall, east');
export const START={hunt:[51.6,18,-PI/2],hide:[[17.4,14.8],[21,23.4],[10,22.6],[29,13],[33.6,22.6],[24.6,14.8],[13,13]]};
