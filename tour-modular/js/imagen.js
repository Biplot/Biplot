// Revelado: brillo suave, tabla de color y reconstrucción a la resolución completa juntando cuadros sucesivos.
const VQ=`void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`;
const F_CLARO=`uniform sampler2D t0;uniform vec4 px,es;out vec4 sal;void main(){vec2 u=gl_FragCoord.xy*px.zw;vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.);vec3 q=min(textureLod(t0,min((u+o*px.xy)*es.xy,es.zw),0.).rgb,20.);if(!(q.r+q.g+q.b<99.))q=vec3(0.);c+=q/(1.+max(q.r,max(q.g,q.b)));}c*=.25;c=c/max(1.-max(c.r,max(c.g,c.b)),.05);float l=max(c.r,max(c.g,c.b));sal=vec4(c*smoothstep(1.6,5.,l),1.);}`;
const F_BORRA=`uniform sampler2D t0;uniform vec4 px;out vec4 sal;void main(){vec2 u=gl_FragCoord.xy*px.zw;vec3 c=textureLod(t0,u,0.).rgb*.2;float w[4]=float[4](.18,.12,.07,.03);for(int i=0;i<4;i++){vec2 o=px.xy*(float(i)*2.+1.5);c+=(textureLod(t0,u+o,0.).rgb+textureLod(t0,u-o,0.).rgb)*w[i];}sal=vec4(c,1.);}`;
const F_SUMA=`uniform sampler2D t0,t1;uniform vec4 px;out vec4 sal;void main(){vec2 u=gl_FragCoord.xy*px.zw;sal=vec4((textureLod(t0,u,0.).rgb+textureLod(t1,u,0.).rgb)*.1,1.);}`;
// color final a resolución interna, guardado como luminancia y croma
const F_COLOR=`uniform sampler2D t0,t2;uniform sampler3D t4,t5;uniform vec4 px;uniform vec4 cf;uniform float ext;out vec4 c0;
vec3 rv(vec3 c){return clamp((log2(max(c,vec3(1e-6)))+11.)/17.,0.,1.)*47./48.+.5/48.;}
void main(){vec2 u=gl_FragCoord.xy*px.zw,v=u-.5;vec4 h=texelFetch(t0,ivec2(gl_FragCoord.xy),0);vec3 c=rv((max(h.rgb,0.)+textureLod(t2,u,0.).rgb*cf.w)*(1.-.28*cf.w*dot(v,v))),o;
if(ext<=0.)o=textureLod(t4,c,0.).rgb;else if(ext>=1.)o=textureLod(t5,c,0.).rgb;else o=mix(textureLod(t4,c,0.).rgb,textureLod(t5,c,0.).rgb,ext);
o+=(fract(52.9829189*fract(dot(gl_FragCoord.xy+cf.z,vec2(.06711056,.00583715))))-.5)/255.;c0=vec4(dot(o,vec3(.25,.5,.25)),.5*(o.r-o.b)+.5,dot(o,vec3(-.25,.5,-.25))+.5,h.a);}`;
// en movimiento: promedio y variación de los vecinos (acota lo acumulado para que no queden estelas), distancia, y si el punto ya se veía en el cuadro anterior
const F_VEC=`uniform sampler2D t0;uniform highp sampler2D t1,t2;uniform vec4 re,ji,ea,cf;uniform mat3 MR;uniform vec3 MT,MC;layout(location=0)out vec4 c0;layout(location=1)out vec4 c1;layout(location=2)out vec4 c2;void main(){ivec2 p=ivec2(gl_FragCoord.xy),m=ivec2(re.xy)-1;vec4 a=vec4(0.);vec3 b=vec3(0.);float r=1.,tp=0.;
ivec2 u0=max(p-1,ivec2(0)),u1=min(p+1,m);vec4 t=texelFetch(t0,p,0);a=t;b=t.rgb*t.rgb;r=t.a;if(abs(r-.5)<.05)r=tp=1.;t=texelFetch(t0,ivec2(u0.x,p.y),0);a+=t;b+=t.rgb*t.rgb;if(abs(t.a-.5)<.05)tp=1.;else r=min(r,t.a);t=texelFetch(t0,ivec2(u1.x,p.y),0);a+=t;b+=t.rgb*t.rgb;if(abs(t.a-.5)<.05)tp=1.;else r=min(r,t.a);t=texelFetch(t0,ivec2(p.x,u0.y),0);a+=t;b+=t.rgb*t.rgb;if(abs(t.a-.5)<.05)tp=1.;else r=min(r,t.a);t=texelFetch(t0,ivec2(p.x,u1.y),0);a+=t;b+=t.rgb*t.rgb;if(abs(t.a-.5)<.05)tp=1.;else r=min(r,t.a);a*=.2;
float z=min(texelFetch(t1,p,0).r,min(min(texelFetch(t1,u0,0).r,texelFetch(t1,u1,0).r),min(texelFetch(t1,ivec2(u1.x,u0.y),0).r,texelFetch(t1,ivec2(u0.x,u1.y),0).r)));z=cf.x/(cf.y-z);
vec3 k=z*(MR*vec3((gl_FragCoord.xy-ji.xy)*re.zw,1.))+MT+tp*MC;vec2 u=k.xy/k.z*.5+.5;float ok=k.z>0.&&u==clamp(u,0.,1.)?smoothstep(.93,.97,(textureLod(t2,min(u*ea.xy,ea.zw),0.).r+.03)/k.z):0.;
c0=vec4(a.rgb,ok*mix(.13,1.,smoothstep(.2,.95,r)));c1=vec4(sqrt(max(b*.2-a.rgb*a.rgb,0.))*2.,tp);c2=vec4(z);}`;
/* junta: suma a lo acumulado la muestra de este cuadro (la más cercana en movimiento; las cuatro más cercanas con la imagen quieta).
   re: tamaño interno | na: tamaño de pantalla | ji: corrimiento | aj: (peso máximo, holgura, tramado, hay pasado) */
const V_JUNTA=`uniform mat3 MR;out vec3 rr;void main(){vec2 u=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);rr=MR*vec3(u,1.);gl_Position=vec4(u*2.-1.,0.,1.);}`;
const F_JUNTA=`uniform sampler2D t0,t3,t4,t5;uniform highp sampler2D t1;uniform vec4 re,na,ji,aj,ea,pr,ab;uniform vec3 MT,MC;uniform float ac;in vec3 rr;out vec4 sal;
vec4 cr(vec2 uv){vec2 p=uv*na.xy,c=floor(p-.5)+.5,f=p-c,g=1.-f,w0=-.5*f*g*g,w3=-.5*f*f*g,w=1.-w0-w3,a=(c-1.)*na.zw,b=(c+2.)*na.zw,m=(c+f*(.5+f*(2.-1.5*f))/w)*na.zw;
 float k0=w.x*w0.y,k1=w0.x*w.y,k2=w.x*w.y,k3=w3.x*w.y,k4=w.x*w3.y;return(textureLod(t3,vec2(m.x,a.y),0.)*k0+textureLod(t3,vec2(a.x,m.y),0.)*k1+textureLod(t3,m,0.)*k2+textureLod(t3,vec2(b.x,m.y),0.)*k3+textureLod(t3,vec2(m.x,b.y),0.)*k4)/(k0+k1+k2+k3+k4);}
void main(){float lm=aj.x;
  vec2 uv=gl_FragCoord.xy*na.zw,q=uv*re.xy+ji.xy;ivec2 mx=ivec2(re.xy)-1;
#ifdef QUIETA
  q-=.5;vec2 i0=floor(q),f=q-i0,g=1.-f,e=na.xy*re.zw;ivec2 a=clamp(ivec2(i0),ivec2(0),mx),b=clamp(ivec2(i0)+1,ivec2(0),mx);
  vec3 s0=texelFetch(t0,a,0).rgb,s1=texelFetch(t0,ivec2(b.x,a.y),0).rgb,s2=texelFetch(t0,ivec2(a.x,b.y),0).rgb,s3=texelFetch(t0,b,0).rgb;
  vec2 d=f*e,h_=g*e;d*=d;h_*=h_;vec4 w=max(1.-.826*vec4(d.x+d.y,h_.x+d.y,d.x+h_.y,h_.x+h_.y),0.);w*=w;float wa=dot(w,vec4(1.));vec3 ca=s0*w.x+s1*w.y+s2*w.z+s3*w.w,cu=mix(mix(s0,s1,f.x),mix(s2,s3,f.x),f.y);
  vec4 h=texelFetch(t3,ivec2(gl_FragCoord.xy),0);h.rgb=vec3(dot(h.rgb,vec3(.25,.5,.25)),.5*(h.r-h.b)+.5,dot(h.rgb,vec3(-.25,.5,-.25))+.5);float W=h.a*4.;
#else
  ivec2 i=clamp(ivec2(q),ivec2(0),mx);vec2 d=(fract(q)-.5)*na.xy*re.zw,li=min(q*ea.xy,ea.zw);float wa=max(1.-ab.x*dot(d,d),0.);wa*=wa;vec3 s=texelFetch(t0,i,0).rgb,ca=s*wa;
  vec4 mu=textureLod(t4,li,0.);vec4 s5=textureLod(t5,li,0.);vec3 sg=s5.rgb*.5*aj.y+.004,k=texelFetch(t1,i,0).r*rr+MT+(s5.a>.5?MC:vec3(0.)),cu=mix(mu.rgb,textureLod(t0,li,0.).rgb,pr.x);vec2 up=k.xy/k.z*.5+.5;float le=1.-smoothstep(ab.z,ab.w,length((up-uv)*na.xy));sg+=ac*le;lm=mix(aj.x,ab.y,le);vec4 h=sg.x+sg.y+sg.z<.026?textureLod(t3,up,0.):cr(up);float W=min(max(h.a,0.)*4.,lm)*aj.w*mu.a,cl=0.;
  h.rgb=vec3(dot(h.rgb,vec3(.25,.5,.25)),.5*(h.r-h.b)+.5,dot(h.rgb,vec3(-.25,.5,-.25))+.5);
  vec3 dd=h.rgb-mu.rgb,aa=abs(dd)/sg;float x=max(aa.x,max(aa.y,aa.z));if(x>1.){h.rgb=mu.rgb+dd/x;x=min(1.,x-1.);W*=mix(1.,pr.w,x);cl=x;}
#endif
  
#ifndef QUIETA
  float eu=pr.y*max(0.,1.-W)+pr.z*cl;
#else
  float eu=.1*max(0.,1.-W);
#endif
  vec3 o=(h.rgb*W+ca+cu*eu)/(W+wa+eu);o.yz-=.5;{float t=o.x-o.z;o=vec3(t+o.y,o.x+o.z,t-o.y);}float r=fract(52.9829189*fract(dot(gl_FragCoord.xy+ji.zz,vec2(.06711056,.00583715))));
#ifdef QUIETA
  {vec3 e=exp2(floor(log2(max(o,vec3(1e-4))))-10.);o=floor(o/e+r)*e;} // redondeo parejo: sin esto la imagen se oscurece al acumular
#else
  o+=(r-.5)*aj.z;
#endif
  sal=vec4(o,min(W+wa,lm)*.25);
}`;
const F_FIN=`uniform sampler2D t0;uniform vec4 fi;out vec4 sal;void main(){ivec2 p=ivec2(gl_FragCoord.xy);sal=vec4(texelFetch(t0,p,0).rgb*fi.x+(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)*fi.y,1.);}`;
const halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
export class Imagen{
  constructor(g){this.g=g;const p=f=>g.prog(VQ,f);this.p={claro:p(F_CLARO),borra:p(F_BORRA),color:p(F_COLOR),vec:p(F_VEC),suma:p(F_SUMA),junta:g.prog(V_JUNTA,F_JUNTA),quieta:g.prog(V_JUNTA,F_JUNTA,'#define QUIETA\n'),fin:p(F_FIN)};this.s=.5;this.n=0;this.par=0;this.W=this.H=0;this.reinicia=true;this.tapado=null;this.suelta=false;this.nit=2.29;this.hol=1.8;this.pesoMov=3;this.pesoQuieto=40;this.ab=[.35,3,1,2];this.al=[.45,3,.4,1.4];this.ac=.3;this.pr=[1,3,1,.55];this.agudo=0}
  ajusta(W,H,smax=1){
    if(W===this.W&&H===this.H&&smax===this.smax)return;const g=this.g,{gl,HF,LD,R16}=g;for(const k of['A','D','E0','E1','H0','H1','K0','K1','B1','B2','B3','B4','RE'])this[k]?.fin();this.W=W;this.H=H;this.smax=smax;const w=this.mw=Math.ceil(W*smax),h=this.mh=Math.ceil(H*smax),q=k=>[Math.max(1,W>>k),Math.max(1,H>>k),[g.HF]];
    this.A=g.destino(w,h,[[...HF,gl.LINEAR]],true);this.D=g.destino(w,h,[LD]);this.E0=g.destino(w,h,[LD,LD,R16]);this.E1=g.destino(w,h,[LD,LD,R16]);this.zt=[w,h];this.H0=g.destino(W,H,[LD]);this.H1=g.destino(W,H,[LD]);this.K0=g.destino(W,H,[HF]);this.K1=g.destino(W,H,[HF]);this.ult=this.H0;this.B1=g.destino(...q(2));this.B2=g.destino(...q(2));this.B3=g.destino(...q(4));this.B4=g.destino(...q(4));this.RE=null;this.reinicia=true;
  }
  espejo(){return this.RE??=this.g.destino(this.mw,this.mh,[this.g.HF],true)}
  // tamaño interno y corrimiento de este cuadro
  toma(quieta){const w=this.w=Math.min(this.mw,Math.max(16,Math.round(this.W*this.s/4)*4)),h=this.h=Math.min(this.mh,Math.max(16,Math.round(this.H*this.s/2)*2));const N=Math.max(16,Math.ceil(8/(this.s*this.s))),i=(this.n++%(quieta?N*4:N))+1;this.jx=halton(i,2)-.5;this.jy=halton(i,3)-.5;return this}
  copia(D,W,H){const{gl}=this.g;gl.bindFramebuffer(gl.READ_FRAMEBUFFER,D.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null);this.franjas(W,H,W,H,()=>gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST));gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
  // recorta a lo que no tapa el panel; dibuja hasta 4 franjas
  franjas(w,h,W,H,llena=this.g.llena){const{gl}=this.g,t=this.tapado;gl.viewport(0,0,w,h);if(!t){gl.disable(gl.SCISSOR_TEST);llena();return}const kx=w/W,ky=h/H,m=3,x0=Math.max(0,Math.ceil(t[0]*kx)+m),y0=Math.max(0,Math.ceil(t[1]*ky)+m),x1=Math.min(w,Math.floor(t[2]*kx)-m),y1=Math.min(h,Math.floor(t[3]*ky)-m);if(x1-x0<16||y1-y0<16){gl.disable(gl.SCISSOR_TEST);llena();return}
    gl.enable(gl.SCISSOR_TEST);for(const[a,b,c,d]of[[0,0,x0,h],[x1,0,w-x1,h],[x0,0,x1-x0,y0],[x0,y1,x1-x0,h-y1]])if(c>0&&d>0){gl.scissor(a,b,c,d);llena()}gl.disable(gl.SCISSOR_TEST)}
  /* o: {near,far,ext,neg,M:{MR,MT}|null (quieta), li, le} */
  revela(o){
    const g=this.g,{gl,usa,pon}=g,{A,B1,B2,B3,B4,W,H,w,h,mw,mh,p}=this,D=this.D,q=!o.M,E=this.par?this.E1:this.E0,Ep=this.par?this.E0:this.E1,Hp=this.ult,Hn=q?(Hp===this.K0?this.K1:this.K0):Hp===this.H0?this.H1:this.H0;
    gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.depthMask(false);gl.colorMask(true,true,true,true);
    // en celulares: avisa que se pinta entero, para que la tarjeta no traiga lo anterior desde la memoria
    const a=(d,m,f)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,d?d.f:null);if(d&&this.suelta&&!this.tapado)gl.invalidateFramebuffer(gl.FRAMEBUFFER,d.at);const u=usa(m);f(u);return u};
    o.fase&&o.fase("claro");
    if(this.reinicia||(this.nb=(this.nb||0)+1)&1){
    a(B1,p.claro,u=>{pon(0,A.t[0]);gl.uniform4f(u.px,1/W,1/H,1/B1.w,1/B1.h);gl.uniform4f(u.es,w/mw,h/mh,(w-.5)/mw,(h-.5)/mh)});this.franjas(B1.w,B1.h,W,H);
    for(const[s,d,x,y]of[[B1,B2,1,0],[B2,B1,0,1],[B1,B3,1,0],[B3,B4,0,1],[B4,B3,1,0]]){a(d,p.borra,u=>{pon(0,s.t[0]);gl.uniform4f(u.px,x/s.w,y/s.h,1/d.w,1/d.h)});gl.viewport(0,0,d.w,d.h);g.llena()}
    a(B2,p.suma,u=>{pon(0,B1.t[0]);pon(1,B3.t[0]);gl.uniform4f(u.px,0,0,1/B2.w,1/B2.h)});gl.viewport(0,0,B2.w,B2.h);g.llena();
    }
    o.fase&&o.fase("color");
    const n=o.near,f=o.far,cf=[n*f/(f-n),f/(f-n)];
    a(D,p.color,u=>{pon(0,A.t[0]);pon(2,B2.t[0]);pon(4,o.li,gl.TEXTURE_3D);pon(5,o.le,gl.TEXTURE_3D);gl.uniform4f(u.px,w,h,1/w,1/h);gl.uniform4f(u.cf,0,0,this.n%64*5.588238,o.brillo??1);gl.uniform1f(u.ext,o.ext)});this.franjas(w,h,W,H);
    if(!q){o.fase&&o.fase("vec");const[pw,ph]=this.zt;a(E,p.vec,u=>{pon(0,D.t[0]);pon(1,A.z);pon(2,Ep.t[2]);gl.uniform4f(u.re,w,h,1/w,1/h);gl.uniform4f(u.ji,this.jx,this.jy,0,0);gl.uniform4f(u.ea,pw/mw,ph/mh,(pw-.5)/mw,(ph-.5)/mh);gl.uniform4f(u.cf,...cf,0,0);gl.uniformMatrix3fv(u.MR,false,o.M.MR);gl.uniform3fv(u.MT,o.M.MT);gl.uniform3fv(u.MC,o.M.MC)});this.franjas(w,h,W,H);this.zt=[w,h];this.par^=1}
    o.fase&&o.fase("junta");
    a(Hn,q?p.quieta:p.junta,u=>{pon(0,D.t[0]);pon(3,Hp.t[0]);gl.uniform4f(u.re,w,h,1/w,1/h);gl.uniform4f(u.na,W,H,1/W,1/H);gl.uniform4f(u.ji,this.jx,this.jy,this.n%64*5.588238,0);gl.uniform4f(u.aj,q?this.pesoQuieto:this.pesoMov,this.hol,q?0:1/255,this.reinicia?0:1);
      if(!q){gl.uniform4fv(u.pr,this.pr);gl.uniform4fv(u.ab,o.sube?this.ab:this.al);gl.uniform1f(u.ac,o.sube?0:this.ac);pon(1,E.t[2]);pon(4,E.t[0]);pon(5,E.t[1]);gl.uniform4f(u.ea,1/mw,1/mh,(w-.5)/mw,(h-.5)/mh);gl.uniformMatrix3fv(u.MR,false,o.M.MR);gl.uniform3fv(u.MT,o.M.MT);gl.uniform3fv(u.MC,o.M.MC)}});this.franjas(W,H,W,H);
    o.fase&&o.fase("fin");
    if(!q&&!o.neg){this.copia(Hn,W,H)}else{gl.bindFramebuffer(gl.FRAMEBUFFER,null);const uf=usa(p.fin);pon(0,Hn.t[0]);gl.uniform4f(uf.fi,1-(o.neg||0),q?1/255:0,0,0);this.franjas(W,H,W,H)}this.reinicia=false;this.ult=Hn;
  }
}
// mide cuánto demora la tarjeta por cuadro, sin frenarla
export class Cron{
  constructor(g){this.g=g;this.Q=[];this.ms=0;this.hay=!!g.X.tq;this.L=[]}
  abre(){if(!this.hay||this.Q.length>5)return;const{gl,X}=this.g;this.q=gl.createQuery();gl.beginQuery(X.tq.TIME_ELAPSED_EXT,this.q)}
  cierra(dato){if(!this.q)return;const{gl,X}=this.g;gl.endQuery(X.tq.TIME_ELAPSED_EXT);this.Q.push([this.q,dato]);this.q=null}
  lee(){const{gl,X}=this.g,R=[];if(!this.hay)return R;while(this.Q.length&&gl.getQueryParameter(this.Q[0][0],gl.QUERY_RESULT_AVAILABLE)){const[q,d]=this.Q.shift(),t=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;gl.deleteQuery(q);if(!gl.getParameter(X.tq.GPU_DISJOINT_EXT))R.push([t,d])}return R}
}
