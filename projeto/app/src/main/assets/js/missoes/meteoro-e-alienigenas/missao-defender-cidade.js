/* Missão especial: Defender a Cidade Nova.
   v7.5, como o Kma pediu: UMA onda só de alienígenas (a terceira onda
   não acabava). Matou todos -> aparece o círculo no meio da cratera ->
   vai até o círculo e aperta o botão -> finaliza, ganha os pontos uma
   vez e não aparece onda de novo. Regra pura, testável fora do jogo. */
window.CL_MISSAO_METEORO={
  titulo:'Defender a Cidade Nova',
  recompensa:800,
  ondas:[6],
  vidaAlienigena:6,
  danoTiroJogador:3,
  danoTiroAliado:1,
  centro:{x:-210,z:0},
  total:function(){return this.ondas[0];},
  restantes:function(onda,vivosNaOnda){
    return Math.max(0,vivosNaOnda);
  },
  /* estado: {visto,missao,onda,restantes,circulo} -> próximo estado */
  avancar:function(estado,evento){
    var s={visto:!!estado.visto,missao:estado.missao||0,
      onda:1,restantes:estado.restantes||0,circulo:!!estado.circulo,
      recompensa:0};
    if(evento==='entrouNaCidade'&&!s.visto){
      s.visto=true;s.missao=1;s.onda=1;s.restantes=this.ondas[0];
      s.circulo=false;
    }else if(evento==='ondaLimpa'&&s.missao===1&&!s.circulo){
      /* onda única limpa: NÃO nasce outra; abre o círculo da cratera */
      s.restantes=0;s.circulo=true;
    }else if(evento==='finalizarCirculo'&&s.missao===1&&s.circulo){
      s.missao=2;s.restantes=0;s.circulo=false;
      s.recompensa=this.recompensa;
    }
    return s;
  }
};
