# Builds game/media/sfx/set.mp3 (every recorded sound in one file) and game/js/game/sfxmap.js (where each one is).
import subprocess,json,os,sys,numpy as np
from scipy.signal import butter,sosfilt,resample
SR=44100;R=sys.argv[1];OUT=sys.argv[2]
G=R+'/gh_minetest_game/mods/';K=R+'/game-sound-effects/package/public/sounds/'
A={'g':G+'default/sounds/default_','d':G+'doors/sounds/doors_','i':K+'impact-sounds/','r':K+'rpg-audio/','o':K+'opengameart/','f':K+'freesound/'}
def path(n):
    p=A[n[0]]+n[2:]
    for e in('.mp3','.ogg'):
        if os.path.exists(p+e):return p+e
    raise SystemExit('missing '+n)
def S(n,gain=1,at=0,rate=1,lo=None,hi=None,a=0,b=None,out=.03,dec=None):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',path(n),'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
    x=x[int(a*SR):int(b*SR) if b else None]
    if a==0:
        k=np.argmax(np.abs(x)>.02*np.abs(x).max());x=x[max(0,k-60):]
    if rate!=1:x=resample(x,int(len(x)/rate))
    if hi:x=sosfilt(butter(2,hi,'lp',fs=SR,output='sos'),x)
    if lo:x=sosfilt(butter(2,lo,'hp',fs=SR,output='sos'),x)
    if dec:x=x*np.exp(-np.arange(len(x))/SR*dec)
    m=min(len(x),int(out*SR));x[-m:]*=np.linspace(1,0,m)**1.5;f=min(len(x),60 if a==0 else 400);x[:f]*=np.linspace(0,1,f)
    return x/np.abs(x).max()*gain,at
def mix(*l):
    n=max(int(at*SR)+len(x) for x,at in l);y=np.zeros(n)
    for x,at in l:k=int(at*SR);y[k:k+len(x)]+=x
    y=sosfilt(butter(2,45,'hp',fs=SR,output='sos'),y);return y
B={}
boots=['r:footstep%02d'%i for i in range(10)]
# boots on concrete: the recording, a little weight under it
B['step0']=[mix(S(b,1,hi=9000),S('i:footstep_concrete_00%d'%(i%5),.35)) for i,b in enumerate(boots)]
# boots on steel plate and grating: a real walk on a metal grate, the hollow of the deck, a short dull ring
B['step1']=[mix(S('g:metal_footstep.%d'%(i%3+1),1,rate=[1,.94,1.05][i//3],hi=7500,out=.09),S('i:impactPlate_light_00%d'%(i%5),.34,.004,rate=[.62,.7,.56][i%3],hi=1500,dec=6,out=.2),S('o:clang-%d'%(i%3+1),.13,.006,rate=[.8,.92,.72][i//3],hi=1100,b=.7,dec=9,out=.3)) for i in range(9)]
# wet floor
B['step2']=[mix(S(boots[i],.6,hi=5000),S('o:'+w,g,.01,hi=5200,b=.34,dec=9,out=.12)) for i,(w,g) in enumerate((('squish-1',.5),('squish-3',.55),('squish-4',.55),('squish-5',.5),('splash-4',.7),('squish-3',.45)))]
# broken glass
B['step3']=[mix(S(boots[i],.7,hi=6000),S('f:porcelain-%d'%(1+i%5),.5,.02,rate=[1.25,1.5,1.4,1.3,1.6][i%5],lo=900,b=.34,dec=7,out=.1),S('g:gravel_dug.%d'%(1+i%3),.32,.01,lo=1500,dec=12,out=.1)) for i in range(6)]
B['step4']=[mix(S('i:footstep_carpet_00%d'%i,.8,hi=2600),S('i:footstep_concrete_00%d'%i,.4,hi=500)) for i in range(5)]
# doors
B['doorM']=[mix(S('r:metalLatch',.35),S('d:steel_door_open',1,.05,out=.05),S('f:gate-2',.5,.16,a=1.25,b=2.4,out=.4,hi=4000)),mix(S('o:unlock-4',.35),S('d:steel_door_open',1,.1,rate=.93,out=.05),S('f:gate-2',.45,.2,rate=.94,a=1.25,b=2.3,out=.4,hi=4000))]
B['slamM']=[mix(S('d:steel_door_close',1,out=.12),S('o:clang-%d'%c,.4,.02,rate=r,hi=1600,dec=3,out=.6),S('i:impactWood_heavy_003',.6)) for c,r in((1,.62),(3,.56))]
B['doorR']=[mix(S('d:steel_door_open',.8,.02,rate=.84),S('r:creak%d'%c,.32,.12,rate=.42,hi=2600,out=.2),S('f:gate-2',.5,.2,rate=.8,a=1.25,b=2.4,out=.4,hi=3000)) for c in(1,2)]
B['slamR']=[mix(S('d:steel_door_close',1,rate=.84,out=.15),S('o:clang-2',.45,.02,rate=r,hi=1300,dec=2.5,out=.6),S('i:impactWood_heavy_004',.7)) for r in(.55,.6)]
B['doorW']=[mix(S('r:doorOpen_%d'%c,1,hi=7000)) for c in(1,2)]
B['slamW']=[mix(S('r:doorClose_%d'%c,1,hi=8000),S('i:impactWood_heavy_00%d'%c,.45,o)) for c,o in((4,.12),(1,.18),(2,.2))]
B['creak']=[mix(S('r:creak%d'%c,.8,rate=r,hi=3000,out=.15)) for c,r in((1,.5),(2,.46),(3,.4))]
# lockers: a latch, thin tin, a rattle
B['lockO']=[mix(S(l,.4),S('i:impactTin_medium_00%d'%i,.8,.05,rate=.85),S('i:impactPlate_light_00%d'%i,.55,.06,rate=.8,hi=4500,out=.2),S('r:creak%d'%(1+i%2),.14,.12,rate=.6,hi=3200,out=.2)) for i,l in enumerate(('r:metalLatch','o:unlock-4','o:lever-1'))]
B['lockS']=[mix(S('i:impactTin_medium_00%d'%i,1,rate=.8),S('i:impactPlate_medium_00%d'%i,.8,.002,rate=.85,hi=5000,out=.25),S('i:impactTin_medium_00%d'%(i+1),.4,.07,rate=.9),S('r:metalLatch',.35,.03),S('i:impactPlate_light_00%d'%(i+1),.2,.12,rate=1,hi=4000)) for i in range(3)]
# crates
B['crateO']=[mix(S('i:impactPlank_medium_00%d'%i,.8,lo=150),S('r:bookPlace%d'%(i+1),.5,.02,rate=.6),S('r:creak%d'%(1+i),.1,.05,rate=.4,hi=1800),S('i:impactWood_medium_00%d'%i,.7,.26,rate=.9)) for i in range(2)]
B['crateS']=[mix(S('i:impactPlank_medium_00%d'%i,1,lo=150),S('i:impactWood_heavy_00%d'%i,.3,.004),S('r:bookPlace%d'%(i-1),.7,.006,rate=.55),S('i:impactWood_light_00%d'%i,.35,.09)) for i in(2,3,4)]
# dumpster
B['binO']=[mix(S('i:impactPlate_medium_00%d'%i,.8,rate=.6,out=.25),S('f:gate-2',.35,.1,rate=.75,a=1.25,b=2.2,hi=2500,out=.4),S('o:clang-2',.35,.38,rate=.6,hi=1500,dec=4,out=.5)) for i in range(2)]
B['binS']=[mix(S('i:impactPlate_heavy_00%d'%i,1,rate=.62,out=.3),S('o:clang-%d'%(1+i*2),.7,.004,rate=.55,hi=1700,dec=2.6,out=.7),S('i:impactWood_heavy_000',.6),S('i:impactPlate_light_001',.25,.13,rate=.7)) for i in range(2)]
B['soft']=[mix(S('i:footstep_carpet_00%d'%i,.7,hi=900),S('i:impactSoft_medium_00%d'%i,.6)) for i in range(3)]
# things that get kicked
B['can']=[mix(S('r:metalPot%d'%i,1,rate=1.5,b=.8 if i==1 else None,lo=250,hi=8000,dec=4,out=.2)) for i in(1,2,3)]
B['bottle']=[mix(S('i:impactGlass_light_00%d'%i,.8),S('f:porcelain-1',.4,.1,rate=1.2)) for i in range(3)]
B['box']=[mix(S('r:bookPlace%d'%i,1,rate=.7,hi=3500),S('i:impactSoft_medium_00%d'%i,.5)) for i in(1,2,3)]
B['chair']=[mix(S('i:impactWood_light_00%d'%i,.8,rate=.8),S('i:impactMetal_light_00%d'%i,.2,.05,rate=.5,hi=3000)) for i in range(3)]
B['chain']=[mix(S('o:chain-%d'%i,1,rate=.42,hi=5000,out=.2)) for i in(2,3,4)]
B['clang']=[mix(S('o:clang-%d'%i,1,rate=.6,hi=1500,out=.8),S('i:impactPlate_heavy_00%d'%i,.6,rate=.5,out=.3)) for i in(1,2,3)]
# heavy things being pushed: short scrapes that run into each other
B['pushcrate']=[mix(S('r:doorOpen_2',1,rate=r,a=a,b=a+.42,lo=70,hi=2600,out=.16),S('i:impactWood_light_00%d'%i,.18,.03,rate=.6,hi=900)) for i,(a,r) in enumerate(((.78,.8),(.86,.74),(.94,.86),(.82,.9)))]
B['pushbarrel']=[mix(S('f:gate-3',1,rate=r,a=a,b=a+.42,lo=120,hi=2400,out=.18),S('r:doorOpen_2',.4,rate=.9,a=.8,b=1.2,hi=2600,out=.15)) for a,r in((.5,.95),(1.1,.88),(1.7,1.02),(2.2,.92))]
B['pushcart']=[mix(S('r:metalPot3',.55,rate=1.1,a=a,b=a+.4,lo=300,hi=5200,out=.16),S('r:doorOpen_2',.6,rate=1.2,a=.8,b=1.3,lo=90,hi=1800,out=.18)) for a in(.05,.2,.35,.45)]
B['click']=[mix(S('o:lever-%d'%i,1,hi=6000)) for i in(1,2)]
y=[np.zeros(4410)];pos=.1;M={}
for k,l in B.items():
    M[k]=[]
    for x in l:
        # even loudness inside a family: loudest 50 ms at the same level
        e=np.sqrt(np.convolve(x*x,np.ones(2205)/2205,'full').max());x=x/e*.2;p=np.abs(x).max()
        if p>.95:x=np.tanh(x/.95*1)*.95 if p<1.6 else np.tanh(x/p*1.6)*.95
        M[k].append([round(pos,4),round(len(x)/SR,4)]);g=np.zeros(int(.12*SR));y+=[x,g];pos+=(len(x)+len(g))/SR
y=np.concatenate(y).astype(np.float32)
os.makedirs(OUT+'/media/sfx',exist_ok=True)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','160k',OUT+'/media/sfx/set.mp3'],input=y.tobytes(),check=True)
open(OUT+'/js/game/sfxmap.js','w').write('// Made by tools/sounds.py: where each recording sits in media/sfx/set.mp3, as [start, length] in seconds.\nexport default '+json.dumps(M,separators=(',',':'))+';\n')
print(sum(map(len,B.values())),'recordings',round(pos,1),'s',os.path.getsize(OUT+'/media/sfx/set.mp3')//1024,'KB')
