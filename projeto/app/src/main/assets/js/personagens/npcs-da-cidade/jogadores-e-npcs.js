/* Pastinha: personagens/ — irmãos jogáveis, NPCs e círculo laranjado.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* ---------- Jogadores separados + NPCs ---------- */
var P=CHARS.map(function(d,i){
  var g=mkPerson(d);g.position.set(d.spawn[0],0,d.spawn[1]);g.rotation.y=i===1?2.6:i===2?-1.4:3.1;
  S.add(g);
  return {g:g,d:d,name:d.n,ph:0,mv:false,talkUntil:0,seedOff:i*2.1,place:d.place};
});
var marker=new THREE.Mesh(new THREE.ConeGeometry(.42,.85,16),new THREE.MeshBasicMaterial({color:0xffc21c}));
marker.rotation.x=Math.PI;marker.visible=false;S.add(marker);

var NPC_DEFS=[
 {name:'Dona Cida',role:'praça',x:-13,z:-10,still:true,h:.94,w:1.08,belly:.12,skin:'#c98a5e',hair:'#5a4632',hairStyle:'bun',shirt:'#d83a6b',shirt2:'#ffd1e0',pattern:'check',pants:'#5b3a5e',shoes:'#fff',
  lines:['Bom dia, meu filho! O bairro tá movimentado hoje.','Se precisar de ajuda, é só chamar a Dona Cida.']},
 {name:'Seu Zé',role:'bar',x:-44,z:-36,still:true,h:.98,w:1.18,belly:.22,skin:'#b97a52',hair:'#d8d8d8',hairStyle:'bald',beard:true,shirt:'#f4f4f4',shirt2:'#d83a34',pattern:'stripes',pants:'#2c2f38',shoes:'#222',
  lines:['Aqui no bar o suco é geladinho e a conversa é boa.','Kalber, você por aqui de novo, rapaz?']},
 {name:'Tonho',role:'oficina',x:-44,z:-4,still:true,h:1.02,w:1.05,belly:.1,skin:'#8a5a3b',hair:'#181818',hairStyle:'capBack',extra:'capBack',shirt:'#39404a',shirt2:'#f2b01e',pattern:'plain',pants:'#23262c',shoes:'#181818',
  lines:['Moto boa é moto revisada, viu?','Se furar o pneu, traz aqui que eu resolvo.']},
 {name:'Lúcia',role:'mercado',x:-12,z:-36,still:true,h:.97,w:.92,belly:0,skin:'#f2bd96',hair:'#3a2412',hairStyle:'long',shirt:'#1d9e75',shirt2:'#ffffff',pattern:'plain',pants:'#33527e',shoes:'#fff',
  lines:['Chegou fruta fresquinha hoje no mercado!','A encomenda do Seu Zé já tá separada.']},
 {name:'Roberto',role:'armas',x:20,z:-36,still:true,h:1.04,w:1.12,belly:.08,skin:'#d9a27a',hair:'#20242a',hairStyle:'cap',beard:true,shirt:'#2e3b2e',shirt2:'#8fae7a',pattern:'plain',pants:'#23262c',shoes:'#181818',
  lines:['Aqui é tudo legalizado e com treino nos alvos, viu?','Primeiro aprende a mirar nas latinhas.']},
 {name:'Fernanda',role:'carros',x:44,z:28,still:true,h:.99,w:.88,belly:0,skin:'#c98a5e',hair:'#181818',hairStyle:'long',shirt:'#10233f',shirt2:'#ffc21c',pattern:'plain',pants:'#f4f4f4',shoes:'#d83a34',
  lines:['André, esse esportivo combina demais com você!','Quer fazer um test-drive pelo bairro?']},
 {name:'Piloto Caio',role:'aeroporto',x:90,z:-12,still:true,h:1.05,w:.9,belly:0,skin:'#e8b48c',hair:'#4a2c12',hairStyle:'cap',extra:'glasses',shirt:'#f4f7fa',shirt2:'#1593c9',pattern:'plain',pants:'#10233f',shoes:'#181818',
  lines:['O avião já tá pronto na pista.','Trouxe uma caixa pra loja do Roberto.']},
 {name:'Policial Ramos',role:'policia',x:26,z:-26,still:true,h:1.06,w:1.0,belly:.04,skin:'#b97a52',hair:'#181818',hairStyle:'capBack',extra:'capBack',shirt:'#1d3557',shirt2:'#ffc21c',pattern:'plain',pants:'#14213d',shoes:'#181818',
  lines:['Polícia! O bairro tá seguro com a gente de olho.','Viu algum bandido por aí, chama a polícia!']},
 {name:'Policial Carla',role:'policia',x:-58,z:22,still:true,h:1.0,w:.86,belly:0,skin:'#f2bd96',hair:'#3a2412',hairStyle:'bun',shirt:'#1d3557',shirt2:'#ffc21c',pattern:'plain',pants:'#14213d',shoes:'#181818',
  lines:['Ronda feita, tudo tranquilo por aqui.','Dirige devagar perto da escola, viu?']},
 {name:'Hilda',role:'familia',x:295,z:300.5,still:true,h:.98,w:.92,belly:.1,skin:'#e8b48c',hair:'#5a3a22',hairStyle:'bun',shirt:'#d83a6b',shirt2:'#ffd978',pattern:'dots',pants:'#7a2e5e',shoes:'#8a4a2e',
  lines:['Meus meninos! A mãe fez bolo de cenoura pra vocês.','Kalber, meu filho, cuidado nas missões, viu? A mãe reza por vocês todo dia.','Essa casa é o nosso tesouro: família unida ninguém separa.']},
 {name:'Jairo',role:'familia',x:303.5,z:297,still:true,h:1.08,w:1.02,belly:.16,skin:'#b97a52',hair:'#2c2f38',hairStyle:'flat',beard:true,shirt:'#2e7d5b',shirt2:'#f7e3b8',pattern:'check',pants:'#3a4a5e',shoes:'#5a3a22',
  lines:['Filhos, o pai tem orgulho de vocês três.','Trabalho honesto constrói o sonho da família.','Eu e a Hilda criamos vocês pra serem homens de bem.']},
 {name:'Kayra',role:'familia',x:300.5,z:303.5,still:true,h:.97,w:.8,belly:0,skin:'#f2bd96',hair:'#181818',hairStyle:'long',shirt:'#f2b01e',shirt2:'#d83a6b',pattern:'stripes',pants:'#2477c9',shoes:'#ffffff',
  lines:['Kalber! Tava com saudade, meu amor.','Me conta das missões? Você é meu herói do bairro.','Um dia a gente compra nossa casinha aqui em Santa Cruz.']},
 {name:'Pastor Daniel',role:'igreja',x:-11.8,z:23.4,still:true,h:1.04,w:.95,belly:.06,skin:'#8a5a3b',hair:'#20242a',hairStyle:'flat',beard:true,shirt:'#f4f4f4',shirt2:'#7a2e5e',pattern:'plain',pants:'#2c2f38',shoes:'#181818',
  lines:['A paz, irmãos! A Igreja Santa Cruz está de portas abertas pra vocês.','Kalber, Deus abençoe seus planos de trabalho honesto, meu filho.','Família unida e fé em Deus: esse é o tesouro do Santa Cruz.']},
 {name:'Bia',role:'praia',x:14,z:74,still:true,h:.96,w:.9,belly:0,skin:'#a96b42',hair:'#181818',hairStyle:'bun',shirt:'#f2b01e',shirt2:'#ffffff',pattern:'stripes',pants:'#1593c9',shoes:'#fff',
  lines:['A água tá uma delícia hoje!','Cuidado pra não perder as moedas na areia.']}
];
/* v7.6: todos os NPCs na base animada com esqueleto (andar, gesticular
   falando, boquinha e olho piscando), diferenciados por sexo, cabelo,
   roupa/vestido, altura e largura. Família: Hilda e Kayra femininas. */
var MODELOS_NPC={
 'Dona Cida':{tipo:'irmao',sexo:'f',cabelo:'coque',altura:1.62,largura:1.08,
   vestido:'#5b3a5e',cores:{shirt:'#d83a6b',pants:'#5b3a5e',hair:'#5a4632',
     skin:'#c98a5e',details:'#ffd1e0'}},
 'Seu Zé':{tipo:'irmao',sexo:'m',cabelo:'careca',barba:true,altura:1.72,
   largura:1.16,cores:{shirt:'#f4f4f4',pants:'#2c2f38',hair:'#d8d8d8',
     skin:'#b97a52',details:'#d83a34'}},
 'Tonho':{tipo:'irmao',sexo:'m',cabelo:'bone',boneCor:'#f2b01e',altura:1.78,
   largura:1.06,cores:{shirt:'#39404a',pants:'#23262c',hair:'#181818',
     skin:'#8a5a3b',details:'#f2b01e'}},
 'Lúcia':{tipo:'irmao',sexo:'f',cabelo:'longo',altura:1.68,largura:.9,
   vestido:'#33527e',cores:{shirt:'#1d9e75',pants:'#33527e',hair:'#3a2412',
     skin:'#f2bd96',details:'#ffffff'}},
 'Roberto':{tipo:'irmao',sexo:'m',cabelo:'curto',barba:true,altura:1.84,
   largura:1.12,cores:{shirt:'#2e3b2e',pants:'#23262c',hair:'#20242a',
     skin:'#d9a27a',details:'#8fae7a'}},
 'Fernanda':{tipo:'irmao',sexo:'f',cabelo:'longo',altura:1.72,largura:.88,
   cores:{shirt:'#10233f',pants:'#f4f4f4',hair:'#181818',skin:'#c98a5e',
     details:'#ffc21c'}},
 'Piloto Caio':{tipo:'irmao',sexo:'m',cabelo:'capacete',oculos:true,
   altura:1.84,largura:.98,cores:{shirt:'#f4f7fa',pants:'#10233f',
     hair:'#4a2c12',skin:'#e8b48c',details:'#1593c9'}},
 'Policial Ramos':{tipo:'irmao',sexo:'m',cabelo:'bone',boneCor:'#14213d',
   altura:1.86,largura:1.06,cores:{shirt:'#1d3557',pants:'#14213d',
     hair:'#181818',skin:'#b97a52',details:'#ffc21c'}},
 'Policial Carla':{tipo:'irmao',sexo:'f',cabelo:'bone',boneCor:'#14213d',
   altura:1.72,largura:.9,cores:{shirt:'#1d3557',pants:'#14213d',
     hair:'#3a2412',skin:'#f2bd96',details:'#ffc21c'}},
 'Hilda':{tipo:'irmao',sexo:'f',cabelo:'coque',altura:1.64,largura:1.02,
   vestido:'#7a2e5e',cores:{shirt:'#d83a6b',pants:'#7a2e5e',hair:'#5a3a22',
     skin:'#e8b48c',details:'#ffd978'}},
 'Jairo':{tipo:'irmao',sexo:'m',cabelo:'curto',barba:true,altura:1.84,
   largura:1.08,cores:{shirt:'#2e7d5b',pants:'#3a4a5e',hair:'#2c2f38',
     skin:'#b97a52',details:'#f7e3b8'}},
 'Kayra':{tipo:'irmao',sexo:'f',cabelo:'longo',altura:1.66,largura:.86,
   vestido:'#2477c9',cores:{shirt:'#f2b01e',pants:'#2477c9',hair:'#181818',
     skin:'#f2bd96',details:'#d83a6b'}},
 'Pastor Daniel':{tipo:'irmao',sexo:'m',cabelo:'curto',barba:true,
   altura:1.84,largura:.96,cores:{shirt:'#f4f4f4',pants:'#2c2f38',
     hair:'#20242a',skin:'#8a5a3b',details:'#7a2e5e'}},
 'Bia':{tipo:'irmao',sexo:'f',cabelo:'coque',altura:1.66,largura:.9,
   cores:{shirt:'#f2b01e',pants:'#1593c9',hair:'#181818',skin:'#a96b42',
     details:'#ffffff'}}
};
NPC_DEFS.forEach(function(d){if(MODELOS_NPC[d.name])d.modelo3d=MODELOS_NPC[d.name];});
/* v6.7: círculo laranjado sob os pés de todo personagem de missão/interação.
   O anel é filho do personagem e o personagem nasce no centro do marcador da
   missão dele: ninguém fica fora do círculo/triângulo da missão. */
var npcRingGeo=new THREE.TorusGeometry(1.15,.11,10,36);
var npcRingMat=new THREE.MeshBasicMaterial({color:0xff7a1a});
var NPCS=NPC_DEFS.map(function(d,i){
  var g=mkPerson(d);
  var ring=new THREE.Mesh(npcRingGeo,npcRingMat);
  ring.rotation.x=Math.PI/2;ring.position.y=.16;ring.name='circuloLaranjado';
  g.add(ring);
  if(d.walker){var wp=walkerPos(d);g.position.set(wp[0],0,wp[1]);}
  else g.position.set(d.x,0,d.z);
  S.add(g);
  return {g:g,d:d,name:d.name,ph:rnd()*6,mv:false,talkUntil:0,seedOff:i*1.37,pause:0,cool:0};
});
function walkerPos(d){
  var c=Math.cos(d.ang),sn=Math.sin(d.ang);
  return [d.cx+Math.sign(c)*Math.pow(Math.abs(c),.55)*12.8,
          d.cz+Math.sign(sn)*Math.pow(Math.abs(sn),.55)*12.8];
}
