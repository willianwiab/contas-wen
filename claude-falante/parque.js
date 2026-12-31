// Parquinho do El Claude: bola, pula-pula e escorregador. Tudo em pixels da tela.
// amigos na tela (Verity e Caine) que podem jogar
export const amigos=()=>[['vbola','Verity'],['cbola','Caine'],['jbola','Jax']].map(([id,n])=>({e:document.getElementById(id),n})).filter(a=>a.e?.offsetWidth).map(a=>({...a,R:a.e.offsetWidth/2,cara:k=>a.e.dispatchEvent(new CustomEvent('cara',{detail:k})),entra(){Object.assign(a.e.style,{left:'0',top:'0',right:'auto',animation:'none',zIndex:4})},sai(){a.e.removeAttribute('style');a.e.dispatchEvent(new CustomEvent('cara',{detail:''}))}}));
const CSS=`.parq{position:fixed;left:0;top:0;z-index:3;pointer-events:none;transform-origin:50% 100%;filter:drop-shadow(0 8px 0 #2b0f1a33)}
.parq.toca{pointer-events:auto;cursor:pointer;touch-action:manipulation;z-index:5;transform-origin:50% 50%}body.pega.dentro :is(#palco,#tres){z-index:2}body.pega.some :is(#palco,#tres){visibility:hidden}`;
// caminho por dentro do tubo, em fração da figura
const TUBO=[[.62,.13],[.25,.13],[.12,.24],[.35,.36],[.68,.46],[.55,.56],[.2,.62],[.15,.74],[.4,.86],[.72,.87]];
export function parque({$,AND,p,eu,comeca,para,bip}){
 document.head.append(Object.assign(document.createElement('style'),{textContent:CSS}));
 const chao=()=>Math.max(230,document.querySelector('.texto').getBoundingClientRect().top-16);
 const seno=Math.sin,PI=Math.PI,prende=(v,a,b)=>Math.max(a,Math.min(b,v));
 function monta(){
  const x=comeca({}),figs=[];document.body.classList.add('pega');eu.correndo=true;
  x.fig=(nome,w,razao)=>{const i=new Image;i.src=`parque/${nome}.webp`;i.alt='';i.className='parq';i.style.width=w+'px';i.style.height=w*razao+'px';document.body.append(i);figs.push(i);return i};
  x.fim=()=>{figs.forEach(f=>f.remove());document.body.classList.remove('dentro','some');AND.x=AND.ax=AND.y=AND.ay=0;AND.prox=performance.now()+3000};
  // com fantasia ele tem corpo: encolhe e sobe, para o pé ficar onde ficaria a base da logo
  const bb=$('palco').viewBox.baseVal,k=Math.max(1,(bb.y+bb.height)/(200*p.cab())),m=k>1.4?.62:1;
  x.poe=(gx,gy,R,g=0)=>{if(m<1){gy+=R-k*R*m;R*=m;g*=.4}const u=$('palco').getScreenCTM().a||1,q=p.praPalco(gx,gy);AND.x=AND.ax=q[0];AND.y=AND.ay=q[1];$('andante').setAttribute('transform',`translate(${q[0]} ${q[1]}) rotate(${g}) scale(${R/(200*u*p.cab())})`)};
  return x;
 }
 const acaba=(x,fala,depois)=>{x.quadro=null;para();if(depois)depois();else p.humor('rindo',fala)};
 // Pula-pula: cada toque na tela deixa o próximo pulo mais alto
 function pula(depois){
  const x=monta(),w=Math.min(innerWidth*.56,400),h=w*276/719,f=x.fig('pula',w,276/719),cx=innerWidth/2+20,R=Math.min(64,w*.17);
  let ini=0,n=0,forca=.55,quer=0;p.humor('surpreso','Boing! Toque na tela para eu pular mais alto!');
  const toque=()=>{quer=Math.min(.45,quer+.15)},solta=x.fim;addEventListener('pointerdown',toque);x.fim=()=>{removeEventListener('pointerdown',toque);solta()};
  x.quadro=t=>{ini=ini||t;const base=chao(),lona=base-h*.84,alto=Math.max(40,lona-R*2.2)*forca,T=520+forca*520,u=(t-ini)/T;
   if(u>=1){ini=t;n++;forca=prende(.5+n*.04+quer,.5,1);quer=0;bip(220+n*30,440+n*40);if(n>9)return acaba(x,'Que pulo alto! Quase bati no sol!',depois)}
   const v=Math.min(1,u),y=4*v*(1-v),funda=Math.max(0,1-Math.min(v,1-v)*9);
   f.style.transform=`translate(${cx-w/2}px,${base-h}px) scaleY(${1-funda*.1})`;
   x.poe(cx+seno(n*1.7)*(1-v)*12,lona-R*.75-alto*y+funda*h*.08,R,n%2?v*360:seno(v*PI*2)*12)};
 }
 // vezes: quantas descidas; com muitas, cada volta é mais rápida que a outra
 // Escorregador: sobe, entra no tubo, some lá dentro e sai pela boca
 function desce(depois,vezes=1){
  const x=monta(),base0=chao(),h=Math.min(base0-24,innerWidth*1.1,620),w=h*354/648,f=x.fig('tubo',w,648/354),R=Math.min(58,h*.12);
  let s=0,fase='',n=1;p.humor('feliz',vezes>1?`Lá vou eu! ${vezes} vezes!`:'Lá vou eu no escorregador!');
  const pl=vezes>1&&Object.assign(document.createElement('div'),{id:'placar',textContent:`Descida 1 de ${vezes}`});if(pl){pl.setAttribute('role','status');document.body.append(pl)}
  const X0=Math.max(70,(innerWidth-w)/2-innerWidth*.08);
  x.quadro=(t,dt)=>{s+=Math.min(.1,dt/1000)*Math.min(4.5,1+(n-1)*.15);const base=chao(),Y0=base-h,em=([a,b])=>[X0+a*w,Y0+b*h],dentro=s>=1.7&&s<4.1;
   f.style.transform=`translate(${X0}px,${Y0}px) rotate(${dentro?seno(t/45)*1.2:0}deg)`;document.body.classList.toggle('dentro',s>1.3&&s<4.1);document.body.classList.toggle('some',dentro);
   const topo=em([.66,.13]),boca=em([.78,.88]),fora=Math.min(innerWidth-R,X0+w+R*3.2);
   if(s<1.7){const u=s/1.7,k=u*u*(3-2*u),dx=Math.min(innerWidth-R,X0+w+R*1.6);const xx=u<.7?dx:dx+(topo[0]-dx)*((u-.7)/.3),yy=base-R+(topo[1]-base+R)*Math.min(1,k/.784);x.poe(xx,yy-Math.abs(seno(u*PI*5))*10,R*(u<.7?1:1-(u-.7)/.3*.62),seno(u*PI*5)*10)}
   else if(dentro){if(fase!=='d'){fase='d';bip(1175,988,880,784,659,587,494,440)}const u=(s-1.7)/2.4,q=u*u*(TUBO.length-1),i=Math.min(TUBO.length-2,q|0),a=em(TUBO[i]),b=em(TUBO[i+1]);x.poe(a[0]+(b[0]-a[0])*(q-i),a[1]+(b[1]-a[1])*(q-i),R*.38,q*150)}
   else if(s<5.3){if(fase!=='f'){fase='f';bip(523,784,1047);if(vezes<2)p.humor('rindo','Uhuuu! Saí!');else if(n%10===0&&n<vezes)p.humor(n<50?'rindo':n<80?'tonto':'surpreso',n===50?'Metade! Estou ficando tonto!':`Já foram ${n}!`)}const u=(s-4.1)/1.2,k=1-(1-u)**2;x.poe(boca[0]+(fora-boca[0])*k,boca[1]+(base-R-boca[1])*Math.min(1,u*2)-seno(Math.min(1,u*1.4)*PI)*R*.9,R*(.45+.55*Math.min(1,u*2.4)),k*360)}
   else if(s<(n<vezes?5.5:6.6))x.poe(fora,base-R-Math.abs(seno((s-5.3)*PI*2.3))*24,R);
   else if(n<vezes){n++;s=0;fase='';pl.textContent=`Descida ${n} de ${vezes}`}
   else acaba(x,vezes>1?`Consegui! ${vezes} vezes! Estou muito tonto!`:'De novo! De novo!',depois)};
 }
 // Bola: ele corre atrás e chuta; quem toca na bola também chuta. Com o Verity, o Caine e o Jax na tela, cada um cuida de uma parte do campo
 function bola(depois){
  const x=monta(),D=prende(innerWidth*.13,58,92),r=D/2,f=x.fig('bola',D,1),R=Math.min(60,innerWidth*.12),E=78;f.classList.add('toca');
  let passe=0,gx=innerWidth*.35,vx=0,bx=innerWidth*.6,by=90,bvx=-60,bvy=0,g=0,n=0,livre=0,pulo=-9e9,ate=performance.now()+20000;
  const am=amigos(),so=!am.length,nomes=am.map(a=>a.n).join(' e ');
  // campo: El Claude à esquerda; os outros no meio; Verity à direita
  const M=[[.54],[.54],[.42,.7],[.34,.56,.78]][am.length];am.push(...am.splice(0,am.findIndex(a=>a.n==='Verity')+1));/* o Verity é o último, à direita */am.forEach((a,i)=>{a.i=i+1;a.x=innerWidth*(M[i]+(M[i+1]||1))/2;a.v=0;a.k=0;a.livre=0;a.pulo=-9e9;a.ri=0;a.pe=a.e.id==='cbola'?a.R*1.05:a.e.id==='jbola'?a.R*1.75:a.e.classList.contains('calcado')?a.R*.9:0});
  if(!so){ate+=10000;const solta=x.fim;am.forEach(a=>a.entra());x.fim=()=>{am.forEach(a=>a.sai());solta()}}
  const pl=Object.assign(document.createElement('div'),{id:'placar'});pl.setAttribute('role','status');document.body.append(pl);
  p.humor('careta',so?'Chuta pra mim! Toque na bola!':`Passa pra mim, ${am.at(-1).n}!`);
  const chuta=(dir,fo)=>{bvx=dir*(180+Math.random()*230);bvy=-fo;n++;bip(300,520)};
  f.onpointerdown=e=>{e.preventDefault();const b=f.getBoundingClientRect();chuta(e.clientX<b.x+b.width/2?1:-1,760)};
  x.quadro=(t,dt)=>{const s=Math.min(.04,dt/1000),base=chao(),W=innerWidth;
   bvy+=1150*s;bx+=bvx*s;by+=bvy*s;bvx*=1-.25*s;
   if(by>base-r){by=base-r;bvy=Math.abs(bvy)>90?-Math.abs(bvy)*.72:0;bvx*=.96}if(by<r&&bvy<0){by=r;bvy*=-.6}
   if(bx<E+r){bx=E+r;bvx=Math.abs(bvx)*.85}if(bx>W-r){bx=W-r;bvx=-Math.abs(bvx)*.85}
   g+=bvx*s/r*57;f.style.transform=`translate(${bx-r}px,${by-r}px) rotate(${g}deg)`;
   const falta=(so?bx:Math.min(bx-r*.6,W*M[0]))-gx;vx+=(prende(falta*5,-420,420)-vx)*Math.min(1,s*7);gx=prende(gx+vx*s,E+R,W-R);
   const u=prende((t-pulo)/420,0,1),gy=base-R-seno(u*PI)*60-Math.abs(seno(t/90))*Math.min(10,Math.abs(vx)*.05);
   if(t>livre&&t>passe&&Math.hypot(bx-gx,by-gy)<R*.85+r){livre=t+500;passe=t+260;pulo=t;chuta(!so?1:gx>W*.62?-1:gx<W*.38?1:Math.random()<.5?-1:1,560+Math.random()*260)}
   for(const a of am){const ult=a.i===am.length,q=prende(ult?bx+r*.6:bx,W*M[a.i-1],ult?W:W*M[a.i])-a.x;a.v+=(prende(q*5,-400,400)-a.v)*Math.min(1,s*7);a.x=prende(a.x+a.v*s,E+a.R,W-a.R-4);const u2=prende((t-a.pulo)/420,0,1),hy=base-a.R-a.pe-seno(u2*PI)*56-Math.abs(seno(t/100+a.i))*Math.min(10,Math.abs(a.v)*.05);
    if(t>a.livre&&t>passe&&Math.hypot(bx-a.x,by-hy)<a.R*.9+r){a.livre=t+500;passe=t+260;a.pulo=t;a.k++;chuta(ult||Math.random()<.5?-1:1,560+Math.random()*260);n--;a.cara('rindo');a.ri=t+650}else if(a.ri&&t>a.ri){a.ri=0;a.cara('fala')}
    a.e.style.transform=`translate(${a.x-a.R}px,${hy-a.R}px) rotate(${prende(a.v*.06,-24,24)}deg)`}
   x.poe(gx,gy,R,prende(vx*.05,-20,20));const txt=(so?`Chutes: ${n} · `:['El Claude '+n,...am.map(a=>a.n+' '+a.k)].join(' · ')+' · ')+`${Math.max(0,Math.ceil((ate-t)/1000))} s`;if(pl.textContent!==txt)pl.textContent=txt;
   if(t>ate)acaba(x,so?`Gol! Foram ${n} chutes!`:(m=>{const g=[{n:'El Claude',k:n},...am].filter(a=>a.k===m);return g.length>1?`Empate, com ${m}! Somos um timão!`:g[0].n==='El Claude'?`Ganhei, com ${m} chutes! Boa partida, ${nomes}!`:`O ${g[0].n} ganhou, com ${m} chutes! Ele joga muito!`})(Math.max(n,...am.map(a=>a.k))),depois)};
 }
  // Piscina de bolinhas: a figura fica atrás e a parte de baixo dela na frente, com ele no meio
 function piscina(depois){
  const x=monta(),base0=chao(),h=Math.min(base0-20,innerWidth*.8,520),w=h*380/426,at=x.fig('piscina',w,426/380),fr=x.fig('piscina',w,426/380),R=w*.13,CORES=['#e8362d','#ffc21a','#2f74e0','#35a344','#ff7a1a'],bs=[];
  at.style.zIndex=1;fr.style.clipPath='polygon(0 70%,46% 88%,100% 70%,100% 100%,0 100%)';document.body.classList.add('dentro');
  const solta=x.fim;x.fim=()=>{bs.forEach(b=>b.e.remove());solta()};
  const cx=innerWidth/2+16;let ini=0,ult=0,n=0,quer=0;const toque=()=>{quer=1},solta2=x.fim;addEventListener('pointerdown',toque);x.fim=()=>{removeEventListener('pointerdown',toque);solta2()};
  p.humor('surpreso','Piscina de bolinhas! Toque na tela para voar bolinha!');
  const jorra=(X,Y,q)=>{for(let i=0;i<q&&bs.length<70;i++){const e=Object.assign(document.createElement('i'),{className:'parq'}),d=w*.045;Object.assign(e.style,{width:d+'px',height:d+'px',borderRadius:'50%',background:CORES[Math.random()*5|0],boxShadow:'inset -3px -4px 0 #0003'});document.body.append(e);bs.push({e,x:X+(Math.random()-.5)*w*.3,y:Y,vx:(Math.random()-.5)*420,vy:-260-Math.random()*420})}};
  x.quadro=(t,dt)=>{ini=ini||t;const s=Math.min(.04,dt/1000),base=chao(),Y0=base-h,agua=Y0+h*.66,q=(t-ini)/1000;
   for(const f of[at,fr])f.style.transform=`translate(${cx-w/2}px,${Y0}px)`;
   if(q<1){const u=q;x.poe(cx-w/2-R+(w/2+R)*u,base-R+(agua-base+R)*u-seno(u*PI)*h*.3,R*(1.5-.5*u),u*360)}
   else{const T=1.05,v=(q-1)/T,i=v|0,u=v-i;if(i>=ult){ult=i+1;n++;const forte=quer;quer=0;jorra(cx,agua,forte?22:9);bip(520+n*40,700+n*40)}
    x.poe(cx+seno(v*2.1)*w*.2,agua+R*.35-Math.abs(seno(u*PI))*h*.17,R,seno(v*PI)*26);if(q>12)return acaba(x,'Achei uma bolinha no meu cabelo! Ah, eu não tenho cabelo!',depois)}
   for(let i=bs.length;i--;){const b=bs[i];b.vy+=1000*s;b.x+=b.vx*s;b.y+=b.vy*s;b.e.style.transform=`translate(${b.x}px,${b.y}px)`;if(b.y>base-w*.045&&b.vy>0){if(b.vy>120){b.y=base-w*.045;b.vy*=-.5;b.vx*=.7}else{b.e.remove();bs.splice(i,1)}}}};
 }
 return{piscina:()=>piscina(),bola:()=>bola(),pula:()=>pula(),escorregador:()=>desce(),'escorregador-100':()=>desce(null,100),parquinho:()=>desce(()=>pula(()=>piscina(()=>bola())))};
}
