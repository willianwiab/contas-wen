// Escultor: junta formas redondas numa malha só, bem lisinha.
self.MALHA=(function(){
const V={};
V.min=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
V.max=(a,b,k)=>-V.min(-a,-b,k);
V.bola=(x,y,z,a,b,c,r)=>Math.hypot(x-a,y-b,z-c)-r;
V.elip=(x,y,z,a,b,c,p,q,r)=>{x-=a;y-=b;z-=c;const k0=Math.hypot(x/p,y/q,z/r),k1=Math.hypot(x/p/p,y/q/q,z/r/r);return k1<1e-6?-Math.min(p,q,r):k0*(k0-1)/k1};
// cano que engrossa ou afina de a até b
V.cano=(x,y,z,a,b,r1,r2)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2],h=Math.max(0,Math.min(1,(px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz)));return Math.hypot(px-bx*h,py-by*h,pz-bz*h)-(r1+(r2-r1)*h)};
V.caixa=(x,y,z,a,b,c,p,q,s,r)=>{x=Math.abs(x-a)-p+r;y=Math.abs(y-b)-q+r;z=Math.abs(z-c)-s+r;return Math.hypot(Math.max(x,0),Math.max(y,0),Math.max(z,0))+Math.min(Math.max(x,y,z),0)-r};
V.anel=(x,y,z,a,b,c,R,r)=>Math.hypot(Math.hypot(x-a,z-c)-R,y-b)-r;
function faz(f,lo,hi,h){const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+1),[A,B,C]=n,S=new Float32Array(A*B*C);let i=0;
 for(let c=0;c<C;c++)for(let b=0;b<B;b++)for(let a=0;a<A;a++)S[i++]=f(lo[0]+a*h,lo[1]+b*h,lo[2]+c*h);
 const id=new Int32Array(A*B*C).fill(-1),P=[],I=[],at=(a,b,c)=>a+A*(b+B*c),AR=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],v=new Float32Array(8);
 for(let c=0;c<C-1;c++)for(let b=0;b<B-1;b++)for(let a=0;a<A-1;a++){let m=0;for(let q=0;q<8;q++){v[q]=S[at(a+(q&1),b+(q>>1&1),c+(q>>2))];if(v[q]<0)m|=1<<q}if(m===0||m===255)continue;let x=0,y=0,z=0,k=0;for(const[p,q]of AR){if((v[p]<0)===(v[q]<0))continue;const t=v[p]/(v[p]-v[q]);x+=(p&1)+t*((q&1)-(p&1));y+=(p>>1&1)+t*((q>>1&1)-(p>>1&1));z+=(p>>2)+t*((q>>2)-(p>>2));k++}id[at(a,b,c)]=P.length/3;P.push(lo[0]+(a+x/k)*h,lo[1]+(b+y/k)*h,lo[2]+(c+z/k)*h)}
 const quad=(p,q,r,s,w)=>{if(p<0||q<0||r<0||s<0)return;w?I.push(p,q,r,p,r,s):I.push(p,r,q,p,s,r)};
 for(let c=1;c<C-1;c++)for(let b=1;b<B-1;b++)for(let a=1;a<A-1;a++){const s=S[at(a,b,c)]<0;
  if(s!==S[at(a+1,b,c)]<0)quad(id[at(a,b-1,c-1)],id[at(a,b,c-1)],id[at(a,b,c)],id[at(a,b-1,c)],s);
  if(s!==S[at(a,b+1,c)]<0)quad(id[at(a-1,b,c-1)],id[at(a-1,b,c)],id[at(a,b,c)],id[at(a,b,c-1)],s);
  if(s!==S[at(a,b,c+1)]<0)quad(id[at(a-1,b-1,c)],id[at(a,b-1,c)],id[at(a,b,c)],id[at(a-1,b,c)],s)}
 const N=new Float32Array(P.length),e=h*.45;for(let i=0;i<P.length;i+=3){const x=P[i],y=P[i+1],z=P[i+2],a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e),l=Math.hypot(a,b,c)||1;N[i]=a/l;N[i+1]=b/l;N[i+2]=c/l;const d=Math.max(-h*.5,Math.min(h*.5,f(x,y,z)));P[i]-=N[i]*d*.7;P[i+1]-=N[i+1]*d*.7;P[i+2]-=N[i+2]*d*.7}
 return{P:new Float32Array(P),N,I}}
return{V,faz}})();
