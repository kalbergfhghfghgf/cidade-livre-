/* Pastinha: ceu-e-universo/colonia-alienigena/ — colônia da Lua (v8.4).
   Construções, loja, fábrica de naves avançadas e ETs elaborados com
   nome/função/fala/voz. História: a colônia constrói naves para tentar
   vir para a Terra (daí a invasão da prefeitura), mas quem mora aqui
   trata os irmãos bem e cumprimenta pelo nome. As naves avançadas de
   código ficam na fábrica até o Kma mandar os modelos dele — a
   pastinha modelos3d/universo/naves-avancadas/ já está pronta. */
(function(){
'use strict';
var V=window.CL_V84,MX=MOON.x,MZ=MOON.z;
function caixa(w,h,d,mat,x,y,z,ry){
  var m=BX(w,h,d,mat);m.position.set(MX+x,y,MZ+z);if(ry)m.rotation.y=ry;
  world.add(m);return m;
}
function placaLocal(linhas,x,y,z,w,h,ry){
  var p=V.placa(linhas,w||8,h||2,'#0d2b1f','#7be495');
  p.position.set(MX+x,y,MZ+z);p.rotation.y=ry||0;world.add(p);return p;
}
(function construirColonia(){
  /* caminhos ligando os domos */
  groundPlane(46,3.2,chaoLiso(CHAO.lua,.95),MX,MZ-4,.035);
  groundPlane(3.2,42,chaoLiso(CHAO.lua,.95),MX+2,MZ+2,.04);
  groundPlane(34,3,chaoLiso(CHAO.lua,.95),MX-4,MZ+15,.035);
  placaLocal(['COLÔNIA DA LUA'],0,5.2,-4,11,2.4,0);
  placaLocal(['LOJA DA LUA'],-24,4.4,22.5,8,2,0);
  placaLocal(['FÁBRICA DE NAVES'],24,4.8,19.5,10,2.2,0);
  placaLocal(['LABORATÓRIO'],16,6.2,-28.5,9,2,Math.PI);
  placaLocal(['CASAS DA COLÔNIA'],-18,5,-20.5,9,2,Math.PI);
  /* loja: balcão, prateleiras e caixas de oxigênio */
  caixa(5,.18,1.4,C(0x8a5a34,.7),-16.5,1.05,16);
  caixa(5,1,1.2,C(0x5b3a22,.8),-16.5,.5,16);
  [-18.2,-16.5,-14.8].forEach(function(x,i){
    var tanque=CYL(.32,.32,1.5,C([0x7be4ff,0xffc21c,0x7be495][i],.35),14);
    tanque.position.set(MX+x,1.85,MZ+16);world.add(tanque);
  });
  for(var i=0;i<6;i++)
    caixa(.9,.9,.9,C([0xd83a34,0x1593c9,0xf2b01e][i%3],.65),
      -19+(i%3)*1.15,.45+((i/3)|0)*.95,20.5);
  /* estufa da Luna/Mira: plantas verdes sob a poeira lunar */
  caixa(7,.5,3,C(0x5b4632,.95),8,.25,-14);
  for(var p=0;p<10;p++){
    var planta=SPH(.42,C(p%2?0x2fbf71:0x7be495,.65));
    planta.scale.y=1.35;
    planta.position.set(MX+5.2+(p%5)*1.4,1.05,MZ-14.7+((p/5)|0)*1.4);
    world.add(planta);
    var caule=CYL(.05,.07,.8,C(0x1f7a4a,.8),6);
    caule.position.set(planta.position.x,.65,planta.position.z);world.add(caule);
  }
  placaLocal(['ESTUFA'],8,2.6,-11.8,5,1.4,0);
  /* painéis solares e antena da colônia */
  [[-8,-22],[0,-24],[30,-14]].forEach(function(pos){
    caixa(.25,2.2,.25,C(0x59616b,.6),pos[0],1.1,pos[1]);
    var painel=caixa(4.6,.14,2.6,new THREE.MeshStandardMaterial({
      color:0x123a78,roughness:.25,metalness:.35,emissive:0x0a2a5c,
      emissiveIntensity:.4}),pos[0],2.5,pos[1]);
    painel.rotation.x=-.5;
  });
  var antena=CYL(.08,.14,9,C(0xd7dde3,.4),8);
  antena.position.set(MX+32,4.5,MZ-24);world.add(antena);
  var prato=SPH(2.2,C(0xf4f7fa,.35));prato.scale.set(1,1,.32);
  prato.position.set(MX+32,9.4,MZ-24);prato.rotation.x=-.7;world.add(prato);
  var luzAntena=SPH(.22,new THREE.MeshBasicMaterial({color:0xff5040}));
  luzAntena.position.set(MX+32,9.15,MZ-24);world.add(luzAntena);
  V.luzAntenaColonia=luzAntena;
  /* fábrica: pórtico, esteira, guindaste e naves avançadas em montagem */
  [-5,5].forEach(function(dx){
    caixa(.7,8,.7,C(0xf2b01e,.55),24+dx,4,12);
    caixa(.7,8,.7,C(0xf2b01e,.55),24+dx,4,20);
  });
  caixa(11.5,.8,.8,C(0xf2b01e,.55),24,8.2,12);
  caixa(11.5,.8,.8,C(0xf2b01e,.55),24,8.2,20);
  caixa(.8,.8,9,C(0xd83a34,.55),24,8.2,16);
  caixa(12,.35,3.4,C(0x39404a,.7),24,.18,16); /* esteira */
  for(var r=0;r<8;r++)caixa(.22,.12,3.1,C(0x9aa5b1,.4),19+r*1.45,.42,16);
  var gancho=CYL(.05,.05,3.4,C(0x22262c,.5),6);
  gancho.position.set(MX+24,6.4,MZ+16);world.add(gancho);
  var bloco=caixa(1.6,1,1.6,C(0x1593c9,.45),24,4.4,16);
  V.blocoFabrica=bloco;
  var nave1=window.CL_ALIENIGENAS.criarNave({semLuzDebaixo:true});
  nave1.scale.setScalar(.62);nave1.position.set(MX+20,1.65,MZ+16);
  S.add(nave1);
  var nave2=window.CL_ALIENIGENAS.criarNave({semLuzDebaixo:true});
  nave2.scale.setScalar(.82);nave2.position.set(MX+28.5,2.05,MZ+16);
  nave2.rotation.y=.7;S.add(nave2);
  /* anéis coloridos = modelos avançados em construção (sem luz debaixo) */
  [[20,1.65,.62,0x7be4ff],[28.5,2.05,.82,0xffc21c]].forEach(function(n){
    var anel=new THREE.Mesh(new THREE.TorusGeometry(3.05*n[2],.09,8,36),
      new THREE.MeshBasicMaterial({color:n[3]}));
    anel.rotation.x=Math.PI/2;anel.position.set(MX+n[0],n[1],MZ+16);
    world.add(anel);
  });
  V.navesFabrica=[nave1,nave2];
  var faísca=new THREE.PointLight(0xffb03a,1.6,16);
  faísca.position.set(MX+24,3.2,MZ+16);world.add(faísca);
  V.faiscaFabrica=faísca;
  /* caixas de peças e barris da fábrica */
  for(var b=0;b<7;b++)
    caixa(1.1,1.1,1.1,C([0x59616b,0x1593c9,0xf2b01e][b%3],.65),
      15.5+(b%4)*1.35,.55+((b/4)|0)*1.15,21.5);
})();
/* ETs que já existiam ganham função e acessório próprio */
var funcoesExistentes=[
  ['chefe da colônia','coroa',0xffc21c],
  ['botânica da colônia','flor',0xd83a6b],
  ['piloto da nave','capacete',0x1593c9]
];
aliens.forEach(function(e,i){
  e.funcao=funcoesExistentes[i][0];e.baseY=0;e.alien=true;
  V.acessorio(e.g,funcoesExistentes[i][1],funcoesExistentes[i][2]);
  if(V.personagens.indexOf(e)<0)V.personagens.push(e);
});
var novos=[
  {name:'Vex',funcao:'engenheiro-chefe da fábrica',x:MX+16,z:MZ+7,
   variante:1,acessorio:'oculos',cor:0x7be4ff},
  {name:'Nara',funcao:'vendedora da Loja da Lua',x:MX-15,z:MZ+13.5,
   variante:3,acessorio:'flor',cor:0xffc21c},
  {name:'Tork',funcao:'operário da fábrica',x:MX+20,z:MZ+21.5,
   variante:0,acessorio:'chapeu',cor:0xf2b01e},
  {name:'Zila',funcao:'encarregada da fábrica',x:MX+29,z:MZ+8,
   variante:2,acessorio:'medalha',cor:0xc79bff},
  {name:'Mira',funcao:'cientista da colônia',x:MX+8,z:MZ-19,
   variante:1,acessorio:'oculos',cor:0x7be495}
];
var ets={};
novos.forEach(function(def){
  var e=V.criarET(def);ets[def.name]=e;aliens.push(e);
});
aliens.forEach(function(e){ets[e.name]=e;});
V.etsColonia=ets;
function nomeIrmao(){return CHARS[ctrl].n;}
function cumprimento(quem){
  return [[quem,'E aí, '+nomeIrmao()+'! Que alegria te ver na nossa colônia da Lua!','alegria']];
}
var FALAS={
  Zorg:function(){return cumprimento('Zorg').concat([
    ['Zorg','Eu sou Zorg, chefe da colônia. Aqui a gente trabalha, planta e constrói naves novas.','conversa'],
    ['Zorg','Nosso povo quer morar na Terra, mas eu prefiro amizade. Nem todo alienígena quer guerra.','preocupacao']]);},
  Luna:function(){return cumprimento('Luna').concat([
    ['Luna','Eu cuido das plantas da colônia. Na Lua, cada folha verde vale ouro!','alegria']]);},
  Kiko:function(){return cumprimento('Kiko').concat([
    ['Kiko','Eu sou o piloto Kiko. A nave estacionada ali pode te levar pelo universo inteiro!','alegria']]);},
  Vex:function(){return [
    ['Vex','Eu sou Vex, engenheiro-chefe. Na fábrica estamos montando naves avançadas para voltar à Terra.','conversa'],
    ['Vex','Quando você mandar os modelos novos, eles entram na pastinha da fábrica sem quebrar nada.','alegria']];},
  Nara:function(){return [
    ['Nara','E aí, irmão! Bem-vindo à Loja da Lua. Tenho oxigênio, comida e peças de nave.','alegria'],
    ['Nara','Hoje a oferta é boa: leve energia lunar e volte para a Terra em segurança.','alegria']];},
  Tork:function(){return [
    ['Tork','Eu sou Tork, operário da fábrica. A gente monta cada nave peça por peça.','conversa'],
    ['Tork','Cuidado com as faíscas, irmão. Segurança primeiro, mesmo na Lua.','preocupacao']];},
  Zila:function(){return [
    ['Zila','Eu sou Zila, encarregada da fábrica. A primeira onda saiu daqui, mas eu torço pela paz.','preocupacao'],
    ['Zila','Se a colônia e a Terra conversarem, ninguém precisa invadir cidade nenhuma.','carinho']];},
  Mira:function(){return [
    ['Mira','Eu sou Mira, cientista da colônia. Estudo as estrelas e os planetas de TRAPPIST-1.','conversa'],
    ['Mira','O universo é grande demais para a gente brigar por uma cidade só.','carinho']];}
};
V.registrarAcao(function(pos){
  if(!(pos.x>200&&pos.z<-200))return null;
  var melhor=null,bd=4.6;
  Object.keys(ets).forEach(function(nome){
    var e=ets[nome],d=dist2(pos.x,pos.z,e.g.position.x,e.g.position.z);
    if(d<bd){bd=d;melhor=e;}
  });
  if(!melhor)return null;
  var rotulo=melhor.name==='Nara'?'🛒 Loja da Lua — falar com a Nara':
    '💬 Falar com '+melhor.name+' ('+melhor.funcao+')';
  return {label:rotulo,executar:function(){
    melhor.g.rotation.y=Math.atan2(pos.x-melhor.g.position.x,
      pos.z-melhor.g.position.z);
    say(FALAS[melhor.name](),P[ctrl],true,function(){
      if(melhor.name==='Nara'){
        if(state.money>=50){
          state.money-=50;state.health=100;state.ammo+=30;
          toast('🌙 Energia lunar comprada! Vida cheia e +30 balas. (-R$ 50)',4600);
        }else toast('🌙 A Nara sorriu: volte com R$ 50 para levar energia lunar.',4200);
        save();setHud();
      }
    },'colonia-'+melhor.name.toLowerCase());
  }};
});
/* chegada na Lua: tratam bem e cumprimentam pelo nome do irmão */
var dentroLua=false,cumprimentado=-1,esperaCumprimento=0;
V.registrarAtualizacao(function(t,dt,pos){
  if(V.luzAntenaColonia)
    V.luzAntenaColonia.material.color.setHex(Math.sin(t*4)>0?0xff5040:0x5c0d10);
  if(V.faiscaFabrica)V.faiscaFabrica.intensity=1.1+Math.abs(Math.sin(t*17))*1.5;
  if(V.blocoFabrica)V.blocoFabrica.position.y=4.4+Math.sin(t*.8)*.45;
  if(V.navesFabrica)V.navesFabrica.forEach(function(n,i){
    n.rotation.y+=dt*(i?.12:-.09);
    n.position.y=(i?2.05:1.65)+Math.sin(t*1.3+i*2)*.12;
  });
  var naLua=pos.x>200&&pos.z<-200&&mode==='play'&&!rocketState&&!fly;
  if(naLua&&!dentroLua){dentroLua=true;esperaCumprimento=1.1;}
  if(!naLua){dentroLua=false;cumprimentado=-1;return;}
  if(cumprimentado!==ctrl&&!currentLine&&!dialogueLock){
    esperaCumprimento-=dt;
    if(esperaCumprimento<=0){
      cumprimentado=ctrl;
      var zorg=ets.Zorg;
      zorg.g.position.set(pos.x+3.2,0,pos.z-2.4);
      zorg.g.rotation.y=Math.atan2(pos.x-zorg.g.position.x,pos.z-zorg.g.position.z);
      say(cumprimento('Zorg'),P[ctrl],true,null,'cumprimento-lua');
    }
  }
});
})();
