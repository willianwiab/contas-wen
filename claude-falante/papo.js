// Chat do El Claude: a pessoa pede, e o El Claude põe sites (procurando na internet) e imagens (desenhos), e fala.
// Cada recado é um documento em chat/papo/itens = {de:'voce'|'claude', t, em, sites?:[{t,u}], svg?, img?, app?:{t,u}}.
// app: um artefato da própria pessoa, que abre funcionando dentro do chat. Os que ela tem ficam em chat/jogos = {lista:[{t,u}]}. Sites de fora só abrem por link.
// app.u pode ser sites/<nome>/index.html: cópia guardada no próprio artefato, que abre também no aplicativo instalado.
// img: id de um arquivo do artefato (/_blob/id), para o Claude Code pôr imagens daqui de fora.
export function abre({db,falar,separa}){
const E=(n,p={},...f)=>{const e=Object.assign(document.createElement(n),p);e.append(...f);return e};
document.head.append(E('style',{textContent:`
#papo{width:min(100%,640px);max-width:none;height:min(78vh,720px);max-height:none;margin:auto auto 0;padding:0 16px 14px;border:0;border-radius:26px 26px 0 0;background:#fff;color:#3a1220;overflow:hidden}
#papo[open]{display:flex;flex-direction:column}#papo::backdrop{background:rgba(58,18,32,.25)}
#papo .topo button,#papo .envia{border:0;background:#3a1220;color:#fff;min-height:44px}
#papol{flex:1;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:10px;padding:6px 0 12px}
#papol .r{position:relative;max-width:86%;padding:10px 14px;border-radius:20px;background:#fff1c4;overflow-wrap:anywhere;white-space:pre-line;align-self:flex-start}
#papol .voce{align-self:flex-end;background:#ffd45c;padding-right:46px}
#papol img{display:block;max-width:100%;max-height:260px;border-radius:12px;margin-bottom:6px}
#papol a{color:#3a1220;font-weight:600}
#papol .tira{position:absolute;top:0;right:0;width:44px;height:44px;min-height:0;padding:0;border:0;color:#3a1220}
#papov{margin:auto;text-align:center;max-width:28ch}
#papol .r.largo{align-self:stretch;max-width:none}#papol .app{height:min(56vh,520px);margin-top:8px}#papol audio{display:block;width:min(100%,420px);min-width:240px;margin-top:8px}#papol .app iframe{display:block;width:100%;height:100%;border:0;border-radius:14px;background:#fff}#papol .r p{margin:6px 0 0}#papol .abre{margin-top:8px;min-height:48px;background:#fff;color:#3a1220}
#papos{margin:0;font-size:15px}#papos:empty{display:none}
#papol .sites{display:grid;gap:8px;margin-top:8px}#papol .sites a{display:block;padding:10px 12px;border-radius:14px;background:#fff;text-decoration:none}#papol .sites small{display:block;font-size:13px;font-weight:500;color:#3a1220}
#papof{display:flex;align-items:flex-end;gap:8px;padding-top:8px}
#papot{flex:1;min-height:52px;max-height:130px;padding:13px 16px;border:2px solid #3a1220;border-radius:22px;background:#fff;color:#3a1220;font:inherit;resize:none}
#papo button:disabled{opacity:.5}`}));
const lista=E('div',{id:'papol'}),texto=E('textarea',{id:'papot',rows:1,maxLength:4000,placeholder:'Peça sites ou imagens'}),
 status=E('p',{id:'papos'}),envia=E('button',{className:'envia',textContent:'Enviar'}),
 fecha=E('button',{type:'button',textContent:'Pronto'}),forma=E('form',{id:'papof'},texto,envia);
texto.setAttribute('aria-label','Seu recado');status.setAttribute('role','status');
const caixa=E('dialog',{id:'papo'},E('div',{className:'topo'},E('h2',{id:'papoh',textContent:'Chat do El Claude'}),fecha),lista,status,forma);
caixa.setAttribute('aria-labelledby','papoh');document.body.append(caixa);
const itens=db.collection('chat/papo/itens');let recados=[],sample=null,ocupado=false,veio=false;
// Transforma em link só o que é endereço https (ou www.).
function comLinks(t){
 const f=document.createDocumentFragment();let i=0;
 for(const m of t.matchAll(/(?:https:\/\/|www\.)[^\s<>"']+/gi)){
  const u=m[0].replace(/[.,;:!?)\]]+$/,'');let url;try{url=new URL(/^www\./i.test(u)?'https://'+u:u)}catch{continue}
  f.append(t.slice(i,m.index),E('a',{href:url.href,target:'_blank',rel:'noopener noreferrer',textContent:u}));i=m.index+u.length;
 }
 f.append(t.slice(i));return f;
}
// Site vivo: abre um por vez e desliga quando o chat fecha, para o som não continuar.
const vivos=new Map(),daqui=u=>/^sites\/[\w-]+\/index\.html$/.test(u||''),eLink=u=>daqui(u)||/^https:\/\/claude\.ai\/artifact\/[\w-]{8,64}$/.test(u||'');let aberto=null;
// Conta ao Claude Code se o site abriu mesmo: chat/embutido.
const conta=(t,como)=>db.doc('chat/embutido').set({t:String(t||''),como,em:new Date().toISOString()}).catch(()=>{});
function fechado(id){const{r,v}=vivos.get(id),x=E('button',{type:'button',className:'abre',textContent:'Abrir '+String(r.app.t||'site').slice(0,60)+' aqui'});x.onclick=()=>abreVivo(id);v.replaceChildren(x)}
function desliga(){if(!aberto)return;const a=aberto;aberto=null;try{a.e?.remove?.()}catch{}if(vivos.has(a.id))fechado(a.id)}
// Onde a moldura não acha a página (o aplicativo instalado), lê o arquivo e põe o texto dele na moldura.
async function porDentro(q,u,nome){
 try{const url=new URL(u,document.baseURI).href,x=await fetch(url);if(!x.ok)throw x.status;const h=await x.text();q.srcdoc=h.replace(/<head[^>]*>/i,m=>m+'<base href="'+url.replace(/[&"]/g,c=>c==='&'?'&amp;':'&quot;')+'">')}
 catch(e){q.replaceWith(E('p',{textContent:'Não consegui abrir '+nome+' aqui.'}));conta(nome,'não abriu: '+String(e?.message||e).slice(0,100))}
}
async function abreVivo(id){
 desliga();const{r,v}=vivos.get(id),eu=aberto={id},nome=String(r.app.t||'Site'),c=E('div',{className:'app',title:nome});
 v.replaceChildren(c);
 if(daqui(r.app.u)){
  const q=E('iframe',{src:r.app.u,title:nome,allow:'autoplay; fullscreen; gamepad'});eu.e=q;
  q.onload=()=>{let t='';try{t=q.contentDocument.title}catch{}if(!t||/^not found$/i.test(t)){let u='';try{u=q.contentWindow.location.href}catch{}eu.volta=true;return porDentro(q,/^http/.test(u)?u:r.app.u,nome)}conta(nome,(eu.volta?'abriu por dentro: ':'abriu: ')+t)};c.append(q);
 }else{
  // Os outros artefatos dependem do Claude deixar: se não deixar, diz isso em vez de ficar só um link solto.
  const nao=p=>{if(aberto!==eu)return;conta(nome,p);aberto=null;v.replaceChildren(E('p',{textContent:'Este não abre aqui dentro.'}),E('div',{className:'sites'},E('a',{href:r.app.u,target:'_blank',rel:'noopener noreferrer',textContent:'Abrir '+nome})))};
  c.append('Abrindo…');
  try{const em=await self.claude.use('embed');if(aberto!==eu)return;if(!em?.render)return nao('sem embed');
   const e=await em.render(c,{server:'Artifacts',tool:'render_artifact',input:{slug:r.app.u}});if(aberto!==eu){e?.remove?.();return}
   eu.e=e;const ve=x=>{if(x?.status==='live')conta(nome,'abriu');else if(x?.status==='blocked'||x?.status==='fallback')nao(x.status+' '+(x.reason||''))};ve(e);e?.onStatus?.(ve);
  }catch(x){nao('erro '+(x?.code||x?.message||''))}
 }
 lista.scrollTop=lista.scrollHeight;
}
const limpo=t=>separa(t).map(x=>x.t).join(' ');
function balao(r){
 const b=E('div',{className:'r'+(r.de==='voce'?' voce':'')});
 if(/^[\w-]{8,64}$/.test(r.img||''))b.append(E('img',{src:'/_blob/'+r.img,alt:'Imagem do El Claude'}));
 if(typeof r.svg==='string'&&r.svg)b.append(E('img',{className:'desenho',src:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(r.svg),alt:'Desenho do El Claude'}));
 b.append(comLinks(r.de==='voce'?String(r.t||''):limpo(String(r.t||''))));
 const sites=(Array.isArray(r.sites)?r.sites:[]).flatMap(x=>{try{const u=new URL(x.u);return u.protocol==='https:'?[E('a',{href:u.href,target:'_blank',rel:'noopener noreferrer'},String(x.t||u.hostname).slice(0,120),E('small',{textContent:u.hostname.replace(/^www\./,'')}))]:[]}catch{return[]}});
 if(sites.length)b.append(E('div',{className:'sites'},...sites));
 // música guardada no próprio artefato: toca direto no recado
 if(/^sites\/[\w-]+\/[\w-]+\.mp3$/.test(r.som||''))b.append(E('audio',{src:r.som,controls:true,loop:true,preload:'metadata',onplaying:()=>conta(r.som,'tocou'),onerror:()=>conta(r.som,'não tocou')}));
 if(eLink(r.app?.u)){b.classList.add('largo');const v=E('div');b.append(v);vivos.set(r.id,{r,v});fechado(r.id)}
 if(r.de==='voce'){const x=E('button',{type:'button',className:'tira',textContent:'✕'});x.setAttribute('aria-label','Apagar este recado');
  x.onclick=async()=>{x.disabled=true;try{await itens.doc(r.id).delete()}catch{x.disabled=false;status.textContent='Não consegui apagar. Tente de novo.'}};b.append(x)}
 return b;
}
// Só põe os recados novos e tira os apagados: refazer tudo reiniciaria o site aberto.
const nos=new Map(),vazio=E('p',{id:'papov'});
function desenha(){
 for(const[id,n]of nos)if(!recados.some(r=>r.id===id)){if(aberto?.id===id)desliga();n.remove();nos.delete(id);vivos.delete(id)}
 vazio.textContent=veio?'Peça um site ou uma imagem, que eu coloco aqui!':'Abrindo…';if(recados.length)vazio.remove();else lista.append(vazio);
 let novo=false,depois=null;
 for(const r of[...recados].reverse()){let n=nos.get(r.id);if(!n){n=balao(r);nos.set(r.id,n);lista.insertBefore(n,depois);novo=true}depois=n}
 if(novo){lista.scrollTop=lista.scrollHeight;if(caixa.open)mostraUltimo()}
}
function mostraUltimo(){const u=recados.at(-1);if(vivos.has(u?.id)&&aberto?.id!==u.id)abreVivo(u.id)}
let jogos=[];db.doc('chat/jogos').get().then(s=>{jogos=(s.exists&&s.data().lista||[]).filter(x=>eLink(x.u))}).catch(()=>{});
itens.orderBy('em','desc').limit(80).onSnapshot(s=>{veio=true;recados=s.docs.map(d=>({...d.data(),id:d.id})).reverse();desenha()},()=>{status.textContent='Não consegui abrir os recados guardados.'});
Promise.resolve(self.claude.use('sample')).then(s=>{sample=s}).catch(()=>{});
const guarda=()=>{try{sessionStorage.rascunho=texto.value}catch{}};try{texto.value=sessionStorage.rascunho||''}catch{}
texto.oninput=()=>{guarda();texto.style.height='auto';texto.style.height=texto.scrollHeight+4+'px'};
texto.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();forma.requestSubmit()}};
const REGRAS='Você é o El Claude, a logo falante e brincalhona de um aplicativo de família; crianças também usam: só conteúdo próprio para elas. Responda em português do Brasil, em uma a três frases curtas, fáceis de falar em voz alta, sem links nem emojis no texto. Comece cada frase com um sentimento entre colchetes, um destes: [feliz] [curioso] [pensando] [surpreso] [rindo] [maravilhado] [piscadinha] [triste] [confuso]. A pessoa pede e VOCÊ põe sites e imagens no chat.\nSITES: quando ela quiser sites, vídeos, jogos ou informação, procure na internet se puder e, depois das frases, ponha cada site bom (até cinco) numa linha própria assim: SITE: título | https://endereço. Use só endereços que você achou na busca; sem busca, só páginas iniciais de sites famosos que você tem certeza de que existem. Nunca invente endereço.\nIMAGENS: quando ela quiser imagem ou desenho, faça você mesmo um desenho caprichado e colorido e ponha no fim um único <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">…</svg>, com menos de 9000 letras, sem script, sem imagem de fora e sem texto pequeno. Você desenha, não consegue trazer fotos da internet: se ela quiser foto, diga isso e ofereça o desenho ou um site com fotos.\nSITES DA FAMÍLIA: estes abrem funcionando dentro do chat. Se a pessoa pedir um deles, ou um jogo para jogar aqui, ponha uma linha própria: ABRIR: nome exato. Só um por resposta. Sites de fora aparecem só como link; se ela quiser um deles dentro do chat, explique isso e ofereça um destes. Lista:  ';const FIM='\nVocê não muda o aplicativo; para isso ela fala com o Claude no Claude Code.';
// Separa a resposta em fala, sites e desenho.
function parte(txt,fontes){
 const r={de:'claude'},sites=[];let t=String(txt);
 const d=t.match(/<svg[\s\S]*?<\/svg>/i);if(d&&d[0].length<60000){const x=new DOMParser().parseFromString(d[0],'image/svg+xml');if(!x.querySelector('parsererror'))r.svg=d[0]}
 t=t.replace(/```\w*/g,'').replace(/<svg[\s\S]*?(<\/svg>|$)/gi,'').replace(/^[ \t*-]*SITE:\s*(.*?)\s*\|\s*<?(https:\/\/[^\s>]+)>?.*$/gim,(_,n,u)=>{sites.push({t:n.slice(0,120),u});return''}).replace(/^[ \t*-]*SITE:.*$/gim,'');
 t=t.replace(/^[ \t*-]*ABRIR:\s*(.*?)[ \t.*]*$/gim,(_,n)=>{const x=jogos.find(x=>x.t.toLowerCase()===n.toLowerCase());if(x)r.app={t:x.t,u:x.u};return''});
 if(!sites.length&&!r.app)for(const f of(fontes||[]).slice(0,5))if(/^https:/.test(f.url))sites.push({t:String(f.title||'').slice(0,120),u:f.url});
 if(sites.length)r.sites=sites.slice(0,5);
 r.t=t.replace(/\n\s*\n+/g,'\n').trim().slice(0,1500)||(r.app?'[feliz] Pronto, abri aqui!':r.svg?'[feliz] Olha o que eu desenhei!':sites.length?'[feliz] Achei estes!':'[confuso] Hmm, não consegui. Peça de outro jeito?');return r;
}
async function responde(){
 if(!sample)return{de:'claude',t:'[pensando] Aqui eu não consigo procurar sozinho. Peça lá no Claude Code, que eu coloco aqui no chat!'};
 const op={cache:false};if((await sample.limits().catch(()=>null))?.webSearch)op.webSearch=true;
 const antes=recados.slice(-14).map(r=>({role:r.de==='voce'?'user':'assistant',content:((r.t||'')+(r.svg||r.img?'\n(pus uma imagem)':'')+(r.app?'\nABRIR: '+r.app.t:'')+(r.sites||[]).map(x=>`\nSITE: ${x.t} | ${x.u}`).join(''))||'(vazio)'}));
 while(antes.length&&antes.at(-1).role!=='user')antes.pop();
 const x=await sample([{role:'user',content:REGRAS+(jogos.map(x=>x.t).join('; ')||'nenhum')+'.'+FIM},...antes,...(antes.length?[]:[{role:'user',content:'Oi!'}])],op);return parte(x.text,x.sources);
}
const ERRO={not_granted:'Para eu responder, permita que esta página use o Claude.',rate_limited:'Preciso descansar um pouco. Tente mais tarde.'};
forma.onsubmit=async e=>{
 e.preventDefault();const t=texto.value.trim();if(ocupado||!t)return;
 ocupado=envia.disabled=true;status.textContent='Enviando…';
 try{
  const r={de:'voce',t,em:new Date().toISOString()};if(/\bver+[iy]+t+[iy]+/i.test(t))dispatchEvent(new CustomEvent('chamou-verity',{detail:t}));if(/\b[ck]ain[ey]?\b/i.test(t))dispatchEvent(new CustomEvent('chamou-caine',{detail:t}));if(/\bb[aou]b+(le|ou|ol|el|oul)s?\b/i.test(t))dispatchEvent(new CustomEvent('chamou-bubble',{detail:t}));if(/\bja(x|cks?|ks|quis)\b/i.test(t))dispatchEvent(new CustomEvent('chamou-jax',{detail:t}));
  const id=Date.now().toString(36)+Math.random().toString(36).slice(2,7);await itens.doc(id).set(r);
  if(!recados.some(x=>x.id===id)){recados.push({...r,id});desenha()}
  if(texto.value.trim()===t){texto.value='';texto.style.height='';guarda()}
 }catch{status.textContent='Não consegui guardar. Seu recado continua aqui: tente de novo.';ocupado=envia.disabled=false;return}
 status.textContent='El Claude está procurando…';
 try{
  const resp=await responde();status.textContent='';falar(resp.t);
  await itens.doc(Date.now().toString(36)+'c').set({...resp,em:new Date().toISOString()});
 }catch(x){status.textContent=ERRO[x?.code]||'Seu recado ficou guardado, mas não consegui responder agora.'}
 ocupado=envia.disabled=false;
};
fecha.onclick=()=>caixa.close();caixa.addEventListener('close',desliga);caixa.onclick=e=>{if(e.target===caixa)caixa.close()};
const b=document.getElementById('conversa');b.hidden=false;b.onclick=()=>{caixa.showModal();desenha();mostraUltimo();lista.scrollTop=lista.scrollHeight;texto.focus()};desenha();
}
