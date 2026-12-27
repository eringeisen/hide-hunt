// Draws every shot: the key art and clips, with depth, drifting fog, light and film grain.
const VS=`#version 300 es
in vec2 a;out vec2 p;void main(){p=a*.5+.5;p.y=1.-p.y;gl_Position=vec4(a,0,1);}`;
const FS=`#version 300 es
precision highp float;in vec2 p;out vec4 o;
uniform sampler2D A,DA,B,DB;uniform vec4 camA,camB,lampA,lampB;uniform vec2 res,par,aspect;
uniform vec3 fogA,fogB;uniform vec2 beamA,beamB;
uniform float mixAB,t,light,blur,fog,alarm,seed;
float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 q){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(q);q=q*2.03+7.1;a*=.5;}return s;}
vec3 shot(sampler2D tex,sampler2D dep,vec4 cam,vec4 lamp,vec3 fc,vec2 beam,float ia){
  float ca=res.x/res.y;vec2 s=ca>ia?vec2(1.,ia/ca):vec2(ca/ia,1.);s/=cam.z;
  vec2 lo=s*.5+.012,c=clamp(cam.xy,min(lo,vec2(.5)),max(1.-lo,vec2(.5)));
  vec2 u=c+(p-.5)*s,v=u;
  for(int i=0;i<3;i++)v=u-par*(texture(dep,v).r-.45)*cam.w;
  v=clamp(v,.002,.998);float d=texture(dep,v).r;
  vec3 k=texture(tex,v,blur).rgb;
  vec2 e=1./vec2(textureSize(tex,0));
  k+=(k-(texture(tex,v+e*vec2(1.2,0),blur).rgb+texture(tex,v-e*vec2(1.2,0),blur).rgb+texture(tex,v+e*vec2(0,1.2),blur).rgb+texture(tex,v-e*vec2(0,1.2),blur).rgb)*.25)*.55;
  k=max(k,0.);
  if(cam.w>0.){
    float back=1.-smoothstep(.25,.9,d);
    float m=fbm(v*vec2(3.2,5.)+vec2(t*.045,t*.012)+fbm(v*4.-t*.03));
    float low=smoothstep(.25,1.,v.y);
    k=mix(k,fc*(.55+.6*m),clamp(smoothstep(.38,.78,m)*(.12+.5*low)*back*fog,0.,.75));
    if(beam.x>0.){vec2 q=v-beam;float an=atan(q.x,q.y+.25);
      float b=smoothstep(.42,.8,n(vec2(an*11.+t*.05,t*.07)))*smoothstep(1.,.05,length(q))*back;k+=fc*b*.34*fog;}
    float g=pow(.5+.5*sin(t*2.6),6.);g*=.75+.25*step(.12,n(vec2(t*9.,3.)));
    vec2 lq=(v-lamp.xy)*vec2(ia,1.);k+=vec3(1.,.13,.05)*g*lamp.w*(exp(-dot(lq,lq)*lamp.z)+.35*exp(-dot(lq,lq)*lamp.z*.12));
  }
  return k;}
void main(){
  vec3 k=mixAB<1.?shot(A,DA,camA,lampA,fogA,beamA,aspect.x):vec3(0);
  if(mixAB>0.)k=mix(k,shot(B,DB,camB,lampB,fogB,beamB,aspect.y),mixAB);
  // drifting ash, two depths
  for(int i=0;i<2;i++){float f=float(i);vec2 q=p*vec2(res.x/res.y,1.)*(9.+7.*f);q+=vec2(t*(.22+.1*f)+sin(t*.3+f)*.3,-t*(.16+.08*f));
    vec2 c=floor(q),r=fract(q)-.5;float z=h(c+f*17.);vec2 w=vec2(h(c+3.1),h(c+8.7))-.5;
    k+=vec3(.95,.8,.55)*step(.8,z)*smoothstep(.055,.0,length(r-w*.7))*(.35+.3*sin(t*2.+z*40.))*fog*(1.-.4*f);}
  float lum=dot(k,vec3(.3,.59,.11));
  k=mix(vec3(lum),k,.93);k=mix(k*k*(3.-2.*k),k,.62);
  k+=vec3(.55,.05,.02)*alarm*(.18+lum*.8)*smoothstep(1.3,.1,distance(p,vec2(.8,.2)));
  k*=1.-.62*smoothstep(.35,1.02,length((p-.5)*vec2(1.15,1.05)));
  k*=light;
  k+=(h(p*res+seed)-.5)*.06*(.35+light*.65);
  o=vec4(k,1);}`;

export const SHOTS={
  plant:{lamp:[.877,.632,900,.55],fog:[.52,.58,.56],beam:[.5,.02],ratio:1456/816},
  street:{lamp:[.81,.803,1600,.6],fog:[.62,.54,.38],beam:[0,0],ratio:1456/816},
  trailer:{ratio:16/9}
};
const NONE={lamp:[0,0,1,0],fog:[0,0,0],beam:[0,0]};

export function makeStage(canvas){
  const gl=canvas.getContext('webgl2',{antialias:false,powerPreference:'high-performance'});
  if(!gl)return null;
  const mk=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
  const pr=gl.createProgram();gl.attachShader(pr,mk(gl.VERTEX_SHADER,VS));gl.attachShader(pr,mk(gl.FRAGMENT_SHADER,FS));
  gl.bindAttribLocation(pr,0,'a');gl.linkProgram(pr);gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const loc={},U=k=>loc[k]??=gl.getUniformLocation(pr,k);
  ['A','DA','B','DB'].forEach((k,i)=>gl.uniform1i(U(k),i));
  const tex={},vids={};
  function upload(name,src,mips){
    const fresh=!tex[name];tex[name]??=gl.createTexture();
    gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,tex[name]);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
    if(mips)gl.generateMipmap(gl.TEXTURE_2D);
    if(fresh){for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mips?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)}
  }
  const px=document.createElement('canvas');px.width=px.height=2;px.getContext('2d').fillRect(0,0,2,2);upload('black',px,true);
  function bind(unit,name){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex[name]||tex.black)}
  function side(S,i,s){
    const name=s&&tex[s.name]?s.name:'black',k={...NONE,...SHOTS[name]},flat=!SHOTS[name]?.lamp;
    bind(i,name);bind(i+1,name+'Depth');
    gl.uniform4f(U('cam'+S),s?.x??.5,s?.y??.5,s?.zoom??1,flat?0:1);
    gl.uniform4f(U('lamp'+S),...k.lamp);gl.uniform3f(U('fog'+S),...k.fog);gl.uniform2f(U('beam'+S),...k.beam);
    return k.ratio||1.78;
  }
  return{
    image:(n,b)=>upload(n,b,true),depth:(n,b)=>upload(n+'Depth',b,false),clip:(n,v)=>{vids[n]=v},has:n=>!!tex[n]||!!vids[n],
    draw(f){
      const r=Math.min(devicePixelRatio||1,1.5),w=canvas.clientWidth*r,k=Math.min(1,1920/w),W=Math.max(2,w*k|0),H=Math.max(2,canvas.clientHeight*r*k|0);
      if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
      gl.viewport(0,0,W,H);
      for(const s of[f.a,f.b]){const v=s&&vids[s.name];if(v&&v.readyState>=2)upload(s.name,v,true)}
      const ra=side('A',0,f.a),rb=side('B',2,f.b);
      gl.uniform2f(U('aspect'),ra,rb);gl.uniform2f(U('res'),W,H);gl.uniform2f(U('par'),f.px||0,f.py||0);
      gl.uniform1f(U('mixAB'),f.b?f.mix||0:0);
      for(const[u,d]of[['t',0],['light',1],['blur',0],['fog',1],['alarm',0]])gl.uniform1f(U(u),f[u]??d);
      gl.uniform1f(U('seed'),Math.random()*50);
      gl.drawArrays(gl.TRIANGLES,0,3);
    }
  };
}
