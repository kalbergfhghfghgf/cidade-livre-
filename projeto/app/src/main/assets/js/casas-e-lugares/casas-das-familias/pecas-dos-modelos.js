/* Pastinha: casas/ — peças dos modelos POLYGON e pistola.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* ---------- Modelos POLYGON (js/modelos.js) ---------- */
var matModelo=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82});
var matMorro=new THREE.MeshLambertMaterial({vertexColors:true,color:0xd4ffca,emissive:0x0c1c0b});
function geoModelo(d){
  if(!d||!d.p)return new THREE.BufferGeometry();
  if(d.geo)return d.geo;
  function bytes(t){var b=atob(t),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}
  var p=new Int16Array(bytes(d.p).buffer),c=bytes(d.c),pos=new Float32Array(p.length),col=new Float32Array(p.length);
  for(var i=0;i<p.length;i++)pos[i]=p[i]*d.s;
  for(var t=0;t<c.length/3;t++)for(var v=0;v<9;v++)col[t*9+v]=Math.pow(c[t*3+v%3]/255,2.2);
  var g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  g.setAttribute('color',new THREE.BufferAttribute(col,3));
  g.computeVertexNormals();d.geo=g;return g;
}
function peca(d,mat){var q=new THREE.Mesh(geoModelo(d),mat||matModelo);q.castShadow=false;q.receiveShadow=false;return q;}
function enfeite(nome,x,z,s,ry,y){
  var q=peca(MODELOS[nome]);q.position.set(x,y||0,z);q.scale.setScalar(s||1);q.rotation.y=ry||0;world.add(q);return q;
}
function makePistol(scale){
  var g=new THREE.Group();
  var metal=new THREE.MeshStandardMaterial({color:0x23272e,roughness:.35,metalness:.65});
  var grip=BX(.11,.34,.15,C(0x4a3220,.8));grip.position.set(0,-.14,-.02);grip.rotation.x=.28;g.add(grip);
  var body=BX(.12,.16,.58,metal);body.position.set(0,.02,.14);g.add(body);
  var barrel=CYL(.045,.045,.3,metal,12);barrel.rotation.x=Math.PI/2;barrel.position.set(0,.05,.52);g.add(barrel);
  var sight=BX(.035,.09,.05,metal);sight.position.set(0,.15,.38);g.add(sight);
  g.scale.setScalar(scale||1);
  return g;
}
