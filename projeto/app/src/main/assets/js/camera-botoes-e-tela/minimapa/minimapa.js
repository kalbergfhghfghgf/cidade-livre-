/* Pastinha: cidade-e-ruas/ — minimapa com o bairro e a Cidade Nova.
   v7.0: código movido do antigo game.js, na mesma ordem de execução,
   sem mudar o comportamento do jogo. */
/* ---------- Minimapa redondo estilo GTA ---------- */
var mm=$('mm'),mx=mm.getContext('2d');
function mapXY(x,z){return [clamp((x+262)/378*112,2,110),clamp((z+80)/200*112,2,110)];}
function drawMap(t){
  mx.fillStyle='#7fae6d';mx.fillRect(0,0,112,112);
  var seaY=mapXY(0,84)[1];mx.fillStyle='#1593c9';mx.fillRect(0,seaY,112,112-seaY);
  mx.fillStyle='#ecd29a';mx.fillRect(0,mapXY(0,68)[1],112,seaY-mapXY(0,68)[1]);
  var ap=mapXY(74,-74),ap2=mapXY(114,38);
  mx.fillStyle='#9aa0a3';mx.fillRect(ap[0],ap[1],ap2[0]-ap[0],ap2[1]-ap[1]);
  mx.strokeStyle='#454a50';mx.lineWidth=3.4;mx.lineCap='round';
  ROADS.forEach(function(r){
    var a=mapXY(-72,r),b=mapXY(72,r);mx.beginPath();mx.moveTo(a[0],a[1]);mx.lineTo(b[0],b[1]);mx.stroke();
    var c=mapXY(r,-72),d=mapXY(r,70);mx.beginPath();mx.moveTo(c[0],c[1]);mx.lineTo(d[0],d[1]);mx.stroke();
  });
  /* cemitério no minimapa */
  var cemA=mapXY(-112,42),cemB=mapXY(-76,70);
  mx.fillStyle='rgba(95,143,82,.95)';mx.fillRect(cemA[0],cemA[1],cemB[0]-cemA[0],cemB[1]-cemA[1]);
  mx.strokeStyle='#e8e2d4';mx.lineWidth=1.2;mx.strokeRect(cemA[0],cemA[1],cemB[0]-cemA[0],cemB[1]-cemA[1]);
  mx.fillStyle='#fff';mx.font='900 7px Arial';mx.textAlign='center';
  mx.fillText('✝',(cemA[0]+cemB[0])/2,(cemA[1]+cemB[1])/2+2.5);
  mx.fillStyle='#fff';
  PLACES.forEach(function(p){var q=mapXY(p.x,p.z);mx.fillRect(q[0]-1.4,q[1]-1.4,2.8,2.8);});
  /* Cidade Nova inteira no minimapa: área, ruas, quarteirões e nome legível */
  var cnA=mapXY(-263,-86),cnB=mapXY(-154,78);
  mx.fillStyle='rgba(214,226,235,.92)';mx.fillRect(cnA[0],cnA[1],cnB[0]-cnA[0],cnB[1]-cnA[1]);
  mx.strokeStyle='#454a50';mx.lineWidth=2.6;
  var cnR1=mapXY(-263,0),cnR2=mapXY(-154,0);
  mx.beginPath();mx.moveTo(cnR1[0],cnR1[1]);mx.lineTo(cnR2[0],cnR2[1]);mx.stroke();
  [-190,-230].forEach(function(rx){
    var ca=mapXY(rx,-86),cb=mapXY(rx,78);
    mx.beginPath();mx.moveTo(ca[0],ca[1]);mx.lineTo(cb[0],cb[1]);mx.stroke();});
  mx.fillStyle='#8fa9bd';
  [-170,-210,-250].forEach(function(bx){[-68,-44,-22,22,46,68].forEach(function(bz){
    var bp=mapXY(bx,bz);mx.fillRect(bp[0]-2,bp[1]-2,4,4);});});
  mx.fillStyle='rgba(8,18,32,.82)';
  var cn=mapXY(-209,-58);mx.fillRect(cn[0]-15,cn[1]-7,30,13);
  mx.fillStyle='#fff';mx.font='900 6px Arial';mx.textAlign='center';
  mx.fillText('Cidade',cn[0],cn[1]-1);mx.fillText('Nova',cn[0],cn[1]+5);
  if(window.CL_V84)CL_V84.desenharMinimapa(mx,mapXY);
  if(window.CL_POLICIA)CL_POLICIA.desenharMinimapa(mx,mapXY);
  if(state.meteoroVisto){var cr=mapXY(-210,0);mx.fillStyle='#3a2e26';
    mx.beginPath();mx.arc(cr[0],cr[1],3.6,0,6.3);mx.fill();
    mx.fillStyle='#ff7a1a';mx.font='900 6px Arial';mx.fillText('☄️',cr[0],cr[1]-5);}
  mx.fillStyle='#ffc21c';
  coins.forEach(function(c){if(!c.got){var q=mapXY(c.g.position.x,c.g.position.z);
    mx.beginPath();mx.arc(q[0],q[1],1.5,0,6.3);mx.fill();}});
  var m=currentMission();
  if(m&&mode==='play'){
    var q2=mapXY(m.x,m.z),pulse=4+Math.sin(t*5)*1.4;
    mx.strokeStyle='#ffc21c';mx.lineWidth=2.2;
    mx.beginPath();mx.arc(q2[0],q2[1],pulse,0,6.3);mx.stroke();
    mx.fillStyle='#ffc21c';mx.beginPath();mx.arc(q2[0],q2[1],2.6,0,6.3);mx.fill();
  }
  P.forEach(function(p,i){
    if(i===ctrl&&mode==='play')return;
    var q=mapXY(p.g.position.x,p.g.position.z);
    mx.fillStyle=p.d.col;mx.strokeStyle='#fff';mx.lineWidth=1.2;
    mx.beginPath();mx.arc(q[0],q[1],3.4,0,6.3);mx.fill();mx.stroke();
    mx.fillStyle='#fff';mx.font='900 5px Arial';mx.textAlign='center';mx.fillText(p.d.n[0],q[0],q[1]+1.8);
  });
  if(mode==='play'){
    var pos=drv?drv.g.position:P[ctrl].g.position,q3=mapXY(pos.x,pos.z);
    mx.fillStyle=CHARS[ctrl].col;mx.strokeStyle='#fff';mx.lineWidth=2;
    mx.beginPath();mx.arc(q3[0],q3[1],4.6,0,6.3);mx.fill();mx.stroke();
  }
}

