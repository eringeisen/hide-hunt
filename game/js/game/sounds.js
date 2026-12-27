// Every noise in the building, made from scratch and placed where it happened.
export async function makeSounds(ctx,out,hall,voices){
  const SR=ctx.sampleRate,rnd=(a,b)=>a+Math.random()*(b-a);
  const buf=(d,f)=>{const n=Math.ceil(d*SR),b=ctx.createBuffer(1,n,SR),x=b.getChannelData(0);f(x,n);let m=0;for(const v of x)m=Math.max(m,Math.abs(v));if(m)for(let i=0;i<n;i++)x[i]/=m;return b};
  const bp=(f,q)=>{let a=0,b=0;const w=2*Math.sin(Math.PI*Math.min(f,SR/6)/SR);return v=>{b+=w*a;const h=v-b-q*a;a+=w*h;return a}};   // small resonant filter
  const noise=()=>Math.random()*2-1,E=Math.exp;
  const hits=(d,list,body=0,bf=90)=>buf(d,(x,n)=>{const F=list.map(l=>bp(l[0],l[1]));for(let i=0;i<n;i++){const t=i/SR,z=noise();let s=0;list.forEach((l,k)=>{const u=t-(l[4]||0);if(u>=0)s+=F[k](z)*l[2]*E(-u*l[3])});x[i]=s+body*Math.sin(6.283*bf*t*(1-.3*t))*E(-t*26)}});
  const ring=(d,f0,parts,dec,click=.4)=>buf(d,(x,n)=>{const p=parts.map(m=>[m*f0*rnd(.99,1.01),rnd(0,6),1/(1+m*.25)]),F=bp(3000,.6);for(let i=0;i<n;i++){const t=i/SR;let s=0;for(const[f,h,a]of p)s+=Math.sin(6.283*f*t+h)*a*E(-t*(dec+f*.0016));x[i]=s*Math.min(1,t*900)+F(noise())*click*E(-t*70)}});
  const grain=(d,rate,f,q,len,envf)=>buf(d,(x,n)=>{const F=bp(f,q);let e=0;for(let i=0;i<n;i++){const t=i/SR;if(Math.random()<rate*envf(t/d)/SR)e=rnd(.4,1);e*=E(-1/(SR*len));x[i]=F(noise())*e*envf(t/d)}});
  const squeal=(d,f0,f1,rough,env)=>buf(d,(x,n)=>{let p=0;const A=bp(f0*2.3,.12),B=bp(f0*4.1,.12);let w=0;for(let i=0;i<n;i++){const u=i/n;w+=(noise()-w)*.0009*rough;const f=(f0+(f1-f0)*u)*(1+w*14+.03*Math.sin(u*40));p+=f/SR;const s=(p%1)*2-1;x[i]=(A(s)+B(s)*.7)*env(u)*(Math.random()<.0004*rough?.2:1)}});
  const many=(k,f)=>Array.from({length:k},f),bump=u=>Math.sin(Math.PI*Math.min(1,u))**.7;
  const B={
    step0:many(4,()=>hits(.2,[[rnd(170,240),.5,1.5,34],[rnd(1500,2300),.7,.5,75],[rnd(3200,4200),.6,.25,48,.03]],.9,rnd(74,92))),
    step1:many(4,()=>ring(.42,rnd(210,260),[1,2.76,5.4,8.9],13,.8)),
    step2:many(4,()=>hits(.5,[[rnd(500,800),.4,1.4,16],[rnd(1300,2100),.25,.9,11,.04],[rnd(2600,3400),.3,.5,18,.08]],.4,70)),
    step3:many(4,()=>grain(.36,rnd(170,260),rnd(3600,5200),.35,.0035,u=>(1-u)**1.6)),
    step4:many(3,()=>hits(.18,[[rnd(120,170),.6,1.6,38],[rnd(500,700),.9,.15,60]],.8,64)),
    can:many(3,()=>ring(.5,rnd(900,1200),[1,1.52,2.3,3.4,4.9],11,1)),bottle:many(3,()=>ring(.6,rnd(1500,1900),[1,2.1,3.3],9,.5)),box:many(2,()=>hits(.35,[[rnd(240,320),.4,1.4,18],[rnd(900,1300),.5,.6,22]],.5,80)),
    chair:many(2,()=>squeal(.5,rnd(240,300),rnd(200,260),9,u=>bump(u)*(.4+.6*Math.random()))),roll:many(3,()=>grain(.34,rnd(60,110),rnd(1500,2300),.12,.006,u=>bump(u))),chain:many(3,()=>{const h=many(7,()=>[rnd(0,.5),rnd(1800,4200)]);return buf(.9,(x,n)=>{for(let i=0;i<n;i++){const t=i/SR;let s=0;for(const[o,f]of h)if(t>o)s+=(Math.sin(6.283*f*(t-o))+.6*Math.sin(6.283*f*1.47*(t-o)))*E(-(t-o)*26);x[i]=s}})}),
    door:many(2,()=>hits(.9,[[rnd(280,360),.12,1,9],[rnd(900,1200),.1,.5,14],[2600,.5,.6,50],[rnd(150,190),.1,1.2,6,.09]],1,58)),slam:many(2,()=>hits(1.4,[[rnd(120,150),.06,1.8,4.5],[rnd(380,480),.06,1.1,6],[rnd(1100,1400),.08,.5,9],[3000,.6,.8,60]],1.7,48)),
    creak:many(3,()=>squeal(rnd(1.3,1.8),rnd(180,260),rnd(260,400),5,u=>bump(u)*(.5+.5*Math.sin(u*31)**2))),locker:many(3,()=>hits(.7,[[rnd(520,680),.07,1.1,10],[rnd(1300,1700),.07,.8,13],[2900,.5,.7,55],[rnd(420,520),.08,.9,11,.12]],.5,95)),
    cloth:many(3,()=>grain(.55,900,rnd(1700,2600),.8,.004,bump)),crate:many(2,()=>hits(.6,[[rnd(210,290),.2,1.4,14],[rnd(620,820),.2,.8,18],[rnd(260,330),.2,1.1,15,.16]],.9,82)),
    groan:many(2,()=>squeal(2.6,rnd(54,72),rnd(60,96),6,u=>bump(u))),knock:many(1,()=>{const a=ring(.5,330,[1,2.4,3.9],12,.6).getChannelData(0);return buf(1.7,(x,n)=>{for(const o of[0,.32,.95])for(let i=0;i<a.length;i++){const k=i+(o*SR|0);if(k<n)x[k]+=a[i]*(o?.8:1)}})}),
    crash:many(1,()=>hits(2.2,[[180,.07,1.6,4],[520,.07,1.1,5,.12],[1400,.1,.8,7,.2],[2600,.4,.7,9,.34],[240,.07,1.2,5,.5]],1.4,52)),
    in:many(2,()=>hits(1,[[900,.7,0,1]],0)),breathIn:many(3,()=>buf(1.05,(x,n)=>{const F=bp(rnd(950,1150),.7),G=bp(2100,.8);for(let i=0;i<n;i++){const u=i/n,z=noise();x[i]=(F(z)+G(z)*.35)*Math.sin(Math.PI*u)**1.4}})),breathOut:many(3,()=>buf(1.25,(x,n)=>{const F=bp(rnd(420,520),.6),G=bp(1300,.7);for(let i=0;i<n;i++){const u=i/n,z=noise();x[i]=(F(z)*1.2+G(z)*.25)*Math.sin(Math.PI*u)**1.1*(1+.25*Math.sin(u*n/SR*980))}})),
    heart:many(1,()=>buf(.5,(x,n)=>{for(let i=0;i<n;i++){const t=i/SR,h=o=>t>o?Math.sin(6.283*(52-20*(t-o))*(t-o))*E(-(t-o)*19):0;x[i]=h(0)+.7*h(.2)}})),
    squelch:many(1,()=>buf(.24,(x,n)=>{const F=bp(1900,.5);for(let i=0;i<n;i++)x[i]=F(noise())*(i<n*.8?1:0)}))
  };
  const V={};await Promise.all(Object.entries(voices).map(async([k,b])=>{try{V[k]=await ctx.decodeAudioData(await b.arrayBuffer())}catch{}}));
  const LV={step:.5,can:.75,bottle:.55,box:.5,chair:.5,roll:.35,chain:.6,door:.8,slam:1.1,creak:.45,locker:.7,cloth:.35,crate:.7,groan:.8,knock:.9,crash:1.3};
  const pick=l=>l[Math.floor(Math.random()*l.length)],bus=ctx.createGain();bus.gain.value=1.5;bus.connect(out);
  function flat(name,vol=1,rate=1,when=0){const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=pick(B[name]);s.playbackRate.value=rate;g.gain.value=vol;s.connect(g).connect(bus);s.start(ctx.currentTime+when)}
  /** ev from the rules; at = listener; muffle = {d,c} how far it feels and what is in between. */
  function play(ev,own,far){
    const land=ev.kind==='land';if(land)ev={...ev,kind:'step',r:ev.r*1.15};let k=ev.kind==='step'?'step'+(ev.v|0):ev.kind;if(!B[k])return;const strength=Math.min(1.5,ev.r/9),vol=(LV[ev.kind]??.6)*(ev.kind==='step'?Math.min(1.35,ev.r/8):ev.kind==='door'||ev.kind==='slam'||ev.kind==='creak'?Math.min(1.2,ev.r/11):.35+.65*(ev.v??1));
    const s=ctx.createBufferSource(),g=ctx.createGain(),lp=ctx.createBiquadFilter();s.buffer=pick(B[k]);s.playbackRate.value=(land?.72:1)*rnd(.93,1.07)*(ev.kind==='door'||ev.kind==='slam'||ev.kind==='creak'?(ev.v||1):1);lp.type='lowpass';
    if(own){g.gain.value=vol*.62;lp.frequency.value=ev.kind==='step'?4200:10000;s.connect(lp).connect(g).connect(bus);const w=ctx.createGain();w.gain.value=vol*.09;lp.connect(w).connect(hall)}
    else{const d=far.d;if(d>40)return;const fall=1/(1+Math.pow(d/(3.2+5*strength),2));if(fall*vol<.004)return;g.gain.value=vol*1.7;lp.frequency.value=Math.max(260,9500*Math.exp(-(d-far.near)*.16)*Math.exp(-far.near*.03));
      const p=ctx.createPanner();p.panningModel='HRTF';p.distanceModel='linear';p.rolloffFactor=0;p.positionX.value=ev.x;p.positionY.value=ev.y;p.positionZ.value=ev.z;const f=ctx.createGain();f.gain.value=fall;s.connect(lp).connect(g).connect(f).connect(p).connect(bus);const w=ctx.createGain();w.gain.value=Math.sqrt(fall)*.2;g.connect(w).connect(hall)}
    s.start();
  }
  function ears(x,y,z,yaw){const l=ctx.listener,fx=Math.sin(yaw),fz=Math.cos(yaw);if(l.positionX){l.positionX.value=x;l.positionY.value=y;l.positionZ.value=z;l.forwardX.value=fx;l.forwardY.value=0;l.forwardZ.value=fz;l.upX.value=0;l.upY.value=1;l.upZ.value=0}else{l.setPosition(x,y,z);l.setOrientation(fx,0,fz,0,1,0)}}
  let speaking=0;function say(name,vol=.62,delay=0){const b=V[name];if(!b)return;const t=Math.max(ctx.currentTime+delay,speaking),s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;g.gain.value=vol;s.connect(g).connect(bus);const w=ctx.createGain();w.gain.value=vol*.3;s.connect(w).connect(hall);s.start(t);speaking=t+b.duration-1.3}
  return{play,flat,ears,say,stop(){bus.gain.setTargetAtTime(0,ctx.currentTime,.1);setTimeout(()=>bus.disconnect(),800)}};
}
