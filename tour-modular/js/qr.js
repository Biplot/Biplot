// Código QR versión 3, corrección L, máscara 0: hasta 53 caracteres.
export function qr(cv,txt){
  const by=[...new TextEncoder().encode(txt)];if(by.length>53)throw Error('link muy largo para el QR');
  const bits=[];const mete=(v,n)=>{for(let i=n-1;i>=0;i--)bits.push(v>>i&1)};mete(4,4);mete(by.length,8);by.forEach(b=>mete(b,8));mete(0,Math.min(4,440-bits.length));while(bits.length%8)bits.push(0);
  const d=[];for(let i=0;i<bits.length;i+=8)d.push(parseInt(bits.slice(i,i+8).join(''),2));for(let i=0;d.length<55;i++)d.push(i%2?17:236);
  const E=[],L=[];let x=1;for(let i=0;i<255;i++){E[i]=x;L[x]=i;x<<=1;if(x>255)x^=285}const mul=(a,b)=>a&&b?E[(L[a]+L[b])%255]:0;
  let g=[1];for(let i=0;i<15;i++){const n=Array(g.length+1).fill(0);g.forEach((c,j)=>{n[j]^=c;n[j+1]^=mul(c,E[i])});g=n}
  const r=[...d,...Array(15).fill(0)];for(let i=0;i<55;i++){const c=r[i];if(c)g.forEach((q,j)=>r[i+j]^=mul(q,c))}
  const todo=[...d,...r.slice(55)].flatMap(b=>[...Array(8)].map((_,i)=>b>>7-i&1));
  const N=29,M=[...Array(N)].map(()=>Array(N).fill(null)),pon=(f,c,v)=>{if(f>=0&&c>=0&&f<N&&c<N)M[f][c]=v};
  for(const[a,b]of[[0,0],[0,N-7],[N-7,0]])for(let i=-1;i<8;i++)for(let j=-1;j<8;j++)pon(a+i,b+j,i>=0&&j>=0&&i<7&&j<7&&(i%6===0||j%6===0||(i>1&&i<5&&j>1&&j<5))?1:0);
  for(let i=8;i<N-8;i++)M[6][i]=M[i][6]=i%2?0:1;
  for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)M[22+i][22+j]=Math.max(Math.abs(i),Math.abs(j))===1?0:1;
  const F='111011111000100'; // L, máscara 0
  for(let i=0;i<15;i++){const v=+F[i];if(i<6)M[8][i]=v;else if(i<8)M[8][i+1]=v;else if(i===8)M[7][8]=v;else M[14-i][8]=v;if(i<7)M[N-1-i][8]=v;else M[8][N-15+i]=v}M[N-8][8]=1;
  let k=0,up=true;for(let c=N-1;c>0;c-=2){if(c===6)c--;for(let q=0;q<N;q++){const f=up?N-1-q:q;for(const u of[c,c-1])if(M[f][u]===null)M[f][u]=(todo[k++]??0)^((f+u)%2===0?1:0)}up=!up}
  const X=cv.getContext('2d'),s=Math.floor(cv.width/(N+8)),o=(cv.width-s*N)>>1;X.fillStyle='#fff';X.fillRect(0,0,cv.width,cv.width);X.fillStyle='#182A66';M.forEach((f,i)=>f.forEach((v,j)=>v&&X.fillRect(o+j*s,o+i*s,s,s)));return M;
}
