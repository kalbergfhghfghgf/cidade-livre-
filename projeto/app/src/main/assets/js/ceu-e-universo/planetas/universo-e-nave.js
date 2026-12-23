/* Pastinha: lua-e-planetas/ — planetas, constelações, nave e voo no universo.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* ====== EXTRAS: prédios, caixa d'água, Lua redonda, constelações, ETs, avião e nave ====== */
[-105,-75,-45,-15,15,45,75,105].forEach(function(x,i){
  var q=peca(MODELOS['predio'+(1+i%4)]);q.position.set(x,0,-204);q.scale.setScalar(20+(i%3)*5);world.add(q);
});
(function(){
  var t=new THREE.TextureLoader().load(window.TEX_CAIXA);t.encoding=THREE.sRGBEncoding;
  var g=new THREE.Group(),tq=CYL(3.4,3.4,5,M(t,.6),24);tq.position.y=11;g.add(tq);
  [-1,1].forEach(function(a){[-1,1].forEach(function(b){var p=CYL(.22,.22,9,C(0x555d66,.6),8);p.position.set(a*2.2,4.5,b*2.2);g.add(p);});});
  g.position.set(118,0,-30);world.add(g);
})();

function nomeCeuTex(texto){
  var c=document.createElement('canvas');c.width=512;c.height=96;
  var x=c.getContext('2d');
  x.font='900 52px Arial';x.textAlign='center';x.textBaseline='middle';
  x.shadowColor='rgba(60,140,255,.95)';x.shadowBlur=16;
  x.fillStyle='#cfe6ff';x.fillText(texto,256,50);
  var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;
}
function rotuloEspaco(texto,escala){
  var sp=new THREE.Sprite(new THREE.SpriteMaterial({
    map:nomeCeuTex(texto),transparent:true,depthWrite:false,fog:false}));
  sp.scale.set(escala,escala*96/512,1);return sp;
}
function ceu(raio,baixo){
  var g=new THREE.Group(),v=[],i;
  for(i=0;i<2200;i++){var a=rnd()*6.283,u=baixo+rnd()*(1-baixo),q=Math.sqrt(1-u*u);v.push(Math.cos(a)*q*raio,u*raio,Math.sin(a)*q*raio);}
  function pts(arr,s){var b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));
    return new THREE.Points(b,new THREE.PointsMaterial({color:0xffffff,size:s,sizeAttenuation:false,fog:false}));}
  g.add(pts(v,1.8));
  [['Cruzeiro do Sul',3.14,[[0,9],[0,0],[-4,5],[4,6]],[0,1,2,3]],
   ['Órion',1.9,[[-5,9],[4,8],[-1,5],[0,4.6],[1,4.2],[-4,0],[5,1]],[0,2,2,3,3,4,4,1,2,5,4,6]],
   ['Escorpião',4.4,[[-9,8],[-6,7],[-3,5],[-1,2],[2,0],[6,1],[7,4]],[0,1,1,2,2,3,3,4,4,5,5,6]],
   ['Três Marias',.2,[[-3,3],[0,4],[3,5]],[0,1,1,2]]].forEach(function(c){
    var P3=c[2].map(function(p){var a=c[1]+p[0]*.022,e=(p[1]-1)*.018;return [Math.sin(a)*Math.cos(e)*raio,Math.sin(e)*raio,Math.cos(a)*Math.cos(e)*raio];});
    g.add(pts([].concat.apply([],P3),4.5));
    var l=[];c[3].forEach(function(k){l.push.apply(l,P3[k]);});
    var lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(l,3));
    g.add(new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0x6fa8ff,transparent:true,opacity:.55,fog:false})));
    var s=new THREE.Sprite(new THREE.SpriteMaterial({map:nomeCeuTex(c[0]),transparent:true,depthWrite:false,fog:false}));
    s.scale.set(raio*.08,raio*.016,1);s.position.set(Math.sin(c[1])*raio*.98,raio*.17,Math.cos(c[1])*raio*.98);g.add(s);
  });
  return g;
}
var ceuLua=ceu(470,-.15);ceuLua.position.set(MOON.x,0,MOON.z);ceuLua.visible=false;S.add(ceuLua);

/* nave estacionada na Lua */
function disco(){
  var g=new THREE.Group(),b=SPH(2.6,C(0xb9c4d0,.25));b.scale.y=.28;g.add(b);
  var c=SPH(1.1,new THREE.MeshStandardMaterial({color:0x7be4ff,emissive:0x1b6d80,roughness:.15}));c.position.y=.6;g.add(c);
  for(var i=0;i<8;i++){var l=SPH(.18,new THREE.MeshBasicMaterial({color:0xffc21c}));l.position.set(Math.cos(i*.785)*2.45,0,Math.sin(i*.785)*2.45);g.add(l);}
  return g;
}
var NAVE={x:MOON.x-16,z:MOON.z+18};
/* v8.2: a nave estacionada na Lua e a pilotada sao a MESMA nave que
   invade a Terra (o UFO do Kma), nao mais o disco de codigo. */
var naveLua=window.CL_ALIENIGENAS?
  CL_ALIENIGENAS.criarNave({semLuzDebaixo:true}):disco();
naveLua.position.set(NAVE.x,1.6,NAVE.z);S.add(naveLua);

/* universo */
var UNI=new THREE.Scene();UNI.background=new THREE.Color(0x01030a);
UNI.add(new THREE.AmbientLight(0xaFC4e8,.95));
var sol=new THREE.DirectionalLight(0xfff2dd,1.9);sol.position.set(300,180,240);UNI.add(sol);
var preenchimento=new THREE.DirectionalLight(0x8fb8ff,.55);
preenchimento.position.set(-260,-120,-200);UNI.add(preenchimento);
var ceuUni=ceu(800,-1);UNI.add(ceuUni);
function faixas(cores){var c=document.createElement('canvas');c.width=512;c.height=256;var x=c.getContext('2d');
  for(var y=0;y<256;y+=8){x.fillStyle=pick(cores);x.fillRect(0,y,512,9);}
  for(var i=0;i<500;i++){x.fillStyle=pick(cores);x.globalAlpha=.5;x.beginPath();x.arc(rnd()*512,rnd()*256,2+rnd()*9,0,7);x.fill();}
  var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;}
var PLANETAS=[
  ['Marte',9,[90,0,-160],['#b5482a','#c9603a','#8f3820'],'Marte, o planeta vermelho!'],
  ['Júpiter',34,[-230,20,-260],['#d8b48a','#a9774f','#efe0c4','#b98a66'],'Júpiter, o maior planeta do Sistema Solar!'],
  ['Plutão',4,[60,-30,-480],['#d9cdbb','#a99a88','#efe8da'],'Plutão, o pequeno planeta anão gelado!']
].map(function(p){var tex=faixas(p[3]);
  var m=new THREE.Mesh(new THREE.SphereGeometry(p[1],48,34),
    new THREE.MeshStandardMaterial({map:tex,roughness:.92,
      emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.34,fog:false}));
  m.position.fromArray(p[2]);UNI.add(m);
  var rot=rotuloEspaco(p[0],Math.max(26,p[1]*2.4));
  rot.position.set(p[2][0],p[2][1]+p[1]+9,p[2][2]);UNI.add(rot);
  return {n:p[0],r:p[1],m:m,fala:p[4],visto:false};});
var terra=makeEarth(18);terra.position.set(-40,-20,120);UNI.add(terra);
var rotTerra=rotuloEspaco('Terra',44);rotTerra.position.set(-40,10,120);UNI.add(rotTerra);
PLANETAS.push({n:'Terra',r:18,m:terra,visto:false,
  fala:'A Terra, nossa casa azul! Santa Cruz fica bem ali.'});
var luaEspaco=new THREE.Mesh(new THREE.SphereGeometry(10,44,30),
  new THREE.MeshStandardMaterial({map:grain('#c9ccd2',5000,.24,2),
    roughness:1,emissive:0x555a63,emissiveIntensity:.35,fog:false}));
luaEspaco.position.set(70,42,205);UNI.add(luaEspaco);
var rotLua=rotuloEspaco('Lua',30);rotLua.position.set(70,60,205);UNI.add(rotLua);
PLANETAS.push({n:'Lua',r:10,m:luaEspaco,visto:false,
  fala:'A Lua! A cidade dos alienígenas amigos fica nela.'});
/* v8.2: universo organizado com os modelos do Kma, como vieram.
   TRAPPIST-1 visitavel ao fundo e o aglomerado
   de galaxias do Grupo Local no ceu profundo. */
function corpoUniverso(tipo,opcoes,posicao,rotulo,escalaRotulo){
  var g=new THREE.Group();g.position.fromArray(posicao);UNI.add(g);
  if(window.CL_MODELOS3D)
    CL_MODELOS3D.registrar(tipo,g,null,opcoes);
  if(rotulo){var r=rotuloEspaco(rotulo,escalaRotulo||120);
    r.position.set(posicao[0],posicao[1]+(opcoes.rotuloY||(opcoes.tamanho||100)*.62),
      posicao[2]);UNI.add(r);}
  return g;
}
var sistemaTrappist=corpoUniverso('trappist',{tamanho:560,ponto:2,rotuloY:150},
  [0,30,-1050],'TRAPPIST-1',190);
PLANETAS.push({n:'TRAPPIST-1',r:42,m:sistemaTrappist,visto:false,
  distanciaExtra:205,
  fala:'TRAPPIST-1! Uma estrela com sete planetas do tamanho da Terra!'});
var galaxiasGrupoLocal=corpoUniverso('galaxias',
  {tamanho:430,ponto:3.4,pontoOpacidade:.95,ocultar:'Text_Labels',rotuloY:245},
  [660,-150,-1080],'Galáxias do Grupo Local',210);
PLANETAS.push({n:'Galáxias do Grupo Local',r:140,m:galaxiasGrupoLocal,
  visto:false,distanciaExtra:240,semColisao:true,
  fala:'O Grupo Local: a Via Láctea, Andrômeda e dezenas de galáxias!'});
var naveUni=window.CL_ALIENIGENAS?
  CL_ALIENIGENAS.criarNave({semLuzDebaixo:true}):disco();
UNI.add(naveUni);

/* botões */
var xb=document.createElement('div');
xb.innerHTML='<button id="xa"></button><canvas id="xmap" width="168" height="118"></canvas><div id="xf"><button data-k="l">◀</button><button data-k="r">▶</button><button data-k="u">▲</button><button data-k="d">▼</button><button data-k="f">⏩</button><button data-k="b">⏪</button><button id="xs">Pousar</button></div><div id="xi"></div>';
document.body.appendChild(xb);
var css=document.createElement('style');
css.textContent='#xmap{display:none;position:fixed;z-index:60;top:44px;right:12px;background:rgba(2,8,24,.72);border:2px solid rgba(140,190,255,.65);border-radius:14px;pointer-events:none}#xa,#xf button{position:fixed;z-index:60;border:0;border-radius:30px;background:#ffc21c;color:#111;font:900 16px Arial;padding:14px 18px;touch-action:none;user-select:none}#xa{display:none;left:50%;bottom:22%;transform:translateX(-50%)}#xf{display:none}#xf [data-k=l]{left:20px;bottom:30px}#xf [data-k=r]{left:96px;bottom:30px}#xf [data-k=u]{right:20px;bottom:162px}#xf [data-k=d]{right:20px;bottom:96px}#xf [data-k=f]{right:20px;bottom:30px}#xf [data-k=b]{right:96px;bottom:96px}#xs{right:96px;bottom:30px}#xi{position:fixed;z-index:60;top:14px;width:100%;text-align:center;color:#fff;font:900 15px Arial;pointer-events:none;text-shadow:0 1px 4px #000}';
document.head.appendChild(css);
var tecla={},fly=null,opc=null;
function desenharMapaEspacial(){
  var cv=$('xmap');if(!cv||!fly||fly.av)return;
  var x=cv.getContext('2d');x.clearRect(0,0,168,118);
  x.fillStyle='#cfe6ff';x.font='900 10px Arial';x.textAlign='center';
  x.fillText('UNIVERSO',84,12);
  function px(wx){return 84+wx/1900*160;}
  function pz(wz){return 64+(wz+520)/1900*104;}
  PLANETAS.forEach(function(q){
    x.fillStyle=q.n==='Terra'?'#4db2ff':q.n==='Lua'?'#e8ecf2':
      q.n.indexOf('TRAPPIST')===0?'#ffb36b':
      q.n.indexOf('Galáxias')===0?'#8ff0ff':'#ffc21c';
    x.beginPath();x.arc(px(q.m.position.x),pz(q.m.position.z),
      q.r>50?4:3,0,7);x.fill();
  });
  x.fillStyle='#fff';
  x.beginPath();x.arc(px(fly.p.x),pz(fly.p.z),3.4,0,7);x.fill();
  x.strokeStyle='#ffc21c';x.lineWidth=2;x.beginPath();
  x.arc(px(fly.p.x),pz(fly.p.z),6,0,7);x.stroke();
}
[].forEach.call(document.querySelectorAll('#xf [data-k]'),function(b){
  var k=b.getAttribute('data-k');
  b.addEventListener('pointerdown',function(e){b.setPointerCapture(e.pointerId);tecla[k]=1;});
  ['pointerup','pointercancel','lostpointercapture'].forEach(function(n){b.addEventListener(n,function(){tecla[k]=0;});});
});
var FALAS={Zorg:['Bip bop! Eu sou Zorg. Bem-vindo à Lua!','A nave amarela e prata leva você até Marte.','Na Terra vocês comem pizza mesmo?'],
  Luna:['Oi, terráqueo! Eu sou a Luna.','Olhe o céu: ali está o Cruzeiro do Sul.','Daqui a Terra parece uma bolinha azul.'],
  Kiko:['Eu sou o Kiko! Quer apostar corrida de nave?','Júpiter é enorme, cuidado para não se perder!','Volte sempre, irmão!']};
function decolar(tipo){
  var av=tipo==='aviao'||tipo==='aviao2',amarelo=tipo==='aviao2';
  var base=amarelo?aviaoParado.g:(av?parkedPlane:null);
  fly={av:av,amarelo:amarelo,
    g:amarelo?aviaoParado.g:(av?parkedPlane:naveUni),
    helice:amarelo?aviaoParado.helice:null,
    yaw:base?base.rotation.y:Math.PI,
    y:amarelo?1.5:(av?2.15:0),baseY:amarelo?1.5:(av?2.15:0),
    p:new THREE.Vector3(base?base.position.x:0,0,base?base.position.z:40),v:0};
  P[ctrl].g.visible=false;setAiming(false);resetControls();
  document.body.classList.add('voando');
  $('xf').style.display='block';$('xa').style.display='none';$('xs').textContent=av?'Pousar':'Voltar pra Lua';
  if(!av){cam.far=6000;cam.updateProjectionMatrix();
    $('xmap').style.display='block';}
  toast(av?(amarelo?'🟡 Avião amarelo':'✈️ Avião')+': acelera sozinho na pista, ▲ sobe · ▼ desce · ◀ ▶ vira · ⏩ rápido · ⏪ devagar'
    :'🛸 Nave alienígena: ▲ sobe · ▼ desce · ◀ ▶ vira · ⏩ rápido · ⏪ devagar. Visita Marte, TRAPPIST-1 e as galáxias!',5200);
}
function pousar(){
  if(!fly)return;
  if(fly.av){
    if(fly.y>16){toast('✈️ Desce mais um pouco pra pousar com segurança (▼).',3000);return;}
    var px=fly.p.x,pz=fly.p.z;
    var naAgua=pz>84&&Math.abs(px)>4.2;
    var dentroPredio=boxes.some(function(b){
      return b[1]-b[0]>4&&b[3]-b[2]>4&&px>b[0]-2&&px<b[1]+2&&pz>b[2]-2&&pz<b[3]+2;});
    if(naAgua||dentroPredio||px>200){
      toast('⚠️ Aqui não é seguro pousar! Procura a pista ou um lugar aberto.',3400);return;}
    fly.g.position.set(px,fly.baseY,pz);
    fly.g.rotation.set(0,fly.yaw,0);
    P[ctrl].g.position.set(px+Math.cos(fly.yaw)*5,0,pz-Math.sin(fly.yaw)*5);
    collide(P[ctrl].g.position,.5,false);
    camYaw=fly.yaw+Math.PI;
    toast('🛬 Pouso feito! O avião fica aqui te esperando.',3400);
  }else{
    spaceScene=null;P[ctrl].g.position.set(NAVE.x+5,0,NAVE.z);
  }
  fly=null;tecla={};P[ctrl].g.visible=true;setAiming(false);resetControls();
  document.body.classList.remove('voando');
  cam.far=780;cam.updateProjectionMatrix();
  $('xf').style.display='none';$('xmap').style.display='none';
  $('xi').textContent='';save();
}
$('xs').addEventListener('click',pousar);
$('xa').addEventListener('click',function(){
  if(!opc)return;
  if(opc.et){var e=opc.et,f=FALAS[e.name];e.n=((e.n||0)+1)%f.length;var txt=f[e.n];toast('👽 '+e.name+': '+txt,4000);falar(e.name,txt);}
  else decolar(opc.voo);
});
function voar(dt){
  var k=keys,h=(tecla.l||k.a||k.arrowleft?1:0)-(tecla.r||k.d||k.arrowright?1:0),
      v=(tecla.u||k.w||k.arrowup?1:0)-(tecla.d||k.s||k.arrowdown?1:0);
  var rapido=tecla.f||k.shift,devagar=tecla.b||k[' '];
  fly.yaw+=h*dt*1.3;
  var alvoV=fly.av?(rapido?42:devagar?14:27):(rapido?110:devagar?30:62);
  fly.v+=(alvoV-fly.v)*dampK(.55,dt); /* acelera/freia suave */
  var fx=Math.sin(fly.yaw),fz=Math.cos(fly.yaw),p=fly.p;
  p.x+=fx*fly.v*dt;p.z+=fz*fly.v*dt;
  if(fly.av){
    if(fly.v>12){ /* decolagem suave: só sobe depois de ganhar velocidade */
      var minY=fly.baseY;
      var sobrePredio=boxes.some(function(b){
        return b[1]-b[0]>4&&b[3]-b[2]>4&&p.x>b[0]&&p.x<b[1]&&p.z>b[2]&&p.z<b[3];});
      if(sobrePredio)minY=15;
      fly.y=clamp(fly.y+v*dt*13,minY,90);
    }else fly.y=fly.baseY;
    p.x=clamp(p.x,-290,180);p.z=clamp(p.z,-190,180);
  }else{
    fly.y=clamp(fly.y+v*dt*30,-340,420);
    p.x=clamp(p.x,-1050,1050);p.z=clamp(p.z,-1620,460);
  }
  p.y=fly.y;fly.g.position.copy(p);
  fly.g.rotation.set(fly.av?-v*.22:0,fly.yaw,-h*.3);
  if(fly.helice)fly.helice.rotation.z+=dt*(8+fly.v);
  cam.position.lerp(_v1.set(p.x-fx*18,p.y+7,p.z-fz*18),dampK(5,dt));
  look.set(p.x+fx*6,p.y+1,p.z+fz*6);cam.lookAt(look);
  var info=fly.av?'✈️ Altura: '+Math.round(fly.y)+' m':'🚀 Siga viagem';
  if(!fly.av){
    ceuUni.position.copy(p);spaceScene=UNI;
    if(fly.g.userData.mixer)fly.g.userData.mixer.update(dt);
    if(sistemaTrappist.userData.mixer)
      sistemaTrappist.userData.mixer.update(dt*.35);
    galaxiasGrupoLocal.rotation.y+=dt*.004;
    var melhor=1e9;
    PLANETAS.forEach(function(q){
      if(q.m!==sistemaTrappist&&q.m!==galaxiasGrupoLocal)q.m.rotation.y+=dt*.08;
      var to=q.m.position.clone().sub(p),d=to.length();
      if(!q.semColisao&&d<q.r+4)p.sub(to.setLength(q.r+4-d));
      var dist=Math.max(0,Math.round(d-q.r-(q.distanciaExtra||0)));
      if(d-(q.distanciaExtra||0)<melhor){
        melhor=d-(q.distanciaExtra||0);
        info='🪐 '+q.n+': '+dist+' km (de jogo)';}
      if(d<q.r+(q.distanciaExtra||0)+55&&!q.visto){
        q.visto=true;toast(q.fala,4600);falar('Nave',q.fala);}
    });
    desenharMapaEspacial();
  }
  setText($('xi'),info);
}
var updateBase=update;
update=function(dt,t){
  if(fly){frame++;voar(dt);return;}
  updateBase(dt,t);
  meteoroUpdate(dt,t);
  var pos=(drv?drv.g:P[ctrl].g).position,lua=pos.x>200&&pos.z<0&&!rocketState;
  world.visible=!lua;morros.forEach(function(m){m.visible=!lua;});
  sky.visible=!lua;moonBall.visible=!lua;stars.visible=!lua;ceuLua.visible=lua;
  S.background=lua?UNI.background:null;
  $('mm').style.visibility=lua?'hidden':'visible';
  naveLua.rotation.y+=dt*.6;
  if(naveLua.userData.mixer)naveLua.userData.mixer.update(dt);
  if(!rocketState&&cam.far!==780){cam.far=780;cam.updateProjectionMatrix();}
  opc=null;
  if(mode==='play'&&!drv&&!rocketState&&!switchAnim&&!dialogueLock){
    if(lua){
      aliens.forEach(function(e){if(dist2(pos.x,pos.z,e.g.position.x,e.g.position.z)<5)opc={et:e,txt:'👽 Conversar com '+e.name};});
      if(!opc&&dist2(pos.x,pos.z,NAVE.x,NAVE.z)<6)opc={voo:'nave',txt:'🛸 Voar pelo universo'};
    }else if(dist2(pos.x,pos.z,aviaoParado.g.position.x,aviaoParado.g.position.z)<9)
      opc={voo:'aviao2',txt:'🟡 Pilotar avião amarelo'};
    else if(dist2(pos.x,pos.z,parkedPlane.position.x,parkedPlane.position.z)<9)
      opc={voo:'aviao',txt:'✈️ Pilotar avião grande'};
  }
  $('xa').style.display=opc?'block':'none';
  if(opc)$('xa').textContent=opc.txt;
};


