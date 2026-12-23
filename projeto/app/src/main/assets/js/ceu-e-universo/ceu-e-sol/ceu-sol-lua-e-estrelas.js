/* Pastinha: ceu/ — céu em degradê, luzes, sol, lua e estrelas.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* Céu em degradê + sol */
var sky=new THREE.Mesh(new THREE.SphereGeometry(620,24,14),new THREE.ShaderMaterial({
  side:THREE.BackSide,depthWrite:false,
  uniforms:{top:{value:new THREE.Color(0x1c66b8)},mid:{value:new THREE.Color(0x5fa8dd)},bot:{value:new THREE.Color(0xc4e4f7)}},
  vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'uniform vec3 top;uniform vec3 mid;uniform vec3 bot;varying vec3 vP;void main(){float h=normalize(vP).y;vec3 c=h>0.18?mix(mid,top,smoothstep(0.18,0.75,h)):mix(bot,mid,smoothstep(-0.08,0.18,h));gl_FragColor=vec4(c,1.0);}'
}));
S.add(sky);
var CEU_DIA={top:new THREE.Color(0x1463b8),mid:new THREE.Color(0x4da3e3),
  bot:new THREE.Color(0xbfe3f7),fog:new THREE.Color(0x7fb6de)};
var CEU_POR={mid:new THREE.Color(0xe67e5e),bot:new THREE.Color(0xf2b27a),
  fog:new THREE.Color(0xd99a72)};
var CEU_NOITE={top:new THREE.Color(0x0a1430),mid:new THREE.Color(0x1c2a52),
  bot:new THREE.Color(0x2a3a5e),fog:new THREE.Color(0x16223e)};
var hemi=new THREE.HemisphereLight(0xcfe4ff,0x3f4c36,.78);S.add(hemi);
var sun=new THREE.DirectionalLight(0xffd9a0,2.05);
sun.position.set(-110,170,80);sun.castShadow=false;
S.add(sun);S.add(sun.target);
var sunBall=new THREE.Mesh(new THREE.SphereGeometry(17,20,14),new THREE.MeshBasicMaterial({color:0xfff3b0,fog:false}));
sunBall.position.set(-330,300,-420);S.add(sunBall);
var moonBall=new THREE.Mesh(new THREE.SphereGeometry(13,20,14),new THREE.MeshBasicMaterial({color:0xeef2f7,fog:false,transparent:true,opacity:0}));
S.add(moonBall);
var starGeo=new THREE.BufferGeometry(),starPos=[];
for(var si=0;si<420;si++){
  var sa=rnd()*Math.PI*2,se=.18+rnd()*1.25;
  starPos.push(Math.cos(sa)*Math.cos(se)*560,Math.sin(se)*560,Math.sin(sa)*Math.cos(se)*560);
}
starGeo.setAttribute('position',new THREE.Float32BufferAttribute(starPos,3));
var stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xffffff,size:2.2,fog:false,transparent:true,opacity:0}));
S.add(stars);

