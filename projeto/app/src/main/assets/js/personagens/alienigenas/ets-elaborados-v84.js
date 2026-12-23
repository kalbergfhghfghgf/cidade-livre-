/* Pastinha: personagens/alienigenas/ — registro comum da v8.4.
   Colônia da Lua, prefeito e invasão da prefeitura usam este
   registro para ação, atualização, minimapa e mira sem espalhar
   remendos pelo núcleo. Para mexer numa área, abra o arquivo dela;
   aqui ficam só as conexões compartilhadas. */
window.CL_V84=(function(){
  var api={
    personagens:[],atualizacoes:[],acoes:[],cena:false,
    prefeitura:{x:-250,z:0,frenteX:-236,frenteZ:0}
  };
  api.registrarAtualizacao=function(fn){api.atualizacoes.push(fn);};
  api.registrarAcao=function(fn){api.acoes.push(fn);};
  api.update=function(t,dt,pos){api.posJogador=pos;
    api.atualizacoes.forEach(function(fn){fn(t,dt,pos);});
  };
  api.acaoPerto=function(pos){
    for(var i=0;i<api.acoes.length;i++){
      var r=api.acoes[i](pos);
      if(r)return r;
    }
    return null;
  };
  api.executarAcao=function(){
    var pos=P[ctrl].g.position,a=api.acaoPerto(pos);
    if(a&&a.executar){a.executar();return true;}
    return false;
  };
  api.placa=function(linhas,w,h,bg,fg){
    var c=document.createElement('canvas');c.width=1024;c.height=320;
    var x=c.getContext('2d');x.fillStyle=bg||'#10233f';x.fillRect(0,0,1024,320);
    x.strokeStyle=fg||'#ffd978';x.lineWidth=12;x.strokeRect(14,14,996,292);
    x.fillStyle=fg||'#ffd978';x.textAlign='center';x.textBaseline='middle';
    linhas.forEach(function(l,i){
      x.font='900 '+(l.length>24?58:l.length>16?72:88)+'px Arial';
      x.fillText(l,512,160+(i-(linhas.length-1)/2)*86);
    });
    var tex=new THREE.CanvasTexture(c);tex.encoding=THREE.sRGBEncoding;
    return new THREE.Mesh(new THREE.BoxGeometry(w,h,.16),
      [C(0x333333),C(0x333333),C(0x333333),C(0x333333),
       new THREE.MeshStandardMaterial({map:tex,roughness:.55}),C(0x333333)]);
  };
  api.acessorio=function(g,tipo,cor){
    var mat=new THREE.MeshStandardMaterial({color:cor,roughness:.35,
      emissive:cor,emissiveIntensity:.18});
    var a=new THREE.Group();
    if(tipo==='coroa'){
      var aro=new THREE.Mesh(new THREE.TorusGeometry(.34,.07,8,20),mat);
      aro.rotation.x=Math.PI/2;aro.position.y=2.48;a.add(aro);
      for(var i=0;i<5;i++){
        var ponta=new THREE.Mesh(new THREE.ConeGeometry(.09,.34,6),mat);
        var ang=i/5*Math.PI*2;
        ponta.position.set(Math.cos(ang)*.32,2.72,Math.sin(ang)*.32);a.add(ponta);
      }
    }else if(tipo==='flor'){
      for(var j=0;j<6;j++){
        var petala=SPH(.13,mat),ang2=j/6*Math.PI*2;
        petala.position.set(.38+Math.cos(ang2)*.16,2.52+Math.sin(ang2)*.16,.28);
        petala.scale.z=.45;a.add(petala);
      }
      var centro=SPH(.11,C(0xffc21c,.4));centro.position.set(.38,2.52,.34);a.add(centro);
    }else if(tipo==='capacete'||tipo==='chapeu'){
      var copa=SPH(.48,mat);copa.scale.set(1,.55,1);copa.position.y=2.48;a.add(copa);
      var aba=CYL(.58,.58,.06,mat,20);aba.position.y=2.38;a.add(aba);
    }else if(tipo==='oculos'){
      [-1,1].forEach(function(sd){
        var lente=new THREE.Mesh(new THREE.TorusGeometry(.17,.035,8,18),mat);
        lente.position.set(sd*.24,2.28,.58);a.add(lente);
      });
      var ponte=BX(.2,.05,.05,mat);ponte.position.set(0,2.3,.58);a.add(ponte);
    }else if(tipo==='coleta'||tipo==='medalha'){
      var disco=CYL(.22,.22,.07,mat,18);disco.rotation.x=Math.PI/2;
      disco.position.set(0,1.42,.43);a.add(disco);
      var faixa=BX(.12,.55,.04,mat);faixa.position.set(0,1.72,.4);a.add(faixa);
    }else{ /* antena de trabalho / ferramenta luminosa */
      var haste=CYL(.035,.035,.8,mat,8);haste.position.set(.48,2.15,.2);
      haste.rotation.z=-.35;a.add(haste);
      var ponta2=SPH(.12,mat);ponta2.position.set(.62,2.52,.2);a.add(ponta2);
    }
    g.add(a);return a;
  };
  api.criarET=function(def){
    var g=window.CL_ALIENIGENAS.criarAlienigena(def.variante||0);
    g.position.set(def.x,0,def.z);g.rotation.y=def.ry||0;S.add(g);
    if(g.userData.vida)g.userData.vida.visible=false;
    if(g.userData.vidaFundo)g.userData.vidaFundo.visible=false;
    api.acessorio(g,def.acessorio||'ferramenta',def.cor||0xffc21c);
    var e={g:g,name:def.name,funcao:def.funcao||'',d:{},ph:Math.random()*6,
      seedOff:Math.random()*6,talkUntil:0,mv:false,baseY:0,alien:true,
      home:[def.x,def.z],hp:def.hp||100};
    e.an={boca:g.userData.boca,olhos:g.userData.olhos,bracos:g.userData.bracos,
      pernas:g.userData.pernas,hx:def.x,hz:def.z,oi:false};
    api.personagens.push(e);
    return e;
  };
  api.desenharMinimapa=function(ctx,mapXY){
    var p=mapXY(api.prefeitura.x,api.prefeitura.z);
    ctx.fillStyle='#ffd978';ctx.fillRect(p[0]-5,p[1]-4,10,8);
    ctx.fillStyle='#10233f';ctx.font='900 7px Arial';ctx.textAlign='center';
    ctx.fillText('P',p[0],p[1]+2.5);
  };
  return api;
})();
