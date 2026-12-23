// El plano 2D del proyecto: se ve apenas abre la página, es el piso del que se levanta el modelo y el mapa al caminar.
export const HOJA={x:-1.75,y:-1.75,w:27.25,h:14.45}; // lo que cubre el dibujo, en metros
const T={};
export const lee=n=>T[n]??=n===1&&self.plano1||self.trae(`d/plano${n}.svg`);
// pinta el plano en un lienzo con los colores que se pidan. k: pixeles por centímetro; giro: 1 con el celular parado
export async function pinta(n,{tinta='#fff',papel='#000',k=1,giro=0,letras=true,caja=HOJA}={}){
  const s=await lee(n),c=document.createElement('canvas'),x=c.getContext('2d',{alpha:false}),i=new Image(),D=new DOMParser().parseFromString(s,'image/svg+xml');
  const textos=[...D.querySelectorAll('text')].map(t=>{const g=t.closest('.t'),m=/translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)\)/.exec(t.getAttribute('transform')||'');return{a:g?g.dataset.p.split(' ').map(Number):m?[+m[1],+m[2]]:[0,0],g:g?giro*Math.PI/2:m?(giro?90:+m[3])*Math.PI/180:0,x:+t.getAttribute('x')||0,y:m&&giro?20:+t.getAttribute('y')||0,z:t.getAttribute('font-size'),w:t.getAttribute('font-weight')||400,o:+t.getAttribute('fill-opacity')||1,h:!!g,t:t.textContent}});
  D.querySelectorAll('text').forEach(t=>t.remove());
  const u=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(D).replace(/currentColor/g,tinta).replace(/#F6F8FB/gi,papel)],{type:'image/svg+xml'}));i.src=u;await i.decode();URL.revokeObjectURL(u);
  c.width=Math.round(caja.w*100*k);c.height=Math.round(caja.h*100*k);x.fillStyle=papel;x.fillRect(0,0,c.width,c.height);x.setTransform(k,0,0,k,(HOJA.x-caja.x)*100*k,(HOJA.y-caja.y)*100*k);x.drawImage(i,0,0,HOJA.w*100,HOJA.h*100);
  if(letras){await Promise.race([Promise.all([400,600].map(w=>document.fonts.load(w+' 30px "DM Sans"'))).catch(()=>{}),new Promise(r=>setTimeout(r,2000))]);x.translate(-HOJA.x*100,-HOJA.y*100);x.textAlign='center';x.lineJoin='round';x.lineWidth=9;x.strokeStyle=papel;x.fillStyle=tinta;
    for(const q of textos){x.save();x.translate(...q.a);x.rotate(q.g);x.font=`${q.w} ${q.z}px "DM Sans",system-ui,sans-serif`;if(q.h)x.strokeText(q.t,q.x,q.y);x.globalAlpha=q.o;x.fillText(q.t,q.x,q.y);x.restore()}}
  return c;
}
