// Light volume: direct light with soft shadows, two bounces, and sky occlusion, per 0.25 m cell
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <pthread.h>
#ifndef SX
#define SX 44
#define SY 9
#define SZ 30
#endif
#define NX (SX*4)
#define NY (SY*4)
#define NZ (SZ*4)
#define G .25f
#ifndef RR
#define RR 90
#endif
typedef struct{float a[3],b[3];int m;}B;static B bx[9000];static int nb,nl;static float L[400][5];
#define CX SX
#define CZ SZ
static int*cell[CX+2][CZ+2],cn[CX+2][CZ+2];
static float alb[20]={.30f,.28f,.22f,.12f,.2f,.33f,.17f,.07f,.17f,.2f,.10f,.16f,.27f,.28f,.42f,.24f,.27f,.38f,.22f,.12f};
static inline float rf(unsigned*s){*s^=*s<<13;*s^=*s>>17;*s^=*s<<5;return(*s>>8)*(1.f/16777216);}
static inline int hit1(const B*b,const float*o,const float*iv,float*tm,int*ax){float t0=1e-3f,t1=*tm;int A=0;for(int k=0;k<3;k++){float u=(b->a[k]-o[k])*iv[k],v=(b->b[k]-o[k])*iv[k];if(u>v){float q=u;u=v;v=q;}if(u>t0){t0=u;A=k;}if(v<t1)t1=v;if(t0>t1)return 0;}*tm=t0;*ax=A;return 1;}
static int trace(const float*o,const float*d,float tmax,int any,float*th,int*axis){
 float iv[3];for(int k=0;k<3;k++)iv[k]=1/(fabsf(d[k])<1e-7f?(d[k]<0?-1e-7f:1e-7f):d[k]);int best=-1;float T=tmax;
 int x=(int)floorf(o[0]),z=(int)floorf(o[2]);int sx=d[0]>0?1:-1,sz=d[2]>0?1:-1;
 float tx=((x+(sx>0))-o[0])*iv[0],tz=((z+(sz>0))-o[2])*iv[2],dx=fabsf(iv[0]),dz=fabsf(iv[2]),t=0;
 while(t<T){if(x>=-1&&x<=CX&&z>=-1&&z<=CZ){for(int i=0;i<cn[x+1][z+1];i++){int j=cell[x+1][z+1][i],a;float q=T;if(hit1(&bx[j],o,iv,&q,&a)){if(any)return 1;T=q;best=j;*axis=a;}}}else if(t>60)break;
  if(tx<tz){t=tx;tx+=dx;x+=sx;}else{t=tz;tz+=dz;z+=sz;}}
 *th=T;return best;}
static float out[NZ][NY][NX][8];
#ifdef SKY
#ifndef SUNK
#define SUNK 2.6f
#define SKYK 1.5f
#endif
static float SD[3]={-.62f,.38f,-.52f};
static void sky(const float*d,float k,float*e,float*dir){float s=(d[0]*SD[0]+d[1]*SD[1]+d[2]*SD[2])/.895f;float v=d[1]>0?SKYK*(.45f+.55f*d[1])+(s>0?SUNK*.58f*powf(s,6):0):SKYK*.08f;e[0]+=v*k;}
#endif
static void direct(const float*p,const float*n,unsigned*s,float*rgb,float*dir){ // rgb = white, red, room
 
#ifdef SKY
 {float d[3];float m=0,r2;for(int k=0;k<3;k++){d[k]=SD[k]+(rf(s)-.5f)*.16f;m+=d[k]*d[k];}m=1/sqrtf(m);for(int k=0;k<3;k++)d[k]*=m;float c=n?d[0]*n[0]+d[1]*n[1]+d[2]*n[2]:1;if(c>0&&trace(p,d,70,1,&r2,&(int){0})<1){rgb[0]+=SUNK*c;if(dir)for(int k=0;k<3;k++)dir[k]+=SUNK*d[k];}}
#endif
 for(int i=0;i<nl;i++){float q[3]={L[i][0]+(rf(s)-.5f)*.7f,L[i][1]-.12f,L[i][2]+(rf(s)-.5f)*.7f};int g=(int)L[i][4];
  float d[3]={q[0]-p[0],q[1]-p[1],q[2]-p[2]};float r2=d[0]*d[0]+d[1]*d[1]+d[2]*d[2];if(r2>(g==2?RR:520))continue;float r=sqrtf(r2);for(int k=0;k<3;k++)d[k]/=r;
  float c=n?d[0]*n[0]+d[1]*n[1]+d[2]*n[2]:1;if(c<=0)continue;float cone=1;if(g==0){float a=d[1];cone=a>.35f?fminf((a-.35f)/.4f,1):.0f;cone=.04f+cone;}
  if(trace(p,d,r-.05f,1,&r2,&(int){0})>=1){}else{float I=L[i][3]*(g==0?34:g==1?16:9)*cone*c/(r*r+.25f);rgb[g]+=I;if(dir&&g!=1)for(int k=0;k<3;k++)dir[k]+=I*d[k];}}}
static int any(const float*o,const float*d,float t){float a;int b;return trace(o,d,t,1,&a,&b)>0;}
static void*work(void*a){long id=(long)a;unsigned s=12345+id*7919;for(int z=id;z<NZ;z+=2)for(int y=0;y<NY;y++)for(int x=0;x<NX;x++){
 float*o=out[z][y][x];float p0[3]={(x+.5f)*G,(y+.5f)*G,(z+.5f)*G};int in=0;for(int i=0;i<cn[(int)p0[0]+1][(int)p0[2]+1];i++){B*b=&bx[cell[(int)p0[0]+1][(int)p0[2]+1][i]];if(p0[0]>b->a[0]&&p0[0]<b->b[0]&&p0[1]>b->a[1]&&p0[1]<b->b[1]&&p0[2]>b->a[2]&&p0[2]<b->b[2]){in=1;break;}}
 o[7]=in;if(in)continue;float rgb[3]={0},dir[3]={0},ao=0;const int S=10,R=40;
 for(int i=0;i<S;i++){float p[3];for(int k=0;k<3;k++)p[k]=p0[k]+(rf(&s)-.5f)*G*.7f;direct(p,0,&s,rgb,dir);}
 for(int k=0;k<3;k++){rgb[k]/=S;dir[k]/=S;}
 float ind[3]={0},idr[3]={0};
 for(int i=0;i<R;i++){float u=2*rf(&s)-1,f=6.2832f*rf(&s),q=sqrtf(1-u*u);float d[3]={q*cosf(f),u,q*sinf(f)};float p[3]={p0[0],p0[1],p0[2]};float thr=1;float acc[3]={0};
  for(int b=0;b<2;b++){float t;int ax=0;int j=trace(p,d,60,0,&t,&ax);if(j<0){
#ifdef SKY
 if(!b)ao+=1;sky(d,thr,acc,0);
#endif
 break;}if(!b)ao+=1-expf(-t*.55f);for(int k=0;k<3;k++)p[k]+=d[k]*(t-.01f);float n[3]={0};n[ax]=d[ax]>0?-1:1;thr*=alb[bx[j].m];float e[3]={0};direct(p,n,&s,e,0);for(int k=0;k<3;k++)acc[k]+=e[k]*thr;
   float u2=rf(&s),f2=6.2832f*rf(&s),r=sqrtf(u2);float t1[3]={0},t2[3]={0};t1[(ax+1)%3]=1;t2[(ax+2)%3]=1;for(int k=0;k<3;k++)d[k]=n[k]*sqrtf(1-u2)+t1[k]*r*cosf(f2)+t2[k]*r*sinf(f2);}
  float d0[3]={q*cosf(f),u,q*sinf(f)};for(int k=0;k<3;k++){ind[k]+=acc[k];idr[k]+=(acc[0]+acc[2])*d0[k];}}
 for(int k=0;k<3;k++){o[k]=rgb[k]+ind[k]/R;o[3+k]=dir[k]+idr[k]/R;}o[6]=ao/R;}return 0;}
int main(){FILE*f=fopen(IN,"r");fscanf(f,"%d",&nb);for(int i=0;i<nb;i++)fscanf(f,"%f%f%f%f%f%f%d",bx[i].a,bx[i].a+1,bx[i].a+2,bx[i].b,bx[i].b+1,bx[i].b+2,&bx[i].m);fscanf(f,"%d",&nl);for(int i=0;i<nl;i++)for(int k=0;k<5;k++)fscanf(f,"%f",&L[i][k]);
 // index 0 must never look like "no hit" in the any() test: pad it
 bx[nb]=bx[0];nb++;for(int k=0;k<3;k++){bx[0].a[k]=-900;bx[0].b[k]=-899;}
 for(int i=1;i<nb;i++)for(int x=(int)floorf(bx[i].a[0]);x<=(int)floorf(bx[i].b[0]);x++)for(int z=(int)floorf(bx[i].a[2]);z<=(int)floorf(bx[i].b[2]);z++)if(x>=-1&&x<=CX&&z>=-1&&z<=CZ){cell[x+1][z+1]=realloc(cell[x+1][z+1],sizeof(int)*(cn[x+1][z+1]+1));cell[x+1][z+1][cn[x+1][z+1]++]=i;}
 pthread_t t[2];for(long i=0;i<2;i++)pthread_create(t+i,0,work,(void*)i);for(int i=0;i<2;i++)pthread_join(t[i],0);
 f=fopen(OUT,"wb");fwrite(out,1,sizeof out,f);fclose(f);}
