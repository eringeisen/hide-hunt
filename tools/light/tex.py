# Surfaces, painted from noise: colour in rgb files, height/roughness in a second strip
import cv2,numpy as np
N=512;r=np.random.default_rng(3)
def fb(o=6,b=2,ax=1,ay=1,p=.55):
    a=np.zeros((N,N),np.float32);k=1.
    for i in range(o):
        n=b*2**i;g=r.random((max(1,n*ay),max(1,n*ax))).astype(np.float32);g=np.pad(g,2,mode='wrap')
        sx,sy=N//max(1,n*ax) or 1,N//max(1,n*ay) or 1
        q=cv2.resize(g,None,fx=N/max(1,n*ax),fy=N/max(1,n*ay),interpolation=cv2.INTER_CUBIC);ox=int(2*N/max(1,n*ax));oy=int(2*N/max(1,n*ay));q=q[oy:oy+N,ox:ox+N]
        if q.shape!=(N,N):q=cv2.resize(q,(N,N))
        a+=q*k;k*=p
    return (a-a.min())/(a.max()-a.min())
C=lambda *c:np.array(c,np.float32)
mix=lambda a,b,k:a*(1-k[...,None])+b*k[...,None]
sm=lambda x,a,b:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
yy,xx=np.mgrid[0:N,0:N].astype(np.float32)/N
def line(d,w):return 1-sm(abs(d),w*.4,w)
out=[]
def add(c,h):out.append((np.clip(c,0,1),np.clip(h,0,1)))
# 0 concrete floor 4m
n=fb(7,3);f=fb(4,48);st=fb(5,2);cr=1-sm(abs(fb(6,3)-.5),0,.008);cr*=sm(fb(3,2),.45,.6)
c=mix(C(.36,.35,.33),C(.22,.215,.205),n)*(.86+.28*f[...,None]);c=mix(c,C(.12,.115,.11),sm(st,.58,.8)*.75);c=mix(c,C(.08,.08,.08),cr*.8);j=np.maximum(line(xx-.5,.006),line(yy-.5,.006));c=mix(c,C(.07,.07,.07),j*.8)
add(c,.55+.18*f-.5*cr-.5*j-.22*sm(st,.58,.8))
# 1 crate planks 1m
g=fb(7,2,1,14,.62);pl=(yy*6)%1;ed=np.minimum(pl,1-pl);gap=1-sm(ed,.02,.07);pid=np.floor(yy*6).astype(int);t=r.random(6)[pid]
c=mix(C(.50,.335,.185),C(.27,.165,.085),g)*(.72+.5*t[...,None]);kn=fb(4,5);c=mix(c,C(.14,.08,.045),sm(kn,.74,.84)*.7);c=mix(c,C(.10,.075,.055),sm(fb(5,2),.6,.9)*.55);c=mix(c,C(.035,.025,.02),gap)
nl=np.zeros((N,N),np.float32)
for i in range(6):
    for x in(.06,.94):nl=np.maximum(nl,1-sm(np.hypot(xx-x,yy-(i+.5)/6),.004,.008))
c=mix(c,C(.08,.075,.07),nl);strap=np.maximum(line(xx-.27,.018),line(xx-.73,.018));c=mix(c,C(.055,.05,.045),strap)
add(c,.45+.3*g-.5*gap+.15*strap+.1*t)
# 2 orange rack paint
ch=fb(7,4);sc=fb(6,2,14,2);w=sm(ch,.62,.68);c=mix(C(.62,.19,.055),C(.43,.12,.035),fb(4,4));c=mix(c,C(.085,.045,.028),w);c=mix(c,C(.75,.36,.2),sm(sc,.76,.84)*.35);c=mix(c,C(.10,.07,.05),sm(fb(5,2),.6,.9)*.5);add(c,.55-.3*w)
# 3 teal upright with holes 0.5m
ch=fb(7,4);w=sm(ch,.6,.67);c=mix(C(.10,.20,.195),C(.055,.115,.115),fb(4,4));c=mix(c,C(.09,.05,.032),w);hl=1-sm(np.hypot((xx-.5)*1.4,((yy*8)%1-.5)*.55),.10,.14);c=mix(c,C(.01,.01,.01),hl);add(c,.6-.25*w-.6*hl)
# 4 corrugated wall 1.2m
wv=.5+.5*np.sin(xx*2*np.pi*8);ru=fb(6,2,6,1);c=mix(C(.22,.235,.235),C(.15,.165,.165),fb(5,3))*(.62+.5*wv[...,None]);c=mix(c,C(.13,.07,.042),sm(ru,.6,.78)*.7);add(c,.15+.7*wv)
# 5 plaster / painted block, institutional green below
n=fb(6,3);pe=sm(fb(6,3),.6,.64);bx=np.maximum(line((yy*4)%1-.5,.03),line(((xx*2+.5*(np.floor(yy*4)%2))%1)-.5,.015));c=mix(C(.40,.40,.345),C(.29,.30,.26),n);c=mix(c,C(.27,.255,.235),pe);c=mix(c,C(.13,.12,.105),sm(fb(5,2,6,1),.6,.9)*.6);c*=(1-.35*bx)[...,None];add(c,.6-.35*pe-.3*bx)
# 6 dark steel, doors and lockers
n=fb(6,3);sc=fb(6,2,16,2);w=sm(fb(7,4),.66,.72);c=mix(C(.17,.195,.18),C(.105,.125,.115),n);c=mix(c,C(.11,.06,.036),w);c=mix(c,C(.42,.43,.41),sm(sc,.8,.88)*.35);add(c,.6-.3*w)
# 7 roof, near black ribs
wv=.5+.5*np.sin(yy*2*np.pi*4);c=mix(C(.09,.095,.10),C(.05,.052,.056),fb(5,3))*(.6+.5*wv[...,None]);add(c,.2+.6*wv)
# 8 cardboard / tarp cloth
fo=fb(5,3);w=(np.sin(xx*N*.8)*np.sin(yy*N*.8))*.5+.5;c=mix(C(.235,.25,.165),C(.13,.14,.092),fo)*(.88+.2*w[...,None]);c=mix(c,C(.08,.075,.06),sm(fb(5,2),.6,.9)*.6);add(c,.2+.75*fo)
# 9 metal grate / checker
a=((xx*8+yy*8)%1<.5);d=np.minimum(abs(((xx+yy)*8)%1-.5),1);dp=(1-sm(np.hypot(((xx*8)%1-.5)*(1+1.4*((np.floor(xx*8)+np.floor(yy*8))%2)),((yy*8)%1-.5)*(1+1.4*((np.floor(xx*8)+np.floor(yy*8)+1)%2))),.32,.42));c=mix(C(.15,.15,.145),C(.26,.255,.24),dp);c=mix(c,C(.1,.055,.034),sm(fb(6,3),.58,.75)*.65);add(c,.3+.5*dp)
# 10 asphalt 4m
n=fb(7,4);f=fb(3,96);cr=1-sm(abs(fb(6,3)-.5),0,.007);cr*=sm(fb(3,2),.4,.55);pt=sm(fb(4,2),.62,.66);c=mix(C(.135,.135,.135),C(.075,.076,.08),n)*(.7+.6*f[...,None]);c=mix(c,C(.055,.056,.058),pt*.7);c=mix(c,C(.03,.03,.03),cr*.9);c=mix(c,C(.16,.14,.11),sm(fb(5,2),.62,.9)*.5);add(c,.5+.25*f-.45*cr)
# 11 brick 1.6m
rw=np.floor(yy*20).astype(int);bxx=(xx*7+.5*(rw%2))%1;byy=(yy*20)%1;mo=np.maximum(1-sm(np.minimum(bxx,1-bxx),.02,.05),1-sm(np.minimum(byy,1-byy),.06,.13));bid=(np.floor(xx*7+.5*(rw%2)).astype(int)%7)+rw*7;t=r.random(160)[bid%160];g=fb(6,8);sp=sm(fb(6,4),.66,.72)
c=mix(C(.33,.145,.095),C(.19,.085,.06),t)*(.65+.6*g[...,None]);c=mix(c,C(.25,.235,.21),mo*.75);c=mix(c,C(.30,.27,.235),sp*.8);c=mix(c,C(.05,.045,.04),sm(fb(5,2,5,1),.55,.9)*.7);add(c,.62+.12*g-.35*mo-.25*sp)
# 12 paving 2m
j=np.maximum(line((xx*3)%1-.5,.028),line((yy*3)%1-.5,.028));pid=(np.floor(xx*3+.5).astype(int)%3)+(np.floor(yy*3+.5).astype(int)%3)*3;t=r.random(9)[pid];n=fb(7,4);cr=1-sm(abs(fb(6,4)-.5),0,.008);cr*=sm(fb(3,2),.5,.6);c=mix(C(.34,.33,.305),C(.215,.21,.2),n)*(.8+.3*t[...,None]);c=mix(c,C(.075,.075,.06),j);c=mix(c,C(.06,.06,.055),cr*.8);c=mix(c,C(.13,.14,.08),sm(fb(5,3),.66,.85)*.5);add(c,.6+.1*t-.5*j-.4*cr)
# 13 painted render, flaking to brick 2.4m
n=fb(6,3);pe=sm(fb(7,3),.6,.63);c=mix(C(.37,.355,.30),C(.26,.255,.22),n);bk=mix(C(.27,.13,.09),C(.17,.08,.06),fb(4,10));c=mix(c,bk,pe);c=mix(c,C(.09,.085,.075),sm(fb(5,3,7,1),.52,.88)*.75);cr=1-sm(abs(fb(6,3)-.5),0,.006);c=mix(c,C(.08,.075,.07),cr*.6);add(c,.65-.3*pe-.3*cr)
# 14 white wall tile 1.2m, eight across
g8=np.maximum(line((xx*8)%1-.5,.035),line((yy*8)%1-.5,.035));tid=(np.floor(xx*8+.5).astype(int)%8)+(np.floor(yy*8+.5).astype(int)%8)*8;t=r.random(64)[tid];gone=(r.random(64)[tid]>.93);n=fb(6,3);c=mix(C(.52,.535,.50),C(.40,.42,.385),n)*(.88+.2*t[...,None]);c=mix(c,C(.20,.185,.165),gone.astype(np.float32)*.85);c=mix(c,C(.13,.12,.10),g8*.8);c=mix(c,C(.19,.15,.095),sm(fb(5,3,5,1),.58,.92)*.65);cr=1-sm(abs(fb(6,4)-.5),0,.006);cr*=sm(fb(3,2),.5,.6);c=mix(c,C(.1,.09,.08),cr*.7);add(c,.72-.5*g8-.35*gone-.3*cr)
# 15 lino floor squares 2.4m, four across, two tones
ch=((np.floor(xx*4)+np.floor(yy*4))%2);j=np.maximum(line((xx*4+.5)%1-.5,.012),line((yy*4+.5)%1-.5,.012));t=r.random(16)[(np.floor(xx*4)+np.floor(yy*4)*4).astype(int)];c=mix(C(.33,.335,.30),C(.155,.19,.175),ch.astype(np.float32))*(.85+.25*t[...,None]);c=mix(c,C(.20,.19,.165),sm(fb(6,3),.55,.8)*.6);c=mix(c,C(.05,.05,.045),j*.8);c=mix(c,C(.07,.065,.055),sm(fb(5,2),.6,.9)*.7);sc=fb(6,2,10,10);c=mix(c,C(.06,.055,.05),sm(sc,.76,.84)*.4);add(c,.55-.3*j)
# 16 striped canvas 2m, five red and five cream
st=((xx*5)%1<.5).astype(np.float32);fo=fb(5,2,3,1);w=(np.sin(xx*N*.8)*np.sin(yy*N*.8))*.5+.5;c=mix(C(.50,.46,.36),C(.42,.055,.04),st)*(.72+.4*fo[...,None])*(.9+.16*w[...,None]);c=mix(c,C(.12,.105,.08),sm(fb(6,2,4,1),.56,.9)*.75);tr=sm(fb(6,3),.78,.80);c=mix(c,C(.03,.03,.03),tr);add(c,.3+.5*fo-.3*tr)
# 17 white painted panel with rivets and rust runs 2.4m
j=np.maximum(line((xx*2)%1-.5,.006),line((yy*2)%1-.5,.006));rv=np.maximum.reduce([1-sm(np.hypot(((xx*24)%1-.5),(yy*2-k)*12),.16,.26) for k in(.44,.56,1.44,1.56)]);n=fb(6,3);c=mix(C(.50,.51,.49),C(.36,.375,.36),n);ru=sm(fb(6,3,6,1),.58,.84);c=mix(c,C(.23,.10,.045),ru*.75);ch=sm(fb(7,4),.67,.70);c=mix(c,C(.13,.07,.045),ch);c=mix(c,C(.1,.1,.095),j*.8);c=mix(c,c*.6,rv);add(c,.6-.4*j+.18*rv-.2*ch)
# 18 sprung wood floor 2m
rw=np.floor(yy*16).astype(int);off=r.random(16)[rw];px=(xx*2+off)%1;ed=np.minimum((yy*16)%1,1-(yy*16)%1);gap=np.maximum(1-sm(ed,.03,.08),1-sm(np.minimum(px,1-px),.002,.006));t=r.random(48)[(rw*2+np.floor(xx*2+off).astype(int)%2)%48];g=fb(7,2,1,20,.6);c=mix(C(.42,.255,.12),C(.27,.15,.068),g)*(.75+.45*t[...,None]);c=mix(c,C(.12,.085,.06),sm(fb(5,2),.6,.88)*.65);c=mix(c,C(.03,.022,.018),gap*.85);add(c,.55+.15*g-.4*gap)
# 19 hull plate: dark red oxide, welded seams, rivets 2.4m
j=np.maximum(line((xx*1.5)%1-.5,.008),line((yy*2)%1-.5,.01));rv=np.maximum.reduce([1-sm(np.hypot(((xx*16)%1-.5),(yy*2-k)*8),.15,.27) for k in(.42,.58,1.42,1.58)]);n=fb(6,3);c=mix(C(.20,.085,.055),C(.115,.06,.045),n);c=mix(c,C(.075,.075,.075),sm(fb(6,3),.58,.72)*.7);c=mix(c,C(.27,.125,.05),sm(fb(6,3,6,1),.62,.85)*.6);c=mix(c,C(.05,.035,.03),j*.7);add(c,.5+.2*fb(6,5)-.3*j+.25*rv)
W='/home/claude/game/media/world/'
col=np.concatenate([o[0] for o in out]);hh=np.concatenate([o[1] for o in out])
cv2.imwrite(W+'surfaces.webp',(np.sqrt(col[...,::-1])*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88]);cv2.imwrite(W+'heights.webp',(hh*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,86])
P=(np.sqrt(col[...,::-1])*255).astype(np.uint8);cv2.imwrite('tex.png',np.hstack([cv2.resize(P[i*N:(i+1)*N],(330,330)) for i in range(14,20)]))
