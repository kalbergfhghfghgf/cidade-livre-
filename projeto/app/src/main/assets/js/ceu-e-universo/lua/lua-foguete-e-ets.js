/* Pastinha: lua-e-planetas/ — base, foguete, Lua, Terra vista do espaço e ETs da Lua.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* ---------- Base SpaceX, foguete e Lua ---------- */
var rocket=new THREE.Group(),rocketState=null;
(function buildRocket(){
  var pad=CYL(5.2,5.8,.7,C(0x59616b,.8),28);pad.position.set(107,.35,30);world.add(pad);
  var visualCodigo=new THREE.Group();rocket.add(visualCodigo);
  var body=CYL(1.55,1.75,13,C(0xf4f7fa,.32),26);body.position.y=7.2;visualCodigo.add(body);
  var nose=new THREE.Mesh(new THREE.ConeGeometry(1.55,4.2,26),C(0xdfe8ee,.3));
  nose.position.y=15.8;nose.castShadow=false;visualCodigo.add(nose);
  var band=CYL(1.62,1.62,1.1,C(0x1593c9,.4),26);band.position.y=11.6;visualCodigo.add(band);
  var win=SPH(.55,new THREE.MeshStandardMaterial({color:0x9fd8f2,roughness:.1,metalness:.3}));
  win.scale.z=.45;win.position.set(0,12.9,1.45);visualCodigo.add(win);
  [-1,1].forEach(function(sd){
    var fin=BX(.28,3.6,1.7,C(0xd83a34,.5));fin.position.set(sd*1.95,2.2,0);visualCodigo.add(fin);
    var booster=CYL(.62,.72,7.5,C(0xe8edf2,.35),18);booster.position.set(sd*2.55,4.4,0);visualCodigo.add(booster);
  });
  var flame=new THREE.Mesh(new THREE.ConeGeometry(1.25,4.6,20),
    new THREE.MeshBasicMaterial({color:0xffa726,transparent:true,opacity:.92}));
  flame.rotation.x=Math.PI;flame.position.y=-1.6;flame.visible=false;flame.name='flame';rocket.add(flame);
  rocket.position.set(107,.7,30);world.add(rocket);
  /* v8.2: foguete do Kma (modelos3d/universo/foguete/foguete.glb) no
     lugar do foguete de código, mesma altura; chama continua nossa. */
  if(window.CL_MODELOS3D)
    window.CL_MODELOS3D.registrar('foguete',rocket,visualCodigo,
      {altura:18,base:true,emPe:'Rocket'});
  var sign=new THREE.Mesh(new THREE.BoxGeometry(11,2,.32),
    [C(0x222),C(0x222),C(0x222),C(0x222),new THREE.MeshStandardMaterial({map:signTex('BASE SPACEX','#10233f','#ffffff'),roughness:.55}),C(0x222)]);
  sign.position.set(100,3.4,37);world.add(sign);
  boxes.push([101.5,112.5,24.5,35.5]);
})();
addPlace('foguete','Base SpaceX — foguete pra Lua',107,30,100,30,'foguete');
var MOON={x:300,z:-300};
function earthTex(){
  var c=document.createElement('canvas');c.width=1024;c.height=512;var x=c.getContext('2d');
  var g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,'#123a78');g.addColorStop(.5,'#1f74c4');g.addColorStop(1,'#123a78');
  x.fillStyle=g;x.fillRect(0,0,1024,512);
  function land(cx,cy,pts,col){
    x.fillStyle=col;x.beginPath();
    pts.forEach(function(p,i){x[i?'lineTo':'moveTo'](cx+p[0],cy+p[1]);});x.closePath();x.fill();
    for(var i=0;i<220;i++){var p=pts[(rnd()*pts.length)|0],k=rnd()*.9;
      x.fillStyle=rnd()<.6?'rgba(40,110,50,.55)':'rgba(170,140,80,.45)';
      x.beginPath();x.arc(cx+p[0]*k,cy+p[1]*k,2+rnd()*8,0,7);x.fill();}
  }
  var SA=[[-45,-75],[0,-85],[40,-55],[75,-35],[55,10],[35,40],[5,75],[-12,120],[-25,70],[-35,20],[-65,-20],[-60,-55]];
  var NA=[[-110,-80],[0,-95],[70,-60],[30,-20],[5,25],[-20,60],[-40,10],[-80,-20]];
  var AF=[[-60,-80],[30,-85],[80,-30],[50,10],[30,70],[0,95],[-20,30],[-75,-10],[-85,-50]];
  var EU=[[-130,-40],[-60,-75],[80,-90],[170,-50],[120,0],[60,-10],[40,35],[10,-5],[-60,0],[-120,0]];
  land(350,315,SA,'#3f9e4d');land(270,140,NA,'#4b9a52');land(560,260,AF,'#b59a55');
  land(700,145,EU,'#5a9650');land(850,350,[[-45,-20],[10,-35],[50,0],[30,35],[-30,30]],'#c08a48');
  x.fillStyle='#eef6ff';x.fillRect(0,0,1024,22);x.fillRect(0,482,1024,30);
  var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;
}
function cloudTex(){
  var c=document.createElement('canvas');c.width=1024;c.height=512;var x=c.getContext('2d');
  for(var i=0;i<260;i++){var cx=rnd()*1024,cy=40+rnd()*430;
    for(var j=0;j<9;j++){x.fillStyle='rgba(255,255,255,'+(.04+rnd()*.1)+')';x.beginPath();x.arc(cx+j*9+rnd()*14,cy+rnd()*12,6+rnd()*17,0,7);x.fill();}}
  var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;
}
var EARTH_MAP=earthTex(),CLOUD_MAP=cloudTex();
function makeEarth(r){
  var g=new THREE.Group();
  g.add(new THREE.Mesh(new THREE.SphereGeometry(r,64,44),new THREE.MeshStandardMaterial({map:EARTH_MAP,roughness:.75,emissive:0xffffff,emissiveMap:EARTH_MAP,emissiveIntensity:.18,fog:false})));
  g.add(new THREE.Mesh(new THREE.SphereGeometry(r*1.012,64,44),new THREE.MeshStandardMaterial({map:CLOUD_MAP,transparent:true,depthWrite:false,roughness:1,fog:false})));
  g.add(new THREE.Mesh(new THREE.SphereGeometry(r*1.06,64,44),new THREE.MeshBasicMaterial({color:0x6fc3ff,transparent:true,opacity:.22,side:THREE.BackSide,depthWrite:false,fog:false})));
  g.rotation.set(-.25,-2.55,0);
  return g;
}
/* cena do espaço: Terra lá embaixo, Lua lá em cima */
var SPACE=(function(){
  var sc=new THREE.Scene();sc.background=new THREE.Color(0x01030a);
  sc.add(new THREE.AmbientLight(0x8899bb,.5));
  var l=new THREE.DirectionalLight(0xfff2dd,1.9);l.position.set(60,40,80);sc.add(l);
  var v=[];for(var i=0;i<1400;i++){var a=rnd()*6.283,u=rnd()*2-1,q=Math.sqrt(1-u*u);v.push(Math.cos(a)*q*800,u*800,Math.sin(a)*q*800);}
  var sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
  sc.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false})));
  var earth=makeEarth(120);sc.add(earth);
  var moon=new THREE.Mesh(new THREE.SphereGeometry(45,48,32),new THREE.MeshStandardMaterial({map:grain('#b9bbc0',5000,.28,2),roughness:1}));sc.add(moon);
  return {sc:sc,earth:earth,moon:moon,rk:null};
})();
function spaceFrame(st,dt){
  if(cam.far!==3000){cam.far=3000;cam.updateProjectionMatrix();}
  var k=clamp((st.t-4)/9,0,1),e=k*k*(3-2*k);
  if(!SPACE.rk){
    SPACE.rk=rocket.clone();SPACE.sc.add(SPACE.rk);
    SPACE.rk.traverse(function(o){if(o.name==='flame')o.visible=true;});
  }
  var go=st.toMoon?e:1-e;
  SPACE.earth.position.set(0,-145-go*330,-25-go*60);
  SPACE.moon.position.set(35,430-go*330,-190+go*60);
  SPACE.earth.rotation.y+=dt*.04;
  SPACE.rk.position.set(Math.sin(st.t*2)*.15,-8,0);
  SPACE.rk.rotation.set(st.toMoon?0:Math.PI*.04,st.t*.15,st.toMoon?-.06:.06);
  var fl=SPACE.rk.getObjectByName('flame');if(fl)fl.scale.set(1,.85+Math.random()*.35,1);
  /* começa olhando a Terra de cima e depois vira para a Lua */
  var m=st.toMoon?clamp((k-.55)/.35,0,1):1-clamp((k-.1)/.35,0,1);
  cam.position.set(Math.sin(k*1.4)*12+10,26-m*34,34);
  look.set(0,-12+m*30,-6);cam.lookAt(look);
  spaceScene=SPACE.sc;
}
var moonRocket=null,aliens=[],MOON_DOMES=[];
/* ETs passeiam, piscam e cumprimentam quem chega perto */
function animaETs(t,dt){
  var j=P[ctrl].g.position;if(!(j.x>200&&j.z<-200))return;
  aliens.forEach(function(e){
    var an=e.an,g=e.g,dx=j.x-g.position.x,dz=j.z-g.position.z,perto=dx*dx+dz*dz<36,anda=0,giro;
    if(perto){giro=Math.atan2(dx,dz);if(!an.oi){an.oi=true;toast('👽 '+e.name+': Bip bop! Bem-vindo à Lua!',3000);}}
    else{
      an.oi=false;
      var tx=an.hx+Math.sin(t*.25+e.ph)*3,tz=an.hz+Math.cos(t*.19+e.ph)*3,mx=tx-g.position.x,mz=tz-g.position.z,d=Math.hypot(mx,mz);
      if(d>.15){var v=Math.min(d,dt*.9);g.position.x+=mx/d*v;g.position.z+=mz/d*v;giro=Math.atan2(mx,mz);anda=1;}
    }
    if(giro!==undefined){var df=Math.atan2(Math.sin(giro-g.rotation.y),Math.cos(giro-g.rotation.y));g.rotation.y+=df*Math.min(1,dt*6);}
    if(g.userData.mixer){
      /* modelo do invasor: anda com o clipe dele, parado acena no idle */
      if(window.CL_MODELOS3D)
        window.CL_MODELOS3D.tocarAnimacao(g,anda?'walk':'idle',false,
          anda?.75:1);
      g.userData.mixer.update(dt);
      g.position.y=0;
      return;
    }
    var passo=Math.sin(t*6+e.ph)*.5*anda;
    an.pernas[0].rotation.x=passo;an.pernas[1].rotation.x=-passo;
    an.bracos[0].rotation.x=-passo;an.bracos[1].rotation.x=passo;
    an.bracos[1].rotation.z=perto?2.5+Math.sin(t*9)*.35:.3;
    an.boca.scale.y=perto?.25+Math.abs(Math.sin(t*9+e.ph))*.65:.2;
    var pisca=(t+e.ph)%3.4<.13?.1:1;an.olhos[0].scale.y=an.olhos[1].scale.y=pisca;
    g.position.y=Math.abs(Math.sin(t*(anda?6:2)+e.ph))*(anda?.14:.04);
  });
}
(function buildMoon(){
  var g=new THREE.Group();
  var perfil=[];for(var r=72;r>=0;r-=2)perfil.push(new THREE.Vector2(r,r>40?-Math.pow(r-40,2)/30:0));
  var ground=new THREE.Mesh(new THREE.LatheGeometry(perfil,64),
    M(grain('#9a9da3',1200,.18,16),1));
  ground.material.side=THREE.DoubleSide;ground.receiveShadow=false;g.add(ground);
  for(var i=0;i<14;i++){
    var cr=new THREE.Mesh(new THREE.TorusGeometry(1.6+rnd()*3.4,.5,10,24),C(0x7d8087,.95));
    cr.rotation.x=Math.PI/2;
    cr.position.set((rnd()-.5)*56,.12,(rnd()-.5)*56);g.add(cr);
  }
  [[-18,-14,7],[16,-20,9],[24,12,6],[-24,16,5.5]].forEach(function(dome){
    var d=new THREE.Mesh(new THREE.SphereGeometry(dome[2],26,16,0,Math.PI*2,0,Math.PI/2),
      new THREE.MeshStandardMaterial({color:0x9fd8f2,roughness:.12,metalness:.25,transparent:true,opacity:.72}));
    d.position.set(dome[0],0,dome[1]);g.add(d);
    var base=CYL(dome[2]*.92,dome[2],1.1,C(0xd7dde3,.5),26);
    base.position.set(dome[0],.55,dome[1]);g.add(base);
    var glow=new THREE.PointLight(0x7be495,1.1,26);
    glow.position.set(dome[0],3.4,dome[1]);g.add(glow);
    MOON_DOMES.push({x:MOON.x+dome[0],z:MOON.z+dome[1],r:dome[2]*.95});
  });
  var pedraG=new THREE.DodecahedronGeometry(1,0),pedraM=C(0x6f737b,1);
  for(i=0;i<60;i++){var pd=new THREE.Mesh(pedraG,pedraM),an2=rnd()*6.283,rr=28+rnd()*13;
    pd.position.set(Math.cos(an2)*rr,.2,Math.sin(an2)*rr);pd.scale.setScalar(.3+rnd()*1.3);pd.rotation.set(rnd()*3,rnd()*3,0);g.add(pd);}
  var cristalM=new THREE.MeshStandardMaterial({color:0x8ff0ff,emissive:0x2a9db5,roughness:.2});
  [[-10,6],[9,-4],[-30,-6],[30,-6],[4,28]].forEach(function(c){
    for(var k=0;k<3;k++){var cx=new THREE.Mesh(new THREE.ConeGeometry(.28,1.4+k*.5,6),cristalM);
      cx.position.set(c[0]+k*.45-.45,.7+k*.2,c[1]+(k%2)*.3);cx.rotation.z=(k-1)*.3;g.add(cx);}
  });
  var mastro=CYL(.06,.06,4,C(0xdddddd,.3),8);mastro.position.set(5,2,14);g.add(mastro);
  var pano=BX(1.8,1.1,.05,C(0x1f9d55,.7));pano.position.set(5.9,3.4,14);g.add(pano);
  var sign=new THREE.Mesh(new THREE.BoxGeometry(15,2.6,.4),
    [C(0x222),C(0x222),C(0x222),C(0x222),new THREE.MeshStandardMaterial({map:signTex('CIDADE ALIENÍGENA','#123524','#7be495'),roughness:.5}),C(0x222)]);
  sign.position.set(0,4.6,-26);g.add(sign);
  var earth=makeEarth(17);
  earth.position.set(-34,24,-90);g.add(earth);
  moonRocket=new THREE.Group();
  var fogueteLuaCodigo=rocket.children.filter(function(o){
    return o.name!=='flame';})[0];
  if(fogueteLuaCodigo)moonRocket.add(fogueteLuaCodigo.clone());
  var chamaLua=rocket.getObjectByName('flame');
  if(chamaLua){var cl=chamaLua.clone();cl.visible=false;moonRocket.add(cl);}
  moonRocket.position.set(14,.7,20);g.add(moonRocket);
  if(window.CL_MODELOS3D)
    window.CL_MODELOS3D.registrar('foguete',moonRocket,
      moonRocket.children[0],{altura:18,base:true,emPe:'Rocket'});
  g.position.set(MOON.x,0,MOON.z);S.add(g);
  /* alienígenas */
  [['Zorg',-6,-8],['Luna',5,-12],['Kiko',12,2]].forEach(function(a,i){
    var ag=new THREE.Group(),pele=C([0x7be495,0x8fc7ff,0xc79bff][i],.5),roupa=C([0x2f6f4a,0x2b4f86,0x5b3a8c][i],.6);
    var visualCodigo=new THREE.Group();ag.add(visualCodigo);
    var body=CYL(.3,.46,1.05,roupa,18);body.position.y=1.12;visualCodigo.add(body);
    var cinto=CYL(.42,.42,.1,C(0xffc21c,.4),18);cinto.position.y=.86;visualCodigo.add(cinto);
    var head=new THREE.Group();head.position.y=2.2;visualCodigo.add(head);
    var cr=SPH(.62,pele);cr.scale.set(1,1.08,.92);head.add(cr);
    var olhos=[],bracos=[],pernas=[];
    var boca=SPH(.13,C(0x1a0a12,.8));boca.position.set(0,-.3,.5);boca.scale.set(1.3,.2,.5);head.add(boca);
    [-1,1].forEach(function(sd){
      var olho=new THREE.Group();olho.position.set(sd*.24,.06,.52);olho.rotation.z=sd*.35;head.add(olho);olhos.push(olho);
      var e=SPH(.19,C(0x101418,.15));e.scale.set(.8,1.3,.45);olho.add(e);
      var br=SPH(.045,C(0xffffff,.1));br.position.set(.04,.09,.09);olho.add(br);
      var ant=CYL(.022,.022,.5,pele,8);ant.position.set(sd*.24,.82,0);ant.rotation.z=-sd*.4;head.add(ant);
      var tip=SPH(.09,new THREE.MeshStandardMaterial({color:0xffc21c,emissive:0xa87400,roughness:.3}));tip.position.set(sd*.35,1.08,0);head.add(tip);
      var om=new THREE.Group();om.position.set(sd*.36,1.55,0);om.rotation.z=sd*.3;visualCodigo.add(om);bracos.push(om);
      var arm=CYL(.08,.065,.8,pele,10);arm.position.y=-.4;om.add(arm);
      var mao=SPH(.11,pele);mao.position.y=-.85;om.add(mao);
      var q=new THREE.Group();q.position.set(sd*.19,.65,0);visualCodigo.add(q);pernas.push(q);
      var leg=CYL(.11,.09,.6,pele,10);leg.position.y=-.32;q.add(leg);
      var pe=SPH(.14,roupa);pe.position.set(0,-.6,.07);pe.scale.set(1,.6,1.5);q.add(pe);
    });
    ag.userData={arms:[],legs:[],head:head,headY:2.2,totalH:3.1,mouth:null};
    var anima={boca:boca,olhos:olhos,bracos:bracos,pernas:pernas,hx:MOON.x+a[1],hz:MOON.z+a[2],oi:false};
    ag.position.set(MOON.x+a[1],0,MOON.z+a[2]);ag.rotation.y=.4;
    S.add(ag);
    /* v8.2: alienigenas da Lua com a MESMA aparencia dos invasores
       (visitor_anim dele), so o comportamento e amigavel. Tom leve por
       personagem para diferenciar Zorg/Luna/Kiko sem trocar o modelo. */
    if(window.CL_MODELOS3D){
      var tonsLua=[null,new THREE.Color(0.85,0.95,1.1),
        new THREE.Color(1.05,0.9,1.15)];
      window.CL_MODELOS3D.registrar('alienigena',ag,visualCodigo,
        {tom:tonsLua[i%3]});
    }
    aliens.push({g:ag,name:a[0],ph:i*2,seedOff:i*1.7,talkUntil:0,mv:false,
      d:{},an:anima});
  });
})();
addPlace('lua','Cidade Alienigena — Lua',MOON.x,MOON.z,MOON.x+8,MOON.z+16,'lua');

