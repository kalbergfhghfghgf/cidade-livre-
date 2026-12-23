/* Pastinha: falas-cutscenes-missoes/ — marcador da missão e concluir missão.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* ---------- Missões ---------- */
var beacon=new THREE.Mesh(new THREE.CylinderGeometry(1.55,1.55,13,24,1,true),
  new THREE.MeshBasicMaterial({color:0xff7a1a,transparent:true,opacity:.075,side:THREE.FrontSide,depthWrite:false}));
beacon.position.y=6.5;S.add(beacon);
var beaconRing=new THREE.Mesh(new THREE.TorusGeometry(2.1,.13,10,36),
  new THREE.MeshBasicMaterial({color:0xff7a1a}));
beaconRing.rotation.x=Math.PI/2;beaconRing.position.y=.18;S.add(beaconRing);
/* triângulo laranjado da missão, apontando para o centro exato do círculo */
var beaconTri=new THREE.Mesh(new THREE.ConeGeometry(.62,1.25,4),
  new THREE.MeshBasicMaterial({color:0xff7a1a}));
beaconTri.rotation.x=Math.PI;beaconTri.position.y=4.6;S.add(beaconTri);
function setBeacon(m){
  beacon.position.x=m.x;beacon.position.z=m.z;
  beaconRing.position.x=m.x;beaconRing.position.z=m.z;
  beaconTri.position.x=m.x;beaconTri.position.z=m.z;
  beacon.visible=beaconRing.visible=beaconTri.visible=true;
}
function hideBeacon(){beacon.visible=beaconRing.visible=beaconTri.visible=false;}
function startMission(i,showIntro){
  var m=MISSIONS[i];if(!m)return;
  state.missionProgress=0;
  if(m.collectBeach)coins.forEach(function(c){if(c.beach){c.got=false;c.g.visible=true;}});
  if(m.targets)targets.forEach(function(t){t.down=false;t.g.rotation.set(0,0,0);t.g.position.y=1.65;});
  setBeacon(m);
  setHud();
  if(showIntro){
    state.introFor=i;save();
    say(m.intro,P[ctrl],true,function(){verDestino(m.x,m.z);});
  }
}
function completeMission(){
  var m=currentMission();if(!m||completingMission)return;
  completingMission=true;
  beep(880,.18);setTimeout(function(){beep(1174,.22);},140);
  var finished=state.mission;
  say(m.done,P[ctrl],true,function(){
    completingMission=false;
    state.money+=m.reward; /* recompensa só depois da conversa */
    if(finished>=MISSIONS.length-1){
      state.done=true;hideBeacon();save();setHud();
      toast('🏆 Você completou todas as '+MISSIONS.length+' missões! +R$ '+m.reward,5200);
    }else{
      toast('✅ Missão completa! +R$ '+m.reward,3400);
      state.mission=finished+1;save();setHud();
      startMission(state.mission,true);
    }
  });
}
function checkRetroMission(){
  var m=currentMission();
  if(!m||mode!=='play'||currentLine||dialogueLock||completingMission)return;
  if(m.flag==='imovel'&&state.props.length>=PROPERTIES.length)completeMission();
}
if(currentMission()){
  var m0=currentMission();
  setBeacon(m0);
}else hideBeacon();

