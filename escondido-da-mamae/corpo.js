// Personagens. A cabeça vem do modelo em gente.js (licença CC0, de innerscene.com); corpo, roupa, cabelo e rosto são feitos aqui.
(function(){
const G=self.GENTE,T=THREE,{V,faz}=MALHA,buf=(b,A)=>new A(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer),CARR=[],CAB={};
const cor=c=>new T.Color(c).convertSRGBToLinear(),mm=(x,a,b)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
function tex(u){const t=new T.Texture,i=new Image;t.flipY=false;t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;CARR.push(new Promise(f=>{i.onload=()=>{t.image=i;t.needsUpdate=true;f()};i.onerror=f}));i.src=u;return t}
// medidas da cabeça de cada modelo, já com o pescoço na mesma altura
const MED={h:{dy:-.04,olho:[.0335,1.21,.107],boca:1.141,fz:.121,c:[0,1.222,.04],r:[.087,.098,.103],nar:1.17},m:{dy:0,olho:[.0335,1.222,.086],boca:1.158,fz:.103,c:[0,1.234,.02],r:[.083,.098,.095],nar:1.187}};
for(const k of['h','m']){const p=G[k].partes.find(p=>p.nome==='cabeca'),g=new T.BufferGeometry,P=buf(p.p,Int16Array),U=buf(p.u,Uint16Array),I=buf(p.i,Uint16Array),pos=new Float32Array(P.length),uv=new Float32Array(U.length),n=P.length/3;
 for(let i=0;i<P.length;i++)pos[i]=P[i]/20000+(i%3===1?MED[k].dy:0);for(let i=0;i<U.length;i++)uv[i]=U[i]/65535*p.es[i%2]+p.lo[i%2];
 const J=[];for(let i=0;i<I.length;i+=3)if(Math.min(pos[I[i]*3+1],pos[I[i+1]*3+1],pos[I[i+2]*3+1])>1.075)J.push(I[i],I[i+1],I[i+2]);
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(buf(p.n,Int8Array),3,true));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(J);CAB[k]={g,t:tex(G[k].tex.pele)}}
const jm=G.m.juntas,nomes=G.ossos;
function ossos(){const v=(n,s)=>new T.Vector3(jm[n][0]*s,jm[n][1],jm[n][2]),B=nomes.map(n=>{const b=new T.Bone;b.name=n;return b}),[co,ca,bE,aE,bD,aD,pE,cE,pD,cD]=B,C=new T.Vector3(0,jm.quadril[1],jm.quadril[2]);co.position.copy(C);
 const f=(b,pai,abs,ap)=>{pai.add(b);b.position.copy(abs).sub(ap)};f(ca,co,v('pescoco',1),C);for(const[s,b,a,p,c]of[[1,bE,aE,pE,cE],[-1,bD,aD,pD,cD]]){f(b,co,v('ombro',s),C);f(a,b,v('cotovelo',s),v('ombro',s));f(p,co,v('quadril',s),C);f(c,p,v('joelho',s),v('quadril',s))}return B}
// ---------- corpo em pé: onde fica cada junta
const Q=.9,DB=[.72,-.694,0],DP=[.07,-.9975,0],F3=n=>new T.Vector3(...jm[n]),BR=F3('cotovelo').distanceTo(F3('ombro')),AN=F3('pulso').distanceTo(F3('cotovelo')),CO=F3('joelho').distanceTo(F3('quadril')),CA=F3('tornozelo').distanceTo(F3('joelho'));
const an=(p,d,l)=>[p[0]+d[0]*l,p[1]+d[1]*l,p[2]+d[2]*l],OM=[jm.ombro[0],Q+jm.ombro[1]-jm.quadril[1],jm.ombro[2]-jm.quadril[2]+0],PE=[jm.quadril[0],Q,0],CT=an(OM,DB,BR),PU=an(CT,DB,AN),JO=an(PE,DP,CO),TO=an(JO,DP,CA),NK=[0,Q+jm.pescoco[1]-jm.quadril[1],-.005];
const FORMA={ // altura, largura, fundura do tronco; grossura de braço e perna
 h:{t:[[.8,.138,.1],[.92,.146,.106],[1.07,.137,.1],[1.24,.165,.112],[1.34,.166,.1],[1.42,.105,.075],[1.5,.05,.05]],b:[.05,.04,.029],p:[.082,.056,.04],n:.052,o:.054,m:1.12},
 m:{t:[[.8,.146,.104],[.92,.15,.106],[1.09,.108,.082],[1.25,.13,.094],[1.34,.137,.082],[1.41,.09,.065],[1.5,.044,.044]],b:[.041,.033,.025],p:[.084,.052,.035],n:.043,o:.044,m:.98,busto:1},
 c:{t:[[.8,.138,.106],[.92,.142,.11],[1.08,.13,.106],[1.25,.134,.098],[1.34,.138,.082],[1.41,.092,.066],[1.5,.046,.046]],b:[.045,.038,.031],p:[.08,.058,.045],n:.045,o:.047,m:1.12}};
const perfil=(t,y)=>{if(y<=t[0][0])return[t[0][1],t[0][2]];for(let i=1;i<t.length;i++)if(y<=t[i][0]){const u=mm(y,t[i-1][0],t[i][0]);return[mix(t[i-1][1],t[i][1],u),mix(t[i-1][2],t[i][2],u)]}const q=t[t.length-1];return[q[1],q[2]]};
// x já vem positivo (o corpo é igual dos dois lados)
function tronco(F,x,y,z,g){const[w,d]=perfil(F.t,y),a=w+g,b=d+g,k=Math.pow(Math.pow(x/a,2.4)+Math.pow(Math.abs(z)/b,2.4),1/2.4);let r=(k-1)*Math.min(a,b)*.9;if(F.busto)r=V.min(r,V.elip(x,y,z,.058,1.245,.058,.055+g,.055+g,.052+g),.05);return r}
const braco=(F,x,y,z,g,g2)=>Math.min(V.cano(x,y,z,OM,CT,F.b[0]+g,F.b[1]+g),V.cano(x,y,z,CT,PU,F.b[1]+g,F.b[2]+(g2===undefined?g:g2)));
const perna=(F,x,y,z,g,g2)=>V.min(V.cano(x,y,z,[PE[0]-.005,PE[1]-.02,0],JO,F.p[0]+g,F.p[1]+g),V.cano(x,y,z,JO,TO,F.p[1]+g,F.p[2]+(g2===undefined?g:g2)),.03);
const pB=(x,y,z)=>(x-OM[0])*DB[0]+(y-OM[1])*DB[1],pP=(x,y)=>(x-PE[0])*DP[0]+(y-PE[1])*DP[1];
const COM={terno:BR+AN-.012,moletom:BR+AN-.01,jaqueta:BR+AN-.01,camiseta:.135,vestido:.085,polo:.13};
const PECAS={
 pele:F=>[(x,y,z)=>{const u=pB(x,y,z);let r=V.cano(x,y,z,[0,1.36,0],[0,1.53,.004],F.n+.012,F.n);const a=Math.min(braco(F,x,y,z,0),V.max(V.cano(x,y,z,[.05,1.38,0],OM,F.n+.012,F.b[0]),.02,.01));r=V.min(r,V.max(tronco(F,x,y,z,-.004),1.3-y,.02),.04);r=V.min(r,a,.03);
   // mão com polegar e quatro dedos
   const m=F.m,v=-(x-PU[0])*DB[1]+(y-PU[1])*DB[0],w=u-BR-AN;const M=V.min(V.elip(w,v,z,.043*m,0,0,.045*m,.017*m,.036*m),V.cano(w,v,z,[.015*m,0,.022*m],[.058*m,.002,.056*m],.0125*m,.0105*m),.014);let D=9;for(let i=0;i<4;i++){const q=(-1.5+i)*.0175*m,l=[.106,.117,.12,.108][i]*m;D=Math.min(D,V.cano(w,v,z,[.06*m,0,q],[l,-.004*m,q*1.12],.0108*m,.0092*m))}r=V.min(r,V.min(M,D,.01),.016);return r},[-.66,.86,-.13],[.66,1.56,.14],.0125],
 pernas:F=>[(x,y,z)=>perna(F,x,y,z,0),[-.24,.07,-.12],[.24,.94,.12],.0135],
 camiseta:F=>camisa(F,'camiseta',.014),polo:F=>camisa(F,'polo',.014),regata:F=>camisa(F,'regata',.012),moletom:F=>camisa(F,'moletom',.024),jaqueta:F=>camisa(F,'jaqueta',.024),terno:F=>camisa(F,'terno',.021),vestido:F=>camisa(F,'vestido',.012),
 calca:F=>baixo(F,9),bermuda:F=>baixo(F,CO+.02),short:F=>baixo(F,.19),
 saia:F=>[(x,y,z)=>saia(F,x,y,z,.6,.02),[-.34,.55,-.3],[.34,1.06,.3],.014],
 tenis:F=>[(x,y,z)=>{const c=TO[0]+.004,m=F.m*.98;let r=V.elip(x,y,z,c,.05,.055,.047*m,.047,.125*m);r=V.min(r,V.cano(x,y,z,[c,.05,-.012],[c,.125,-.012],.05*m,.05*m),.05);r=V.max(r,y-.128,.012);r=V.min(r,V.max(V.elip(x,y,z,c,.02,.05,.054*m,.05,.137*m),Math.abs(y-.02)-.019,.008),.006);return V.max(r,.002-y,.003)},[-.235,-.015,-.13],[.235,.155,.25],.0095]};
function saia(F,x,y,z,fim,g){const Y=fim===.6?.885:1.02,t=Math.max(0,(Y-y)/(Y-fim));if(fim===.6)g=y>.86?.004:.016;const[w,d]=perfil(F.t,Math.max(y,.93)),o=1+.045*Math.sin(Math.atan2(z,x)*9)*t,a=(w+g+t*.095)*o,b=(d+g+t*.125)*o;return Math.max((Math.hypot(x/a,z/b)-1)*Math.min(a,b)*.9,fim-y,y-1.045)}
function camisa(F,q,g){const C=COM[q],fim=q==='terno'?.775:q==='vestido'?.95:q==='regata'?.865:q==='jaqueta'||q==='moletom'?.87:.852,gola=q==='regata'?.078:q==='terno'?.05:.064,G2=q==='terno'?.018:q==='moletom'||q==='jaqueta'?.02:.014;
 const f=(x,y,z)=>{let r=tronco(F,x,y,z,g+(q!=='vestido'?mm(y,1.1,.9)*(F.busto?.014:.028):0));r=V.max(r,y-1.445,.02);
  r=V.min(r,V.cano(x,y,z,[.03,1.37,0],OM,F.n+.02+g*.5,F.o+g*.3),.05);if(q==='regata')r=V.max(r,x-.132-Math.max(0,1.3-y)*.35,.012);
  else{const u=pB(x,y,z),cu=q==='moletom'||q==='jaqueta'?mm(u,C-.035,C-.02)*-.008:q==='camiseta'||q==='polo'||q==='vestido'?mm(u,.02,C)*.013:0;r=V.min(r,Math.max(braco(F,x,y,z,G2+cu),u-C),.035)}
  r=V.max(r,-V.elip(x,y,z,0,1.475,.018,gola+.004,.062,gola+.012),.008);
  if(q==='vestido')r=V.min(r,saia(F,x,y,z,.56,.012),.02);else r=Math.max(r,fim-y);
  if(q==='moletom'){r=V.min(r,V.cano(x,y,z,[0,1.4,-.075],[.055,1.425,-.045],.042,.03),.03);r=V.min(r,V.cano(x,y,z,[.055,1.425,-.045],[.045,1.395,.055],.026,.016),.02);r=V.min(r,V.caixa(x,y,z,0,.985,F.t[2][2]+g-.002,.09-(1.03-y)*-.4,.05,.012,.01),.01)}
  if(q==='polo'||q==='terno'||q==='jaqueta')r=V.min(r,V.max(V.anel(x,y,z*.92,0,1.425,-.004,F.n+.022,.0165),z-.06+x*.2,.01),.008);
  return r};const L=q==='vestido'?.33:.3;return[f,[-(q==='regata'?.24:.5),q==='vestido'?.53:.76,q==='vestido'?-.29:-.17],[q==='regata'?.24:.5,1.5,q==='vestido'?.29:.18],q==='vestido'?.0145:.0125]}
function baixo(F,L){const cal=L>8;return[(x,y,z)=>{let r=V.max(V.max(tronco(F,x,y,z,.012),y-1.02,.006),.845-y,.05);let p=perna(F,x,y,z,.013+(cal?.006:mm(pP(x,y),0,L)*.016),cal?.021:.02);r=V.min(r,Math.max(p,pP(x,y)-(cal?CO+CA-.03:L)),.035);return r},[-.25,cal?.09:.4,-.15],[.25,1.05,.15],.0135]}
const GEO={};
function peca(forma,q){const id=forma+q;if(GEO[id])return GEO[id];const F=FORMA[forma],[f,lo,hi,h]=PECAS[q](F),m=faz((x,y,z)=>f(Math.abs(x),y,z),lo,hi,h),n=m.P.length/3,si=new Uint8Array(n*4),sw=new Float32Array(n*4),bo=new Float32Array(n);
 for(let i=0;i<n;i++){const X=m.P[i*3],y=m.P[i*3+1],z=m.P[i*3+2],x=Math.abs(X),e=X>0,u=pB(x,y,z),t=pP(x,y),w={0:1},b=q==='pele'||!/calca|bermuda|short|saia|tenis|pernas/.test(q)?mm(u,-.045,.055)*mm(x,.1,.17)*mm(y,.8,.95)*(u>BR&&x>.4?1:mm(braco(F,x,y,z,0),.075,.028)):0;
  if(b>0){const c=mm(u,BR-.045,BR+.045);w[0]=1-b;w[e?2:4]=b*(1-c);w[e?3:5]=b*c}
  else{const sa=q==='saia'||q==='vestido',p=q==='tenis'?1:sa?mm(y,.96,.8)*.97:mm(t,-.075,.06)*mm(x,-.02,.03);if(p>0){const c=sa?0:q==='tenis'?1:mm(t,CO-.05,CO+.05),l=sa?mm(X,-.09,.09):e?1:0;w[0]=1-p;w[6]=p*(1-c)*l;w[7]=p*c*l;w[8]=p*(1-c)*(1-l);w[9]=p*c*(1-l)}}
  const L=Object.entries(w).filter(a=>a[1]>.001).sort((a,b)=>b[1]-a[1]).slice(0,4),s=L.reduce((a,b)=>a+b[1],0);L.forEach((a,j)=>{si[i*4+j]=+a[0];sw[i*4+j]=a[1]/s});
  // distância até a barra, para o debrum
  let d=9;if(COM[q])d=Math.min(d,Math.abs(u-COM[q])+(x<.2?9:0));if(!/pele|tenis|pernas/.test(q)){d=Math.min(d,Math.abs(y-({terno:.775,vestido:.56,regata:.865,saia:.6,moletom:.87,jaqueta:.87,camiseta:.852,polo:.852}[q]||-9)));if(q==='bermuda')d=Math.min(d,Math.abs(t-CO-.02));if(q==='short')d=Math.min(d,Math.abs(t-.19));if(/camiseta|regata|vestido/.test(q))d=Math.min(d,Math.abs(V.elip(x,y,z,0,1.475,.018,q==='regata'?.082:.068,.062,q==='regata'?.09:.076)))}bo[i]=d}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(m.P,3));g.setAttribute('normal',new T.BufferAttribute(m.N,3));g.setAttribute('borda',new T.BufferAttribute(bo,1));g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));g.setIndex(m.I);return GEO[id]=g}
// ---------- tecido
const EST=['liso','listras','bolinhas','xadrez','ziguezague','coracoes','estrelas','degrade','arcoiris'];
function pano(){const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.88,skinning:true}),u=m.userData.u={cA:{value:new T.Color},cB:{value:new T.Color},cC:{value:new T.Color},est:{value:0},tipo:{value:0}};m.customProgramCacheKey=()=>'pano3';
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='attribute float borda;varying float vD;varying vec3 vB;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvD=borda;vB=position;');
  s.fragmentShader=`varying float vD;varying vec3 vNb;varying vec3 vB;uniform vec3 cA,cB,cC;uniform int est,tipo;
float lc(float d){return 1.-smoothstep(-.0012,.0012,d);}
vec3 hu(float h){return clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);}\n`+s.fragmentShader.replace('#include <map_fragment>',`
 vec3 t=cA;float q=0.;vec3 p=vB;bool man=abs(p.x)>.19&&p.y>.8;vec2 e=man?vec2(p.z,(abs(p.x)-.2)*.72-(p.y-1.3)*.69):vec2(p.x,p.y);float dob=man?1.:abs(vNb.z)>.5?1.:0.;if(!man&&dob<.5)e.x=p.z+.31;
 if(est==1)q=step(.5,fract(e.y*13.));
 if(est==2){vec2 g=e*15.;g.x+=.5*mod(floor(g.y),2.);q=1.-smoothstep(.25,.29,length(fract(g)-.5));}
 if(est==3)q=.5*step(.5,fract(e.x*11.))+.5*step(.5,fract(e.y*11.));
 if(est==4)q=step(.5,fract(e.y*9.+abs(fract(e.x*9.)-.5)*1.));
 if(est==5){vec2 g=e*12.;g.x+=.5*mod(floor(g.y),2.);g=(fract(g)-.5)*2.9;g.y-=.05;float a=g.x*g.x+g.y*g.y-1.;q=1.-smoothstep(-.02,.02,a*a*a-g.x*g.x*g.y*g.y*g.y);}
 if(est==6){vec2 g=e*12.;g.x+=.5*mod(floor(g.y),2.);g=fract(g)-.5;float a=atan(g.x,g.y),r=length(g);q=1.-smoothstep(-.02,.02,r-.24-.09*cos(a*5.));}
 if(est==7)q=smoothstep(.85,1.4,tipo==9?p.y+.45:p.y);
 t=mix(cA,cB,q);if(est==8)t=mix(hu(fract(e.y*2.3))*.8,vec3(1.),.12);
 if(tipo==1)t*=1.-.25*(1.-smoothstep(.011,.015,vD)); // barra
 if(tipo==2&&vD<.02)t=cA*.72*(.86+.14*step(.5,fract((man?atan(p.z,p.y-1.)*8.:p.x*70.))));
 if(p.z>.0&&!man){
  if(tipo==3){float w=clamp((p.y-1.05)/.36,0.,1.);float v=.062*w;float ax=abs(p.x);vec3 cs=vec3(.93);
   if(p.y>1.05&&ax<v)t=cs;float gr=.011+.012*clamp((1.38-p.y)/.3,0.,1.);if(p.y>1.05&&p.y<1.4&&ax<min(gr,v))t=cB*(.8+.35*step(.5,fract((p.y+p.x)*26.)));if(p.y>1.385&&ax<.016&&p.y<1.41)t=cB*.75;
   float la=v+.03*w*(1.-smoothstep(1.33,1.4,p.y));if(p.y>1.05&&ax>v&&ax<la)t=cA*.8;t*=1.-.55*lc(abs(ax-la)-.0013)*step(1.05,p.y);if(p.y<=1.05)t*=1.-.5*lc(abs(p.x)-.0016);
   for(int i=0;i<2;i++)if(length(vec2(p.x-.014,p.y-1.02+float(i)*.075))<.0075)t=cC;if(abs(p.y-.93)<.004&&ax>.055&&ax<.12)t*=.55;}
  if(tipo==4){float ax=abs(p.x);float a=.028+.018*smoothstep(1.,1.42,p.y);if(ax<a)t=cB;t*=1.-.5*lc(abs(ax-a)-.002);if(abs(p.y-1.)<.004&&ax>.06&&ax<.12)t*=.55;}
  if(tipo==5){if(abs(p.x)<.012&&p.y>1.24)t=cA*.78;for(int i=0;i<3;i++)if(length(vec2(p.x,p.y-1.275-float(i)*.045))<.0055)t=cB;}
  if(tipo==2){float ax=abs(p.x);if(abs(ax-.028)<.003&&p.y>1.24&&p.y<1.385)t=vec3(.92);}
  if(tipo==9){if(abs(p.x)<.0018&&p.y>.9)t*=.6;if(abs(p.y-.975)<.0018)t*=.65;}
 }
 if(tipo==5&&vD<.016)t=cB;if(tipo==9&&p.y>.985)t=cC;if(tipo==9&&vD<.012)t*=.72;
 if(tipo==8){t=p.y<.036?cB:cA;if(p.z>.03&&p.z<.115&&p.y>.036){float c=abs(abs(p.x)-${(TO[0]+.004).toFixed(4)});if(c<.022&&fract(p.z*46.)<.42)t=vec3(.95);}if(p.z>.128&&p.y>.036)t=mix(cA,cB,.85);if(p.y>.112)t=cA*.7;}
 diffuseColor.rgb=t;`);
  s.vertexShader='varying vec3 vNb;\n'+s.vertexShader.replace('vD=borda;','vD=borda;vNb=normal;')};return m}
// ---------- pele e rosto
const PELES={clara:'#f6cdb0',rosada:'#f3bda2',media:'#dfa67c',morena:'#b27a54',escura:'#7a4d35',retinta:'#54331f',azul:'#6bb4ff',verde:'#8fe07a',roxa:'#b79af5',rosa:'#ffa3cf'};
function mRosto(k){const M=MED[k],m=new T.MeshStandardMaterial({map:CAB[k].t,roughness:.72}),v=(...a)=>({value:a.length>1?new T.Vector4(...a):a[0]}),u=m.userData.u={pele:v(new T.Color),nk:v(1),riso:v(0),abre:v(0),larg:v(1),cora:v(.25),dente:v(1),lingua:v(0),batom:v(0),zig:v(0),barba:v(0),cBar:v(new T.Color),tom:v(new T.Color)};
 m.customProgramCacheKey=()=>'rosto'+k;m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);const D=`#define BY ${M.boca.toFixed(4)}\n#define FZ ${(M.fz-.055).toFixed(4)}\n#define EY ${M.olho[1].toFixed(4)}\n#define EZ ${M.olho[2].toFixed(4)}\n`;
  s.vertexShader=D+'uniform float nk;varying vec3 vB;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vB=position;{float f=1.-smoothstep(1.085,1.14,position.y);vec2 c=vec2(0.,-.004);transformed.xz=mix(transformed.xz,c+(transformed.xz-c)*nk,f);}
   {vec3 d=position-vec3(sign(position.x)*.0335,EY,EZ);transformed.z-=exp(-dot(d.xy,d.xy)/.00035)*.004*step(0.,position.z);}`);
  s.fragmentShader=D+`varying vec3 vB;uniform vec3 pele,cBar,tom;uniform float riso,abre,larg,cora,dente,lingua,batom,zig,barba;float ln(float d,float w){return 1.-smoothstep(w-.0007,w+.0007,d);}\n`+s.fragmentShader.replace('#include <map_fragment>',`
  vec3 tx=mapTexelToLinear(texture2D(map,vUv)).rgb;float l=dot(tx,vec3(.35,.5,.15))/${k==='h'?'.5':'.56'};vec3 c=pele*mix(1.,clamp(l,.6,1.15),.22*smoothstep(1.13,1.16,vB.y)*(1.-smoothstep(-.02,-.05,-vB.z-.0)*0.));
  float fr=smoothstep(FZ-.02,FZ+.01,vB.z);vec2 p=vec2(vB.x,vB.y-BY);
  c=mix(c,tom,cora*fr*exp(-pow((abs(vB.x)-.05)/.018,2.)-pow((p.y-.034)/.015,2.)));
  c=mix(c,tom,.22*fr*exp(-pow(vB.x/.016,2.)-pow((p.y-.031)/.012,2.)));
  if(barba>0.){float bz=smoothstep(.013,-.004,p.y-pow(abs(vB.x)*8.5,3.)*.09-.004)*smoothstep(1.085,1.112,vB.y);c=mix(c,cBar,barba*bz*.85*step(-.0,vB.z-.0));}
  if(fr>0.&&abs(p.y)<.045){float W=.0265*larg,x=p.x/W,x2=min(x*x,1.6);float curva=riso*.0085*(x2-.45)+(zig>0.?zig*.0032*(abs(fract(p.x*62.)-.5)*4.-1.):0.);float ab=abre*.021*sqrt(max(0.,1.-x2));float to=curva+ab*.32,ba=curva-ab*.9;if(riso>.2){to=curva+ab*.12;ba=curva-ab*1.1;}
   float den=step(abs(x),1.)*step(ba,p.y)*step(p.y,to);vec3 bo=vec3(.16,.012,.02);
   if(dente>0.&&p.y>to-.0065*min(1.,abre*1.8))bo=vec3(.96);vec2 lp=vec2(p.x,p.y-ba);if(length(vec2(lp.x/.016,lp.y/.0085))<1.)bo=vec3(.78,.12,.14);
   vec3 lab=mix(tom*.62,vec3(.62,.03,.08),batom);float dl=min(abs(p.y-to),abs(p.y-ba));float li=ln(dl,.0017+.0012*batom+.0006*(1.-x2))*step(abs(x),1.03);
   c=mix(c,bo,den*step(.02,abre)*fr);c=mix(c,abre>.02?lab:lab*.55,li*fr);
   if(lingua>0.){vec2 q=vec2(p.x-.004,p.y-ba+.002);float g=length(vec2(q.x/.0105,(q.y+.007)/.0145));if(g<1.&&q.y<.003){c=vec3(.88,.2,.27)*(abs(q.x)<.0009?.7:1.);}}
   if(abre<.3&&riso>.3){float dx=abs(abs(p.x)-W*1.06);c=mix(c,tom*.7,.55*ln(length(vec2(dx,p.y-curva)),.0022));}}
  diffuseColor.rgb=c;`)};return m}
const GO=(()=>{const g=new T.SphereGeometry(1,28,20);g.rotateX(Math.PI/2);return g})();
function mOlho(){const m=new T.MeshStandardMaterial({roughness:.22}),u=m.userData.u={iris:{value:new T.Color},pele:{value:new T.Color},olha:{value:new T.Vector2},cima:{value:1},baixo:{value:-1},tor:{value:0},pup:{value:1},forma:{value:0},lado:{value:1},cil:{value:.1},tp:{value:0}};m.customProgramCacheKey=()=>'olho';
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='varying vec3 vB;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;');
 s.fragmentShader=`varying vec3 vB;uniform vec3 iris,pele;uniform vec2 olha;uniform float cima,baixo,tor,pup,lado,cil,tp;uniform int forma;\n`+s.fragmentShader.replace('#include <map_fragment>',`
  vec2 p=vB.xy;vec3 c=vec3(.97);c*=1.-.28*smoothstep(.2,1.,p.y);vec2 q=(p-olha)/vec2(1.,1.);q.y*=.92;float r=length(q),a=atan(q.y,q.x);
  if(forma==1){vec2 h=q*2.0;h.y-=.1;float k=h.x*h.x+h.y*h.y-1.;if(k*k*k-h.x*h.x*h.y*h.y*h.y<0.)c=vec3(.95,.05,.22);}
  else if(forma==2){float e=r-.42-.2*cos((a-1.5708)*5.);if(e<0.)c=vec3(1.,.72,.05);else if(e<.09)c=vec3(.75,.35,.0);}
  else if(forma==3){float e=fract(r*3.2-a/6.2832+tp);c=mix(vec3(.97),vec3(.3,.1,.55),step(.5,e)*step(r,.85));}
  else{float R=.6;vec3 i=iris*(.62+.75*smoothstep(-.5,.55,-q.y))*(.88+.12*sin(a*17.));c=mix(c,i,1.-smoothstep(R-.03,R,r));c=mix(c,iris*.22,(1.-smoothstep(.0,.05,abs(r-R+.03))));c=mix(c,vec3(.015),1.-smoothstep(.31*pup-.03,.31*pup,r));}
  if(forma!=3){c=mix(c,vec3(1.),1.-smoothstep(.13,.17,length(q-vec2(-.18*1.,.24))));c=mix(c,vec3(1.),.8*(1.-smoothstep(.05,.08,length(q-vec2(.2,-.2)))));}
  float to=cima-tor*p.x*lado-.16*p.x*p.x,ba=baixo+.12*p.x*p.x;float lc=1.;
  if(p.y>to){c=pele*(.9);lc=0.;}if(p.y<ba){c=pele*(.95);}float dl=p.y-to;if(dl>-.02&&dl<cil+.05*max(0.,p.x*lado))c=vec3(.035,.02,.02);if(p.y<ba&&p.y>ba-.05)c=pele*.6;
  diffuseColor.rgb=c;`)};return m}
// ---------- cabelo esculpido
const CB={};
function linha(k,X,Y,Z,f){let L=mix(-.095,-.012,mm(Z,-.045,-.012));L=mix(L,f===undefined?.056:f,mm(Z,.03,.072));return Y-L}
const casca=(R,X,Y,Z,t)=>V.elip(X,Y,Z,0,0,0,R[0]+t,R[1]+t,R[2]+t);
const cad=(X,Y,Z,L,r1,r2)=>{let d=9;for(let i=1;i<L.length;i++){const a=(i-1)/(L.length-1),b=i/(L.length-1);d=V.min(d,V.cano(X,Y,Z,L[i-1],L[i],mix(r1,r2,a),mix(r1,r2,b)),.012)}return d};
const PT=(()=>{const L=[];for(let i=0;i<120;i++){const y=1-(i+.5)/60,a=i*2.39996,r=Math.sqrt(1-y*y);L.push([Math.cos(a)*r,y,Math.sin(a)*r])}return L})();
const rnd=i=>{const s=Math.sin(i*127.1)*43758.5453;return s-Math.floor(s)};
function cabelo(k,q){const id=k+q;if(id in CB)return CB[id];const tampa=q.endsWith('+'),e=q.replace('+',''),R=MED[k].r,c=MED[k].c;if(e==='careca')return CB[id]=null;let lo=[-.15,-.13,-.16],hi=[.15,.19,.15],h=.0065,f;
 const base=(X,Y,Z,t,fr)=>{const a=Math.atan2(X,Z+.02),g=t+.0022*Math.sin(a*26+Y*22);return V.max(casca(R,X,Y,Z,g),-linha(k,X,Y,Z,fr),.016)};
 const franja=(X,Y,Z,b,t)=>V.max(V.max(casca(R,X,Y,Z,t+.003*Math.sin(X*170)),.052-Z,.01),b+.012*Math.sin(X*46)-Y,.008);
 if(e==='rapado')f=(X,Y,Z)=>V.max(casca(R,X,Y,Z,.0045),-linha(k,X,Y,Z),.004);
 if(e==='curto')f=(X,Y,Z)=>{let d=base(X,Y,Z,.012+.012*mm(Y,.03,.1));d=V.min(d,cad(X,Y,Z,[[-.045,.088,.055],[.0,.1,.082],[.045,.083,.083]],.026,.014),.02);return V.min(d,cad(X,Y,Z,[[-.05,.085,.05],[-.06,.072,.075]],.022,.012),.02)};
 if(e==='topete')f=(X,Y,Z)=>{let d=base(X,Y,Z,.008+.012*mm(Y,.04,.1));for(let i=-2;i<=2;i++)d=V.min(d,cad(X,Y,Z,[[i*.022,.085,.0],[i*.025,.128,.05],[i*.024,.142,.085],[i*.022,.13,.108]],.03,.012),.012);return d};
 if(e==='franjinha')f=(X,Y,Z)=>V.min(base(X,Y,Z,.02),franja(X,Y,Z,.03,.017),.012);
 if(e==='espetado'){const P=PT.filter(p=>p[1]>.2&&!(p[2]>.72)&&linha(k,p[0]*R[0],p[1]*R[1],p[2]*R[2])>.004);f=(X,Y,Z)=>{let d=base(X,Y,Z,.008);for(const p of P){const a=[p[0]*R[0],p[1]*R[1],p[2]*R[2]];d=V.min(d,V.cano(X,Y,Z,a,[a[0]*1.42,a[1]*1.35+.022,a[2]*1.4+.012],.021,.003),.01)}return d}}
 if(e==='moicano')f=(X,Y,Z)=>{let d=V.max(casca(R,X,Y,Z,.004),-linha(k,X,Y,Z),.004);for(let i=0;i<8;i++){const a=-.62+i*.36,A=[0,Math.cos(a)*R[1]*.95,-Math.sin(a)*R[2]*-1*-.95];d=V.min(d,V.cano(X*1.25,Y,Z,A,[0,A[1]*1.72,A[2]*1.75],.024,.004),.014)}return d};
 if(e==='black')hi=[.19,.22,.16],lo=[-.19,-.12,-.2],h=.0085,f=(X,Y,Z)=>{const a=V.elip(X,Y,Z,0,.052,-.022,.155,.142,.142)+.0045*(Math.sin(X*95)*Math.sin(Y*95)*Math.sin(Z*95));return V.max(a,-Math.max(-linha(k,X,Y,Z,.052),-Math.max(9*0+.0,0)),.012)};
 if(e==='cacheado'||e==='cachos'){const lg=e==='cachos',P=PT.map(p=>[p[0]*R[0]*1.06,p[1]*R[1]*1.06,p[2]*R[2]*1.06]).filter(p=>linha(k,...p)>.006),E=[];if(lg)for(let i=0;i<46;i++){const a=2.0*(i%12/11*2-1)+Math.PI,y=-.02-.024*Math.floor(i/12)*1.6;E.push([Math.sin(a)*(.1+rnd(i)*.02),y-rnd(i+9)*.012,Math.cos(a)*(.1+rnd(i)*.02)-.005])}const A=P.concat(E);if(lg)lo=[-.17,-.24,-.18],hi=[.17,.16,.15];h=.0075;f=(X,Y,Z)=>{let d=base(X,Y,Z,.012);for(let i=0;i<A.length;i++){const p=A[i],dx=X-p[0],dy=Y-p[1],dz=Z-p[2];if(dx*dx+dy*dy+dz*dz>.0036)continue;d=V.min(d,Math.hypot(dx,dy,dz)-(.021+.008*rnd(i)),.007)}return d}}
 if(/chanel|comprido|ondulado|princesa/.test(e)){const fim={chanel:-.105,comprido:-.27,ondulado:-.25,princesa:-.36}[e],on=e==='ondulado'||e==='princesa';lo=[-.17,fim-.03,-.19];hi=[.17,.15,.15];h=.0075;f=(X,Y,Z)=>{const a=Math.atan2(X,-(Z+.005)),t=.02;let d=base(X,Y,Z,t);const s=mm(Y,.02,-.09),w=(on?.011*Math.sin(Y*58+Math.abs(a)*1.2):0)+.003*Math.sin(a*24),rx=R[0]+.02+w+s*.012,rz=R[2]+.018+w-s*.01;const cx=X/rx,cz=(Z+s*.012)/rz,m=(Math.hypot(cx,cz)-1)*.088;let q=Math.abs(m+.017)-.019;const ab=mix(1.95,e==='chanel'?1.95:1.45,mm(Y,-.1,-.2));q=V.max(q,(Math.abs(a)-ab)*.09,.02);q=V.max(q,Y-.03,.03);q=V.max(q,fim+.02*Math.abs(Math.sin(a*2.5))-Y+(e==='chanel'?.02*Math.abs(a)*0:.018*a*a),.02);d=V.min(d,q,.02);
   d=V.min(d,cad(X,Y,Z,[[-.02,.098,.05],[-.055,.075,.075],[-.083,.03,.055]],.02,.012),.016);return V.min(d,cad(X,Y,Z,[[-.018,.098,.052],[.035,.082,.083],[.078,.04,.065]],.022,.012),.016)}}
 if(/rabo|maria|trancas|coque|chiquinha/.test(e)){lo=[-.2,-.25,-.27];hi=[.2,.2,.15];h=.008;const M=MED[k];f=(X,Y,Z)=>{const x=Math.abs(X);let d=base(X,Y,Z,.013);d=V.min(d,cad(X,Y,Z,[[-.03,.09,.05],[.02,.082,.082],[.06,.055,.075]],.016,.01),.014);
   if(e==='rabo')d=Math.min(d,cad(X,Y,Z,[[0,.065,-.1],[0,.075,-.15],[0,.03,-.185],[0,-.06,-.185],[0,-.13,-.165]],.028,.012)+.0025*Math.sin(Math.atan2(X,Z+.17)*9));
   if(e==='maria')d=Math.min(d,V.bola(x,Y,Z,.098,.082,-.02,.046)+.003*Math.sin(Math.atan2(Y-.082,Z+.02)*8+x*90));
   if(e==='coque')d=Math.min(d,V.elip(X,Y,Z,0,.135,-.03,.05,.042,.05)+.003*Math.sin(Math.atan2(X,Z+.03)*5+Y*120));
   if(e==='chiquinha')d=Math.min(d,cad(x,Y,Z,[[.088,.04,-.03],[.13,.045,-.035],[.15,-.0,-.035],[.142,-.09,-.03]],.028,.01)+.002*Math.sin(Z*200));
   if(e==='trancas')for(let i=0;i<9;i++)d=V.min(d,V.elip(x,Y,Z,.095+.004*Math.sin(i*Math.PI)+.012*Math.min(1,i/2),-.02-i*.024,-.012+.007*(i%2?1:-1),.019-.0008*i,.0165,.0165),.004);return d}}
 const y0=tampa?.036:9,m=faz((X,Y,Z)=>tampa?V.max(f(X,Y,Z),Y-y0,.01):f(X,Y,Z),lo,hi,h),g=new T.BufferGeometry;for(let i=0;i<m.P.length;i+=3){m.P[i]+=c[0];m.P[i+1]+=c[1];m.P[i+2]+=c[2]}g.setAttribute('position',new T.BufferAttribute(m.P,3));g.setAttribute('normal',new T.BufferAttribute(m.N,3));g.setIndex(m.I);return CB[id]=g}
function mCab(k){const c=MED[k].c,m=new T.MeshStandardMaterial({roughness:.5}),u=m.userData.u={cA:{value:new T.Color},cB:{value:new T.Color},enr:{value:0}};m.customProgramCacheKey=()=>'cab'+k;m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='varying vec3 vB;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;');s.fragmentShader='varying vec3 vB;uniform vec3 cA,cB;uniform float enr;\n'+s.fragmentShader.replace('#include <map_fragment>',`vec3 q=vB-vec3(0.,${c[1].toFixed(3)},${c[2].toFixed(3)});float a=atan(q.x,q.z+.02);float f=enr>.5?sin(q.x*260.)*sin(q.y*260.)*sin(q.z*260.):.5*sin(a*46.+q.y*24.+sin(q.y*40.)*1.2)+.5*sin(a*97.+q.y*50.);vec3 b=mix(cA,cB,smoothstep(.02,-.12,q.y));diffuseColor.rgb=b*(.94+.2*f)*(.72+.4*smoothstep(-.1,.13,q.y));`)};return m}
// ---------- a pessoa
const q1=new T.Quaternion,q2=new T.Quaternion,vv=new T.Vector3,IDA={crianca:[.63,1.78,1.24],adolescente:[.88,1.33,1.1],adulto:[1,1.24,1.02]};
const BOLA=new T.SphereGeometry(1,18,12),CX=new T.BoxGeometry(1,1,1),CIL=new T.CylinderGeometry(1,1,1,24),CONE=new T.ConeGeometry(1,1,14),mt=(c,x)=>new T.MeshStandardMaterial(Object.assign({color:cor(c),roughness:.7},x));
function add(p,g,m,x,y,z,a,b,c,rx,rz,ry){const M=new T.Mesh(g,m);M.position.set(x,y,z);M.scale.set(a,b,c);M.rotation.set(rx||0,ry||0,rz||0);M.castShadow=true;p.add(M);return M}
let INV=null;
function Pessoa(cfg){const k=cfg.gen==='homem'||(!cfg.gen&&cfg.k==='h')?'h':'m',g=new T.Group,dentro=new T.Group;g.add(dentro);const B=ossos();dentro.add(B[0]);const dirs={};for(const s of[1,-1]){const m=v=>new T.Vector3(v.x*s,v.y,v.z);dirs[s]={b:m(F3('cotovelo').sub(F3('ombro'))).normalize(),a:m(F3('pulso').sub(F3('cotovelo'))).normalize(),p:m(F3('joelho').sub(F3('quadril'))).normalize(),c:m(F3('tornozelo').sub(F3('joelho'))).normalize()}}
 const cabeca=new T.Group;B[1].add(cabeca);cabeca.position.set(0,-jm.pescoco[1],-jm.pescoco[2]);const rosto=new T.Mesh(CAB[k==='h'&&cfg.idade!=='crianca'?'h':'m'].g,null),enf=new T.Group,olhos=[],sobr=[];rosto.castShadow=true;cabeca.add(rosto,enf);
 const mPele=mt('#fff',{skinning:true,roughness:.72}),me={},o={g,dentro,B,cfg,k,cabeca,dirs,L:{sent:Q}};
 for(const n of['pele','pernas','cima','baixo','pe']){const m=n==='pele'||n==='pernas'?mPele:pano(),M=new T.SkinnedMesh(peca('m','tenis'),m);M.frustumCulled=false;M.castShadow=M.receiveShadow=true;dentro.add(M);me[n]=M}o.me=me;
 for(const s of[1,-1]){const O=new T.Mesh(GO,mOlho());O.material.userData.u.lado.value=s;cabeca.add(O);olhos.push(O);const b=new T.Mesh(BOLA,mt('#333'));cabeca.add(b);sobr.push(b)}
 let RS=null;const hairM={};const cab=new T.Mesh(BOLA,null);cab.castShadow=true;cabeca.add(cab);
 o.pose=function(p,mist){mist=mist===undefined?1:mist;const[co,ca,bE,aE,bD,aD,pE,cE,pD,cD]=B,e=(b,q)=>b.quaternion.slerp(q,mist),tr=q2.setFromEuler(new T.Euler(p.tx||0,p.ty||0,p.tz||0)).clone();e(co,tr);e(ca,q1.setFromEuler(new T.Euler(p.cx||0,p.cy||0,p.cz||0)));const inv=tr.clone().invert();
  for(const[s,b,a,pe,c,l]of[[1,bE,aE,pE,cE,'E'],[-1,bD,aD,pD,cD,'D']]){const lim=(d,de,pre)=>{vv.set(d[0]*s,d[1],d[2]).normalize();if(pre)vv.applyQuaternion(pre);return new T.Quaternion().setFromUnitVectors(de,vv)},br=lim(p['b'+l],dirs[s].b);e(b,br);e(a,lim(p['a'+l],dirs[s].a,br.clone().invert()));const pr=lim(p['p'+l],dirs[s].p,inv);e(pe,pr);e(c,lim(p['c'+l],dirs[s].c,pr.clone().invert().multiply(inv)))}
  const alt=p.y!==undefined?p.y-.02:Q;co.position.y+=(alt-co.position.y)*mist};
 if(!INV){const p={y:Q+.02};for(const l of['E','D']){p['b'+l]=p['a'+l]=DB;p['p'+l]=p['c'+l]=DP}o.pose(p,1);co0(B);dentro.updateMatrixWorld(true);INV=B.map(b=>b.matrixWorld.clone().invert())}
 const sk=new T.Skeleton(B,INV.map(m=>m.clone()));for(const n in me)me[n].bind(sk,new T.Matrix4);
 // rosto: cada humor manda números, e o rosto chega lá aos poucos
 const FD={riso:.4,abre:0,larg:1,cora:.22,dente:1,lingua:0,zig:0,cima:.86,baixo:-.85,tor:0,ox:0,oy:0,pup:1,forma:0,sa:0,st:0,lado:0},A={...FD};let pisca=1+Math.random()*3,pi=0,ol=[0,0],tol=1;
 o.rosto=(q,dt,fala)=>{dt=dt||.016;const f=Math.min(1,dt*9);for(const n in FD){const v=q[n]===undefined?FD[n]:q[n];if(n==='forma'||n==='dente'||n==='lingua')A[n]=v;else A[n]+=(v-A[n])*f}
  if((pisca-=dt)<0){pisca=1.6+Math.random()*3.6;pi=1}pi=Math.max(0,pi-dt*7.5);if((tol-=dt)<0){tol=.8+Math.random()*2.6;ol=Math.random()<.5?[0,0]:[(Math.random()-.5)*.42,(Math.random()-.5)*.2]}
  const R=rosto.material.userData.u,fe=Math.sin(pi*Math.PI);R.riso.value=A.riso;R.abre.value=Math.max(A.abre,fala||0);R.larg.value=A.larg*(1-.25*(fala||0));R.cora.value=A.cora;R.dente.value=A.dente;R.lingua.value=A.lingua;R.zig.value=fala>.1?0:A.zig;
  olhos.forEach((O,i)=>{const u=O.material.userData.u,s=i?-1:1;u.cima.value=mix(A.cima-(s*A.lado>0?.9*Math.abs(A.lado):0),A.baixo,fe);u.baixo.value=A.baixo;u.tor.value=A.tor;u.olha.value.x+=(A.ox+ol[0]-u.olha.value.x)*Math.min(1,dt*14);u.olha.value.y+=(A.oy+ol[1]-u.olha.value.y)*Math.min(1,dt*14);u.pup.value=A.pup;u.forma.value=A.forma;u.tp.value+=dt*.8});
  sobr.forEach((b,i)=>{const s=i?-1:1,r=o.cr,O=o.MD.olho;b.position.set(s*(O[0]+.002),O[1]+.0345*r+.008*A.sa+(s*A.lado>0?.006:0)-.004*Math.abs(A.st),O[2]+.0235+(o.kh==='h'?.003:.0));b.rotation.set(-.25,s*.32,s*(-.1-A.st*.42))})};
 o.cara=()=>{};
 o.vestir=function(){const c=cfg,a=IDA[c.idade]||IDA.adulto,kh=k==='h'&&c.idade!=='crianca'?'h':'m',fo=c.idade==='crianca'?'c':k;o.esc=a[0];o.kh=kh;o.cr=a[2];const MD=o.MD=MED[kh];dentro.scale.setScalar(a[0]);B[1].scale.setScalar(a[1]*(kh==='h'?.98:1.02));
  const P=cor(PELES[c.pele]||c.pele||PELES.clara),tom=P.clone().lerp(cor(c.pele==='azul'?'#3b6fe0':c.pele==='verde'?'#2f9a4a':'#c8372f'),.42);if(RS!==kh){RS=kh;rosto.geometry=CAB[kh].g;rosto.material=mRosto(kh)}const R=rosto.material.userData.u;R.pele.value.copy(P);R.tom.value.copy(tom);R.nk.value=(fo==='m'?.86:.9)/a[1]*1.02;R.batom.value=k==='m'&&c.idade!=='crianca'?c.batom===0?0:.75:0;R.cBar.value.copy(cor(c.cabeloCor));R.barba.value=c.enfeite==='barba'?1:0;mPele.color.copy(P);
  const vest=c.top==='vestido',G=(n,q)=>me[n].geometry=peca(fo,q);G('pele','pele');G('pernas','pernas');G('cima',PECAS[c.top]?c.top:'camiseta');G('baixo',vest?'short':PECAS[c.calca]?c.calca:'calca');G('pe','tenis');me.pernas.visible=vest||c.calca!=='calca';
  const TI={camiseta:1,regata:1,moletom:2,terno:3,jaqueta:4,polo:5,vestido:1},u=n=>me[n].material.userData.u;let v=u('cima');v.cA.value=cor(c.cima);v.cB.value=cor(c.cima2);v.cC.value=cor('#ffd23f');v.est.value=c.top==='terno'?0:Math.max(0,EST.indexOf(c.est));v.tipo.value=TI[c.top]||1;v=u('baixo');v.cA.value=cor(vest?c.cima:c.baixo);v.cB.value=cor(c.baixo2||'#ffffff');v.cC.value=cor(vest?c.cima:c.baixo).multiplyScalar(.45);v.est.value=vest?0:Math.max(0,EST.indexOf(c.estb||'liso'));v.tipo.value=9;v=u('pe');v.cA.value=cor(c.sapato||'#ffffff');v.cB.value=cor(c.sapato==='#ffffff'?'#d9dde8':'#ffffff');v.tipo.value=8;
  olhos.forEach((O,i)=>{const s=i?-1:1,q=MD.olho,r=.0255*a[2];O.position.set(s*q[0]*.98,q[1]-.001,q[2]+.0125);O.scale.set(r*(k==='m'?1.02:.96),r*1.08,.0125*a[2]);O.rotation.y=s*.4;const w=O.material.userData.u;w.iris.value=cor(c.olho||'#6b4226');w.pele.value.copy(P);w.cil.value=k==='m'?.17:.09});
  sobr.forEach(b=>{b.geometry=BOLA;b.scale.set(.0165*a[2],k==='h'?.0042:.003,.0045);b.material.color.copy(cor(c.cabeloCor)).multiplyScalar(.75)});
  const est=c.cabelo||'curto',tampa=/bone|cartola|balde|gorro|chef|policia/.test(c.chapeu||''),geo=cabelo(kh,est+(tampa?'+':''));cab.visible=!!geo;if(geo){cab.geometry=geo;cab.material=hairM[kh]=hairM[kh]||mCab(kh);const w=cab.material.userData.u;w.cA.value=cor(c.cabeloCor);w.cB.value=cor(c.pontas||c.cabeloCor);w.enr.value=/black|cach/.test(est)?1:0}
  enfeites(enf,c,k,MD);o.rosto({},.2,0)};
 o.vestir();return o}
function co0(B){B[0].updateMatrixWorld(true)}
function enfeites(H,c,k,M){while(H.children.length)H.remove(H.children[0]);const e=c.enfeite,q=mt(c.enfeiteCor||'#ff5fa2'),[,cy,z0]=M.c,R=M.r,fz=M.fz,by=M.boca,est=c.cabelo,vol=est==='black'?.05:/careca|rapado|moicano/.test(est)?.004:.018,b=mt(c.chapeuCor||'#e5383b'),top=cy+R[1]+vol;
 const lig=mt(c.enfeiteCor||'#ff5fa2');if(est==='maria')for(const s of[1,-1])add(H,new T.TorusGeometry(1,.4,8,18),lig,s*.07,cy+.07,z0-.012,.02,.02,.02,0,0,Math.PI/2);if(est==='rabo')add(H,new T.TorusGeometry(1,.4,8,18),lig,0,cy+.068,z0-.122,.022,.022,.022,.3);if(est==='trancas')for(const s of[1,-1])add(H,CIL,lig,s*.107,cy-.215,z0-.012,.013,.016,.013);
 const D=new T.SphereGeometry(1,28,14,0,Math.PI*2,0,Math.PI*.5);
 if(c.chapeu==='bone'||c.chapeu==='policia'){const p=c.chapeu==='policia',B2=p?mt('#22366e'):b;add(H,D,B2,0,cy+.028,z0,R[0]+.017,R[1]*(p?.8:.86)+.016,R[2]+.017);const v=add(H,CIL,p?mt('#11131c',{roughness:.3}):B2,0,cy+.034,z0+R[2]+.012,.075,.007,.062,.14);if(p)add(H,CONE,mt('#ffd23f',{metalness:.5,roughness:.3}),0,cy+.072,z0+R[2]+.004,.016,.03,.008,-.25);else add(H,BOLA,B2,0,cy+.028+R[1]*.86+.016,z0,.009,.007,.009)}
 if(c.chapeu==='gorro'){add(H,D,b,0,cy+.03,z0,R[0]+.02,R[1]+.03,R[2]+.02);add(H,new T.TorusGeometry(1,.16,10,30),mt('#ffffff'),0,cy+.036,z0,R[0]+.013,R[2]+.013,.1,Math.PI/2);add(H,BOLA,mt('#ffffff'),0,cy+.165,z0,.026,.026,.026)}
 if(c.chapeu==='chef'){const w=mt('#ffffff');add(H,CIL,w,0,cy+.075,z0,R[0]+.012,.07,R[2]+.012);for(let i=0;i<6;i++){const a=i*Math.PI/3;add(H,BOLA,w,Math.cos(a)*.055,cy+.135,z0+Math.sin(a)*.055,.055,.05,.055)}}
 if(c.chapeu==='cartola'){add(H,CIL,b,0,cy+.045,z0,.155,.01,.16);add(H,CIL,b,0,cy+.125,z0,R[0]+.012,.16,R[2]+.012);add(H,CIL,mt('#ffd23f'),0,cy+.066,z0,R[0]+.015,.028,R[2]+.015)}
 if(c.chapeu==='balde'){add(H,new T.CylinderGeometry(.78,1,1,26),b,0,cy+.085,z0,R[0]+.026,.12,R[2]+.026)}
 if(e==='laco'){for(const s of[1,-1])add(H,CONE,q,s*.03+.035,top-.004,z0+.03,.026,.055,.016,0,s*Math.PI/2);add(H,BOLA,q,.035,top-.004,z0+.03,.013,.013,.013)}
 if(e==='tiara')add(H,new T.TorusGeometry(1,.06,8,34,Math.PI),q,0,cy+.0,z0+.015,R[0]+vol+.004,R[1]+vol+.004,.12,.1);
 if(e==='flor'){const X=R[0]*.86+vol*.6;for(let i=0;i<6;i++){const a=i*Math.PI/3;add(H,BOLA,q,X,cy+.055+Math.sin(a)*.02,z0+.03+Math.cos(a)*.02,.01,.0135,.0135)}add(H,BOLA,mt('#ffd23f'),X+.007,cy+.055,z0+.03,.01,.011,.011)}
 if(e==='brinco'||c.brinco)for(const s of[1,-1])add(H,new T.TorusGeometry(1,.16,8,18),mt('#ffc928',{metalness:.6,roughness:.3}),s*(R[0]+.002),cy-.052,z0-.018,.013,.013,.013);
 const p=mt(c.cabeloCor);if(e==='bigode'||e==='barba')for(const s of[1,-1]){add(H,BOLA,p,s*.012,by+.0155,fz+.0035,.016,.006,.007,0,s*-.25);add(H,BOLA,p,s*.028,by+.0125,fz-.005,.011,.0042,.006,0,s*.3)}
 if(e==='cavanhaque')add(H,BOLA,p,0,by-.031,fz-.009,.014,.016,.01);
 if(e==='fone'){add(H,new T.TorusGeometry(1,.075,8,34,Math.PI),mt('#26262e'),0,cy,z0-.006,R[0]+vol+.012,R[1]+vol+.014,.1);for(const s of[1,-1])add(H,CIL,q,s*(R[0]+.014),cy-.02,z0-.006,.034,.024,.034,0,Math.PI/2)}
 if(c.oculos==='redondo'||c.oculos==='escuro'){const E=c.oculos==='escuro',a=mt(E?'#14141c':c.enfeiteCor||'#222222',{roughness:.25}),r=.032,y=M.olho[1],z=M.olho[2]+.03;for(const s of[1,-1]){if(E)add(H,CIL,a,s*.0355,y,z,r,.005,r*.9,Math.PI/2,0);else add(H,new T.TorusGeometry(1,.1,8,26),a,s*.0355,y,z,r,r,r);add(H,CX,a,s*(R[0]-.006),y+.006,z-.052,.0035,.005,.1)}add(H,CX,a,0,y+.004,z+.002,.016,.0045,.005)}}
self.CORPO={Pessoa,CABELOS:['curto','topete','franjinha','espetado','moicano','cacheado','black','rapado','careca','chanel','comprido','ondulado','princesa','cachos','rabo','maria','chiquinha','trancas','coque'],PELES,EST,espera:()=>Promise.all(CARR),cor,peca,cabelo};
})();
