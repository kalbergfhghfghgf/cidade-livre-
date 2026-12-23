/* Pastinha: nucleo/ — joystick, botões, entrar no carro, mirar e atirar.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* ---------- Controles ---------- */
var js=$('js'),jk=$('jk'),jid=null,jMax=42;
/* v8.6: correr pelo analógico — empurrar até o fim corre */
var joyMag=0,joyRun=false,analogRun=0,corridaSuave=0;
function jmove(e){
  var r=js.getBoundingClientRect();
  var dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
  var d=Math.hypot(dx,dy),m=jMax;
  joyMag=d/m;
  /* histerese: entra em corrida no fim do analógico e só sai ao
     aliviar bem, sem ficar ligando/desligando na borda */
  if(!joyRun&&joyMag>=.88)joyRun=true;
  else if(joyRun&&joyMag<=.72)joyRun=false;
  js.classList.toggle('correndo',joyRun);
  if(d>m){dx*=m/d;dy*=m/d;}
  jx=dx/m;jy=dy/m;jk.style.transform='translate('+dx+'px,'+dy+'px)';
}
js.addEventListener('pointerdown',function(e){
  if(jid!==null)return;
  jid=e.pointerId;try{js.setPointerCapture(jid);}catch(err){}
  var r=js.getBoundingClientRect();
  jMax=Math.max(12,r.width/2-(jk.offsetWidth||56)/2);
  jmove(e);
});
js.addEventListener('pointermove',function(e){if(e.pointerId===jid)jmove(e);});
function jend(e){if(e.pointerId===jid){jid=null;jx=0;jy=0;joyMag=0;joyRun=false;js.classList.remove('correndo');jk.style.transform='translate(0,0)';}}
function resetControls(){
  jid=null;jx=0;jy=0;joyMag=0;joyRun=false;if(js)js.classList.remove('correndo');if(jk)jk.style.transform='translate(0,0)';
  hold.bl=hold.br=hold.gas=hold.brk=0;keys={};holdRun=false;runToggle=false;runHolding=false;if(typeof pintarCorrer==='function')pintarCorrer();
}
js.addEventListener('pointerup',jend);js.addEventListener('pointercancel',jend);
['bl','br','gas','brk'].forEach(function(id){
  var b=$(id);
  b.addEventListener('pointerdown',function(e){b.setPointerCapture(e.pointerId);hold[id]=1;b.style.opacity='.72';});
  function up(){hold[id]=0;b.style.opacity='1';}
  b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up);
});
window.addEventListener('keydown',function(e){
  var k=e.key.toLowerCase();keys[k]=1;
  if(k==='escape'||k==='p'){if(mode==='play')togglePause();return;}
  if(mode!=='play'||paused)return;
  if(k==='tab'){e.preventDefault();switchTo((ctrl+1)%3);}
  if(k==='1')switchTo(0);if(k==='2')switchTo(1);if(k==='3')switchTo(2);
  if(k==='e'||k==='enter')pressAction();
  if(k==='f')toggleVehicle();
  if(k==='h')horn();
  if(k==='r')reloadGun();
  if(k===' ') {e.preventDefault();
    if(rocketState)rocketState.t=Math.max(rocketState.t,12.5);
    else if(currentLine)nextLine();
    else if(!drv&&!fly)shoot();}
  if(k.indexOf('arrow')===0)e.preventDefault();
});
window.addEventListener('keyup',function(e){keys[e.key.toLowerCase()]=0;});

function exitVehicle(){
  if(!drv)return;
  var p=P[ctrl],h=drv.heading,side=drv.enterSide||1;
  var rapido=Math.abs(drv.speed)>7;
  p.g.position.set(drv.g.position.x+Math.cos(h)*2.4*side,0,
                   drv.g.position.z-Math.sin(h)*2.4*side);
  collide(p.g.position,.5,false);
  p.g.visible=true;p.g.rotation.y=h;p.baseY=0;p.sentadoVeiculo=false;p.tipoVeiculoAssento=null;p.mv=false;
  /* o veículo continua rolando e desacelera sozinho */
  drv=null;resetControls();save();
  if(rapido)toast('😬 Você pulou do veículo em movimento! Ele vai freando sozinho.',3200);
}
function toggleVehicle(){
  if(rocketState||fly||paused)return;
  if(drv){exitVehicle();return;}
  if(!nearVehicle||dialogueLock||shopType)return;
  if(nearVehicle.locked&&!nearVehicle.owned){
    toast('🔒 Esse é da vitrine! Compre na Loja de Carros pra ele ser seu.',3400);
    beep(220,.15,'square');return;
  }
  var p=P[ctrl],h=nearVehicle.heading;
  var perp=(p.g.position.x-nearVehicle.g.position.x)*Math.cos(h)
          -(p.g.position.z-nearVehicle.g.position.z)*Math.sin(h);
  nearVehicle.enterSide=perp>=0?1:-1; /* sai pelo mesmo lado que entrou */
  if(!nearVehicle.owned&&!nearVehicle.used&&state.wanted===0){
    var policiaPerto=NPCS.some(function(n){
      return n.d.role==='policia'&&
        dist2(p.g.position.x,p.g.position.z,n.g.position.x,n.g.position.z)<13;});
    if(policiaPerto){
      state.wanted=Math.max(state.wanted,1);wantedTimer=Math.max(wantedTimer,25);
      toast('⭐ A polícia viu você pegando carro dos outros!',3600);setHud();
    }
  }
  nearVehicle.used=true;
  drv=nearVehicle;
  /* v7.9: veiculo e motorista sempre visiveis e sem corte por frustum;
     nada de personagem correndo a pe a 104 km/h sem veiculo embaixo */
  drv.g.visible=true;P[ctrl].g.visible=true;P[ctrl].sentadoVeiculo=true;
  P[ctrl].tipoVeiculoAssento=drv.kind==='moto'?'moto':'carro';
  drv.g.traverse(function(o){o.visible=true;o.frustumCulled=false;});
  setAiming(false);resetControls();
  beep(drv.kind==='moto'?220:180,.18,'sawtooth');
  save();
}
$('en').addEventListener('click',toggleVehicle);
$('ex').addEventListener('click',toggleVehicle);
function launchRocket(toMoon){
  if(rocketState||fly)return;
  if(drv)exitVehicle();
  setAiming(false);resetControls();
  P[ctrl].g.visible=false;document.body.classList.add('voando');
  rocketState={t:0,toMoon:toMoon};
  var rk=toMoon?rocket:moonRocket;
  rk.traverse(function(o){if(o.name==='flame')o.visible=true;});
  beep(90,.7,'sawtooth');
  toast((toMoon?'🚀 Decolando pra Lua! Segura, irmão!':'🚀 Voltando pra Terra!')+' (botão voltar pula a viagem)',3600);
}
function missionFlag(flag){
  var m=currentMission();
  if(m&&m.flag===flag)completeMission();
}
var wantedTimer=0,robbed=false,race=null,rentTimer=0,aiming=false,boostTimer=0,gymTimer=0,captureTimer=0;
function paintPropertySigns(){
  PROPERTIES.forEach(function(pr){
    var sold=state.props.indexOf(pr.id)>=0;
    if(pr._painted===sold)return;
    pr._painted=sold;
    var sign=propertySigns[pr.id];if(!sign)return;
    var old=sign.material[4];
    sign.material[4]=new THREE.MeshStandardMaterial({
      map:sold?signTex('VENDIDA — '+pr.name.toUpperCase(),'#7a2e5e','#ffd978')
              :signTex('VENDE-SE '+pr.name.toUpperCase()+' R$ '+pr.price,'#0f7a4d','#ffffff'),
      roughness:.5});
    if(old){if(old.map)old.map.dispose();old.dispose();}
  });
}
function buyProperty(pr){
  if(state.props.indexOf(pr.id)>=0){toast('🏠 '+pr.name+' já é sua! Aluguel de R$ '+pr.rent+' cai todo minuto',3400);return;}
  if(state.money<pr.price){
    toast('💸 Faltam R$ '+(pr.price-state.money)+' pra comprar '+pr.name+' (R$ '+pr.price+')',3800);return;
  }
  state.money-=pr.price;state.props.push(pr.id);save();setHud();paintPropertySigns();
  beep(880,.2);setTimeout(function(){beep(1174,.25);},150);
  toast('🏠 Você comprou '+pr.name+'! Aluguel de R$ '+pr.rent+'/min pra família',4600);
  missionFlag('imovel');
}
function robBank(){
  if(state.wanted>0){toast('🚓 A polícia já tá atrás de você! Foge primeiro!',3000);return;}
  var falta=Math.ceil(((state.bankReadyAt||0)-Date.now())/1000);
  if(falta>0){toast('🏦 O banco reforçou a segurança! Volta em '+falta+' s.',3400);return;}
  var loot=700+Math.floor(Math.random()*500);
  state.bankReadyAt=Date.now()+180000;
  state.money+=loot;state.wanted=3;wantedTimer=45;robbed=true;save();setHud();
  beep(1200,.15,'square');setTimeout(function(){beep(1200,.15,'square');},220);
  toast('🏦 Você roubou R$ '+loot+' do banco! ⭐⭐⭐ A polícia vem aí — FOGE!',5200);
}
function enterHome(){
  setAiming(false);resetControls();
  var pl=P[ctrl];
  pl.g.position.set(HOME.x,0,HOME.z+7.5);
  pl.g.rotation.y=Math.PI;pl.g.visible=true;pl.baseY=0;
  camYaw=0;save();
  if(!state.familySeen){
    state.familySeen=true;save();
    say([
      ['Hilda','Meus meninos chegaram! Mário, Kalber, André — a mãe tava morrendo de saudade!'],
      ['Jairo','Sentem aqui, filhos. O pai quer saber de tudo: as missões, o bairro, o sonho de vocês.'],
      ['Kayra','Kalber! Você voltou! Me conta tudo, meu amor.'],
      ['current','Mãe, pai, Kayra... a gente tá trabalhando duro. O sonho dos irmãos vai virar realidade!'],
      ['Hilda','Com fé em Deus e família unida, vocês vão longe, meus filhos.']
    ],P[ctrl],true,function(){
      toast('🏠 Casa dos Irmãos: fale com a família e saia pela porta quando quiser',4200);
      missionFlag('familia');
    });
  }else{
    toast('🏠 Bem-vindo em casa, irmão!',2600);
    missionFlag('familia');
  }
}
function exitHome(){
  P[ctrl].g.position.set(-16,0,56.2);P[ctrl].g.rotation.y=0;camYaw=Math.PI;save();
  toast('🌤️ De volta ao bairro Santa Cruz',2400);
}
function startRace(){
  if(race){race=null;toast('🏁 Corrida cancelada. Volta quando quiser!',2600);return;}
  if(!drv){toast('🏁 Pra correr precisa estar de carro ou moto! Entra num veículo primeiro.',3800);return;}
  race={cp:0,t:0};
  toast('🏁 Corrida valendo! Passe pelos anéis coloridos na ordem!',4200);
  beep(660,.15);setTimeout(function(){beep(880,.2);},200);
}
function pressAction(){
  if(paused||fly||rocketState||switchAnim)return;
  if(typeof meteoroCena!=='undefined'&&meteoroCena&&!currentLine)return;
  if(currentLine){nextLine();return;}
  if(drv){ /* ação de lugar/loja/conversa é a pé; de veículo só a corrida na pista */
    if(nearPlace&&nearPlace.type==='pista')startRace();
    return;
  }
  if(typeof meteoroFinalizarCirculo==='function'&&meteoroFinalizarCirculo())
    return;
  if(missionReady){completeMission();return;}
  var pp=P[ctrl].g.position;
  if(!state.weapon&&pickupGun.visible&&dist2(pp.x,pp.z,weaponPickup.x,weaponPickup.z)<4.2){grabWeapon();return;}
  if(window.CL_V84&&CL_V84.executarAcao())return;
  if(window.CL_VIDA_BAIRRO&&CL_VIDA_BAIRRO.executarAcao())return;
  if(nearNPC){
    if(nearNPC.d.role==='policia'&&state.wanted>0){
      toast('🚓 Melhor correr do que conversar agora!',2400);return;}
    var falas=nearNPC.d.lines||['Oi, irmão!'];
    var idx=nearNPC.lineIdx||0;nearNPC.lineIdx=(idx+1)%falas.length;
    say([[nearNPC.name,falas[idx]]],P[ctrl],true,null); /* cutscene do personagem */
    return;
  }
  if(nearPlace&&nearPlace.type==='casa'){enterHome();return;}
  if(nearPlace&&nearPlace.type==='saircasa'){exitHome();return;}
  if(nearPlace&&nearPlace.type==='banco'){robBank();return;}
  if(nearPlace&&nearPlace.type.indexOf('prop_')===0){
    var pr=PROPERTIES.filter(function(x){return 'prop_'+x.id===nearPlace.type;})[0];
    if(pr)buyProperty(pr);return;
  }
  if(nearPlace&&nearPlace.type==='pista'){startRace();return;}
  if(nearPlace&&nearPlace.type==='foguete'){launchRocket(true);return;}
  if(nearPlace&&nearPlace.type==='lua'){launchRocket(false);return;}
  if(nearPlace&&SHOPS[nearPlace.type]){openShop(nearPlace.type);return;}
  if(nearPlace)toast('📍 '+nearPlace.name,2000);
}
$('act').addEventListener('click',pressAction);

/* Atirar só nos alvos */
var flash=new THREE.PointLight(0xffd95e,0,12);S.add(flash);
var lastShotAt=0,reloadingUntil=0;
function reloadGun(){
  if(!state.weapon||state.mag>=12||state.ammo<=0||performance.now()<reloadingUntil)return;
  reloadingUntil=performance.now()+1100;
  toast('🔫 Recarregando…',1200);beep(520,.08,'square');
  setTimeout(function(){
    var need=12-(state.mag||0),take=Math.min(need,state.ammo);
    state.mag=(state.mag||0)+take;state.ammo-=take;save();setHud();
    toast('🔫 Pronto! '+state.mag+' no pente, '+state.ammo+' de reserva',2000);
  },1100);
}
function shoot(){
  if(mode!=='play'||drv||dialogueLock||paused||fly||rocketState||shopType||switchAnim)return;
  if(!state.weapon){toast('Você ainda não tem pistola. Compre na Loja de Armas 🎯',2800);return;}
  var now=performance.now();
  if(now-lastShotAt<215)return; /* cadencia responsiva */
  if(now<reloadingUntil)return;
  if((state.mag||0)<=0){
    if(state.ammo>0){reloadGun();return;}
    toast('Sem munição! Compre mais na Loja de Armas.',2800);return;
  }
  lastShotAt=now;
  if(!state.equipped){state.equipped=true;setHud();}
  state.mag--;beep(140,.09,'square');
  var p=P[ctrl];
  if(aiming)p.g.rotation.y=camYaw+Math.PI;
  var fx=aiming?-Math.sin(camYaw):Math.sin(p.g.rotation.y),
      fz=aiming?-Math.cos(camYaw):Math.cos(p.g.rotation.y);
  flash.position.set(p.g.position.x+fx,1.5,p.g.position.z+fz);flash.intensity=2.4;
  setTimeout(function(){flash.intensity=0;},70);
  var alienAlvo=(window.CL_V84&&CL_V84.alvoPrefeituraNaMira)?
    CL_V84.alvoPrefeituraNaMira(p,fx,fz):null;
  var alvoPrefeitura=!!alienAlvo;
  if(!alienAlvo)alienAlvo=meteoroAlienNaMira(p,fx,fz);
  if(alienAlvo){
    var adist=Math.hypot(alienAlvo.g.position.x-p.g.position.x,
      alienAlvo.g.position.z-p.g.position.z);
    var aclear=cameraClearance({x:p.g.position.x,z:p.g.position.z},
      {x:alienAlvo.g.position.x,z:alienAlvo.g.position.z});
    if(aclear<.86&&adist-aclear*adist>1.5){toast('🧱 O tiro bateu na parede!',1600);}
    else if(alvoPrefeitura)CL_V84.acertarPrefeitura(alienAlvo,25);
    else meteoroAcertarAlien(alienAlvo,CL_MISSAO_METEORO.danoTiroJogador,true);
    if(state.mag<=0&&state.ammo>0)reloadGun();
    save();setHud();return;
  }
  var best=aiming?alvoNaMira():null,bestDot=.68;
  if(!aiming)targets.forEach(function(t){
    if(t.down)return;
    var dx=t.x-p.g.position.x,dz=t.z-p.g.position.z,d=Math.hypot(dx,dz);
    if(d>55||d<.1)return;
    var dot=(dx*fx+dz*fz)/d;
    if(dot>bestDot){bestDot=dot;best=t;}
  });
  /* parede/prédio na frente bloqueia o tiro */
  var tx=best?best.x:p.g.position.x+fx*30,tz=best?best.z:p.g.position.z+fz*30;
  var clear=cameraClearance({x:p.g.position.x,z:p.g.position.z},{x:tx,z:tz});
  var distAlvo=Math.hypot(tx-p.g.position.x,tz-p.g.position.z);
  /* a caixa que segura a latinha nao pode bloquear o tiro nela */
  if(clear<.86&&(!best||distAlvo-clear*distAlvo>1.5)){
    toast('🧱 O tiro bateu na parede!',1600);
    if(state.mag<=0&&state.ammo>0)reloadGun();
    save();setHud();return;
  }
  if(best){
    best.down=true;best.g.rotation.x=-1.45;best.g.rotation.z=.35;
    best.g.position.y=1.42;best.g.position.z-=.35;
    beep(1560,.14);setTimeout(function(){beep(920,.18,'triangle');},70);toast('🎯 Latinhas derrubadas: '+targets.filter(function(t){return t.down;}).length+'/3',2200);
    var m=currentMission();
    if(m&&m.targets&&targets.every(function(t){return t.down;}))completeMission();
  }else{
    /* tiro perto de gente assusta e chama a polícia (sem machucar ninguém) */
    var assustado=null;
    NPCS.forEach(function(n){
      var dx=n.g.position.x-p.g.position.x,dz=n.g.position.z-p.g.position.z;
      var d=Math.hypot(dx,dz);
      if(d>1&&d<20&&(dx*fx+dz*fz)/d>.86)assustado=n;
    });
    if(assustado){
      assustado.fleeUntil=now+3500;
      if(state.wanted<1){state.wanted=1;wantedTimer=Math.max(wantedTimer,25);}
      toast('⭐ '+assustado.name+' se assustou com o tiro! A polícia vem aí.',3600);
    }
  }
  if(state.mag<=0&&state.ammo>0)reloadGun();
  save();setHud();
}
$('shoot').addEventListener('pointerdown',function(e){
  e.preventDefault();e.stopPropagation();shoot();
});
function setAiming(v){
  aiming=!!v;
  document.body.classList.toggle('mirando',aiming);
  $('aimBtn').classList.toggle('on',aiming);
  $('aimBtn').textContent=aiming?'🎯 Mirando':'🎯 Mirar';
  $('crosshair').style.display=aiming?'block':'none';
}
function toggleAim(){
  if(mode!=='play'||drv||switchAnim)return;
  if(!state.weapon){toast('Você ainda não tem pistola. Pegue em frente à Loja de Armas 🎯',2800);return;}
  setAiming(!aiming);state.equipped=true;setHud();aimPitch=0;cine.voo=null;
  if(aiming)camYaw=P[ctrl].g.rotation.y+Math.PI;
  beep(aiming?980:620,.08,'triangle');
  toast(aiming?'🎯 Arraste o lado direito até o + ficar vermelho e atire':'🎯 Mira desligada',2400);
}
$('aimBtn').addEventListener('pointerdown',function(e){
  e.preventDefault();e.stopPropagation();toggleAim();
});
$('radioBtn').addEventListener('click',function(){
  state.radioOn=state.radioOn===false?true:false;save();paintRadioBtn();
  toast(state.radioOn?'📻 Rádio do carro ligado':'📻 Rádio desligado',1800);
});
function grabWeapon(){
  var first=!state.weapon;
  state.weapon=true;state.equipped=true;state.ammo+=30;
  if(state.mag==null||state.mag<12)state.mag=12;
  pickupGun.visible=false;pickupRing.visible=false;pickupLight.visible=false;
  beep(740,.12);setTimeout(function(){beep(1100,.14);},110);
  toast(first?'🔫 Você pegou a pistola! Botão Atirar liberado':'🔫 Munição pegada: '+state.ammo+' balas',3200);
  setHud();
}
$('weaponBtn').addEventListener('pointerdown',function(e){
  e.preventDefault();e.stopPropagation();
  if(mode!=='play'||drv||switchAnim)return;
  var pos=P[ctrl].g.position;
  if(!state.weapon){
    if(dist2(pos.x,pos.z,weaponPickup.x,weaponPickup.z)<4.6){grabWeapon();return;}
    var d=Math.round(dist2(pos.x,pos.z,weaponPickup.x,weaponPickup.z));
    toast('🔫 A pistola tá em frente à Loja de Armas, a '+d+' m daqui. Siga o ponto branco no minimapa!',3800);
    beep(330,.12,'triangle');return;
  }
  state.equipped=!state.equipped;
  if(!state.equipped)setAiming(false);
  beep(state.equipped?880:520,.09,'triangle');
  toast(state.equipped?'🔫 Arma sacada':'🔫 Arma guardada',1500);
  setHud();
});
/* Botão de correr (segurar) */
var holdRun=false,runToggle=false,runHolding=false,runDownAt=0;
function pintarCorrer(){
  var b=$('runBtn');if(!b)return;
  b.textContent=holdRun?'🏃 Correndo':'🏃 Correr';
  b.classList.toggle('on',holdRun);b.setAttribute('aria-pressed',holdRun?'true':'false');
}
(function(){
  var b=$('runBtn');
  b.addEventListener('pointerdown',function(e){
    e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch(err){}
    runHolding=true;runDownAt=performance.now();holdRun=true;pintarCorrer();
  });
  function up(){
    if(!runHolding)return;runHolding=false;
    /* toque rapido alterna; segurar corre enquanto segura */
    if(performance.now()-runDownAt<260)runToggle=!runToggle;
    holdRun=runToggle;pintarCorrer();
  }
  b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);
  b.addEventListener('lostpointercapture',up);
})();

/* Colisão */
function collide(pos,r,isVehicle){
  var hit=false;
  /* v8.6: a pé, ninguém atravessa carro estacionado ou parado */
  if(!isVehicle&&typeof desviarDeVeiculos==='function'&&desviarDeVeiculos(pos,r))hit=true;
  for(var i=0;i<boxes.length;i++){
    var b=boxes[i];
    if(pos.x>b[0]-r&&pos.x<b[1]+r&&pos.z>b[2]-r&&pos.z<b[3]+r){
      var l=pos.x-(b[0]-r),rr=(b[1]+r)-pos.x,t=pos.z-(b[2]-r),bt=(b[3]+r)-pos.z;
      var m=Math.min(l,rr,t,bt);
      if(m===l)pos.x=b[0]-r;else if(m===rr)pos.x=b[1]+r;else if(m===t)pos.z=b[2]-r;else pos.z=b[3]+r;
      hit=true;
    }
  }
  if(pos.x>200&&pos.z>200){ /* dentro da Casa dos Irmãos */
    var solids=[[291.5,298.5,302.7,305.6],[291.8,298.2,295.8,296.2],[304.7,309.3,294.7,299.3],
      [304.5,313.5,307.3,309.7],[311.8,314.2,306.9,309.1],
      [287.3,290.7,289,295],[287.3,290.7,295,301],[287.3,290.7,305,311],
      [291.55,292.05,288,295.8],[291.55,292.05,302.2,312]]; /* parede interna c/ vão */
    solids.forEach(function(b){
      if(pos.x>b[0]-r&&pos.x<b[1]+r&&pos.z>b[2]-r&&pos.z<b[3]+r){
        var l=pos.x-(b[0]-r),rr=(b[1]+r)-pos.x,t=pos.z-(b[2]-r),bt=(b[3]+r)-pos.z;
        var m=Math.min(l,rr,t,bt);
        if(m===l)pos.x=b[0]-r;else if(m===rr)pos.x=b[1]+r;else if(m===t)pos.z=b[2]-r;else pos.z=b[3]+r;
        hit=true;
      }
    });
    pos.x=clamp(pos.x,HOME.x-13.5,HOME.x+13.5);
    pos.z=clamp(pos.z,HOME.z-10.5,HOME.z+10.5);
    return hit;
  }
  if(pos.x>200){ /* Lua */
    var dx=pos.x-MOON.x,dz=pos.z-MOON.z,dr=Math.hypot(dx,dz);
    if(dr>40){pos.x=MOON.x+dx*40/dr;pos.z=MOON.z+dz*40/dr;}
    MOON_DOMES.forEach(function(dome){
      var ddx=pos.x-dome.x,ddz=pos.z-dome.z,dd=Math.hypot(ddx,ddz);
      if(dd<dome.r+r&&dd>.001){
        pos.x=dome.x+ddx/dd*(dome.r+r);pos.z=dome.z+ddz/dd*(dome.r+r);hit=true;}
    });
    [[MOON.x-16,MOON.z+18,3.2],[MOON.x+14,MOON.z+20,3]].forEach(function(ob){
      var ddx=pos.x-ob[0],ddz=pos.z-ob[1],dd=Math.hypot(ddx,ddz);
      if(dd<ob[2]+r&&dd>.001){
        pos.x=ob[0]+ddx/dd*(ob[2]+r);pos.z=ob[1]+ddz/dd*(ob[2]+r);hit=true;}
    });
    return hit;
  }
  pos.x=clamp(pos.x,-258,112);
  var zMax=Math.abs(pos.x)<4.2?104:(isVehicle?82:92);
  pos.z=clamp(pos.z,-182,zMax);
  return hit;
}

