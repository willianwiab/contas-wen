// Brincadeiras do El Claude: pega-pega com o mouse, cantar, dançar e o irmãozinho Mini Claude.
// O index.html chama quadro(t,dt) a cada quadro e usa extra (movimento), mao (gesto) e correndo (pega-pega).
import{parque,amigos}from'./parque.js';
const E=(t,p={},...f)=>{const e=Object.assign(document.createElement(t),p);e.append(...f);return e};
const CSS=`#jogos{width:min(100%,640px);max-width:none;max-height:80vh;margin:auto auto 0;padding:0 16px 20px;border:0;border-radius:26px 26px 0 0;background:#fff;color:#3a1220;overflow-y:auto}
#jogos::backdrop{background:rgba(58,18,32,.35)}#jogos h3{margin:14px 0 8px;font-size:17px}#jogos .fecha{border:0;background:#3a1220;color:#fff;min-height:44px}
#jogos .lista{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}
#jogos .lista button{justify-content:center;min-height:60px;border:3px solid transparent;border-radius:18px;background:#fff1c4;color:#3a1220}#jogos .lista button[aria-pressed=true]{border-color:#d8502f;background:#ffd45c}
#jogos .reac{grid-template-columns:repeat(auto-fit,minmax(120px,1fr))}#jogos .reac button{flex-direction:column;gap:6px;padding:8px}#jogos .reac img{width:100%;height:74px;object-fit:cover;border-radius:11px}#jogos .reac img.inteira{object-fit:contain}
#reacao{position:fixed;z-index:4;top:15vh;width:min(38vw,300px);max-height:46vh;object-fit:cover;border:5px solid #fff;outline:4px solid #2b0f1a;border-radius:22px;box-shadow:0 12px 0 #2b0f1a55;pointer-events:none;animation:pula .5s cubic-bezier(.2,1.7,.4,1)}#reacao.esq{left:76px;rotate:-6deg}#reacao.dir{right:22px;rotate:6deg}@media(min-width:800px){#reacao{top:auto;bottom:4vh;max-height:40vh}}@media(max-width:480px){#reacao{width:32vw}}#reacao.some{opacity:0;scale:.5;transition:.28s}@keyframes pula{from{scale:0;transform:translateY(60px)}}@media(prefers-reduced-motion:reduce){#reacao{animation:none}}
.fundo.letreiro{transition:opacity .4s}body.danca .fundo.letreiro{opacity:0}#pista{position:fixed;inset:0;z-index:0;overflow:hidden;pointer-events:none}#pista i{position:absolute;left:50%;top:-10%;width:46vmax;height:150vmax;margin-left:-23vmax;clip-path:polygon(48% 0,52% 0,100% 100%,0 100%);background:linear-gradient(#ff5fb8cc,#ff5fb800 85%);transform-origin:50% 0;animation:luz 4.6s ease-in-out infinite alternate}#pista i:nth-child(2){background:linear-gradient(#5fd8ffcc,#5fd8ff00 85%);animation-duration:5.8s;animation-delay:-3s}#pista i:nth-child(3){background:linear-gradient(#ffe45fcc,#ffe45f00 85%);animation-duration:7s;animation-delay:-5s}@keyframes luz{from{rotate:-52deg}to{rotate:52deg}}#pista b{position:absolute;left:50%;top:-14px;width:74px;height:74px;margin-left:-37px;border:4px solid #2b0f1a;border-radius:50%;background:repeating-linear-gradient(0deg,#2b0f1a40 0 2px,#0000 2px 13px),repeating-linear-gradient(90deg,#2b0f1a40 0 2px,#0000 2px 13px),radial-gradient(circle at 35% 30%,#fff,#b9c6ff 45%,#6d76d8)}@media(prefers-reduced-motion:reduce){#pista i{animation:none}#pista i:nth-child(1){rotate:-30deg}#pista i:nth-child(3){rotate:30deg}}
#mil{position:fixed;z-index:6;left:50%;top:10px;translate:-50% 0;display:flex;align-items:center;justify-content:center;gap:16px;min-width:330px;padding:2px 20px 12px;border:5px solid #2b0f1a;border-radius:28px;background:#fff;color:#2b0f1a;box-shadow:0 7px 0 #2b0f1a;pointer-events:none;overflow:hidden}#mil b{font-size:clamp(40px,11vw,62px);line-height:1;font-variant-numeric:tabular-nums}#mil span{font-size:clamp(24px,6vw,36px);font-weight:700;line-height:1.1;animation:pumba .4s cubic-bezier(.2,1.8,.4,1)}#mil .seis{color:#1463d8}#mil .sete{color:#c8261c}#mil i{position:absolute;left:0;bottom:0;width:100%;height:9px;background:#ffc21a;transform-origin:0 50%;scale:0 1}@keyframes pumba{from{transform:scale(.4) rotate(-9deg)}}@media(max-width:480px){#mil{left:calc(50% + 28px);min-width:250px;gap:10px;padding:2px 12px 12px}}
#placar{position:fixed;z-index:5;left:50%;bottom:12px;translate:-50% 0;padding:10px 20px;border-radius:99px;background:#3a1220;color:#fff;font-size:clamp(14px,3.8vw,18px);font-weight:600;width:max-content;max-width:94vw;text-align:center;text-wrap:balance;pointer-events:none}
body.pega #palco{z-index:4;pointer-events:none}body.pega #maos,body.pega #sinal{visibility:hidden}
#mini{position:fixed;z-index:2;left:0;top:0;width:100px;height:100px;margin:-50px 0 0 -50px;padding:0;border:0;min-height:0;background:none;cursor:pointer;touch-action:manipulation}#mini svg{width:100%;height:100%;overflow:visible;display:block}`;
// [semitom acima do dó, tempos]; baixo: nota do acompanhamento a cada 2 tempos
const frase=s=>s.split(' ').map(x=>{const[n,d]=x.split(':');return[{C:0,D:2,E:4,F:5,G:7,A:9,g:-5}[n],+d||1]});
const br1='C C G G A A G:2 F F E E D D C:2',jb1='E E E:2 E E E:2 E G C:1.5 D:.5 E:4 F F F:1.5 F:.5 F E E:1 E:1',od1='E E F G G F E D C C D E';
// terceiro item, só para reação em vídeo: anda (figura animada), som e dura (ms)
const REACOES={ceia:['Chocolex',[],{anda:'reacao/ceia-anda.webp',som:'reacao/ceia.mp3',dura:6200}],corre:['Corre!',[660,880,1175]],poder:['Superpoder',[392,523,784]],vaiver:['Agora vai ver',[196,185,175]],festa:['Festa ao contrário',[784,659,523]],tempestade:['Jaca torta',[330,294,262]],olhaso:['Olha só',[523,659,523]],
 coelho:['Muito fácil',[784,988,1175]],gato:['Impossível',[330,220,165]],macaco:['Que surpresa',[523,784,1047]],conta:['Conta bancária',[440,415,392]],lombada:['A lombada!',[523,392,523]],aura:['Ligar aura',[131,165,196]],quadrinho:['Que confusão',[698,370,880]]};
const MUSICAS={
 brilha:{n:'Brilha, brilha, estrelinha',bpm:112,m:frase(br1+' G G F F E E D:2 G G F F E E D:2 '+br1),b:[0,0,5,0,5,0,7,0, 0,5,0,7,0,5,0,7, 0,0,5,0,5,0,7,0]},
 sinos:{n:'Bate o sino (Natal)',bpm:176,m:frase(jb1+' E D D E D:2 G:2 '+jb1+' G G F D C:4'),b:[0,0,0,0,0,0,0,0,5,5,0,0,2,2,7,7, 0,0,0,0,0,0,0,0,5,5,0,0,7,7,0,0]},
 alegria:{n:'Hino à Alegria',bpm:132,m:frase(od1+' E:1.5 D:.5 D:2 '+od1+' D:1.5 C:.5 C:2'),b:[0,0,7,7,0,0,0,7, 0,0,7,7,0,0,7,0]}};
export function abre(p){
 const{$,AND,praPalco}=p;document.head.append(E('style',{textContent:CSS}));
 const eu={extra:'',mao:null,correndo:false,ativo:false};let atual=null;
 // tudo que toca passa por um único volume, para parar de uma vez
 function banda(){
  const a=p.audio();if(!a||p.mudo())return null;const sai=a.createGain(),nos=[];sai.connect(a.destination);
  const toca=(n,t,d)=>{n.start(t);n.stop(t+d);nos.push(n)};
  return{a,sai,t0:a.currentTime+.12,toca,
   nota(f,t,d,v=.12,tipo='triangle'){const o=a.createOscillator(),g=a.createGain();o.type=tipo;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.015);g.gain.setValueAtTime(v,t+Math.max(.02,d*.6));g.gain.linearRampToValueAtTime(0,t+d);o.connect(g).connect(sai);toca(o,t,d+.02)},
   bumbo(t){const o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(45,t+.12);g.gain.setValueAtTime(.4,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(g).connect(sai);toca(o,t,.2)},
   prato(t,v=.06){const n=a.sampleRate*.05|0,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type='highpass';f.frequency.value=6000;g.gain.value=v;s.connect(f).connect(g).connect(sai);toca(s,t,.06)},
   para(){nos.forEach(n=>{try{n.stop()}catch{}});sai.disconnect()}};
 }
 const bip=(...fs)=>{const b=banda();if(!b)return;fs.forEach((f,i)=>b.nota(f,b.t0-.1+i*.08,.1,.14,'square'));setTimeout(()=>b.para(),900)};
 function para(){const x=atual;if(!x)return;atual=null;clearTimeout(x.tm);x.fim?.();eu.extra='';eu.mao=null;eu.ativo=eu.correndo=eu.baile=false;document.body.classList.remove('pega');$('placar')?.remove()}
 function comeca(x){para();p.cala();atual=x;eu.ativo=true;return x}
 // Cantar: voz/la.wav é um "lá" dito pela própria voz; cada nota é esse "lá" afinado, com o meio repetido para durar.
 const LA={laco:[0.07029478458049887,0.15356009070294785],f0:132.11};let la=null;
 async function canta(nome){
  const M=MUSICAS[nome]||MUSICAS.brilha;if(p.mudo())return p.humor('cantando','Ligue a voz para me ouvir cantar!');
  const eu1=comeca({});p.humor('cantando','Afinando a voz…');
  try{la=la||await fetch('voz/la.wav').then(r=>r.ok?r.arrayBuffer():null).then(x=>x&&p.audio().decodeAudioData(x))}catch{}
  if(atual!==eu1)return;const b=banda();if(!b)return para();
  await Promise.race([b.a.resume(),new Promise(k=>setTimeout(k,700))]);if(atual!==eu1)return b.para();
  b.t0=b.a.currentTime+.15;
  const seg=60/M.bpm,an=b.a.createAnalyser(),voz=b.a.createGain();an.fftSize=1024;voz.gain.value=.75;voz.connect(b.sai);voz.connect(an);
  const buf=la;
  // tom perto da voz falada, para não ficar fina demais
  let tom=130.8;if(la){while(tom*1.35<LA.f0*.9)tom*=1.0595;while(tom*1.35>LA.f0*1.25)tom/=1.0595}else tom=261.6;
  let t=b.t0;for(const[n,d]of M.m){const f=tom*2**(n/12),dur=d*seg*.94;
   if(buf){const s=b.a.createBufferSource(),g=b.a.createGain();s.buffer=buf;s.loop=true;[s.loopStart,s.loopEnd]=LA.laco;s.playbackRate.value=f/LA.f0;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+.02);g.gain.setValueAtTime(1,t+Math.max(.04,dur-.07));g.gain.linearRampToValueAtTime(0,t+dur);s.connect(g).connect(voz);s.start(t);s.stop(t+dur+.02);b.toca({start(){},stop:()=>s.stop()},t,dur)}
   else{b.nota(f,t,dur,.2,'triangle')}
   t+=d*seg}
  let c=tom;while(c>110)c/=2;M.b.forEach((n,i)=>{const q=b.t0+i*2*seg;if(q<t-.01){b.nota(c*2**(n/12)*2,q,seg*1.7,.13);b.nota(c*2**((n+(n===2?3:4))/12)*4,q+seg,seg*.7,.05);b.prato(q+seg,.04)}});
  const som=p.som(()=>{b.para();if(atual===eu1)para()});eu1.fim=()=>{b.para();som.solta()};som.voz(an);
  p.humor('cantando','♪ '+M.n+' ♪ Lá, lá, lá, lá!');
  eu1.tm=setTimeout(()=>{if(atual===eu1){para();p.humor('rindo','Obrigado, obrigado! Gostou?')}},(t-b.t0)*1000+300);
 }
 // Dançar: sem falar, só música. Quatro passos: ladinho, pulo, giro e rebolado.
 const vesp=()=>{const d=new Date;return d.getMonth()===11&&d.getDate()===31},BAILE=['Vou dançar até meia-noite!','Esta é a última dança do ano… ou não!','Ninguém para! Só meia-noite!','Mais uma! Mais uma!','Meus pés nem doem. Eu não tenho pés!','Adeus, ano velho! Vem dançar!'];
 // mil: o desafio do six seven, que conta até 1000 enquanto a turma dança
 // baile: danças compridas, uma atrás da outra, até a meia-noite do dia 31 (quem recomeça é o index.html)
 function danca(mil=false,baile=false){
  const x=comeca({});eu.baile=baile;const b=banda(),T=.5,N=baile?240:mil?120:48;const am=amigos(),so=!am.length;const conta=mil&&E('div',{id:'mil'},E('b'),E('span'),E('i'));if(conta)document.body.append(conta);p.humor(mil?'cantando':'descolado',baile?BAILE[(baile++-1)%BAILE.length]:mil?'Six seven, mil vezes! Lá vai!':so?'Olha a minha dança!':'Todo mundo na pista!');
  // a turma dança em fila, na frente dele; luzes de festa e noite só quando há turma
  const chao=()=>Math.max(230,document.querySelector('.texto').getBoundingClientRect().top-14),cai=(innerWidth-84)/Math.max(1,am.length),luz=so?null:E('div',{id:'pista'},E('i'),E('i'),E('i'),E('b'));
  am.forEach((a,i)=>{const b=a.e.getBoundingClientRect();Object.assign(a,{x0:b.x,y0:b.y,w:a.e.offsetWidth,h:a.e.offsetHeight,i});a.s=Math.min(1.15,cai*1.05/a.w);a.X=78+cai*(i+.5);a.p=-1});
  if(luz){document.body.prepend(luz);document.body.classList.add('danca');am.forEach(a=>{a.entra();a.e.style.transformOrigin='50% 100%'});dispatchEvent(new CustomEvent('noite',{detail:true}))}
  const fecha=()=>{if(conta)conta.remove();if(!luz)return;luz.remove();document.body.classList.remove('danca');am.forEach(a=>a.sai());dispatchEvent(new CustomEvent('noite',{detail:false}))};x.fim=fecha;
  if(b){for(let i=0;i<N;i++){const t=b.t0+i*T,r=[0,0,5,7][(i>>3)%4],f=110*2**(r/12);b.bumbo(t);b.prato(t+T/2);if(i%2)b.prato(t,.1);b.nota(f,t+T/2,.2,.14,'sawtooth');
   [0,4,7,12].forEach((n,k)=>{if((i*4+k)%3)b.nota(f*4*2**(n/12),t+k*T/4,.1,.045,'square')})}
   const som=p.som(()=>{b.para();if(atual===x)para()});x.fim=()=>{b.para();som.solta();fecha()}}
  const ini=performance.now()+120;
  const turma=(t,q)=>{const ch=Math.min(1,Math.max(0,(t-ini)/700)),base=chao();for(const a of am){const f=q+a.i*.5,ps=(Math.floor(q/4)+a.i)%5,s=Math.sin(f*Math.PI),pu=Math.abs(s);let dx=0,dy=0,g=0,sx=1,sy=1;
   if(ps===0){dx=Math.sin(f*Math.PI/2)*14;dy=-pu*14;g=s*10}
   if(ps===1){dy=-pu*58;sy=1+(pu-.4)*.14;sx=1-(pu-.4)*.1}
   if(ps===2){sx=Math.cos(f*Math.PI);dy=-pu*14;if(Math.abs(sx)<.08)sx=.08}
   if(ps===3){g=s*20;sy=1-pu*.1}
   if(ps===4){dy=-pu*34;g=(f%4)/4*360*(a.i%2?-1:1);if(a.h>a.w*1.7)g=s*24}
   const X=a.X-a.w/2,Y=base-a.h;a.e.style.transform=`translate(${a.x0+(X-a.x0)*ch+dx}px,${a.y0+(Y-a.y0)*ch+dy}px) translateY(${ps===4?-a.h/2*a.s:0}px) rotate(${g}deg) translateY(${ps===4?a.h/2*a.s:0}px) scale(${sx*(1+(a.s-1)*ch)},${sy*(1+(a.s-1)*ch)})`;
   const k=Math.floor(q/2)+a.i;if(k!==a.p){a.p=k;a.cara(k%3===0?'fala':k%3===1?'rindo':'')}}};
  x.quadro=t=>{const q=Math.max(0,(t-ini)/1000/T),passo=Math.floor(q/4)%4,s=Math.sin(q*Math.PI),pu=Math.abs(s);let dx=0,dy=0,g=0,sx=1,sy=1;
   if(passo===0){dx=Math.sin(q*Math.PI/2)*70;dy=-pu*22;g=s*9}
   if(passo===1){dy=-pu*75;sy=1+(pu-.4)*.16;sx=1-(pu-.4)*.12}
   if(passo===2){sx=Math.cos(q*Math.PI);dy=-pu*18;if(Math.abs(sx)<.06)sx=.06}
   if(passo===3){g=s*16;dx=s*26;sy=1-pu*.08}
   eu.extra=` translate(${dx} ${dy}) rotate(${g}) scale(${sx} ${sy})`;x.pu=pu;turma(t,q);
   if(conta){const n=Math.min(1000,Math.floor(1000*Math.pow(q/(N-4),1.5))),i=Math.floor(q);if(n!==x.n){x.n=n;conta.children[0].textContent=n}if(i!==x.i){x.i=i;const w=conta.children[1];w.textContent=i%2?'SEVEN!':'SIX';w.className=i%2?'sete':'seis';w.getAnimations?.().forEach(a=>{a.cancel();a.play()});const f=[100,300,500,700,900,1000].filter(k=>n>=k).at(-1);if(f&&f!==x.f){x.f=f;bip(523,784,1047);p.humor({100:'rindo',300:'surpreso',500:'careta',700:'enjoado',900:'tonto',1000:'maravilhado'}[f],f===1000?'MIL! Consegui!':f===500?'Metade! Já foram 500!':`Já foram ${f}!`)}}conta.children[2].style.scale=`${n/1000} 1`}if(!so||mil){AND.ax=0;AND.ay=mil?64:-30;AND.prox=t+3000}/* fica no meio, atrás da turma */
   eu.mao=(i,sd,_,c,mx,my)=>passo===0?[sd*mx+dx,my-90-sd*s*90,sd*s*25,0]:passo===1?[sd*150*c,-90*c+dy,s*20,0]:passo===2?[sd*mx*(.5+.5*Math.abs(sx)),my-60,sd*20,0]:[sd*mx+dx,-30-sd*s*70,s*24,1];
   if(q>N&&baile)return vesp()?danca(false,baile):para();
   if(q>N){para();p.humor(mil?'tonto':'rindo',mil?'Six seven, mil vezes! Você duvidou, e eu consegui!':'Ufa! Cansei!')}};
 }
 // Pega-pega: ele foge do mouse; quem é pego vira o pegador. Encostar já vale.
 const mouse={x:innerWidth/2,y:innerHeight*.9,vivo:false};
 for(const n of['pointermove','pointerdown'])addEventListener(n,e=>{mouse.x=e.clientX;mouse.y=e.clientY;mouse.vivo=true},{passive:true});
 // Pega-pega: a pessoa, o El Claude os amigos (se estiverem na tela). q = quem é o pegador; quem é pego vira o pegador.
 function pega(){
  const x=comeca({}),R=52,pl=E('div',{id:'placar'}),anel=E('div',{className:'anel'});document.body.append(pl,anel);pl.setAttribute('role','status');document.body.classList.add('pega');eu.correndo=true;
  Object.assign(anel.style,{position:'fixed',left:'0',top:'0',zIndex:4,width:'128px',height:'128px',margin:'-64px',border:'6px dashed #ff3b4e',borderRadius:'50%',pointerEvents:'none'});
  const am=amigos(),ve=am.length,c=new DOMPoint(AND.x,AND.y).matrixTransform($('palco').getScreenCTM()),bot=(n,x,y,R)=>({n,x,y,R,vx:0,vy:0,rumo:0,troca:0,pulo:0,pts:0});
  const voce={n:'Você',pts:0,R:0,get x(){return mouse.x},get y(){return mouse.y}},cl=bot('El Claude',c.x,c.y,R),bots=[cl];mouse.vivo=false;
  for(const a of am){const b=a.e.getBoundingClientRect();bots.push(Object.assign(bot(a.n,b.x+a.R,b.y+a.R,a.R),{am:a}));a.entra()}
  let q=voce,alvo=null,escolhe=0,livre=performance.now()+2000,ate=performance.now()+(ve?60000:45000),visto='';
  p.humor('careta',ve?`Você não pega a gente! Corre, ${am.at(-1).n}!`:'Você não me pega!');
  const pegou=(a,t)=>{q.pts++;const de=q;q=a;livre=t+1800;alvo=null;escolhe=0;for(const b of bots)b.vx=b.vy=0;de===voce?bip(660,440):bip(440,660,880);
   if(de===voce)p.humor('surpreso',a===cl?'Você me pegou! Agora eu pego. Corre!':`Você pegou o ${a.n}! Cuidado com ele!`);
   else if(de===cl)p.humor('rindo',a===voce?(ve?'Te peguei! Agora pega a gente!':'Te peguei! Agora me pega!'):`Peguei o ${a.n}! Fuja dele!`);
   else p.humor(a===voce?'rindo':'surpreso',a===voce?`O ${de.n} te pegou! Sua vez!`:a===cl?`O ${de.n} me pegou! Agora eu pego!`:`O ${de.n} pegou o ${a.n}! Corre!`);for(const b of bots)b.am?.cara(b===de?'rindo':b===a?'fala':'')};
  x.quadro=(t,dt)=>{const s=Math.min(.05,dt/1000),W=innerWidth,A=innerHeight;
   if(q!==voce&&t>escolhe){escolhe=t+1600;const ps=[...(mouse.vivo?[voce]:[]),...bots].filter(b=>b!==q);alvo=ps.sort((a,b)=>Math.hypot(a.x-q.x,a.y-q.y)-Math.hypot(b.x-q.x,b.y-q.y))[0]||null}
   for(const b of bots){let ax=0,ay=0,max=430;
    if(b===q){if(alvo&&t>livre-600){const dx=alvo.x-b.x,dy=alvo.y-b.y,d=Math.hypot(dx,dy)||1;ax=dx/d*2200;ay=dy/d*2200}max=330+b.pts*25}
    else{
     if(t>b.troca){b.troca=t+900+Math.random()*900;b.rumo=Math.random()*6.28}
     ax=Math.cos(b.rumo)*500;ay=Math.sin(b.rumo)*500;const medo=q!==voce||mouse.vivo,dx=b.x-q.x,dy=b.y-q.y,d=Math.hypot(dx,dy)||1;
     if(q!==voce)max=300;if(medo&&d<260){ax+=dx/d*2600;ay+=dy/d*2600}
     // de canto em canto: as paredes empurram para o meio
     const k=130;if(b.x<k)ax+=(k-b.x)*30;if(b.x>W-k)ax-=(b.x-W+k)*30;if(b.y<k)ay+=(k-b.y)*30;if(b.y>A-k)ay-=(b.y-A+k)*30;
     if(q===voce&&medo&&d<130&&t>b.pulo){b.pulo=t+1700;const lado=Math.random()<.5?1:-1,px=W/2-b.x,py=A/2-b.y,h=Math.hypot(px,py)||1;b.vx=(dx/d*.5-dy/d*lado+px/h)*620;b.vy=(dy/d*.5+dx/d*lado+py/h)*620}
     if(q===voce&&t<b.pulo-1350)max=1100;
     for(const o of bots)if(o!==b&&o!==q){const ex=b.x-o.x,ey=b.y-o.y,e=Math.hypot(ex,ey)||1;if(e<130){ax+=ex/e*1500;ay+=ey/e*1500}}}
    b.vx+=ax*s;b.vy+=ay*s;const v=Math.hypot(b.vx,b.vy);if(v>max){b.vx*=max/v;b.vy*=max/v}
    b.x=Math.max(b.R,Math.min(W-b.R,b.x+b.vx*s));b.y=Math.max(b.R,Math.min(A-b.R,b.y+b.vy*s))}
   if(t>livre)for(const a of[voce,...bots]){if(a===q||(a===voce||q===voce)&&!mouse.vivo)continue;if(Math.hypot(a.x-q.x,a.y-q.y)<(a===voce||q===voce?Math.max(a.R,q.R):(a.R+q.R)*.85)){pegou(a,t);break}}
   const u=$('palco').getScreenCTM().a||1,e=R/(200*u*p.cab()),z=praPalco(cl.x,cl.y);AND.x=AND.ax=z[0];AND.y=AND.ay=z[1];
   $('andante').setAttribute('transform',`translate(${z[0]} ${z[1]}) rotate(${Math.max(-18,Math.min(18,cl.vx*.03))}) scale(${e})`);
   for(const b of bots)if(b.am)b.am.e.style.transform=`translate(${b.x-b.R}px,${b.y-b.R}px) rotate(${Math.max(-18,Math.min(18,b.vx*.04))}deg)`;
   anel.hidden=q===voce&&!mouse.vivo;anel.style.transform=`translate(${q.x}px,${q.y}px) rotate(${t*.12}deg)`;
   const txt=[voce,...bots].map(b=>b.n.replace(' ','\u00a0')+'\u00a0'+b.pts).join(' · ')+` · ${q===voce?(ve?'Pegue um!':'Pegue ele!'):'Fuja: '+q.n+'!'} · ${Math.max(0,Math.ceil((ate-t)/1000))} s`;if(txt!==visto)pl.textContent=visto=txt;
   if(t>ate){para();const m=Math.max(voce.pts,...bots.map(b=>b.pts)),g=[voce,...bots].filter(b=>b.pts===m);p.humor(g.length>1?'piscadinha':g[0]===cl?'rindo':'surpreso',g.length>1?`Empate, com ${m}! Quer revanche?`:g[0]===voce?`Você ganhou! Pegou ${m}!`:g[0]===cl?`Ganhei! Peguei ${m}! Quer revanche?`:`O ${g[0].n} ganhou! Pegou ${m}!`)}};
  x.fim=()=>{anel.remove();am.forEach(a=>a.sai());AND.x=AND.ax=AND.y=AND.ay=0;AND.prox=performance.now()+3000};
 }

 const PQ=parque({$,AND,p,eu,comeca,para,bip});
 // Mini Claude: só aparece quando a pessoa liga; anda atrás do irmão e pula quando tocam nele.
 let mini=null;const M={x:0,y:0,salto:0,olho:''};
 function liga(sim){
  try{sim?localStorage.setItem('mini','1'):localStorage.removeItem('mini')}catch{}
  if(!sim){mini?.remove();mini=null;return}if(mini)return;
  mini=E('button',{id:'mini',type:'button',title:'Mini Claude'});mini.setAttribute('aria-label','Mini Claude');
  mini.innerHTML='<svg viewBox="-200 -200 400 400"><g>'+Array.from({length:12},(_,i)=>`<rect x="-17" y="${-168-(i%3)*8}" width="34" height="${168+(i%3)*8}" rx="17" fill="currentColor" transform="rotate(${i*30})"/>`).join('')+'<circle r="92" fill="currentColor"/></g><image x="-80" y="-86" width="160" height="96"/><path d="M-26 30Q0 62 26 30Z" fill="#5c0f1c"/></svg>';
  mini.onclick=()=>{M.salto=performance.now();bip(880,1175,1568)};document.body.append(mini);M.x=-80;M.y=innerHeight*.6;
 }
 function mexeMini(t,dt){
  const m=$('palco').getScreenCTM(),c=new DOMPoint(AND.x,AND.y).matrixTransform(m),r=eu.correndo?52:200*m.a*p.cab(),tam=Math.max(30,Math.min(80,r*.42));
  const lado=c.x>innerWidth/2?-1:1,ax=Math.max(tam,Math.min(innerWidth-tam,c.x+lado*r*1.02)),ay=Math.min(innerHeight-tam,c.y+r*.82),k=1-Math.pow(eu.correndo?.95:.97,dt/16);
  const vx=ax-M.x;M.x+=vx*k;M.y+=(ay-M.y)*k;const anda=Math.min(1,Math.abs(vx)/40),u=Math.min(1,(t-M.salto)/700),dan=atual?.pu!=null;
  const y=M.y-Math.abs(Math.sin(t/110))*10*anda-Math.sin(u*Math.PI)*70-(dan?(1-atual.pu)*30:0),g=(M.salto?u*360:0)+Math.sin(t/(dan?160:420))*(dan?18:6);
  mini.style.transform=`translate(${M.x}px,${y}px) rotate(${g}deg) scale(${tam/50})`;
  mini.style.color=`rgb(${p.cor().map(Math.round)})`;const o=p.olhos();if(o!==M.olho){M.olho=o;mini.querySelector('image').setAttribute('href',o)}
 }
 // reações: as figuras que o usuário mandou pulam ao lado da logo e somem sozinhas
 let figT=0,lugar=null,somR=null;const calaR=()=>{try{somR?.stop()}catch{}somR=null};
 async function tocaR(u,f){
  try{const a=p.audio();if(!a||p.mudo())return;const b=await a.decodeAudioData(await(await fetch(u)).arrayBuffer());if(!f.isConnected||p.mudo())return;
   calaR();const s=a.createBufferSource(),g=a.createGain();s.buffer=b;g.gain.value=.7;s.connect(g).connect(a.destination);s.start();somR=s}catch{}
 }
 function reage(k){
  if(!Object.hasOwn(REACOES,k))return;document.querySelector('#reacao')?.remove();clearTimeout(figT);calaR();const v=REACOES[k][2];
  const m=$('palco').getScreenCTM(),x=new DOMPoint(AND.x,AND.y).matrixTransform(m).x,f=E('img',{id:'reacao',src:v?.anda||`reacao/${k}.webp`,alt:REACOES[k][0]});
  f.className=innerWidth<800&&x>innerWidth/2?'esq':'dir';document.body.append(f);
  // ele abre espaço: vai para o lado contrário e só volta a passear quando a figura some
  const r=200*m.a*p.cab();lugar=p.praPalco(f.className==='esq'?innerWidth-r:r+(innerWidth>500?60:40),0)[0];v?tocaR(v.som,f):bip(...REACOES[k][1]);figT=setTimeout(()=>{lugar=null;f.classList.add('some');setTimeout(()=>f.remove(),300)},v?.dura||5000);
 }
 // tocar na logo às vezes solta uma reação
 $('logo').addEventListener('click',()=>{if(!atual&&Math.random()<.4){const l=Object.keys(REACOES);reage(l[Math.random()*l.length|0])}});
 const bot=(t,f)=>{const b=E('button',{type:'button',textContent:t});b.onclick=()=>f(b);return b},cx=E('dialog',{id:'jogos'}),vai=f=>()=>{cx.close();f()};
 cx.setAttribute('aria-labelledby','jogt');const b3=bot('3D',async()=>{await p.tres.liga(!p.tres.ligado());marca()}),bm=bot('Mini Claude',()=>{liga(!mini);marca()}),bb=bot('Dançar até meia-noite',vai(()=>dispatchEvent(new CustomEvent('baile')))),marca=()=>{bb.hidden=!vesp();const s=p.tres.ligado();b3.setAttribute('aria-pressed',s);b3.textContent=s?'3D: ligado':'3D: desligado';bm.setAttribute('aria-pressed',!!mini);bm.textContent=mini?'Mini Claude: ligado':'Mini Claude: desligado'};
 cx.append(E('div',{className:'topo'},E('h2',{id:'jogt',textContent:'Brincar'}),Object.assign(bot('Pronto',()=>cx.close()),{className:'fecha'})),
  E('div',{className:'lista'},bot('Pega-pega',vai(pega)),bot('Dançar',vai(()=>danca())),bb,bot('Six seven até 1000',vai(()=>danca(true))),bot('Hora de dormir',vai(PQ.dormir)),bot('Conversa da turma',vai(()=>dispatchEvent(new CustomEvent('turma')))),bm,b3),E('h3',{textContent:'Parquinho'}),E('div',{className:'lista reac'},...[['parquinho','Tudo','tubo'],['onda','A onda e a cadeira','onda'],['bola','Bola','bola'],['pula','Pula-pula','pula'],['piscina','Piscina de bolinhas','piscina'],['escorregador','Escorregador','tubo'],['escorregador-100','100 descidas','tubo']].map(([k,n,i])=>{const b=bot(n,vai(PQ[k]));b.prepend(E('img',{src:`parque/${i}.webp`,alt:'',className:'inteira'}));return b})),E('h3',{textContent:'Reações'}),E('div',{className:'lista reac'},...Object.entries(REACOES).map(([k,[n]])=>{const b=bot(n,vai(()=>reage(k)));b.prepend(E('img',{src:`reacao/${k}.webp`,alt:'',loading:'lazy'}));return b})),E('h3',{textContent:'Cantar'}),E('div',{className:'lista'},...Object.entries(MUSICAS).map(([k,m])=>bot(m.n,vai(()=>canta(k))))));
 cx.onclick=e=>{if(e.target===cx)cx.close()};document.body.append(cx);
 $('brincar').hidden=false;$('brincar').onclick=()=>{marca();cx.showModal()};
 addEventListener('keydown',e=>{if(e.key==='Escape'&&atual)para()});
 try{if(localStorage.getItem('mini'))liga(true)}catch{}
 return Object.assign(eu,{para(...a){calaR();return para(...a)},faz(n){if(typeof n==='string'&&n.startsWith('reacao-'))return reage(n.slice(7));({...PQ,pega,dancar:()=>danca(),mil:()=>danca(true),'baile-ja':()=>danca(false,1),baile:()=>dispatchEvent(new CustomEvent('baile')),cantar:()=>canta('brilha'),natal:()=>canta('sinos'),mini:()=>liga(true),'mini-nao':()=>liga(false)})[n]?.()},
  quadro(t,dt){if(lugar!=null&&!eu.correndo){AND.ax=lugar;AND.ay=0;AND.prox=t+800}atual?.quadro?.(t,dt);if(mini)mexeMini(t,dt)}});
}
