// Sombreadores. Color x luz horneada + reflejo del recinto, igual que las imágenes aprobadas.
const f=n=>Number.isInteger(n)?n+'.':String(+n.toFixed(4));
export const PTS=[[5.2,4.85],[7.95,3.95],[11.2,2.45],[7.25,6.15],[12.9,4.75],[14.1,2.6],[16.4,3.2],[15.9,6.25],[13.15,7],[12,6.75],[2,4.9],[1.45,3],[5.3,9.6],[15.05,10.45],[20,5.6],[6,2.1,4.52],[8.3,4.5,4.52],[9.1,2.4,4.52],[12.55,2.5,4.52],[15.2,2.6,4.52],[12.5,4.65,4.52],[9.75,7.5,4.3],[6,7.2,4.52],[11.6,8.15,4.52],[12,5.85,4.52],[15.6,7.7,4.52],[4.2,2.6,4.52],[4.2,7.6,4.52]];
const F2=3.02,C2=5.72,CB=[5,1.05,11.65,5.1,F2,C2],CA=[4.45,1.05,12.95,8.1,0,2.8],CJ=[CA,CA,CA,CA,[8.65,4.15,17.35,5.35,0,2.8],[13.05,1.05,14.65,4.05,0,2.8],[14.75,1.05,17.35,4.05,0,2.8],[14.45,5.45,17.35,9.1,0,2.8],[11.85,5.45,14.45,9.1,0,2.8],[10.95,5.45,12.55,8.1,0,2.8],[-.1,0,4.3,11.9,-.15,7],[0,0,4.3,3.45,-.15,2.6],[0,8.25,11.85,11.9,-.15,7],[11.85,9.25,23.9,11.9,-.15,7],[17.5,0,23.9,11.9,-.15,7],CB,CB,CB,[11.75,1.05,13.2,4.05,F2,C2],[13.3,1.05,17.35,4.05,F2,C2],[10.95,4.15,14.35,5.15,F2,C2],[8.65,4.05,10.85,8.1,.5,C2],[5,5.15,8.55,9.1,F2,C2],[10.95,7.05,13.15,9.1,F2,C2],[10.95,5.25,13.15,6.95,F2,C2],[13.3,4.2,23.9,11.9,F2,9],[-6,1.05,4.85,4,F2,C2],[-6,5.15,4.85,9.1,F2,C2]];
export const NS=PTS.length;
export const cajasSondas=()=>{const a=new Float32Array(NS*12);PTS.forEach((p,i)=>a.set([p[0],-p[1],p[2]??1.5],i*4));CJ.forEach((c,i)=>{a.set([c[0]-.02,-c[3]-.02,c[4]-.02],(NS+i)*4);a.set([c[2]+.02,-c[1]+.02,c[5]+.02],(NS*2+i)*4)});return a};
// lo que cambia por cuadro
const CUA=`layout(std140) uniform Cuadro{mat4 VPr;vec4 q0;vec4 q1;vec4 q2;vec4 q3;vec4 q4;vec4 q5;vec4 q6;vec4 q7;};
#define ojo q0.xyz
#define sesgo q0.w
#define amE q1.xyz
#define corte q1.w
#define amI q2.xyz
#define filo q2.w
#define poche q3.xyz
#define conAmb q3.w
#define ciB q4.xyz
#define ciK q4.w
#define pant q5
#define corte2 q6.x
#define onda q6.y
#define hoja q6.z
#define tinta q6.w
#define hojaz q7.x
#define dcorte q7.y
// maqueta blanca: el color entra desde la calle hacia el patio
float blanca(vec3 p){return onda>40.?0.:smoothstep(-1.6,1.6,p.x+p.z*.6-onda);}
`;
const COR=CUA+`
float caja(vec3 p,vec3 a,vec3 b){return step(a.x,p.x)*step(p.x,b.x)*step(a.y,p.y)*step(p.y,b.y)*step(a.z,p.z)*step(p.z,b.z);}
vec3 amb_(vec3 p){if(conAmb<.5)return vec3(1.);float d=max(caja(p,vec3(4.4,-9.12,-.05),vec3(17.42,-.98,2.86))*(1.-step(p.x,11.78)*step(p.y,-8.17)),max(caja(p,vec3(4.95,-9.1,2.86),vec3(13.22,-1.02,5.75)),max(caja(p,vec3(3.44,-5.02,2.86),vec3(5.,-4.13,5.75)),caja(p,vec3(13.1,-4.1,2.86),vec3(17.35,-1.02,5.75)))));return mix(amE,amI,d);}
#ifdef MAQ
void corta(vec3 p){if(p.z>(p.x<17.7?corte:corte2)||p.x<-.16||p.x>24.03||p.y>.12||p.y<-12.03||p.z<-.34)discard;}
vec3 arma(vec3 c,vec3 p){return mix(c,vec3(.25,.75,2.6),filo*smoothstep(.10,0.,(p.x<17.7?corte:corte2)-p.z));}
// cuánto se le puede creer al cuadro anterior: poco en la franja recién aparecida y donde está entrando el color
float vivo(vec3 p){float a=1.;if(dcorte>0.)a=smoothstep(dcorte*1.5,dcorte*4.+.01,(p.x<17.7?corte:corte2)-p.z);if(onda<40.){float b=blanca(p);a*=1.-3.2*b*(1.-b);}return a;}
// las hojas no asoman al otro lado del deslinde
void hojas(vec3 p){corta(p);if(p.x<0.||p.x>23.9||p.y>0.||p.y<-11.9)discard;}
#else
void hojas(vec3 p){}
float vivo(vec3 p){return 1.;}
void corta(vec3 p){}
vec3 arma(vec3 c,vec3 p){return c;}
#endif
`;
const REF=ps=>`const float PI_=3.14159265;
layout(std140) uniform Sondas{vec4 pP[${NS}];vec4 pA[${NS}];vec4 pB[${NS}];};
vec3 dec(vec3 c){return exp2(c*11.-7.)-.0078125;}
uniform sampler2DArray sondas;uniform sampler2D zona,zona2;
vec2 equi(vec3 d){vec2 a=abs(d.xy);float k=min(a.x,a.y)/max(max(a.x,a.y),1e-6),s=k*k,r=((-.0464964749*s+.15931422)*s-.327622764)*s*k+k;if(a.x>a.y)r=1.57079637-r;if(d.y<0.)r=PI_-r;if(d.x<0.)r=-r;float z=min(abs(d.z),1.),q=1.57079633-sqrt(1.-z)*(1.5707288+z*(-.2121144+z*(.074261-.0187293*z)));return vec2(.5+r/(2.*PI_),.5+(d.z<0.?-q:q)/PI_);}
vec3 una(int i,vec3 p,vec3 r,vec3 ir,float l){vec3 d=r;if(l<7.){vec3 a=pA[i].xyz,b=pB[i].xyz;p=clamp(p,a+.01,b-.01);vec3 t=max((a-p)*ir,(b-p)*ir);d=normalize(p+r*min(min(t.x,t.y),t.z)-pP[i].xyz);}return dec(textureLod(sondas,vec3(equi(d),float(i)),l).rgb);}
// qué recintos se reflejan en este punto y en qué mezcla
vec3 zo(vec3 p,vec3 n){vec2 q=clamp(vec2((p.x+n.x*.07+.3)/24.6,(-(p.y+n.y*.07)+.3)/12.6),.001,.999);vec4 z=p.z>2.93?textureLod(zona2,q,0.):textureLod(zona,q,0.);return vec3(floor(z.rg*255.+.5),z.b);}
vec3 refl(vec3 z,vec3 p,vec3 r,float l){r+=step(abs(r),vec3(1e-4))*1e-4;vec3 ir=1./r;vec3 c=una(int(z.x),p,r,ir,l);if(z.z>.004&&z.x!=z.y)c=mix(c,una(int(z.y),p,r,ir,l),z.z);return c;}
float lodde(float g){return max(0.,log2(max(1.,260.*g*g*${ps.toFixed(2)})));}
vec2 amb(float r,float nv){vec4 k=r*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a=min(k.x*k.x,exp2(-9.28*nv))*k.x+k.y;return vec2(-1.04,1.04)*a+k.zw;}
`;
// k: [giro cos, sen, escala uv][color, relieve][mult, rugosidad][sat, val, gamma, metal][barniz, felpa, opacidad, -][caja uv][caja de posición]
const BASE=CUA+`uniform vec4 k[7];layout(std140) uniform Giros{mat4 giros[10];};in vec4 a,n,l;in vec2 u;invariant gl_Position;
vec3 lugar(out vec3 N,out float mv){mat4 g=giros[int(a.w*65535.+.5)];vec3 p=(g*vec4(a.xyz*k[6].w+k[6].xyz,1.)).xyz;N=mat3(g)*n.xyz;mv=g[0][3];gl_Position=VPr*vec4(p-ojo,1.);return p;}
`;
export const VS=BASE+`out vec3 P,N;out vec2 uvm;out float mv;
#ifdef MAPA
out vec2 uvl;
#else
out vec3 vL;
#endif
void main(){P=lugar(N,mv);uvm=u*k[5].zw+k[5].xy;
#ifdef MAPA
  uvl=l.xy;
#else
  vL=exp2(l.rgb*11.-7.)-.0078125;
#endif
}`;
export const VZ=BASE+`out vec3 P;void main(){vec3 N;float m;P=lugar(N,m);}`;
export const FZ=COR+`in vec3 P;out vec4 sal;void main(){
#ifdef MAQ
  corta(P);
#ifdef MAPA
  if(!gl_FrontFacing&&P.z<-.05)discard;
#endif
#endif
  sal=vec4(0.);}`;
export const FS=ps=>COR+REF(ps)+`in vec3 P,N;in vec2 uvm;in float mv;out vec4 sal;uniform sampler2D tD,tN,tL;uniform vec4 k[7];
#ifdef MAPA
in vec2 uvl;
#else
in vec3 vL;
#endif
void main(){
  float ru=k[2].w,me=k[3].w,co=k[4].x,sh=k[4].y;
#ifdef TEX
  vec2 q=mat2(k[0].x,k[0].y,-k[0].y,k[0].x)*(uvm*k[0].zw);vec4 t=texture(tD,q,sesgo);
#endif
#ifdef VISI
  corta(P);
#endif
  vec3 V=normalize(ojo-P),Ng=normalize(N);if(dot(Ng,V)<0.&&!gl_FrontFacing)Ng=-Ng;vec3 n=Ng,a=k[1].rgb;
#ifdef TEX
  float mx=max(t.r,max(t.g,t.b));a=max(vec3(0.),mix(vec3(mx),t.rgb,k[3].x))*k[3].y;if(k[3].z!=1.)a=pow(a,vec3(k[3].z));a*=k[2].rgb;
#endif
#ifdef NOR
  vec2 q2=mat2(k[0].x,k[0].y,-k[0].y,k[0].x)*(uvm*k[0].zw);
  vec3 m=texture(tN,q2,sesgo).xyz*2.-1.;vec3 p1=dFdx(P),p2=dFdy(P);vec2 u1=dFdx(q2),u2=dFdy(q2);vec3 c1=cross(p2,Ng),c2=cross(Ng,p1),T=c1*u1.x+c2*u2.x,Bt=c1*u1.y+c2*u2.y;
  float iv=inversesqrt(max(max(dot(T,T),dot(Bt,Bt)),1e-20));n=normalize(T*iv*m.x*k[1].w+Bt*iv*m.y*k[1].w+Ng*max(m.z,.2));
#endif
#ifdef MAPA
  vec3 L=dec(texture(tL,uvl,sesgo).rgb);
#else
  vec3 L=vL;
#endif
  L=max(L,0.);
#ifdef MAQ
  bool techo=P.z>5.9&&Ng.z>.6;if(techo)L=vec3(3.3,3.15,2.9);
#endif
  float lu=dot(L,vec3(.25,.6,.15));
#ifdef NOR
  L*=clamp(1.+1.1*dot(n-Ng,normalize(vec3(-.45,.35,.75)+V*.35)),.45,1.6);
#endif
  float nv=clamp(dot(n,V),.02,1.);vec3 r=reflect(-V,n);if(dot(r,Ng)<0.)r=normalize(r-Ng*dot(r,Ng)*1.02);float oc=mix(clamp(lu*9.,.12,1.),1.,me*.5);
  vec3 f0=mix(vec3(.04),a,me);vec2 ab=amb(ru,nv);vec3 zz=zo(P,Ng),e=refl(zz,P,r,lodde(ru))*(f0*ab.x+ab.y)*oc;
#ifdef MAQ
  if(techo)e=vec3(.05,.055,.065);
#endif
  float fr=pow(1.-nv,3.);vec3 c=a*(1.-me)*L*.96;c+=sh*.22*fr*L*(a*.6+.4*vec3(dot(a,vec3(.33))));
  if(co>0.){float f=(.04+.96*fr*(1.-nv)*(1.-nv))*co;vec3 rc=reflect(-V,normalize(mix(Ng,n,.4)));c=(c+e)*(1.-f)+refl(zz,P,rc,lodde(.1))*f*oc;}else c+=e;
#ifdef MAQ
  float bl=blanca(P);if(bl>0.)c=mix(c,vec3(.74,.77,.82)*max(mix(vec3(lu),L,.25),vec3(.16)),bl);
#endif
  c=arma(c*amb_(P+Ng*.1),P);
#ifdef VISI
  sal=vec4(c,k[4].z);
#else
  sal=vec4(c,(1.-mv)*vivo(P));
#endif
}`;
export const FQ=CUA+`in vec3 P;out vec4 sal;void main(){sal=vec4(poche,dcorte>0.?P.x<17.7?.5:.1:1.);}`;
export const VK=CUA+`uniform float n;out vec2 v;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);vec3 p=vec3(mix(vec2(-.4,-12.2),vec2(17.7,.2),q),corte-.0015);v=vec2((p.x+.4)/24.8,(n+(p.y+12.2)/12.4)*.5);gl_Position=VPr*vec4(p-ojo,1.);}`;
export const FK=CUA+`in vec2 v;uniform sampler2D t0;out vec4 sal;void main(){if(texture(t0,v,sesgo).r<.5)discard;sal=vec4(poche,1.);}`;
export const FH=COR+`in vec3 P;in vec2 uvm;uniform sampler2D tD;uniform vec4 k[7];out vec4 sal;void main(){if(texture(tD,mat2(k[0].x,k[0].y,-k[0].y,k[0].x)*(uvm*k[0].zw),sesgo).a<.45)discard;hojas(P);sal=vec4(0.);}`;
export const FE=COR+`in vec3 P,N;in float mv;uniform vec4 k[7];out vec4 sal;void main(){float f=.72+.28*abs(dot(normalize(N),normalize(ojo-P)));sal=vec4(mix(k[1].rgb*f,vec3(1.1),blanca(P)),1.);}`;
export const FM=ps=>COR+REF(ps)+`in vec3 P,N;uniform sampler2D tR;uniform vec4 hay;out vec4 sal;void main(){vec3 n=normalize(N),V=normalize(ojo-P),c;if(dot(n,V)<0.)n=-n;if(hay.x>.5)c=textureLod(tR,vec2(pant.x-gl_FragCoord.x,gl_FragCoord.y)*hay.yz,0.).rgb;else c=refl(zo(P,n),P,reflect(-V,n),0.);sal=vec4(mix(c*vec3(.88,.87,.85),vec3(.9,.95,1.02),blanca(P)),hay.x>.5?.25:1.);}`;
export const FV=ps=>COR+REF(ps)+`in vec3 P,N;out vec4 sal;void main(){corta(P);vec3 n=normalize(N),V=normalize(ojo-P);if(dot(n,V)<0.)n=-n;float nv=clamp(dot(n,V),.001,1.),f=min(1.,(.035+.965*pow(1.-nv,5.))*1.8);sal=vec4(refl(zo(P,n),P,reflect(-V,n),0.)*f*amE,f+.035);}`;
// pasto: cada hoja se ensancha con la distancia y se dibujan menos hojas
export const VP=CUA+`uniform vec4 k[7];in vec4 a,n,l;out vec3 c;void main(){vec3 p=a.xyz*k[6].w+k[6].xyz;float t=n.w,d=distance(p,ojo),w=max(k[0].x,d*k[0].y);p.xy=clamp(p.xy+n.xy*w,vec2(.05,-11.95),vec2(23.85,-.05));vec3 L=exp2(l.rgb*11.-7.)-.0078125;c=mix(vec3(.030,.048,.014),mix(vec3(.20,.27,.075),vec3(.27,.29,.10),l.a),t)*L*1.25;c=mix(c,vec3(.7,.73,.77)*dot(L,vec3(.25,.6,.15)),blanca(p));gl_Position=VPr*vec4(p-ojo,1.);}`;
export const FP=CUA+`in vec3 c;out vec4 sal;void main(){sal=vec4(c*amE,1.);}`;
// cables de las lámparas: casi siempre más finos que un pixel. Se trazan como una cinta que mira a la cámara y cada pixel toma justo la parte que tapa el cable, así no se cortan al moverse
export const VW=CUA+`uniform float n1;in vec4 a,n;out vec3 P,c;out vec2 e;void main(){vec3 d=a.xyz-ojo;float w=max((VPr*vec4(d,1.)).w,0.);vec2 h=d.xy/max(length(d.xy),1e-4);e=vec2(a.w*(n.w+w*n1),n.w);P=a.xyz+vec3(vec2(-h.y,h.x)*e.x-h*n.w,0.);c=n.rgb;gl_Position=VPr*vec4(P-ojo,1.);}`;
export const FW=COR+`uniform float n1;in vec3 P,c;in vec2 e;out vec4 sal;void main(){corta(P);float p=n1/gl_FragCoord.w,a=max(e.x-.5*p,-e.y)/e.y,b=min(e.x+.5*p,e.y)/e.y,t=clamp((b-a)*e.y/p,0.,1.),re=1.35-.35*(a*a+a*b+b*b);sal=vec4(arma(mix(c*re,vec3(.3),blanca(P))*amb_(P),P),t);}`;
// cielo, árboles de fondo y estudio
const RAY=`uniform mat3 D;vec3 rayo(vec2 q){return D*vec3(q,1.);}`;
export const VC=`out vec2 q;void main(){q=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(q,1.,1.);}`;
export const FC=CUA+RAY+`in vec2 q;uniform sampler2D t0;out vec4 sal;void main(){vec3 d=normalize(rayo(q));vec3 c=(exp2(textureLod(t0,vec2(.5+atan(d.x,d.y)/6.2831853,.5+asin(clamp(d.z,-1.,1.))/3.14159265),0.).rgb*11.-7.)-.0078125)*amE;c=mix(c,ciB*(.35+.65*exp(-max(d.z,0.)*4.)),ciK);sal=vec4(c,1.);}`;
export const VA=CUA+`in vec4 a;in vec2 u;out vec2 v;void main(){v=u;gl_Position=VPr*vec4(a.xyz-ojo,1.);}`;
export const FA=CUA+`in vec2 v;uniform sampler2D t0;out vec4 sal;void main(){vec4 c=texture(t0,v,sesgo);if(c.a<.4)discard;sal=vec4((exp2(c.rgb*11.-7.)-.0078125)*amE,1.);}`;
export const FU=CUA+RAY+`in vec2 q;uniform vec3 c0,c1;out vec4 sal;void main(){vec3 d=normalize(rayo(q));vec3 c=mix(c0,c1,smoothstep(-.05,.5,d.z));
if(d.z<-.001){vec3 p=ojo+d*((-.95-ojo.z)/d.z);vec2 e=abs(p.xy-vec2(11.95,-5.95))-vec2(12.3,6.3);float s=length(max(e,0.))+min(max(e.x,e.y),0.);float g=.62*exp(-max(s,0.)*.55)+.25*exp(-max(s,0.)*.13);c=c0*(1.-g*.85);}sal=vec4(c,1.);}`;
// base de la maqueta y paneles solares: cajas sueltas (a: posición, n: normal, u: uv)
export const VB=CUA+`in vec4 a,n;in vec2 u;out vec3 P,N;out vec2 v;void main(){P=a.xyz;N=n.xyz;v=u;gl_Position=VPr*vec4(P-ojo,1.);}`;
export const FB=CUA+`in vec3 P,N;in vec2 v;out vec4 sal;void main(){sal=vec4(vec3(2.1,2.15,2.25)*(.42+.4*max(0.,N.z)+.22*max(0.,-N.x)+.1*max(0.,-N.y))*amE*mix(.34,1.,smoothstep(.05,.6,amE.g)),1.);}`;
export const FL=COR+`in vec3 P,N;in vec2 v;out vec4 sal;void main(){corta(P);vec3 n=normalize(N),V=normalize(ojo-P);vec2 g=abs(fract(v*vec2(6.,10.))-.5);float l=smoothstep(.44,.48,max(g.x,g.y))*step(.5,n.z);vec3 c=mix(vec3(.03,.05,.13),vec3(.35,.38,.44),l*.5);if(n.z<.5)c=vec3(.5);float f=.04+.96*pow(1.-clamp(dot(n,V),0.,1.),5.);c+=vec3(.9,1.15,1.5)*f*.9;sal=vec4(arma(mix(c,vec3(.8),blanca(P))*amE,P),1.);}`;
// hoja del plano 2D: papel que se desvanece desde los bordes y tinta que queda un rato más sobre el piso
export const VJ=CUA+`uniform vec4 hj;out vec2 p,v;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;p=q*140.;vec2 w=p+vec2(12.,-6.);v=(vec2(w.x,-w.y)-hj.xy)/hj.zw;gl_Position=VPr*vec4(vec3(w,hojaz)-ojo,1.);}`;
export const FJ=CUA+`in vec2 p,v;uniform sampler2D t0;uniform vec3 ra[17];out vec4 sal;void main(){float a=texture(t0,v,sesgo).r,k=a*16.,i=min(floor(k),15.),pa=hoja*(1.-(1.-hoja)*smoothstep(7.,24.,length(p*vec2(1.,1.5)))),t=(1.-pa)*a*tinta;sal=vec4(exp2(mix(ra[int(i)],ra[int(i)+1],k-i))*pa+exp2(ra[16])*t,pa+t);}`;
// tapa de lo que queda detrás del panel: nada se dibuja ahí
export const VT=`uniform vec4 r;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);gl_Position=vec4(mix(r.xy,r.zw,q),-1.,1.);}`;
export const FT=`out vec4 sal;void main(){sal=vec4(0.);}`;
