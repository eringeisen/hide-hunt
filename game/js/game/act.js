// What a survivor's body does, seen by everyone else: it picks from the recorded movements and flows from one into the next.
// Only looks. Speeds, noise, reach and catching are decided in sim.js and don't change here.
import{gait}from'./render.js';
import{ray}from'./sim.js';
import{sample,loop,stride,turnFrom,blend,twist,arm,follow,STRIDE,LONG}from'./moves.js';
const TAU=Math.PI*2,off=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),soft=(a,b,v)=>{const k=Math.min(1,Math.max(0,(v-a)/(b-a)));return k*k*(3-2*k)},ease=(dt,r)=>1-Math.exp(-dt*r),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const SIDES=[[1,0],[-1,0],[0,1],[0,-1]];
/** The nearest wall close enough to press your back against: which way it faces and how far off it is. */
function wall(x,y,z,low,doors){let best=null;const h=y+(low?.55:1.15);for(const[dx,dz]of SIDES){const at=s=>ray(x+dz*s,h,z+dx*s,x+dz*s+dx*.8,h,z+dx*s+dz*.8,doors)*.8,d=at(0);if(d<.56&&Math.max(at(.3),at(-.3))<.6&&(!best||d<best.d))best={face:Math.atan2(-dx,-dz),d,dx,dz}}return best}

export function act(v,b,x,z,dt,t,{seed=0,reach=0,doors}={}){
  const y=b.y||0,up=y>(b.floor||0)+.06,busy=b.spot!=null||b.prone||b.slide>0||!!b.go||b.team==='out',dash=b.dodging>0;
  // how they are really moving
  if(dt>0){const jump=v.lx==null||Math.hypot(x-v.lx,z-v.lz)>1.5||v.hid,k=ease(dt,16);v.vx=jump?0:(v.vx||0)+((x-v.lx)/dt-(v.vx||0))*k;v.vz=jump?0:(v.vz||0)+((z-v.lz)/dt-(v.vz||0))*k;v.lx=x;v.lz=z;if(jump){v.yaw=b.yaw;v.top=y;v.act=null;v.w=0;v.was=null}}
  const pace=Math.hypot(v.vx||0,v.vz||0),way=pace>.35?Math.atan2(v.vx,v.vz):b.yaw,sp=v.sp;
  // which way the body points: quick turns lag behind the eyes a little, and the feet shuffle round to catch up
  const was=v.yaw,gap=off(v.yaw,b.yaw);if(v.act?.k!=='turn')v.yaw=b.yaw+gap*(1-ease(dt,sp>2.7?14:Math.abs(gap)>.7?3.8:9));
  v.spin=(v.spin||0)+((dt>0?off(v.yaw,was)/dt:0)-(v.spin||0))*ease(dt,10);

  // one-off movements
  const go=(k,o={})=>{v.act={k,t:0,T:LONG[k],rate:1.4,fade:.18,...o};v.w=Math.min(v.w||0,.0)};
  if(busy){if(b.spot!=null||b.team==='out')v.act=null;else if(v.act)v.act.end=true;v.top=y;v.gone=b.spot!=null}
  else{
    if(v.gone){v.gone=false;if(b.team==='hide'&&pace<1.5)go('rise',{rate:1.7})}
    if(dash&&!v.dash)go('roll',{t:.3,rate:2,dir:way,free:.3,side:off(b.yaw,way)<0});
    else if(up){v.top=Math.max(v.top??y,y);if(!v.up&&v.act?.k!=='roll')v.act=null}
    else{const drop=(v.top??y)-y;v.top=y;
      if(drop>1.3)pace>2.2?go('tumble',{rate:1.55,dir:way,free:.1}):go('land',{rate:drop>2.4?1.35:2.1});
      if(!v.act){const e=off(v.yaw,b.yaw);if(!b.crouch&&b.sp>2.7&&Math.abs(e)>.6)go('turn',{t:turnFrom(Math.abs(e))*LONG.turn,rate:1.5,e,side:e<0});
        else if(!b.crouch&&sp>3.3&&b.sp<.6&&pace<sp*.9)go('stop',{rate:1.35})}}}
  v.dash=dash;v.up=up;

  // the everyday ones, from standing still to a full run
  const fast=b.team==='hunt'?'sprint':'run',R=soft(2.8,3.7,sp);let rel=off(way,v.yaw),back=Math.abs(rel)>1.9;if(back)rel=off(rel,Math.PI);
  v.hips=(v.hips||0)+((pace>.5&&!b.crouch?clamp(rel,-.95,.95):0)-(v.hips||0))*ease(dt,8);
  v.ph+=sp*dt*(back?-1:1)*TAU/(b.crouch?1.366:STRIDE.walk+(STRIDE[fast]-STRIDE.walk)*R);
  const plain=gait(v.ph,sp*(1-v.air),Math.max(v.cr*(1-v.pr)*(1-v.sl),v.air*.4,v.go*.7),t,{nod:v.pr*-.8+v.sl*.5,prone:v.pr>.01?v.pr:0,seed,reach,turn:0});
  let P=loop('idle',(t+seed*1.7)/LONG.idle);
  {const s=Math.abs(v.spin),k=soft(.5,1.8,s)*(1-soft(.3,1,sp));v.shuf=(v.shuf||0)+s*dt/1.5;P=blend(P,loop(v.spin>0?'left':'right',v.shuf),k)}
  P=blend(P,stride('walk',v.ph),soft(.1,1.1,sp));P=blend(P,stride(fast,v.ph),R);P=twist(P,1,-v.hips);
  // crouching: straight ahead as before, sideways with the recorded sneak
  if(v.cr>.004){v.side=(v.side||0)+((pace>.4?soft(.6,1.1,Math.abs(off(way,v.yaw)))*soft(.6,1.1,Math.PI-Math.abs(off(way,v.yaw))):0)-(v.side||0))*ease(dt,8);const L=off(way,v.yaw)>0;v.sn=(v.sn||0)+pace*dt/STRIDE.lowL;P=blend(P,blend(plain,loop(L?'lowL':'lowR',v.sn),v.side),v.cr)}

  // hiding with a wall right behind: back against it, and along it sideways
  let face=v.yaw+v.hips,dx=0,dz=0;
  if(dt>0){v.look4=(v.look4||0)-dt;if(v.look4<=0){v.look4=.12;const w=b.team==='hide'&&!busy&&!up&&!v.act&&pace<1.75&&sp<1.75?wall(x,y,z,b.crouch,doors):null;v.wall=w&&(pace<.4||Math.abs(Math.cos(way-w.face))<.55)?w:null}
    v.calm=v.wall?(v.calm||0)+dt:0}
  const lean=v.wall&&v.calm>.3;if(lean){if(!(v.cov>.01)){v.cf=v.wall.face;v.into=Math.abs(off(v.yaw,v.wall.face))>1.9?0:9}v.cf=v.wall.face;v.cd=v.wall}
  v.cov=clamp((v.cov||0)+(lean?dt/.3:-dt/.25),0,1);
  if(v.cov>0&&v.cf!=null){const low=v.cr>.5,k=v.cov*v.cov*(3-2*v.cov),slip=pace*Math.sin(off(way,v.cf));v.into+=dt*1.3;v.sn=(v.sn||0)+(pace*dt)/1.2;
    const hold=c=>sample(c,v.into/LONG[c]);let C=blend(hold('wall'),hold('wallLow'),v.cr);const m=soft(.15,.7,Math.abs(slip));C=blend(C,blend(loop(slip>0?'sneakL':'sneakR',v.sn),loop(slip>0?'lowL':'lowR',v.sn),v.cr),m);
    v.nod=(v.nod||0)+(clamp(off(v.yaw,v.cf),-1,1)*.7-(v.nod||0))*ease(dt,7);C=twist(C,2,v.nod);P=blend(P,C,k);face+=off(v.cf,face)*k;const q=Math.max(0,v.cd.d-.27)*k;dx=v.cd.dx*q;dz=v.cd.dz*q}

  // in the air
  if(v.air>.004){const u=(b.vy||0)>.5||!up?'jump':'fall';v.high=up?(v.high||0)+dt:0;P=blend(P,v.high<LONG.jump&&u==='jump'?sample('jump',v.high/LONG.jump):loop('fall',t/LONG.fall),v.air*(.55+.45*soft(.45,.9,v.high)))}
  // a one-off on top of all that
  const A=v.act;v.w=v.w||0;let still=0;
  if(A){A.t+=dt*A.rate;const left=(A.T-A.t)/A.rate,quit=left<=0||A.k==='turn'&&(b.sp<1.5||up)||A.k==='stop'&&(b.sp>.8||b.crouch)||(A.k==='land'||A.k==='rise')&&A.t>.25&&pace>1.2;if(quit)A.end=true;
    const w=v.w=A.end?Math.max(0,v.w-dt/.16):Math.min(1,v.w+dt/.07,Math.max(0,left/A.fade));still=w*(A.k==='roll'||A.k==='tumble'||A.k==='land'?1:0);
    if(A.dir!=null){if((A.free-=dt)>0&&pace>2)A.dir+=off(way,A.dir)*ease(dt,30);face+=off(A.dir,face)*w*soft(0,.45,left)}
    else if(A.k==='turn'){if(A.end){const e=off(v.yaw,b.yaw);v.yaw=b.yaw+e*(1-ease(dt,14))}else{A.by=A.by==null?b.yaw:A.by+off(b.yaw,A.by)*ease(dt,14);v.yaw=A.by+A.e*(1-w)}face=v.yaw}
    P=blend(P,sample(A.k,A.t/A.T,!!A.side),w);if(A.end&&w<=0)v.act=null}else v.w=0;
  if(reach)P=arm(P,gait(v.ph,Math.min(sp,2.2)*(1-v.air),v.cr*.5,t,{seed,reach}),.88*(1-still));
  // crawling, sliding, vaulting and climbing keep their own poses
  P=blend(P,plain,Math.max(v.pr,v.sl,v.go));if(v.pr>.5||v.sl>.5||v.go>.5)face=v.yaw;
  if(busy&&b.spot!=null)v.was=null;v.mx=(v.mx||0)+(dx-(v.mx||0))*ease(dt,12);v.mz=(v.mz||0)+(dz-(v.mz||0))*ease(dt,12);
  return{pose:follow(v,P,face,ease(dt,30)),face,dx:v.mx,dz:v.mz}}
