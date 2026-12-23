/* Pastinha: nucleo/ — tela de carregando, pausa e botão voltar.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* Tela de carregando (v7.3): CARREGA E RENDERIZA TUDO antes de jogar,
   como o Kma pediu — mapa inteiro construído, quadros de aquecimento
   de cada área, nave e alienígena GLB carregados/decodificados,
   shaders compilados e texturas subidas para a GPU. Só depois o menu
   libera, para não ir renderizando (e engasgando) enquanto anda. */
(function preload(){
  /* quadros de aquecimento: uma câmera por área principal do mapa */
  var stages=[
    ['praça e igreja',-16,13,26,-16,1,-6],
    ['lojas do bairro',0,14,8,0,1,-38],
    ['loja de carros',48,13,52,48,1,18],
    ['praia e mar',0,13,58,0,1,92],
    ['aeroporto',82,15,-2,98,1,-24],
    ['personagens e carros',-16,9,12,-16,1.4,-6],
    ['Casa dos Irmãos (fora)',-16,10,72,-16,2,48],
    ['Casa dos Irmãos (dentro)',-16,3,54,-16,1.5,46],
    ['fazenda e animais',-94,14,8,-94,1,-20],
    ['Pista Colorida',0,26,-92,0,1,-140],
    ['banco e polícia',16,12,8,16,2,-16],
    ['ponte e Cidade Nova',-160,26,34,-215,2,-10],
    ['cratera da Cidade Nova',-196,16,24,-210,2,0],
    ['Lua',MOON.x,16,MOON.z+30,MOON.x,2,MOON.z],
    ['universo e planetas',0,14,-120,0,4,-260]
  ];
  var i=0,fase='mapa',modelosProntos=false,aguardandoModelos=false,aquecimento=0,vozesProntas=false,aguardandoVozes=false;
  function pct(v){if($('loadPct'))$('loadPct').textContent=Math.round(v)+'%';}
  function subirTexturasDaCena(){
    /* initTexture em toda textura do mapa: GPU já com tudo na memória */
    if(!R.initTexture)return;
    S.traverse(function(o){
      var mats=Array.isArray(o.material)?o.material:(o.material?[o.material]:[]);
      mats.forEach(function(m){
        ['map','normalMap','roughnessMap','metalnessMap','emissiveMap',
         'aoMap','alphaMap'].forEach(function(k){
          if(m[k]){try{R.initTexture(m[k]);}catch(e){}}
        });
      });
    });
  }
  function liberar(){
    pct(100);
    $('loading').style.display='none';
    $('menu').style.visibility='visible';
    bootDone=true;wireErrorBox();
    last=performance.now();t0=last;
    requestAnimationFrame(loop);
  }
  function step(){
    try{
      if(fase==='mapa'){
        if(i<stages.length){
          var st=stages[i];
          pct((i+1)/stages.length*55); /* 55% = mapa renderizado */
          cam.position.set(st[1],st[2],st[3]);
          look.set(st[4],st[5],st[6]);cam.lookAt(look);
          R.render(S,cam); /* renderiza a área de verdade, fora de tela */
          i++;requestAnimationFrame(step);return;
        }
        fase='modelos';
      }
      if(fase==='modelos'){
        /* só avança com TODOS os arquivos das pastinhas carregados e
           os GLB (nave original + alienígena) terminados de carregar/
           decodificar — ou falhados de verdade (fallback). Sem trava
           de tempo liberando antes da hora. */
        if(!window.CL_TUDO_CARREGADO){requestAnimationFrame(step);return;}
        if(window.CL_MODELOS3D&&!modelosProntos){
          pct(55+window.CL_MODELOS3D.progresso()*25); /* 55–80% modelos */
          if(!aguardandoModelos){
            aguardandoModelos=true;
            window.CL_MODELOS3D.pronto().then(function(){modelosProntos=true;});
          }
          requestAnimationFrame(step);return; /* acompanha a leitura real */
        }
        fase='vozes';
      }
      if(fase==='vozes'){
        /* vozes gravadas de todos os personagens prontas antes de jogar,
           para a primeira fala não travar nem sair robótica */
        if(window.CL_VOZES_GRAVADAS&&!vozesProntas){
          pct(80+window.CL_VOZES_GRAVADAS.progresso()*12); /* 80–92% vozes */
          if(!aguardandoVozes){
            aguardandoVozes=true;
            window.CL_VOZES_GRAVADAS.pronto().then(function(){vozesProntas=true;});
          }
          requestAnimationFrame(step);return;
        }
        fase='aquecimento';
      }
      /* aquecimento final de renderização, um passo por quadro */
      if(aquecimento===0){
        pct(93);
        if(R.compile)R.compile(S,cam); /* compila todos os shaders do mapa */
        subirTexturasDaCena();
      }else if(aquecimento===1){
        pct(96);
        if(window.CL_MODELOS3D)window.CL_MODELOS3D.aquecer(R);
      }else if(aquecimento===2){
        pct(99);
        R.render(S,cam); /* quadro final com tudo já na GPU */
      }else{
        liberar();return;
      }
      aquecimento++;requestAnimationFrame(step);
    }catch(e){
      wireErrorBox();
      showError('Ops! Algo travou ao preparar o mapa. Toque em "Tentar de novo" ou limpe o save.');
    }
  }
  requestAnimationFrame(step);
})();
window.addEventListener('resize',function(){
  W=el.clientWidth;H=el.clientHeight;
  R.setSize(W,H,false);applyPixelRatio();cam.aspect=W/H;cam.updateProjectionMatrix();
});
paintPropertySigns();
setHud();
/* ---------- Pausa e botão voltar do Android ---------- */
function openPause(){
  if(mode!=='play'||paused)return;
  paused=true;pauseStartedAt=performance.now();
  resetControls();save();paintSound();
  if(window.pausarSom)window.pausarSom();
  if($('pauseMenu'))$('pauseMenu').style.display='flex';
  else toast('⏸️ Pausado — aperta P ou voltar pra continuar',3000);
}
function closePause(){
  if(!paused)return;
  paused=false;
  var delta=performance.now()-pauseStartedAt;
  if(dialogueUntil)dialogueUntil+=delta;
  P.concat(NPCS).forEach(function(e){
    if(e.talkUntil)e.talkUntil+=delta;
    if(e.cool)e.cool+=delta;
    if(e.fleeUntil)e.fleeUntil+=delta;
  });
  lastDrag+=delta;lastShotAt+=delta;reloadingUntil+=delta;
  if($('pauseMenu'))$('pauseMenu').style.display='none';
  if(window.voltarSom)window.voltarSom();
  last=performance.now();
}
function togglePause(){if(paused)closePause();else openPause();}
function goMenu(){
  if(typeof meteoroCena!=='undefined'&&meteoroCena){toast('☄️ Espera a cena do meteoro terminar!',2400);return;}
  if(currentLine){toast('Termine a conversa primeiro 💬',2200);return;}
  closePause();
  if(drv)exitVehicle();
  setAiming(false);race=null;shopType=null;
  if($('shop'))$('shop').style.display='none';
  save();mode='menu';menuLineup();
  $('hud').style.display='none';$('menu').style.display='';
  $('menu').style.visibility='visible';marker.visible=false;
  paintMenuBtns();paintSound();paintRadioBtn();
}
if($('pauseBtn'))$('pauseBtn').addEventListener('click',function(){openPause();});
if($('resumeBtn'))$('resumeBtn').addEventListener('click',function(){closePause();});
if($('pauseSoundBtn'))$('pauseSoundBtn').addEventListener('click',function(){
  state.soundOn=state.soundOn===false?true:false;save();paintSound();
  if(state.soundOn===false&&typeof calar==='function')calar();
  if(state.soundOn&&window.voltarSom)window.voltarSom();
});
if($('pauseMenuBtn'))$('pauseMenuBtn').addEventListener('click',function(){goMenu();});
window.CL={
  back:function(){
    var eb=$('errorBox');
    if(eb&&eb.style.display&&eb.style.display!=='none'&&bootDone){
      eb.style.display='none';if(paused)closePause();return true;}
    if(shopType){$('shop').style.display='none';shopType=null;return true;}
    if(paused){closePause();return true;}
    if(typeof meteoroCena!=='undefined'&&meteoroCena){meteoroPular();return true;}
    if(currentLine){nextLine();return true;}
    if(aiming){setAiming(false);return true;}
    if(fly){pousar();return true;}
    if(rocketState){rocketState.t=Math.max(rocketState.t,12.5);return true;}
    if(race){race=null;toast('🏁 Corrida cancelada.',2200);return true;}
    if(mode==='play'){openPause();return true;}
    return false;
  },
  pause:openPause,resume:closePause,
  isPaused:function(){return paused;}
};

