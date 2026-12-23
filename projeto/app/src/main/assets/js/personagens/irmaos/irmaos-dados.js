/* Pastinha: personagens/ — dados dos três irmãos (Mário, Kalber, André).
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* ---------- Personagens: corpos bem diferentes, como pedido ---------- */
var CHARS=[
 {key:'mario',n:'Mário',col:'#0f9d6c',hex:0x0f9d6c,sp:2.75,desc:'Baixinho e o mais barrigudinho dos três. Começa na praça.',place:'Praça Central',
  spawn:[-10,-5],h:0.82,w:1.42,belly:0.34,modelo3d:{tipo:'irmao',sexo:'m',cabelo:'curto',altura:1.62,largura:1.16,heavy:.95,cabeloVar:1,barba:true,barbaVar:2,narizVar:2,cores:{shirt:'#0f9d6c',pants:'#27436e',hair:'#4a2410',skin:'#f2bd96',details:'#ffffff'}},skin:'#f2bd96',hair:'#8a3b1d',hairStyle:'cap',shirt:'#0f9d6c',shirt2:'#7fe0bd',pattern:'stripes',pants:'#33527e',shoes:'#f4f4f4'},
 {key:'kalber',n:'Kalber',col:'#2477c9',hex:0x2477c9,sp:2.95,desc:'Um pouquinho mais magrinho e o mais alto. Começa perto do bar.',place:'Bar do Zé',
  spawn:[-42,-38.5],h:1.10,w:0.70,belly:0,modelo3d:{tipo:'irmao',sexo:'m',cabelo:'curto',altura:1.94,largura:0.97,skinny:.22,cabeloVar:6,narizVar:1,cores:{shirt:'#2477c9',pants:'#23262c',hair:'#20242a',skin:'#e8b48c',details:'#9fd0ff'}},skin:'#e8b48c',hair:'#20242a',hairStyle:'mohawk',shirt:'#2477c9',shirt2:'#9fd0ff',pattern:'plain',pants:'#23262c',shoes:'#20242a',extra:'headphones'},
 {key:'andre',n:'André',col:'#6d5df0',hex:0x6d5df0,sp:2.8,desc:'Andrezinho: gordinho, mas mais alto que o Mário. Começa na loja de carros.',place:'Loja de Carros',
  spawn:[48,30.5],h:1.00,w:1.24,belly:0.24,modelo3d:{tipo:'irmao',sexo:'m',cabelo:'curto',altura:1.80,largura:1.07,heavy:.5,cabeloVar:3,barba:true,barbaVar:5,narizVar:7,cores:{shirt:'#6d5df0',pants:'#2c2f38',hair:'#4a2c12',skin:'#d9a27a',details:'#ffffff'}},skin:'#d9a27a',hair:'#4a2c12',hairStyle:'cap',shirt:'#6d5df0',shirt2:'#c6bcff',pattern:'check',pants:'#2c2f38',shoes:'#f4f4f4',extra:'glasses'}
];

