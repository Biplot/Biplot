// Capa mínima sobre WebGL2: programas, texturas y destinos de dibujo.
export function crea(cv){
  const gl=cv.getContext('webgl2',{alpha:false,depth:false,stencil:false,antialias:false,powerPreference:'high-performance'});if(!gl)throw Error('Este navegador no puede mostrar 3D.');
  const x=n=>gl.getExtension(n),X={cf:x('EXT_color_buffer_float'),ch:x('EXT_color_buffer_half_float'),md:x('WEBGL_multi_draw'),an:x('EXT_texture_filter_anisotropic'),par:x('KHR_parallel_shader_compile'),tq:x('EXT_disjoint_timer_query_webgl2')};x('OES_texture_float_linear');if(!X.cf&&!X.ch)throw Error('este equipo no alcanza para mostrarlo en 3D');
  const UNI={tD:0,tN:1,tL:2,sondas:3,zona:4,zona2:5,tR:6,t0:0,t1:1,t2:2,t3:3,t4:4,t5:5,t6:6},ATR=['a','n','u','l'];
  let act=null;const listos=[];
  function prog(vs,fs,def=''){
    const p={p:gl.createProgram(),u:{},ok:false},s=[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]].map(([t,c])=>{const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\n'+def+'precision highp float;precision highp int;precision mediump sampler2D;precision highp sampler2DArray;precision highp sampler3D;\n'+c);gl.compileShader(o);gl.attachShader(p.p,o);return o});
    ATR.forEach((n,i)=>gl.bindAttribLocation(p.p,i,n));gl.linkProgram(p.p);p.s=s;listos.push(p);return p;
  }
  function termina(p){
    if(!gl.getProgramParameter(p.p,gl.LINK_STATUS))throw Error('programa: '+[gl.getProgramInfoLog(p.p),...p.s.map(s=>gl.getShaderInfoLog(s))].join(' | ').slice(0,900));
    p.s.forEach(s=>gl.deleteShader(s));const n=gl.getProgramParameter(p.p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p.p,i);if(!a.name.includes('.')){const k=a.name.replace('[0]','');p.u[k]=gl.getUniformLocation(p.p,a.name)}}
    gl.useProgram(p.p);for(const k in p.u)if(k in UNI&&p.u[k])gl.uniform1i(p.u[k],UNI[k]);['Cuadro','Giros','Sondas'].forEach((b,i)=>{const j=gl.getUniformBlockIndex(p.p,b);if(j!==gl.INVALID_INDEX)gl.uniformBlockBinding(p.p,j,i)});p.ok=true;act=p;
  }
  const usa=p=>{if(!p.ok)termina(p);if(act!==p){gl.useProgram(p.p);act=p}return p.u};
  // espera a que la tarjeta termine de compilar, sin congelar la página
  const compila=async(L=listos)=>{for(const p of L){if(X.par)while(!p.ok&&!gl.getProgramParameter(p.p,X.par.COMPLETION_STATUS_KHR))await new Promise(r=>setTimeout(r,8));if(!p.ok){termina(p);await new Promise(r=>setTimeout(r,0))}}};
  const tx=Array(8).fill(null);let ua=-1;
  const pon=(i,t,d=gl.TEXTURE_2D)=>{if(tx[i]===t)return;if(ua!==i){gl.activeTexture(gl.TEXTURE0+i);ua=i}gl.bindTexture(d,t);tx[i]=t};
  const olvida=()=>{tx.fill(null);ua=-1;act=null};
  const MAXA=X.an?gl.getParameter(X.an.MAX_TEXTURE_MAX_ANISOTROPY_EXT):1;
  function ajustaTx(d,{rep=gl.REPEAT,min=gl.LINEAR,mag=gl.LINEAR,an=1}={}){gl.texParameteri(d,gl.TEXTURE_WRAP_S,rep);gl.texParameteri(d,gl.TEXTURE_WRAP_T,Array.isArray(rep)?rep[1]:rep);gl.texParameteri(d,gl.TEXTURE_MIN_FILTER,min);gl.texParameteri(d,gl.TEXTURE_MAG_FILTER,mag);if(an>1&&X.an)gl.texParameterf(d,X.an.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(an,MAXA))}
  function textura(fn,o={}){const t=gl.createTexture(),d=o.d||gl.TEXTURE_2D;pon(7,t,d);if(ua!==7){gl.activeTexture(gl.TEXTURE7);ua=7}gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);fn(d);ajustaTx(d,o);if(o.mip)gl.generateMipmap(d);tx[7]=null;return t}
  // destino: lista de texturas de color [formato interno, formato, tipo, filtro] y profundidad opcional
  function destino(w,h,C,z){const f=gl.createFramebuffer(),t=C.map(([i,o,y,q=gl.LINEAR])=>textura(d=>gl.texImage2D(d,0,i,w,h,0,o,y,null),{rep:gl.CLAMP_TO_EDGE,min:q,mag:q}));gl.bindFramebuffer(gl.FRAMEBUFFER,f);t.forEach((a,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,a,0));gl.drawBuffers(t.length?t.map((_,i)=>gl.COLOR_ATTACHMENT0+i):[gl.NONE]);let zt=null;
    if(z){zt=textura(d=>gl.texImage2D(d,0,gl.DEPTH_COMPONENT24,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null),{rep:gl.CLAMP_TO_EDGE,min:gl.NEAREST,mag:gl.NEAREST});gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,zt,0)}
    return{f,t,z:zt,w,h,at:t.map((_,i)=>gl.COLOR_ATTACHMENT0+i),fin(){gl.deleteFramebuffer(f);t.forEach(a=>gl.deleteTexture(a));if(zt)gl.deleteTexture(zt);for(let i=0;i<8;i++)tx[i]=null}}}
  const HF=[gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT],LD=[gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE],R16=[gl.R16F,gl.RED,gl.HALF_FLOAT],LF=X.cf?[gl.R11F_G11F_B10F,gl.RGB,gl.HALF_FLOAT]:HF;
  // filtrado de texturas: fino con la imagen quieta, medio en movimiento
  const MU={};const muestra=(rep,an)=>{const k=rep+'_'+an;if(MU[k])return MU[k];const s=gl.createSampler();for(const[a,b]of[[gl.TEXTURE_WRAP_S,rep],[gl.TEXTURE_WRAP_T,rep],[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.samplerParameteri(s,a,b);if(X.an)gl.samplerParameterf(s,X.an.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(an,MAXA));return MU[k]=s};const mp=[null,null,null];
  const ponM=(i,s)=>{if(mp[i]!==s){gl.bindSampler(i,s);mp[i]=s}};
  const vacio=gl.createVertexArray(),llena=()=>{gl.bindVertexArray(vacio);gl.drawArrays(gl.TRIANGLES,0,3)};
  // dibuja muchos tramos de una vez
  const tramos=X.md?(c,s,i,n)=>X.md.multiDrawElementsWEBGL(gl.TRIANGLES,c,i,gl.UNSIGNED_INT,s,i,n):(c,s,i,n)=>{for(let k=i;k<i+n;k++)gl.drawElements(gl.TRIANGLES,c[k],gl.UNSIGNED_INT,s[k])};
  return{gl,X,prog,usa,compila,pon,olvida,textura,destino,llena,tramos,muestra,ponM,HF,LD,LF,R16,MAXA,termina};
}
