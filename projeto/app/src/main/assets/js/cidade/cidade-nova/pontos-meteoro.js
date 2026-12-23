/* Cidade Nova: pontos da história do meteoro.
   A cidade fica a oeste da ponte; a cratera é no centro, sem fechar as ruas. */
window.CL_CIDADE_NOVA={
  centro:{x:-210,z:0},
  cratera:{x:-210,z:0,raio:11},
  entrada:{x:-172,z:0},
  areaCentral:{x1:-248,x2:-174,z1:-42,z2:42},
  /* região inteira da segunda cidade (inclui a entrada leste e as ruas largas):
     entrar nela já dispara a história, não precisa ir ao ponto exato do centro */
  areaCidade:{x1:-262,x2:-150,z1:-88,z2:82},
  dentroDaCidadeNova:function(x,z){
    var a=this.areaCidade;
    return x>=a.x1&&x<=a.x2&&z>=a.z1&&z<=a.z2;
  },
  dentroDaAreaCentral:function(x,z){return this.dentroDaCidadeNova(x,z);},
  /* calçadas livres: fora das pistas x=-190/-230 e fora dos prédios */
  faixasPedestres:[-197,-183,-223,-237],
  pontosSeguros:[[-183,-34],[-183,34],[-237,-34],[-237,34],[-197,52],[-223,-52]],
  ambulancia:{x:-196,z:7,heading:-Math.PI/2},
  curiosos:[[-186,10],[-188,13],[-184,14],[-190,16]],
  feridos:[[-201,6],[-219,-7],[-204,-10]],
  naves:[[-210,-16],[-226,18],[-194,20]]
};
