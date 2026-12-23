// Triángulos en ~1 byte cada uno: se describe cada triángulo por la arista que comparte con uno reciente.
// codigos, extra y datos van en tres listas separadas para que el gzip los comprima mejor.
export function tapaT(I,n0){ // I: vértices locales; n0: cuántos vértices ya se conocen
  const C=[],E=[],D=[],ef=new Int32Array(32).fill(-1),vf=new Int32Array(16).fill(-1);let ep=0,vp=0,sig=n0,ult=0;
  const va=v=>{const d=v-ult;ult=v;let u=((d<<1)^(d>>31))>>>0;while(u>127){D.push(u&127|128);u>>>=7}D.push(u)},pv=v=>{vf[vp]=v;vp=vp+1&15},pe=(a,b)=>{ef[ep*2]=a;ef[ep*2+1]=b;ep=ep+1&15};
  const cod=v=>{if(v===sig){sig++;pv(v);return 0}for(let i=0;i<14;i++)if(vf[vp-1-i&15]===v)return i+1;va(v);pv(v);return 15};
  for(let t=0;t<I.length;t+=3){let a=I[t],b=I[t+1],c=I[t+2],f=-1;
    for(let i=0;i<15&&f<0;i++){const k=(ep-1-i&15)*2,x=ef[k],y=ef[k+1];if(x<0)continue;if(x===a&&y===b)f=i;else if(x===b&&y===c){const q=a;a=b;b=c;c=q;f=i}else if(x===c&&y===a){const q=c;c=b;b=a;a=q;f=i}}
    if(f>=0){C.push(f<<4|cod(c));pe(c,b);pe(a,c)}
    else{if(b===sig&&a!==sig){const q=a;a=b;b=c;c=q}else if(c===sig&&a!==sig&&b!==sig){const q=c;c=b;b=a;a=q}const x=cod(a),y=cod(b),z=cod(c);C.push(240|x);E.push(y<<4|z);pe(b,a);pe(c,b);pe(a,c)}
  }return{C,E,D,sig};
}
// destapa nt triángulos en S desde o; pos lleva las posiciones de lectura {c,e,d}; mapa: vértice local -> global
export function destapaT(S,o,nt,n0,Q,p,nA,va,vb){
  const{C,E,D}=Q,ef=new Int32Array(32),vf=new Int32Array(16);let ep=0,vp=0,sig=n0,ult=0,ic=p.c,ie=p.e,id=p.d;
  const lee=k=>{if(k===0){const v=sig++;vf[vp]=v;vp=vp+1&15;return v}if(k<15)return vf[vp-k&15];let u=0,s=0,b;do{b=D[id++];u|=(b&127)<<s;s+=7}while(b>127);ult+=(u>>>1)^-(u&1);vf[vp]=ult;vp=vp+1&15;return ult};
  for(let t=0;t<nt;t++){const k=C[ic++],f=k>>4;let a,b,c;
    if(f<15){const q=(ep-1-f&15)*2;a=ef[q];b=ef[q+1];c=lee(k&15)}else{a=lee(k&15);const e=E[ie++];b=lee(e>>4);c=lee(e&15);ef[ep*2]=b;ef[ep*2+1]=a;ep=ep+1&15}
    ef[ep*2]=c;ef[ep*2+1]=b;ep=ep+1&15;ef[ep*2]=a;ef[ep*2+1]=c;ep=ep+1&15;
    S[o++]=a<nA?va+a:vb+a-nA;S[o++]=b<nA?va+b:vb+b-nA;S[o++]=c<nA?va+c:vb+c-nA}
  p.c=ic;p.e=ie;p.d=id;return sig;
}
