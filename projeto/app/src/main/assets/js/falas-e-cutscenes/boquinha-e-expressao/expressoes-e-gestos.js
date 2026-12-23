/* Pastinha: falas-cutscenes-missoes/ — expressões e gestos (v7.8).
   Cada fala ganha uma emoção; o rosto (morphs SIDEKICK), a cabeça, o
   tronco e os braços acompanham a boquinha, a voz e o balão no mesmo
   tempo. O módulo é puro (sem DOM) para poder ser testado em Node. */
(function(raiz){
  'use strict';

  /* Valores-alvo dos morphs e do corpo por emoção.
     brow: sobrancelha levantada (negativo = franzida/baixa)
     smile: sorriso (negativo = cantos da boca para baixo)
     jawBase/jawAmp: boca aberta de base + amplitude ao falar
     mouthClose: lábios apertados
     eyeWide: olho arregalado (reduz o piscar e abre a pálpebra)
     eyeSquint: olho apertado (sorriso, raiva, dor)
     headPitch/headTilt/spinePitch: cabeça e tronco acompanhando
     tremor: tremida de medo/dor; gesto: força do gesto de braços */
  var PERFIS={
    neutro:      {brow:.06,smile:.14,jawBase:0,  jawAmp:.72,mouthClose:.08,
                  eyeWide:0,  eyeSquint:.04,headPitch:0,   headTilt:0,
                  spinePitch:0,   tremor:0,  gesto:.35},
    conversa:    {brow:.20,smile:.30,jawBase:.02,jawAmp:.78,mouthClose:.04,
                  eyeWide:.05,eyeSquint:.10,headPitch:.015,headTilt:.035,
                  spinePitch:.02, tremor:0,  gesto:.72},
    alegria:     {brow:.42,smile:1,  jawBase:.10,jawAmp:.72,mouthClose:0,
                  eyeWide:.08,eyeSquint:.48,headPitch:-.045,headTilt:.07,
                  spinePitch:-.035,tremor:0, gesto:1},
    carinho:     {brow:.34,smile:.82,jawBase:.05,jawAmp:.68,mouthClose:.02,
                  eyeWide:.04,eyeSquint:.34,headPitch:.035,headTilt:.10,
                  spinePitch:.035,tremor:0,  gesto:.78},
    surpresa:    {brow:.95,smile:.08,jawBase:.48,jawAmp:.72,mouthClose:0,
                  eyeWide:.85,eyeSquint:0,  headPitch:-.10,headTilt:.03,
                  spinePitch:-.07,tremor:.12,gesto:.95},
    medo:        {brow:1,  smile:-.08,jawBase:.34,jawAmp:.95,mouthClose:0,
                  eyeWide:.95,eyeSquint:0,  headPitch:-.06,headTilt:.05,
                  spinePitch:-.09,tremor:.55,gesto:1.15},
    pavor:       {brow:1,  smile:-.16,jawBase:.68,jawAmp:1.05,mouthClose:0,
                  eyeWide:1,  eyeSquint:0,  headPitch:-.13,headTilt:.08,
                  spinePitch:-.14,tremor:1,  gesto:1.35},
    preocupacao: {brow:.68,smile:-.04,jawBase:.08,jawAmp:.66,mouthClose:.18,
                  eyeWide:.42,eyeSquint:.12,headPitch:.07, headTilt:.06,
                  spinePitch:.06, tremor:.16,gesto:.72},
    tristeza:    {brow:.58,smile:-.42,jawBase:.10,jawAmp:.48,mouthClose:.28,
                  eyeWide:.08,eyeSquint:.30,headPitch:.20, headTilt:.05,
                  spinePitch:.13, tremor:.28,gesto:.38},
    dor:         {brow:.72,smile:-.48,jawBase:.28,jawAmp:.62,mouthClose:.34,
                  eyeWide:.12,eyeSquint:.72,headPitch:.16, headTilt:.12,
                  spinePitch:.16, tremor:.65,gesto:.30},
    raiva:       {brow:-.62,smile:-.34,jawBase:.14,jawAmp:.88,mouthClose:.38,
                  eyeWide:.18,eyeSquint:.58,headPitch:.10, headTilt:-.03,
                  spinePitch:.11, tremor:.22,gesto:1.2},
    determinacao:{brow:-.38,smile:-.08,jawBase:.08,jawAmp:.84,mouthClose:.24,
                  eyeWide:.28,eyeSquint:.38,headPitch:.045,headTilt:0,
                  spinePitch:.075,tremor:.05,gesto:1.05}
  };
  var CAMPOS=Object.keys(PERFIS.neutro);

  function normalizar(txt){
    return String(txt||'').toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  }
  function tem(txt,padrao){return padrao.test(txt);}

  /* Detecta a emoção da fala pelo texto, por quem fala e pelo contexto
     da cena. Uma emoção explícita na linha (terceiro item) sempre vence. */
  function detectar(nome,texto,contexto,explicita){
    if(explicita&&PERFIS[explicita])return explicita;
    var n=normalizar(nome),t=normalizar(texto),c=normalizar(contexto);
    if(c==='panico'){
      if(tem(t,/preciso ajudar|nao vai machucar|defender|fiquem atras/))
        return 'determinacao';
      return tem(n,/moradora|mulher|dona/)||tem(t,/nossa senhora|meu deus|socorro/)
        ?'pavor':'medo';
    }
    if(c==='curiosos')
      return tem(t,/alguma coisa|cratera|olha ali/)?'medo':'surpresa';
    if(c==='alienigenas'||c==='invasao')
      return tem(n,/zorg|alien/)?'raiva':'determinacao';
    if(c==='vitoria')
      return tem(t,/obrigad|salvaram|acabou/)?'alegria':'carinho';
    if(tem(n,/zorg/)&&tem(t,/nossa|tomar|terráqueos|terraqueos/))return 'raiva';
    if(tem(t,/socorro|nossa senhora|meu deus.*(aconteceu|destru|meteoro)|corre,? gente|meteoro.*(caiu|destru)|metade.*destru|gente ferida|chamem a ambulancia/))
      return 'pavor';
    if(tem(t,/meu filho|meu amor|meus meninos|mae fez|mae reza|mae ficou|orgulho de voces|familia unida|deus abencoe|a paz|heroi|nossa casinha|tesouro|reconstrói junto|reconstroi junto|voltem sempre|sonho da familia|homens de bem|saudade|nossa casa|igreja sempre cuidou|cuidar do bairro|sentem aqui, filhos|pai quer saber|fe em deus/))
      return 'carinho';
    if(tem(t,/ferid|machuc|doendo|dor\b|voce caiu|caiu, mas|preocupad|chor|triste|perdi umas|perdeu/))
      return tem(t,/ferid|machuc|doendo|dor\b|voce caiu/)?'dor':'tristeza';
    if(tem(t,/ninguem vai tomar|defendam|nao fogem|peguei voce|multa|so atira|regra numero um|nunca em gente|juizo/))
      return tem(t,/peguei|multa/)?'raiva':'determinacao';
    if(tem(t,/cuidado|se cuida|devagar nas esquinas|dirige devagar/))
      return 'preocupacao';
    if(tem(t,/medo|perigo|seja o que for|alguma coisa saindo|bandido/))
      return 'medo';
    if(tem(t,/olha so|olha ali|olha isso|que maquina|chegou na hora|foi um meteoro|o que sao|o que aconteceu|que bom te ver|esportivo novo|cidade alienigena de verdade|terra ali no ceu/))
      return 'surpresa';
    if(tem(t,/bom dia|que bom|obrigad|parabens|conseguimos|festa|delicia|perfeito|salvaram|muito obrigad|menino de ouro|valeud|valeu demais|boa volta|boa viagem|aproveita|zerada|geladinho|conversa e boa|fresquinha|combin|test-drive|passeio|pouso perfeito|ceu limpo|obrigado, pessoal|melhor do mundo|nao tem limite|rei da pista|escapei|completou todas|ajudou o bairro inteiro|entao bora|familia orgulhosa|festinha/))
      return 'alegria';
    if(tem(t,/quero fazer dinheiro|trabalhando, ajudando|trabalho honesto|sonho dos irmaos|trabalhando duro|vai virar realidade|comprar nossa primeira casa|roubar o banco|volta mais rapida|agora e a lua/))
      return 'determinacao';
    if(tem(n,/hilda|kayra|pastor daniel/))return 'carinho';
    if(tem(n,/dona cida|dona|lucia|fernanda|bia|carla/))return 'conversa';
    if(tem(n,/policial/))return 'determinacao';
    return 'conversa';
  }

  function perfil(emocao){
    var base=PERFIS[emocao]||PERFIS.neutro,saida={};
    CAMPOS.forEach(function(k){saida[k]=base[k];});
    return saida;
  }
  function perfilNeutro(){return perfil('neutro');}

  /* Instantes (em segundos de fala) das palavras fortes: o gesto ganha
     ênfase junto da voz, em vez de repetir um balanço robótico. */
  function marcasDeEnfase(texto,duracaoSeg){
    var palavras=String(texto||'').trim().split(/\s+/).filter(Boolean);
    if(!palavras.length||!(duracaoSeg>0))return [0];
    var marcas=[],total=palavras.join(' ').length||1,acum=0;
    palavras.forEach(function(palavra,i){
      var limpa=normalizar(palavra).replace(/[^a-z0-9]/g,'');
      var forte=i===0||/[!?.…]$/.test(palavra)||
        /^(nossa|meu|deus|socorro|corre|olha|ninguem|nunca|preciso|defendam|obrigada|obrigado|parabens|conseguimos|calma|ei|bom|que)$/.test(limpa)||
        palavra===palavra.toUpperCase()&&limpa.length>2;
      if(forte)marcas.push(duracaoSeg*acum/total);
      acum+=palavra.length+1;
    });
    return marcas.length?marcas:[0];
  }

  function garantirEstado(ent){
    if(!ent.expressaoAtual)ent.expressaoAtual=perfilNeutro();
    if(!ent.emocao)ent.emocao='neutro';
    if(ent.emocaoRestante==null)ent.emocaoRestante=0;
    if(ent.gestoTempo==null)ent.gestoTempo=0;
    if(ent.gestoDuracao==null)ent.gestoDuracao=0;
    return ent;
  }

  /* Começa junto com talkStart/voz/balão: mesma chamada, mesmo instante. */
  function iniciarFala(ent,nome,texto,explicita,contexto,duracaoMs){
    if(!ent)return 'neutro';
    garantirEstado(ent);
    var emocao=detectar(nome||ent.name,texto,contexto,explicita);
    ent.emocao=emocao;
    ent.emocaoFala=emocao;
    ent.emocaoRestante=Math.max(.4,(duracaoMs||0)/1000+.28);
    ent.gestoTempo=0;
    ent.gestoDuracao=Math.max(.4,(duracaoMs||0)/1000);
    ent.gestoMarcas=marcasDeEnfase(texto,ent.gestoDuracao);
    ent.gestoTexto=String(texto||'');
    return emocao;
  }

  /* Emoção ambiente (pânico correndo, ferido, aliado lutando, alívio):
     rosto e corpo reagem mesmo sem a pessoa estar falando. */
  function definir(ent,emocao,segundos,forcar){
    if(!ent||!PERFIS[emocao])return;
    garantirEstado(ent);
    var agora=(typeof performance!=='undefined'&&performance.now)?
      performance.now():Date.now();
    var falando=ent.talkUntil&&agora<ent.talkUntil;
    if(falando&&!forcar)return;
    ent.emocao=emocao;
    ent.emocaoRestante=Math.max(ent.emocaoRestante||0,segundos||3);
    if(ent.gestoDuracao<=0||ent.gestoTempo>=ent.gestoDuracao){
      ent.gestoTempo=0;ent.gestoDuracao=Math.max(1,segundos||3);
      ent.gestoMarcas=[0,.45,1.1,1.9];
    }
  }

  function encerrar(ent){
    if(!ent)return;
    garantirEstado(ent);
    ent.emocao='neutro';
    ent.emocaoFala=null;
    ent.emocaoRestante=0;
    ent.gestoDuracao=0;
  }

  /* Avança a expressão com dt (congela na pausa junto do jogo) e devolve
     o perfil já interpolado + força do gesto neste quadro. */
  function atualizar(ent,dt,agoraMs){
    if(!ent)return {perfil:perfilNeutro(),emocao:'neutro',falando:false,
      gesto:0,pulso:0,tempo:0};
    garantirEstado(ent);
    dt=Math.max(0,Math.min(.1,dt||0));
    var agora=agoraMs==null?Date.now():agoraMs;
    var falando=!!(ent.talkUntil&&agora<ent.talkUntil);
    if(falando)ent.gestoTempo+=dt;
    else if(ent.emocaoRestante>0)ent.emocaoRestante-=dt;

    var alvoNome=(falando||ent.emocaoRestante>0)?ent.emocao:'neutro';
    if(!falando&&ent.emocaoRestante<=0&&ent.emocao!=='neutro'&&
       !ent.panico&&ent.grupo!=='ferido')
      ent.emocao='neutro';
    var alvo=PERFIS[alvoNome]||PERFIS.neutro;
    var velocidade=(alvoNome==='pavor'||alvoNome==='medo'||alvoNome==='surpresa')
      ?11:(alvoNome==='neutro'?5.2:7.5);
    var k=1-Math.exp(-dt*velocidade);
    CAMPOS.forEach(function(campo){
      ent.expressaoAtual[campo]+=(alvo[campo]-ent.expressaoAtual[campo])*k;
    });

    /* Gesto: entra com a fala, ganha ênfase nas palavras fortes e sai
       quando a voz acaba. Ambiente (pânico/dor/luta) gesticula também. */
    var ambiente=!!(ent.panico||ent.grupo==='ferido'||
      (ent.grupo==='aliado'&&ent.atirando)||
      (ent.emocaoRestante>0&&ent.gestoAmbiente));
    var gesto=0,pulso=0;
    if(falando||ambiente){
      if(ambiente&&!falando)ent.gestoTempo+=dt;
      var entrada=Math.min(1,ent.gestoTempo/.16);
      var restante=falando?(ent.talkUntil-agora)/1000:
        Math.max(0,ent.emocaoRestante||0);
      var saida=ambiente&&!falando?1:Math.min(1,restante/.24);
      (ent.gestoMarcas||[0]).forEach(function(marca){
        var d=ent.gestoTempo-marca;
        if(d>=0&&d<.55)pulso=Math.max(pulso,Math.exp(-d*5.2));
      });
      if(ambiente&&!falando)
        pulso=Math.max(pulso,.45+.35*Math.sin(ent.gestoTempo*4.6+
          (ent.seedOff||0)));
      gesto=Math.max(0,Math.min(1,entrada))*Math.max(0,Math.min(1,saida))*
        (.74+.26*pulso);
    }
    return {perfil:ent.expressaoAtual,emocao:alvoNome,falando:falando,
      gesto:gesto,pulso:pulso,tempo:ent.gestoTempo};
  }

  var api={PERFIS:PERFIS,detectar:detectar,perfil:perfil,
    marcasDeEnfase:marcasDeEnfase,iniciarFala:iniciarFala,
    definir:definir,encerrar:encerrar,atualizar:atualizar};
  raiz.CL_EXPRESSOES=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
