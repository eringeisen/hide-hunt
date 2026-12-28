// Real recordings, placed where they happened. The set is built by tools/sounds.py.
import MAP from'./sfxmap.js';
export async function makeSounds(ctx,out,hall,files){
  const SR=ctx.sampleRate,rnd=(a,b)=>a+Math.random()*(b-a),B={},V={};
  await Promise.all(Object.entries(files).map(async([k,b])=>{try{V[k]=await ctx.decodeAudioData(await b.arrayBuffer())}catch{}}));
  const set=V.set;delete V.set;
  if(set){const d=set.getChannelData(0);
    // some decoders add a sliver of silence at the front, so line everything up on the first sound
    let i0=0;while(i0<d.length&&Math.abs(d[i0])<.02)i0++;const off=Math.max(0,i0/SR-MAP.step0[0][0]-.002);const lag=off<.2?off:0;
    for(const[k,l]of Object.entries(MAP))B[k]=l.map(([s,n])=>{const a=Math.floor((s+lag)*SR),m=Math.ceil(n*SR),b=ctx.createBuffer(1,m,SR);b.copyToChannel(d.subarray(a,a+m),0);return b})}
  // the room: bare concrete and steel, about a second and a half
  const room=ctx.createConvolver(),L=Math.floor(SR*1.7),ir=ctx.createBuffer(2,L,SR);
  for(let c=0;c<2;c++){const x=ir.getChannelData(c);let lp=0;for(let i=0;i<L;i++){const t=i/SR;lp+=((Math.random()*2-1)-lp)*(.12+.5*Math.exp(-t*4));x[i]=lp*Math.exp(-t*4.4)*Math.min(1,t*60)}for(let k=0;k<9;k++){const i=Math.floor(rnd(.008,.075)*SR);x[i]+=rnd(-.9,.9)*(1-i/SR*8)}}
  room.buffer=ir;const wetOut=ctx.createGain();wetOut.gain.value=.8;
  const bus=ctx.createGain();bus.gain.value=1.5;bus.connect(out);room.connect(wetOut).connect(bus);
  // noises in the rules that share a recording: [recording, loudness, speed]
  const SAME={knock:['clang',.6,1.25],crash:['clang',1.2,.9],roll:['can',.14,1.3],slam:['clang',1,.8],shutter:['shut1',.7,1]},QUIET=new Set(['groan']);
  const LV={step:.62,can:.6,bottle:.5,box:.55,chair:.5,chain:.4,creak:.4,soft:.5,pushcrate:.5,pushbarrel:.45,pushcart:.42};
  const last={},pick=k=>{const l=B[k];let i=Math.floor(Math.random()*l.length);if(i===last[k]&&l.length>1)i=(i+1+Math.floor(Math.random()*(l.length-1)))%l.length;last[k]=i;return l[i]};   // never the same one twice running
  function flat(name,vol=1,rate=1,when=0){const[k,q,w]=SAME[name]||[name,1,1];if(!B[k])return;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=pick(k);s.playbackRate.value=rate*w;g.gain.value=vol*q;s.connect(g).connect(bus);g.connect(room);s.start(ctx.currentTime+when)}
  /** ev from the rules; far = how far it feels and what is in between. */
  function play(ev,own,far){
    if(QUIET.has(ev.kind))return;const land=ev.kind==='land',step=land||ev.kind==='step';let[k,q,w]=SAME[ev.kind]||[step?'step'+(ev.v|0):ev.kind,1,1];if(!B[k])return;
    const strength=Math.min(1.5,ev.r/9),run=step&&!land&&ev.r>10,soft=step&&ev.r<4.6;
    const vol=q*(LV[step?'step':k]??.8)*(step?Math.min(1.3,Math.pow(ev.r/8,.8)):/^(door|slam|creak)/.test(k)?Math.min(1.15,ev.r/11):.35+.65*(ev.v??1))*(/[OS]$/.test(k)?Math.min(1.1,.25+ev.r/9):1);
    const s=ctx.createBufferSource(),g=ctx.createGain(),lp=ctx.createBiquadFilter();s.buffer=pick(k);s.playbackRate.value=w*(land?.82:run?.97:1)*rnd(.95,1.05);lp.type='lowpass';lp.Q.value=.3;
    if(own){g.gain.value=vol*.62*(step?rnd(.85,1.1):1);lp.frequency.value=step?(soft?1700:run?9000:6000):12000;s.connect(lp).connect(g).connect(bus);const x=ctx.createGain();x.gain.value=step?.22:.4;g.connect(x).connect(room)}
    else{const d=far.d;if(d>40)return;const fall=1/(1+Math.pow(d/(3.2+5*strength),2));if(fall*vol<.004)return;g.gain.value=vol*(step?rnd(.85,1.1):1);lp.frequency.value=Math.min(soft?2200:12000,Math.max(260,11000*Math.exp(-(d-far.near)*.16)*Math.exp(-far.near*.03)));
      const p=ctx.createPanner();p.panningModel='HRTF';p.distanceModel='linear';p.rolloffFactor=0;p.positionX.value=ev.x;p.positionY.value=ev.y;p.positionZ.value=ev.z;
      if(far.echo){                                                  // tunnels: it comes back off the tiles from somewhere else, nearly as loud
        const a=rnd(0,6.28),l=ctx.listener,X=l.positionX?.value??ev.x,Z=l.positionZ?.value??ev.z;if(far.near>3){p.positionX.value=X+(ev.x-X)*.35+Math.cos(a)*far.near*.8;p.positionZ.value=Z+(ev.z-Z)*.35+Math.sin(a)*far.near*.8}
        for(const[t,q]of[[.13,.6],[.31,.4],[.55,.22]]){const e=ctx.createDelay(1),h=ctx.createGain(),o=ctx.createPanner(),b=a+rnd(1.4,4.8);e.delayTime.value=t*rnd(.85,1.15);h.gain.value=fall*q;o.panningModel='HRTF';o.rolloffFactor=0;o.positionX.value=X+Math.cos(b)*8;o.positionY.value=ev.y;o.positionZ.value=Z+Math.sin(b)*8;g.connect(e).connect(h).connect(o).connect(bus)}}const f=ctx.createGain();f.gain.value=fall;s.connect(lp).connect(g).connect(f).connect(p).connect(bus);const x=ctx.createGain();x.gain.value=Math.sqrt(fall)*.5;g.connect(x).connect(room)}
    s.start();
  }
  function ears(x,y,z,yaw){const l=ctx.listener,fx=Math.sin(yaw),fz=Math.cos(yaw);if(l.positionX){l.positionX.value=x;l.positionY.value=y;l.positionZ.value=z;l.forwardX.value=fx;l.forwardY.value=0;l.forwardZ.value=fz;l.upX.value=0;l.upY.value=1;l.upZ.value=0}else{l.setPosition(x,y,z);l.setOrientation(fx,0,fz,0,1,0)}}
  let speaking=0;function say(name,vol=.62,delay=0){const b=V[name];if(!b)return;const t=Math.max(ctx.currentTime+delay,speaking),s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;g.gain.value=vol;s.connect(g).connect(bus);const w=ctx.createGain();w.gain.value=vol*.3;s.connect(w).connect(hall);s.start(t);speaking=t+b.duration-1.3}
  return{play,flat,ears,say,ready:!!set,stop(){bus.gain.setTargetAtTime(0,ctx.currentTime,.1);setTimeout(()=>bus.disconnect(),800)}};
}
