/* Pastinha: casas-e-lugares/delegacia/ — DELEGACIA 3D, garagem,
   portão, viaturas com giroflex/faróis/portas e áudio espacial
   sintetizado (sirene, motor, pneu, rádio, porta), sem internet.
   Policiais em personagens/policia/; operação em
   missoes/policia-e-defesa/. Sem sombra nenhuma. */
window.CL_POLICIA=window.CL_POLICIA||{};
(function(){
'use strict';
var P=window.CL_POLICIA;
P.base={x:-82,z:16,portaoX:-70.2,portaoZ:16}; /* v8.7: portão/muro fora da pista x=-64 */
P.viaturas=[];P.portaoAberto=0;P.portaoAlvo=0;
function caixa(w,h,d,mat,x,y,z,ry){
  var m=BX(w,h,d,mat);m.position.set(x,y,z);if(ry)m.rotation.y=ry;world.add(m);return m;
}
(function construirDelegacia(){
  var x=P.base.x,z=P.base.z;
  groundPlane(34,30,chaoLiso(CHAO.patio,.95),x+4,z,.03); /* pátio */
  groundPlane(20,8,chaoLiso(CHAO.asfalto,.97),x+18,z,.04); /* saída pra rua */
  /* prédio principal com recepção visível e celas simples */
  caixa(18,7.5,16,M(houseTex('#dfe8f2'),.85),x,3.75,z);
  caixa(19.5,.8,17.5,C(0x1d3557,.7),x,7.9,z);
  caixa(12,1.8,10,C(0x1593c9,.6),x,9.1,z);
  var placa=window.CL_V84.placa(['DELEGACIA','SANTA CRUZ'],13,3.2,'#10233f','#ffffff');
  placa.position.set(x+9.25,6.2,z);placa.rotation.y=Math.PI/2;world.add(placa);
  /* fachada de vidro da recepção (interior visível) */
  caixa(.18,3.4,10,new THREE.MeshStandardMaterial({color:0x9fd8f2,
    roughness:.12,transparent:true,opacity:.55,emissive:0x2a6d8f,
    emissiveIntensity:.35}),x+9.08,2.2,z-2);
  caixa(3.2,1.1,1,C(0x5b3a22,.8),x+6.8,.85,z-2); /* balcão recepção */
  caixa(2.4,1.6,.18,C(0x1d3557,.7),x+8.6,3.2,z-6.5);
  /* celas com grades na lateral norte, visíveis da rua */
  [-5,-1.5,2].forEach(function(dz){
    caixa(.16,3,3,C(0x39404a,.8),x+9.05,1.8,z+5+dz*.0);
    for(var i=0;i<5;i++)
      caixa(.07,2.7,.07,C(0x9aa5b1,.4),x+9.2,1.7,z+3.8+i*.62);
  });
  caixa(.2,3.2,2,C(0x263238,.8),x+9.1,1.6,z+6.8); /* porta lateral */
  [-6,-3,3,6].forEach(function(dz){
    caixa(.16,1.5,1.7,new THREE.MeshStandardMaterial({color:0xfff2b0,
      emissive:0xffd95e,emissiveIntensity:.55,roughness:.2}),x+9.08,5.2,z+dz);
  });
  boxes.push([x-9.4,x+9.4,z-8.4,z+8.4]);
  /* garagem aberta com 3 vagas — v8.7: recuada para oeste, com a
     borda leste em x=-69, fora do asfalto da rua x=-64 (-69..-59) */
  caixa(10,.5,18,C(0x59616b,.8),x+8,4.6,z);
  [-8.5,8.5].forEach(function(dz){caixa(10,4.4,.45,C(0xd7dde3,.85),x+8,2.2,z+dz);});
  [-5,0,4.5].forEach(function(dx){caixa(.5,4.4,.5,C(0x1d3557,.7),x+8+dx,2.2,z+8.5);});
  var placaGar=window.CL_V84.placa(['GARAGEM · VIATURAS'],9,1.8,'#1d3557','#ffd978');
  placaGar.position.set(x+13.2,4,z);placaGar.rotation.y=Math.PI/2;world.add(placaGar);
  /* muro, portão que abre e iluminação externa */
  function muro(mx,mz,w,d){caixa(w,1.7,d,C(0xd8cfb8,.9),mx,.85,mz);
    boxes.push([mx-w/2,mx+w/2,mz-d/2,mz+d/2]);}
  muro(x-.6,z-14.5,24.8,.5);muro(x-.6,z+14.5,24.8,.5);muro(x-12.5,z,.5,29); /* v8.7: muros param antes da pista */
  muro(P.base.portaoX,z-9.5,.5,10);muro(P.base.portaoX,z+9.5,.5,10);
  P.portao=new THREE.Group();P.portao.position.set(P.base.portaoX,0,z-4.5);
  var folha=BX(.18,2.5,9,C(0x263238,.65));folha.position.set(0,1.45,4.5);
  P.portao.add(folha);
  for(var i=0;i<7;i++){var barra=BX(.1,2.3,.12,C(0x9aa5b1,.4));
    barra.position.set(.14,1.45,.8+i*1.25);P.portao.add(barra);}
  world.add(P.portao);
  [[x+10,z-12],[x+10,z+12],[x+20,z-12],[x+20,z+12]].forEach(function(pos){
    var poste=CYL(.07,.09,4.6,C(0x39404a,.6),8);
    poste.position.set(pos[0],2.3,pos[1]);world.add(poste);
    var lamp=SPH(.28,new THREE.MeshBasicMaterial({color:0xfff2b0}));
    lamp.position.set(pos[0],4.75,pos[1]);world.add(lamp);
    var luz=new THREE.PointLight(0xffe9a8,.75,17);
    luz.position.set(pos[0],4.6,pos[1]);world.add(luz);
  });
  /* vagas pintadas */
  [-5,0,5].forEach(function(dz){
    groundPlane(8,.28,C(0xffffff,.7),x+9,z+dz-2.2,.055);
    groundPlane(8,.28,C(0xffffff,.7),x+9,z+dz+2.2,.055);
  });
  addPlace('delegacia','Delegacia Santa Cruz',x,z,P.base.portaoX+2,z,'delegacia');
})();
function criarViatura(nome,x,z,heading){
  var v=carModel(2,0xf4f7fa); /* SUV base existente, pintura policial */
  v.kind='car';v.policial=true;v.locked=true;v.nome=nome;
  v.g.position.set(x,0,z);v.heading=heading;v.g.rotation.y=heading;S.add(v.g);
  /* faixa azul, POLÍCIA nas laterais e capô */
  [-1,1].forEach(function(sd){
    var faixa=BX(.06,.52,4.7,C(0x1d4e79,.45));
    faixa.position.set(sd*1.13,.86,0);v.g.add(faixa);
    var placa=window.CL_V84.placa(['POLÍCIA'],3.6,.78,'#1d4e79','#ffffff');
    placa.position.set(sd*1.18,1.28,-.2);placa.rotation.y=sd*Math.PI/2;v.g.add(placa);
    var porta=new THREE.Group();porta.position.set(sd*1.08,.95,.95);
    var painel=BX(.07,1.15,1.35,C(0xe8eef4,.45));
    painel.position.set(0,0,-.67);porta.add(painel);v.g.add(porta);
    if(sd<0)v.portaEsq=porta;else v.portaDir=porta;
  });
  var faixaCapo=BX(1.5,.06,1.1,C(0x1d4e79,.45));
  faixaCapo.position.set(0,1.16,1.95);v.g.add(faixaCapo);
  /* giroflex vermelho/azul com luz refletindo no ambiente */
  var base=BX(1.55,.16,.55,C(0x22262c,.55));base.position.set(0,2.42,-.28);v.g.add(base);
  v.luzVermelha=BX(.68,.3,.48,new THREE.MeshBasicMaterial({color:0x5c0d10}));
  v.luzVermelha.position.set(-.4,2.64,-.28);v.g.add(v.luzVermelha);
  v.luzAzul=BX(.68,.3,.48,new THREE.MeshBasicMaterial({color:0x102a5c}));
  v.luzAzul.position.set(.4,2.64,-.28);v.g.add(v.luzAzul);
  v.pontoVermelho=new THREE.PointLight(0xff2a22,0,24);
  v.pontoVermelho.position.set(-.8,3,-.28);v.g.add(v.pontoVermelho);
  v.pontoAzul=new THREE.PointLight(0x2266ff,0,24);
  v.pontoAzul.position.set(.8,3,-.28);v.g.add(v.pontoAzul);
  v.farol=new THREE.PointLight(0xfff2b0,.85,18);
  v.farol.position.set(0,1.1,3.1);v.g.add(v.farol);
  v.giroflex=false;v.portasAbertas=0;v.velocidade=0;v.rota=null;v.rotaIdx=0;
  v.ocupantes=[];P.viaturas.push(v);
  return v;
}
criarViatura('Viatura Alfa',P.base.x+9,P.base.z-5,Math.PI/2);
criarViatura('Viatura Bravo',P.base.x+9,P.base.z,Math.PI/2);
criarViatura('Viatura Reserva',P.base.x+9,P.base.z+5,Math.PI/2);
/* ---------- áudio espacial sintetizado ---------- */
var AC=null,audios={};
function audioCtx(){
  if(AC)return AC;
  try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}
  return AC;
}
function somViatura(v){
  var ac=audioCtx();if(!ac)return null;
  if(audios[v.nome])return audios[v.nome];
  var ganho=ac.createGain();ganho.gain.value=0;ganho.connect(ac.destination);
  var sirene=ac.createOscillator();sirene.type='triangle';sirene.frequency.value=760;
  var ganhoSirene=ac.createGain();ganhoSirene.gain.value=0;
  sirene.connect(ganhoSirene);ganhoSirene.connect(ganho);sirene.start();
  var motor=ac.createOscillator();motor.type='sawtooth';motor.frequency.value=55;
  var filtro=ac.createBiquadFilter();filtro.type='lowpass';filtro.frequency.value=420;
  var ganhoMotor=ac.createGain();ganhoMotor.gain.value=0;
  motor.connect(filtro);filtro.connect(ganhoMotor);ganhoMotor.connect(ganho);motor.start();
  audios[v.nome]={ganho:ganho,sirene:sirene,ganhoSirene:ganhoSirene,
    motor:motor,ganhoMotor:ganhoMotor};
  return audios[v.nome];
}
P.beepRadio=function(){
  var ac=audioCtx();if(!ac)return;
  var o=ac.createOscillator(),g=ac.createGain();
  o.type='square';o.frequency.value=1320;g.gain.setValueAtTime(.035,ac.currentTime);
  g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.14);
  o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.15);
};
P.somPorta=function(){
  var ac=audioCtx();if(!ac)return;
  var o=ac.createOscillator(),g=ac.createGain();
  o.type='sine';o.frequency.setValueAtTime(150,ac.currentTime);
  o.frequency.exponentialRampToValueAtTime(65,ac.currentTime+.16);
  g.gain.setValueAtTime(.12,ac.currentTime);
  g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.18);
  o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.2);
};
P.somPneu=function(){
  var ac=audioCtx();if(!ac)return;
  var o=ac.createOscillator(),g=ac.createGain();
  o.type='sawtooth';o.frequency.setValueAtTime(1150,ac.currentTime);
  o.frequency.exponentialRampToValueAtTime(720,ac.currentTime+.35);
  g.gain.setValueAtTime(.025,ac.currentTime);
  g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.36);
  o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.38);
};
P.atualizarViaturas=function(t,dt,posJogador){
  P.portaoAberto+=(P.portaoAlvo-P.portaoAberto)*Math.min(1,dt*2.2);
  if(P.portao)P.portao.rotation.y=-P.portaoAberto*1.85;
  P.viaturas.forEach(function(v,i){
    var fase=Math.sin(t*9+i*2.1)>0;
    if(v.giroflex){
      v.luzVermelha.material.color.setHex(fase?0xff2a22:0x5c0d10);
      v.luzAzul.material.color.setHex(fase?0x102a5c:0x2266ff);
      v.pontoVermelho.intensity=fase?2.4:.15;
      v.pontoAzul.intensity=fase?.15:2.4;
    }else{
      v.luzVermelha.material.color.setHex(0x5c0d10);
      v.luzAzul.material.color.setHex(0x102a5c);
      v.pontoVermelho.intensity=0;v.pontoAzul.intensity=0;
    }
    if(v.portaEsq)v.portaEsq.rotation.y=-v.portasAbertas*.95;
    if(v.portaDir)v.portaDir.rotation.y=v.portasAbertas*.95;
    v.wheels.forEach(function(w){w.rotation.x+=v.velocidade*dt/.44;});
    /* sirene/motor espaciais: volume cai com a distância */
    var a=somViatura(v);
    if(a){
      var d=dist2(posJogador.x,posJogador.z,v.g.position.x,v.g.position.z);
      var vol=Math.max(0,1-d/95);
      a.ganho.gain.value=vol*vol*.5;
      a.sirene.frequency.value=fase?920:660;
      a.ganhoSirene.gain.value=v.giroflex?.16:0;
      a.motor.frequency.value=52+Math.abs(v.velocidade)*7;
      a.ganhoMotor.gain.value=Math.abs(v.velocidade)>.4?.05:0;
    }
  });
};
P.desenharMinimapa=function(ctx,mapXY){
  var q=mapXY(P.base.x,P.base.z);
  ctx.fillStyle='#1d4e79';ctx.fillRect(q[0]-5,q[1]-4,10,8);
  ctx.fillStyle='#fff';ctx.font='900 6px Arial';ctx.textAlign='center';
  ctx.fillText('★',q[0],q[1]+2.2);
};
})();
