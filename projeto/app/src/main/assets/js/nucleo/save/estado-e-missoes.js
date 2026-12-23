/* Pastinha: falas-cutscenes-missoes/ — save, estado do jogo e as 15 missões.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* ---------- Estado, missões e falas ---------- */
function defaultState(){
  return {money:300,coins:0,mission:0,weapon:false,ammo:0,vest:false,beachCoins:0,done:false,
    equipped:false,storySeen:false,soundOn:true,radioOn:true,moonSeen:false,props:[],wanted:0,
    familySeen:false,health:100,mag:12,quality:'Ultra',camMode:1,touchCam:true,ctrl:0,
    positions:null,ownedVehicles:[],coinsGot:[],targetsDown:[false,false,false],
    bankReadyAt:0,introFor:-1,missionProgress:0,
    meteoroVisto:false,meteoroMissao:0,meteoroOnda:1,meteoroRestantes:0,meteoroCirculo:false,
    moradoresFalecidos:[],esmolas:0,prefeituraMissao:0,prefeituraRestantes:0,prefeituraCirculo:false};
}
var state=defaultState(),saveExists=false,saveWarned=false;
function sNum(v,def,min,max){v=Number(v);if(!isFinite(v))return def;return clamp(v,min,max);}
function sanitizeState(raw){
  var d=defaultState();
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return d;
  d.money=Math.round(sNum(raw.money,300,0,999999));
  d.coins=Math.round(sNum(raw.coins,0,0,9999));
  d.beachCoins=Math.round(sNum(raw.beachCoins,0,0,99));
  d.mission=Math.round(sNum(raw.mission,0,0,MISSIONS.length-1));
  d.done=raw.done===true||Number(raw.mission)>=MISSIONS.length;
  if(d.done)d.mission=MISSIONS.length-1;
  d.weapon=raw.weapon===true;
  d.ammo=Math.round(sNum(raw.ammo,0,0,9999));
  d.mag=Math.round(sNum(raw.mag,12,0,12));
  d.vest=raw.vest===true;
  d.equipped=d.weapon&&raw.equipped===true;
  d.storySeen=raw.storySeen===true;
  d.soundOn=raw.soundOn!==false;
  d.radioOn=raw.radioOn!==false;
  d.moonSeen=raw.moonSeen===true;
  d.familySeen=raw.familySeen===true;
  d.wanted=Math.round(sNum(raw.wanted,0,0,3));
  d.health=Math.round(sNum(raw.health,100,1,100));
  d.introFor=Math.round(sNum(raw.introFor,-1,-1,MISSIONS.length-1));
  d.missionProgress=Math.round(sNum(raw.missionProgress,0,0,99));
  d.meteoroVisto=raw.meteoroVisto===true;
  d.meteoroMissao=Math.round(sNum(raw.meteoroMissao,0,0,2));
  d.meteoroOnda=1; /* v7.5: uma onda só */
  d.meteoroRestantes=Math.round(sNum(raw.meteoroRestantes,0,0,6));
  d.meteoroCirculo=raw.meteoroCirculo===true;
  /* save antigo preso na onda 2/3: cai direto na fase do círculo,
     sem repetir onda nem recompensa */
  if(d.meteoroMissao===1&&Number(raw.meteoroOnda)>1){
    d.meteoroCirculo=true;d.meteoroRestantes=0;
  }
  if(d.meteoroCirculo)d.meteoroRestantes=0;
  if(d.meteoroMissao>0)d.meteoroVisto=true;
  if(d.meteoroVisto&&d.meteoroMissao===0)d.meteoroVisto=false; /* flag antiga sem missão: evento ainda deve acontecer */
  d.esmolas=Math.round(sNum(raw.esmolas,0,0,99999));
  d.prefeituraMissao=Math.round(sNum(raw.prefeituraMissao,0,0,2));
  d.prefeituraRestantes=Math.round(sNum(raw.prefeituraRestantes,0,0,10));
  d.prefeituraCirculo=raw.prefeituraCirculo===true;
  if(d.prefeituraCirculo)d.prefeituraRestantes=0;
  d.moradoresFalecidos=Array.isArray(raw.moradoresFalecidos)?
    raw.moradoresFalecidos.filter(function(id){
      return ['antenor','lourdes','benedito','sebastiana'].indexOf(id)>=0;}):[];
  d.bankReadyAt=sNum(raw.bankReadyAt,0,0,Date.now()+86400000);
  if(['Ultra','Alto','Econômico'].indexOf(raw.quality)>=0)d.quality=raw.quality;
  d.camMode=Math.round(sNum(raw.camMode,1,0,2));
  d.touchCam=raw.touchCam!==false;
  d.ctrl=Math.round(sNum(raw.ctrl,0,0,2));
  if(Array.isArray(raw.props)){
    var known=PROPERTIES.map(function(pr){return pr.id;});
    raw.props.forEach(function(id){
      if(known.indexOf(id)>=0&&d.props.indexOf(id)<0)d.props.push(id);});
  }
  if(Array.isArray(raw.positions)&&raw.positions.length===3){
    var posOk=true,posArr=[];
    raw.positions.forEach(function(q){
      if(!Array.isArray(q)||q.length<2||!isFinite(Number(q[0]))||!isFinite(Number(q[1])))posOk=false;
      else posArr.push([sNum(q[0],0,-265,345),sNum(q[1],0,-345,345),sNum(q[2],0,-7,7)]);
    });
    if(posOk)d.positions=posArr;
  }
  if(Array.isArray(raw.ownedVehicles)){
    raw.ownedVehicles.slice(0,12).forEach(function(v){
      if(!v||typeof v!=='object')return;
      d.ownedVehicles.push({
        kind:v.kind==='moto'?'moto':'car',
        type:Math.round(sNum(v.type,0,0,2)),
        col:Math.round(sNum(v.col,0xd83a34,0,0xffffff)),
        x:sNum(v.x,48,-260,115),z:sNum(v.z,25.8,-185,95),
        heading:sNum(v.heading,0,-7,7)});
    });
  }
  if(Array.isArray(raw.coinsGot)){
    raw.coinsGot.forEach(function(i){
      i=Math.round(Number(i));
      if(isFinite(i)&&i>=0&&i<coins.length&&d.coinsGot.indexOf(i)<0)d.coinsGot.push(i);});
  }
  if(Array.isArray(raw.targetsDown)){
    d.targetsDown=[raw.targetsDown[0]===true,raw.targetsDown[1]===true,raw.targetsDown[2]===true];
  }
  return d;
}
function save(){
  try{
    state.quality=quality;persistQuality();
    if(typeof ctrl==='number')state.ctrl=ctrl;
    if(typeof camMode==='number')state.camMode=camMode;
    if(typeof touchCam==='boolean')state.touchCam=touchCam;
    if(typeof mode!=='undefined'&&mode==='play'&&!introCutscene){
      state.positions=P.map(function(pl){
        return [Math.round(pl.g.position.x*10)/10,Math.round(pl.g.position.z*10)/10,
                Math.round(pl.g.rotation.y*100)/100];});
    }
    state.ownedVehicles=vehicles.filter(function(v){return v.owned;}).map(function(v){
      return {kind:v.kind,type:v.type||0,col:v.col==null?0xd83a34:v.col,
        x:Math.round(v.g.position.x*10)/10,z:Math.round(v.g.position.z*10)/10,
        heading:Math.round(v.heading*100)/100};});
    state.coinsGot=[];
    coins.forEach(function(c,i){if(c.got)state.coinsGot.push(i);});
    state.targetsDown=targets.map(function(t){return !!t.down;});
    localStorage.setItem('cidadeLivreUltra',JSON.stringify(state));
    saveExists=true;
  }catch(e){
    if(!saveWarned){saveWarned=true;
      try{toast('⚠️ Não consegui salvar o progresso neste aparelho.',4200);}catch(e2){}}
  }
}
function loadSave(){
  var rawTxt=null;
  try{rawTxt=localStorage.getItem('cidadeLivreUltra');}catch(e){}
  if(!rawTxt)return;
  var raw=null;
  try{raw=JSON.parse(rawTxt);}
  catch(e){
    wireErrorBox();
    showError('O save antigo está corrompido e não dá pra ler. Toque em "Limpar save" pra começar do zero, sem travar o jogo.');
    return;
  }
  saveExists=true;
  state=sanitizeState(raw);
  state.quality=quality; /* qualidade vem da chave própria: Ultra travado, nunca cai sozinho */
  sel=ctrl=state.ctrl;
  camMode=state.camMode;touchCam=state.touchCam;
  if(state.positions)P.forEach(function(pl,i){
    pl.g.position.set(state.positions[i][0],0,state.positions[i][1]);
    pl.g.rotation.y=state.positions[i][2];});
  state.coinsGot.forEach(function(i){coins[i].got=true;coins[i].g.visible=false;});
  targets.forEach(function(t,i){
    if(state.targetsDown[i]){t.down=true;t.g.rotation.x=-1.45;t.g.position.y=1.42;t.g.position.z-=.35;}});
  state.ownedVehicles.forEach(function(v){
    var veh=v.kind==='moto'?motoModel(v.col):carModel(v.type,v.col);
    veh.owned=true;veh.col=v.col;
    addVehicle(veh,v.x,v.z,v.heading);
  });
  if(state.weapon){pickupGun.visible=false;pickupRing.visible=false;pickupLight.visible=false;}
}

var MISSIONS=[
 {title:'O recado da Dona Cida',obj:'Vá até a praça e fale com a Dona Cida',x:-13,z:-10,r:4.2,act:'Falar com Dona Cida',reward:60,
  intro:[['cida','Oi, meu filho! Que bom te ver aqui na praça.'],['current','Bom dia, Dona Cida! Precisa de alguma coisa?'],['cida','Preciso sim: o Seu Zé tá esperando uma encomenda do mercado. Você pega pra mim?'],['current','Deixa comigo! Vou lá agora.']],
  done:[['cida','Isso aí! Você é um menino de ouro.']]},
 {title:'Encomenda do mercado',obj:'Pegue a encomenda com a Lúcia no Mercado Santa Cruz',x:-12,z:-36,r:4.2,act:'Pegar encomenda',reward:70,
  intro:[['current','Lúcia, vim buscar a encomenda do Seu Zé.'],['Lúcia','Tá separadinha aqui: suco, pão e queijo. Segura com cuidado, viu?']],
  done:[['current','Peguei! Agora é levar pro bar.']]},
 {title:'Entrega no Bar do Zé',obj:'Leve a encomenda para o Seu Zé no bar',x:-44,z:-36,r:4.4,act:'Entregar encomenda',reward:90,
  intro:[['Seu Zé','Olha só quem chegou! Trouxe minha encomenda?'],['current','Trouxe sim, Seu Zé. Tudo certinho.'],['Seu Zé','Valeu demais! O Tonho tá te esperando na oficina, parece que é urgente.']],
  done:[['Seu Zé','Toma esse trocado pelo favor.']]},
 {title:'A moto do Tonho',obj:'Fale com o Tonho na oficina e pegue a moto',x:-44,z:-4,r:4.4,act:'Falar com Tonho',reward:80,
  intro:[['Tonho','A moto ficou pronta, zerada!'],['current','Posso dar uma volta com ela até a praia?'],['Tonho','Pode, mas vai devagar nas esquinas, hein?']],
  done:[['Tonho','A chave tá no contato. Boa volta!']]},
 {title:'Moedas na areia',obj:'Colete 5 moedas douradas na praia',x:14,z:74,r:99,act:'',reward:120,collectBeach:5,
  intro:[['Bia','Ei! Perdi umas moedas douradas aqui na areia...'],['current','Calma, Bia. Eu ajudo a procurar!'],['Bia','São cinco moedas. Elas brilham no sol, você vai ver.']],
  done:[['Bia','Você achou todas! Muito obrigada!']]},
 {title:'Test-drive na loja',obj:'Vá à Loja de Carros e fale com a Fernanda',x:44,z:28,r:4.6,act:'Falar com Fernanda',reward:100,
  intro:[['Fernanda','Chegou na hora certa! O esportivo novo acabou de chegar.'],['current','Que máquina! Posso testar ele pelo bairro?'],['Fernanda','Pode sim. E aproveita: o piloto Caio te espera no aeroporto.']],
  done:[['Fernanda','Dirige com cuidado e aproveita o passeio!']]},
 {title:'Rumo ao aeroporto',obj:'Vá até o aeroporto e fale com o Piloto Caio',x:90,z:-12,r:5,act:'Falar com o piloto',reward:110,
  intro:[['Piloto Caio','Pouso perfeito hoje, céu limpo e pássaros pra todo lado.'],['current','O senhor trouxe a caixa da loja de armas?'],['Piloto Caio','Trouxe sim, tá aqui. Leva pro Roberto com cuidado.']],
  done:[['Piloto Caio','Entrega feita pra você. Boa viagem de volta!']]},
 {title:'Entrega na loja de armas',obj:'Leve a caixa para o Roberto na Loja de Armas',x:20,z:-36,r:4.4,act:'Entregar a caixa',reward:130,
  intro:[['Roberto','A caixa chegou! Era o que faltava na loja.'],['current','O piloto mandou entregar em mãos.'],['Roberto','Obrigado! Quer treinar a mira nas latinhas aqui do lado?']],
  done:[['Roberto','Se comprar a pistola, o treino é por minha conta.']]},
 {title:'Treino de mira',obj:'Compre a pistola na loja (se ainda não tem) e derrube as 3 latinhas',x:16,z:-38.8,r:99,act:'',reward:160,targets:3,
  intro:[['Roberto','Regra número um: só atira nos alvos, nunca em gente.'],['current','Entendido! Só nas latinhas.'],['Roberto','Isso aí. Derruba as três e ganha o prêmio.']],
  done:[['Roberto','Mira perfeita! Você leva jeito.']]},
 {title:'Festa na praça',obj:'Volte para a praça e fale com a Dona Cida para terminar',x:-13,z:-10,r:4.4,act:'Falar com Dona Cida',reward:250,
  intro:[['cida','Você ajudou o bairro inteiro hoje!'],['current','Foi um prazer, Dona Cida. Esse bairro é minha casa.'],['cida','Então vem cá: preparei uma festinha pra você na praça!']],
  done:[['cida','Parabéns! Você completou todas as missões do Santa Cruz!'],['current','Obrigado, pessoal! Esse bairro é o melhor do mundo!']]},
 {title:'Visitar a família',obj:'Entre na Casa dos Irmãos e veja a Hilda, o Jairo e a Kayra',x:-16,z:56.2,r:99,act:'',reward:150,flag:'familia',
  intro:[['current','Bateu saudade de casa. Vou ver a mãe Hilda, o pai Jairo e a Kayra!']],
  done:[['Hilda','Voltem sempre, meus meninos. Essa casa é de vocês!']]},
 {title:'Comprar casa ou fazenda',obj:'Junte dinheiro e compre uma casa ou a fazenda nas placas VENDE-SE',x:-23,z:-6,r:99,act:'',reward:200,flag:'imovel',
  intro:[['current','O sonho dos irmãos: comprar nossa primeira casa ou fazenda!']],
  done:[['current','Conseguimos! Isso aqui agora é da família!']]},
 {title:'Roubar o banco e fugir',obj:'Roube o Banco Santa Cruz e fuja da polícia até as estrelas sumirem',x:16,z:-6.2,r:99,act:'',reward:250,flag:'roubo',
  intro:[['current','Hoje o plano é outro: roubar o banco e sumir antes da polícia pegar!']],
  done:[['current','Escapei! A polícia ficou pra trás.']]},
 {title:'Corrida na Pista Colorida',obj:'Vá de carro ou moto até a pista grande colorida e complete a volta',x:0,z:-106,r:99,act:'',reward:300,flag:'corrida',
  intro:[['current','Pista grande e colorida me esperando. Vou fazer a volta mais rápida!']],
  done:[['current','Volta completa! Sou o rei da Pista Colorida!']]},
 {title:'Viagem pra Lua',obj:'Vá à Base SpaceX no aeroporto e viaje no foguete até a Lua',x:100,z:30,r:99,act:'',reward:500,flag:'lua',
  intro:[['current','O sonho ficou grande: agora é a Lua, conhecer a cidade alienígena!']],
  done:[['current','Pisei na Lua! O sonho dos irmãos não tem limite!']]}
];
loadSave();
/* Nomes curtos usados nas falas */
var ALIASES={cida:'Dona Cida'};
function speakerEntity(key,current){
  return entityByKey(ALIASES[key]||key,current);
}

