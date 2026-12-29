// Voz da logo: texto vira som aqui no aparelho, sem mandar nada para fora.
// Voz "faber" (Piper, português do Brasil), gravada por uma pessoa; dados CC0.
import * as ort from './ort.js';
import './fonemas.js';
const aqui=n=>new URL(n,import.meta.url).href,TAM={'modelo.bin':0,'ort.wasm':0};let minimo=0,fila=Promise.resolve();
async function baixa(n,total){
 let guarda=null;try{guarda=await caches.open('voz-faber-1');const r=await guarda.match(aqui(n));if(r)return await r.arrayBuffer()}catch{}
 const r=await fetch(aqui(n));if(!r.ok)throw new Error(n+' '+r.status);
 const partes=[],leitor=r.body.getReader();let lido=0;
 for(;;){const{done,value}=await leitor.read();if(done)break;partes.push(value);lido+=value.length;TAM[n]=lido;postMessage({carga:Math.min(99,Math.round(Object.values(TAM).reduce((a,b)=>a+b)/total*100))})}
 const b=new Blob(partes);try{await guarda?.put(aqui(n),new Response(b))}catch{}return b.arrayBuffer();
}
const pronto=(async()=>{
 const total=46.5e6,[modelo,wasm,cfg,fw,fd]=await Promise.all([baixa('modelo.bin',total),baixa('ort.wasm',total),fetch(aqui('voz.json')).then(r=>r.json()),fetch(aqui('fonemas.wasm')).then(r=>r.arrayBuffer()),fetch(aqui('fonemas.data')).then(r=>r.arrayBuffer())]);
 ort.env.wasm.wasmBinary=wasm;ort.env.wasm.numThreads=1;
 const sessao=await ort.InferenceSession.create(modelo,{executionProviders:['wasm']});
 const url=[fw,fd].map(b=>URL.createObjectURL(new Blob([b],{type:'application/wasm'})));let recebe;
 const fon=await self.criaFonemas({print:l=>{try{recebe?.(JSON.parse(l))}catch{}},printErr:()=>{},locateFile:u=>u.endsWith('.wasm')?url[0]:u.endsWith('.data')?url[1]:u});
 const ids=t=>new Promise((ok,nao)=>{recebe=x=>ok(x.phoneme_ids);fon.callMain(['-l','pt-br','--input',JSON.stringify([{text:t}]),'--espeak_data','/espeak-ng-data']);setTimeout(()=>nao(new Error('fonemas')),4000)});
 postMessage({carga:100});return{sessao,ids,cfg};
})();
pronto.catch(e=>postMessage({erro:String(e?.message||e).slice(0,120)}));
async function fala(texto){
 const{sessao,ids,cfg}=await pronto,l=await ids(texto),i64=a=>BigInt64Array.from(a,BigInt);
 const r=await sessao.run({input:new ort.Tensor('int64',i64(l),[1,l.length]),input_lengths:new ort.Tensor('int64',i64([l.length]),[1]),scales:new ort.Tensor('float32',Float32Array.from([cfg.noise_scale,cfg.length_scale,cfg.noise_w]),[3])});
 const som=Float32Array.from(Object.values(r)[0].data);let max=.01;for(const x of som)max=Math.max(max,Math.abs(x));for(let i=0;i<som.length;i++)som[i]*=.9/max;
 return{som,taxa:cfg.taxa};
}
onmessage=({data})=>{
 if(data.minimo!=null){minimo=data.minimo;return}
 fila=fila.then(async()=>{if(data.id<minimo)return postMessage({id:data.id});try{const r=await fala(data.texto);postMessage({id:data.id,...r},[r.som.buffer])}catch(e){postMessage({id:data.id,falhou:String(e?.message||e).slice(0,120)})}});
};
