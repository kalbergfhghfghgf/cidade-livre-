/* Pastinha: nucleo/ — atualização do jogo a cada quadro.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* ---------- Loop ---------- */
var last=performance.now(),t0=last,frame=0;
var _v1=new THREE.Vector3(),_v2=new THREE.Vector3(),_v3=new THREE.Vector3(),_v4=new THREE.Vector3();
var fpsEma=1/60,slowTime=0,crashToastAt=0;
function setDisplay(el,v){if(el&&el.style.display!==v)el.style.display=v;}
function update(dt,t){
  frame++;
  if(window.otimizarDistanciaV79)otimizarDistanciaV79();
  /* Ambiente vivo */
  waterTex.offset.x=t*.018;waterTex.offset.y=Math.sin(t*.5)*.015;
  foam.position.z=84.6+Math.sin(t*1.15)*.85;
  foam.material.opacity=.5+Math.abs(Math.sin(t*1.15))*.35;
  boats.forEach(function(b,i){b.position.y=.1+Math.sin(t*1.3+i*2)*.16;b.rotation.z=Math.sin(t*1.1+i)*.045;});
  clouds.forEach(function(c,i){c.position.x+=dt*(1.1+i%3*.35);if(c.position.x>230)c.position.x=-230;});
  birds.forEach(function(flock){
    flock.items.forEach(function(item){
      var a=t*flock.sp+item.off*.12;
      var x=flock.cx+Math.cos(a)*flock.r,z=flock.cz+Math.sin(a)*flock.r;
      var tx=-Math.sin(a)*Math.sign(flock.sp),tz=Math.cos(a)*Math.sign(flock.sp);
      item.g.position.set(x+tz*item.side,flock.cy+Math.sin(t*2+item.off)*1.1,z-tx*item.side);
      item.g.rotation.y=Math.atan2(tx,tz);
      var flap=Math.sin(t*11+item.off*3)*.75;
      item.g.userData.wings[0].rotation.z=flap;
      item.g.userData.wings[1].rotation.z=-flap;
    });
  });
  animaETs(t,dt);
  if(window.CL_V84)CL_V84.update(t,dt,P[ctrl].g.position);
  var pa=t*.055;
  flyingPlane.position.set(Math.cos(pa)*150,58+Math.sin(t*.4)*4,Math.sin(pa)*130-10);
  flyingPlane.rotation.y=Math.atan2(-Math.sin(pa),Math.cos(pa));
  flyingPlane.rotation.z=.16;
  var aa=t*.22;
  aviaoAcro.g.position.set(-60+Math.cos(aa)*55,30+Math.sin(t*.7)*6,10+Math.sin(aa)*55);
  aviaoAcro.g.rotation.set(0,-aa,Math.sin(t*.5)*.35);
  aviaoAcro.helice.rotation.z+=dt*30;
  coins.forEach(function(c,i){
    if(!c.got){c.g.rotation.y+=dt*2.6;c.g.position.y=1.25+Math.sin(t*3+i)*.14;}
  });
  pickupGun.rotation.y+=dt*1.8;
  pickupGun.position.y=1.35+Math.sin(t*2.6)*.16;
  pickupRing.scale.setScalar(1+Math.sin(t*3.4)*.1);
  var tlPhase=Math.floor(t/4)%3;
  trafficLights.forEach(function(lamps){
    lamps.forEach(function(lamp,i){lamp.material.emissiveIntensity=i===tlPhase?1.6:.1;});
  });
  var dayPhase=(t%300)/300, sunAng=dayPhase*Math.PI*2-Math.PI/2;
  var naLua=(drv?drv.g.position:P[ctrl].g.position).x>200&&(drv?drv.g.position:P[ctrl].g.position).z<0;
  var sunH=naLua?-1:Math.sin(sunAng), daylight=clamp(sunH*1.6+.35,.06,1);
  var scPos=(drv?drv.g:P[ctrl].g).position;
  var scx=Math.round(scPos.x/4)*4,scz=Math.round(scPos.z/4)*4;
  sun.position.set(scx+Math.cos(sunAng)*120,Math.max(30,sunH*150),scz+55);
  sun.target.position.set(scx,0,scz);
  sun.intensity=.25+daylight*1.85;
  hemi.intensity=.3+daylight*.52;
  if(naLua){sun.intensity=1.6;hemi.intensity=.65;sun.position.set(MOON.x-60,170,MOON.z+40);sun.target.position.set(MOON.x,0,MOON.z);}
  sunBall.position.set(Math.cos(sunAng)*520,Math.sin(sunAng)*430,-420);
  moonBall.position.set(-Math.cos(sunAng)*520,-Math.sin(sunAng)*430,-420);
  moonBall.material.opacity=clamp(-sunH*2.2,0,1);
  stars.material.opacity=clamp(-sunH*1.9,0,.95);
  var skyU=sky.material.uniforms;
  /* transicao continua dia/entardecer/noite, sem pulo de cor */
  var kCeu=clamp((daylight-.12)/.62,0,1);
  skyU.top.value.copy(CEU_NOITE.top).lerp(CEU_DIA.top,kCeu);
  skyU.mid.value.copy(CEU_NOITE.mid).lerp(CEU_DIA.mid,kCeu);
  skyU.bot.value.copy(CEU_NOITE.bot).lerp(CEU_DIA.bot,kCeu);
  S.fog.color.copy(CEU_NOITE.fog).lerp(CEU_DIA.fog,kCeu);
  if(daylight>.18&&daylight<.62){
    var kPor=1-Math.abs(daylight-.4)/.22;
    skyU.mid.value.lerp(CEU_POR.mid,clamp(kPor,0,1)*.55);
    skyU.bot.value.lerp(CEU_POR.bot,clamp(kPor,0,1)*.55);
    S.fog.color.lerp(CEU_POR.fog,clamp(kPor,0,1)*.45);
  }
  var cp0=(drv?drv.g:P[ctrl].g).position;
  if(mode==='play'&&cp0.x>200&&cp0.z<-200){
    skyU.top.value.setHex(0x000004);skyU.mid.value.setHex(0x02040c);skyU.bot.value.setHex(0x0a1020);
    S.fog.color.setHex(0x02040c);stars.material.opacity=1;
  }
  lampBulbs.forEach(function(b){b.material.emissiveIntensity=daylight<.45?2.2:.45;});
  if(windmillBlades)windmillBlades.rotation.z+=dt*1.4;
  animals.forEach(function(a){
    a.ang+=dt*a.sp*.14;a.ph+=dt*a.r*a.sp*.14*3.4;
    var nx=a.cx+Math.cos(a.ang)*a.r,nz=a.cz+Math.sin(a.ang)*a.r;
    a.g.rotation.y=Math.atan2(nx-a.g.position.x,nz-a.g.position.z);
    a.g.position.x=nx;a.g.position.z=nz;
    if(a.kind==='vaca'){ /* não atravessa a cerca da fazenda */
      a.g.position.x=clamp(a.g.position.x,-110,-78);
      a.g.position.z=clamp(a.g.position.z,-12.4,12.4);
    }
    collide(a.g.position,a.kind==='vaca'?1:.5,false);
    a.g.position.y=Math.abs(Math.sin(a.ph))*.05;
    var aPos=(drv?drv.g:P[ctrl].g).position;
    if(dist2(a.g.position.x,a.g.position.z,aPos.x,aPos.z)<62||frame%6===0){
      a.tail.rotation.z=Math.sin(a.ph*1.6)*.55;
      a.legs.forEach(function(leg,i){leg.rotation.x=Math.sin(a.ph+(i%2)*Math.PI)*.5;});
    }
  });
  if(rocketState){
    var st=rocketState;st.t+=dt;
    var rk=st.toMoon?rocket:moonRocket,fd=$('fade');
    if(st.t<4){
      var up=Math.pow(Math.max(0,st.t-.8),2)*7;
      rk.position.y=.7+up;
      var wp0=rk.getWorldPosition(_v1);
      cam.position.lerp(_v2.set(wp0.x+22,9+up*.55,wp0.z+26),dampK(5,dt));
      look.set(wp0.x,wp0.y+7,wp0.z);cam.lookAt(look);
    }else if(st.t<13){
      spaceFrame(st,dt);
    }
    fd.style.opacity=(st.t>3.5&&st.t<4.3)||st.t>12.4?'1':'0';
    if(st.t>13.2){
      var toMoon=st.toMoon;
      rocketState=null;spaceScene=null;rk.position.y=.7;
      if(SPACE.rk){SPACE.sc.remove(SPACE.rk);SPACE.rk=null;}
      rk.traverse(function(o){if(o.name==='flame')o.visible=false;});
      document.body.classList.remove('voando');
      var pl=P[ctrl];pl.g.visible=true;
      if(toMoon){
        pl.g.position.set(MOON.x+8,0,MOON.z+13);pl.g.rotation.y=Math.PI;camYaw=0;
        var missaoLua=currentMission()&&currentMission().flag==='lua';
        missionFlag('lua');
        if(!state.moonSeen){
          state.moonSeen=true;save();
          if(missaoLua)toast('👽 Veja os alienígenas e volte no foguete quando quiser',4200);
          else say([
            ['current','Cheguei na Lua! Olha isso... uma cidade alienígena de verdade!'],
            ['current','E a Terra ali no céu, azulzinha. Meus irmãos não vão acreditar!']
          ],pl,true,function(){toast('👽 Veja os alienígenas e volte no foguete quando quiser',4200);});
        }else toast('🌕 De volta à Lua, irmão!',3000);
      }else{
        pl.g.position.set(99,0,30);pl.g.rotation.y=-Math.PI/2;camYaw=Math.PI/2;
        toast('🌍 De volta à Terra, em Santa Cruz!',3400);
      }
      cam.position.set(pl.g.position.x+Math.sin(camYaw)*11,6,pl.g.position.z+Math.cos(camYaw)*11);
      look.set(pl.g.position.x,1.9,pl.g.position.z);
      setTimeout(function(){fd.style.opacity='0';},300);
    }
    return; /* a câmera do personagem não briga com a do foguete */
  }
  if(race&&!drv){race=null;toast('🏁 Corrida cancelada: você saiu do veículo.',3000);}
  if(race){
    race.t+=dt;
    var cp=raceCheckpoints[race.cp];
    var rp=drv?drv.g.position:P[ctrl].g.position;
    raceCheckpoints.forEach(function(c,i){
      c.ring.material.opacity=i===race.cp?1:.28;
      c.ring.scale.setScalar(i===race.cp?1+Math.sin(t*6)*.12:1);
    });
    if(dist2(rp.x,rp.z,cp.x,cp.z)<7){
      race.cp++;beep(990,.14);
      if(race.cp>=raceCheckpoints.length){
        var secs=Math.round(race.t),prize=secs<70?500:secs<100?380:280;
        race=null;state.money+=prize;save();setHud();
        toast('🏆 Volta completa em '+secs+'s! Prêmio de R$ '+prize,5200);
        missionFlag('corrida');
      }else toast('🏁 Anel '+race.cp+' de 6 — continua!',1800);
    }
  }
  if(state.wanted>0&&mode==='play'){
    wantedTimer-=dt;
    var wp=P[ctrl].g.position;
    var posProcurado=drv?drv.g.position:wp;
    var policiaColada=NPCS.some(function(n){
      return n.d.role==='policia'&&
        dist2(posProcurado.x,posProcurado.z,n.g.position.x,n.g.position.z)<(drv?3.6:2.3);
    });
    if(drv&&policiaColada)captureTimer+=dt;else captureTimer=0;
    var caught=policiaColada&&!currentLine&&(!drv||captureTimer>2.5);
    if(drv&&policiaColada&&captureTimer>.4&&frame%30===0)
      toast('🚓 A polícia tá colada! Despista ela!',1400);
    if(caught){
      var fine=Math.min(state.money,500);
      if(drv)exitVehicle();
      captureTimer=0;
      state.money-=fine;state.wanted=0;robbed=false;save();setHud();
      P[ctrl].g.position.set(-16,0,-6);camYaw=0;
      say([['Policial Ramos','Peguei você! Multa de R$ '+fine+' e juízo da próxima vez.'],
           ['current','Foi mal, policial... aprendi a lição.']],P[ctrl],true,null);
    }else if(wantedTimer<=0){
      state.wanted=0;save();setHud();
      toast('😮‍💨 Você despistou a polícia! Estrelas sumiram.',4200);
      if(robbed){robbed=false;missionFlag('roubo');}
    }
  }
  if(mode==='play'){
    rentTimer+=dt;
    if(boostTimer>0)boostTimer-=dt;
    if(gymTimer>0)gymTimer-=dt;
    if(frame%30===0)checkRetroMission();
  }
  if(rentTimer>60&&state.props.length){
    rentTimer=0;
    var rent=PROPERTIES.filter(function(pr){return state.props.indexOf(pr.id)>=0;})
      .reduce(function(sum,pr){return sum+pr.rent;},0);
    state.money+=rent;save();setHud();
    toast('🏠 Aluguel dos seus imóveis: +R$ '+rent,3400);
  }
  beacon.material.opacity=.045+Math.abs(Math.sin(t*3))*.04;
  beaconRing.scale.setScalar(1+Math.sin(t*3)*.08);
  beaconTri.position.y=4.6+Math.sin(t*4)*.22;beaconTri.rotation.y=t*1.6;
  if(currentLine&&performance.now()>dialogueUntil&&(!falando()||performance.now()>dialogueUntil+9000))nextLine();

  if(mode==='menu'){
    P.forEach(function(p,i){
      p.mv=false;pose(p,t,dt);
      if(i===sel){p.g.position.y=Math.abs(Math.sin(t*3.2))*.32;
        p.g.userData.arms[1].rotation.z=.3+Math.abs(Math.sin(t*3.2))*2;
        p.g.userData.arms[0].rotation.z=-(.3+Math.abs(Math.sin(t*3.2))*2);}
      else p.g.position.y=0;
    });
    NPCS.forEach(function(n){updateNPC(n,dt,t);});
    cam.position.lerp(_v1.set(-16,10.5,10),dampK(3.6,dt));
    look.lerp(_v2.set(-16,1.5,-6),dampK(5,dt));cam.lookAt(look);
    placeBubble();
    if(frame%4===0)drawMap(t);
    return;
  }

  /* Troca de personagem: câmera sobe, voa até o outro e desce */
  if(switchAnim){
    var sa=switchAnim;sa.t+=dt/1.9;
    var k=clamp(sa.t,0,1),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
    var midX=(sa.from.x+sa.to.x)/2,midZ=(sa.from.z+sa.to.z)/2;
    var high=Math.min(17,10+dist2(sa.from.x,sa.from.z,sa.to.x,sa.to.z)*.09);
    var focusX=lerp(sa.from.x,sa.to.x,e),focusZ=lerp(sa.from.z,sa.to.z,e);
    var camY=lerp(4.2,high,Math.sin(k*Math.PI));
    cam.position.set(focusX+Math.sin(camYaw)*lerp(7.2,10,Math.sin(k*Math.PI)),camY,focusZ+Math.cos(camYaw)*lerp(7.2,10,Math.sin(k*Math.PI)));
    look.set(focusX,1.4,focusZ);cam.lookAt(look);
    if(k>=.5&&!sa.switched){sa.switched=true;ctrl=sa.target;P[ctrl].g.visible=true;setHud();}
    P.forEach(function(p){p.mv=false;pose(p,t,dt);});
    NPCS.forEach(function(n){updateNPC(n,dt,t);});
    if(k>=1){switchAnim=null;$('switchSplash').style.display='none';
      camYaw=P[ctrl].g.rotation.y+Math.PI;P[ctrl].g.visible=true;
      cam.position.set(P[ctrl].g.position.x+Math.sin(camYaw)*7.2,3.4,P[ctrl].g.position.z+Math.cos(camYaw)*7.2);
      look.set(P[ctrl].g.position.x,1.55,P[ctrl].g.position.z);cam.lookAt(look);
      save();toast('Agora você é o '+CHARS[ctrl].n+' — '+(sa.place||placeNameFor(P[ctrl].g.position)),2200);}
    placeBubble();if(frame%4===0)drawMap(t);
    return;
  }

  vehicles.forEach(function(v){
    if(v===drv||!v.speed)return;
    v.speed-=Math.sign(v.speed)*Math.min(Math.abs(v.speed),9*dt);
    v.g.position.x+=Math.sin(v.heading)*v.speed*dt;
    v.g.position.z+=Math.cos(v.heading)*v.speed*dt;
    if(collide(v.g.position,v.kind==='moto'?.8:1.2,true))v.speed=0;
    v.wheels.forEach(function(w){w.rotation.x+=v.speed*dt/.42;});
  });
  var L=P[ctrl],lp=L.g.position;
  if(drv){
    var gas=(keys['w']||keys['arrowup']||hold.gas)?1:0;
    var brk=(keys['s']||keys['arrowdown']||hold.brk)?1:0;
    var steer=((keys['a']||keys['arrowleft']||hold.bl)?1:0)-((keys['d']||keys['arrowright']||hold.br)?1:0);
    var handbrake=!!keys[' ']||(gas&&brk);
    var c=drv,ac=c.ac*(boostTimer>0?1.35:1),prevSpeed=c.speed;
    if(handbrake){
      var hb=26*dt;c.speed=Math.abs(c.speed)<hb?0:c.speed-Math.sign(c.speed)*hb;
    }else if(gas)c.speed+=ac*dt;
    else if(brk)c.speed-=(c.speed>.5?ac*1.8:ac*.62)*dt;
    else{var fr=8*dt;c.speed=Math.abs(c.speed)<fr?0:c.speed-Math.sign(c.speed)*fr;}
    c.speed=clamp(c.speed,-8,c.mx*(boostTimer>0?1.18:1));
    c.st=(c.st||0)+(steer-(c.st||0))*dampK(steer?5:9,dt);
    if(Math.abs(c.speed)<.4&&steer)c.heading+=steer*dt*.38; /* vira parado, devagar */
    else c.heading+=c.st*(c.kind==='moto'?2.7:2.25)*(handbrake?1.45:1)*dt*
      clamp(c.speed/6,-1,1)/(1+Math.abs(c.speed)/60);
    var fx=Math.sin(c.heading),fz=Math.cos(c.heading);
    c.g.position.x+=fx*c.speed*dt;c.g.position.z+=fz*c.speed*dt;
    /* colisão de caixa orientada simples: frente e traseira do veículo */
    var hitWall=false,offMax=c.kind==='moto'?.85:1.55,radV=c.kind==='moto'?.7:1.02;
    [-offMax,offMax].forEach(function(off){
      _v3.set(c.g.position.x+fx*off,0,c.g.position.z+fz*off);
      var ox=_v3.x,oz=_v3.z;
      if(collide(_v3,radV,true)){
        hitWall=true;c.g.position.x+=_v3.x-ox;c.g.position.z+=_v3.z-oz;}
    });
    if(hitWall){
      if(Math.abs(prevSpeed)>9){
        c.hp=Math.max(0,(c.hp==null?100:c.hp)-Math.round(Math.abs(prevSpeed)*.8));
        crashSound(Math.abs(prevSpeed)>16);
        if(performance.now()-crashToastAt>4000){
          crashToastAt=performance.now();
          toast('💥 Batida! Veículo com '+c.hp+'% — oficina do Tonho conserta.',3200);}
        if(Math.abs(prevSpeed)>17)damage(8,'💥 A batida machucou!');
      }
      c.speed*=-.25;
    }
    vehicles.forEach(function(o){
      if(o===c)return;
      var dx=c.g.position.x-o.g.position.x,dz=c.g.position.z-o.g.position.z,d=Math.hypot(dx,dz);
      var minD=(c.kind==='moto'||o.kind==='moto')?2.3:3.1;
      if(d<minD&&d>.001){
        c.g.position.x+=dx/d*(minD-d);c.g.position.z+=dz/d*(minD-d);
        if(Math.abs(prevSpeed)>8){crashSound(false);c.hp=Math.max(0,(c.hp||100)-6);}
        c.speed*=.62;}
    });
    /* não atravessa pessoas: empurra de leve e freia */
    NPCS.concat(pedestres).forEach(function(n){
      var dx=n.g.position.x-c.g.position.x,dz=n.g.position.z-c.g.position.z;
      var d=Math.hypot(dx,dz);
      if(d<2.3&&d>.001){
        n.g.position.x=c.g.position.x+dx/d*2.3;
        n.g.position.z=c.g.position.z+dz/d*2.3;
        if(Math.abs(c.speed)>4){
          c.speed*=.5;
          if(n.d&&n.d.role&&state.wanted<1){
            state.wanted=1;wantedTimer=Math.max(wantedTimer,25);setHud();
            toast('⭐ Você quase atropelou o '+n.name+'! Polícia de olho.',3600);}
        }
      }
    });
    c.g.rotation.y=c.heading;
    c.g.rotation.z=-steer*clamp(Math.abs(c.speed)/22,0,1)*(c.kind==='moto'?.34:.05);
    c.wheels.forEach(function(w){w.rotation.x+=c.speed*dt/.42;});
    lp.x=c.g.position.x;lp.z=c.g.position.z;
    /* trava veiculo + motorista juntos em todo quadro */
    c.g.visible=true;L.g.visible=true;L.sentadoVeiculo=true;L.mv=false;
    L.tipoVeiculoAssento=c.kind==='moto'?'moto':'carro';
    var fxSeat=Math.sin(c.heading),fzSeat=Math.cos(c.heading);
    if(c.kind==='moto'){
      L.baseY=.42;L.g.position.set(c.g.position.x-fxSeat*.12,.42,c.g.position.z-fzSeat*.12);
    }else{
      /* sentado no banco do motorista, visivel pelo vidro */
      var rxSeat=Math.cos(c.heading),rzSeat=-Math.sin(c.heading);
      L.baseY=.060;L.g.position.set(c.g.position.x-fxSeat*.18-rxSeat*.34,.20,
        c.g.position.z-fzSeat*.18-rzSeat*.34);
    }
    L.g.rotation.y=c.heading;
    var u=L.g.userData;
    u.legs[0].rotation.x=-1.25;u.legs[1].rotation.x=-1.25;
    u.knees[0].rotation.x=u.knees[1].rotation.x=1.35;u.elbows[0].rotation.x=u.elbows[1].rotation.x=-.25;
    u.arms[0].rotation.x=-.92;u.arms[1].rotation.x=-.92;
    u.arms[0].rotation.z=-.42;u.arms[1].rotation.z=.42;
    setDisplay($('spd'),'flex');
    setText($('spd'),Math.round(Math.abs(c.speed)*3.6)+' km/h'+
      (c.kind==='moto'?' 🏍️':' 🚗')+(handbrake?' 🅿️':''));
    setDisplay($('foot'),'none');setDisplay($('drv'),'block');
    if(performance.now()-lastDrag>1500)carOrbit=angleLerp(carOrbit,0,dt*3);
    var back=c.heading+carOrbit+(c.speed<-2?Math.PI:0);
    var cd=(c.kind==='moto'?6.4:7.6)+Math.min(3.2,Math.abs(c.speed)*.07);
    var tp=_v1.set(c.g.position.x-Math.sin(back)*cd,3.1+Math.min(1.1,Math.abs(c.speed)*.025),c.g.position.z-Math.cos(back)*cd);
    var cl=cameraClearance(_v2.set(c.g.position.x,1.8,c.g.position.z),tp);
    if(cl<1){tp.x=c.g.position.x+(tp.x-c.g.position.x)*cl;tp.z=c.g.position.z+(tp.z-c.g.position.z)*cl;
      tp.y=1.8+(tp.y-1.8)*cl;}
    tp.y=Math.max(tp.y,1.4);
    cam.position.lerp(tp,dampK(7,dt));
    camYaw=c.heading+Math.PI;
    look.lerp(_v3.set(c.g.position.x+fx*5,1.4,c.g.position.z+fz*5),dampK(9,dt));
    cam.lookAt(look);
    marker.position.set(c.g.position.x,4.1+Math.sin(t*4)*.14,c.g.position.z);
  }else{
    setDisplay($('spd'),'none');setDisplay($('foot'),'block');setDisplay($('drv'),'none');
    var ix=((keys['d']||keys['arrowright'])?1:0)-((keys['a']||keys['arrowleft'])?1:0)+jx;
    var iz=((keys['s']||keys['arrowdown'])?1:0)-((keys['w']||keys['arrowup'])?1:0)+jy;
    var mag=Math.hypot(ix,iz);if(mag>1){ix/=mag;iz/=mag;mag=1;}
    L.mv=mag>.12&&!dialogueLock&&!shopType;
    /* v8.6: corrida suave pelo analógico (fim do analógico), pelo
       botão Correr ou Shift — acelera e desacelera sem tranco */
    var querCorrer=L.mv&&(keys['shift']||holdRun||joyRun);
    analogRun=clamp(analogRun+(querCorrer?dt*4.2:-dt*5.2),0,1);
    corridaSuave=analogRun*analogRun*(3-2*analogRun);
    if(L.mv){
      var run=1+corridaSuave*((gymTimer>0?2.2:1.95)-1);
      var sy=Math.sin(camYaw),cy=Math.cos(camYaw);
      var wx=cy*ix+sy*iz,wz=-sy*ix+cy*iz,ml=Math.hypot(wx,wz)||1;
      moveCapture.wx=wx/ml;moveCapture.wz=wz/ml;
      var swimF=(lp.z>84&&lp.z<200&&Math.abs(lp.x)>4.2)?.55:1;
      var passo=L.d.sp*run*swimF*(.35+.65*mag);
      L.speedFactor=passo/L.d.sp;
      lp.x+=moveCapture.wx*passo*dt;lp.z+=moveCapture.wz*passo*dt;
      face(L,moveCapture.wx,moveCapture.wz,dt);
      /* câmera gira automática pra trás do personagem */
      if(touchCam&&performance.now()-lastDrag>900)camYaw=angleLerp(camYaw,L.g.rotation.y+Math.PI,dt*(1.7*Math.max(0,-iz)+.6*Math.abs(ix))*mag);
    }else moveCapture.angle=null;
    collide(lp,.52,false);
    /* píer pisável: altura das tábuas */
    L.baseY=(Math.abs(lp.x)<3.6&&lp.z>82&&lp.z<105.5)?.83:0;
    vehicles.forEach(function(v){
      var d=dist2(lp.x,lp.z,v.g.position.x,v.g.position.z);
      if(d<1.9&&d>.001){lp.x+=(lp.x-v.g.position.x)/d*(1.9-d);lp.z+=(lp.z-v.g.position.z)/d*(1.9-d);}
    });
    /* pessoas não são atravessáveis */
    NPCS.forEach(function(n){
      var dx=lp.x-n.g.position.x,dz=lp.z-n.g.position.z,d=Math.hypot(dx,dz);
      if(d<.95&&d>.001){lp.x=n.g.position.x+dx/d*.95;lp.z=n.g.position.z+dz/d*.95;}
    });
    P.forEach(function(pl,i){
      if(i===ctrl||!pl.g.visible)return;
      var dx=lp.x-pl.g.position.x,dz=lp.z-pl.g.position.z,d=Math.hypot(dx,dz);
      if(d<.95&&d>.001){lp.x=pl.g.position.x+dx/d*.95;lp.z=pl.g.position.z+dz/d*.95;}
    });
    if(introCutscene){
      introCutscene.t+=dt;
      var ct=Math.min(1,introCutscene.t/7);
      P.forEach(function(pl,i){
        pl.g.position.z=lerp(22.4,25.9,ct);
        pl.g.position.x=lerp(-18+i*2,-19+i*3,ct);
        pl.mv=ct<1;
      });
      flyingPlane.position.set(lerp(-70,70,Math.min(1,introCutscene.t/9)),17-Math.min(1,introCutscene.t/9)*3,4);
      flyingPlane.rotation.y=Math.PI/2;flyingPlane.rotation.z=.08;
      var cx=lerp(-23,-9,Math.min(1,introCutscene.t/12));
      cam.position.lerp(_v1.set(cx,3.2+ct*.5,33.5),dampK(2.7,dt));
      look.lerp(_v2.set(-16,1.7,24.5),dampK(5,dt));cam.lookAt(look);
    }
    if(aiming&&!drv){
      L.g.rotation.y=camYaw+Math.PI;
      var uu2=L.g.userData;
      uu2.arms[1].rotation.x=-1.5;uu2.arms[1].rotation.z=.08;
      uu2.arms[0].rotation.x=-1.25;uu2.arms[0].rotation.z=-.35;
    }
    var emCasa=lp.x>200&&lp.z>200;
    if(performance.now()-lastDrag>1800)camPitch=lerp(camPitch,0,dampK(2.2,dt));
    var cm=aiming?{dist:4.7,h:2.55}:(emCasa?{dist:5.2,h:3.4}:CAM_MODES[camMode]);
    var desired=_v1.set(
      lp.x+Math.sin(camYaw)*cm.dist,cm.h+camPitch,lp.z+Math.cos(camYaw)*cm.dist);
    var headPos=_v2.set(lp.x,1.7,lp.z);
    var clear=cameraClearance(headPos,desired);
    if(clear<1){
      desired.x=headPos.x+(desired.x-headPos.x)*clear;
      desired.z=headPos.z+(desired.z-headPos.z)*clear;
      desired.y=1.7+(desired.y-1.7)*clear; /* aproxima sem subir por cima do telhado */
    }
    if(emCasa){desired.x=clamp(desired.x,HOME.x-13.8,HOME.x+13.8);
      desired.z=clamp(desired.z,HOME.z-10.8,HOME.z+10.8);desired.y=3.4;}
    desired.y=Math.max(desired.y,1.25);
    if(!introCutscene)cam.position.lerp(desired,dampK(emCasa?22:(clear<1?18:9),dt));
    look.lerp(_v3.set(lp.x,1.55,lp.z),dampK(14,dt));cam.lookAt(look);
    marker.position.set(lp.x,L.g.userData.totalH+.95+Math.sin(t*4)*.13,lp.z);
  }
  marker.material.color.setHex(CHARS[ctrl].hex);

  /* Os outros dois ficam onde estão, vivendo a vida deles (não seguem você) */
  P.forEach(function(p,i){
    if(i===ctrl&&drv){p.mv=false;pose(p,t,dt);return;}
    if(i!==ctrl){p.mv=false;
      p.baseY=(Math.abs(p.g.position.x)<3.6&&p.g.position.z>82&&p.g.position.z<105.5)?.83:0;}
    pose(p,t,dt);
    var nadando=!(i===ctrl&&drv)&&p.g.position.z>84&&p.g.position.z<200&&Math.abs(p.g.position.x)>4.2;
    if(nadando){
      p.g.position.y=-.55+Math.sin(t*2.4+i)*.12;
      p.g.rotation.x=.82; /* corpo inclinado na água */
      var uu=p.g.userData;
      uu.arms[0].rotation.x=Math.sin(t*5.2)*1.5-.4;
      uu.arms[1].rotation.x=Math.sin(t*5.2+Math.PI)*1.5-.4;
      uu.legs[0].rotation.x=Math.sin(t*6)*.7;
      uu.legs[1].rotation.x=-Math.sin(t*6)*.7;
    }else p.g.rotation.x=0;
  });
  NPCS.forEach(function(n){updateNPC(n,dt,t);});

  /* Interações próximas */
  var pos=drv?drv.g.position:lp;
  nearVehicle=null;var nd=4.3;
  if(!drv)vehicles.forEach(function(v){
    var d=dist2(lp.x,lp.z,v.g.position.x,v.g.position.z);
    if(d<nd){nd=d;nearVehicle=v;}
  });
  setDisplay($('en'),nearVehicle?'block':'none');
  if(nearVehicle)setText($('en'),nearVehicle.locked&&!nearVehicle.owned?'🔒 Vitrine — comprar na loja':
    nearVehicle.kind==='moto'?'🏍️ Pilotar':'🚗 Entrar');
  nearPlace=null;var pd=7;
  PLACES.forEach(function(p){
    var d=dist2(pos.x,pos.z,p.ix,p.iz);
    if(d<pd){pd=d;nearPlace=p;}
  });
  nearNPC=null;var nnd=3.8;
  if(!drv)NPCS.forEach(function(n){
    var d=dist2(lp.x,lp.z,n.g.position.x,n.g.position.z);
    if(d<nnd){nnd=d;nearNPC=n;}
  });
  var m=currentMission();
  missionReady=false;
  if(state.prefeituraMissao===1&&window.CL_V84){
    var alvoP=CL_V84.objetivoPrefeitura();
    if(state.prefeituraCirculo)
      setText($('missionDist'),'🟠 Círculo da prefeitura: '+
        Math.max(0,Math.round(dist2(pos.x,pos.z,-236,0)))+' m');
    else if(alvoP)setText($('missionDist'),'👽 Primeira onda restantes: '+
      state.prefeituraRestantes+'/10 · '+
      Math.max(0,Math.round(dist2(pos.x,pos.z,alvoP.x,alvoP.z)))+' m');
  }else if(state.meteoroMissao===1){
    var alvoM=meteoroAlvoAtual();
    if(state.meteoroCirculo)
      setText($('missionDist'),'🟠 Círculo da cratera: '+
        Math.max(0,Math.round(dist2(pos.x,pos.z,-210,0)))+' m');
    else if(alvoM)setText($('missionDist'),'👽 Alienígenas restantes: '+
      meteoroRestantesTotal()+' · '+Math.max(0,Math.round(dist2(pos.x,pos.z,alvoM.x,alvoM.z)))+' m');
  }else if(m){
    var md=dist2(pos.x,pos.z,m.x,m.z);
    setText($('missionDist'),m.collectBeach?'Siga as moedas brilhando na areia':
      m.targets?'As latinhas ficam em frente à Loja de Armas — mire e atire só nelas':
      '📍 '+Math.max(0,Math.round(md))+' m até o círculo laranjado');
    if(m.act&&md<m.r&&!currentLine)missionReady=true;
  }
  /* seta do objetivo (missão ou próximo anel da corrida) */
  var arrow=$('objectiveArrow');
  if(arrow){
    var alvo=race&&raceCheckpoints[race.cp]?raceCheckpoints[race.cp]:
      (state.prefeituraMissao===1&&window.CL_V84?CL_V84.objetivoPrefeitura():
      (state.meteoroMissao===1?meteoroAlvoAtual():(m&&pos.x<200?m:null)));
    if(alvo&&mode==='play'){
      var bearing=Math.atan2(alvo.x-pos.x,alvo.z-pos.z);
      var facing=drv?drv.heading:camYaw+Math.PI;
      var deg=Math.round(-(bearing-facing)*180/Math.PI);
      setDisplay(arrow,'block');
      if(arrow._clDeg!==deg){arrow._clDeg=deg;
        arrow.style.transform='rotate('+deg+'deg)';}
      if(!arrow.textContent)arrow.textContent='⬆';
    }else setDisplay(arrow,'none');
  }
  var act=$('act');
  var nearPickup=!drv&&!state.weapon&&pickupGun.visible&&
    dist2(lp.x,lp.z,weaponPickup.x,weaponPickup.z)<4.2;
  var actTxt=null;
  if(!drv&&typeof meteoroPertoCirculo==='function'&&meteoroPertoCirculo())
    actTxt='🏆 Finalizar missão no círculo';
  else if(!drv&&missionReady)actTxt='💬 '+m.act;
  else if(nearPickup)actTxt='🔫 Pegar pistola';
  else if(!drv&&window.CL_V84&&(actTxt=(CL_V84.acaoPerto(lp)||{}).label))void 0;
  else if(!drv&&window.CL_VIDA_BAIRRO&&(actTxt=CL_VIDA_BAIRRO.acaoPerto(lp)))void 0;
  else if(!drv&&nearNPC)actTxt='💬 Falar com '+nearNPC.name;
  else if(!drv&&nearPlace&&nearPlace.type==='casa')actTxt='🏠 Entrar em casa';
  else if(!drv&&nearPlace&&nearPlace.type==='saircasa')actTxt='🚪 Sair de casa';
  else if(!drv&&nearPlace&&nearPlace.type==='banco')actTxt='🏦 Roubar o banco';
  else if(!drv&&nearPlace&&nearPlace.type.indexOf('prop_')===0){
    var pr2=PROPERTIES.filter(function(x){return 'prop_'+x.id===nearPlace.type;})[0];
    actTxt=state.props.indexOf(pr2.id)>=0?'🏠 '+pr2.name+' (sua)':'🏠 Comprar '+pr2.name+' — R$ '+pr2.price;
  }
  else if(nearPlace&&nearPlace.type==='pista')
    actTxt=race?'🏁 Cancelar corrida':drv?'🏁 Começar corrida':'🏁 Corrida (precisa de veículo)';
  else if(!drv&&nearPlace&&nearPlace.type==='foguete')actTxt='🚀 Ir pra Lua';
  else if(!drv&&nearPlace&&nearPlace.type==='lua')actTxt='🚀 Voltar pra Terra';
  else if(!drv&&nearPlace&&SHOPS[nearPlace.type])actTxt='🛒 '+nearPlace.name;
  setDisplay(act,actTxt?'block':'none');
  if(actTxt)setText(act,actTxt);
  setDisplay($('shoot'),(!drv&&state.weapon&&state.equipped)?'block':'none');
  setDisplay($('aimBtn'),(!drv&&state.weapon&&state.equipped)?'block':'none');
  if(drv&&aiming)setAiming(false);
  if(state.weapon)setText($('shoot'),'🎯 Atirar ('+(state.mag||0)+'/'+state.ammo+')');

  setText($('placeLabel'),placeNameFor(pos)+'  ❤️ '+(state.health==null?100:state.health)+
    (state.vest?' 🦺':'')+
    (state.wanted>0?'  '+'⭐'.repeat(state.wanted)+' PROCURADO':'')+
    (race?'  🏁 '+Math.round(race.t)+'s':''));

  /* Moedas */
  var rad=drv?2.5:1.65;
  coins.forEach(function(c){
    if(c.got)return;
    if(dist2(pos.x,pos.z,c.g.position.x,c.g.position.z)<rad){
      c.got=true;c.g.visible=false;state.coins++;state.money+=10;beep(1320,.1);
      if(c.beach&&m&&m.collectBeach){
        state.missionProgress=(state.missionProgress||0)+1;
        toast('🪙 Moeda da praia '+state.missionProgress+'/5',1800);
        if(state.missionProgress>=m.collectBeach){setHud();completeMission();return;}
      }else toast('🪙 +R$ 10',1100);
      setHud();
    }
  });

  placeBubble();
  if(frame%4===0)drawMap(t);
}
function updateNPC(n,dt,t){
  var d=n.d;
  if(n.fleeUntil&&performance.now()<n.fleeUntil&&d.role!=='policia'&&mode==='play'){
    var fp=drv?drv.g.position:P[ctrl].g.position;
    var fdx=n.g.position.x-fp.x,fdz=n.g.position.z-fp.z,fd=Math.hypot(fdx,fdz)||1;
    n.g.position.x+=fdx/fd*4.1*dt;n.g.position.z+=fdz/fd*4.1*dt;
    collide(n.g.position,.5,false);
    face(n,fdx,fdz,dt);n.mv=true;n.speedFactor=1.3;pose(n,t,dt);return;
  }
  if(d.role==='policia'&&state.wanted>0&&mode==='play'){
    var tp=drv?drv.g.position:P[ctrl].g.position;
    var dxp=tp.x-n.g.position.x,dzp=tp.z-n.g.position.z;
    var dd=Math.hypot(dxp,dzp)||1;
    if(dd>2.1){
      n.g.position.x+=dxp/dd*5.1*dt;n.g.position.z+=dzp/dd*5.1*dt;
      collide(n.g.position,.5,false);
      face(n,dxp,dzp,dt);n.mv=true;n.speedFactor=1.5;
    }else n.mv=false;
    pose(n,t,dt);return;
  }
  if((d.role==='bandido'||d.role==='policia')&&mode==='play'){
    /* patrulha andando de verdade ao redor do posto, sem teleportar */
    if(n.patrolAng==null)n.patrolAng=Math.atan2(n.g.position.z-d.z,n.g.position.x-d.x);
    n.patrolAng+=dt*1.55/6;
    var nx2=d.x+Math.cos(n.patrolAng)*6,nz2=d.z+Math.sin(n.patrolAng)*6;
    var pdx=nx2-n.g.position.x,pdz=nz2-n.g.position.z,pd=Math.hypot(pdx,pdz);
    if(pd>.05){
      var ppasso=Math.min(pd,1.55*dt);
      n.g.position.x+=pdx/pd*ppasso;n.g.position.z+=pdz/pd*ppasso;
      face(n,pdx,pdz,dt);n.mv=true;
    }else n.mv=false;
    collide(n.g.position,.5,false);
    if(n.g.visible)pose(n,t,dt);else n.g.userData.ultimaPos=null;
    return;
  }
  if(d.walker&&mode==='play'&&!currentLine){
    n.pause-=dt;
    var playerPos=drv?drv.g.position:P[ctrl].g.position;
    var nearPlayer=dist2(n.g.position.x,n.g.position.z,playerPos.x,playerPos.z)<4.6;
    if(nearPlayer){
      n.mv=false;
      face(n,playerPos.x-n.g.position.x,playerPos.z-n.g.position.z,dt);
      if(!drv&&performance.now()>n.cool&&Math.random()<dt*.25){
        n.cool=performance.now()+14000;
        say([[n.name,d.lines[0]]],P[ctrl],true,null); /* cutscene também do pedestre */
      }
    }else if(n.pause>0){
      n.mv=false;
    }else{
      d.ang+=d.dir*d.speed*dt/12.8;
      var wp2=walkerPos(d),nx=wp2[0],nz=wp2[1];
      face(n,nx-n.g.position.x,nz-n.g.position.z,dt);
      n.g.position.x=nx;n.g.position.z=nz;n.mv=true;
      collide(n.g.position,.5,false);d.cx=n.g.position.x;d.cz=n.g.position.z;
      if(Math.random()<dt*.045)n.pause=2+Math.random()*3.5;
    }
  }else if(d.walker&&mode==='menu'){
    d.ang+=d.dir*d.speed*dt/12.8;
    var wp3=walkerPos(d),mx2=wp3[0],mz2=wp3[1];
    face(n,mx2-n.g.position.x,mz2-n.g.position.z,dt);
    n.g.position.x=mx2;n.g.position.z=mz2;n.mv=true;
  }else{
    /* volta sempre para o centro do círculo dele (nunca fica fora do marcador) */
    var hx=d.x-n.g.position.x,hz=d.z-n.g.position.z,hd=Math.hypot(hx,hz);
    var falandoAgora=currentLine&&currentLine.entity===n;
    if(mode==='play'&&hd>.08&&!falandoAgora){
      var passo=Math.min(hd,1.6*dt);
      n.g.position.x+=hx/hd*passo;n.g.position.z+=hz/hd*passo;
      face(n,hx,hz,dt);n.mv=true;n.speedFactor=.55;
    }else{
      n.mv=false;
      if(hd<=.08){n.g.position.x=d.x;n.g.position.z=d.z;}
      if(mode==='play'){
        var pp=drv?drv.g.position:P[ctrl].g.position;
        if(dist2(n.g.position.x,n.g.position.z,pp.x,pp.z)<9)
          face(n,pp.x-n.g.position.x,pp.z-n.g.position.z,dt);
      }
    }
  }
  if(n.g.visible)pose(n,t,dt);else n.g.userData.ultimaPos=null;
}
function loop(now){
  requestAnimationFrame(loop);
  var rawDt=(now-last)/1000;last=now;
  if(paused)return; /* pausa segura: nada anda, relógio não pula ao voltar */
  var dt=clamp(rawDt,0,.05);
  /* qualidade adaptativa simples: só baixa a resolução se o FPS ficar baixo (nunca no Ultra) */
  if(quality!=='Ultra'&&rawDt>0&&rawDt<.25){
    fpsEma=fpsEma*.95+rawDt*.05;
    if(fpsEma>.026){
      slowTime+=rawDt;
      if(slowTime>4&&dprScale>.62){dprScale*=.8;applyPixelRatio();slowTime=0;}
    }else slowTime=Math.max(0,slowTime-rawDt);
  }
  try{
    update(dt,(now-t0)/1000);
    cameraMira(dt);cutscene(dt);
    andarPedestres((now-t0)/1000,dt);
    if(window.CL_VIDA_BAIRRO)CL_VIDA_BAIRRO.atualizar(dt,(now-t0)/1000);
    engineSound();
    if(typeof somAmbiente==='function')somAmbiente();
  }catch(e){
    if(window.console)console.error(e);
    if(engineGain)engineGain.gain.value=0;
    paused=true;wireErrorBox();
    showError('Ops! Algo travou no jogo. Toque em "Tentar de novo" pra voltar — seu progresso salvo continua aí.');
    return;
  }
  R.render(spaceScene||S,cam);
}
