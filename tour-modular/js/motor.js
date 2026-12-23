// Motor del recorrido: luz horneada + reflejos por recinto, dibujado directo en WebGL2. Lo maneja js/app.js a traves de `casa`.
import{crea}from'./gl.js';import{Camara,planos,giraEn,corre,ident}from'./mate.js';import{Piezas}from'./piezas.js';import{Imagen,Cron}from'./imagen.js';import*as S_ from'./sombras.js';import{LISTA}from'./lista.js';import{pinta as pintaPlano}from'./plano.js';import{compresor}from'./comprime.js';
const $=i=>document.getElementById(i),txt=$('txt'),barra=$('barra').firstElementChild;
const falla=self.falla; // el aviso con el botón para volver a cargar está en index.html
addEventListener('unhandledrejection',e=>{if(document.body.dataset.modo==='carga')falla(e.reason)});
const tactil=matchMedia('(pointer:coarse)').matches||/tactil/.test(location.hash),movil=tactil&&Math.min(screen.width,screen.height)<1100;
if(tactil)document.body.classList.add('tactil');
const TM=self.TIEMPOS={};const marca=n=>TM[n]=Math.round(performance.now());

// ---------- descarga
let bajado=0,total=1;
const mide=n=>{bajado+=n;const q=Math.min(1,bajado/total);barra.style.transform=`scaleX(${q})`;if(total>1)txt.textContent=q<1?`Levantando el modelo… ${(bajado/1e6).toFixed(0)} de ${(total/1e6).toFixed(0)} MB`:'Levantando el modelo…'};
const pide=async n=>{const b=await self.trae('d/'+n,'blob');mide(b.size);return b};
const sirve=n=>n!=='casa2.bin'&&(movil?!/^L[01]\.jpg/.test(n):!/^L[01]_m/.test(n));
total=Object.entries(LISTA).filter(([n])=>sirve(n)).reduce((a,[,b])=>a+b,0)||1;bajado=0;

// ---------- motor
const cv=$('v'),g=crea(cv),{gl,X,pon,usa}=g,MAXA=Math.min(movil?4:8,g.MAXA),cam=new Camara();
// si el equipo quita la gráfica (al volver de otra aplicación, por ejemplo), la página se vuelve a cargar sola: lo elegido está en el link y las notas en el equipo
let roto=false;const revive=()=>{if(!roto||document.hidden)return;let a=0;try{a=+sessionStorage.getItem('gl')||0;sessionStorage.setItem('gl',Date.now())}catch{a=Date.now()}if(Date.now()-a>6e4)location.reload();else falla('El equipo se quedó sin memoria gráfica. Cierra otras pestañas o aplicaciones y vuelve a cargar.')};
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();roto=true;revive()});document.addEventListener('visibilitychange',revive);
const opB={premultiplyAlpha:'none',colorSpaceConversion:'none'};
async function bmp(n,lado){const b=await pide(n);let i=await createImageBitmap(b,opB);if(lado&&i.width>lado){const j=await createImageBitmap(i,{...opB,resizeWidth:lado,resizeHeight:Math.round(i.height*lado/i.width),resizeQuality:'high'});i.close();i=j}return i}
// comprime en la tarjeta los colores y las luces; el relieve y los cuadros chicos quedan tal cual (ahí sí se notaría)
let CP=/nobc/.test(location.search)?null:compresor(g);const cp=CP&&g.compila(CP.pr).then(()=>{if(!CP.sirve())CP=null}),niv=(a,b)=>Math.floor(Math.log2(Math.max(a,b)))+1;
async function tex(n,{srgb=false,lado=0,rep=gl.REPEAT,an=MAXA,mip=true,cbc=srgb&&!/^a\d\.webp/.test(n)}={}){let i=await bmp(n,lado);if(cbc)await cp;cbc=cbc&&CP;if(cbc){const w=i.width&~3,h=i.height&~3;if(w!==i.width||h!==i.height){const j=await createImageBitmap(i,{...opB,resizeWidth:w,resizeHeight:h,resizeQuality:'high'});i.close();i=j}}
  const o={rep,an,mip,min:mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR},{width:w,height:h}=i,t=g.textura(d=>gl.texImage2D(d,0,srgb?gl.SRGB8_ALPHA8:gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,i),o);i.close();return cbc?CP.imagen(t,w,h,mip?niv(w,h):1,srgb,{...o,mip:false}):t}
const TB={};async function lut(n){const N=48,i=await bmp(n),c=document.createElement('canvas');c.width=N*N;c.height=N;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);i.close();const p=x.getImageData(0,0,N*N,N).data,q=new Uint8Array(N*N*N*4);
  for(let b=0;b<N;b++)for(let r=0;r<N;r++)for(let v=0;v<N;v++){const s=(v*N*N+b*N+r)*4,d=(b*N*N+v*N+r)*4;q[d]=p[s];q[d+1]=p[s+1];q[d+2]=p[s+2];q[d+3]=255}
  TB[n]=q;return g.textura(d=>{gl.texImage3D(d,0,gl.RGBA8,N,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,q);gl.texParameteri(d,gl.TEXTURE_WRAP_R,gl.CLAMP_TO_EDGE)},{d:gl.TEXTURE_3D,rep:gl.CLAMP_TO_EDGE})}

// ---------- programas (se compilan mientras baja lo demás)
const PS=movil?512:1024,psf=PS/1024,FSX=S_.FS(psf),PR={};
const programa=(k,vs,fs,def='')=>PR[k]??=g.prog(vs,fs,def);
const clave=(l,m,maq)=>[l.cl?'':'MAPA',m.T?'TEX':'',m.N?'NOR':'',m.k==='visillo'&&m.a<1?'VISI':'',maq?'MAQ':''].filter(Boolean);
const def=L=>L.map(d=>`#define ${d}\n`).join('');

// ---------- datos
const ob=new Worker(new URL('./obrero.js',import.meta.url),{type:'module'}),espera=()=>new Promise((r,x)=>{ob.onmessage=e=>{const d=e.data;if(d.b)mide(d.b);else if(d.error)x(Error(d.error));else r(d)};ob.onerror=e=>x(Error(e.message||'obrero'))});
ob.postMessage({url1:new URL('d/casa1.bin',document.baseURI).href});const datos=espera();
const sondas=gl.createTexture();
const SO=(async()=>{await cp;const N=S_.NS,ni=Math.log2(PS)+1;pon(7,sondas,gl.TEXTURE_2D_ARRAY);gl.activeTexture(gl.TEXTURE7);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,ni,CP?CP.LIN:gl.RGBA8,PS,PS/2,N);let i=0;if(CP){await Promise.all([0,1,2,3].map(async()=>{while(i<N){const k=i++,m=await bmp(`s${k}.jpg`,PS),t=g.textura(d=>gl.texImage2D(d,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,m),{mip:true,min:gl.LINEAR_MIPMAP_LINEAR});m.close();CP.capa(t,PS,PS/2,ni,sondas,k)}}))}else{
  await Promise.all([0,1,2,3].map(async()=>{while(i<N){const k=i++,m=await bmp(`s${k}.jpg`,PS);g.olvida();pon(7,sondas,gl.TEXTURE_2D_ARRAY);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,k,PS,PS/2,1,gl.RGBA,gl.UNSIGNED_BYTE,m);m.close()}}));
  g.olvida();pon(7,sondas,gl.TEXTURE_2D_ARRAY);gl.generateMipmap(gl.TEXTURE_2D_ARRAY)}g.olvida();pon(7,sondas,gl.TEXTURE_2D_ARRAY);for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D_ARRAY,a,b);g.olvida();marca('sondas')})();
const s_=movil?'_m':'',cl=gl.CLAMP_TO_EDGE,LMP=Promise.all([tex(`L0${s_}.jpg`,{rep:cl,an:4,cbc:true}),tex(`L1${s_}.jpg`,{rep:cl,an:4,cbc:true}),tex('L2.jpg',{rep:cl,an:4,cbc:true}),tex('cielo.jpg',{an:1,mip:false}),lut('lut_int.png'),lut('lut_ext.png')]);
const DA=await datos,{J}=DA,G=J;marca('geometria');
const[L0,L1,L2,cielo,luI,luE]=await LMP,tablaI=TB['lut_int.png'],tablaE=TB['lut_ext.png'];marca('mapas de luz');
const dat=(a,nx,ny)=>g.textura(d=>gl.texImage2D(d,0,gl.RGBA8,nx,ny,0,gl.RGBA,gl.UNSIGNED_BYTE,a),{rep:cl,min:gl.NEAREST,mag:gl.NEAREST}),zona=dat(DA.X.zona,G.zona.nx,G.zona.ny),zona2=dat(DA.X.zona2,G.zona.nx,G.zona.ny);
const blanco=dat(new Uint8Array([255,255,255,255]),1,1),S=G.sdf,sdfs=[DA.X.sdf,DA.X.sdf1];

// ---------- texturas, cada una una sola vez
const TX={},pedir=[];
for(const l of G.lotes){const m=G.mats[l.m];for(const[k,s,q]of[['T',true,movil?512:0],['N',false,movil?256:0]])if(m[k]&&!TX[m[k]]){TX[m[k]]=1;pedir.push([m[k],{srgb:s,lado:q&&/^palmeta/.test(m[k])?(s?1600:1050):q,rep:m.espejo?gl.MIRRORED_REPEAT:gl.REPEAT}])}}
{let i=0;await Promise.all([0,1,2,3,4,5].map(async()=>{while(i<pedir.length){const[n,o]=pedir[i++];TX[n]=await tex(n,o)}}))}await SO;CP?.fin();marca('texturas');

// ---------- geometría: dos grupos de memoria (con mapa de luz / con luz por vértice)
const VAO=J.cl.map((c,q)=>{
  const D=DA.V[q],kz=q?4:2,B=[[D.X,c.nv*8,4,gl.UNSIGNED_SHORT],[D.N,c.nv*4,4,gl.BYTE],[D.U,c.nv*4,2,gl.UNSIGNED_SHORT],[D.Z,c.nv*4,kz,q?gl.UNSIGNED_BYTE:gl.UNSIGNED_SHORT]],r={B:[],va:gl.createVertexArray(),vz:gl.createVertexArray(),ib:gl.createBuffer()};
  gl.bindVertexArray(null);for(const[a,n]of B){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,n,gl.STATIC_DRAW);gl.bufferSubData(gl.ARRAY_BUFFER,0,a);r.B.push(b)}
  gl.bindVertexArray(r.va);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,r.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,c.ni*4,gl.STATIC_DRAW);gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER,0,DA.I[q]);
  B.forEach(([,,k,t],i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,r.B[i]);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,k,t,true,0,0)});
  gl.bindVertexArray(r.vz);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,r.ib);gl.bindBuffer(gl.ARRAY_BUFFER,r.B[0]);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.UNSIGNED_SHORT,true,0,0);gl.bindVertexArray(null);return r});
const pz=new Piezas(J,DA),MT={};DA.V=DA.I=null;
for(const l of pz.lotes){const m=G.mats[l.m],rot=m.rot||0,vi=m.k==='visillo';l.mat=m;l.tipo=m.k==='emis'?'emis':m.k==='espejo'?'espejo':vi&&m.a<1?'visi':m.alfa&&m.T?'alfa':'std';l.maciza=l.tipo!=='visi'&&l.tipo!=='alfa';l.doble=l.tipo==='alfa'||vi||l.cl===1||l.tipo==='espejo';l.fondo=/^(entorno|asfalto)$/.test(m.n);
  l.k=new Float32Array([Math.cos(rot),Math.sin(rot),...(m.esc||[1,1]),...(l.tipo==='emis'?m.e.map(x=>Math.min(x,22)):m.col||[1,1,1]),m.nf||0,...(m.mul||[1,1,1]),vi?.9:Math.max(.03,m.r??.6),m.sat??1,m.val??1,m.gam??1,m.m||0,m.c||0,m.sh||0,vi?m.a:1,0,...l.u,...J.cajas[l.b]]);
  l.tD=TX[m.T]||blanco;l.tN=TX[m.N]||blanco;l.tL=l.c==='L0'?L0:l.c==='L1'?L1:L2;l.k0=l.k.slice();l.tD0=l.tD;l.tN0=l.tN;(MT[m.n]??=[]).push(l);}
// q: 1 maqueta, 0 recorrido (se crea después, cuando la maqueta ya se ve)
function creaP(q){for(const l of pz.lotes){const m=l.mat;l['P'+q]=l.tipo==='emis'?programa('E'+q,S_.VS,S_.FE,q?'#define MAQ\n':''):l.tipo==='espejo'?programa('M'+q,S_.VS,S_.FM(psf),q?'#define MAQ\n':''):(c=>programa(c.join(),S_.VS,FSX,def(c)))(clave(l,m,q))}}creaP(1);
const orden=pz.lotes.map((l,i)=>i);{const P=Object.values(PR),v=i=>{const l=pz.lotes[i];return P.indexOf(l.P1)*1e6+l.m*100+i/1e3};orden.sort((a,b)=>v(a)-v(b))}
// cambio de terminación: parte siempre del original
function cambiaMaterial(nombres,x){for(const n of nombres)for(const l of MT[n]||[]){l.k.set(l.k0);l.tD=l.tD0;l.tN=l.tN0;if(!x||l.tipo==='emis')continue;const k=l.k;if(x.de){const d=MT[x.de].find(q=>q.mat.T);l.tD=d.tD0;l.tN=d.tN0;k.set(d.k0.subarray(0,4),0);k[7]=d.k0[7];k.set(d.k0.subarray(8,15),8)}if(x.mul)k.set(x.mul,8);if(x.sat!=null)k[12]=x.sat;if(x.nf!=null)k[7]=x.nf;if(x.liso){l.tD=blanco;k.set(x.liso,8);k[12]=k[13]=k[14]=1}}cambio()}
// ---------- lo que no viene en piezas: pasto, vidrios, árboles, base y paneles solares
const malla=(A,I)=>{const va=gl.createVertexArray();gl.bindVertexArray(va);A.forEach((e,i)=>{if(!e)return;const[d,k,t=gl.FLOAT,nr=false]=e;const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,k,t,nr,0,0)});const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);gl.bindVertexArray(null);return{va,ib,n:I.length}};
const PAS=(()=>{ // cada hoja: 5 vértices con centro, lado y altura; ordenadas al azar dentro de su celda
  const p=G.pasto,h=DA.X.ph,M=DA.X.pM,lz=DA.X.plz,C=J.cajas[0],cel=p.claves.map(()=>[]);let k0=0,nb=0;
  for(let v=0;v<p.cu.length;v++)for(let i=0;i<p.cu[v];i++,k0++){const c=cel[p.claves.indexOf(Math.floor(M[k0*12+3]/p.L)+','+Math.floor(M[k0*12+7]/p.L))];for(let b=p.ini[v];b<p.ini[v+1];b++){c.push(k0,b);nb++}}
  const A=new Uint16Array(nb*20),N=new Int8Array(nb*20),U=new Uint8Array(nb*20),I=new Uint32Array(nb*9),R=[];let j=0,sem=7;const az=()=>(sem=(sem*16807)%2147483647)/2147483647;
  for(const c of cel){const n=c.length/2,ini=j;for(let i=n-1;i>0;i--){const q=az()*(i+1)|0;for(const e of[0,1]){const t=c[i*2+e];c[i*2+e]=c[q*2+e];c[q*2+e]=t}}
    for(let i=0;i<n;i++,j++){const e=c[i*2]*12,b=c[i*2+1],B=h.subarray(b*9,b*9+9),an=b*2.4,sx=M[e]*Math.cos(an)+M[e+1]*Math.sin(an),sy=M[e+4]*Math.cos(an)+M[e+5]*Math.sin(an),l=c[i*2]*4,q=Math.sin(M[e+3]*12.9+M[e+7]*78.2)*437,v=(q-Math.floor(q))*255;
      for(let w=0;w<5;w++){const a=w<2?0:w<4?3:6,x=B[a],y=B[a+1],z=B[a+2],o=(j*5+w)*4,s=w===4?0:w%2?1:-1;[M[e]*x+M[e+1]*y+M[e+2]*z+M[e+3],M[e+4]*x+M[e+5]*y+M[e+6]*z+M[e+7],M[e+8]*x+M[e+9]*y+M[e+10]*z+M[e+11]].forEach((r,f)=>A[o+f]=Math.round((r-C[f])/C[3]*65535));N[o]=s*sx/1.6*127;N[o+1]=s*sy/1.6*127;N[o+3]=(w<2?0:w<4?.55:1)*127;U[o]=lz[l];U[o+1]=lz[l+1];U[o+2]=lz[l+2];U[o+3]=v}
      I.set([0,1,2,1,3,2,2,3,4].map(w=>j*5+w),j*9)}R.push([ini,n])}
  const m=malla([[A,4,gl.UNSIGNED_SHORT,true],[N,4,gl.BYTE,true],null,[U,4,gl.UNSIGNED_BYTE,true]],I);return{...m,R,caja:p.caja,WP:p.WP,st:new Int32Array(R.length),ct:new Int32Array(R.length),hojas:nb};
})();
const VID=(()=>{const A=[],N=[],I=[];G.vidrios.forEach((v,i)=>{const{a,b,z}=v,n=[b[1]-a[1],a[0]-b[0]],q=Math.hypot(...n),w=(v.g||0)/65535;A.push(a[0],a[1],z[0],w,b[0],b[1],z[0],w,b[0],b[1],z[1],w,a[0],a[1],z[1],w);for(let k=0;k<4;k++)N.push(n[0]/q,n[1]/q,0,0);I.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)});
  return{...malla([[new Float32Array(A),4],[new Float32Array(N),4]],new Uint16Array(I)),c:G.vidrios.map(v=>[(v.a[0]+v.b[0])/2,(v.a[1]+v.b[1])/2,(v.z[0]+v.z[1])/2]),o:G.vidrios.map((_,i)=>i),I:new Uint16Array(I.length),clave:'',k:new Float32Array(28).fill(0).map((_,i)=>i===27?1:0)}})();
const ARB=(()=>{const A=[],U=[],I=[];G.arboles.forEach(([x,y,z,w],i)=>{const d=Math.hypot(x-11,y+6),s=[(y+6)/d*w/2,-(x-11)/d*w/2];A.push(x-s[0],y-s[1],z-w/2,1,x+s[0],y+s[1],z-w/2,1,x+s[0],y+s[1],z+w/2,1,x-s[0],y-s[1],z+w/2,1);U.push(0,0,1,0,1,1,0,1);I.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)});return malla([[new Float32Array(A),4],null,[new Float32Array(U),2]],new Uint16Array(I))})();
const HIL=(()=>{const A=[],N=[],I=[];(G.hilos||[]).forEach(([x,y,a,b,r,c,d],i)=>{for(const[z,q]of[[a,c],[b,d]])for(const s of[-1,1]){A.push(x,y,z,s);N.push(...q,r)}I.push(...[0,1,3,0,3,2].map(k=>i*4+k))});return malla([[new Float32Array(A),4],[new Float32Array(N),4]],new Uint16Array(I))})(),pW=[];
const TA=await Promise.all(G.arboles.map((_,i)=>tex(`a${i}.webp`,{rep:cl})));
const CAJ=(()=>{const A=[],N=[],U=[],I=[];const caja=(c,s,rx=0)=>{const co=Math.cos(rx),si=Math.sin(rx),gi=([x,y,z])=>[x,y*co-z*si,y*si+z*co];for(const e of[0,1,2])for(const g of[-1,1]){const j=A.length/4,n=[0,0,0];n[e]=g;const u=(e+1)%3,v=(e+2)%3;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const p=[0,0,0];p[e]=g*s[e]/2;p[u]=a*s[u]/2;p[v]=b*s[v]/2;const q=gi(p),m=gi(n);A.push(q[0]+c[0],q[1]+c[1],q[2]+c[2],1);N.push(...m,0);U.push((e===2?p[0]/s[0]:p[u]/s[u])+.5,(e===2?p[1]/s[1]:p[v]/s[v])+.5)}const f=g>0?[0,1,2,0,2,3]:[0,2,1,0,3,2];I.push(...f.map(q=>q+j))}};
  caja([11.95,-5.98,-.65],[24.75,12.8,.62]);for(let i=0;i<5;i++)for(let j=0;j<2;j++)caja([6.6+i*1.16,-3.2-j*2.3,6.42],[1.06,1.76,.05],.2);return malla([[new Float32Array(A),4],[new Float32Array(N),4],[new Float32Array(U),2]],new Uint16Array(I))})();
const pZ=[],pV=[],pH=[],pP=programa('P',S_.VP,S_.FP),pU=programa('U',S_.VC,S_.FU),pB=programa('B',S_.VB,S_.FB),pL=programa('L',S_.VB,S_.FL,'#define MAQ\n'),pT=programa('T',S_.VT,S_.FT),pQ=programa('Q',S_.VZ,S_.FQ),pJ=programa('J',S_.VJ,S_.FJ);
const creaV=q=>{pZ[q]=[0,1].map(c=>programa(`Z${q}${c}`,S_.VZ,S_.FZ,(q?'#define MAQ\n':'')+(c?'':'#define MAPA\n')));pH[q]=[0,1].map(c=>programa(`H${q}${c}`,S_.VS,S_.FH,(q?'#define MAQ\n':'')+(c?'':'#define MAPA\n')));pV[q]=programa('V'+q,S_.VS,S_.FV(psf),q?'#define MAQ\n':'');pW[q]=programa('W'+q,S_.VW,S_.FW,q?'#define MAQ\n':'')};creaV(1);let pC,pA;
const creaRecorrido=()=>{if(pC)return;creaP(0);creaV(0);pC=programa('C',S_.VC,S_.FC);pA=programa('A',S_.VA,S_.FA)};
// tapas azules de los muros a la altura de cada corte
let CO=null;const pK=programa('K',S_.VK,S_.FK),traeCortes=async()=>{const i=await bmp('cortes.webp',0);CO=g.textura(d=>gl.texImage2D(d,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,i),{rep:gl.CLAMP_TO_EDGE,an:8,mip:true,min:gl.LINEAR_MIPMAP_LINEAR});i.close()},cortes=traeCortes().catch(()=>{});
const im=new Imagen(g),cron=new Cron(g);im.suelta=movil;marca('listo para compilar');

// ---------- valores que cambian (hora del día, corte, modo)
const U={amE:[1,1,1],amI:[1,1,1],ciB:[1,1,1],ciK:0,corte:99,maq:0,filo:0,poche:[.0045,.0085,.036],c0:[1,1,1],c1:[1,1,1],solar:false,corte2:99,onda:99,hoja:0,tinta:0,hojaz:0,dcorte:0};
{const b=gl.createBuffer();gl.bindBuffer(gl.UNIFORM_BUFFER,b);gl.bufferData(gl.UNIFORM_BUFFER,S_.cajasSondas(),gl.STATIC_DRAW);gl.bindBufferBase(gl.UNIFORM_BUFFER,2,b)}
const uC=gl.createBuffer(),uG=gl.createBuffer(),dC=new Float32Array(48),giros=[...Array(10)].map(ident),dG=new Float32Array(160);
gl.bindBuffer(gl.UNIFORM_BUFFER,uC);gl.bufferData(gl.UNIFORM_BUFFER,192,gl.DYNAMIC_DRAW);gl.bindBuffer(gl.UNIFORM_BUFFER,uG);gl.bufferData(gl.UNIFORM_BUFFER,640,gl.DYNAMIC_DRAW);gl.bindBufferBase(gl.UNIFORM_BUFFER,0,uC);gl.bindBufferBase(gl.UNIFORM_BUFFER,1,uG);
const subeGiros=()=>{giros.forEach((m,i)=>dG.set(m,i*16));gl.bindBuffer(gl.UNIFORM_BUFFER,uG);gl.bufferSubData(gl.UNIFORM_BUFFER,0,dG)};subeGiros();
// el plano 2D dentro del 3D: la tinta de cada piso y la luz que da en pantalla el mismo papel de la página
const PLANO={t:[null,null],x:[-1.75,-1.75,27.25,14.45],n:0,ra:null,e:-1,papel:[246,248,251],tinta:[24,42,102]},ponPlano=(n,c)=>{if(PLANO.t[n])gl.deleteTexture(PLANO.t[n].t||PLANO.t[n]);PLANO.t[n]=g.textura(d=>gl.texImage2D(d,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,c),{rep:gl.CLAMP_TO_EDGE,an:8,mip:true,min:gl.LINEAR_MIPMAP_LINEAR});cambio()};
const enTabla=(q,c)=>{const N=48,o=[0,0,0],i=c.map(v=>Math.min(N-2,Math.floor(v*(N-1)))),f=c.map((v,k)=>v*(N-1)-i[k]);for(let e=0;e<8;e++){const a=e&1,b=e>>1&1,d=e>>2,w=(a?f[0]:1-f[0])*(b?f[1]:1-f[1])*(d?f[2]:1-f[2]),j=((i[2]+d)*N*N+(i[1]+b)*N+i[0]+a)*4;for(let k=0;k<3;k++)o[k]+=q[j+k]*w}return o};
function rampa17(e){if(PLANO.e===e)return PLANO.ra;PLANO.e=e;const R=PLANO.ra=new Float32Array(51);let c=[.7,.7,.7];for(let i=0;i<17;i++){const m=PLANO.papel.map((v,k)=>v+(PLANO.tinta[k]-v)*i/16);for(let j=0;j<160;j++){const a=enTabla(tablaE,c),b=e<1?enTabla(tablaI,c):a;c=c.map((v,k)=>Math.max(0,Math.min(1,v+(m[k]-(b[k]+(a[k]-b[k])*e))/255*.3)))}c.forEach((v,k)=>R[i*3+k]=v*17-11)}return R}
const D9=new Float32Array(9),info={tri:0,tramos:0};
/* una vista: c cámara armada, f destino, w,h tamaño, set conjunto visible, px metros por pixel a 1 m, pas celdas de pasto visibles */
function escena(c,f,w,h,set,px,o={}){
  const q=U.maq?1:0,amb=U.amE.some(v=>v!==1)||U.amI.some(v=>v!==1)?1:0,ojo=c.pos;
  dC.set(c.VPr);dC.set([...ojo,o.sesgo||0,...U.amE,U.corte,...U.amI,U.filo,...U.poche,amb,...U.ciB,U.ciK,w,h,1/w,1/h,U.corte2,q?U.onda:99,U.hoja,U.tinta,U.hojaz,U.dcorte,0,0],16);gl.bindBuffer(gl.UNIFORM_BUFFER,uC);gl.bufferSubData(gl.UNIFORM_BUFFER,0,dC);
  pz.elige(c.VP,ojo,px,set,U.corte,U.corte2,l=>q&&l.fondo||o.espejo&&l.tipo==='espejo',o.tol||.8);const nr=pz.profundidad(l=>l.maciza);info.tri=pz.tri;info.tramos=nr;const{st,ct}=pz;
  gl.bindFramebuffer(gl.FRAMEBUFFER,f.f);gl.viewport(0,0,w,h);const r=o.rec||[0,0,w,h];gl.scissor(...r);gl.colorMask(true,true,true,true);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.clearColor(0,0,0,1);gl.clearDepth(1);
  // las gráficas de celular pintan por cuadritos: si se borra entero no traen lo anterior desde la memoria
  if(movil)gl.disable(gl.SCISSOR_TEST);else gl.enable(gl.SCISSOR_TEST);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.SCISSOR_TEST);
  fase("pre");
  // 1. profundidad de todo lo macizo: después cada pixel se pinta una sola vez
  gl.colorMask(false,false,false,false);
  if(!o.espejo&&im.tapado){const t=im.tapado,m=7,X0=(t[0]+m)/im.W*2-1,Y0=(t[1]+m)/im.H*2-1,X1=(t[2]-m)/im.W*2-1,Y1=(t[3]-m)/im.H*2-1;if(X1>X0&&Y1>Y0){const u=usa(pT);gl.uniform4f(u.r,X0,Y0,X1,Y1);gl.depthFunc(gl.ALWAYS);gl.disable(gl.CULL_FACE);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}}
  gl.depthFunc(gl.LEQUAL);const cara=d=>d?gl.disable(gl.CULL_FACE):gl.enable(gl.CULL_FACE);gl.frontFace(gl.CCW);gl.cullFace(gl.BACK);
  // mientras el corte se mueve, el relleno azul de los muros son sus caras de atrás: van un pelo más lejos para que nunca tapen a una cara de adelante
  const tapaN=q&&CO?Math.abs(U.corte-2.42)<.003?0:Math.abs(U.corte-5.15)<.003?1:-1:-1,relleno=q&&U.corte<=6&&tapaN<0,grupo=(G_,p,i=G_.ini,n=G_.n)=>{const u=usa(p);kz.set(J.cajas[G_.b],24);gl.uniform4fv(u.k,kz);gl.bindVertexArray(VAO[G_.cl].vz);g.tramos(ct,st,i,n)},atras=p=>{gl.enable(gl.CULL_FACE);gl.cullFace(gl.FRONT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,16);for(const G_ of pz.grupos)if(G_.n2&&!G_.cl)grupo(G_,p,G_.i2,G_.n2);gl.disable(gl.POLYGON_OFFSET_FILL);gl.cullFace(gl.BACK)};
  for(const G_ of pz.grupos)if(G_.n){cara(G_.cl);grupo(G_,pZ[q][G_.cl])}if(relleno){pz.cruzadas(l=>l.maciza);atras(pZ[q][0])}
  gl.colorMask(true,true,true,true);
  const lote=l=>{const u=usa(q?l.P1:l.P0);gl.uniform4fv(u.k,l.k);if(u.tD){pon(0,l.tD);g.ponM(0,g.muestra(rs(l),aT))}if(u.tN){pon(1,l.tN);g.ponM(1,g.muestra(rs(l),aT))}if(u.tL)pon(2,l.tL);if(u.hay)gl.uniform4f(u.hay,o.hay?1:0,1/im.mw,1/im.mh,0);if(u.tR)pon(6,im.RE?im.RE.t[0]:blanco);gl.bindVertexArray(VAO[l.cl].va);g.tramos(ct,st,l.ini,l.n)};
  const comunes=()=>{pon(3,sondas,gl.TEXTURE_2D_ARRAY);pon(4,zona);pon(5,zona2)};comunes();
  fase("hojas");
  const aT=Math.min(MAXA,o.fino?8:3),aL=o.fino?4:1,rs=l=>l.mat.espejo?gl.MIRRORED_REPEAT:gl.REPEAT,quita=()=>{for(const i of[0,1,2])g.ponM(i,null)};g.ponM(2,g.muestra(gl.CLAMP_TO_EDGE,aL));
  // 2. hojas, pasto y árboles de fondo tapan lo que tienen detrás
  gl.disable(gl.CULL_FACE);gl.colorMask(false,false,false,false);for(const i of orden){const l=pz.lotes[i];if(!l.n||l.tipo!=='alfa')continue;const u=usa(pH[q][l.cl]);gl.uniform4fv(u.k,l.k);pon(0,l.tD);g.ponM(0,g.muestra(rs(l),1));gl.bindVertexArray(VAO[l.cl].va);g.tramos(ct,st,l.ini,l.n)}gl.colorMask(true,true,true,true);
  fase("pasto");  if(U.corte>.2&&o.pasto!==0)pasto(c,px,set,q);
  if(tapaN>=0){const u=usa(pK);gl.uniform1f(u.n,tapaN);pon(0,CO);g.ponM(0,null);gl.disable(gl.CULL_FACE);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  if(q){const u=usa(pB);gl.enable(gl.CULL_FACE);gl.bindVertexArray(CAJ.va);gl.drawElements(gl.TRIANGLES,36,gl.UNSIGNED_SHORT,0);if(U.solar){usa(pL);comunes();gl.drawElements(gl.TRIANGLES,CAJ.n-36,gl.UNSIGNED_SHORT,72)}}
  else{g.ponM(0,null);usa(pA);gl.disable(gl.CULL_FACE);gl.bindVertexArray(ARB.va);TA.forEach((t,i)=>{pon(0,t);gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,i*12)})}
  fase("mat");
  // 3. materiales, solo donde quedó la superficie visible
  gl.depthMask(false);gl.depthFunc(gl.EQUAL);if(relleno)atras(pQ);for(const i of orden){const l=pz.lotes[i];if(!l.n||l.tipo==='visi')continue;cara(l.doble);lote(l)}
  fase("fondo");
  quita();
  // 4. fondo
  gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);{const u=usa(q?pU:pC),[a,b,e,d]=c.k,{ex,ey,ez}=c;for(let i=0;i<3;i++){D9[i]=ex[i]/a;D9[3+i]=ey[i]/b;D9[6+i]=ex[i]*e/a+ey[i]*d/b-ez[i]}gl.uniformMatrix3fv(u.D,false,D9);if(q){gl.uniform3fv(u.c0,U.c0);gl.uniform3fv(u.c1,U.c1)}else pon(0,cielo);g.llena()}
  if(q&&(U.hoja>0||U.tinta>0)&&PLANO.t[PLANO.n]){const u=usa(pJ);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.depthMask(U.hoja>.6);gl.uniform4fv(u.hj,PLANO.x);gl.uniform3fv(u.ra,rampa17(ext));pon(0,PLANO.t[PLANO.n]);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.depthMask(false)}
  fase("vidrio");
  // 5. cables, cortinas y vidrios
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);if(HIL.n){const u=usa(pW[q]);gl.uniform1f(u.n1,px*cv.height/h);gl.bindVertexArray(HIL.va);gl.drawElements(gl.TRIANGLES,HIL.n,gl.UNSIGNED_SHORT,0)}for(const i of orden){const l=pz.lotes[i];if(l.n&&l.tipo==='visi')lote(l)}
  quita();  gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);{const u=usa(pV[q]);comunes();const v=VID,d=i=>{const p=v.c[i];return(p[0]-ojo[0])**2+(p[1]-ojo[1])**2+(p[2]-ojo[2])**2};v.o.sort((a,b)=>d(b)-d(a));const k=v.o.join();gl.bindVertexArray(v.va);if(k!==v.clave){v.clave=k;v.o.forEach((i,j)=>{for(let e=0;e<6;e++)v.I[j*6+e]=i*4+[0,1,2,0,2,3][e]});gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER,0,v.I)}gl.uniform4fv(u.k,v.k);gl.drawElements(gl.TRIANGLES,v.n,gl.UNSIGNED_SHORT,0)}
  gl.disable(gl.BLEND);gl.disable(gl.SCISSOR_TEST);gl.depthMask(true);gl.bindVertexArray(null);if(movil&&(o.fino||o.espejo))gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.DEPTH_ATTACHMENT]);
}
const fase=n=>casa.fase&&casa.fase(n);
const kz=new Float32Array(28),kp=new Float32Array(28);kp.set(J.cajas[0],24);kp[0]=.0052*1.6;const pp=new Float32Array(24);
function pasto(c,px,set,q){
  const P=PAS,M=planos(c.VP,pp),[ox,oy,oz]=c.pos,vis=DA.X.pvis;let n=0;for(let i=0;i<P.R.length;i++){if(!q&&set>=0&&vis&&!(vis[set*P.WP+(i>>5)]>>>(i&31)&1))continue;const b=P.caja[i];let f=false;for(let k=0;k<24;k+=4)if(M[k]*(M[k]>0?b[3]:b[0])+M[k+1]*(M[k+1]>0?b[4]:b[1])+M[k+2]*(M[k+2]>0?b[5]:b[2])+M[k+3]<0){f=true;break}if(f)continue;
    const dx=Math.max(b[0]-ox,0,ox-b[3]),dy=Math.max(b[1]-oy,0,oy-b[4]),dz=Math.max(b[2]-oz,0,oz-b[5]),d=Math.hypot(dx,dy,dz),g_=Math.max(1,d*px*1.5/.0104);P.st[n]=P.R[i][0]*36;P.ct[n]=Math.ceil(P.R[i][1]/g_)*9;info.tri+=P.ct[n++]/3}
  if(!n)return;const u=usa(pP);kp[1]=px*1.5/2*1.6;gl.uniform4fv(u.k,kp);gl.disable(gl.CULL_FACE);gl.bindVertexArray(P.va);g.tramos(P.ct,P.st,0,n);
}
// ---------- tamaño de la imagen: el lienzo siempre a la resolución real de la pantalla
let an=0,al=0,dMax=movil?2:1.5,tAj=0;
function ajusta(){
  an=innerWidth;al=innerHeight;const w=Math.max(1,an),h=Math.max(1,al),d=Math.min(devicePixelRatio||1,dMax,Math.sqrt((movil?1.9e6:3.3e6)/(w*h)));cv.width=Math.ceil(w*d-.02);cv.height=Math.ceil(h*d-.02);cv.style.width=`calc(100% + ${(cv.width/d-w).toFixed(3)}px)`;cv.style.height=`calc(100% + ${(cv.height/d-h).toFixed(3)}px)`; // si el alto no calza en pixeles enteros, sobra una fracción en vez de quedar una franja
  im.ajusta(cv.width,cv.height);cam.asp=an/al;tapa();cambio();
}
// el panel tapa parte de la imagen: ahí no se dibuja nada
let rTapa=null;function tapa(r=rTapa){const a=im.tapado+'';rTapa=r;im.tapado=r&&innerWidth===an&&innerHeight===al?hueco(r):null;if(im.tapado+''!==a)cambio()}
const hueco=r=>{const kx=cv.width/an,ky=cv.height/al,e=r.radio||20,[x0,y0,x1,y1]=[r.x+4,r.y+4,r.x+r.w-4,r.y+r.h-4],q=e*.3;return[Math.max(0,(x0+q)*kx),Math.max(0,(al-y1+q)*ky),Math.min(cv.width,(x1-q)*kx),Math.min(cv.height,(al-y0-q)*ky)]};
// al cambiar de tamaño se espera a que termine: rehacer las imágenes en cada paso trabaría la página. Con el teclado del celular abierto no hace falta
const pideAj=()=>{clearTimeout(tAj);tAj=setTimeout(()=>{tAj=0;if(document.hidden||tactil&&$('nota')?.open)pideAj();else ajusta()},180)};addEventListener('resize',pideAj);

// ---------- espejos: solo el que se tiene al frente
const ESP=[{x:13.086,y:-2.9,z:1.55,e:'x',r:.4},{x:11.56,y:-5.492,z:1.55,e:'y',r:.75},{x:16.9,y:-5.492,z:1.45,e:'y',r:.4},{x:11.798,y:-3.15,z:4.57,e:'x',r:.4},{x:13.11,y:-8.54,z:4.57,e:'x',s:-1,r:.6}],c2=new Camara();
function espejo(px,jx,jy){
  const p=cam.pos;let m=-1,md=5;ESP.forEach((e,i)=>{const s=e.e==='x'?(p[0]-e.x)*(e.s||1):e.y-p[1],d=Math.hypot(p[0]-e.x,p[1]-e.y,p[2]-e.z);if(s>.02&&d<md){const v=[e.x-p[0],e.y-p[1],e.z-p[2]],z=-(v[0]*cam.ez[0]+v[1]*cam.ez[1]+v[2]*cam.ez[2]),q=e.r*1.5;if(z<-q)return;const k=cam.k,x=v[0]*cam.ex[0]+v[1]*cam.ex[1],y=v[0]*cam.ey[0]+v[1]*cam.ey[1]+v[2]*cam.ey[2];if(Math.abs(x*k[0]-k[2]*z)>z+q*(1+k[0])||Math.abs(y*k[1]-k[3]*z)>z+q*(1+k[1]))return;m=i;md=d}});
  if(m<0)return false;const e=ESP[m],ex=e.e==='x',re=v=>ex?[-v[0],v[1],v[2]]:[v[0],-v[1],v[2]];
  c2.pos=ex?[2*e.x-p[0],p[1],p[2]]:[p[0],2*e.y-p[1],p[2]];c2.ex=re(cam.ex).map(v=>-v);c2.ey=re(cam.ey);c2.ez=re(cam.ez);c2.fov=cam.fov;c2.asp=cam.asp;c2.near=cam.near;c2.far=cam.far;c2.vis=cam.vis?{...cam.vis,x:-cam.vis.x}:null;
  c2.arma(-jx,jy);
  // el plano cercano pasa a ser el del espejo (Lengyel)
  const n=ex?[e.s||1,0,0]:[0,-1,0],d=-(n[0]*(e.x-c2.pos[0])+n[1]*(e.y-c2.pos[1])),A=[c2.ex,c2.ey,c2.ez].map(a=>a[0]*n[0]+a[1]*n[1]+a[2]*n[2]),P=c2.P,cp=[...A,d+.01],q=[(Math.sign(cp[0])+P[8])/P[0],(Math.sign(cp[1])+P[9])/P[5],-1,(1+P[10])/P[14]],s=2/(cp[0]*q[0]+cp[1]*q[1]+cp[2]*q[2]+cp[3]*q[3]);
  P[2]=cp[0]*s;P[6]=cp[1]*s;P[10]=cp[2]*s+1;P[14]=cp[3]*s;c2.monta();
  // solo la parte de la pantalla donde está el espejo
  let x0=1,y0=1,x1=0,y1=0,mal=false;for(const a of[-1,1])for(const b of[-1,1]){const v=cam.cae(ex?[e.x,e.y+a*e.r*1.15,e.z+b*e.r*1.45]:[e.x+a*e.r*1.15,e.y,e.z+b*e.r*1.45]);if(v[2]<.02)mal=true;x0=Math.min(x0,v[0]*.5+.5);x1=Math.max(x1,v[0]*.5+.5);y0=Math.min(y0,v[1]*.5+.5);y1=Math.max(y1,v[1]*.5+.5)}
  const w=im.w,h=im.h;let rec=[0,0,w,h];if(!mal){const X0=Math.max(0,Math.floor((1-x1)*w)-3),X1=Math.min(w,Math.ceil((1-x0)*w)+3),Y0=Math.max(0,Math.floor(y0*h)-3),Y1=Math.min(h,Math.ceil(y1*h)+3);if(X1<=X0||Y1<=Y0)return false;rec=[X0,Y0,X1-X0,Y1-Y0]}
  escena(c2,im.espejo(),w,h,J.pvs.esp[m],px,{espejo:true,rec,sesgo:sesgo(),pasto:0});return true;
}

// ---------- un cuadro: dibuja solo si algo cambió o falta afinar la imagen quieta
const uV=new Float32Array(16),uO=[1e9,0,0],reg={meta:9.5,min:movil?.5:.5,max:1,fijo:false,h:[],sube:0};let fresco=20,acum=0,ext=1,neg=0,negU=-1,puertaMov=false,uc=0,uc2=0,muestra=0,dibujados=0,conj=-1;
const sesgo=()=>Math.log2(im.s)-.35;
function cambio(n=16){fresco=Math.max(fresco,n);acum=0}
function dibuja(){
  if(roto)return false;cam.arma();let igual=true;for(let i=0;i<16;i++)if(Math.abs(cam.VPr[i]-uV[i])>1e-7){igual=false;break}for(let i=0;i<3;i++)if(Math.abs(cam.pos[i]-uO[i])>1e-6)igual=false;
  const quieta=igual&&!fresco&&!puertaMov;if(quieta&&acum>=im.pesoQuieto&&neg===negU&&!casa.siempre)return false;
  const t0_=performance.now();regula();if(!casa.sinCron)cron.abre();im.toma(quieta);const px=2*Math.tan(cam.fov*Math.PI/360)/cv.height,jx=2*im.jx/im.w,jy=2*im.jy/im.h;
  let M=null;if(!quieta){const k=cam.k,{ex,ey,ez}=cam,C=[0,1,2].map(c=>[ex[c]*2/k[0],ey[c]*2/k[1],ex[c]*(k[2]-1)/k[0]+ey[c]*(k[3]-1)/k[1]-ez[c]]),dl=cam.pos.map((v,i)=>v-uO[i]),MR=[],MT=[];for(let j=0;j<3;j++)for(const r of[0,1,3])MR.push(uV[r]*C[0][j]+uV[4+r]*C[1][j]+uV[8+r]*C[2][j]);for(const r of[0,1,3])MT.push(uV[r]*dl[0]+uV[4+r]*dl[1]+uV[8+r]*dl[2]);const dc=U.maq&&uc<90&&U.corte<90?U.corte-uc:0,d2=U.maq&&uc2<90&&U.corte2<90?U.corte2-uc2:0;U.dcorte=Math.max(Math.abs(dc),Math.abs(d2));M={MR,MT,MC:[0,1,3].map(r=>-dc*uV[8+r])}}else U.dcorte=0;uc=U.corte;uc2=U.corte2;
  uV.set(cam.VPr);uO[0]=cam.pos[0];uO[1]=cam.pos[1];uO[2]=cam.pos[2];
  const hay=U.maq?false:espejo(px,jx,jy);cam.arma(jx,jy);escena(cam,im.A,im.w,im.h,conj,px,{hay,fino:quieta,sesgo:sesgo(),tol:casa.tol||(movil&&!quieta?.8/im.s:.8)});cam.arma();
  im.revela({near:cam.near,far:cam.far,ext,neg,M,li:luI,le:luE,brillo:U.maq?1-U.hoja:1,fase:casa.fase,sube:U.dcorte>0});cron.cierra(im.s);casa.trasDibujo?.();casa.cpu=casa.cpu*.9+(performance.now()-t0_)*.1||0;negU=neg;if(quieta)acum+=im.s*im.s*Math.PI/im.nit;else acum=0;if(fresco)fresco--;dibujados++;return true;
}
// si la tarjeta va justa baja la resolución interna de a poco; si le sobra, la sube. Recuerda un rato dónde no alcanzó, para no ir y venir
let techo=1,cuando=-1e9,sinDato=0,ahogo=0;
const bajaS=k=>{techo=im.s;cuando=performance.now();im.s=Math.max(reg.min,im.s*k);malos=0;reg.sube=0;reg.h.length=0},subeS=n=>{const t=performance.now()-cuando<2e4?Math.max(reg.min,techo*.95):reg.max;if(im.s<t&&++reg.sube>n){im.s=Math.min(t,im.s*1.05);reg.sube=0;reg.h.length=0}};
function regula(){
  // solo valen las medidas hechas con la resolución de ahora; si el cronómetro de la tarjeta no contesta, se sigue por el ritmo de los cuadros
  for(const[t,d]of cron.lee()){if(!(t>0))continue;sinDato=0;if(Math.abs(d-im.s)>.001)continue;reg.ms=t;reg.h.push(t);if(reg.h.length>5)reg.h.shift()}if(cron.hay&&!casa.sinCron&&++sinDato>240)cron.hay=false;
  if(reg.fijo)return;const T=Math.max(ritmo*1000,14),meta=T*.58,tope=T*.82;
  // ya en el mínimo y sigue ahogado: baja también la resolución de pantalla
  ahogo=im.s<=reg.min+.001&&malos>=6?ahogo+1:Math.max(0,ahogo-1);if(ahogo>40&&dMax>1){dMax=Math.max(1,dMax*.8);ahogo=malos=0;pideAj()}
  if(!cron.hay){if(malos>=4&&im.s>reg.min)bajaS(.9);else if(malos<.5)subeS(60);return}
  if(reg.h.length<3)return;const m=[...reg.h].sort((a,b)=>a-b)[reg.h.length>>1];
  if((m>tope||m>meta&&malos>=2)&&im.s>reg.min)bajaS(Math.max(.82,Math.sqrt(meta/m)));
  // en celulares la gráfica baja su reloj para ahorrar y siempre parece justa: si no se pierden cuadros, igual sube de a poco
  else if(m<meta*.8)subeS(12);else if(movil&&malos<.5&&m<tope)subeS(90);else reg.sube=0;
}
// ---------- caminar: distancia al obstáculo más cercano en cada punto del plano
const dist=(x,y,n=yo.n)=>{const sdf=sdfs[n],i=(x-S.x0)/S.e-.5,j=(y-S.y0)/S.e-.5,a=Math.floor(i),b=Math.floor(j);if(a<0||b<0||a>=S.nx-1||b>=S.ny-1||!n&&(x>17.6&&y<3.1||x>21.9&&y<4.7||x>20.45&&y>9.45))return 0;const u=i-a,v=j-b,k=b*S.nx+a;return((sdf[k]*(1-u)+sdf[k+1]*u)*(1-v)+(sdf[k+S.nx]*(1-u)+sdf[k+S.nx+1]*u)*v)/255};
const tra=(a,b,v)=>Math.max(0,Math.min(1,(v-a)/(b-a))),F2=3.02;
const HZ=3.17/17,rampa=x=>Math.min(F2,-.15+Math.max(0,x-4.35)/.25*HZ),enEsc=(x,y)=>x>8.6&&x<10.9&&y>5.1&&y<8.15,sube=(x,y)=>x<9.75?(y>7.1?1.41:1.41*tra(5.35,7.1,y)):y>7.1?1.41:1.41+1.61*tra(7.1,5.12,y);
const piso=(x,y,n=yo.n)=>{if(y<.93&&x>4.35&&x<(n?9.8:7.3))return rampa(x);if(enEsc(x,y)&&!(y<5.35&&(!n||x<9.65)))return sube(x,y);if(n)return F2;if(x>4.3&&x<17.5&&y>.9&&y<9.2&&!(y>8.2&&x<11.75))return 0;if(y>4.15&&y<5.55&&x<=4.3&&x>2.2)return -.15+.14*tra(2.25,4,x);if(y>4.3&&y<5.45&&x>=17.5&&x<19.3)return -.01-.14*tra(17.5,19.3,x);return -.15};
const dentro=(x,y,n=yo.n)=>n?x>3.46&&x<17.35&&y>1&&y<9.1&&!(x<4.93&&(y<4.15||y>5))&&!(x>13.2&&y>4.12&&!(x<14.43&&y<5.2)):x>4.38&&x<17.42&&y>.95&&y<9.15&&!(y>8.17&&x<11.78);
const yo={n:0,x:1.2,y:4.87,yaw:-Math.PI/2,pit:-.03,my:-Math.PI/2,mp:-.03,wy:0,wp:0,vx:0,vy:0,z:-.15,silla:false,meta:null},ojoZ=()=>yo.silla?1.2:1.6,rad=()=>yo.silla?.32:.22;let hz=1.6;
function empuja(){const r=rad();for(let k=0;k<6;k++){const d=dist(yo.x,yo.y);if(d>=r)return;const e=.03,gx=dist(yo.x+e,yo.y)-dist(yo.x-e,yo.y),gy=dist(yo.x,yo.y+e)-dist(yo.x,yo.y-e),l=Math.hypot(gx,gy);if(l<1e-5)return;yo.x+=gx/l*(r-d);yo.y+=gy/l*(r-d)}}
const grada=(x,y)=>y<.93&&x>4.4&&x<8.6||enEsc(x,y)&&!(y<5.4&&(!yo.n||x<9.65));
function nivel(){const x=yo.x,y=yo.y,z=piso(x,y);if(y<.93&&x>4.35&&x<9.8){if(!yo.n&&x<7.3&&z>1.2)yo.n=1;else if(yo.n&&z<1)yo.n=0}else if(enEsc(x,y)){if(!yo.n&&x>9.7&&z>1.5)yo.n=1;else if(yo.n&&x<9.7&&y>5.35&&z<1.35)yo.n=0}}
const tec={},pal={x:0,y:0};let giraT=0;
addEventListener('keydown',e=>{if(casa.modo!=='camina'||e.ctrlKey||e.metaKey||e.altKey||e.target.matches?.('textarea,select,input:not([type=checkbox])'))return;tec[e.code]=1;if(/^Arrow/.test(e.code))e.preventDefault();if(/^(Key[WASD]|Arrow)/.test(e.code)){yo.meta=null;oculta()}});
addEventListener('keyup',e=>tec[e.code]=0);const sueltaTodo=()=>{for(const k in tec)tec[k]=0;arr=null;pal.x=pal.y=0;$('palanca').firstElementChild.style.transform='';cv.classList.remove('lleva')};addEventListener('blur',sueltaTodo);document.addEventListener('visibilitychange',()=>{if(document.hidden)sueltaTodo()});
function anda(dt){
  let f=(tec.KeyW||tec.ArrowUp?1:0)-(tec.KeyS||tec.ArrowDown?1:0)-pal.y,l=(tec.KeyD?1:0)-(tec.KeyA?1:0)+pal.x;const gt=(tec.ArrowRight?1:0)-(tec.ArrowLeft?1:0)+(tec.KeyE?1:0)-(tec.KeyQ?1:0);giraT+=(gt-giraT)*(1-Math.exp(-dt*12));if(Math.abs(giraT)<.002)giraT=0;yo.my-=giraT*1.7*dt;const n=Math.hypot(f,l);if(n>1){f/=n;l/=n}
  // mirar: sigue la mano de cerca y al soltar se desliza un poco
  if(!arr){yo.my+=yo.wy*dt;yo.mp=Math.max(-1.35,Math.min(1.35,yo.mp+yo.wp*dt));const q=Math.exp(-dt*6);yo.wy*=q;yo.wp*=q;if(Math.abs(yo.wy)+Math.abs(yo.wp)<.004)yo.wy=yo.wp=0}
  const ks=1-Math.exp(-dt*26),a=yo.my-yo.yaw,b=yo.mp-yo.pit;yo.yaw=Math.abs(a)<2e-5?yo.my:yo.yaw+a*ks;yo.pit=Math.abs(b)<2e-5?yo.mp:yo.pit+b*ks;
  let vx=0,vy=0;const v=(tec.ShiftLeft||tec.ShiftRight?2.9:1.55)*(yo.silla?.8:1),s=Math.sin(yo.yaw),c=Math.cos(yo.yaw);
  if(yo.meta){const a=yo.meta.x-yo.x,b=yo.meta.y-yo.y,d=Math.hypot(a,b);yo.meta.t+=dt;if(d<.03||n||yo.meta.t>9)yo.meta=null;else{const q=Math.min(1,d*2.2)*1.6;vx=a/d*q;vy=b/d*q}}
  if(!yo.meta){vx=(-s*f+c*l)*v;vy=-(c*f+s*l)*v}
  const k=1-Math.exp(-dt*9);yo.vx+=(vx-yo.vx)*k;yo.vy+=(vy-yo.vy)*k;if(!vx&&!vy&&Math.hypot(yo.vx,yo.vy)<.004)yo.vx=yo.vy=0;const x0=yo.x,y0=yo.y,vel=Math.hypot(yo.vx,yo.vy),pa=vel?Math.max(1,Math.ceil(vel*dt/.05)):0;
  for(let i=0;i<pa;i++){const a=yo.x,b=yo.y;yo.x+=yo.vx*dt/pa;yo.y+=yo.vy*dt/pa;empuja();if(yo.silla&&grada(yo.x,yo.y)&&!grada(a,b)){yo.x=a;yo.y=b;yo.vx=yo.vy=0;yo.meta=null;avisa('En silla de ruedas no se sube la escalera. Para ver el otro piso, elígelo en el plano.');break}nivel()}
  if(yo.meta&&yo.meta.t>.5&&Math.hypot(yo.x-x0,yo.y-y0)<.15*dt)yo.meta=null;
  const zt=piso(yo.x,yo.y),ht=ojoZ();yo.z=Math.abs(zt-yo.z)<1e-4?zt:yo.z+(zt-yo.z)*(1-Math.exp(-dt*9));hz=Math.abs(ht-hz)<1e-4?ht:hz+(ht-hz)*(1-Math.exp(-dt*6));
}
// puertas y ventanales que se abren solos al acercarse
const PU=[{g:1,x:4.38,y:4.8,h:[4.41,-4.3],a:1.5,t:0},{g:2,x:17.43,y:4.88,h:[17.4,-5.25],a:1.5,t:0},{g:3,x:4.38,y:3,s:[0,1.07],t:0},{g:4,x:16.1,y:9.18,s:[-.97,0],t:0},{n:1,g:5,x:9.1,y:.98,h:[9.56,-1.02],a:1.5,t:0},{n:1,g:6,x:14.43,y:4.65,h:[14.47,-5.06],a:-1.5,t:0},{n:1,g:7,x:4.93,y:3.2,s:[0,1.12],t:0},{n:1,g:8,x:4.93,y:6.6,s:[0,-1.27],t:0},{n:1,g:9,x:16.2,y:4.12,s:[-.76,0],t:0}],lejos=p=>(p.n||0)===yo.n?Math.hypot(yo.x-p.x,yo.y-p.y):99;
function puertas(dt){
  let mv=false,sub=false;for(const p of PU){const d=lejos(p),o=d<(p.s?1.25:1.6)?1:d>(p.s?1.6:2.1)?0:p.o||0,t0=p.t;p.o=o;p.t+=Math.max(-dt*1.5,Math.min(dt*1.9,o-p.t));const m=giros[p.g],e=p.t*p.t*(3-2*p.t),q=p.t!==t0?1:0;if(e===p.e&&m[3]===q)continue;p.e=e;m[3]=q;mv||=!!q;sub=true;if(p.s)corre(m,p.s[0]*e,p.s[1]*e);else giraEn(m,p.h[0],p.h[1],p.a*e)}
  if(sub)subeGiros();if(puertaMov&&!mv)cambio(6);puertaMov=mv;
}
// mirar con el dedo o el mouse
let arr=null;const mira=(dx,dy,k)=>{yo.my+=dx*k;yo.mp=Math.max(-1.35,Math.min(1.35,yo.mp+dy*k))};
cv.addEventListener('pointerdown',e=>{if(casa.modo!=='camina'||e.button)return;if(document.pointerLockElement===cv||arr)return;cv.focus({preventScroll:true});arr={id:e.pointerId,x:e.clientX,y:e.clientY,m:0,t:performance.now(),u:performance.now()};yo.wy=yo.wp=0;try{cv.setPointerCapture(e.pointerId)}catch{}cv.classList.add('lleva')});
cv.addEventListener('pointermove',e=>{if(document.pointerLockElement===cv){mira(-e.movementX,-e.movementY,.0021);return}if(!arr||arr.id!==e.pointerId)return;const a=e.clientX-arr.x,b=e.clientY-arr.y,k=tactil?.0052:.0032,t=performance.now(),d=Math.max(.004,(t-arr.u)/1000),q=1-Math.exp(-d*30);arr.x=e.clientX;arr.y=e.clientY;arr.u=t;arr.m+=Math.abs(a)+Math.abs(b);yo.wy+=(a*k/d-yo.wy)*q;yo.wp+=(b*k/d-yo.wp)*q;mira(a,b,k)});
const suelta=e=>{if(!arr||arr.id!==e.pointerId)return;if(e.type==='pointerup'&&arr.m<9&&performance.now()-arr.t<350)hacia(e.clientX,e.clientY);const q=performance.now()-arr.u>70?0:.55;yo.wy=Math.max(-3.5,Math.min(3.5,yo.wy*q));yo.wp=Math.max(-2,Math.min(2,yo.wp*q));arr=null;cv.classList.remove('lleva')};cv.addEventListener('pointerup',suelta);cv.addEventListener('pointercancel',suelta);
function hacia(px,py){const r=cam.rayo(px/an*2-1,1-py/al*2),l=Math.hypot(...r),d=r.map(v=>v/l);if(d[2]>-.03)return;const k=Math.min(7,(yo.z-cam.pos[2])/d[2]);yo.meta={x:cam.pos[0]+d[0]*k,y:-(cam.pos[1]+d[1]*k),t:0};oculta()}
$('bmouse').onclick=()=>{cv.focus();try{const p=cv.requestPointerLock();p?.catch?.(()=>avisa('Aquí no se puede soltar el mouse. Arrastra para mirar.'))}catch{avisa('Arrastra para mirar.')}};
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement===cv)avisa('Mueve el mouse para mirar. Esc para soltarlo.')});
$('bpant').onclick=()=>{try{const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();p.catch(()=>avisa('Aquí no se permite pantalla completa.'))}catch{avisa('Este navegador no permite pantalla completa.')}};
$('bsilla').onclick=e=>{yo.silla=!yo.silla;e.currentTarget.setAttribute('aria-pressed',yo.silla);avisa(yo.silla?'Altura de ojos 1,20 m y ancho de paso 0,64 m.':'De pie: altura de ojos 1,60 m.');empuja()};
if(tactil)$('bmouse').hidden=true;
{
  const p=$('palanca'),b=p.firstElementChild;let id=null;const mv=e=>{const r=p.getBoundingClientRect();let x=(e.clientX-r.left-62)/46,y=(e.clientY-r.top-62)/46;const n=Math.hypot(x,y);if(n>1){x/=n;y/=n}pal.x=x;pal.y=y;b.style.transform=`translate(${x*36}px,${y*36}px)`;yo.meta=null;oculta()};
  p.addEventListener('pointerdown',e=>{id=e.pointerId;try{p.setPointerCapture(id)}catch{}mv(e)});p.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});const f=()=>{id=null;pal.x=pal.y=0;b.style.transform=''};p.addEventListener('pointerup',f);p.addEventListener('pointercancel',f);
}
let tA,vista=false;const ay=$('ayuda'),avisa=(t,s=4200)=>{ay.textContent=t;ay.classList.remove('fuera');clearTimeout(tA);tA=setTimeout(()=>ay.classList.add('fuera'),s)},oculta=()=>{if(!vista){vista=true;clearTimeout(tA);tA=setTimeout(()=>ay.classList.add('fuera'),1600)}};

// ---------- plano: [nombre, x0,y0,x1,y1, punto de llegada x,y, hacia dónde mira]
const LU=[['Entrada',4.45,4.15,8.65,5.4,5.2,4.85,-1.57],['Comedor',4.45,1.05,8.7,4.15,8.19,3.78,1.4],['Cocina',8.7,1.05,12.95,4.15,8.9,2.5,-1.3],['Living',4.45,5.4,8.65,8.1,7.9,5.75,2.2],['Pasillo',8.65,4.05,17.35,5.4,16.7,4.75,1.6],['Baño de visitas',13.05,1.05,14.65,4.05,14.2,3.7,.6],['Dormitorio de visitas',14.75,0,17.35,4.05,16.25,3.55,.4],['Dormitorio principal',14.45,5.45,17.35,9.1,16,5.88,2.75],['Baño principal',10.95,5.45,12.55,8.1,12.1,6.75,.9],['Vestidor',11.85,5.45,14.45,9.1,12.68,5.89,3.6],['Quincho',0,0,4.3,3.45,3.95,3.2,1.2],['Acceso',0,3.45,4.3,8.25,1.2,4.87,-1.57],['Estacionamiento',0,8.25,11.85,11.9,.9,11.2,-.75],['Jardín',11.85,9.25,20.4,11.9,20.1,11.1,1.45],['Patio',17.5,0,24,11.9,18.6,4.6,-2.1],['Pasillo exterior',9.7,0,15.9,.9,11.68,.45,1.95],['Escalera exterior',4.3,0,9.7,.9,4.95,.45,-1.2],['Escalera',8.65,5.4,10.85,8.1,9.15,5.5,3.05]];
const PI2=[['Living',5,1.05,8.6,5,5.3,4.6,-.6],['Mirador',3.46,4.15,5,5,4.95,4.5,1.85],['Entrada del 2º piso',8.6,1.05,9.6,4.05,9.48,2.01,2.62],['Bar y cocina',9.6,1.05,11.65,4.05,9.8,3.9,.05],['Baño de visitas',11.75,1.05,13.2,4.05,12.74,3.69,.52],['Dormitorio 2',13.3,1.05,17.35,4.05,13.75,3.3,-1.1],['Hall',8.6,4.05,10.95,5.1,10.6,4.6,1.5],['Escalera',8.65,5.1,10.85,8.1,10.35,5.3,3],['Pasillo',10.95,4.15,14.35,5.15,11.36,4.65,-1.57],['Dormitorio principal',5,5.15,8.55,9.1,5.5,7.9,-1.15],['Baño en suite',10.95,7.05,13.15,9.1,11.65,8.44,-1.05],['Baño en suite',8.65,8.2,10.95,9.1,9.3,8.65,-1.57],['Logia',10.95,5.25,13.15,6.95,12.9,5.6,2.4],['Terraza',14.5,4.2,17.4,5.3,14.8,5,-2.6],['Terraza',13.3,5.3,17.4,9.15,16.9,5.7,2.3],['Balcón del living',3.3,1.05,4.85,4,4.35,3.65,-.5],['Balcón del dormitorio',3.3,5.15,4.85,9.1,3.8,7.84,.1],['Escalera exterior',4.3,0,9.7,.9,6.4,.45,-1.57]],PLA=[LU,PI2];
const pl=$('pl'),px=pl.getContext('2d'),K=28,fons=[null,null];pl.width=Math.round(23.9*K);pl.height=Math.round(11.9*K);let vn=0,un=-1;
// el mapa chico es el mismo plano 2D del proyecto
const mapas=()=>Promise.all([0,1].map(async n=>{fons[n]=await pintaPlano(n+1,{tinta:'#182A66',papel:'#ffffff',k:K/100,letras:false,caja:{x:0,y:0,w:23.9,h:11.9}});vm=-1}));mapas().catch(()=>{});
const rotulo=()=>{$('bpiso').textContent=vn?'Ver el 1er piso':'Ver el 2º piso';$('cual').textContent=vn?'2º piso':'1er piso'};$('bpiso').onclick=()=>{vn=1-vn;rotulo()};
const en=(x,y,n=yo.n)=>PLA[n].find(l=>x>=l[1]&&x<=l[3]&&y>=l[2]&&y<=l[4]);let salto=null,vm=-1;
const ir=(x,y,yaw,n=yo.n)=>{if(yo.silla&&dist(x,y,n)<rad()){avisa('En silla de ruedas no se llega a este lugar: el paso libre es menor que 0,64 m.');return}salto={x,y,yaw,n};yo.meta=null};
pl.addEventListener('pointerdown',e=>{const r=pl.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*23.9,y=(e.clientY-r.top)/r.height*11.9;if(x<0||y<0||x>23.9||y>11.9)return;const l=en(x,y,vn);if(dist(x,y,vn)>=rad()&&(l||!vn))ir(x,y,null,vn);else if(l)ir(l[5],l[6],l[7],vn);oculta()});
// marcador del plano: se dibuja una vez y después solo se mueve
const marc=document.createElement('i');marc.id='yo';marc.innerHTML='<svg viewBox="-78 -78 156 156"><path d="M0 0L63 -38.7A74 74 0 0 1 63 38.7Z" fill="rgba(226,58,46,.38)"/><circle r="13" fill="#E23A2E" stroke="#fff" stroke-width="4"/></svg>';pl.after(marc);
let mk_='',mw=0,mx=0,my_=0;const mideMapa=()=>{mw=pl.clientWidth;mx=pl.offsetLeft;my_=pl.offsetTop;marc.style.width=marc.style.height=156*mw/pl.width+'px';mk_=''};
function plano(){
  if(un!==yo.n){un=vn=yo.n;rotulo()}if(!mw)mideMapa();if(vm!==vn&&fons[vn]){vm=vn;px.drawImage(fons[vn],0,0)}
  const k=mw/23.9,m=vn!==yo.n?'no':`translate(${(mx+yo.x*k).toFixed(1)}px,${(my_+yo.y*k).toFixed(1)}px) translate(-50%,-50%) rotate(${(-yo.yaw-Math.PI/2).toFixed(3)}rad)`;if(m!==mk_){mk_=m;marc.style.visibility=m==='no'?'hidden':'';if(m!=='no')marc.style.transform=m}
}

// ---------- cuadro a cuadro
let ul='',tp=0,extU=-1,malos=0,ritmo=1/60,ud=0;const RT=[],RQ=[];
function llega(x,y,yaw,pit,n=yo.n){yo.n=n;yo.x=x;yo.y=y;if(yaw!=null){yo.yaw=yo.my=yaw;yo.pit=yo.mp=pit??-.03}yo.vx=yo.vy=yo.wy=yo.wp=0;yo.meta=null;empuja();nivel();yo.z=piso(yo.x,yo.y);ext=dentro(yo.x,yo.y)?0:casa.exMax;for(const p of PU)p.t=lejos(p)<(p.s?1.25:1.6)?1:0;im.reinicia=true;cambio()}
function cuadro(t){
  requestAnimationFrame(cuadro);if(document.hidden){tp=t;return}const dr=(t-tp)/1000,dt=Math.min(.05,Math.max(0,dr));tp=t;casa.antes?.(t);
  // el ritmo de la pantalla se aprende de los cuadros en que no se dibujó; los demás se juzgan contra ese ritmo, sin pedir más de 60 por segundo
  const pinto=dibujados!==ud;ud=dibujados;if(dr<.25){RT.push(dr);if(RT.length>90)RT.shift();if(!pinto){RQ.push(dr);if(RQ.length>40)RQ.shift();if(RQ.length>11)ritmo=Math.max(1/165,Math.min(1/29,[...RQ].sort((a,b)=>a-b)[RQ.length>>1]))}else if(dr>Math.max(ritmo,1/60)*1.5)malos=Math.min(8,malos+1);else malos=Math.max(0,malos-.12)}
  if((innerWidth!==an||innerHeight!==al)&&!tAj)pideAj();
  if(casa.modo!=='camina'){casa.cuadroMaqueta?.(t,dt);return}
  if(salto){neg=Math.min(1,neg+dt*6);if(neg>=1){llega(salto.x,salto.y,salto.yaw,null,salto.n);salto=null}}else neg=Math.max(0,neg-dt*4);
  anda(dt);puertas(dt);camina(dt);plano();
}
function camina(dt=0){
  const m=dentro(yo.x,yo.y)?0:casa.exMax;ext+=(m-ext)*(1-Math.exp(-dt*2.6));if(Math.abs(m-ext)<.003)ext=m;if(ext!==extU){extU=ext;cambio(3)}
  const p=cam.pos;p[0]=yo.x;p[1]=-yo.y;p[2]=yo.z+hz;const cp=Math.cos(yo.pit);cam.mira(p[0]-Math.sin(yo.yaw)*cp,p[1]+Math.cos(yo.yaw)*cp,p[2]+Math.sin(yo.pit));
  conj=pz.celda(yo.x,yo.y,yo.n);dibuja();const l=en(yo.x,yo.y),k=yo.n+(l?.[0]||'');if(k!==ul){ul=k;casa.alEntrar?.(l||null,yo.n)}
}

// ---------- detalle fino: llega después, de a poco, sin que se note
async function detalle(){
  total=1;ob.postMessage({url2:new URL('d/casa2.bin',document.baseURI).href});const D=await espera(),pausa=()=>new Promise(r=>{const f=()=>casa.ocupado?setTimeout(f,150):requestAnimationFrame(r);f()}),TR=1<<18;
  for(const q of[0,1]){const c=J.cl[q],r=VAO[q],V=D.V[q];
    for(const[b,a,t,d]of[[r.B[0],V.X,gl.ARRAY_BUFFER,0],[r.B[1],V.N,gl.ARRAY_BUFFER,0],[r.B[2],V.U,gl.ARRAY_BUFFER,0],[r.B[3],V.Z,gl.ARRAY_BUFFER,0],[r.ib,D.I[q],gl.ELEMENT_ARRAY_BUFFER,c.na*4]]){
      const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);for(let o=0;o<u.length;o+=TR){gl.bindVertexArray(null);gl.bindBuffer(t,b);gl.bufferSubData(t,d+o,u.subarray(o,Math.min(u.length,o+TR)));await pausa()}}}
  pz.niv=D.niv;casa.completa=true;ob.terminate();malos=0;cambio();marca('detalle');
}

// ---------- lo que usa la aplicación
export const casa={U,cam,cv,g,im,pz,reg,G,PLA,PU,yo,dist,en,ir,llega,puertas,avisa,ajusta,dibuja,camina,falla,tactil,movil,modo:'carga',exMax:1,cuadroMaqueta:null,antes:null,completa:false,ocupado:false,alEntrar:null,siempre:false,tol:0,tapa,cambio,ponPlano,plano2d:PLANO,material:cambiaMaterial,detalle,mideMapa(){mw=0},
  extF(v){ext=extU=v},negro(v){neg=v},reinicia(){im.reinicia=true;cambio()},conjunto(v){conj=v},ojoListo(){hz=ojoZ();yo.z=piso(yo.x,yo.y)},
  // elige la resolución interna con que este equipo alcanza a levantar el plano sin perder cuadros (con el cronómetro de la tarjeta, o esperando a que termine si no lo tiene)
  async calibra(pinta){const p=new Uint8Array(4),fin=()=>{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p)},T=Math.max(ritmo*1000,14),f=reg.fijo;reg.fijo=true;
    const mide=async(s,n)=>{im.s=s;pinta();fin();const t=performance.now();for(let i=0;i<n;i++)pinta();fin();const r=(performance.now()-t)/n,V=[];if(cron.hay)for(let i=0;i<12&&V.length<n;i++){await new Promise(r=>requestAnimationFrame(r));for(const[t,d]of cron.lee())if(d===s)V.push(t)}return V.length>1?[V.slice(-3).sort((a,b)=>a-b)[V.length>2?1:0],.62]:[r,.58]};
    const[a,u]=await mide(.5,5),m=T*u;let s=.5,b=0;if(a<m){[b]=await mide(.8,3);s=Math.max(.5,Math.min(1,Math.sqrt(.25+(m-a)*.39/Math.max(.2,b-a))))}im.s=s;casa.medida=[a,b,s];reg.fijo=f;reg.h.length=0;reg.sube=malos=0},
  // deja listos los programas de caminar antes de que se usen por primera vez
  async prepara(){creaRecorrido();await g.compila();
    // cuatro lados del living, todo desde arriba y un espejo de frente
    for(const[x,y,z,a,b,c]of[[7.9,-4.45,1.6,1,0],[7.9,-4.45,1.6,0,1],[7.9,-4.45,1.6,-1,0],[7.9,-4.45,1.6,0,-1],[11,-6,26,.01,0,-9],[11.56,-6.4,1.6,0,1]]){while(casa.ocupado)await new Promise(r=>setTimeout(r,120));const u={maq:U.maq,corte:U.corte,corte2:U.corte2,onda:U.onda,hoja:U.hoja,tinta:U.tinta},e={pos:cam.pos,vis:cam.vis,ex:cam.ex,ey:cam.ey,ez:cam.ez,fov:cam.fov,near:cam.near};Object.assign(U,{maq:0,corte:99,corte2:99,onda:99,hoja:0,tinta:0});Object.assign(cam,{pos:[x,y,z],vis:null,fov:62,near:.04});cam.mira(x+a,y+b,z+(c||-.05));cam.arma();const hay=y<-6.1&&espejo(.002,0,0);cam.arma();escena(cam,im.A,16,16,c?-1:pz.celda(x,-y,0),.002,{tol:8,hay});Object.assign(U,u);Object.assign(cam,e);cam.arma();await new Promise(r=>requestAnimationFrame(r))}malos=0;cambio();marca('recorrido listo')},
  dep:{S_,clave,def,psf,TX,VAO,J,L:[L0,L1,L2]},
  info:()=>({fps:RT.length?RT.length/RT.reduce((a,b)=>a+b,0):0,ms:reg.ms,s:im.s,tri:info.tri,tramos:info.tramos,w:cv.width,h:cv.height,dibujados})};
// al volver a la página puede faltar la última imagen: se dibuja de nuevo
document.addEventListener('visibilitychange',()=>{if(!document.hidden)cambio()});addEventListener('pageshow',()=>cambio());
await SO;await cortes;await g.compila();marca('programas');
ajusta();puertas(0);requestAnimationFrame(cuadro);
