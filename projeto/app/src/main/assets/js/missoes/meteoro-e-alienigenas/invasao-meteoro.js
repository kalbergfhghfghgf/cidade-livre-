/* Pastinha: alienigenas/ — história do meteoro e invasão na Cidade Nova.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* ====== História do meteoro na Cidade Nova (v6.8) ======
   Pastas: cidades/ (pontos), falas/ (diálogos), cutscenes/ (roteiro),
   missoes/ (regra das ondas), personagens/ (alienígenas/naves),
   texturas/ (fumaça/fogo). O núcleo executa e reaproveita cutscene,
   balões com lábios/gestos, mira, save e HUD existentes. */
var meteoroCena=null,meteoroCenaVistaNestaSessao=false,meteoroAtores=[],meteoroAliens=[],meteoroNaves=[],
    meteoroDestruicao=null,meteoroAmbulancia=null,meteoroCarrosFuga=[],
    meteoroFumaca=null,meteoroFogos=[],meteoroTracos=[],meteoroTransicao=0,
    meteoroPausada=false,meteoroVitoriaT=0,meteoroReplayBtn=null,
    meteoroOndaAtiva=false; /* v7.1: onda já nasceu e ainda não foi limpa */
var MET=window.CL_CIDADE_NOVA,MIS=window.CL_MISSAO_METEORO,
    FAL=window.CL_FALAS_METEORO,CUT=window.CL_CUTSCENE_METEORO;

function meteoroSom(tipo){
  if(state.soundOn===false)return;
  var ctx=ensureAudio();if(!ctx)return;
  try{
    var t=ctx.currentTime;
    if(tipo==='impacto'){batida(t,true);beep(55,.8,'sawtooth');beep(38,1.1,'triangle');return;}
    if(tipo==='tiro'){batida(t,false);beep(150,.07,'square');return;}
    if(tipo==='raio'){beep(1250,.16,'sawtooth');return;}
    var o=ctx.createOscillator(),g=ctx.createGain();
    o.connect(g);g.connect(ctx.destination);
    if(tipo==='sirene'){
      o.type='triangle';
      o.frequency.setValueAtTime(720,t);
      o.frequency.linearRampToValueAtTime(980,t+.22);
      o.frequency.linearRampToValueAtTime(720,t+.44);
      g.gain.setValueAtTime(.05,t);
      g.gain.exponentialRampToValueAtTime(.001,t+.48);
      o.start(t);o.stop(t+.5);
    }else if(tipo==='grito'){
      o.type='sine';
      o.frequency.setValueAtTime(1180,t);
      o.frequency.exponentialRampToValueAtTime(1750,t+.16);
      o.frequency.exponentialRampToValueAtTime(900,t+.42);
      g.gain.setValueAtTime(.045,t);
      g.gain.exponentialRampToValueAtTime(.001,t+.46);
      o.start(t);o.stop(t+.5);
    }else if(tipo==='nave'){
      o.type='sine';
      o.frequency.setValueAtTime(180,t);
      o.frequency.exponentialRampToValueAtTime(620,t+.7);
      g.gain.setValueAtTime(.04,t);
      g.gain.exponentialRampToValueAtTime(.001,t+.8);
      o.start(t);o.stop(t+.85);
    }
  }catch(e){}
}
var meteoroAtorSeq=0;
function meteoroAtor(nome,opcoes,x,z,grupo){
  /* v7.6: atores da história na base animada, homem/mulher diferenciados */
  if(!opcoes.modelo3d){
    var mulher=/Curiosa|Dona|Moradora|Socorrista Ana|Ferido 2/.test(nome)||
      opcoes.hairStyle==='long'||opcoes.hairStyle==='bun';
    var peles=['#e8b48c','#b97a52','#f2bd96','#8a5a3b'];
    opcoes.mulher=mulher;
    opcoes.modelo3d={tipo:'irmao',sexo:mulher?'f':'m',
      cabelo:mulher?(meteoroAtorSeq%2?'coque':'longo'):
        (/Policial/.test(nome)?'bone':
          (opcoes.hairStyle==='bald'?'careca':'curto')),
      boneCor:'#14213d',barba:!!opcoes.beard,
      vestido:mulher&&grupo!=='aliado'&&grupo!=='socorro'?
        (opcoes.pants||'#3a4a5e'):null,
      altura:1.64+(meteoroAtorSeq%4)*.05,
      largura:grupo==='aliado'?1.04:(mulher?.9:.98),
      cores:{shirt:opcoes.shirt||'#2477c9',pants:opcoes.pants||'#3a4a5e',
        hair:opcoes.hair||'#2c2f38',
        skin:peles[meteoroAtorSeq%peles.length],
        details:opcoes.shirt2||'#ffffff'}};
    meteoroAtorSeq++;
  }
  var g=mkPerson(opcoes);g.position.set(x,0,z);S.add(g);
  var a={g:g,name:nome,d:{},ph:Math.random()*6,mv:false,seedOff:Math.random()*6,
    talkUntil:0,hp:100,tiroCd:Math.random(),grupo:grupo||'',home:[x,z]};
  meteoroAtores.push(a);return a;
}
function meteoroCriarAtores(){
  var base={h:1,w:.92,skin:'#e8b48c',hair:'#2c2f38',shirt2:'#ffffff',
    pattern:'plain',pants:'#3a4a5e',shoes:'#20242a'};
  function op(extra){var o={};for(var k in base)o[k]=base[k];
    for(var q in extra)o[q]=extra[q];return o;}
  meteoroAtor('Curioso do Santa Cruz',op({shirt:'#f2b01e'}),-158,8,'curioso');
  meteoroAtor('Curiosa do Santa Cruz',op({shirt:'#d83a6b',hairStyle:'long',w:.84}),-160,11,'curioso');
  meteoroAtor('Seu Antenor',op({shirt:'#1d9e75',hair:'#d8d8d8',hairStyle:'bald',beard:true}),-162,6,'curioso');
  meteoroAtor('Dona Lourdes',op({shirt:'#6d5df0',hairStyle:'bun',w:.9}),-164,13,'curioso');
  meteoroAtor('Policial da Cidade Nova',op({shirt:'#1d3557',shirt2:'#ffc21c',
    pants:'#14213d',hairStyle:'capBack',extra:'capBack',h:1.05}),-188,14,'aliado');
  meteoroAtor('Morador armado',op({shirt:'#7a4a32',beard:true}),-232,-14,'aliado');
  meteoroAtor('Moradora armada',op({shirt:'#1593c9',hairStyle:'long',w:.84}),-188,-16,'aliado');
  meteoroAtor('Socorrista Ana',op({shirt:'#f4f7fa',shirt2:'#d83a34',
    pants:'#d83a34',hairStyle:'bun',w:.86}),-198,10,'socorro');
  meteoroAtor('Socorrista Paulo',op({shirt:'#f4f7fa',shirt2:'#d83a34',
    pants:'#d83a34'}),-194,4,'socorro');
  MET.feridos.forEach(function(p,i){
    var f=meteoroAtor('Ferido '+(i+1),op({shirt:['#e67e22','#2477c9','#8a5a3b'][i],
      hairStyle:i===1?'long':'flat'}),p[0],p[1],'ferido');
    f.g.rotation.x=-Math.PI/2;f.g.position.y=.28;f.baseY=.28;f.g.rotation.z=i*.7;
  });
  meteoroAtores.forEach(function(a){a.g.visible=false;});
}
function meteoroCriarVeiculos(){
  var amb=carModel(2,0xf4f7fa);
  var cruzV=BX(.18,.9,.08,C(0xd83a34,.5));cruzV.position.set(0,1.75,1.78);amb.g.add(cruzV);
  var cruzH=BX(.62,.2,.08,C(0xd83a34,.5));cruzH.position.set(0,1.75,1.79);amb.g.add(cruzH);
  var barra=BX(1.15,.18,.34,C(0x22262c,.5));barra.position.set(0,2.42,-.2);amb.g.add(barra);
  var luzR=BX(.42,.16,.3,new THREE.MeshBasicMaterial({color:0xff2a22}));
  luzR.position.set(-.3,2.56,-.2);amb.g.add(luzR);
  var luzB=BX(.42,.16,.3,new THREE.MeshBasicMaterial({color:0x2266ff}));
  luzB.position.set(.3,2.56,-.2);amb.g.add(luzB);
  amb.luzR=luzR;amb.luzB=luzB;
  amb.g.position.set(MET.ambulancia.x,0,MET.ambulancia.z);
  amb.g.rotation.y=MET.ambulancia.heading;amb.g.visible=false;S.add(amb.g);
  meteoroAmbulancia=amb;
  [0xd83a34,0x2477c9,0xf2b01e].forEach(function(cor,i){
    var c=carModel(i%2,cor);
    c.g.position.set(-232+i*9,0,-2.6);c.g.rotation.y=Math.PI/2;
    c.g.visible=false;S.add(c.g);meteoroCarrosFuga.push(c);
  });
}
function meteoroCriarDestruicao(){
  var g=new THREE.Group(),cx=MET.cratera.x,cz=MET.cratera.z;
  var crater=new THREE.Mesh(new THREE.CircleGeometry(MET.cratera.raio,36),
    new THREE.MeshStandardMaterial({color:0x2b2521,roughness:1}));
  crater.rotation.x=-Math.PI/2;crater.position.set(cx,.1,cz);crater.receiveShadow=false;g.add(crater);
  var anel=new THREE.Mesh(new THREE.TorusGeometry(MET.cratera.raio,.75,10,40),
    C(0x4a3d33,.98));
  anel.rotation.x=Math.PI/2;anel.scale.z=.35;anel.position.set(cx,.16,cz);g.add(anel);
  var pedraGeo=new THREE.DodecahedronGeometry(1,0);
  var pedraMat=C(0x5a4f45,.98),tijoloMat=C(0x9a5a44,.95);
  for(var i=0;i<42;i++){
    var ang=i*2.399,rr=4.4+(i%6)*.85;
    var pedra=new THREE.Mesh(pedraGeo,i%3?tijoloMat:pedraMat);
    pedra.position.set(cx+Math.cos(ang)*rr,.28+(i%3)*.1,cz+Math.sin(ang)*rr);
    pedra.scale.set(.6+(i%5)*.28,.45+(i%3)*.3,.6+(i%4)*.24);
    pedra.rotation.set(i*.7,i*1.3,i*.4);g.add(pedra);
  }
  for(var j=0;j<12;j++){
    var viga=BX(3.6+(j%3),.28,.34,C(0x3a3f47,.7));
    var a2=j*2.1;viga.position.set(cx+Math.cos(a2)*(5.2+(j%5)*.75),.32,cz+Math.sin(a2)*(5.2+(j%5)*.75));
    viga.rotation.set(.25,j*1.1,.18);g.add(viga);
  }
  /* fogo e fumaça limitados, reaproveitando as texturas de efeito */
  for(var f=0;f<8;f++){
    var sp=new THREE.Sprite(new THREE.SpriteMaterial({
      map:window.CL_TEXTURAS_EFEITOS.fogo(),transparent:true,depthWrite:false}));
    var af=f*2.4;sp.position.set(cx+Math.cos(af)*(4.6+f*.7),1.1,cz+Math.sin(af)*(4.6+f*.7));
    sp.scale.set(2.4,3.2,1);g.add(sp);meteoroFogos.push(sp);
  }
  var n=110,pos=new Float32Array(n*3),vel=[];
  for(var s2=0;s2<n;s2++){
    pos[s2*3]=cx+(Math.random()-.5)*15;
    pos[s2*3+1]=Math.random()*13;
    pos[s2*3+2]=cz+(Math.random()-.5)*15;
    vel.push(.7+Math.random()*1.1);
  }
  var geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  var fumaca=new THREE.Points(geo,new THREE.PointsMaterial({
    map:window.CL_TEXTURAS_EFEITOS.fumaca(),size:5.5,transparent:true,
    opacity:.55,depthWrite:false}));
  g.add(fumaca);meteoroFumaca={pontos:fumaca,vel:vel};
  g.visible=false;S.add(g);meteoroDestruicao=g;
}
function meteoroDanificarPredios(){
  cidadeNovaPredios.forEach(function(pr){
    var d=dist2(pr.x,pr.z,MET.cratera.x,MET.cratera.z);
    if(!pr.m.userData.orig){
      var mats=[];
      pr.m.traverse(function(o){
        if(o.isMesh)mats.push({mesh:o,material:o.material});
      });
      pr.m.userData.orig={y:pr.m.position.y,rz:pr.m.rotation.z,
        ry:pr.m.rotation.y,sy:pr.m.scale.y,mats:mats};
    }
    if(d<46||pr.x>=-210){ /* metade da cidade destruída, ruas livres */
      var forca=clamp(1-d/58,.28,.82);
      pr.m.scale.y=1-forca*.55; /* prédio novo entorta/abaixa a partir do chão */
      pr.m.position.y=0;
      pr.m.rotation.z=(pr.x<MET.cratera.x?-1:1)*forca*.07;
      if(!pr.m.userData.queimado){
        pr.m.userData.queimado=true;
        pr.m.userData.orig.mats.forEach(function(item){
          var c=item.material.clone();
          if(c.color)c.color.multiplyScalar(.42);
          item.mesh.material=c;
        });
      }
    }
  });
}
function meteoroRestaurarPredios(){
  cidadeNovaPredios.forEach(function(pr){
    var o=pr.m.userData.orig;if(!o)return;
    pr.m.position.y=o.y;pr.m.rotation.z=o.rz;pr.m.rotation.y=o.ry;
    pr.m.scale.y=o.sy;
    o.mats.forEach(function(item){item.mesh.material=item.material;});
    pr.m.userData.queimado=false;
  });
}
function meteoroMostrarPosImpacto(){
  if(meteoroDestruicao)meteoroDestruicao.visible=true;
  meteoroDanificarPredios();
  if(meteoroAmbulancia){
    meteoroAmbulancia.g.visible=true;
    meteoroAmbulancia.g.position.set(MET.ambulancia.x,0,MET.ambulancia.z);
    meteoroAmbulancia.g.rotation.y=MET.ambulancia.heading;
  }
  meteoroAtores.forEach(function(a,i){
    a.g.visible=true;
    if(a.grupo==='ferido'){a.g.rotation.x=-Math.PI/2;a.g.position.y=.28;a.baseY=.28;}
    else if(a.hp<=0){a.hp=60;a.g.rotation.x=0;a.g.position.y=0;}
    if(a.grupo==='curioso'){
      var p=MET.curiosos[i%MET.curiosos.length];
      a.g.position.set(p[0],0,p[1]);a.home=[p[0],p[1]];
    }
  });
  MET.naves.forEach(function(p,i){
    var nave=meteoroNaves[i];if(!nave)return;
    nave.visible=true;nave.scale.setScalar(1);nave.position.set(p[0],2.1,p[1]);
  });
  pedestres.forEach(function(p,i){
    p.panico=false;p.curioso=i%3===0;
    if(p.curioso){
      p.x=MET.pontosSeguros[i%MET.pontosSeguros.length][0];
      p.z=MET.pontosSeguros[i%MET.pontosSeguros.length][1];
      p.g.position.set(p.x,0,p.z);
    }
  });
}
function meteoroCriarNavesEMeteoro(){
  MET.naves.forEach(function(p){
    var nave=window.CL_ALIENIGENAS.criarNave();
    nave.position.set(p[0],70,p[1]);nave.visible=false;S.add(nave);
    meteoroNaves.push(nave);
  });
  var g=new THREE.Group();
  var pedra=new THREE.Mesh(new THREE.DodecahedronGeometry(2.5,0),C(0x4a3428,1));
  g.add(pedra);
  var chama=new THREE.Sprite(new THREE.SpriteMaterial({
    map:window.CL_TEXTURAS_EFEITOS.fogo(),transparent:true,depthWrite:false}));
  chama.scale.set(11,15,1);chama.position.set(3.5,5.5,0);g.add(chama);
  var luz=new THREE.PointLight(0xff8a3c,2.6,70);g.add(luz);
  g.visible=false;S.add(g);
  return g;
}
var meteoroPedra=null,meteoroCirculoFinal=null;
function meteoroCriarCirculoFinal(){
  var g=new THREE.Group();
  var anel=new THREE.Mesh(new THREE.TorusGeometry(3.4,.32,12,48),
    new THREE.MeshBasicMaterial({color:0xff7a1a}));
  anel.rotation.x=Math.PI/2;anel.position.y=.35;g.add(anel);
  var disco=new THREE.Mesh(new THREE.CircleGeometry(3.4,40),
    new THREE.MeshBasicMaterial({color:0xffc21c,transparent:true,
      opacity:.15,side:THREE.DoubleSide,depthWrite:false}));
  disco.rotation.x=-Math.PI/2;disco.position.y=.18;g.add(disco);
  var feixe=new THREE.Mesh(new THREE.CylinderGeometry(2.7,3.0,12,32,1,true),
    new THREE.MeshBasicMaterial({color:0xffa63c,transparent:true,
      opacity:.05,side:THREE.FrontSide,depthWrite:false}));
  feixe.position.y=6;g.add(feixe);
  var tri=new THREE.Mesh(new THREE.ConeGeometry(1.1,2.2,4),
    new THREE.MeshBasicMaterial({color:0xffc21c}));
  tri.rotation.x=Math.PI;tri.position.y=6.2;tri.name='trianguloCirculo';
  g.add(tri);
  g.position.set(MET.cratera.x,0,MET.cratera.z);
  g.visible=false;S.add(g);meteoroCirculoFinal=g;
}
function meteoroMostrarCirculo(){
  if(!meteoroCirculoFinal)meteoroCriarCirculoFinal();
  meteoroCirculoFinal.visible=!!(state.meteoroMissao===1&&state.meteoroCirculo);
}
function meteoroPertoCirculo(){
  if(!(state.meteoroMissao===1&&state.meteoroCirculo)||drv||meteoroCena)
    return false;
  var pos=P[ctrl].g.position;
  return dist2(pos.x,pos.z,MET.cratera.x,MET.cratera.z)<4.6;
}
function meteoroFinalizarCirculo(){
  if(!meteoroPertoCirculo())return false;
  var novo=MIS.avancar({visto:state.meteoroVisto,missao:state.meteoroMissao,
    onda:1,restantes:0,circulo:state.meteoroCirculo},'finalizarCirculo');
  if(novo.missao!==2)return false;
  state.meteoroMissao=2;state.meteoroCirculo=false;state.meteoroRestantes=0;
  state.money+=novo.recompensa; /* pontos uma vez só */
  meteoroVitoriaT=5;meteoroMostrarCirculo();
  if(window.CL_EXPRESSOES){
    meteoroAtores.concat(pedestres).forEach(function(a){
      if(!a.g.visible)return;
      a.aliviado=true;a.gestoAmbiente=true;
      CL_EXPRESSOES.definir(a,a.grupo==='ferido'?'alegria':
        (a.mulher?'alegria':'carinho'),10,true);
    });
  }
  save();setHud();hideBeacon();
  beep(880,.2);setTimeout(function(){beep(1174,.28);},180);
  /* o personagem continua onde está, no meio da cratera: nada de
     teleportar de volta pra praça */
  say(FAL.vitoria,P[ctrl],true,function(){
    toast('🏆 Cidade Nova defendida! +R$ '+novo.recompensa,5600);
    var m=currentMission();if(m)setBeacon(m);
  },'vitoria');
  return true;
}
function meteoroInit(){
  meteoroCriarAtores();
  meteoroCriarVeiculos();
  meteoroCriarDestruicao();
  meteoroPedra=meteoroCriarNavesEMeteoro();
  /* botão de rever o evento na pausa (só aparece depois que ele acontece) */
  var card=document.querySelector('#pauseMenu .pause-card');
  if(card){
    meteoroReplayBtn=document.createElement('button');
    meteoroReplayBtn.className='pause-btn';
    meteoroReplayBtn.textContent='☄️ Rever o meteoro';
    meteoroReplayBtn.style.display='none';
    var som=$('pauseSoundBtn');
    if(som)card.insertBefore(meteoroReplayBtn,som);else card.appendChild(meteoroReplayBtn);
    meteoroReplayBtn.addEventListener('click',function(){
      if(!state.meteoroVisto||meteoroCena)return;
      closePause();
      if(drv)exitVehicle();
      P[ctrl].g.position.set(-174,0,8);P[ctrl].g.visible=true;
      camYaw=Math.PI/2;
      iniciarMeteoro(true);
    });
  }
  meteoroCriarCirculoFinal();
  if(state.meteoroVisto){
    meteoroMostrarPosImpacto();
    if(state.meteoroMissao===1){
      if(state.meteoroCirculo){
        meteoroMostrarCirculo();
      }else{
        var q=state.meteoroRestantes||MIS.ondas[0];
        meteoroSpawnOnda(1,q);
      }
      setBeacon(MIS.centro);
    }
  }
}
function meteoroReset(){
  meteoroCena=null;meteoroTransicao=0;meteoroVitoriaT=0;meteoroPausada=false;
  meteoroOndaAtiva=false;
  meteoroAliens.forEach(function(a){S.remove(a.g);});meteoroAliens=[];
  meteoroTracos.forEach(function(t){S.remove(t.linha);});meteoroTracos=[];
  if(meteoroDestruicao)meteoroDestruicao.visible=false;
  meteoroRestaurarPredios();
  if(meteoroAmbulancia)meteoroAmbulancia.g.visible=false;
  meteoroCarrosFuga.forEach(function(c){c.g.visible=false;});
  meteoroAtores.forEach(function(a){a.g.visible=false;a.hp=100;a.g.rotation.x=0;});
  meteoroNaves.forEach(function(n){n.visible=false;});
  if(meteoroPedra)meteoroPedra.visible=false;
  if(meteoroCirculoFinal)meteoroCirculoFinal.visible=false;
  pedestres.forEach(function(p){p.panico=false;p.curioso=false;p.aliviado=false;
    if(window.CL_EXPRESSOES)CL_EXPRESSOES.encerrar(p);});
  meteoroAtores.forEach(function(a){a.aliviado=false;
    if(window.CL_EXPRESSOES)CL_EXPRESSOES.encerrar(a);});
  dialogueLock=false;
}
function iniciarMeteoro(replay){
  if(meteoroCena)return;
  meteoroCenaVistaNestaSessao=true;
  if(drv)exitVehicle();
  setAiming(false);resetControls();
  /* o evento tem prioridade: fecha loja/conversa/cutscene que estiver segurando o gatilho */
  if(typeof shopType!=='undefined'&&shopType){shopType=null;if($('shop'))$('shop').style.display='none';}
  dialogue=[];currentLine=null;if($('bubble'))$('bubble').style.display='none';calar();
  introCutscene=null;switchAnim=null;
  if($('switchSplash'))$('switchSplash').style.display='none';
  if(!replay&&state.meteoroMissao===0){
    var novo=MIS.avancar({visto:state.meteoroVisto,missao:state.meteoroMissao,
      onda:1,restantes:state.meteoroRestantes,circulo:state.meteoroCirculo},
      'entrouNaCidade');
    state.meteoroVisto=novo.visto;state.meteoroMissao=novo.missao;
    state.meteoroOnda=1;state.meteoroRestantes=novo.restantes;
    state.meteoroCirculo=novo.circulo;
    save();
  }else if(!replay&&state.meteoroMissao===1){
    state.meteoroVisto=true;save(); /* retoma a missão sem zerar onda/recompensa */
  }
  meteoroAliens.forEach(function(a){S.remove(a.g);});meteoroAliens=[];
  meteoroOndaAtiva=false;meteoroTransicao=0;
  meteoroCena={t:0,replay:!!replay,feitos:{},sireneCd:0};
  dialogueLock=true;
  meteoroNaves.forEach(function(n,i){
    n.visible=true;n.scale.setScalar(2.55);
    n.position.set(-278+i*20,88-i*8,-112+i*38);
  });
  if(meteoroPedra)meteoroPedra.visible=false;
  toast('🌙 Olha pro céu... o que são aquelas luzes vindo da Lua?',4200);
  meteoroSom('nave');
  setHud();
}
function meteoroImpacto(){
  meteoroMostrarPosImpacto();
  meteoroSom('impacto');
  pedestres.forEach(function(p,i){
    p.panico=true;p.curioso=false;p.aliviado=false;
    var seguro=MET.pontosSeguros[i%MET.pontosSeguros.length];
    p.alvoX=seguro[0];p.alvoZ=seguro[1];
    if(window.CL_EXPRESSOES){
      p.gestoAmbiente=true;
      CL_EXPRESSOES.definir(p,p.mulher?'pavor':'medo',20,true);
    }
  });
  meteoroCarrosFuga.forEach(function(c,i){
    c.g.visible=true;c.g.position.set(-230+i*10,0,-2.6);c.g.rotation.y=Math.PI/2;
  });
  if(meteoroAmbulancia){
    meteoroAmbulancia.g.visible=true;
    meteoroAmbulancia.g.position.set(-148,0,7);
    meteoroAmbulancia.g.rotation.y=-Math.PI/2;
  }
  meteoroAtores.forEach(function(a){
    if(a.grupo==='curioso'){a.g.visible=true;a.g.position.set(-156,0,8+Math.random()*6);}
    /* v8.4: aliados/socorro entram depois. Na fala de pânico eles
       ficavam colados nos moradores que falam e parecia personagem
       duplicado/bugado na mesma cena. */
    else if(a.grupo==='aliado'||a.grupo==='socorro')a.g.visible=false;
    else a.g.visible=true;
    a.aliviado=false;
    if(window.CL_EXPRESSOES){
      a.gestoAmbiente=true;
      CL_EXPRESSOES.definir(a,
        a.grupo==='ferido'?'dor':
        a.grupo==='socorro'?'preocupacao':
        a.grupo==='aliado'?'determinacao':'surpresa',20,true);
    }
  });
}
function meteoroFimDaCena(){
  var replay=meteoroCena&&meteoroCena.replay;
  meteoroCena=null;dialogueLock=false;
  pedestres.forEach(function(p,i){
    p.panico=false;p.curioso=i%3===0;
    p.g.userData.arms[0].rotation.z=-.24;p.g.userData.arms[1].rotation.z=.24;
    if(window.CL_EXPRESSOES){
      p.gestoAmbiente=false;
      CL_EXPRESSOES.definir(p,p.curioso?'preocupacao':'conversa',5,true);
    }
  });
  if(meteoroPedra)meteoroPedra.visible=false;
  meteoroCarrosFuga.forEach(function(c){c.g.visible=false;});
  if(state.meteoroMissao===1){
    if(!state.weapon){
      state.weapon=true;state.equipped=true;state.ammo+=60;state.mag=12;
      toast('🔫 O policial te emprestou uma pistola! Ajude a defender a Cidade Nova!',5200);
    }else{
      state.ammo+=30;state.equipped=true;
      toast('👽 Defenda a Cidade Nova! Munição extra: +30 balas.',4600);
    }
    if(!meteoroAliens.length&&!state.meteoroCirculo)
      meteoroSpawnOnda(1,state.meteoroRestantes||MIS.ondas[0]);
    meteoroAliens.forEach(function(a){a.hp=MIS.vidaAlienigena;a.morto=0;a.presoT=0;meteoroVidaAlien(a);});
    meteoroOndaAtiva=meteoroAliens.length>0;meteoroSincronizarRestantes();
    setBeacon(MIS.centro);
  }else if(replay){
    meteoroAliens.forEach(function(a){S.remove(a.g);});meteoroAliens=[];
    meteoroOndaAtiva=false;
    toast('☄️ Foi assim que o meteoro caiu na Cidade Nova.',4200);
    var m=currentMission();if(m)setBeacon(m);else hideBeacon();
  }
  save();setHud();
}
function meteoroPular(){
  if(!meteoroCena)return;
  dialogue=[];currentLine=null;$('bubble').style.display='none';calar();
  if(!meteoroCena.feitos.impacto)meteoroImpacto();
  meteoroMostrarPosImpacto();
  if(state.meteoroMissao===1&&!meteoroAliens.length&&!state.meteoroCirculo)
    meteoroSpawnOnda(1,state.meteoroRestantes||MIS.ondas[0]);
  meteoroFimDaCena();
}
function meteoroAliensVivos(){
  return meteoroAliens.filter(function(a){return a.hp>0&&!a.morto;});
}
function meteoroSincronizarRestantes(){
  state.meteoroRestantes=meteoroAliensVivos().length;
  return state.meteoroRestantes;
}
function meteoroSpawnOnda(onda,quantidade){
  onda=1; /* v7.5: uma onda só */
  var total=quantidade||MIS.ondas[0];
  total=Math.max(1,Math.min(MIS.ondas[0],total));
  for(var i=0;i<total;i++){
    var g=window.CL_ALIENIGENAS.criarAlienigena(i+onda);
    var ang=(i/total)*Math.PI*2+onda;
    var x=MET.cratera.x+Math.cos(ang)*7.5,z=MET.cratera.z+Math.sin(ang)*7.5;
    g.position.set(x,0,z);g.rotation.y=Math.atan2(-Math.cos(ang),-Math.sin(ang));
    S.add(g);
    var nome=(i===0)?'Comandante Zorg':'Invasor '+(i+1);
    var a={g:g,name:nome,d:{},ph:i*1.7,mv:false,seedOff:i*2.3,talkUntil:0,
      hp:MIS.vidaAlienigena,ataqueCd:1+i*.35,morto:0,presoT:0};
    meteoroAliens.push(a);meteoroVidaAlien(a);
  }
  meteoroOndaAtiva=true;meteoroSincronizarRestantes();
}
function meteoroVidaAlien(a){
  var vida=a.g.userData.vida;if(!vida)return;
  var k=clamp(a.hp/MIS.vidaAlienigena,0,1);
  vida.scale.x=Math.max(.001,k);
  vida.position.x=-(1-k)*.525;
  vida.material.color.setHex(k>.5?0x7be495:k>.25?0xffc21c:0xff5040);
}
function meteoroRestantesTotal(){
  if(state.meteoroMissao!==1)return 0;
  if(state.meteoroCirculo)return 0;
  var vivos=meteoroAliensVivos().length;
  /* antes da onda nascer (cutscene) o contador ja mostra a onda inteira,
     nunca 0; depois que ela nasce, mostra os vivos de verdade */
  if(vivos===0&&!meteoroOndaAtiva)return state.meteoroRestantes||MIS.ondas[0];
  return vivos;
}
function meteoroAlvoAtual(){
  var pos=drv?drv.g.position:P[ctrl].g.position,best=null,bd=1e9;
  meteoroAliensVivos().forEach(function(a){
    var d=dist2(pos.x,pos.z,a.g.position.x,a.g.position.z);
    if(d<bd){bd=d;best=a.g.position;}
  });
  return best||{x:MET.cratera.x,z:MET.cratera.z};
}
function meteoroTraco(de,para,cor){
  var geo=new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(de.x,1.55,de.z),new THREE.Vector3(para.x,1.45,para.z)]);
  var linha=new THREE.Line(geo,new THREE.LineBasicMaterial({color:cor}));
  S.add(linha);meteoroTracos.push({linha:linha,vida:.1});
}
function meteoroAcertarAlien(a,dano,doJogador){
  if(!a||a.hp<=0||a.morto)return;
  if(meteoroCena)a.hp=Math.max(2,a.hp-dano); /* na cutscene ninguém morre antes da missão */
  else a.hp-=dano;
  meteoroVidaAlien(a);
  a.g.position.x+=(Math.random()-.5)*.5;a.g.position.z+=(Math.random()-.5)*.5;
  if(a.hp<=0&&!meteoroCena){
    a.morto=.001;
    meteoroSincronizarRestantes();
    beep(320,.25,'sawtooth');
    toast('👽 Alienígena derrotado! Restantes: '+
      meteoroRestantesTotal(),2200);
    save();setHud();
  }else if(doJogador)beep(980,.08,'square');
}
function meteoroAlienNaMira(p,fx,fz){
  if(!meteoroAliens.length||state.meteoroMissao!==1)return null;
  var best=null;
  if(aiming){
    var md=Math.max(58,H*.17),v=new THREE.Vector3();
    cam.updateMatrixWorld();
    meteoroAliens.forEach(function(a){
      if(a.hp<=0||a.morto)return;
      if(dist2(p.g.position.x,p.g.position.z,a.g.position.x,a.g.position.z)>62)return;
      v.set(a.g.position.x,1.55,a.g.position.z).project(cam);
      if(v.z>1||v.z<-1)return;
      var d=Math.hypot(v.x*W/2,v.y*H/2);
      if(d<md){md=d;best=a;}
    });
    return best;
  }
  var bestDot=.855;
  meteoroAliens.forEach(function(a){
    if(a.hp<=0)return;
    var dx=a.g.position.x-p.g.position.x,dz=a.g.position.z-p.g.position.z;
    var d=Math.hypot(dx,dz);
    if(d>42||d<.1)return;
    var dot=(dx*fx+dz*fz)/d;
    if(dot>bestDot){bestDot=dot;best=a;}
  });
  return best;
}
function meteoroOndaLimpa(){
  meteoroOndaAtiva=false;
  meteoroAliens.forEach(function(a){S.remove(a.g);});meteoroAliens=[];
  var novo=MIS.avancar({visto:state.meteoroVisto,missao:state.meteoroMissao,
    onda:1,restantes:0,circulo:state.meteoroCirculo},'ondaLimpa');
  state.meteoroOnda=1;state.meteoroRestantes=0;
  state.meteoroCirculo=novo.circulo;
  meteoroMostrarCirculo();
  setBeacon(MIS.centro);
  toast('🟠 Você derrotou todos! Vá até o círculo laranjado no meio da cratera e aperte o botão para finalizar a missão.',6500);
  beep(880,.2);
  save();setHud();
}
function meteoroAtualizarAliens(dt,t){
  var posJogador=drv?drv.g.position:P[ctrl].g.position;
  var naCidade=posJogador.x<-150;
  if(state.meteoroMissao===1&&!meteoroCena){
    if(!naCidade&&!meteoroPausada){
      meteoroPausada=true;
      toast('☄️ Missão pausada: volte pra Cidade Nova pra continuar defendendo.',4200);
    }else if(naCidade&&meteoroPausada){
      meteoroPausada=false;
      toast('👽 De volta à luta! Defenda a Cidade Nova!',3200);
    }
  }
  for(var i=meteoroAliens.length-1;i>=0;i--){
    var a=meteoroAliens[i],u=a.g.userData;
    u.vida.lookAt(cam.position);u.vidaFundo.lookAt(cam.position);
    if(a.morto){
      a.morto+=dt;
      if(u.mixer){ /* GLB: animação de morte do próprio modelo */
        if(window.CL_MODELOS3D)window.CL_MODELOS3D.tocarAnimacao(a.g,'die',true);
        u.mixer.update(dt);a.g.position.y=0;
      }else{
        a.g.rotation.x=-Math.min(1,a.morto*2.4)*Math.PI/2;
        a.g.position.y=.25;
      }
      if(a.morto>2.2){S.remove(a.g);meteoroAliens.splice(i,1);}
      continue;
    }
    var alvo=null,alvoPos=posJogador,melhorD=dist2(a.g.position.x,a.g.position.z,posJogador.x,posJogador.z);
    meteoroAtores.forEach(function(at){
      if(at.grupo!=='aliado'||at.hp<=0)return;
      var d=dist2(a.g.position.x,a.g.position.z,at.g.position.x,at.g.position.z);
      if(d<melhorD){melhorD=d;alvo=at;alvoPos=at.g.position;}
    });
    var dx=alvoPos.x-a.g.position.x,dz=alvoPos.z-a.g.position.z;
    var dist=Math.hypot(dx,dz)||1;
    var podeLutar=naCidade||!!meteoroCena;
    a.mv=false;
    if(podeLutar&&dist>3.6){
      var vel=meteoroCena?1.7:2.9;
      var antesX=a.g.position.x,antesZ=a.g.position.z;
      a.g.position.x+=dx/dist*vel*dt;a.g.position.z+=dz/dist*vel*dt;
      collide(a.g.position,.55,false);a.mv=true;
      /* v7.1: alienígena preso atrás de prédio/escombro não segura a onda.
         Se ele tenta andar e quase não sai do lugar, ou fica longe demais
         da luta, ele reaparece perto da cratera, vindo pra cima do jogador. */
      var andou=Math.hypot(a.g.position.x-antesX,a.g.position.z-antesZ);
      if(!meteoroCena&&andou<vel*dt*.25)a.presoT=(a.presoT||0)+dt;
      else a.presoT=Math.max(0,(a.presoT||0)-dt*2);
      var longeDemais=dist>75||!isFinite(a.g.position.x)||!isFinite(a.g.position.z);
      if(!meteoroCena&&(a.presoT>2.5||longeDemais)){
        var ang=Math.atan2(posJogador.z-MET.cratera.z,posJogador.x-MET.cratera.x)+
          (Math.random()-.5)*1.2;
        a.g.position.set(MET.cratera.x+Math.cos(ang)*9,0,
          MET.cratera.z+Math.sin(ang)*9);
        collide(a.g.position,.55,false);
        a.presoT=0;a.ataqueCd=Math.max(a.ataqueCd,1);
        meteoroTraco(a.g.position,a.g.position,0x7be4ff);
      }
    }
    a.g.rotation.y=Math.atan2(dx,dz);
    if(u.mixer){ /* GLB animado: anda perseguindo, atira parado */
      if(window.CL_MODELOS3D)window.CL_MODELOS3D.tocarAnimacao(a.g,
        a.mv?'sprint':'holding-right-shoot',false,a.mv?1.15:1);
      u.mixer.update(dt);
    }
    var passo=Math.sin(t*7+a.ph)*(a.mv?.55:.08);
    u.pernas[0].rotation.x=passo;u.pernas[1].rotation.x=-passo;
    u.bracos[0].rotation.x=-passo-.25;
    u.bracos[1].rotation.x=-1.35; /* arma apontada */
    u.boca.scale.y=(a.talkUntil&&performance.now()<a.talkUntil)?
      .3+Math.abs(Math.sin(t*11+a.ph))*.8:.22;
    a.g.position.y=Math.abs(Math.sin(t*7+a.ph))*(a.mv?.1:.03);
    a.ataqueCd-=dt;
    if(podeLutar&&!meteoroCena&&state.meteoroMissao===1&&dist<17&&a.ataqueCd<=0){
      a.ataqueCd=1.5+Math.random()*.7;
      meteoroTraco(a.g.position,alvoPos,0x7be4ff);meteoroSom('raio');
      if(alvo){
        alvo.hp-=16;
        if(alvo.hp<=0){alvo.g.rotation.x=-Math.PI/2;alvo.g.position.y=.28;
          toast('🚑 '+alvo.name+' caiu! A ambulância vai socorrer.',3600);}
      }else if(!drv)damage(5,'👽 Raio alienígena te acertou!');
      else damage(2,'👽 Raio alienígena acertou o veículo!');
    }
  }
  /* aliados atirando nos alienígenas */
  meteoroAtores.forEach(function(at){
    if(at.grupo!=='aliado'||at.hp<=0||!at.g.visible)return;
    var best=null,bd=1e9;
    meteoroAliens.forEach(function(a){
      if(a.hp<=0)return;
      var d=dist2(at.g.position.x,at.g.position.z,a.g.position.x,a.g.position.z);
      if(d<bd){bd=d;best=a;}
    });
    at.mv=false;
    at.atirando=!!(best&&bd<42);
    if(best&&bd<42){
      face(at,best.g.position.x-at.g.position.x,best.g.position.z-at.g.position.z,dt);
      var u2=at.g.userData;
      u2.arms[1].rotation.x=-1.45;u2.arms[0].rotation.x=-1.15;
      at.tiroCd-=dt;
      if(at.tiroCd<=0&&(meteoroCena||naCidade)){
        at.tiroCd=1.5+Math.random()*.8;
        meteoroTraco(at.g.position,best.g.position,0xffd95e);
        meteoroSom('tiro');
        meteoroAcertarAlien(best,MIS.danoTiroAliado,false);
      }
    }
    pose(at,t,dt);
  });
  /* v7.1: a onda acaba quando não resta alienígena VIVO (corpo no chão
     não segura a progressão), conte a morte do jogador ou dos aliados. */
  if(state.meteoroMissao===1&&!meteoroCena&&naCidade){
    if(state.meteoroCirculo){
      meteoroMostrarCirculo(); /* fase final: nenhuma onda nova */
    }else if(meteoroOndaAtiva&&meteoroAliensVivos().length===0){
      meteoroOndaLimpa();
    }else if(!meteoroOndaAtiva&&meteoroAliensVivos().length===0){
      /* save/reabertura no meio da missão sem a onda nascida */
      meteoroSpawnOnda(1,state.meteoroRestantes||MIS.ondas[0]);
      save();setHud();
    }else{
      meteoroSincronizarRestantes();
    }
  }
}
function meteoroAtualizarCena(dt,t){
  var cena=meteoroCena;cena.t+=dt;
  dialogueLock=true;
  var tempo=cena.t,feitos=cena.feitos;
  function umaVez(nome,quando,fn){
    if(tempo>=quando&&!feitos[nome]){feitos[nome]=true;fn();}
  }
  /* naves vindo da Lua */
  meteoroNaves.forEach(function(nave,i){
    nave.rotation.y+=dt*.7;
    nave.userData.luzes.forEach(function(l,j){
      l.material.color.setHex(Math.sin(t*9+j*2)>0?0xffc21c:0xff5040);});
    if(tempo<24){
      var k=clamp(tempo/24,0,1);
      nave.position.set(lerp(-278+i*20,-240+i*17,k),
        lerp(88-i*8,36,k),lerp(-112+i*38,-54+i*32,k));
      nave.scale.setScalar(lerp(2.55,1.55,k));
    }else if(tempo<30){
      var k2=clamp((tempo-24)/6,0,1),p=MET.naves[i];
      nave.position.set(lerp(-240+i*17,p[0],k2),lerp(36,2.1,k2*k2),lerp(-54+i*32,p[1],k2));
      nave.scale.setScalar(lerp(1.55,1,k2));
    }
  });
  umaVez('meteoro',4,function(){
    if(meteoroPedra)meteoroPedra.visible=true;
    toast('☄️ É um meteoro! Tá caindo na Cidade Nova!',4200);
    meteoroSom('nave');
  });
  if(tempo>=4&&tempo<8&&meteoroPedra){
    var km=(tempo-4)/4;
    meteoroPedra.position.set(lerp(-272,MET.cratera.x,km),
      lerp(86,2,km*km),lerp(-96,MET.cratera.z,km));
    meteoroPedra.rotation.x+=dt*2.4;meteoroPedra.rotation.z+=dt*1.7;
  }
  umaVez('impacto',8,function(){
    if(meteoroPedra)meteoroPedra.visible=false;
    meteoroImpacto();
    toast('💥 O meteoro destruiu metade da Cidade Nova!',4800);
  });
  /* pânico: mulheres gritando, homens correndo */
  if(tempo>=8&&tempo<26){
    pedestres.forEach(function(p){
      if(!p.panico)return;
      var dx=p.alvoX-p.g.position.x,dz=p.alvoZ-p.g.position.z;
      var d=Math.hypot(dx,dz);
      if(d>.6){
        var vel=p.mulher?4.6:5.8;
        p.g.position.x+=dx/d*vel*dt;p.g.position.z+=dz/d*vel*dt;
        collide(p.g.position,.5,false);
        face(p,dx,dz,dt);p.mv=true;p.speedFactor=1.5;
      }else p.mv=false;
      pose(p,t,dt);
      if(p.mulher){ /* mãos na cabeça, gritando */
        p.g.userData.arms[0].rotation.z=-2.55;
        p.g.userData.arms[1].rotation.z=2.55;
      }
    });
    umaVez('gritos',8.6,function(){meteoroSom('grito');
      setTimeout(function(){meteoroSom('grito');},420);});
  }
  umaVez('falaPanico',9.2,function(){
    /* palco limpo da fala: só a moradora e o morador, frente a frente,
       câmera de lado pegando os dois rostos sem duplicado atrás. */
    pedestres.forEach(function(p){
      if(p.name==='Moradora da Cidade Nova'){
        p.panico=false;p.x=-196;p.z=-8;p.g.position.set(-196,0,-8);
        p.g.rotation.y=Math.PI/2;p.mv=false;
      }
      if(p.name==='Morador da Cidade Nova'){
        p.panico=false;p.x=-191.5;p.z=-8;p.g.position.set(-191.5,0,-8);
        p.g.rotation.y=-Math.PI/2;p.mv=false;
      }
    });
    say(FAL.panico,P[ctrl],true,null,'panico');
  });
  /* carros fugindo e ambulância chegando */
  if(tempo>=9){
    meteoroCarrosFuga.forEach(function(c,i){
      if(!c.g.visible)return;
      c.g.position.x+=dt*(17+i*2.5);
      c.wheels.forEach(function(w){w.rotation.x+=dt*22;});
      if(c.g.position.x>-118)c.g.visible=false;
    });
  }
  if(tempo>=13&&meteoroAmbulancia){
    var amb=meteoroAmbulancia;
    if(amb.g.position.x>MET.ambulancia.x){
      amb.g.position.x-=dt*13;
      amb.wheels.forEach(function(w){w.rotation.x-=dt*18;});
      cena.sireneCd-=dt;
      if(cena.sireneCd<=0){cena.sireneCd=.48;meteoroSom('sirene');}
    }
    var pisca=Math.sin(t*13)>0;
    amb.luzR.material.color.setHex(pisca?0xff2a22:0x5c0d10);
    amb.luzB.material.color.setHex(pisca?0x102a5c:0x2266ff);
  }
  /* curiosos vindo do Santa Cruz */
  if(tempo>=17){
    meteoroAtores.forEach(function(a,i){
      if(a.grupo!=='curioso')return;
      var p=MET.curiosos[i%MET.curiosos.length];
      if(a.g.position.x>-170)p=[-172,3]; /* primeiro atravessa a ponte */
      var dx=p[0]-a.g.position.x,dz=p[1]-a.g.position.z,d=Math.hypot(dx,dz);
      if(d>.5){
        a.g.position.x+=dx/d*4.4*dt;a.g.position.z+=dz/d*4.4*dt;
        face(a,dx,dz,dt);a.mv=true;a.speedFactor=1.15;
      }else{a.mv=false;face(a,MET.cratera.x-a.g.position.x,MET.cratera.z-a.g.position.z,dt);}
      pose(a,t,dt);
    });
  }
  umaVez('falaCuriosos',22.5,function(){
    if(!currentLine)say(FAL.curiosos,P[ctrl],true,null,'curiosos');
    else feitos.falaCuriosos=false;
  });
  umaVez('alienigenas',29,function(){
    if(window.CL_POLICIA)CL_POLICIA.chamarEmergencia('meteoro');
    meteoroAtores.forEach(function(a){
      if(a.grupo==='aliado'||a.grupo==='socorro')a.g.visible=true;});
    toast('👽 Tem alienígenas saindo do meio da cratera!',4600);
    meteoroSom('nave');
    if(state.meteoroMissao===1&&!meteoroAliens.length&&!state.meteoroCirculo)
      meteoroSpawnOnda(1,state.meteoroRestantes||MIS.ondas[0]);
    else if(!meteoroAliens.length)meteoroSpawnOnda(1,MIS.ondas[0]);
  });
  umaVez('falaAliens',31,function(){
    if(!currentLine)say(FAL.alienigenas,P[ctrl],true,null,'alienigenas');
    else feitos.falaAliens=false;
  });
  /* câmera de filme (quando não é close de quem fala) */
  if(!currentLine){
    var posCam,olha;
    if(tempo<4){
      /* enquadramento na nave do meio, vindo da Lua, sem cortar */
      var naveMeio=meteoroNaves[1];
      posCam=[-202,27,20];
      olha=naveMeio?[naveMeio.position.x,naveMeio.position.y,naveMeio.position.z]
        :[-285,72,-95];
    }else if(tempo<8){
      posCam=[-184,16,36];
      olha=meteoroPedra?[meteoroPedra.position.x,meteoroPedra.position.y,meteoroPedra.position.z]
        :[MET.cratera.x,4,MET.cratera.z];
    }else if(tempo<13){
      posCam=[-186,9,32];olha=[MET.cratera.x,2,MET.cratera.z];
    }else if(tempo<22){
      posCam=[-176,11,30];olha=[-198,2,8];
    }else if(tempo<29){
      posCam=[-186,15,-36];olha=[MET.cratera.x,5,MET.cratera.z];
    }else{
      posCam=[-184,15,38];olha=[MET.cratera.x,2,MET.cratera.z];
    }
    cam.position.lerp(_v1.set(posCam[0],posCam[1],posCam[2]),dampK(2.6,dt));
    if(tempo>=8&&tempo<10){ /* tremor do impacto */
      var tremor=(10-tempo)*.32;
      cam.position.x+=(Math.random()-.5)*tremor;
      cam.position.y+=(Math.random()-.5)*tremor;
    }
    look.lerp(_v2.set(olha[0],olha[1],olha[2]),dampK(4,dt));
    cam.lookAt(look);
  }
  if(tempo>=CUT.duracao&&!currentLine)meteoroFimDaCena();
}
function meteoroUpdate(dt,t){
  /* v7.2: animação embutida da nave do Kma (anéis/luzes do GLB) */
  meteoroNaves.forEach(function(nave){
    if(nave.visible&&nave.userData.mixer)nave.userData.mixer.update(dt);
  });
  if(meteoroReplayBtn)
    meteoroReplayBtn.style.display=state.meteoroVisto?'':'none';
  /* fumaça e fogo da cratera, só quando perto (leve no celular) */
  if(meteoroDestruicao&&meteoroDestruicao.visible){
    var pp=drv?drv.g.position:P[ctrl].g.position;
    if(dist2(pp.x,pp.z,MET.cratera.x,MET.cratera.z)<190){
      meteoroFogos.forEach(function(sp,i){
        var s=2.1+Math.sin(t*9+i*2.2)*.55;
        sp.scale.set(s,s*1.35,1);
      });
      if(meteoroFumaca){
        var attr=meteoroFumaca.pontos.geometry.attributes.position;
        for(var i=0;i<meteoroFumaca.vel.length;i++){
          var y=attr.getY(i)+meteoroFumaca.vel[i]*dt;
          if(y>14)y=.4;
          attr.setY(i,y);
          attr.setX(i,attr.getX(i)+dt*.55);
          if(attr.getX(i)>MET.cratera.x+10)attr.setX(i,MET.cratera.x-8);
        }
        attr.needsUpdate=true;
      }
    }
    if(meteoroAmbulancia&&meteoroAmbulancia.g.visible){
      var pisca2=Math.sin(t*13)>0;
      meteoroAmbulancia.luzR.material.color.setHex(pisca2?0xff2a22:0x5c0d10);
      meteoroAmbulancia.luzB.material.color.setHex(pisca2?0x102a5c:0x2266ff);
    }
    meteoroAtores.forEach(function(a){
      if(!a.g.visible)return;
      if(a.grupo!=='aliado')pose(a,t,dt);
    });
    pedestres.forEach(function(p){
      if(p.curioso&&!meteoroCena){
        p.mv=false;
        face(p,MET.cratera.x-p.g.position.x,MET.cratera.z-p.g.position.z,dt);
        pose(p,t,dt);
      }
    });
  }
  for(var ti=meteoroTracos.length-1;ti>=0;ti--){
    meteoroTracos[ti].vida-=dt;
    if(meteoroTracos[ti].vida<=0){
      S.remove(meteoroTracos[ti].linha);
      meteoroTracos[ti].linha.geometry.dispose();
      meteoroTracos.splice(ti,1);
    }
  }
  if(meteoroVitoriaT>0){
    meteoroVitoriaT-=dt;
    meteoroNaves.forEach(function(nave,i){
      nave.position.y+=dt*9;nave.position.x-=dt*7;
      nave.rotation.y+=dt*1.4;
      if(meteoroVitoriaT<=0)nave.visible=false;
    });
  }
  /* círculo final pulsando no meio da cratera */
  if(meteoroCirculoFinal&&meteoroCirculoFinal.visible){
    var pulso=1+Math.sin(t*4)*.07;
    meteoroCirculoFinal.scale.set(pulso,1,pulso);
    var tri=meteoroCirculoFinal.getObjectByName('trianguloCirculo');
    if(tri){tri.position.y=6.2+Math.sin(t*3.4)*.35;tri.rotation.y=t*1.8;}
  }
  if(meteoroCena)meteoroAtualizarCena(dt,t);
  meteoroAtualizarAliens(dt,t);
  /* gatilho robusto: entrar na região da Cidade Nova dispara o meteoro,
     mesmo com missão antiga ativa, de carro ou já dentro ao carregar.
     Só não repete depois de concluir (missao===2) nem na mesma sessão. */
  if(mode==='play'&&bootDone&&state.meteoroMissao!==2&&!meteoroCena&&
     !meteoroCenaVistaNestaSessao&&!rocketState&&!fly&&!paused){
    var pos=drv?drv.g.position:P[ctrl].g.position;
    if(MET.dentroDaCidadeNova(pos.x,pos.z))iniciarMeteoro(false);
  }
}
meteoroInit();
/* v7.0: último arquivo das pastinhas — libera a tela de carregando */
window.CL_TUDO_CARREGADO=true;
