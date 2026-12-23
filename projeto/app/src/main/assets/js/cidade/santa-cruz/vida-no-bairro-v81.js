/* Pastinha: cidade-e-ruas/ — vida no bairro (v8.1).
   Mendigos com esmola, cemitério, casas com família e crianças,
   moradores com rotina própria e o evento respeitoso de falecimento
   de morador idoso: carro de som anunciando nome e apelido, velório
   na capelinha e enterro com túmulo novo salvo. */
(function(){
'use strict';
var CEM={x:-94,z:56,x1:-112,x2:-76,z1:42,z2:70,capela:[-106,56],cova:[-86,47]};
function placaTexto(linhas,bg,fg,w,h){
  var c=document.createElement('canvas');c.width=512;c.height=256;
  var x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,512,256);
  x.strokeStyle=fg;x.lineWidth=8;x.strokeRect(10,10,492,236);
  x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';
  var n=linhas.length;
  linhas.forEach(function(l,i){
    x.font='900 '+(l.length>22?34:l.length>15?42:52)+'px Arial';
    x.fillText(l,256,128+(i-(n-1)/2)*58);
  });
  var tex=new THREE.CanvasTexture(c);
  var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,.14),
    [C(0x555555),C(0x555555),C(0x555555),C(0x555555),
     new THREE.MeshStandardMaterial({map:tex,roughness:.6}),C(0x555555)]);
  return m;
}
function cruz(x,y,z,s,cor){
  var g=new THREE.Group(),mat=C(cor||0xd8d2c4,.7);
  var v=BX(.16*s,1.15*s,.16*s,mat);v.position.y=.57*s;g.add(v);
  var hz=BX(.68*s,.16*s,.16*s,mat);hz.position.y=.82*s;g.add(hz);
  g.position.set(x,y,z);world.add(g);return g;
}
function flores(x,z,cor){
  for(var i=0;i<5;i++){
    var f=SPH(.13,C(cor||0xffffff,.6));
    f.position.set(x+(i%3-1)*.22,.32,z+((i/3)|0)*.22-.1);world.add(f);
    var caule=CYL(.025,.025,.3,C(0x2e7d46,.8),6);
    caule.position.set(f.position.x,.15,f.position.z);world.add(caule);
  }
}
function tumulo(x,z,nome,apelido,corFlor){
  var g=new THREE.Group();
  var base=BX(1.5,.28,2.5,C(0x9d9a8e,.9));base.position.y=.14;g.add(base);
  var monte=BX(1.25,.3,2.2,C(0x6b5138,.98));monte.position.y=.34;g.add(monte);
  var lapide=BX(1.15,1.05,.16,C(0xcac2ae,.75));lapide.position.set(0,.85,-1.18);g.add(lapide);
  var placa=placaTexto(apelido?[nome,'“'+apelido+'”']:[nome],'#e8e2d4','#3a3428',1.05,.72);
  placa.position.set(0,.88,-1.06);g.add(placa);
  g.position.set(x,0,z);world.add(g);
  cruz(x,0,z-1.55,.85);
  flores(x+.55,z+.7,corFlor);
  boxes.push([x-.8,x+.8,z-1.35,z+1.35]);
  return g;
}
/* ---------- Cemitério Santa Cruz ---------- */
(function cemiterio(){
  groundPlane(38,30,chaoLiso(CHAO.grama,1),CEM.x,CEM.z,.015);
  groundPlane(34,3.2,chaoLiso(CHAO.caminho,.95),CEM.x,CEM.z,.045); /* caminho de pedra */
  groundPlane(3.2,26,chaoLiso(CHAO.caminho,.95),-94,CEM.z,.04);
  var muro=C(0xd8cfb8,.92),topo=C(0x8a6a4a,.9);
  function parede(x,z,w,d){
    var m=BX(w,1.7,d,muro);m.position.set(x,.85,z);world.add(m);
    var t=BX(w==.5?.8:w,.22,d==.5?.8:d,topo);t.position.set(x,1.8,z);world.add(t);
    boxes.push([x-w/2,x+w/2,z-d/2,z+d/2]);
  }
  parede(CEM.x,CEM.z1,36,.5);parede(CEM.x,CEM.z2,36,.5);parede(CEM.x1,CEM.z,.5,28);
  parede(CEM.x2,47.5,.5,11);parede(CEM.x2,64.5,.5,11); /* portão aberto no meio */
  [-1,1].forEach(function(s){
    var pilar=BX(.9,2.7,.9,C(0xcac2ae,.9));pilar.position.set(CEM.x2,1.35,CEM.z+s*3.2);world.add(pilar);
    var bola=SPH(.42,C(0xe8e2d4,.7));bola.position.set(CEM.x2,3.05,CEM.z+s*3.2);world.add(bola);
    boxes.push([CEM.x2-.5,CEM.x2+.5,CEM.z+s*3.2-.5,CEM.z+s*3.2+.5]);
  });
  var arco=placaTexto(['CEMITÉRIO','SANTA CRUZ'],'#3a3428','#ffd978',7.5,1.7);
  arco.position.set(CEM.x2,3.9,CEM.z);arco.rotation.y=Math.PI/2;world.add(arco);
  cruz(CEM.x2,4.85,CEM.z,.9,0xffc21c);
  groundPlane(14,3,chaoLiso(CHAO.caminho,.95),-69,CEM.z,.03); /* calçada até a rua */
  /* capelinha */
  building(CEM.capela[0],CEM.capela[1],7,8,4.4,'#f0e2c4','#8a6a3b',0x8a4a2e);
  var roof=new THREE.Mesh(new THREE.ConeGeometry(5.4,2.1,4),M(roofTex('#9c4a2e'),.9));
  roof.rotation.y=Math.PI/4;roof.scale.set(.92,1,1.05);
  roof.position.set(CEM.capela[0],5.45,CEM.capela[1]);world.add(roof);
  cruz(CEM.capela[0],6.35,CEM.capela[1],1,0xffc21c);
  var porta=BX(1.5,2.5,.2,C(0x5b3a22,.8));
  porta.position.set(CEM.capela[0]+3.58,1.25,CEM.capela[1]);porta.rotation.y=Math.PI/2;world.add(porta);
  var placaCap=placaTexto(['CAPELINHA'],'#5b3a22','#ffd978',3.4,.85);
  placaCap.position.set(CEM.capela[0]+3.62,3.4,CEM.capela[1]);placaCap.rotation.y=Math.PI/2;world.add(placaCap);
  /* túmulos com nomes de moradores antigos do bairro */
  var antigos=[
    ['Maria das Graças','Dona Gracinha',0xd83a6b],['João Pedro Santos','Seu João',0xffffff],
    ['Antônia Ferreira','Dona Toninha',0xf2b01e],['Manoel Alves','Seu Mané',0x9fd0ff],
    ['Rita de Cássia','Dona Rita',0xe67e22],['Francisco Lima','Seu Chico',0xffffff],
    ['Josefa Maria','Dona Zefa',0xd83a6b],['Pedro Henrique','Pedrão',0xf2b01e]];
  antigos.forEach(function(t,i){
    var x=-100+(i%4)*6.5,z=i<4?47:65;
    tumulo(x,z,t[0],t[1],t[2]);
  });
  [[-110,45],[-110,67],[-79,45],[-79,67],[-98,44],[-90,68]] /* v8.7: fora dos caminhos do cemitério */.forEach(function(p){
    tree(p[0],p[1],1.15);});
  [[-90,53],[-90,59]].forEach(function(p){
    var banco=BX(2.4,.16,.7,M(grain('#8a5a34',400,.12,2),.9));
    banco.position.set(p[0],.55,p[1]);world.add(banco);
    [-.95,.95].forEach(function(dx){
      var pe=BX(.14,.5,.55,C(0x5b3a22,.9));
      pe.position.set(p[0]+dx,.25,p[1]);world.add(pe);});
    boxes.push([p[0]-1.2,p[0]+1.2,p[1]-.4,p[1]+.4]);
  });
  addPlace('cemiterio','Cemitério Santa Cruz',CEM.x,CEM.z,-72,CEM.z,'cemiterio');
})();

/* ---------- Casas novas com família ---------- */
var CASAS=[
 {id:'silva',nome:'Casa da Família Silva',x:-88,z:-52,porta:[-88,-46.8],cor:'#f2d7c9',telhado:0xb5533c},
 {id:'costa',nome:'Casa da Família Costa',x:-102,z:-52,porta:[-102,-46.8],cor:'#d9ead3',telhado:0x51606e},
 {id:'almeida',nome:'Casa da Família Almeida',x:87,z:45,porta:[81.8,45],cor:'#ffe9b8',telhado:0x8a5a2b},
 {id:'santos',nome:'Casa da Família Santos',x:87,z:59,porta:[81.8,59],cor:'#e6e0f5',telhado:0x7a4a32}
];
CASAS.forEach(function(casa){
  house(casa.x,casa.z,8.6,8,4.8,casa.cor,casa.telhado);
  var placa=placaTexto([casa.nome.replace('Casa da ','').toUpperCase()],'#5b3a22','#ffd978',3.6,.8);
  var sul=casa.porta[1]>casa.z;
  placa.position.set(sul?casa.x:casa.x-4.42,3.1,sul?casa.z+4.1:casa.z);
  if(!sul){placa.rotation.y=-Math.PI/2;
    var portaCasa=BX(1.4,2.4,.18,C(0x5b3a22,.85));
    portaCasa.position.set(casa.x-4.36,1.2,casa.z);
    portaCasa.rotation.y=Math.PI/2;world.add(portaCasa);}
  world.add(placa);
  groundPlane(sul?3:10,sul?9:3,chaoLiso(CHAO.caminho,.95),
    sul?casa.x:casa.x-8,sul?casa.z+8:casa.z,.03);
  tree(casa.x+(sul?6:-6),casa.z+(sul?5:(casa.id==='almeida'?-3.5:-6)),.95); /* v8.7: quintal, longe da rua */
  flores(casa.porta[0]+1.4,casa.porta[1]+(sul?1:0),0xd83a6b);
  addPlace('casa_'+casa.id,casa.nome,casa.x,casa.z,casa.porta[0],casa.porta[1],'casa_familia');
});

/* ---------- Moradores, famílias, crianças e mendigos ---------- */
var moradores=[];
var FALAS_V81=[];
function regFala(nome,texto){FALAS_V81.push([nome,texto]);return texto;}
function pessoaV81(def){
  var g=mkPerson(def);g.position.set(def.x||0,0,def.z||0);
  g.rotation.y=def.ry||0;S.add(g);
  var p={g:g,d:def,name:def.name,ph:Math.random()*6,mv:false,talkUntil:0,
    seedOff:Math.random()*10,baseY:0,vel:def.vel||1.5,
    casa:def.casa||null,crianca:!!def.crianca,idoso:!!def.idoso,
    mendigo:!!def.mendigo,apelido:def.apelido||def.name,
    nomeCompleto:def.nomeCompleto||def.name,rota:null,espera:0,
    destino:null,fraseAte:0,ajudouEm:0};
  /* balãozinho de conversa entre moradores (sem travar o jogador) */
  var c=document.createElement('canvas');c.width=512;c.height=128;
  var tex=new THREE.CanvasTexture(c);
  var spr=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false}));
  spr.scale.set(3.4,.85,1);spr.position.y=(def.modelo3d.altura||1.7)+.75;
  spr.visible=false;g.add(spr);
  p.balao=spr;p.balaoCanvas=c;p.balaoTex=tex;
  moradores.push(p);return p;
}
function balaoMorador(p,texto,segundos){
  var c=p.balaoCanvas,x=c.getContext('2d');
  x.clearRect(0,0,512,128);
  x.fillStyle='rgba(255,255,255,.94)';
  x.beginPath();
  if(x.roundRect)x.roundRect(26,14,460,82,26);else x.rect(26,14,460,82);
  x.fill();x.strokeStyle='rgba(20,30,45,.35)';x.lineWidth=4;x.stroke();
  x.fillStyle='#16233a';x.font='700 34px Arial';x.textAlign='center';x.textBaseline='middle';
  x.fillText(texto,256,56,440);
  p.balaoTex.needsUpdate=true;p.balao.visible=true;
  p.fraseAte=performance.now()+(segundos||3.2)*1000;
}
function modelo(sexo,cabelo,altura,largura,shirt,pants,hair,skin,extra){
  var m={tipo:'irmao',sexo:sexo,cabelo:cabelo,altura:altura,largura:largura,
    cores:{shirt:shirt,pants:pants,hair:hair,skin:skin,details:'#ffffff'}};
  if(extra)for(var k in extra)m[k]=extra[k];
  return m;
}
function defMorador(nome,x,z,casa,op){
  var d={name:nome,x:x,z:z,casa:casa,h:.98,w:1,belly:0,
    skin:op.skin,hair:op.hair,hairStyle:op.hairStyle||'flat',
    shirt:op.shirt,shirt2:'#ffffff',pattern:'plain',pants:op.pants,
    shoes:'#333333',modelo3d:op.modelo3d,vel:op.vel||1.5,
    crianca:op.crianca,idoso:op.idoso,apelido:op.apelido,
    nomeCompleto:op.nomeCompleto,lines:op.lines||[]};
  if(op.beard)d.beard=true;
  return d;
}
/* Famílias das casas novas (idosos secundários podem falecer no evento;
   nenhum personagem de missão entra nessa lista) */
var antenor=pessoaV81(defMorador('Seu Antenor',-88,-45,'silva',{
  skin:'#b97a52',hair:'#d8d8d8',shirt:'#7a5a3e',pants:'#3a3f47',idoso:true,vel:1.05,
  apelido:'Seu Antenor',nomeCompleto:'Antenor Ribeiro',beard:true,
  modelo3d:modelo('m','careca',1.68,1.05,'#7a5a3e','#3a3f47','#d8d8d8','#b97a52',{barba:true}),
  lines:[regFala('Seu Antenor','Bom dia! A praça tá bonita hoje, graças a Deus.'),
         regFala('Seu Antenor','Na minha idade, caminhar todo dia é o melhor remédio.')]}));
var lourdes=pessoaV81(defMorador('Dona Lourdes',-86.5,-45,'silva',{
  skin:'#e8b48c',hair:'#d8d8d8',hairStyle:'bun',shirt:'#8a4a7a',pants:'#5b3a5e',idoso:true,vel:1.1,
  apelido:'Dona Lourdes',nomeCompleto:'Lourdes Ribeiro',
  modelo3d:modelo('f','coque',1.58,1.02,'#8a4a7a','#5b3a5e','#d8d8d8','#e8b48c',{vestido:'#5b3a5e'}),
  lines:[regFala('Dona Lourdes','Deus abençoe você, meu filho.'),
         regFala('Dona Lourdes','Vou ao mercado comprar umas frutinhas pra netinha.')]}));
var alice=pessoaV81(defMorador('Alice',-89.5,-44,'silva',{
  skin:'#f2bd96',hair:'#3a2412',hairStyle:'long',shirt:'#f2b01e',pants:'#d83a6b',
  crianca:true,vel:2.7,
  modelo3d:modelo('f','longo',1.12,.72,'#f2b01e','#d83a6b','#3a2412','#f2bd96'),
  lines:[regFala('Alice','Oi! Eu adoro brincar na praça!'),
         regFala('Alice','Minha vovó faz o melhor bolo do bairro!')]}));
var benedito=pessoaV81(defMorador('Seu Ditinho',-102,-45,'costa',{
  skin:'#8a5a3b',hair:'#e8e8e8',shirt:'#2e7d5b',pants:'#2c2f38',idoso:true,vel:1.0,
  apelido:'Seu Ditinho',nomeCompleto:'Benedito Costa',beard:true,
  modelo3d:modelo('m','careca',1.66,1.02,'#2e7d5b','#2c2f38','#e8e8e8','#8a5a3b',{barba:true}),
  lines:[regFala('Seu Ditinho','O Santa Cruz é minha casa desde menino.'),
         regFala('Seu Ditinho','Vou à igreja agradecer por mais um dia.')]}));
var cicera=pessoaV81(defMorador('Dona Cícera',-100.5,-45,'costa',{
  skin:'#c98a5e',hair:'#2c2f38',hairStyle:'bun',shirt:'#1593c9',pants:'#33527e',vel:1.45,
  modelo3d:modelo('f','coque',1.64,.94,'#1593c9','#33527e','#2c2f38','#c98a5e',{vestido:'#33527e'}),
  lines:[regFala('Dona Cícera','Bom dia, vizinho! Tudo bem com a família?'),
         regFala('Dona Cícera','O Ditinho adora conversar na praça.')]}));
var lucas=pessoaV81(defMorador('Lucas',-103.5,-44,'costa',{
  skin:'#d9a27a',hair:'#181818',shirt:'#2477c9',pants:'#f2b01e',crianca:true,vel:2.9,
  modelo3d:modelo('m','curto',1.16,.74,'#2477c9','#f2b01e','#181818','#d9a27a'),
  lines:[regFala('Lucas','Bora brincar de pega-pega na praça!'),
         regFala('Lucas','Eu vou pra escola todo dia, sabia?')]}));
var carlos=pessoaV81(defMorador('Carlos Almeida',80,43.5,'almeida',{
  skin:'#d9a27a',hair:'#20242a',shirt:'#10233f',pants:'#3a4a5e',vel:1.65,
  modelo3d:modelo('m','curto',1.82,1.02,'#10233f','#3a4a5e','#20242a','#d9a27a'),
  lines:[regFala('Carlos Almeida','Bom dia! Tô indo trabalhar, mas o bairro tá tranquilo.'),
         regFala('Carlos Almeida','As crianças adoram a escola daqui.')]}));
var juliana=pessoaV81(defMorador('Juliana Almeida',80,46.5,'almeida',{
  skin:'#f2bd96',hair:'#5a3a22',hairStyle:'long',shirt:'#d83a6b',pants:'#f4f4f4',vel:1.55,
  modelo3d:modelo('f','longo',1.68,.88,'#d83a6b','#f4f4f4','#5a3a22','#f2bd96'),
  lines:[regFala('Juliana Almeida','Oi! Vou ao mercado e já volto pra casa.'),
         regFala('Juliana Almeida','Cuidar da família é minha maior alegria.')]}));
var mariaClara=pessoaV81(defMorador('Maria Clara',79,45,'almeida',{
  skin:'#e8b48c',hair:'#181818',hairStyle:'long',shirt:'#6d5df0',pants:'#ffffff',
  crianca:true,vel:2.8,
  modelo3d:modelo('f','longo',1.18,.72,'#6d5df0','#ffffff','#181818','#e8b48c'),
  lines:[regFala('Maria Clara','Eu gosto de desenhar e brincar na calçada!'),
         regFala('Maria Clara','Na escola eu aprendi uma música nova!')]}));
var pedro=pessoaV81(defMorador('Pedro',79,47,'almeida',{
  skin:'#b97a52',hair:'#181818',shirt:'#1d9e75',pants:'#10233f',crianca:true,vel:3.0,
  modelo3d:modelo('m','curto',1.08,.7,'#1d9e75','#10233f','#181818','#b97a52'),
  lines:[regFala('Pedro','Corre, corre! Ninguém me pega!'),
         regFala('Pedro','Eu quero ser jogador quando crescer!')]}));
var sebastiana=pessoaV81(defMorador('Dona Tianinha',80,57.5,'santos',{
  skin:'#a96b42',hair:'#e8e8e8',hairStyle:'bun',shirt:'#e67e22',pants:'#7a2e5e',
  idoso:true,vel:1.05,apelido:'Dona Tianinha',nomeCompleto:'Sebastiana Santos',
  modelo3d:modelo('f','coque',1.56,1.0,'#e67e22','#7a2e5e','#e8e8e8','#a96b42',{vestido:'#7a2e5e'}),
  lines:[regFala('Dona Tianinha','Que Deus guarde esse bairro tão querido.'),
         regFala('Dona Tianinha','Adoro sentar na praça e ver as crianças brincando.')]}));
var paula=pessoaV81(defMorador('Paula Santos',80,60.5,'santos',{
  skin:'#c98a5e',hair:'#2c2f38',hairStyle:'long',shirt:'#2e7d5b',pants:'#2c2f38',vel:1.55,
  modelo3d:modelo('f','longo',1.7,.9,'#2e7d5b','#2c2f38','#2c2f38','#c98a5e'),
  lines:[regFala('Paula Santos','Minha mãe, a Dona Tianinha, é o coração da nossa casa.'),
         regFala('Paula Santos','Vou passar na padaria e já volto.')]}));
var enzo=pessoaV81(defMorador('Enzo',79,59,'santos',{
  skin:'#f2bd96',hair:'#4a2c12',shirt:'#d83a34',pants:'#2477c9',crianca:true,vel:2.9,
  modelo3d:modelo('m','curto',1.14,.72,'#d83a34','#2477c9','#4a2c12','#f2bd96'),
  lines:[regFala('Enzo','Vovó Tianinha conta as melhores histórias!'),
         regFala('Enzo','Bora brincar na praça depois da escola?')]}));
/* Mendigos dignos, sentados com papelão e copinho */
function mendigo(nome,x,z,ry,op){
  var papel=BX(1.7,.06,1.5,C(0xb08a5a,.98));papel.position.set(x,.05,z);world.add(papel);
  var cobertor=BX(1.2,.09,.8,C(op.cobertor,.95));
  cobertor.position.set(x,.12,z-.25);world.add(cobertor);
  var copo=CYL(.14,.1,.24,C(0xf4f4f4,.6),12);
  copo.position.set(x+Math.sin(ry)*.85,.14,z+Math.cos(ry)*.85);world.add(copo);
  var placa=placaTexto(op.placa,'#cbbfa5','#3a3428',1.15,.6);
  placa.position.set(x+Math.sin(ry+1.1)*.8,.38,z+Math.cos(ry+1.1)*.8);
  placa.rotation.y=ry;world.add(placa);
  var d=defMorador(nome,x,z,null,op);d.mendigo=true;d.ry=ry;d.vel=0;
  var p=pessoaV81(d);
  p.sentado=true; /* sentado no chão/papelão, clipe sit de verdade */
  p.baseY=0;p.g.position.y=0;
  return p;
}
var raimundo=mendigo('Seu Raimundo',-19,-38.8,0,{ /* v8.7: calçada do mercado, fora do asfalto */
  skin:'#8a5a3b',hair:'#d8d8d8',shirt:'#6b6259',pants:'#3a3f47',cobertor:0x51606e,
  placa:['DEUS ABENÇOE','QUEM AJUDA'],beard:true,
  modelo3d:modelo('m','careca',1.7,1.0,'#6b6259','#3a3f47','#d8d8d8','#8a5a3b',{barba:true}),
  lines:[regFala('Seu Raimundo','Bom dia, meu filho. Você pode me ajudar com uma moedinha pra eu comer hoje?'),
         regFala('Seu Raimundo','Deus abençoe quem olha pelos mais necessitados.')],
  agradecimento:regFala('Seu Raimundo','Muito obrigado, meu filho. Deus te abençoe e te guarde!')});
raimundo.agradecimento='Muito obrigado, meu filho. Deus te abençoe e te guarde!';
var aparecida=mendigo('Dona Aparecida',-8,24.5,Math.PI/2,{
  skin:'#c98a5e',hair:'#5a4632',hairStyle:'bun',shirt:'#7a4a6b',pants:'#4a3a52',cobertor:0x8a4a7a,
  placa:['PRECISO DE','AJUDA'], 
  modelo3d:modelo('f','coque',1.6,.96,'#7a4a6b','#4a3a52','#5a4632','#c98a5e',{vestido:'#4a3a52'}),
  lines:[regFala('Dona Aparecida','Bom dia. Se puder me ajudar com um pouquinho, fico muito agradecida.'),
         regFala('Dona Aparecida','Rezo todo dia por esse bairro e por quem passa aqui.')],
  agradecimento:regFala('Dona Aparecida','Obrigada de coração. Que Deus retribua sua bondade!')});
aparecida.agradecimento='Obrigada de coração. Que Deus retribua sua bondade!';
['Mário','Kalber','André'].forEach(function(n){
  regFala(n,'Claro. Toma aqui, e que Deus te abençoe também.');});

/* ---------- Rotina: casa, mercado, trabalho, praça, escola, noite ---------- */
var LUGARES_ROTINA={
  mercado:[-14,-34.5],praca:[-13,-11],igreja:[-13.5,26],escola:[13,56],
  padaria:[-45,56],trabalho:[45,-34],loja:[45,29],praia:[8,72]
};
var rotinaForcada=null;
function periodoDia(t){
  if(rotinaForcada)return rotinaForcada;
  var ph=(t%300)/300,sunH=Math.sin(ph*Math.PI*2-Math.PI/2);
  if(sunH<-.18)return 'noite';
  if(sunH<.25)return 'manha';
  if(sunH<.75)return 'dia';
  return 'tarde';
}
function casaDe(p){
  for(var i=0;i<CASAS.length;i++)if(CASAS[i].id===p.casa)return CASAS[i];
  return null;
}
function rotaAte(p,x,z){
  var a=p.g.position,pts=[];
  function pertoRoad(v){var m=ROADS[0],md=1e9;
    ROADS.forEach(function(r){if(Math.abs(v-r)<md){md=Math.abs(v-r);m=r;}});return m;}
  var rx1=pertoRoad(a.x),rz2=pertoRoad(z);
  /* calçada ao lado da rua, sem andar no meio dos carros */
  /* v8.6: faixa livre da calçada (5,95 m), entre carros no meio-fio
     e dos postes da esquina (antes a rota batia no poste) */
  pts.push([rx1+5.95,a.z]);pts.push([rx1+5.95,rz2+5.95]);
  pts.push([x,rz2+5.95]);pts.push([x,z]);
  p.rota=pts.filter(function(q,i){
    return i===0||Math.hypot(q[0]-pts[i-1][0],q[1]-pts[i-1][1])>1.2;});
  p.destino=[x,z];
}
function destinoRotina(p,periodo){
  var casa=casaDe(p);if(!casa)return null;
  if(periodo==='noite')return casa.porta;
  var ordem=p.crianca?['escola','praca','praca','escola']:
    p.idoso?['praca','igreja','mercado','praca']:
    ['mercado','trabalho','praca','loja','padaria','praia'];
  var idx=Math.abs(Math.round(p.seedOff*10))%ordem.length;
  var passo=periodo==='manha'?0:periodo==='dia'?1:2;
  return LUGARES_ROTINA[ordem[(idx+passo)%ordem.length]];
}
var FRASES_CONVERSA=['Bom dia, vizinho!','O bairro tá tranquilo hoje.',
  'Deus abençoe sua família.','Vou passar no mercado rapidinho.',
  'As crianças tão adorando a praça.','Que dia bonito, graças a Deus!'];
var FRASES_CRIANCA=['Pega-pega!','Corre, corre!','Você não me pega!',
  'Bora brincar mais um pouquinho!'];
function moverMorador(p,dt,t){
  if(p.mendigo||p.morto||p.noVelorio){p.mv=false;pose(p,t,dt);return;}
  var periodo=periodoDia(t);
  /* noite/manhã sem teleporte na frente do jogador: quem está longe
     já amanhece/anoitece em casa, como morador de verdade */
  var casaR=casaDe(p),jog=P[ctrl].g.position;
  if(casaR&&Math.hypot(jog.x-p.g.position.x,jog.z-p.g.position.z)>45){
    if(periodo==='noite'&&p.g.visible&&
       Math.hypot(p.g.position.x-casaR.porta[0],p.g.position.z-casaR.porta[1])>30){
      p.g.position.set(casaR.porta[0],0,casaR.porta[1]);
      p.g.visible=false;p.rota=null;p.espera=8;p.mv=false;pose(p,t,dt);return;
    }
    if(periodo!=='noite'&&!p.g.visible){
      p.g.position.set(casaR.porta[0],0,casaR.porta[1]);
      p.g.visible=true;p.rota=null;p.espera=0;
    }
  }
  if(!p.rota&&p.espera<=0){
    var dest=destinoRotina(p,periodo);
    if(dest&&(Math.hypot(p.g.position.x-dest[0],p.g.position.z-dest[1])>2.2))
      rotaAte(p,dest[0],dest[1]);
    else p.espera=p.crianca?1.5+Math.random()*2:6+Math.random()*10;
  }
  if(p.espera>0){
    p.espera-=dt;p.mv=false;
    /* criança brincando: corre em voltinhas na praça/escola */
    if(p.crianca&&periodo!=='noite'&&Math.random()<dt*.35){
      var c=LUGARES_ROTINA[Math.random()<.6?'praca':'escola'];
      rotaAte(p,c[0]+(Math.random()*10-5),c[1]+(Math.random()*8-4));
      p.espera=0;
      if(Math.random()<.6)balaoMorador(p,FRASES_CRIANCA[(Math.random()*FRASES_CRIANCA.length)|0],2.4);
    }
    /* conversa com quem estiver perto */
    if(Math.random()<dt*.08){
      for(var i=0;i<moradores.length;i++){
        var q=moradores[i];
        if(q!==p&&!q.mendigo&&q.g.visible&&
           Math.hypot(q.g.position.x-p.g.position.x,q.g.position.z-p.g.position.z)<3.4){
          face(p,q.g.position.x-p.g.position.x,q.g.position.z-p.g.position.z,1);
          balaoMorador(p,p.crianca?FRASES_CRIANCA[(Math.random()*FRASES_CRIANCA.length)|0]:
            FRASES_CONVERSA[(Math.random()*FRASES_CONVERSA.length)|0],3.4);
          break;
        }
      }
    }
    /* à noite, dentro de casa (some da rua e volta de manhã) */
    var casa=casaDe(p);
    if(casa&&periodo==='noite'&&
       Math.hypot(p.g.position.x-casa.porta[0],p.g.position.z-casa.porta[1])<2.4)
      p.g.visible=false;
    else p.g.visible=true;
    pose(p,t,dt);return;
  }
  p.g.visible=true;
  var alvo=p.rota&&p.rota[0];
  if(!alvo){p.rota=null;p.espera=4;p.mv=false;pose(p,t,dt);return;}
  var dx=alvo[0]-p.g.position.x,dz=alvo[1]-p.g.position.z,d=Math.hypot(dx,dz);
  if(d<.7){p.rota.shift();if(!p.rota.length){p.rota=null;p.espera=p.crianca?1+Math.random()*2:7+Math.random()*9;}}
  else{
    var vel=p.vel*(p.crianca&&Math.random()<.002?1.35:1);
    var antesX=p.g.position.x,antesZ=p.g.position.z;
    p.g.position.x+=dx/d*vel*dt;p.g.position.z+=dz/d*vel*dt;
    collide(p.g.position,.45,false);
    /* se uma casa/objeto bloquear a calçada, pula o ponto e segue a vida */
    var andou=Math.hypot(p.g.position.x-antesX,p.g.position.z-antesZ);
    if(andou<vel*dt*.2){
      p.travado=(p.travado||0)+dt;
      /* v8.6: desvia de ladinho do poste/caixa em vez de travar */
      if(p.travado>.45){
        var lado=(p.seedOff%2<1)?1:-1;
        p.g.position.x+=(-dz/d)*lado*vel*dt;
        p.g.position.z+=(dx/d)*lado*vel*dt;
        collide(p.g.position,.45,false);
      }
      if(p.travado>2.5){p.travado=0;
        var casaT=casaDe(p);
        if(periodo==='noite'&&casaT&&p.rota.length===1&&
           Math.hypot(p.g.position.x-casaT.porta[0],p.g.position.z-casaT.porta[1])<10){
          p.g.position.set(casaT.porta[0],0,casaT.porta[1]);
          p.g.visible=false;p.rota=null;p.espera=8;p.mv=false;pose(p,t,dt);return;
        }
        p.rota.shift();
        if(!p.rota.length){p.rota=null;p.espera=2;}}
    }else p.travado=0;
    face(p,dx,dz,dt);p.mv=true;
    /* morador que passa perto do mendigo às vezes ajuda */
    if(!p.crianca&&performance.now()-p.ajudouEm>90000){
      [raimundo,aparecida].forEach(function(m){
        if(Math.hypot(p.g.position.x-m.g.position.x,p.g.position.z-m.g.position.z)<2.6&&
           Math.random()<dt*.5){
          p.ajudouEm=performance.now();
          balaoMorador(p,'Toma aqui, Deus abençoe.',3);
          setTimeout(function(){balaoMorador(m,'Muito obrigado. Deus te abençoe!',3.4);},1400);
          var pp=P[ctrl].g.position;
          if(Math.hypot(pp.x-m.g.position.x,pp.z-m.g.position.z)<20)
            toast('🤲 '+p.name+' ajudou '+m.name+'. Que bonito!',3200);
        }
      });
    }
  }
  pose(p,t,dt);
}

/* ---------- Falecimento de morador idoso: carro de som, velório, enterro ---------- */
var IDOSOS=[
 {id:'antenor',p:antenor,familia:'Dona Lourdes',
  anuncio:regFala('Locutor do Carro de Som','Atenção, Santa Cruz: faleceu o senhor Antenor Ribeiro, o nosso querido Seu Antenor. O velório será na capelinha do cemitério. A família agradece o carinho de todos.')},
 {id:'lourdes',p:lourdes,familia:'Seu Antenor',
  anuncio:regFala('Locutor do Carro de Som','Atenção, Santa Cruz: faleceu a senhora Lourdes Ribeiro, a nossa querida Dona Lourdes. O velório será na capelinha do cemitério. A família agradece o carinho de todos.')},
 {id:'benedito',p:benedito,familia:'Dona Cícera',
  anuncio:regFala('Locutor do Carro de Som','Atenção, Santa Cruz: faleceu o senhor Benedito Costa, o nosso querido Seu Ditinho. O velório será na capelinha do cemitério. A família agradece o carinho de todos.')},
 {id:'sebastiana',p:sebastiana,familia:'Paula Santos',
  anuncio:regFala('Locutor do Carro de Som','Atenção, Santa Cruz: faleceu a senhora Sebastiana Santos, a nossa querida Dona Tianinha. O velório será na capelinha do cemitério. A família agradece o carinho de todos.')}
];
regFala('Pastor Daniel','Irmãos, hoje nos despedimos com saudade, mas também com fé e gratidão pela vida que Deus nos deu.');
regFala('Pastor Daniel','Que o Senhor conforte a família e receba quem partiu de braços abertos.');
regFala('Pastor Daniel','Vamos guardar no coração as boas lembranças e cuidar uns dos outros.');
['Dona Lourdes','Seu Antenor','Dona Cícera','Paula Santos'].forEach(function(n){
  regFala(n,'Obrigado por vir prestar respeito. Sua presença conforta nossa família.');});
['Mário','Kalber','André'].forEach(function(n){
  regFala(n,'Meus sentimentos. Que Deus conforte o coração de toda a família.');});
var evento={fase:null,idoso:null,carro:null,rota:null,tempo:0,anunciou2:false,
  caixao:null,consolou:false,lembrete:0};
var proximoEventoEm=240+Math.random()*300; /* raro: depois de alguns minutos */
var tumulosNovos={};
var LUGARES_TUMULO_NOVO=[[-87,51],[-80.5,51],[-87,61],[-80.5,61]];
function falecidos(){return state.moradoresFalecidos||[];}
function aplicarFalecidos(){
  IDOSOS.forEach(function(item,i){
    if(falecidos().indexOf(item.id)>=0){
      item.p.morto=true;item.p.g.visible=false;
      if(!tumulosNovos[item.id]){
        tumulosNovos[item.id]=tumulo(LUGARES_TUMULO_NOVO[i][0],LUGARES_TUMULO_NOVO[i][1],
          item.p.nomeCompleto,item.p.apelido,0xffffff);
      }
    }
  });
}
function montarCarroDeSom(){
  var carro=carModel(1,0xf4f4f4);
  var caixa=BX(1.7,.75,1.1,C(0x39404a,.6));caixa.position.set(0,2.05,-.4);carro.g.add(caixa);
  [-1,1].forEach(function(s){
    var cone=new THREE.Mesh(new THREE.ConeGeometry(.55,.85,18),C(0xd83a34,.55));
    cone.rotation.z=s*Math.PI/2;cone.position.set(s*1.25,2.1,-.4);carro.g.add(cone);
  });
  var placa=placaTexto(['CARRO DE SOM'],'#10233f','#ffd978',2.6,.7);
  placa.position.set(0,1.45,2.45);carro.g.add(placa);
  carro.g.position.set(-32,0,-32);carro.heading=0;S.add(carro.g);
  return carro;
}
function iniciarEventoMorte(forcado,idEscolhido){
  if(evento.fase)return false;
  var vivos=IDOSOS.filter(function(i){return falecidos().indexOf(i.id)<0&&!i.p.morto;});
  if(!vivos.length)return false;
  var item=idEscolhido?vivos.filter(function(i){return i.id===idEscolhido;})[0]:
    vivos[(Math.random()*vivos.length)|0];
  if(!item)return false;
  evento.idoso=item;evento.fase='carro-de-som';evento.tempo=0;evento.anunciou2=false;
  evento.consolou=false;
  item.p.morto=true;item.p.g.visible=false;item.p.rota=null;
  evento.carro=montarCarroDeSom();
  evento.rota=[[32,-32],[32,32],[-32,32],[-32,-32],[0,-32]];
  toast('📢 Um carro de som está passando pelo bairro com um anúncio importante.',5200);
  falar('Locutor do Carro de Som',item.anuncio);
  return true;
}
function montarCaixao(){
  var g=new THREE.Group();
  var corpo=BX(1.05,.55,2.5,C(0x5b3a22,.55));corpo.position.y=.75;g.add(corpo);
  var tampa=BX(1.12,.18,2.55,C(0x7a4a2e,.5));tampa.position.y=1.1;g.add(tampa);
  var cruzCaixao=BX(.12,.5,.06,C(0xffc21c,.4));cruzCaixao.position.set(0,1.25,.55);g.add(cruzCaixao);
  [-1,1].forEach(function(s){
    var pe=BX(.12,.55,.12,C(0x39404a,.6));pe.position.set(s*.42,.27,.85);g.add(pe);
    var pe2=BX(.12,.55,.12,C(0x39404a,.6));pe2.position.set(s*.42,.27,-.85);g.add(pe2);
  });
  g.position.set(-99.5,0,CEM.z);world.add(g);
  flores(-98.4,CEM.z+1.2,0xffffff);flores(-100.6,CEM.z-1.2,0xd83a6b);
  return g;
}
function comecarVelorio(){
  evento.fase='velorio';evento.tempo=0;evento.lembrete=0;
  if(evento.carro){S.remove(evento.carro.g);evento.carro=null;}
  evento.caixao=montarCaixao();
  /* cova aberta esperando, com terra ao lado */
  var lugar=LUGARES_TUMULO_NOVO[IDOSOS.indexOf(evento.idoso)];
  evento.covaPos=lugar;
  var cova=BX(1.5,.12,2.7,C(0x2e2118,.98));
  cova.position.set(lugar[0],.06,lugar[1]);world.add(cova);evento.covaMesh=cova;
  var terra=BX(1.4,.55,2.2,C(0x6b5138,.98));
  terra.position.set(lugar[0]+1.8,.27,lugar[1]);world.add(terra);evento.terraMesh=terra;
  var item=evento.idoso;
  var presentes=moradores.filter(function(p){
    return !p.mendigo&&!p.crianca&&!p.morto&&p!==item.p;});
  presentes.forEach(function(p,i){
    p.noVelorio=true;p.rota=null;p.mv=false;p.g.visible=true;
    var ang=(i/presentes.length)*Math.PI*1.15-Math.PI*.55;
    p.g.position.set(-99.5+Math.cos(ang)*4.6,0,CEM.z+Math.sin(ang)*4.6);
    p.g.rotation.y=Math.atan2(-99.5-p.g.position.x,CEM.z-p.g.position.z);
    if(window.CL_EXPRESSOES)CL_EXPRESSOES.definir(p,'tristeza',30);
  });
  var pastor=NPCS.filter(function(n){return n.name==='Pastor Daniel';})[0];
  if(pastor){evento.pastor=pastor;pastor.g.position.set(-102.6,0,CEM.z-2.6);
    pastor.g.rotation.y=Math.atan2(3.1,2.6);}
  toast('🕯️ O velório de '+item.p.apelido+' está acontecendo na capelinha do cemitério. Vá prestar respeito.',7000);
}
function comecarEnterro(){
  if(evento.fase!=='velorio')return;
  evento.fase='enterro';evento.tempo=0;
  say([['Pastor Daniel','Que o Senhor conforte a família e receba quem partiu de braços abertos.','tristeza'],
       ['Pastor Daniel','Vamos guardar no coração as boas lembranças e cuidar uns dos outros.','carinho']],
    P[ctrl],true,null);
}
function terminarEnterro(){
  var item=evento.idoso;
  if(evento.caixao){world.remove(evento.caixao);evento.caixao=null;}
  if(evento.covaMesh)world.remove(evento.covaMesh);
  if(evento.terraMesh)world.remove(evento.terraMesh);
  if(!state.moradoresFalecidos)state.moradoresFalecidos=[];
  if(state.moradoresFalecidos.indexOf(item.id)<0)
    state.moradoresFalecidos.push(item.id);
  var idx=IDOSOS.indexOf(item);
  tumulosNovos[item.id]=tumulo(LUGARES_TUMULO_NOVO[idx][0],LUGARES_TUMULO_NOVO[idx][1],
    item.p.nomeCompleto,item.p.apelido,0xffffff);
  moradores.forEach(function(p){p.noVelorio=false;p.rota=null;p.espera=2;p.g.rotation.x=0;});
  if(evento.pastor){evento.pastor.g.position.set(-11.8,0,23.4);evento.pastor=null;}
  toast('🕊️ '+item.p.apelido+' descansou em paz. O túmulo dele fica no cemitério, com nome e apelido.',7000);
  evento.fase=null;evento.idoso=null;
  proximoEventoEm=900+Math.random()*900; /* próximo só bem depois */
  save();
}
function atualizarEvento(dt,t){
  if(mode!=='play')return;
  if(!evento.fase){
    proximoEventoEm-=dt;
    var pp=P[ctrl].g.position;
    if(proximoEventoEm<=0&&!currentLine&&!switchAnim&&pp.x<200)
      iniciarEventoMorte(false);
    return;
  }
  evento.tempo+=dt;
  if(evento.fase==='carro-de-som'&&evento.carro){
    var alvo=evento.rota[0];
    if(!alvo){comecarVelorio();return;}
    var g=evento.carro.g,dx=alvo[0]-g.position.x,dz=alvo[1]-g.position.z;
    var d=Math.hypot(dx,dz);
    if(d<1.2){evento.rota.shift();
      if(evento.rota.length===2&&!evento.anunciou2){
        evento.anunciou2=true;
        falar('Locutor do Carro de Som',evento.idoso.anuncio);
      }
    }else{
      var vel=5.2;
      g.position.x+=dx/d*vel*dt;g.position.z+=dz/d*vel*dt;
      var alvoAng=Math.atan2(dx,dz),dif=alvoAng-evento.carro.heading;
      while(dif>Math.PI)dif-=Math.PI*2;while(dif<-Math.PI)dif+=Math.PI*2;
      evento.carro.heading+=dif*Math.min(1,dt*2.2);
      g.rotation.y=evento.carro.heading;
      (evento.carro.wheels||[]).forEach(function(w){w.rotation.x+=vel*dt*2.2;});
    }
  }else if(evento.fase==='velorio'){
    evento.lembrete+=dt;
    if(evento.lembrete>90){evento.lembrete=0;
      toast('🕯️ O velório de '+evento.idoso.p.apelido+' espera você na capelinha do cemitério.',6000);}
    moradores.forEach(function(p){if(p.noVelorio)pose(p,t,dt);});
  }else if(evento.fase==='enterro'&&evento.caixao){
    var k=Math.min(1,evento.tempo/8);
    var de={x:-99.5,z:CEM.z},para={x:evento.covaPos[0],z:evento.covaPos[1]};
    var kk=k<.55?k/.55:1;
    evento.caixao.position.x=de.x+(para.x-de.x)*kk;
    evento.caixao.position.z=de.z+(para.z-de.z)*kk;
    evento.caixao.position.y=k<.55?Math.sin(kk*Math.PI)*.5:
      .0-Math.max(0,(k-.55)/.45)*1.15; /* desce devagar na cova */
    moradores.forEach(function(p){
      if(p.noVelorio){p.g.rotation.x=.14;pose(p,t,dt);
        face(p,evento.caixao.position.x-p.g.position.x,
             evento.caixao.position.z-p.g.position.z,dt);}
    });
    if(k>=1)terminarEnterro();
  }
}

/* ---------- Interações: esmola, conversa, consolar ---------- */
function moradorPerto(pos,maxD){
  var melhor=null,md=maxD||3.4;
  moradores.forEach(function(p){
    if(!p.g.visible||p.morto)return;
    var d=Math.hypot(p.g.position.x-pos.x,p.g.position.z-pos.z);
    if(d<md){md=d;melhor=p;}
  });
  return melhor;
}
function acaoPerto(pos){
  if(evento.fase==='velorio'&&!evento.consolou&&
     pos.x>CEM.x1-4&&pos.x<CEM.x2+6&&pos.z>CEM.z1-4&&pos.z<CEM.z2+4)
    return '🕯️ Consolar a família de '+evento.idoso.p.apelido;
  var p=moradorPerto(pos,3.4);
  if(!p)return null;
  if(p.mendigo)return '🤲 Dar esmola de R$ 5 para '+p.name;
  return '💬 Falar com '+p.name;
}
function executarAcao(){
  var pos=P[ctrl].g.position;
  if(evento.fase==='velorio'&&!evento.consolou&&
     pos.x>CEM.x1-4&&pos.x<CEM.x2+6&&pos.z>CEM.z1-4&&pos.z<CEM.z2+4){
    evento.consolou=true;
    var item=evento.idoso;
    say([['Pastor Daniel','Irmãos, hoje nos despedimos com saudade, mas também com fé e gratidão pela vida que Deus nos deu.','tristeza'],
         [CHARS[ctrl].key,'Meus sentimentos. Que Deus conforte o coração de toda a família.','carinho'],
         [item.familia,'Obrigado por vir prestar respeito. Sua presença conforta nossa família.','tristeza']],
      P[ctrl],true,function(){comecarEnterro();});
    return true;
  }
  var p=moradorPerto(pos,3.4);
  if(!p)return false;
  if(p.mendigo){
    if(state.money<5){toast('💸 Você não tem R$ 5 agora. Volte quando tiver, ele agradece a intenção.',3600);return true;}
    state.money-=5;state.esmolas=(state.esmolas||0)+1;setHud();save();
    say([[CHARS[ctrl].key,'Claro. Toma aqui, e que Deus te abençoe também.','carinho'],
         [p.name,p.agradecimento,'alegria']],P[ctrl],true,null);
    return true;
  }
  var falas=p.d.lines||['Oi, vizinho!'];
  var idx=p.lineIdx||0;p.lineIdx=(idx+1)%falas.length;
  say([[p.name,falas[idx],p.crianca?'alegria':'conversa']],P[ctrl],true,null);
  return true;
}
var aplicado=false;
function atualizar(dt,t){
  if(!aplicado){aplicado=true;aplicarFalecidos();}
  moradores.forEach(function(p){
    if(p.balao.visible&&performance.now()>p.fraseAte)p.balao.visible=false;
    moverMorador(p,dt,t);
  });
  atualizarEvento(dt,t);
}
window.CL_VIDA_BAIRRO={
  moradores:moradores,mendigos:[raimundo,aparecida],casas:CASAS,cemiterio:CEM,
  falas:FALAS_V81,acaoPerto:acaoPerto,executarAcao:executarAcao,atualizar:atualizar,
  iniciarEventoMorte:iniciarEventoMorte,periodoDia:periodoDia,
  forcarRotina:function(p){rotinaForcada=p;moradores.forEach(function(m){m.rota=null;m.espera=0;});},
  estadoEvento:function(){return {fase:evento.fase,
    idoso:evento.idoso?evento.idoso.p.nomeCompleto:null,
    apelido:evento.idoso?evento.idoso.p.apelido:null,
    carro:evento.carro?[Math.round(evento.carro.g.position.x),Math.round(evento.carro.g.position.z)]:null};},
  comecarVelorio:comecarVelorio,comecarEnterro:comecarEnterro
};
})();
