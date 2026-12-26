// przesłonięcie wierzchołków: promienie o krótkim zasięgu po siatce jednorodnej
#include <math.h>
#include <stdlib.h>
#include <string.h>
static float *T;static int *H,*L,nx,ny,nz;static float ox,oy,oz,cs;
static int hit(const float*O,const float*D,float tm,int skipa,int skipb){ // DDA
 float px=(O[0]-ox)/cs,py=(O[1]-oy)/cs,pz=(O[2]-oz)/cs;int x=floorf(px),y=floorf(py),z=floorf(pz);
 int sx=D[0]>0?1:-1,sy=D[1]>0?1:-1,sz=D[2]>0?1:-1;float dx=fabsf(cs/(D[0]+1e-12f)),dy=fabsf(cs/(D[1]+1e-12f)),dz=fabsf(cs/(D[2]+1e-12f));
 float tx=(D[0]>0?x+1-px:px-x)*dx,ty=(D[1]>0?y+1-py:py-y)*dy,tz=(D[2]>0?z+1-pz:pz-z)*dz,t=0;
 for(;;){ if(x>=0&&y>=0&&z>=0&&x<nx&&y<ny&&z<nz){int c=(z*ny+y)*nx+x;for(int k=H[c];k<H[c+1];k++){const float*a=T+L[k]*9;
   float e1x=a[3]-a[0],e1y=a[4]-a[1],e1z=a[5]-a[2],e2x=a[6]-a[0],e2y=a[7]-a[1],e2z=a[8]-a[2];float qx=D[1]*e2z-D[2]*e2y,qy=D[2]*e2x-D[0]*e2z,qz=D[0]*e2y-D[1]*e2x,det=e1x*qx+e1y*qy+e1z*qz;if(fabsf(det)<1e-14f)continue;float inv=1/det,vx=O[0]-a[0],vy=O[1]-a[1],vz=O[2]-a[2],u=(vx*qx+vy*qy+vz*qz)*inv;if(u<0||u>1)continue;float rx=vy*e1z-vz*e1y,ry=vz*e1x-vx*e1z,rz=vx*e1y-vy*e1x,v=(D[0]*rx+D[1]*ry+D[2]*rz)*inv;if(v<0||u+v>1)continue;float r=(e2x*rx+e2y*ry+e2z*rz)*inv;if(r>0&&r<tm)return 1;}}
  if(tx<ty&&tx<tz){t=tx;tx+=dx;x+=sx;}else if(ty<tz){t=ty;ty+=dy;y+=sy;}else{t=tz;tz+=dz;z+=sz;}if(t>tm)return 0;}}
void ao(const float*P,const float*N,int n,const float*Tr,int nt,float cell,float tm,int nr,float*out){
 T=(float*)Tr;cs=cell;float a[3]={1e9,1e9,1e9},b[3]={-1e9,-1e9,-1e9};for(int i=0;i<nt*3;i++)for(int k=0;k<3;k++){float v=T[i*3+k];if(v<a[k])a[k]=v;if(v>b[k])b[k]=v;}
 ox=a[0]-.001f;oy=a[1]-.001f;oz=a[2]-.001f;nx=(b[0]-ox)/cs+2;ny=(b[1]-oy)/cs+2;nz=(b[2]-oz)/cs+2;long nc=(long)nx*ny*nz;H=calloc(nc+2,4);
 for(int ps=0;ps<2;ps++){for(int t=0;t<nt;t++){const float*q=T+t*9;int lo[3],hi[3];float o[3]={ox,oy,oz};for(int k=0;k<3;k++){float mn=fminf(q[k],fminf(q[3+k],q[6+k])),mx=fmaxf(q[k],fmaxf(q[3+k],q[6+k]));lo[k]=(mn-o[k])/cs;hi[k]=(mx-o[k])/cs;}
   for(int z=lo[2];z<=hi[2];z++)for(int y=lo[1];y<=hi[1];y++)for(int x=lo[0];x<=hi[0];x++){int c=(z*ny+y)*nx+x;if(!ps)H[c+2]++;else L[H[c+1]++]=t;}}
  if(!ps){for(long c=1;c<nc+2;c++)H[c]+=H[c-1];L=malloc(4*(size_t)H[nc+1]+4);}}
 for(int i=0;i<n;i++){const float*p=P+i*3,*m=N+i*3;float ux,uy,uz;if(fabsf(m[1])<.9f){ux=m[2];uy=0;uz=-m[0];}else{ux=0;uy=-m[2];uz=m[1];}float l=1/sqrtf(ux*ux+uy*uy+uz*uz+1e-12f);ux*=l;uy*=l;uz*=l;float vx=m[1]*uz-m[2]*uy,vy=m[2]*ux-m[0]*uz,vz=m[0]*uy-m[1]*ux;
  float O[3]={p[0]+m[0]*.0016f,p[1]+m[1]*.0016f,p[2]+m[2]*.0016f};int h=0;float ph=i*2.3999632f;
  for(int k=0;k<nr;k++){float q=(k+.5f)/nr,r=sqrtf(q),c=sqrtf(1-q),an=k*2.3999632f+ph,x=r*cosf(an),y=r*sinf(an);float D[3]={ux*x+vx*y+m[0]*c,uy*x+vy*y+m[1]*c,uz*x+vz*y+m[2]*c};h+=hit(O,D,tm,0,0);}
  out[i]=1-(float)h/nr;}
 free(H);free(L);}
