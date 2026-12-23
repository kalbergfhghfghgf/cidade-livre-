/* Pastinha: falas-cutscenes-missoes/ — voz, música, cutscene e mira.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* ====== Voz, música, cutscenes e mira ====== */
var VOZ_PERFIL={
  'Mário':[.88,.98],'Kalber':[1.02,1.04],'André':[.76,.94],'Andrezinho':[.76,.94],
  'Hilda':[1.18,.9],'Kayra':[1.42,1.06],'Jairo':[.72,.92],'Dona Cida':[1.08,.88],
  'Lúcia':[1.3,.98],'Fernanda':[1.24,1.02],'Bia':[1.38,1.08],'Policial Carla':[1.16,.94],
  'Policial Ramos':[.78,.96],'Pastor Daniel':[.8,.9],'Seu Zé':[.68,.9],
  'Tonho':[.84,.98],'Roberto':[.8,.98],'Piloto Caio':[.94,.99],
  'Zorg':[.6,.9],'Luna':[1.6,1.1],'Kiko':[1.5,1.15],
  'Prefeito Josinaldo Belmiro':[.78,.94],'Comandante Vrax':[.52,.88],
  'Vex':[.82,.96],'Nara':[1.35,1.02],'Tork':[.7,.92],
  'Zila':[1.1,.94],'Mira':[1.28,1],
  'Moradora da Cidade Nova':[1.45,1.12],'Morador da Cidade Nova':[.85,1.05],
  'Curioso do Santa Cruz':[1,1.05],'Policial da Cidade Nova':[.8,.98],
  'Comandante Zorg':[.55,.92],
  'Seu Raimundo':[.7,.9],'Dona Aparecida':[1.05,.88],
  'Seu Antenor':[.72,.9],'Dona Lourdes':[1.05,.88],'Alice':[1.55,1.08],
  'Seu Ditinho':[.7,.9],'Dona Cícera':[1.15,.95],'Lucas':[1.5,1.08],
  'Carlos Almeida':[.85,.98],'Juliana Almeida':[1.3,1],
  'Maria Clara':[1.55,1.08],'Pedro':[1.5,1.1],
  'Dona Tianinha':[1.05,.88],'Paula Santos':[1.25,.98],'Enzo':[1.5,1.08],
  'Locutor do Carro de Som':[.85,.92]};
var falaToken=0;
function falar(nome,texto,retryToken,onEnd){
  if(!retryToken)calar();
  if(state.soundOn===false)return;
  /* v8.0: voz gravada do personagem; a voz do celular só entra se
     faltar o arquivo daquela fala (fallback, nunca fica mudo) */
  if(!retryToken&&window.CL_VOZES_GRAVADAS){
    var tocou=CL_VOZES_GRAVADAS.falar(nome,texto,onEnd,function(){
      falar(nome,texto,'fallback',onEnd);
    });
    if(tocou)return;
  }
  var fem=/Dona|Lúcia|Fernanda|Hilda|Kayra|Carla|Luna|Bia/.test(nome||'');
  var perfil=VOZ_PERFIL[nome]||[fem?1.35:.85,1];
  var token=retryToken||(++falaToken);
  try{
    if(window.Voz)window.Voz.falar(texto,perfil[0],perfil[1]);
    else if(window.speechSynthesis){
      if(!retryToken&&speechSynthesis.getVoices().length===0){
        /* vozes ainda carregando: tenta de novo uma vez, se for a mesma fala */
        setTimeout(function(){if(token===falaToken)falar(nome,texto,token,onEnd);},600);
        return;
      }
      var u=new SpeechSynthesisUtterance(texto);
      u.lang='pt-BR';u.pitch=perfil[0];u.rate=perfil[1];
      var vozPt=speechSynthesis.getVoices().filter(function(v){
        return v.lang&&v.lang.toLowerCase().indexOf('pt')===0;})[0];
      if(vozPt)u.voice=vozPt;
      if(onEnd){u.onend=onEnd;u.onerror=onEnd;}
      speechSynthesis.speak(u);
    }
  }catch(e){}
}
function calar(){try{if(window.CL_VOZES_GRAVADAS)CL_VOZES_GRAVADAS.calar();}catch(e){}try{if(window.Voz)window.Voz.calar();else if(window.speechSynthesis)speechSynthesis.cancel();}catch(e){}}
function falando(){try{if(window.CL_VOZES_GRAVADAS&&CL_VOZES_GRAVADAS.falando())return true;}catch(e){}try{return !!(window.Voz&&window.Voz.falando());}catch(e){return false;}}

/* música: usa musica/menu.mp3 e musica/radio.mp3 se existirem, senão toca a música própria do jogo */
var ARQ={},musTipo=null,musPasso=0,musProx=0,parado=false;
['menu','radio'].forEach(function(n){
  var a=new Audio();a.loop=true;a.preload='auto';a.volume=n==='menu'?.55:.6;
  a.addEventListener('canplaythrough',function(){ARQ[n]=a;});
  a.addEventListener('error',function(){ARQ[n]=null;
    try{a.removeAttribute('src');a.load();}catch(e){}}); /* sem MP3: usa a música do jogo */
  a.src='musica/'+n+'.mp3';
});
var SONS={
  menu:{bpm:84,baixo:[110,110,87.3,87.3,130.8,130.8,98,98],acordes:[[220,261.6,329.6],[174.6,220,261.6],[261.6,329.6,392],[196,246.9,293.7]],mel:[659,0,587,523,0,440,523,0,698,0,659,523,0,440,0,0,784,0,659,587,0,523,587,0,587,0,494,440,0,392,0,0]},
  radio:{bpm:124,baixo:[98,98,130.8,130.8,146.8,146.8,98,123.5],acordes:[[196,246.9,293.7],[261.6,329.6,392],[293.7,370,440],[196,246.9,293.7]],mel:[587,587,0,659,587,0,494,0,659,659,0,784,659,0,523,0,740,0,880,740,0,659,587,0,587,494,0,440,392,0,0,0]}
};
var ruido=null;
function nota(f,t,d,tipo,vol){
  var o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=tipo;o.frequency.value=f;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g);g.connect(audioCtx.destination);o.start(t);o.stop(t+d+.02);
}
function batida(t,forte){
  if(!ruido){ruido=audioCtx.createBuffer(1,audioCtx.sampleRate*.08,audioCtx.sampleRate);var d=ruido.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);}
  var s=audioCtx.createBufferSource(),g=audioCtx.createGain(),f=audioCtx.createBiquadFilter();
  s.buffer=ruido;f.type='highpass';f.frequency.value=forte?1500:6000;g.gain.value=forte?.07:.025;
  s.connect(f);f.connect(g);g.connect(audioCtx.destination);s.start(t);
}
function tocarMusica(){
  if(paused||document.hidden){
    if(musTipo&&ARQ[musTipo])ARQ[musTipo].pause();
    return;
  }
  var quer=null;
  if(!parado&&state.soundOn!==false){
    if(mode==='menu')quer='menu';
    else if(drv&&state.radioOn!==false&&!rocketState&&!currentLine)quer='radio';
  }
  if(quer!==musTipo){
    if(musTipo&&ARQ[musTipo])ARQ[musTipo].pause();
    musTipo=quer;musPasso=0;musProx=0;
  }
  if(!quer)return;
  if(ARQ[quer]){if(ARQ[quer].paused){var p=ARQ[quer].play();if(p&&p.catch)p.catch(function(){});}return;}
  try{
    if(!audioCtx)audioCtx=new (window.AudioContext||window.webkitAudioContext)();
    if(audioCtx.state==='suspended')audioCtx.resume();
    var s=SONS[quer],passo=30/s.bpm,agora=audioCtx.currentTime;
    if(musProx<agora)musProx=agora+.05;
    while(musProx<agora+.25){
      var i=musPasso%32,c=(i/8)|0;
      if(i%4===0){nota(s.baixo[(i/4)|0],musProx,passo*3,'triangle',.11);s.acordes[c].forEach(function(f){nota(f,musProx,passo*3.6,'sine',.022);});}
      if(s.mel[i])nota(s.mel[i],musProx,passo*1.6,quer==='menu'?'sine':'square',quer==='menu'?.06:.028);
      if(quer==='radio'){if(i%4===0)nota(62,musProx,.14,'sine',.22);batida(musProx,i%4===2);}
      musPasso++;musProx+=passo;
    }
  }catch(e){}
}
setInterval(tocarMusica,100);
window.pausarSom=function(){parado=true;calar();tocarMusica();if(audioCtx)audioCtx.suspend();};
window.voltarSom=function(){parado=false;if(audioCtx)audioCtx.resume();};
document.addEventListener('visibilitychange',function(){
  if(document.hidden){resetControls();if(mode==='play')openPause();else window.pausarSom();}
});
window.addEventListener('blur',function(){resetControls();});
document.addEventListener('pointerdown',function(){if(audioCtx&&audioCtx.state==='suspended'&&!parado)audioCtx.resume();});

/* motor, buzina e batida sintetizados (sem arquivo) */
var engineOsc=null,engineGain=null;
function ensureAudio(){
  if(state.soundOn===false)return null;
  try{
    if(!audioCtx)audioCtx=new (window.AudioContext||window.webkitAudioContext)();
    if(audioCtx.state==='suspended'&&!parado)audioCtx.resume();
    return audioCtx;
  }catch(e){return null;}
}
function horn(){
  if(mode!=='play'||!drv||paused)return;
  beep(370,.35,'square');beep(466,.35,'square');
}
function crashSound(forte){
  var ctx=ensureAudio();if(!ctx)return;
  try{batida(ctx.currentTime,forte);}catch(e){}
  beep(forte?70:95,.25,'sawtooth');
}
function engineSound(){
  var quer=drv&&mode==='play'&&!paused&&state.soundOn!==false;
  if(!quer){
    if(engineGain)engineGain.gain.value=0;
    return;
  }
  var ctx=ensureAudio();if(!ctx)return;
  try{
    if(!engineOsc){
      engineOsc=ctx.createOscillator();engineOsc.type='sawtooth';
      var filtro=ctx.createBiquadFilter();filtro.type='lowpass';filtro.frequency.value=420;
      engineGain=ctx.createGain();engineGain.gain.value=0;
      engineOsc.connect(filtro);filtro.connect(engineGain);engineGain.connect(ctx.destination);
      engineOsc.start();
    }
    engineOsc.frequency.value=(drv.kind==='moto'?85:55)+Math.abs(drv.speed)*6;
    engineGain.gain.value=.022+Math.min(.03,Math.abs(drv.speed)*.0012);
  }catch(e){}
}

/* ====== v8.1: som ambiente do local (sintetizado, sem internet) ======
   Praça: passarinhos e gente. Mercado: movimento e caixa. Rua: carros
   longe. Praia: mar e gaivotas. Fazenda: vacas/galo/vento (sem cachorro).
   Igreja: sino calmo. Cidade Nova pós-meteoro: sirene longe e estalos.
   Noite: grilos. Volume baixo, abaixa mais quando alguém fala, muda
   suavemente ao trocar de área e respeita o botão de som/pausa. */
var ambMaster=null,ambFiltro=null,ambRuidoGain=null,ambArea='rua',ambUltimo=0,ambEvento=0;
function ambAreaAtual(){
  var pos=(typeof drv!=='undefined'&&drv)?drv.g.position:P[ctrl].g.position;
  var x=pos.x,z=pos.z;
  if(x>200&&z>200)return 'casa';
  if(x>200)return 'lua';
  if(x<-122)return state.meteoroVisto?'cidade-nova':'rua';
  if(x<-72&&z>38&&z<74)return 'cemiterio';
  if(x<-76&&z>-48&&z<28)return 'fazenda';
  if(z>66)return 'praia';
  if(dist2(x,z,-16,-43)<19)return 'mercado';
  if(dist2(x,z,-16,20)<16)return 'igreja';
  if(dist2(x,z,-16,-12)<17)return 'praca';
  return 'rua';
}
function ambNoite(){
  var t=(performance.now()-t0)/1000,ph=(t%300)/300;
  return Math.sin(ph*Math.PI*2-Math.PI/2)<-.08;
}
function ambInit(ctx){
  if(ambMaster)return;
  ambMaster=ctx.createGain();ambMaster.gain.value=0;ambMaster.connect(ctx.destination);
  var buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=buf.getChannelData(0),ult=0;
  for(var i=0;i<d.length;i++){var w=Math.random()*2-1;ult=(ult+.02*w)/1.02;d[i]=ult*3.2;}
  var src=ctx.createBufferSource();src.buffer=buf;src.loop=true;
  ambFiltro=ctx.createBiquadFilter();ambFiltro.type='lowpass';ambFiltro.frequency.value=500;
  ambRuidoGain=ctx.createGain();ambRuidoGain.gain.value=.02;
  src.connect(ambFiltro);ambFiltro.connect(ambRuidoGain);ambRuidoGain.connect(ambMaster);
  src.start();
  ambMaster._buf=buf;
}
function ambTom(f0,f1,dur,tipo,vol,atraso){
  var ctx=audioCtx;if(!ctx||!ambMaster)return;
  var t=ctx.currentTime+(atraso||0),o=ctx.createOscillator(),g=ctx.createGain();
  o.type=tipo;o.frequency.setValueAtTime(f0,t);
  o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);
  g.gain.setValueAtTime(.0001,t);
  g.gain.exponentialRampToValueAtTime(vol,t+.03);
  g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(ambMaster);o.start(t);o.stop(t+dur+.05);
}
function ambSopro(dur,f0,f1,vol){
  var ctx=audioCtx;if(!ctx||!ambMaster)return;
  var t=ctx.currentTime,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
  s.buffer=ambMaster._buf;s.loop=true;f.type='bandpass';f.Q.value=1.1;
  f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(.0001,t);
  g.gain.exponentialRampToValueAtTime(vol,t+dur*.45);
  g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(f);f.connect(g);g.connect(ambMaster);s.start(t);s.stop(t+dur+.05);
}
function ambEventoLocal(area,noite){
  var r=Math.random();
  if(noite&&area!=='igreja'&&area!=='lua'&&r<.55){ /* grilos */
    for(var i=0;i<5;i++)ambTom(4200+Math.random()*500,4100,.07,'sine',.012,i*.13);
    return;
  }
  if(area==='praca'){
    if(r<.55){var f=2300+Math.random()*900;ambTom(f,f*1.35,.14,'sine',.02);ambTom(f*1.2,f*.9,.12,'sine',.016,.17);}
    else ambTom(170+Math.random()*120,140,.35,'triangle',.012); /* gente conversando longe */
  }else if(area==='mercado'){
    if(r<.45)ambTom(160+Math.random()*160,130,.3,'triangle',.018);
    else if(r<.65)ambTom(880,880,.09,'square',.008); /* caixa */
    else ambSopro(.5,900,500,.02); /* carrinho/sacola */
  }else if(area==='rua'){
    if(r<.7)ambSopro(1.6,320,760,.05); /* carro passando longe */
    else if(r<.82)ambTom(392,392,.28,'square',.006); /* buzina longe */
  }else if(area==='praia'){
    if(r<.5)ambTom(1500,900,.4,'sine',.014); /* gaivota */
  }else if(area==='fazenda'){
    if(r<.3)ambTom(150,88,.9,'sawtooth',.02); /* vaca */
    else if(r<.5)ambTom(760,520,.12,'square',.01); /* galinha */
    else if(r<.62&&!noite){ambTom(620,980,.22,'square',.012);ambTom(980,700,.3,'square',.012,.24);} /* galo */
  }else if(area==='igreja'){
    if(r<.35){ambTom(523,523,1.6,'sine',.016);ambTom(784,784,1.2,'sine',.007,.05);} /* sino calmo */
  }else if(area==='cidade-nova'){
    if(r<.3){ambTom(660,880,.7,'sine',.012);ambTom(880,660,.7,'sine',.012,.72);} /* sirene longe */
    else if(r<.6)ambSopro(.25,2400,900,.03); /* estalo da fumaça/escombro */
  }else if(area==='cemiterio'){
    if(r<.3&&!noite){var f2=2100+Math.random()*700;ambTom(f2,f2*1.25,.16,'sine',.012);}
    else if(r<.42)ambTom(392,392,1.8,'sine',.01); /* sino longe, calmo */
  }else if(area==='casa'){
    if(r<.4)ambTom(1200,1500,.2,'sine',.006);
  }
}
function somAmbiente(){
  var agora=performance.now();
  if(agora-ambUltimo<240)return;
  ambUltimo=agora;
  var ligado=mode==='play'&&!paused&&!document.hidden&&!parado&&state.soundOn!==false;
  if(!ligado){if(ambMaster&&audioCtx)ambMaster.gain.setTargetAtTime(0,audioCtx.currentTime,.25);return;}
  var ctx=ensureAudio();if(!ctx)return;
  ambInit(ctx);
  var area=ambAreaAtual(),noite=ambNoite();
  ambArea=area;
  var conf={
    'praca':[700,.018,.13],'mercado':[900,.03,.14],'rua':[420,.035,.13],
    'praia':[520,.085,.16],'fazenda':[380,.028,.13],'igreja':[300,.008,.09],
    'cidade-nova':[340,.045,.13],'cemiterio':[360,.01,.08],'casa':[300,.006,.07],'lua':[160,.004,.05]
  }[area]||[420,.03,.12];
  var onda=area==='praia'?(.75+.45*Math.sin(agora/1400)):1;
  var falandoAgora=(typeof falando==='function'&&falando())||!!currentLine;
  var alvo=conf[2]*(falandoAgora?.32:1)*(drv?.55:1);
  ambMaster.gain.setTargetAtTime(alvo,ctx.currentTime,.9);
  ambFiltro.frequency.setTargetAtTime(conf[0]*onda,ctx.currentTime,.9);
  ambRuidoGain.gain.setTargetAtTime(conf[1]*onda,ctx.currentTime,.9);
  if(agora>=ambEvento){
    ambEvento=agora+900+Math.random()*2200;
    ambEventoLocal(area,noite);
  }
}
window.CL_AMBIENTE={area:function(){return ambArea;},detectar:ambAreaAtual,noite:ambNoite,atualizar:somAmbiente};

/* cutscenes: toda conversa e todo começo de missão vira cena de filme */
var cine={on:false,pos:new THREE.Vector3(),olha:new THREE.Vector3(),voo:null,lado:1,quem:null};
function verDestino(x,z){if(x<200&&Math.abs(x)+Math.abs(z)>0)cine.voo={t:0,x:x,z:z};}
function cutscene(dt){
  var fala=mode==='play'&&currentLine&&dialogueLock&&!rocketState&&!switchAnim;
  if(cine.voo&&(currentLine||drv||rocketState||switchAnim||mode!=='play'))cine.voo=null;
  var voo=cine.voo;
  var ativo=!!(fala||voo||introCutscene);
  document.body.classList.toggle('cine',ativo);
  if(mode==='play')marker.visible=!ativo;
  if(introCutscene&&introCutscene.t<2){
    cam.position.set(-23,4.6,36);cam.lookAt(flyingPlane.position);look.copy(flyingPlane.position);
    cine.on=false;if(fala)placeBubble();return;
  }
  if(!fala&&!voo){cine.on=false;return;}
  var p=_v1,o=_v2;
  if(voo){
    voo.t+=dt;var a=voo.t*.45;
    o.set(voo.x,1.5,voo.z);p.set(voo.x+Math.sin(a)*15,11,voo.z+Math.cos(a)*15);
    var clv=cameraClearance(o,p);
    if(clv<1){p.x=o.x+(p.x-o.x)*clv;p.z=o.z+(p.z-o.z)*clv;p.y=1.5+(p.y-1.5)*clv;}
    if(voo.t>3)cine.voo=null;
  }else{
    var e=currentLine.entity,parceiro=currentLine.partner;
    var h=e.g.userData.totalH||1.8;
    if(e.sentado)h=.98;
    if(cine.quem!==e){cine.quem=e;cine.on=false;}
    /* v8.4: camera DE LADO para os dois, conversando um com o outro.
       O eixo da conversa vira a horizontal da tela; o foco fica entre
       os dois, puxado para o rosto de quem esta falando. Nada de pegar
       so de fundo nem so atras do jogador (bug da Dona Cida). */
    var ex=e.g.position.x,ez=e.g.position.z;
    var px=parceiro?parceiro.g.position.x:ex+Math.sin(e.g.rotation.y)*2.2;
    var pz=parceiro?parceiro.g.position.z:ez+Math.cos(e.g.rotation.y)*2.2;
    var sep=Math.hypot(px-ex,pz-ez);
    if(!isFinite(sep)||sep<.55||sep>14){
      px=ex+Math.sin(e.g.rotation.y)*2.2;
      pz=ez+Math.cos(e.g.rotation.y)*2.2;sep=2.2;
    }
    var eixoX=(px-ex)/sep,eixoZ=(pz-ez)/sep;
    var ladoX=-eixoZ,ladoZ=eixoX;
    var focoX=ex+(px-ex)*.38,focoZ=ez+(pz-ez)*.38;
    var hp=parceiro?(parceiro.g.userData.totalH||1.8):h;
    if(parceiro&&parceiro.sentado)hp=.98;
    var focoY=clamp((h*.84)*.62+(hp*.84)*.38,.82,1.72);
    o.set(focoX,focoY,focoZ);
    var distCine=clamp(3.15+sep*.72,3.55,6.4);
    if(e.sentado||(parceiro&&parceiro.sentado))distCine=Math.max(3.1,distCine-.35);
    var melhor=null,melhorPontos=-1e9;
    [1,-1].forEach(function(sinal){
      [0,.16,-.16].forEach(function(desvio){
        var cand=new THREE.Vector3(
          focoX+ladoX*sinal*distCine+eixoX*desvio*distCine,
          clamp(focoY+.34,.95,2.15),
          focoZ+ladoZ*sinal*distCine+eixoZ*desvio*distCine);
        var cl2=cameraClearance(o,cand);
        /* prefere o lado livre e mantem o mesmo lado na conversa inteira */
        var pontos=cl2*10+(sinal===cine.lado?.65:0)-Math.abs(desvio);
        if(pontos>melhorPontos){
          melhorPontos=pontos;melhor=cand;cine.ladoEscolhido=sinal;
          cine.clLado=cl2;
        }
      });
    });
    if(cine.ladoEscolhido)cine.lado=cine.ladoEscolhido;
    p.copy(melhor);
    if(cine.clLado<1){
      var dist=Math.max(2.35,distCine*cine.clLado);
      var dx=p.x-o.x,dz=p.z-o.z,dl=Math.hypot(dx,dz)||1;
      p.x=o.x+dx/dl*dist;p.z=o.z+dz/dl*dist;
    }
    if(o.x>200&&o.z>200){
      p.x=clamp(p.x,HOME.x-13.6,HOME.x+13.6);
      p.z=clamp(p.z,HOME.z-10.6,HOME.z+10.6);
      p.y=clamp(p.y,1.2,5.9);
    }
  }
  if(!cine.on||cine.pos.distanceTo(p)>7){cine.on=true;cine.pos.copy(p);cine.olha.copy(o);}
  cine.pos.lerp(p,1-Math.exp(-dt*6));cine.olha.lerp(o,1-Math.exp(-dt*8));
  cam.position.copy(cine.pos);cam.lookAt(cine.olha);look.copy(cine.olha);
  placeBubble();
}

/* mira: câmera no ombro, o tiro vai exatamente onde o + está */
var aimPitch=0;
function alvoNaMira(){
  var p=P[ctrl].g.position,melhor=null,md=Math.max(46,H*.15),v=new THREE.Vector3();
  cam.updateMatrixWorld();
  targets.forEach(function(t){
    if(t.down||Math.hypot(t.x-p.x,t.z-p.z)>55)return;
    v.set(t.x,1.65,t.z).project(cam);if(v.z>1)return;
    var d=Math.hypot(v.x*W/2,v.y*H/2);if(d<md){md=d;melhor=t;}
  });
  return melhor;
}
function cameraMira(dt){
  if(!aiming||drv||mode!=='play'||dialogueLock||rocketState||switchAnim){return;}
  /* assistencia leve: a mira gruda no alienigena/latinha perto do centro */
  (function(){
    var p=P[ctrl].g.position,alvo=null,md=Math.max(105,H*.24),v=new THREE.Vector3();
    cam.updateMatrixWorld();
    function considera(x,y,z){
      var d=Math.hypot(x-p.x,z-p.z);if(d<1.2||d>62)return;
      v.set(x,y,z).project(cam);if(v.z>1||v.z<-1)return;
      var sd=Math.hypot(v.x*W/2,v.y*H/2);
      if(sd<md){md=sd;alvo={x:x,y:y,z:z,d:d};}
    }
    if(typeof meteoroAliens!=='undefined')meteoroAliens.forEach(function(a){
      if(a.hp>0&&!a.morto)considera(a.g.position.x,1.55,a.g.position.z);});
    targets.forEach(function(t){if(!t.down)considera(t.x,1.65,t.z);});
    if(!alvo)return;
    var yawAlvo=Math.atan2(-(alvo.x-p.x),-(alvo.z-p.z));
    var dif=yawAlvo-camYaw;
    while(dif>Math.PI)dif-=Math.PI*2;while(dif<-Math.PI)dif+=Math.PI*2;
    if(Math.abs(dif)<.42)camYaw=angleLerp(camYaw,yawAlvo,dt*4.2);
    var pitchAlvo=clamp((alvo.y-(P[ctrl].g.userData.totalH-.55))*10/Math.max(6,alvo.d),-2.2,2.6);
    aimPitch=lerp(aimPitch,pitchAlvo,dampK(5,dt));
  })();
  var g=P[ctrl].g,fx=-Math.sin(camYaw),fz=-Math.cos(camYaw),rx=Math.cos(camYaw),rz=-Math.sin(camYaw);
  _v1.set(g.position.x-fx*3.15+rx*1.05,g.userData.totalH+.42,g.position.z-fz*3.15+rz*1.05);
  var clm=cameraClearance(_v2.set(g.position.x,1.6,g.position.z),_v1);
  if(clm<1){
    _v1.x=g.position.x+(_v1.x-g.position.x)*clm;
    _v1.z=g.position.z+(_v1.z-g.position.z)*clm;
    _v1.y=1.6+(_v1.y-1.6)*clm;
  }
  cam.position.copy(_v1);
  look.set(cam.position.x+fx*10,cam.position.y-1.1+aimPitch,cam.position.z+fz*10);
  cam.lookAt(look);
  g.rotation.y=camYaw+Math.PI;
  g.userData.elbows[1].rotation.x=-.05;
  var noAlvo=alvoNaMira()||(typeof meteoroAlienNaMira==='function'&&
    meteoroAlienNaMira(P[ctrl],fx,fz));
  var ch=$('crosshair');ch.style.color=noAlvo?'#ff3b30':'#ffffff';
  ch.style.transform='translate(-50%,-50%) scale('+(noAlvo?1.22:1)+')';
}

