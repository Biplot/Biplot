// Elige qué se dibuja: solo las piezas que se ven desde donde estás, en el nivel de detalle que no se nota.
import{planos}from'./mate.js';
export class Piezas{
  constructor(J,D){
    this.J=J;this.caja=D.caja;this.niv=D.niv;this.bits=D.X.bits;this.idx=D.X.idx;const n=J.np;this.st=new Int32Array(n*3);this.ct=new Int32Array(n*3);this.s2=new Int32Array(n);this.c2=new Int32Array(n);this.pl=new Float32Array(24);
    this.lotes=J.lotes.map(l=>({...l,ini:0,n:0,tri:0,i2:0,n2:0}));this.grupos=[];
    for(const l of this.lotes){const k=l.tipo=[l.cl,l.b,l.g].join();let g=this.grupos.find(g=>g.k===k);if(!g)this.grupos.push(g={k,cl:l.cl,b:l.b,g:l.g,L:[],ini:0,n:0,i2:0,n2:0});g.L.push(l)}
  }
  celda(x,y,n){const p=this.J.pvs,i=Math.max(0,Math.min(p.NX-1,Math.floor((x-p.X0)/p.CS))),j=Math.max(0,Math.min(p.NY-1,Math.floor((y-p.Y0)/p.CS)));return this.idx[(n*p.NY+j)*p.NX+i]}
  vistaMaqueta(corte,az,el,r){const p=this.J.pvs,E=p.EL;let e=0;while(e<4&&el>E[e+1])e++;const b=((Math.floor(az/(2*Math.PI)*16)%16)+16)%16;return p.maq+((corte*2+(r>=30?1:0))*5+e)*16+b}
  /* M: matriz vista-proyección; px: metros por pixel a 1 m; set: conjunto visible (-1 todo); corte: altura de corte; fuera(l): lotes que no van */
  elige(M,ojo,px,set,corte,corte2,fuera,tol=.8,espejo=false){
    const{caja:C,niv:N,st,ct,s2,c2,pl,bits,J}=this,NK=J.NK,W=J.pvs.W,E=J.NIV,b0=set*W,hay=set>=0;planos(M,pl);let o=0,o2=0,tri=0;const lim=E.map(e=>e/(tol*px)),[ox,oy,oz]=ojo;
    for(const l of this.lotes){
      l.ini=o;l.n=0;l.i2=o2;l.n2=0;if(fuera&&fuera(l))continue;let fin=-1,t=0;const p1=l.p0+l.pn;
      for(let i=l.p0;i<p1;i++){
        if(hay&&!l.g){const w=bits[b0+(i>>5)];if(!w){i|=31;continue}if(!(w>>(i&31)&1))continue}
        const q=i*6,x0=C[q],y0=C[q+1],z0=C[q+2],x1=C[q+3],y1=C[q+4],z1=C[q+5];const al=x0<17.7?corte:corte2;if(z0>al)continue;
        let f=false;for(let k=0;k<24;k+=4){const a=pl[k],b=pl[k+1],c=pl[k+2];if(a*(a>0?x1:x0)+b*(b>0?y1:y0)+c*(c>0?z1:z0)+pl[k+3]<0){f=true;break}}if(f)continue;
        const dx=ox<x0?x0-ox:ox>x1?ox-x1:0,dy=oy<y0?y0-oy:oy>y1?oy-y1:0,dz=oz<z0?z0-oz:oz>z1?oz-z1:0,d=Math.sqrt(dx*dx+dy*dy+dz*dz);let k=0;while(k<NK-1&&lim[k+1]<=d)k++;
        const j=(i*NK+k)*2,s=N[j],c=N[j+1];if(!c)continue;t+=c;if(s===fin)ct[o-1]+=c;else{st[o]=s*4;ct[o++]=c;l.n++}fin=s+c;if(z1>al){s2[o2]=s*4;c2[o2++]=c;l.n2++}
      }
      l.tri=t;tri+=t;
    }
    this.tri=tri/3;this.usados=o;return o;
  }
  // las piezas que el corte atraviesa: solo esas muestran su interior
  cruzadas(maciza){const{st,ct,s2,c2}=this;let o=this.fin;for(const g of this.grupos){g.i2=o;if(!g.cl)for(const l of g.L){if(!l.n2||!maciza(l))continue;for(let i=l.i2,f=l.i2+l.n2;i<f;i++){if(o>g.i2&&st[o-1]+ct[o-1]*4===s2[i])ct[o-1]+=c2[i];else{st[o]=s2[i];ct[o++]=c2[i]}}}g.n2=o-g.i2}}
  // tramos para la pasada de profundidad: junta los de todos los lotes macizos de un mismo tipo
  profundidad(maciza){const{st,ct}=this;let o=this.usados;for(const g of this.grupos){g.ini=o;for(const l of g.L){if(!l.n||!maciza(l))continue;for(let i=l.ini,f=l.ini+l.n;i<f;i++){if(o>g.ini&&st[o-1]+ct[o-1]*4===st[i])ct[o-1]+=ct[i];else{st[o]=st[i];ct[o++]=ct[i]}}}g.n=o-g.ini}return this.fin=o}
}
