/* Pastinha: cidade-e-ruas/ — chão, ruas, faixas e praça central do bairro.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* ---------- Mundo: só o bairro, mas completo ---------- */
var boxes=[]; /* colisão [x1,x2,z1,z2] */
var ROADS=[-64,-32,0,32,64];
var world=new THREE.Group();S.add(world);
function groundPlane(w,d,mat,x,z,y){
  var q=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat);
  q.rotation.x=-Math.PI/2;q.position.set(x,y||0,z);q.receiveShadow=false;world.add(q);return q;
}
groundPlane(560,560,chaoLiso(CHAO.grama,1),10,10,-.08);
groundPlane(146,146,chaoLiso(CHAO.calcada,.95),0,0,-.02); /* calçadas/base do bairro */
ROADS.forEach(function(r){
  groundPlane(146,10,chaoLiso(CHAO.asfalto,.97),0,r,0);
  groundPlane(10,146,chaoLiso(CHAO.asfalto,.97),r,0,.005);
  /* meio-fio e linha de bordo da rua */
  [-5.15,5.15].forEach(function(off){
    [-70,-48,-16,16,48,70].forEach(function(seg){
      var len=Math.abs(seg)>60?6:22;
      var curb1=BX(len,.22,.32,C(0x9d9a8e,.92));curb1.position.set(seg,.1,r+off);world.add(curb1);
      var curb2=BX(.32,.22,len,C(0x9d9a8e,.92));curb2.position.set(r+off,.1,seg);world.add(curb2);
    });
    groundPlane(146,.24,C(0xe8e8e2,.75),0,r+off*.9,.028);
    groundPlane(.24,146,C(0xe8e8e2,.75),r+off*.9,0,.03);
  });
});
/* Faixas das ruas */
var dashMat=C(0xf7e9a0,.7),crossMat=C(0xf4f4f0,.7);
ROADS.forEach(function(r){
  for(var p=-70;p<=70;p+=6){
    if(ROADS.some(function(o){return Math.abs(p-o)<7;}))continue;
    var d1=groundPlane(2.6,.28,dashMat,p,r,.03);d1.castShadow=false;
    var d2=groundPlane(.28,2.6,dashMat,r,p,.035);d2.castShadow=false;
  }
});
ROADS.forEach(function(a){ROADS.forEach(function(b){
  for(var i=-2;i<=2;i++){groundPlane(.7,3.4,crossMat,a+i*1.5,b-6.4,.04);groundPlane(3.4,.7,crossMat,a-6.4,b+i*1.5,.04);}
});});

/* Praça central */
groundPlane(24,24,chaoLiso(CHAO.gramaPraca,1),-16,-16,.02);
groundPlane(3.4,24,chaoLiso(CHAO.caminho,.95),-16,-16,.045);
groundPlane(24,3.4,chaoLiso(CHAO.caminho,.95),-16,-16,.045);
(function fountain(){
  var base=CYL(2.5,2.8,.75,C(0xb9b2a2,.85),28);base.position.set(-16,.38,-16);world.add(base);
  var water=CYL(2.15,2.15,.16,new THREE.MeshStandardMaterial({color:0x35a7dd,roughness:.15,metalness:.1}),28);
  water.position.set(-16,.78,-16);world.add(water);
  var pillar=CYL(.28,.42,1.7,C(0xcac2ae,.85),16);pillar.position.set(-16,1.45,-16);world.add(pillar);
  var top=CYL(1.05,.75,.3,C(0xcac2ae,.85),22);top.position.set(-16,2.35,-16);world.add(top);
  boxes.push([-18.8,-13.2,-18.8,-13.2]);
})();

