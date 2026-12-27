// All sound is made live in the browser: wind, rumble, metal, drips and the siren.
export function makeSound(){
  let c,out,hall,amb,wild,low=false,room=false,vol=.9,timers=[];
  const now=()=>c.currentTime,rnd=(a,b)=>a+Math.random()*(b-a);
  const noise=(s,brown)=>{const b=c.createBuffer(1,c.sampleRate*s,c.sampleRate),d=b.getChannelData(0);let l=0;
    for(let i=0;i<d.length;i++){const w=Math.random()*2-1;if(brown){l=(l+.02*w)/1.02;d[i]=l*3.2}else d[i]=w}return b};
  const G=(v,to)=>{const g=c.createGain();g.gain.value=v;g.connect(to);return g};
  const F=(type,f,q,to)=>{const n=c.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q;n.connect(to);return n};
  const loop=(buf,to)=>{const s=c.createBufferSource();s.buffer=buf;s.loop=true;s.connect(to);s.start(0,Math.random()*2);return s};
  function lfo(param,f,depth){const o=c.createOscillator(),g=c.createGain();o.frequency.value=f;g.gain.value=depth;o.connect(g).connect(param);o.start()}
  let meter=null;
  // Browsers hold sound back until someone clicks or presses a key, and can put it to sleep again later
  function wake(){if(c&&c.state!=='running'&&c.state!=='closed')c.resume().catch(()=>{})}
  function heard(){if(!meter)return 0;const x=new Float32Array(1024);meter.getFloatTimeDomainData(x);let s=0;for(const v of x)s+=v*v;return Math.sqrt(s/1024)}
  function start(){
    if(c){wake();return}
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    c=new AC();wake();out=c.createGain();out.gain.value=vol;
    const lim=c.createDynamicsCompressor();lim.threshold.value=-8;lim.ratio.value=12;lim.attack.value=.004;lim.release.value=.2;const lift=c.createGain(),air=c.createBiquadFilter(),low=c.createBiquadFilter();lift.gain.value=1.5;air.type='highshelf';air.frequency.value=260;air.gain.value=5;low.type='highpass';low.frequency.value=38;out.connect(low).connect(air).connect(lift).connect(lim);meter=c.createAnalyser();meter.fftSize=1024;const soft=c.createWaveShaper();soft.curve=Float32Array.from({length:1025},(_,i)=>{const x=(i/512-1)*2;return Math.tanh(x)*.92});soft.oversample='2x';const pre=c.createGain();pre.gain.value=.5;lim.connect(pre).connect(soft);soft.connect(meter);soft.connect(c.destination);
    hall=c.createConvolver();const L=c.sampleRate*4.5,ir=c.createBuffer(2,L,c.sampleRate);
    for(let k=0;k<2;k++){const d=ir.getChannelData(k);let lp=0;for(let i=0;i<L;i++){lp+=((Math.random()*2-1)-lp)*(.5-.38*i/L);d[i]=lp*Math.pow(1-i/L,2.6)}}
    hall.buffer=ir;hall.connect(G(.9,out));
    amb=G(0,out);wild=G(room?0:1,amb);amb.gain.setTargetAtTime(low?0:room?.16:1,now(),1.4);
    const brown=noise(5,true),white=noise(4);
    loop(brown,F('lowpass',85,.7,G(.5,amb)));
    const wg=G(.10,wild),wf=F('bandpass',420,1.1,wg);loop(white,wf);lfo(wf.frequency,.07,190);lfo(wg.gain,.11,.05);
    const hum=c.createOscillator();hum.type='sawtooth';hum.frequency.value=50;hum.connect(F('lowpass',420,1,G(.02,wild)));hum.start();
    const later=(f,a,b)=>{const go=()=>{if(vol>0&&!low&&c.state==='running'&&!document.hidden)f();timers.push(setTimeout(go,rnd(a,b)*1000))};timers.push(setTimeout(go,rnd(a,b)*600))};
    later(()=>{if(!room)creak()},9,20);later(()=>{if(!room)drip()},3,9);later(()=>{if(!room)siren(.05,9)},45,80);
  }
  function env(g,t,pts){g.gain.setValueAtTime(.0001,t);for(const[d,v]of pts)g.gain.linearRampToValueAtTime(v,t+d)}
  function creak(){const t=now(),d=rnd(1.2,2.6),o=c.createOscillator();o.type='sawtooth';const f=rnd(55,95);
    o.frequency.setValueAtTime(f,t);for(let i=1;i<9;i++)o.frequency.linearRampToValueAtTime(f*rnd(.8,1.35),t+d*i/9);
    const g=G(0,hall);env(g,t,[[d*.3,.05],[d*.7,.03],[d,0.0001]]);o.connect(F('bandpass',rnd(420,900),14,g));o.connect(F('bandpass',rnd(1100,1700),18,g));o.start(t);o.stop(t+d+.1)}
  function drip(){const t=now(),o=c.createOscillator(),g=G(0,hall),f=rnd(900,1500);o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.7,t+.05);
    env(g,t,[[.004,rnd(.02,.06)],[.09,.0001]]);o.connect(g);o.start(t);o.stop(t+.12)}
  // Two detuned rotors winding up and down, a minor third apart
  function siren(vol,dur){if(!c)return;const t=now(),far=vol<.12,g=G(0,far?hall:out),wet=far?null:G(.8,hall);
    env(g,t,[[Math.min(2.4,dur*.3),vol],[dur*.7,vol],[dur,.0001]]);
    const f=F('lowpass',far?650:1500,.8,g),sat=c.createWaveShaper();sat.curve=Float32Array.from({length:257},(_,i)=>Math.tanh((i/128-1)*2.2));sat.connect(f);if(wet)f.connect(G(vol,wet));
    for(const[m,a]of[[1,.4],[1.189,.34],[2.005,.1]]){const o=c.createOscillator();o.type='triangle';const k=o.frequency;k.setValueAtTime(120*m,t);
      k.exponentialRampToValueAtTime(430*m,t+dur*.36);k.setValueAtTime(430*m,t+dur*.55);k.exponentialRampToValueAtTime(150*m,t+dur);o.connect(G(a,sat));o.start(t);o.stop(t+dur+.1)}}
  function boom(v=.8){if(!c)return;const t=now(),o=c.createOscillator(),g=G(0,out);o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(30,t+1.6);
    env(g,t,[[.01,v],[.5,v*.5],[2.4,.0001]]);o.connect(g);o.start(t);o.stop(t+2.5);
    const s=c.createBufferSource();s.buffer=noise(.6);const h=G(0,hall);env(h,t,[[.005,v*.5],[.5,.0001]]);s.connect(F('lowpass',420,.6,h));s.start(t)}
  // The trailer carries its own sound, so the room goes quiet under it
  function duck(v){low=v;if(c){amb.gain.cancelScheduledValues(now());amb.gain.setTargetAtTime(v?0:room?.16:1,now(),v?.15:1.4)}}
  // in the warehouse the only sirens are the real ones
  const bus=()=>c?{c,out,hall}:null;
  return{start,duck,bus,inside(v){room=v;duck(false);if(c)wild.gain.setTargetAtTime(v?0:1,now(),.8)},siren,boom,wake,heard,get state(){return c?c.state:'waiting'},get volume(){return vol},set(v){vol=v;if(c){wake();out.gain.cancelScheduledValues(now());out.gain.setTargetAtTime(v,now(),.05)}},
    /** One clear siren and a clang, so anybody can check their speakers. */
    test(){start();wake();setTimeout(()=>{siren(.3,3);boom(.6)},120)}};
}
