# Right glove, wrist at the origin, fingers down (-y), palm facing +x, thumb side +z. Smoothly blended rounded cones.
import numpy as np,json,base64
from skimage.measure import marching_cubes
V=.0056;lo=np.array([-.10,-.255,-.115]);hi=np.array([.135,.150,.140]);n=((hi-lo)/V).astype(int)
g=np.stack(np.meshgrid(*[lo[k]+V*np.arange(n[k]) for k in range(3)],indexing='ij'),-1).astype(np.float32)
def cone(a,b,r0,r1):
    a=np.array(a,np.float32);b=np.array(b,np.float32);d=b-a;t=np.clip(((g-a)@d)/(d@d),0,1);return np.linalg.norm(g-a-t[...,None]*d,axis=-1)-(r0+(r1-r0)*t)
def su(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def rbox(c,h,r):q=np.abs(g-np.array(c,np.float32))-np.array(h,np.float32)+r;return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def rot(v,axis,a):axis=axis/np.linalg.norm(axis);return v*np.cos(a)+np.cross(axis,v)*np.sin(a)+axis*(axis@v)*(1-np.cos(a))
# thick work gloves: fat padded fingers, a quilted back, a strap, and a wide cuff that goes over the sleeve
F=[(.0485,-.092,(.041,.029,.026),.0188),(.0165,-.098,(.046,.031,.027),.0192),(-.0165,-.094,(.042,.029,.026),.0186),(-.0475,-.084,(.033,.024,.022),.0172)]
def hand(curl,thumb,spread):
    d=rbox((0,-.05,.0),(.0265,.056,.061),.024);d=su(d,cone((.017,-.03,.034),(.019,-.066,.036),.024,.02),.018);d=su(d,cone((.014,-.032,-.036),(.014,-.076,-.038),.02,.018),.016)
    z=np.array([0,0,1.]);fs=[]
    for i,(w,y,L,r) in enumerate(F):
        p=np.array([-.001,y+.014,w]);v=rot(np.array([0,-1.,0]),np.array([1.,0,0]),-spread*(w/.048)*.13);f=None
        for k in range(3):
            v=rot(v,z,np.radians(curl[k]*(1+.07*i)));q=p+v*L[k]*(1.25 if k==0 else 1)
            c=cone(p,q,r*(1.0-.02*k),r*(1.05-.04*k));f=c if f is None else su(f,c,.0045);p=q          # each joint bulges a little
        fs.append(f)
        d=su(d,rbox((-.026,y+.008,w),(.008,.019,.0135),.0075),.005)                                  # knuckle pads
    for w in(-.031,0,.031):d=su(d,rbox((-.025,-.040,w),(.006,.022,.0125),.006),.005)                 # padding across the back
    f=np.minimum.reduce(fs);d=su(d,f,.007)
    t=None
    for a,b,r0,r1 in thumb:
        c=cone(a,b,r0,r1);t=c if t is None else su(t,c,.006)
    d=su(d,t,.014)
    # the cuff is shaped to the sleeve (measured from the survivor) and sits just outside it
    y=g[...,1];t2=np.clip(y/.07,-.3,1.15);u=np.clip((y+.03)/.04,0,1);A=(.046+.0125*u)+.0135*np.maximum(t2,0);B=(.050+.0165*u)+.0155*np.maximum(t2,0);cz=-.005*np.maximum(t2,0);an=np.arctan2(g[...,2],g[...,0])
    rho=np.sqrt((g[...,0]/A)**2+((g[...,2]-cz)/B)**2);cu=(rho-1)*.066-.0016*np.sin(an*9)*np.clip(t2,0,1)
    d=su(d,np.maximum(np.maximum(cu,-(y+.03)),y-.072),.012)
    d=su(d,np.sqrt(cu**2+(y-.069)**2)-.0075,.004)                                                      # rolled edge
    d=su(d,np.maximum(cu-.0035,np.abs(y-.012)-.0125),.003);d=su(d,rbox((-.061,.012,.012),(.008,.017,.017),.005),.003)   # strap and buckle
    return d
T0=[((.014,-.028,.044),(.030,-.066,.079),.024,.0205),((.030,-.066,.079),(.038,-.098,.088),.0205,.0195),((.038,-.098,.088),(.043,-.120,.088),.0192,.0172)]
TF=[((.014,-.028,.042),(.044,-.058,.066),.024,.0205),((.044,-.058,.066),(.069,-.088,.050),.0205,.0195),((.069,-.088,.050),(.078,-.104,.026),.0192,.0172)]
TG=[((.014,-.028,.042),(.046,-.052,.068),.024,.0205),((.046,-.052,.068),(.072,-.070,.052),.0205,.0195),((.072,-.070,.052),(.082,-.080,.026),.0192,.0172)]
out={}
for name,c,t,s in(('rest',(20,30,20),T0,.5),('run',(52,74,42),TF,.05),('grip',(50,70,48),TG,0)):
    d=hand(c,t,s);v,f,_,_=marching_cubes(d,0,spacing=(V,)*3);gr=np.stack(np.gradient(d,V),-1)
    from scipy.ndimage import map_coordinates
    nn=np.stack([map_coordinates(gr[...,k],(v/V).T,order=1) for k in range(3)],1);nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9;v=v+lo
    a,b,cc=v[f[:,0]],v[f[:,1]],v[f[:,2]];fl=(np.cross(b-a,cc-a)*nn[f[:,0]]).sum(1).mean()<0
    if fl:f=f[:,::-1]
    out[name]=(v,nn,f);print(name,len(v),'points',len(f),'faces',v.min(0).round(3),v.max(0).round(3))
import io
j={}
for k,(v,nn,f) in out.items():j[k]={'n':len(v),'p':base64.b64encode((v*1e5).round().astype('<i2').tobytes()).decode(),'q':base64.b64encode((nn*127).round().astype('i1').tobytes()).decode(),'f':base64.b64encode(f.astype('<u2').tobytes()).decode()}
json.dump(j,open('/home/claude/game/media/world/gloves.json','w'),separators=(',',':'))
