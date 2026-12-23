/* Pastinha: casas-e-lugares/prefeitura/ — prédio da PREFEITURA,
   casa do prefeito e o prefeito Josinaldo Belmiro (v8.4).
   A invasão/acordo fica em missoes/prefeitura-e-invasao/. */
(function(){
'use strict';
var V=window.CL_V84,PREF=V.prefeitura;
function caixa(w,h,d,mat,x,y,z,ry){
  var m=BX(w,h,d,mat);m.position.set(x,y,z);if(ry)m.rotation.y=ry;world.add(m);return m;
}
(function construirPrefeitura(){
  var x=PREF.x,z=PREF.z;
  groundPlane(34,24,chaoLiso(CHAO.quadra,.95),x+8,z,.035); /* praça */
  groundPlane(30,5,chaoLiso(CHAO.via,.95),x+20,z,.04);
  /* prédio principal, frente virada para a avenida (leste) */
  caixa(20,11,18,M(houseTex('#f2e3bd'),.85),x,5.5,z);
  caixa(22,1,20,C(0x8a4a2e,.8),x,11.5,z);
  caixa(16,2.2,14,C(0x1d4e79,.65),x,12.6,z);
  caixa(3,4.5,3,C(0xf2e3bd,.85),x,15.4,z);
  var cupula=SPH(2.1,C(0x1593c9,.35));cupula.scale.y=.72;
  cupula.position.set(x,18,z);world.add(cupula);
  var mastro=CYL(.05,.05,4.4,C(0xdddddd,.35),8);
  mastro.position.set(x,20.6,z);world.add(mastro);
  var bandeira=BX(2.4,1.25,.06,C(0x1f9d55,.7));
  bandeira.position.set(x+1.25,22.2,z);world.add(bandeira);
  /* pórtico com colunas e escadaria */
  [-7,-3.5,0,3.5,7].forEach(function(dz){
    var col=CYL(.42,.48,7.4,C(0xffffff,.65),14);
    col.position.set(x+11.2,3.7,z+dz);world.add(col);
  });
  caixa(3.2,.8,18,C(0xffffff,.7),x+11.2,7.8,z);
  caixa(3.6,.45,18.6,C(0x1d4e79,.65),x+11.2,8.4,z);
  for(var i=0;i<4;i++)
    caixa(1.1+i*.7,.28,10,C(0xd8cfb8,.9),x+12.7+i*.35,.14+i*.28,z);
  var porta=caixa(.24,4.2,3.2,C(0x5b3a22,.8),x+10.12,2.1,z);
  porta.rotation.y=0;
  [-6.2,-3.1,3.1,6.2].forEach(function(dz){
    [3.2,6.4,9].forEach(function(y){
      caixa(.18,1.7,1.7,new THREE.MeshStandardMaterial({
        color:0x9fd8f2,roughness:.15,emissive:0x2a6d8f,emissiveIntensity:.35}),
        x+10.08,y,z+dz);
    });
  });
  var placa=V.placa(['PREFEITURA','CIDADE NOVA'],13,3.4,'#10233f','#ffd978');
  placa.position.set(x+10.35,10,z);placa.rotation.y=Math.PI/2;world.add(placa);
  var placa2=V.placa(['PREFEITO','JOSINALDO BELMIRO'],8.5,2.2,'#1d4e79','#ffffff');
  placa2.position.set(x+12.9,5.9,z+6.8);placa2.rotation.y=Math.PI/2;world.add(placa2);
  boxes.push([x-10.4,x+10.4,z-9.4,z+9.4]);
  addPlace('prefeitura','Prefeitura da Cidade Nova',x,z,PREF.frenteX,PREF.frenteZ,'prefeitura');
  /* casa do prefeito, ao norte da prefeitura */
  var hx=-250,hz=34;
  house(hx,hz,12,10,5.4,'#ffe9b8',0x1d4e79);
  var placaCasa=V.placa(['CASA DO PREFEITO'],7.5,1.7,'#5b3a22','#ffd978');
  placaCasa.position.set(hx+6.25,3.7,hz);placaCasa.rotation.y=Math.PI/2;world.add(placaCasa);
  var portaCasa=caixa(.2,2.7,1.7,C(0x5b3a22,.8),hx+6.08,1.35,hz);
  groundPlane(12,3.4,chaoLiso(CHAO.caminho,.95),hx+10,hz,.03);
  tree(hx+8,hz+6,1);tree(hx+8,hz-6,1);
  addPlace('casa_prefeito','Casa do Prefeito Josinaldo Belmiro',hx,hz,hx+8,hz,'casa_prefeito');
})();
/* Prefeito Josinaldo Belmiro: terno azul, gravata, cabelo grisalho. */
var prefeito=(function(){
  var def={name:'Prefeito Josinaldo Belmiro',key:'prefeito',h:1.04,w:1.02,
    skin:'#c98d64',hair:'#d8d8d8',hairStyle:'flat',beard:true,
    shirt:'#1d3557',shirt2:'#d83a34',pants:'#263238',shoes:'#17130f',
    pattern:'plain',modelo3d:{tipo:'irmao',sexo:'m',cabelo:'curto',
      altura:1.82,largura:1.05,barba:true,
      cores:{shirt:'#1d3557',pants:'#263238',hair:'#d8d8d8',
        skin:'#c98d64',details:'#d83a34'}}};
  var g=mkPerson(def);g.position.set(-235.6,0,4.2);g.rotation.y=Math.PI/2;
  S.add(g);
  var p={g:g,d:def,name:def.name,ph:1.3,mv:false,talkUntil:0,seedOff:2.1,
    baseY:0,home:[-235.6,4.2],funcao:'Prefeito da Cidade Nova'};
  NPCS.push(p);V.personagens.push(p);V.prefeito=p;
  return p;
})();
V.falasPrefeitoNormal=[
  ['Prefeito Josinaldo Belmiro','E aí, irmão! Eu sou Josinaldo Belmiro, prefeito da Cidade Nova.','alegria'],
  ['Prefeito Josinaldo Belmiro','Nossa cidade ainda está se reconstruindo depois do meteoro, mas o povo daqui é forte.','preocupacao'],
  ['Prefeito Josinaldo Belmiro','Se os alienígenas voltarem, conto com você e com seus irmãos para proteger as famílias.','determinacao'],
  ['current','Pode contar com a gente, prefeito. Cidade Nova e Santa Cruz são um povo só!','determinacao']
];
V.falasPrefeitoAgradecimento=[
  ['Prefeito Josinaldo Belmiro','Vocês salvaram a prefeitura e a Cidade Nova! Muito obrigado, irmãos!','alegria'],
  ['Prefeito Josinaldo Belmiro','Vou mandar reconstruir tudo e cuidar das famílias. Vocês sempre serão bem-vindos aqui.','carinho'],
  ['current','A cidade continua livre, prefeito. Ninguém toma a casa do nosso povo!','alegria']
];
V.registrarAcao(function(pos){
  if(state.prefeituraMissao===1)return null; /* guerra: ação é o círculo */
  if(dist2(pos.x,pos.z,prefeito.g.position.x,prefeito.g.position.z)>4.4)
    return null;
  return {label:'💬 Falar com o Prefeito Josinaldo Belmiro',executar:function(){
    prefeito.g.rotation.y=Math.atan2(pos.x-prefeito.g.position.x,
      pos.z-prefeito.g.position.z);
    say(state.prefeituraMissao===2?V.falasPrefeitoAgradecimento:
      V.falasPrefeitoNormal,P[ctrl],true,null,'prefeito');
  }};
});
})();
