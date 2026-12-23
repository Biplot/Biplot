// Trabaja en segundo plano: baja, descomprime y arma la geometría sin congelar la página.
import{destapaT}from'./triang.js';
const uz=u=>(u>>>1)^-(u&1);
function abre(B,[o,n],k,b,T){ // deshace diferencias + bytes separados; n = bytes
  const t=n/b,m=t/k,V=new T(t);
  for(let c=0;c<k;c++){let a=0;const q=o+c*b*m;
    if(b===1)for(let i=0,j=c;i<m;i++,j+=k){a=a+uz(B[q+i])&255;V[j]=a}
    else if(b===2)for(let i=0,j=c;i<m;i++,j+=k){a=a+uz(B[q+i]|B[q+m+i]<<8)&65535;V[j]=a}}
  return V;
}
// Safari anterior a 16.4 no trae descompresor: este hace lo mismo (gzip), más lento
function infla(B){
  let p=10,o=0,bb=0,bn=0;const f=B[3],n=B.length;if(f&4)p+=2+(B[p]|B[p+1]<<8);if(f&8)while(B[p++]);if(f&16)while(B[p++]);if(f&2)p+=2;
  const S=new Uint8Array((B[n-4]|B[n-3]<<8|B[n-2]<<16|B[n-1]<<24)>>>0),bits=k=>{while(bn<k){bb|=B[p++]<<bn;bn+=8}const v=bb&(1<<k)-1;bb>>>=k;bn-=k;return v};
  const arbol=L=>{const c=new Uint16Array(16),s=new Uint16Array(L.length),d=new Uint16Array(16);for(const l of L)c[l]++;c[0]=0;for(let i=1;i<16;i++)d[i]=d[i-1]+c[i-1];L.forEach((l,i)=>{if(l)s[d[l]++]=i});return{c,s}};
  const lee=({c,s})=>{let a=0,b=0,i=0;for(let l=1;l<16;l++){a|=bits(1);const n=c[l];if(a-n<b)return s[i+a-b];i+=n;b=b+n<<1;a<<=1}throw Error('archivo dañado')};
  const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LX=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],OR=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
  for(let fin=0;!fin;){fin=bits(1);const t=bits(2);let A,D;
    if(!t){bb=bn=0;const l=B[p]|B[p+1]<<8;p+=4;S.set(B.subarray(p,p+l),o);p+=l;o+=l;continue}
    if(t===1){A=arbol(Array.from({length:288},(_,i)=>i<144?8:i<256?9:i<280?7:8));D=arbol(Array(30).fill(5))}
    else{const nl=bits(5)+257,nd=bits(5)+1,nc=bits(4)+4,c=Array(19).fill(0),L=[];for(let i=0;i<nc;i++)c[OR[i]]=bits(3);const H=arbol(c);while(L.length<nl+nd){const s=lee(H);if(s<16){L.push(s);continue}const v=s===16?L[L.length-1]:0;for(let r=s===16?3+bits(2):s===17?3+bits(3):11+bits(7);r--;)L.push(v)}A=arbol(L.slice(0,nl));D=arbol(L.slice(nl))}
    for(let s;(s=lee(A))!==256;){if(s<256){S[o++]=s;continue}const i=s-257,l=LB[i]+bits(LX[i]),j=lee(D),d=DB[j]+bits(j<4?0:(j>>1)-1);for(let k=0;k<l;k++,o++)S[o]=S[o-d]}
  }return S;
}
async function baja(url){
  for(let k=0;;k++)try{
    const r=await fetch(url);if(!r.ok)throw Error(url+' '+r.status);let v=0;
    const c=new TransformStream({transform(p,s){v+=p.length;postMessage({b:p.length});s.enqueue(p)}});
    const s=r.body.pipeThrough(c),lee=async s=>new Uint8Array(await new Response(s).arrayBuffer());return self.DecompressionStream?await lee(s.pipeThrough(new DecompressionStream('gzip'))):infla(await lee(s));
  }catch(e){if(k>2)throw e;await new Promise(f=>setTimeout(f,[1000,3000,8000][k]))}
}
let J,nA,nT,mk,cu,ncu,hw,caja,niv,ini;
// los vértices de una pieza quedan juntos, primero los gruesos y después los finos: hay gráficas de celular que recorren todo el tramo entre el menor y el mayor que usa cada dibujo
const junta=(M,V,q,f)=>{const k={X:4,N:4,U:2,Z:q?4:2};for(const e in k){const n=k[e],a=V[e],b=M[e]??=new a.constructor(J.cl[q].nv*n);let s=0;for(const i of ini[q].L){const m=(f?nT[i]-nA[i]:nA[i])*n;b.set(a.subarray(s,s+m),(f?ini.vb[i]:ini.va[i])*n);s+=m}}return M};
const vert=(B,c,f,q)=>{const s=c.f[f],kz=q?4:2;return{X:abre(B,s.X,4,2,Uint16Array),N:abre(B,s.N,4,1,Uint8Array),U:abre(B,s.U,2,2,Uint16Array),Z:abre(B,s.Z,kz,kz===4?1:2,kz===4?Uint8Array:Uint16Array)}};
function indices(B,f){ // recorre los niveles en el mismo orden en que se guardaron
  const S=[];
  J.cl.forEach((c,q)=>{const s=c.f[f],p={c:0,e:0,d:0},Q={C:B.subarray(s.C[0],s.C[0]+s.C[1]),E:B.subarray(s.E[0],s.E[0]+s.E[1]),D:B.subarray(s.D[0],s.D[0]+s.D[1])},I=new Uint32Array(f?c.ni-c.na:c.na),b0=f?c.na:0;let o=0;
    for(let k=J.NK-1;k>=0;k--)for(const i of ini[q].L){if(!(mk[i]>>k&1)||(k>=ini.a4[i])===!!f)continue;const n=f?ini.B[q][ini.b[q]++]:ini.A[q][ini.a[q]++];hw[i]=destapaT(I,o,n,hw[i],Q,p,nA[i],ini.va[i],ini.vb[i]);niv[(i*J.NK+k)*2]=b0+o;niv[(i*J.NK+k)*2+1]=n*3;o+=n*3}
    S.push(I)});return S;
}
function completa(todo){ // un nivel que no existe usa el más fino que sí
  const N=new Uint32Array(niv);for(let i=0;i<J.np;i++){let r=-1;for(let k=0;k<J.NK;k++){const j=(i*J.NK+k)*2,hay=mk[i]>>k&1&&(todo||k>=ini.a4[i]);if(hay)r=j;else if(r>=0){N[j]=N[r];N[j+1]=N[r+1]}}if(!todo)for(let k=0;k<ini.a4[i];k++){const j=(i*J.NK+k)*2,a=(i*J.NK+ini.a4[i])*2;N[j]=N[a];N[j+1]=N[a+1]}}
  // piezas que se deforman al simplificarlas: no pasan de cierto nivel
  for(const[i,t]of J.tope||[]){const l=todo?t:Math.max(t,ini.a4[i]),a=(i*J.NK+l)*2;for(let k=l+1;k<J.NK;k++){const j=(i*J.NK+k)*2;N[j]=N[a];N[j+1]=N[a+1]}}return N;
}
onmessage=async e=>{try{
  if(e.data.url1){
    const B=await baja(e.data.url1),nj=new DataView(B.buffer).getUint32(0,true);J=JSON.parse(new TextDecoder().decode(B.subarray(4,4+nj)));const D=B.subarray(4+nj+(4-(4+nj)%4)%4),np=J.np,z=J.pz;
    const bx=abre(D,z.bx,6,2,Uint16Array),nn=abre(D,z.nn,2,2,Uint16Array);mk=D.slice(z.mk[0],z.mk[0]+np);cu=abre(D,z.cu,1,2,Uint16Array);nA=new Uint32Array(np);nT=new Uint32Array(np);caja=new Float32Array(np*6);niv=new Uint32Array(np*J.NK*2);hw=new Uint32Array(np);
    ini=[{L:[]},{L:[]}];ini.va=new Uint32Array(np);ini.vb=new Uint32Array(np);ini.a4=new Uint8Array(np);ini.A=[];ini.B=[];ini.a=[0,0];ini.b=[0,0];
    for(const l of J.lotes)for(let i=l.p0;i<l.p0+l.pn;i++){ini[l.cl].L.push(i);const c=J.cajas[l.b];for(let q=0;q<6;q++)caja[i*6+q]=c[q%3]+bx[i*6+q]/65535*c[3];nA[i]=nn[i*2];nT[i]=nn[i*2+1];let a=0;for(let k=0;k<=J.KA;k++)if(mk[i]>>k&1)a=k;ini.a4[i]=a}
    let h=0;for(const q of[0,1]){let a=0;for(const i of ini[q].L){ini.va[i]=a;ini.vb[i]=a+nA[i];a+=nT[i]}for(const f of['A','B']){let n=0;for(let k=0;k<J.NK;k++)for(const i of ini[q].L)if(mk[i]>>k&1&&(k>=ini.a4[i])===(f==='A'))n++;ini[f][q]=cu.subarray(h,h+n);h+=n}}
    const V=ini.V=J.cl.map((c,q)=>junta({},vert(D,c,0,q),q,0)),I=indices(D,0),p=J.pvs,W=p.W,bits=new Uint32Array(D.slice(p.bits[0],p.bits[0]+p.bits[1]*4).buffer);for(let i=W;i<bits.length;i++)bits[i]^=bits[i-W];
    const co=(T,[o,n])=>new T(D.slice(o,o+n*T.BYTES_PER_ELEMENT).buffer),X={bits,idx:co(Int16Array,p.idx),zona:co(Uint8Array,J.zona.o),zona2:co(Uint8Array,J.zona.o2),sdf:co(Uint8Array,J.sdf.o),sdf1:co(Uint8Array,J.sdf.o1),ph:co(Float32Array,J.pasto.h),pM:co(Float32Array,J.pasto.M),plz:co(Uint8Array,J.pasto.lz),pvis:co(Uint32Array,J.pasto.vis)};
    const niv1=completa(false);postMessage({J,V,I,caja,niv:niv1,X},[...I.map(i=>i.buffer),niv1.buffer,...Object.values(X).map(x=>x.buffer)]);
  }else{
    const D=await baja(e.data.url2),V=J.cl.map((c,q)=>junta(ini.V[q],vert(D,c,1,q),q,1)),I=indices(D,1),n=completa(true);postMessage({V,I,niv:n},[...V.flatMap(v=>[v.X.buffer,v.N.buffer,v.U.buffer,v.Z.buffer]),...I.map(i=>i.buffer),n.buffer]);
  }}catch(x){postMessage({error:x.message||String(x)})}};
