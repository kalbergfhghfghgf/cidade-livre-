/* Alienígenas invasores da Cidade Nova (e a nave deles).
   Fábrica reaproveitável: geometrias/materiais compartilhados, leve no celular. */
window.CL_ALIENIGENAS=(function(){
  var geo={},mat={};
  function G(nome,criar){if(!geo[nome])geo[nome]=criar();return geo[nome];}
  function M(nome,cor,extra){
    if(!mat[nome]){
      var o={color:cor,roughness:.5};
      if(extra)for(var k in extra)o[k]=extra[k];
      mat[nome]=new THREE.MeshStandardMaterial(o);
    }
    return mat[nome];
  }
  function mesh(g,m,x,y,z){
    var q=new THREE.Mesh(g,m);q.position.set(x||0,y||0,z||0);return q;
  }
  function criarAlienigena(variante){
    var cores=[0x7be495,0x8fc7ff,0xc79bff,0xa8e063];
    var roupas=[0x2f6f4a,0x2b4f86,0x5b3a8c,0x3a5f2b];
    var pele=M('pele'+variante,cores[variante%4]);
    var roupa=M('roupa'+variante,roupas[variante%4],{roughness:.65});
    var g=new THREE.Group();
    var visualCodigo=new THREE.Group();g.add(visualCodigo);
    var corpo=mesh(G('corpo',function(){return new THREE.CylinderGeometry(.3,.48,1.1,14);}),roupa,0,1.12,0);
    visualCodigo.add(corpo);
    visualCodigo.add(mesh(G('cinto',function(){return new THREE.CylinderGeometry(.43,.43,.11,14);}),
      M('cinto',0xffc21c,{roughness:.35}),0,.86,0));
    var head=new THREE.Group();head.position.y=2.22;visualCodigo.add(head);
    var cranio=mesh(G('cranio',function(){return new THREE.SphereGeometry(.62,20,14);}),pele,0,0,0);
    cranio.scale.set(1,1.1,.92);head.add(cranio);
    var boca=mesh(G('boca',function(){return new THREE.SphereGeometry(.14,12,8);}),
      M('boca',0x1a0a12,{roughness:.85}),0,-.31,.5);
    boca.scale.set(1.35,.22,.5);head.add(boca);
    var olhos=[],bracos=[],pernas=[];
    [-1,1].forEach(function(sd){
      var olho=new THREE.Group();olho.position.set(sd*.24,.07,.52);olho.rotation.z=sd*.35;head.add(olho);olhos.push(olho);
      var e=mesh(G('olho',function(){return new THREE.SphereGeometry(.2,14,10);}),
        M('olho',0xd83a34,{roughness:.15,emissive:0x5c0d10}),0,0,0);
      e.scale.set(.8,1.3,.45);olho.add(e);
      var ant=mesh(G('antena',function(){return new THREE.CylinderGeometry(.022,.022,.52,6);}),pele,sd*.24,.84,0);
      ant.rotation.z=-sd*.4;head.add(ant);
      head.add(mesh(G('ponta',function(){return new THREE.SphereGeometry(.09,10,8);}),
        M('ponta',0xffc21c,{emissive:0xa87400,roughness:.3}),sd*.36,1.1,0));
      var ombro=new THREE.Group();ombro.position.set(sd*.37,1.56,0);ombro.rotation.z=sd*.3;visualCodigo.add(ombro);bracos.push(ombro);
      ombro.add(mesh(G('braco',function(){return new THREE.CylinderGeometry(.08,.06,.82,8);}),pele,0,-.41,0));
      ombro.add(mesh(G('mao',function(){return new THREE.SphereGeometry(.11,10,8);}),pele,0,-.87,0));
      var quadril=new THREE.Group();quadril.position.set(sd*.19,.66,0);visualCodigo.add(quadril);pernas.push(quadril);
      quadril.add(mesh(G('perna',function(){return new THREE.CylinderGeometry(.11,.09,.62,8);}),pele,0,-.33,0));
      var pe=mesh(G('pe',function(){return new THREE.SphereGeometry(.14,10,8);}),roupa,0,-.62,.08);
      pe.scale.set(1,.6,1.5);quadril.add(pe);
    });
    /* arma de raio na mão direita */
    var arma=new THREE.Group();
    arma.add(mesh(G('armaCorpo',function(){return new THREE.BoxGeometry(.1,.14,.55);}),
      M('arma',0x39404a,{roughness:.35,metalness:.55}),0,0,.14));
    arma.add(mesh(G('armaPonta',function(){return new THREE.SphereGeometry(.075,10,8);}),
      M('armaPonta',0x7be4ff,{emissive:0x1b7d99,roughness:.2}),0,.02,.46));
    arma.position.set(0,-.87,.08);bracos[1].add(arma);
    /* barrinha de vida sobre a cabeça */
    var vidaFundo=mesh(G('vidaFundo',function(){return new THREE.PlaneGeometry(1.15,.15);}),
      new THREE.MeshBasicMaterial({color:0x14181f,transparent:true,opacity:.72,side:THREE.DoubleSide}),0,2.62,0);
    var vida=mesh(G('vida',function(){return new THREE.PlaneGeometry(1.05,.09);}),
      new THREE.MeshBasicMaterial({color:0x7be495,side:THREE.DoubleSide}),0,2.62,.012);
    g.add(vidaFundo);g.add(vida);
    g.userData={arms:[],legs:[],head:head,headY:2.22,totalH:3.15,mouth:null,
      boca:boca,olhos:olhos,bracos:bracos,pernas:pernas,vida:vida,vidaFundo:vidaFundo};
    g.traverse(function(o){o.castShadow=false;});
    /* v7.2: troca pelo GLB de modelos3d/pessoas/alienigena.glb quando
       carregar; sem o arquivo, fica este alienígena de código. */
    if(window.CL_MODELOS3D){
      var tons=[null,new THREE.Color(0.85,0.95,1.1),new THREE.Color(1.05,0.9,1.15),new THREE.Color(0.95,1.1,0.85)];
      window.CL_MODELOS3D.registrar('alienigena',g,visualCodigo,{tom:tons[variante%4]});
    }
    return g;
  }
  function criarNave(opcoes){
    opcoes=opcoes||{};
    var g=new THREE.Group();
    var visualCodigo=new THREE.Group();g.add(visualCodigo);
    var disco=mesh(G('disco',function(){return new THREE.SphereGeometry(2.9,24,14);}),
      M('disco',0xb9c4d0,{roughness:.28,metalness:.45}),0,0,0);
    disco.scale.y=.27;visualCodigo.add(disco);
    var cupula=mesh(G('cupula',function(){return new THREE.SphereGeometry(1.25,20,12);}),
      M('cupula',0x7be4ff,{emissive:0x1b6d80,roughness:.15}),0,.62,0);
    visualCodigo.add(cupula);
    var luzes=[];
    for(var i=0;i<8;i++){
      var l=mesh(G('luzNave',function(){return new THREE.SphereGeometry(.19,10,8);}),
        new THREE.MeshBasicMaterial({color:0xffc21c}),
        Math.cos(i*Math.PI/4)*2.72,-.08,Math.sin(i*Math.PI/4)*2.72);
      g.add(l);luzes.push(l);
    }
    var feixe=mesh(G('feixe',function(){return new THREE.ConeGeometry(1.7,5.2,18,1,true);}),
      new THREE.MeshBasicMaterial({color:0x8ff0ff,transparent:true,opacity:.2,
        side:THREE.DoubleSide,depthWrite:false}),0,-2.7,0);
    feixe.rotation.x=Math.PI;g.add(feixe);
    /* v8.3: a luz/feixe debaixo da nave e so da invasao na Cidade
       Nova. Na Lua e na nave pilotada ela fica desligada. */
    if(opcoes.semLuzDebaixo)feixe.visible=false;
    g.userData={luzes:luzes,feixe:feixe};
    g.traverse(function(o){o.castShadow=false;});
    /* v7.2: a nave do Kma (modelos3d/automoveis-e-naves/nave.glb) entra
       no lugar do disco de código; luzes e feixe continuam por cima. */
    if(window.CL_MODELOS3D)
      window.CL_MODELOS3D.registrar('nave',g,visualCodigo,opcoes);
    return g;
  }
  return {criarAlienigena:criarAlienigena,criarNave:criarNave};
})();
