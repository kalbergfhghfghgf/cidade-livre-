/* Pastinha: cidade-e-ruas/ — aviãozinho, mata, pedras, cones e pista de teste.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* ---------- Cenário extra: aviãozinho, mata, pedras, cones e caixas ---------- */
function aviaozinho(){
  var A=MODELOS.aviao,g=new THREE.Group();
  g.add(peca(A.corpo));
  var v=peca(A.vidro,new THREE.MeshStandardMaterial({color:0x9fd8f2,transparent:true,opacity:.55,roughness:.1}));g.add(v);
  var h=peca(A.helice);h.position.set(A.helice.o[0],A.helice.o[1],A.helice.o[2]);g.add(h);
  g.scale.setScalar(.7);return {g:g,helice:h};
}
var aviaoParado=aviaozinho();aviaoParado.g.position.set(99,1.5,18);world.add(aviaoParado.g);
boxes.push([97,101,15,22]);
var aviaoAcro=aviaozinho();S.add(aviaoAcro.g);
(function mata(){
  /* fora da área onde se anda: só enfeite, um único desenho por tipo */
  var n=60,d=new THREE.Object3D();
  for(var t=1;t<=4;t++){
    var im=new THREE.InstancedMesh(geoModelo(MODELOS['arv'+t]),matModelo,n);
    for(var i=0;i<n;i++){
      var lado=rnd()<.5?-1:1;
      d.position.set(lado<0?-(272+rnd()*18):(122+rnd()*48),-.1,-150+rnd()*205);
      d.rotation.y=rnd()*6.28;d.scale.setScalar(1.4+rnd()*.9);d.updateMatrix();im.setMatrixAt(i,d.matrix);
    }
    im.frustumCulled=false;world.add(im);
  }
})();
[[-52,71],[-37,86],[-21,73],[22,87],[41,72],[63,84],[-66,79],[-78,20],[-111,22],[-80,-19]].forEach(function(p,i){
  enfeite('pedra'+(1+i%3),p[0],p[1],.9+(i%3)*.25,i*1.7,.02);
});
[[-78,17],[-76.5,-17],[-111,18]].forEach(function(p,i){enfeite('toco',p[0],p[1],1.3,i*2);});
[-18,-14,-10,10,14,18].forEach(function(x){enfeite('cone',x,-101,1.2);});
[[94,14],[94,22],[104,14],[104,22]].forEach(function(p){enfeite('cone',p[0],p[1],1);});
[[24,-39.7,0],[25.2,-39.7,.3],[-89,-22,.2],[-87.7,-22.4,.8],[86,27,0],[87.3,27.2,.5]].forEach(function(p){
  enfeite('caixa',p[0],p[1],1.15,p[2],.57);
  boxes.push([p[0]-.6,p[0]+.6,p[1]-.6,p[1]+.6]);
});

/* ---------- Pista de Teste (canto nordeste) ---------- */
(function pistaTeste(){
  var X=94,Z1=-92,Z2=-164;
  function contorno(r,c){ /* y da forma = -z do mundo */
    c.moveTo(X+r,-Z1);c.lineTo(X+r,-Z2);c.absarc(X,-Z2,r,0,Math.PI,false);
    c.lineTo(X-r,-Z1);c.absarc(X,-Z1,r,Math.PI,Math.PI*2,false);return c;
  }
  var forma=contorno(14,new THREE.Shape());forma.holes.push(contorno(6,new THREE.Path()));
  var asf=C(0x3a3d43,.95),piso=new THREE.Mesh(new THREE.ShapeGeometry(forma,20),asf);
  piso.rotation.x=-Math.PI/2;piso.position.y=.06;piso.receiveShadow=false;world.add(piso);
  groundPlane(8,26,asf,64,-83,.05);groundPlane(20,8,asf,74,-92,.055); /* acesso saindo da rua */
  for(var z=-96;z>=-160;z-=8)groundPlane(.3,3,C(0xf4f4f0,.7),104,z,.08);
  groundPlane(8,1.2,C(0xffffff,.7),104,-100,.09);
  [-108,-119,-130,-141,-152].forEach(function(z,i){enfeite('cone',84+(i%2?1.8:-1.8),z,1.2);});
  [99,109].forEach(function(x){var q=CYL(.25,.3,6,C(0x22262c,.5),10);q.position.set(x,3,-98);world.add(q);boxes.push([x-.3,x+.3,-98.3,-97.7]);});
  var placa=new THREE.Mesh(new THREE.BoxGeometry(10.5,1.8,.3),
    [C(0x222),C(0x222),C(0x222),C(0x222),new THREE.MeshStandardMaterial({map:signTex('PISTA DE TESTE','#10233f','#ffc21c'),roughness:.55}),C(0x222)]);
  placa.position.set(104,6,-98);world.add(placa);
  addVehicle(carModel(0,0xd83a34),91,-96,Math.PI);
  addVehicle(carModel(1,0xf2b01e),97,-96,Math.PI);
  addVehicle(carModel(2,0x2477c9),94,-108,Math.PI);
})();

