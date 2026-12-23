/* Pastinha: cidade-e-ruas/ — carros, motos, moedas, alvos e arma no chão.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* ---------- Veículos: carros e motos dirigíveis ---------- */
/* sedã do trânsito e da loja: modelo POLYGON, com a pintura na cor pedida */
function carroPolygon(col){
  var M0=MODELOS.carro,g=new THREE.Group(),wheels=[];
  var lata=peca(M0.lata),pintura=peca(M0.pintura,new THREE.MeshStandardMaterial({color:col,roughness:.3,metalness:.4}));
  var vidro=peca(M0.vidro,new THREE.MeshStandardMaterial({color:0x6fb6d9,roughness:.08,metalness:.4,transparent:true,opacity:.6}));
  vidro.castShadow=false;g.add(lata,pintura,vidro);
  M0.rodas.forEach(function(r){
    var pivot=new THREE.Group();pivot.position.set(r.o[0],r.o[1],r.o[2]);pivot.add(peca(r));g.add(pivot);wheels.push(pivot);
  });
  var casca=new THREE.Group();casca.add(g);g.scale.setScalar(1.12);
  return {g:casca,wheels:wheels,kind:'car',type:0,heading:0,speed:0,mx:24,ac:16};
}
function carModel(type,col){
  if(type===0)return carroPolygon(col);
  var g=new THREE.Group(),wheels=[];
  var paint=new THREE.MeshStandardMaterial({color:col,roughness:.24,metalness:.55});
  var paintDark=new THREE.MeshStandardMaterial({color:new THREE.Color(col).multiplyScalar(.72).getHex(),roughness:.3,metalness:.5});
  var glass=new THREE.MeshStandardMaterial({color:0x6fb6d9,roughness:.08,metalness:.4,transparent:true,opacity:.88});
  var chrome=new THREE.MeshStandardMaterial({color:0xd7dde3,roughness:.22,metalness:.85});
  var black=C(0x171a1f,.72);
  var L=type===1?4.8:type===2?5.3:4.6,Wd=type===2?2.18:1.98;
  /* carroceria em camadas: saia, corpo, capô inclinado e porta-malas */
  var skirt=BX(Wd*.96,.34,L*.96,black);skirt.position.y=.42;g.add(skirt);
  var body=BX(Wd,.62,L,paint);body.position.y=.78;g.add(body);
  var hood=BX(Wd*.92,.3,1.25,paint);hood.position.set(0,.98,L/2-.55);hood.rotation.x=.1;g.add(hood);
  var trunk=BX(Wd*.94,.34,.95,paint);trunk.position.set(0,1.0,-L/2+.42);trunk.rotation.x=-.06;g.add(trunk);
  [-1,1].forEach(function(sd){
    var fender=BX(.16,.5,L*.8,paintDark);fender.position.set(sd*(Wd/2+.02),.72,0);g.add(fender);
    /* portas com friso, maçaneta e linha de corte */
    [-.62,.78].forEach(function(z){
      var line=BX(.035,.56,.035,black);line.position.set(sd*(Wd/2+.11),.82,z);g.add(line);
      var handle=BX(.05,.06,.34,chrome);handle.position.set(sd*(Wd/2+.12),1.02,z+.42);g.add(handle);
    });
    var trim=BX(.04,.09,L*.86,chrome);trim.position.set(sd*(Wd/2+.11),.58,0);g.add(trim);
    var mirrorArm=BX(.3,.06,.06,black);mirrorArm.position.set(sd*(Wd/2+.16),1.42,.95);g.add(mirrorArm);
    var mirror=BX(.1,.24,.34,paint);mirror.position.set(sd*(Wd/2+.34),1.44,.95);g.add(mirror);
  });
  /* cabine com vidros, colunas e interior */
  var cabinH=type===2?1.08:.8,cabinL=type===2?3.5:2.35;
  var interior=BX(Wd*.78,cabinH*.8,cabinL*.92,C(0x2a2e35,.9));
  interior.position.set(0,1.12+cabinH*.32,-.28);g.add(interior);
  [-1,1].forEach(function(sd){
    var seat=BX(.52,.62,.18,C(0x3d434d,.9));seat.position.set(sd*.42,1.42,.28);seat.rotation.x=-.16;g.add(seat);
  });
  var wheelIn=new THREE.Mesh(new THREE.TorusGeometry(.27,.045,10,24),black);
  wheelIn.position.set(-.42,1.42,.78);wheelIn.rotation.x=.5;g.add(wheelIn);
  var cabin=BX(Wd*.84,cabinH,cabinL,glass);
  cabin.position.set(0,1.12+cabinH/2,-.28);g.add(cabin);
  var windshield=BX(Wd*.8,cabinH*1.02,.08,glass);
  windshield.position.set(0,1.14+cabinH/2,-.28+cabinL/2+.12);
  windshield.rotation.x=-.42;g.add(windshield);
  var rearGlass=BX(Wd*.8,cabinH*.92,.08,glass);
  rearGlass.position.set(0,1.14+cabinH/2,-.28-cabinL/2-.1);
  rearGlass.rotation.x=.38;g.add(rearGlass);
  [-1,1].forEach(function(sd){[1,-1].forEach(function(fb){
    var arch=SPH(.58,paint);arch.scale.set(.42,.72,1.25);
    arch.position.set(sd*Wd/2,.72,fb*(L/2-.82));g.add(arch);
  });});
  var roof=BX(Wd*.88,.13,cabinL*.94,paint);
  roof.position.set(0,1.16+cabinH,-.28);g.add(roof);
  [-1,1].forEach(function(sd){
    [.95,-.28,-1.35].forEach(function(z){
      if(type!==2&&z===-1.35)z=-1.28;
      var pillar=BX(.09,cabinH,.11,paintDark);
      pillar.position.set(sd*Wd*.43,1.12+cabinH/2,z);g.add(pillar);
    });
  });
  /* frente: grade, faróis, para-choque e placa */
  var grille=BX(Wd*.52,.3,.1,black);grille.position.set(0,.78,L/2+.04);g.add(grille);
  for(var gi=-2;gi<=2;gi++){var bar=BX(.07,.26,.04,chrome);
    bar.position.set(gi*.19,.78,L/2+.1);g.add(bar);}
  [-1,1].forEach(function(sd){
    var hl=BX(.46,.24,.1,new THREE.MeshStandardMaterial({color:0xfff6c9,emissive:0xffdf8a,emissiveIntensity:.85,roughness:.18}));
    hl.position.set(sd*Wd*.36,.86,L/2+.05);g.add(hl);
    var lens=SPH(.13,new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xfff0b8,emissiveIntensity:1,roughness:.12}));
    lens.scale.z=.45;lens.position.set(sd*Wd*.36,.86,L/2+.12);g.add(lens);
    var fog=SPH(.09,new THREE.MeshStandardMaterial({color:0xfff2b0,emissive:0xffd95e,emissiveIntensity:.6}));
    fog.position.set(sd*Wd*.38,.5,L/2+.08);g.add(fog);
    var tl=BX(.5,.2,.09,new THREE.MeshStandardMaterial({color:0xc1272d,emissive:0x7a0f14,emissiveIntensity:.65,roughness:.25}));
    tl.position.set(sd*Wd*.35,.9,-L/2-.04);g.add(tl);
  });
  var bumperF=BX(Wd*1.0,.3,.24,paintDark);bumperF.position.set(0,.42,L/2+.08);g.add(bumperF);
  var bumperR=BX(Wd*1.0,.3,.24,paintDark);bumperR.position.set(0,.42,-L/2-.08);g.add(bumperR);
  var plate=BX(.72,.24,.04,C(0xf4f7fa,.5));plate.position.set(0,.46,-L/2-.22);g.add(plate);
  var exhaust=CYL(.07,.07,.34,chrome,12);exhaust.rotation.x=Math.PI/2;
  exhaust.position.set(Wd*.32,.3,-L/2-.2);g.add(exhaust);
  if(type===1){
    var spoiler=BX(Wd,.11,.55,black);spoiler.position.set(0,1.5,-L/2+.18);g.add(spoiler);
    [-1,1].forEach(function(sd){var leg=BX(.12,.52,.12,black);
      leg.position.set(sd*.72,1.2,-L/2+.18);g.add(leg);});
    var stripe=BX(.62,.04,L*.92,C(0xf4f7fa,.35));stripe.position.set(0,1.14,0);g.add(stripe);
  }
  /* rodas com pneu, aro e raios */
  [[-1,1],[1,1],[-1,-1],[1,-1]].forEach(function(sd){
    var pivot=new THREE.Group();pivot.position.set(sd[0]*Wd/2,.44,sd[1]*(L/2-.82));
    var tire=new THREE.Mesh(new THREE.TorusGeometry(.34,.145,14,28),C(0x111317,.92));
    tire.rotation.y=Math.PI/2;tire.castShadow=false;pivot.add(tire);
    var disc=CYL(.27,.27,.24,C(0x9aa3ab,.35),20);disc.rotation.z=Math.PI/2;pivot.add(disc);
    var hub=CYL(.21,.21,.3,chrome,18);hub.rotation.z=Math.PI/2;pivot.add(hub);
    for(var sp=0;sp<5;sp++){
      var spoke=BX(.32,.07,.3,black);
      spoke.rotation.x=sp*Math.PI*2/5;pivot.add(spoke);
    }
    g.add(pivot);wheels.push(pivot);
  });
  return {g:g,wheels:wheels,kind:'car',type:type,heading:0,speed:0,
    mx:type===1?31:type===2?20:24,ac:type===1?21:type===2?12:16};
}
function motoModel(col){
  var g=new THREE.Group(),wheels=[];
  var paint=new THREE.MeshStandardMaterial({color:col,roughness:.3,metalness:.3});
  var tank=SPH(.42,paint);tank.scale.set(.85,.72,1.65);tank.position.set(0,1.02,.25);g.add(tank);
  var seat=BX(.52,.2,1.25,C(0x181c22,.8));seat.position.set(0,1.08,-.72);g.add(seat);
  var frame=BX(.34,.34,2.2,C(0x2b3038,.5));frame.position.set(0,.68,-.1);g.add(frame);
  var fork=CYL(.055,.055,1.55,C(0xb9c2ca,.3),10);fork.rotation.x=.42;fork.position.set(0,.95,1.18);g.add(fork);
  var bars=CYL(.045,.045,1.05,C(0x2b3038,.45),10);bars.rotation.z=Math.PI/2;bars.position.set(0,1.48,1.02);g.add(bars);
  var light=SPH(.19,new THREE.MeshStandardMaterial({color:0xfff2b0,emissive:0xffd95e,emissiveIntensity:.8}));
  light.position.set(0,1.18,1.38);g.add(light);
  [1.28,-1.25].forEach(function(z){
    var pivot=new THREE.Group();pivot.position.set(0,.48,z);
    var tire=new THREE.Mesh(new THREE.TorusGeometry(.42,.13,12,26),C(0x15171b,.85));
    tire.rotation.y=Math.PI/2;tire.castShadow=false;pivot.add(tire);
    var hub=CYL(.16,.16,.18,C(0xd7dde3,.3),14);hub.rotation.z=Math.PI/2;pivot.add(hub);
    g.add(pivot);wheels.push(pivot);
  });
  return {g:g,wheels:wheels,kind:'moto',type:0,heading:0,speed:0,mx:29,ac:20};
}
var vehicles=[];
function addVehicle(v,x,z,heading){
  if(v.hp==null)v.hp=100;
  v.g.position.set(x,0,z);v.heading=heading;v.g.rotation.y=heading;
  S.add(v.g);vehicles.push(v);return v;
}
/* v8.6 — carros estacionados bonitinhos e organizados junto ao
   meio-fio, em vagas alinhadas um atrás do outro. O centro fica a
   3,8 m do centro da rua: o carro cabe na faixa de estacionamento,
   não invade a calçada (rota dos NPCs em ±6,2 m) nem bloqueia a
   pista de passagem. Faixas brancas desenham cada vaga no asfalto. */
var vagaMat=C(0xf4f4f0,.7);
function desenharVaga(x,z,heading,moto){
  var comp=moto?3.2:5.6,larg=moto?1.7:2.7,vertical=Math.abs(Math.sin(heading))<.5;
  if(vertical){
    groundPlane(.16,comp,vagaMat,x-larg/2,z,.045);
    groundPlane(.16,comp,vagaMat,x+larg/2,z,.045);
    groundPlane(larg,.16,vagaMat,x,z-comp/2,.045);
    groundPlane(larg,.16,vagaMat,x,z+comp/2,.045);
  }else{
    groundPlane(comp,.16,vagaMat,x,z-larg/2,.045);
    groundPlane(comp,.16,vagaMat,x,z+larg/2,.045);
    groundPlane(.16,larg,vagaMat,x-comp/2,z,.045);
    groundPlane(.16,larg,vagaMat,x+comp/2,z,.045);
  }
}
function estacionarOrganizado(v,x,z,heading){
  v.estacionadoOrganizado=true;v.vaga={x:x,z:z,heading:heading};
  desenharVaga(x,z,heading,v.kind==='moto');
  return addVehicle(v,x,z,heading);
}
/* fileira leste da rua x=0 e fileira oeste da rua x=-32 */
estacionarOrganizado(carModel(0,0xd83a34),3.8,14,0);
estacionarOrganizado(carModel(0,0x1593c9),3.8,20.5,0);
estacionarOrganizado(carModel(0,0xf4f4f4),-3.8,52,Math.PI);
estacionarOrganizado(carModel(2,0x2477c9),-28.2,-14,Math.PI);
estacionarOrganizado(carModel(0,0x6d5df0),-28.2,-20.5,Math.PI);
estacionarOrganizado(carModel(0,0xe67e22),-28.2,14,Math.PI);
estacionarOrganizado(carModel(0,0x1d9e75),35.8,-46,0);
estacionarOrganizado(carModel(1,0xf2b01e),35.8,14,0);
estacionarOrganizado(carModel(0,0x8a3ffc),35.8,20.5,0);
/* fileira da rua z=32, junto à calçada sul */
estacionarOrganizado(carModel(0,0x3f9e4d),-52,35.8,Math.PI/2);
estacionarOrganizado(carModel(0,0xd83a6b),-45.5,35.8,Math.PI/2);
/* motos em vaginhas próprias, alinhadas também */
estacionarOrganizado(motoModel(0xd83a34),3.8,-14,0);
estacionarOrganizado(motoModel(0x2477c9),28.2,44,Math.PI);
estacionarOrganizado(motoModel(0x181c22),-35.8,-44,0);
/* NPC/jogador a pé nunca atravessa carro: empurrão orientado pelo
   retângulo do veículo (comprimento x largura), não só um círculo.
   Chamado pelo collide() para quem está a pé. */
function desviarDeVeiculos(pos,raio){
  var bateu=false;
  for(var i=0;i<vehicles.length;i++){
    var v=vehicles[i];
    if(typeof drv!=='undefined'&&v===drv)continue;
    if(!v.g.visible)continue;
    var dx=pos.x-v.g.position.x,dz=pos.z-v.g.position.z;
    if(dx*dx+dz*dz>36)continue;
    var sh=Math.sin(v.heading),ch=Math.cos(v.heading);
    var lon=dx*sh+dz*ch,lat=dx*ch-dz*sh;
    var meiaLon=(v.kind==='moto'?1.55:2.55)+raio;
    var meiaLat=(v.kind==='moto'?.55:1.18)+raio;
    if(Math.abs(lon)<meiaLon&&Math.abs(lat)<meiaLat){
      var penLon=meiaLon-Math.abs(lon),penLat=meiaLat-Math.abs(lat);
      if(penLat<penLon)lat=(lat<0?-1:1)*meiaLat;
      else lon=(lon<0?-1:1)*meiaLon;
      pos.x=v.g.position.x+lon*sh+lat*ch;
      pos.z=v.g.position.z+lon*ch-lat*sh;
      bateu=true;
    }
  }
  return bateu;
}
var dealerCars=[addVehicle(carModel(1,0x6d5df0),42,25.8,Math.PI/2),
                addVehicle(carModel(0,0x1593c9),54,25.8,Math.PI/2)];
dealerCars.forEach(function(v){v.locked=true;v.dealer=true;});
/* Sem carros andando sozinhos: o jogo fica mais leve no celular */

/* Moedas */
var coins=[],coinMat=new THREE.MeshStandardMaterial({color:0xffc21c,emissive:0x7a5200,roughness:.25,metalness:.45});
function addCoin(x,z,beach){
  var piv=new THREE.Group();piv.position.set(x,1.25,z);
  var cn=peca(MODELOS.moeda,coinMat);cn.scale.setScalar(1.8);piv.add(cn);S.add(piv);
  coins.push({g:piv,got:false,beach:!!beach});
}
[[-32,-52],[0,-42],[32,-20],[-58,0],[-16,0],[12,32],[52,32],[64,8],[-64,42],[0,52],[32,58],[-42,-32],[42,-58],[70,-32],[70,20]].forEach(function(p){addCoin(p[0],p[1],false);});
[[-48,76],[-28,80],[-8,76],[12,80],[32,76],[52,80]].forEach(function(p){addCoin(p[0],p[1],true);});
[[84,-42],[90,-20],[84,4],[106,24]].forEach(function(p){addCoin(p[0],p[1],false);});

/* Alvos da loja de armas (treino, sem machucar ninguém) */
var targets=[];
[-7,0,7].forEach(function(off,i){
  var crate=BX(1.25,1.25,1.25,M(grain('#9a6b3d',500,.14,2),.9));
  crate.position.set(16+off,.63,-38.8);world.add(crate);boxes.push([15.3+off,16.7+off,-39.5,-38.1]);
  var can=CYL(.3,.3,.78,C([0xd83a34,0xf2b01e,0x2477c9][i],.4),18);
  can.position.set(16+off,1.65,-38.8);world.add(can);
  targets.push({g:can,down:false,x:16+off,z:-38.8});
});

/* Arma para pegar no chão, em frente à Loja de Armas */
var weaponPickup={x:11,z:-38.8};
var pickupGun=makePistol(2.1);pickupGun.position.set(weaponPickup.x,1.35,weaponPickup.z);
pickupGun.rotation.y=.7;S.add(pickupGun);
var pickupRing=new THREE.Mesh(new THREE.TorusGeometry(1.05,.09,10,32),
  new THREE.MeshBasicMaterial({color:0xffc21c}));
pickupRing.rotation.x=Math.PI/2;pickupRing.position.set(weaponPickup.x,.16,weaponPickup.z);S.add(pickupRing);
var pickupLight=new THREE.PointLight(0xffc21c,.9,9);
pickupLight.position.set(weaponPickup.x,2,weaponPickup.z);S.add(pickupLight);

