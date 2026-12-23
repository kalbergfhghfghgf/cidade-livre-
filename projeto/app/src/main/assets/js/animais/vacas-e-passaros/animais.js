/* Pastinha: animais/ — vacas da fazenda (cachorros removidos na v8.1).
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
var animals=[];
function makeAnimal(kind,col,x,z,range){
  var g=new THREE.Group(),big=kind==='vaca';
  var body=SPH(big?.95:.42,C(col,.9));body.scale.set(.85,.78,1.45);
  body.position.y=big?1.25:.58;g.add(body);
  if(big)[[-.4,.2],[.35,-.5],[.1,.75]].forEach(function(sp){
    var patch=SPH(.42,C(0x3a2e26,.95));patch.scale.set(.5,.6,1);
    patch.position.set(sp[0],1.35,sp[1]);g.add(patch);});
  var head=SPH(big?.48:.3,C(col,.9));head.position.set(0,big?1.55:.78,big?1.35:.62);g.add(head);
  var snout=SPH(big?.3:.17,C(0xd9c9b8,.85));
  snout.scale.z=1.25;snout.position.set(0,big?1.42:.7,big?1.78:.88);g.add(snout);
  [-1,1].forEach(function(sd){
    var ear=new THREE.Mesh(new THREE.ConeGeometry(big?.2:.11,big?.42:.3,10),C(col,.9));
    ear.position.set(sd*(big?.42:.18),big?2.0:1.08,big?1.25:.55);
    ear.rotation.z=-sd*(big?.8:.25);ear.castShadow=false;g.add(ear);
    var eye=SPH(.045,C(0x141414,.3));eye.position.set(sd*(big?.24:.13),big?1.66:.86,big?1.72:.86);g.add(eye);
  });
  var legs=[];
  [[-1,1],[1,1],[-1,-1],[1,-1]].forEach(function(sd){
    var leg=CYL(big?.15:.075,big?.13:.065,big?1.05:.52,C(col,.92),10);
    var pivot=new THREE.Group();
    pivot.position.set(sd[0]*(big?.48:.24),big?1.02:.52,sd[1]*(big?.78:.38));
    leg.position.y=-(big?1.05:.52)/2;
    pivot.add(leg);g.add(pivot);legs.push(pivot);
  });
  var tail=CYL(.045,.03,big?.95:.55,C(col,.9),8);
  tail.position.set(0,big?1.35:.72,big?-1.35:-.62);tail.rotation.x=.8;g.add(tail);
  g.position.set(x,0,z);S.add(g);
  animals.push({g:g,kind:kind,cx:x,cz:z,r:range,ang:rnd()*6.28,sp:.35+rnd()*.3,
    tail:tail,legs:legs,head:head,ph:rnd()*6});
}
makeAnimal('vaca',0xf4f1ea,-98,-6,5);
makeAnimal('vaca',0xe8dcc8,-88,5,4.5);
makeAnimal('vaca',0xf4f1ea,-103,6,4);
function entityByKey(key,current){
  if(key==='current')return current;
  for(var i=0;i<P.length;i++)if(P[i].d.key===key)return P[i];
  for(var j=0;j<NPCS.length;j++)if(NPCS[j].name===key)return NPCS[j];
  if(window.CL_VIDA_BAIRRO)
    for(var m=0;m<CL_VIDA_BAIRRO.moradores.length;m++)
      if(CL_VIDA_BAIRRO.moradores[m].name===key)return CL_VIDA_BAIRRO.moradores[m];
  if(typeof pedestres!=='undefined')
    for(var k=0;k<pedestres.length;k++)if(pedestres[k].name===key)return pedestres[k];
  if(typeof meteoroAtores!=='undefined')
    for(var q=0;q<meteoroAtores.length;q++)if(meteoroAtores[q].name===key)return meteoroAtores[q];
  if(typeof meteoroAliens!=='undefined')
    for(var z=0;z<meteoroAliens.length;z++)if(meteoroAliens[z].name===key)return meteoroAliens[z];
  if(window.CL_V84)
    for(var v=0;v<CL_V84.personagens.length;v++)
      if(CL_V84.personagens[v].name===key)return CL_V84.personagens[v];
  if(typeof aliens!=='undefined')
    for(var a=0;a<aliens.length;a++)if(aliens[a].name===key)return aliens[a];
  return current;
}

