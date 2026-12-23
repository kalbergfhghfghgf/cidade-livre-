/* Pastinha: cidade-e-ruas/ — Fazenda dos Irmãos e a passagem pra Cidade Nova.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* ---------- Fazenda dos Irmãos (oeste do bairro) ---------- */
groundPlane(46,10,chaoLiso(CHAO.terra,1),-88,0,.015);
groundPlane(42,64,chaoLiso(CHAO.grama,1),-94,-6,-.01);
(function farm(){
  var barn=BX(15,8,12,new THREE.MeshStandardMaterial({map:facadeTex('#b5533c','#ffffff'),roughness:.9}));
  barn.position.set(-98,4,-30);world.add(barn);boxes.push([-105.5,-90.5,-36,-24]);
  var broof=new THREE.Mesh(new THREE.ConeGeometry(11.5,4.4,4),M(roofTex('#6d3a24'),.92));
  broof.rotation.y=Math.PI/4;broof.scale.set(1,1,.8);broof.position.set(-98,10.2,-30);
  broof.castShadow=false;world.add(broof);
  var sign=new THREE.Mesh(new THREE.BoxGeometry(11,2,.32),
    [C(0x222),C(0x222),C(0x222),C(0x222),new THREE.MeshStandardMaterial({map:signTex('FAZENDA DOS IRMÃOS','#4a2e12','#ffc21c'),roughness:.55}),C(0x222)]);
  sign.position.set(-98,7,-23.8);world.add(sign);
  for(var fx=-112;fx<=-76;fx+=4){
    [-14,14].forEach(function(fz){
      var post=BX(.22,1.5,.22,C(0x7a5636,.95));post.position.set(fx,.75,fz);world.add(post);
    });
  }
  [-14,14].forEach(function(fz){
    [0.55,1.15].forEach(function(fy){
      var rail=BX(37,.14,.14,C(0x8a623c,.95));rail.position.set(-94,fy,fz);world.add(rail);
    });
    boxes.push([-112.5,-75.5,fz-.22,fz+.22]);
  });
  /* lados leste (com portão aberto na estrada) e oeste */
  /* passagem livre atravessando a fazenda até a ponte (oeste também aberto) */
  [[-76,-14,-5],[-76,5,14],[-112,-14,-5],[-112,5,14]].forEach(function(seg){
    var len=seg[2]-seg[1],mid=(seg[1]+seg[2])/2;
    [0.55,1.15].forEach(function(fy){
      var rail=BX(.14,.14,len,C(0x8a623c,.95));rail.position.set(seg[0],fy,mid);world.add(rail);
    });
    for(var pz=seg[1];pz<=seg[2];pz+=3){
      var post=BX(.22,1.5,.22,C(0x7a5636,.95));post.position.set(seg[0],.75,pz);world.add(post);
    }
    boxes.push([seg[0]-.22,seg[0]+.22,seg[1],seg[2]]);
  });
  /* portão aberto, encostado na cerca */
  var gate=BX(.12,1.2,4.6,C(0x9a6b3d,.9));gate.position.set(-75.4,.7,-7.2);gate.rotation.y=.5;world.add(gate);
  var gate2=BX(.12,1.2,4.6,C(0x9a6b3d,.9));gate2.position.set(-111.4,.7,7.2);gate2.rotation.y=-.5;world.add(gate2);
  for(var row=0;row<6;row++)for(var ci2=0;ci2<9;ci2++){
    var crop=new THREE.Mesh(new THREE.ConeGeometry(.55,1.5,8),C(row%2?0x3f9e4d:0x7ac74f,.95));
    crop.position.set(-108+ci2*3.4,.75,6.2+row*1.45);crop.castShadow=false;world.add(crop);
  }
  var silo=CYL(2.4,2.4,11,C(0xb9c2ca,.45),20);silo.position.set(-108,5.5,-30);world.add(silo);
  var siloTop=new THREE.Mesh(new THREE.ConeGeometry(2.7,2.2,20),C(0x8a929c,.5));
  siloTop.position.set(-108,12.1,-30);world.add(siloTop);boxes.push([-110.4,-105.6,-32.4,-27.6]);
})();
var windmillBlades=null;
(function windmill(){
  var tower=CYL(.35,.7,11,C(0x8a929c,.5),10);tower.position.set(-82,5.5,-34);world.add(tower);
  windmillBlades=new THREE.Group();windmillBlades.position.set(-82,11.4,-33.2);
  for(var i=0;i<6;i++){
    var blade=BX(.7,3.4,.08,C(0xd7dde3,.45));
    blade.position.y=1.7;
    var holder=new THREE.Group();holder.rotation.z=i*Math.PI/3;holder.add(blade);
    windmillBlades.add(holder);
  }
  world.add(windmillBlades);boxes.push([-82.7,-81.3,-34.7,-33.3]);
})();
addPlace('fazenda','Fazenda dos Irmãos',-98,-30,-98,-21,'fazenda');

