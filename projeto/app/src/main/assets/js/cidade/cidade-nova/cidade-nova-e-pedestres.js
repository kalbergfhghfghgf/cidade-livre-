/* Pastinha: cidade-e-ruas/ — Cidade Nova, ponte, fábrica e pedestres.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* ---------- Cidade Nova, ponte e fábrica ---------- */
var pedestres=[],cidadeNovaPredios=[];
(function cidadeNova(){
  var asf=chaoLiso(CHAO.asfalto,.97);
  groundPlane(34,290,new THREE.MeshStandardMaterial({color:0x1593c9,roughness:.25}),-138,-46,.02);
  groundPlane(62,10,asf,-99,0,.05);
  var deck=BX(36,.3,10,C(0x777c84,.8));deck.position.set(-138,-.05,0);world.add(deck);
  [-5,5].forEach(function(z){var r=BX(36,1.1,.3,C(0xd83a34,.6));r.position.set(-138,.6,z);world.add(r);});
  boxes.push([-154,-122,-200,-5],[-154,-122,5,100]);
  groundPlane(108,170,chaoLiso(CHAO.calcada,.95),-209,-5,.03);
  groundPlane(108,10,asf,-209,0,.06);
  [-190,-230].forEach(function(x){groundPlane(10,170,asf,x,-5,.07);});
  /* v7.5: prédios antigos de código APAGADOS da Cidade Nova. Entram os
     prédios do conjunto GLB que o Kma mandou (modelos3d/cidade-nova/
     predios.glb, original sem redução), distribuídos pelos lotes com
     variedade e virados para as ruas, sem invadir rua, calçada ou a
     cratera do centro. Colisão de cada prédio novo registrada abaixo. */
  var lotes=[
    [-170,-68,'LM_Paramount1',0],[-170,-44,'LM_Liquor',0],
    [-170,-22,'Filler_Housing',0],[-170,22,'group84',0],
    [-170,46,'LM_PawnShop1',0],[-170,68,'LM_Laundrette',0],
    [-210,-68,'LM_Paramount9',Math.PI/2],[-210,-44,'Filler_Housing1',0],
    [-210,-22,'LM_PawnShop3',0],[-210,22,'group87',0],
    [-210,46,'LM_Liquor',Math.PI],[-210,68,'Filler_Housing2',0],
    [-250,-68,'LM_Basketball9',Math.PI/2],[-250,-44,'LM_Clinic2',0],
    [-250,-22,'LM_PawnShop2',0],[-250,22,'LM_Paramount1',Math.PI],
    [-250,46,'group88',0],[-250,68,'LM_PawnShop1',Math.PI/2]
  ];
  var tons=[null,new THREE.Color(1.04,.98,.92),new THREE.Color(.94,1.02,1.06),
    new THREE.Color(1.06,1.0,.9),null,new THREE.Color(.96,.98,1.08)];
  lotes.forEach(function(lote,i){
    var x=lote[0],z=lote[1],variante=lote[2],rot=lote[3];
    var predio=new THREE.Group();
    predio.position.set(x,0,z);predio.rotation.y=rot;
    world.add(predio);
    var entrada={m:predio,x:x,z:z,h:16,variante:variante};
    cidadeNovaPredios.push(entrada);
    boxes.push([x-9,x+9,z-9,z+9]); /* colisão do prédio novo */
    if(window.CL_MODELOS3D){
      window.CL_MODELOS3D.registrar('cidade',predio,null,{
        variante:variante,rotY:rot,largura:18.6,profundidade:18.6,
        tom:tons[i%tons.length],
        aoAplicar:function(){entrada.h=predio.userData.alturaModelo||16;}
      });
    }
  });
  /* semáforos do mesmo conjunto nas esquinas da avenida central */
  [[-183,-9,0],[-197,9,Math.PI],[-223,-9,0],[-237,9,Math.PI]]
  .forEach(function(p,i){
    var semaforo=new THREE.Group();
    semaforo.position.set(p[0],0,p[1]);semaforo.rotation.y=p[2];
    world.add(semaforo);
    boxes.push([p[0]-.5,p[0]+.5,p[1]-.5,p[1]+.5]);
    if(window.CL_MODELOS3D){
      window.CL_MODELOS3D.registrar('cidade',semaforo,null,{
        variante:i%2?'StopLights1':'StopLights',rotY:p[2],
        largura:7,profundidade:7});
    }
  });
  /* humano de 42 MB que ele mandou: sem esqueleto e sem roupa, não serve
     como personagem andando. Entra como estátua/monumento da Cidade Nova,
     de roupa e sobre pedestal, no tamanho original do arquivo. */
  (function estatuaHumano(){
    var base=BX(2.6,1.1,2.6,C(0x8a8f96,.85));
    base.position.set(-163,.55,58);world.add(base);
    var placa=BX(1.8,.55,.12,C(0x39404a,.6));
    placa.position.set(-163,.62,59.36);world.add(placa);
    boxes.push([-164.4,-161.6,56.6,59.4]);
    var estatua=new THREE.Group();
    estatua.position.set(-163,1.1,58);estatua.rotation.y=.5;
    world.add(estatua);
    /* roupa da estátua (camisa e bermuda) sobre o modelo */
    var camisa=new THREE.Mesh(new THREE.CylinderGeometry(.62,.72,1.25,14),
      C(0x2477c9,.8));
    camisa.position.y=2.72;estatua.add(camisa);
    var bermuda=new THREE.Mesh(new THREE.CylinderGeometry(.66,.74,.85,14),
      C(0x2c2f38,.85));
    bermuda.position.y=1.92;estatua.add(bermuda);
    if(window.CL_MODELOS3D){
      window.CL_MODELOS3D.registrar('humano',estatua,null,
        {altura:4.2,largura:1});
    }
  })();
  /* pedestres organizados nas calçadas da Cidade Nova, com nome e rotina */
  var moradores=[
    {name:'Moradora da Cidade Nova',mulher:true,cor:'#d83a6b',x:-197,z:-34,dir:1},
    {name:'Morador da Cidade Nova',mulher:false,cor:'#2477c9',x:-183,z:-18,dir:-1},
    {name:'Dona Marta',mulher:true,cor:'#6d5df0',x:-223,z:-44,dir:1},
    {name:'Seu Carlos',mulher:false,cor:'#1d9e75',x:-237,z:-8,dir:-1},
    {name:'Júlia',mulher:true,cor:'#f2b01e',x:-197,z:28,dir:-1},
    {name:'Rafael',mulher:false,cor:'#d83a34',x:-183,z:44,dir:1},
    {name:'Dona Rosa',mulher:true,cor:'#e67e22',x:-223,z:36,dir:-1},
    {name:'Bruno',mulher:false,cor:'#10233f',x:-237,z:52,dir:1},
    {name:'Camila',mulher:true,cor:'#1593c9',x:-197,z:58,dir:1},
    {name:'Diego',mulher:false,cor:'#7a4a32',x:-223,z:-62,dir:-1}];
  moradores.forEach(function(mor,i){
    var peles=['#e8b48c','#b97a52','#f2bd96','#8a5a3b'];
    var cabelos=['#2c2f38','#4a2c12','#181818','#5a3a22','#d8d8d8'];
    var calcas=['#3a4a5e','#2c2f38','#33527e','#5b3a5e'];
    var gp=mkPerson({h:.96+(i%3)*.04,w:mor.mulher?.86:1.02,mulher:mor.mulher,
      skin:peles[i%peles.length],hair:cabelos[i%cabelos.length],
      hairStyle:mor.mulher?(i%2?'bun':'long'):'flat',
      shirt:mor.cor,shirt2:'#ffffff',pattern:'plain',
      pants:calcas[i%calcas.length],shoes:'#20242a',
      modelo3d:{tipo:'irmao',sexo:mor.mulher?'f':'m',
        cabelo:mor.mulher?(i%2?'coque':'longo'):(i%4===3?'bone':'curto'),
        boneCor:mor.cor,barba:!mor.mulher&&i%3===1,
        vestido:mor.mulher&&i%2===0?calcas[i%calcas.length]:null,
        altura:1.62+(i%4)*.06,largura:mor.mulher?.88+(i%3)*.04:1+(i%3)*.06,
        cores:{shirt:mor.cor,pants:calcas[i%calcas.length],
          hair:cabelos[i%cabelos.length],skin:peles[i%peles.length],
          details:'#ffffff'}}});
    S.add(gp);
    pedestres.push({g:gp,name:mor.name,mulher:mor.mulher,d:{},ph:i*1.3,mv:true,
      seedOff:i*1.7,x:mor.x,z:mor.z,dir:mor.dir,talkUntil:0,vel:1.5+(i%3)*.25});
  });
})();
function andarPedestres(t,dt){
  if(typeof meteoroCena!=='undefined'&&meteoroCena)return; /* pânico é dirigido pela cutscene */
  var pp=(typeof drv!=='undefined'&&drv)?drv.g.position:P[ctrl].g.position;
  pedestres.forEach(function(p){
    if(p.panico||p.curioso){pose(p,t,dt);return;}
    var pertoJogador=dist2(p.x,p.z,pp.x,pp.z)<2.2;
    if(!pertoJogador)p.z+=(p.vel||1.6)*p.dir*dt;
    if(p.z>75||p.z<-75){p.dir=p.z>0?-1:1;p.z=clamp(p.z,-75,75);}
    p.mv=!pertoJogador;p.speedFactor=.55;
    p.g.position.set(p.x,0,p.z);p.g.rotation.y=p.dir>0?0:Math.PI;
    collide(p.g.position,.5,false);p.x=p.g.position.x;p.z=p.g.position.z;
    var longe=dist2(p.x,p.z,pp.x,pp.z)>64;
    if(!longe)pose(p,t,dt);else if(frame%6===0)pose(p,t,dt*6);
  });
}

