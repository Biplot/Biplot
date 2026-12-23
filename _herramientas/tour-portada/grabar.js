// Graba el video de la pestaña «Tour 3D» de la portada. Lo corre grabar.ps1 dentro de la página del tour (tour-modular/#plano):
// le pone un reloj propio, lo avanza cuadro a cuadro y comprime cada imagen con el codificador del navegador (WebCodecs).
// Así el video sale fluido aunque el equipo vaya lento. La historia: el plano se levanta, la casa gira y se entra caminando.
const W=1280,H=720,FPS=30,Q=30; // Q: calidad del video, de 0 a 51; menos es mejor y pesa más
const POSTER=240,MINI={cuadro:108,x:236,y:38,w:820,h:461}; // cuadros que se guardan como imagen fija y como miniatura
const dd=ms=>new Promise(r=>setTimeout(r,ms)),s_=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
const guarda=async(n,b)=>{const r=await fetch('/assets/estudio/'+n,{method:'POST',body:b});if(!r.ok)throw Error('no se pudo guardar '+n);return n+' '+(b.size/1e6).toFixed(2)+' MB'};

// ---------- mp4: H.264, una sola pista, con el encabezado al principio para que parta sin bajarse entero
const te=new TextEncoder(),u32=n=>[n>>>24&255,n>>>16&255,n>>>8&255,n&255],u16=n=>[n>>>8&255,n&255],ceros=n=>new Array(n).fill(0);
const caja=(t,...p)=>{const L=p.map(q=>q instanceof Uint8Array?q:Uint8Array.from(q)),n=8+L.reduce((a,b)=>a+b.length,0),o=new Uint8Array(n);o.set(u32(n));o.set(te.encode(t),4);let k=8;for(const q of L){o.set(q,k);k+=q.length}return o};
const MATRIZ=[...u32(65536),...ceros(12),...u32(65536),...ceros(12),...u32(0x40000000)];
function mp4(avcC,trozos){
  const n=trozos.length,PASO=512,ms=Math.round(n/FPS*1000),G=15,grupos=[];for(let i=0;i<n;i+=G)grupos.push(trozos.slice(i,i+G));
  const ftyp=caja('ftyp',te.encode('isom'),u32(512),te.encode('isomiso2avc1mp41')),peso=L=>L.reduce((a,t)=>a+t.d.length,0),resto=n%G,claves=trozos.flatMap((t,i)=>t.k?[i+1]:[]);
  const stsc=resto&&grupos.length>1?[[1,G],[grupos.length,resto]]:[[1,Math.min(n,G)]];
  const moov=ini=>{let p=ini;const pos=grupos.map(g=>{const q=p;p+=peso(g);return q});
    const avc1=caja('avc1',ceros(6),u16(1),ceros(16),u16(W),u16(H),u32(0x480000),u32(0x480000),ceros(4),u16(1),ceros(32),u16(24),u16(65535),caja('avcC',avcC),caja('colr',te.encode('nclx'),u16(1),u16(13),u16(1),[0]));
    const stbl=caja('stbl',caja('stsd',u32(0),u32(1),avc1),caja('stts',u32(0),u32(1),u32(n),u32(PASO)),caja('stss',u32(0),u32(claves.length),claves.flatMap(u32)),
      caja('stsc',u32(0),u32(stsc.length),stsc.flatMap(([a,b])=>[...u32(a),...u32(b),...u32(1)])),caja('stsz',u32(0),u32(0),u32(n),trozos.flatMap(t=>u32(t.d.length))),caja('stco',u32(0),u32(pos.length),pos.flatMap(u32)));
    const minf=caja('minf',caja('vmhd',u32(1),ceros(8)),caja('dinf',caja('dref',u32(0),u32(1),caja('url ',u32(1)))),stbl);
    const mdia=caja('mdia',caja('mdhd',u32(0),ceros(8),u32(FPS*PASO),u32(n*PASO),u16(0x55c4),u16(0)),caja('hdlr',u32(0),ceros(4),te.encode('vide'),ceros(12),te.encode('Video\0')),minf);
    const tkhd=caja('tkhd',u32(3),ceros(8),u32(1),ceros(4),u32(ms),ceros(16),MATRIZ,u32(W*65536),u32(H*65536));
    return caja('moov',caja('mvhd',u32(0),ceros(8),u32(1000),u32(ms),u32(65536),u16(256),ceros(10),MATRIZ,ceros(24),u32(2)),caja('trak',tkhd,mdia))};
  return new Blob([ftyp,moov(ftyp.length+moov(0).length+8),Uint8Array.from([...u32(peso(trozos)+8),...te.encode('mdat')]),...trozos.map(t=>t.d)],{type:'video/mp4'});
}
function codificador(){
  const trozos=[];let avcC=null,mal=null,k=0;
  const enc=new VideoEncoder({error:e=>mal=e,output:(c,m)=>{const d=new Uint8Array(c.byteLength);c.copyTo(d);trozos.push({d,k:c.type==='key'});const q=m?.decoderConfig?.description;if(q&&!avcC)avcC=new Uint8Array(ArrayBuffer.isView(q)?q.buffer.slice(q.byteOffset,q.byteOffset+q.byteLength):q.slice(0))}});
  enc.configure({codec:'avc1.640028',width:W,height:H,framerate:FPS,hardwareAcceleration:'prefer-hardware',bitrateMode:'quantizer',latencyMode:'quality',avc:{format:'avc'}});
  return{async pon(lz){const f=new VideoFrame(lz,{timestamp:Math.round(k*1e6/FPS),duration:Math.round(1e6/FPS)});enc.encode(f,{keyFrame:k%150===0,avc:{quantizer:Q}});f.close();k++;while(enc.encodeQueueSize>3)await dd(2);if(mal)throw mal},
    async fin(){await enc.flush();if(mal)throw mal;enc.close();return mp4(avcC,trozos)}};
}

export async function graba(){
  const {tour}=self,c=tour.casa,{cv,yo}=c,P=tour.P;
  for(let i=0;i<400&&!c.completa;i++)await dd(250);if(!c.completa)throw Error('el modelo no terminó de cargar');await tour.prepara();
  // una pantalla de 1280 x 720 sin panel ni botones; abajo queda aire para el botón que la portada pone encima
  for(const[k,v]of[['innerWidth',W],['innerHeight',H],['devicePixelRatio',1.5]])Object.defineProperty(self,k,{configurable:true,get:()=>v});
  self.marco=()=>({w:W,h:H,intro:false,chica:true,acostada:false,lado:0,bajo:14});
  self.encuadra=()=>({v:0,x:11.875,y:5.425,s:41,cx:W/2,cy:338});
  c.tapa(null);c.tapa=()=>{};c.reg.fijo=true;c.im.s=1;c.siempre=true;c.ajusta();dispatchEvent(new Event('resize'));await dd(400);
  // reloj propio: desde aquí el tour avanza solo cuando se le pide
  let cola=[],T=performance.now();self.requestAnimationFrame=f=>{cola.push(f);return cola.length};await dd(300);
  const avanza=()=>{T+=1000/FPS;const q=cola;cola=[];for(const f of q)f(T)};
  const lz=new OffscreenCanvas(W,H),x=lz.getContext('2d',{alpha:false}),E=codificador(),dice=[];x.imageSmoothingQuality='high';let nf=0,sale=[],primero=null;
  const emite=async()=>{await E.pon(lz);
    if(nf===POSTER)dice.push(await guarda('s-tour-poster.webp',await lz.convertToBlob({type:'image/webp',quality:.82})));
    if(nf===MINI.cuadro){const m=new OffscreenCanvas(384,216),y=m.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(lz,MINI.x,MINI.y,MINI.w,MINI.h,0,0,384,216);dice.push(await guarda('m-tour.webp',await m.convertToBlob({type:'image/webp',quality:.84})))}
    nf++;self.AVANCE=nf};
  // una toma: los primeros cuadros se funden con el final de la anterior; los últimos se guardan para la siguiente
  const toma=async(n,mueve,fin)=>{const g=[],e=sale.length;for(let i=0;i<n;i++){mueve(i/(n-1));avanza();x.globalAlpha=1;x.drawImage(cv,0,0,W,H);
    if(i<e){x.globalAlpha=1-s_((i+1)/(e+1));x.drawImage(sale[i],0,0);x.globalAlpha=1;sale[i].close()}
    primero??=await createImageBitmap(lz);if(i>=n-fin)g.push(await createImageBitmap(lz));else await emite();await dd(10)}sale=g};

  // 1. el plano quieto, los muros que suben, un segundo con el primer piso amueblado y la casa completa que gira hacia su frente
  let espera=28;tour.levanta();P.t=-.7;
  await toma(Math.round(8.5*FPS),()=>{if(P.luego&&P.t>2.62&&espera>0){espera--;P.t=2.62}if(P.t>1.2)tour.meta.az-=.0021*s_((P.t-1.2)/1.5)+(P.luego?0:.003*s_((P.t-3)/3))},14);
  // 2 a 4. por dentro: [x, y, hacia dónde mira, inclinación, piso]
  tour.modo('camina',{x:1.75,y:4.86,yaw:-1.5708,n:0});await dd(500);for(let i=0;i<4;i++)avanza();
  const dentro=async(a,b,seg,fin)=>{const pone=k=>{const v=a.map((p,i)=>p+(b[i]-p)*k);yo.x=v[0];yo.y=v[1];yo.yaw=yo.my=v[2];yo.pit=yo.mp=v[3];yo.vx=yo.vy=yo.wy=yo.wp=0};
    c.llega(...a);c.ojoListo();c.puertas(0);c.negro(0);for(let i=0;i<26;i++){pone(0);avanza();await dd(4)}
    await toma(Math.round(seg*FPS),k=>pone(k*.55+s_(k)*.45),fin)}; // no se detiene del todo: así el fundido no se nota
  await dentro([1.75,4.86,-1.5708,-.02,0],[6.15,4.86,-1.60,-.03,0],4.6,14); // la puerta se abre sola
  await dentro([8.15,4.62,1.18,-.05,1],[7.35,4.22,1.02,-.05,1],2.9,14);     // living del segundo piso
  await dentro([8.62,2.66,-1.36,-.07,0],[9.42,2.42,-1.24,-.07,0],2.9,18);   // cocina
  // vuelve al plano: el último cuadro calza con el primero y el bucle no se nota
  for(let i=0;i<sale.length;i++){x.globalAlpha=1;x.drawImage(primero,0,0);x.globalAlpha=1-s_((i+1)/(sale.length+1));x.drawImage(sale[i],0,0);x.globalAlpha=1;await emite()}
  dice.push(await guarda('s-tour.mp4',await E.fin()));
  return dice.join('\n')+'\n'+nf+' cuadros, '+(nf/FPS).toFixed(1)+' s';
}
