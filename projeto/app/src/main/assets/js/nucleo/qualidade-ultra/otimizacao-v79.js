/* Pastinha: nucleo/ — otimizacao v7.9 (Ultra liso sem baixar a imagem).
   Mescla a geometria estatica da cidade por material e por quarteirao,
   para a placa de video desenhar centenas de pecas em poucas chamadas.
   Nada muda de aparencia: mesmas posicoes, materiais e texturas. */
(function(){
  var dinamicos=[];
  function marcarDinamico(obj){if(obj)dinamicos.push(obj);}
  if(typeof boats!=='undefined')boats.forEach(marcarDinamico);
  if(typeof windmillBlades!=='undefined')marcarDinamico(windmillBlades);
  if(typeof targets!=='undefined')targets.forEach(function(t){marcarDinamico(t.g);});
  if(typeof propertySigns!=='undefined')
    Object.keys(propertySigns).forEach(function(k){marcarDinamico(propertySigns[k]);});
  if(typeof raceCheckpoints!=='undefined')
    raceCheckpoints.forEach(function(c){marcarDinamico(c.ring);});
  if(typeof rocket!=='undefined')marcarDinamico(rocket);
  if(typeof moonRocket!=='undefined')marcarDinamico(moonRocket);
  if(typeof aviaoParado!=='undefined')marcarDinamico(aviaoParado.g);
  if(typeof sea!=='undefined')marcarDinamico(sea);
  if(typeof foam!=='undefined')marcarDinamico(foam);
  var pecasDinamicas=[];
  if(typeof lampBulbs!=='undefined')pecasDinamicas=pecasDinamicas.concat(lampBulbs);
  if(typeof trafficLights!=='undefined')
    trafficLights.forEach(function(l){pecasDinamicas=pecasDinamicas.concat(l);});
  function ehDinamico(o){
    if(pecasDinamicas.indexOf(o)>=0)return true;
    var n=o;
    while(n&&n!==world){if(dinamicos.indexOf(n)>=0)return true;n=n.parent;}
    return false;
  }
  function assinaturaMaterial(m){
    return [m.type,m.map?m.map.uuid:'',m.color?m.color.getHex():'',
      m.emissive?m.emissive.getHex():'',m.emissiveIntensity||0,
      m.roughness,m.metalness,m.side,m.vertexColors?1:0,
      m.transparent?1:0,m.opacity].join('|');
  }
  world.updateMatrixWorld(true);
  var grupos={},ordem=[],originais=[];
  var posTmp=new THREE.Vector3();
  world.traverse(function(o){
    if(!o.isMesh||o.isSkinnedMesh||!o.visible||ehDinamico(o))return;
    var mats=Array.isArray(o.material)?o.material:[o.material];
    if(mats.some(function(m){return !m||m.transparent;}))return;
    var geo=o.geometry;
    if(!geo||!geo.attributes||!geo.attributes.position)return;
    o.getWorldPosition(posTmp);
    var celula=Math.floor(posTmp.x/40)+','+Math.floor(posTmp.z/40);
    var partes=[];
    if(Array.isArray(o.material)&&geo.groups&&geo.groups.length){
      geo.groups.forEach(function(g){
        if(mats[g.materialIndex])partes.push({material:mats[g.materialIndex],
          inicio:g.start,quantidade:g.count});
      });
    }else partes.push({material:mats[0],inicio:0,quantidade:Infinity});
    partes.forEach(function(parte){
      var chave=celula+'|'+assinaturaMaterial(parte.material)+'|'+
        (o.castShadow?1:0)+(o.receiveShadow?1:0);
      if(!grupos[chave]){
        grupos[chave]={material:parte.material,cast:o.castShadow,
          receive:o.receiveShadow,itens:[]};
        ordem.push(chave);
      }
      grupos[chave].itens.push({mesh:o,inicio:parte.inicio,
        quantidade:parte.quantidade});
    });
    originais.push(o);
  });
  var _m=new THREE.Matrix4(),_nm=new THREE.Matrix3(),_v=new THREE.Vector3();
  var mescladas=0,pecas=0;
  ordem.forEach(function(chave){
    var grupo=grupos[chave];
    if(grupo.itens.length<2)return; /* peca unica fica como esta */
    var pos=[],nor=[],uv=[],cor=[],idx=[],base=0;
    var temUv=!!grupo.material.map,temCor=!!grupo.material.vertexColors;
    grupo.itens.forEach(function(item){
      var geo=item.mesh.geometry;
      _m.copy(item.mesh.matrixWorld);
      _nm.getNormalMatrix(_m);
      var p=geo.attributes.position,n=geo.attributes.normal,
          u=geo.attributes.uv,c=geo.attributes.color;
      for(var i=0;i<p.count;i++){
        _v.fromBufferAttribute(p,i).applyMatrix4(_m);
        pos.push(_v.x,_v.y,_v.z);
        if(n){_v.fromBufferAttribute(n,i).applyMatrix3(_nm).normalize();
          nor.push(_v.x,_v.y,_v.z);}
        else nor.push(0,1,0);
        if(temUv){if(u)uv.push(u.getX(i),u.getY(i));else uv.push(0,0);}
        if(temCor){if(c)cor.push(c.getX(i),c.getY(i),c.getZ(i));
          else cor.push(1,1,1);}
      }
      var indice=geo.index;
      var total=indice?indice.count:p.count;
      var fim=Math.min(total,item.inicio+item.quantidade);
      for(var j=item.inicio;j<fim;j++)
        idx.push(base+(indice?indice.getX(j):j));
      base+=p.count;pecas++;
      item.mesh.userData.mescladoV79=true;
    });
    var geoNova=new THREE.BufferGeometry();
    geoNova.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geoNova.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
    if(temUv)geoNova.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    if(temCor)geoNova.setAttribute('color',new THREE.Float32BufferAttribute(cor,3));
    geoNova.setIndex(idx);
    geoNova.computeBoundingSphere();
    var mesh=new THREE.Mesh(geoNova,grupo.material);
    mesh.castShadow=grupo.cast;mesh.receiveShadow=grupo.receive;
    mesh.frustumCulled=true;mesh.name='cidadeMescladaV79';
    world.add(mesh);mescladas++;
  });
  originais.forEach(function(o){
    if(o.userData.mescladoV79&&o.parent)o.parent.remove(o);
  });
  window.CL_OTIMIZACAO_V79={pecasMescladas:pecas,chamadasMescladas:mescladas};

  /* Quem esta longe demais nao e desenhado nem animado em todo quadro.
     O jogador, o veiculo pilotado e quem esta falando nunca somem. */
  var quadro=0;
  window.otimizarDistanciaV79=function(){
    if((quadro++%6)!==0)return;
    var pp=(typeof drv!=='undefined'&&drv)?drv.g.position:P[ctrl].g.position;
    function perto(obj,limite){
      return dist2(obj.position.x,obj.position.z,pp.x,pp.z)<limite;
    }
    if(typeof NPCS!=='undefined')NPCS.forEach(function(n){
      var falando=typeof currentLine!=='undefined'&&currentLine&&
        currentLine.entity===n;
      n.g.visible=!!(falando||perto(n.g,92));
    });
    if(typeof pedestres!=='undefined')pedestres.forEach(function(p){
      var falando=typeof currentLine!=='undefined'&&currentLine&&
        currentLine.entity===p;
      p.g.visible=!!(falando||p.panico||perto(p.g,92));
    });
    P.forEach(function(p,i){
      /* v8.1: controlado NUNCA some. Antes, irmao longe ficava invisivel
         e continuava invisivel depois da troca (Mario/Andre sumiam). */
      p.g.visible=i===ctrl||perto(p.g,150)||mode==='menu'||!!switchAnim;
    });
    if(typeof vehicles!=='undefined')vehicles.forEach(function(v){
      v.g.visible=(v===drv)||perto(v.g,190);
    });
    if(typeof coins!=='undefined')coins.forEach(function(c){
      if(!c.got)c.g.visible=perto(c.g,130);
    });
  };
})();
