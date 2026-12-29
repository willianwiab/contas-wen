// Chat do El Claude: a pessoa pede, e o El Claude põe sites (procurando na internet) e imagens (desenhos), e fala.
// Cada recado é um documento em chat/papo/itens = {de:'voce'|'claude', t, em, sites?:[{t,u}], svg?, img?}.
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
#papol a{color:#8a2410;font-weight:600}
#papol .tira{position:absolute;top:0;right:0;width:44px;height:44px;min-height:0;padding:0;border:0;color:#3a1220}
#papov{margin:auto;text-align:center;max-width:28ch}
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
const limpo=t=>separa(t).map(x=>x.t).join(' ');
function balao(r){
 const b=E('div',{className:'r'+(r.de==='voce'?' voce':'')});
 if(/^[\w-]{8,64}$/.test(r.img||''))b.append(E('img',{src:'/_blob/'+r.img,alt:'Imagem do El Claude'}));
 if(typeof r.svg==='string'&&r.svg)b.append(E('img',{className:'desenho',src:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(r.svg),alt:'Desenho do El Claude'}));
 b.append(comLinks(r.de==='voce'?String(r.t||''):limpo(String(r.t||''))));
 const sites=(Array.isArray(r.sites)?r.sites:[]).flatMap(x=>{try{const u=new URL(x.u);return u.protocol==='https:'?[E('a',{href:u.href,target:'_blank',rel:'noopener noreferrer'},String(x.t||u.hostname).slice(0,120),E('small',{textContent:u.hostname.replace(/^www\./,'')}))]:[]}catch{return[]}});
 if(sites.length)b.append(E('div',{className:'sites'},...sites));
 if(r.de==='voce'){const x=E('button',{type:'button',className:'tira',textContent:'✕'});x.setAttribute('aria-label','Apagar este recado');
  x.onclick=async()=>{x.disabled=true;try{await itens.doc(r.id).delete()}catch{x.disabled=false;status.textContent='Não consegui apagar. Tente de novo.'}};b.append(x)}
 return b;
}
function desenha(){
 lista.replaceChildren(...(recados.length?recados.map(balao):[E('p',{id:'papov',textContent:veio?'Peça um site ou uma imagem, que eu coloco aqui!':'Abrindo…'})]));
 lista.scrollTop=lista.scrollHeight;
}
itens.orderBy('em','desc').limit(80).onSnapshot(s=>{veio=true;recados=s.docs.map(d=>({...d.data(),id:d.id})).reverse();desenha()},()=>{status.textContent='Não consegui abrir os recados guardados.'});
Promise.resolve(self.claude.use('sample')).then(s=>{sample=s}).catch(()=>{});
const guarda=()=>{try{sessionStorage.rascunho=texto.value}catch{}};try{texto.value=sessionStorage.rascunho||''}catch{}
texto.oninput=()=>{guarda();texto.style.height='auto';texto.style.height=texto.scrollHeight+4+'px'};
texto.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();forma.requestSubmit()}};
const REGRAS='Você é o El Claude, a logo falante e brincalhona de um aplicativo de família; crianças também usam: só conteúdo próprio para elas. Responda em português do Brasil, em uma a três frases curtas, fáceis de falar em voz alta, sem links nem emojis no texto. Comece cada frase com um sentimento entre colchetes, um destes: [feliz] [curioso] [pensando] [surpreso] [rindo] [maravilhado] [piscadinha] [triste] [confuso]. A pessoa pede e VOCÊ põe sites e imagens no chat.\nSITES: quando ela quiser sites, vídeos, jogos ou informação, procure na internet se puder e, depois das frases, ponha cada site bom (até cinco) numa linha própria assim: SITE: título | https://endereço. Use só endereços que você achou na busca; sem busca, só páginas iniciais de sites famosos que você tem certeza de que existem. Nunca invente endereço.\nIMAGENS: quando ela quiser imagem ou desenho, faça você mesmo um desenho caprichado e colorido e ponha no fim um único <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">…</svg>, com menos de 9000 letras, sem script, sem imagem de fora e sem texto pequeno. Você desenha, não consegue trazer fotos da internet: se ela quiser foto, diga isso e ofereça o desenho ou um site com fotos.\nVocê não muda o aplicativo; para isso ela fala com o Claude no Claude Code.';
// Separa a resposta em fala, sites e desenho.
function parte(txt,fontes){
 const r={de:'claude'},sites=[];let t=String(txt);
 const d=t.match(/<svg[\s\S]*?<\/svg>/i);if(d&&d[0].length<60000){const x=new DOMParser().parseFromString(d[0],'image/svg+xml');if(!x.querySelector('parsererror'))r.svg=d[0]}
 t=t.replace(/```\w*/g,'').replace(/<svg[\s\S]*?(<\/svg>|$)/gi,'').replace(/^[ \t*-]*SITE:\s*(.*?)\s*\|\s*<?(https:\/\/[^\s>]+)>?.*$/gim,(_,n,u)=>{sites.push({t:n.slice(0,120),u});return''}).replace(/^[ \t*-]*SITE:.*$/gim,'');
 if(!sites.length)for(const f of(fontes||[]).slice(0,5))if(/^https:/.test(f.url))sites.push({t:String(f.title||'').slice(0,120),u:f.url});
 if(sites.length)r.sites=sites.slice(0,5);
 r.t=t.replace(/\n\s*\n+/g,'\n').trim().slice(0,1500)||(r.svg?'[feliz] Olha o que eu desenhei!':sites.length?'[feliz] Achei estes!':'[confuso] Hmm, não consegui. Peça de outro jeito?');return r;
}
async function responde(){
 if(!sample)return{de:'claude',t:'[pensando] Aqui eu não consigo procurar sozinho. Peça lá no Claude Code, que eu coloco aqui no chat!'};
 const op={cache:false};if((await sample.limits().catch(()=>null))?.webSearch)op.webSearch=true;
 const antes=recados.slice(-14).map(r=>({role:r.de==='voce'?'user':'assistant',content:((r.t||'')+(r.svg||r.img?'\n(pus uma imagem)':'')+(r.sites||[]).map(x=>`\nSITE: ${x.t} | ${x.u}`).join(''))||'(vazio)'}));
 while(antes.length&&antes.at(-1).role!=='user')antes.pop();
 const x=await sample([{role:'user',content:REGRAS},...antes,...(antes.length?[]:[{role:'user',content:'Oi!'}])],op);return parte(x.text,x.sources);
}
const ERRO={not_granted:'Para eu responder, permita que esta página use o Claude.',rate_limited:'Preciso descansar um pouco. Tente mais tarde.'};
forma.onsubmit=async e=>{
 e.preventDefault();const t=texto.value.trim();if(ocupado||!t)return;
 ocupado=envia.disabled=true;status.textContent='Enviando…';
 try{
  const r={de:'voce',t,em:new Date().toISOString()};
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
fecha.onclick=()=>caixa.close();caixa.onclick=e=>{if(e.target===caixa)caixa.close()};
const b=document.getElementById('conversa');b.hidden=false;b.onclick=()=>{caixa.showModal();desenha();texto.focus()};desenha();
}
