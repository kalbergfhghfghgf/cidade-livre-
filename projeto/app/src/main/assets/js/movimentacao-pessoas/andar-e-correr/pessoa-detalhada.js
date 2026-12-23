/* Pastinha: pessoas/ — corpo detalhado de todas as pessoas, juntas e pose.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* ---------- Pessoa nova (modelo GLB do Kma) ----------
   v7.7: irmãos, NPCs, moradores e atores usam o SIDEKICK (Synty) com
   esqueleto, boquinha/olho e diferenciação de homem/mulher.
   O corpo antigo de código foi apagado destas pessoas: aqui fica só um
   marcador simples enquanto carrega (some quando o GLB entra) e as
   juntas invisíveis que o resto do jogo ainda consulta. */
function mkPersonNovo(o){
  var g=new THREE.Group();
  var placeholder=new THREE.Group();
  var corpo=new THREE.Mesh(new THREE.CylinderGeometry(.3,.38,1.35,12),
    C(new THREE.Color(o.shirt||'#2477c9').getHex(),.8));
  corpo.position.y=1.25;placeholder.add(corpo);
  var cabeca=new THREE.Mesh(new THREE.SphereGeometry(.3,14,10),
    C(new THREE.Color(o.skin||'#e8b48c').getHex(),.6));
  cabeca.position.y=2.28;placeholder.add(cabeca);
  g.add(placeholder);
  function junta(x,y,z){var j=new THREE.Group();j.position.set(x,y,z);g.add(j);return j;}
  var arms=[junta(-.5,2.0,0),junta(.5,2.0,0)];
  var legs=[junta(-.22,1.15,0),junta(.22,1.15,0)];
  var knees=[junta(-.22,.58,0),junta(.22,.58,0)];
  var elbows=[junta(-.55,1.55,0),junta(.55,1.55,0)];
  var head=junta(0,2.28,0);
  var mouth=new THREE.Group();mouth.position.set(0,-.12,.27);head.add(mouth);
  mouth.userData.oco=new THREE.Group();mouth.userData.oco.visible=false;
  mouth.add(mouth.userData.oco);
  var gun=makePistol(1);
  gun.position.set(.58,1.28,.18);gun.rotation.x=-.25;gun.visible=false;
  g.add(gun);
  var ESC=.68;g.scale.setScalar(ESC);
  var altura=(o.modelo3d&&o.modelo3d.altura)||1.8;
  g.userData={arms:arms,legs:legs,knees:knees,elbows:elbows,head:head,
    headY:altura*.9,totalH:altura,mouth:mouth,gun:gun};
  g.traverse(function(q){q.castShadow=false;});
  if(window.CL_MODELOS3D&&o.modelo3d){
    var op={};
    for(var k in o.modelo3d)op[k]=o.modelo3d[k];
    if(!op.nome)op.nome=o.name||o.n||'';
    if(!op.sexo)op.sexo=o.mulher?'f':'m';
    if(!op.cabelo){
      op.cabelo=o.hairStyle==='long'?'longo':o.hairStyle==='bun'?'coque':
        o.hairStyle==='bald'?'careca':'curto';
    }
    if(o.beard&&op.barba==null)op.barba=true;
    if(o.extra==='glasses'&&op.oculos==null)op.oculos=true;
    if(!op.cores){
      op.cores={shirt:o.shirt||'#2477c9',pants:o.pants||'#2c2f38',
        hair:o.hair||'#2c2f38',skin:o.skin||'#e8b48c',
        details:o.shirt2||'#ffffff'};
    }
    op.aoAplicar=function(visual){
      /* pistola na mão direita do modelo novo, quando tiver osso */
      var mao=null;
      visual.traverse(function(q){
        if(!mao&&q.isBone&&q.name==='prop_r')mao=q;
      });
      if(!mao)visual.traverse(function(q){
        if(!mao&&q.isBone&&q.name==='hand_r')mao=q;
      });
      if(mao){
        mao.add(gun);
        /* eixos do osso prop_r do SIDEKICK: giro testado na previa,
           cano para frente e cabo para baixo, na palma da mao direita */
        gun.position.set(0,.03,.02);
        gun.rotation.set(-Math.PI/2,Math.PI/2,0);
        var sy=Math.abs(visual.scale.y)||1;
        gun.scale.setScalar(.8/sy);
      }
    };
    window.CL_MODELOS3D.registrar(op.tipo||'irmao',g,placeholder,op);
  }
  return g;
}
/* ---------- Pessoa detalhada (reserva, sem modelo novo) ---------- */
function mkPerson(o){
  if(o&&o.modelo3d)return mkPersonNovo(o);
  var g=new THREE.Group();
  var h=o.h||1,w=o.w||1,belly=o.belly||0;
  var skin=M(grain(o.skin,450,.035,2),.6),shirt=M(clothTex(o),.9),
      pants=M(grain(o.pants,900,.1,3),.92),hairM=M(grain(o.hair,1400,.22,2),.88),
      shoeM=M(grain(o.shoes||'#eee',180,.06,1),.5),white=C(0xf6f4ef,.3),dark=C(0x17110d,.25);
  var lip=C(new THREE.Color(o.skin).multiplyScalar(.68).offsetHSL(-.02,.1,0).getHex(),.55);
  var legH=1.14*h,torsoH=1.0*h,hipY=legH,shY=hipY+torsoH-.06,headR=.29*(0.92+w*.09),headY=shY+headR+.17;
  var legs=[],knees=[],arms=[],elbows=[],i,side;
  var thin=.55+w*.45; /* grossura de braços e pernas */
  function lathe(pts,mat,seg){
    var q=new THREE.Mesh(new THREE.LatheGeometry(pts.map(function(p){return new THREE.Vector2(p[0],p[1]);}),seg||26),mat);
    return q;
  }
  function ball(r,mat,x,y,z,sx,sy,sz,parent){
    var q=SPH(r,mat);q.position.set(x,y,z);q.scale.set(sx||1,sy||1,sz||1);parent.add(q);return q;
  }
  /* pernas com joelho */
  var th=legH*.5,sh=legH*.5;
  for(i=0;i<2;i++){side=i?1:-1;
    var pv=new THREE.Group();pv.position.set(side*(.15*w+.04),hipY,0);
    pv.add(lathe([[0,-th],[.108*thin,-th],[.128*thin,-th*.62],[.165*thin,-th*.15],[.14*thin,.03],[0,.06]],pants,18));
    var kn=new THREE.Group();kn.position.y=-th;pv.add(kn);
    ball(.108*thin,pants,0,0,0,1,1,1,kn);
    kn.add(lathe([[0,-sh+.09],[.085*thin,-sh+.09],[.082*thin,-sh+.2],[.116*thin,-sh*.34],[.105*thin,0],[0,.02]],pants,18));
    ball(.15,shoeM,0,-sh+.085,.07,.88,.62,1.55,kn);
    ball(.11,shoeM,0,-sh+.13,-.01,.95,.8,1,kn);
    var sole=BX(.25,.045,.42,C(0x3a3a3c,.8));sole.position.set(0,-sh+.022,.07);kn.add(sole);
    g.add(pv);legs.push(pv);knees.push(kn);
  }
  /* tronco em uma peça só, com a barriga fazendo parte do corpo */
  var sw=.2+w*.2; /* ombro */
  var torso=lathe([[0,-.02],[.3*w+.04,0],[.3*w+.035,torsoH*.16],[.285*w+.045+belly*.12,torsoH*.34],[.3*w+.055+belly*.08,torsoH*.52],
    [sw+.03,torsoH*.74],[sw+.035,torsoH*.86],[sw*.8,torsoH*.96],[.13,torsoH*1.02],[0,torsoH*1.02]],shirt,32);
  var pos=torso.geometry.attributes.position;
  for(i=0;i<pos.count;i++){
    var x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),r=Math.hypot(x,z)||1;
    var bul=belly*Math.exp(-Math.pow((y/torsoH-.34)/.22,2));
    z*=.68;if(z>0)z+=bul*.75*(z/(r*.68));else z-=bul*.08*(-z/(r*.68));
    pos.setXYZ(i,x*(1+bul*.25),y,z);
  }
  torso.geometry.computeVertexNormals();torso.position.y=hipY;g.add(torso);
  ball(.3*w+.045,pants,0,hipY,0,1,.55,.7,g);
  var belt=lathe([[.3*w+.05,-.045],[.305*w+.052,.045]],C(0x241a12,.7),32);
  belt.scale.z=.72+belly*.25;belt.position.y=hipY+.07;g.add(belt);
  var buckle=BX(.11,.075,.03,new THREE.MeshStandardMaterial({color:0xd7dde3,roughness:.3,metalness:.7}));
  buckle.position.set(0,hipY+.07,(.3*w+.05)*(.72+belly*.25)+.01);g.add(buckle);
  var collar=new THREE.Mesh(new THREE.TorusGeometry(.135,.028,10,26),C(new THREE.Color(o.shirt2).getHex(),.9));
  collar.rotation.x=Math.PI/2;collar.scale.y=.85;collar.position.y=hipY+torsoH*1.005;g.add(collar);
  /* braços com cotovelo */
  var up=.47*h,low=.43*h;
  for(i=0;i<2;i++){side=i?1:-1;
    var p=new THREE.Group();p.position.set(side*(sw+.11),shY-.05,0);
    ball(.125*thin,shirt,-side*.02,-.01,0,1,1,.95,p);
    p.add(lathe([[0,-up*.6],[.092*thin,-up*.6],[.108*thin,-up*.3],[.12*thin,0],[0,.04]],shirt,18));
    p.add(lathe([[0,-up],[.072*thin,-up],[.084*thin,-up*.55],[0,-up*.5]],skin,16));
    var el=new THREE.Group();el.position.y=-up;p.add(el);
    ball(.073*thin,skin,0,0,0,1,1,1,el);
    el.add(lathe([[0,-low],[.046*thin+.006,-low],[.08*thin,-low*.3],[.072*thin,0],[0,.01]],skin,16));
    ball(.072,skin,0,-low-.065,.005,.95,1.15,.62,el);
    for(var fg=0;fg<4;fg++){
      var finger=CYL(.017,.014,.09,skin,7);
      finger.position.set((fg-1.5)*.032,-low-.155,.005);
      finger.rotation.z=(fg-1.5)*.06;el.add(finger);
    }
    var thumb=CYL(.02,.016,.085,skin,7);thumb.position.set(-side*.062,-low-.085,.02);thumb.rotation.z=side*.55;el.add(thumb);
    p.rotation.z=side*(.15+w*.07);g.add(p);arms.push(p);elbows.push(el);
  }
  var neck=CYL(.085+w*.02,.1+w*.03,.24,skin,18);neck.position.y=shY+.09;g.add(neck);
  /* cabeça */
  var head=new THREE.Group();head.position.y=headY;g.add(head);
  var R0=headR,fat=Math.max(0,w-1);
  ball(R0,skin,0,.01,0,.9,1.08,.95,head);
  ball(R0*.68,skin,0,-R0*.45,R0*.14,1+fat*.45,.74,.98,head);
  for(i=0;i<2;i++){side=i?1:-1;
    var ex=side*R0*.33,ey=R0*.07;
    ball(R0*.13,white,ex,ey,R0*.83,1.15,.72,.6,head);
    ball(R0*.066,C(0x4a2c16,.2),ex,ey,R0*.905,1,1,.5,head);
    ball(R0*.032,dark,ex,ey,R0*.935,1,1,.5,head);
    ball(R0*.014,C(0xffffff,.1),ex+R0*.025,ey+R0*.028,R0*.953,1,1,.5,head);
    var lid=new THREE.Mesh(new THREE.TorusGeometry(R0*.145,R0*.025,6,14,Math.PI*.8),skin);
    lid.position.set(ex,ey-R0*.025,R0*.89);lid.rotation.z=Math.PI*.1;lid.scale.y=.8;head.add(lid);
    var brow=CYL(R0*.028,R0*.018,R0*.3,hairM,8);brow.position.set(ex,R0*.27,R0*.88);brow.rotation.z=Math.PI/2+side*.1;head.add(brow);
    ball(R0*.21,skin,side*R0*.9,-R0*.04,-R0*.02,.4,.95,.65,head);
    ball(R0*.085,lip,side*R0*.94,-R0*.04,R0*.04,.25,.9,.55,head);
  }
  var bridgeN=CYL(R0*.045,R0*.085,R0*.34,skin,10);bridgeN.position.set(0,-R0*.05,R0*.92);bridgeN.rotation.x=-.3;head.add(bridgeN);
  ball(R0*.1,skin,0,-R0*.22,R0*.95,1.1,.8,.85,head);
  var mouth=new THREE.Group();mouth.position.set(0,-R0*.46,R0*.85);head.add(mouth);
  ball(R0*.17,lip,0,R0*.02,0,1.15,.19,.45,mouth);
  ball(R0*.15,lip,0,-R0*.045,-R0*.008,1.05,.24,.45,mouth);
  var oco=new THREE.Group();oco.visible=false;mouth.add(oco);mouth.userData.oco=oco;
  ball(R0*.12,C(0x2a0b0d,.9),0,-R0*.012,R0*.012,1.05,.34,.55,oco);
  var dentes=BX(R0*.17,R0*.022,R0*.02,white);dentes.position.set(0,R0*.008,R0*.078);oco.add(dentes);
  if(o.beard){ball(R0*.74,hairM,0,-R0*.55,R0*.17,1,.62,.86,head);mouth.position.z=R0*.99;}
  /* cabelo: casca que segue o formato da cabeça, com a testa livre */
  function shell(r,theta,tilt,mat){
    var q=new THREE.Mesh(new THREE.SphereGeometry(r,28,18,0,Math.PI*2,0,theta),mat);
    var casca=new THREE.Group();casca.scale.set(.9,1.08,.95);casca.position.y=.01;q.rotation.x=tilt;casca.add(q);head.add(casca);return q;
  }
  var style=o.hairStyle||'cap';
  if(style!=='bald'){
    shell(R0*1.06,Math.PI*.53,-.6,hairM);
    for(i=0;i<9;i++){ball(R0*.2,hairM,(i-4)*R0*.16,R0*(.83-Math.pow((i-4)/4,2)*.27),R0*(.56-Math.pow((i-4)/4,2)*.22),1,.62,1,head);}
    if(style==='mohawk'){for(i=0;i<8;i++){var a=-.9+i*.3;ball(R0*.2,hairM,0,Math.cos(a)*R0*1.16,-Math.sin(a)*R0*1.02+R0*.1,.55,1.25,.85,head);}}
    if(style==='bun'){ball(R0*.42,hairM,0,R0*.78,-R0*.66,1,1,1,head);}
    if(style==='long'){ball(R0*.95,hairM,0,-R0*.35,-R0*.36,1.05,1.3,.62,head);
      for(i=0;i<2;i++){side=i?1:-1;ball(R0*.3,hairM,side*R0*.82,-R0*.45,0,.62,2.3,.85,head);}}
    if(style==='hat'){var brim=CYL(R0*1.35,R0*1.35,.035,C(0xd9a441,.9),28);brim.position.y=R0*.62;head.add(brim);
      var top=CYL(R0*.74,R0*.88,R0*.6,C(0xe6b84f,.9),24);top.position.y=R0*.92;head.add(top);}
  }
  if(o.extra==='headphones'){
    var band=new THREE.Mesh(new THREE.TorusGeometry(R0*1.12,.028,8,28,Math.PI),C(0x59b7ff,.4));head.add(band);
    for(i=0;i<2;i++){side=i?1:-1;var cup=CYL(.11,.11,.09,C(0x59b7ff,.4),18);
      cup.rotation.z=Math.PI/2;cup.position.set(side*R0*1.03,0,0);head.add(cup);}
  }
  if(o.extra==='glasses'){
    var fr=C(0x141414,.3);
    for(i=0;i<2;i++){side=i?1:-1;var gl=new THREE.Mesh(new THREE.TorusGeometry(R0*.21,R0*.028,8,26),fr);
      gl.position.set(side*R0*.33,R0*.07,R0*1.01);gl.scale.y=.82;head.add(gl);
      var haste=BX(R0*.035,R0*.035,R0*.8,fr);haste.position.set(side*R0*.74,R0*.09,R0*.62);haste.rotation.y=-side*.5;head.add(haste);}
    var bridge=BX(R0*.25,R0*.035,R0*.035,fr);bridge.position.set(0,R0*.12,R0*1.02);head.add(bridge);
  }
  if(o.extra==='capBack'){
    shell(R0*1.09,Math.PI*.4,-.25,C(0xd83a34,.8));
    var peak=BX(R0*1.2,.035,R0*.8,C(0xd83a34,.8));peak.position.set(0,R0*.55,-R0*1.15);head.add(peak);
  }
  var gun=makePistol(1);
  gun.position.set(0,-low-.1,.10);gun.visible=false;
  elbows[1].add(gun);
  /* escala crível: ~1,68m Mário, ~1,94m André, ~2,07m Kalber (cabe nas portas/carros) */
  var ESC=.68;g.scale.setScalar(ESC);
  g.userData={arms:arms,legs:legs,knees:knees,elbows:elbows,head:head,headY:headY*ESC,totalH:(headY+headR)*ESC,mouth:mouth,gun:gun};
  g.traverse(function(o){o.castShadow=false;}); /* pessoa sem sombra, jogo mais leve */
  return g;
}
/* joelhos e cotovelos acompanham o movimento */
function juntas(p,t,dt){
  var jk=dampK(16,dt==null?.016:dt),ek=dampK(13,dt==null?.016:dt);
  var u=p.g.userData,i,falando=p.talkUntil&&performance.now()<p.talkUntil;
  if(u.mouth){
    if(falando){
      var te=(performance.now()-(p.talkStart||0))/1000;
      var abertura=Math.max(0,Math.sin(te*13.5)+Math.sin(te*7.1+1.3)*.55);
      if(Math.sin(te*2.2)<-.82)abertura*=.15; /* pausa curta entre frases */
      u.mouth.scale.set(1,.45+abertura*.85,1);
      if(u.mouth.userData.oco)u.mouth.userData.oco.visible=abertura>.28;
    }else{
      u.mouth.scale.set(1,1,1);
      if(u.mouth.userData.oco)u.mouth.userData.oco.visible=false;
    }
  }
  for(i=0;i<2;i++){
    var k=0,e=-.14;
    if(p.mv){var fase=p.ph+i*Math.PI;k=.08+Math.max(0,Math.cos(fase))*1.05;e=-.45-Math.max(0,-Math.sin(fase))*.45;}
    else if(falando)e=-.95-Math.sin(t*6.3+i*2+(p.seedOff||0))*.45;
    if(p.equipped&&!falando)e=i?-.1:-.55;
    u.knees[i].rotation.x+=(k-u.knees[i].rotation.x)*jk;
    u.elbows[i].rotation.x+=(e-u.elbows[i].rotation.x)*ek;
  }
  u.head.rotation.z=Math.sin(p.mv?p.ph:t*1.4+(p.seedOff||0))*(p.mv?.05:.02);
}
function pose(p,t,dt){
  var u=p.g.userData;
  /* modelo GLB novo: animação do próprio modelo (ou balanço do corpo) */
  if(window.CL_MODELOS3D&&u.modelo3d&&
     window.CL_MODELOS3D.animarPessoa(p,t,dt)){
    juntas(p,t,dt); /* boca/gestos invisíveis continuam sincronizados */
    return;
  }
  juntas(p,t,dt);
  if(p.mv){
    p.ph+=dt*(p.d&&p.d.sp?p.d.sp:6)*1.55*(p.speedFactor||1);
    var s=Math.sin(p.ph);
    u.legs[0].rotation.x=s*.78;u.legs[1].rotation.x=-s*.78;
    u.arms[0].rotation.x=-s*.66;u.arms[1].rotation.x=s*.66;
    if(p.equipped){u.arms[1].rotation.x=-1.32;u.arms[1].rotation.z=.08;}
    p.g.position.y=(p.baseY||0)+Math.abs(Math.cos(p.ph))*.04;
    u.head.rotation.z=Math.sin(p.ph)*.035;
  }else{
    var dec=Math.pow(.8,dt*60),dec2=Math.pow(.82,dt*60),dec3=Math.pow(.85,dt*60);
    p.g.position.y=(p.baseY||0)+(p.g.position.y-(p.baseY||0))*dec;
    u.legs[0].rotation.x*=dec2;u.legs[1].rotation.x*=dec2;
    if(p.equipped&&!(p.talkUntil&&performance.now()<p.talkUntil)){
      u.arms[1].rotation.x=-1.32;u.arms[1].rotation.z=.08;
      u.arms[0].rotation.x=-1.05;u.arms[0].rotation.z=-.35;
      u.head.rotation.x*=dec3;u.head.rotation.z*=dec3;
    }else if(p.talkUntil&&performance.now()<p.talkUntil){
      /* Cutscene: gesticula com as duas mãos no ritmo da fala, cabeça acompanha */
      var gt=(performance.now()-(p.talkStart||0))/1000*5.2+(p.seedOff||0);
      var enfase=.5+.5*Math.sin(gt*.5);
      u.arms[0].rotation.x=-.62+Math.sin(gt)*.34*enfase;
      u.arms[1].rotation.x=-.62+Math.cos(gt*.92)*.34*enfase;
      u.arms[0].rotation.z=-.42+Math.sin(gt*.66)*.16;
      u.arms[1].rotation.z=.42+Math.cos(gt*.66)*.16;
      u.head.rotation.x=Math.sin(gt*.55)*.07;
      u.head.rotation.z=Math.sin(gt*.4)*.045;
    }else{
      u.arms[0].rotation.x=Math.sin(t*1.6+(p.seedOff||0))*.06;
      u.arms[1].rotation.x=-Math.sin(t*1.6+(p.seedOff||0))*.06;
      u.arms[0].rotation.z=-.24;u.arms[1].rotation.z=.24;
      u.head.rotation.x*=dec3;u.head.rotation.z*=dec3;
    }
  }
}
function face(p,vx,vz,dt){
  var ta=Math.atan2(vx,vz),df=ta-p.g.rotation.y;
  while(df>Math.PI)df-=Math.PI*2;while(df<-Math.PI)df+=Math.PI*2;
  p.g.rotation.y+=df*Math.min(1,dt*11);
}

