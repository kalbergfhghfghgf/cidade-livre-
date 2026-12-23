/* Pastinha: camera-botoes-e-tela/mira/ — mira fácil (v8.5).
   Causa do bug antigo: assistência fraca, pitch calculado sem casar
   com a câmera no ombro e área de acerto pequena na tela. Aqui o
   alvo perto do centro gruda suave no retículo, o retículo fica
   vermelho e o tiro usa a mesma seleção generosa da tela. */
(function(){
'use strict';
var V=new THREE.Vector3();
function raioTela(fator,minimo){return Math.max(minimo,Math.min(W,H)*fator);}
function projetar(x,y,z){
  cam.updateMatrixWorld();V.set(x,y,z).project(cam);
  if(V.z>1||V.z<-1||V.x<-1.25||V.x>1.25||V.y<-1.25||V.y>1.25)return null;
  return {sx:V.x*W/2,sy:V.y*H/2,d:Math.hypot(V.x*W/2,V.y*H/2)};
}
function escolher(lista,p,raio){
  var melhor=null,md=raio;
  lista.forEach(function(item){
    if(!item||item.down||item.hp<=0||item.morto)return;
    var pos=item.g?item.g.position:item;
    var dist=Math.hypot(pos.x-p.x,pos.z-p.z);
    if(dist<.8||dist>68)return;
    var pr=projetar(pos.x,item.yMira||1.55,pos.z);
    if(pr&&pr.d<md){md=pr.d;melhor=item;melhor._miraDistTela=pr.d;}
  });
  return melhor;
}
function latinhas(){return targets.map(function(t){t.yMira=1.65;return t;});}
function aliensMeteoro(){
  return (typeof meteoroAliens!=='undefined'&&state.meteoroMissao===1)?
    meteoroAliens:[];
}
function aliensPrefeitura(){
  return (window.CL_V84&&CL_V84.invasoresPrefeitura&&
    state.prefeituraMissao===1&&!CL_V84.cena)?CL_V84.invasoresPrefeitura:[];
}
window.alvoNaMira=function(){
  return escolher(latinhas(),P[ctrl].g.position,raioTela(.34,130));
};
function alienGeneroso(lista,p,fx,fz){
  if(aiming)return escolher(lista,p,raioTela(.36,140));
  var best=null,bestDot=.68; /* sem mirar: cone bem generoso */
  lista.forEach(function(a){
    if(!a||a.hp<=0||a.morto)return;
    var dx=a.g.position.x-p.x,dz=a.g.position.z-p.z,d=Math.hypot(dx,dz);
    if(d>55||d<.1)return;
    var dot=(dx*fx+dz*fz)/d;
    if(dot>bestDot){bestDot=dot;best=a;}
  });
  return best;
}
window.meteoroAlienNaMira=function(p,fx,fz){
  return alienGeneroso(aliensMeteoro(),p.g.position,fx,fz);
};
if(window.CL_V84)CL_V84.alvoPrefeituraNaMira=function(p,fx,fz){
  return alienGeneroso(aliensPrefeitura(),p.g.position,fx,fz);
};
function alvoAssistencia(p){
  var todos=latinhas().concat(aliensMeteoro(),aliensPrefeitura());
  return escolher(todos,p,raioTela(.48,190));
}
window.CL_MIRA={alvoAssistencia:alvoAssistencia,ultimoAlvo:null};
window.cameraMira=function(dt){
  if(!aiming||drv||mode!=='play'||dialogueLock||rocketState||switchAnim)return;
  var g=P[ctrl].g,p=g.position;
  var alvo=alvoAssistencia(p);
  CL_MIRA.ultimoAlvo=alvo;
  if(alvo){
    var pos=alvo.g?alvo.g.position:alvo;
    var dx=pos.x-p.x,dz=pos.z-p.z;
    var yawAlvo=Math.atan2(-dx,-dz),dif=yawAlvo-camYaw;
    while(dif>Math.PI)dif-=Math.PI*2;
    while(dif<-Math.PI)dif+=Math.PI*2;
    if(Math.abs(dif)<.85)camYaw=angleLerp(camYaw,yawAlvo,dt*11);
    /* pitch exato para a fórmula da câmera abaixo: o alvo vai ao centro */
    var fx0=-Math.sin(camYaw),fz0=-Math.cos(camYaw);
    var camX=p.x-fx0*3.15+Math.cos(camYaw)*1.05;
    var camZ=p.z-fz0*3.15-Math.sin(camYaw)*1.05;
    var camY=g.userData.totalH+.42;
    var distCam=Math.max(3,Math.hypot(pos.x-camX,pos.z-camZ));
    var pitchAlvo=clamp(1.1+10*((alvo.yMira||1.55)-camY)/distCam,-1.4,3);
    aimPitch=lerp(aimPitch,pitchAlvo,dampK(11,dt));
  }
  var fx=-Math.sin(camYaw),fz=-Math.cos(camYaw);
  var rx=Math.cos(camYaw),rz=-Math.sin(camYaw);
  _v1.set(p.x-fx*3.15+rx*1.05,g.userData.totalH+.42,p.z-fz*3.15+rz*1.05);
  var clm=cameraClearance(_v2.set(p.x,1.6,p.z),_v1);
  if(clm<1){
    _v1.x=p.x+(_v1.x-p.x)*clm;
    _v1.z=p.z+(_v1.z-p.z)*clm;
    _v1.y=1.6+(_v1.y-1.6)*clm;
  }
  cam.position.copy(_v1);
  look.set(cam.position.x+fx*10,cam.position.y-1.1+aimPitch,cam.position.z+fz*10);
  cam.lookAt(look);
  g.rotation.y=camYaw+Math.PI;
  if(g.userData.elbows&&g.userData.elbows[1])g.userData.elbows[1].rotation.x=-.05;
  var noAlvo=alvoNaMira()||meteoroAlienNaMira(P[ctrl],fx,fz)||
    (window.CL_V84?CL_V84.alvoPrefeituraNaMira(P[ctrl],fx,fz):null);
  CL_MIRA.noAlvo=!!noAlvo;
  var ch=$('crosshair');
  ch.style.color=noAlvo?'#ff2d20':'#ffffff';
  ch.style.transform='translate(-50%,-50%) scale('+(noAlvo?1.38:1)+')';
  ch.style.textShadow=noAlvo?'0 0 12px #ff2d20,0 2px 4px #000':
    '0 0 8px #000,0 2px 4px #000';
};
})();
