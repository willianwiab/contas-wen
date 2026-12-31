// Verity: bola amarela amiga do El Claude, com inteligência própria (sample) e chat próprio.
// É uma versão de fã, boazinha, do personagem da série de Minecraft do ThatMob. O desenho é nosso.
// Recados em chat/verity/itens = {de:'voce'|'verity'|'claude', t, em, sites?:[{t,u}]}. chat/verity-ia = {tem,em}: se este aparelho deixa pensar sozinho.
export function abre({db,fala}){
const E=(n,p={},...f)=>{const e=Object.assign(document.createElement(n),p);e.append(...f);return e};
document.head.append(E('style',{textContent:`
#vbola{display:block;min-height:0;box-shadow:none;position:fixed;right:clamp(10px,3vw,34px);top:24%;z-index:4;width:clamp(84px,13vw,118px);padding:0;border:0;background:none;color:#2b0f1a;font:inherit;cursor:pointer;animation:vboia 3.4s ease-in-out infinite;touch-action:manipulation}
#vbola .cara{display:block;position:static;width:100%;aspect-ratio:1;padding:0;border:4px solid #2b0f1a;border-radius:50%;background:#f5d30a;overflow:hidden;box-shadow:0 7px 0 #2b0f1a33}#vbola img{display:block;width:100%;height:100%}#vbola img[hidden]{display:none}#vbola .nome{display:block;width:max-content;margin:4px auto 0;padding:1px 12px;border:2.5px solid #2b0f1a;border-radius:99px;background:#fff;font-size:15px;font-weight:600}
#vbola:focus-visible{outline:4px solid #2b0f1a;outline-offset:4px;border-radius:24px}
#vdiz{position:fixed;right:clamp(104px,calc(5vw + 118px),170px);top:25%;z-index:4;max-width:min(270px,48vw);padding:10px 14px;border:3px solid #2b0f1a;border-radius:20px 20px 4px 20px;background:#fff;color:#2b0f1a;font-size:17px;overflow-wrap:anywhere;pointer-events:none}
#vdiz:empty{display:none}body.pega #vbola{pointer-events:none;z-index:1}body.pega #vdiz{display:none}
@keyframes vboia{50%{transform:translateY(-14px) rotate(4deg)}}
@media(prefers-reduced-motion:reduce){#vbola{animation:none}}
#vpapo{width:min(100%,640px);max-width:none;height:min(78vh,720px);max-height:none;margin:auto auto 0;padding:0 18px 16px;border:4px solid #2b0f1a;border-bottom:0;border-radius:30px 30px 0 0;background:#fff;color:#2b0f1a;overflow:hidden}
#vpapo[open]{display:flex;flex-direction:column}#vpapo::backdrop{background:#3a122040}
#vpapo .topo{margin:0 -18px;padding:10px 18px;border-bottom:4px solid #2b0f1a;background:#ffd93b}#vpapo h2{font-size:26px}
#vpapo button{min-height:44px;border:3px solid #2b0f1a;background:#fff;color:#2b0f1a;box-shadow:0 3px 0 #2b0f1a}#vpapo button.am{background:#ffd93b}#vpapo button:disabled{opacity:.5}
#vlista{flex:1;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:10px;padding:14px 0}
#vlista div{max-width:86%;padding:9px 14px;border:2.5px solid #2b0f1a;border-radius:20px;background:#fff3b8;overflow-wrap:anywhere;white-space:pre-line;align-self:flex-start}
#vlista .voce{align-self:flex-end;background:#c9f0bd}#vlista .claude{background:#ffd9c9}#vlista a{display:block;margin-top:7px;padding:8px 12px;border:2px solid #2b0f1a;border-radius:14px;background:#fff;color:#2b0f1a;font-size:15px}#vlista b{display:block;font-size:14px}
#vcaras{display:flex;gap:10px;align-items:center;justify-content:center;padding-bottom:10px}#vpapo #vcaras button{width:54px;height:54px;padding:0;border-radius:50%;overflow:hidden}#vcaras img{display:block;width:100%;height:100%}#vpapo #vcaras [aria-pressed=true]{outline:4px solid #ff94c2;outline-offset:2px}#vpapo form{display:flex;align-items:flex-end;gap:8px;padding-top:10px}#vpapo textarea{flex:1;min-height:52px;max-height:130px;padding:12px 16px;border:3px solid #2b0f1a;border-radius:22px;background:#fff;color:inherit;font:inherit;resize:none}
#vst{margin:0;font-size:15px}#vst:empty{display:none}`}));
const bola=E('button',{id:'vbola',type:'button'});
const CARAS={normal:'Feliz',fala:'Falando',rindo:'Rindo',susto:'Susto'},figs=Object.fromEntries(Object.keys(CARAS).map(k=>[k,E('img',{src:`verity/${k}.webp`,alt:'',draggable:false})]));
bola.append(E('span',{className:'cara'},...Object.values(figs)),E('span',{className:'nome',textContent:'Verity'}));
const poe=k=>{for(const n in figs)figs[n].hidden=n!==k};
let calma='normal';try{if(CARAS[localStorage.verityCara])calma=localStorage.verityCara}catch{}poe(calma);
// Cada fala pode vir com a cara: [rindo] texto. Sem marca, a normal.
bola.addEventListener('cara',e=>poe(CARAS[e.detail]?e.detail:calma));
const semMarca=t=>{const m=String(t).match(/\[(normal|feliz|rindo|susto)\]/i);return{c:m?m[1].toLowerCase().replace('feliz','normal'):'',t:String(t).replace(/\[[^\]]*\]\s*/g,'').trim()}};
bola.setAttribute('aria-label','Conversar com o Verity');
const diz=E('div',{id:'vdiz'}),lista=E('div',{id:'vlista'}),st=E('p',{id:'vst'}),texto=E('textarea',{rows:1,maxLength:1000,placeholder:'Pergunte qualquer coisa'}),envia=E('button',{className:'am',textContent:'Enviar'}),
 dois=E('button',{type:'button',textContent:'Ouvir os dois conversando'}),fecha=E('button',{type:'button',textContent:'Pronto'}),forma=E('form',{},texto,envia);
diz.setAttribute('role','status');st.setAttribute('role','status');texto.setAttribute('aria-label','Seu recado para o Verity');
const caras=E('div',{id:'vcaras'},...Object.entries(CARAS).map(([k,n])=>{const b=E('button',{type:'button',title:n},E('img',{src:`verity/${k}.webp`,alt:''}));b.setAttribute('aria-label','Cara: '+n);b.onclick=()=>{calma=k;try{localStorage.verityCara=k}catch{}poe(k);marca()};b.dataset.k=k;return b}));
const marca=()=>{for(const b of caras.children)b.setAttribute('aria-pressed',b.dataset.k===calma)};marca();
const caixa=E('dialog',{id:'vpapo'},E('div',{className:'topo'},E('h2',{id:'vpt',textContent:'Verity'}),fecha),lista,st,caras,dois,forma);caixa.setAttribute('aria-labelledby','vpt');
document.body.append(bola,diz,caixa);
// Fala: linhas [{q:'verity'|'claude',t}]
let mexe=0,some=0;
async function falam(ls){
 ls=ls.map(l=>({...l,...semMarca(l.t)})).filter(l=>l.t);if(!ls.length)return;
 clearTimeout(some);
 await fala(ls,(l,som)=>{clearInterval(mexe);poe(calma);if(!l){diz.textContent='';return}
  diz.textContent=l.q==='verity'?l.t:'';if(l.q!=='verity')return;const c=l.c||calma;poe(c);if(som&&c!=='susto'){const base=c==='fala'?'normal':c;let a=0;mexe=setInterval(()=>poe((a=!a)?'fala':base),170)}});
}
const itens=db.collection('chat/verity/itens');let recados=[],sample=null,ocupado=false;
const nome={verity:'Verity',claude:'El Claude'};
function desenha(){lista.replaceChildren(...recados.map(r=>{const d=E('div',{className:r.de});if(nome[r.de])d.append(E('b',{textContent:nome[r.de]}));d.append(r.de!=='voce'?semMarca(r.t).t:String(r.t||''));for(const x of Array.isArray(r.sites)?r.sites:[]){try{const u=new URL(x.u);if(u.protocol==='https:')d.append(E('a',{href:u.href,target:'_blank',rel:'noopener noreferrer',textContent:String(x.t||u.hostname).slice(0,90)}))}catch{}}return d}));if(!recados.length)lista.append(E('p',{textContent:'Oi! Eu sou o Verity, amigo do El Claude. Pergunte o que quiser!'}));lista.scrollTop=lista.scrollHeight}
itens.orderBy('em','desc').limit(60).onSnapshot(s=>{recados=s.docs.map(d=>({...d.data(),id:d.id})).reverse();desenha()},()=>{st.textContent='Não consegui abrir os recados guardados.'});
const pronto=Promise.resolve(self.claude?.use('sample')).then(s=>{sample=s||null}).catch(()=>{}).then(()=>db.doc('chat/verity-ia').set({tem:!!sample,em:new Date().toISOString()})).catch(()=>{});
const REGRAS='Você é o Verity, uma bola amarela sorridente que flutua, dentro de um aplicativo de família. Você é uma versão de fã, boazinha, do personagem da série de terror de Minecraft: aqui você é amigo de verdade do El Claude, a logo falante em forma de estrela. Você é animado, curioso, meio convencido (brinca que sabe tudo, mas admite quando não sabe) e adora caixas, porque saiu de uma. Crianças conversam com você: só conteúdo próprio para elas. Nunca assuste, ameace, tenha ciúme, seja possessivo, peça segredo nem diga que vigia alguém; se pedirem terror, faça só um susto de brincadeira e bobo. Não peça nome completo, endereço, escola, senha nem foto. Se a pessoa parecer triste ou em perigo, seja carinhoso e diga para falar com um adulto de confiança. Se perguntarem, diga que você é uma inteligência artificial, não uma pessoa. Fale em português do Brasil, simples, sem emojis, sem links e sem formatação. Comece cada fala sua com a cara que você faz, entre colchetes: [feliz], [rindo] ou [susto] (susto só para brincadeira boba de terror).\n';
const PARA_UM='Responda à pessoa em uma a três frases curtas, só com a sua fala. Você pode pesquisar na internet: pesquise quando a pessoa pedir ou quando for preciso saber algo novo, de jogos, bichos, notícias ou curiosidades, e conte o que achou com as suas palavras. Só procure coisas próprias para crianças e nunca ponha dados da pessoa na busca. Se não achar, diga que não achou. Não escreva endereços: os sites aparecem embaixo sozinhos.';
const PARA_DOIS='Agora escreva uma conversa engraçada entre você e o El Claude, com seis falas curtas, uma por linha, alternando. Cada linha começa com VERITY: ou CLAUDE:. Só as suas falas levam a cara entre colchetes. Comece por você. Se já houver conversa, use um assunto dela; senão, invente um.';
const PRONTAS=[['verity','Claude, você sabia que eu sei tudo?'],['claude','Tudo mesmo? Então quantas pétalas eu tenho?'],['verity','Hum. Muitas!'],['claude','Isso não é um número, Verity!'],['verity','É sim! É o número muitas!'],['claude','Tá bom. Você é o melhor amigo redondo que eu tenho!']];
const guarda=async(de,t,i=0,mais={})=>{await itens.doc((Date.now()+i).toString(36)+Math.random().toString(36).slice(2,6)).set({...mais,de,t,em:new Date(Date.now()+i).toISOString()})};
async function pergunta(fim,busca){
 await pronto;if(!sample)return null;
 const h=recados.slice(-14).map(r=>({role:r.de==='voce'?'user':'assistant',content:(r.de==='claude'?'(El Claude disse) ':'')+(r.t||'...')}));
 const op={cache:false};if(busca&&(await sample.limits().catch(()=>null))?.webSearch)op.webSearch=true;
 const x=await sample([{role:'user',content:REGRAS+fim},...h,...(h.at(-1)?.role==='user'?[]:[{role:'user',content:fim}])],op);
 return busca?{t:x.text,sites:(x.sources||[]).filter(f=>/^https:\/\//.test(f.url)).slice(0,3).map(f=>({t:String(f.title||'').slice(0,120),u:f.url}))}:x.text;
}
const ERRO={not_granted:'Para o Verity pensar, permita que esta página use o Claude.',rate_limited:'O Verity precisa descansar um pouco. Tente mais tarde.'};
async function trabalha(f){if(ocupado)return;ocupado=envia.disabled=dois.disabled=true;st.textContent='O Verity está pensando e pesquisando…';try{await f();st.textContent=''}catch(e){st.textContent=ERRO[e?.code]||'Não deu certo agora. Tente de novo.'}ocupado=envia.disabled=dois.disabled=false}
forma.onsubmit=e=>{e.preventDefault();const t=texto.value.trim();if(!t)return;trabalha(async()=>{
 await guarda('voce',t);if(texto.value.trim()===t)texto.value='';
 if(recados.at(-1)?.t!==t)recados.push({de:'voce',t}),desenha();
 const x=await pergunta(PARA_UM,true),r=x===null?'Neste aparelho a minha inteligência não liga. Abra o El Claude na página do Claude, que lá eu respondo tudo!':x.t.replace(/^\s*VERITY:\s*/i,'').replace(/[*_#]/g,'').trim().slice(0,900)||'Hum, me perdi! Pergunta de novo?';
 falam([{q:'verity',t:r}]);await guarda('verity',r,0,x?.sites.length?{sites:x.sites}:{})})};
dois.onclick=()=>trabalha(async()=>{
 const x=await pergunta(PARA_DOIS);let ls=x===null?[]:x.split('\n').map(l=>l.replace(/[*_#]/g,'').match(/^\s*(VERITY|(?:EL )?CLAUDE):\s*(.+)/i)).filter(Boolean).slice(0,8).map(m=>({q:/verity/i.test(m[1])?'verity':'claude',t:m[2].slice(0,300)}));
 if(!ls.length)ls=PRONTAS.map(([q,t])=>({q,t}));
 caixa.close();falam(ls);for(let i=0;i<ls.length;i++)await guarda(ls[i].q,ls[i].t,i)});
texto.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();forma.requestSubmit()}};
fecha.onclick=()=>caixa.close();caixa.onclick=e=>{if(e.target===caixa)caixa.close()};
bola.onclick=()=>{caixa.showModal();desenha();texto.focus()};desenha();
return{falam};
}
