/* BiPlot · portada «Estudio»: «Más allá de la operación», el visor de proyectos.
   Tour 360 de Fundos (WebGL, sin librerías), CRM de ejemplo con asistente, sitio conectado a su CRM y Rumbo de verdad
   (una copia congelada de la app en assets/estudio/rumbo-demo/, con una cuenta de ejemplo y sin servidor).
   El video de cada pestaña lo maneja la portada (index.html): corre solo si se ve y nunca con «reducir movimiento». */
(() => {
'use strict';
const reducir=matchMedia('(prefers-reduced-motion: reduce)');
/* Pestañas */
document.querySelectorAll('[data-tabs]').forEach(g=>{
  const ts=[...g.querySelectorAll('[role=tab]')];
  const sel=t=>ts.forEach(x=>{const s=x===t;x.setAttribute('aria-selected',s);x.tabIndex=s?0:-1;const p=document.getElementById(x.getAttribute('aria-controls'));if(p)p.hidden=!s});
  ts.forEach((t,i)=>{
    t.addEventListener('click',()=>{sel(t);g.dispatchEvent(new CustomEvent('tab',{detail:t}))});
    t.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();const k=(i+d+ts.length)%ts.length;ts[k].focus();sel(ts[k]);g.dispatchEvent(new CustomEvent('tab',{detail:ts[k]}))});
  });
});

/* Estudio: visor de proyectos. La tira se desliza al elegido; pantalla completa si el navegador la permite */
document.querySelectorAll('[data-visor]').forEach(vz=>{
  const lista=vz.querySelector('.e-v-lista');
  vz.addEventListener('tab',e=>{
    const t=e.detail;if(lista.scrollWidth<=lista.clientWidth+2)return;
    const lr=lista.getBoundingClientRect(),tr=t.getBoundingClientRect();
    lista.scrollTo({left:Math.max(0,lista.scrollLeft+tr.left-lr.left-(lr.width-tr.width)/2),behavior:reducir.matches?'auto':'smooth'});
  });
  const fsOk=document.fullscreenEnabled||document.webkitFullscreenEnabled;
  const bts=[...vz.querySelectorAll('[data-pantalla]')];
  const en=()=>(document.fullscreenElement||document.webkitFullscreenElement)===vz;
  const rotular=()=>bts.forEach(b=>{b.textContent=en()?'Salir de pantalla completa':'Pantalla completa'});
  if(!fsOk)return;
  bts.forEach(b=>{b.hidden=false;b.addEventListener('click',()=>{
    if(en()){(document.exitFullscreen||document.webkitExitFullscreen).call(document);return}
    const pide=vz.requestFullscreen||vz.webkitRequestFullscreen;const p=pide&&pide.call(vz);if(p&&p.catch)p.catch(()=>{});
  })});
  document.addEventListener('fullscreenchange',rotular);document.addEventListener('webkitfullscreenchange',rotular);
});

/* Estudio: tour 360 de Fundos en WebGL, sin librerías. Arrastra, flechas y +/- para mirar; los botones 360 llevan al lote siguiente */
document.querySelectorAll('[data-tour]').forEach(el=>{
  const D=JSON.parse(el.querySelector('script[type="application/json"]').textContent);
  const cv=el.querySelector('canvas'),plano=el.querySelector('.e-tour-plano'),capa=el.querySelector('.e-tour-marcas'),svg=el.querySelector('.e-tour-mapa svg');
  const lugar=document.getElementById('e-tour-lugar');
  const R=Math.PI/180,NORTE=D.norte,M=D.m,fotos=D.fotos,NS='http://www.w3.org/2000/svg';
  const src=(o,previa)=>'assets/estudio/360/'+o.id+(previa?'-previa':'')+'.webp';
  const lim=(x,a,b)=>Math.max(a,Math.min(b,x));
  let f=fotos[0],yaw=f.norte,pitch=-3,fov=68,gl=null,uni={},texP=null,texA=null,maxTex=0,turno=0,ocupado=false;
  let visible=false,agarre=null,pinza=null,quieto=0,raf=0,ultimo=0,sucio=true,iniciado=false,marcas=[],mapaG=null,textos=[],cono=null,nM=null;
  const punteros=new Map();
  const vivo=()=>visible&&!!gl&&!reducir.matches&&!agarre&&!el.dataset.pausa&&performance.now()>=quieto;
  const ver=(u,v)=>{const du=u-f.u,dv=v-f.v;return{b:Math.atan2(du,-dv)/R-NORTE,d:Math.hypot(du,dv)*M}};
  const cargar=s=>new Promise((ok,mal)=>{const i=new Image();i.decoding='async';i.onload=()=>ok(i);i.onerror=mal;i.src=s});

  function sinGL(){el.classList.add('sin-gl');gl=null}
  function iniciarGL(){
    try{gl=cv.getContext('webgl',{alpha:false,antialias:false})}catch(e){gl=null}
    if(!gl){sinGL();return false}
    try{
      const sh=(ty,s)=>{const o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
      const pr=gl.createProgram();
      gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 q;void main(){q=p;gl_Position=vec4(p,0.,1.);}'));
      gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,'#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nvarying vec2 q;uniform sampler2D t;uniform vec3 F,Rr,U;uniform vec2 k;uniform float n0;void main(){vec3 d=normalize(F+q.x*k.x*Rr+q.y*k.y*U);float b=atan(d.x,d.z);float p=asin(clamp(d.y,-1.,1.));gl_FragColor=texture2D(t,vec2(fract(.5+(b-n0)/6.2831853),.5-p/3.1415927));}'));
      gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error('link');
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
      const a=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
      ['t','F','Rr','U','k','n0'].forEach(n=>uni[n]=gl.getUniformLocation(pr,n));
      maxTex=gl.getParameter(gl.MAX_TEXTURE_SIZE)||0;
    }catch(e){sinGL();return false}
    cv.addEventListener('webglcontextlost',e=>{e.preventDefault();sinGL()});
    return true;
  }
  function textura(img){
    const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);return t;
  }
  function soltarTex(){if(!gl)return;if(texP)gl.deleteTexture(texP);if(texA)gl.deleteTexture(texA);texP=texA=null}
  function camara(w,h){
    const Y=yaw*R,P=pitch*R,sy=Math.sin(Y),cy=Math.cos(Y),sp=Math.sin(P),cp=Math.cos(P);
    return{F:[sy*cp,sp,cy*cp],Rr:[cy,0,-sy],U:[-sy*sp,cp,-cy*sp],th:Math.tan(fov*R/2),asp:w/h,w,h};
  }
  function proyectar(B,P,c){
    const b=B*R,p=P*R,dx=Math.sin(b)*Math.cos(p),dy=Math.sin(p),dz=Math.cos(b)*Math.cos(p);
    const zc=dx*c.F[0]+dy*c.F[1]+dz*c.F[2];if(zc<.15)return null;
    const xc=dx*c.Rr[0]+dz*c.Rr[2],yc=dx*c.U[0]+dy*c.U[1]+dz*c.U[2];
    const sx=xc/(zc*c.th*c.asp),sy=yc/(zc*c.th);if(Math.abs(sx)>1.1||Math.abs(sy)>1.1)return null;
    return[(sx+1)/2*c.w,(1-sy)/2*c.h];
  }
  function dibujar(){
    const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;
    const c=camara(w,h);
    if(gl&&(texA||texP)){
      const dpr=Math.min(devicePixelRatio||1,2),W=Math.round(w*dpr),H=Math.round(h*dpr);
      if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
      gl.viewport(0,0,W,H);gl.bindTexture(gl.TEXTURE_2D,texA||texP);
      gl.uniform3f(uni.F,...c.F);gl.uniform3f(uni.Rr,...c.Rr);gl.uniform3f(uni.U,...c.U);
      gl.uniform2f(uni.k,c.th*c.asp,c.th);gl.uniform1f(uni.n0,f.norte*R);gl.uniform1i(uni.t,0);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    }
    ponerMarcas(c);ponerMapa(c);
  }
  function pedir(){sucio=true;if(!raf)raf=requestAnimationFrame(cuadro)}
  function cuadro(t){
    raf=0;const v=vivo();
    if(v){if(ultimo)yaw+=Math.min(t-ultimo,50)*.0032;ultimo=t}else ultimo=0;
    if(v||sucio){sucio=false;dibujar()}
    if(v)raf=requestAnimationFrame(cuadro);
  }
  const pausa=ms=>{quieto=performance.now()+ms;setTimeout(pedir,ms+40)};

  /* Marcas: los otros 360 (botones) y los lotes cercanos con su distancia */
  function armarMarcas(){
    capa.textContent='';marcas=[];
    const alto=f.alto||1.5;
    fotos.forEach(o=>{
      if(o===f)return;const{b,d}=ver(o.u,o.v);const corto=o.nombre.split(',')[0];
      const bt=document.createElement('button');bt.type='button';bt.className='e-tm foto';
      const sm=document.createElement('small');sm.textContent=Math.round(d)+' m';bt.append(corto+' ',sm);
      bt.setAttribute('aria-label','Ir al 360 del '+corto+', a '+Math.round(d)+' metros');
      bt.addEventListener('click',()=>saltar(o));bt.addEventListener('pointerdown',e=>e.stopPropagation());
      capa.append(bt);marcas.push({el:bt,b,p:lim(Math.atan2(1.5-alto,d)/R,-20,6),prio:0,d});
    });
    const propio=f.lotes[0];
    const cerca=Object.entries(D.lotes).map(([id,L])=>({id,...ver(L.l[0],L.l[1])})).filter(x=>x.id===propio||x.d<=140).sort((a,b)=>a.d-b.d).slice(0,7);
    cerca.forEach(x=>{
      const s=document.createElement('span');s.className='e-tm'+(x.id===propio?' aqui':'');s.setAttribute('aria-hidden','true');
      const sm=document.createElement('small');sm.textContent=x.id===propio?'estás aquí':Math.round(x.d)+' m';s.append('Lote '+x.id+' ',sm);
      capa.append(s);marcas.push({el:s,b:x.b,p:lim(Math.atan2(-alto,x.d)/R+4,-28,8),prio:x.id===propio?1:2,d:x.d});
    });
    marcas.sort((a,b)=>a.prio-b.prio||a.d-b.d);
    marcas.forEach(m=>{m.w=m.el.offsetWidth||90;m.h=m.el.offsetHeight||28});
  }
  function ponerMarcas(c){
    const puestos=[];
    marcas.forEach(m=>{
      const q=proyectar(m.b,m.p,c);
      if(!q){m.el.style.visibility='hidden';return}
      let[x,y]=q;
      for(let i=0;i<8;i++){const ch=puestos.find(o=>Math.abs(o.x-x)<(o.w+m.w)/2+6&&Math.abs(o.y-y)<(o.h+m.h)/2+4);if(!ch)break;y=ch.y-(ch.h+m.h)/2-6}
      puestos.push({x,y,w:m.w,h:m.h});
      m.el.style.visibility='';m.el.style.transform='translate3d('+(x-m.w/2).toFixed(1)+'px,'+(y-m.h/2).toFixed(1)+'px,0)';
    });
  }

  /* Minimapa: el plano gira con la vista; tu punto queda al centro mirando hacia arriba */
  function nodo(n,a,p){const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);(p||svg).append(e);return e}
  function armarMapa(){
    svg.textContent='';textos=[];
    mapaG=nodo('g',{});
    nodo('path',{d:D.contorno,class:'co'},mapaG);
    D.calles.forEach(d=>nodo('path',{d,class:'ca'},mapaG));
    for(const id in D.lotes)nodo('path',{d:D.lotes[id].d,class:'lt'+(id===f.lotes[0]?' yo':'')},mapaG);
    for(const id in D.lotes){const[x,y]=D.lotes[id].l;const t=nodo('text',{x,y},mapaG);t.textContent=id;textos.push([t,x,y])}
    fotos.forEach(o=>{if(o===f)return;const c=nodo('circle',{cx:o.u,cy:o.v,r:11,class:'pf'},mapaG);c.addEventListener('click',()=>saltar(o));c.addEventListener('pointerdown',e=>e.stopPropagation())});
    cono=nodo('path',{class:'cono'});
    nodo('circle',{cx:0,cy:0,r:10,class:'yo-p'});
    nM=nodo('text',{class:'n'});nM.textContent='N';
  }
  function ponerMapa(c){
    if(!mapaG)return;const a=yaw+NORTE;
    mapaG.setAttribute('transform','rotate('+(-a).toFixed(2)+') translate('+(-f.u)+' '+(-f.v)+')');
    textos.forEach(([t,x,y])=>t.setAttribute('transform','rotate('+a.toFixed(2)+' '+x+' '+y+')'));
    const h=Math.atan(c.th*c.asp),r=118;
    cono.setAttribute('d','M0 0L'+(-r*Math.sin(h)).toFixed(1)+' '+(-r*Math.cos(h)).toFixed(1)+'A'+r+' '+r+' 0 0 1 '+(r*Math.sin(h)).toFixed(1)+' '+(-r*Math.cos(h)).toFixed(1)+'Z');
    const th=-yaw*R;nM.setAttribute('x',(Math.sin(th)*190).toFixed(1));nM.setAttribute('y',lim(-Math.cos(th)*190,-138,138).toFixed(1));
  }

  async function abrir(o){
    const mio=++turno;
    let img;try{img=await cargar(src(o,true))}catch(e){return}
    if(mio!==turno||!gl)return;
    try{soltarTex();texP=textura(img)}catch(e){sinGL();return}
    el.classList.add('listo');pedir();
    if(maxTex<3072)return;
    let alta;try{alta=await cargar(src(o))}catch(e){return}
    if(mio!==turno||!gl||f!==o)return;
    try{texA=textura(alta);gl.deleteTexture(texP);texP=null}catch(e){}
    pedir();
  }
  async function saltar(o){
    if(o===f||ocupado)return;ocupado=true;pausa(6000);
    const enMarca=capa.contains(document.activeElement);
    const{b}=ver(o.u,o.v);
    el.classList.add('salto');
    const mio=++turno;
    let img;
    try{[img]=await Promise.all([cargar(src(o,true)),new Promise(r=>setTimeout(r,reducir.matches?0:260))])}catch(e){el.classList.remove('salto');ocupado=false;return}
    f=o;yaw=b;pitch=-3;plano.src=src(o,true);lugar.textContent=o.nombre;
    if(gl){try{soltarTex();texP=textura(img)}catch(e){sinGL()}}
    armarMarcas();armarMapa();dibujar();
    if(enMarca)el.focus({preventScroll:true});
    requestAnimationFrame(()=>{el.classList.remove('salto');ocupado=false});
    turno=mio-1;abrir(o);
  }
  function zoom(dir,k){fov=lim(fov*(1+dir*.12*(k||1)),32,96);pausa(5000);pedir()}
  function iniciar(){
    iniciado=true;
    if(el.clientHeight>el.clientWidth)fov=78;
    const c=camara(el.clientWidth||1,el.clientHeight||1),hh=Math.atan(c.th*c.asp)/R;
    const giro=o=>{const v=ver(o.u,o.v);return{b:v.b,dd:((v.b-yaw)%360+540)%360-180}};
    const cerca=fotos.filter(o=>o!==f).map(giro).sort((x,y)=>Math.abs(x.dd)-Math.abs(y.dd))[0];
    if(cerca&&Math.abs(cerca.dd)>hh*.6)yaw=cerca.b-Math.sign(cerca.dd)*hh*.6;
    armarMarcas();armarMapa();
    if(iniciarGL())abrir(f);
    pedir();
  }

  el.addEventListener('pointerdown',e=>{
    if(e.button>0||!gl)return;
    punteros.set(e.pointerId,[e.clientX,e.clientY]);
    try{el.setPointerCapture(e.pointerId)}catch(x){}
    if(punteros.size===2){const[p1,p2]=[...punteros.values()];pinza={d0:Math.hypot(p1[0]-p2[0],p1[1]-p2[1])||1,f0:fov};agarre=null}
    else if(punteros.size===1){agarre={x:e.clientX,y:e.clientY,yaw,pitch};el.classList.add('agarra')}
  });
  el.addEventListener('pointermove',e=>{
    if(!punteros.has(e.pointerId))return;punteros.set(e.pointerId,[e.clientX,e.clientY]);
    if(pinza&&punteros.size>=2){const[p1,p2]=[...punteros.values()];fov=lim(pinza.f0*pinza.d0/(Math.hypot(p1[0]-p2[0],p1[1]-p2[1])||1),32,96);pedir();return}
    if(!agarre)return;const k=fov/(el.clientHeight||1);
    yaw=agarre.yaw-(e.clientX-agarre.x)*k;pitch=lim(agarre.pitch+(e.clientY-agarre.y)*k,-80,80);pedir();
  });
  const suelta=e=>{
    if(!punteros.delete(e.pointerId))return;
    if(punteros.size<2)pinza=null;
    if(punteros.size===1){const[p]=[...punteros.values()];agarre={x:p[0],y:p[1],yaw,pitch}}
    if(!punteros.size){agarre=null;el.classList.remove('agarra');pausa(5000)}
  };
  el.addEventListener('pointerup',suelta);el.addEventListener('pointercancel',suelta);
  el.addEventListener('wheel',e=>{
    const fs=document.fullscreenElement||document.webkitFullscreenElement;
    if(!gl||!(e.ctrlKey||e.metaKey||(fs&&fs.contains(el))))return;
    e.preventDefault();zoom(e.deltaY>0?1:-1,Math.min(Math.abs(e.deltaY),120)/100);
  },{passive:false});
  el.addEventListener('keydown',e=>{
    if(!gl||e.target!==el)return;
    const k=e.key;
    if(k==='ArrowLeft'||k==='ArrowRight')yaw+=(k==='ArrowRight'?1:-1)*Math.max(6,fov*.12);
    else if(k==='ArrowUp'||k==='ArrowDown')pitch=lim(pitch+(k==='ArrowUp'?1:-1)*6,-80,80);
    else if(k==='+'||k==='=')return e.preventDefault(),zoom(-1);
    else if(k==='-'||k==='_')return e.preventDefault(),zoom(1);
    else return;
    e.preventDefault();pausa(5000);pedir();
  });
  el.querySelectorAll('[data-zoom]').forEach(b=>{b.addEventListener('click',()=>zoom(+b.dataset.zoom));b.addEventListener('pointerdown',e=>e.stopPropagation())});
  new IntersectionObserver(es=>{visible=es[es.length-1].isIntersecting;if(visible&&!iniciado)iniciar();pedir()},{threshold:.15}).observe(el);
  new ResizeObserver(()=>{if(iniciado){marcas.forEach(m=>{m.w=m.el.offsetWidth||m.w;m.h=m.el.offsetHeight||m.h});pedir()}}).observe(el);
  el.addEventListener('pausa',pedir);reducir.addEventListener?.('change',pedir);
});

/* Estudio: CRM de ejemplo. Quien visita le escribe al asistente con las respuestas de abajo; la tarjeta se mueve sola y también se arrastra */
document.querySelectorAll('[data-crm]').forEach(r=>{
  const msgs=r.querySelector('[data-msgs]'),opc=r.querySelector('[data-opc]');
  const cols=[...r.querySelectorAll('[data-col]')],col=n=>r.querySelector('[data-col='+n+']');
  const fijas=[...r.querySelectorAll('.e-crm-card')].map(c=>[c,c.parentElement]);
  let timers=[],tarjeta=null,arr=null;
  const ahora=()=>{const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
  const luego=(ms,fn)=>timers.push(setTimeout(fn,reducir.matches?Math.min(ms,250):ms));
  const contar=()=>cols.forEach(c=>{c.querySelector('[data-n]').textContent=c.querySelectorAll('.e-crm-card').length});
  const abajo=()=>{msgs.scrollTop=msgs.scrollHeight};
  function vacio(){const v=document.createElement('div');v.className='e-crm-vacio';v.textContent='Elige un mensaje de abajo y escríbele al asistente de Nu Home, como lo haría un cliente.';msgs.append(v)}
  /* x: {img, alt, titulo} para una foto o una ubicación dentro de la burbuja */
  function burbuja(clase,texto,x){
    msgs.querySelector('.e-crm-vacio')?.remove();
    const p=document.createElement('p');p.className=clase+(x&&x.img?' foto':'');
    if(x&&x.img){const i=new Image(180,120);i.src=x.img;i.alt=x.alt||'';i.width=x.w;i.height=x.h;i.addEventListener('load',abajo);p.append(i)}
    if(x&&x.titulo){const b=document.createElement('b');b.textContent=x.titulo;p.append(b)}
    if(texto){const t=document.createElement('span');t.textContent=texto;p.append(t)}
    const t=document.createElement('time');t.textContent=ahora();p.append(t);msgs.append(p);abajo();
  }
  function responde(texto,sig,x,ms){
    luego(450,()=>{
      const e=document.createElement('p');e.className='a esc';e.setAttribute('aria-label','El asistente está escribiendo');e.innerHTML='<i></i><i></i><i></i>';msgs.append(e);abajo();
      luego(ms||1300,()=>{e.remove();burbuja('a',texto,x);sig&&sig()});
    });
  }
  function opciones(lista,titulo){
    opc.textContent='';const s=document.createElement('span');s.textContent=titulo||'Escríbele como cliente';opc.append(s);
    lista.forEach(([txt,fn])=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.addEventListener('click',()=>{opc.querySelectorAll('button').forEach(x=>x.disabled=true);fn(txt)});opc.append(b)});
  }
  function mover(card,dest,antes){
    const a=card.getBoundingClientRect();
    dest.insertBefore(card,antes===undefined?dest.querySelector('.e-crm-ct').nextSibling:antes);contar();
    if(reducir.matches)return;
    const b=card.getBoundingClientRect();
    card.animate([{transform:'translate('+(a.left-b.left)+'px,'+(a.top-b.top)+'px)'},{transform:'none'}],{duration:650,easing:'cubic-bezier(.65,0,.35,1)'});
  }
  function colEn(x,y){return cols.find(c=>{const q=c.getBoundingClientRect();return x>=q.left&&x<=q.right&&y>=q.top&&y<=q.bottom})}
  function preparar(card){
    card.tabIndex=0;
    card.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button>0)return;e.preventDefault();arr={card,x0:e.clientX,y0:e.clientY,movio:false};try{card.setPointerCapture(e.pointerId)}catch(x){}});
    card.addEventListener('pointermove',e=>{
      if(!arr||arr.card!==card)return;const dx=e.clientX-arr.x0,dy=e.clientY-arr.y0;
      if(!arr.movio&&Math.hypot(dx,dy)<4)return;arr.movio=true;card.classList.add('arrastra');
      card.style.transform='translate('+dx+'px,'+dy+'px) rotate(1.5deg)';
      const c=colEn(e.clientX,e.clientY);cols.forEach(x=>x.classList.toggle('sobre',x===c&&x!==card.parentElement));
    });
    const fin=e=>{
      if(!arr||arr.card!==card)return;const movio=arr.movio;arr=null;cols.forEach(x=>x.classList.remove('sobre'));
      if(!movio)return;
      const a=card.getBoundingClientRect();card.classList.remove('arrastra');card.style.transform='';
      const c=colEn(e.clientX,e.clientY);
      if(c){const antes=[...c.querySelectorAll('.e-crm-card')].find(x=>x!==card&&x.getBoundingClientRect().top+x.offsetHeight/2>e.clientY)||null;c.insertBefore(card,antes);contar()}
      if(reducir.matches)return;const b=card.getBoundingClientRect();
      card.animate([{transform:'translate('+(a.left-b.left)+'px,'+(a.top-b.top)+'px)'},{transform:'none'}],{duration:280,easing:'cubic-bezier(.16,1,.3,1)'});
    };
    card.addEventListener('pointerup',fin);card.addEventListener('pointercancel',fin);
    card.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();const j=cols.indexOf(card.parentElement)+d;if(j<0||j>=cols.length)return;mover(card,cols[j]);card.focus({preventScroll:true})});
  }
  function nueva(){
    tarjeta=document.createElement('article');tarjeta.className='e-crm-card marca';
    tarjeta.innerHTML='<img src="assets/estudio/nh-rapel-m.webp" alt="" width="180" height="120" draggable="false"><b>Tú</b><span data-linea>Casa Rapel, escribió por WhatsApp</span><span class="e-crm-res" data-resumen hidden></span>';
    preparar(tarjeta);col('nuevo').querySelector('.e-crm-ct').after(tarjeta);contar();
    if(!reducir.matches)tarjeta.animate([{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.16,1,.3,1)'});
  }
  function resumen(txt,sumar){const s=tarjeta&&tarjeta.querySelector('[data-resumen]');if(!s)return;s.hidden=false;s.textContent=sumar&&s.textContent?s.textContent+' '+txt:txt}
  function marcar(){if(!tarjeta)return;tarjeta.classList.add('marca');const t=tarjeta;luego(2600,()=>t.classList.remove('marca'))}
  /* Guion de ejemplo con datos reales de Nu Home: la Casa Rapel (81,6 m², 3 dormitorios) y el showroom de Paine */
  function inicio(){
    opciones([['Hola, vi la Casa Rapel en Instagram',t=>{
      burbuja('c',t);nueva();
      responde('¡Hola! Qué bueno que te gustó. Te la muestro:',()=>responde('Casa Rapel: 81,6 m² y 3 dormitorios. En nuestro showroom de Paine puedes recorrer casas piloto y ver las terminaciones. ¿Te gustaría venir?',()=>{
        if(tarjeta){mover(tarjeta,col('conversa'));tarjeta.querySelector('[data-linea]').textContent='Casa Rapel, conversando por WhatsApp';resumen('Le interesa la Casa Rapel.');marcar()}
        opciones([['Sí, ¿puedo ir el sábado?',sabado]]);
      },{img:'assets/estudio/nh-rapel.webp',alt:'Casa Rapel',w:480,h:322},900));
    }]]);
  }
  function sabado(t){
    burbuja('c',t);
    responde('¡Claro! El sábado tengo horas a las 11:00 y a las 16:00. ¿Cuál te acomoda?',()=>opciones([['A las 11:00',()=>agenda('11:00','mañana')],['A las 16:00',()=>agenda('16:00','tarde')]]));
  }
  function agenda(h,parte){
    burbuja('c','A las '+h+', porfa');
    responde('Listo, quedaste agendado para el sábado a las '+h+' en el showroom. El viernes te mando un recordatorio.',()=>{
      if(tarjeta){mover(tarjeta,col('visita'));tarjeta.querySelector('[data-linea]').textContent='Sábado, '+h+'. Agendó el asistente';resumen('Visita al showroom el sábado en la '+parte+'.',true);marcar()}
      opciones([['¿Me mandas la ubicación?',ubicacion]]);
    });
  }
  function ubicacion(t){
    burbuja('c',t);
    responde('Paine, Región Metropolitana',()=>responde('Te esperamos el sábado. Cualquier duda, me escribes por aquí.',()=>{
      resumen('Pidió la ubicación.',true);marcar();
      opciones([['Volver a empezar',reiniciar]],'Listo: la tarjeta quedó en «Visita al showroom», con su resumen para el equipo.');
    },null,900),{img:'assets/estudio/nh-showroom.webp',alt:'Entrada del showroom de Nu Home',w:560,h:280,titulo:'Showroom Nu Home'});
  }
  function reiniciar(){
    timers.forEach(clearTimeout);timers=[];tarjeta?.remove();tarjeta=null;
    msgs.textContent='';vacio();fijas.forEach(([c,p])=>p.append(c));contar();inicio();
  }
  fijas.forEach(([c])=>preparar(c));
  r.closest('.e-v-pan')?.querySelector('[data-crm-reinicio]')?.addEventListener('click',reiniciar);
  vacio();contar();inicio();
});

/* Estudio: sitio conectado. El sitio de Fundos Inmobiliaria con el plano real de Malalcahuello (el mismo del tour 360)
   y Fundos 360, su CRM: el formulario del sitio crea el lead, el de Meta llega con su campaña y el lote que se
   reserva en el CRM aparece reservado en el plano. La disponibilidad es de ejemplo */
document.querySelectorAll('[data-sitio]').forEach(r=>{
  const q=s=>r.querySelector(s);
  const fuente=document.querySelector('#e-tour script[type="application/json"]');if(!fuente)return;
  const D=JSON.parse(fuente.textContent),IDS=Object.keys(D.lotes).map(Number).sort((a,b)=>a-b);
  const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const VENDIDOS=new Set([19,26,29,49]),META=['Ignacio Pardo','Valentina Soto','Rodrigo Lagos'],ESTADO={d:'disponible',r:'reservado',v:'vendido'};
  const form=q('[data-form]'),nota=q('[data-nota]'),aviso=q('[data-aviso]'),meta=q('[data-meta]');
  const nombre=form.elements.namedItem('nombre');
  /* El plano: contorno, camino y lotes, recortado a los lotes */
  const NS='http://www.w3.org/2000/svg';
  const nodo=(n,a,p)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);p.append(e);return e};
  const svg=nodo('svg',{viewBox:'96 466 604 722','aria-label':'Plano de lotes de Malalcahuello'},q('[data-plano]'));
  const pat=nodo('pattern',{id:'e-sit-raya',width:6,height:6,patternUnits:'userSpaceOnUse',patternTransform:'rotate(45)'},nodo('defs',{},svg));
  nodo('rect',{width:6,height:6,fill:'#3A4A3F'},pat);nodo('rect',{width:2.2,height:6,fill:'#C9C2B4'},pat);
  nodo('path',{d:D.contorno,class:'co'},svg);
  D.calles.forEach(d=>nodo('path',{d,class:'ca'},svg));
  const lt={},tx={};
  IDS.forEach(n=>{lt[n]=nodo('path',{d:D.lotes[n].d,'data-l':n},svg)});
  IDS.forEach(n=>{const[x,y]=D.lotes[n].l;tx[n]=nodo('text',{x,y,'aria-hidden':'true'},svg);tx[n].textContent=n});
  let st;
  const inicio=()=>({res:new Set([21,31]),sel:null,recien:null,meta:0,id:3,leads:[
    {id:1,nom:'Tomás Fuentes',det:'Lote 24, desde el sitio, ayer',lote:24,col:'nuevo'},
    {id:2,nom:'Camila Rojas',det:'Lote 21, reservado el lunes',lote:21,col:'res'},
    {id:3,nom:'Martín Araya',det:'Lote 31, reservado el martes',lote:31,col:'res'}]});
  const estado=n=>VENDIDOS.has(n)?'v':st.res.has(n)?'r':'d';
  const decir=(t,ok)=>{nota.textContent=t;nota.classList.toggle('ok',!!ok)};
  function pintarSitio(){
    const libres=IDS.filter(n=>estado(n)==='d').length;
    q('[data-quedan]').textContent=libres?'Quedan '+libres+' de '+IDS.length+' lotes disponibles':'No quedan lotes disponibles';
    IDS.forEach(n=>{
      const e=estado(n),p=lt[n];
      p.setAttribute('class','lt '+e+(st.sel===n?' sel':'')+(st.recien===n?' recien':''));tx[n].setAttribute('class',e);
      p.setAttribute('aria-label','Lote '+n+', '+ESTADO[e]);
      if(e==='d'){p.setAttribute('role','button');p.setAttribute('tabindex','0');p.setAttribute('aria-pressed',String(st.sel===n))}
      else{p.setAttribute('role','img');p.removeAttribute('tabindex');p.removeAttribute('aria-pressed')}
    });
    form.hidden=st.sel===null;
    if(st.sel!==null)q('[data-form-t]').textContent='Lote '+st.sel;
  }
  function pintarCrm(){
    const card=l=>'<article class="e-sit-card'+(l.marca?' marca':'')+'"><b>'+esc(l.nom)+'</b><span'+(l.meta?' class="meta"':'')+'>'+esc(l.det)+'</span>'+(l.col==='nuevo'&&l.lote&&estado(l.lote)==='d'?'<button type="button" data-r="'+l.id+'">Reservar lote '+l.lote+'</button>':'')+'</article>';
    ['nuevo','res'].forEach(c=>{const ls=st.leads.filter(l=>l.col===c).reverse();q('[data-c='+c+']').innerHTML=ls.map(card).join('');q('[data-n='+c+']').textContent=ls.length});
    meta.disabled=st.meta>=META.length;meta.textContent=meta.disabled?'Ya llegaron los de hoy':'Llega un lead de Meta';
  }
  const marcar=l=>{st.leads.forEach(x=>{x.marca=x===l})};
  function reiniciar(){st=inicio();nombre.value='Josefa Muñoz';decir('Toca un lote dorado del plano.');aviso.textContent='';pintarSitio();pintarCrm()}
  function elegir(n){
    if(estado(n)!=='d')return;
    st.sel=n;st.recien=null;decir('');pintarSitio();lt[n].focus({preventScroll:true});
    const b=form.getBoundingClientRect();if(b.bottom>innerHeight)form.scrollIntoView({block:'nearest',behavior:reducir.matches?'auto':'smooth'});
  }
  svg.addEventListener('click',e=>{const p=e.target.closest('[data-l]');if(p)elegir(+p.dataset.l)});
  svg.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const p=e.target.closest('[data-l]');if(!p)return;e.preventDefault();elegir(+p.dataset.l)});
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const nom=(nombre.value.trim()||'Josefa Muñoz').slice(0,40),lote=st.sel,l={id:++st.id,nom,det:'Lote '+lote+', desde el sitio, recién',lote,col:'nuevo'};
    st.leads.push(l);marcar(l);st.sel=null;
    aviso.textContent='Entró el lead de '+nom+' por el lote '+lote+', con origen «Sitio web».';
    decir('Listo, '+nom.split(' ')[0]+'. Te llamamos hoy.',true);
    pintarSitio();pintarCrm();
    q('[data-r="'+l.id+'"]')?.focus({preventScroll:true});
  });
  q('[data-c=nuevo]').addEventListener('click',e=>{
    const b=e.target.closest('[data-r]');if(!b)return;
    const l=st.leads.find(x=>x.id===+b.dataset.r);if(!l)return;
    l.col='res';l.det='Lote '+l.lote+', reservado recién';marcar(l);st.res.add(l.lote);st.recien=l.lote;
    if(st.sel===l.lote)st.sel=null;
    aviso.textContent='Reservaste el lote '+l.lote+' en Fundos 360. En el plano del sitio ya aparece reservado.';
    decir('El lote '+l.lote+' se acaba de reservar.',true);
    pintarSitio();pintarCrm();
  });
  meta.addEventListener('click',()=>{
    if(st.meta>=META.length)return;
    const l={id:++st.id,nom:META[st.meta++],det:'Campaña Malalcahuello, desde Meta',lote:null,col:'nuevo',meta:true};
    st.leads.push(l);marcar(l);
    aviso.textContent='Entró el lead de '+l.nom+' desde tu anuncio en Meta, con su campaña.';
    pintarCrm();
  });
  r.closest('.e-v-pan')?.querySelector('[data-sitio-reinicio]')?.addEventListener('click',reiniciar);
  reiniciar();
});

/* Estudio: Rumbo de verdad dentro del celular. La app corre en modo local (rumbo-demo/) con una cuenta de ejemplo
   que se rehace cada vez que se abre; la página solo le pide ir a una pantalla, cambiar el tema o cerrar el día,
   y marca los pasos cuando la app avisa que se hicieron */
document.querySelectorAll('[data-rumbo]').forEach(rb=>{
  const pan=rb.closest('.e-v-pan'),pant=rb.querySelector('.e-rb-pant'),aviso=rb.querySelector('[data-rb-aviso]'),vivo=rb.querySelector('[data-rb-vivo]'),est=rb.querySelector('[data-rb-estrellas]');
  const ANCHO=375,NOMBRE={habito:'Marca un hábito',tarea:'Tacha una tarea',cierre:'Cierra el día',estrellas:'Mira tus estrellas'};
  const estTexto=est.textContent;
  let fr=null,listo=false,base=null,antes=null,espera=0,mas=0;
  const hecho={};
  function medir(){
    if(!fr)return;const w=pant.clientWidth,h=pant.clientHeight;if(!w||!h)return;
    const s=w/ANCHO;fr.style.width=ANCHO+'px';fr.style.height=(h/s)+'px';fr.style.transform='scale('+s+')';
  }
  function marcar(k,on){
    if(!!hecho[k]===on)return;hecho[k]=on;
    const b=rb.querySelector('[data-paso="'+k+'"]');b.parentNode.classList.toggle('hecho',on);b.querySelector('[data-sr-hecho]').hidden=!on;
    if(on)vivo.textContent='Hecho: '+NOMBRE[k]+'.';
  }
  function limpiar(){Object.keys(NOMBRE).forEach(k=>marcar(k,false));vivo.textContent='';est.textContent=estTexto;base=null;antes=null}
  function arrancar(){
    listo=false;limpiar();pant.classList.remove('viva');aviso.hidden=true;
    if(!fr){
      fr=document.createElement('iframe');fr.className='e-rb-app';fr.title='Rumbo con una cuenta de ejemplo';
      pant.appendChild(fr);new ResizeObserver(medir).observe(pant);
    }
    fr.classList.remove('lista');fr.src='assets/estudio/rumbo-demo/index.html?nuevo=1';medir();
    clearTimeout(espera);espera=setTimeout(()=>{if(!listo)aviso.hidden=false},25000);
  }
  function pedir(d){if(fr&&listo)fr.contentWindow.postMessage(d,location.origin==='null'?'*':location.origin)}
  addEventListener('message',e=>{
    if(!fr||e.source!==fr.contentWindow||!e.data||typeof e.data!=='object')return;
    const d=e.data;
    if(d.rumboDemo==='listo'){listo=true;clearTimeout(espera);aviso.hidden=true;fr.classList.add('lista');pant.classList.add('viva');limpiar();return}
    if(d.rumboDemo!=='estado')return;
    const n=x=>typeof x==='number'&&isFinite(x)?x:0;
    if(!base)base={hab:n(d.hab),tar:n(d.tar)};
    if(n(d.hab)>base.hab)marcar('habito',true);
    if(n(d.tar)>base.tar)marcar('tarea',true);
    if(d.cerrado===true)marcar('cierre',true);
    if(d.ruta==='recompensas')marcar('estrellas',true);
    const e1=n(d.estrellas);
    if(antes!==null&&e1>antes){
      est.textContent='Ahora lleva '+e1.toLocaleString('es-CL')+' estrellas ';const m=document.createElement('span');m.className='e-rb-mas';m.textContent='+'+(e1-antes).toLocaleString('es-CL');est.append(m);
      clearTimeout(mas);mas=setTimeout(()=>m.remove(),2600);
    }else if(antes===null)est.textContent='Camila lleva '+e1.toLocaleString('es-CL')+' estrellas.';
    antes=e1;
    const dia=d.tema==='norte';rb.querySelectorAll('[data-modo]').forEach(x=>x.setAttribute('aria-pressed',String((x.dataset.modo==='dia')===dia)));
  });
  rb.querySelectorAll('[data-ir]').forEach(x=>x.addEventListener('click',()=>pedir({rumboDemo:'ir',ruta:x.dataset.ir})));
  rb.querySelector('[data-cerrar]').addEventListener('click',()=>pedir({rumboDemo:'cerrar'}));
  rb.querySelectorAll('[data-modo]').forEach(x=>x.addEventListener('click',()=>{
    rb.querySelectorAll('[data-modo]').forEach(y=>y.setAttribute('aria-pressed',String(y===x)));
    pedir({rumboDemo:'tema',tema:x.dataset.modo==='dia'?'norte':'norte-noche'});
  }));
  pan.querySelector('[data-rb-reinicio]').addEventListener('click',arrancar);
  // La app (unos 4 MB) se carga recién cuando se abre su pestaña
  new IntersectionObserver((es,io)=>{if(es[es.length-1].isIntersecting&&!fr){io.disconnect();arrancar()}},{rootMargin:'200px'}).observe(rb);
});

/* Botones Pausar: detienen el video, el giro del 360 o la animación del CRM */
document.querySelectorAll('[data-pausa]').forEach(b=>{
  const t=document.getElementById(b.dataset.pausa);if(!t)return;
  b.addEventListener('click',()=>{
    const on=!t.dataset.pausa;if(on)t.dataset.pausa='1';else delete t.dataset.pausa;
    b.setAttribute('aria-pressed',String(on));b.textContent=on?'Reproducir':'Pausar';
    if(t.tagName==='VIDEO'){if(on)t.pause();document.dispatchEvent(new Event('biplot:videos'))}else t.dispatchEvent(new Event('pausa'));
  });
});
})();
