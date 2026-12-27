import numpy as np,cv2,sys
SX,SY,SZ,RAW,PRE=int(sys.argv[1])*4,int(sys.argv[2])*4,int(sys.argv[3])*4,sys.argv[4],sys.argv[5]
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter as gf
a=np.fromfile(RAW,np.float32).reshape(SZ,SY,SX,8);solid=a[...,7]>.5;v=a[...,:7].copy()
print([round(float(np.percentile(v[...,k][~solid],p)),3) for k in(0,1,2) for p in(50,90,99.5)])
w=(~solid).astype(np.float32);wb=gf(w,.55)                       # smooth only through open air
for k in range(7):v[...,k]=np.where(solid,0,gf(v[...,k]*w,.55)/np.maximum(wb,1e-4))
_,ix=edt(solid,return_indices=True);v=v[tuple(ix)]
MAX=[8.,4.,4.]
e=np.stack([np.sqrt(np.clip(v[...,k]/MAX[k],0,1)) for k in range(3)],-1)
t=(v[...,0]+v[...,2])[...,None]+1e-4;d=np.clip(v[...,3:6]/t,-1,1)*.5+.5
def atlas(x):   # 120 z-slices laid out 10 across, 12 down
    o=np.zeros((-(-SZ//10)*SY,10*SX,3),np.uint8)
    for z in range(SZ):r,c=divmod(z,10);o[r*SY:r*SY+SY,c*SX:c*SX+SX]=(x[z]*255+.5).astype(np.uint8)
    return o
W='/home/claude/game/media/world/'
A=atlas(e);cv2.imwrite(W+PRE+'light.webp',A[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,101])
# direction in x,z and openness; y is rebuilt from the length
cv2.imwrite(W+PRE+'light-dir.webp',atlas(np.stack([d[...,0],d[...,1],d[...,2]],-1))[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,101])
cv2.imwrite(W+PRE+'light-open.webp',np.repeat(atlas(np.repeat(np.clip(v[...,6:7],0,1),3,-1))[...,:1],3,-1),[cv2.IMWRITE_WEBP_QUALITY,92])
top=np.sqrt(np.clip(v[:,5,:,:3]/3,0,1))[...,::-1];cv2.imwrite('lt.png',cv2.resize((top*255).astype(np.uint8),(SX*6,SZ*6),interpolation=0))
