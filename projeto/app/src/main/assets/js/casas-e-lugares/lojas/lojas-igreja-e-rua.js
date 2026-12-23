/* Pastinha: cidade-e-ruas/ — lojas, igrejinha, concessionária, árvores, postes e semáforos.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* Lojas e lugares (interativos) */
var PLACES=[];
function shopBuilding(x,z,w,d,h,base,sign,bg,fg,awningCol){
  building(x,z,w,d,h,base,'#ffffff');
  var s=new THREE.Mesh(new THREE.BoxGeometry(Math.min(w-1,15),2.3,.35),
    [C(0x222222),C(0x222222),C(0x222222),C(0x222222),new THREE.MeshStandardMaterial({map:signTex(sign,bg,fg),roughness:.55,emissive:0x222222}),C(0x222222)]);
  s.position.set(x,h-1.5,z+d/2+.22);s.castShadow=false;world.add(s);
  var aw=BX(w*.82,.22,3.1,C(awningCol,.85));aw.position.set(x,3.35,z+d/2+1.45);aw.rotation.x=.22;world.add(aw);
  var glass=new THREE.Mesh(new THREE.BoxGeometry(w*.68,2.7,.16),
    new THREE.MeshStandardMaterial({color:0x9fd8f2,roughness:.12,metalness:.25,transparent:true,opacity:.82}));
  glass.position.set(x,1.55,z+d/2+.1);world.add(glass);
  var door=BX(1.7,2.8,.2,C(0x2b2f36,.5));door.position.set(x+w*.34,1.4,z+d/2+.13);world.add(door);
}
function addPlace(id,name,x,z,ix,iz,type){
  PLACES.push({id:id,name:name,x:x,z:z,ix:ix,iz:iz,type:type||id});
}
/* Igrejinha do bairro: pequena e proporcional, cruz e placa legível.
   Porta virada para a calçada (z+), alinhada com a saída dos irmãos e com o
   Pastor Daniel no círculo dele ao lado da porta. */
(function church(){
  var x=-16,z=17;
  building(x,z,8.4,7.6,4.2,'#f0e2c4','#8a6a3b',0x8a4a2e);
  var roof=new THREE.Mesh(new THREE.ConeGeometry(6.1,2.2,4),M(roofTex('#9c4a2e'),.9));
  roof.rotation.y=Math.PI/4;roof.scale.set(8.4/8.6,1,7.6/8.6);
  roof.position.set(x,5.3,z);roof.castShadow=false;world.add(roof);
  var ouro=C(0xffc21c,.4),v=BX(.18,1.15,.18,ouro),hz=BX(.68,.18,.18,ouro);
  v.position.set(x,6.95,z);hz.position.set(x,7.14,z);world.add(v);world.add(hz);
  var door=BX(1.6,2.6,.24,C(0x5b3a22,.8));door.position.set(x,1.3,z+3.92);world.add(door);
  var step=BX(2.6,.2,1,C(0xcfc7b4,.9));step.position.set(x,.1,z+4.45);world.add(step);
  var sign=new THREE.Mesh(new THREE.BoxGeometry(6.6,1.15,.3),
    [C(0x222),C(0x222),C(0x222),C(0x222),
     new THREE.MeshStandardMaterial({map:signTex('IGREJA SANTA CRUZ','#5b3a22','#ffd978'),roughness:.55}),C(0x222)]);
  sign.position.set(x,3.55,z+3.98);sign.castShadow=false;world.add(sign);
  [-6.4,6.4].forEach(function(o){tree(x+o,z+3.8,.85);}); /* v8.7: no jardim lateral, fora da calçada/porta */
})();
addPlace('igreja','Igreja Santa Cruz',-16,17,-16,24.6,'igreja');
shopBuilding(-48,-48,17,14.6,8,'#f2d7c9','BAR DO ZÉ','#3a1d12','#ffc21c',0xb5533c);
addPlace('bar','Bar do Zé',-48,-48,-48,-37.5);
shopBuilding(-16,-48,17,14.6,8,'#d9ead3','MERCADO SANTA CRUZ','#14532d','#ffffff',0x1d9e75);
addPlace('mercado','Mercado Santa Cruz',-16,-48,-16,-37.5);
shopBuilding(16,-48,17,14.6,8,'#e8e2d4','LOJA DE ARMAS','#1c1f26','#ffc21c',0x333943);
addPlace('armas','Loja de Armas',16,-48,16,-37.5);
shopBuilding(48,-48,19,16,7,'#ffe9b8','LANCHONETE','#8a2b12','#ffffff',0xe67e22);
addPlace('lanche','Lanchonete',48,-48,48,-37.5);
shopBuilding(-48,-16,19,16,8,'#d6e4f0','OFICINA DO TONHO','#173a5e','#ffffff',0x2477c9);
addPlace('oficina','Oficina do Tonho',-48,-16,-48,-5.5);
shopBuilding(48,-16,19,16,8,'#f4c7c3','FARMÁCIA','#7a1730','#ffffff',0xd83a6b);
addPlace('farmacia','Farmácia',48,-16,48,-5.5);
shopBuilding(-48,16,19,16,9,'#e6e0f5','ACADEMIA FORÇA','#352a7a','#ffffff',0x6d5df0);
addPlace('academia','Academia Força',-48,16,-48,26.5);
shopBuilding(16,16,19,16,8,'#d6e4f0','POSTO SANTA CRUZ','#0d4d66','#ffffff',0x1593c9);
addPlace('posto','Posto Santa Cruz',16,16,16,26.5);
/* Concessionária com vitrine e carros dentro/fora */
shopBuilding(48,16,20,17,8,'#eef2f5','LOJA DE CARROS','#10233f','#ffc21c',0x10233f);
addPlace('carros','Loja de Carros',48,16,48,27);
shopBuilding(-48,48,19,16,8,'#ffe9b8','PADARIA PÃO QUENTE','#7a4a12','#ffffff',0xd9a441);
addPlace('padaria','Padaria Pão Quente',-48,48,-48,58.5);
shopBuilding(16,48,19,16,8,'#d9ead3','ESCOLA SANTA CRUZ','#245c38','#ffffff',0x2e8b57);
addPlace('escola','Escola Santa Cruz',16,48,16,58.5);
shopBuilding(48,48,19,16,9,'#f2d7c9','HOTEL DA PRAIA','#6b3410','#ffffff',0xc96a2b);
addPlace('hotel','Hotel da Praia',48,48,48,58.5);
[[-23,-38.6],[-9,-38.6]].forEach(function(sh){
  var shelf=BX(4.6,2.2,.8,C(0xe8e2d4,.8));shelf.position.set(sh[0],1.1,sh[1]);world.add(shelf);
  var prodCols=[0xd83a34,0xf2b01e,0x1d9e75,0x2477c9,0xe67e22,0x6d5df0];
  for(var r=0;r<3;r++)for(var cix=0;cix<6;cix++){
    var prod=BX(.58,.58,.5,C(prodCols[(r*6+cix)%6],.6));
    prod.position.set(sh[0]-1.9+cix*.76,.55+r*.68,sh[1]+.28);world.add(prod);
  }
  boxes.push([sh[0]-2.3,sh[0]+2.3,sh[1]-.45,sh[1]+.45]);
});
addPlace('praca','Praça Central',-16,-16,-16,-8,'praca');
addPlace('praia','Praia do Santa Cruz',0,82,0,76,'praia');
addPlace('aeroporto','Aeroporto do Bairro',92,-38,84,-38,'aeroporto');

/* Árvores, postes, bancos */
function tree(x,z,s){
  var n=Math.abs(Math.round(x*3+z*7)); /* escolhe o tipo pela posição */
  enfeite('arv'+(1+n%4),x,z,1.55*s,n*.7);
  boxes.push([x-.35,x+.35,z-.35,z+.35]);
}
/* v8.7: nenhuma árvore no asfalto, na esquina da calçada ou no caminho
   da praça. As 10 que ficavam a 1 m da pista (copa sobre a rua e tronco
   bloqueando a esquina) foram para praia/grama/delegacia; as da praça
   ficam nos quadrantes de grama, fora dos caminhos em cruz. */
[[-23.5,-23.5],[-8.5,-23.5],[-23.5,-8.5],[-8.5,-8.5],[-24,-11],[-8,-21],
 [-54,72],[-42,72],[54,-72],[42,-72],[-72,-42],[72,42],[-42,-72],[12,72],
 [-74,28.5],[72,-12]].forEach(function(p){tree(p[0],p[1],1+rnd()*.35);});
var lampBulbs=[];
ROADS.forEach(function(rx){ROADS.forEach(function(rz){
  var px=rx+5.35,pz=rz+5.35; /* v8.7: poste fora do asfalto, encostado no meio-fio */
  var pole=CYL(.09,.12,5.2,C(0x39404a,.55),10);pole.position.set(px,2.6,pz);world.add(pole);
  var arm=BX(1.5,.12,.12,C(0x39404a,.55));arm.position.set(px-.65,5.15,pz);world.add(arm);
  var bulb=SPH(.24,new THREE.MeshStandardMaterial({color:0xfff2b0,emissive:0xffd95e,emissiveIntensity:.55,roughness:.3}));
  bulb.position.set(px-1.3,5.02,pz);world.add(bulb);lampBulbs.push(bulb);
  boxes.push([px-.14,px+.14,pz-.14,pz+.14]);
});});
[[-21,-11],[-11,-21],[-21,-21],[-11,-11]].forEach(function(p){
  var seat=BX(2.6,.18,.75,M(grain('#8a5a34',400,.12,2),.9));seat.position.set(p[0],.62,p[1]);world.add(seat);
  var back=BX(2.6,.8,.14,seat.material);back.position.set(p[0],1.05,p[1]-.36);world.add(back);
  boxes.push([p[0]-1.3,p[0]+1.3,p[1]-.45,p[1]+.45]);
});

/* Semáforos, placas de pare, lixeiras e hidrantes */
var trafficLights=[];
function trafficLight(x,z,ry){
  var g=new THREE.Group();
  var pole=CYL(.09,.12,5.4,C(0x2e343c,.5),10);pole.position.y=2.7;g.add(pole);
  var box=BX(.52,1.35,.42,C(0x1d2127,.55));box.position.y=5.15;g.add(box);
  var cols=[0xd83a34,0xf2b01e,0x2ecc71],lamps=[];
  cols.forEach(function(col,i){
    var lamp=SPH(.155,new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.12,roughness:.3}));
    lamp.scale.z=.5;lamp.position.set(0,5.58-i*.43,.24);g.add(lamp);lamps.push(lamp);
  });
  g.position.set(x,0,z);g.rotation.y=ry;world.add(g);
  trafficLights.push(lamps);boxes.push([x-.2,x+.2,z-.2,z+.2]);
}
[[5.45,5.45,Math.PI],[-5.45,-5.45,0],[37.45,-26.55,Math.PI],[-26.55,37.45,0],[69.45,37.45,Math.PI],[-37.45,-69.45,0]].forEach(function(t){
  trafficLight(t[0],t[1],t[2]);
});
function stopSign(x,z,ry){
  var g=new THREE.Group();
  var pole=CYL(.06,.08,3.1,C(0x8a929c,.45),10);pole.position.y=1.55;g.add(pole);
  var sign=new THREE.Mesh(new THREE.CylinderGeometry(.72,.72,.07,8),
    [C(0xb91f1f,.5),new THREE.MeshStandardMaterial({map:signTex('PARE','#b91f1f','#ffffff'),roughness:.5}),C(0xb91f1f,.5)]);
  sign.rotation.x=Math.PI/2;sign.position.y=3.35;sign.castShadow=false;g.add(sign);
  g.position.set(x,0,z);g.rotation.y=ry;world.add(g);
}
[[5.3,-26.7,0],[-26.7,5.3,Math.PI/2],[37.3,5.3,Math.PI],[-5.3,37.3,-Math.PI/2]].forEach(function(t){
  stopSign(t[0],t[1],t[2]);boxes.push([t[0]-.16,t[0]+.16,t[1]-.16,t[1]+.16]);});
[[-10,-25.5],[25.8,6],[-42,25.2],[52,-25.2],[9.4,57.2],[-57.8,-25.5]].forEach(function(p2){
  var bin=CYL(.42,.36,1.05,C(0x2e7d46,.7),16);bin.position.set(p2[0],.53,p2[1]);world.add(bin);
  var lid=CYL(.46,.46,.12,C(0x256b3a,.7),16);lid.position.set(p2[0],1.1,p2[1]);world.add(lid);
  boxes.push([p2[0]-.45,p2[0]+.45,p2[1]-.45,p2[1]+.45]);
});
[[25.7,-7.5],[-25.7,24.5],[38,38.5]].forEach(function(p2){
  var hyd=CYL(.24,.3,.85,C(0xd83a34,.55),14);hyd.position.set(p2[0],.43,p2[1]);world.add(hyd);
  var cap=SPH(.24,C(0xf2b01e,.5));cap.position.set(p2[0],.92,p2[1]);world.add(cap);
  boxes.push([p2[0]-.32,p2[0]+.32,p2[1]-.32,p2[1]+.32]);
});
/* tampas de bueiro nas ruas */
ROADS.forEach(function(r){[-44,-12,20,52].forEach(function(p2){
  var mh=CYL(.55,.55,.018,C(0x2c2f34,.65),20);mh.position.set(r+1.6,.075,p2);world.add(mh);
});});

