// Del plano 2D al modelo 3D: la página abre con el plano, lo levanta y deja girarlo, cortarlo, caminarlo, probar cambios y anotar lo que no convence.
import{casa}from'./motor.js';
import{CONTACTO,TEXTOS,GRUPOS,EXTRAS,HORAS}from'./opciones.js';
import{pinta,lee}from'./plano.js';
import{abreAR}from'./ar.js';
const $=i=>document.getElementById(i),{U,cam,cv}=casa,quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,PI=Math.PI,cuerpo=document.body,clases=cuerpo.classList,NS='http://www.w3.org/2000/svg';
const estado={corte:'todo',hora:0,sel:GRUPOS.map(()=>0),extra:EXTRAS.map(()=>false)};
let vista='plano';const repinta=()=>casa.cambio();

// ---------- luz del día
const LUZ=[
 {e:[1,1,1],i:[1,1,1],ci:[1,1,1],k:0,c0:[1.15,1.2,1.3],c1:[1.5,1.6,1.8],real:3.2,ex:1},
 {e:[1.02,.60,.36],i:[1.0,.78,.55],ci:[2.6,1.1,.42],k:.55,c0:[1.0,.66,.48],c1:[1.5,.86,.55],real:3.2,ex:1},
 {e:[.055,.075,.15],i:[1.0,.74,.46],ci:[.05,.09,.22],k:.8,c0:[.020,.030,.066],c1:[.010,.016,.04],real:3.0,ex:.75}];
function luz(){const l=LUZ[estado.hora],r=vista==='camina'?1:l.real;U.amE=l.e;U.amI=l.i.map(v=>v*r);U.ciB=l.ci;U.ciK=l.k;U.c0=l.c0;U.c1=l.c1;casa.exMax=l.ex;if(vista!=='camina')casa.extF(l.ex);cuerpo.dataset.hora=estado.hora;repinta()}

// ---------- revisión: lugar por lugar, qué se queda así y qué se cambia
let rev={};const LUG=casa.PLA,nombre=k=>{const[n,t]=k.split('|');return LUG[1-n].some(l=>l[0]===t)?`${t} (${+n?'2º':'1er'} piso)`:t},wa=t=>`https://wa.me/${CONTACTO}?text=`+encodeURIComponent(t);
const empaca=()=>{const L=Object.entries(rev).map(([k,t])=>{const[n,s]=k.split('|');return[+n,LUG[n].findIndex(l=>l[0]===s),t]});return L.length?btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(L)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''):''};
const abre=r=>{try{const L=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(r.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)))),R={};for(const[n,i,t]of L)if(LUG[n]?.[i])R[n+'|'+LUG[n][i][0]]=String(t).slice(0,240);rev=R;return Object.keys(R).length>0}catch{return false}};
// cada tour guarda la suya en el equipo. Si el link trae otra, se muestra la del link y la guardada no se toca
const LLAVE='biplot-revision:'+raiz(),guardada=()=>{try{return Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem(LLAVE))||{}).filter(([k,t])=>typeof t==='string'&&LUG[k.split('|')[0]]?.some(l=>l[0]===k.split('|')[1])))}catch{return{}}};
let propia=null;const borra={};$('otra').lastElementChild.onclick=()=>{rev=propia;propia=null;guarda()};
let lug=null;casa.alEntrar=(l,n)=>{lug=l?n+'|'+l[0]:null;if(l)$('lugar').textContent=l[0];$('aqui').classList.toggle('fuera',!l);botones()};
const botones=()=>{$('si').setAttribute('aria-pressed',rev[lug]==='');$('cambio').setAttribute('aria-pressed',!!rev[lug])};
$('si').onclick=()=>{if(!lug)return;if(rev[lug]==='')delete rev[lug];else{if(rev[lug])borra[lug]=rev[lug];rev[lug]=''}guarda()};
$('cambio').onclick=()=>lug&&anota(lug);
let anotando=null;const nota=$('nota');function anota(k){anotando=k;document.exitPointerLock?.();$('notat').textContent=nombre(k)+': ¿qué cambiarías?';$('notax').value=rev[k]||borra[k]||'';nota.returnValue='';nota.showModal()}
nota.addEventListener('close',()=>{if(nota.returnValue!=='si')return;const t=$('notax').value.trim();if(t)rev[anotando]=t;else delete rev[anotando];guarda();if(t)casa.avisa('Anotado. Queda en tu revisión.',2600)});
function guarda(){if(!propia)try{localStorage.setItem(LLAVE,JSON.stringify(rev))}catch{}botones();revision();panel()}
function revision(){
  const K=Object.keys(rev),u=$('notas');$('revision').hidden=!K.length&&!propia;$('envia').hidden=!K.length;$('otra').hidden=!propia;u.textContent='';for(const k of K){const li=document.createElement('li'),b=document.createElement('button'),t=document.createElement('b');li.className=rev[k]?'cambia':'si';t.textContent=nombre(k);b.append(t);if(rev[k]){const s=document.createElement('span');s.textContent=rev[k];b.append(s)}b.onclick=()=>anota(k);li.append(b);u.append(li)}
  // las marcas van sobre el mismo plano
  for(const n of[0,1]){const s=$('h'+(n+1)).querySelector('svg');if(!s)continue;s.querySelector('.marcas')?.remove();const g=document.createElementNS(NS,'g');g.setAttribute('class','marcas');g.setAttribute('stroke','none');let i=0;
    for(const k of K){if(+k[0]!==n)continue;const l=LUG[n].find(l=>l[0]===k.slice(2));if(!l)continue;if(rev[k])i++;g.insertAdjacentHTML('beforeend',`<g class="t marca${rev[k]?'':' si'}" data-p="${Math.round(l[3]*100-46)} ${Math.round(l[2]*100+46)}"><circle r="29"/>${rev[k]?`<text y="12">${i}</text>`:'<path d="M-12 1l8 9L13-9"/>'}</g>`)}s.append(g)}
  $('lamina').dataset.v='';if(P.si)sigue();for(const r of RL)r.b.classList.toggle('cambia',!!rev[r.k]);
}

// ---------- panel: probar cambios
const material=(g,i)=>casa.material(g.m,g.o[i][2]),op=$('opciones');
{const f=document.createElement('fieldset');f.innerHTML='<legend>Momento del día</legend><div class="seg">'+HORAS.map((h,i)=>`<button type="button" data-h="${i}">${h[0]}</button>`).join('')+'</div>';op.append(f)}
GRUPOS.forEach((g,k)=>{const f=document.createElement('fieldset');f.innerHTML=`<legend>${g.t} <span></span></legend><div class="mues">`+g.o.map((o,i)=>`<button type="button" data-g="${k}" data-i="${i}" style="--m:${o[1]}" aria-label="${o[0]}" title="${o[0]}"></button>`).join('')+'</div>';op.append(f)});
{const f=document.createElement('fieldset');f.innerHTML=EXTRAS.map((e,i)=>`<label class="extra"><input type="checkbox" data-e="${i}">${e[1]}</label>`).join('');op.append(f)}
const codigo=()=>estado.sel.join('')+estado.extra.map(e=>e?1:0).join('')+estado.hora;function raiz(){return new URL('./',location.href).href}
const consulta=(notas=true)=>{const c=codigo(),r=notas&&empaca(),q=[/^0+$/.test(c)?'':'c='+c,r&&'r='+r].filter(Boolean).join('&');return q?'?'+q:''},enlace=()=>raiz()+consulta();
const probado=()=>[...GRUPOS.map((g,k)=>estado.sel[k]?`• ${g.t}: ${g.o[estado.sel[k]][0]}`:''),...EXTRAS.map((e,i)=>estado.extra[i]?'• '+e[1]:'')].filter(Boolean);
function panel(){
  for(const b of op.querySelectorAll('[data-h]'))b.setAttribute('aria-pressed',+b.dataset.h===estado.hora);
  for(const b of op.querySelectorAll('[data-g]'))b.setAttribute('aria-pressed',estado.sel[b.dataset.g]===+b.dataset.i);
  op.querySelectorAll('.mues').forEach((m,k)=>{m.previousElementSibling.lastElementChild.textContent=GRUPOS[k].o[estado.sel[k]][0]});
  for(const c of op.querySelectorAll('[data-e]'))c.checked=estado.extra[c.dataset.e];
  const p=probado();$('wa').href=wa(TEXTOS.envia);
  // los computadores no abren WhatsApp con mensajes muy largos: en ese caso las notas van solo escritas, no repetidas dentro del link
  const m=l=>wa([`Mi revisión de ${TEXTOS.proyecto}:`,...Object.entries(rev).map(([k,t])=>t?`✎ ${nombre(k)}: ${t}`:`✓ ${nombre(k)}: así lo quiero`),...(p.length?['','Terminaciones que me gustaron:',...p]:[]),'',l].join('\n')),e=m(enlace());$('envia').href=e.length<1900?e:m(raiz()+consulta(false));
  history.replaceState(null,'',location.pathname+consulta()+location.hash);
}
op.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.h){estado.hora=+b.dataset.h;luz()}else{const k=+b.dataset.g;estado.sel[k]=+b.dataset.i;material(GRUPOS[k],estado.sel[k]);if(vista==='maqueta'){if(k>1&&estado.corte==='todo')corta('2');else if(k<2&&estado.corte!=='todo')corta('todo')}}if(vista==='plano'){modo('maqueta');if(b.dataset.g>1)P.luego=null}panel()});
op.addEventListener('change',e=>{const i=e.target.dataset.e;if(i==null)return;estado.extra[i]=e.target.checked;if(EXTRAS[i][0]==='solar'){U.solar=e.target.checked;if(vista==='plano')modo('maqueta');else if(vista==='maqueta'&&e.target.checked){corta('todo');meta.el=.95}}panel();repinta()});
$('compartir').onclick=async()=>{const t=enlace();try{if(casa.tactil&&navigator.share)await navigator.share({title:TEXTOS.proyecto+' en 3D',url:t});else{await navigator.clipboard.writeText(t);casa.avisa('Link copiado. Se abre con tus mismos cambios.')}}catch(e){if(e.name!=='AbortError')prompt('Copia este link:',t)}};
$('asa').onclick=()=>{const a=$('panel').classList.toggle('abierto');clases.toggle('panelabierto',a);$('asa').setAttribute('aria-expanded',a);if(!P.si){const{vx,vy,r}=modeloCam(estado.corte);Object.assign(meta,{vx,vy,r})}else if(marco().acostada)Object.assign(meta,planoCam());if(vista==='camina')lente();tapa()};
// lo que cubre el panel no se dibuja
function tapa(){const p=$('panel'),r=p.getBoundingClientRect();casa.tapa(!marco().chica||p.classList.contains('abierto')?{x:r.x,y:r.y,w:r.width,h:r.height,radio:20}:null)}

// ---------- cámara de afuera
const LL=['az','el','r','x','y','z','vx','vy'],O={az:-PI/2,el:1.5707,r:40,x:12,y:-6,z:0,vx:0,vy:0},meta={...O},vO=Object.fromEntries(LL.map(q=>[q,0])),ALT={todo:7.2,2:5.15,1:2.42},NC={todo:0,2:1,1:2},TG=Math.tan(17*PI/180);
// P: el plano y sus etapas. si: va hacia el plano; fija: el plano está puesto y quieto; c: altura de corte; onda: hasta dónde llegó el color; hoja y tinta: papel y líneas
const P={si:true,fija:true,piso:1,t:0,c:0,vc:0,c2:0,v2:0,onda:-4,hoja:1,tinta:1,suave:0,luego:null},PLZ=[[0,.02],[3.02,3.045]];
let listo=false,gira=0,girado=0,mano=0,iz=0,ie=0,ua=0,ulA='',giro=0;
const ancho=()=>marco().lado;
const limEl=v=>Math.max(.08,Math.min(1.5,v)),lim=(v,a,b)=>Math.max(a,Math.min(b,v));
// desde donde se lo mire, el modelo entra completo y centrado en la parte libre de la pantalla: se calcula con sus esquinas
const libre=()=>{const m=marco(),t=m.acostada?50:m.chica?62:90,b=m.bajo+(m.intro||clases.contains('panelabierto')?14:m.acostada?8:m.chica?64:84),h=Math.max(120,m.h-b-t);return{w:Math.max(160,m.w-m.lado-(m.chica?26:84)),h,cx:(m.w-m.lado)/2,cy:t+h/2}};
const TX=11.6,TY=-5.7,TZ={todo:1.9,2:2.6,1:.4},PT=[[-.43,.42,-.96],[24.33,.42,-.96],[-.43,-12.38,-.96],[24.33,-12.38,-.96],[0,0,2.7],[0,-11.9,2.2],[23.9,0,3.1],[23.9,-11.9,3.1]],AC={todo:6.4,2:5.15,1:2.42};
const calza=(c,az,el,L)=>{const a=Math.sin(az),b=Math.cos(az),s=Math.sin(el),k=Math.cos(el),f=innerHeight/(2*TG),V=[...PT,...[4.4,17.7].flatMap(x=>[-.9,-9.2].map(y=>[x,y,AC[c]]))].map(([x,y,z])=>{x-=TX;y-=TY;z-=TZ[c];return[y*b-x*a,z*k-(x*b+y*a)*s,(x*b+y*a)*k+z*s]});
 let r=40,X=0,Y=0;for(let i=0;i<9;i++){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[u,v,d]of V){const q=f/Math.max(4,r-d);x0=Math.min(x0,u*q);x1=Math.max(x1,u*q);y0=Math.min(y0,v*q);y1=Math.max(y1,v*q)}X=(x0+x1)/2;Y=(y0+y1)/2;r*=Math.max((x1-x0)/L.w,(y1-y0)/L.h)}return{r:lim(r,16,125),X,Y}};
// al girar, la distancia cambia con suavidad: nunca se acerca más de un tercio respecto del lado más largo
let peorK='',peorR=0;const justa=(c,az,el)=>{const L=libre(),k=c+el.toFixed(2)+L.w+','+L.h;if(k!==peorK){peorK=k;peorR=0;for(let i=0;i<8;i++)peorR=Math.max(peorR,calza(c,i*PI/8,el,L).r)}const j=calza(c,az,el,L),r=Math.max(j.r,peorR*.7),q=j.r/r;return{r,vx:innerWidth/2-L.cx+j.X*q,vy:innerHeight/2-L.cy-j.Y*q}};
let aj=null;const sigueGiro=()=>{const j=justa(estado.corte,meta.az,meta.el);if(aj)Object.assign(meta,{r:lim(meta.r*j.r/aj.r,11,125),vx:j.vx,vy:j.vy});aj=j};
const igualGiro=a=>a+2*PI*Math.round((O.az-a)/(2*PI));
const planoCam=()=>{const e=encuadra();return{az:igualGiro(e.v?-PI:-PI/2),el:1.5707,r:innerHeight/(2*TG*e.s),x:e.x,y:-e.y,z:PLZ[P.piso-1][1],vx:innerWidth/2-e.cx,vy:innerHeight/2-e.cy}};
const modeloCam=(c,el=c==='todo'?Math.min(meta.el,.5):lim(meta.el,.98,1.5))=>(aj=justa(c,meta.az,el),{x:TX,y:TY,z:TZ[c],...aj,el});
function camara(){O.el=Math.min(O.el,1.5707);const c=Math.cos(O.el),p=cam.pos;cam.near=.5;cam.fov=34;cam.vis={x:O.vx,y:O.vy,w:innerWidth,h:innerHeight};p[0]=O.x+Math.cos(O.az)*c*O.r;p[1]=O.y+Math.sin(O.az)*c*O.r;p[2]=O.z+Math.sin(O.el)*O.r;cam.mira(O.x,O.y,O.z)}
// el plano de la página, puesto justo donde lo ve la cámara
const sigue=()=>ubicaPlano({cx:innerWidth/2-O.vx,cy:innerHeight/2-O.vy,s:innerHeight/(2*TG*O.r),x:O.x,y:-O.y,v:Math.abs(Math.sin(O.az))<.5?1:0});
// resorte sin rebote: parte y llega suave, y sigue la mano de cerca
const cae=(x,v,m,w,dt,s=2e-5)=>{const d=x-m;if(Math.abs(d)<s&&Math.abs(v)<s*4)return[m,0];const e=Math.exp(-w*dt),t=(v+w*d)*dt;return[m+(d+t)*e,(v-w*t)*e]},resorte=(q,w,dt)=>{[O[q],vO[q]]=cae(O[q],vO[q],meta[q],w,dt)};
const paraGiro=()=>{gira=0},s_=v=>v*v*(3-2*v),va=(q,m,v,dt)=>{const d=m-P[q];if(d)P[q]=Math.abs(d)<=v*dt?m:P[q]+Math.sign(d)*v*dt};
const marca=()=>{for(const b of $('pisos').children)b.setAttribute('aria-pressed',b.dataset.corte===(P.si?String(P.piso):estado.corte))},enModo=m=>{for(const b of $('modos').children)b.setAttribute('aria-pressed',b.dataset.ir===m);cuerpo.dataset.modo=m};
// un piso cortado se muestra orientado como el plano: acostado o parado, según cómo quede más grande en la pantalla
const comoPlano=c=>[-PI/2-.32,-PI+.32].map(a=>[calza(c,a,.98,libre()).r,a]).sort((a,b)=>a[0]-b[0])[0][1];
function corta(c){finIntro();P.luego=null;if(estado.corte==='todo'&&c!=='todo')meta.az=igualGiro(comoPlano(c));estado.corte=c;mano=iz=ie=0;P.suave=0;Object.assign(meta,modeloCam(c));marca();paraGiro();rotulos();repinta()}
$('pisos').onclick=e=>{const b=e.target.closest('button');if(!b||P.luego&&P.t<.6)return;if(P.si)cambiaHoja(+b.dataset.corte);else corta(b.dataset.corte)};
const hojas=()=>{for(const n of[1,2])$('h'+n).classList.toggle('ve',n===P.piso)};
function cambiaHoja(n){P.piso=n;P.c=P.c2=PLZ[n-1][0];P.vc=P.v2=0;mano=0;zona(null);Object.assign(meta,planoCam());O.z=meta.z;hojas();marca()}
// el plano se levanta: los muros suben desde sus líneas, el color entra por la calle y al final se arma el resto
function levanta(){
  if(!P.si)return;P.t=P.fija?-.2:0;P.si=P.fija=false;P.suave=2.2;P.luego='todo';casa.ocupado=true;vista='maqueta';enModo('maqueta');$('plano').classList.remove('ve');zona(null);
  estado.corte=String(P.piso);meta.az=igualGiro(encuadra().v?-2.75:-2.15);Object.assign(meta,modeloCam(estado.corte,.95));meta.r*=1.04;paraGiro();mano=iz=ie=0;marca();rotulos();casa.reinicia();
}
// una línea que cuenta qué está pasando mientras se levanta
let paso=-1;const relata=T=>{if(!clases.contains('intro'))return;const n=T<1.1?0:P.luego?1:2;if(n!==paso){paso=n;$('txt').textContent=['Los muros se levantan desde el plano.','Entran los materiales y la luz.','Listo para recorrer.'][n]}};
function completa(){P.luego=null;estado.corte='todo';Object.assign(meta,modeloCam('todo',.42));P.suave=1.9;mano=0;gira=1;girado=0;marca();setTimeout(finIntro,1700)}
function pliega(){vista='plano';P.si=true;P.fija=false;P.t=0;P.luego=null;P.suave=3.1;casa.ocupado=true;if(estado.corte!=='todo')P.piso=+estado.corte;enModo('plano');hojas();paraGiro();mano=iz=ie=0;Object.assign(meta,planoCam());marca();rotulos()}
let vio=false;function fija(){P.fija=true;P.suave=0;casa.ocupado=false;Object.assign(O,meta);for(const q of LL)vO[q]=0;camara();sigue();$('plano').classList.add('ve');if(!vio&&!clases.contains('intro')){vio=true;casa.avisa('Toca un lugar del plano para entrar.',4500)}}
function finIntro(){if(!clases.contains('intro'))return;clases.remove('intro');if(P.si){mano=0;Object.assign(meta,planoCam())}else{const m=modeloCam(estado.corte);meta.vx=m.vx;meta.vy=m.vy;meta.r=m.r}tapa()}
function aplica(){
  U.corte=P.c;U.corte2=P.c2>4.68?99:P.c2;U.onda=P.onda>=30?99:P.onda;U.hoja=s_(P.hoja);U.tinta=s_(P.tinta);U.hojaz=PLZ[P.piso-1][1];casa.plano2d.n=P.piso-1;U.filo=Math.min(1,Math.abs(P.vc)/1.2)*(P.luego?.4:1);
  const k=U.corte+','+U.corte2+','+U.onda+','+U.hoja+','+U.tinta+','+U.filo;if(k!==ulA){ulA=k;repinta()}
  camara();casa.conjunto(P.si||P.c!==ALT[estado.corte]||U.corte2<99||U.onda<99||U.tinta?-1:casa.pz.vistaMaqueta(NC[estado.corte],O.az,O.el,O.r));if(casa.dibuja())ubica();
}
casa.cuadroMaqueta=(t,dt)=>{
  if(vista==='camina'||!listo)return;
  if(P.fija){let m=false;for(const q of LL){const a=O[q];resorte(q,mano?28:7,dt);m||=a!==O[q]}if(m)sigue();return}
  P.t+=dt;const T=P.t,pl=P.si,s=P.suave;if(T<0){aplica();return}
  if(gira){girado+=dt;const f=Math.min(1,girado/3)*lim((16-girado)/5,0,1);meta.az+=dt*.09*f;if(girado>16)gira=0}
  if(!dedos.size&&(iz||ie)){meta.az+=iz*dt;meta.el=limEl(meta.el+ie*dt);const q=Math.exp(-dt*4.2);iz*=q;ie*=q;if(Math.abs(iz)+Math.abs(ie)<.0015)iz=ie=0}
  if(!pl)sigueGiro();
  for(const q of LL)resorte(q,q==='az'||q==='el'?mano?30:s||6.2:q==='r'&&mano?13:s||6.2,dt);
  if(pl){va('onda',-4,40,dt);if(T>.25)va('tinta',1,2.4,dt);if(T>.6)va('hoja',1,2.2,dt)}
  else{relata(T);if(T>.1)va('hoja',0,1.2,dt);if(T>.8)va('tinta',0,.95,dt);if(T>1.1)va('onda',30,17,dt);if(P.luego&&T>2.7)completa()}
  const z=PLZ[P.piso-1][0],w=s?pl?3.6:P.luego?3.1:2.3:7;
  // hacia arriba pasa de largo por el techo y para justo al terminar
  const top=pl?T>.15?z:P.c:ALT[estado.corte],lar=!pl&&top>7&&P.c<top;[P.c,P.vc]=cae(P.c,P.vc,lar?top+2:top,w,dt,.0015);if(lar&&P.c>=top){P.c=top;P.vc=0}[P.c2,P.v2]=cae(P.c2,P.v2,pl?T>.15?z:P.c2:4.7,w,dt,.0015);
  if(s&&!pl&&T>6)P.suave=0;
  aplica();casa.ocupado=!!(P.suave||dedos.size||iz||ie);
  if(pl&&P.hoja===1&&P.tinta===1&&P.onda===-4&&P.c-z<.02&&Math.abs(O.el-meta.el)<.004&&Math.abs(O.az-meta.az)<.004&&Math.abs(O.r-meta.r)<.05&&Math.hypot(O.x-meta.x,O.y-meta.y)<.02){P.c=P.c2=z;P.vc=P.v2=0;fija()}
};
// nombres de los recintos sobre el piso cortado
const rot=$('rotulos');let RL=[];
function rotulos(){rot.textContent='';RL=[];if(estado.corte==='todo'||P.si||P.luego)return;const n=estado.corte==='2'?1:0,ya=new Set();for(const l of LUG[n]){if(ya.has(l[0])||/exterior|^Pasillo$|^Hall$|Entrada/.test(l[0]))continue;ya.add(l[0]);const b=document.createElement('button'),k=n+'|'+l[0];b.textContent=l[0];b.classList.toggle('cambia',!!rev[k]);b.onclick=e=>{if(!e.detail)entra(l,n)};b.onpointerdown=e=>baja(e,{n,l});rot.append(b);RL.push({b,k,p:[(l[1]+l[3])/2,-(l[2]+l[4])/2,n?3.6:.6]})}}
function ubica(){const cajas=[];for(const r of RL){const{b,p}=r,c=cam.cae(p);b._w||=b.offsetWidth;const x=(c[0]*.5+.5)*innerWidth,y=(.5-c[1]*.5)*innerHeight,w=b._w+4,q=cajas.some(c=>Math.abs(c[0]-x)<(c[2]+w)/2&&Math.abs(c[1]-y)<33);if(q!==r.q){r.q=q;b.style.visibility=q?'hidden':''}if(!q)cajas.push([x,y,w]);b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`}}

// ---------- la mano: girar y acercar el modelo; mover, acercar y tocar el plano
const dedos=new Map();let mov=0,pin=0,toco=null,tomada=true;
const punto=(e,z)=>{camara();cam.arma();const d=cam.rayo(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),k=(z-cam.pos[2])/d[2];return[cam.pos[0]+d[0]*k,-(cam.pos[1]+d[1]*k)]};
const corre=(dx,dy)=>{const c=planoCam(),s=innerHeight/(2*TG*O.r),k=Math.max(0,1-meta.r/c.r)+(encuadra().s*27.25>innerWidth-ancho()+40?.45:0),{ex,ey}=cam;meta.x=lim(meta.x-(ex[0]*dx-ey[0]*dy)/s,c.x-k*13,c.x+k*13);meta.y=lim(meta.y-(ex[1]*dx-ey[1]*dy)/s,c.y-k*7,c.y+k*7)};
let zo=null;function zona(l){if(zo===l)return;zo=l;for(const r of $('lamina').querySelectorAll('.en'))r.classList.remove('en');if(l)$('h'+P.piso).querySelector(`.zonas [data-i="${LUG[P.piso-1].indexOf(l)}"]`)?.classList.add('en');cv.classList.toggle('toca',!!l)}
// r: el nombre que se tocó, si fue uno. El lugar se calcula antes de que algo mueva la cámara
function baja(e,r){
  if(vista==='camina'||pasando||!listo||e.button||P.si&&!P.fija)return;
  if(dedos.size)mov=99;else{mov=0;tomada=!P.suave;toco=r||null;if(!r&&(P.fija||estado.corte!=='todo'&&!P.luego)){const n=(P.fija?P.piso:+estado.corte)-1,[x,y]=punto(e,n?3.05:.02);toco={n,l:casa.en(x,y,n)}}}
  finIntro();paraGiro();if(tomada)mano=1;iz=ie=0;ua=performance.now();dedos.set(e.pointerId,[e.clientX,e.clientY]);pin=0;try{cv.setPointerCapture(e.pointerId)}catch{}cv.classList.add('lleva');
}
// si el modelo todavía se está levantando, la mano toma la cámara recién al arrastrar
function toma(){tomada=true;if(P.luego)completa();gira=0;P.suave=2.3;meta.az=O.az;meta.el=limEl(O.el);vO.az=vO.el=0;mano=1}
cv.addEventListener('pointerdown',e=>baja(e));
cv.addEventListener('pointermove',e=>{const d=dedos.get(e.pointerId);if(!d){if(P.fija&&vista==='plano'&&e.pointerType==='mouse')zona(casa.en(...punto(e,PLZ[P.piso-1][1]),P.piso-1)||null);return}if(vista==='camina')return;const x=e.clientX-d[0],y=e.clientY-d[1];d[0]=e.clientX;d[1]=e.clientY;mov+=Math.abs(x)+Math.abs(y);if(!tomada){if(mov<8)return;toma()}
  if(dedos.size===1){if(P.fija){corre(x,y);return}const a=-x*.0065,b=y*.005,t=performance.now(),s=Math.max(.004,(t-ua)/1000),q=1-Math.exp(-s*30);ua=t;iz+=(a/s-iz)*q;ie+=(b/s-ie)*q;meta.az+=a;meta.el=limEl(meta.el+b)}
  else{const[a,b]=[...dedos.values()],q=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pin)zoom(pin/q,{clientX:(a[0]+b[0])/2,clientY:(a[1]+b[1])/2});if(P.fija)corre(x/2,y/2);pin=q;iz=ie=0}});
const zoom=(k,e)=>{if(P.si&&!P.fija||!listo||pasando)return;finIntro();mano=P.suave?0:1;paraGiro();if(!P.fija){meta.r=lim(meta.r*k,11,125);return}const f=planoCam().r,r=lim(meta.r*k,f*.3,f);if(e){const q=1-r/meta.r,s=innerHeight/(2*TG*meta.r),dx=(e.clientX-(innerWidth/2-O.vx))*q,dy=(e.clientY-(innerHeight/2-O.vy))*q,{ex,ey}=cam;meta.x+=(ex[0]*dx-ey[0]*dy)/s;meta.y+=(ex[1]*dx-ey[1]*dy)/s}meta.r=r;corre(0,0)};
const fin=e=>{if(!dedos.delete(e.pointerId))return;cv.classList.remove('lleva');pin=0;if(performance.now()-ua>70||mov<8||P.fija)iz=ie=0;iz=lim(iz*.7,-4,4);ie=lim(ie*.7,-2,2);
  if(e.type!=='pointerup'||mov>=8||dedos.size||vista==='camina'||pasando)return;if(toco?.l)entra(toco.l,toco.n);else if(P.luego)completa()};
cv.addEventListener('pointerup',fin);cv.addEventListener('pointercancel',fin);cv.addEventListener('pointerleave',()=>zona(null));
for(const c of[cv,rot])c.addEventListener('wheel',e=>{if(vista==='camina')return;e.preventDefault();zoom(Math.exp(lim(e.deltaY,-60,60)*.0022),e)},{passive:false});
document.addEventListener('visibilitychange',()=>{if(document.hidden){dedos.clear();pin=0;cv.classList.remove('lleva')}});
cv.addEventListener('keydown',e=>{if(vista==='camina'||P.si&&!P.fija)return;const q={ArrowLeft:[-.18,0],ArrowRight:[.18,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[e.key];if(q){e.preventDefault();if(P.fija){corre(-q[0]*300,q[1]*450);return}paraGiro();mano=0;iz=ie=0;meta.az+=q[0];meta.el=limEl(meta.el+q[1])}else if(e.key==='+')zoom(.88);else if(e.key==='-')zoom(1.14)});
const lente=()=>{cam.near=.04;cam.fov=innerWidth>innerHeight?62:74;cam.vis=ancho()?{x:ancho()/2,y:0,w:innerWidth,h:innerHeight}:null};
addEventListener('resize',()=>{if(P.si){Object.assign(meta,planoCam());if(P.fija){Object.assign(O,meta);if(vista==='plano'){camara();sigue()}}}else{const m=modeloCam(estado.corte);meta.r=m.r;O.vx=meta.vx=m.vx;O.vy=meta.vy=m.vy}for(const r of RL)r.b._w=0;if(vista==='camina')lente();if(encuadra().v!==giro)tinta().catch(()=>{});tapa();casa.mideMapa()});

// ---------- cambio de modo
// mientras baja el velo no se atiende ningún toque: así un doble clic no hace dos cambios
let antes=null,primera=true,pedido=null,pasando=false;
const velo=fn=>{const v=$('velo');pasando=true;v.classList.add('ve');setTimeout(()=>{pasando=false;fn();requestAnimationFrame(()=>requestAnimationFrame(()=>v.classList.remove('ve')))},240)};
// entrar a un lugar: la cámara baja hacia él y se abre por dentro, siempre desde donde mejor se ve
function entra(l,n){const q={x:l[5],y:l[6],yaw:l[7],n};if(casa.preparado){mano=0;Object.assign(meta,{x:(l[1]+l[3])/2,y:-(l[2]+l[4])/2,r:O.r*.4})}modo('camina',q)}
function modo(m,a){
  if(pasando)return;if(m==='ar'){abreAR();return}
  if(m==='camina'&&!casa.preparado){if(!pedido){pedido=[m,a];casa.avisa('Abriendo la puerta…',9000);prepara().then(()=>{const p=pedido;pedido=null;if(p)modo(...p)},e=>{console.error(e);pedido=null;casa.avisa('Este equipo no pudo abrir el recorrido por dentro.')})}else pedido=[m,a];return}
  pedido=null;if(m===vista&&!a)return;finIntro();if(m==='camina'&&$('panel').classList.contains('abierto'))$('asa').click();
  if(m==='camina')velo(()=>camina(a));else if(vista==='camina'||quieto)velo(()=>sale(m));else m==='plano'?pliega():levanta();
}
function camina(a){
  vista='camina';casa.modo='camina';enModo('camina');if(P.luego)estado.corte='todo';P.si=P.fija=false;P.luego=null;P.suave=0;zona(null);$('plano').classList.remove('ve');U.maq=0;U.filo=0;U.corte=U.corte2=U.onda=99;U.hoja=U.tinta=0;casa.ocupado=false;
  lente();const p=a||antes||{x:1.2,y:4.87,yaw:-PI/2,n:0};casa.llega(p.x,p.y,p.yaw,-.03,p.n);casa.ojoListo();casa.mideMapa();cv.focus({preventScroll:true});luz();rotulos();tapa();casa.reinicia();
  if(primera){primera=false;casa.avisa(casa.tactil?'Usa el círculo para caminar y arrastra para mirar.':'Camina con W A S D o las flechas y arrastra para mirar. También puedes hacer clic en el piso.',7000)}
}
function sale(m){
  const y=casa.yo;let n=(estado.corte==='todo'?P.piso:+estado.corte)-1;if(vista==='camina'){antes={x:y.x,y:y.y,yaw:y.yaw,n:n=y.n};y.x=-50;for(const p of casa.PU)p.t=p.o=0;casa.puertas(0);document.exitPointerLock?.()}casa.modo='maqueta';vista=m;$('plano').classList.toggle('ve',m==='plano');U.maq=1;enModo(m);P.vc=P.v2=0;ulA='';mano=iz=ie=0;
  if(m==='plano'){P.piso=n+1;P.si=true;P.c=P.c2=PLZ[n][0];P.onda=-4;P.hoja=P.tinta=1;hojas();Object.assign(meta,planoCam());fija()}
  else{P.si=P.fija=false;P.luego=null;P.t=9;P.suave=0;P.c=ALT[estado.corte];P.c2=4.7;P.onda=30;P.hoja=P.tinta=0;const el=modeloCam(estado.corte).el;if(Math.abs(Math.sin(O.az))>.99||el>1.45)meta.az=-2.45;Object.assign(meta,modeloCam(estado.corte,el));Object.assign(O,meta);for(const q of LL)vO[q]=0}
  luz();marca();rotulos();tapa();casa.reinicia();
}
$('modos').onclick=e=>{const b=e.target.closest('button');if(b)modo(b.dataset.ir)};$('alza').onclick=()=>modo('maqueta');
let pre=null;const prepara=()=>pre??=casa.prepara().then(()=>{casa.preparado=true;ulA=''});


// ---------- partida
const cuadro=()=>new Promise(r=>requestAnimationFrame(r)),Q=new URLSearchParams(location.search),q=Q.get('c')||'';
// la hoja que usa el modelo, con las letras derechas según cómo esté la pantalla
const tinta=async()=>{giro=encuadra().v;for(const n of[1,2])casa.ponPlano(n-1,await pinta(n,{giro}))};
if(q.length===GRUPOS.length+EXTRAS.length+1){GRUPOS.forEach((g,k)=>{estado.sel[k]=g.o[+q[k]]?+q[k]:0;if(estado.sel[k])material(g,estado.sel[k])});EXTRAS.forEach((_,i)=>estado.extra[i]=q[GRUPOS.length+i]==='1');estado.hora=LUZ[+q.at(-1)]?+q.at(-1):0;U.solar=estado.extra[0]}
{const g=guardada();if(Q.get('r')&&abre(Q.get('r'))){if(Object.keys(g).length&&JSON.stringify(g)!==JSON.stringify(rev))propia=g}else rev=g}
await Promise.all([tinta(),lee(1),lee(2).then(s=>{$('h2').innerHTML=s})]);
for(const n of[1,2]){const s=$('h'+n).querySelector('svg'),g=document.createElementNS(NS,'g');if(!s)continue;g.setAttribute('class','zonas');g.setAttribute('stroke','none');g.innerHTML=LUG[n-1].map((l,i)=>`<rect data-i="${i}" x="${Math.round(l[1]*100)}" y="${Math.round(l[2]*100)}" width="${Math.round((l[3]-l[1])*100)}" height="${Math.round((l[4]-l[2])*100)}"/>`).join('');s.append(g)}
casa.modo='maqueta';U.maq=1;casa.yo.x=-50;Object.assign(meta,planoCam());Object.assign(O,meta);revision();panel();luz();marca();tapa();
// primeros cuadros escondidos detrás del plano: la tarjeta queda lista y el plano se levanta sin tirones
{const g={...P},o={...O};for(const[c,on,h,m]of[[2.42,12,.5,1],[7.2,30,0,1],[0,-4,1,0]]){Object.assign(P,{c,onda:on,hoja:h,tinta:h,c2:m?4.7:0,si:!m});if(m)Object.assign(O,modeloCam(c>3?'todo':'1',c>3?.42:.95),{az:-2.45});else Object.assign(O,o);for(let i=0;i<2;i++){casa.reinicia();aplica();await cuadro()}if(c===2.42)await casa.calibra(()=>{casa.reinicia();P.vc=1;aplica()});P.vc=0}Object.assign(P,g);Object.assign(O,o);sigue();listo=true}
enModo('plano');$('plano').classList.add('ve');casa.detalle().catch(()=>{});
const h=location.hash,directo=()=>{finIntro();P.fija=P.si=false;sale('maqueta');antes=null;$('plano').classList.remove('ve')};
if(h==='#plano')finIntro();else if(h==='#ar'){directo();abreAR()}else if(h==='#recorrer'){directo();modo('camina')}else if(/^#piso[12]$/.test(h)){directo();corta(h.at(-1))}else if(quieto)setTimeout(()=>{if(P.fija&&vista==='plano'&&clases.contains('intro'))directo()},1200);
else setTimeout(()=>{if(P.fija&&vista==='plano'&&clases.contains('intro'))levanta()},Math.max(350,1900-(performance.now()-(self.vePlano||0))));
// los programas del recorrido se preparan cuando el modelo ya se terminó de armar
const espera=()=>{if(casa.ocupado||clases.contains('intro'))setTimeout(espera,250);else prepara()};setTimeout(espera,400);
self.tour={casa,modo,corta,estado,meta,O,P,panel,luz,material,GRUPOS,pinta:repinta,prepara,tapa,lente,levanta,pliega,camara,sigue,aplica,anota,get rev(){return rev},get vista(){return vista},fijo(){if(P.si||P.luego||clases.contains('intro'))directo();gira=0;Object.assign(O,meta);for(const k of LL)vO[k]=0;iz=ie=0;P.suave=0;P.c=ALT[estado.corte];P.vc=0;P.c2=4.7;P.onda=30;P.hoja=P.tinta=0;ulA='';repinta()}};
