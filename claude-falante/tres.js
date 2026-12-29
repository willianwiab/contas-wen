// El Claude em 3D. O desenho (SVG) continua mandando em tudo: aqui cada quadro copia a posição, a forma, a cor e os enfeites dele.
import*as T from'./tres/three.js';
export function abre({$,forma,cor}){
 const tela=document.createElement('canvas');tela.id='tres';tela.setAttribute('aria-hidden','true');
 const rd=new T.WebGLRenderer({canvas:tela,alpha:true,antialias:true});rd.setPixelRatio(Math.min(2,devicePixelRatio||1));
 const cena=new T.Scene(),D=1500,cam=new T.PerspectiveCamera(40,1,100,4000),boneco=new T.Group();cam.position.z=D;cena.add(boneco);
 cena.add(new T.HemisphereLight('#ffffff','#9a5a48',2.1));const sol=new T.DirectionalLight('#fff6e0',2.3);sol.position.set(-500,800,900);cena.add(sol);
 const pele=new T.MeshStandardMaterial({roughness:.42}),pt=new T.CapsuleGeometry(17,143,8,18);pt.translate(0,88.5,0);
 // contorno preto: a mesma forma um pouco maior, vista pelo avesso
 const tinta=new T.MeshBasicMaterial({color:'#2b0f1a',side:T.BackSide}),ct=new T.CapsuleGeometry(22.5,143,8,18);ct.translate(0,88.5,0);
 const pets=forma.map((_,i)=>{const g=new T.Group(),m=new T.Mesh(pt,pele);m.rotation.x=(i%2?1:-1)*.2;m.add(new T.Mesh(ct,tinta));g.add(m);boneco.add(g);return m});
 const bola=new T.Mesh(new T.SphereGeometry(90,40,28),pele);bola.scale.z=.86;bola.add(new T.Mesh(new T.SphereGeometry(96,40,28),tinta));boneco.add(bola);
 // cada imagem do rosto vira uma folha curvada na frente da bola; o chapéu dá a volta na cabeça
 const enf=new T.Group(),guarda=new Map(),carrega=new T.TextureLoader();boneco.add(enf);let marca='',itens=[];
 function textura(h){let t=guarda.get(h);if(!t){t=carrega.load(h,()=>{t.pronta=true;marca=''});t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;guarda.set(h,t)}return t}
 function folha(x,y,w,h,i){const g=new T.PlaneGeometry(w,h,24,1),p=g.attributes.position;for(let k=0;k<p.count;k++){const px=p.getX(k)+x+w/2;p.setXYZ(k,px,-(p.getY(k)*-1+y+h/2),96+i*3-px*px/330)}return g}
 // chapéu torneado: em cada altura, a largura da figura vira o diâmetro da volta
 function largos(im,n){const c=document.createElement('canvas'),w=c.width=120,h=c.height=n*4,g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,w,h);const d=g.getImageData(0,0,w,h).data,r=[];
  for(let i=0;i<=n;i++){let a=w,b=0;for(let y=Math.max(0,i*4-3);y<Math.min(h,i*4+3);y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>90){a=Math.min(a,x);b=Math.max(b,x+1)}r.push(b>a?[a/w,b/w]:[.48,.52])}return r}
 function volta(x,y,w,h,im){const n=48,L=30,l=largos(im,L),v=[],u=[],f=[];
  l.forEach(([a,b],j)=>{const c=(a+b)/2,r=(b-a)/2;for(let i=0;i<=n;i++){const q=i/n*Math.PI*2,s=Math.sin(q);v.push(x+(c+s*r)*w,-(y+j/L*h),Math.cos(q)*r*w*.86);u.push(c+s*r*.92,1-j/L)}});
  for(let j=0;j<L;j++)for(let i=0;i<n;i++){const k=j*(n+1)+i;f.push(k,k+n+1,k+1,k+n+1,k+n+2,k+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(f);return g}
 function monta(){
  const im=[...$('logo').querySelectorAll('image')],m=im.map(e=>e.getAttribute('href')+e.getAttribute('x')+e.getAttribute('y')+e.getAttribute('width')).join();
  if(m===marca&&itens.every(o=>o.e.isConnected))return;marca=m;itens.forEach(o=>{enf.remove(o.m);o.m.geometry.dispose();o.m.material.dispose()});
  itens=im.map((e,i)=>{let[x,y,w,h]=['x','y','width','height'].map(a=>+e.getAttribute(a));const t=textura(e.getAttribute('href'));
   if(t.pronta&&e.getAttribute('preserveAspectRatio')!=='none'){const r=t.image.width/t.image.height;if(w/h>r){x+=(w-h*r)/2;w=h*r}else{y+=(h-w/r)/2;h=w/r}}
   const ch=!!e.closest('#chapeu'),fone=/fone/.test(e.getAttribute('href')),o=new T.Mesh(ch&&!fone&&t.pronta?volta(x,y,w,h,t.image):folha(x,y,w,h,i),new T.MeshBasicMaterial({map:t,alphaTest:.35,side:T.DoubleSide}));o.matrixAutoUpdate=false;o.userData.z=fone?-70:0;o.visible=!!t.pronta;enf.add(o);return{e,m:o}});
 }
 // girar com o mouse ou o dedo; soltou, ele volta devagar para a frente
 let gy=0,gx=0,vy=0,puxa=null,ate=0,arrastou=0;
 addEventListener('pointerdown',e=>{if(e.target.closest?.('#logo'))puxa={id:e.pointerId,x:e.clientX,y:e.clientY,d:0}});
 addEventListener('pointermove',e=>{if(!puxa||e.pointerId!==puxa.id)return;const dx=e.clientX-puxa.x,dy=e.clientY-puxa.y;puxa.x=e.clientX;puxa.y=e.clientY;puxa.d+=Math.abs(dx)+Math.abs(dy);if(puxa.d<6)return;vy=dx*.012;gy+=vy;gx=Math.max(-.9,Math.min(.9,gx+dy*.009))});
 const larga=e=>{if(!puxa||e.pointerId!==puxa.id)return;if(puxa.d>=6)arrastou=performance.now();puxa=null;ate=performance.now()+2200};addEventListener('pointerup',larga);addEventListener('pointercancel',larga);
 addEventListener('click',e=>{if(performance.now()-arrastou<120&&e.target.closest?.('#logo')){e.stopPropagation();e.preventDefault()}},true);
 let W=0,A=0,ligado=true,calmo=matchMedia('(prefers-reduced-motion:reduce)');const base=new T.Color(),M=new T.Matrix4();
 $('palco').before(tela);
 tela.addEventListener('webglcontextlost',()=>liga(false));
 function liga(sim){ligado=sim;tela.hidden=!sim;document.body.classList.toggle('tres',sim)}
 liga(true);
 return{liga,ligado:()=>ligado,quadro(t,dt){
  if(!ligado)return;if(innerWidth!==W||innerHeight!==A){W=innerWidth;A=innerHeight;rd.setSize(W,A,false);cam.aspect=W/A;cam.fov=2*Math.atan(A/2/D)*180/Math.PI;cam.updateProjectionMatrix()}
  const m=$('logo').getScreenCTM();if(!m)return;const sx=Math.hypot(m.a,m.b)*Math.sign(m.a*m.d-m.b*m.c||1),sy=Math.hypot(m.c,m.d),e=Math.max(Math.abs(sx),sy)||.001,ang=Math.atan2(-m.c,m.d);
  if(!puxa){gy+=vy;vy*=Math.pow(.95,dt/16);if(t>ate){gy=Math.atan2(Math.sin(gy),Math.cos(gy));const k=Math.pow(.96,dt/16);gy*=k;gx*=k}}
  // achatado de lado no desenho (a dança) = virado de lado no 3D
  const vira=sy>=Math.abs(sx)?Math.acos(Math.max(-1,Math.min(1,sx/sy))):0,balanco=calmo.matches?0:Math.sin(t/1500)*.32;
  boneco.position.set(m.e-W/2,A/2-m.f,0);boneco.scale.set(e,sy,e);boneco.rotation.set(gx+(calmo.matches?0:Math.sin(t/2100)*.08),gy+vira+(vira>.1?0:balanco),-ang,'ZXY');
  base.setRGB(cor()[0]/255,cor()[1]/255,cor()[2]/255,T.SRGBColorSpace);pele.color.copy(base);
  forma.forEach(([a,R,w],i)=>{const p=pets[i];p.parent.rotation.z=-a*Math.PI/180;p.scale.set(w/17,Math.max(.02,R/177),w/17)});
  monta();const inv=m.inverse();for(const{e:el,m:o}of itens){const q=el.getScreenCTM();if(!q)continue;const r=inv.multiply(q);M.set(r.a,-r.c,0,r.e,-r.b,r.d,0,-r.f,0,0,1,o.userData.z||0,0,0,0,1);o.matrix.copy(M);o.visible=el.style.display!=='none'&&!!o.material.map.pronta}
  rd.render(cena,cam);
 }};
}
