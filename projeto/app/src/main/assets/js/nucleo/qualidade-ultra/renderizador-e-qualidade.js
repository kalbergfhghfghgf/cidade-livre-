/* Pastinha: nucleo/ — renderizador, qualidade Ultra travada, cena e câmera.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* ---------- Renderizador ULTRA ---------- */
var el=$('g'),cv=$('c'),W=el.clientWidth,H=el.clientHeight;
var R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
var QUALITY_KEY='cidadeLivreQualidadeV69';
var quality=(function(){
  try{
    var q=localStorage.getItem(QUALITY_KEY);
    if(['Ultra','Alto','Econômico'].indexOf(q)>=0)return q;
    localStorage.setItem(QUALITY_KEY,'Ultra'); /* v6.9: abre travado no Ultra */
  }catch(e){}
  return 'Ultra';
})(),dprScale=1;
function persistQuality(){try{localStorage.setItem(QUALITY_KEY,quality);}catch(e){}}
function applyPixelRatio(){
  var dpr=window.devicePixelRatio||1;
  var base=quality==='Ultra'?Math.min(dpr,1.5):quality==='Alto'?Math.min(dpr,1.25):1;
  R.setPixelRatio(quality==='Ultra'?base:Math.max(.55,base*dprScale)); /* Ultra: resolução fixa máxima, sem redução automática */
}
function applyQuality(){
  applyPixelRatio();
  R.shadowMap.enabled=false; /* v8.4: sem sombra nenhuma, HD/Ultra mantido */
  var seen=[];
  S.traverse(function(o){
    if(!o.material)return;
    var mats=Array.isArray(o.material)?o.material:[o.material];
    mats.forEach(function(m){if(seen.indexOf(m)<0){seen.push(m);m.needsUpdate=true;}});
  });
  var qb=$('qualityBtn');
  if(qb){qb.textContent=quality.toUpperCase();qb.classList.toggle('on',quality==='Ultra');
    qb.setAttribute('aria-pressed',quality==='Ultra'?'true':'false');}
  if($('qualityMenu'))$('qualityMenu').textContent='Gráfico: '+quality;
}
R.setSize(W,H,false);
cv.addEventListener('webglcontextlost',function(e){
  e.preventDefault();wireErrorBox();
  showError('A placa de vídeo do celular pausou o jogo (contexto WebGL perdido). Toque em "Tentar de novo" pra voltar.');
});
cv.addEventListener('webglcontextrestored',function(){location.reload();});
R.outputEncoding=THREE.sRGBEncoding;
R.toneMapping=THREE.ACESFilmicToneMapping;
R.toneMappingExposure=1.04;
R.shadowMap.enabled=false;
var S=new THREE.Scene();
S.fog=new THREE.Fog(0x7fb6de,155,430);
var cam=new THREE.PerspectiveCamera(56,W/H,0.1,780);
cam.position.set(0,26,42);

