// Mundo mágico: o cenário vivo do El Claude, desenhado num canvas. Camadas paradas ficam guardadas em figuras; só o que mexe é refeito.
// Dia, tarde e noite seguem o relógio; o botão troca. Clicar no céu solta fogos.
const PAL={
 dia:{ceu:['#2b98f2','#86d3ff','#eafaff'],m:['#a9cdf0','#86b3e4','#6d9cd4'],neve:'#fff',c:['#9fdc74','#6cc65a','#3da552'],s:['#7fc65f','#4fab4c','#2c8a48'],agua:['#bdf0ff','#3fb8ec'],copa:['#3f9d55','#2f8149','#6cc466'],nuvem:['#fff','#cfe9fb'],muro:['#fff3df','#e2c6a8'],telha:['#f0567a','#c43a62'],luz:'#5b7fa8'},
 tarde:{ceu:['#5a4bb5','#f77f88','#ffdc8c'],m:['#d58bb0','#b06aa6','#8d5398'],neve:'#ffe3d0',c:['#d9b95c','#a5a34a','#6d8a45'],s:['#bd9a4e','#83883f','#50703a'],agua:['#ffe2a0','#f58c86'],copa:['#7d7a3c','#5e6433','#b39a4a'],nuvem:['#ffd9c4','#e79aa6'],muro:['#ffdcb8','#d39a86'],telha:['#d9486e','#a5305a'],luz:'#ffe680'},
 noite:{ceu:['#0a1046','#2a2e88','#7a5cc0'],m:['#4a4fa8','#383e90','#2a3078'],neve:'#c9cdf8',c:['#2c7a76','#1f6064','#14474f'],s:['#236668','#184f55','#0e3840'],agua:['#9fb4ff','#3650b8'],copa:['#1c5a5c','#134549','#2f7d78'],nuvem:['#5e5db4','#454598'],muro:['#a9a6dc','#7b78ba'],telha:['#8a3f8f','#653078'],luz:'#ffe066'}};
const T=Math.PI*2,sen=Math.sin,CORF=['#ff5a7a','#ffd84a','#5ad1ff','#93e07f','#c4a0ff','#ff94c2','#ffffff'],FLOR=['#ff6f91','#ffd23e','#ffffff','#b58cff','#ff8f4a'];
export function abre({cena,botao,parado=()=>false}){
 const cv=document.createElement('canvas');cv.id='mundo';cena.prepend(cv);const c=cv.getContext('2d'),calmo=matchMedia('(prefers-reduced-motion:reduce)');
 let W=0,H=0,D=1,hora='',cam=null,velha=null,troca=0,ligado=false,raf=0,ult=0,mx=0,px=0,fog=[],fagulha=[],fila=0,proxF=0,cad=null;
 const relogio=()=>{const h=new Date().getHours();return h>=6&&h<17?'dia':h>=17&&h<19?'tarde':'noite'},festa=()=>{const d=new Date();return d.getMonth()===11&&d.getDate()===31||d.getMonth()===0&&d.getDate()===1};
 const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
 const M=46; // sobra dos lados, para as camadas deslizarem
 function folha(f){const k=document.createElement('canvas');k.width=(W+M*2)*D;k.height=H*D;const g=k.getContext('2d');g.scale(D,D);g.translate(M,0);f(g);return k}
 const vert=(g,y0,y1,cs)=>{const q=g.createLinearGradient(0,y0,0,y1);cs.forEach((x,i)=>q.addColorStop(i/(cs.length-1),x));return q};
 const morro=(y,a,f,o)=>x=>y*H+sen(x/W*f+o)*a*H+sen(x/W*f*2.3+o*2)*a*H*.35;
 const colina=(g,y,cs)=>{g.beginPath();g.moveTo(-M,H);for(let x=-M;x<=W+M;x+=8)g.lineTo(x,y(x));g.lineTo(W+M,H);g.closePath();g.fillStyle=vert(g,y(W/2)-H*.04,H,cs);g.fill()};
 const bola=(g,x,y,r,cor)=>{g.beginPath();g.arc(x,y,r,0,T);g.fillStyle=cor;g.fill()};
 function arvore(g,x,y,s,p,pinho){
  g.fillStyle='#0002';g.beginPath();g.ellipse(x-s*.12,y,s*.5,s*.09,0,0,T);g.fill();g.fillStyle='#7d4f3c';g.fillRect(x-s*.06,y-s*.45,s*.12,s*.47);
  if(pinho)for(let i=0;i<3;i++){const w=s*(.46-i*.1),t=y-s*(.3+i*.3);for(const[k,d]of[[p.copa[0],0],[p.copa[1],1]]){g.beginPath();g.moveTo(x,t-s*.46);g.lineTo(x-w,t);g.quadraticCurveTo(x,t+s*.09,d?x:x+w,d?t+s*.04:t);g.closePath();g.fillStyle=k;g.fill()}}
  else{bola(g,x,y-s*.75,s*.4,p.copa[1]);bola(g,x-s*.27,y-s*.55,s*.27,p.copa[1]);bola(g,x+s*.28,y-s*.56,s*.28,p.copa[0]);bola(g,x+s*.07,y-s*.8,s*.33,p.copa[0]);bola(g,x+s*.17,y-s*.9,s*.15,p.copa[2])}}
 function castelo(g,x,y,s,p){
  const torre=(dx,w,h,ban)=>{const X=x+dx*s,ww=w*s,hh=h*s;g.fillStyle=p.muro[0];g.fillRect(X-ww/2,y-hh,ww,hh);g.fillStyle=p.muro[1];g.fillRect(X-ww/2,y-hh,ww*.38,hh);
   for(const[k,a,b]of[[p.telha[0],-.68,.68],[p.telha[1],-.68,-.1]]){g.beginPath();g.moveTo(X,y-hh-ww*1.5);g.lineTo(X+ww*a,y-hh);g.lineTo(X+ww*b,y-hh);g.closePath();g.fillStyle=k;g.fill()}
   g.fillStyle=p.luz;g.beginPath();g.roundRect(X-ww*.02,y-hh*.8,ww*.24,ww*.4,ww*.12);g.fill();if(ban){g.fillStyle='#ffd23e';g.beginPath();g.moveTo(X,y-hh-ww*2);g.lineTo(X+ww*.8,y-hh-ww*1.78);g.lineTo(X,y-hh-ww*1.52);g.fill();g.fillRect(X-s*.008,y-hh-ww*2,s*.016,ww*.6)}};
  torre(-.05,.25,1.05,1);torre(-.42,.2,.62);torre(.4,.2,.72);g.fillStyle=p.muro[0];g.fillRect(x-s*.42,y-s*.4,s*.84,s*.45);g.fillStyle=p.muro[1];g.fillRect(x-s*.42,y-s*.4,s*.84,s*.05);for(let i=0;i<7;i++){g.fillStyle=p.muro[0];g.fillRect(x-s*.42+i*s*.127,y-s*.46,s*.07,s*.07)}
  g.fillStyle='#6b3f3a';g.beginPath();g.roundRect(x-s*.09,y-s*.22,s*.18,s*.28,[s*.09,s*.09,0,0]);g.fill();for(const d of[-.27,.22]){g.fillStyle=p.luz;g.beginPath();g.roundRect(x+d*s,y-s*.26,s*.06,s*.11,s*.03);g.fill()}}
 function casa(g,x,y,s,p){g.fillStyle=p.muro[0];g.fillRect(x,y-s*.5,s*.8,s*.52);g.fillStyle=p.muro[1];g.fillRect(x,y-s*.5,s*.26,s*.52);g.fillStyle=p.telha[1];g.fillRect(x+s*.58,y-s*.92,s*.1,s*.26);g.fillStyle=p.telha[0];g.beginPath();g.moveTo(x-s*.1,y-s*.47);g.lineTo(x+s*.13,y-s*.86);g.lineTo(x+s*.67,y-s*.86);g.lineTo(x+s*.9,y-s*.47);g.fill();g.fillStyle='#7d4f3c';g.beginPath();g.roundRect(x+s*.08,y-s*.3,s*.14,s*.32,[s*.07,s*.07,0,0]);g.fill();g.fillStyle=p.luz;g.beginPath();g.roundRect(x+s*.42,y-s*.35,s*.2,s*.18,s*.03);g.fill();g.fillStyle='#fff9';g.fillRect(x+s*.51,y-s*.35,s*.018,s*.18)}
 function monta(h){
  const p=PAL[h],r=rnd(77),u=Math.min(W,H*1.15),y1=morro(.635,.022,5,.6),y2=morro(.74,.03,5.6,2.4),y3=morro(.885,.022,6,.2),o={p,h,moinho:{x:W*.76,s:u*.2}};
  o.astro={x:W*.83,y:H*(h==='tarde'?.4:.15),r:Math.max(30,u*.062)};
  o.ceu=folha(g=>{g.fillStyle=vert(g,0,H*.7,p.ceu);g.fillRect(-M,0,W+M*2,H);
   if(h==='dia'){const R=Math.max(W*.5,H*.5);g.globalAlpha=.42;['#ff7d8e','#ffb35c','#ffe873','#8fe08a','#6fc3ff','#b79bff'].forEach((k,i)=>{g.strokeStyle=k;g.lineWidth=R*.034;g.beginPath();g.arc(W*.36,H*.78,R-i*R*.033,Math.PI,T);g.stroke()});g.globalAlpha=1}});
  o.longe=folha(g=>{[[.36,.36,0],[.4,.3,1],[.47,.24,2]].forEach(([y,l,i])=>{let x=-W*.2-i*W*.11;while(x<W*1.2){const a=H*(y+r()*.09),w=Math.max(W*l,H*.3)*(.8+r()*.4),B=H*.72,m=x+w*.5;
    g.fillStyle=p.m[i];g.beginPath();g.moveTo(x-w*.1,B);g.lineTo(m-w*.05,a+H*.008);g.quadraticCurveTo(m,a-H*.008,m+w*.05,a+H*.008);g.lineTo(x+w*1.1,B);g.fill();
    g.fillStyle='#1c2a6a1c';g.beginPath();g.moveTo(m,a);g.lineTo(m-w*.06,a+(B-a)*.3);g.lineTo(m+w*.02,a+(B-a)*.55);g.lineTo(m-w*.1,B);g.lineTo(x-w*.1,B);g.fill();
    const n=.2,q=(B-a)*n,z=w*.6*n;g.fillStyle=p.neve;g.globalAlpha=.93;g.beginPath();g.moveTo(m,a+H*.001);g.lineTo(m+z,a+q);g.lineTo(m+z*.45,a+q*.76);g.lineTo(m+z*.1,a+q*1.15);g.lineTo(m-z*.35,a+q*.74);g.lineTo(m-z,a+q);g.fill();g.globalAlpha=1;x+=w*.82}})});
  o.meio=folha(g=>{colina(g,y1,[p.c[0],p.s[0]]);castelo(g,W*.3,y1(W*.3)+4,u*.2,p);for(let i=0;i<9;i++){const x=W*(.02+i*.125+r()*.05);if(Math.abs(x-W*.3)>u*.13)arvore(g,x,y1(x)+6+r()*H*.02,u*(.05+r()*.025),p,1)}
   g.fillStyle=vert(g,H*.68,H*.8,p.agua);g.beginPath();g.ellipse(W*.48,H*.735,Math.max(W*.2,90),H*.036,0,0,T);g.fill();g.strokeStyle='#ffffff88';g.lineWidth=2.5;g.lineCap='round';for(let i=0;i<6;i++){const x=W*(.36+r()*.2),y=H*(.71+r()*.035);g.beginPath();g.moveTo(x,y);g.lineTo(x+W*.035,y);g.stroke()}});
  o.moinho.y=y2(o.moinho.x)+8;
  o.perto=folha(g=>{colina(g,y2,[p.c[1],p.s[1]]);
   for(const[x,s,k]of[[.03,.15,0],[.1,.11,1],[.62,.1,1],[.93,.17,0],[1.02,.13,1]])arvore(g,x*W,y2(x*W)+9,u*s,p,k);casa(g,W*.17,y2(W*.2)+10,u*.13,p);
   const m=o.moinho,s=m.s;g.fillStyle='#0002';g.beginPath();g.ellipse(m.x-s*.1,m.y,s*.34,s*.05,0,0,T);g.fill();for(const[k,a,b]of[[p.muro[0],-.2,.2],[p.muro[1],-.2,-.05]]){g.fillStyle=k;g.beginPath();g.moveTo(m.x+a*s,m.y);g.lineTo(m.x+a*s*.62,m.y-s*.72);g.lineTo(m.x+b*s*.62,m.y-s*.72);g.lineTo(m.x+b*s,m.y);g.fill()}
   g.fillStyle=p.telha[0];g.beginPath();g.arc(m.x,m.y-s*.71,s*.15,Math.PI,T);g.fill();g.fillStyle='#7d4f3c';g.beginPath();g.roundRect(m.x-s*.05,m.y-s*.2,s*.12,s*.2,[s*.06,s*.06,0,0]);g.fill();g.fillStyle=p.luz;bola(g,m.x+s*.02,m.y-s*.38,s*.045,p.luz);
   // caminho até a casa
   g.strokeStyle=h==='noite'?'#5a6f9a':'#f1dba6';g.lineCap='round';for(let i=0;i<26;i++){const v=i/25,x=W*.2+sen(v*4.2)*W*.07*(.3+v),y=y2(W*.2)+14+v*H*.16;g.lineWidth=3+v*9;g.beginPath();g.moveTo(x-6-v*10,y);g.lineTo(x+6+v*10,y);g.stroke()}});
  o.frente=folha(g=>{colina(g,y3,[p.c[2],p.s[2]]);g.strokeStyle=p.c[1];g.lineWidth=3;g.lineCap='round';for(let i=0;i<W/13;i++){const x=r()*W,y=y3(x)+10+r()*H*.09;g.beginPath();g.moveTo(x-5,y-8);g.lineTo(x,y);g.lineTo(x+5,y-9);g.stroke()}
   for(const x of[.27,.88]){const X=x*W,y=y3(X)+16,s=u*.045;g.fillStyle='#fff0d8';g.beginPath();g.roundRect(X-s*.22,y-s*.7,s*.44,s*.75,s*.18);g.fill();g.fillStyle='#ef4b5f';g.beginPath();g.ellipse(X,y-s*.62,s*.62,s*.5,0,Math.PI,T);g.fill();for(const[a,b,k]of[[-.3,.78,.1],[.08,.95,.12],[.36,.74,.08]])bola(g,X+a*s,y-b*s,k*s,'#fff')}});
  o.flores=Array.from({length:Math.round(Math.max(11,W/46))},(_,i,)=>{const x=(i+.2+r()*.6)/Math.max(11,W/46)*W;return{x,y:y3(x)+12+r()*H*.07,a:14+r()*15,k:FLOR[r()*5|0],f:r()*T,t:r()<.3}});
  o.estrelas=h==='noite'?Array.from({length:90},()=>({x:r()*W,y:r()*H*.55,r:.7+r()*1.7,f:r()*T})):[];
  o.vaga=Array.from({length:h==='noite'?16:5},()=>({x:r()*W,y:H*(.5+r()*.38),f:r()*99,k:FLOR[r()*5|0]}));
  return o}
 const nuvem=(x,y,s,p)=>{c.fillStyle=p.nuvem[1];const N=[[-.5,.02,.24],[-.18,-.1,.34],[.22,-.05,.3],[.55,.04,.2]];for(const[a,b,k]of N){c.beginPath();c.arc(x+a*s,y+b*s,k*s,0,T);c.fill()}c.beginPath();c.roundRect(x-s*.74,y+s*.02,s*1.49,s*.23,s*.11);c.fill();c.fillStyle=p.nuvem[0];for(const[a,b,k]of N){c.beginPath();c.arc(x+a*s+s*.03,y+b*s-s*.05,k*s*.93,0,T);c.fill()}};
 function balao(x,y,s){const k=['#ff5a6e','#ffd23e','#ff5a6e','#ffd23e','#ff5a6e'];c.strokeStyle='#5a3a35';c.lineWidth=1.6;c.beginPath();c.moveTo(x-s*.28,y+s*.72);c.lineTo(x-s*.12,y+s*1.12);c.moveTo(x+s*.28,y+s*.72);c.lineTo(x+s*.12,y+s*1.12);c.stroke();c.save();c.beginPath();c.moveTo(x-s*.2,y+s*.86);c.bezierCurveTo(x-s*1.05,y+s*.2,x-s*.75,y-s*.85,x,y-s*.85);c.bezierCurveTo(x+s*.75,y-s*.85,x+s*1.05,y+s*.2,x+s*.2,y+s*.86);c.closePath();c.clip();c.fillStyle=k[0];c.fillRect(x-s,y-s,s*2,s*2);[[.62,1],[.36,2],[.13,3]].forEach(([w,i])=>{c.fillStyle=i%2?'#ffd23e':'#ff5a6e';c.beginPath();c.ellipse(x,y,s*w,s*.95,0,0,T);c.fill()});c.fillStyle='#40105022';c.beginPath();c.ellipse(x-s*.85,y+s*.15,s*.55,s*1.2,.1,0,T);c.fill();c.fillStyle='#ffffff66';c.beginPath();c.ellipse(x+s*.36,y-s*.42,s*.1,s*.2,-.5,0,T);c.fill();c.restore();c.fillStyle='#a8683f';c.beginPath();c.roundRect(x-s*.16,y+s*1.1,s*.32,s*.24,s*.05);c.fill();c.fillStyle='#d8935a';c.fillRect(x-s*.18,y+s*1.09,s*.36,s*.06)}
 function solta(x,y,g=1){const k=CORF[Math.random()*CORF.length|0],k2=CORF[Math.random()*CORF.length|0],n=calmo.matches?10:34;for(let i=0;i<n;i++){const a=i/n*T,v=(i%2?150:92)*g*(.9+Math.random()*.2);fagulha.push({x,y,vx:Math.cos(a)*v,vy:sen(a)*v,t:0,d:.9+Math.random()*.5,k:i%2?k:k2})}if(fagulha.length>420)fagulha.splice(0,fagulha.length-420)}
 function foguete(){fog.push({x:W*(.12+Math.random()*.76),y:H*.8,a:H*(.1+Math.random()*.27)})}
 function pinta(o,t){
  const p=o.p,s=t/1000,bl=(k,f)=>c.drawImage(k,-M+px*f,0,W+M*2,H),u=Math.min(W,H*1.15);bl(o.ceu,.12);
  for(const e of o.estrelas){c.globalAlpha=.45+.55*Math.abs(sen(s*.9+e.f));bola(c,e.x+px*.1,e.y,e.r,'#fff')}c.globalAlpha=1;
  const a=o.astro,ax=a.x+px*.15;if(o.h==='noite'){bola(c,ax,a.y,a.r*1.7,'#fff3c414');bola(c,ax,a.y,a.r*1.32,'#fff3c422');bola(c,ax,a.y,a.r,'#fff1bd');for(const[x,y,k]of[[-.35,-.2,.2],[.25,.3,.25],[.3,-.42,.12]])bola(c,ax+x*a.r,a.y+y*a.r,k*a.r,'#ecd593');
   const v=(s%9)/.8;if(v<1&&!calmo.matches){const x=W*(.62-v*.4),y=H*(.06+v*.2),q=c.createLinearGradient(x,y,x+90,y-45);q.addColorStop(0,'#fff');q.addColorStop(1,'#fff0');c.strokeStyle=q;c.lineWidth=3;c.beginPath();c.moveTo(x,y);c.lineTo(x+90,y-45);c.stroke()}}
  else{c.save();c.translate(ax,a.y);c.rotate(s*.08);c.fillStyle=o.h==='dia'?'#fff2a055':'#fff0b84d';for(let i=0;i<12;i++){c.rotate(T/12);c.beginPath();c.moveTo(-a.r*.2,a.r*1.15);c.lineTo(0,a.r*(i%2?2.1:1.75));c.lineTo(a.r*.2,a.r*1.15);c.fill()}c.restore();bola(c,ax,a.y,a.r*1.13,'#fff6c066');bola(c,ax,a.y,a.r,o.h==='dia'?'#ffdf4d':'#fff0ae');bola(c,ax+a.r*.2,a.y-a.r*.2,a.r*.68,o.h==='dia'?'#ffec86':'#fff8d6')}
  const nv=(x,y,k,v,f)=>{const L=W+k*u*2.2;nuvem(((x*L+s*v)%L)-k*u*1.1+px*f,y*H,k*u,p)};
  nv(.1,.13,.1,5,.2);nv(.62,.26,.075,3.6,.2);
  bl(o.longe,.25);nv(.36,.34,.085,7,.35);nv(.88,.43,.06,6,.35);
  if(o.h!=='noite'){c.strokeStyle=o.h==='dia'?'#3a5a8c':'#5a3a6c';c.lineWidth=2.6;c.lineCap='round';for(let i=0;i<4;i++){const L=W+160,x=((s*26+i*30)%L)-80,y=H*.23+i%2*16+i*5+sen(s+i)*6,b=sen(s*7+i)*6;c.beginPath();c.moveTo(x-10,y-b);c.quadraticCurveTo(x-4,y-4,x,y);c.quadraticCurveTo(x+4,y-4,x+10,y-b);c.stroke()}}
  const L=W+u*.4,bx=((s*9+W*.5)%L)-u*.2;balao(bx+px*.4,H*.27+sen(s*.7)*9,u*.062);
  bl(o.meio,.5);bl(o.perto,.75);
  {const m=o.moinho;c.save();c.translate(m.x+px*.75,m.y-m.s*.72);c.rotate(s*.7);for(let i=0;i<4;i++){c.rotate(T/4);c.fillStyle='#7d4f3c';c.fillRect(-m.s*.012,0,m.s*.024,m.s*.5);c.fillStyle=o.h==='noite'?'#cfcdf5':'#fffdf4';c.fillRect(m.s*.012,m.s*.1,m.s*.11,m.s*.38);c.strokeStyle='#7d4f3c55';c.lineWidth=1.3;for(let j=1;j<4;j++){c.beginPath();c.moveTo(m.s*.012,m.s*(.1+j*.095));c.lineTo(m.s*.122,m.s*(.1+j*.095));c.stroke()}}bola(c,0,0,m.s*.035,'#ffd23e');c.restore()}
  bl(o.frente,1);
  for(const f of o.flores){const g=sen(s*1.5+f.f)*4,x=f.x+px,y=f.y,X=x+g,Y=y-f.a;c.strokeStyle=p.s[2];c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x,y-f.a*.6,X,Y);c.stroke();const r=f.a*.21;c.fillStyle=f.k;if(f.t){c.beginPath();c.moveTo(X-r*1.5,Y-r*2);c.lineTo(X-r*.7,Y-r);c.lineTo(X,Y-r*2.3);c.lineTo(X+r*.7,Y-r);c.lineTo(X+r*1.5,Y-r*2);c.quadraticCurveTo(X+r*1.6,Y+r,X,Y+r);c.quadraticCurveTo(X-r*1.6,Y+r,X-r*1.5,Y-r*2);c.fill()}else{for(let i=0;i<5;i++)bola(c,X+Math.cos(i/5*T+.3)*r*1.15,Y+sen(i/5*T+.3)*r*1.15,r*.85,f.k);bola(c,X,Y,r*.75,f.k==='#ffd23e'?'#ff8f4a':'#ffd23e')}}
  for(const v of o.vaga){const x=v.x+sen(s*.31+v.f)*W*.12+px,y=v.y+sen(s*.6+v.f*2)*H*.06;if(o.h==='noite'){const b=.25+.75*Math.max(0,sen(s*1.8+v.f));c.globalAlpha=b*.3;bola(c,x,y,9,'#eaff8a');c.globalAlpha=b;bola(c,x,y,2.8,'#f8ffc4');c.globalAlpha=1}else{const b=Math.abs(sen(s*8+v.f))*.8+.2;c.save();c.translate(x,y);c.rotate(sen(s+v.f)*.4);for(const d of[-1,1]){c.fillStyle=v.k;c.beginPath();c.ellipse(d*7*b,-4,7*b,7.5,d*.5,0,T);c.fill();c.beginPath();c.ellipse(d*5*b,5,5*b,5,0,0,T);c.fill()}c.fillStyle='#3a1220';c.beginPath();c.ellipse(0,0,1.8,7,0,0,T);c.fill();c.restore()}}
 }
 function quadro(t){
  raf=0;if(!ligado)return;if(!calmo.matches)raf=requestAnimationFrame(quadro);if(t-ult<30)return;const dt=Math.min(.05,(t-ult)/1000);ult=t;
  px+=(mx-px)*.08;c.setTransform(D,0,0,D,0,0);pinta(cam,t);
  if(velha){troca+=dt/1.1;if(troca>=1)velha=null;else{c.globalAlpha=1;const z=velha;c.globalAlpha=1-troca;c.drawImage(z,0,0,W,H);c.globalAlpha=1}}
  if(!parado()&&(fila>0||cam.h==='noite'&&festa())&&t>proxF){if(fila>0)fila--;foguete();proxF=t+(fila>0?260:2600+Math.random()*3500)}
  for(const f of fog){f.y-=H*.85*dt;c.strokeStyle='#ffe9a8';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(f.x,f.y);c.lineTo(f.x+sen(t/40)*2,f.y+22);c.stroke();if(f.y<f.a){f.fim=1;solta(f.x,f.y,1.25)}}fog=fog.filter(f=>!f.fim);
  for(const f of fagulha){f.t+=dt;f.vx*=.972;f.vy=f.vy*.972+62*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;c.globalAlpha=Math.max(0,1-f.t/f.d);bola(c,f.x,f.y,3.4*(1-f.t/f.d*.5),f.k)}c.globalAlpha=1;fagulha=fagulha.filter(f=>f.t<f.d);
 }
 const anda=()=>{if(ligado&&!raf){ult=0;raf=requestAnimationFrame(quadro)}};
 function refaz(){W=innerWidth;H=innerHeight;D=Math.min(1.5,devicePixelRatio||1);cv.width=W*D;cv.height=H*D;velha=null;cam=monta(hora||(hora=relogio()));anda()}
 function muda(h){if(h===hora&&cam)return;const k=document.createElement('canvas');k.width=cv.width;k.height=cv.height;k.getContext('2d').drawImage(cv,0,0);hora=h;velha=k;troca=0;cam=monta(h);rotulo();anda()}
 const NOME={dia:'Pôr do sol',tarde:'Noite',noite:'Dia'},SEG={dia:'tarde',tarde:'noite',noite:'dia'},rotulo=()=>{botao.lastElementChild.textContent=NOME[hora]};
 let naMao=false,empresta='';botao.onclick=()=>{naMao=true;muda(SEG[hora]);if(hora==='noite')fila=6};
 setInterval(()=>{if(ligado&&!naMao&&!empresta&&relogio()!==hora)muda(relogio())},60000);
 let rz;addEventListener('resize',()=>{if(ligado&&(innerWidth!==W||innerHeight!==H)){clearTimeout(rz);rz=setTimeout(refaz,150)}});
 addEventListener('pointermove',e=>{if(e.pointerType==='mouse')mx=(.5-e.clientX/innerWidth)*M*1.6},{passive:true});
 addEventListener('pointerdown',e=>{if(!ligado||parado()||e.target.closest?.('button,dialog,a,.fundo,.mao,#logo,#roupa,.texto'))return;solta(e.clientX,e.clientY);anda()});
 return{liga(v){cv.hidden=botao.hidden=!v;if(v===ligado)return;ligado=v;if(v){refaz();rotulo()}else{cancelAnimationFrame(raf);raf=0}},fogos(n=14){fila=Math.min(60,n);proxF=0;anda()},noite(v){/* emprestada para a hora de dormir; depois volta a que estava */if(!ligado)return;if(v){empresta=hora;muda('noite')}else if(empresta){const h=naMao?empresta:relogio();empresta='';muda(h)}},hora:h=>{if(PAL[h]&&ligado){naMao=true;muda(h)}}};
}
