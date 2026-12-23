/* Pastinha: cidade-e-ruas/ — aeroporto, aviões parados e morros do fundo.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* ---------- Aeroporto pequeno + avião ---------- */
groundPlane(42,112,chaoLiso(CHAO.concreto,.95),94,-18,.015);
groundPlane(13,104,chaoLiso(CHAO.pista,.97),98,-18,.04);
for(var rz=-66;rz<=30;rz+=8)groundPlane(.55,4.4,C(0xffffff,.7),98,rz,.07);
for(var cx=84;cx<=112;cx+=7){var cone=new THREE.Mesh(new THREE.ConeGeometry(.42,.95,14),C(0xe67e22,.7));
  cone.position.set(cx,.48,34);cone.castShadow=false;world.add(cone);}
building(82,-52,15,13,6,'#dfe8ee','#466b8f',0x51606e);
var termSign=new THREE.Mesh(new THREE.BoxGeometry(13,2,.3),
  [C(0x222),C(0x222),C(0x222),C(0x222),new THREE.MeshStandardMaterial({map:signTex('AEROPORTO','#10233f','#ffffff'),roughness:.55}),C(0x222)]);
termSign.position.set(82,5,-45.2);world.add(termSign);
var tower=CYL(1.5,2,13,C(0xe8e2d4,.85),16);tower.position.set(82,6.5,-30);world.add(tower);
var cab=CYL(2.6,2.6,2.4,new THREE.MeshStandardMaterial({color:0x7fc7e8,roughness:.15,metalness:.2}),8);
cab.position.set(82,14.2,-30);world.add(cab);boxes.push([79.6,84.4,-32.4,-27.6]);
var hangar=BX(16,6,18,C(0x7d8a94,.75));hangar.position.set(84,3,16);world.add(hangar);
var hangarRoof=CYL(8,8,18,C(0x5d6b76,.75),20);hangarRoof.rotation.x=Math.PI/2;hangarRoof.scale.y=1;
hangarRoof.position.set(84,6,16);hangarRoof.scale.set(1,.42,1);world.add(hangarRoof);
boxes.push([76,92,7,25]);
function planeModel(scale,bodyCol){
  var g=new THREE.Group();
  var body=CYL(1.15,1.3,11,C(bodyCol||0xf4f7fa,.32),24);body.rotation.x=Math.PI/2;g.add(body);
  var nose=SPH(1.16,C(bodyCol||0xf4f7fa,.32));nose.scale.z=1.5;nose.position.z=5.7;g.add(nose);
  var stripe=BX(2.36,.55,9.5,C(0x1593c9,.4));stripe.position.set(0,.18,0);g.add(stripe);
  for(var i=-4;i<=4;i++){[-1,1].forEach(function(s){
    var win=BX(.06,.42,.55,new THREE.MeshStandardMaterial({color:0x9fd8f2,roughness:.1,metalness:.3}));
    win.position.set(s*1.17,.48,i*1.05);g.add(win);});}
  var wing=BX(13,.22,2.4,C(0xdfe8ee,.4));wing.position.set(0,-.15,.4);g.add(wing);
  [-5.2,5.2].forEach(function(x){var eng=CYL(.55,.55,1.9,C(0x39404a,.45),18);
    eng.rotation.x=Math.PI/2;eng.position.set(x,-.75,.75);g.add(eng);});
  var tail=BX(.22,3,2.2,C(0x1593c9,.45));tail.position.set(0,1.8,-5.2);g.add(tail);
  var tailWing=BX(5,.18,1.5,C(0xdfe8ee,.4));tailWing.position.set(0,.55,-5.3);g.add(tailWing);
  [-1,1].forEach(function(s){var wheel=SPH(.42,C(0x181818,.7));wheel.position.set(s*1.4,-1.55,.6);g.add(wheel);});
  var wheelF=SPH(.36,C(0x181818,.7));wheelF.position.set(0,-1.5,4.4);g.add(wheelF);
  g.scale.setScalar(scale||1);return g;
}
var parkedPlane=planeModel(1.05);parkedPlane.position.set(98,2.15,-6);parkedPlane.rotation.y=.12;world.add(parkedPlane);
boxes.push([94,102,-13,1]);
var flyingPlane=planeModel(.85);S.add(flyingPlane);

var morros=[];
/* Morros verdes no fundo, igual nas imagens de referência */
[[-210,-260,90,52],[-90,-360,110,66],[150,-320,105,58],[225,-110,90,48],
 [-380,10,85,55],[255,90,95,44],[-215,235,100,40],[215,245,110,38]].forEach(function(hill){
  var m=new THREE.Mesh(geoModelo(MODELOS.morro1),matMorro);
  m.scale.set(hill[2]/7.24,hill[3]/5.54,hill[2]/7.24);
  m.rotation.y=hill[0]*.07;m.position.set(hill[0],-4,hill[1]);S.add(m);morros.push(m);
});
for(var fl2=0;fl2<130;fl2++){
  var fx=-70+rnd()*190,fz=-70+rnd()*150;
  if(ROADS.some(function(r){return Math.abs(fx-r)<6.5||Math.abs(fz-r)<6.5;}))continue;
  var flower=SPH(.13,C(pick([0xe64545,0xf2b01e,0xffffff,0xd83a6b,0x9fd0ff]),.7));
  flower.scale.y=.65;flower.position.set(fx,.16,fz);world.add(flower);
}
