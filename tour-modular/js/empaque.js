// Reordena los datos de las mallas (diferencias + bytes separados) para que el gzip los comprima mucho mejor.
// Ocupa el mismo lugar en memoria: tapa() y destapa() trabajan sobre el mismo buffer.
export function lee(buf){const nj=new DataView(buf).getUint32(0,true);return{G:JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,nj))),B0:4+nj+(4-(nj+4)%4)%4}}
function lista(G){
  const v=new Map(),pon=(o,n,k,b,ix)=>{if(o!=null&&!v.has(o))v.set(o,{o,n,k,b,ix})};
  for(const t of G.trozos){pon(t.p,t.n,4,2);pon(t.no,t.n,4,1);pon(t.uv,t.n,2,2);pon(t.l,t.n,2,2);pon(t.lz,t.n,4,1);pon(t.i,t.t,1,t.i4?4:2,1)}
  return[...v.values()];
}
const zz=d=>((d<<1)^(d>>31))>>>0,uz=u=>(u>>>1)^-(u&1);
export function tapa(buf,B0,G){
  for(const{o,n,k,b}of lista(G)){
    const N=n*k*b,V=b===1?new Uint8Array(buf,B0+o,n*k):b===2?new Uint16Array(buf,B0+o,n*k):new Uint32Array(buf,B0+o,n*k),s=new Uint8Array(N);
    for(let c=0;c<k;c++){let a=0;for(let i=0;i<n;i++){const x=V[i*k+c];let d=x-a;a=x;if(b===1)d=d<<24>>24;else if(b===2)d=d<<16>>16;const u=zz(d);for(let e=0;e<b;e++)s[(c*b+e)*n+i]=u>>>(8*e)}}
    new Uint8Array(buf,B0+o,N).set(s);
  }
}
export function destapa(buf,B0,G){
  for(const{o,n,k,b}of lista(G)){
    const N=n*k*b,s=new Uint8Array(buf,B0+o,N).slice(),V=b===1?new Uint8Array(buf,B0+o,n*k):b===2?new Uint16Array(buf,B0+o,n*k):new Uint32Array(buf,B0+o,n*k);
    for(let c=0;c<k;c++){let a=0;const q=c*b*n;
      if(b===1)for(let i=0;i<n;i++){a=a+uz(s[q+i])&255;V[i*k+c]=a}
      else if(b===2)for(let i=0;i<n;i++){a=a+uz(s[q+i]|s[q+n+i]<<8)&65535;V[i*k+c]=a}
      else for(let i=0;i<n;i++){a=a+uz((s[q+i]|s[q+n+i]<<8|s[q+2*n+i]<<16|s[q+3*n+i]<<24)>>>0);V[i*k+c]=a}}
  }
}
