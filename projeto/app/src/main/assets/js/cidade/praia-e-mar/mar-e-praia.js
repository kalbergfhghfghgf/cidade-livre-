/* Pastinha: cidade-e-ruas/ — mar, praia, píer e barcos.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* ---------- Mar, praia, píer, barcos ---------- */
groundPlane(230,17,chaoLiso(CHAO.areia,1),10,76,.01);
var waterTex=tex(256,256,function(x,w,h){
  var g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1593c9');g.addColorStop(1,'#0b5f9e');
  x.fillStyle=g;x.fillRect(0,0,w,h);x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=3;
  for(var i=0;i<26;i++){x.beginPath();var y=Math.random()*h;x.moveTo(Math.random()*80,y);
    x.bezierCurveTo(70,y-9,150,y+9,256,y-4);x.stroke();}
},16,5);
var sea=new THREE.Mesh(new THREE.PlaneGeometry(260,58),
  new THREE.MeshStandardMaterial({map:waterTex,roughness:.16,metalness:.12,transparent:true,opacity:.96}));
sea.rotation.x=-Math.PI/2;sea.position.set(10,.12,112);sea.receiveShadow=false;world.add(sea);
var foam=groundPlane(230,1.6,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.75}),10,84.6,.16);
for(var px=-3;px<=3;px+=1.5){var plank=BX(1.35,.22,22,M(grain('#8a623c',600,.14,3),.95));plank.position.set(px,.72,94);world.add(plank);}
for(var pz=85;pz<=104;pz+=4.6){[-3.4,3.4].forEach(function(px2){
  var post=CYL(.16,.16,1.7,C(0x6b4a2c,.95),10);post.position.set(px2,.15,pz);world.add(post);});}
var boats=[];
function boat(x,z,col){
  var g=new THREE.Group();
  var hull=BX(2.2,1,5.4,C(col,.55));hull.position.y=.55;g.add(hull);
  var bow=new THREE.Mesh(new THREE.ConeGeometry(1.1,2.2,4),C(col,.55));
  bow.rotation.x=Math.PI/2;bow.rotation.y=Math.PI/4;bow.scale.y=1;bow.position.set(0,.55,3.6);bow.castShadow=false;g.add(bow);
  var cabin=BX(1.6,1.1,1.8,C(0xf4f4f4,.5));cabin.position.set(0,1.45,-.5);g.add(cabin);
  var mast=CYL(.06,.06,4.6,C(0x8a623c,.8),8);mast.position.set(0,3.2,1);g.add(mast);
  var sail=new THREE.Mesh(new THREE.ConeGeometry(1.35,3.4,3),C(0xffffff,.85));
  sail.scale.z=.12;sail.position.set(.65,3.1,1);sail.castShadow=false;g.add(sail);
  g.position.set(x,.1,z);g.rotation.y=rnd()*3;world.add(g);boats.push(g);return g;
}
boat(-34,99,0xd83a34);boat(28,104,0x2477c9);boat(58,96,0xf2b01e);
[[-42,76,0xe64545],[-24,79,0x1593c9],[18,77,0xf2b01e],[38,80,0x1d9e75],[56,76,0x6d5df0]].forEach(function(u){
  var pole=CYL(.06,.06,2.7,C(0xf4f4f4,.6),8);pole.position.set(u[0],1.35,u[1]);world.add(pole);
  var umb=new THREE.Mesh(new THREE.ConeGeometry(2.3,.75,18),C(u[2],.85));
  umb.position.set(u[0],2.75,u[1]);umb.castShadow=false;world.add(umb);
  var towel=BX(1.5,.06,2.6,C(u[2],.95));towel.position.set(u[0]+1.6,.08,u[1]+.8);world.add(towel);
  boxes.push([u[0]-.16,u[0]+.16,u[1]-.16,u[1]+.16]);
});

