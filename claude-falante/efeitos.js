// Acabamento do El Claude: contorno, brilho, sombra no chão e os desenhos que saem de cada sentimento.
// O index.html chama quadro(t) a cada quadro.
const NS='http://www.w3.org/2000/svg',T='#2b0f1a';
const F={ // cada desenho cabe em 40x40
 coracao:c=>`<path fill="${c}" d="M20 35C4 24 4 8 13 7c4 0 6 3 7 6 1-3 3-6 7-6 9 1 9 17-7 28Z"/>`,
 estrela:c=>`<path fill="${c}" d="m20 4 4.700 10.500 11.300 1.200-8.500 7.600 2.500 11.200L20 28.700 10 34.500l2.500-11.200L4 15.700l11.300-1.200Z"/>`,
 brilho:c=>`<path fill="${c}" d="M20 3q2 15 17 17-15 2-17 17Q18 22 3 20 18 18 20 3Z"/>`,
 gota:c=>`<path fill="${c}" d="M20 4q12 15 12 22a12 11 0 0 1-24 0Q8 19 20 4Z"/>`,
 nota:c=>`<path fill="${c}" d="M15 6l19-3v23a6 5 0 1 1-5-5V12l-9 1.500V30a6 5 0 1 1-5-5Z"/>`,
 raio:c=>`<path fill="${c}" d="M24 3 7 23h10l-3 15 19-22H22Z"/>`,
 bolha:c=>`<circle cx="20" cy="20" r="14" fill="${c}"/><path d="M13 17q2-6 8-6" fill="none" stroke="#fff"/>`,
 letra:(c,s)=>`<text x="20" y="32" text-anchor="middle" font-family="Fredoka,'Trebuchet MS',sans-serif" font-weight="700" font-size="${s.length>1?25:36}" fill="${c}" paint-order="stroke" stroke-width="7">${s}</text>`
};
const SAI={feliz:['estrela','#ffd84a'],curioso:['letra','#74c4ff','?'],pensando:['bolha','#ffffff'],surpreso:['letra','#ff7a6b','!'],rindo:['letra','#ffd84a','HA'],bravo:['raio','#ff5a4a'],sono:['letra','#c4a0ff','Z'],apaixonado:['coracao','#ff6fa8'],maravilhado:['brilho','#ffe27a'],triste:['gota','#74c4ff'],medo:['gota','#bfe6ff'],vergonha:['coracao','#ffb3cf'],piscadinha:['brilho','#ffffff'],careta:['estrela','#ff94c2'],tonto:['estrela','#c4a0ff'],descolado:['brilho','#7de3d4'],cantando:['nota','#93e07f'],enjoado:['bolha','#a8d65c'],confuso:['letra','#ffa64a','?']};
export function abre({$,forma,humor,falando,solta,quieto}){
 const calmo=matchMedia('(prefers-reduced-motion:reduce)'),st=document.createElement('style');
 st.textContent=`body.tres :is(#contorno,#brilhos){opacity:0}#contorno,#brilhos{pointer-events:none}
#chao{position:fixed;left:0;top:0;z-index:0;width:200px;height:34px;margin:-17px 0 0 -100px;border-radius:50%;background:radial-gradient(closest-side,#1a103070,#1a103000);pointer-events:none}
.sai{position:fixed;left:0;top:0;z-index:3;width:40px;height:40px;margin:-20px;pointer-events:none;overflow:visible;stroke:${T};stroke-width:3;stroke-linejoin:round;stroke-linecap:round;fill:none}
.fundo.letreiro{transform-origin:50% 0;animation:balanca 3.4s ease-in-out infinite alternate}@keyframes balanca{from{rotate:-1.6deg}to{rotate:1.6deg}}@media(prefers-reduced-motion:reduce){.fundo.letreiro{animation:none}}`;document.head.append(st);
 const g=(id,h)=>{const e=document.createElementNS(NS,'g');e.id=id;e.innerHTML=h;return e};
 $('petalas').before(g('contorno',`<g stroke="${T}" stroke-width="13" stroke-linejoin="round"><use href="#petalas"/><use href="#miolo"/></g>`));
 $('miolo').after(g('brilhos',`<g stroke="#fff" stroke-opacity=".34" stroke-linecap="round">${forma.map(()=>'<path/>').join('')}</g><ellipse cx="-44" cy="-52" rx="20" ry="11" transform="rotate(-40 -44 -52)" fill="#fff" opacity=".3"/>`));
 const luz=[...$('brilhos').querySelectorAll('path')],chao=document.createElement('div');chao.id='chao';document.body.append(chao);
 let antes='',prox=0,resta=0;
 function solta1(x,y,r){
  const s=SAI[humor()];if(!s||document.querySelectorAll('.sai').length>11)return;const e=document.createElementNS(NS,'svg');e.setAttribute('viewBox','0 0 40 40');e.setAttribute('class','sai');e.setAttribute('aria-hidden','true');e.innerHTML=F[s[0]](s[1],s[2]);document.body.append(e);
  const a=(Math.random()*1.5-.75)*Math.PI,cai=s[0]==='gota',X=x+Math.sin(a)*r*.95,Y=y-Math.cos(a)*r*.8,dx=Math.sin(a)*70+(Math.random()-.5)*40,dy=cai?r*.9:-80-Math.random()*60,k=.7+Math.random()*.6,v=(Math.random()-.5)*50;
  const p=(f,z,o)=>({transform:`translate(${X+dx*f}px,${Y+dy*(cai?f*f:f)}px) rotate(${v*f}deg) scale(${z})`,opacity:o});
  e.animate([p(0,.1,1),{...p(.25,k*1.15,1),offset:.2},{...p(.7,k,1),offset:.7},p(1,k*.6,0)],{duration:1500+Math.random()*600,easing:'ease-out'}).onfinish=()=>e.remove();
 }
 return{quadro(t){
  const m=$('logo').getScreenCTM();if(!m)return;const r=175*Math.hypot(m.c,m.d);
  if(!document.body.classList.contains('tres'))forma.forEach(([a,R,w],i)=>{const l=luz[i];l.setAttribute('d',`M${-w*.36} ${-R+w}V${-Math.min(R-w,104)}`);l.setAttribute('stroke-width',w*.32);l.setAttribute('transform',`rotate(${a})`)});
  // quanto mais alto ele está, menor e mais clara a sombra
  const base=innerHeight*.95,alto=Math.max(0,Math.min(1,(base-m.f-r)/innerHeight)),z=r/100*(1.15-alto*.5);
  chao.style.display=solta()?'':'none';chao.style.transform=`translate(${m.e}px,${Math.max(base,m.f+r)}px) scale(${z})`;chao.style.opacity=1-alto*.55;
  if(calmo.matches||quieto()||document.hidden)return;
  const h=humor();if(h!==antes){antes=h;resta=4;prox=t}
  if(t>prox&&(resta>0||falando())){resta--;prox=t+(resta>0?130:620);solta1(m.e,m.f,r)}
 }};
}
