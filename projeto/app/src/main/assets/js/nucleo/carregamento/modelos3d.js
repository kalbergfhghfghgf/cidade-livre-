/* Pastinha: modelos3d/ — importador dos modelos GLB reais (v7.7).
   Todos os arquivos abaixo são os ORIGINAIS enviados pelo Kma, sem
   redução de textura nem de polígono:
     modelos3d/automoveis-e-naves/nave.glb  nave dele
     modelos3d/cidade-nova/predios.glb      conjunto de prédios dele
     modelos3d/pessoas/alienigena.glb       alienígena dele
     modelos3d/pessoas/sidekick-personagens.glb  SIDEKICK (Synty): irmãos e NPCs
     modelos3d/pessoas/humano.glb           humano (estátua da Cidade Nova)
     modelos3d/universo/planetas/trappist-1.glb   sistema TRAPPIST-1 dele
     modelos3d/universo/galaxias/grupo-local.glb  aglomerado de galáxias dele
     modelos3d/universo/foguete/foguete.glb       foguete dele (convertido do
                                                  .blend, textura original)
   A tela de carregando só libera depois que TODOS terminarem de
   carregar/decodificar (ou falharem de verdade, com aviso na tela).
   Nada é carregado no meio da partida. Para rodar liso sem perder
   qualidade, os prédios são mesclados por material na memória
   (mesma geometria e mesma textura, só menos chamadas de desenho)
   e os personagens reaproveitam geometria/material via clone. */
window.CL_MODELOS3D=(function(){
  var CAMINHOS={
    nave:'modelos3d/automoveis-e-naves/nave.glb',
    cidade:'modelos3d/cidade-nova/predios.glb',
    alienigena:'modelos3d/pessoas/alienigena.glb',
    irmao:'modelos3d/pessoas/sidekick-personagens.glb',
    humano:'modelos3d/pessoas/humano.glb',
    trappist:'modelos3d/universo/planetas/trappist-1.glb',
    galaxias:'modelos3d/universo/galaxias/grupo-local.glb',
    foguete:'modelos3d/universo/foguete/foguete.glb',
    policial:'modelos3d/pessoas/policia/policia.glb'
  };
  /* pesos aproximados (MB) para a porcentagem acompanhar a leitura real */
  var PESOS={nave:11.7,cidade:13.7,alienigena:3.6,irmao:7.9,humano:41.8,
    trappist:53.7,galaxias:5.5,foguete:2.6,policial:1.4};
  var TIPOS=Object.keys(CAMINHOS);
  var NOMES_MODELO={nave:'nave',cidade:'prédios da Cidade Nova',
    alienigena:'alienígena',irmao:'personagens SIDEKICK',humano:'humano',
    trappist:'planetas TRAPPIST-1',
    galaxias:'galáxias do Grupo Local',foguete:'foguete',
    policial:'policial tático oficial'};
  var TIPOS_UNIVERSO={trappist:1,galaxias:1,foguete:1};
  var modelos={},instancias={},templates={};
  var progressoModelo={},errosModelo=[],terminados=0;
  TIPOS.forEach(function(t){instancias[t]=[];progressoModelo[t]=0;});

  function detalheErro(erro){
    if(!erro)return 'erro de leitura do arquivo';
    if(erro.message)return erro.message;
    if(erro.target&&erro.target.status!==undefined)
      return 'status '+erro.target.status;
    return String(erro);
  }
  function mostrarErrosModelo(){
    if(!errosModelo.length||!document.body)return;
    var aviso=document.getElementById('cl-modelos3d-erro');
    if(!aviso){
      aviso=document.createElement('div');
      aviso.id='cl-modelos3d-erro';
      aviso.setAttribute('role','alert');
      aviso.style.cssText='position:fixed;top:12px;left:50%;'+
        'transform:translateX(-50%);z-index:9999;max-width:92vw;'+
        'background:rgba(120,18,18,.94);color:#fff;border:2px solid #fff;'+
        'border-radius:14px;padding:10px 14px;font:700 14px system-ui,'+
        'sans-serif;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.45);'+
        'pointer-events:none';
      document.body.appendChild(aviso);
    }
    aviso.textContent='⚠️ Modelo 3D não carregou: '+
      errosModelo.map(function(e){return NOMES_MODELO[e.tipo];}).join(', ')+
      '. O jogo vai usar o visual reserva.';
    aviso.style.display='block';
    if(terminados>=TIPOS.length){
      setTimeout(function(){aviso.style.display='none';},12000);
    }
  }
  function registrarErroModelo(tipo,erro){
    var registro={tipo:tipo,caminho:CAMINHOS[tipo],
      detalhe:detalheErro(erro)};
    errosModelo.push(registro);
    if(window.console&&console.error)
      console.error('[modelos3d] Falha ao carregar '+registro.caminho+
        ': '+registro.detalhe);
    mostrarErrosModelo();
  }
  var resolverPronto=null;
  var pronto=new Promise(function(res){resolverPronto=res;});
  function terminou(tipo){
    progressoModelo[tipo]=1;
    terminados++;
    if(terminados>=TIPOS.length){resolverPronto(true);mostrarErrosModelo();}
  }
  function progresso(){
    var soma=0,peso=0;
    TIPOS.forEach(function(t){
      soma+=progressoModelo[t]*(PESOS[t]||1);peso+=PESOS[t]||1;});
    return peso?soma/peso:1;
  }

  /* ---------- utilidades de modelo ---------- */
  function caixaDoModelo(visual){
    var ossos=[];
    visual.updateMatrixWorld(true);
    visual.traverse(function(o){
      if(o.isSkinnedMesh&&o.skeleton)ossos=ossos.concat(o.skeleton.bones);
    });
    if(!ossos.length)return new THREE.Box3().setFromObject(visual);
    var caixa=new THREE.Box3(),p=new THREE.Vector3();
    ossos.forEach(function(osso){
      osso.getWorldPosition(p);caixa.expandByPoint(p);
    });
    var altura=caixa.max.y-caixa.min.y;
    caixa.min.y-=altura*.004;caixa.max.y+=altura*.04;
    return caixa;
  }
  /* desce pelos invólucros de um filho só (Sketchfab/FBX) até a lista real */
  function raizComFilhos(cena){
    var no=cena,guard=0;
    while(no&&no.children&&no.children.length===1&&guard++<6){
      var filho=no.children[0];
      if(filho.isMesh||filho.isSkinnedMesh)break;
      no=filho;
    }
    return no;
  }
  function mesclarPorMaterial(grupo){
    /* mesma geometria/textura, só junta as peças do mesmo material num
       desenho só (o conjunto de prédios tem 1.357 peças; sem isto o
       celular engasga desenhando pecinha por pecinha). */
    grupo.updateMatrixWorld(true);
    var porMaterial=new Map();
    grupo.traverse(function(o){
      if(!o.isMesh||!o.geometry)return;
      var mats=Array.isArray(o.material)?o.material:[o.material];
      /* geometria com grupos/materiais múltiplos: mantém como está */
      if(mats.length>1)return;
      var geo=o.geometry.clone();
      geo.applyMatrix4(o.matrixWorld);
      var mat=mats[0];
      if(!porMaterial.has(mat))porMaterial.set(mat,[]);
      porMaterial.get(mat).push(geo);
      o.userData._mesclado=true;
    });
    var resultado=new THREE.Group();
    porMaterial.forEach(function(geos,mat){
      var totalV=0,totalI=0;
      geos.forEach(function(g){
        totalV+=g.attributes.position.count;
        totalI+=g.index?g.index.count:g.attributes.position.count;
      });
      var pos=new Float32Array(totalV*3),nor=new Float32Array(totalV*3),
          uv=new Float32Array(totalV*2),idx=new Uint32Array(totalI);
      var vo=0,io=0;
      geos.forEach(function(g){
        if(!g.attributes.normal)g.computeVertexNormals();
        pos.set(g.attributes.position.array,vo*3);
        nor.set(g.attributes.normal.array,vo*3);
        if(g.attributes.uv)uv.set(g.attributes.uv.array,vo*2);
        var n=g.attributes.position.count;
        if(g.index){
          for(var i=0;i<g.index.count;i++)idx[io+i]=g.index.array[i]+vo;
          io+=g.index.count;
        }else{
          for(var j=0;j<n;j++)idx[io+j]=vo+j;
          io+=n;
        }
        vo+=n;g.dispose();
      });
      var geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
      geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));
      geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));
      geo.setIndex(new THREE.BufferAttribute(idx,1));
      geo.computeBoundingSphere();
      var mesh=new THREE.Mesh(geo,mat);
      mesh.castShadow=false;mesh.receiveShadow=false;
      resultado.add(mesh);
    });
    /* peças que não mesclaram (material múltiplo) entram como estavam */
    grupo.traverse(function(o){
      if(o.isMesh&&!o.userData._mesclado){
        var copia=new THREE.Mesh(o.geometry,o.material);
        copia.applyMatrix4(o.matrixWorld);
        copia.castShadow=false;copia.receiveShadow=false;
        resultado.add(copia);
      }
    });
    return resultado;
  }
  function template(tipo,variante){
    var chave=tipo+':'+(variante==null?'':variante);
    if(templates[chave])return templates[chave];
    var modelo=modelos[tipo];
    if(!modelo)return null;
    var cena=modelo.cena.clone(true);
    var visual=null;
    if(tipo==='cidade'){
      var alvo=cena.getObjectByName(variante);
      if(!alvo)return null;
      var suporte=new THREE.Group();
      suporte.attach(alvo); /* mantém a transformação do mundo */
      visual=mesclarPorMaterial(suporte);
    }else if(THREE.SkeletonUtils&&modelo.temEsqueleto){
      visual=THREE.SkeletonUtils.clone(modelo.cena);
    }else{
      visual=cena;
    }
    visual.traverse(function(o){
      o.castShadow=false;
      if(o.isSkinnedMesh)o.frustumCulled=false;
    });
    var caixa=caixaDoModelo(visual);
    var tam=new THREE.Vector3();caixa.getSize(tam);
    var centro=new THREE.Vector3();caixa.getCenter(centro);
    templates[chave]={visual:visual,caixa:caixa,tam:tam,centro:centro};
    return templates[chave];
  }
  function clonarTemplate(tpl,tipo){
    var modelo=modelos[tipo];
    if(THREE.SkeletonUtils&&modelo&&modelo.temEsqueleto)
      return THREE.SkeletonUtils.clone(tpl.visual);
    return tpl.visual.clone(true);
  }

  /* ---------- animações ---------- */
  var ALIASES={
    'sprint':['run','sprint','walk','HumanArmature|HumanArmature|Man_Run',
      'HumanArmature|HumanArmature|Man_Walk'],
    'run':['Walk','HumanArmature|HumanArmature|Man_Run','run','sprint',
      'HumanArmature|HumanArmature|Man_Walk','walk'],
    'walk':['Calm Walk','Walk','walk','HumanArmature|HumanArmature|Man_Walk','sprint','run'],
    'patrulha':['Calm Walk','Walk'],
    'fire':['Fire','Fire Idle'],
    'fire-idle':['Fire Idle','Fire'],
    'fire-walk':['Fire Walk','Fire Idle','Walk'],
    'holding-right-shoot':['holding-right-shoot','attack1','attack','idle',
      'HumanArmature|HumanArmature|Man_Idle'],
    'attack':['attack1','attack','holding-right-shoot','idle'],
    'idle':['Calm Idle','Idle','idle','HumanArmature|HumanArmature|Man_Idle',
      'HumanArmature|HumanArmature|Man_Standing','walk'],
    'talk':['talk','HumanArmature|HumanArmature|Man_Clapping','clapping','idle',
      'HumanArmature|HumanArmature|Man_Idle'],
    'punch':['HumanArmature|HumanArmature|Man_Punch','punch','idle'],
    'shoot':['shoot','HumanArmature|HumanArmature|Man_Punch','punch','idle'],
    'jump':['HumanArmature|HumanArmature|Man_Jump','jump','idle'],
    'die':['die','die-front','die-back',
      'HumanArmature|HumanArmature|Man_Death']
  };
  function tocarAnimacao(wrapper,nome,umaVez,velocidade){
    var u=wrapper.userData;
    if(!u.mixer||!u.clipes)return;
    var chave=nome+(umaVez?'!':'');
    if(u.animAtual===chave&&u.acaoAtual){
      /* v7.9: so ajusta o ritmo. Antes a velocidade entrava na chave e
         cada mudanca do joystick reiniciava o clipe no quadro zero:
         era isso que fazia a pessoa deslizar sem mexer as pernas. */
      u.acaoAtual.timeScale=(velocidade||1)*
        ((nome==='sprint'&&u.acaoAtual.getClip&&
          u.acaoAtual.getClip().name==='walk')?1.7:1);
      return;
    }
    var candidatos=ALIASES[nome]||[nome],clipe=null;
    for(var c=0;c<candidatos.length&&!clipe;c++)
      for(var i=0;i<u.clipes.length;i++)
        if(u.clipes[i].name===candidatos[c]){clipe=u.clipes[i];break;}
    if(!clipe)return;
    var nova=u.mixer.clipAction(clipe);
    var faseAnterior=0;
    if(u.acaoAtual&&u.acaoAtual.getClip&&
       ((u.animAtual==='walk'&&nome==='run')||(u.animAtual==='run'&&nome==='walk')))
      faseAnterior=(u.acaoAtual.time%u.acaoAtual.getClip().duration)/
        u.acaoAtual.getClip().duration;
    nova.reset();
    if(faseAnterior)nova.time=faseAnterior*clipe.duration;
    nova.timeScale=(velocidade||1)*
      ((nome==='sprint'&&clipe.name==='walk')?1.7:1);
    nova.setLoop(umaVez?THREE.LoopOnce:THREE.LoopRepeat,umaVez?1:Infinity);
    nova.clampWhenFinished=!!umaVez;
    if(u.acaoAtual&&u.acaoAtual!==nova)u.acaoAtual.crossFadeTo(nova,.13,false);
    nova.play();u.acaoAtual=nova;u.animAtual=chave;
  }
  /* ---------- personagens SIDEKICK (v7.7) ----------
     Pecas modulares do pacote SIDEKICK (Synty) que o Kma mandou:
     cabeca com boca/olho/sobrancelha/nariz/orelha/dentes/lingua,
     cabelos, barbas, roupa civil, armadura e acessorios, tudo num
     esqueleto so com dedos. Cada personagem liga so as pecas dele
     (um corpo so, sem rosto sobreposto: era o rosto antigo por cima
     da base que fazia parecer duas personagens numa so).
     Corpo pelo morph do pacote: defaultHeavy (gordinho/barriga),
     defaultSkinny (magrinho) e masculineFeminine (mulher). */
  function hashNome(txt){
    var h=0;txt=String(txt||'');
    for(var i=0;i<txt.length;i++)h=(h*31+txt.charCodeAt(i))>>>0;
    return h;
  }
  function pecasSidekick(op){
    var mulher=op.sexo==='f'||op.mulher===true;
    var h=hashNome(op.nome||op.cabelo||'npc');
    var cabelo=op.cabelo||(mulher?'longo':'curto');
    var varsCabelo=mulher?(cabelo==='coque'?[7,4]:[9,5,2,4,7]):[1,2,3,5,6,8,10];
    var cabeloVar=varsCabelo.indexOf(op.cabeloVar)>=0?op.cabeloVar:varsCabelo[h%varsCabelo.length];
    var narizVar=op.narizVar||[1,2,6,7,8,9,10,11][h%8];
    var pecas=[
      mulher?'SK_HUMN_BASE_02_01HEAD_HU01':'SK_HUMN_BASE_01_01HEAD_HU01',
      'SK_HUMN_BASE_01_03EBRL_HU01','SK_HUMN_BASE_01_04EBRR_HU01',
      'SK_HUMN_BASE_01_05EYEL_HU01','SK_HUMN_BASE_01_06EYER_HU01',
      'SK_HUMN_BASE_01_07EARL_HU01','SK_HUMN_BASE_01_08EARR_HU01',
      'SK_HUMN_BASE_'+(narizVar<10?'0':'')+narizVar+'_35NOSE_HU01',
      'SK_HUMN_BASE_01_36TETH_HU01','SK_HUMN_BASE_01_37TONG_HU01'];
    if(cabelo!=='careca'&&cabelo!=='capacete')
      pecas.push('SK_HUMN_BASE_'+(cabeloVar<10?'0':'')+cabeloVar+'_02HAIR_HU01');
    if(op.barba){
      var barbaVar=op.barbaVar||(1+(h%10));
      pecas.push('SK_HUMN_BASE_'+(barbaVar<10?'0':'')+barbaVar+'_09FCHR_HU01');
    }
    if(cabelo==='bone')pecas.push('SK_SCFI_CIVL_09_22AHED_HU01');
    if(cabelo==='capacete')pecas.push('SK_FANT_KNGT_17_22AHED_HU01');
    if(op.mochila)pecas.push('SK_SCFI_CIVL_09_24ABAC_HU01');
    if(op.armadura){
      pecas=pecas.concat(['SK_FANT_KNGT_17_10TORS_HU01',
        'SK_SCFI_CIVL_09_11AUPL_HU01','SK_SCFI_CIVL_09_12AUPR_HU01',
        'SK_SCFI_CIVL_09_13ALWL_HU01','SK_SCFI_CIVL_09_14ALWR_HU01',
        'SK_FANT_KNGT_17_15HNDL_HU01','SK_FANT_KNGT_17_16HNDR_HU01',
        'SK_FANT_KNGT_17_17HIPS_HU01',
        'SK_SCFI_CIVL_09_18LEGL_HU01','SK_SCFI_CIVL_09_19LEGR_HU01',
        'SK_FANT_KNGT_17_20FOTL_HU01','SK_FANT_KNGT_17_21FOTR_HU01']);
    }else{
      pecas=pecas.concat(['SK_HUMN_BASE_01_10TORS_HU01',
        'SK_SCFI_CIVL_09_11AUPL_HU01','SK_SCFI_CIVL_09_12AUPR_HU01',
        'SK_SCFI_CIVL_09_13ALWL_HU01','SK_SCFI_CIVL_09_14ALWR_HU01',
        'SK_HUMN_BASE_01_15HNDL_HU01','SK_HUMN_BASE_01_16HNDR_HU01',
        'SK_HUMN_BASE_01_17HIPS_HU01',
        'SK_SCFI_CIVL_09_18LEGL_HU01','SK_SCFI_CIVL_09_19LEGR_HU01',
        'SK_SCFI_CIVL_09_20FOTL_HU01','SK_SCFI_CIVL_09_21FOTR_HU01']);
      if(op.vestido)pecas.push('SK_SCFI_CIVL_09_17HIPS_HU01');
    }
    return pecas;
  }
  function aplicarSidekick(visual,op,wrapper){
    var mulher=op.sexo==='f'||op.mulher===true;
    var quer=pecasSidekick(op);
    var cores=op.cores||{};
    var heavy=op.heavy!=null?op.heavy:
      Math.max(0,Math.min(1,((op.largura||1)-1)*1.7));
    var skinny=op.skinny!=null?op.skinny:
      Math.max(0,Math.min(.55,(1-(op.largura||1))*1.1));
    var fem=mulher?.85:0;
    var morphsRosto=[],remover=[];
    visual.traverse(function(o){
      if(o.name&&o.name.indexOf('peca_')===0){
        o.visible=quer.indexOf(o.name.slice(5))>=0;
        /* peca que nao e deste personagem sai do clone: um corpo so,
           sem fantasma e sem pesar no celular */
        if(!o.visible)remover.push(o);
      }
      if(!o.isSkinnedMesh)return;
      o.frustumCulled=false;
      if(o.material){
        o.material=o.material.clone();
        var cat=(o.material.name||'').replace('cat_','');
        if(/17HIPS|18LEGL|19LEGR/.test(o.name))cat='pants';
        if(op.vestido&&/SCFI_CIVL_09_17HIPS/.test(o.name))cat='vestido';
        var cor=cat==='vestido'?op.vestido:
          cat==='armor'?(cores.details||'#9aa3ad'):
          cat==='eyes'?'#ffffff':cat==='teeth'?'#ffffff':
          cat==='tongue'?'#c95a6b':cores[cat];
        /* olhos/dentes/lingua mantem a textura original do pacote
           (iris do olho vem dela); o resto ganha a cor do personagem */
        if(cat!=='eyes'&&cat!=='teeth'&&cat!=='tongue')o.material.map=null;
        else cor='#ffffff';
        if(cor&&o.material.color)o.material.color.set(cor);
        o.material.roughness=.82;o.material.metalness=0;
      }
      if(o.morphTargetDictionary&&o.morphTargetInfluences){
        var d=o.morphTargetDictionary,inf=o.morphTargetInfluences;
        if(d.defaultHeavy!==undefined)inf[d.defaultHeavy]=heavy;
        if(d.defaultSkinny!==undefined)inf[d.defaultSkinny]=skinny;
        if(d.masculineFeminine!==undefined)inf[d.masculineFeminine]=fem;
        if(d.jawOpen!==undefined||d.eyeBlinkUpperLeft!==undefined)
          morphsRosto.push(o);
      }
    });
    remover.forEach(function(o){if(o.parent)o.parent.remove(o);});
    /* oculos de codigo preso no osso da cabeca (pacote nao traz oculos) */
    if(op.oculos){
      var cabeca=null;
      visual.traverse(function(o){if(o.isBone&&o.name==='head')cabeca=o;});
      if(cabeca){
        var matO=new THREE.MeshStandardMaterial({color:0x16181c,roughness:.35});
        [-1,1].forEach(function(lado){
          var aro=new THREE.Mesh(new THREE.TorusGeometry(.038,.007,8,22),matO);
          aro.position.set(lado*.042,.085,.105);aro.castShadow=false;
          cabeca.add(aro);
        });
        var ponte=new THREE.Mesh(new THREE.BoxGeometry(.045,.008,.008),matO);
        ponte.position.set(0,.09,.108);ponte.castShadow=false;cabeca.add(ponte);
      }
    }
    /* ossos para gestos sincronizados com a fala (v7.8): cabeça, tronco
       e braços ganham um delta por cima da animação do clipe */
    var ossosGesto={};
    visual.traverse(function(o){
      if(o.isBone&&/^(head|neck_01|spine_02|upperarm_[lr]|lowerarm_[lr]|hand_[lr]|thigh_[lr]|calf_[lr]|foot_[lr]|pelvis)$/.test(o.name))
        ossosGesto[o.name]={osso:o,repouso:o.quaternion.clone()};
    });
    wrapper.userData.rosto3d={morphs:morphsRosto,sexo:mulher?'f':'m'};
    wrapper.userData.ossosGesto=ossosGesto;
    wrapper.userData.sexoModelo=mulher?'f':'m';
    wrapper.userData.pecasSidekick=quer;
  }
  function estadoExpressao(p,dt){
    var api=window.CL_EXPRESSOES;
    if(!api)return {perfil:{brow:.08,smile:.3,jawBase:0,jawAmp:.8,
      mouthClose:0,eyeWide:0,eyeSquint:0,headPitch:0,headTilt:0,
      spinePitch:0,tremor:0,gesto:.5},emocao:'neutro',
      falando:!!(p.talkUntil&&performance.now()<p.talkUntil),
      gesto:0,pulso:0,tempo:0};
    /* reações ambiente da cena do meteoro e da luta */
    if(p.panico){
      p.gestoAmbiente=true;
      api.definir(p,p.mulher?'pavor':'medo',1.4);
    }else if(p.grupo==='ferido'&&!p.aliviado){
      p.gestoAmbiente=true;api.definir(p,'dor',1.4);
    }else if(p.grupo==='aliado'&&p.atirando){
      p.gestoAmbiente=true;api.definir(p,'determinacao',1.2);
    }else if(p.grupo==='socorro'&&p.g.visible){
      api.definir(p,'preocupacao',1.2);
    }else if(p.grupo==='curioso'&&p.g.visible&&
             typeof meteoroCena!=='undefined'&&meteoroCena){
      p.gestoAmbiente=true;
      api.definir(p,p.mulher?'medo':'surpresa',1.2);
    }else if(!(p.emocaoRestante>0)){
      p.gestoAmbiente=false;
    }
    return api.atualizar(p,dt,performance.now());
  }
  function atualizarRosto(p,t,exp){
    var u=p.g.userData,r=u.rosto3d;
    if(!r||!r.morphs)return;
    var perfil=exp.perfil,falando=exp.falando;
    var abertura=perfil.jawBase*(falando?1:.72);
    if(falando){
      var te=exp.tempo;
      var osc=Math.max(0,Math.sin(te*13.5)+Math.sin(te*7.1+1.3)*.55);
      if(Math.sin(te*2.2)<-.82)osc*=.15; /* pausa curta entre frases */
      abertura+=Math.min(1,osc)*perfil.jawAmp;
      abertura+=exp.pulso*.12; /* ênfase na palavra forte */
    }
    if(perfil.tremor>0)
      abertura+=Math.sin(t*31+(p.seedOff||0)*7)*.045*perfil.tremor;
    abertura=Math.max(0,Math.min(1.15,abertura))*
      (1-perfil.mouthClose*.45);
    var ciclo=(t+(p.seedOff||0)*.37)%3.7;
    var piscada=ciclo<.13?Math.sin(ciclo/.13*Math.PI):0;
    /* pavor/surpresa arregala (piscar some e a pálpebra abre além do
       normal); alegria/raiva/dor aperta o olho */
    var olhoCima=piscada*(1-perfil.eyeWide*.92)-perfil.eyeWide*.34+
      perfil.eyeSquint*.30;
    var olhoBaixo=piscada*.6*(1-perfil.eyeWide*.85)-perfil.eyeWide*.20+
      perfil.eyeSquint*.55;
    var sobrancelha=perfil.brow+
      (perfil.tremor>0?Math.sin(t*27+(p.seedOff||0)*5)*.035*perfil.tremor:0);
    r.morphs.forEach(function(o){
      var d=o.morphTargetDictionary,inf=o.morphTargetInfluences;
      if(d.jawOpen!==undefined)inf[d.jawOpen]=abertura;
      if(d.mouthClose!==undefined)inf[d.mouthClose]=perfil.mouthClose;
      if(d.eyeBlinkUpperLeft!==undefined)inf[d.eyeBlinkUpperLeft]=olhoCima;
      if(d.eyeBlinkUpperRight!==undefined)inf[d.eyeBlinkUpperRight]=olhoCima;
      if(d.eyeBlinkLowerLeft!==undefined)inf[d.eyeBlinkLowerLeft]=olhoBaixo;
      if(d.eyeBlinkLowerRight!==undefined)inf[d.eyeBlinkLowerRight]=olhoBaixo;
      if(d.browRaiseLeft!==undefined)inf[d.browRaiseLeft]=sobrancelha;
      if(d.browRaiseRight!==undefined)inf[d.browRaiseRight]=sobrancelha;
      if(d.mouthSmileLeft!==undefined)inf[d.mouthSmileLeft]=perfil.smile;
      if(d.mouthSmileRight!==undefined)inf[d.mouthSmileRight]=perfil.smile;
    });
  }
  var _eulerGesto=new THREE.Euler(),_quatGesto=new THREE.Quaternion();
  function deltaOsso(entrada,x,y,z,absoluto){
    if(!entrada)return;
    _eulerGesto.set(x||0,y||0,z||0);
    _quatGesto.setFromEuler(_eulerGesto);
    if(absoluto)entrada.osso.quaternion.copy(entrada.repouso).multiply(_quatGesto);
    else entrada.osso.quaternion.multiply(_quatGesto);
  }
  /* Gestos de braço/mão por emoção, por cima do clipe de animação e no
     ritmo da fala: entra com a voz, reforça nas palavras fortes e sai
     quando a fala acaba (envelope vem de CL_EXPRESSOES.atualizar). */
  /* Gira um osso nos eixos DO PERSONAGEM (x=inclinar pra frente,
     z=abrir de lado), nao nos eixos locais do osso: assim a pose-alvo
     sai igual independente da animacao que esta tocando embaixo. */
  var _qWrap=new THREE.Quaternion(),_qPai=new THREE.Quaternion(),
      _qDelta=new THREE.Quaternion(),_qTmp=new THREE.Quaternion(),
      _qInv=new THREE.Quaternion();
  function deltaPersonagem(p,registro,x,y,z,usarRepouso){
    if(!registro||!registro.osso)return;
    var osso=registro.osso;
    p.g.getWorldQuaternion(_qWrap);
    if(osso.parent)osso.parent.getWorldQuaternion(_qPai);
    else _qPai.identity();
    _qDelta.setFromEuler(new THREE.Euler(x,y,z));
    /* delta no mundo -> delta local do osso */
    _qInv.copy(_qWrap).invert();
    _qTmp.copy(_qWrap).multiply(_qDelta).multiply(_qInv);
    _qDelta.copy(_qPai).invert().multiply(_qTmp).multiply(_qPai);
    _qDelta.normalize();
    if(usarRepouso&&registro.repouso)
      osso.quaternion.copy(_qDelta).multiply(registro.repouso);
    else osso.quaternion.premultiply(_qDelta);
    osso.quaternion.normalize();
  }
  function aplicarGestos(p,t,exp){
    var u=p.g.userData,ossos=u.ossosGesto;
    if(!ossos)return;
    var perfil=exp.perfil,tempo=exp.tempo,seed=p.seedOff||0;
    var g=exp.gesto*perfil.gesto;
    var onda=Math.sin(tempo*5.4+seed),onda2=Math.cos(tempo*4.7+seed*1.3);
    var tremor=perfil.tremor>0?
      Math.sin(t*34+seed*9)*.045*perfil.tremor*Math.max(g,.35):0;
    /* cabeça e tronco mostram a emoção mesmo sem gesto de braço */
    deltaPersonagem(p,ossos.head,
      perfil.headPitch+Math.sin(tempo*3.1+seed)*.035*exp.gesto+tremor,
      Math.sin(tempo*2.3+seed)*.05*exp.gesto,
      perfil.headTilt+Math.sin(tempo*2.7+seed)*.03*exp.gesto,false);
    deltaPersonagem(p,ossos.neck_01,perfil.headPitch*.45,0,perfil.headTilt*.5,true);
    deltaPersonagem(p,ossos.spine_02,
      perfil.spinePitch+exp.pulso*.025*exp.gesto,0,
      Math.sin(tempo*2.1+seed)*.025*exp.gesto,false);
    if(g<=.003)return;
    /* poses-alvo [upperL, upperR, lowerL, lowerR] em radianos */
    var pose;
    switch(exp.emocao){
      case 'pavor':
        pose=[[-.95,1.58],[-.95,-1.58],[-1.78,0],[-1.78,0]];break;
      case 'medo':
        pose=[[-.72,1.12],[-.72,-1.12],[-1.34,0],[-1.34,0]];break;
      case 'surpresa':
        pose=[[-.62,.98],[-.62,-.98],[-1.02,0],[-1.02,0]];break;
      case 'alegria':
        pose=[[-.42,1.22],[-.42,-1.22],[-.42,0],[-.42,0]];break;
      case 'carinho':
        pose=[[-.64,.44],[-.64,-.44],[-.88,0],[-.88,0]];break;
      case 'preocupacao':
        pose=[[-.58,.22],[-.24,-.28],[-1.08,0],[-.48,0]];break;
      case 'tristeza':case 'dor':
        pose=[[.10,.07],[.10,-.07],[-.20,0],[-.20,0]];break;
      case 'raiva':
        pose=[[-.48,.30],[-1.02,-.20],[-1.02,0],[-.16,0]];break;
      case 'determinacao':
        pose=[[-.40,.34],[-.82,-.24],[-.78,0],[-.24,0]];break;
      default: /* conversa/neutro: mãos conversando, alternando */
        pose=[[-.50+onda*.24,.44],[-.50+onda2*.24,-.44],
              [-.82+onda2*.26,0],[-.82+onda*.26,0]];
    }
    /* variação por personagem e ênfase: ninguém gesticula igualzinho */
    var variacao=.86+((Math.sin(seed*12.9898)*43758.5453)%1+1)%1*.28;
    var forca=g*variacao*(1.02+exp.pulso*.34);
    var nomes=['upperarm_l','upperarm_r','lowerarm_l','lowerarm_r'];
    for(var i=0;i<4;i++){
      var lado=i%2===0?-1:1;
      var balanco=(exp.emocao==='conversa'||exp.emocao==='neutro')?0:
        Math.sin(tempo*5.4+seed+i*1.7)*.10;
      var escala=forca;
      /* quem está atirando ou segurando a arma mantém a mão da arma firme */
      if((p.atirando||p.equipped)&&i===1)escala*=.30;
      if((p.atirando||p.equipped)&&i===3)escala*=.30;
      /* eixos reais do esqueleto SIDEKICK (medidos no modelo):
         upperarm/lowerarm giram pra frente no Z local e levantam
         de lado no Y local; X e so torcao do braco */
      deltaOsso(ossos[nomes[i]],0,
        -(pose[i][1]+tremor)*escala,
        -(pose[i][0]+balanco+tremor*lado)*escala,false);
    }
    deltaPersonagem(p,ossos.hand_l,Math.sin(tempo*6.1+seed)*.16*forca,0,0,true);
    deltaPersonagem(p,ossos.hand_r,Math.cos(tempo*5.7+seed)*.16*forca,0,0,true);
  }
  /* pose das pessoas novas: animação do modelo quando tem; senão balanço
     do corpo inteiro (visual reserva sem esqueleto) */
  function animarPessoa(p,t,dt){
    var u=p.g.userData;
    if(!u.modelo3d||!u.visual3d)return false;
    var exp=estadoExpressao(p,dt);
    var falando=exp.falando;
    atualizarRosto(p,t,exp);
    if(u.mixer){
      /* velocidade REAL no chao (m/s), nao o fator guardado: o ritmo
         das pernas casa com o deslocamento e ninguem desliza */
      var px=p.g.position.x,pz=p.g.position.z;
      var velInst=0;
      if(u.ultimaPos&&dt>0){
        var ddx=px-u.ultimaPos[0],ddz=pz-u.ultimaPos[1];
        var distMov=Math.hypot(ddx,ddz);
        if(distMov<1.2)velInst=Math.min(7.5,distMov/Math.max(dt,.001));
        else u.velSuave=0;
      }
      u.ultimaPos=[px,pz];
      /* suaviza a velocidade: sem tranco de perna a cada variacao */
      /* v8.4: responde rápido ao começar/parar; suavização lenta fazia
         a perna continuar no ritmo antigo e o pé deslizar no chão. */
      u.velSuave=(u.velSuave||0)+(velInst-(u.velSuave||0))*
        Math.min(1,dt*(velInst>(u.velSuave||0)?14:18));
      var velReal=u.velSuave;
      p.velocidadeReal=velReal;
      var andando=!!p.mv&&velReal>.18&&!p.sentadoVeiculo;
      if(andando){
        p.ph=(p.ph||0)+velReal*dt;
        p.correndoAnim=velReal>(p.correndoAnim?3.1:3.5);
        var correndo=p.correndoAnim;
        /* v8.2: andar ~2,8 m/s e correr ~5,5 m/s (sensacao GTA, como
           o Kma aprovou), ritmo recasado com a velocidade real e passo
           mais amplo (delta de coxa/braco abaixo) para nao deslizar */
        tocarAnimacao(p.g,correndo?'run':'walk',false,
          Math.max(.45,Math.min(2.15,
            velReal/((correndo?2.9:1.68)*((u.totalH||1.8)/1.8)))));
      }else if(p.sentado)tocarAnimacao(p.g,'sit',false,.4);
      else if(p.sentadoVeiculo&&p.tipoVeiculoAssento!=='moto')
        tocarAnimacao(p.g,'sit',false,.22); /* banco do carro de verdade */
      else if(p.sentadoVeiculo)tocarAnimacao(p.g,'idle',false,1);
      else if(falando)tocarAnimacao(p.g,'talk',false,.82);
      else if(p.atirando)tocarAnimacao(p.g,'shoot',false,1.35);
      else tocarAnimacao(p.g,'idle',false,1);
      u.mixer.update(dt);
      if(p.sentadoVeiculo){
        var ossos=u.ossosGesto;
        if(ossos){
          if(p.tipoVeiculoAssento==='moto'){
            /* montado na moto: pernas abertas abraçando o tanque */
            deltaPersonagem(p,ossos.thigh_l,-1.18,0,.34,true);
            deltaPersonagem(p,ossos.thigh_r,-1.18,0,-.34,true);
            deltaPersonagem(p,ossos.calf_l,1.02,0,.10,true);
            deltaPersonagem(p,ossos.calf_r,1.02,0,-.10,true);
            deltaPersonagem(p,ossos.upperarm_l,-.92,0,.38,true);
            deltaPersonagem(p,ossos.upperarm_r,-.92,0,-.38,true);
            deltaPersonagem(p,ossos.lowerarm_l,-.30,0,.05,true);
            deltaPersonagem(p,ossos.lowerarm_r,-.30,0,-.05,true);
          }else{
            /* clipe sit já dobra quadril/joelho; só braços no volante */
            deltaPersonagem(p,ossos.upperarm_l,-.72,0,.34,true);
            deltaPersonagem(p,ossos.upperarm_r,-.72,0,-.34,true);
            deltaPersonagem(p,ossos.lowerarm_l,-.42,0,.10,true);
            deltaPersonagem(p,ossos.lowerarm_r,-.42,0,-.10,true);
          }
        }
      }else if(!andando||falando||p.panico)aplicarGestos(p,t,exp);
      /* v8.2: tronco ereto (tira o corcunda do retarget) e passo/braco
         mais amplos andando e correndo, em oposicao e na fase do clipe */
      if(!p.sentado&&!p.sentadoVeiculo&&u.ossosGesto){
        var ossosP=u.ossosGesto;
        deltaPersonagem(p,ossosP.spine_02,andando?-.26:-.14,0,0,false);
        deltaPersonagem(p,ossosP.neck_01,andando?-.12:-.06,0,0,false);
        deltaPersonagem(p,ossosP.head,andando?-.08:-.04,0,0,false);
        if(andando&&u.acaoAtual&&u.acaoAtual.getClip){
          var fase=u.acaoAtual.time/u.acaoAtual.getClip().duration*
            Math.PI*2;
          /* v8.4: sem delta extra de coxa. Ele podia entrar fora de fase
             com o clipe retargetado, cruzando as pernas e deslizando o
             pé. O passo amplo vem do clipe + ritmo casado; braço balança
             em oposição, menor, só para dar vida. */
          var amp=correndo?.13:.10,bal=Math.sin(fase)*amp;
          deltaPersonagem(p,ossosP.upperarm_l,-bal,0,0,false);
          deltaPersonagem(p,ossosP.upperarm_r,bal,0,0,false);
        }
      }
      /* andando: bracos do clipe em oposicao as pernas, sem gesto por cima */
      p.g.position.y=(p.baseY||0);
      u.visual3d.rotation.z=0;u.visual3d.rotation.x=0;
    }else{
      var v=u.visual3d;
      if(p.mv){
        p.ph+=dt*7.5*(p.speedFactor||1);
        v.position.y=u.visualBaseY+Math.abs(Math.sin(p.ph))*.055;
        v.rotation.z=Math.sin(p.ph)*.045;
        v.rotation.x=.045+exp.perfil.spinePitch;
      }else if(falando||exp.gesto>.02){
        var gt=exp.tempo;
        v.position.y=u.visualBaseY+Math.abs(Math.sin(gt*5.2))*.025*exp.gesto;
        v.rotation.z=(Math.sin(gt*3.1+(p.seedOff||0))*.035+
          exp.perfil.headTilt*.35)*Math.max(exp.gesto,.25);
        v.rotation.x=Math.sin(gt*4.3)*.025+exp.perfil.spinePitch;
      }else{
        v.position.y=u.visualBaseY+Math.sin(t*1.7+(p.seedOff||0))*.012;
        v.rotation.z=Math.sin(t*1.3+(p.seedOff||0))*.012;
        v.rotation.x=exp.perfil.spinePitch;
      }
      p.g.position.y=(p.baseY||0);
    }
    return true;
  }

  /* ---------- aplicação nas instâncias ---------- */
  function normalizarNaveAlien(visual,tipo,tpl){
    var tam=tpl.tam,centro=tpl.centro,caixa=tpl.caixa;
    if(tipo==='nave'){
      var largura=Math.max(tam.x,tam.z)||1;
      var s=7.6/largura;
      visual.scale.setScalar(s);
      visual.position.set(-centro.x*s,-centro.y*s,-centro.z*s);
    }else{
      var s2=2.25/(tam.y||1);
      visual.scale.setScalar(s2);
      visual.position.set(-centro.x*s2,-caixa.min.y*s2,-centro.z*s2);
    }
  }
  var texPontoRedondo=null;
  function texturaPonto(){
    if(texPontoRedondo)return texPontoRedondo;
    var c=document.createElement('canvas');c.width=c.height=64;
    var x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'rgba(255,255,255,1)');
    g.addColorStop(.4,'rgba(255,255,255,.85)');
    g.addColorStop(1,'rgba(255,255,255,0)');
    x.fillStyle=g;x.fillRect(0,0,64,64);
    texPontoRedondo=new THREE.CanvasTexture(c);
    return texPontoRedondo;
  }
  function aplicar(tipo,inst){
    var modelo=modelos[tipo];
    if(!modelo||inst.aplicado)return;
    /* um corpo so: se ja havia visual aplicado, remove antes de por outro */
    if(inst.wrapper.userData.visual3d&&
       inst.wrapper.userData.visual3d.parent===inst.wrapper)
      inst.wrapper.remove(inst.wrapper.userData.visual3d);
    var op=inst.opcoes||{};
    var tpl=template(tipo,op.variante);
    if(!tpl)return;
    inst.aplicado=true;
    var visual=clonarTemplate(tpl,tipo);
    var escalaWrapper=inst.wrapper.scale.y||1;
    if(tipo==='nave'||tipo==='alienigena'){
      visual.traverse(function(o){
        o.castShadow=false;o.receiveShadow=false;
        if(o.isSkinnedMesh)o.frustumCulled=false;
        /* v8.3: o cilindro de luz debaixo do UFO do Kma
           (Ufo_Ufo_Engine_2.001) so aparece na invasao da Cidade
           Nova; na Lua/pilotada fica desligado, sem tocar no GLB. */
        if(tipo==='nave'&&op.semLuzDebaixo&&
           /^Ufo_Ufo_Engine_2[._]?001$/.test(o.name||''))o.visible=false;
        if(o.material&&tipo==='alienigena'&&inst.tom){
          o.material=o.material.clone();
          if(o.material.color)o.material.color.multiply(inst.tom);
        }
      });
      normalizarNaveAlien(visual,tipo,tpl);
    }else if(TIPOS_UNIVERSO[tipo]){
      /* universo (v8.2): modelo como veio, só escala/posição no mundo.
         tamanho = maior dimensão alvo; altura = altura alvo (foguete);
         base = apoia no chão do wrapper. Nuvem de pontos ganha ponto
         redondo e brilhante, sem quadradinho preto. */
      var maior=Math.max(tpl.tam.x,tpl.tam.y,tpl.tam.z)||1;
      var su=op.altura?op.altura/maior:(op.tamanho||100)/maior;
      visual.scale.setScalar(su);
      if(op.emPe){
        /* foguete vem posado na diagonal na cena original: gira o eixo
           do corpo (bico = -Z local do no Rocket) para ficar em pe */
        var noCorpo=visual.getObjectByName(op.emPe);
        if(noCorpo){
          visual.updateMatrixWorld(true);
          var qMundo=new THREE.Quaternion();
          noCorpo.getWorldQuaternion(qMundo);
          var eixo=new THREE.Vector3(0,0,-1).applyQuaternion(qMundo)
            .normalize();
          var qAlinha=new THREE.Quaternion().setFromUnitVectors(
            eixo,new THREE.Vector3(0,1,0));
          visual.quaternion.premultiply(qAlinha);
          var centroRot=tpl.centro.clone().multiplyScalar(su)
            .applyQuaternion(qAlinha);
          visual.position.set(-centroRot.x,
            op.base?maior*su/2-centroRot.y:-centroRot.y,-centroRot.z);
        }
      }else visual.position.set(-tpl.centro.x*su,
        op.base?-tpl.caixa.min.y*su:-tpl.centro.y*su,
        -tpl.centro.z*su);
      if(op.rotY)visual.rotation.y=op.rotY;
      if(op.rotX)visual.rotation.x=op.rotX;
      visual.traverse(function(o){
        o.castShadow=false;o.receiveShadow=false;
        o.frustumCulled=false;
        if(op.ocultar&&o.name&&o.name.indexOf(op.ocultar)>=0)o.visible=false;
        if(o.isMesh&&o.material&&o.material.emissive&&
           o.material.emissive.getHex()!==0)
          o.material.emissiveIntensity=
            Math.max(o.material.emissiveIntensity||1,1.55);
        if(o.isPoints&&o.material){
          o.material=o.material.clone();
          o.material.size=op.ponto||2;
          o.material.sizeAttenuation=false;
          o.material.map=texturaPonto();
          o.material.transparent=true;
          o.material.depthWrite=false;
          o.material.blending=op.pontoNormal?THREE.NormalBlending:
            THREE.AdditiveBlending;
          if(op.pontoOpacidade)o.material.opacity=op.pontoOpacidade;
          if(o.geometry&&o.geometry.attributes&&
             o.geometry.attributes.color)o.material.vertexColors=true;
        }
      });
      inst.wrapper.userData.tamanhoModelo=
        [tpl.tam.x*su,tpl.tam.y*su,tpl.tam.z*su];
    }else if(tipo==='cidade'){
      /* prédio cabe no lote sem invadir rua/calçada/cratera */
      var largura=op.largura||19,prof=op.profundidade||19;
      var rot=Math.abs(Math.sin(op.rotY||0))>.5;
      var s=Math.min(largura/(rot?tpl.tam.z:tpl.tam.x),
                     prof/(rot?tpl.tam.x:tpl.tam.z));
      visual.scale.setScalar(s);
      visual.position.set(-tpl.centro.x*s,-tpl.caixa.min.y*s,-tpl.centro.z*s);
      inst.wrapper.userData.alturaModelo=tpl.tam.y*s;
      inst.wrapper.userData.pegada=[tpl.tam.x*s,tpl.tam.z*s];
      visual.traverse(function(o){
        o.castShadow=false;o.receiveShadow=false;
        if(op.tom&&o.material){
          o.material=o.material.clone();
          if(o.material.color)o.material.color.multiply(op.tom);
        }
      });
    }else{
      /* pessoas: altura alvo em metros do mundo, largura diferencia
         Mário barrigudinho / André gordinho / Kalber magrinho */
      var alturaAlvo=(op.altura||1.8)/escalaWrapper;
      var sy=alturaAlvo/(tpl.tam.y||1);
      var sx=sy*(op.largura||1);
      visual.scale.set(sx,sy,sx);
      visual.position.set(-tpl.centro.x*sx,-tpl.caixa.min.y*sy,
        -tpl.centro.z*sx);
      visual.rotation.y=op.rotY||0;
      if(tipo==='irmao'){
        aplicarSidekick(visual,op,inst.wrapper);
      }else{
        visual.traverse(function(o){
          o.castShadow=false;o.receiveShadow=false;
          if(o.isSkinnedMesh)o.frustumCulled=false;
          if(o.material&&op.tom){
            o.material=o.material.clone();
            if(o.material.color)o.material.color.multiply(op.tom);
          }
        });
      }
      inst.wrapper.userData.visual3d=visual;
      inst.wrapper.userData.visualBaseY=visual.position.y;
      inst.wrapper.userData.totalH=op.altura||1.8;
      inst.wrapper.userData.headY=(op.altura||1.8)*.9;
    }
    if(inst.fallback){
      if(inst.fallback.parent)inst.fallback.parent.remove(inst.fallback);
      inst.fallback.visible=false;
    }
    inst.wrapper.add(visual);
    inst.wrapper.userData.modelo3d=true;
    inst.wrapper.userData.tipoModelo3d=tipo;
    if(modelo.clipes&&modelo.clipes.length&&tipo!=='cidade'){
      inst.wrapper.userData.mixer=new THREE.AnimationMixer(visual);
      inst.wrapper.userData.clipes=modelo.clipes;
      inst.wrapper.userData.animAtual=null;
      tocarAnimacao(inst.wrapper,
        (tipo==='nave'||tipo==='trappist'||tipo==='foguete')?modelo.clipes[0].name:'idle',false,1);
    }
    if(inst.aoAplicar)inst.aoAplicar(visual);
  }
  function registrar(tipo,wrapper,fallback,opcoes){
    opcoes=opcoes||{};
    var inst={wrapper:wrapper,fallback:fallback,tom:opcoes.tom||null,
      aoAplicar:opcoes.aoAplicar||null,opcoes:opcoes,aplicado:false};
    if(!instancias[tipo])instancias[tipo]=[];
    instancias[tipo].push(inst);
    if(modelos[tipo])aplicar(tipo,inst);
    return inst;
  }
  /* v8.2: um modelo lendo de cada vez. Com o universo o
     total passou de 180 MB e ler tudo junto estourava a memoria do
     WebView (o TRAPPIST-1, o maior, falhava com "Failed to fetch").
     Em fila, todos carregam na qualidade original, sem travar. */
  var filaCarga=[],carregandoAgora=0,tentativas={};
  function carregar(tipo){filaCarga.push(tipo);bombearFila();}
  function bombearFila(){
    while(carregandoAgora<1&&filaCarga.length){
      carregandoAgora++;
      carregarAgora(filaCarga.shift());
    }
  }
  function fimCarga(tipo){
    carregandoAgora--;terminou(tipo);bombearFila();
  }
  function carregarAgora(tipo){
    if(!THREE.GLTFLoader){
      registrarErroModelo(tipo,new Error('GLTFLoader indisponível'));
      fimCarga(tipo);return;
    }
    try{
      new THREE.GLTFLoader().load(CAMINHOS[tipo],function(gltf){
        var temEsqueleto=false;
        gltf.scene.traverse(function(o){if(o.isSkinnedMesh)temEsqueleto=true;});
        modelos[tipo]={cena:gltf.scene,clipes:gltf.animations||[],
          temEsqueleto:temEsqueleto};
        instancias[tipo].forEach(function(inst){aplicar(tipo,inst);});
        fimCarga(tipo);
      },function(ev){
        if(ev&&ev.total>0)
          progressoModelo[tipo]=Math.min(.99,ev.loaded/ev.total);
      },function(erro){
        /* arquivo grande pode falhar uma vez por pressao de memoria:
           tenta de novo no fim da fila antes de desistir */
        tentativas[tipo]=(tentativas[tipo]||0)+1;
        if(tentativas[tipo]<3){
          carregandoAgora--;
          setTimeout(function(){filaCarga.push(tipo);bombearFila();},
            1200*tentativas[tipo]);
          bombearFila();
        }else{
          registrarErroModelo(tipo,erro);
          fimCarga(tipo);
        }
      });
    }catch(e){registrarErroModelo(tipo,e);fimCarga(tipo);}
  }
  /* Aquecimento: sobe TODAS as texturas para a GPU, compila shaders e
     renderiza um quadro de cada modelo ainda na tela de carregando. */
  function aquecer(renderer){
    if(!renderer)return;
    TIPOS.forEach(function(tipo){
      var modelo=modelos[tipo];
      if(!modelo)return;
      modelo.cena.traverse(function(o){
        var mats=Array.isArray(o.material)?o.material:
          (o.material?[o.material]:[]);
        mats.forEach(function(m){
          ['map','normalMap','roughnessMap','metalnessMap','emissiveMap',
           'aoMap','alphaMap'].forEach(function(k){
            if(m[k]&&renderer.initTexture){
              try{renderer.initTexture(m[k]);}catch(e){}
            }
          });
        });
      });
      var cena=new THREE.Scene();
      cena.add(new THREE.HemisphereLight(0xffffff,0x334455,1.1));
      var sol=new THREE.DirectionalLight(0xffffff,.9);
      sol.position.set(4,8,6);cena.add(sol);
      var visual=null,camQ=new THREE.PerspectiveCamera(50,16/9,.1,500);
      if(tipo==='cidade'){
        var tpl=template('cidade','LM_Paramount1');
        if(tpl){visual=clonarTemplate(tpl,tipo);
          var s=19/Math.max(tpl.tam.x,tpl.tam.z);
          visual.scale.setScalar(s);
          visual.position.set(-tpl.centro.x*s,-tpl.caixa.min.y*s,
            -tpl.centro.z*s);}
        camQ.position.set(18,14,24);camQ.lookAt(0,6,0);
      }else{
        var tpl3=template(tipo,null);
        if(tpl3){visual=clonarTemplate(tpl3,tipo);
          if(tipo==='nave'||tipo==='alienigena')
            normalizarNaveAlien(visual,tipo,tpl3);
          else if(TIPOS_UNIVERSO[tipo]){
            var s4=9/Math.max(tpl3.tam.x,tpl3.tam.y,tpl3.tam.z);
            visual.scale.setScalar(s4);
            visual.position.set(-tpl3.centro.x*s4,-tpl3.centro.y*s4,
              -tpl3.centro.z*s4);
            visual.traverse(function(o){
              o.frustumCulled=false;
              if(o.isPoints&&o.material){
                o.material=o.material.clone();
                o.material.size=2;o.material.sizeAttenuation=false;
                o.material.map=texturaPonto();
                o.material.transparent=true;o.material.depthWrite=false;
                if(o.geometry&&o.geometry.attributes&&
                   o.geometry.attributes.color)
                  o.material.vertexColors=true;
              }
            });
          }else{
            var s3=1.9/(tpl3.tam.y||1);visual.scale.setScalar(s3);
            visual.position.set(-tpl3.centro.x*s3,-tpl3.caixa.min.y*s3,
              -tpl3.centro.z*s3);
          }}
        if(tipo==='nave'){camQ.position.set(0,3.4,12);camQ.lookAt(0,0,0);}
        else if(TIPOS_UNIVERSO[tipo]){camQ.position.set(0,2.5,15);
          camQ.lookAt(0,0,0);}
        else{camQ.position.set(0,1.5,6);camQ.lookAt(0,1.1,0);}
      }
      if(!visual)return;
      if(tipo==='irmao')
        aplicarSidekick(visual,{sexo:'f',cabelo:'longo',nome:'Aquecimento',
          vestido:'#d83a6b',cores:{skin:'#e8b48c',hair:'#3a2412',
            shirt:'#d83a6b',pants:'#5b3a5e',shoes:'#7a2c4a',
            details:'#ffd3e2'}},{userData:{}});
      visual.traverse(function(o){if(o.isSkinnedMesh)o.frustumCulled=false;});
      var suporte=new THREE.Group();suporte.add(visual);cena.add(suporte);
      if(modelo.clipes&&modelo.clipes.length){
        var mixer=new THREE.AnimationMixer(visual);
        var nome=(tipo==='nave'||tipo==='trappist'||tipo==='foguete')?modelo.clipes[0].name:null;
        var clipe=null;
        modelo.clipes.forEach(function(c){
          if(nome&&c.name===nome)clipe=c;
          if(!nome&&/idle/i.test(c.name))clipe=c;
        });
        if(clipe){mixer.clipAction(clipe).play();mixer.update(.1);}
      }
      try{
        if(renderer.compile)renderer.compile(cena,camQ);
        renderer.render(cena,camQ);
      }catch(e){}
    });
  }
  ['trappist','humano','cidade','nave','irmao','galaxias',
   'alienigena','foguete','policial'].forEach(function(t){
     if(CAMINHOS[t])carregar(t);});
  return {
    pronto:function(){return pronto;},
    progresso:progresso,
    aquecer:aquecer,
    carregado:function(tipo){return !!modelos[tipo];},
    erros:function(){return errosModelo.slice();},
    registrar:registrar,
    tocarAnimacao:tocarAnimacao,
    animarPessoa:animarPessoa,
    estadoExpressao:estadoExpressao,
    caminhos:CAMINHOS
  };
})();
