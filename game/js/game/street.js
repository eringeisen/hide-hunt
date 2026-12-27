// The Street: one ruined block. Shops on both sides, a bus and a truck across the road, a footbridge,
// and roofs joined by planks. Fog rolls in and out. Metres: x runs west to east, z north to south, y up.
import{kit,surfaces,MAT}from'./kit.js';
export{MAT};
export const SIZE={x:56,y:10,z:36},UP=3.6,sky=true;
const K=kit(23),{M,box,deco,P,wall,door,spot,patch,lamp,prop,mover,chain,stack,rail,deck,plank,stairs,ladder,locker,table,bin,shelf,car,pick,rnd}=K;
export const{boxes,beams,movers,ladders,doors,spots,props,patches,lamps,chains}=K;
const G=3.4,PI=Math.PI;

// ---------- ground ----------
box(0,-.3,0,56,0,36,M.concrete,{solid:false,tint:.8});deco(0,0,13,56,.004,23,M.asphalt);
for(const[a,b]of[[11,13],[23,25]]){box(1.2,0,a,54.8,.12,b,M.paving,{walk:true});const k=a===11?b:a;deco(1.2,0,k-.09,54.8,.14,k+.09,M.concrete,1.15)}
for(let x=2.5;x<54;x+=3.4)deco(x,.004,17.93,x+1.7,.008,18.07,M.render,1.7);
for(const x of[13.2,29.2])for(let z=13.5;z<22.6;z+=1.05)deco(x,.004,z,x+2.2,.009,z+.55,M.render,1.5);

// ---------- buildings ----------
const front=11,rear=1.5,sfront=25,srear=34.5;
/** Flat roof you can walk on, with a low wall round it. gaps: [side,from,to] */
function roof(x0,z0,x1,z1,gaps=[],m=M.concrete){
  box(x0,G,z0,x1,UP,z1,m,{walk:true,slab:true,tint:.75});deco(x0+.1,UP,z0+.1,x1-.1,UP+.004,z1-.1,M.asphalt,.8);
  const lip=(side,at,a,b)=>{const cut=gaps.filter(g=>g[0]===side).sort((p,q)=>p[1]-q[1]);let c=a;const put=(p,q)=>{if(q-p>.05)side==='w'||side==='e'?box(at-.12,UP,p,at+.12,UP+.75,q,M.brick,{tint:.8}):box(p,UP,at-.12,q,UP+.75,at+.12,M.brick,{tint:.8})};for(const[,p,q]of cut){put(c,p);c=q}put(c,b)};
  lip('w',x0+.12,z0,z1);lip('e',x1-.12,z0,z1);lip('n',z0+.12,x0,x1);lip('s',z1-.12,x0,x1);
}
const glass=(z,a,b,sill,top)=>{for(let x=a+.1;x<b-.2;x+=pick(.5,1.1))if(rnd()<.55){const h=pick(.15,.7);deco(x,sill,z-.012,x+pick(.2,.6),sill+h,z+.012,M.roof,1.6)}deco(a,top-.05,z-.05,b,top,z+.05,M.steel,.7);deco(a,sill,z-.06,b,sill+.05,z+.06,M.steel,.8);deco((a+b)/2-.03,sill,z-.04,(a+b)/2+.03,top,z+.04,M.steel,.7)};
const sign=(z,a,b,m,t,dir)=>{deco(a,2.72,z+(dir>0?.1:-.3),b,3.35,z+(dir>0?.3:-.1),m,t);deco(a+.15,2.85,z+(dir>0?.3:-.32),b-.15,3.2,z+(dir>0?.32:-.3),M.roof,.7)};
const awning=(z,a,b,dir,t)=>{for(let i=0;i<5;i++){const p=z+dir*(.1+i*.22),q=z+dir*(.1+(i+1)*.22);deco(a,2.68-i*.09,Math.min(p,q),b,2.71-i*.09,Math.max(p,q),M.cloth,t)}};
// north side
wall('z',front,3,13,G,[[4,7,.75,2.6],[8,9.1],[10,12.3,.75,2.6]],M.brick,0,.95);wall('x',3,rear,front,G,[],M.brick);wall('x',13,rear,front,G,[[3.95,5.05]],M.brick);wall('z',rear,3,13,G,[],M.brick);roof(3,rear,13,front,[['e',5.2,6.4],['e',8.1,10.5]]);
wall('z',front,16,25,G,[[17,20,.75,2.6],[21,22.1],[23,24.4,.75,2.6]],M.render,0,.9);wall('x',16,rear,front,G,[[6.95,8.05]],M.render,0,.9);wall('z',rear,16,25,G,[],M.render);roof(16,rear,25,front,[['w',8.1,9.3],['e',4.8,6.2]]);
wall('z',front,25,35,G,[[26,28.4,.75,2.6],[29.45,30.55],[32.4,34.2,.75,2.6]],M.brick,0,.75);wall('x',25,rear,front,G,[],M.brick,0,.8);wall('x',35,rear,front,G,[[1.95,3.05]],M.brick,0,.8);wall('z',rear,25,35,G,[],M.brick,0,.8);
wall('z',front,38.5,47,G,[[39.5,42,.75,2.6],[43,44.1],[45,46.4,.75,2.6]],M.render,0,.75);wall('x',38.5,rear,front,G,[[7.45,8.55]],M.render,0,.8);wall('x',47,rear,front,G,[[2.95,4.05]],M.brick);wall('z',rear,38.5,55,G,[],M.brick);roof(38.5,rear,47,front,[['w',3.4,4.9],['e',5,8]]);
wall('z',front,47,55,G,[[48.4,52.6,0,3],[53.4,54.5]],M.brick,0,.85);wall('x',55,rear,front,G,[],M.brick);roof(47,rear,55,front,[['w',5,8]]);
// south side
wall('z',sfront,2,14,G,[[3,6.2,.75,2.6],[7.45,8.55],[10,13,.75,2.6]],M.render,0,1);wall('x',2,sfront,srear,G,[],M.brick);wall('x',14,sfront,srear,G,[[28.95,30.05]],M.brick);wall('z',srear,2,14,G,[],M.brick);roof(2,sfront,14,srear,[['e',26.2,27.4],['e',31,33.9]]);
wall('z',sfront,17,26,G,[[17.8,19.4,.75,2.6],[20.45,21.55],[22.6,25.2,.75,2.6]],M.brick,0,.9);wall('x',17,sfront,srear,G,[[31.95,33.05]],M.brick);wall('x',26,sfront,srear,G,[[27.45,28.55]],M.brick);wall('z',srear,17,26,G,[],M.brick);roof(17,sfront,26,srear,[['w',26.2,27.4],['e',29.9,33.7]]);
wall('z',sfront,29,40,G,[[30,32.4,.75,2.6],[33.95,35.05],[36.4,39,.75,2.6]],M.render,0,.7);wall('x',29,sfront,srear,G,[[26.45,27.55]],M.render,0,.7);wall('x',40,sfront,srear,G,[[26.45,27.55]],M.render,0,.7);wall('z',srear,29,40,G,[],M.render,0,.7);
wall('z',sfront,43,54,G,[[44,46.6,.75,2.6],[48.45,49.55],[51,53.2,.75,2.6]],M.brick,0,.8);wall('x',43,sfront,srear,G,[[27.95,29.05]],M.brick);wall('x',54,sfront,srear,G,[],M.brick);wall('z',srear,43,54,G,[],M.brick);roof(43,sfront,54,srear,[['w',31,32.4]]);
door('z',8.55,front,'metal','diner');door('x',13,4.5,'metal','diner');door('z',21.55,front,'wood','pharmacy');door('x',16,7.5,'rust','pharmacy');door('z',30,front,'wood','apartments');door('x',35,2.5,'metal','apartments');door('z',43.55,front,'wood','laundromat');door('x',38.5,8,'rust','laundromat');door('x',47,3.5,'metal','garage');door('z',53.95,front,'metal','garage');
door('z',8,sfront,'wood','grocery');door('x',14,29.5,'metal','grocery');door('z',21,sfront,'wood','bookshop');door('x',17,32.5,'rust','bookshop');door('x',26,28,'metal','bookshop');door('z',34.5,sfront,'wood','hotel');door('x',29,27,'metal','hotel');door('x',40,27,'rust','hotel');door('z',49,sfront,'wood','hardware shop');door('x',43,28.5,'metal','hardware shop');
for(const[a,b]of[[4,7],[10,12.3],[17,20],[23,24.4],[26,28.4],[32.4,34.2],[39.5,42],[45,46.4]])glass(front,a,b,.75,2.6);for(const[a,b]of[[3,6.2],[10,13],[17.8,19.4],[22.6,25.2],[30,32.4],[36.4,39],[44,46.6],[51,53.2]])glass(sfront,a,b,.75,2.6);
sign(front,4,12,M.orange,.9,1);sign(front,17.2,23.8,M.teal,1.5,1);sign(front,39.4,46,M.plaster,1.1,1);sign(front,48.2,53,M.orange,.7,1);sign(sfront,3.2,12.6,M.teal,1.1,-1);sign(sfront,18,25,M.wood,.8,-1);sign(sfront,33,36,M.orange,1,-1);sign(sfront,44.4,52.6,M.plaster,.9,-1);
awning(front,4,7,1,1);awning(front,17,20,1,1.4);awning(sfront,10,13,-1,1.1);awning(sfront,22.6,25.2,-1,.8);

// ---------- two buildings with an upstairs ----------
function upper(x0,z0,x1,z1,street,back,gapsS,gapsW,gapsE,hole,m,t){
  const[hx0,hz0,hx1,hz1]=hole,sl=(a,b,c,d)=>box(a,G,b,c,UP,d,M.concrete,{walk:true,slab:true,tint:.8});sl(x0,z0,hx0,z1);sl(hx1,z0,x1,z1);sl(hx0,z0,hx1,hz0);sl(hx0,hz1,hx1,z1);
  wall('z',street,x0,x1,3.2,gapsS,m,UP,t);wall('z',back,x0,x1,3.2,[],m,UP,t);wall('x',x0,z0,z1,3.2,gapsW,m,UP,t);wall('x',x1,z0,z1,3.2,gapsE,m,UP,t);
  box(x0,UP+3.2,z0,x1,UP+3.4,z1,M.roof,{solid:false});for(const z of[z0,z1])box(x0,UP+3.4,z-.12,x1,UP+pick(3.9,4.4),z+.12,m,{tint:t,solid:false});
  rail('z',hz1+.03,hx0,hx1,UP);rail('z',hz0-.03,hx0,hx1,UP);
}
upper(25,rear,35,front,front,rear,[[25.9,27.6,.9,2.3],[28.2,29.6,.9,2.3],[30.6,31.9,0,2.3],[32.8,34.2,.9,2.3]],[[4.95,6.05]],[[3.55,4.65]],[26.4,2,31.8,3.5],M.brick,.75);
upper(29,sfront,40,srear,sfront,srear,[[30.6,31.9,0,2.3],[32.6,34.6,.9,2.3],[35.6,37.4,.9,2.3],[38,39.3,.9,2.3]],[[29.95,31.05]],[[31.15,32.25]],[31.4,32.4,36.8,33.9],M.render,.7);
stairs('x',26.4,1,2.1,3.4,18,false);stairs('x',31.4,1,32.5,33.8,18,false);
rail('x',26.4-.03,2,3.5,UP);rail('x',31.4-.03,32.4,33.9,UP);
wall('z',7.2,25,35,3.2,[[27,28.1],[32.6,33.7]],M.plaster,UP,.9);wall('x',30,7.2,11,3.2,[[8.4,9.5]],M.plaster,UP,.9);
wall('z',29.4,29,40,3.2,[[33,34.1],[38,39.1]],M.plaster,UP,.8);wall('x',35.2,25,29.4,3.2,[[27.6,28.7]],M.plaster,UP,.8);

// ---------- outside stairs, footbridge, planks, ladders ----------
stairs('z',10.4,-1,35.2,36.5,18);deck(35.1,3.4,38.5,5,UP);rail('z',3.43,35.1,38.5,UP);rail('z',4.97,36.55,38.5,UP);
stairs('z',25.7,1,41.6,42.9,18);deck(40.05,31.1,43,32.5,UP);rail('z',32.47,40.05,43,UP);rail('z',31.13,40.05,41.55,UP);
for(const[x,z]of[[38.32,3.5],[38.32,4.9],[40.6,31.2],[40.6,32.4]]){box(x-.06,0,z-.06,x+.06,UP-.06,z+.06,M.steel,{block:false,tint:.8})}
deck(30.6,11,31.9,25,UP);rail('x',30.63,11.1,24.9,UP);rail('x',31.87,11.1,24.9,UP);for(const z of[12.4,23.6])for(const x of[30.66,31.84]){box(x-.07,0,z-.07,x+.07,UP-.06,z+.07,M.steel,{block:false,tint:.8});deco(x-.16,0,z-.16,x+.16,.16,z+.16,M.concrete)}
plank(12.9,5.3,16.1,6.3,UP);plank(12.9,8.2,16.1,9.2,UP);plank(13.9,26.3,17.1,27.3,UP);plank(13.9,31.1,17.1,32.1,UP);plank(25.9,30,29.1,31,UP);
ladder(13.45,9.9,-PI/2,0,UP,12.5,9.9);ladder(14.45,33.4,-PI/2,0,UP,13.5,33.4);ladder(26.45,33.2,-PI/2,0,UP,25.5,33.2);

// ---------- the road ----------
{ // a bus, doors open, across both lanes
  const x0=17,x1=27.6,z0=16.6,z1=19.2,F=.3,b=(a,c,d,e,f,g,m,t,o)=>box(a,c,d,e,f,g,m,{tint:t,...o});
  b(x0,0,z0,x1,F,z1,M.steel,.7,{walk:true});deco(x0,F,z0,x1,F+.01,z1,M.roof,2);
  const side=(z,gaps)=>{let c=x0;for(const[p,q]of gaps){b(c,F,z-.06,p,1.15,z+.06,M.orange,.85);c=q}b(c,F,z-.06,x1,1.15,z+.06,M.orange,.85);for(let x=x0;x<=x1+.01;x+=1.06)if(!gaps.some(g=>x>g[0]+.1&&x<g[1]-.1))b(x-.05,1.15,z-.05,x+.05,2.45,z+.05,M.orange,.7,{block:false});b(x0,2.45,z-.06,x1,2.95,z+.06,M.orange,.8);b(x0,1.15,z-.02,x1,1.2,z+.02,M.steel,.8,{solid:false,block:false})};
  side(z1,[[18,19.2],[24.6,25.8]]);side(z0,[[21.2,22.4]]);for(const x of[x0,x1]){b(x-.06,F,z0,x+.06,1.25,z1,M.orange,.8);b(x-.06,2.35,z0,x+.06,2.95,z1,M.orange,.8);for(const z of[z0+.05,z1-.05])b(x-.05,1.25,z-.05,x+.05,2.35,z+.05,M.orange,.7,{block:false})}
  b(x0,2.9,z0,x1,3,z1,M.roof,2,{climb:false});for(const x of[19.2,25.2])for(const z of[z0-.04,z1-.2])deco(x-.45,.02,z,x+.45,.85,z+.24,M.roof,.8);
  for(const x of[19.9,20.8,23,23.9,26.5])for(const[p,q]of[[z0+.1,z0+.78],[z1-.78,z1-.1]]){if(p>17.5&&x>24&&x<26)continue;b(x-.22,F,p,x+.22,F+.45,q,M.cloth,.7,{block:false});b(x-.24,F+.4,p,x-.14,F+1.05,q,M.cloth,.6)}
  spot('seat',26.4,17.1,25.6,17.9,-2.4,'between the bus seats',{y:F});spot('seat',20.4,18.6,20.4,17.9,PI,'between the bus seats',{y:F});
}
{ // a box truck you can crawl under
  const x0=41.6,x1=48.4,z0=18.7,z1=21,b=(a,c,d,e,f,g,m,t,o)=>box(a,c,d,e,f,g,m,{tint:t,...o});
  b(x0,.62,z0,x1-1.9,2.95,z1,M.plaster,.8,{climb:false});b(x1-1.8,.62,z0+.1,x1-.5,2.3,z1-.1,M.teal,1,{climb:false});b(x1-.5,.62,z0+.1,x1+.2,1.25,z1-.1,M.teal,.9);deco(x1-.52,1.35,z0+.25,x1-.48,2.1,z1-.25,M.roof,.6);
  for(const x of[42.8,43.9,47.6])for(const z of[z0,z1-.3])b(x-.42,0,z,x+.42,.84,z+.3,M.roof,.8);for(let i=0;i<4;i++)deco(x0-.02,.8+i*.5,z0+.1,x0,1.2+i*.5,z1-.1,M.steel,.8);
}
car(8.2,15,0,M.teal,1.1,'trunk');car(9.6,20.9,2,M.orange,.55,'seat',{side:1});car(36.4,14.8,2,M.steel,1.4,'trunk');car(37,21.2,0,M.orange,.8,'seat',{side:-1});car(47.6,15.2,0,M.plaster,.8,'trunk');car(23.6,21.7,2,M.steel,.9,'trunk');car(52,20.6,3,M.teal,.8,'trunk');car(34.2,17.8,1,M.orange,.45,'seat',{side:1});car(3.9,18.2,1,M.steel,1.1,'seat',{side:1});
const barrier=(x,z,ew=true)=>{const w=ew?1:.28,d=ew?.28:1;box(x-w,0,z-d,x+w,.82,z+d,M.concrete,{hide:true});deco(x-w,0,z-d,x+w,.28,z+d,M.concrete,1.2);deco(x-w,.28,z-(ew?.16:d),x+w,.82,z+(ew?.16:d),M.concrete,1.2);if(!ew){boxes.pop();deco(x-.16,.28,z-d,x+.16,.82,z+d,M.concrete,1.2)}};
barrier(13,19.2,false);barrier(13,21.3,false);barrier(39.6,17,false);barrier(32.8,21.8);barrier(28.9,14.2,false);barrier(50.4,17.6);barrier(6,17.6,false);
const rubble=(x,z,r,h)=>{for(let i=0;i<9;i++){const a=rnd()*6.28,d=r*Math.sqrt(rnd()),w=pick(.25,.7),q=pick(.2,.55),y=h*(1-d/r)*pick(.6,1)+.1;deco(x+Math.cos(a)*d-w,0,z+Math.sin(a)*d-q,x+Math.cos(a)*d+w,y,z+Math.sin(a)*d+q,[M.concrete,M.brick,M.render][i%3],pick(.6,1))}box(x-r*.55,0,z-r*.55,x+r*.55,h*.8,z+r*.55,M.concrete,{hide:true})};
rubble(15.4,14.2,.9,.9);rubble(29.2,20.4,1.1,1.1);rubble(45,23.4,.8,.8);rubble(39.6,13.4,.7,.7);rubble(2.6,13.4,1,1.3);
const pole=(x,z,dir)=>{box(x-.07,0,z-.07,x+.07,6.4,z+.07,M.steel,{tint:.8,block:false,climb:false});deco(x-.05,6.3,Math.min(z,z+dir*1.7),x+.05,6.4,Math.max(z,z+dir*1.7),M.steel,.8);deco(x-.14,6.2,z+dir*1.7-.3,x+.14,6.32,z+dir*1.7+.3,M.steel,1.1);deco(x-.13,0,z-.13,x+.13,.5,z+.13,M.steel,.7)};
for(const x of[7,24.5,41,53])pole(x,12.7,1);for(const x of[14.6,33.4,50])pole(x,23.3,-1);
for(const x of[24.5,41])lamp(x,6.1,14.4,.55,'white');lamp(33.4,6.1,21.6,.5,'white');
for(const[x,z]of[[11.6,23.8],[27.6,12.2],[42.4,12.2]]){box(x-.24,.12,z-.24,x+.24,1.25,z+.24,M.teal,{tint:1.3,block:false})}                 // letter boxes
for(const[x,z]of[[5.4,12],[25.6,24.2],[46.6,24.2]]){box(x-.85,.12,z-.22,x+.85,.58,z+.22,M.wood,{hide:true,block:false});for(let i=0;i<3;i++)deco(x-.85,.52,z-.22+i*.15,x+.85,.57,z-.09+i*.15,M.wood,.8);for(const s of[-.7,.7])deco(x+s-.03,.12,z-.2,x+s+.03,.52,z+.2,M.steel,.7)}
// the ends of the block: collapsed walls nobody can climb
for(const e of[0,1]){for(let z=11;z<25;z+=1.4){const h=pick(3.2,6.5),w=pick(.9,1.2);box(e?56-w:0,0,z,e?56:w,h,Math.min(25,z+1.45),[M.brick,M.concrete,M.render][Math.floor(rnd()*3)],{tint:pick(.55,.9),climb:false});deco(e?56-w-.5:w,0,z+.1,e?56-w:w+.5,pick(.3,1.1),z+1.1,M.brick,pick(.5,.8))}}
box(0,0,0,3,5.4,11,M.brick,{tint:.6,climb:false});box(0,0,25,2,4.6,36,M.brick,{tint:.6,climb:false});box(55,0,0,56,5.8,11,M.brick,{tint:.65,climb:false});box(54,0,25,56,5,36,M.render,{tint:.6,climb:false});
// alleys end in walls, and taller ruins stand behind everything
for(const[a,b]of[[13,16],[35,38.5]])box(a,0,1,b,4.4,1.5,M.brick,{tint:.6,climb:false});for(const[a,b]of[[14,17],[26,29],[40,43]])box(a,0,34.5,b,4.4,35,M.brick,{tint:.6,climb:false});
for(const back of[0,1])for(let x=0;x<56;){const w=pick(4,8),h=pick(5.5,9.8),z0=back?35.2:0,z1=back?36:.8;box(x,0,z0,Math.min(56,x+w-.3),h,z1,[M.brick,M.concrete,M.render][Math.floor(rnd()*3)],{tint:pick(.4,.65),climb:false});for(let q=x+.6;q<Math.min(56,x+w)-1.2;q+=1.5)for(let y=4.2;y<h-1.2;y+=1.7)deco(q,y,back?z0-.02:z1,q+.8,y+1.05,back?z0:z1+.02,M.roof,rnd()<.08?3:.35);x+=w}

// ---------- inside the shops ----------
const counter=(x0,z0,x1,z1,h=1.02,m=M.steel,t=.9)=>{box(x0,0,z0,x1,h,z1,m,{tint:t});deco(x0-.04,h,z0-.04,x1+.04,h+.04,z1+.04,M.steel,1.2)};
const TOP=[[-.5,0,.24,.16,.24,M.plaster,1.2],[.3,.1,.3,.05,.3,M.steel,1.2]],W15={w:1.6,d:.4,top:TOP};
// diner
counter(4.2,5,9.4,5.5,1.05,M.orange,.7);counter(4,1.7,9,2.3,.95);for(const x of[4.7,5.7,6.7,7.7,8.7]){box(x-.17,0,5.85,x+.17,.68,6.19,M.cloth,{tint:.8,block:false})}
table(5.5,9.4,0,-1,0,{...W15,m:M.wood,sheet:true});table(11.4,9.2,0,-1,0,W15);table(11.2,6.6,0,1,0,W15);locker(9.6,1.95,0,9.6,2.85,0,'in the cold cupboard');locker(10.22,1.95,0,10.22,2.85,0,'in the cold cupboard');
// pharmacy
for(const x of[18.2,20.4,22.6])shelf(x-.28,4,x+.28,8.6,1.75,.5);counter(17.4,2.4,23.4,2.95);shelf(17,1.65,24,1.95,2.2,.7);spot('desk',19,2.2,19,3.7,0,'behind the counter');spots.pop();
table(24.2,7.4,1,-1,0,{w:1.6,d:.36,top:TOP});locker(24.6,3.4,-PI/2,23.7,3.4);
// apartments, ground and upstairs
box(32.3,0,1.65,33.9,1.3,2.1,M.steel,{tint:.8});for(let i=0;i<10;i++)deco(32.34+i*.155,.2+(i%2)*.5,2.1,32.46+i*.155,.6+(i%2)*.5,2.12,M.steel,1.3);
table(27.4,8.6,0,-1,0,{...W15,m:M.wood});locker(25.4,6,PI/2,26.3,6);locker(25.4,6.62,PI/2,26.3,6.62);stack(33.9,5.6,1.2,1.2,1.1);
const bed=(x,z,Y,turn)=>{const L=1,w=.5,at=(u0,y0,v0,u1,y1,v1,m,t,o={solid:false,block:false})=>turn?box(x+v0,Y+y0,z+u0,x+v1,Y+y1,z+u1,m,{tint:t,...o}):box(x+u0,Y+y0,z+v0,x+u1,Y+y1,z+v1,m,{tint:t,...o});at(-L,.56,-w,L,.74,w,M.cloth,1,{solid:true,hide:true,block:false});at(-L,.56,-w,L,.72,w,M.cloth,1.3);at(-L-.05,0,-w,-L,1.05,w,M.steel,.9);at(L,0,-w,L+.05,.8,w,M.steel,.9);at(-L+.1,.72,-.36,-L+.5,.82,.36,M.plaster,1.5);at(-L+.7,.5,-w-.02,L,.735,w+.02,M.cloth,.8)};
bed(26.3,9.4,UP,1);spot('bed',26.3,9.4,27.3,9.4,PI/2,'under the bed',{y:UP});bed(33.9,9.6,UP,1);spot('bed',33.9,9.6,32.9,9.6,-PI/2,'under the bed',{y:UP});locker(29.5,7.65,0,29.5,8.6,UP,'in the wardrobe');locker(34.6,6.4,-PI/2,33.7,6.4,UP,'in the wardrobe');table(28.8,5.8,0,-1,UP,{...W15,m:M.wood,sheet:true});box(32.4,UP,5,34,UP+.8,5.7,M.cloth,{tint:.7});
// laundromat
for(const z of[3.2,5.6]){for(let x=41;x<45.6;x+=.72){box(x,0,z-.34,x+.66,.96,z+.34,M.plaster,{tint:pick(1.2,1.6)});deco(x+.13,.28,z+.34,x+.53,.68,z+.36,M.roof,.8)}}
bin(39.8,2.5,41,2.2);spots.at(-1).ex=39.8;spots.at(-1).ez=3.6;spots.at(-1).yaw=0;spots.at(-1).lid.back=-.6;Object.assign(spots.at(-1).lid,{mouth:P(-.71,1.151,-.51,.71,1.154,.51,M.roof,.05),parts:[P(-.8,0,0,.8,.05,1.2,M.roof,1.3)]});
table(45.7,9.2,0,-1,0,{w:1.8,sheet:true});table(41,9,0,-1,0,W15);
// garage
car(50.5,5.6,1,M.teal,.7,'trunk');spots.at(-1).ez=2.85;table(54.4,5.4,1,-1,0,{top:[[-.7,.05,.5,.26,.28,M.orange,.8],[.4,0,.34,.2,.3,M.steel,1]]});locker(47.45,8.8,PI/2,48.35,8.8);locker(47.45,9.42,PI/2,48.35,9.42);shelf(48.2,1.65,53.6,2.05,2.1,.6);
// grocery
for(const x of[4.4,6.6,9.6,11.8])shelf(x-.32,28.2,x+.32,32.6,1.8,.4);counter(9.4,26.2,12.6,26.8);box(2.2,0,28,2.8,2,33,M.steel,{tint:1.2});for(let z=28.1;z<33;z+=1)deco(2.8,.2,z,2.82,1.9,z+.9,M.roof,1);
table(5,33.9,0,-1,0,{w:1.8,d:.4,sheet:true});table(11,33.9,0,-1,0,W15);locker(13.6,26.4,-PI/2,12.9,27.6);spots.at(-1).ex=12.98;spots.at(-1).ez=27.2;
// bookshop
for(const[a,b,c,d]of[[17.6,27.4,17.95,31.2],[19.6,28.2,19.95,33.4],[21.6,27.2,21.95,31.4],[23.6,28.6,23.95,33.8]])shelf(a,b,c,d,2.05,.85,M.wood);table(24.8,26.4,0,1,0,{...W15,m:M.wood});table(18.4,26.2,0,1,0,{w:1.3,d:.36,m:M.wood});locker(25.6,32,-PI/2,24.7,32,0,'in the cupboard');
// hotel, ground and upstairs
counter(35.6,29.2,39.4,29.8,1.1,M.wood,.7);shelf(36,33.9,39.4,34.3,2,.4,M.wood);box(30,0,28.4,31.9,.8,29.2,M.cloth,{tint:.7});box(30,0,30.6,31.9,.8,31.4,M.cloth,{tint:.7});table(30.9,30,0,-1,0,{w:1.2,d:.3,m:M.wood});spots.pop();
table(31.6,26.7,0,1,0,{...W15,m:M.wood,sheet:true});locker(39.6,31,-PI/2,38.7,31);
bed(33.6,26.4,UP,0);spot('bed',33.6,26.4,33.6,27.5,0,'under the bed',{y:UP});bed(38.4,27.9,UP,0);spot('bed',38.4,27.9,38.4,26.7,PI,'under the bed',{y:UP});locker(29.45,28.4,PI/2,30.35,28.4,UP,'in the wardrobe');locker(36,25.5,0,36,26.4,UP,'in the wardrobe');spots.pop();boxes.pop();table(38.6,33.6,0,-1,UP,{...W15,m:M.wood});stack(30.2,33.4,1.2,1.2,1,UP);
// hardware shop
for(const z of[27.6,30,32.2])shelf(45,z-.32,49.6,z+.32,1.9,.55);counter(51,28.4,51.7,32.4);table(53.2,30.4,1,-1,0,{w:1.8,d:.4});locker(53.6,33.2,-PI/2,52.7,33.2);locker(53.6,33.82,-PI/2,52.7,33.82);stack(44,33.6,1.3,1.2,1.5);

// ---------- alleys and roofs ----------
bin(14.8,2.4,14.8,3.6);bin(15.9,33.4,15.9,32.2);bin(27.9,33.6,27.9,32.4);bin(37.5,2.1,37.5,3.3);
for(const[x,z]of[[6,4],[20,4],[42,8.6],[50.5,8.4],[6,31],[22,32.4],[47,30]]){box(x-.7,UP,z-.5,x+.7,UP+.95,z+.5,M.steel,{tint:.9});deco(x-.55,UP+.95,z-.4,x+.55,UP+1.0,z+.4,M.roof,1);for(let i=0;i<5;i++)deco(x-.6+i*.26,UP+.15,z+.5,x-.44+i*.26,UP+.8,z+.52,M.roof,.8)}                       // roof units
stack(9,8.6,1.3,1.3,1.1,UP);stack(18.6,9.4,1.2,1.2,.9,UP);stack(44.4,3.6,1.3,1.2,1.1,UP);stack(10.4,28.4,1.3,1.3,1.1,UP);stack(51,27.4,1.4,1.2,1,UP);
for(const[x,z]of[[10.6,3.4],[23,8.8],[53,3.6],[4,27],[19,28],[52.4,33]]){box(x-.42,UP,z-.42,x+.42,UP+.02,z+.42,M.roof,{solid:false,block:false});deco(x-.03,UP,z-.03,x+.03,UP+2.6,z+.03,M.steel,.8);deco(x-.4,UP+2,z-.02,x+.4,UP+2.04,z+.02,M.steel,.8);deco(x-.3,UP+2.3,z-.02,x+.3,UP+2.34,z+.02,M.steel,.8)}   // aerials

// ---------- things you can push ----------
for(const[x,z]of[[15.2,4.8],[27.4,30],[37.6,6.4],[41,33.4],[29,16],[12.2,17.8],[49.6,23.0-.6],[52.8,8.6]])mover('crate',x,z);
for(const[x,z]of[[7.6,27],[8.2,31],[15.7,22.2],[45,30.95-2.3],[33.2,14],[44.6,7.5]])mover('cart',x,z);
for(const[x,z]of[[14,7.2],[15.4,30.6],[28.4,26],[37.9,10],[53.6,9.4],[5.7,14],[40.4,18.2-.3],[21.4,14.3],[51.8,15]])mover('barrel',x,z);
for(const[x,z]of[[7.6,7.2],[41,5.6],[49,3.4],[12.2,33],[24.4,27.4],[45.6,33]])mover('crate',x,z,UP);

// ---------- floors that give you away ----------
patch('carpet',29.2,25.2,39.8,32.2);patch('carpet',25.2,3.7,34.8,7,UP);patch('carpet',29.2,29.6,39.8,32.2,UP);patch('water',10.4,15.8,13.6,18.6);patch('water',36.8,16.9,41.4,18.6);patch('water',27.7,17.2,30.4,19);patch('water',47,16.4,50,18.2);
patch('glass',4.2,9.9,7,10.8);patch('glass',17.2,9.4,20,10.7);patch('glass',22.8,25.3,25,26);patch('glass',10.2,25.2,12.8,25.9);patch('glass',30.2,25.3,32.2,26.4);patch('glass',44.2,25.2,46.6,26.4);patch('glass',39.8,9.8,42,10.7);
export const surfaceAt=surfaces(patches);
for(const[x,z]of[[11.4,14],[20,15.4],[27,22.4],[35.8,17],[44.4,17.2],[50.6,14.4],[16,22],[5.8,22.2],[8,7.6],[23.8,9.8],[42.6,7.4],[8.2,29.4],[24.6,30],[37.6,31.6],[14.6,11.9-6]])prop('can',x,z);
for(const[x,z]of[[7.4,13.6],[29.4,22.6],[40.8,15],[18,15],[10.6,8],[34,7.4],[46.4,31],[33.4,30.4],[28.6,31.4]])prop('bottle',x,z);
for(const[x,z]of[[14.6,6.6],[27.8,28.6],[38,9],[19.2,6],[3.4,31],[52.4,26.2],[31.8,8.4]])prop('box',x,z);for(const[x,z]of[[9.8,8],[28.6,7.6],[42.6,9.6],[36.8,27.4],[24,27.6]])prop('chair',x,z);
chain(27.4,32,3);chain(15.2,10,3);chain(51.8,4,3.2);

// ---------- light: a dead sun through smoke, a few bulbs that still work ----------
for(const[x,z]of[[6,7.4],[11,3.6],[20,6.4],[33,4.2],[28,5.4],[43,7.6],[49.6,9.4],[53.4,3.8],[8,30.4],[12.9,27.4],[21,30],[25,29.4],[34,28],[38.4,32.6],[47.4,28.8],[52.4,31]])lamp(x,3.2,z,.2);
for(const[x,z]of[[28.6,5],[33.6,5.4],[27.4,9.2],[32.6,9.2],[32,27.6],[37.6,27.4],[34,31],[39,31.4]])lamp(x,UP+2.9,z,.2);
for(const[x,y,z]of[[14.5,3,1.7],[27.5,3,34.3],[41.5,3,34.3],[36.8,3,1.7],[.9,5,18],[55,5,18],[31.2,3.2,18],[22,2.8,17.9]])lamp(x,y,z,.9,'red');

export const sun={dir:[-.62,.38,-.52],k:2.6,sky:1.5};
export function placeAt(x,z,y=0){
  if(y>3){if(x>30&&x<32.4&&z>11&&z<25)return'the footbridge';if(z<11){if(x>25&&x<35)return'upstairs in the apartments';return x<16?'the diner roof':x<25?'the pharmacy roof':x<38.5?'the fire escape':x<47?'the laundromat roof':'the garage roof'}if(x>29&&x<40)return'upstairs in the hotel';return x<16?'the grocery roof':x<29?'the bookshop roof':x<43?'the back stairs':'the hardware shop roof'}
  if(z<11)return x<13?'the diner':x<16?'the alley by the diner':x<25?'the pharmacy':x<35?'the apartments':x<38.5?'the alley by the laundromat':x<47?'the laundromat':'the garage';
  if(z>25)return x<14?'the grocery':x<17?'the alley by the grocery':x<26?'the bookshop':x<29?'the alley by the hotel':x<40?'the hotel':x<43?'the alley behind the hotel':'the hardware shop';
  if(x>17&&x<27.6&&z>16.6&&z<19.2)return'the bus';return'the street, '+(x<19?'west end':x<38?'by the bus':'east end');
}
/** Clear for half a minute, then it rolls in for half a minute. */
export const fogAt=t=>{const p=((t%76)+76)%76,s=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};return s((p-33)/9)*(1-s((p-64)/9))};
export const START={hunt:[53.4,18,-PI/2],hide:[[14.6,15.9],[16,20.6],[19.6,14.2],[14.2,22],[25.4,14.6],[22.2,15.6],[28.8,12]]};
