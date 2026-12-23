/* Pastinha: casas/ — banco, Casa dos Irmãos, imóveis e pista colorida.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* ---------- Banco, Casa dos Irmãos, imóveis e pista colorida ---------- */
building(16,-16,17,14,10,'#e8eef4','#1d3557',0x2c4a6e);
(function bankSign(){
  var sign=new THREE.Mesh(new THREE.BoxGeometry(13,2.4,.36),
    [C(0x222),C(0x222),C(0x222),C(0x222),new THREE.MeshStandardMaterial({map:signTex('BANCO SANTA CRUZ','#1d3557','#ffc21c'),roughness:.5}),C(0x222)]);
  sign.position.set(16,6.4,-8.8);world.add(sign);
  var vault=CYL(2.1,2.1,.5,C(0x8a929c,.3),28);
  vault.rotation.x=Math.PI/2;vault.position.set(16,2.3,-8.85);world.add(vault);
})();
addPlace('banco','Banco Santa Cruz',16,-16,16,-6.2,'banco');

building(-16,48,14,11,5.2,'#f7e3b8','#b5533c',0x9c4a2e);
(function homeSign(){
  var sign=new THREE.Mesh(new THREE.BoxGeometry(10,1.7,.36),
    [C(0x222),C(0x222),C(0x222),C(0x222),new THREE.MeshStandardMaterial({map:signTex('CASA DOS IRMÃOS','#7a2e5e','#ffd978'),roughness:.5}),C(0x222)]);
  sign.position.set(-16,4.25,53.72);sign.castShadow=false;world.add(sign);
  var garden=BX(12,.25,1.8,C(0x3f8a3c,.95));garden.position.set(-16,.12,54.9);world.add(garden);
  var homeDoor=BX(1.8,2.9,.22,C(0x5b3a22,.8));homeDoor.position.set(-16,1.45,53.62);world.add(homeDoor);
  var knobH=SPH(.1,new THREE.MeshStandardMaterial({color:0xd7dde3,roughness:.3,metalness:.7}));
  knobH.position.set(-15.35,1.45,53.78);world.add(knobH);
  var homeStep=BX(3,.22,1.1,C(0xcfc7b4,.9));homeStep.position.set(-16,.11,54.25);world.add(homeStep);
  var path=BX(2.4,.1,2.6,C(0xcfc7b4,.95));path.position.set(-16,.06,55.6);world.add(path);
})();
addPlace('casa','Casa dos Irmãos',-16,48,-16,56.2,'casa');
var HOME={x:300,z:300};
(function buildHomeInterior(){
  var g=new THREE.Group();
  var floor=BX(30,.3,24,M(grain('#b07a45',900,.12,8),.85));floor.position.y=-.15;g.add(floor);
  var rug=BX(11,.08,7,C(0x7a2e5e,.95));rug.position.set(0,.05,1);g.add(rug);
  [[0,-12,30,.6],[0,12,30,.6],[-15,0,.6,24],[15,0,.6,24]].forEach(function(w){
    var wall=BX(w[2],7,w[3],M(grain('#f3e2c2',500,.06,6),.95));
    wall.position.set(w[0],3.5,w[1]);g.add(wall);
  });
  var sofa=BX(7,1.5,2.6,C(0x2477c9,.9));sofa.position.set(-5,1,4);g.add(sofa);
  var sofaBack=BX(7,2.2,.7,C(0x1c5a96,.9));sofaBack.position.set(-5,2,5.2);g.add(sofaBack);
  var tv=BX(6.4,3.6,.35,C(0x101418,.35));tv.position.set(-5,2.8,-4);g.add(tv);
  var screen=BX(5.9,3.1,.1,new THREE.MeshStandardMaterial({color:0x5fa8dd,emissive:0x1c4a6e,roughness:.2}));
  screen.position.set(-5,2.8,-3.8);g.add(screen);
  var table=CYL(2.3,2.3,.28,C(0x8a623c,.8),24);table.position.set(7,1.45,-3);g.add(table);
  var tableLeg=CYL(.22,.3,1.4,C(0x6d4a2a,.85),12);tableLeg.position.set(7,.7,-3);g.add(tableLeg);
  for(var ci=0;ci<5;ci++){
    var chair=BX(1.15,1.7,1.15,C(0xb5533c,.85));
    var ca=ci/5*Math.PI*2;
    chair.position.set(7+Math.cos(ca)*3.3,.85,-3+Math.sin(ca)*3.3);g.add(chair);
  }
  var counter=BX(9,2.1,2.4,C(0xe8eef4,.6));counter.position.set(9,1.05,8.5);g.add(counter);
  var fridge=BX(2.4,4.6,2.2,C(0xd7dde3,.35));fridge.position.set(13,2.3,8);g.add(fridge);
  [[-11,-8,0x0f9d6c],[-11,-2,0x2477c9],[-11,8,0x6d5df0]].forEach(function(bed){
    var b=BX(3.4,1,6,C(bed[2],.9));b.position.set(bed[0],.6,bed[1]);g.add(b);
    var pillow=BX(2.4,.45,1.4,C(0xffffff,.9));pillow.position.set(bed[0],1.25,bed[1]-2);g.add(pillow);
  });
  for(var fi=0;fi<4;fi++){
    var frame=BX(2.6,3.2,.18,C(0x8a623c,.7));frame.position.set(-9+fi*5.4,4.1,-11.6);g.add(frame);
    var photo=BX(2.1,2.7,.1,C([0xffd978,0x9fd8f2,0xf2a0b8,0x7be495][fi],.7));
    photo.position.set(-9+fi*5.4,4.1,-11.45);g.add(photo);
  }
  var lamp=new THREE.PointLight(0xffd9a0,1.25,42);lamp.position.set(0,6,0);g.add(lamp);
  var sign=new THREE.Mesh(new THREE.BoxGeometry(12,2.2,.3),
    [C(0x222),C(0x222),C(0x222),C(0x222),new THREE.MeshStandardMaterial({map:signTex('FAMÍLIA DOS IRMÃOS','#7a2e5e','#ffd978'),roughness:.55}),C(0x222)]);
  sign.scale.set(.82,.58,1);sign.position.set(0,6.35,-11.5);g.add(sign);
  var ceiling=BX(30,.3,24,M(grain('#f3ead8',300,.05,6),.95));ceiling.position.y=7.15;g.add(ceiling);
  var beam=BX(30,.5,.6,C(0x8a623c,.85));beam.position.set(0,6.8,0);g.add(beam);
  /* janelas com luz do dia nas paredes norte e sul */
  [[-9,-11.65],[9,-11.65],[-9,11.65],[9,11.65]].forEach(function(win){
    var frame=BX(3.4,3.2,.18,C(0xffffff,.7));frame.position.set(win[0],4,win[1]);g.add(frame);
    var glass=BX(3,2.8,.1,new THREE.MeshStandardMaterial({color:0xbfe3f7,emissive:0x6fa8c9,emissiveIntensity:.55,roughness:.15}));
    glass.position.set(win[0],4,win[1]+(win[1]<0?.08:-.08));g.add(glass);
    var crossV=BX(.12,2.8,.12,C(0xffffff,.7));crossV.position.set(win[0],4,win[1]+(win[1]<0?.14:-.14));g.add(crossV);
  });
  /* parede interna separando os quartos (vão de passagem no meio) */
  [[-8.2,-12,-4.2],[-8.2,2.2,12]].forEach(function(seg){
    var len=seg[2]-seg[1];
    var wall=BX(.45,7,len,M(grain('#eed9b8',500,.06,6),.95));
    wall.position.set(seg[0],3.5,(seg[1]+seg[2])/2);g.add(wall);
  });
  var mat=BX(3.2,.07,1.8,C(0xb5533c,.95));mat.position.set(0,.04,10.4);g.add(mat);
  var exitDoor=BX(2.1,3.4,.24,C(0x5b3a22,.8));exitDoor.position.set(0,1.7,11.62);g.add(exitDoor);
  var knob=SPH(.11,new THREE.MeshStandardMaterial({color:0xd7dde3,roughness:.3,metalness:.7}));
  knob.position.set(.75,1.7,11.42);g.add(knob);
  var exitSign=new THREE.Mesh(new THREE.BoxGeometry(3.4,1,.2),
    [C(0x222),C(0x222),C(0x222),C(0x222),C(0x222),new THREE.MeshStandardMaterial({map:signTex('SAIR','#0f7a4d','#ffffff'),roughness:.5})]);
  exitSign.position.set(0,4,11.55);g.add(exitSign);
  g.position.set(HOME.x,0,HOME.z);S.add(g);
})();
addPlace('saircasa','Sair da casa',HOME.x,HOME.z+10,HOME.x,HOME.z+9,'saircasa');

var PROPERTIES=[
 {id:'praia',name:'Casa da Praia',price:700,rent:45,x:23.5,z:57.2},
 {id:'praca',name:'Casa da Praça',price:550,rent:35,x:-20,z:-8.5},
 {id:'fazenda',name:'Fazenda dos Irmãos',price:1400,rent:110,x:-98,z:-19},
 {id:'aeroporto',name:'Casa do Aeroporto',price:950,rent:65,x:74,z:44}
];
var propertySigns={};
PROPERTIES.forEach(function(pr){
  var post=BX(.24,2.6,.24,C(0x7a5636,.9));post.position.set(pr.x,1.3,pr.z);world.add(post);
  var sign=new THREE.Mesh(new THREE.BoxGeometry(6.4,2.1,.3),
    [C(0x222),C(0x222),C(0x222),C(0x222),
     new THREE.MeshStandardMaterial({map:signTex('VENDE-SE '+pr.name.toUpperCase()+' R$ '+pr.price,'#0f7a4d','#ffffff'),roughness:.5}),C(0x222)]);
  sign.position.set(pr.x,3.1,pr.z);world.add(sign);
  propertySigns[pr.id]=sign;
  addPlace('prop_'+pr.id,pr.name,pr.x,pr.z,pr.x,pr.z,'prop_'+pr.id);
});

/* Pista grande e colorida de corrida (norte) */
groundPlane(16,72,chaoLiso(CHAO.asfalto,.95),0,-100,.012);
var TRACK={x:0,z:-140,rx:64,rz:30};
var raceCheckpoints=[];
(function buildTrack(){
  var colors=[0xe64545,0xf2b01e,0x2477c9,0x3f9e4d,0x8a3ffc,0xe67e22];
  for(var i=0;i<56;i++){
    var a=i/56*Math.PI*2,a2=(i+1)/56*Math.PI*2;
    var x1=TRACK.x+Math.cos(a)*TRACK.rx,z1=TRACK.z+Math.sin(a)*TRACK.rz;
    var x2=TRACK.x+Math.cos(a2)*TRACK.rx,z2=TRACK.z+Math.sin(a2)*TRACK.rz;
    var seg=BX(dist2(x1,z1,x2,z2)+.5,.22,13,C(colors[i%6],.72));
    seg.position.set((x1+x2)/2,.11,(z1+z2)/2);
    seg.rotation.y=-Math.atan2(z2-z1,x2-x1);world.add(seg);
    var curb=BX(dist2(x1,z1,x2,z2)+.5,.5,.7,C(i%2?0xffffff:0xe64545,.7));
    curb.position.set(TRACK.x+Math.cos(a)*(TRACK.rx+7),.25,TRACK.z+Math.sin(a)*(TRACK.rz+7));
    curb.rotation.y=seg.rotation.y;world.add(curb);
  }
  var inner=new THREE.Mesh(new THREE.CircleGeometry(1,40),chaoLiso(CHAO.grama,1));
  inner.scale.set(TRACK.rx-6,TRACK.rz-6,1);inner.rotation.x=-Math.PI/2;
  inner.position.set(TRACK.x,.03,TRACK.z);inner.receiveShadow=false;world.add(inner);
  [-8,8].forEach(function(off){
    var pole=CYL(.4,.5,11,C(0x22262c,.5),12);
    pole.position.set(off,5.5,TRACK.z+TRACK.rz);world.add(pole);
    boxes.push([off-.55,off+.55,TRACK.z+TRACK.rz-.55,TRACK.z+TRACK.rz+.55]);
  });
  var arch=new THREE.Mesh(new THREE.BoxGeometry(19,2.6,.5),
    [C(0x222),C(0x222),C(0x222),C(0x222),new THREE.MeshStandardMaterial({map:signTex('PISTA COLORIDA — CORRIDA','#d83a34','#ffffff'),roughness:.5}),C(0x222)]);
  arch.position.set(0,10.6,TRACK.z+TRACK.rz);world.add(arch);
  for(var cp=0;cp<6;cp++){
    var ca2=cp/6*Math.PI*2+Math.PI/2;
    var ring=new THREE.Mesh(new THREE.TorusGeometry(4.4,.42,12,30),
      new THREE.MeshBasicMaterial({color:colors[cp],transparent:true,opacity:.9}));
    ring.position.set(TRACK.x+Math.cos(ca2)*TRACK.rx,4.6,TRACK.z+Math.sin(ca2)*TRACK.rz);
    ring.rotation.y=-ca2;world.add(ring);
    raceCheckpoints.push({x:ring.position.x,z:ring.position.z,ring:ring});
  }
})();
addPlace('pista','Pista Colorida',0,TRACK.z+TRACK.rz,0,TRACK.z+TRACK.rz+4,'pista');

