// Matrices (por columnas) y cámara con z hacia arriba.
export const por=(a,b,o=new Float32Array(16))=>{for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
export const ident=()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
export const giraEn=(m,x,y,a)=>{const c=Math.cos(a),s=Math.sin(a);m.set([c,s,0,m[3],-s,c,0,0,0,0,1,0,x-c*x+s*y,y-s*x-c*y,0,1])}; // giro vertical alrededor de (x,y)
export const corre=(m,x,y)=>m.set([1,0,0,m[3],0,1,0,0,0,0,1,0,x,y,0,1]);
export class Camara{
  constructor(){this.pos=[0,0,0];this.ex=[1,0,0];this.ey=[0,0,1];this.ez=[0,-1,0];this.fov=62;this.asp=1;this.near=.04;this.far=260;this.vis=null;this.P=new Float32Array(16);this.R=new Float32Array(16);this.VPr=new Float32Array(16);this.VP=new Float32Array(16)}
  mira(tx,ty,tz){const p=this.pos;let zx=p[0]-tx,zy=p[1]-ty,zz=p[2]-tz,l=Math.hypot(zx,zy,zz)||1;zx/=l;zy/=l;zz/=l;let xx=-zy,xy=zx;l=Math.hypot(xx,xy);if(l<1e-6){xx=1;xy=0;l=1}xx/=l;xy/=l;this.ex=[xx,xy,0];this.ez=[zx,zy,zz];this.ey=[-zz*xy,zz*xx,zx*xy-zy*xx]}
  // jx,jy: corrimiento en coordenadas de pantalla (-1..1)
  arma(jx=0,jy=0){
    const n=this.near,f=this.far,t=n*Math.tan(this.fov*Math.PI/360),v=this.vis;let h=2*t,w=this.asp*h,l=-w/2,s=t;if(v){l+=v.x*w/v.w;s-=v.y*h/v.h}
    const P=this.P,a=(2*l+w)/w,b=(2*s-h)/h;this.k=[2*n/w,2*n/h,a,b];P.fill(0);P[0]=2*n/w;P[5]=2*n/h;P[8]=a-jx;P[9]=b-jy;P[10]=-(f+n)/(f-n);P[14]=-2*f*n/(f-n);P[11]=-1;
    this.monta();
  }
  monta(){const{ex,ey,ez,pos:p}=this,R=this.R;R.set([ex[0],ey[0],ez[0],0,ex[1],ey[1],ez[1],0,ex[2],ey[2],ez[2],0,0,0,0,1]);por(this.P,R,this.VPr);this.VP.set(this.VPr);for(let r=0;r<4;r++)this.VP[12+r]=this.VPr[12+r]-(this.VPr[r]*p[0]+this.VPr[4+r]*p[1]+this.VPr[8+r]*p[2])}
  rayo(u,v){const[a,b,c,d]=this.k,x=(u+c)/a,y=(v+d)/b,{ex,ey,ez}=this;return[0,1,2].map(i=>x*ex[i]+y*ey[i]-ez[i])} // u,v en -1..1; largo 1 en profundidad
  cae(p){const V=this.VP,x=p[0],y=p[1],z=p[2],w=V[3]*x+V[7]*y+V[11]*z+V[15];return[(V[0]*x+V[4]*y+V[8]*z+V[12])/w,(V[1]*x+V[5]*y+V[9]*z+V[13])/w,w]}
}
export const planos=(M,P=new Float32Array(24))=>{for(let i=0;i<3;i++)for(let s=0;s<2;s++){const k=(i*2+s)*4,g=s?-1:1;for(let c=0;c<4;c++)P[k+c]=M[3+c*4]+g*M[i+c*4]}return P};
