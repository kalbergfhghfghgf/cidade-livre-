/* Texturas de efeito desenhadas por código: fumaça, fogo e brilho.
   Nenhum arquivo externo; reaproveitadas por todas as partículas do evento. */
window.CL_TEXTURAS_EFEITOS={
  _cache:{},
  _radial:function(nome,paradas){
    if(this._cache[nome])return this._cache[nome];
    var c=document.createElement('canvas');c.width=c.height=128;
    var x=c.getContext('2d');
    var g=x.createRadialGradient(64,64,4,64,64,62);
    paradas.forEach(function(p){g.addColorStop(p[0],p[1]);});
    x.fillStyle=g;x.fillRect(0,0,128,128);
    var t=new THREE.CanvasTexture(c);
    this._cache[nome]=t;return t;
  },
  fumaca:function(){
    return this._radial('fumaca',[[0,'rgba(70,68,72,.72)'],[.55,'rgba(95,92,98,.38)'],[1,'rgba(110,108,112,0)']]);
  },
  fogo:function(){
    return this._radial('fogo',[[0,'rgba(255,240,170,1)'],[.35,'rgba(255,150,40,.9)'],[.7,'rgba(220,60,20,.45)'],[1,'rgba(160,30,10,0)']]);
  },
  brilho:function(){
    return this._radial('brilho',[[0,'rgba(190,255,220,1)'],[.4,'rgba(90,230,170,.55)'],[1,'rgba(40,180,120,0)']]);
  }
};
