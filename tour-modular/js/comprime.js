// Comprime las texturas en la propia tarjeta (BC7, modo 6): ocupan cuatro veces menos y se leen más rápido.
// Donde no hay BC7 (celulares) las texturas se quedan como llegaron.
const V=`void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`;
const F=`uniform sampler2D t0;uniform ivec4 k;out uvec4 sal;
vec3 aS(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(vec3(.0031308),c));}
float peso(float i){return floor(i*64./15.+.5);}
// extremo en 7 bits por canal más un bit compartido
void cuanto(vec4 e,out ivec4 q,out int p){vec4 a=clamp(floor(e*.5+.5),0.,127.),b=clamp(floor((e-1.)*.5+.5),0.,127.),da=a*2.-e,db=b*2.+1.-e;da.a*=.5;db.a*=.5;if(dot(da,da)<=dot(db,db)){q=ivec4(a);p=0;}else{q=ivec4(b);p=1;}}
void main(){
  ivec2 b=ivec2(gl_FragCoord.xy)*4,m=k.yz-1;vec4 c[16],me=vec4(0.);for(int i=0;i<16;i++){vec4 t=texelFetch(t0,min(b+ivec2(i&3,i>>2),m),k.x);if(k.w==1)t.rgb=aS(t.rgb);c[i]=floor(t*255.+.5);me+=c[i];}me*=.0625;
  mat4 C=mat4(0.);for(int i=0;i<16;i++){vec4 d=c[i]-me;C+=outerProduct(d,d);}
  vec4 g=vec4(C[0][0],C[1][1],C[2][2],C[3][3]),v=g.x>=max(g.y,max(g.z,g.w))?C[0]:g.y>=max(g.z,g.w)?C[1]:g.z>=g.w?C[2]:C[3];
  for(int i=0;i<6;i++){v=C*v;v/=max(max(max(abs(v.x),abs(v.y)),max(abs(v.z),abs(v.w))),1e-9);}v/=max(length(v),1e-9);
  float lo=0.,hi=0.;for(int i=0;i<16;i++){float t=dot(c[i]-me,v);lo=min(lo,t);hi=max(hi,t);}
  vec4 e0=clamp(me+v*lo,0.,255.),e1=clamp(me+v*hi,0.,255.);
  // dos vueltas de ajuste por mínimos cuadrados
  for(int r=0;r<2;r++){vec4 d=e1-e0,ac=vec4(0.),bc=vec4(0.);float q=1./max(dot(d,d),1e-6),aa=0.,ab=0.,bb=0.;
    for(int i=0;i<16;i++){float y=peso(floor(clamp(dot(c[i]-e0,d)*q,0.,1.)*15.+.5))/64.,x=1.-y;aa+=x*x;ab+=x*y;bb+=y*y;ac+=c[i]*x;bc+=c[i]*y;}
    float de=aa*bb-ab*ab;if(de>1e-3){e0=clamp((ac*bb-bc*ab)/de,0.,255.);e1=clamp((bc*aa-ac*ab)/de,0.,255.);}}
  ivec4 q0,q1;int p0,p1;cuanto(e0,q0,p0);cuanto(e1,q1,p1);vec4 f=vec4(q0*2+p0),d=vec4(q1*2+p1)-f;float q=dot(d,d);q=q>0.?1./q:0.;
  uint ix[16];for(int i=0;i<16;i++)ix[i]=uint(clamp(dot(c[i]-f,d)*q,0.,1.)*15.+.5);
  if(ix[0]>7u){ivec4 t=q0;q0=q1;q1=t;int s=p0;p0=p1;p1=s;for(int i=0;i<16;i++)ix[i]=15u-ix[i];}
  uvec4 a=uvec4(q0),z=uvec4(q1);uint w2=uint(p1)|ix[0]<<1,w3=0u;for(int i=1;i<8;i++)w2|=ix[i]<<uint(4*i);for(int i=8;i<16;i++)w3|=ix[i]<<uint(4*(i-8));
  sal=uvec4(64u|a.r<<7|z.r<<14|a.g<<21|(z.g&15u)<<28,z.g>>4|a.b<<3|z.b<<10|a.a<<17|z.a<<24|uint(p0)<<31,w2,w3);
}`;
const L=`uniform sampler2D t0;out vec4 sal;void main(){sal=texelFetch(t0,ivec2(gl_FragCoord.xy),0);}`;
export function compresor(g){
  const{gl}=g,x=gl.getExtension('EXT_texture_compression_bptc');if(!x)return null;const p=g.prog(V,F),pl=g.prog(V,L);let T=null,fb=null,bu=null,tw=0,th=0,tb=0;
  const LIN=x.COMPRESSED_RGBA_BPTC_UNORM_EXT,SRG=x.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT,B=n=>Math.ceil(n/4);
  // t: textura ya subida, con sus niveles. pon(nivel,ancho,alto,bytes,desde) recibe cada nivel comprimido
  function bloques(t,w,h,n,srgb,pone){
    const u=g.usa(p);if(!fb){fb=gl.createFramebuffer();bu=gl.createBuffer()}gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    if(tw<B(w)||th<B(h)){if(T)gl.deleteTexture(T);tw=Math.max(tw,B(w));th=Math.max(th,B(h));T=g.textura(d=>gl.texStorage2D(d,1,gl.RGBA32UI,tw,th),{rep:gl.CLAMP_TO_EDGE,min:gl.NEAREST,mag:gl.NEAREST});gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,T,0);gl.drawBuffers([gl.COLOR_ATTACHMENT0])}
    const N=[];let to=0;for(let i=0;i<n;i++){const a=Math.max(1,w>>i),b=Math.max(1,h>>i),q=B(a)*B(b)*16;N.push([i,a,b,q,to]);to+=q}
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER,bu);if(tb<to){gl.bufferData(gl.PIXEL_PACK_BUFFER,to,gl.STREAM_COPY);tb=to}
    for(const e of[gl.BLEND,gl.DEPTH_TEST,gl.CULL_FACE,gl.SCISSOR_TEST])gl.disable(e);gl.colorMask(true,true,true,true);g.pon(0,t);gl.pixelStorei(gl.PACK_ALIGNMENT,4);
    for(const[i,a,b,,o]of N){gl.uniform4i(u.k,i,a,b,srgb?1:0);gl.viewport(0,0,B(a),B(b));g.llena();gl.readPixels(0,0,B(a),B(b),gl.RGBA_INTEGER,gl.UNSIGNED_INT,o)}
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER,bu);pone(N);gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER,null);
  }
  return{LIN,SRG,pr:[p,pl],
    // comprime un dibujo chico y lo lee de vuelta: si esta tarjeta no lo devuelve igual, el tour sigue sin comprimir
    sirve(){const n=16,A=new Uint8Array(n*n*4),B=new Uint8Array(n*n*4);for(let i=0;i<n*n;i++){const u=i%n&3,v=i/n&3,b=(i%n>>2)+(i/n>>2)*4;A.set([20+b*9+u*11,200-b*7-u*9,60+v*0+u*14,255],i*4)}
      while(gl.getError());const t=this.imagen(g.textura(d=>gl.texImage2D(d,0,gl.RGBA8,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,A),{rep:gl.CLAMP_TO_EDGE,min:gl.NEAREST,mag:gl.NEAREST}),n,n,1,false,{rep:gl.CLAMP_TO_EDGE,min:gl.NEAREST,mag:gl.NEAREST}),d=g.destino(n,n,[g.LD]);
      gl.bindFramebuffer(gl.FRAMEBUFFER,d.f);gl.viewport(0,0,n,n);g.usa(pl);g.pon(0,t);g.llena();gl.readPixels(0,0,n,n,gl.RGBA,gl.UNSIGNED_BYTE,B);gl.bindFramebuffer(gl.FRAMEBUFFER,null);const mal=gl.getError();d.fin();gl.deleteTexture(t);g.olvida();return!mal&&A.every((v,i)=>Math.abs(v-B[i])<6)},
    imagen(t,w,h,n,srgb,o){let r=null;bloques(t,w,h,n,srgb,N=>{r=g.textura(d=>{for(const[i,a,b,q,s]of N)gl.compressedTexImage2D(d,i,srgb?SRG:LIN,a,b,0,q,s)},o)});gl.deleteTexture(t);g.olvida();return r},
    capa(t,w,h,n,destino,k){bloques(t,w,h,n,false,N=>{g.pon(7,destino,gl.TEXTURE_2D_ARRAY);gl.activeTexture(gl.TEXTURE7);for(const[i,a,b,q,s]of N)gl.compressedTexSubImage3D(gl.TEXTURE_2D_ARRAY,i,0,0,k,a,b,1,LIN,q,s);g.olvida()});gl.deleteTexture(t)},
    fin(){if(!fb)return;gl.deleteFramebuffer(fb);gl.deleteBuffer(bu);gl.deleteTexture(T);T=fb=bu=null;tw=th=tb=0;g.olvida()}};
}
