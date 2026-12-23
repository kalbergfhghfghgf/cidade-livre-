/* Pastinha: animais/ — nuvens do céu e bandos de pássaros.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* Nuvens e pássaros */
var clouds=[];
for(var ci=0;ci<16;ci++){
  var cloud=new THREE.Group(),cm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,transparent:true,opacity:.92});
  for(var cj=0;cj<5;cj++){var puff=SPH(3+rnd()*4,cm);puff.scale.y=.48;
    puff.position.set(cj*4.2-8,rnd()*1.6,rnd()*4-2);puff.castShadow=false;cloud.add(puff);}
  cloud.position.set(-190+rnd()*390,62+rnd()*34,-190+rnd()*340);
  S.add(cloud);clouds.push(cloud);
}
var birds=[];
function birdFlock(cx,cy,cz,radius,speed,n){
  var flock={cx:cx,cy:cy,cz:cz,r:radius,sp:speed,items:[]};
  for(var i=0;i<n;i++){
    var b=new THREE.Group(),bm=C(i%3?0x2b3440:0xf4f4f4,.8);
    var body=SPH(.22,bm);body.scale.set(.8,.7,1.9);b.add(body);
    var beak=new THREE.Mesh(new THREE.ConeGeometry(.09,.42,8),C(0xf2b01e,.6));
    beak.rotation.x=Math.PI/2;beak.position.z=.55;b.add(beak);
    var wings=[];
    [-1,1].forEach(function(s){
      var pivot=new THREE.Group();pivot.position.set(s*.16,.08,0);
      var wing=BX(1.15,.045,.42,bm);wing.position.x=s*.58;pivot.add(wing);
      b.add(pivot);wings.push(pivot);
    });
    b.userData.wings=wings;S.add(b);
    flock.items.push({g:b,off:i*.55,back:Math.floor(i/2)*1.7,side:(i%2?1:-1)*Math.ceil(i/2)*1.35});
  }
  birds.push(flock);
}
birdFlock(0,34,86,58,.10,9);
birdFlock(-30,42,-45,72,-.075,7);
birdFlock(88,38,-30,46,.12,6);

