/* Pastinha: missoes/prefeitura-e-invasao/ — acordo recusado e guerra
   da prefeitura (v8.4). História: a fábrica da colônia da Lua montou
   naves novas; o Comandante Vrax veio propor acordo ao prefeito
   Josinaldo Belmiro, ele recusou, e a primeira onda de 10
   alienígenas tenta invadir a Cidade Nova. Evento salvo, sem repetir,
   sem mexer na missão antiga do meteoro (uma onda + círculo). */
(function(){
'use strict';
var V=window.CL_V84,PREF=V.prefeitura;
var negociador=V.criarET({name:'Comandante Vrax',funcao:'Negociador da colônia',
  x:-228,z:-3,ry:-Math.PI/2,variante:2,acessorio:'medalha',cor:0xd83a34,hp:999});
negociador.g.visible=false;
var invasores=[],circulo=null,tiros=[],iniciado=false;
var FALAS_ACORDO=[
  ['Comandante Vrax','Prefeito Josinaldo Belmiro, eu sou o Comandante Vrax. Vim propor um acordo.','conversa'],
  ['Comandante Vrax','Entregue a prefeitura e a cidade para a nossa colônia, e ninguém mais precisa lutar.','determinacao'],
  ['Prefeito Josinaldo Belmiro','Acordo nenhum! Eu não entrego o meu povo nem a nossa cidade para invasor nenhum!','raiva'],
  ['current','Você ouviu o prefeito, Vrax. Aqui quem manda é o povo!','determinacao'],
  ['Comandante Vrax','Então está declarada a guerra! Primeira onda, invadam a prefeitura!','raiva'],
  ['Prefeito Josinaldo Belmiro','Irmão, proteja a prefeitura! São dez alienígenas tentando tomar a cidade!','medo']
];
var FALAS_VITORIA=[
  ['Comandante Vrax','Chega! Vocês venceram esta batalha. A colônia vai recuar por enquanto.','tristeza'],
  ['Prefeito Josinaldo Belmiro','Vocês salvaram a prefeitura e a Cidade Nova! Muito obrigado, irmãos!','alegria'],
  ['current','A cidade continua livre, prefeito. Ninguém toma a casa do nosso povo!','alegria'],
  ['Prefeito Josinaldo Belmiro','Vou mandar reconstruir tudo e cuidar das famílias. Vocês sempre serão bem-vindos aqui.','carinho']
];
function criarCirculo(){
  if(circulo)return circulo;
  var g=new THREE.Group();
  var anel=new THREE.Mesh(new THREE.TorusGeometry(3.2,.3,12,48),
    new THREE.MeshBasicMaterial({color:0xff7a1a}));
  anel.rotation.x=Math.PI/2;anel.position.y=.35;g.add(anel);
  var disco=new THREE.Mesh(new THREE.CircleGeometry(3.2,40),
    new THREE.MeshBasicMaterial({color:0xffc21c,transparent:true,opacity:.16,
      side:THREE.DoubleSide,depthWrite:false}));
  disco.rotation.x=-Math.PI/2;disco.position.y=.18;g.add(disco);
  var tri=new THREE.Mesh(new THREE.ConeGeometry(1,2,4),
    new THREE.MeshBasicMaterial({color:0xffc21c}));
  tri.rotation.x=Math.PI;tri.position.y=5.8;tri.name='tri';g.add(tri);
  g.position.set(PREF.frenteX,0,PREF.frenteZ);g.visible=false;S.add(g);
  circulo=g;return g;
}
function vivos(){return invasores.filter(function(a){return a.hp>0&&!a.morto;});}
function sincronizar(){
  if(state.prefeituraMissao===1&&!state.prefeituraCirculo&&invasores.length)
    state.prefeituraRestantes=vivos().length;
  return state.prefeituraRestantes;
}
function vidaBarra(a){
  var vida=a.g.userData.vida;if(!vida)return;
  var k=clamp(a.hp/60,0,1);vida.scale.x=Math.max(.001,k);
  vida.position.x=-(1-k)*.525;
  vida.material.color.setHex(k>.5?0x7be495:k>.25?0xffc21c:0xff5040);
}
function spawn(quantidade){
  quantidade=Math.max(1,Math.min(10,quantidade||10));
  var nomes=['Zorgon','Vexis','Narak','Tila','Kron','Mirax','Zuna','Prax','Lixar','Vorin'];
  for(var i=0;i<quantidade;i++){
    var ang=i/quantidade*Math.PI*2;
    var x=-218+Math.cos(ang)*7,z=Math.sin(ang)*13;
    var e=V.criarET({name:'Invasor '+nomes[i],funcao:'Primeira onda da prefeitura',
      x:x,z:z,ry:-Math.PI/2,variante:i,acessorio:i%3?'ferramenta':'medalha',
      cor:[0x7be495,0x8fc7ff,0xc79bff,0xffc21c][i%4],hp:60});
    e.g.userData.vida.visible=true;e.g.userData.vidaFundo.visible=true;
    e.ataqueCd=1+i*.3;e.morto=0;e.presoT=0;
    invasores.push(e);vidaBarra(e);
  }
  sincronizar();
}
function aliadosVisiveis(sim){
  if(typeof meteoroAtores==='undefined')return;
  meteoroAtores.forEach(function(a){
    if(a.grupo==='aliado'){a.g.visible=sim;a.hp=Math.max(a.hp||100,60);}
  });
}
function comecarGuerra(){
  V.cena=false;dialogueLock=false;
  if(!invasores.length&&!state.prefeituraCirculo)
    spawn(state.prefeituraRestantes||10);
  aliadosVisiveis(true);
  if(!state.weapon){state.weapon=true;state.equipped=true;state.mag=12;}
  state.ammo+=60;state.equipped=true;
  toast('👽 PRIMEIRA ONDA: 10 alienígenas! Defenda a prefeitura!',5200);
  if(window.CL_POLICIA)CL_POLICIA.chamarEmergencia('prefeitura');
  beep(196,.3,'sawtooth');save();setHud();
}
function iniciarEvento(){
  if(iniciado||state.prefeituraMissao!==0)return;
  iniciado=true;V.cena=true;dialogueLock=true;
  if(drv)exitVehicle();setAiming(false);resetControls();
  state.prefeituraMissao=1;state.prefeituraRestantes=10;
  state.prefeituraCirculo=false;save();setHud();
  /* palco da negociação: prefeito, irmão e Vrax frente a frente,
     câmera de lado pegando os rostos. */
  var p=P[ctrl];
  p.g.position.set(-233.5,0,1.8);p.g.rotation.y=-Math.PI/2;p.mv=false;
  V.prefeito.g.position.set(-235.6,0,4.2);
  V.prefeito.g.rotation.y=Math.PI/2;
  negociador.g.position.set(-228,0,-1);negociador.g.rotation.y=-Math.PI/2;
  negociador.g.visible=true;
  camYaw=Math.PI/2;
  toast('🛸 Um alienígena chegou à prefeitura querendo um acordo...',4200);
  setTimeout(function(){
    say(FALAS_ACORDO,p,true,comecarGuerra,'acordo-prefeitura');
  },700);
}
function ondaLimpa(){
  state.prefeituraRestantes=0;state.prefeituraCirculo=true;
  criarCirculo().visible=true;
  toast('🟠 Você derrotou os 10! Vá até o círculo laranjado em frente à prefeitura e aperte o botão.',6500);
  beep(880,.2);save();setHud();
}
function finalizar(){
  if(state.prefeituraMissao!==1||!state.prefeituraCirculo)return false;
  var pos=P[ctrl].g.position;
  if(dist2(pos.x,pos.z,PREF.frenteX,PREF.frenteZ)>4.6)return false;
  state.prefeituraMissao=2;state.prefeituraCirculo=false;
  state.prefeituraRestantes=0;state.money+=1200;
  if(circulo)circulo.visible=false;
  negociador.g.visible=true;
  negociador.g.position.set(-228,0,-1);negociador.g.rotation.y=-Math.PI/2;
  V.prefeito.g.position.set(-235.6,0,4.2);V.prefeito.g.rotation.y=Math.PI/2;
  P[ctrl].g.position.set(-233.5,0,1.8);P[ctrl].g.rotation.y=-Math.PI/2;
  save();setHud();beep(880,.2);setTimeout(function(){beep(1174,.28);},180);
  say(FALAS_VITORIA,P[ctrl],true,function(){
    negociador.g.visible=false;
    toast('🏆 Prefeitura defendida! +R$ 1200',5600);
  },'vitoria-prefeitura');
  return true;
}
V.acaoPrefeitura=function(pos){
  if(state.prefeituraMissao===1&&state.prefeituraCirculo&&
     dist2(pos.x,pos.z,PREF.frenteX,PREF.frenteZ)<4.6)
    return {label:'🏆 Finalizar defesa da prefeitura no círculo',
      executar:finalizar};
  return null;
};
V.registrarAcao(V.acaoPrefeitura);
V.hudPrefeitura=function(){
  if(state.prefeituraMissao!==1)return null;
  return {titulo:'🛸 Missão especial · Defender a prefeitura',
    texto:state.prefeituraCirculo?
      'Você derrotou a primeira onda! Vá até o círculo laranjado em frente à prefeitura e aperte o botão para finalizar.':
      'O prefeito recusou o acordo! Derrote a primeira onda de alienígenas. Restantes: '+
        sincronizar()+'/10'+(state.weapon?'':' — pegue uma pistola')};
};
V.objetivoPrefeitura=function(){
  if(state.prefeituraMissao!==1)return null;
  if(state.prefeituraCirculo)return {x:PREF.frenteX,z:PREF.frenteZ};
  var pos=P[ctrl].g.position,best=null,bd=1e9;
  vivos().forEach(function(a){
    var d=dist2(pos.x,pos.z,a.g.position.x,a.g.position.z);
    if(d<bd){bd=d;best=a.g.position;}
  });
  return best||{x:PREF.frenteX,z:PREF.frenteZ};
};
V.alvoPrefeituraNaMira=function(p,fx,fz){
  if(state.prefeituraMissao!==1||V.cena)return null;
  var best=null;
  if(aiming){
    var md=Math.max(58,H*.17),v=new THREE.Vector3();
    cam.updateMatrixWorld();
    vivos().forEach(function(a){
      if(dist2(p.g.position.x,p.g.position.z,a.g.position.x,a.g.position.z)>62)return;
      v.set(a.g.position.x,1.55,a.g.position.z).project(cam);
      if(v.z>1||v.z<-1)return;
      var d=Math.hypot(v.x*W/2,v.y*H/2);
      if(d<md){md=d;best=a;}
    });
    return best;
  }
  var bestDot=.855;
  vivos().forEach(function(a){
    var dx=a.g.position.x-p.g.position.x,dz=a.g.position.z-p.g.position.z;
    var d=Math.hypot(dx,dz);if(d>42||d<.1)return;
    var dot=(dx*fx+dz*fz)/d;
    if(dot>bestDot){bestDot=dot;best=a;}
  });
  return best;
};
V.acertarPrefeitura=function(a,dano){
  if(!a||a.hp<=0||a.morto)return;
  a.hp-=dano;vidaBarra(a);
  a.g.position.x+=(Math.random()-.5)*.4;a.g.position.z+=(Math.random()-.5)*.4;
  if(a.hp<=0){
    a.morto=.001;sincronizar();beep(320,.25,'sawtooth');
    toast('👽 Invasor derrotado! Restantes: '+state.prefeituraRestantes+'/10',2200);
    if(!vivos().length&&!state.prefeituraCirculo)ondaLimpa();
    save();setHud();
  }else beep(980,.08,'square');
};
function traco(de,para,cor){
  var geo=new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(de.x,1.55,de.z),new THREE.Vector3(para.x,1.45,para.z)]);
  var linha=new THREE.Line(geo,new THREE.LineBasicMaterial({color:cor}));
  S.add(linha);tiros.push({linha:linha,vida:.1});
}
function machucarJogador(dano){
  state.health=Math.max(0,(state.health==null?100:state.health)-dano);
  beep(160,.16,'sawtooth');setHud();save();
  if(state.health<=0){
    state.health=50;
    P[ctrl].g.position.set(PREF.frenteX+4,0,6);
    toast('💥 Você caiu, mas o povo te socorreu! Volte pra defender a prefeitura!',5200);
    save();setHud();
  }
}
V.registrarAtualizacao(function(t,dt,pos){
  /* gatilho claro e salvo: depois do meteoro, chegar na prefeitura */
  if(mode==='play'&&bootDone&&!V.cena&&!rocketState&&!fly&&!paused&&
     state.meteoroMissao===2&&state.prefeituraMissao===0&&
     dist2(pos.x,pos.z,PREF.frenteX,PREF.frenteZ)<19)
    iniciarEvento();
  if(circulo&&circulo.visible){
    var pulso=1+Math.sin(t*4)*.07;circulo.scale.set(pulso,1,pulso);
    var tri=circulo.getObjectByName('tri');
    if(tri){tri.position.y=5.8+Math.sin(t*3.4)*.35;tri.rotation.y=t*1.8;}
  }
  for(var ti=tiros.length-1;ti>=0;ti--){
    tiros[ti].vida-=dt;
    if(tiros[ti].vida<=0){S.remove(tiros[ti].linha);
      tiros[ti].linha.geometry.dispose();tiros.splice(ti,1);}
  }
  if(state.prefeituraMissao!==1||V.cena)return;
  var jogador=P[ctrl].g.position;
  for(var i=invasores.length-1;i>=0;i--){
    var a=invasores[i],u=a.g.userData;
    if(u.vida){u.vida.lookAt(cam.position);u.vidaFundo.lookAt(cam.position);}
    if(a.morto){
      a.morto+=dt;
      if(u.mixer){window.CL_MODELOS3D.tocarAnimacao(a.g,'die',true);
        u.mixer.update(dt);a.g.position.y=0;}
      else{a.g.rotation.x=-Math.min(1,a.morto*2.4)*Math.PI/2;a.g.position.y=.25;}
      if(a.morto>2.2){S.remove(a.g);invasores.splice(i,1);}
      continue;
    }
    /* alvo: jogador, prefeito ou aliado mais perto */
    var alvoPos=jogador,melhorD=dist2(a.g.position.x,a.g.position.z,jogador.x,jogador.z);
    var alvoEntidade=null;
    [V.prefeito].concat(typeof meteoroAtores!=='undefined'?
      meteoroAtores.filter(function(x){return x.grupo==='aliado'&&x.hp>0;}):[])
      .forEach(function(x){
        var d=dist2(a.g.position.x,a.g.position.z,x.g.position.x,x.g.position.z);
        if(d<melhorD){melhorD=d;alvoPos=x.g.position;alvoEntidade=x;}
      });
    var dx=alvoPos.x-a.g.position.x,dz=alvoPos.z-a.g.position.z;
    var dist=Math.hypot(dx,dz)||1;
    a.mv=false;
    if(dist>3.8){
      var vel=2.75;
      a.g.position.x+=dx/dist*vel*dt;a.g.position.z+=dz/dist*vel*dt;
      a.g.rotation.y=Math.atan2(dx,dz);a.mv=true;
    }else a.g.rotation.y=Math.atan2(dx,dz);
    if(u.mixer){window.CL_MODELOS3D.tocarAnimacao(a.g,a.mv?'walk':'idle',false,a.mv?.9:1);
      u.mixer.update(dt);a.g.position.y=0;}
    a.ataqueCd-=dt;
    if(a.ataqueCd<=0&&dist<24){
      a.ataqueCd=1.5+Math.random()*1.1;
      traco(a.g.position,alvoPos,0x7be4ff);beep(1240,.07,'square');
      if(!alvoEntidade)machucarJogador(5);
      else{alvoEntidade.hp-=8;
        if(alvoEntidade.hp<=0&&alvoEntidade!==V.prefeito){
          alvoEntidade.g.visible=false;
          toast('😢 '+alvoEntidade.name+' caiu defendendo a cidade!',3200);
        }
        if(alvoEntidade===V.prefeito&&alvoEntidade.hp<35){
          alvoEntidade.hp=35;
          toast('🏛️ Proteja o prefeito Josinaldo Belmiro!',3200);
        }
      }
    }
  }
  /* aliados atiram junto, sem roubar a missão do jogador */
  if(typeof meteoroAtores!=='undefined'&&vivos().length){
    meteoroAtores.forEach(function(at){
      if(at.grupo!=='aliado'||!at.g.visible||at.hp<=0)return;
      at.tiroCd=(at.tiroCd||1)-dt;
      var alvo=vivos()[0],bd=1e9;
      vivos().forEach(function(a){
        var d=dist2(at.g.position.x,at.g.position.z,a.g.position.x,a.g.position.z);
        if(d<bd){bd=d;alvo=a;}
      });
      at.g.rotation.y=Math.atan2(alvo.g.position.x-at.g.position.x,
        alvo.g.position.z-at.g.position.z);
      pose(at,t,dt);
      if(at.tiroCd<=0&&bd<34){
        at.tiroCd=1.7+Math.random();
        traco(at.g.position,alvo.g.position,0xffc21c);
        if(Math.random()<.55)V.acertarPrefeitura(alvo,7);
      }
    });
  }
});
/* retomar save no meio da guerra / círculo / já concluído */
if(state.prefeituraMissao===1){
  iniciado=true;negociador.g.visible=true;aliadosVisiveis(true);
  if(state.prefeituraCirculo)criarCirculo().visible=true;
  else spawn(state.prefeituraRestantes||10);
}
V.invasoresPrefeitura=invasores;V.negociador=negociador;
})();
