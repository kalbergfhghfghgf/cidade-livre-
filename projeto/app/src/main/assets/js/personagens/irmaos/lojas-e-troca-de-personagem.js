/* Pastinha: nucleo/ — lojas e troca de personagem estilo GTA.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* ---------- Lojas ---------- */
var shopType=null;
var SHOPS={
  bar:{title:'🍺 Bar do Zé',items:[
    {n:'Suco gelado',d:'Refresca e anima (+10 de vida)',price:15,fn:function(){heal(10,'Suco geladinho! 🧃');}},
    {n:'Porção de petiscos',d:'Pra dividir com a turma (+20 de vida)',price:35,fn:function(){heal(20,'Petiscos servidos no bar! 🍟');}},
    {n:'Refrigerante',d:'Bem gelado (+8 de vida)',price:10,fn:function(){heal(8,'Refrigerante gelado! 🥤');}}]},
  mercado:{title:'🛒 Mercado Santa Cruz',items:[
    {n:'Cesta de frutas',d:'Frutas fresquinhas (+25 de vida)',price:40,fn:function(){heal(25,'Cesta de frutas comprada! 🍎');}},
    {n:'Pão e queijo',d:'Pro café da tarde (+15 de vida)',price:22,fn:function(){heal(15,'Pão e queijo na sacola! 🧀');}}]},
  armas:{title:'🎯 Loja de Armas',items:[
    {n:'Pistola',d:'Legalizada, para treino nos alvos',price:180,once:'weapon',fn:function(){state.weapon=true;state.equipped=true;state.ammo+=30;toast('Pistola comprada! Botão Atirar liberado 🎯',3600);}},
    {n:'Munição x30',d:'Para treinar nas latinhas',price:45,fn:function(){state.ammo+=30;toast('Munição: '+state.ammo+' balas');}},
    {n:'Colete de proteção',d:'Segurança em primeiro lugar',price:120,once:'vest',fn:function(){state.vest=true;toast('Colete comprado! 🦺');}}]},
  carros:{title:'🚗 Loja de Carros',items:[
    {n:'Esportivo roxo',d:'Rápido e estiloso, sai na porta da loja',price:450,fn:function(){spawnBought(carModel(1,0x8a3ffc),0x8a3ffc);toast('Esportivo seu! Tá na porta da loja 🚗',3600);}},
    {n:'Sedan azul',d:'Confortável pra família',price:280,fn:function(){spawnBought(carModel(0,0x1593c9),0x1593c9);toast('Sedan seu! Tá na porta da loja 🚙',3600);}},
    {n:'Moto vermelha',d:'Ágil no trânsito do bairro',price:220,fn:function(){spawnBought(motoModel(0xe64545),0xe64545);toast('Moto sua! Tá na porta da loja 🏍️',3600);}}]},
  oficina:{title:'🔧 Oficina do Tonho',items:[
    {n:'Revisão completa',d:'Conserta seu veículo mais perto',price:60,fn:function(){repairNearest('Veículo revisado pelo Tonho! 🔧');}},
    {n:'Troca de óleo',d:'Motor macio e mais esperto por 1 min',price:80,fn:function(){repairNearest('Óleo trocado! 🚗');boostTimer=Math.max(boostTimer,60);}}]},
  lanche:{title:'🍔 Lanchonete',items:[
    {n:'X-salada',d:'Caprichado (+22 de vida)',price:28,fn:function(){heal(22,'X-salada delicioso! 🍔');}},
    {n:'Milk-shake',d:'De chocolate (+14 de vida)',price:20,fn:function(){heal(14,'Milk-shake gelado! 🥤');}}]},
  farmacia:{title:'💊 Farmácia',items:[
    {n:'Vitamina',d:'Pra ficar forte (+30 de vida)',price:32,fn:function(){heal(30,'Vitamina tomada! 💪');}},
    {n:'Protetor solar',d:'Pra praia (+6 de vida)',price:26,fn:function(){heal(6,'Protetor na bolsa! ☀️');}}]},
  academia:{title:'🏋️ Academia Força',items:[
    {n:'Treino do dia',d:'Corre mais rápido por 2 min',price:30,fn:function(){gymTimer=Math.max(gymTimer,120);toast('Treino feito! Correndo mais rápido 💪',3000);}},
    {n:'Plano mensal',d:'Corre mais rápido por 10 min',price:150,fn:function(){gymTimer=Math.max(gymTimer,600);toast('Plano mensal ativo! 🏋️',3000);}}]},
  posto:{title:'⛽ Posto Santa Cruz',items:[
    {n:'Tanque cheio',d:'Carro mais esperto por 1 min',price:90,fn:function(){boostTimer=Math.max(boostTimer,60);toast('Tanque cheio! ⛽',2600);}},
    {n:'Calibrar pneus',d:'Carro mais esperto por 30 s',price:10,fn:function(){boostTimer=Math.max(boostTimer,30);toast('Pneus calibrados!',2200);}}]},
  padaria:{title:'🥖 Padaria Pão Quente',items:[
    {n:'Pão francês x10',d:'Saiu do forno agora (+12 de vida)',price:14,fn:function(){heal(12,'Pão quentinho! 🥖');}},
    {n:'Bolo de cenoura',d:'Com cobertura de chocolate (+20 de vida)',price:38,fn:function(){heal(20,'Bolo comprado! 🍰');}}]},
  escola:{title:'🏫 Escola Santa Cruz',items:[
    {n:'Caderno novo',d:'Anota a dica da missão atual',price:18,fn:function(){var m=currentMission();toast(m?'📚 Anotado: '+m.obj:'📚 Você já completou tudo, irmão!',4200);}}]},
  hotel:{title:'🏨 Hotel da Praia',items:[
    {n:'Diária com vista pro mar',d:'Descansa, recupera a vida e salva',price:200,fn:function(){state.health=100;save();toast('Descansou no Hotel da Praia! Vida cheia 🌊❤️',3600);}}]}
};
function spawnBought(v,col){
  v.owned=true;v.col=col;
  var spots=[[48,25.8],[44,25.8],[52,25.8],[48,21],[44,21],[52,21],[40,25.8],[56,25.8],[48,30.5]];
  var spot=spots[spots.length-1];
  for(var i=0;i<spots.length;i++){
    var livre=vehicles.every(function(o){
      return dist2(spots[i][0],spots[i][1],o.g.position.x,o.g.position.z)>4.6;});
    if(livre){spot=spots[i];break;}
  }
  addVehicle(v,spot[0],spot[1],Math.PI/2);
  save();
}
function repairNearest(msg){
  var pos=P[ctrl].g.position,best=null,bd=1e9;
  vehicles.forEach(function(v){
    var d=dist2(pos.x,pos.z,v.g.position.x,v.g.position.z);
    if(d<bd){bd=d;best=v;}});
  if(best&&bd<40){best.hp=100;toast(msg+' (veículo consertado)',3000);}
  else toast(msg,2600);
}
function openShop(type){
  var shop=SHOPS[type];if(!shop)return;
  shopType=type;$('shopTitle').textContent=shop.title;
  renderShop();$('shop').style.display='flex';
}
function renderShop(){
  var shop=SHOPS[shopType];
  $('shopMoney').textContent='Seu dinheiro: R$ '+state.money+(state.weapon?' · 🎯 '+state.ammo+' balas':'');
  var box=$('shopItems');box.innerHTML='';
  shop.items.forEach(function(item){
    var b=document.createElement('button');b.className='shop-item';
    var owned=item.once&&state[item.once];
    b.innerHTML='<span>'+item.n+'<small>'+item.d+'</small></span><span class="price">'+(owned?'Comprado':'R$ '+item.price)+'</span>';
    b.disabled=owned||state.money<item.price;
    b.addEventListener('click',function(){
      if(state.money<item.price)return;
      state.money-=item.price;item.fn();beep(990,.12);setHud();renderShop();
    });
    box.appendChild(b);
  });
}
$('shopClose').addEventListener('click',function(){$('shop').style.display='none';shopType=null;});

/* ---------- Troca de personagem estilo GTA ---------- */
function placeNameFor(pos){
  if(pos.x>200&&pos.z>200)return '🏠 Casa dos Irmãos';
  if(pos.x>200)return '🌙 Colônia da Lua';
  if(pos.x<-232&&Math.abs(pos.z)<16)return '🏛️ Prefeitura da Cidade Nova';
  if(pos.x<-62&&pos.x>-100&&Math.abs(pos.z-16)<18)return '🚓 Delegacia Santa Cruz';
  if(Math.abs(pos.x+68)<9&&Math.abs(pos.z-65)<9)return '🌀 Portal do Submundo';
  if(pos.x<-72&&pos.z>38&&pos.z<74)return '🕯️ Cemitério Santa Cruz';
  if(pos.x<-76&&pos.x>-154&&Math.abs(pos.z)<8)return '🌉 Ponte pra Cidade Nova';
  if(pos.x<-122)return '🏙️ Cidade Nova';
  if(pos.x<-76&&pos.z>-45&&pos.z<25)return '🐄 Fazenda dos Irmãos';
  if(pos.z>68)return '🌊 Praia do Santa Cruz';
  if(pos.x>76&&pos.z<-76)return '🏁 Pista de Teste';
  if(pos.z<-100)return '🏁 Pista Colorida';
  if(pos.x>74)return '✈️ Aeroporto do Bairro';
  var bestD=30,label='📍 Santa Cruz';
  PLACES.forEach(function(pl){
    var d=dist2(pos.x,pos.z,pl.x,pl.z);
    if(d<bestD){bestD=d;label='📍 '+pl.name;}});
  return label;
}
function switchTo(i){
  if(rocketState||fly)return;
  if(typeof meteoroCena!=='undefined'&&meteoroCena){toast('☄️ Espera a cena do meteoro terminar!',2400);return;}
  if(window.CL_V84&&CL_V84.cena){toast('🛸 Espera a negociação da prefeitura terminar!',2400);return;}
  if(window.CL_POLICIA&&CL_POLICIA.cena){toast('🚓 Espera a chegada da polícia terminar!',2400);return;}
  if(mode!=='play'||i===ctrl||switchAnim||paused)return;
  if(shopType){toast('Fecha a loja primeiro pra trocar de irmão 🛒',2200);return;}
  if(aiming){toast('Guarda a mira primeiro pra trocar de irmão 🎯',2200);return;}
  if(currentLine){toast('Termine a conversa primeiro 💬',2000);return;}
  if(drv)exitVehicle();
  resetControls();camPitch=0;P.forEach(function(pl){pl.g.visible=true;});
  var from=P[ctrl].g.position,to=P[i].g.position;
  var lugar=placeNameFor(to);
  $('switchName').textContent=CHARS[i].n.toUpperCase();
  $('switchPlace').textContent=lugar;
  $('switchSplash').style.display='block';
  beep(392,.16,'triangle');setTimeout(function(){beep(587,.2,'triangle');},260);
  var longe=dist2(from.x,from.z,to.x,to.z)>70||from.x>200||to.x>200;
  if(longe){ /* corte direto: casa/Lua/longe não voa atravessando o mapa */
    ctrl=i;setHud();save();
    camYaw=P[ctrl].g.rotation.y+Math.PI;
    cam.position.set(to.x+Math.sin(camYaw)*7.2,3.4,to.z+Math.cos(camYaw)*7.2);
    look.set(to.x,1.6,to.z);cam.lookAt(look);
    setTimeout(function(){$('switchSplash').style.display='none';},900);
    toast('Agora você é o '+CHARS[ctrl].n+' — '+lugar,2400);
    return;
  }
  switchAnim={t:0,fromCam:cam.position.clone(),fromLook:look.clone(),
    from:new THREE.Vector3(from.x,1.4,from.z),to:new THREE.Vector3(to.x,1.4,to.z),
    target:i,switched:false,place:lugar};
}
document.querySelectorAll('.charBtn').forEach(function(b){
  b.addEventListener('click',function(){switchTo(parseInt(b.dataset.i,10));});
});

