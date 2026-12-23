/* Pastinha: falas-cutscenes-missoes/ — balõezinhos de fala com gestos.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* ---------- Balõezinhos de fala com gestos ---------- */
var dialogue=[],dialogueUntil=0,afterDialogue=null,currentLine=null;
function say(lines,current,lock,after,contexto){
  var entidades=lines.map(function(l){
    return speakerEntity(l[0],current||P[ctrl]);});
  dialogue=lines.map(function(l,i){
    var ent=entidades[i];
    /* parceiro da conversa: outra pessoa da cena (ou o jogador), para a
       camera enquadrar os dois DE LADO, conversando um com o outro */
    var parceiro=null;
    for(var j=0;j<entidades.length;j++)
      if(entidades[j]&&entidades[j]!==ent){parceiro=entidades[j];break;}
    if(!parceiro&&ent!==(current||P[ctrl]))parceiro=current||P[ctrl];
    return {entity:ent,partner:parceiro,name:ent.name||ent.d.n,text:l[1],
      emocao:l[2]||null,contexto:contexto||null,
      color:ent.d&&ent.d.col?ent.d.col:'#2477c9'};
  });
  dialogueLock=true; /* v6.7: toda fala de personagem é cutscene, sem exceção */
  afterDialogue=after||null;
  nextLine();
}
function nextLine(){
  if(!dialogue.length){
    if(currentLine&&currentLine.entity&&window.CL_EXPRESSOES)
      CL_EXPRESSOES.encerrar(currentLine.entity);
    currentLine=null;$('bubble').style.display='none';dialogueLock=false;calar();cine.quem=null;
    var cb=afterDialogue;afterDialogue=null;if(cb)cb();
    return;
  }
  if(currentLine&&currentLine.entity){
    currentLine.entity.talkUntil=0; /* boca fecha ao trocar */
    if(window.CL_EXPRESSOES)CL_EXPRESSOES.encerrar(currentLine.entity);
  }
  currentLine=dialogue.shift();
  var ent=currentLine.entity,player=P[ctrl];
  var durAudio=window.CL_VOZES_GRAVADAS?
    CL_VOZES_GRAVADAS.duracao(currentLine.name,currentLine.text):0;
  var durFala=durAudio>0?
    Math.round(clamp(durAudio*1000+450,1800,14000)):
    Math.round(clamp(1900+currentLine.text.length*62,2800,9500));
  ent.talkStart=performance.now();ent.talkUntil=ent.talkStart+durFala;
  /* expressão e gesto começam no mesmo instante da voz e do balão */
  if(window.CL_EXPRESSOES){
    currentLine.emocaoAplicada=CL_EXPRESSOES.iniciarFala(ent,
      currentLine.name,currentLine.text,currentLine.emocao,
      currentLine.contexto,durFala);
    /* quem ouve reage no rosto, sem gesticular por cima de quem fala */
    if(ent!==player){
      var espelho={pavor:'preocupacao',medo:'preocupacao',
        alegria:'alegria',carinho:'carinho',tristeza:'preocupacao',
        dor:'preocupacao',raiva:'preocupacao',
        determinacao:'determinacao',surpresa:'surpresa'}[
          currentLine.emocaoAplicada]||'conversa';
      CL_EXPRESSOES.definir(player,espelho,durFala/1000+.3);
    }
  }
  if(ent!==player&&ent.grupo!=='ferido'){
    face(ent,player.g.position.x-ent.g.position.x,player.g.position.z-ent.g.position.z,1);
    face(player,ent.g.position.x-player.g.position.x,ent.g.position.z-player.g.position.z,1);
  }
  $('bubbleName').textContent=currentLine.name;
  $('bubbleName').style.color=currentLine.color;
  $('bubbleText').textContent=currentLine.text;
  $('bubble').style.display='block';
  dialogueUntil=performance.now()+durFala;
  falar(currentLine.name,currentLine.text,null,function(){
    /* a voz terminou: a boca para junto, sem ficar mexendo à toa */
    if(currentLine&&currentLine.entity===ent){
      ent.talkUntil=Math.min(ent.talkUntil,performance.now()+180);
      /* gesto para junto da voz; o rosto relaxa logo em seguida */
      ent.emocaoRestante=Math.min(ent.emocaoRestante||0,.42);
    }
  });
}
$('bubble').addEventListener('click',function(){nextLine();});
/* pular a cutscene sem travar: encerra as falas e roda o fim da cena uma vez */
function skipDialogue(){
  if(typeof meteoroCena!=='undefined'&&meteoroCena){meteoroPular();return;}
  if(!currentLine)return;
  if(currentLine.entity){
    currentLine.entity.talkUntil=0;
    if(window.CL_EXPRESSOES)CL_EXPRESSOES.encerrar(currentLine.entity);
  }
  dialogue=[];calar();
  nextLine();
}
if($('bubbleSkip'))$('bubbleSkip').addEventListener('click',function(e){
  e.stopPropagation();skipDialogue();
});
var projV=new THREE.Vector3();
function placeBubble(){
  if(!currentLine)return;
  var ent=currentLine.entity;
  projV.set(ent.g.position.x,ent.g.userData.totalH+.55,ent.g.position.z).project(cam);
  var x=clamp((projV.x*.5+.5)*W,105,W-105);
  var y=clamp((-projV.y*.5+.5)*H,120,H-150);
  var b=$('bubble');b.style.left=x+'px';b.style.top=y+'px';
}

