/* Pastinha: nucleo/ — interface, HUD, menu e câmera.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* ---------- Interface ---------- */
var mode='menu',sel=0,ctrl=0,drv=null,nearVehicle=null,nearPlace=null,nearNPC=null,missionReady=false,introCutscene=null,completingMission=false;
var look=new THREE.Vector3(-16,1,-8),switchAnim=null,dialogueLock=false;
var keys={},hold={bl:0,br:0,gas:0,brk:0},jx=0,jy=0;
var camYaw=0,camMode=1,moveCapture={angle:null,wx:0,wz:0},touchCam=true,camPitch=0; /* 0=perto 1=médio 2=longe */
var CAM_MODES=[{name:'Perto',dist:4.7,h:2.55},{name:'Médio',dist:7.2,h:3.5},{name:'Longe',dist:11.5,h:5.4}];
var lastDrag=-1e9,carOrbit=0,spaceScene=null;
function angleLerp(a,b,t){
  var d=b-a;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;
  return a+d*Math.min(1,t);
}
/* Não deixa a câmera entrar atrás de parede/prédio */
function cameraClearance(from,to){
  var best=1;
  for(var i=0;i<boxes.length;i++){
    var b=boxes[i];
    if(b[1]-b[0]<.22&&b[3]-b[2]<.22)continue; /* poste/arvore tambem segura a camera */
    var minx=b[0]-.28,maxx=b[1]+.28,minz=b[2]-.28,maxz=b[3]+.28;
    var dx=to.x-from.x,dz=to.z-from.z,t0=0,t1=1,ok=true;
    if(Math.abs(dx)<1e-6){if(from.x<minx||from.x>maxx)ok=false;}
    else{var ta=(minx-from.x)/dx,tb=(maxx-from.x)/dx;
      t0=Math.max(t0,Math.min(ta,tb));t1=Math.min(t1,Math.max(ta,tb));}
    if(Math.abs(dz)<1e-6){if(from.z<minz||from.z>maxz)ok=false;}
    else{var tc=(minz-from.z)/dz,td=(maxz-from.z)/dz;
      t0=Math.max(t0,Math.min(tc,td));t1=Math.min(t1,Math.max(tc,td));}
    if(ok&&t0<=t1&&t0>0.02&&t0<best)best=t0;
  }
  return Math.max(.16,best*.94);
}
(function(){
  var dragId=null,lastX=0,lastY=0;
  cv.addEventListener('pointerdown',function(e){
    if(dragId!==null)return; /* um dedo gira a câmera; o outro fica no joystick */
    dragId=e.pointerId;lastX=e.clientX;lastY=e.clientY;
  });
  cv.addEventListener('pointermove',function(e){
    if(e.pointerId!==dragId||mode!=='play'||shopType||rocketState||paused)return;
    lastDrag=performance.now();
    if(drv)carOrbit-=(e.clientX-lastX)*.009;else camYaw-=(e.clientX-lastX)*(aiming?.0062:.009);
    if(aiming)aimPitch=clamp(aimPitch-(e.clientY-lastY)*.008,-1.4,3);
    camPitch=clamp(camPitch+(e.clientY-lastY)*.025,-1.4,2.6);
    lastX=e.clientX;lastY=e.clientY;
  });
  function end(e){if(e.pointerId===dragId){dragId=null;moveCapture.angle=null;}}
  cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
})();
function paintCamBtns(){
  if($('touchCamBtn'))$('touchCamBtn').textContent=touchCam?'🎥 Auto: ligada':'🎥 Auto: desligada';
  if($('camBtn'))$('camBtn').textContent='🎥 '+CAM_MODES[camMode].name;
}
$('touchCamBtn').addEventListener('click',function(){
  touchCam=!touchCam;paintCamBtns();save();
  toast(touchCam?'🎥 A câmera segue atrás de você, estilo GTA':'👆 Câmera livre: arraste a tela pra girar',2600);
});
$('camBtn').addEventListener('click',function(){
  camMode=(camMode+1)%3;paintCamBtns();save();
  toast('🎥 Câmera: '+CAM_MODES[camMode].name,2200);
});
var audioCtx=null;
function beep(freq,dur,type){
  if(state.soundOn===false)return;
  try{
    if(!audioCtx)audioCtx=new (window.AudioContext||window.webkitAudioContext)();
    var o=audioCtx.createOscillator(),g=audioCtx.createGain();
    o.type=type||'sine';o.frequency.value=freq;g.gain.setValueAtTime(.12,audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+(dur||.15));
    o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+(dur||.15));
  }catch(e){}
}
var toastTimer=null;
function toast(msg,ms){
  var t=$('toast');t.textContent=msg;t.style.display='block';
  clearTimeout(toastTimer);toastTimer=setTimeout(function(){t.style.display='none';},ms||3200);
}
function currentMission(){return state.done?null:MISSIONS[state.mission];}
function heal(n,msg){
  state.health=clamp((state.health==null?100:state.health)+n,0,100);
  if(msg)toast(msg+' ❤️ '+state.health,2400);
  save();
}
function damage(n,reason){
  if(mode!=='play')return;
  if(state.vest)n=Math.ceil(n/2);
  state.health=clamp((state.health==null?100:state.health)-n,0,100);
  if(state.health<=0){
    if(drv)exitVehicle();
    state.health=100;state.wanted=0;robbed=false;
    if(state.meteoroMissao===1&&P[ctrl].g.position.x<-150){
      /* v7.5: caiu defendendo a Cidade Nova, acorda lá mesmo (perto da
         ambulância), sem voltar pra praça no meio da missão */
      P[ctrl].g.position.set(-174,0,8);camYaw=Math.PI/2;
      toast('🚑 Você desmaiou e acordou na Cidade Nova, com o povo cuidando de você.',4600);
      if(!currentLine)say([['Socorrista Ana','Calma, irmão! Você caiu, mas a gente te levantou. A Cidade Nova ainda precisa de você!']],P[ctrl],true,null);
    }else{
      P[ctrl].g.position.set(-16,0,-6);camYaw=0;
      toast('🏥 Você desmaiou e acordou na praça, com a família cuidando de você.',4600);
      if(!currentLine)say([['Hilda','Meu filho! A mãe ficou tão preocupada... se cuida, viu?']],P[ctrl],true,null);
    }
  }else if(reason)toast(reason+' ❤️ '+state.health,2600);
  save();setHud();
}
function setHud(){
  $('nm').textContent=CHARS[ctrl].n;
  $('dot').style.background=CHARS[ctrl].col;
  $('money').textContent='R$ '+state.money;
  $('co').textContent='🪙 '+state.coins;
  var m=currentMission();
  var hudP=window.CL_V84&&CL_V84.hudPrefeitura?CL_V84.hudPrefeitura():null;
  if(hudP){
    $('missionTitle').textContent=hudP.titulo;
    $('missionText').textContent=hudP.texto;
    $('missionDist').textContent='';
  }else if(state.meteoroMissao===1){
    $('missionTitle').textContent='☄️ Missão especial · Defender a Cidade Nova';
    $('missionText').textContent=state.meteoroCirculo?
      'Você derrotou os alienígenas! Vá até o círculo laranjado no meio da cratera e aperte o botão para finalizar a missão.':
      'Ajude o povo a derrotar os alienígenas! É uma onda só.'+
      (state.weapon?'':' — pegue a pistola do policial');
    $('missionDist').textContent='';
  }else if(m){
    $('missionTitle').textContent='Missão '+(state.mission+1)+'/'+MISSIONS.length+' · '+m.title;
    var extra='';
    if(m.collectBeach)extra=' ('+(state.missionProgress||0)+'/'+m.collectBeach+')';
    if(m.targets)extra=' ('+targets.filter(function(t){return t.down;}).length+'/'+m.targets+')'+(state.weapon?'':' — compre a pistola na loja');
    $('missionText').textContent=m.obj+extra;
  }else{
    $('missionTitle').textContent='Modo livre';
    $('missionText').textContent='Você completou as '+MISSIONS.length+' missões! Explore o bairro, compre carros e colete moedas.';
    $('missionDist').textContent='';
  }
  document.querySelectorAll('.charBtn').forEach(function(b){
    b.classList.toggle('on',parseInt(b.dataset.i,10)===ctrl);
  });
  P.forEach(function(pl,i){
    pl.equipped=!!(state.weapon&&state.equipped&&i===ctrl);
    if(pl.g.userData.gun)pl.g.userData.gun.visible=pl.equipped;
  });
  var wb=$('weaponBtn');
  if(wb)wb.textContent=!state.weapon?'🔫 Pegar arma':state.equipped?'🔫 Guardar arma':'🔫 Sacar arma';
  save();
}
/* Menu */
var cardsBox=document.querySelector('.cards');
CHARS.forEach(function(d,i){
  var b=document.createElement('button');b.className='card';
  b.innerHTML='<div class="face" style="background:'+d.col+'">'+d.n[0]+'</div><div class="name">'+d.n+'</div><div class="desc">'+d.desc+'</div>';
  b.addEventListener('click',function(){sel=i;paintSel();beep(520,.08);});
  cardsBox.appendChild(b);
});
function paintSel(){
  document.querySelectorAll('.card').forEach(function(c,i){
    c.style.borderColor=i===sel?CHARS[i].col:'transparent';
    c.style.background=i===sel?'rgba(255,255,255,.16)':'rgba(255,255,255,.08)';
  });
}
paintSel();
/* No menu os três ficam na praça só para você ver os corpos; ao jogar, cada um vai pro seu lugar */
function menuLineup(){
  P.forEach(function(p,i){p.g.position.set(-19+i*3.4,0,-6);p.g.rotation.y=.25;p.g.visible=true;});
}
menuLineup();
function resetSpawns(){
  P.forEach(function(p,i){p.g.position.set(p.d.spawn[0],0,p.d.spawn[1]);p.g.visible=true;});
  P[0].g.rotation.y=3.1;P[1].g.rotation.y=2.6;P[2].g.rotation.y=-1.4;
}
$('play').addEventListener('click',function(){
  mode='play';ctrl=sel;
  if(state.storySeen&&state.positions){
    P.forEach(function(pl,i){
      pl.g.position.set(state.positions[i][0],0,state.positions[i][1]);
      pl.g.rotation.y=state.positions[i][2];pl.g.visible=true;});
  }else resetSpawns();
  $('menu').style.display='none';$('hud').style.display='block';marker.visible=true;
  camYaw=P[ctrl].g.rotation.y+Math.PI;
  cam.position.set(P[ctrl].g.position.x+Math.sin(camYaw)*18,11.5,P[ctrl].g.position.z+Math.cos(camYaw)*18);
  look.set(P[ctrl].g.position.x,1.4,P[ctrl].g.position.z);
  setHud();beep(660,.12);
  var m=currentMission();
  if(!state.storySeen){
    /* CUTSCENE: os três irmãos saindo da igreja, avião passando, câmera de filme */
    introCutscene={t:0};
    P[0].g.position.set(-18,0,22.4);P[1].g.position.set(-16,0,22.4);P[2].g.position.set(-14,0,22.4);
    P.forEach(function(pl){pl.g.rotation.y=0;pl.g.visible=true;pl.mv=true;});
    cam.position.set(-23,3.2,33);look.set(-16,1.7,23.5);
    say([
      ['mario','Nós três somos irmãos. O Santa Cruz é a nossa casa, e essa igreja sempre cuidou da gente.'],
      ['kalber','E eu quero fazer dinheiro de verdade! Trabalhando, ajudando todo mundo no bairro, sem passar por cima de ninguém.'],
      ['andre','Com calma, Kalber. Dinheiro bom vem com trabalho honesto, missão por missão.'],
      ['mario','Isso aí. Agora é a nossa vez de cuidar do bairro e um do outro.'],
      ['kalber','Então bora, irmãos! Vou juntar uma grana, ajudar vocês e deixar nossa família orgulhosa!']
    ],P[ctrl],true,function(){
      introCutscene=null;
      state.storySeen=true;save();resetSpawns();camYaw=P[ctrl].g.rotation.y+Math.PI;
      cam.position.set(P[ctrl].g.position.x,14,P[ctrl].g.position.z+20);
      look.set(P[ctrl].g.position.x,1.4,P[ctrl].g.position.z);
      if(m&&state.introFor!==state.mission)startMission(state.mission,true);
      else if(m)toast('Missão '+(state.mission+1)+': '+m.title,2600);
    });
  }
  else if(m&&state.introFor!==state.mission)startMission(state.mission,true);
  else if(m)toast('Missão '+(state.mission+1)+': '+m.title,2600);
});
$('newGame').addEventListener('click',function(){
  var keepSound=state.soundOn,keepQuality=quality;
  if(drv)exitVehicle();
  setAiming(false);race=null;robbed=false;wantedTimer=0;rentTimer=0;boostTimer=0;gymTimer=0;
  vehicles=vehicles.filter(function(v){
    if(v.owned){S.remove(v.g);return false;}return true;});
  dealerCars.forEach(function(v){v.locked=true;});
  state=defaultState();state.soundOn=keepSound;state.quality=keepQuality;state.ctrl=sel;
  coins.forEach(function(c){c.got=false;c.g.visible=true;});
  targets.forEach(function(t){t.down=false;t.g.rotation.set(0,0,0);t.g.position.y=1.65;t.g.position.z=-38.8;});
  pickupGun.visible=true;pickupRing.visible=true;pickupLight.visible=true;
  paintPropertySigns();paintRadioBtn();
  if(typeof meteoroReset==='function')meteoroReset();
  save();setHud();toast('🎬 Novo jogo: a história dos irmãos vai começar',2600);
  $('play').click();
});
function paintSound(){
  if($('soundBtn'))$('soundBtn').textContent=state.soundOn===false?'🔇 Som: desligado':'🔊 Som: ligado';
  if($('pauseSoundBtn'))$('pauseSoundBtn').textContent=state.soundOn===false?'🔇 Som: desligado':'🔊 Som: ligado';
}
function paintRadioBtn(){
  if($('radioBtn'))$('radioBtn').textContent=state.radioOn===false?'📻 Rádio desligado':'📻 Rádio ligado';
}
function paintMenuBtns(){
  if($('play'))$('play').textContent=saveExists?'▶ Continuar':'▶ Jogar';
  if($('newGame'))$('newGame').style.display=saveExists?'':'none';
}
$('soundBtn').addEventListener('click',function(){
  state.soundOn=state.soundOn===false?true:false;save();paintSound();paintPropertySigns();
  if(state.soundOn)beep(660,.12);
});
paintSound();paintRadioBtn();paintCamBtns();paintMenuBtns();
$('resetSave').addEventListener('click',function(){
  try{localStorage.removeItem('cidadeLivreUltra');}catch(e){}
  location.reload();
});
function cycleQuality(){
  quality=quality==='Ultra'?'Alto':quality==='Alto'?'Econômico':'Ultra';
  dprScale=1;persistQuality();applyQuality();save();
  toast('Gráfico: '+quality+(quality==='Ultra'?' (imagem máxima)':''),1800);
}
$('qualityBtn').addEventListener('click',cycleQuality);
$('qualityMenu').addEventListener('click',cycleQuality);
applyQuality();

