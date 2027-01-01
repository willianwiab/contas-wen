(function(){
'use strict';
var $=function(i){return document.getElementById(i)},R=Math.random,T=THREE,PI=Math.PI;
/* ---------- som ---------- */
var ac=null,mudo=false;try{mudo=localStorage.getItem('escondido-som')==='0'}catch(e){}
function liga(){if(!ac)try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}if(ac&&ac.state==='suspended')ac.resume()}
function tom(a,b,d,t,v,q,pan){if(!ac||mudo)return;var o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+(q||0);o.type=t||'sine';o.frequency.setValueAtTime(a,n);o.frequency.exponentialRampToValueAtTime(Math.max(20,b),n+d);g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+.012);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g);if(pan&&ac.createStereoPanner){var p=ac.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(ac.destination)}else g.connect(ac.destination);o.start(n);o.stop(n+d+.05)}
function ruido(d,f,v,q){if(!ac||mudo)return;var l=Math.floor(ac.sampleRate*d),b=ac.createBuffer(1,l,ac.sampleRate),x=b.getChannelData(0),i,n=ac.currentTime+(q||0);for(i=0;i<l;i++)x[i]=(R()*2-1)*(1-i/l);var s=ac.createBufferSource(),k=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;k.type='lowpass';k.frequency.value=f;g.gain.value=v;s.connect(k);k.connect(g);g.connect(ac.destination);s.start(n)}
var sfx={robo:function(){[880,1175,988,1480].forEach(function(f,i){tom(f,f,.07,'square',.035,i*.09)})},au:function(){[0,.22,.5].forEach(function(q){tom(430,170,.13,'sawtooth',.13,q);tom(300,140,.13,'square',.06,q);ruido(.09,1400,.25,q)})},auau:function(){tom(620,380,.11,'sawtooth',.07);tom(660,400,.11,'sawtooth',.07,.2)},hum:function(){tom(240,330,.25,'triangle',.1)},carro:function(){tom(70,110,.9,'sawtooth',.05);ruido(.9,300,.2);tom(440,440,.12,'square',.03,1);tom(440,440,.16,'square',.03,1.2)},jato:function(){ruido(.14,900,.12);tom(160,260,.12,'sawtooth',.025)},item:function(){[784,988,1319].forEach(function(f,i){tom(f,f,.14,'triangle',.11,i*.07)})},pe:function(){tom(180,120,.05,'sine',.06)},passao:function(v){tom(62,34,.24,'sine',.75*v,0,-.4);ruido(.1,300,.3*v)},pulo:function(n){tom(n===2?560:420,n===2?1050:820,.12,'square',.035)},moeda:function(c){var k=Math.pow(1.06,(c||1)-1);tom(988*k,988*k,.07,'square',.035);tom(1319*k,1319*k,.16,'square',.035,.07)},bate:function(){tom(300,70,.3,'sawtooth',.07)},
 passo:function(v,p){tom(95,45,.16,'sine',.55*v,0,p);ruido(.07,500,.25*v)},porta:function(){for(var i=0;i<7;i++)tom(210+i*26+R()*30,190+i*30,.1,'sawtooth',.022,i*.075);ruido(.2,900,.12)},fecha:function(){ruido(.16,400,.5);tom(90,50,.18,'sine',.3)},
 cob:function(){ruido(.22,1600,.16)},vidro:function(){tom(1500,1300,.06,'triangle',.12);tom(1500,1300,.06,'triangle',.12,.16)},mexe:function(){ruido(.14,700,.25);tom(150,110,.1,'triangle',.1)},
 pego:function(){[392,370,349,196].forEach(function(f,i){tom(f,f*.97,i===3?.9:.2,'sawtooth',.09,i*.2)});ruido(.4,1200,.35)},ganhou:function(){[523,659,784,1047,784,1047,1319].forEach(function(f,i){tom(f,f,.22,'triangle',.11,i*.13)})},
 miau:function(){tom(520,880,.2,'triangle',.11);tom(880,430,.35,'triangle',.11,.2)},ufa:function(){ruido(.5,800,.09)},grilo:function(){for(var i=0;i<3;i++)tom(4300,4250,.04,'sine',.009,i*.07)},clique:function(){tom(600,900,.08,'triangle',.08)}};
/* ---------- cena 3D ---------- */
var cv=$('c'),rd=new T.WebGLRenderer({canvas:cv,antialias:true});rd.outputEncoding=T.sRGBEncoding;rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFSoftShadowMap;
var cena=new T.Scene();cena.background=new T.Color('#17153c');
var cam=new T.PerspectiveCamera(62,1,.05,40);cena.add(cam);
var rampa=(function(){var d=new Uint8Array([105,105,105,175,175,175,255,255,255]),t=new T.DataTexture(d,3,1,T.RGBFormat);t.magFilter=t.minFilter=T.NearestFilter;t.needsUpdate=true;return t})();
function mat(c,o){var m=new T.MeshToonMaterial({color:c,gradientMap:rampa});if(o)for(var k in o)m[k]=o[k];return m}
function mesh(g,m,x,y,z,p){var q=new T.Mesh(g,typeof m==='string'?mat(m):m);q.position.set(x||0,y||0,z||0);q.castShadow=q.receiveShadow=true;if(p)p.add(q);return q}
function cx(w,h,d,r){r=Math.min(r===undefined?.05:r,w/2.01,h/2.01,d/2.01);var s=new T.Shape(),a=w/2-r,b=h/2-r;s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);var g=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:3,steps:1});g.translate(0,0,-(d/2-r));return g}
function esf(r,a){return new T.SphereGeometry(r,a||24,a?Math.round(a*.7):18)}
function cil(a,b,h,n){return new T.CylinderGeometry(a,b,h,n||20)}
function tela(w,h,f){var c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);var t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t}
function estrela(g,x,y,r,c){g.fillStyle=c;g.beginPath();for(var i=0;i<10;i++){var a=i*PI/5-PI/2,q=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()}
var quarto=new T.Group();cena.add(quarto);
function txn(k,a,b,g){var t=new T.Texture(),i=new Image();t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.repeat.set(a||1,b||a||1);t.rotation=g||0;t.anisotropy=8;i.onload=function(){t.image=i;t.needsUpdate=true};i.src=TEXN[k];return t}
function mtx(k,a,b,c,g){return mat(c||'#ffffff',{map:txn(k,a,b,g)})}
var ZF=-4.6,PX=-1.55,PW=1.15,PH=2.3,JX=1.6; // parede da frente, porta e janela
var mPar=mtx('tijolo',6,2.3,'#9f9ad2');
// parede da frente com o buraco da porta e o da janela
(function(){var s=new T.Shape();s.moveTo(-4.5,0);s.lineTo(4.5,0);s.lineTo(4.5,3.4);s.lineTo(-4.5,3.4);function b(x0,y0,x1,y1){var h=new T.Path();h.moveTo(x0,y0);h.lineTo(x1,y0);h.lineTo(x1,y1);h.lineTo(x0,y1);s.holes.push(h)}b(PX-PW/2,.01,PX+PW/2,PH);b(JX-.75,1.15,JX+.75,2.6);
 var g=new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:false});mesh(g,mtx('tijolo',.66,.68,'#b5b0e0'),0,0,ZF-.16,quarto)})();
var chao=mesh(new T.PlaneGeometry(9,9.5),mtx('madeira',4.5,4.5,'#e0c2b0',PI/2),0,0,0,quarto);chao.rotation.x=-PI/2;
[[-4.5,PI/2],[4.5,-PI/2]].forEach(function(q){var p=mesh(new T.PlaneGeometry(9.5,3.4),mPar,q[0],1.7,0,quarto);p.rotation.y=q[1]});
var teto=mesh(new T.PlaneGeometry(9,9.5),mtx('nuvemT',3,3,'#b8bcff'),0,3.4,0,quarto);teto.rotation.x=PI/2;teto.castShadow=false;
[[0,.1,ZF+.03,9,0],[-4.47,.1,0,9.5,PI/2],[4.47,.1,0,9.5,PI/2]].forEach(function(q,i){if(i){var r=mesh(cx(q[3],.2,.06,.02),'#f3e6ff',q[0],q[1],q[2],quarto);r.rotation.y=q[4]}else{[[-3.31,2.36],[1.76,5.46]].forEach(function(k){mesh(cx(k[1],.2,.06,.02),'#f3e6ff',k[0],.1,ZF+.03,quarto)})}});
var atras=mesh(new T.PlaneGeometry(9,3.4),mPar,0,1.7,4.75,quarto);atras.rotation.y=PI;
// corredor atrás da porta
var corr=new T.Group();quarto.add(corr);mesh(new T.PlaneGeometry(3.6,3.4),new T.MeshBasicMaterial({color:'#ffcf85',map:txn('tijoloC',1.6,1.5)}),PX,1.7,ZF-1.9,corr);[[-1.5,PI/2],[1,-PI/2]].forEach(function(q){var l=mesh(new T.PlaneGeometry(1.9,3.4),new T.MeshBasicMaterial({color:'#e0ad6c',map:txn('tijoloC',.9,1.5)}),PX+q[0],1.7,ZF-1.1,corr);l.rotation.y=q[1]});var cc=mesh(new T.PlaneGeometry(3.6,2.1),new T.MeshBasicMaterial({color:'#ffd0a0',map:txn('parque',2,1.2)}),PX,.005,ZF-1.2,corr);cc.rotation.x=-PI/2;
mesh(cx(.5,.62,.05,.02),new T.MeshBasicMaterial({color:'#8a4b2c'}),PX+.12,1.75,ZF-1.85,corr);mesh(cx(.38,.5,.05,.02),new T.MeshBasicMaterial({color:'#9fd8e8'}),PX+.12,1.75,ZF-1.82,corr);
// batente e porta
[[PX-PW/2-.06,PH/2,.12,PH+.12],[PX+PW/2+.06,PH/2,.12,PH+.12],[PX,PH+.06,PW+.24,.14]].forEach(function(q){mesh(cx(q[2],q[3],.24,.02),'#fff3e0',q[0],q[1],ZF-.05,quarto)});
var porta=new T.Group();porta.position.set(PX-PW/2,0,ZF-.06);quarto.add(porta);mesh(cx(PW-.02,PH-.05,.08,.02),mtx('ponte',.9,.62,'#ffd9b8'),PW/2,PH/2+.03,0,porta);
[[.62,.66],[1.62,.94]].forEach(function(q){mesh(cx(PW-.36,q[1],.04,.03),mtx('madeira',1.1,1.1,'#ffe2c4'),PW/2,q[0],.045,porta)});mesh(esf(.055),'#ffd23f',PW-.14,1.08,.11,porta);
var placa=mesh(new T.PlaneGeometry(.58,.3),new T.MeshToonMaterial({gradientMap:rampa,map:tela(256,132,function(g,w,h){g.fillStyle='#fff6d8';g.fillRect(0,0,w,h);g.lineWidth=10;g.strokeStyle='#e0567f';g.strokeRect(5,5,w-10,h-10);g.fillStyle='#3a2461';g.font='bold 38px sans-serif';g.textAlign='center';g.fillText('NÃO',w/2,54);g.fillText('ENTRE!',w/2,98)})}),PW/2,1.68,.08,porta);placa.rotation.z=-.06;
var fresta=mesh(new T.PlaneGeometry(PW-.06,.05),new T.MeshBasicMaterial({color:'#ffcf70',transparent:true,opacity:.35}),PX,.03,ZF+.015,quarto);fresta.castShadow=false;
var brilhoP=mesh(new T.PlaneGeometry(PW+.5,1.6),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,map:tela(64,128,function(g){var k=g.createLinearGradient(0,0,0,128);k.addColorStop(0,'rgba(255,207,112,.9)');k.addColorStop(1,'rgba(255,207,112,0)');g.fillStyle=k;g.fillRect(8,0,48,128)})}),PX,.012,ZF+.82,quarto);brilhoP.rotation.x=-PI/2;brilhoP.castShadow=brilhoP.receiveShadow=false;
// janela com lua
var ceu=mesh(new T.PlaneGeometry(6,4),new T.MeshBasicMaterial({map:tela(768,512,function(g,w,h){var k=g.createLinearGradient(0,0,0,h);k.addColorStop(0,'#141a55');k.addColorStop(1,'#5b56b0');g.fillStyle=k;g.fillRect(0,0,w,h);for(var i=0;i<60;i++){g.fillStyle='rgba(255,255,255,'+(.4+R()*.6)+')';g.beginPath();g.arc(R()*w,R()*h*.75,1+R()*1.6,0,7);g.fill()}g.fillStyle='#fff2b8';g.beginPath();g.arc(425,205,34,0,7);g.fill();g.fillStyle='#ecd98e';[[415,195,7],[436,212,9],[420,222,5]].forEach(function(q){g.beginPath();g.arc(q[0],q[1],q[2],0,7);g.fill()});g.fillStyle='#2a2a6c';for(i=0;i<9;i++){var x=i*90-20,y=330+(i*53)%60;g.fillRect(x,y,82,300);g.fillStyle='#ffd77a';for(var a=0;a<3;a++)for(var b=0;b<3;b++)if((a*3+b*5+i)%4===0)g.fillRect(x+12+a*24,y+16+b*30,12,16);g.fillStyle='#2a2a6c'}})}),JX+1,2,ZF-2,quarto);ceu.castShadow=false;
[[JX,1.1,1.74,.12,.34],[JX,2.66,1.74,.12,.24],[JX-.81,1.88,.12,1.66,.24],[JX+.81,1.88,.12,1.66,.24],[JX,1.88,.06,1.5,.08],[JX,1.88,1.5,.06,.08]].forEach(function(q){mesh(cx(q[2],q[3],q[4],.02),'#fff3e0',q[0],q[1],ZF-.03,quarto)});
[-1,1].forEach(function(l){var g=new T.PlaneGeometry(.62,1.98,24,1),a=g.attributes.position.array;for(var i=0;i<a.length;i+=3)a[i+2]=Math.sin(a[i]*38)*.05;g.computeVertexNormals();var m=mtx('lona',.8,1);m.side=T.DoubleSide;mesh(g,m,JX+l*.98,1.84,ZF+.16,quarto)});var varao=mesh(cil(.03,.03,2.8),'#ffd23f',JX,2.84,ZF+.16,quarto);varao.rotation.z=PI/2;
// tapete, prateleira, armário, escrivaninha, luminária, brinquedos
var tap=mesh(cil(1.25,1.25,.03,40),mtx('glace',2,2),.35,.02,-2.5,quarto);mesh(new T.TorusGeometry(1.25,.06,10,48),mtx('bala',14,1),.35,.03,-2.5,quarto).rotation.x=PI/2;
function poster(x,y,w,h,f,r){mesh(cx(w+.08,h+.08,.03,.01),'#3a2461',x,y,ZF+.02,quarto).rotation.z=r;var p=mesh(new T.PlaneGeometry(w,h),mat('#ffffff',{map:tela(256,Math.round(256*h/w),f)}),x,y,ZF+.045,quarto);p.rotation.z=r}
poster(.1,2.1,.78,1,function(g,w,h){g.fillStyle='#ffd23f';g.fillRect(0,0,w,h);g.fillStyle='#ff9d2e';for(var i=0;i<12;i+=1){if(i%2)continue;g.beginPath();g.moveTo(w/2,h/2);g.arc(w/2,h/2,300,i*PI/6,(i+1)*PI/6);g.fill()}hams(g,w/2,h*.58,3.1);g.fillStyle='#3a2461';g.font='bold 40px sans-serif';g.textAlign='center';g.fillText('SUPER',w/2,52);g.fillText('BOLINHA',w/2,h-22)},.03);
function hams(g,x,y,s){g.save();g.translate(x,y);g.scale(s,s);function e(a,b,c,d,f){g.fillStyle=f;g.beginPath();g.ellipse(a,b,c,d,0,0,7);g.fill()}e(-15,-20,8,8,'#d97f2f');e(15,-20,8,8,'#d97f2f');e(-15,-20,4,4,'#f7a9a0');e(15,-20,4,4,'#f7a9a0');e(0,0,27,23,'#f39a45');e(0,9,17,11,'#fff6e4');e(-9,-5,3.6,4.2,'#2a1a10');e(9,-5,3.6,4.2,'#2a1a10');e(-8,-6.500,1.3,1.3,'#fff');e(10,-6.500,1.3,1.3,'#fff');e(-16,4,5,4,'#fbb9a8');e(16,4,5,4,'#fbb9a8');e(0,1,2.8,2,'#d9607a');g.restore()}
var arm=new T.Group();arm.position.set(-3.75,0,-2.6);arm.rotation.y=PI/2;quarto.add(arm);mesh(cx(1.9,2.5,.9,.04),mtx('choco',.9,.9,'#d9b6a6'),0,1.25,0,arm);[-.47,.47].forEach(function(x){mesh(cx(.86,2.26,.06,.03),mtx('choco',1.15,1.15),x,1.27,.46,arm);mesh(esf(.05),'#ffd23f',x*.2,1.25,.53,arm)});mesh(cx(.9,.4,.6,.06),mtx('biscoito',1.4,1.4),.2,2.7,0,arm);
var mesa=new T.Group();mesa.position.set(3.55,0,-2.4);mesa.rotation.y=-PI/2;quarto.add(mesa);mesh(cx(2,.1,.95,.03),mtx('ponte',1,1),0,.95,0,mesa);[[-.9,-.38],[.9,-.38],[-.9,.38],[.9,.38]].forEach(function(q){mesh(cx(.1,.92,.1,.02),'#b8763c',q[0],.46,q[1],mesa)});
['#ff7a59','#4fc3e8','#ffd23f','#7ed07a','#c48be8'].forEach(function(c,i){mesh(cx(.11,.44+.05*(i%3),.3,.015),c,-.8+i*.13,1.22+.025*(i%3),-.2,mesa)});
mesh(cil(.15,.19,.05),'#ff7aa8',.55,1.03,-.05,mesa);mesh(cil(.025,.025,.45),'#ff7aa8',.55,1.25,-.05,mesa);mesh(new T.CylinderGeometry(.11,.25,.28,20,1,true),new T.MeshBasicMaterial({color:'#ffe7a8',side:T.DoubleSide}),.55,1.55,-.05,mesa);
var ursin=new T.Group();ursin.position.set(2.5,0,-3.7);ursin.rotation.y=-.35;quarto.add(ursin);
[['metal',-.55,.16,-3.9],['robo',-.2,.16,-4.05],['ouro',-.38,.47,-3.97]].forEach(function(q,i){mesh(cx(.31,.31,.31,.04),(function(){var m=mtx(q[0],3.1,3.1);m.map.offset.set(.5,.5);return m})(),q[1],q[2],q[3],quarto).rotation.y=i*.5});mesh(esf(.22),mtx('gelatina',2,1),1.55,.22,-3.3,quarto);
// cama
var cama=new T.Group();quarto.add(cama);mesh(cx(2.5,.4,5,.06),mtx('madeira',.8,.8),0,.36,1.9,cama);mesh(cx(2.34,.34,4.8,.14),'#fff3e0',0,.66,1.9,cama);mesh(cx(2.66,1.02,.16,.07),mtx('madeira',1,1),0,.52,-.68,cama);[-1.28,1.28].forEach(function(x){mesh(esf(.13),'#ffd23f',x,1.12,-.68,cama)});
mesh(cx(2.66,1.5,.16,.07),mtx('madeira',1,1),0,.76,4.5,cama);[-.6,.6].forEach(function(x){mesh(cx(1,.24,.66,.11),'#ffffff',x,.93,3.95,cama).rotation.x=-.12});
var tCob=txn('borracha',2.4,3);
var cobG=new T.PlaneGeometry(2.72,3.7,34,44);cobG.rotateX(-PI/2);var cobB=cobG.attributes.position.array.slice();
var cob=mesh(cobG,mat('#ffffff',{map:tCob,side:T.DoubleSide}),0,0,1.25,cama),pe=0;
function ondaCob(t){var a=cobG.attributes.position.array;for(var i=0;i<a.length;i+=3){var x=cobB[i],z=cobB[i+2],k=Math.abs(x),y=.9;[-.34,.34].forEach(function(p){y+=.3*Math.exp(-(Math.pow((x-p)/.24,2)))*(z<.9?1:Math.max(0,1-(z-.9)))*(.55+.45*Math.exp(-Math.pow((z+1.35)/.35,2)))});y+=.02*Math.sin(x*7+z*5);if(pe>0)y+=pe*.16*Math.max(0,1-Math.abs(z+1.45)*1.4)*Math.sin(t*34+x*8);if(k>1.17)y-=(k-1.17)*2.3;a[i+1]=y}cobG.attributes.position.needsUpdate=true;cobG.computeVertexNormals()}ondaCob(0);
// luzes
var hemi=new T.HemisphereLight('#a9b4ff','#6a5590',1.05);cena.add(hemi);
var lua=new T.DirectionalLight('#aebcff',.62);lua.position.set(3.4,5.2,-1.5);lua.target.position.set(-.6,0,-2);lua.castShadow=true;lua.shadow.mapSize.set(1024,1024);lua.shadow.camera.left=lua.shadow.camera.bottom=-5.5;lua.shadow.camera.right=lua.shadow.camera.top=5.5;lua.shadow.bias=-.002;lua.shadow.normalBias=.03;cena.add(lua,lua.target);teto.castShadow=false;
var abaj=new T.PointLight('#ffb35c',.75,5.5,1.6);abaj.position.set(3.3,1.75,-2);cena.add(abaj);
var luzC=new T.PointLight('#ffcf80',0,8,1.3);luzC.position.set(PX+.2,2.1,ZF+.7);cena.add(luzC);
var luzV=new T.PointLight('#8dffd0',.5,2.6,1.5);luzV.position.set(0,-.1,-.7);cam.add(luzV);
/* ---------- família: as pessoas da Casa Maluca entram depois das cores ---------- */
var gato=new T.Group();cena.add(gato);gato.visible=false;(function(g){var c='#f2a24a',d='#d97f2f';var b=mesh(esf(.2),c,0,.25,0,g);b.scale.set(.85,.9,1.35);var h=mesh(esf(.17),c,0,.45,.24,g);[-1,1].forEach(function(l){var o=mesh(new T.ConeGeometry(.065,.14,4),d,l*.1,.61,.22,g);mesh(esf(.03),'#bff7a0',l*.065,.48,.385,g).scale.z=.5;mesh(esf(.013),'#1c1020',l*.065,.48,.402,g);[-.12,.14].forEach(function(z){mesh(cil(.045,.045,.2,10),c,l*.1,.1,z,g)})});mesh(esf(.02),'#ff7aa8',0,.44,.405,g);var t=mesh(cil(.03,.045,.45,10),d,0,.48,-.3,g);t.rotation.x=-.5;g.rabo=t})(gato);
/* ---------- videogame na mão ---------- */
var MW=320,MH=180,mc=document.createElement('canvas');mc.width=MW*2;mc.height=MH*2;var mg=mc.getContext('2d');mg.scale(2,2);var mt=new T.CanvasTexture(mc);mt.encoding=T.sRGBEncoding;mt.minFilter=T.LinearFilter;
var vg=new T.Group();cam.add(vg);(function(){function m(g,c,x,y,z){var q=mesh(g,c,x,y,z,vg);q.castShadow=false;q.receiveShadow=false;return q}
 m(cx(1.02,.44,.07,.033),mtx('robo',1,1.1),0,0,0);m(cx(.66,.385,.02,.01),'#241a3d',0,0,.035);var s=m(new T.PlaneGeometry(.62,.349),new T.MeshBasicMaterial({map:mt}),0,0,.0465);
 m(cx(.13,.042,.03,.01),'#fff3e0',-.42,.06,.045);m(cx(.042,.13,.03,.01),'#fff3e0',-.42,.06,.045);[['#ffd23f',.42,.115],['#7df0a2',.42,.005],['#5cc8ff',.365,.06],['#c48be8',.475,.06]].forEach(function(q){var b=m(cil(.027,.027,.03,16),q[0],q[1],q[2],.045);b.rotation.x=PI/2});
 [-1,1].forEach(function(l){var h=new T.Group();h.position.set(l*.53,-.1,.02);vg.add(h);function n(g,c,x,y,z){var q=mesh(g,c,x,y,z,h);q.castShadow=q.receiveShadow=false;return q}n(esf(.115),'#f7bf98',0,-.02,-.01).scale.set(.85,1.05,.8);var d=n(esf(.045),'#f7bf98',-l*.075,.075,.06);d.scale.set(.9,1.7,.8);d.rotation.z=l*.5;if(l>0)vg.dedo=d;for(var i=0;i<3;i++)n(esf(.04),'#f0b086',l*.06,.03-i*.06,-.06).scale.x=1.3;var p=n(cil(.1,.15,.55,18),mat('#ffffff',{map:tela(64,64,function(g){g.fillStyle='#8fe0ff';g.fillRect(0,0,64,64);g.fillStyle='#fff';g.fillRect(0,0,64,14);g.fillRect(0,32,64,14)})}),l*.07,-.36,.04);p.rotation.z=l*.22;n(new T.TorusGeometry(.095,.025,8,20),'#fff',l*.012,-.115,.02).rotation.x=PI/2})})();
// cobertor que sobe na frente do rosto
var capa=(function(){var g=new T.PlaneGeometry(3.4,1.5,30,10),a=g.attributes.position.array;for(var i=0;i<a.length;i+=3){var x=a[i],y=a[i+1];a[i+1]+=y>.6?Math.sin(x*7)*.022-Math.abs(x)*.06:0;a[i+2]=-.16*x*x+Math.sin(x*8+y*2)*.022}g.computeVertexNormals();var t=txn('borracha',2.4,1.05);var m=mesh(g,mat('#ffffff',{map:t,side:T.DoubleSide}),0,-1.9,-1.05,cam);m.castShadow=m.receiveShadow=false;var b=mesh(cil(.045,.045,3.2,12),'#fff3e0',0,.73,.0,m);b.rotation.z=PI/2;b.visible=false;[-.34,.34].forEach(function(x){for(var i=0;i<4;i++){var d=mesh(esf(.045),'#f7bf98',x+(i-1.5)*.075,.7,.045,m);d.scale.y=1.5;d.castShadow=d.receiveShadow=false}});return m})();
// as cores foram escritas em sRGB: passa todas para linear
(function(){var f=[];cena.traverse(function(o){var m=o.material;if(m&&m.color&&f.indexOf(m)<0){f.push(m);m.color.convertSRGBToLinear()}})})();
/* ---------- família ---------- */
// móveis e brinquedos da Casa Maluca
var BAT=[[-1.5,1.5,-.95,4.6]];function bate(g){cena.updateMatrixWorld(true);var b=new T.Box3().setFromObject(g),e=.07;BAT.push([b.min.x+e,b.max.x-e,b.min.z+e,b.max.z-e])}
bate(arm);bate(mesa);
(function(){function p(id,x,z,ry,e,y){var f=MOVEIS.por[id];if(!f)return;var g=new T.Group();f.faz(g);g.scale.setScalar(e);g.position.set(x,y||0,z);g.rotation.y=ry;quarto.add(g);bate(g)}
 MOVEIS.por.urso.faz(ursin);p('robo',-2.75,-4,.35,.95);p('luminaria',-3.95,-3.95,.5,.9);p('violao',3.75,-3.9,-.6,.95);p('dino',3.55,-.6,-1.3,.6);p('estante',-4.05,.9,PI/2,1);p('aquario',-4,3.1,PI/2,1);p('game',3.95,1.6,-PI/2,1);p('puff',2.75,1.6,-PI/2,.9);p('unicornio',3.5,3.9,-2.4,.75);p('banana',-2.1,4.2,2.6,.7);bate(ursin)})();
// a luz quente na frente das pessoas
var luzF=new T.PointLight('#ffe3c2',0,5,1.2);luzF.position.set(0,2,-1);cena.add(luzF);
var DE={bE:[.24,-1,.02],aE:[.06,-1,.22],bD:[.24,-1,.02],aD:[.06,-1,.22],pE:[.05,-1,0],cE:[.03,-1,0],pD:[.05,-1,0],cD:[.03,-1,0],y:.92},QUADRIL={bD:[.85,-.75,-.15],aD:[-.9,-.45,.35]};
function P(o){return Object.assign({},DE,o)}
var POSE={porta:function(t){return P({tz:-.06,cy:Math.sin(t*1.7)*.5,cx:.1,cz:-.08+Math.sin(t*1.3)*.06,bE:[.75,.1,.35],aE:[.35,.75,.35]})},
 janela:function(t){return P({cy:Math.sin(t*1.7)*.4,cx:.05,tz:Math.sin(t*2)*.04,bE:[.45,.15,.8],aE:[.1,1,.25],bD:[.45,.15,.8],aD:[.1,1,.25]})},
 cama:function(t){return P({cy:Math.sin(t*1.7)*.35,cx:.12,tx:.12,bE:[.5,-.55,.55],aE:[-.1,-.25,1],bD:[.5,-.55,.55],aD:[-.1,-.25,1]})},
 corre:function(t){var k=t*13,a=Math.sin(k)*.85,c=Math.cos(k);return P({tx:.16,y:.91+Math.abs(c)*.06,pE:[.04,-1,a],cE:[.02,-1,a-.12-Math.max(0,c)*1.3],pD:[.04,-1,-a],cD:[.02,-1,-a-.12-Math.max(0,-c)*1.3],bE:[.2,-1,-a],aE:[.02,-1,-a+1.2],bD:[.2,-1,a],aD:[.02,-1,a+1.2]})},
 bronca:function(t){return P(Object.assign({cx:.06,cy:Math.sin(t*8)*.1,tx:.05,bE:[.55,-.35,.75],aE:[-.05+Math.sin(t*15)*.22,1,.35]},QUADRIL))}
};
var CARA={curiosa:{riso:.15,sa:1.1,cima:1,lado:0},brava:{riso:-1,abre:.7,tor:-.5,st:-1.2,cima:.7,cora:.7},'':{}};
var FAM={},NOME={mae:'A mamãe',pai:'O papai'};
function gente(q,cfg,alt){var o=CORPO.Pessoa(cfg),g=new T.Group(),p={g:g,o:o,hum:'',pose:'porta',fala:0};o.g.scale.setScalar(alt);g.add(o.g);g.visible=false;cena.add(g);
 p.cara=function(h){p.hum=h;if(h==='brava')p.fala=2.2};
 p.anima=function(dt,ja){o.pose(POSE[p.pose](t0),ja?1:Math.min(1,dt*(p.pose==='corre'?18:10)));if(p.fala>0)p.fala-=dt;o.rosto(CARA[p.hum]||{},dt,p.fala>0?.3+.45*Math.abs(Math.sin(t0*14)):0)};FAM[q]=p;return p}
function bobes(p){var c=p.o.cabeca,y=p.o.MD.c[1],z=p.o.MD.c[2];[[-.058,.092,.05],[0,.112,.052],[.058,.092,.05],[-.05,.118,-.01],[.05,.118,-.01],[-.1,.045,-.002],[.1,.045,-.002],[0,.122,-.045]].forEach(function(q,i){var r=new T.Mesh(cil(.023,.023,.056,14),mat(i%2?'#7fe0d0':'#ffd23f'));r.material.color.convertSRGBToLinear();r.position.set(q[0],y+q[1],z+q[2]);r.rotation.z=PI/2-q[0]*9;r.castShadow=true;c.add(r);[-.03,.03].forEach(function(k){var t=new T.Mesh(new T.TorusGeometry(.019,.0055,6,14),brancoL);t.position.y=k;t.rotation.x=PI/2;r.add(t)})})}
var brancoL=mat('#ffffff'),pronto=false;
function fazFamilia(){
 var m=gente('mae',{gen:'mulher',idade:'adulto',pele:'clara',cabelo:'chanel',cabeloCor:'#6b3420',olho:'#3f8f5a',top:'vestido',cima:'#ff6fa5',cima2:'#ffe1ec',est:'coracoes',calca:'short',baixo:'#ff6fa5',sapato:'#8fe0ff',brinco:1},1.16);bobes(m);mae=m;pronto=true;$('jogar').disabled=false;$('jogar').textContent=best>1?'Jogar a noite '+best:'Jogar';$('zera').disabled=false;
  setTimeout(fazCasa,20);setTimeout(function(){gente('pai',{gen:'homem',idade:'adulto',pele:'clara',cabelo:'curto',cabeloCor:'#3b2415',olho:'#6b4226',top:'camiseta',cima:'#3f7be0',cima2:'#dcecff',est:'listras',calca:'calca',baixo:'#3f7be0',baixo2:'#dcecff',estb:'listras',sapato:'#8a5a36',enfeite:'bigode',chapeu:'gorro',chapeuCor:'#3f7be0'},1.14);
   // prepara os desenhos antes, para não travar na primeira aparição
   for(var k in FAM)FAM[k].g.visible=true;rd.compile(cena,cam);for(k in FAM)if(k!=='mae'||J.on)FAM[k].g.visible=false},40)}
var mae=null,quem=null;
function some(){for(var k in FAM)FAM[k].g.visible=false;gato.visible=false}
/* ---------- a casa inteira (só aparece quando eles dão uma saidinha) ---------- */
var casa=new T.Group(),rua,cao,SAI=60,PISO=[[-2.6,-.6,-8,-4.9],[-3.4,1.4,-14.5,-7.4],[-8,-3.4,-14.5,-7.4],[1.4,6,-14.5,-7.4]];casa.visible=false;cena.add(casa);
function dentro(x,z,r){function q(a,b,c,d){return x>a&&x<b&&z>c&&z<d}if(q(-4.3+r,4.3-r,-4.5+r,4.6-r))return true;if(!J.casa)return false;
 return q(PX-.56+r,PX+.56-r,-5.4,-4)||q(-2.6+r,-.6-r,-8,-4.8-r)||q(-3.4+r,1.4-r,-14.5+r,-7.45-r)||q(-7.9+r,-3.45-r,-14.5+r,-7.45-r)||q(1.45+r,6-r,-14.5+r,-7.45-r)||q(-4.2,-2.6,-11.7+r,-10.1-r)||q(.6,2.2,-11.7+r,-10.1-r)}
var mCasa={};function bloco(k,x0,x1,y0,y1,z0,z1,c,e){var g=new T.BoxGeometry(x1-x0,y1-y0,z1-z0),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,X=(x0+x1)/2,Y=(y0+y1)/2,Z=(z0+z1)/2,q=e||1.5;for(var i=0;i<p.count;i++){var a=p.getX(i)+X,b=p.getY(i)+Y,d=p.getZ(i)+Z;if(Math.abs(n.getX(i))>.5)u.setXY(i,d/q,b/q);else if(Math.abs(n.getY(i))>.5)u.setXY(i,a/q,d/q);else u.setXY(i,a/q,b/q)}var id=k+(c||'');if(!mCasa[id]){mCasa[id]=mtx(k,1,1,c);mCasa[id].color.convertSRGBToLinear()}return mesh(g,mCasa[id],X,Y,Z,casa)}
function fazCasa(){var H=3.4,b=bloco,pu='#c9c0ea';
 // pisos
 b('parque',-2.6,-.6,-.1,0,-7.4,-4.77,'#f0c8b0',1.2);b('madeira',-3.4,1.4,-.1,0,-14.5,-7.4,'#e0c2b0',2);b('borracha',-8,-3.4,-.1,0,-14.5,-7.4,'#c9d4f0',1.8);b('parque',1.4,6,-.1,0,-14.5,-7.4,0,1.6);b('nuvemT',-8,6,H,H+.1,-14.5,-4.77,'#b8bcff',4);
 // corredor
 b('tijoloC',-2.72,-2.6,0,H,-7.4,-4.77,'#ffd9a0');b('tijoloC',-.6,-.48,0,H,-7.4,-4.77,'#ffd9a0');
 // frente das três salas
 b('castelo',-3.4,-2.6,0,H,-7.4,-7.28);b('castelo',-.6,1.4,0,H,-7.4,-7.28);b('castelo',-2.6,-.6,2.5,H,-7.4,-7.28);b('doce',-8,-3.4,0,H,-7.4,-7.28,pu);b('gelo',1.4,6,0,H,-7.4,-7.28,pu);
 // fundo e lados
 b('castelo',-3.4,-1.6,0,H,-14.62,-14.5);b('castelo',-.4,1.4,0,H,-14.62,-14.5);b('castelo',-1.6,-.4,2.3,H,-14.62,-14.5);b('doce',-8,-3.4,0,H,-14.62,-14.5,pu);b('gelo',1.4,6,0,H,-14.62,-14.5,pu);b('doce',-8.12,-8,0,H,-14.5,-7.4,pu);b('gelo',6,6.12,0,H,-14.5,-7.4,pu);
 // paredes do meio, com passagem
 [[-3.46,'castelo','doce'],[1.4,'gelo','castelo']].forEach(function(q){[[0,q[2]],[1,q[1]]].forEach(function(l){var x=q[0]-.03+l[0]*.06;b(l[1],x,x+.06,0,H,-14.5,-11.7,l[1]==='castelo'?0:pu);b(l[1],x,x+.06,0,H,-10.1,-7.4,l[1]==='castelo'?0:pu);b(l[1],x,x+.06,2.4,H,-11.7,-10.1,l[1]==='castelo'?0:pu)})});
 var cr=mL('#fff3e0');[[-3.43,-11.7],[-3.43,-10.1],[1.43,-11.7],[1.43,-10.1]].forEach(function(q){mesh(cx(.24,2.42,.1,.02),cr,q[0],1.2,q[1],casa)});[-3.43,1.43].forEach(function(x){mesh(cx(.24,.14,1.8,.02),cr,x,2.43,-10.9,casa)});[-2.6,-.6].forEach(function(x){mesh(cx(.1,2.5,.24,.02),cr,x,1.25,-7.34,casa)});
 // porta da rua
 rua=new T.Group();rua.position.set(-1.6,0,-14.52);casa.add(rua);mesh(cx(1.2,2.3,.08,.02),mtx('ponte',.9,.62),.6,1.15,0,rua);mesh(esf(.06),mL('#ffd23f'),1.05,1.08,.1,rua);mesh(new T.PlaneGeometry(3,3),new T.MeshBasicMaterial({color:'#1a2158'}),-1,1.5,-15.4,casa);
 function placa(t,x,y,z,ry){var p=mesh(new T.PlaneGeometry(.95,.34),new T.MeshBasicMaterial({map:tela(384,138,function(g,w,h){g.fillStyle='#fff6d8';g.fillRect(0,0,w,h);g.lineWidth=12;g.strokeStyle='#e0567f';g.strokeRect(6,6,w-12,h-12);g.fillStyle='#3a2461';g.font='bold 58px sans-serif';g.textAlign='center';g.fillText(t,w/2,90)})}),x,y,z,casa);p.rotation.y=ry;p.castShadow=false}
 placa('MEU QUARTO',PX,2.72,-7.42,PI);placa('COZINHA',1.36,2.72,-10.9,-PI/2);placa('PAPAIS',-3.38,2.72,-10.9,PI/2);placa('SALA',-3.5,2.72,-10.9,-PI/2);placa('SALA',1.5,2.72,-10.9,PI/2);
 function p(id,x,z,ry,e,s){var f=MOVEIS.por[id];if(!f)return;var g=new T.Group();f.faz(g);g.scale.setScalar(e||1);g.position.set(x,0,z);g.rotation.y=ry;casa.add(g);if(!s)bate(g)}
 // sala
 p('sofa',.75,-8.9,-PI/2,1.1);p('tv',-2.9,-8.9,PI/2,1.05);p('lareira',.45,-14.05,0,.95);p('planta',-3,-14,0,1.1);p('piano',-2.85,-12.9,PI/2,.85);
 mesh(cil(1.05,1.05,.03,36),mtx('glace',2,2),-.9,.015,-9.9,casa);
 // cozinha
 p('geladeira',5.5,-8,-PI/2,1.15);p('fogao',5.5,-9.1,-PI/2,1.1);p('pia',5.5,-10.2,-PI/2,1.1);p('mesa',3.6,-13,0,1);p('cadeira',3.6,-12.1,PI,1);p('sorvete',5.4,-13.9,0,1);p('pipoca',2,-14,0,1);p('balcao',2.6,-7.85,0,.95);
 // quarto dos pais
 p('casal',-6.6,-13.2,0,1.05);p('guarda',-7.5,-9.4,PI/2,1.05);p('espelho',-4.1,-14.1,0,1.05);p('abajur',-4.95,-14,0,1);p('banheira2',-5.2,-7.95,PI,.85);
 // caminha do cachorro
 mesh(new T.TorusGeometry(.5,.14,12,28),mL('#e5383b'),.55,.13,-11.9,casa).rotation.x=PI/2;mesh(cil(.5,.5,.1,26),mL('#fff3e0'),.55,.07,-11.9,casa);
 cao=fazCao();cao.g.position.set(.55,0,-11.9);casa.add(cao.g)}
// o cachorro caramelo
function fazCao(){var g=new T.Group(),c=mL('#d9964a'),d=mL('#a8682c'),w=mL('#fff3e0'),p=mL('#1c1020'),c0=new T.Group(),o={g:g,est:'dorme',s:0,la:0,pas:0};g.add(c0);var b=mesh(esf(.2),c,0,.36,0,c0);b.scale.set(.85,.85,1.45);mesh(esf(.15),w,0,.33,.17,c0).scale.set(.85,.9,.8);
 var h=new T.Group();h.position.set(0,.56,.3);c0.add(h);mesh(esf(.17),c,0,0,0,h);var f=mesh(esf(.1),w,0,-.045,.13,h);f.scale.set(.9,.75,1.1);mesh(esf(.035),p,0,-.01,.235,h);o.boca=mesh(esf(.05),mL('#e0566f'),0,-.11,.15,h);o.boca.scale.set(.8,.7,1);o.olhos=[-1,1].map(function(l){var e=mesh(esf(.026),p,l*.07,.045,.145,h);var r=mesh(esf(.09),d,l*.16,.02,-.02,h);r.scale.set(.45,1.25,.75);r.rotation.z=l*.25;return e});
 mesh(new T.TorusGeometry(.13,.025,8,20),mL('#e5383b'),0,.47,.22,c0).rotation.x=1.1;mesh(esf(.035),mL('#ffd23f'),0,.37,.33,c0);
 o.pes=[[-1,1],[1,1],[-1,-1],[1,-1]].map(function(q){var l=new T.Group();l.position.set(q[0]*.1,.3,q[1]*.18);c0.add(l);mesh(cil(.045,.04,.28,12),c,0,-.14,0,l);mesh(esf(.055),w,0,-.27,.02,l);return l});
 o.rabo=new T.Group();o.rabo.position.set(0,.45,-.27);c0.add(o.rabo);var t=mesh(cil(.02,.04,.3,10),c,0,.13,-.05,o.rabo);t.rotation.x=-1.25;t.position.set(0,.05,-.14);t.scale.y=.8;o.h=h;o.c=c0;
 o.bal=new T.Sprite(new T.SpriteMaterial({depthTest:false,transparent:true}));o.bal.scale.set(.55,.34,1);o.bal.position.y=1.05;g.add(o.bal);o.tx={};[['dorme','Zzz','#8fe0ff'],['ouve','?','#ffd23f'],['late','AU!','#ff5d6c'],['amigo','♥','#ff8fc4']].forEach(function(q){o.tx[q[0]]=tela(160,100,function(x){x.fillStyle=q[2];x.beginPath();x.roundRect(6,6,148,88,34);x.fill();x.fillStyle='#2b1a4a';x.font='bold 56px sans-serif';x.textAlign='center';x.fillText(q[1],80,70)})});return o}
var LUGC=[[-7.3,-11.3,'tesouro'],[-5.2,-9.3,'moeda'],[-4.3,-12.9,'moeda'],[4.6,-11.4,'osso'],[2.3,-12.2,'moeda'],[4.2,-8.4,'biscoito'],[-.9,-9.9,'moeda'],[-.9,-12.6,'estrela'],[3.6,-10.6,'estrela'],[-5,-11.6,'estrela']];
function comecaSaida(){J.saiu=1;J.casa=300;J.cp=0;casa.visible=true;corr.visible=false;M.f='saida';M.t=99;J.quemSai=FAM.pai&&R()<.5?'pai':'mae';rua.rotation.y=0;cao.est='dorme';cao.s=0;cao.g.position.set(.55,0,-11.9);cao.g.rotation.y=-2.2;sfx.fecha();setTimeout(sfx.carro,600);aviso('Eles saíram por 5 minutinhos! Explore a casa!',3.2);LUGC.forEach(function(q){var g=fazItem(q[2]);g.position.set(q[0],0,q[1]);g.casa=1;cena.add(g);itens.push(g)});botoes()}
function limpaCasa(){casa.visible=false;corr.visible=true;itens=itens.filter(function(g){if(g.casa)cena.remove(g);return !g.casa});luzC.distance=8;luzC.position.set(PX+.2,2.1,ZF+.7)}
function regraSaida(dt){var a=J.casa;J.casa-=dt*300/SAI;if(a>60&&J.casa<=60){sfx.carro();aviso('O carro chegou! Volte pro quarto!',2.4)}if(a>120&&J.casa<=120)aviso('Faltam 2 minutos!',1.3);cachorro(dt);
 if(J.casa<=0){J.casa=0;if(J.fora&&pl.z<-4.55){M.q=J.quemSai;quem=FAM[M.q]||mae;quem.g.visible=true;var dx=-1-pl.x,dz=-14-pl.z,l=Math.hypot(dx,dz)||1,k=Math.min(3.2,l);quem.g.position.set(pl.x+dx/l*k,0,pl.z+dz/l*k);M.lado='rua';pegou();fim.tarde=1;return}limpaCasa();sfx.fecha();marca();M.f='passos';M.q=J.quemSai;M.lado='porta';M.dur=M.t=3.2;aviso('Eles voltaram! Esconda!',1.5)}}
function cachorro(dt){var c=cao,p=c.g.position,dx=pl.x-p.x,dz=pl.z-p.z,d=Math.hypot(dx,dz),perto=J.fora&&pl.z<-5&&d<2.7,mexe=J.mov||0,seg=false;if(c.la>0)c.la-=dt;
 if(c.est==='amigo')seg=J.fora&&pl.z<-4.6&&d>1.1;
 else if(perto){c.s=Math.max(0,c.s+dt*(mexe>.6?(3.2-d)*.42:mexe>.1?(2-d)*.16:-.35));if(c.est==='dorme'&&c.s>.3){c.est='ouve';sfx.hum()}if(c.s>=1&&c.la<=0){c.est='late';c.la=3.4;c.s=.55;J.casa=Math.max(5,J.casa-40);sfx.au();aviso('AU AU! Menos 40 segundos!',1.5)}}
 else{c.s=Math.max(0,c.s-dt*.3);if(c.est!=='dorme'&&c.s<=0)c.est='dorme'}
 if(c.est==='late'&&perto&&d>1.3)seg=true;if(seg){var v=dt*(c.est==='amigo'?2.1:1.1),x=p.x+dx/d*v,z=p.z+dz/d*v;if(livre(x,p.z,.18))p.x=x;if(livre(p.x,z,.18))p.z=z;c.pas+=dt*11}c.seg=seg;
 if(c.est!=='dorme'){var al=Math.atan2(dx,dz),q=al-c.g.rotation.y;c.g.rotation.y+=Math.atan2(Math.sin(q),Math.cos(q))*Math.min(1,dt*6)}}
function animaCao(dt){if(!casa.visible||!cao)return;var c=cao,d=c.est==='dorme',l=c.est==='late'&&c.la>2;c.c.position.y+=((d?-.2:l?Math.abs(Math.sin(t0*13))*.07:0)-c.c.position.y)*Math.min(1,dt*9);c.h.position.y+=((d?.42:.56)-c.h.position.y)*Math.min(1,dt*8);c.h.rotation.x=d?.25+Math.sin(t0*1.6)*.03:l?-.35+Math.sin(t0*26)*.15:c.est==='ouve'?-.1:0;c.h.rotation.z=c.est==='ouve'?.3:0;c.olhos.forEach(function(e){e.scale.y=d?.18:1});c.boca.visible=l||c.est==='amigo';c.rabo.rotation.z=d?0:Math.sin(t0*(c.est==='amigo'?20:10))*.6;c.pes.forEach(function(p,i){p.rotation.x=d?(i<2?-1.4:1.4):c.seg?Math.sin(c.pas+(i%3?PI:0))*.6:0});c.bal.material.map=c.tx[c.est];c.bal.visible=c.est!=='amigo'||Math.sin(t0*1.5)>0;c.bal.position.y=(d?.85:1.1)+Math.sin(t0*3)*.03;rua.rotation.y=fim&&fim.tarde?1.3:0;
 luzC.distance=11;luzC.intensity=.95;luzC.position.set(pl.z<-5?pl.x*.6-.5:PX,2.7,pl.z<-5?Math.min(-8.6,pl.z-.8):-6.5);if(!fim){luzF.position.set(pl.x,2,pl.z-.6);luzF.intensity=pl.z<-4.6?.5:0}}
/* ---------- joguinho da telinha: duas fitas ---------- */
var mini,fita=0,temFita=false;try{temFita=localStorage.getItem('escondido-fita')==='1'}catch(e){}
function zeraMini(){mini={y:fita?55:0,v:0,ob:[],mo:[],fx:[],px:1.2,d:0,tonto:0,t:0,pulos:0,combo:0,sup:0,mundo:0,nome:2}}zeraMini();
var MUNDO=[{n:'Campo',c:['#58c8f5','#d6f6ff'],m:'#8edb7c',g:'#5dbb55',t:'madeira'},{n:'Mundo Doce',c:['#ff9ccf','#ffe9f4'],m:'#f7b6dc',g:'#ff6fb0',t:'biscoito'},{n:'Castelo',c:['#241a5e','#6a4bc0'],m:'#3b2a86',g:'#7d6ad0',t:'tijolo'},{n:'Mundo Gelatina',c:['#0f7d6b','#b6ffd9'],m:'#2fae7c',g:'#7dff6a',t:'gelatina'}],PAT={};
MUNDO.forEach(function(w){var i=new Image();i.onload=function(){var c=document.createElement('canvas');c.width=c.height=72;c.getContext('2d').drawImage(i,0,0,72,72);PAT[w.t]=mg.createPattern(c,'repeat')};i.src=TEXN[w.t]});
function pula(){if(!J.on||J.esc||J.fora||mini.tonto>0)return;var m=mini;if(fita){m.v=128;sfx.jato();vg.dedo.position.y=.05;return}if(m.y<=2)m.pulos=0;if(m.pulos<2){m.v=m.pulos?225:255;m.pulos++;sfx.pulo(m.pulos);vg.dedo.position.y=.05;if(m.pulos===2)solta(62,126-m.y,'#ffffff',5)}}
function solta(x,y,c,n){for(var i=0;i<n;i++)mini.fx.push({x:x,y:y,a:(R()-.5)*120,b:-R()*110,t:.5,c:c})}
function bateu(y){var m=mini;if(m.sup>0){solta(62,126-y,'#ffd23f',8);J.pts+=5;sfx.moeda(4);return}m.tonto=.8;m.v=0;if(!fita)m.y=0;m.combo=0;J.pts=Math.max(0,J.pts-15);J.barulho+=1;sfx.bate();aviso('BIP! Fez barulho!',.9)}
function pegaEstrela(o){var m=mini;o.ok=1;m.combo++;J.pts+=12*(J.turbo>0?2:1)+Math.min(10,m.combo);sfx.moeda(Math.min(8,m.combo));solta(o.x,125-o.y,'#ffe04a',6);if(m.combo%6===0){m.sup=6;sfx.item();aviso('SUPER!',1.1)}}
function jogaMini(dt){var m=mini,v=(118+J.n*6)*(m.sup>0?1.25:1);m.t+=dt;vg.dedo.position.y+=(.075-vg.dedo.position.y)*Math.min(1,dt*12);m.fx.forEach(function(p){p.x+=p.a*dt;p.y+=p.b*dt;p.b+=260*dt;p.t-=dt});m.fx=m.fx.filter(function(p){return p.t>0});if(m.nome>0)m.nome-=dt;if(m.tonto>0){m.tonto-=dt;return}if(m.sup>0)m.sup-=dt;m.d+=v*dt;J.pts+=dt*(J.turbo>0?14:7);
 var w=Math.floor(m.d/1500)%4;if(w!==m.mundo){m.mundo=w;m.nome=2;sfx.item()}
 if(fita){m.v-=330*dt;m.y+=m.v*dt;if(m.y<0){m.y=0;m.v=0}if(m.y>112){m.y=112;m.v=0}}else{m.v-=760*dt;m.y=Math.max(0,m.y+m.v*dt);if(m.y===0&&m.v<0){m.v=0;m.pulos=0}}
 m.px-=dt;if(m.px<=0){m.px=Math.max(.95,1.5-J.n*.05)+R()*.8;
  if(fita){var q=8+R()*96;m.ob.push({x:345,k:'pedra',y:q,g:R()*6});m.mo.push({x:345+55,y:q>55?20+R()*20:70+R()*25})}
  else{var k=w>0&&R()<.3?'meia':R()<.25&&J.n>1?'duplo':'chinelo';m.ob.push({x:345,k:k,y:k==='meia'?52:0});if(R()<.8){var h=k==='meia'?6:R()<.5?62:20,x0=345+(k==='meia'||R()<.5?0:80);for(var i=0;i<3;i++)m.mo.push({x:x0+(i-1)*24,y:h-(h>40&&i!==1?10:0)})}}}
 m.ob.forEach(function(o){o.x-=v*dt*(fita?1.1:1);if(o.ok)return;var dx=Math.abs(o.x-62),hit=fita?dx<24&&Math.abs(o.y-m.y)<23:o.k==='meia'?dx<17&&m.y>24&&m.y<74:dx<(o.k==='duplo'?27:17)&&m.y<17;if(hit){o.ok=1;bateu(fita?m.y:0)}});
 m.mo.forEach(function(o){o.x-=v*dt;if(!o.ok&&(m.sup>0?Math.abs(o.x-62)<48:Math.abs(o.x-62)<20&&Math.abs(o.y-m.y-(fita?0:14))<24))pegaEstrela(o);else if(!o.ok&&!o.fo&&o.x<30){o.fo=1;m.combo=0}});m.ob=m.ob.filter(function(o){return o.x>-40});m.mo=m.mo.filter(function(o){return o.x>-20&&!o.ok})}
function chinelo(g,x){g.save();g.translate(x,141);g.rotate(-.18);g.fillStyle='#3b1f5c';g.beginPath();g.ellipse(0,-7,17,8,0,0,7);g.fill();g.fillStyle='#ff5d8f';g.beginPath();g.ellipse(0,-9,15,6,0,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.arc(-4,-9,9,PI*1.05,PI*1.95);g.stroke();g.restore()}
function pintaMini(){var g=mg,m=mini,i,x,w=MUNDO[m.mundo],k=g.createLinearGradient(0,0,0,MH);
 if(fita){k.addColorStop(0,['#0c0a2e','#2a0c3e','#062a3a','#33110c'][m.mundo]);k.addColorStop(1,['#3c2a8c','#8a2f86','#1b7f8c','#a84a26'][m.mundo]);g.fillStyle=k;g.fillRect(0,0,MW,MH);g.fillStyle='#fff';for(i=0;i<34;i++){x=((i*97-m.d*(.1+i%3*.14))%340+340)%340;g.globalAlpha=.5+.5*Math.sin(m.t*3+i);g.fillRect(x,(i*53)%176,1.5+i%3,1.5+i%3)}g.globalAlpha=1;x=((230-m.d*.05)%460+460)%460-60;g.fillStyle=['#ff9d6b','#7fe0ff','#ffd23f','#b6ff8a'][m.mundo];g.beginPath();g.arc(x,58,30,0,7);g.fill();g.strokeStyle='#fff8';g.lineWidth=5;g.beginPath();g.ellipse(x,58,48,11,-.3,0,7);g.stroke()}
 else{k.addColorStop(0,w.c[0]);k.addColorStop(1,w.c[1]);g.fillStyle=k;g.fillRect(0,0,MW,MH);if(m.mundo===2){g.fillStyle='#fff';for(i=0;i<22;i++)g.fillRect((i*71)%320,(i*37)%90,2,2);g.fillStyle='#fff2b8';g.beginPath();g.arc(265,38,16,0,7);g.fill()}else{g.fillStyle='#fffc';for(i=0;i<4;i++){x=((i*105-m.d*.15)%420+420)%420-50;g.beginPath();g.arc(x,42+i%2*20,12,0,7);g.arc(x+14,38+i%2*20,15,0,7);g.arc(x+30,43+i%2*20,11,0,7);g.fill()}}
  g.fillStyle=w.m;for(i=0;i<5;i++){x=((i*100-m.d*.4)%500+500)%500-80;if(m.mundo===2){g.fillRect(x-26,84,52,60);for(var a=0;a<3;a++)g.fillRect(x-26+a*20,74,12,12)}else{g.beginPath();g.arc(x,160,58,PI,0);g.fill()}}
  g.save();g.translate(-(m.d%72),141);g.fillStyle=PAT[w.t]||w.g;g.fillRect(0,0,MW+80,40);g.restore();g.fillStyle=w.g;g.fillRect(0,137,MW,8);g.fillStyle='#fff6';g.fillRect(0,137,MW,2)}
 m.mo.forEach(function(o){var p=Math.sin(m.t*6+o.x*.03)*1.5;estrela(g,o.x,126-o.y+p,11,'#b87a00');estrela(g,o.x,125-o.y+p,8.5,'#ffe04a')});
 m.ob.forEach(function(o){if(o.k==='pedra'){g.save();g.translate(o.x,126-o.y);g.rotate(m.t*2+o.g);g.fillStyle='#4a3550';g.beginPath();for(i=0;i<9;i++)g.lineTo(Math.cos(i*.7)*(i%2?16:13),Math.sin(i*.7)*(i%2?16:13));g.fill();g.fillStyle='#8b6f92';g.beginPath();g.arc(-2,-2,9,0,7);g.fill();g.fillStyle='#4a3550';g.beginPath();g.arc(2,-4,2.5,0,7);g.arc(-5,2,2,0,7);g.fill();g.restore()}
  else if(o.k==='meia'){var q=Math.sin(m.t*14)*6;g.save();g.translate(o.x,126-o.y-14);g.fillStyle='#fff';g.beginPath();g.ellipse(6,-6-q*.3,5,11,.5+q*.06,0,7);g.fill();g.fillStyle='#3b1f5c';g.beginPath();g.roundRect(-3,-13,17,20,5);g.roundRect(-16,-2,30,15,7);g.fill();g.fillStyle='#43c6f0';g.beginPath();g.roundRect(-1,-11,13,18,4);g.roundRect(-14,0,26,11,5);g.fill();g.fillStyle='#fff';g.fillRect(-1,-11,13,4);g.fillStyle='#3b1f5c';g.beginPath();g.arc(-8,4,1.8,0,7);g.fill();g.restore()}
  else{if(o.k==='duplo'){chinelo(g,o.x-12);chinelo(g,o.x+13)}else chinelo(g,o.x)}});
 g.save();g.translate(62,126-m.y);if(m.sup>0){g.strokeStyle='hsl('+m.t*500%360+',100%,65%)';g.lineWidth=4;g.beginPath();g.arc(0,0,27+Math.sin(m.t*12)*2,0,7);g.stroke()}
 if(fita){g.rotate(m.tonto>0?Math.sin(m.t*30)*.3:Math.max(-.4,Math.min(.4,-m.v*.0025)));g.fillStyle=m.t*12%2<1?'#ffd23f':'#ff7a1a';g.beginPath();g.moveTo(-22,-6);g.lineTo(-36-(m.v>0?10:0),0);g.lineTo(-22,6);g.fill();g.fillStyle='#3b1f5c';g.beginPath();g.ellipse(0,0,29,16,0,0,7);g.fill();g.fillStyle='#ff5d6c';g.beginPath();g.ellipse(0,0,27,14,0,0,7);g.fill();g.fillStyle='#bfeaff';g.beginPath();g.arc(5,-4,13,0,7);g.fill();hams(g,5,-3,.42)}
 else{g.rotate(m.tonto>0?Math.sin(m.t*30)*.3:m.pulos===2?-m.t*14:m.y>0?-.16:Math.sin(m.d*.08)*.06);if(m.y<=0){g.fillStyle='#d97f2f';[0,PI].forEach(function(a){g.beginPath();g.ellipse(Math.sin(m.d*.12+a)*9,16,6,3.5,0,0,7);g.fill()})}hams(g,0,0,.72)}g.restore();
 m.fx.forEach(function(p){g.globalAlpha=Math.min(1,p.t*3);g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,3,0,7);g.fill()});g.globalAlpha=1;
 g.textAlign='center';g.lineWidth=4;g.strokeStyle='#3b1f5c';g.fillStyle='#fff';function tx(s,x,y,f){g.font='bold '+f+'px sans-serif';g.strokeText(s,x,y);g.fillText(s,x,y)}g.lineJoin='round';if(m.tonto>0)tx('AI!',62,88,22);if(m.nome>0)tx(fita?['Espaço','Nebulosa','Planeta Água','Planeta Fogo'][m.mundo]:w.n,160,78,24);if(m.combo>1)tx('x'+m.combo,292,24,19);g.textAlign='left';tx(Math.floor(J.pts)+' pontos',10,24,17);mt.needsUpdate=true}
/* ---------- itens do quarto ---------- */
var ITEM={estrela:['Estrela do alto! +30 pontos',.2],osso:['Osso! O Caramelo virou seu amigo!',.2],tesouro:['Tesouro dos pais! +100 pontos',.2],fita:['Fita nova: Foguete! Volte pra cama e troque o jogo!',.2],biscoito:['Biscoito! O sono foi embora!',.3],moeda:['Moeda! +20 pontos',.34],pilha:['Pilha! Pontos em dobro!',.16],relogio:['Relógio! A noite andou 30 minutos!',.2],pantufa:['Pantufa! A mamãe vai demorar mais!',.2]};
function mL(c,o){var m=mat(c,o);m.color.convertSRGBToLinear();return m}
var itens=[],LUG=[[-2.2,-3],[-2.1,-1.5],[-.6,-1.9],[.5,-2.6],[1.2,-1.6],[2.3,-2.6],[2.2,-1],[2.1,.4],[2.1,2.7],[2.7,3.2],[-2.3,.2],[-2.6,1.7],[-2.2,2.9],[-2.9,3.9],[.6,-3.9]];
function fazItem(k){var g=new T.Group(),a=new T.Group();g.add(a);a.position.y=.55;
 if(k==='biscoito'){var b=mesh(cil(.17,.17,.06,28),mtx('biscoito',1,1),0,0,0,a);b.rotation.x=PI/2}
 if(k==='moeda'){mesh(cil(.15,.15,.045,28),mL('#ffc52e'),0,0,0,a).rotation.x=PI/2;[-1,1].forEach(function(l){mesh(cil(.09,.09,.01,5),mL('#fff0a0'),0,0,l*.025,a).rotation.x=PI/2})}
 if(k==='pilha'){mesh(cil(.08,.08,.22),mL('#3fae5a'),0,-.03,0,a);mesh(cil(.081,.081,.08),mL('#ffc52e'),0,.1,0,a);mesh(cil(.03,.03,.04),mL('#d5d9e6'),0,.16,0,a)}
 if(k==='relogio'){mesh(cil(.16,.16,.08,28),mL('#ff5d6c'),0,0,0,a).rotation.x=PI/2;mesh(cil(.13,.13,.09,28),mL('#ffffff'),0,0,0,a).rotation.x=PI/2;[-1,1].forEach(function(l){mesh(cx(.018,.1,.01,.004),mL('#2a1a3d'),0,.04,l*.05,a);mesh(cx(.07,.018,.01,.004),mL('#2a1a3d'),.03,0,l*.05,a);mesh(esf(.055,14),mL('#ffc52e'),l*.1,.16,0,a)})}
 if(k==='estrela'){var es=new T.Shape();for(var i=0;i<10;i++){var q=i%2?.09:.2,w=i*PI/5;es[i?'lineTo':'moveTo'](Math.sin(w)*q,Math.cos(w)*q)}mesh(new T.ExtrudeGeometry(es,{depth:.05,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2}),mL('#ffd23f'),0,0,-.025,a)}
 if(k==='osso'){mesh(cil(.035,.035,.24,12),mL('#fff3e0'),0,0,0,a).rotation.z=PI/2;[-1,1].forEach(function(l){[-1,1].forEach(function(u){mesh(esf(.05,14),mL('#fff3e0'),l*.13,u*.035,0,a)})})}
 if(k==='tesouro'){mesh(cx(.36,.2,.24,.03),mtx('madeira',3,3),0,-.04,0,a);mesh(cx(.38,.1,.26,.04),mL('#ffc52e'),0,.1,0,a);mesh(cx(.07,.09,.03,.01),mL('#ffe98a'),0,.03,.13,a)}
 if(k==='fita'){mesh(cx(.3,.26,.06,.02),mL('#7a4fe0'),0,0,0,a);[-1,1].forEach(function(l){mesh(cx(.22,.13,.01,.004),mL('#ffd23f'),0,.03,l*.033,a);mesh(new T.ConeGeometry(.035,.09,12),mL('#ff5d6c'),0,.04,l*.04,a)})}
 if(k==='pantufa'){[-1,1].forEach(function(l){var q=mesh(esf(.1),mL('#ff8fc4'),l*.11,0,0,a);q.scale.set(.85,.6,1.5);mesh(esf(.045,12),mL('#ffffff'),l*.11,.05,.06,a)})}
 var h=new T.Mesh(new T.RingGeometry(.2,.28,32),new T.MeshBasicMaterial({color:'#ffe98a',transparent:true,opacity:.75,side:T.DoubleSide,depthWrite:false}));h.rotation.x=-PI/2;h.position.y=.02;g.add(h);g.a=a;g.h=h;g.k=k;if(k==='estrela'){g.alto=1;h.material.color.set('#8fe0ff')}return g}
function livre(x,z,r){if(!dentro(x,z,r))return false;for(var i=0;i<BAT.length;i++){var b=BAT[i];if(x>b[0]-r&&x<b[1]+r&&z>b[2]-r&&z<b[3]+r)return false}return true}
function poeItens(){itens.forEach(function(g){cena.remove(g)});itens=[];J.pegos=0;var l=LUG.filter(function(q){return livre(q[0],q[1],.3)}).sort(function(){return R()-.5}),k=['biscoito','moeda',temFita?'moeda':'fita','pilha',R()<.5?'relogio':'pantufa','estrela','estrela'];k.forEach(function(n,i){if(!l[i])return;var g=fazItem(n);g.position.set(l[i][0],0,l[i][1]);cena.add(g);itens.push(g)})}
function pega(g){var k0=g.k;cena.remove(g);itens.splice(itens.indexOf(g),1);if(k0==='estrela')J.pts+=30;else if(g.casa)J.cp++;else J.pegos++;if(g.k==='tesouro')J.pts+=100;if(g.k==='osso'){cao.est='amigo';setTimeout(sfx.auau,500)}var k=g.k;if(k==='biscoito')J.sono=0;if(k==='moeda')J.pts+=20;if(k==='fita'){temFita=true;try{localStorage.setItem('escondido-fita','1')}catch(e){}}if(k==='pilha')J.turbo=20;if(k==='relogio')J.t+=DUR/18;if(k==='pantufa'){if(M.f==='longe')M.t+=7;else J.calma=7}
 sfx.item();aviso(ITEM[k][0],1.5);if(!g.casa&&k0!=='estrela'&&J.pegos===5){J.pts+=50;setTimeout(function(){if(J.on){aviso('Pegou tudo! +50 pontos',1.8);sfx.ganhou()}},1500)}}
/* ---------- andar pelo quarto ---------- */
var pl={x:0,z:0,a:0,c:0,y:0,v:0},joy={x:0,y:0},tecla={},C={x:0,y:1.82,z:2.75,a:0,c:-.13},ESC={armario:{n:'Entrar no armário',x:-2.95,z:-2.6,cam:[-3.05,1.3,-2.6,-.62,-.04]},mesa:{n:'Ir embaixo da mesa',x:2.85,z:-2.4,cam:[3.15,.6,-2.4,1.12,.14]}};
var escudo=new T.Mesh(new T.RingGeometry(1.02,1.14,48),new T.MeshBasicMaterial({color:'#5dffa0',transparent:true,opacity:.55,side:T.DoubleSide,depthWrite:false}));escudo.rotation.x=-PI/2;escudo.position.set(-2.75,.025,-4);quarto.add(escudo);
function noRobo(){return J.fora&&!J.esc&&pl.z>-4.6&&Math.hypot(pl.x+2.75,pl.z+4)<1.14}
function perto(){if(pl.x>-2.15&&pl.x<2.15&&pl.z>-1.65)return 'cama';if(pl.z<-4.6)return '';for(var k in ESC)if(Math.hypot(pl.x-ESC[k].x,pl.z-ESC[k].z)<.95)return k;return ''}
function sai(){if(!J.on||J.fora||J.esc)return;J.fora=true;J.onde='';pl.x=-1.95;pl.z=.6;if(!livre(pl.x,pl.z,.22)){pl.x=1.95}pl.a=.12;pl.c=-.12;pl.y=pl.v=0;sfx.cob();aviso(J.pegos?'Cuidado com os passos!':'Ande, pule e pegue os itens!',1.6);botoes()}
function acao(){if(!J.on)return;if(!J.fora){esconde(!J.esc);return}if(J.esc){J.esc=false;J.onde='';sfx.cob();botoes();return}var k=perto();if(!k){aviso(J.casa?'Volte pro quarto para se esconder!':'Chegue perto da cama, do armário ou da mesa!',1.5);return}if(k==='cama'){J.fora=false;esconde(true);return}J.esc=true;J.onde=k;pl.a=k==='mesa'?1.12:-.62;pl.c=0;sfx.mexe();botoes()}
var ultP='';function botoes(){var f=J.fora,e=J.esc,k=f&&!e?perto():'';ultP=k;$('sai').hidden=f||e;$('troca').hidden=f||e||!temFita;$('pul').textContent=fita&&!f?'Subir':'Pular';$('troca').textContent=fita?'Jogar Bolinha':'Jogar Foguete';$('pul').hidden=e;$('joy').hidden=!f||e;$('esc').textContent=e?(f?'Sair daqui':'Voltar a jogar'):f?(k==='cama'?'Esconder na cama':k?ESC[k].n:'Esconder'):'Esconder';$('esc').classList.toggle('on',e);$('esc').classList.toggle('longe',f&&!e&&!k);if(!f||e){J.robo=false;document.body.classList.remove('robo')}document.body.classList.toggle('dorme',e&&!f);document.body.classList.toggle('arm',e&&J.onde==='armario');document.body.classList.toggle('deb',e&&J.onde==='mesa')}
function troca(){if(!J.on||J.esc||J.fora||!temFita)return;fita=fita?0:1;zeraMini();mini.px=2;sfx.clique();botoes()}
function pulo(){if(!J.fora){pula();return}if(!J.on||J.esc||pl.y>0)return;pl.v=3.7;pl.y=.01;sfx.pulo()}
function cai(dt){if(pl.y<=0)return;pl.y+=pl.v*dt;pl.v-=9.8*dt;if(pl.y<=0){pl.y=pl.v=0;sfx.passo(.35,0);if(J.casa&&cao&&cao.est!=='amigo'&&pl.z<-5&&Math.hypot(pl.x-cao.g.position.x,pl.z-cao.g.position.z)<2.7)cao.s+=.3}}
function anda(dt){cai(dt);var x=joy.x+(tecla.KeyD?1:0)-(tecla.KeyA?1:0),y=joy.y+(tecla.KeyW||tecla.ArrowUp?1:0)-(tecla.KeyS||tecla.ArrowDown?1:0),l=Math.hypot(x,y);J.mov=Math.min(1,l)*(tecla.ShiftLeft||tecla.ShiftRight?.45:1);pl.a+=((tecla.ArrowLeft?1:0)-(tecla.ArrowRight?1:0))*dt*2.1;
 if(l>.12){if(l>1){x/=l;y/=l}if(tecla.ShiftLeft||tecla.ShiftRight){x*=.45;y*=.45;l*=.45}var v=2.5*dt,sn=Math.sin(pl.a),cs=Math.cos(pl.a),dx=(x*cs-y*sn)*v,dz=(-x*sn-y*cs)*v;if(livre(pl.x+dx,pl.z,.22))pl.x+=dx;if(livre(pl.x,pl.z+dz,.22))pl.z+=dz;J.and=(J.and||0)+dt*Math.min(1,l);if(J.and>.42){J.and=0;sfx.pe()}}
 for(var i=itens.length-1;i>=0;i--)if(Math.hypot(itens[i].position.x-pl.x,itens[i].position.z-pl.z)<(itens[i].alto?.75:.55)&&(!itens[i].alto||pl.y>.3))pega(itens[i]);if(perto()!==ultP)botoes();var nr=noRobo();if(nr!==J.robo){J.robo=nr;document.body.classList.toggle('robo',nr);if(nr){sfx.robo();aviso('Bip bop! Perto do robô ninguém te vê!',1.8)}}}
/* ---------- regras ---------- */
var J={fora:false,onde:'',sono:0,pegos:0,turbo:0,on:false,n:1,pts:0,t:0,esc:false,barulho:0,k:0},M,best=1;try{best=Math.max(1,parseInt(localStorage.getItem('escondido-noite'),10)||1)}catch(e){}
var DUR=100,avT=0;
function aviso(t,s){$('aviso').textContent=t;$('aviso').classList.add('on');avT=s||1.2}
function marca(){M={f:'longe',t:(J.n===1&&J.t<1?7:5+R()*5)*Math.max(.62,1-J.n*.05),som:0,k:0,lado:'porta',q:'mae'};if(J.calma){M.t+=J.calma;J.calma=0}}
function comeca(n){liga();J={fora:false,onde:'',sono:0,pegos:0,turbo:0,calma:0,on:true,n:n,pts:0,t:0,esc:false,barulho:0,k:0};if(cao)limpaCasa();J.casa=0;J.saiu=0;J.cp=0;J.quando=n===1?22:18+R()*30;zeraMini();marca();some();quem=mae;pe=0;fim=null;cena.background.set('#17153c');hemi.color.set('#a9b4ff');hemi.intensity=1.05;vg.visible=true;joy.x=joy.y=0;poeItens();esconde(false,true);
 $('menu').hidden=$('fim').hidden=true;$('hud').hidden=$('bts').hidden=$('linha').hidden=false;$('noite').textContent='Noite '+n;aviso(n===1?'Aguente até as 6 da manhã!':n===2?'Cuidado com a janela!':n===4?'Olho no pé da cama!':'Shhh...',2.2)}
function esconde(v,q){if(!J.on)return;J.esc=v;J.onde=v?'cama':'';botoes();if(!q)sfx.cob()}
var fim=null;
function pegou(){J.on=false;fim={t:0,tipo:'pego',q:M.q,de:quem.g.position.clone(),r:quem.g.rotation.y};quem.cara('brava');sfx.pego();var ca=Math.atan2(C.x-fim.de.x,C.z-fim.de.z);fim.a=ca;if(!J.fora){fim.a=0}aviso('TE PEGUEI!',2);document.body.classList.remove('dorme','arm','deb','robo');$('bts').hidden=$('joy').hidden=true}
function acaba(tipo){J.on=false;document.body.classList.remove('dorme','arm','deb','robo');$('bts').hidden=$('joy').hidden=true;fim={t:0,tipo:tipo};if(tipo==='ganhou'){sfx.ganhou();if(J.n+1>best){best=J.n+1;try{localStorage.setItem('escondido-noite',best)}catch(e){}}aviso('6 horas! Você venceu!',2)}else{sfx.ufa();aviso('Zzz... Zzz...',2)}}
function mostraFim(){fim.ok=1;$('hud').hidden=$('linha').hidden=true;$('fim').hidden=false;var g=fim.tipo==='ganhou';$('ft').textContent=g?'Você venceu!':fim.tarde?'Não deu tempo!':fim.tipo==='pego'?NOME[fim.q]+' te viu!':'Você dormiu!';
 var rec=0;try{rec=+localStorage.getItem('escondido-recorde')||0}catch(e){}var pt=Math.floor(J.pts),novo=pt>rec;if(novo)try{localStorage.setItem('escondido-recorde',pt)}catch(e){}
 $('fp').textContent=(g?'Passou da hora e ninguém percebeu!':fim.tarde?(fim.q==='pai'?'O papai voltou':'A mamãe voltou')+' da rua e você estava fora do quarto.':fim.tipo==='pego'?['O videogame ficou de castigo em cima da geladeira.',fim.q==='pai'?'Ele disse: "Agora é a minha vez de jogar!"':'Ela disse: "Já pra cama!"','Nada de joguinho até amanhã.'][Math.floor(R()*3)]:'Ficou escondido tempo demais e pegou no sono. Jogue ou ande para acordar!')+' Você fez '+pt+' pontos e pegou '+J.pegos+' de 5 itens.'+(novo?' Novo recorde!':' Recorde: '+rec+'.');
 $('fb').textContent=g?'Noite '+(J.n+1):'Tentar de novo';$('fb').focus()}
// a mamãe: longe → passos → olha → some
function lugar(){var n=J.n,r=R();M.q='mae';if(n>=2&&r<.1)return 'gato';if(n>=4&&r<.35)return 'cama';if(n>=2&&r<.58)return 'janela';if(FAM.pai&&n>=2&&R()<.5)M.q='pai';return 'porta'}
function tocaMae(dt){var n=J.n;if(M.f==='saida'){J.barulho=0;regraSaida(dt);return}if(!J.saiu&&J.t>J.quando&&M.f==='longe'&&cao){comecaSaida();return}M.t-=dt;
 if(M.f==='longe'){if(J.barulho){M.t-=J.barulho*2;J.barulho=0}if(M.t<=0){M.f='passos';M.lado=lugar();M.dur=M.t=Math.max(1.25,2.9-n*.22);M.som=0;if(M.q!=='mae')M.dur=M.t=Math.max(1.35,M.t);M.som=0}}
 else if(M.f==='passos'){M.som-=dt;var p=1-M.t/M.dur;if(M.lado==='janela'){if(M.som<=0){M.som=.62;sfx.vidro();aviso('Tec, tec... na janela!',.6)}}else if(M.lado==='cama'){pe=.4+p*.6;if(M.som<=0){M.som=.34;sfx.mexe();aviso('O pé da cama mexeu!',.5)}}else if(M.som<=0){if(M.q==='pai'){M.som=.58;sfx.passao(.5+p*.5);aviso(p<.5?'tum... tum...':'TUM! TUM!',.5)}else{M.som=.46;sfx.passo(.35+p*.65,-.4);aviso(p<.5?'toc... toc...':'TOC! TOC!',.42)}}
  if(M.t<=0){M.f='olha';M.dur=M.t=M.lado==='gato'?2.6:1.7+R()*1.5;M.visto=0;pe=0;if(M.lado==='gato'){sfx.porta();gato.visible=true;setTimeout(sfx.miau,500);aviso('Ufa, é só o gato!',1.6)}else{quem=FAM[M.q]||mae;quem.g.visible=true;quem.cara('curiosa');quem.pose=M.lado;quem.novo=1;if(M.lado==='porta')sfx.porta();else sfx.mexe()}}}
 else if(M.f==='olha'){if(M.lado!=='gato'&&M.dur-M.t>.22){if(!J.esc&&!noRobo()){M.visto+=dt;if(M.visto>.24){pegou();return}}else{M.visto=0;if(!M.fala&&M.dur-M.t>.5){M.fala=1;aviso((noRobo()?['Que robô bonito!','Só o robô aqui...','Bip bop? Ah, é o robô.']:J.fora?['Ué... cadê você?','Deve estar no banheiro...','Que quarto quieto...']:['Hmm... está dormindo.','Que silêncio...','Dormiu, que fofo!'])[Math.floor(R()*3)],1.1)}}}
  if(M.t<=0){M.f='some';M.t=.5;if(M.lado==='porta'||M.lado==='gato')sfx.fecha();if(M.lado!=='gato'&&J.esc)sfx.ufa()}}
 else if(M.f==='some'&&M.t<=0){mae.g.visible=gato.visible=false;var l=M.lado;marca();if(n>=3&&l==='porta'&&R()<.3)M.t=.9}}
var abre=0,sobe=0;
function poeMae(dt){var ol=M&&(M.f==='olha'),l=M&&M.lado,pt=l==='porta'||l==='gato',alvo=ol?1:0,pass=M&&M.f==='passos'&&pt?1-M.t/M.dur:0;
 if(fim&&fim.tipo==='pego'){alvo=sobe>.5?1:sobe;ol=true}
 var v=Math.min(1,dt*11);abre+=((ol&&pt||casa.visible?1:0)-abre)*v;sobe+=((ol?1:0)-sobe)*v;porta.rotation.y=abre*1.35;luzC.intensity=abre*1.5;animaCao(dt);
 fresta.material.opacity=.3+pass*.7;brilhoP.material.opacity=pass*.55+abre*.5;
 if(pass>.15){fresta.scale.x=1;fresta.material.color.set(Math.sin(t0*13)>.1?'#ffb040':'#5a2c08')}else fresta.material.color.set('#ffb040');
 if(!quem||!quem.g.visible&&!gato.visible||fim&&fim.tipo==='pego')return;var g=quem.g,s=Math.sin(t0*2.6);
 if(l==='porta'){g.position.set(PX+.22-(1-sobe)*.6,0,ZF-.42+sobe*.25);g.rotation.set(0,.12,-.05*sobe);luzF.position.set(PX+.5,1.9,ZF+1.5)}
 else if(l==='janela'){g.position.set(JX-.05,.12-(1-sobe)*1.5,ZF-.52);g.rotation.set(0,-.12,.03*s);luzF.position.set(JX,1.9,ZF+1.3)}
 else if(l==='cama'){g.position.set(0,-.1-(1-sobe)*1.9,-1.22);g.rotation.set(0,0,.03*s);luzF.position.set(.3,1.9,.3)}
 luzF.intensity=l==='gato'?.3:sobe*.85;if(g.visible){quem.anima(dt,quem.novo);quem.novo=0}if(l==='gato'){var q=Math.min(1,(M.f==='olha'?1-M.t/M.dur:1)*1.6);gato.position.set(-1.1+q*1.5,1.04-(1-sobe)*.9+Math.abs(Math.sin(t0*9))*.04,-.68);gato.rotation.y=q<1?1.1:.1;gato.rabo.rotation.z=Math.sin(t0*6)*.4}}
/* ---------- laço ---------- */
var escC=0,vgE=0,t0=0,ant=0,esc=0,olX=0,olY=0,grilo=3,portrait=1;
function tam(){var w=innerWidth,h=innerHeight;rd.setPixelRatio(Math.min(devicePixelRatio||1,w*h>9e5?1.5:2));rd.setSize(w,h,false);cam.aspect=w/h;cam.fov=w/h<.8?76:w/h<1.2?68:60;cam.updateProjectionMatrix();portrait=Math.min(1,cam.aspect*Math.tan(cam.fov*PI/360)/.62)}
function regra(dt){if(!J.casa)J.t+=dt;if(J.turbo>0)J.turbo-=dt;if(J.fora){if(!J.esc)anda(dt)}else if(!J.esc)jogaMini(dt);J.sono=Math.max(0,Math.min(1,J.sono+(J.esc||noRobo()?dt/(J.fora?17:13):-dt/7)));tocaMae(dt);if(!J.on)return;if(J.sono>=1)acaba('dormiu');else if(J.t>=DUR)acaba('ganhou')}
function passo(dt){t0+=dt;
 if(J.on)regra(dt);
 grilo-=dt;if(grilo<0){grilo=2+R()*3;if(J.on&&M.f==='longe')sfx.grilo()}
 if(avT>0){avT-=dt;if(avT<=0)$('aviso').classList.remove('on')}
 esc+=((J.esc&&J.on?1:0)-esc)*Math.min(1,dt*13);poeMae(dt);ondaCob(t0);itens.forEach(function(g,i){g.a.rotation.y=t0*2+i;g.a.position.y=(g.alto?2.05:.55)+Math.sin(t0*2.5+i)*.06;g.h.scale.setScalar(1+Math.sin(t0*4+i)*.1)});var fo=(escudo.material.opacity=J.robo?.95:.4+Math.sin(t0*3)*.15,J.fora)?1:0,guarda=fo||esc;escC+=((J.esc&&J.on&&!fo?1:0)-escC)*Math.min(1,dt*13);vgE+=(guarda-vgE)*Math.min(1,dt*13);
 var s=portrait,menu=!$('menu').hidden;vg.scale.setScalar(s);vg.position.set(Math.sin(t0*1.1)*.006,(-.33-.11*(1-s))-vgE*.95+Math.sin(t0*1.7)*.006,-.98);vg.rotation.set(-.16,0,Math.sin(t0*.9)*.012);capa.position.y=-1.95+escC*1.14;capa.rotation.x=-.12;luzV.intensity=.5*(1-vgE);
 var A;if(fo&&!fim)A=J.esc?ESC[J.onde].cam.slice():[pl.x,1.38+pl.y+Math.sin((J.and||0)*15)*.025,pl.z,pl.a,pl.c];else if(fo&&fim&&fim.tipo==='pego')A=[C.x,1.5,C.z,fim.a,-.04];else if(fo)A=[C.x,C.y,C.z,C.a,C.c];else A=[olX*.12,1.82-escC*.2,2.75,-olX*.07,-.13-olY*.03+escC*.03];
 if(fo&&J.esc&&!fim){A[3]+=olX*-.1}var vC=Math.min(1,dt*(fo&&!J.esc&&!fim&&Math.hypot(C.x-pl.x,C.z-pl.z)<.5?30:8));C.x+=(A[0]-C.x)*vC;C.y+=(A[1]-C.y)*vC;C.z+=(A[2]-C.z)*vC;var dA=A[3]-C.a;dA=Math.atan2(Math.sin(dA),Math.cos(dA));C.a+=dA*vC;C.c+=(A[4]-C.c)*vC;cam.position.set(C.x,C.y,C.z);cam.rotation.set(C.c,C.a,0,'YXZ');
 if(menu){vg.position.y=.02;if(innerWidth/innerHeight<.8)vg.position.y=-.02;cam.rotation.x=-.2;
  vg.visible=false;cam.rotation.x=-.34;if(mae){mae.g.visible=true;mae.hum='curiosa';mae.pose='porta';mae.g.position.set(PX+.1,0,ZF+.1);mae.g.rotation.set(0,.12,-.04);mae.anima(dt)}if(FAM.pai){var pa=FAM.pai;pa.g.visible=true;pa.hum='curiosa';pa.pose='janela';pa.g.position.set(JX-.05,.1,ZF-.52);pa.g.rotation.set(0,-.12,0);pa.anima(dt)}luzF.position.set(0,2.1,ZF+2.6);luzF.intensity=.9;porta.rotation.y=1.35;luzC.intensity=1.5;brilhoP.material.opacity=.5;abre=1}
 if(fim){fim.t+=dt;if(fim.tipo==='pego'){var k=Math.min(1,fim.t/.75);k=k*k*(3-2*k);var g=quem.g;g.visible=true;quem.pose=k<1?'corre':'bronca';quem.anima(dt);if(J.fora)luzF.position.set(C.x,2,C.z);else luzF.position.set(.5,2,g.position.z+1.3);luzF.intensity=.9;if(M.lado==='porta'){porta.rotation.y=1.5;luzC.intensity=1.5}var ax=J.fora?C.x-Math.sin(fim.a)*1.5:0,az=J.fora?C.z-Math.cos(fim.a)*1.5:1.2,ay=J.fora?-.1:.06;g.position.set(fim.de.x*(1-k)+ax*k,fim.de.y*(1-k)+ay*k+(J.fora?0:Math.sin(k*PI)*.5),fim.de.z*(1-k)+az*k);g.rotation.set(0,J.fora?fim.a:0,0);if(!J.fora)cam.rotation.x=-.13+k*.1;cam.position.x+=Math.sin(t0*50)*.02*Math.max(0,1-fim.t);vg.position.y-=Math.max(0,fim.t-.6)*1.6;if(J.fora)vg.visible=false;luzV.intensity=.9;esc*=.8}
  else{var q=Math.min(1,fim.t/1.3);hemi.color.set('#a9b4ff').lerp(new T.Color('#ffe2ae'),q);hemi.intensity=1.05+q*.35;if(fim.tipo==='ganhou')vg.rotation.z=Math.sin(t0*9)*.12}
  if(fim.t>2&&!fim.ok)mostraFim()}
 if(vg.visible)pintaMini();
 if(!$('hud').hidden){$('bi').style.width=Math.min(100,J.t/DUR*100)+'%';var mi=Math.min(540,Math.floor(J.t/DUR*54)*10)+1260;$('bt').textContent=('0'+Math.floor(mi/60)%24).slice(-2)+':'+('0'+mi%60).slice(-2);$('hora').textContent=Math.floor(J.pts)+' pts';$('linha').classList.toggle('casa',J.casa>0);$('linha').classList.toggle('corre',J.casa>0&&J.casa<=60);$('bolso').textContent=J.casa>0?'Eles voltam em '+Math.floor(J.casa/60)+':'+('0'+Math.floor(J.casa%60)).slice(-2)+' · Casa '+(J.cp||0)+'/7':'Itens '+J.pegos+'/5'+(J.turbo>0?' · dobro!':'');$('sono').hidden=J.sono<.05;$('si').style.width=J.sono*100+'%'}}
function laco(a){requestAnimationFrame(laco);var dt=Math.min(.05,(a-ant)/1000||0);ant=a;if(document.hidden)return;passo(dt);rd.render(cena,cam)}
/* ---------- botões ---------- */
$('jogar').addEventListener('click',function(){comeca(best);sfx.clique()});$('zera').addEventListener('click',function(){comeca(1);sfx.clique()});
$('fb').addEventListener('click',function(){comeca(fim&&fim.tipo==='ganhou'?J.n+1:J.n);sfx.clique()});
if(best>1)$('zera').hidden=false;$('zera').disabled=$('jogar').disabled=true;$('jogar').textContent='Chamando a família...';
$('esc').addEventListener('pointerdown',function(e){e.preventDefault();acao()});$('esc').addEventListener('click',function(e){if(e.detail===0)acao()});
$('troca').addEventListener('click',function(){troca();this.blur()});
$('sai').addEventListener('pointerdown',function(e){e.preventDefault();sai()});$('sai').addEventListener('click',function(e){if(e.detail===0)sai()});
(function(){var j=$('joy'),b=$('jb'),id=null;function m(e){var r=j.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.38),y=(e.clientY-r.top-r.height/2)/(r.height*.38),l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=-y;b.style.transform='translate('+x*34+'px,'+y*34+'px)'}function f(e){if(e.pointerId!==id)return;id=null;joy.x=joy.y=0;b.style.transform=''}
 j.addEventListener('pointerdown',function(e){e.preventDefault();id=e.pointerId;try{j.setPointerCapture(id)}catch(x){}m(e)});j.addEventListener('pointermove',function(e){if(e.pointerId===id)m(e)});j.addEventListener('pointerup',f);j.addEventListener('pointercancel',f);
 var v=null,vx=0,vy=0;cv.addEventListener('pointerdown',function(e){if(!J.fora||J.esc)return;v=e.pointerId;vx=e.clientX;vy=e.clientY;try{cv.setPointerCapture(v)}catch(x){}});cv.addEventListener('pointermove',function(e){if(e.pointerId!==v)return;pl.a+=(e.clientX-vx)*.0062;pl.c=Math.max(-.9,Math.min(.5,pl.c+(e.clientY-vy)*.004));vx=e.clientX;vy=e.clientY});function s(e){if(e.pointerId===v)v=null}cv.addEventListener('pointerup',s);cv.addEventListener('pointercancel',s)})();
addEventListener('keyup',function(e){tecla[e.code]=false});addEventListener('blur',function(){tecla={};joy.x=joy.y=0});
$('pul').addEventListener('pointerdown',function(e){e.preventDefault();pulo()});$('pul').addEventListener('click',function(e){if(e.detail===0)pulo()});
cv.addEventListener('pointerdown',pula);addEventListener('pointermove',function(e){if(e.pointerType==='mouse'){olX=e.clientX/innerWidth*2-1;olY=e.clientY/innerHeight*2-1}});
addEventListener('keydown',function(e){if(!J.on||e.repeat)return;tecla[e.code]=true;if(J.fora){if(e.code==='Space'){e.preventDefault();pulo()}else if(e.code==='KeyE'){e.preventDefault();acao()}else if(/^Arrow/.test(e.code))e.preventDefault();return}if(e.code==='KeyQ'){sai();return}if(e.code==='KeyT'){troca();return}if(e.code==='Space'||e.code==='ArrowUp'||e.code==='KeyW'){e.preventDefault();pula()}else if(e.code==='ArrowDown'||e.code==='KeyS'||e.code==='KeyE'||/^Shift/.test(e.code)){e.preventDefault();esconde(!J.esc)}});
function pintaSom(){$('sondas').setAttribute('d',mudo?'M16.500 9.500l5 5M21.500 9.500l-5 5':'M16.500 9q2 3 0 6M19 6.500q4 5.500 0 11');$('som').setAttribute('aria-label',mudo?'Ligar o som':'Desligar o som')}
$('som').addEventListener('click',function(){mudo=!mudo;try{localStorage.setItem('escondido-som',mudo?'0':'1')}catch(e){}pintaSom();liga();this.blur()});pintaSom();
document.addEventListener('contextmenu',function(e){e.preventDefault()});addEventListener('resize',tam);tam();requestAnimationFrame(laco);setTimeout(fazFamilia,60);
/*TESTE*/
})();
