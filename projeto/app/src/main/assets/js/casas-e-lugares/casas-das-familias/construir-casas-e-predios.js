/* Pastinha: casas/ — como construir casas e prédios do bairro.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* Prédios e casas */
var facadeCache={};
function building(x,z,w,d,h,base,trim,roofCol){
  var key=base+trim;
  if(!facadeCache[key])facadeCache[key]=facadeTex(base,trim);
  var wall=new THREE.MeshStandardMaterial({map:facadeCache[key],roughness:.82});
  var roof=C(roofCol||0x6d6f73,.92);
  var geo=new THREE.BoxGeometry(w,h,d),uv=geo.attributes.uv;
  for(var f=0;f<6;f++){var su=(f<2?d:w)/7,sv=h/7;if(f===2||f===3){su=1;sv=1;}
    for(var k=0;k<4;k++){var i=f*4+k;uv.setXY(i,uv.getX(i)*su,uv.getY(i)*sv);}}
  var m=new THREE.Mesh(geo,[wall,wall,roof,roof,wall,wall]);
  m.position.set(x,h/2,z);m.castShadow=false;m.receiveShadow=false;world.add(m);
  boxes.push([x-w/2,x+w/2,z-d/2,z+d/2]);
  var ac=BX(1.5,.7,1.5,C(0x9fa3a6,.8));ac.position.set(x+w*.22,h+.35,z-d*.18);world.add(ac);
  return m;
}
function house(x,z,w,d,h,base,roofCol){
  var wall=new THREE.MeshStandardMaterial({map:houseTex(base),roughness:.9});
  var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),wall);
  m.position.set(x,h/2,z);m.castShadow=false;m.receiveShadow=false;world.add(m);
  var roof=new THREE.Mesh(new THREE.ConeGeometry(Math.max(w,d)*.74,2.4,4),M(roofTex('#'+roofCol.toString(16).padStart(6,'0')),.92));
  roof.rotation.y=Math.PI/4;roof.scale.set(w/Math.max(w,d),1,d/Math.max(w,d));
  roof.position.set(x,h+1.2,z);roof.castShadow=false;world.add(roof);
  var door=BX(1.25,2.25,.14,C(0x5b3a22,.8));door.position.set(x,1.13,z+d/2+.08);world.add(door);
  boxes.push([x-w/2,x+w/2,z-d/2,z+d/2]);
}
var specialBlocks={'-16,48':1,'16,-16':1,'-16,16':1,'-48,-48':1,'-16,-48':1,'16,-48':1,'48,-48':1,'-48,-16':1,'-16,-16':1,'48,-16':1,'-48,16':1,'16,16':1,'48,16':1,'-48,48':1,'16,48':1,'48,48':1};
var palettes=[['#d9c3a5','#8a6a4a'],['#b8c4c9','#5a6a72'],['#cbb59a','#7a5c3e'],['#aebfa5','#5c7052'],['#e0cfa8','#96783f'],['#cfa79b','#7d5148'],['#d6cfc0','#7a7264'],['#b5a48e','#6b5844']];
[-48,-16,16,48].forEach(function(bx){[-48,-16,16,48].forEach(function(bz){
  if(specialBlocks[bx+','+bz])return;
  if(rnd()<.42){var p=pick(palettes);building(bx,bz,14.6,14.6,11+rnd()*14,p[0],p[1]);}
  else{[[-4.7,-4.7],[4.7,-4.7],[-4.7,4.7],[4.7,4.7]].forEach(function(o){
    var pp=pick(palettes);house(bx+o[0],bz+o[1],7.6,7.6,4.6+rnd()*1.6,pp[0],pick([0xb5533c,0x7a4a32,0x51606e,0x8a5a2b]));
  });}
});});

