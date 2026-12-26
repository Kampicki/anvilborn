#include <math.h>
#include <string.h>
// najdalsze (far=1) lub najbliższe trafienie, dwustronnie; -1 = brak
void rays(const float*O,const float*D,int n,const float*T,int m,int far,float*R){
 for(int i=0;i<n;i++)R[i]=far?-1:1e9;
 for(int t=0;t<m;t++){const float*a=T+t*9;float e1x=a[3]-a[0],e1y=a[4]-a[1],e1z=a[5]-a[2],e2x=a[6]-a[0],e2y=a[7]-a[1],e2z=a[8]-a[2];
  for(int i=0;i<n;i++){const float*o=O+i*3,*d=D+i*3;float qx=d[1]*e2z-d[2]*e2y,qy=d[2]*e2x-d[0]*e2z,qz=d[0]*e2y-d[1]*e2x,det=e1x*qx+e1y*qy+e1z*qz;if(fabsf(det)<1e-12f)continue;float inv=1/det,vx=o[0]-a[0],vy=o[1]-a[1],vz=o[2]-a[2],u=(vx*qx+vy*qy+vz*qz)*inv;if(u<-1e-4f||u>1.0001f)continue;float rx=vy*e1z-vz*e1y,ry=vz*e1x-vx*e1z,rz=vx*e1y-vy*e1x,v=(d[0]*rx+d[1]*ry+d[2]*rz)*inv;if(v<-1e-4f||u+v>1.0001f)continue;float r=(e2x*rx+e2y*ry+e2z*rz)*inv;if(r>0){if(far){if(r>R[i])R[i]=r;}else if(r<R[i])R[i]=r;}}}
 if(!far)for(int i=0;i<n;i++)if(R[i]>1e8)R[i]=-1;}
