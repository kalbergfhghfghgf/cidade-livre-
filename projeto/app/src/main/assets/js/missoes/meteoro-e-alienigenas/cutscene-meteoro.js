/* Roteiro de câmera da cutscene do meteoro (tempos em segundos).
   O núcleo do jogo executa as etapas e reaproveita balões/lábios/gestos. */
window.CL_CUTSCENE_METEORO={
  duracao:40,
  etapas:[
    {ate:4, nome:'navesVindoDaLua', texto:'🌙 Olha pro céu... o que são aquelas luzes vindo da Lua?'},
    {ate:8, nome:'meteoroCaindo', texto:'☄️ É um meteoro! Tá caindo na Cidade Nova!'},
    {ate:10,nome:'impacto', texto:'💥 O meteoro destruiu metade da Cidade Nova!'},
    {ate:18,nome:'panico', texto:''},
    {ate:24,nome:'ambulanciaECuriosos', texto:'🚑 A ambulância chegou! E o povo do Santa Cruz veio ver o que aconteceu.'},
    {ate:30,nome:'alienigenasSaindo', texto:'👽 Tem alienígenas saindo do meio da cratera!'},
    {ate:40,nome:'povoLutando', texto:''}
  ],
  etapaEm:function(t){
    for(var i=0;i<this.etapas.length;i++)if(t<this.etapas[i].ate)return this.etapas[i];
    return null;
  }
};
