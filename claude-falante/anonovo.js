// Contagem para o ano-novo: aparece no dia 31 de dezembro, cresce no último minuto e solta fogos à meia-noite (hora do aparelho).
const CSS=`#conta{position:fixed;right:8px;bottom:5px;z-index:3;padding:2px 12px;border:3px solid #2b0f1a;border-radius:99px;background:#ffd45c;color:#2b0f1a;font-size:14px;line-height:1.35;font-weight:600;font-variant-numeric:tabular-nums;pointer-events:none}
#conta.perto{font-size:16px;line-height:1.2;background:#ff4f6d;color:#fff}#dez{position:fixed;left:50%;top:32%;translate:-50% -50%;z-index:8;width:min(94vw,900px);text-align:center;line-height:1.02;font-size:clamp(150px,42vw,330px);font-weight:700;color:#ffd45c;-webkit-text-stroke:18px #2b0f1a;paint-order:stroke fill;pointer-events:none;animation:dez .5s cubic-bezier(.2,1.7,.4,1)}#dez.viva{font-size:clamp(62px,17vw,136px);-webkit-text-stroke:14px #2b0f1a}@keyframes dez{from{scale:.2}}@media(prefers-reduced-motion:reduce){#dez{animation:none}}`;
export function abre({fogos,fala,festa,bip,erro}){
 const c=document.createElement('p');c.id='conta';c.hidden=true;c.style.margin=0;document.head.append(Object.assign(document.createElement('style'),{textContent:CSS}));document.body.append(c);
 let dez=null,ult=null,virou=0,salva=-1;const grande=(t,cl='')=>{dez?.remove();dez=null;if(!t)return;dez=document.createElement('div');dez.id='dez';dez.className=cl;dez.textContent=t;document.body.append(dez)};
 const passo=()=>{try{
  const d=new Date,ano=d.getFullYear(),vesp=d.getMonth()===11&&d.getDate()===31,dia1=d.getMonth()===0&&d.getDate()===1;c.hidden=!vesp&&!dia1;
  if(vesp){const f=Math.ceil((new Date(ano+1,0,1)-d)/1000);if(f===ult)return;ult=f;const z=n=>String(n).padStart(2,'0');
   c.className=f<=60?'perto':'';c.textContent=f<=60?`${f} s para ${ano+1}!`:`Faltam ${f/3600|0}:${z((f%3600)/60|0)}:${z(f%60)} para ${ano+1}`;
   if(f<=10){grande(String(f));bip(f<4?880:587)}}
  else if(dia1){if(ult!==null&&ult>0){ult=0;virou=Date.now();grande(`Feliz ${ano}!`,'viva');c.className='';c.textContent=`Feliz ${ano}!`;fogos(24);
    fala(`[maravilhado] Feliz ano novo! Feliz dois mil e ${ano%100===27?'vinte e sete':ano%100}! [apaixonado] Que o seu ano seja cheio de alegria e de aventuras! [cantando] Agora, todo mundo dançando!`);setTimeout(festa,4000)}
   else if(!c.textContent)c.textContent=`Feliz ${ano}!`;
   if(virou){const q=Date.now()-virou;if(q>7000)grande();if(q<75000){if((q/2600|0)!==salva){salva=q/2600|0;fogos(16)}}else virou=0}}
 }catch(e){erro(e)}};
 passo();setInterval(passo,200);
}
