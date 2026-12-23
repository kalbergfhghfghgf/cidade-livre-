/* Pastinha: personagens/policia/ — policiais táticos com o modelo
   OFICIAL fornecido pelo Kma (GLB 1,4 MB, esqueleto de 58 ossos,
   animações originais Idle/Calm Idle/Walk/Calm Walk/Fire/Fire Idle/
   Fire Walk). Sem corrida no arquivo: correr usa o Walk original em
   ritmo mais rápido, no mesmo esqueleto. Ramos/Carla viram
   comandantes na delegacia, sem duplicar sistema. */
(function(){
'use strict';
var P=window.CL_POLICIA;
P.policiais=[];
var nomes=[
  ['Cabo Silva','Equipe Alfa',0],['Soldado Prado','Equipe Alfa',0],
  ['Soldado Nunes','Equipe Alfa',0],['Sargento Costa','Equipe Bravo',1],
  ['Soldado Reis','Equipe Bravo',1],['Soldado Melo','Equipe Bravo',1],
  ['Soldado Vieira','Patrulha',-1],['Soldado Ramos Filho','Patrulha',-1]
];
nomes.forEach(function(def,i){
  var g=new THREE.Group();
  var reserva=new THREE.Group();
  var corpo=BX(.55,1.05,.34,C(0x263238,.7));corpo.position.y=1.05;reserva.add(corpo);
  var cabeca=SPH(.27,C(0xc98d64,.65));cabeca.position.y=1.82;reserva.add(cabeca);
  var capacete=SPH(.32,C(0x1d3557,.55));capacete.scale.y=.62;capacete.position.y=1.98;reserva.add(capacete);
  g.add(reserva);
  var x=P.base.x+11+(i%4)*2.2,z=P.base.z-6+Math.floor(i/4)*7;
  if(def[2]<0){x=-16+i*18;z=-28+i*8;} /* patrulha na rua */
  g.position.set(x,0,z);g.rotation.y=Math.PI/2;S.add(g);
  if(window.CL_MODELOS3D)
    window.CL_MODELOS3D.registrar('policial',g,reserva,{altura:1.86,largura:1});
  var p={g:g,name:def[0],equipe:def[1],viaturaIdx:def[2],d:{role:'policia'},
    ph:i*1.37,seedOff:i*.91,mv:false,talkUntil:0,baseY:0,hp:100,
    estado:def[2]<0?'patrulha':'delegacia',alvo:null,espera:i*.7,
    tiroCd:Math.random(),cobertura:null,home:[x,z],sentado:false};
  P.policiais.push(p);
  if(window.CL_V84)CL_V84.personagens.push(p);
});
/* comandantes existentes reposicionados na delegacia */
NPCS.forEach(function(n){
  if(n.name==='Policial Ramos'){
    n.g.position.set(P.base.x+10.5,0,P.base.z-2);n.g.rotation.y=Math.PI/2;
    n.funcao='Comandante da delegacia';P.comandanteRamos=n;
  }
  if(n.name==='Policial Carla'){
    n.g.position.set(P.base.x+10.5,0,P.base.z+3);n.g.rotation.y=Math.PI/2;
    n.funcao='Comandante de operações';P.comandanteCarla=n;
  }
});
var rotasPatrulha=[
  [[-16,-28],[16,-28],[16,4],[-16,4],[-48,4],[-48,-28]],
  [[48,-28],[48,4],[16,28],[-16,28],[-16,-4],[16,-28]]
];
function moverPara(p,x,z,vel,dt){
  var dx=x-p.g.position.x,dz=z-p.g.position.z,d=Math.hypot(dx,dz);
  if(d<.45){p.mv=false;return true;}
  var passo=Math.min(d,vel*dt);
  var nx=p.g.position.x+dx/d*passo,nz=p.g.position.z+dz/d*passo;
  /* não atravessa parede/carro: colisão do jogo empurra de volta */
  var pos={x:nx,z:nz};
  if(typeof collide==='function')collide(pos,.42,false);
  p.g.position.x=pos.x;p.g.position.z=pos.z;
  p.g.rotation.y=Math.atan2(dx,dz);p.mv=true;p.velocidade=vel;
  return d<.8;
}
function animar(p,t,dt,posJogador){
  var perto=dist2(p.g.position.x,p.g.position.z,posJogador.x,posJogador.z)<130;
  p.g.visible=perto||p.estado==='combate'||p.estado==='viatura';
  if(!p.g.visible)return;
  var u=p.g.userData;
  if(u.mixer&&window.CL_MODELOS3D){
    var anim='idle',ritmo=1;
    if(p.sentado)anim='idle';
    else if(p.atirando&&p.mv){anim='fire-walk';ritmo=1;}
    else if(p.atirando){anim='fire-idle';ritmo=1;}
    else if(p.mv&&p.velocidade>3.4){anim='run';ritmo=1.85;}
    else if(p.mv){anim=p.estado==='patrulha'?'patrulha':'walk';ritmo=1.05;}
    window.CL_MODELOS3D.tocarAnimacao(p.g,anim,false,ritmo);
    u.mixer.update(dt);
  }
  p.g.position.y=p.baseY||0;
}
P.moverPara=moverPara;
P.atualizarPoliciais=function(t,dt,posJogador){
  P.policiais.forEach(function(p,i){
    if(p.estado==='patrulha'){
      var rota=rotasPatrulha[i%2];
      if(p.espera>0){p.espera-=dt;p.mv=false;}
      else{
        var alvo=rota[p.rotaIdx||0];
        if(moverPara(p,alvo[0],alvo[1],1.55,dt)){
          p.rotaIdx=((p.rotaIdx||0)+1)%rota.length;p.espera=1.2;
        }
      }
    }else if(p.estado==='delegacia'){
      p.mv=false;
      p.g.rotation.y=Math.PI/2+Math.sin(t*.5+p.ph)*.18;
    }
    animar(p,t,dt,posJogador);
  });
};
})();
