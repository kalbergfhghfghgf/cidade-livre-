/* Pastinha: texturas/ruas-e-chao — materiais do chão e da cidade.
   v8.6: chão LISO, sem textura repetindo (pedido do Kma). Rua,
   calçada, grama, areia e concreto são cor sólida bem escolhida;
   faixas e meio-fio continuam distinguíveis por cor. Texturas de
   fachada/roupa/personagem continuam existindo normalmente. */
/* ---------- Texturas desenhadas por código (detalhe sem baixar imagem) ---------- */
function tex(w,h,fn,rx,ry){
  var c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);
  var t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||1,ry||1);
  t.encoding=THREE.sRGBEncoding;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());return t;
}
var texCache={};
function grain(base,n,a,rep){
  var gk='g'+base+'_'+n+'_'+a+'_'+(rep||3);
  if(texCache[gk])return texCache[gk];
  var gt=tex(256,256,function(x,w,h){
  x.fillStyle=base;x.fillRect(0,0,w,h);
  for(var i=0;i<n;i++){x.fillStyle=Math.random()<.5?'rgba(0,0,0,'+(Math.random()*a)+')':'rgba(255,255,255,'+(Math.random()*a)+')';
    x.fillRect(Math.random()*w,Math.random()*h,2.2,2.2);}
},rep||3,rep||3);texCache[gk]=gt;return gt;}
function clothTex(o){
  var ck='c'+o.shirt+o.shirt2+o.pattern;
  if(texCache[ck])return texCache[ck];
  var ct=tex(128,128,function(x,w,h){
    x.fillStyle=o.shirt;x.fillRect(0,0,w,h);x.fillStyle=o.shirt2;
    if(o.pattern==='stripes'){for(var y=0;y<h;y+=22)x.fillRect(0,y,w,9);}
    else if(o.pattern==='check'){x.globalAlpha=.4;for(var i=0;i<w;i+=24){x.fillRect(i,0,9,h);x.fillRect(0,i,w,9);}x.globalAlpha=1;}
    else{x.globalAlpha=.55;x.fillRect(0,h*.62,w,10);x.globalAlpha=1;}
    for(var j=0;j<500;j++){x.fillStyle='rgba(0,0,0,'+(Math.random()*.07)+')';x.fillRect(Math.random()*w,Math.random()*h,2,2);}
  },2,2);texCache[ck]=ct;return ct;
}
function facadeTex(base,trim){
  var key='f'+base+trim;
  if(texCache[key])return texCache[key];
  var t=tex(512,512,function(x,w,h){
    x.fillStyle=base;x.fillRect(0,0,w,h);
    /* concreto/parede com sujeira leve, sem exagero */
    for(var i=0;i<2600;i++){x.fillStyle='rgba(60,50,40,'+(Math.random()*.055)+')';x.fillRect(Math.random()*w,Math.random()*h,3,3);}
    for(var j=0;j<900;j++){x.fillStyle='rgba(255,255,255,'+(Math.random()*.06)+')';x.fillRect(Math.random()*w,Math.random()*h,3,3);}
    for(var stain=0;stain<14;stain++){
      var sx=Math.random()*w;x.fillStyle='rgba(70,60,50,.07)';
      x.fillRect(sx,Math.random()*h*.5,5+Math.random()*10,60+Math.random()*130);
    }
    /* laje de cada andar */
    x.fillStyle='rgba(0,0,0,.20)';x.fillRect(0,0,w,7);x.fillRect(0,252,w,7);x.fillRect(0,505,w,7);
    x.fillStyle='rgba(255,255,255,.20)';x.fillRect(0,7,w,4);x.fillRect(0,259,w,4);
    /* janelas de verdade: 3 por andar, vidro escuro com reflexo */
    for(var r=0;r<2;r++)for(var c=0;c<3;c++){
      var wx=52+c*158,wy=52+r*252;
      x.fillStyle='rgba(0,0,0,.32)';x.fillRect(wx+5,wy+7,96,138);
      x.fillStyle='#2c3138';x.fillRect(wx,wy,96,138);
      var g=x.createLinearGradient(wx,wy,wx+96,wy+138);
      var lit=Math.random()<.14;
      if(lit){g.addColorStop(0,'#ffe9b0');g.addColorStop(1,'#c98f3a');}
      else{g.addColorStop(0,'#a8c8dc');g.addColorStop(.38,'#4a6a82');g.addColorStop(1,'#1e2e3e');}
      x.fillStyle=g;x.fillRect(wx+7,wy+7,82,124);
      if(!lit&&Math.random()<.5){x.fillStyle='rgba(240,238,230,.82)';x.fillRect(wx+7,wy+7,34,124);}
      x.fillStyle='rgba(255,255,255,.30)';
      x.beginPath();x.moveTo(wx+18,wy+131);x.lineTo(wx+58,wy+7);x.lineTo(wx+76,wy+7);x.lineTo(wx+36,wy+131);x.fill();
      x.fillStyle='#22262c';x.fillRect(wx+45,wy+7,5,124);x.fillRect(wx+7,wy+66,82,5);
      x.fillStyle='#e8e4da';x.fillRect(wx-4,wy+138,104,9);
      if(Math.random()<.42){ /* ar-condicionado */
        x.fillStyle='#c9ced4';x.fillRect(wx+52,wy+152,42,30);
        x.strokeStyle='rgba(40,45,55,.5)';x.lineWidth=2;
        for(var sl=0;sl<4;sl++){x.beginPath();x.moveTo(wx+56,wy+159+sl*6);x.lineTo(wx+90,wy+159+sl*6);x.stroke();}
      }
    }
  },1,1);
  texCache[key]=t;return t;
}
function houseTex(base){
  var key='h'+base;
  if(texCache[key])return texCache[key];
  var t=tex(384,384,function(x,w,h){
    x.fillStyle=base;x.fillRect(0,0,w,h);
    for(var i=0;i<1500;i++){x.fillStyle='rgba(60,50,40,'+(Math.random()*.05)+')';x.fillRect(Math.random()*w,Math.random()*h,3,3);}
    x.fillStyle='rgba(0,0,0,.16)';x.fillRect(0,h-26,w,26);
    [58,238].forEach(function(wx){
      x.fillStyle='rgba(0,0,0,.3)';x.fillRect(wx+4,96,88,128);
      x.fillStyle='#f2ede2';x.fillRect(wx,92,88,128);
      var g=x.createLinearGradient(wx,92,wx+88,220);
      g.addColorStop(0,'#a8c8dc');g.addColorStop(.45,'#4a6a82');g.addColorStop(1,'#22384c');
      x.fillStyle=g;x.fillRect(wx+8,100,72,112);
      x.fillStyle='rgba(255,255,255,.28)';
      x.beginPath();x.moveTo(wx+16,212);x.lineTo(wx+52,100);x.lineTo(wx+66,100);x.lineTo(wx+30,212);x.fill();
      x.fillStyle='#f2ede2';x.fillRect(wx+41,100,6,112);
      x.fillStyle='#d8d2c4';x.fillRect(wx-5,220,98,10);
    });
  },1,1);
  texCache[key]=t;return t;
}
function roofTex(base){
  if(texCache['r'+base])return texCache['r'+base];
  var rt=tex(256,256,function(x,w,h){
    x.fillStyle=base;x.fillRect(0,0,w,h);
    for(var ry=0;ry<h;ry+=32){
      for(var rx=0;rx<w;rx+=32){
        var g=x.createLinearGradient(rx,ry,rx+32,ry);
        g.addColorStop(0,'rgba(0,0,0,.38)');g.addColorStop(.5,'rgba(255,255,255,.20)');g.addColorStop(1,'rgba(0,0,0,.42)');
        x.fillStyle=g;x.fillRect(rx,ry,32,32);
        x.strokeStyle='rgba(60,26,14,.55)';x.lineWidth=3;x.strokeRect(rx,ry,32,32);
      }
      x.fillStyle='rgba(0,0,0,.30)';x.fillRect(0,ry+27,w,5);
    }
  },5,5);
  texCache['r'+base]=rt;return rt;
}
function signTex(text,bg,fg){
  return tex(512,128,function(x,w,h){
    x.fillStyle=bg;x.fillRect(0,0,w,h);
    x.strokeStyle=fg;x.lineWidth=7;x.strokeRect(8,8,w-16,h-16);
    x.fillStyle=fg;x.font='900 '+(text.length>16?44:56)+'px Arial';x.textAlign='center';x.textBaseline='middle';
    x.fillText(text,w/2,h/2+2);
  },1,1);
}
var matCache={},geoCache={};
function M(map,r){
  var k='M'+(map?map.uuid:'')+'_'+(r==null?0.85:r);
  if(!matCache[k])matCache[k]=new THREE.MeshStandardMaterial({map:map,roughness:r==null?0.85:r});
  return matCache[k];
}
function C(col,r){
  var k='C'+col+'_'+(r==null?0.72:r);
  if(!matCache[k])matCache[k]=new THREE.MeshStandardMaterial({color:col,roughness:r==null?0.72:r});
  return matCache[k];
}
/* v8.6 — paleta do chão liso: nenhuma textura, só cor uniforme. */
var CHAO={
  grama:0x3f8f3a,gramaPraca:0x55a84b,calcada:0xa9a294,
  asfalto:0x30343b,caminho:0xcbbfa5,terra:0x8a6a48,
  areia:0xecd29a,concreto:0xaeb4ba,pista:0x2f343b,
  patio:0xb9bec6,quadra:0xcfc4a8,via:0x8a8f96,lua:0xc9ccd2
};
function chaoLiso(cor,r){return C(cor,r==null?.96:r);}
function BX(w,h,d,m){
  var k='B'+w+'_'+h+'_'+d;
  if(!geoCache[k])geoCache[k]=new THREE.BoxGeometry(w,h,d);
  var q=new THREE.Mesh(geoCache[k],m);q.castShadow=false;q.receiveShadow=false;return q;
}
function CYL(rt,rb,h,m,seg){
  var k='Y'+rt+'_'+rb+'_'+h+'_'+(seg||18);
  if(!geoCache[k])geoCache[k]=new THREE.CylinderGeometry(rt,rb,h,seg||18);
  var q=new THREE.Mesh(geoCache[k],m);q.castShadow=false;q.receiveShadow=false;return q;
}
function SPH(r,m){
  var k='S'+r;
  if(!geoCache[k])geoCache[k]=new THREE.SphereGeometry(r,22,16);
  var q=new THREE.Mesh(geoCache[k],m);q.castShadow=false;return q;
}

