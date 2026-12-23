/* Pastinha: missoes/policia-e-defesa/ — operação policial completa:
   emergência -> sirenes na delegacia -> portão abre -> viaturas pelas
   ruas com giroflex/sirene espacial -> cutscene pulável da chegada ->
   desembarque -> equipes em cobertura atirando nos alienígenas ->
   fim da emergência -> retorno à delegacia. Vale para o meteoro da
   Cidade Nova e para a invasão da prefeitura, sem duplicar sistemas. */
(function(){
'use strict';
var P=window.CL_POLICIA;
P.emergencia=null;P.cena=false;
var tiros=[],botaoPular=null;
function radio(nome,texto){
  P.beepRadio();
  toast('📻 '+nome+': '+texto,4200);
  if(window.CL_VOZES_GRAVADAS)CL_VOZES_GRAVADAS.falar(nome,texto,null,null);
}
function aliensVivos(){
  var lista=[];
  if(typeof meteoroAliens!=='undefined')
    meteoroAliens.forEach(function(a){if(a.hp>0&&!a.morto)lista.push({a:a,tipo:'meteoro'});});
  if(window.CL_V84&&CL_V84.invasoresPrefeitura)
    CL_V84.invasoresPrefeitura.forEach(function(a){
      if(a.hp>0&&!a.morto)lista.push({a:a,tipo:'prefeitura'});});
  return lista;
}
function rotaPara(local,volta){
  var destino=local==='prefeitura'?[-222,9]:[-196,11];
  var rota=[[-64,16],[-64,2],[-92,1.8],[-128,1.8],[-162,2],[-182,5],destino];
  return volta?rota.slice().reverse().concat([[-73,16]]):rota; /* v8.7: garagem recuada */
}
P.chamarEmergencia=function(local){
  if(P.emergencia||mode!=='play')return false;
  P.emergencia={local:local,fase:'mobilizando',t:0,radioFeito:{}};
  P.portaoAlvo=1;
  P.viaturas.slice(0,2).forEach(function(v){v.giroflex=true;v.portasAbertas=1;});
  P.policiais.forEach(function(p){
    if(p.viaturaIdx>=0){p.estado='embarcar';p.hp=100;}
  });
  radio('Policial Ramos',
    'Central, emergência alienígena confirmada. Todas as viaturas, avancem!');
  setTimeout(function(){
    radio('Policial Carla',
      'Viaturas a caminho. Mantenham as famílias longe da área de combate.');
  },2600);
  toast('🚨 Emergência! A polícia está saindo da delegacia!',4600);
  beep(880,.18,'square');
  return true;
};
function posicaoBanco(v,idx){
  var fx=Math.sin(v.heading),fz=Math.cos(v.heading);
  var rx=Math.cos(v.heading),rz=-Math.sin(v.heading);
  var assentos=[[-.42,.35],[.42,.35],[0,-.85]];
  var a=assentos[idx%3];
  return {x:v.g.position.x+fx*a[1]+rx*a[0],
          z:v.g.position.z+fz*a[1]+rz*a[0]};
}
function sentarOcupantes(v){
  v.ocupantes.forEach(function(p,i){
    var pos=posicaoBanco(v,i);
    p.g.position.set(pos.x,.2,pos.z);p.baseY=.2;
    p.g.rotation.y=v.heading;p.mv=false;p.sentado=true;
  });
}
function dirigir(v,dt,posJogador){
  if(!v.rota||v.rotaIdx>=v.rota.length){v.velocidade=0;return true;}
  var alvo=v.rota[v.rotaIdx];
  /* faixa própria por viatura para não bater uma na outra */
  var tx=alvo[0],tz=alvo[1]+(v===P.viaturas[1]?3.2:0);
  var dx=tx-v.g.position.x,dz=tz-v.g.position.z,d=Math.hypot(dx,dz);
  if(d<3.2){v.rotaIdx++;return v.rotaIdx>=v.rota.length;}
  var desejado=Math.atan2(dx,dz);
  var diff=Math.atan2(Math.sin(desejado-v.heading),Math.cos(desejado-v.heading));
  v.heading+=clamp(diff,-dt*1.5,dt*1.5);
  var alvoVel=Math.abs(diff)>.55?5.5:13.5;
  /* respeita jogador e gente na frente */
  var frenteX=v.g.position.x+Math.sin(v.heading)*6;
  var frenteZ=v.g.position.z+Math.cos(v.heading)*6;
  if(dist2(frenteX,frenteZ,posJogador.x,posJogador.z)<4.5)alvoVel=0;
  NPCS.forEach(function(n){
    if(dist2(frenteX,frenteZ,n.g.position.x,n.g.position.z)<3.4)alvoVel=0;
  });
  var antes=v.velocidade;
  v.velocidade+=(alvoVel-v.velocidade)*Math.min(1,dt*1.7);
  if(antes>8&&v.velocidade<4&&!v._freou){v._freou=true;P.somPneu();}
  if(v.velocidade>7)v._freou=false;
  v.g.position.x+=Math.sin(v.heading)*v.velocidade*dt;
  v.g.position.z+=Math.cos(v.heading)*v.velocidade*dt;
  v.g.rotation.y=v.heading;
  sentarOcupantes(v);
  return false;
}
function mostrarBotaoPular(){
  if(botaoPular)return;
  botaoPular=document.createElement('button');
  botaoPular.textContent='Pular cena da polícia ⏭';
  botaoPular.style.cssText='position:fixed;right:18px;bottom:92px;z-index:9998;'+
    'background:#10233f;color:#fff;border:2px solid #ffd978;border-radius:999px;'+
    'padding:12px 18px;font:800 15px system-ui,sans-serif';
  botaoPular.addEventListener('click',function(){encerrarCena();});
  document.body.appendChild(botaoPular);
}
function encerrarCena(){
  P.cena=false;dialogueLock=false;
  if(botaoPular){botaoPular.remove();botaoPular=null;}
}
function iniciarChegada(){
  var e=P.emergencia;e.fase='desembarcar';e.t=0;
  P.viaturas.slice(0,2).forEach(function(v){v.velocidade=0;v.portasAbertas=1;});
  P.somPorta();
  P.policiais.forEach(function(p){
    if(p.viaturaIdx>=0){p.estado='desembarcar';p.sentado=false;p.baseY=0;}
  });
  var pos=window.CL_V84.posJogador||{x:0,z:0};
  var destino=e.local==='prefeitura'?[-222,9]:[-196,11];
  if(dist2(pos.x,pos.z,destino[0],destino[1])<78&&!currentLine){
    P.cena=true;dialogueLock=true;mostrarBotaoPular();
    toast('🚓 A polícia chegou! Equipes Alfa e Bravo em posição!',4600);
  }
  radio('Cabo Silva','Equipe Alfa posicionada. Cobertura pronta, podem avançar!');
  setTimeout(function(){
    radio('Sargento Costa','Equipe Bravo em posição. Fogo somente nos alienígenas!');
  },2400);
}
function pontosCobertura(local){
  if(local==='prefeitura')
    return [[-226,-6],[-224,0],[-226,7],[-220,-10],[-219,4],[-221,12]];
  return [[-198,-8],[-196,2],[-198,12],[-192,-13],[-191,7],[-194,17]];
}
function traco(de,para){
  var geo=new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(de.x,1.55,de.z),new THREE.Vector3(para.x,1.45,para.z)]);
  var linha=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0xffd978}));
  S.add(linha);tiros.push({linha:linha,vida:.1});
}
function combate(t,dt){
  var vivos=aliensVivos();
  if(!vivos.length){iniciarRetorno();return;}
  var coberturas=pontosCobertura(P.emergencia.local);
  P.policiais.forEach(function(p,i){
    if(p.viaturaIdx<0||p.hp<=0)return;
    var alvo=null,bd=1e9;
    vivos.forEach(function(item){
      var d=dist2(p.g.position.x,p.g.position.z,
        item.a.g.position.x,item.a.g.position.z);
      if(d<bd){bd=d;alvo=item;}
    });
    if(!alvo)return;
    var cobertura=coberturas[i%coberturas.length];
    /* troca de cobertura de vez em quando, em equipe */
    if(!p.cobertura||(p.trocaCobertura=(p.trocaCobertura||0)-dt)<=0){
      p.cobertura=[cobertura[0]+(Math.random()*3-1.5),
                   cobertura[1]+(Math.random()*3-1.5)];
      p.trocaCobertura=4+Math.random()*4;
    }
    var distCob=dist2(p.g.position.x,p.g.position.z,p.cobertura[0],p.cobertura[1]);
    p.atirando=false;
    if(bd>26||distCob>1.2){
      P.moverPara(p,p.cobertura[0],p.cobertura[1],bd>26?4.6:3.2,dt);
      p.atirando=bd<30;
    }else{
      p.mv=false;
      p.g.rotation.y=Math.atan2(alvo.a.g.position.x-p.g.position.x,
        alvo.a.g.position.z-p.g.position.z);
      p.atirando=true;
    }
    p.tiroCd-=dt;
    if(p.atirando&&bd<38&&p.tiroCd<=0){
      p.tiroCd=1.05+Math.random()*.75;
      traco(p.g.position,alvo.a.g.position);beep(1180,.06,'square');
      if(Math.random()<.74){
        if(alvo.tipo==='meteoro')meteoroAcertarAlien(alvo.a,9,false);
        else CL_V84.acertarPrefeitura(alvo.a,9);
      }
      /* reação: alienígena revida e o policial busca outra cobertura */
      if(Math.random()<.16){
        p.hp-=7;p.trocaCobertura=0;
        if(p.hp<=25){p.hp=25;p.cobertura=null;
          toast('🚓 '+p.name+' recuou para cobertura!',2600);}
      }
    }
  });
}
function iniciarRetorno(){
  var e=P.emergencia;if(!e||e.fase==='retornando')return;
  e.fase='retornar-embarcar';e.t=0;encerrarCena();
  radio('Policial Ramos','Área segura. Bom trabalho, equipes. Retornem à delegacia.');
  setTimeout(function(){
    radio('Policial Carla','Emergência encerrada. Viaturas retornando para a delegacia.');
  },2400);
  P.viaturas.slice(0,2).forEach(function(v){v.portasAbertas=1;});
  P.policiais.forEach(function(p){
    if(p.viaturaIdx>=0){p.estado='retornar-embarcar';p.atirando=false;}
  });
}
function encerrarEmergencia(){
  P.emergencia=null;P.portaoAlvo=0;encerrarCena();
  P.viaturas.slice(0,2).forEach(function(v){
    v.giroflex=false;v.portasAbertas=0;v.velocidade=0;v.ocupantes=[];
  });
  P.policiais.forEach(function(p,i){
    if(p.viaturaIdx>=0){
      p.estado='delegacia';p.sentado=false;p.baseY=0;p.atirando=false;
      p.g.position.set(P.base.x+11+(i%4)*2.2,0,P.base.z-6+Math.floor(i/4)*7);
    }
  });
  toast('★ Polícia de volta à delegacia. Cidade segura!',4200);
}
P.atualizarOperacao=function(t,dt,posJogador){
  for(var ti=tiros.length-1;ti>=0;ti--){
    tiros[ti].vida-=dt;
    if(tiros[ti].vida<=0){S.remove(tiros[ti].linha);
      tiros[ti].linha.geometry.dispose();tiros.splice(ti,1);}
  }
  /* detecção automática também (sem depender só dos gatilhos) */
  if(!P.emergencia&&mode==='play'&&bootDone){
    if(state.prefeituraMissao===1&&!state.prefeituraCirculo&&aliensVivos().length)
      P.chamarEmergencia('prefeitura');
    else if(state.meteoroMissao===1&&!state.meteoroCirculo&&aliensVivos().length)
      P.chamarEmergencia('meteoro');
  }
  var e=P.emergencia;
  if(e){
    e.t+=dt;
    if(e.fase==='mobilizando'){
      var prontos=0;
      P.policiais.forEach(function(p){
        if(p.viaturaIdx<0)return;
        var v=P.viaturas[p.viaturaIdx];
        var lado=p.name.length%2?1:-1;
        var portaX=v.g.position.x+Math.cos(v.heading)*1.8*lado;
        var portaZ=v.g.position.z-Math.sin(v.heading)*1.8*lado;
        if(P.moverPara(p,portaX,portaZ,4.4,dt)){
          if(v.ocupantes.indexOf(p)<0)v.ocupantes.push(p);
          p.estado='viatura';prontos++;
        }
      });
      if(prontos>=6||e.t>9){
        P.somPorta();
        P.viaturas.slice(0,2).forEach(function(v){
          v.portasAbertas=0;v.rota=rotaPara(e.local,false);v.rotaIdx=0;
          v.ocupantes=P.policiais.filter(function(p){
            return p.viaturaIdx===P.viaturas.indexOf(v);});
          sentarOcupantes(v);
        });
        e.fase='indo';e.t=0;
      }
    }else if(e.fase==='indo'){
      var chegou=true;
      P.viaturas.slice(0,2).forEach(function(v){
        if(!dirigir(v,dt,posJogador))chegou=false;
      });
      if(chegou||e.t>75)iniciarChegada();
    }else if(e.fase==='desembarcar'){
      var coberturas=pontosCobertura(e.local),todos=true;
      P.policiais.forEach(function(p,i){
        if(p.viaturaIdx<0)return;
        var c=coberturas[i%coberturas.length];
        if(!P.moverPara(p,c[0],c[1],4.6,dt))todos=false;
      });
      if(P.cena){
        var v0=P.viaturas[0].g.position;
        var ang=t*.22;
        cam.position.set(v0.x+Math.cos(ang)*13,5.2,v0.z+Math.sin(ang)*13);
        look.set(v0.x,1.4,v0.z);cam.lookAt(look);
        if(e.t>7)encerrarCena();
      }
      if(todos||e.t>8){
        e.fase='combate';e.t=0;encerrarCena();
        P.viaturas.slice(0,2).forEach(function(v){v.portasAbertas=0;});
        P.policiais.forEach(function(p){
          if(p.viaturaIdx>=0)p.estado='combate';});
      }
    }else if(e.fase==='combate'){
      combate(t,dt);
    }else if(e.fase==='retornar-embarcar'){
      var prontos2=0;
      P.policiais.forEach(function(p){
        if(p.viaturaIdx<0)return;
        var v=P.viaturas[p.viaturaIdx];
        if(P.moverPara(p,v.g.position.x+1.8,v.g.position.z,4.4,dt)){
          p.estado='viatura';prontos2++;
        }
      });
      if(prontos2>=6||e.t>9){
        P.somPorta();
        P.viaturas.slice(0,2).forEach(function(v){
          v.portasAbertas=0;v.rota=rotaPara(e.local,true);v.rotaIdx=0;
          sentarOcupantes(v);
        });
        e.fase='retornando';e.t=0;
      }
    }else if(e.fase==='retornando'){
      var voltou=true;
      P.viaturas.slice(0,2).forEach(function(v){
        if(!dirigir(v,dt,posJogador))voltou=false;
      });
      if(voltou||e.t>75){
        /* estaciona certinho na garagem */
        P.viaturas[0].g.position.set(P.base.x+9,0,P.base.z-5);
        P.viaturas[1].g.position.set(P.base.x+9,0,P.base.z);
        P.viaturas.slice(0,2).forEach(function(v){
          v.heading=Math.PI/2;v.g.rotation.y=v.heading;});
        encerrarEmergencia();
      }
    }
  }
  P.atualizarViaturas(t,dt,posJogador);
  P.atualizarPoliciais(t,dt,posJogador);
};
if(window.CL_V84)CL_V84.registrarAtualizacao(function(t,dt,pos){
  P.atualizarOperacao(t,dt,pos);
});
})();
