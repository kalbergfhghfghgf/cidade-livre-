/* Pastinha: nucleo/ — ajudas gerais e caixa de erro.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* CIDADE LIVRE ULTRA — Santa Cruz (bairro completo, mapa contido)
   3 personagens separados (troca estilo GTA), NPCs, 15 missões com balõezinhos,
   mar/praia, aeroporto, avião, moto, pássaros, bar, loja de armas e de carros. */
function $(id){return document.getElementById(id);}
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v));};
var lerp=function(a,b,t){return a+(b-a)*t;};
var dist2=function(ax,az,bx,bz){return Math.hypot(ax-bx,az-bz);};
var seed=41; function rnd(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646;}
function pick(a){return a[Math.floor(rnd()*a.length)];}
var bootDone=false,paused=false,pauseStartedAt=0;
function dampK(k,dt){return 1-Math.exp(-k*Math.max(0,dt||0));}
function setText(el,txt){if(el&&el._clTxt!==txt){el._clTxt=txt;el.textContent=txt;}}
function showError(msg){
  try{
    var box=$('errorBox');
    if(box){if($('errorText'))$('errorText').textContent=msg;box.style.display='flex';}
    else if(!bootDone)alert(msg);
  }catch(e){}
}
function wireErrorBox(){
  var r=$('errorRetry'),c=$('errorClear');
  if(r&&!r._clWired){r._clWired=1;r.addEventListener('click',function(){location.reload();});}
  if(c&&!c._clWired){c._clWired=1;c.addEventListener('click',function(){
    try{localStorage.removeItem('cidadeLivreUltra');}catch(e){}location.reload();});}
}
window.addEventListener('error',function(e){
  if(!bootDone){wireErrorBox();showError('Ops! Algo travou ao abrir o jogo. Toque em "Tentar de novo" ou limpe o save pra recomeçar.');}
});
window.CL=window.CL||{back:function(){return false;}};

