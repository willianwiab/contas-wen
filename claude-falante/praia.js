// Praia: a onda derruba a cadeira (história que aconteceu com a pessoa). Um toque chama a onda. Tudo em pixels da tela.
const T='#2b0f1a';
export const CADEIRA=`<svg viewBox="0 0 200 210" fill="none" stroke="${T}" stroke-linejoin="round" stroke-linecap="round"><path d="M52 118 30 202M150 122l22 80M44 150h112" stroke-width="15"/><path d="M52 118 30 202M150 122l22 80M44 150h112" stroke="#f4b45c" stroke-width="7"/><path d="M36 14 146 8l14 104-108 10Z" fill="#fff" stroke-width="7"/><path d="M60 13l15 107M104 10l14 106" stroke="#ff4f6d" stroke-width="19"/><path d="M36 14 146 8l14 104-108 10Z" stroke-width="7"/><path d="M48 116h118l10 28H40Z" fill="#ff4f6d" stroke-width="7"/><path d="M20 92h36M150 88h36" stroke-width="16"/><path d="M20 92h36M150 88h36" stroke="#f4b45c" stroke-width="8"/></svg>`;
export const ONDA=`<svg viewBox="0 0 900 420" preserveAspectRatio="none"><path d="M0 420C30 330 60 250 118 190 60 196 40 170 34 140 60 60 150 14 250 20 400 30 470 130 600 170S820 220 900 236V420Z" fill="#2aa7e0" stroke="${T}" stroke-width="7"/><path d="M118 190c70-10 116 20 120 70-40-20-84-6-108 40C104 330 96 380 92 420H26C46 340 70 250 118 190Z" fill="#1c86c4"/><path d="M34 140C60 60 150 14 250 20c110 8 176 66 250 112-90-26-150-60-230-58 20 14 26 30 20 46-30-20-60-22-84-6 8 14 6 28-4 38-26-16-54-14-74 4C80 178 44 170 34 140Z" fill="#fff" stroke="${T}" stroke-width="7" stroke-linejoin="round"/><path d="M300 190c90 20 160 70 300 84M280 270c120 40 260 60 420 66" fill="none" stroke="#8fdcff" stroke-width="12" stroke-linecap="round"/></svg>`;
const CSS=`#praia{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden}#praia i{position:absolute;left:0;right:0}#praia .mar{background:linear-gradient(#53c8f2,#1f93d0);border-top:4px solid ${T}}#praia .mar::before,#praia .mar::after{content:"";position:absolute;left:-90px;right:0;top:22%;height:8px;background:radial-gradient(ellipse at 50% 0,#0000 58%,#fff 60%,#fff 74%,#0000 76%) 0 0/90px 16px;animation:mar 3s linear infinite}#praia .mar::after{top:58%;opacity:.7;animation-duration:4.4s}@keyframes mar{to{transform:translateX(90px)}}#praia .areia{bottom:0;background:radial-gradient(circle at 20% 30%,#d9a75a 0 2px,#0000 3px) 0 0/46px 38px,radial-gradient(circle at 70% 70%,#d9a75a 0 2px,#0000 3px) 0 0/62px 52px,#f6d08a;border-top:14px solid #fff;box-shadow:0 -4px 0 ${T}}
.prcad,.pronda,.pgota{position:fixed;left:0;top:0;pointer-events:none}.prcad svg,.pronda svg{display:block;width:100%;height:100%}.prcad{z-index:1;transform-origin:50% 60%}.pronda{z-index:5;transform-origin:0 100%}.pgota{z-index:6;width:15px;height:19px;border:3px solid ${T};border-radius:60% 60% 50% 50%/80% 80% 40% 40%;background:#7fd6ff}
.ptchi{position:fixed;left:50%;top:24%;z-index:7;translate:-50% -50%;rotate:-7deg;font-size:clamp(46px,13vw,104px);font-weight:700;color:#fff;-webkit-text-stroke:12px ${T};paint-order:stroke fill;pointer-events:none;animation:ptchi .45s cubic-bezier(.2,1.8,.4,1)}@keyframes ptchi{from{scale:0}}@media(prefers-reduced-motion:reduce){#praia .mar::before,#praia .mar::after,.ptchi{animation:none}}`;
export function praia({monta,acaba,amigos,chao,p,bip}){
 let css=false;
 return function onda(depois){
  if(!css){css=true;document.head.append(Object.assign(document.createElement('style'),{textContent:CSS}))}
  const x=monta(),am=amigos(),W=innerWidth,prende=(v,a,b)=>Math.max(a,Math.min(b,v)),suave=u=>{u=prende(u,0,1);return u*u*(3-2*u)},{sin,PI,abs,random}=Math,solta=x.fim,nos=[];
  const E=(c,h='')=>{const e=document.createElement('div');e.className=c;e.innerHTML=h;document.body.append(e);nos.push(e);return e};
  const cena=E('','<i class="mar"></i><i class="areia"></i>');cena.id='praia';document.body.prepend(cena);
  // cai: quem está na cadeira (o Jax; sem ele, o El Claude). segura: quem devia segurar a cadeira
  const cai=am.find(a=>a.n==='Jax'),segura=am.find(a=>a.n==='Caine')||am.find(a=>a!==cai),tras=am.filter(a=>a!==cai&&a!==segura),quem=cai?'Jax':'El Claude';
  const E0=76,L=W-E0,R=Math.min(58,L*.15),cw=Math.min(190,L*.36),ch=cw*1.05,cad=E('prcad',CADEIRA),onda=E('pronda',ONDA);
  Object.assign(cad.style,{width:cw+'px',height:ch+'px'});
  for(const a of am){const b=a.e.getBoundingClientRect();a.x0=b.x;a.y0=b.y;a.w=a.e.offsetWidth;a.h=a.e.offsetHeight;a.nome=a.e.querySelector('.nome');a.pe=Math.max(0,(a.nome?.getBoundingClientRect().bottom||0)-b.bottom);a.s=Math.min(a===cai?1.25:1.1,L*(a===cai?.3:.25)/a.w);a.entra();a.e.style.transformOrigin='50% 100%'}
  const poe=(a,X,Y,g=0,k=1,sy=1)=>{const s=1+(a.s-1)*k;Y-=a.pe*s*k;a.e.style.transform=`translate(${a.x0+(X-a.w/2-a.x0)*k}px,${a.y0+(Y-a.h-a.y0)*k}px) translateY(${-a.h*s/2}px) rotate(${g}deg) translateY(${a.h*s/2}px) scale(${s},${s*sy})`};
  let chaoS=0,balao=null,gotas=[],fase='',ini=0,pediu=0,bate=0,tchi=null;
  const diz=(X,Y,t)=>{balao?.remove();balao=null;if(!t)return;balao=E('sonho');balao.textContent=t;const l=balao.offsetWidth;balao.style.transform=`translate(${prende(X-l/2,E0,W-l-8)}px,${Math.max(6,Y-balao.offsetHeight)}px)`};
  const caras=k=>am.forEach(a=>a.cara(k)),toque=()=>{if(fase==='espera'&&!pediu)pediu=performance.now()};
  addEventListener('pointerdown',toque);
  x.fim=()=>{removeEventListener('pointerdown',toque);nos.forEach(e=>e.remove());gotas.forEach(g=>g.e.remove());am.forEach(a=>{if(a.nome)a.nome.style.visibility='';a.sai()});solta()};
  const espirra=(X,Y,n)=>{for(let i=0;i<n;i++){const e=document.createElement('i');e.className='pgota';document.body.append(e);gotas.push({e,x:X+(random()-.5)*cw,y:Y,vx:(random()-.6)*560,vy:-300-random()*520})}};
  p.humor('feliz','Que dia bom de praia!');cai?.cara('sentado');
  x.quadro=(t,dt)=>{ini=ini||t;const s=Math.min(.04,dt/1000),q=(t-ini)/1000,k=suave(q/1.2),alvo=chao(),base=chaoS=chaoS?chaoS+(alvo-chaoS)*Math.min(1,s*6):alvo,H=base*.62,yT=base-Math.min(105,base*.17);
   cena.children[0].style.cssText=`top:${base*.5}px;height:${base*.3}px`;cena.children[1].style.cssText=`top:${yT-100}px`;
   const cx=E0+L*.79,hx=E0+L*(cai?.45:.3),fx=E0+L*.52,vai=n=>{if(fase===n)return false;fase=n;return true};
   if(q>1.4&&fase===''&&vai('espera'))p.humor('curioso',segura?`${segura.n}, segura a cadeira! Toque na tela para chamar a onda!`:'O mar está calminho! Toque na tela para chamar a onda!');
   if(fase==='espera'&&(pediu||q>9)){vai('vem');bate=t;bip(147,165,196,220,262);p.humor('surpreso','Olha a onda!');if(segura){diz(hx,base-(segura.h+segura.pe)*segura.s-6,'Segurar o quê?');segura.cara('duvida')}}
   const o=bate?(t-bate)/1000:0,bateu=o-1.35;
   // onda: vem da direita, passa por todos e volta para o mar
   const lw=W*1.5,ox=o<2?W*1.02-(W*1.14)*suave(o/2):W*-.12+W*1.2*suave((o-2)/1.9);onda.style.width=lw+'px';onda.style.height=H+'px';onda.style.visibility=bate&&o<4?'':'hidden';
   onda.style.transform=`translate(${ox}px,${base+8-H}px) scaleY(${(o<2?.8+.2*sin(prende(o/2,0,1)*PI):Math.max(.12,.8-(o-2)*.5))})`;
   if(bateu>0&&fase==='vem'){vai('tchi');diz();espirra(cx,base-ch*.5,30);tchi=E('ptchi','TCHIBUM!');bip(880,660,440,330,220,165);caras('fala');cai?.cara('rindo');p.humor('surpreso',`O ${quem} caiu com cadeira e tudo!`);if(!cai)p.humor('tonto','Eu caí com cadeira e tudo!')}
   if(bateu>2.6&&fase==='tchi'){vai('ri');tchi?.remove();caras('rindo');cai?.cara('bravo');bip(523,659,784);p.humor('rindo',segura?`Hahaha! O ${segura.n} não segurou a cadeira!`:'Hahaha! Ninguém segurou a cadeira!');if(segura)diz(hx,base-(segura.h+segura.pe)*segura.s-6,'Ah, era essa cadeira?')}
   const b=am.find(a=>a.n==='Bubble');
   if(bateu>5.6&&fase==='ri'){vai('sal');if(b){b.cara('lingua');diz(b.X,b.Y-(b.h+b.pe)*b.s-4,'Blé! Que água salgada!');p.humor('enjoado','Água do mar a gente não engole!')}else p.humor('enjoado','Entrou água na minha boca! Que sal! Mas eu não engoli!')}
   // quem cai: dá uma volta no ar, fica de pernas para cima e depois levanta
   const v=prende(bateu/1.15,0,1),pe=suave((bateu-4.3)/.7),vx=cx+(fx+L*.12-cx)*v,vy=-sin(v*PI)*base*.26,gv=bateu>0?-540*suave(v)+(-180*pe):0;
   cad.style.transform=`translate(${cx-cw/2-(bateu>0?L*.02*v:0)}px,${base-ch+4-sin(v*PI)*base*.34}px) rotate(${bateu>0?250*suave(v):sin(t/500)*1.2}deg)`;cad.style.opacity=k;
   const alto=i=>-abs(sin(t/ (bateu>0&&bateu<2.4?130:360)+i))*(bateu>0&&bateu<2.4?34:bateu>2.6?16:5);
   if(cai){const senta=ch*.06;if(cai.nome)cai.nome.style.visibility=bateu>0&&bateu<5?'hidden':'';if(bateu<=0)poe(cai,cx,base-senta*k,0,k);else{const de=v<1||pe<1?1:0;poe(cai,vx,base+vy-senta*(1-v)-(1-pe)*v*0,gv,1);if(de&&v>=1&&fase!=='sal')cai.e.style.transform+=` rotate(${sin(t/110)*5*(1-pe)}deg)`}}
   if(segura)poe(segura,hx,base+alto(1),bateu>0&&bateu<2?sin(t/90)*12:0,k);
   const lug=cai?[.12,...tras.map((_,i)=>.3+i*.27)]:[0,...tras.map((_,i)=>.12+(i+.5)*.6/Math.max(1,tras.length))];
   tras.forEach((a,i)=>{a.X=E0+L*lug[i+1];a.Y=yT;poe(a,a.X,yT+alto(i+2),bateu>0&&bateu<2?sin(t/90+i)*12:0,k)});
   if(cai)x.poe(E0+R+6,base-R*1.1+alto(0),R,bateu>0&&bateu<2?sin(t/90)*14:sin(t/700)*4);
   else x.poe(bateu>0?vx:cx,base-R*1.1-(bateu>0?-vy+ch*.38*(1-v):ch*.38),R,gv);
   for(let i=gotas.length;i--;){const g=gotas[i];g.vy+=1250*s;g.x+=g.vx*s;g.y+=g.vy*s;g.e.style.transform=`translate(${g.x}px,${g.y}px)`;if(g.y>base){g.e.remove();gotas.splice(i,1)}}
   if(bateu>8.6)acaba(x,'Onda 1, cadeira 0! E ninguém se machucou!',depois)};
 };
}
