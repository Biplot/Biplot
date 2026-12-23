// Realidad aumentada: en el celular abre el visor del sistema; en el computador muestra un código QR para pasar al celular.
import{TEXTOS}from'./opciones.js';
const $=i=>document.getElementById(i),raiz=()=>new URL('./',document.baseURI).href;
const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1,android=/Android/.test(navigator.userAgent);
export const cel=ios||android;
let QR;
export async function abreAR(){
  $('arcel').hidden=!cel;$('arpc').hidden=cel;
  if(cel)for(const[i,f,fijo]of[['arreal','casa',true],['armesa','maqueta',false]]){const a=$(i);
    if(ios){a.removeAttribute('rel');a.removeAttribute('href');a.setAttribute('role','button');a.tabIndex=0;a.onclick=()=>{const q=document.createElement('a');q.rel='ar';q.href=raiz()+`ar/${f}.usdz`+(fijo?'#allowsContentScaling=0':'');q.append(document.createElement('img'));q.click()}}
    else{a.removeAttribute('rel');a.href=`intent://arvr.google.com/scene-viewer/1.0?file=${encodeURIComponent(raiz()+`ar/${f}.glb`)}&mode=ar_preferred&resizable=${!fijo}&title=${encodeURIComponent(TEXTOS.proyecto+' · BiPlot')}#Intent;scheme=https;package=com.google.android.googlequicksearchbox;action=android.intent.action.VIEW;S.browser_fallback_url=${encodeURIComponent(raiz())};end;`}}
  else try{QR??=await import('./qr.js');QR.qr($('qr'),raiz()+'#ar')}catch(e){$('arpc').firstElementChild.textContent='Abre este link en tu celular: '+raiz()}
  $('ar').showModal();
}
