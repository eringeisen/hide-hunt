// Draws the warehouse. Lighting is a volume worked out ahead of time, so shadows, bounce and fog are nearly free.
import*as T from'../vendor/three.module.min.js';
import{MAPS}from'./maps.js';
const LIGHT=`
precision highp sampler3D;precision highp sampler2DArray;
uniform sampler3D uL,uD;uniform float uWhite,uRoom,uRed,uT;uniform vec4 uFlick;uniform vec4 uFp[4];uniform vec4 uFd[4];uniform vec3 uEye;uniform vec4 uFeet[8];
uniform vec3 uSZ;uniform vec4 uTone;   // size of the map; colour of its main light, and 1 if it is outdoors, .25 for newer indoor maps
uniform vec3 uRoomC;uniform float uUp,uFest,uZk;uniform vec4 uZone;   // lamp colour, storey height, carnival lights, and a wing that has lost its power
float wing(vec3 p){vec2 a=smoothstep(uZone.xy-.6,uZone.xy+.6,p.xz)*(1.-smoothstep(uZone.zw-.6,uZone.zw+.6,p.xz));return a.x*a.y*uZk;}
vec3 lum(vec3 e,vec3 p){
  float f=1.-uFlick.w*exp(-dot(p.xz-uFlick.xy,p.xz-uFlick.xy)/(uFlick.z*uFlick.z+.01));
  f*=1.-wing(p);float a=atan(p.z-uSZ.z*.5,p.x-uSZ.x*.5+2.);float b=.45+1.1*pow(.5+.5*sin(a*2.-uT*5.2),4.);
  return uTone.rgb*e.r*.27*uWhite*f+uRoomC*e.b*.85*uRoom*f+mix(vec3(1.,.045,.022)*b,pow(.5+.5*cos(6.2832*(vec3(0.,.36,.68)+floor(uT*2.6)*.19+dot(p.xz,vec2(.047,.036)))),vec3(1.6))*1.3,uFest)*e.g*1.25*uRed;}
vec3 cells(vec3 p){vec3 e=texture(uL,p/uSZ).rgb;return e*e*vec3(8.,4.,4.);}
vec3 torch(vec3 p,vec3 n,float wrapk){vec3 s=vec3(0);for(int i=0;i<4;i++){if(uFd[i].w<=0.)continue;vec3 d=p-uFp[i].xyz;float r=length(d);d/=r;float c=dot(d,uFd[i].xyz);
  float k=smoothstep(.86,.985,c)*(.35+.65*smoothstep(.95,.992,c));k*=smoothstep(uFp[i].w+.7,uFp[i].w-.1,r*c);s+=vec3(1.,.93,.8)*uFd[i].w*k*max(wrapk,dot(n,-d))*10./(r*r*.55+2.4)*smoothstep(.25,1.1,r);}return s;}
vec3 shade(vec3 alb,vec3 p,vec3 n,vec3 ng,float gloss){
  vec3 q=p+ng*.2;vec4 l=texture(uL,q/uSZ);vec3 e=lum(l.rgb*l.rgb*vec3(8.,4.,4.),p);vec3 d=texture(uD,q/uSZ).xyz*2.-1.;float m=clamp(length(d),0.,1.);
  float k=.34*(1.-m)+m*max(dot(n,d/(m+1e-3)),0.)*1.15+.07;float ao=mix(.42,1.,l.a);
  vec3 c=alb*(e*k+vec3(.010,.013,.016)*(.5+.5*n.y))*ao;c+=alb*torch(p,n,.0);
  vec3 v=normalize(uEye-p),r=reflect(-v,n);float fr=.04+.96*pow(1.-max(dot(n,v),0.),5.);
  vec3 h=normalize(v+d/(m+1e-3));float sp=pow(max(dot(n,h),0.),mix(12.,130.,gloss))*mix(.25,3.,gloss)*m;c+=e*sp*(.05+.4*gloss)*ao;
  if(gloss>.3){float o=uTone.w>.5?.42:1.;vec3 a1=lum(cells(q+r*1.4),q+r*1.4),a2=lum(cells(q+r*4.),q+r*4.);c+=o*(a1*.5+a2*.6)*(fr*1.1+.02)*(gloss-.3);}
  return c;}`;
const COL=`vec3 lin(vec3 c){return c*c;}`;
const FS_BOX=`precision highp float;`+LIGHT+COL+`
uniform sampler2DArray uA,uH;in vec3 vP,vN,vS;in vec2 vUv,vF;flat in float vM,vTi;out vec4 o;
float hash(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
void main(){
  float m=vM;vec3 n=normalize(vN),ng=n;vec2 uv=vUv;float L=m;float gloss=.12;bool rnd=vS.z<.5;vec3 alb;
  vec3 T1=abs(n.y)>.5?vec3(1,0,0):vec3(n.z,0,-n.x),T2=abs(n.y)>.5?vec3(0,0,-n.y):vec3(0,-1,0);
  if(m>19.5){                                                // floors that make noise
    if(m<20.5){float a=ns(vP.xz*1.6)+.5*ns(vP.xz*4.);float w=uT*1.3;vec2 g=vec2(sin(vP.x*9.+w+3.*ns(vP.xz*2.+w*.2)),cos(vP.z*8.-w*.8+3.*ns(vP.zx*2.-w*.2)))*.022;
      n=normalize(vec3(g.x,1.,g.y));alb=lin(texture(uA,vec3(uv,0.)).rgb)*.22;gloss=1.;if(a<(uTone.w>.5?.74:.33)&&n.y>0.)discard;}
    else{vec2 g=vP.xz*9.;vec2 c=floor(g),f=fract(g)-.5;float r=hash(c);float an=r*6.28;f=mat2(cos(an),sin(an),-sin(an),cos(an))*f;float sh=max(abs(f.x)*(1.5+r),abs(f.y+f.x*.6)*(1.2+2.*hash(c+3.)));
      float e=min(min(vF.x,1.-vF.x),min(vF.y,1.-vF.y));if(sh>.36||hash(c+9.)>.25+.6*smoothstep(0.,.3,e))discard;
      n=normalize(vec3((hash(c+1.)-.5)*.9,1.,(hash(c+2.)-.5)*.9));alb=vec3(.10,.13,.13);gloss=1.;}
  }else{
    vec4 A=texture(uA,vec3(uv,L));alb=lin(A.rgb)*vTi;
    float e=2.2/512.;float h0=texture(uH,vec3(uv,L)).r,hx=texture(uH,vec3(uv+vec2(e,0),L)).r,hy=texture(uH,vec3(uv+vec2(0,e),L)).r;
    float far=clamp(1.-distance(uEye,vP)/26.,0.,1.);n=normalize(n-(T1*(hx-h0)+T2*(hy-h0))*2.6*far);
    vec2 ed=min(vF,1.-vF)*vS.xy;float edge=min(ed.x,ed.y);
    if(m<.5&&n.y>.3){float w=smoothstep(.5,.78,ns(vP.xz*.35)*.65+ns(vP.xz*1.3)*.35+(.5-h0)*.7);gloss=mix(.36,.95,w);alb*=mix(1.,.5,w);n=normalize(mix(n,ng,w*.92));
      if(uTone.w<.1&&abs(abs(vP.z-15.1)-1.75)<.05&&vP.x<33.&&ns(vP.xz*5.)>.38)alb=vec3(.42,.31,.05);}
    else if(m>.5&&m<1.5){alb*=rnd?1.05:.75+.35*smoothstep(0.,.035,edge);}
    else if(m>1.5&&m<3.5||m>5.5&&m<6.5){gloss=.42;if(!rnd)alb+=vec3(.05)*(1.-smoothstep(.0,.012,edge));}
    else if(m>3.5&&m<4.5)gloss=.3;else if(m>4.5&&m<5.5){float dy=mod(vP.y,uUp);if((vP.x>34.||uTone.w>.1)&&dy<1.15)alb*=vec3(.42,.56,.44);if(abs(dy-1.15)<.015)alb*=.4;}
    else if(m>8.5&&m<9.5)gloss=.5;
    else if(m>9.5&&m<10.5&&n.y>.3){float w=smoothstep(.55,.8,ns(vP.xz*.28)*.65+ns(vP.xz*1.1)*.35+(.5-h0)*.6);gloss=mix(.28,.95,w);alb*=mix(1.,.45,w);n=normalize(mix(n,ng,w*.93));}
    else if(m>13.5&&m<15.5){gloss=.52;if(m>14.5&&n.y>.3){float w=smoothstep(.62,.82,ns(vP.xz*.3)*.65+ns(vP.xz*1.2)*.35);gloss=mix(.4,.95,w);alb*=mix(1.,.55,w);n=normalize(mix(n,ng,w*.9));}}
    else if(m>16.5&&m<17.5)gloss=.36;else if(m>17.5&&m<18.5)gloss=.45;else if(m>18.5)gloss=.3;
    else if(m>10.5)gloss=.08;
    alb*=mix(.55,1.,smoothstep(0.,.5,vP.y+step(n.y,.5)*0.+step(.5,n.y)));   // grime gathers low
  }
  vec3 res=shade(alb,vP,n,ng,gloss);if(ng.y>.5){float k=1.;for(int i=0;i<8;i++){vec2 d=vP.xz-uFeet[i].xy;k*=1.-uFeet[i].z*step(abs(vP.y-uFeet[i].w),.25)*.72*exp(-dot(d,d)*9.);}res*=k;}
  o=vec4(res,1.);}`;
const TILE=`float tile(float m){return m<.5?4.:m<2.5?1.:m<4.5?1.2:m<5.5?2.:m<6.5?1.3:m<7.5?2.:m<8.5?1.6:m<9.5?1.:m<10.5?4.:m<11.5?1.6:m<12.5?2.:m<13.5?2.4:m<14.5?1.2:m<15.5?2.4:m<18.5&&m>17.5||m<16.5?2.:m<19.5?2.4:4.;}`;
const VS_BOX=`precision highp float;`+TILE+`in vec3 position,normal;in vec3 aA,aB;in vec2 aM;uniform mat4 viewMatrix,projectionMatrix,uModel;out vec3 vP,vN,vS;out vec2 vUv,vF;flat out float vM,vTi;
void main(){vec3 s=aB-aA,l=aA+position*s,w=(uModel*vec4(l,1.)).xyz;vN=mat3(uModel)*normal;vP=w;vM=aM.x;vTi=aM.y;
  vec3 a=abs(normal);vec2 f,z,k;if(a.y>.5){f=position.xz;z=s.xz;k=w.xz;}else if(a.x>.5){f=vec2(position.z,1.-position.y);z=s.zy;k=vec2(w.z,-w.y);}else{f=vec2(position.x,1.-position.y);z=s.xy;k=vec2(w.x,-w.y);}
  vF=f;vS=vec3(z,1.);float m=aM.x;
  if(m>.5&&m<1.5)vUv=(z.x<z.y&&a.y>.5?f.yx*max(vec2(1.),floor(z.yx+.4)):f*max(vec2(1.),floor(z+.4)))+floor(aA.xz*3.)*.37*vec2(0,1);
  else if(m>2.5&&m<3.5)vUv=vec2(z.x<.35?f.x:k.x*.5,k.y*2.);
  else vUv=k/(m>1.5&&m<2.5&&min(z.x,z.y)>.6?2.7:tile(m));
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
// the same surfaces on shapes that are turned or round
const VS_ROT=`precision highp float;`+TILE+`in vec3 position,normal;in vec2 uv;in vec3 aP,aS;in vec4 aQ;in vec2 aM;uniform mat4 viewMatrix,projectionMatrix,uModel;uniform float uRound;out vec3 vP,vN,vS;out vec2 vUv,vF;flat out float vM,vTi;
vec3 rq(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){vec3 l=position*aS,w=(uModel*vec4(aP+rq(aQ,l),1.)).xyz;vN=mat3(uModel)*rq(aQ,normal);vP=w;vM=aM.x;vTi=aM.y;vec3 a=abs(normal);vec2 z,k,f;
  if(uRound>.5){z=aS.xy;k=a.x>.9?l.zy:vec2(uv.x*3.1416*max(aS.y,aS.z),l.x);f=vec2(.5);vS=vec3(z,0.);}
  else{if(a.y>.5){f=position.xz;z=aS.xz;k=l.xz;}else if(a.x>.5){f=position.zy;z=aS.zy;k=vec2(l.z,-l.y);}else{f=position.xy;z=aS.xy;k=vec2(l.x,-l.y);}f+=.5;vS=vec3(z,1.);}
  vF=f;float m=aM.x;if(m>.5&&m<1.5&&uRound<.5)vUv=(z.x<z.y&&a.y>.5?f.yx*max(vec2(1.),floor(z.yx+.4)):f*max(vec2(1.),floor(z+.4)));else vUv=k/(m>1.5&&m<2.5&&min(z.x,z.y)>.6?2.7:tile(m));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
// carnival bulbs, chasing each other
const VS_BULB=`precision highp float;in vec3 position;in vec4 aB;uniform mat4 viewMatrix,projectionMatrix;uniform float uT,uFest,uRed;out vec3 vC;
void main(){vec3 c=pow(.5+.5*cos(6.2832*(vec3(0.,.36,.68)+aB.w*.137)),vec3(1.5));float on=step(.4,fract(aB.w*.25-uT*1.6));vC=mix(vec3(.05,.045,.035),c*mix(.35,7.,on),uFest)+vec3(.5,.02,.01)*uRed*(1.-uFest)*.0;gl_Position=projectionMatrix*viewMatrix*vec4(aB.xyz+position*.09,1.);}`;
const VS_BODY=`precision highp float;in vec3 position,normal;in vec4 aW;uniform mat4 viewMatrix,projectionMatrix,uModel,uB[11];uniform float uNear;out vec3 vP,vN,vR,vRn;flat out float vPart;
void main(){mat4 m=uB[int(aW.x)]*(1.-aW.z)+uB[int(aW.y)]*aW.z;vec4 w=uModel*m*vec4(position,1.);vP=w.xyz;vN=mat3(uModel)*mat3(m)*normal;vR=position;vRn=normal;vPart=aW.w;gl_Position=projectionMatrix*viewMatrix*w;gl_Position.z=mix(gl_Position.z,-gl_Position.w+(gl_Position.z+gl_Position.w)*.05,uNear);}`;
const FS_BODY=`precision highp float;`+LIGHT+COL+`uniform sampler2D uG,uY;uniform float uWipe,uSelf;in vec3 vP,vN,vR,vRn;flat in float vPart;out vec4 o;
vec3 tap(vec2 p){p/=1024.;vec3 g=texture(uG,p).rgb,y=texture(uY,p).rgb;return lin(mix(g,y,smoothstep(uWipe+.03,uWipe-.03,vR.y)));}
void main(){vec3 r=normalize(vRn);float y=950.-vR.y*460.;float f=pow(max(r.z,0.),1.5),b=pow(max(-r.z,0.),1.5),s=pow(abs(r.x),3.)*(vPart>.5||vR.y>1.6?1.:0.);if(vPart>.5&&vPart<2.5&&vR.x*r.x<0.)s=0.;
  vec3 c=(tap(vec2(199.+vR.x*460.,y))*f+tap(vec2(838.-vR.x*460.,y))*b+tap(vec2(532.-vR.z*460.,y))*s)/(f+b+s+1e-3);
  vec3 n=normalize(vN);vec3 q=dFdx(vP),w=dFdy(vP);float l=dot(c,vec3(.33));vec3 gr=(cross(w,n)*dFdx(l)+cross(n,q)*dFdy(l))/(dot(q,cross(w,n))+1e-6);if(dot(gr,gr)<1e4)n=normalize(n-gr*.012);
  if(uSelf>.5){float hi=max(c.r,max(c.g,c.b)),st=(hi-min(c.r,min(c.g,c.b)))/(hi+.001);c=mix(c,c*.12,smoothstep(.12,.3,hi)*(1.-smoothstep(.12,.34,st)));}bool mask=vR.y>1.62;c*=1.9;vec3 k=shade(c,vP,n,normalize(vN),mask?.5:.12);k+=c*vec3(.02)*uSelf;vec3 v=normalize(uEye-vP);float rim=pow(1.-max(dot(normalize(vN),v),0.),3.);vec3 e=lum(cells(vP-v*.6),vP);k+=e*rim*.10*(c+.05);
  // light in the lenses
  if(vR.y>1.70&&vR.y<1.80&&r.z>.55&&abs(abs(vR.x)-.046)<.03)k+=(lum(cells(vP+n*1.5),vP)+.02)*.12*(1.-smoothstep(.012,.03,length(vec2(abs(vR.x)-.046,vR.y-1.752))));
  o=vec4(k,1.);}`;
const VS_PLAIN=`precision highp float;in vec3 position,normal;uniform mat4 viewMatrix,projectionMatrix,uModel;out vec3 vP,vN,vR;void main(){vec4 w=uModel*vec4(position,1.);vP=w.xyz;vR=position;vN=normalize(mat3(uModel)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS_PLAIN=`precision highp float;`+LIGHT+`uniform vec4 uC;uniform float uEmit;in vec3 vP,vN,vR;out vec4 o;void main(){vec3 n=normalize(vN);o=vec4(uEmit>0.?uC.rgb*uEmit:shade(uC.rgb,vP,n,n,uC.a),1.);}`;
// black rubber gloves: dusty on the high parts, shiny in the creases
const VS_GLOVE=`precision highp float;in vec3 position,normal;uniform mat4 viewMatrix,projectionMatrix,uModel;uniform float uNear;out vec3 vP,vN,vR;void main(){vec4 w=uModel*vec4(position,1.);vP=w.xyz;vR=position;vN=normalize(mat3(uModel)*normal);gl_Position=projectionMatrix*viewMatrix*w;gl_Position.z=mix(gl_Position.z,-gl_Position.w+(gl_Position.z+gl_Position.w)*.05,uNear);}`;
const FS_GLOVE=`precision highp float;`+LIGHT+`uniform float uNear;in vec3 vP,vN,vR;out vec4 o;
float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=0.;for(int k=0;k<8;k++){vec3 c=vec3(k&1,(k>>1)&1,(k>>2)&1);vec3 w=mix(1.-f,f,c);a+=h3(i+c+7.)*w.x*w.y*w.z;}return a;}
float bump(vec3 p){return n3(p*95.)*.5+n3(p*vec3(60.,210.,60.))*.5+n3(p*420.)*.18;}
void main(){vec3 ng=normalize(vN);float e=.0016,b=bump(vR);vec3 g=vec3(bump(vR+vec3(e,0,0)),bump(vR+vec3(0,e,0)),bump(vR+vec3(0,0,e)))-b;
  vec3 dx=dFdx(vP),dy=dFdy(vP);float l=b;vec3 gr=(cross(dy,ng)*dFdx(l)+cross(ng,dx)*dFdy(l))/(dot(dx,cross(dy,ng))+1e-7);vec3 n=normalize(ng-clamp(gr*.0016,-.55,.55));
  float d=smoothstep(.45,.75,n3(vR*46.)+.18*n3(vR*160.));vec3 c=mix(vec3(.016,.017,.017),vec3(.085,.075,.058),d*.55);
  vec3 k=shade(c,vP,n,ng,mix(.62,.18,d));vec3 v=normalize(uEye-vP);float rim=pow(1.-max(dot(ng,v),0.),3.);vec3 a=lum(cells(vP+n*.5),vP);k+=a*rim*.055+c*.03*uNear;o=vec4(k,1.);}`;
// a dead evening: smoke, a low sun behind it, and what is left of the city
const VS_SKY=`precision highp float;in vec3 position;uniform mat4 viewMatrix,projectionMatrix;uniform vec3 uEye;uniform float uTilt;out vec3 vD;void main(){float c=cos(uTilt),s=sin(uTilt);vD=vec3(position.x,position.y*c+position.z*s,position.z*c-position.y*s);gl_Position=projectionMatrix*viewMatrix*vec4(uEye+position*40.,1.);gl_Position.z=gl_Position.w*.99999;}`;
const FS_SKY=`precision highp float;uniform float uT,uWhite,uRed,uSky,uBolt;in vec3 vD;out vec4 o;
float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 q){float a=0.,k=.5;for(int i=0;i<5;i++){a+=ns(q)*k;q=q*2.03+7.1;k*=.5;}return a;}
float city(float a,float n,float base,float amp,out float id){float x=a*n/6.2832,i=floor(x),f=x-i;id=h(vec2(i,n));float w=.55+.4*h(vec2(i,n+3.));if(f>w)return base*.55;float t=base+amp*pow(id,2.2);float g=f/w;
  t-=amp*.35*step(.5,h(vec2(i,n+5.)))*max(0.,ns(vec2(g*9.+i*7.,n))-.35)*1.6;t+=.012*step(.9,h(vec2(floor(g*14.),i)))*step(.5,id);return t;}
vec3 storm(vec3 d,float a,float y){                                 // night, heavy cloud, lightning somewhere behind it
  vec2 p=d.xz/(max(y,0.)+.2);float c=fb(p*.8+vec2(uT*.016,uT*.005)),c2=fb(p*2.3-vec2(uT*.03,0.)+c*1.4);float th=smoothstep(.3,.75,c2);
  vec3 k=mix(vec3(.052,.066,.074),vec3(.014,.019,.024),smoothstep(-.02,.5,y));k*=.55+1.15*(1.-th);float ba=floor(uT*.11)*2.4,g=exp(-pow(abs(mod(a-ba+3.1416,6.2832)-3.1416)*1.1,2.))*exp(-y*1.6);
  k+=vec3(.55,.68,.9)*uBolt*(g*(1.15-th)*1.5+.05*(1.-th));
  if(uBolt>.25&&y>0.){float x=mod(a-ba+3.1416,6.2832)-3.1416;x+=.05*(ns(vec2(y*14.,ba))-.5)+.02*(ns(vec2(y*50.,ba+3.))-.5);k+=vec3(.8,.9,1.)*2.2*uBolt*smoothstep(.006,.0,abs(x))*smoothstep(.75,.35,y);}
  if(uSky>1.5&&y<.004){float r=1./(max(-y,.0)+.012);vec2 q=d.xz*r*.9;float w=ns(q*vec2(.7,1.6)+vec2(uT*.5,uT*.2))*.6+ns(q*vec2(1.9,4.)-vec2(uT*.7,0.))*.4;k=mix(vec3(.006,.010,.013),vec3(.040,.052,.058),pow(w,3.)*1.3+.12*smoothstep(-.12,.0,y))+vec3(.5,.62,.8)*uBolt*.10*w;k+=vec3(.16,.18,.18)*smoothstep(.74,.86,w)*smoothstep(-.5,-.02,y)*.5;}
  else if(uSky<1.5){float id;for(int L=0;L<2;L++){float n=L==0?52.:30.,t=city(a+float(L)*1.7,n,.035,.09,id);k=mix(k,vec3(.010,.013,.015),smoothstep(t+.002,t-.002,y)*.94);}}
  return k;}
void main(){vec3 d=normalize(vD);float a=atan(d.z,d.x)+3.1416,y=d.y;if(uSky>.5){vec3 q=storm(d,a,y);o=vec4(mix(q,q*vec3(1.35,.55,.45),uRed*.3),1.);return;}vec3 S=normalize(vec3(-.62,.30,-.52));float s=max(dot(d,S),0.);
  vec2 p=d.xz/(max(y,.0)+.22);float c=fb(p*.9+vec2(uT*.006,0.)),c2=fb(p*2.1-vec2(uT*.010,uT*.004)+c);
  vec3 lo=vec3(.30,.235,.125),hi=vec3(.062,.083,.076);vec3 k=mix(lo,hi,smoothstep(-.02,.55,y));k=mix(k,vec3(.040,.048,.045),smoothstep(.40,.70,c2)*smoothstep(-.05,.3,y)*.85);
  k+=vec3(1.,.70,.32)*(pow(s,5.)*.34+pow(s,40.)*.8)*(1.-.7*smoothstep(.45,.75,c2));k+=vec3(.9,.72,.42)*.10*smoothstep(.5,.62,c)*(1.-smoothstep(.62,.8,c))*pow(s,2.);
  float col=0.;for(int i=0;i<3;i++){float A=.9+float(i)*2.05,da=abs(mod(a-A-(y*.35+.05*fb(vec2(y*6.-uT*.05,float(i)))*2.)+3.1416,6.2832)-3.1416);col=max(col,smoothstep(.05+y*.32,.0,da)*smoothstep(.02,.10,y)*(.55+.6*fb(vec2(a*14.,y*9.-uT*.07))));}k=mix(k,vec3(.022,.025,.024),clamp(col,0.,.9));
  float id;for(int L=0;L<3;L++){float n=L==0?74.:L==1?46.:30.,t=city(a+float(L)*1.7,n,L==0?.075:L==1?.06:.05,L==0?.16:L==1?.20:.26,id);float m=smoothstep(t+.002,t-.002,y);vec3 b=mix(vec3(.016,.019,.018),lo*.55,L==0?.62:L==1?.40:.20);
    vec2 g=vec2(a*n*2.6,y*170.);float win=step(.35,fract(g.x))*step(.4,fract(g.y));b*=1.-.22*win;b+=vec3(.9,.28,.06)*.5*step(.993,h(floor(g)))*win*float(L>0);k=mix(k,b,m);}
  k=mix(k,k*vec3(1.35,.55,.45),uRed*.35);o=vec4(k*(.35+.65*uWhite),1.);}`;
const VS_FULL=`in vec3 position;out vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
const FS_FOG=`precision highp float;`+LIGHT+`uniform sampler2D uZ;uniform mat4 uInv;uniform float uFog,uSeed;uniform vec4 uPuff[6];uniform float uPuffR[6];in vec2 v;out vec4 o;
float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
void main(){vec4 w=uInv*vec4(v*2.-1.,texture(uZ,v).r*2.-1.,1.);vec3 p=w.xyz/w.w,d=p-uEye;float L=min(length(d),42.);d=normalize(d);float j=h(gl_FragCoord.xy+uSeed);vec3 s=vec3(0);float t0=0.;const int N=18;
  for(int i=0;i<N;i++){float a=(float(i)+j)/float(N);float t=L*a*a;float dt=t-t0;t0=t;vec3 q=uEye+d*t;if(uTone.w<.5&&(q.y>uSZ.y||q.x<0.||q.x>uSZ.x||q.z<0.||q.z>uSZ.z))continue;
    float den=uFog*(.6+.9*exp(-q.y*.55))*(.75+.5*sin(q.x*.7+uT*.13+sin(q.z*.9-uT*.1)));vec3 e=lum(cells(q),q)+torch(q,-d,1.)*1.1;s+=(e+vec3(.012,.016,.02))*den*dt*exp(-t*uFog*1.1);}
  float T=exp(-L*uFog*1.1);float LL=length(p-uEye);
  for(int i=0;i<6;i++){float w=uPuff[i].w;if(w<=0.)continue;vec3 c=uPuff[i].xyz;float R=uPuffR[i];                          // jets of steam, worked out exactly along each line of sight
    for(int k=0;k<3;k++){vec3 e=c+vec3(sin(uT*1.7+float(k)*2.+float(i)),float(k)*.95-.2+.15*sin(uT*2.3+float(k)),cos(uT*1.3+float(k)*2.6))*R*vec3(.35,1.,.35);float tc=dot(e-uEye,d),rr=R*(.75+.28*float(k));vec3 q=uEye+d*tc;vec3 b3=q-e;
      float n=sin(q.x*3.1+uT*2.1+sin(q.y*2.7-uT*3.3))*sin(q.y*3.7-uT*4.1+sin(q.z*3.3))*.35+1.;float a=1.-exp(-w*2.6*n*exp(-dot(b3,b3)/(rr*rr))*smoothstep(-rr,rr,LL-tc)*smoothstep(-rr,rr,tc));vec3 l=lum(cells(e),e)+torch(e,-d,1.)*.7+vec3(.012,.015,.018);s=mix(s,(l*.62+.004)*vec3(.95,1.,1.)*T,a);T*=1.-a*.985;}}
  o=vec4(s,T);}`;
const FS_BLUR=`precision highp float;uniform sampler2D uI;uniform vec2 uS;uniform float uCut;in vec2 v;out vec4 o;void main(){vec4 c=vec4(0);float w[5]=float[5](.227,.194,.121,.054,.016);for(int i=-4;i<=4;i++){vec4 k=texture(uI,v+uS*float(i));if(uCut>0.)k.rgb=max(k.rgb-uCut,0.)*min(1.,6./(1.+max(k.r,max(k.g,k.b))));c+=k*w[abs(i)];}o=c;}`;
const FS_OUT=`precision highp float;uniform sampler2D uI,uF,uBl;uniform float uT,uFade,uCam,uAlarm,uTeam,uBreath,uHide,uFear;uniform vec2 uR;in vec2 v;out vec4 o;
float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 c=v-.5;float r2=dot(c,c);vec2 u=.5+c*(1.-.05*uCam*(r2-.25));vec3 k;k.r=texture(uI,u+c*r2*.006*uCam).r;k.g=texture(uI,u).g;k.b=texture(uI,u-c*r2*.006*uCam).b;vec4 f=texture(uF,u);k=k*f.a+f.rgb;k+=texture(uBl,u).rgb*.55;
  k=aces(k*1.75);float l=dot(k,vec3(.3,.59,.11));k=mix(vec3(l),k,1.04);k=mix(k,k*vec3(.93,1.,1.05)+vec3(0.,.002,.005),1.-smoothstep(.0,.5,l));k=pow(k,vec3(1./2.12));k=mix(k,k*k*(3.-2.*k),.26);
  float asp=uR.x/uR.y;
  if(uCam>0.){vec2 q=c*vec2(min(asp,1.9),1.);                       // looking out through the mask
    vec2 a=vec2(abs(q.x)-.43,q.y+.02);float d=min(length(max(abs(a)-vec2(.36,.30),0.))-.21,length(max(abs(q-vec2(0,.05))-vec2(.4,.26),0.))-.17);
    float rim=smoothstep(-.085,.012,d);k*=mix(1.,.0,rim*uCam);k+=vec3(.05,.052,.05)*smoothstep(.022,.0,abs(d+.012))*uCam*(.5+.5*v.y);
    float scr=smoothstep(.985,1.,ns(vec2(q.x*7.+q.y*70.,q.y*9.-q.x*40.)));k+=l*scr*.10*uCam;
    float fog=uBreath*smoothstep(.0,-.5,q.y)*(.5+.5*ns(q*7.));k=mix(k,vec3(.30,.32,.31)*(l+.12),fog*.34*uCam);}
  if(uHide>0.){float s=0.;vec2 q=vec2(c.x*asp,c.y);                 // and through whatever you are hiding in
    if(uHide<1.5){float y=(q.y+.17)*9.;s=smoothstep(.30,.24,abs(fract(y)-.5))*step(0.,y)*step(y,4.)*smoothstep(.52,.5,abs(q.x));}
    else if(uHide<2.5){float x=q.x+.05*sin(q.y*7.)+.03*ns(q*9.);s=smoothstep(.2+.12*q.y,.15+.12*q.y,abs(x));}
    else if(uHide<3.5){s=smoothstep(.115,.105,abs(q.y-.04+.01*ns(q*20.)))*(1.-smoothstep(.02,.012,abs(abs(q.x)-.5)));}
    else if(uHide<4.5){s=smoothstep(.31,.3,q.y+.02*ns(q*4.));}
    else if(uHide<5.5){s=smoothstep(.085,.075,abs(q.y+.015*sin(q.x*3.)));}
    else{s=smoothstep(.42,.40,abs(q.x));}
    k=mix(vec3(.010,.011,.010)*(.6+.8*ns(q*60.)),k,s);}
  k*=1.-.55*smoothstep(.25,.85,length(c*vec2(1.,.9)));k=mix(k,k*vec3(1.35,.42,.36)+vec3(.05,0,0),uAlarm*.45);
  float ed=smoothstep(.28,.75,length(c));k=mix(k,mix(k,uTeam<.5?vec3(.28,.40,.22):vec3(.77,.64,.17),.55),ed*abs(fract(uTeam)*2.));
  k*=1.-uFear*.35*ed;k+=(h(v*uR+fract(uT)*91.)-.5)*.055;o=vec4(k*uFade,1.);}`;

const J=[[0,.848,0],[0,1.109,-.007],[0,1.591,.026],[-.222,1.48,-.043],[-.246,1.191,-.028],[.222,1.48,-.043],[.25,1.191,-.028],[-.111,.9,.004],[-.141,.509,0],[.124,.9,.004],[.141,.509,0]],PA=[-1,0,1,1,3,1,5,0,7,0,9];
/** light(name) fetches one light file. Maps bring theirs in the first time they are used. */
export async function makeWorld(canvas,blobs,light){
  const ren=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',stencil:false});ren.autoClear=false;ren.outputColorSpace=T.LinearSRGBColorSpace;
  const px=async n=>{const b=await createImageBitmap(blobs[n]||await light(n),{colorSpaceConversion:'none',premultiplyAlpha:'none'});const c=document.createElement('canvas');c.width=b.width;c.height=b.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(b,0,0);return x.getImageData(0,0,b.width,b.height)};
  const arr=async n=>{const d=await px(n),t=new T.DataArrayTexture(new Uint8Array(d.data.buffer),512,512,d.height/512);t.format=T.RGBAFormat;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=Math.min(8,ren.capabilities.getMaxAnisotropy());t.needsUpdate=true;return t};
  const vol=(d,open,S)=>{const NX=S.x*4,NY=S.y*4,NZ=S.z*4;const o=new Uint8Array(NX*NY*NZ*4),s=d.data,w=d.width;for(let z=0;z<NZ;z++){const X=(z%10)*NX,Y=((z/10)|0)*NY;for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const i=((Y+y)*w+X+x)*4,k=(z*NX*NY+y*NX+x)*4;o[k]=s[i];o[k+1]=s[i+1];o[k+2]=s[i+2];o[k+3]=open?open.data[i]:255}}
    const t=new T.Data3DTexture(o,NX,NY,NZ);t.format=T.RGBAFormat;t.minFilter=t.magFilter=T.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return t};
  const[A,Hh]=await Promise.all([arr('surfaces.webp'),arr('heights.webp')]),LIT={},DARK=(()=>{const t=new T.Data3DTexture(new Uint8Array([0,0,0,255]),1,1,1);t.needsUpdate=true;return t})();
  /** Have this map's light ready. Keeps the last three, so going back and forth is instant. */
  const kept=[],bring=id=>LIT[id]??=(async()=>{const f=MAPS[id].light,[l,ld,lo]=await Promise.all(['light','light-dir','light-open'].map(n=>px(f+n+'.webp')));const v=[vol(l,lo,MAPS[id].SIZE),vol(ld,null,MAPS[id].SIZE)];kept.push(id);if(kept.length>3){const o=kept.find(k=>k!==now&&k!==id);kept.splice(kept.indexOf(o),1);LIT[o].then(q=>q.forEach(t=>t.dispose()));delete LIT[o]}return v})().catch(e=>{delete LIT[id];throw e});let now='',lit=false;
  const suit=async n=>{const t=new T.Texture(await createImageBitmap(blobs[n],{colorSpaceConversion:'none'}));t.flipY=false;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t};
  const U={uL:{value:null},uD:{value:null},uSZ:{value:new T.Vector3()},uTone:{value:new T.Vector4(1,.86,.66,0)},uRoomC:{value:new T.Vector3(.8,1,.84)},uUp:{value:99},uFest:{value:0},uZk:{value:0},uZone:{value:new T.Vector4()},uSky:{value:0},uBolt:{value:0},uTilt:{value:0},uWhite:{value:1},uRoom:{value:1},uRed:{value:0},uT:{value:0},uFlick:{value:new T.Vector4(0,0,1,0)},uFp:{value:[0,1,2,3].map(()=>new T.Vector4())},uFd:{value:[0,1,2,3].map(()=>new T.Vector4())},uEye:{value:new T.Vector3()},uFeet:{value:[0,1,2,3,4,5,6,7].map(()=>new T.Vector4())}};
  const mat=(vs,fs,u={},o={})=>new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:vs,fragmentShader:fs,uniforms:{...U,...u},...o});
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(72,1,.06,70);
  const cube=()=>{const g=new T.InstancedBufferGeometry(),b=new T.BoxGeometry(1,1,1);b.translate(.5,.5,.5);g.index=b.index;g.setAttribute('position',b.attributes.position);g.setAttribute('normal',b.attributes.normal);return g};
  const add=(g,m,p=scene)=>{const q=new T.Mesh(g,m);q.frustumCulled=false;p.add(q);return q};
  const inst=list=>{const g=cube(),a=new Float32Array(list.length*3),b=a.slice(),m=new Float32Array(list.length*2);list.forEach((q,i)=>{a.set(q.a,i*3);b.set(q.b,i*3);m.set([q.m,q.tint],i*2)});g.setAttribute('aA',new T.InstancedBufferAttribute(a,3));g.setAttribute('aB',new T.InstancedBufferAttribute(b,3));g.setAttribute('aM',new T.InstancedBufferAttribute(m,2));g.instanceCount=list.length;return g};
  const tex={uA:{value:A},uH:{value:Hh}},one=()=>new T.Matrix4();
  const skyM=add(new T.SphereGeometry(1,48,24),mat(VS_SKY,FS_SKY,{},{side:T.BackSide,depthWrite:false}));skyM.renderOrder=-1;
  let site=null,fit=[];const BOXM=mat(VS_BOX,FS_BOX,{...tex,uModel:{value:one()}});
  /** Swap the whole place. Everything that moves is the caller's business. */
  function setMap(id){const{boxes,patches,beams,lamps,SIZE,sky}=MAPS[id];if(site){scene.remove(site);site.traverse(o=>o.geometry?.dispose())}site=new T.Group();scene.add(site);now=id;lit=false;U.uL.value=U.uD.value=DARK;bring(id).then(v=>{if(now===id){[U.uL.value,U.uD.value]=v;lit=true}},()=>setTimeout(()=>now===id&&!lit&&bring(id).then(v=>{if(now===id){[U.uL.value,U.uD.value]=v;lit=true}},()=>{}),3000));const LK=MAPS[id].look||{};U.uRoomC.value.set(...(LK.room||[.8,1,.84]));U.uUp.value=MAPS[id].old?99:LK.up||MAPS[id].UP||3.6;U.uSky.value=LK.sky||0;U.uFest.value=U.uZk.value=U.uBolt.value=U.uTilt.value=0;U.uSZ.value.set(SIZE.x,SIZE.y,SIZE.z);U.uTone.value.set(...(LK.tone||(sky?[.66,.545,.35]:[1,.86,.66])),MAPS[id].old?0:LK.out??(sky?1:.25));rides=[];skyM.visible=!!sky||!!LK.sky||!!LK.view;rain.visible=!!LK.rain;
  add(inst(boxes.filter(b=>!b.hide)),BOXM,site);
  const PM={water:20,glass:21,carpet:8,metal:9};add(inst(patches.map(p=>({a:[p.x0,p.y+.001,p.z0],b:[p.x1,p.y+(p.kind==='glass'?.014:.007),p.z1],m:PM[p.kind],tint:p.kind==='carpet'?.7:1}))),BOXM,site);
  // sloping rails and stair sides
  for(const b of beams){const d=b.q.map((v,i)=>v-b.p[i]),L=Math.hypot(...d),flat=Math.hypot(d[0],d[2]),m=add(inst([{a:[0,-b.w[1]/2,-b.w[0]/2],b:[L,b.w[1]/2,b.w[0]/2],m:b.m,tint:b.tint}]),mat(VS_BOX,FS_BOX,{...tex,uModel:{value:one()}}),site);
    m.material.uniforms.uModel.value.makeRotationY(Math.atan2(-d[2],d[0])).multiply(one().makeRotationZ(Math.atan2(d[1],flat))).setPosition(...b.p)}
  // turned and round shapes, then the things that spin
  turned(MAPS[id].rots,site);
  for(const s of MAPS[id].spins){const l=[];if(s.hang)for(let i=0;i<s.hang.n;i++)l.push(turned(s.rots,site,1));else l.push(turned(s.rots,site,1));rides.push({s,l,a:0})}
  if(MAPS[id].bulbs.length){const g=cube();g.translate?.(-.5,-.5,-.5);const a=new Float32Array(MAPS[id].bulbs.length*4);MAPS[id].bulbs.forEach((b,i)=>a.set([b.x,b.y,b.z,b.c],i*4));g.setAttribute('aB',new T.InstancedBufferAttribute(a,4));g.instanceCount=MAPS[id].bulbs.length;add(g,mat(VS_BULB,`precision highp float;in vec3 vC;out vec4 o;void main(){o=vec4(vC,1.);}`),site)}
  fittings(lamps)}
  let rides=[];
  const BXG=new T.BoxGeometry(1,1,1),CYG=(()=>{const g=new T.CylinderGeometry(.5,.5,1,20);g.rotateZ(-Math.PI/2);return g})();
  /** Draws a list from the kit's rots. Returns one set(matrix) for all of it. */
  function turned(list,parent,own){const mats=[];for(const round of[false,true]){const l=list.filter(q=>!!q.round===round);if(!l.length)continue;const b=round?CYG:BXG,g=new T.InstancedBufferGeometry();g.index=b.index;for(const k of['position','normal','uv'])g.setAttribute(k,b.attributes[k]);
      const p=new Float32Array(l.length*3),s=p.slice(),q=new Float32Array(l.length*4),m=new Float32Array(l.length*2),Q=new T.Quaternion(),E=new T.Euler();l.forEach((o,i)=>{p.set(o.p,i*3);s.set(o.s,i*3);Q.setFromEuler(E.set(o.r[2],o.r[0],o.r[1],'YZX'));q.set([Q.x,Q.y,Q.z,Q.w],i*4);m.set([o.m,o.tint],i*2)});
      g.setAttribute('aP',new T.InstancedBufferAttribute(p,3));g.setAttribute('aS',new T.InstancedBufferAttribute(s,3));g.setAttribute('aQ',new T.InstancedBufferAttribute(q,4));g.setAttribute('aM',new T.InstancedBufferAttribute(m,2));g.instanceCount=l.length;const M=mat(VS_ROT,FS_BOX,{...tex,uModel:{value:one()},uRound:{value:round?1:0}});add(g,M,parent);mats.push(M.uniforms.uModel.value)}
    return m=>mats.forEach(q=>q.copy(m))}
  /** Turn the rides. power: 0 dead, 1 running. */
  const RM=one(),RA=new T.Vector3();
  function turnRides(dt,power){for(const r of rides){const s=r.s;r.a+=dt*(s.idle+(s.rate-s.idle)*power);if(s.hang)r.l.forEach((set,i)=>{const a=r.a+i*6.28318/s.hang.n,c=Math.cos(a)*s.hang.r,h=Math.sin(a)*s.hang.r;set(RM.makeTranslation(s.p[0]+(s.axis==='z'?c:0),s.p[1]+h,s.p[2]+(s.axis==='x'?c:0)))});
      else{RA.set(s.axis==='x'?1:0,s.axis==='y'?1:0,s.axis==='z'?1:0);RM.makeRotationAxis(RA,s.axis==='x'?-r.a:r.a).setPosition(...s.p);r.l[0](RM)}}}
  /** A roller shutter. set(v): 0 up, 1 down */
  const gateMesh=g=>{const x=g.axis==='x',w=g.w/2,m=add(inst([{a:x?[-.04,-g.h,-w]:[-w,-g.h,-.04],b:x?[.04,0,w]:[w,0,.04],m:4,tint:1.5},{a:x?[-.06,-g.h,-w]:[-w,-g.h,-.06],b:x?[.06,-g.h+.09,w]:[w,-g.h+.09,.06],m:6,tint:1}]),mat(VS_BOX,FS_BOX,{...tex,uModel:{value:one()}})),M=m.material.uniforms.uModel.value;m.set=v=>{m.visible=v>.015;M.makeScale(1,Math.max(v,.01),1).setPosition(g.x,g.y+g.h,g.z)};m.set(0);return m};
  const plain=(c,g=.2,e=0)=>mat(VS_PLAIN,FS_PLAIN,{uModel:{value:one()},uC:{value:new T.Vector4(...c,g)},uEmit:{value:e}});
  // light fittings
  const fittings=lamps=>{fit=lamps.map(p=>{const red=p.g==='red',room=p.g==='room',s=red?[.16,.2,.16]:room?p.k<.25?[.2,.26,.2]:[1.1,.05,.16]:[.5,.12,.5],m=add(new T.BoxGeometry(...s),plain(red?[1,.05,.03]:room?[.8,1,.86]:[1,.9,.72],0,1),site);m.material.uniforms.uModel.value.makeTranslation(p.x,p.y,p.z);
    if(!red&&!room){const c=add(new T.CylinderGeometry(.16,.52,.36,14,1,true),plain([.05,.055,.055],.5),site);c.material.side=T.DoubleSide;c.material.uniforms.uModel.value.makeTranslation(p.x,p.y+.12,p.z)}return{p,m}})};
  // doors
  const doorMesh=d=>{const k={metal:6,rust:6,wood:1}[d.kind],t={metal:1.1,rust:.7,wood:.45}[d.kind],x=d.axis==='x',L=[{a:x?[-.035,.01,0]:[0,.01,-.035],b:x?[.035,2.13,1.09]:[1.09,2.13,.035],m:k,tint:t}];
    for(const s of[-1,1])L.push(x?{a:[Math.min(s*.035,s*.09),.98,.94],b:[Math.max(s*.035,s*.09),1.06,1.03],m:7,tint:3}:{a:[.94,.98,Math.min(s*.035,s*.09)],b:[1.03,1.06,Math.max(s*.035,s*.09)],m:7,tint:3});
    if(d.kind!=='wood')for(const s of[-1,1])L.push(x?{a:[s*.036-.002,1.4,.35],b:[s*.036+.002,1.75,.74],m:7,tint:.4}:{a:[.35,1.4,s*.036-.002],b:[.74,1.75,s*.036+.002],m:7,tint:.4});return add(inst(L),mat(VS_BOX,FS_BOX,{...tex,uModel:{value:one()}}))};
  // lids, locker doors and tarps. Each returns set(v): 0 shut, 1 open
  const lidMesh=s=>{const L=s.lid,base=one().makeRotationY(s.yaw).setPosition(s.x,s.y,s.z);if(L.flat)base.makeTranslation(s.x,s.y,s.z);
    const m=add(inst(L.parts),mat(VS_BOX,FS_BOX,{...tex,uModel:{value:one()}})),M=m.material.uniforms.uModel.value,a=one(),b=one();if(L.mouth)add(inst([L.mouth]),mat(VS_BOX,FS_BOX,{...tex,uModel:{value:base.clone()}}),m);
    m.set=v=>{const e=v*v*(3-2*v);
      if(L.move==='swing')a.makeTranslation(L.hinge,0,L.out).multiply(b.makeRotationY(-1.95*e)).multiply(one().makeTranslation(-L.hinge,0,0));
      else if(L.move==='slide')a.makeTranslation(-.62*e,.0,.05*e).multiply(b.makeRotationY(.16*e));
      else if(L.move==='lift')a.makeTranslation(0,L.up,L.back).multiply(b.makeRotationX(-1.75*e));
      else a.makeTranslation(0,L.top,0).multiply(b.makeScale(1,1-.84*e,1+2.2*e)).multiply(one().makeTranslation(0,-L.top,-.55*2.2*e/(1+2.2*e)));
      M.multiplyMatrices(base,a)};m.set(0);return m};
  // loose things
  const merge=l=>{const g=new T.BufferGeometry(),p=[],n=[],ix=[];let o=0;for(const[s,t]of l){const b=new T.BoxGeometry(...s);b.translate(...t);p.push(...b.attributes.position.array);n.push(...b.attributes.normal.array);ix.push(...[...b.index.array].map(i=>i+o));o+=24}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(ix);return g};
  const can=new T.CylinderGeometry(.036,.036,.115,14),bot=new T.LatheGeometry([[0,-.13],[.036,-.13],[.038,.03],[.014,.075],[.013,.13],[0,.13]].map(p=>new T.Vector2(...p)),12);can.rotateZ(Math.PI/2);bot.rotateZ(Math.PI/2);
  const chair=merge([[[.44,.05,.42],[0,.45,0]],[[.42,.4,.04],[0,.76,-.2]],...[-1,1].flatMap(a=>[[[.03,.45,.03],[a*.19,.22,.18]],[[.03,.9,.03],[a*.19,.45,-.19]]])]);
  const PG={can:[can,[.34,.33,.30],.8,.037],bottle:[bot,[.05,.09,.055],1,.039],box:[merge([[[.48,.36,.42],[0,.18,0]],[[.5,.02,.1],[0,.36,0]]]),[.20,.135,.075],.05,0],chair:[chair,[.09,.10,.105],.4,0]};
  const pmesh=kind=>{const[g,c,k,y]=PG[kind],m=add(g,plain(c,k));m.y=y;return m};
  // heavy things you can push, built round their own middle
  const WD=(x0,y0,z0,x1,y1,z1,m,tint=1)=>({a:[x0,y0,z0],b:[x1,y1,z1],m,tint}),MG={
    crate:()=>{const l=[WD(-.42,.1,-.42,.42,.88,.42,1,.85)];for(const s of[-1,1]){for(const y of[.1,.79])l.push(WD(-.46,y,s*.44-.02,.46,y+.11,s*.44+.02,1,.55),WD(s*.44-.02,y,-.46,s*.44+.02,y+.11,.46,1,.55));for(const t of[-1,1])l.push(WD(s*.41-.05,.1,t*.44-.025,s*.41+.05,.9,t*.44+.025,1,.6));l.push(WD(s*.36-.06,0,-.44,s*.36+.06,.1,.44,1,.45))}l.push(WD(-.45,.88,-.45,.45,.92,.45,1,.7));return l},
    cart:()=>{const l=[WD(-.4,.17,-.58,.4,.22,.58,6,.8)];for(const x of[-1,1])for(const z of[-1,1])l.push(WD(x*.39-.018,.2,z*.57-.018,x*.39+.018,1.5,z*.57+.018,6,.9),WD(x*.32-.025,0,z*.48-.07,x*.32+.025,.15,z*.48+.07,7,1));
      for(let y=.42;y<1.5;y+=.21)for(const s of[-1,1])l.push(WD(s*.39-.007,y,-.57,s*.39+.007,y+.014,.57,6,.9),WD(-.39,y,s*.57-.007,.39,y+.014,s*.57+.007,6,.9));for(let z=-.38;z<.5;z+=.19)for(const s of[-1,1])l.push(WD(s*.39-.006,.22,z-.006,s*.39+.006,1.48,z+.006,6,.85));for(let x=-.2;x<.3;x+=.2)for(const s of[-1,1])l.push(WD(x-.006,.22,s*.57-.006,x+.006,1.48,s*.57+.006,6,.85));
      l.push(WD(-.3,.22,-.5,.2,.62,-.02,1,.7),WD(-.24,.62,-.4,.12,.9,-.06,1,.55),WD(-.32,.22,.06,.3,.5,.5,8,.7));return l}};
  const barrelG=(()=>{const p=[[0,0],[.29,0],[.3,.02],[.285,.04],[.285,.29],[.3,.31],[.285,.33],[.285,.6],[.3,.62],[.285,.64],[.285,.9],[.3,.92],[.29,.94],[.27,.93],[.27,.91],[0,.91]];return new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),20)})();
  const mover=m=>m.kind==='barrel'?add(barrelG,plain([[.045,.10,.095],[.20,.075,.03],[.12,.12,.105]][m.id%3],.5)):add(inst(MG[m.kind]()),mat(VS_BOX,FS_BOX,{...tex,uModel:{value:one()}}));
  const chainG=(()=>{const l=[];for(let i=0;i<34;i++)l.push([i%2?[.05,.07,.014]:[.014,.07,.05],[0,-i*.062,0]]);l.push([[.1,.16,.05],[0,-34*.062,0]]);return merge(l)})();
  // survivors
  const bin=Uint8Array.from(atob(JSON.parse(await blobs['survivor.json'].text()).data),c=>c.charCodeAt(0)).buffer,[nv,ni]=new Uint32Array(bin,0,2),D=new Float32Array(bin,8,nv*10),IX=new Uint16Array(bin,8+nv*40,ni);
  const attr=(o,s)=>{const a=new Float32Array(nv*s);for(let i=0;i<nv;i++)for(let k=0;k<s;k++)a[i*s+k]=D[i*10+o+k];return new T.BufferAttribute(a,s)};
  const at={position:attr(0,3),normal:attr(3,3),aW:attr(6,4)},bodyG=keep=>{const g=new T.BufferGeometry();for(const k in at)g.setAttribute(k,at[k]);const l=[];for(let i=0;i<ni;i+=3)if(keep(D[IX[i]*10+9],D[IX[i]*10+1]))l.push(IX[i],IX[i+1],IX[i+2]);g.setIndex(l);return g};
  const full=bodyG((p,y)=>!((p===1||p===2)&&y<.925)),armsG=bodyG((p,y)=>(p===1||p===2)&&y<1.62&&y>=.925),uG={value:await suit('suit-green.webp')},uY={value:await suit('suit-yellow.webp')};
  const body=(g=full,near=0)=>{const m=add(g,mat(VS_BODY,FS_BODY,{uG,uY,uModel:{value:one()},uB:{value:J.map(one)},uWipe:{value:-.2},uSelf:{value:near},uNear:{value:near}},{side:near?T.DoubleSide:T.FrontSide}));m.gloves=[hand(1,near,m),hand(-1,near,m)];m.grip=false;m.pose=(rot,root)=>{const B=m.material.uniforms.uB.value;J.forEach((j,i)=>{const r=rot[i]||[0,0,0];tm.makeRotationFromEuler(te.set(r[0],r[1],r[2],'YXZ'));tm.setPosition(j[0],j[1],j[2]);tm.multiply(t2.makeTranslation(-j[0],-j[1],-j[2]));if(PA[i]<0){tm.premultiply(t2.makeTranslation(...root))}else tm.premultiply(B[PA[i]]);B[i].copy(tm)});
    for(const s of[1,-1]){const g=m.gloves[s>0?0:1];HM.copy(m.material.uniforms.uModel.value).multiply(B[s>0?4:6]).multiply(t2.makeTranslation(-.268*s,.905,.005));g.show(HM,m.grip&&s>0?'grip':'rest',m.grip&&s>0)}};return m},HM=one();
  // hands
  const HD=JSON.parse(await blobs['gloves.json'].text()),raw=(s,A)=>new A(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),HG={1:{},[-1]:{}};
  for(const k in HD){const h=HD[k],p=raw(h.p,Int16Array),n=raw(h.q,Int8Array),f=raw(h.f,Uint16Array);for(const s of[1,-1]){const g=new T.BufferGeometry(),P=new Float32Array(p.length),N=new Float32Array(p.length),F=f.slice();for(let i=0;i<p.length;i++){const m=i%3===0?s:1;P[i]=p[i]/1e5*m;N[i]=n[i]/127*m}if(s<0)for(let i=0;i<F.length;i+=3){const t=F[i];F[i]=F[i+1];F[i+1]=t}
    g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setIndex(new T.BufferAttribute(F,1));HG[s][k]=g}}
  const torchG=(()=>{const g=new T.LatheGeometry([[0,-.07],[.016,-.07],[.018,-.066],[.018,.05],[.02,.054],[.027,.075],[.027,.105],[.024,.107],[.022,.1],[0,.1]].map(p=>new T.Vector2(...p)),16);g.rotateX(Math.PI/2);return g})();
  /** side 1 is the right hand. Its palm faces +x in its own frame, fingers down, thumb forward. */
  const hand=(side,near,parent)=>{const m=add(HG[side].rest,mat(VS_GLOVE,FS_GLOVE,{uModel:{value:one()},uNear:{value:near}}),parent),t=add(torchG,mat(VS_GLOVE,FS_GLOVE,{uModel:{value:one()},uNear:{value:near}}),m);t.visible=false;
    m.show=(M,pose,torch)=>{const g=HG[side][pose];if(m.geometry!==g)m.geometry=g;m.material.uniforms.uModel.value.copy(M);t.visible=!!torch;if(torch)t.material.uniforms.uModel.value.copy(M).multiply(t2.makeTranslation(side*.038,-.078,.01))};return m};
  const WR=new T.Vector3(-.268,.905,.005),EL=new T.Vector3(-.246,1.191,-.028);
  /** Your own two arms, placed straight in front of the camera. h: {w: wrist, e: elbow, L: fingers, P: palm, pose} for [right,left] */
  const ownArms=()=>{const m=body(armsG,1),G=[hand(1,1,m),hand(-1,1,m)],X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),a=one(),b=one(),A=one();for(const g of m.gloves)g.visible=false;
    m.place=(camM,hs)=>{m.material.uniforms.uModel.value.copy(camM);const B=m.material.uniforms.uB.value;hs.forEach((h,i)=>{const s=i?-1:1;
      Y.copy(h.L).normalize().negate();X.copy(h.P).multiplyScalar(s);X.addScaledVector(Y,-X.dot(Y)).normalize();Z.crossVectors(X,Y);A.makeBasis(X,Y,Z).setPosition(h.w);G[i].show(a.multiplyMatrices(camM,A),h.pose,h.torch);
      // sleeve: from its place on the body to between this elbow and this wrist
      const e0=X.set(EL.x*s,EL.y,EL.z),w0=new T.Vector3(WR.x*s,WR.y,WR.z),d0=e0.clone().sub(w0).normalize(),d1=h.e.clone().sub(h.w).normalize(),z1=Z.clone();z1.addScaledVector(d1,-z1.dot(d1)).normalize();const z0=new T.Vector3(0,0,1);z0.addScaledVector(d0,-z0.dot(d0)).normalize();
      a.makeBasis(new T.Vector3().crossVectors(d0,z0),d0,z0).setPosition(w0).invert();b.makeBasis(new T.Vector3().crossVectors(d1,z1),d1,z1).setPosition(h.w);B[i?6:4].multiplyMatrices(b,a);B[i?5:3].copy(B[i?6:4])})};return m};
  const tm=one(),t2=one(),te=new T.Euler();
  // dust in the light
  const dustN=420,dg=new T.BufferGeometry(),dp=new Float32Array(dustN*3).map(()=>Math.random());dg.setAttribute('position',new T.BufferAttribute(dp,3));
  const dust=new T.Points(dg,mat(`precision highp float;`+LIGHT+`in vec3 position;uniform mat4 viewMatrix,projectionMatrix;out vec3 vC;void main(){vec3 b=vec3(9.,5.,9.);vec3 q=position*b+vec3(sin(uT*.13+position.y*40.),-uT*.04,cos(uT*.11+position.x*40.))*.5;q=uEye+mod(q-uEye,b)-b*.5;vC=lum(cells(q),q)+torch(q,vec3(0),1.);vec4 v=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(9./-v.z,1.,3.5);}`,`precision highp float;in vec3 vC;out vec4 o;void main(){float r=length(gl_PointCoord-.5);o=vec4(vC*.16*smoothstep(.5,.1,r),1.);}`,{},{blending:T.AdditiveBlending,depthWrite:false,transparent:true}));dust.frustumCulled=false;scene.add(dust);
  // rain, seen only where the sky lights it, so it stops at every roof
  const rg=new T.BufferGeometry(),rn=2600,ra=new Float32Array(rn*6);for(let i=0;i<rn;i++){const p=[Math.random(),Math.random(),Math.random()];ra.set([...p,...p],i*6)}rg.setAttribute('position',new T.BufferAttribute(ra,3));rg.setAttribute('aE',new T.BufferAttribute(new Float32Array(rn*2).map((_,i)=>i%2),1));
  const rain=new T.LineSegments(rg,mat(`precision highp float;`+LIGHT+`in vec3 position;in float aE;uniform mat4 viewMatrix,projectionMatrix;out float vC;void main(){vec3 b=vec3(16.,9.,16.);vec3 q=position*b+vec3(uT*2.2,-uT*(15.+position.x*4.),0.);q=uEye+mod(q-uEye,b)-b*.5;float l=cells(q+vec3(0,.3,0)).r;q+=aE*vec3(-.05,.42,0.);vC=min(l,1.2)*smoothstep(.45,.95,l)*(1.-aE*.6)*smoothstep(.5,1.4,distance(q,uEye));gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,`precision highp float;uniform float uWhite;in float vC;out vec4 o;void main(){o=vec4(vec3(.55,.65,.72)*vC*uWhite*.16,1.);}`,{},{blending:T.AdditiveBlending,depthWrite:false,transparent:true}));rain.frustumCulled=false;rain.visible=false;scene.add(rain);

  // ---------- passes ----------
  const rt=(w,h,z)=>{const t=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:!!z});if(z){t.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType)}return t};
  let main=rt(4,4,1),fog=rt(4,4),fog2=rt(4,4),b1=rt(4,4),b2=rt(4,4),W=0,H=0,scale=1;
  const quad=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))),qs=new T.Scene(),qc=new T.Camera();quad.frustumCulled=false;qs.add(quad);
  const pre='precision highp float;';
  const mFog=mat(VS_FULL,FS_FOG,{uZ:{value:null},uInv:{value:one()},uFog:{value:.0125},uSeed:{value:0},uPuff:{value:[0,1,2,3,4,5].map(()=>new T.Vector4())},uPuffR:{value:[1,1,1,1,1,1]}},{depthTest:false,depthWrite:false}),mBlur=mat(pre+VS_FULL,FS_BLUR,{uI:{value:null},uS:{value:new T.Vector2()},uCut:{value:0}},{depthTest:false,depthWrite:false}),
    mOut=mat(pre+VS_FULL,FS_OUT,{uI:{value:null},uF:{value:null},uBl:{value:null},uFade:{value:1},uCam:{value:1},uAlarm:{value:0},uTeam:{value:0},uBreath:{value:0},uHide:{value:0},uFear:{value:0},uR:{value:new T.Vector2()}},{depthTest:false,depthWrite:false});
  mFog.vertexShader=pre+VS_FULL;
  const pass=(m,t)=>{quad.material=m;ren.setRenderTarget(t);ren.render(qs,qc)};
  function size(){const w=Math.max(2,canvas.clientWidth),h=Math.max(2,canvas.clientHeight),r=Math.min(devicePixelRatio||1,1.5)*scale*Math.min(1,1600/w),X=Math.round(w*r),Y=Math.round(h*r);if(X===W&&Y===H)return;W=X;H=Y;ren.setSize(W,H,false);
    main.setSize(W,H);for(const t of[fog,fog2])t.setSize(W>>1,H>>1);for(const t of[b1,b2])t.setSize(W>>2,H>>2);cam.aspect=w/h;cam.updateProjectionMatrix()}
  const swap=(a,sx,sy,b,cut=0)=>{mBlur.uniforms.uI.value=a.texture;mBlur.uniforms.uS.value.set(sx,sy);mBlur.uniforms.uCut.value=cut;pass(mBlur,b)};
  function draw(){
    size();cam.updateMatrixWorld();U.uEye.value.setFromMatrixPosition(cam.matrixWorld);
    for(const f of fit){const u=f.m.material.uniforms;u.uEmit.value=f.p.g==='red'?U.uRed.value*9:f.p.g==='room'?U.uRoom.value*2.4*(U.uZk.value&&f.p.x>U.uZone.value.x&&f.p.x<U.uZone.value.z&&f.p.z>U.uZone.value.y&&f.p.z<U.uZone.value.w?1-U.uZk.value:1):U.uWhite.value*14*(1-U.uFlick.value.w*Math.exp(-((f.p.x-U.uFlick.value.x)**2+(f.p.z-U.uFlick.value.y)**2)/(U.uFlick.value.z**2+.01)));if(u.uEmit.value<=0)u.uEmit.value=.002;f.m.visible=!f.p.bare}
    ren.setRenderTarget(main);ren.setClearColor(0,1);ren.clear();ren.render(scene,cam);
    mFog.uniforms.uZ.value=main.depthTexture;mFog.uniforms.uInv.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);mFog.uniforms.uSeed.value=Math.random()*60;pass(mFog,fog);
    swap(fog,1/fog.width,0,fog2);swap(fog2,0,1/fog.height,fog);swap(main,1.6/b1.width,0,b1,1.1);swap(b1,0,1.6/b1.height,b2);swap(b2,3/b1.width,0,b1);swap(b1,0,3/b1.height,b2);
    const u=mOut.uniforms;u.uI.value=main.texture;u.uF.value=fog.texture;u.uBl.value=b2.texture;u.uR.value.set(W,H);pass(mOut,null);
  }
  return{T,U,cam,setMap,gate:gateMesh,turnRides,get lit(){return lit},bring:id=>bring(id).catch(()=>{}),puff:(i,x,y,z,w,R)=>{const u=mFog.uniforms;u.uPuff.value[i].set(x,y,z,w);u.uPuffR.value[i]=R||1},feet:(i,x,z,k,y=0)=>U.uFeet.value[i].set(x,z,k,y),scene,out:mOut.uniforms,fog:mFog.uniforms.uFog,draw,body,arms:ownArms,V3:T.Vector3,door:doorMesh,mover,lid:lidMesh,prop:pmesh,chain:()=>add(chainG,plain([.12,.11,.10],.6)),
    set scale(v){scale=v},get scale(){return scale},compile:()=>{size();ren.compile(scene,cam)},dispose:()=>{scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.()});ren.dispose();ren.forceContextLoss()}};
}
/** Where every joint goes for someone moving like this. */
export function gait(ph,sp,crouch,t,o={}){
  const w=Math.min(1,sp/2.4),r=Math.max(0,Math.min(1,(sp-2.8)/1.6)),s=Math.sin(ph),c=Math.cos(ph),A=(.42+.42*r)*w*(1-.35*crouch),br=Math.sin(t*1.7+(o.seed||0))*.012;
  const thigh=(k,q)=>-k*A-(.18*r*w)-crouch*1.18,knee=q=>Math.max(0,q)*(.75+.95*r)*w+.12*w+crouch*1.75,lean=.06*w+.24*r+crouch*.62;
  const up=o.reach||0;
const P={root:[0,-crouch*.33-(.02+.03*r)*w*Math.abs(c)*1.2,-crouch*.07],rot:[[lean*.35,s*.07*w,s*.03*w],[lean*.65+br,-s*.14*w,0],[-lean*.75+(o.nod||0),o.turn||0,0],
    [s*A*(.8+.3*r)-crouch*.5-up*1.25,0,.1],[-(.25+1.15*r*w+crouch*.9+up*.35),0,0],[-s*A*(.8+.3*r)-crouch*.5,0,-.1],[-(.25+1.15*r*w+crouch*.9),0,0],
    [thigh(s),0,0],[knee(c),0,0],[thigh(-s),0,0],[knee(-c),0,0]]};
  if(o.prone){const p=o.prone,m=(i,v)=>{P.rot[i]=P.rot[i].map((q,k)=>q+(v[k]-q)*p)};m(3,[-2.45+.3*s*w,0,.3]);m(4,[-.75-.3*s*w,0,0]);m(5,[-2.45-.3*s*w,0,-.3]);m(6,[-.75+.3*s*w,0,0]);m(7,[-.12+.2*s*w,0,.12]);m(8,[.18-.3*Math.min(0,s)*w,0,0]);m(9,[-.12-.2*s*w,0,-.12]);m(10,[.18+.3*Math.max(0,s)*w,0,0])}   // elbows and knees
  return P;
}
