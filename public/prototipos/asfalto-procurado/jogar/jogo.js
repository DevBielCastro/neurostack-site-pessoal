
{
'use strict';
const $=id=>document.getElementById(id);
if(!window.THREE){$('loading').textContent='Não foi possível carregar o motor 3D. Verifique a conexão e recarregue.';throw new Error('no three');}
const T=THREE;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const wrapA=a=>{while(a>Math.PI)a-=Math.PI*2;while(a<-Math.PI)a+=Math.PI*2;return a};
const rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)];
let seed=1;const srnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
const spick=a=>a[Math.floor(srnd()*a.length)];
const col=h=>new T.Color(h).convertSRGBToLinear();
const fmt=n=>'$'+Math.round(n).toLocaleString('pt-BR');
const DS=1.25, S=88, RW=18, HB=(S-RW)/2;

/* ================= CARROS ================= */
const CARS=[
{id:'hanbit',lv:[5,4,21],rs:[6,.05],name:'Hanbit Strike N',cls:'D',drive:'FWD',L:4.1,W:1.8,R:.34,wb:2.6,cl:.22,nose:.62,hood:.9,cs:.95,ce:-1.75,roof:1.42,deck:1.05,tail:1,ws:.85,rw:.25,spoiler:1,top:[240,255,268,282],t100:[6.4,5.9,5.3,4.8],hp:[280,320,370,430],grip:7.6,steer:2.55,mass:1290,cyl:4,red:7200,turbo:1,
 colors:[['Branco Gelo','#eef0f2'],['Azul Elétrico','#1f5bff'],['Vermelho Rubi','#b3122a'],['Cinza Grafite','#3d4248'],['Amarelo Ácido','#d6e61c',1],['Verde Menta','#8fe0c0',1]],st:0},
{id:'raiden',lv:[4,1,13],rs:[8,.04],name:'Raiden Kaze RX',cls:'C',drive:'RWD',L:4.3,W:1.78,R:.33,wb:2.45,cl:.17,nose:.56,hood:.78,cs:.55,ce:-1.35,roof:1.24,deck:.88,tail:.86,ws:.9,rw:.85,spoiler:2,top:[255,270,285,298],t100:[5.6,5.1,4.6,4.1],hp:[280,340,400,470],grip:7.0,steer:2.7,mass:1250,cyl:4,red:9000,turbo:1,
 colors:[['Vermelho Clássico','#c8141e'],['Amarelo Sol','#f2c40f'],['Preto Brilhante','#101114'],['Prata Lunar','#b9bec4'],['Laranja Pôr do Sol','#ff6a1a',1],['Roxo Midnight','#4a1f7a',1]],st:0},
{id:'kaiser',lv:[3,2,7],rs:[10,.035],name:'Kaiser Strada GT',cls:'B',drive:'RWD',L:4.5,W:1.92,R:.35,wb:2.7,cl:.18,nose:.6,hood:.88,cs:.75,ce:-1.3,roof:1.36,deck:1,tail:1,ws:.85,rw:.65,spoiler:2,top:[280,295,310,325],t100:[4.6,4.2,3.8,3.4],hp:[420,480,550,630],grip:8.2,steer:2.45,mass:1380,cyl:8,red:8200,turbo:0,
 colors:[['Grafite Metálico','#4b5259'],['Branco Corrida','#f1f1ee'],['Preto Fosco','#1a1b1d'],['Azul Profundo','#0e2a6b'],['Reconquista','#2a6fdb',1],['Cromo Escuro','#7c8088',1]],st:3},
{id:'tora',lv:[1,3,32],rs:[10,.045],name:'Shirogane Tora GT-S',cls:'B',drive:'AWD',L:4.7,W:1.95,R:.36,wb:2.8,cl:.2,nose:.66,hood:.95,cs:.7,ce:-1.35,roof:1.38,deck:1.04,tail:1.04,ws:.9,rw:.7,spoiler:2,top:[290,300,312,324],t100:[3.9,3.6,3.3,2.9],hp:[480,540,610,690],grip:9.2,steer:2.3,mass:1610,cyl:6,red:7500,turbo:1,
 colors:[['Prata Titânio','#c3c8cc'],['Branco Pérola','#f4f2ec'],['Azul Baía','#1d4f8f'],['Laranja Katana','#ff7a1a'],['Preto Tempestade','#1b1626',1],['Vermelho Sangue','#7a0d12',1]],st:0},
{id:'stallion',lv:[2,5,66],rs:[5,.09],name:'Ironhorse Stallion SS',cls:'B',drive:'RWD',L:4.8,W:1.95,R:.37,wb:2.85,cl:.2,nose:.78,hood:.98,cs:.35,ce:-1.2,roof:1.36,deck:1,tail:1.02,ws:.75,rw:.6,spoiler:1,scoop:1,top:[285,298,310,322],t100:[4.3,4.0,3.7,3.4],hp:[620,690,760,850],grip:7.2,steer:2.25,mass:1750,cyl:8,red:6800,turbo:0,
 colors:[['Verde Garagem','#2f6b3a'],['Laranja Fúria','#ff6a00'],['Preto Asfalto','#121212'],['Branco Clássico','#f1efe8'],['Vinho Escuro','#5a1020',1],['Primer Fosco','#6d6f6a',1]],st:1},
{id:'albion',lv:[7,4,9],rs:[14,.025],name:'Albion Halcyon R',cls:'A',drive:'RWD',L:4.8,W:1.94,R:.36,wb:2.85,cl:.17,nose:.62,hood:.9,cs:.3,ce:-1.4,roof:1.3,deck:.95,tail:.95,ws:.85,rw:.75,spoiler:1,top:[320,332,344,356],t100:[3.7,3.5,3.2,2.9],hp:[640,700,770,850],grip:8.0,steer:2.3,mass:1690,cyl:12,red:7800,turbo:1,
 colors:[['Verde Inglês','#1d4d36'],['Cinza Chumbo','#4a4d52'],['Azul Real','#1b3a8a'],['Champanhe','#cbb48a'],['Preto Ônix','#0c0c0e',1],['Branco Cerâmica','#f6f4ef',1]],st:0},
{id:'furia',lv:[5,1,1],rs:[5,.07],name:'Vittoria Fúria V12',cls:'A',drive:'AWD',L:4.6,W:2.0,R:.36,wb:2.7,cl:.13,nose:.42,hood:.72,cs:1.25,ce:-.9,roof:1.14,deck:.95,tail:.92,ws:1.0,rw:.5,spoiler:2,top:[345,355,365,378],t100:[2.9,2.8,2.6,2.4],hp:[780,830,890,960],grip:9.0,steer:2.45,mass:1550,cyl:12,red:9000,turbo:0,
 colors:[['Verde Lima','#8fd61f'],['Amarelo Ouro','#f5c400'],['Laranja Vulcão','#ff5a0a'],['Branco Neve','#f5f6f7'],['Preto Carbono','#151618',1],['Vermelho Vittoria','#c00018',1]],st:0},
{id:'lumen',lv:[6,2,0],name:'Lumen Volt E-X',cls:'S',drive:'AWD',L:4.7,W:2.0,R:.36,wb:2.75,cl:.12,nose:.4,hood:.7,cs:1.2,ce:-1.0,roof:1.1,deck:.88,tail:.9,ws:1.0,rw:.7,spoiler:1,aero:1,top:[350,360,372,385],t100:[2.3,2.2,2.1,1.9],hp:[1100,1200,1300,1450],grip:9.4,steer:2.5,mass:1820,cyl:0,red:16000,turbo:0,
 colors:[['Branco Ártico','#eef3f6'],['Azul Aurora','#1fa7d8'],['Grafite Satinado','#33373c'],['Prata Líquida','#d4d8dc'],['Circuito Neon','#0b0d12',1],['Holográfico','#b9a6ff',1]],st:3},
].filter(d=>d.id==='kaiser'||d.id==='stallion');
const SEDAN={name:'Sedã',L:4.6,W:1.82,R:.33,wb:2.75,cl:.2,nose:.66,hood:.92,cs:1.0,ce:-1.25,roof:1.45,deck:1.0,tail:1.0,ws:.75,rw:.55,spoiler:0,cyl:6};
const VAN={name:'Furgão',L:4.9,W:1.95,R:.35,wb:3.0,cl:.25,nose:.8,hood:1.05,cs:1.7,ce:-2.2,roof:2.05,deck:1.2,tail:1.25,ws:.7,rw:.05,spoiler:0,cyl:4};
const HATCH={name:'Hatch',L:3.9,W:1.72,R:.31,wb:2.45,cl:.18,nose:.6,hood:.86,cs:.9,ce:-1.6,roof:1.42,deck:1.0,tail:.98,ws:.8,rw:.2,spoiler:0,cyl:4};
const SUV={name:'SUV',L:4.6,W:1.9,R:.37,wb:2.75,cl:.32,nose:.85,hood:1.08,cs:1.05,ce:-2.0,roof:1.78,deck:1.3,tail:1.25,ws:.7,rw:.15,spoiler:0,cyl:6};
const TRUCK={name:'Caminhão',truck:1,L:7.4,W:2.45,R:.5,wb:4.6,cl:.3,cyl:6};
const CARGO=['TRANSPORTES CAIS','FRIGORÍFICO SERRA','MUDANÇAS ORLA','BEBIDAS FAROL','ENTREGAS RÁPIDAS','MATERIAIS PORTO'];
const COP={name:'Interceptadora',L:4.8,W:1.9,R:.35,wb:2.85,cl:.2,nose:.66,hood:.94,cs:.95,ce:-1.3,roof:1.44,deck:1.02,tail:1.02,ws:.8,rw:.55,spoiler:0,cyl:8};
const RIMS=[['Prata','#c9ccd1'],['Grafite','#3a3d42'],['Dourado','#c9a03a'],['Preto','#121212'],['Bronze','#8a5a2b']];
const NEON=[['Desligado',null],['Azul','#2a7bff'],['Verde','#22ff7a'],['Roxo','#a040ff'],['Vermelho','#ff2a3a'],['Laranja','#ff8a1a']];
const STRIPES=[['Sem',null],['Branca','#f4f4f4'],['Preta','#111111'],['Azul Neon','#19e6d8'],['Vermelha','#e0242c'],['Amarela','#f5c518']];
const SPOIL=['Nenhum','Baixo','GT','Corrida'];
const LIVS=['Nenhum','Faixas','Chamas','Estilhaços','Tribal','Corrida','Circuito','Degradê'];
const LACC=[['Branco','#f4f4f4'],['Preto','#111111'],['Azul Neon','#19e6d8'],['Vermelho','#e0242c'],['Amarelo','#f5c518'],['Laranja','#ff7a1a'],['Roxo','#8a3cff'],['Verde','#3dff7a']];
const KITS=['Rua','Corrida'];
const SPONS=['TURBOKAT','NITRA','ÁGUIA PNEUS','VELOX','FAÍSCA OIL','ZÊNITE','RAIO','MARÉ ALTA','PISTÃO','ORLA FM','NEON 24H','CAIS'];
const STAGES=[['Fábrica',0],['Rua',6000],['Sport',14000],['Elite',26000]];
const RIVALS=['Maré','Faísca','Vidraça','Trovão','Coroa','Neblina','Ferrugem','Pixel','Sombra'];

/* ================= SALVO ================= */
const SKEY='asfaltoProcurado.v1';
let save={money:20000,car:2,cfg:{}};
try{const s=JSON.parse(localStorage.getItem(SKEY)||'null');if(s&&typeof s.money==='number')save=Object.assign(save,s);}catch(e){}
const persist=()=>{try{localStorage.setItem(SKEY,JSON.stringify(save))}catch(e){}};
const Q=()=>save.q??(matchMedia('(pointer:coarse)').matches?0:2);
const cfgOf=i=>{const d=CARS[i],c=save.cfg[d.id]||(save.cfg[d.id]={c:0,rim:0,sp:d.spoiler,neon:0,st:d.st,stage:0,owned:0});if(c.liv===undefined){c.liv=d.lv[0];c.lc=d.lv[1];c.kit=1;}return c;};
const carOpts=(i,c)=>{const d=CARS[i];return{paint:d.colors[c.c][1],rim:RIMS[c.rim][1],sp:c.sp,neon:NEON[c.neon][1],stripe:STRIPES[c.st][1],liv:c.liv,lc:LACC[c.lc][1],kit:c.kit,hd:!c.cl,num:d.lv[2],ls:d.id.length*977+c.liv*31+c.lc*7+c.c*3};};
window.claude?.hot?.snapshot?.(()=>({save}));
if(window.claude?.hot?.data?.save)save=window.claude.hot.data.save;
if(!(save.car>=0&&save.car<CARS.length))save.car=0;

/* ================= RENDER BÁSICO ================= */
const cv=$('gl');
const R3=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
R3.setPixelRatio(Math.min(devicePixelRatio,1.75));
R3.outputEncoding=T.sRGBEncoding;R3.toneMapping=T.ACESFilmicToneMapping;
R3.shadowMap.enabled=true;R3.shadowMap.type=T.PCFSoftShadowMap;
const pmrem=new T.PMREMGenerator(R3);
const cam=new T.PerspectiveCamera(62,1,.1,4000);
const fxc=$('fx'),fx=fxc.getContext('2d');
function resize(){const w=innerWidth,h=innerHeight;R3.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();fxc.width=w;fxc.height=h;}
addEventListener('resize',resize);resize();

const MAT={
 trim:new T.MeshStandardMaterial({color:0x111214,roughness:.55,metalness:.3}),
 glass:new T.MeshStandardMaterial({color:0x06090e,roughness:.04,metalness:.95,envMapIntensity:1.4}),
 tire:new T.MeshStandardMaterial({color:0x141414,roughness:.92}),
 head:new T.MeshBasicMaterial({color:0xfff1cf,toneMapped:false}),
 chrome:new T.MeshStandardMaterial({color:0xe6e6e6,metalness:1,roughness:.12}),
 carbon:new T.MeshStandardMaterial({color:0x1b1c1f,metalness:.5,roughness:.35}),
};

/* texturas de canvas */
function canvasTex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;}t.anisotropy=8;return t;}
const TX={
 glow:canvasTex(128,128,(x,w)=>{const g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.5,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);}),
 smoke:canvasTex(64,64,(x)=>{const g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(235,235,235,.9)');g.addColorStop(1,'rgba(235,235,235,0)');x.fillStyle=g;x.fillRect(0,0,64,64);}),
 chevron:canvasTex(256,64,(x)=>{x.fillStyle='#d81e1e';x.fillRect(0,0,256,64);x.fillStyle='#fff';for(let i=-1;i<6;i++){x.beginPath();const o=i*48;x.moveTo(o,0);x.lineTo(o+20,0);x.lineTo(o+40,32);x.lineTo(o+20,64);x.lineTo(o,64);x.lineTo(o+20,32);x.fill();}}),
 checker:canvasTex(256,32,(x)=>{for(let i=0;i<32;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#111':'#f4f4f4';x.fillRect(i*8,j*8,8,8);}}),
 asphalt:canvasTex(512,512,(x)=>{x.fillStyle='#7c7c7c';x.fillRect(0,0,512,512);for(let i=0;i<14000;i++){const v=95+Math.random()*70|0;x.fillStyle=`rgba(${v},${v},${v},.8)`;x.fillRect(Math.random()*512,Math.random()*512,1.6,1.6);}
  for(let i=0;i<10;i++){x.fillStyle=`rgba(40,40,40,${.1+Math.random()*.12})`;x.beginPath();x.ellipse(Math.random()*512,Math.random()*512,20+Math.random()*60,10+Math.random()*40,Math.random()*3,0,Math.PI*2);x.fill();}
  x.strokeStyle='rgba(30,30,30,.5)';x.lineWidth=1.2;for(let i=0;i<14;i++){let px=Math.random()*512,py=Math.random()*512;x.beginPath();x.moveTo(px,py);for(let k=0;k<8;k++){px+=(Math.random()-.5)*40;py+=(Math.random()-.5)*40;x.lineTo(px,py);}x.stroke();}},true),
 cop:canvasTex(256,64,(x)=>{x.fillStyle='#fff';x.fillRect(0,0,256,64);x.fillStyle='#0b2a6b';x.font='bold 40px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('POLÍCIA',128,34);}),
 ribs:canvasTex(64,64,(x)=>{x.fillStyle='#fff';x.fillRect(0,0,64,64);x.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<64;i+=8)x.fillRect(i,0,3,64);},true),
 calcadao:canvasTex(256,256,(x)=>{x.fillStyle='#f1ece2';x.fillRect(0,0,256,256);x.strokeStyle='#1d1d1d';x.lineWidth=22;for(let k=-1;k<3;k++){x.beginPath();for(let y=0;y<=256;y+=4){const xx=k*128+64+Math.sin(y/256*Math.PI*2)*40;y?x.lineTo(xx,y):x.moveTo(xx,y);}x.stroke();}},true),
};

// texturas extras
TX.blob=canvasTex(128,128,(x)=>{const g=x.createRadialGradient(64,64,10,64,64,64);g.addColorStop(0,'rgba(0,0,0,.85)');g.addColorStop(.6,'rgba(0,0,0,.45)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);});
TX.grille=canvasTex(128,64,(x)=>{x.fillStyle='#050505';x.fillRect(0,0,128,64);x.strokeStyle='#3a3a3a';x.lineWidth=2;for(let r=0;r<8;r++)for(let k=0;k<18;k++){const cx=k*8+(r%2)*4,cy=r*8+4;x.beginPath();for(let a=0;a<6;a++){const an=a*Math.PI/3;x.lineTo(cx+Math.cos(an)*3.6,cy+Math.sin(an)*3.6);}x.closePath();x.stroke();}},true);
TX.tiles=canvasTex(256,256,(x)=>{x.fillStyle='#bdb6ab';x.fillRect(0,0,256,256);for(let i=0;i<4000;i++){const v=150+Math.random()*60|0;x.fillStyle=`rgba(${v},${v-4},${v-10},.5)`;x.fillRect(Math.random()*256,Math.random()*256,2,2);}x.strokeStyle='rgba(60,55,50,.6)';x.lineWidth=3;for(let k=0;k<=256;k+=128){x.beginPath();x.moveTo(k,0);x.lineTo(k,256);x.stroke();x.beginPath();x.moveTo(0,k);x.lineTo(256,k);x.stroke();}},true);
TX.puddle=canvasTex(512,512,(x)=>{x.fillStyle='#8c8c8c';x.fillRect(0,0,512,512);for(let i=0;i<26;i++){const g=x.createRadialGradient(0,0,2,0,0,60);g.addColorStop(0,'rgba(10,10,10,1)');g.addColorStop(1,'rgba(10,10,10,0)');x.save();x.translate(Math.random()*512,Math.random()*512);x.scale(1+Math.random()*2,.6+Math.random());x.fillStyle=g;x.beginPath();x.arc(0,0,60,0,Math.PI*2);x.fill();x.restore();}},true);
TX.waterN=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),im=x.createImageData(256,256),w=Math.PI*2/256,hg=(u,v)=>Math.sin(w*(4*u+v))*.5+Math.sin(w*(2*u-5*v))*.35+Math.sin(w*(8*u+8*v))*.2+Math.sin(w*(12*u-10*v))*.12;
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){const dx=hg(i+1,j)-hg(i-1,j),dy=hg(i,j+1)-hg(i,j-1),k=(j*256+i)*4;im.data[k]=128+dx*90;im.data[k+1]=128+dy*90;im.data[k+2]=255;im.data[k+3]=255;}x.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t;})();
MAT.dark=new T.MeshStandardMaterial({color:0x050608,roughness:.25,metalness:.4});
MAT.grille=new T.MeshStandardMaterial({map:TX.grille,roughness:.5,metalness:.3});
MAT.disc=new T.MeshStandardMaterial({color:0x777a80,metalness:.8,roughness:.45});
MAT.headGlow=new T.SpriteMaterial({map:TX.glow,color:0xfff0d0,transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
MAT.beam=new T.MeshBasicMaterial({color:0xfff0d0,transparent:true,opacity:.05,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false});
MAT.beamG=new T.ConeGeometry(2.4,16,16,1,true).rotateX(-Math.PI/2).translate(0,0,8);
MAT.blob=new T.MeshBasicMaterial({map:TX.blob,transparent:true,depthWrite:false,opacity:.6});
MAT.blobG=new T.PlaneGeometry(1,1);
MAT.nflame=new T.MeshBasicMaterial({color:0x58a8ff,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
MAT.bflame=new T.MeshBasicMaterial({color:0xff8a2a,transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
TX.carbon=canvasTex(64,64,(x)=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){const g=x.createLinearGradient(i*8,j*8,i*8+8,j*8+8),a=(i+j)%2;g.addColorStop(0,a?'#2a2c30':'#121315');g.addColorStop(1,a?'#16171a':'#2e3034');x.fillStyle=g;x.fillRect(i*8,j*8,8,8);}},true);TX.carbon.repeat.set(5,5);
MAT.carbon.map=TX.carbon;MAT.carbon.color.set(0xffffff);MAT.carbon.roughness=.3;MAT.carbon.metalness=.45;MAT.carbon.needsUpdate=true;
TX.tire=canvasTex(1024,128,(x)=>{x.fillStyle='#161616';x.fillRect(0,0,1024,128);x.fillStyle='#0c0c0c';for(let i=0;i<1024;i+=14){x.fillRect(i,0,5,12);x.fillRect(i+7,116,5,12);}
 x.font='bold 22px sans-serif';x.textBaseline='middle';x.fillStyle='#d8d8d8';for(const y of[96,32])for(let k=0;k<2;k++){x.fillText('ÁGUIA PNEUS',k*512+30,y);x.fillStyle='#e8b81c';x.fillText('RACE R1',k*512+230,y);x.fillStyle='#9a9a9a';x.fillText('285/30 ZR19',k*512+350,y);x.fillStyle='#d8d8d8';}},true);
MAT.tireT=new T.MeshStandardMaterial({map:TX.tire,roughness:.88});
MAT.tow=new T.MeshStandardMaterial({color:0xe02020,roughness:.4,metalness:.4});
function contrast(hex){const c=new T.Color(hex);return(c.r*.3+c.g*.59+c.b*.11)>.5?'#111111':'#f4f4f4';}
function rng(seed){let q=Math.abs(seed|0)%2147483646+1;return()=>(q=(q*16807)%2147483647)/2147483647;}
function sticker(x,txt,cx,cy,w,h,bg,fg){x.save();x.fillStyle=bg;x.fillRect(cx-w/2,cy-h/2,w,h);x.strokeStyle=fg;x.lineWidth=2;x.strokeRect(cx-w/2+3,cy-h/2+3,w-6,h-6);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';let fs=h*.62;x.font=`900 ${fs}px sans-serif`;while(x.measureText(txt).width>w*.86&&fs>6){fs-=1;x.font=`900 ${fs}px sans-serif`;}x.fillText(txt,cx,cy+1);x.restore();}
function numDisc(x,n,cx,cy,r,ring){x.save();x.fillStyle='#f6f6f2';x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.fill();x.lineWidth=r*.13;x.strokeStyle=ring;x.stroke();x.fillStyle='#111';x.font=`900 ${r*1.15}px sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(String(n),cx,cy+r*.06);x.restore();}
// adesivo lateral: desenhado nas coordenadas do carro e recortado pela silhueta da carroceria
function drawSide(x,d,o,side,Wc,Hc){
 const m=.15,Lp=d.L+2*m,Hm=Lp*Hc/Wc,pm=Wc/Lp,X=z=>side<0?(z+d.L/2+m)*pm:(d.L/2+m-z)*pm,Y=y=>(Hm-y)*pm;
 const P=bodyPts(d);x.save();x.beginPath();P.forEach((q,i)=>i?x.lineTo(X(q[0]),Y(q[1])):x.moveTo(X(q[0]),Y(q[1])));x.closePath();x.clip();
 const A=o.lc,K=contrast(o.paint),KK=K==='#111111'?'#f4f4f4':'#111111',r=rng(o.ls),L=d.L/2,lo=d.cl+.26,st=o.liv;
 const band=(f0,f1,zA,zB,cl)=>{x.beginPath();const n=24;for(let i=0;i<=n;i++){const z=zA+(zB-zA)*i/n;const y=lerp(lo,topY(d,z),f1);i?x.lineTo(X(z),Y(y)):x.moveTo(X(z),Y(y));}for(let i=n;i>=0;i--){const z=zA+(zB-zA)*i/n;x.lineTo(X(z),Y(lerp(lo,topY(d,z),f0)));}x.closePath();x.fillStyle=cl;x.fill();};
 const zF=d.wb/2-d.R-.2,zR=Math.max(d.ce+.25,-d.wb/2+d.R+.3),zDoor=(zF+zR)/2,yDoor=(lo+topY(d,zDoor))/2;
 if(st===1){band(.6,.8,-L,L,A);band(.84,.9,-L,L,K);band(.08,.22,-L,L,A);}
 if(st===2){const yt=topY(d,L-.3)-.04;for(const [cc,k2] of[[A,1],['#ff7a1a',.78],['#ffd23f',.55]])for(let k=0;k<6;k++){const yc=lerp(lo,yt,(k+.5)/6),h=(yt-lo)/6*3.4*k2,len=(1.7+r()*1.7)*k2+.6,z0=L+.1;
   x.beginPath();x.moveTo(X(z0),Y(yc-h/2));x.bezierCurveTo(X(z0-len*.4),Y(yc-h*.6),X(z0-len*.7),Y(yc+h*.4),X(z0-len),Y(yc+h*(r()-.3)));x.bezierCurveTo(X(z0-len*.6),Y(yc+h*.5),X(z0-len*.3),Y(yc+h*.7),X(z0),Y(yc+h/2));x.closePath();x.fillStyle=cc;x.fill();x.lineWidth=2;x.strokeStyle='rgba(0,0,0,.35)';x.stroke();}}
 if(st===3){x.beginPath();x.moveTo(X(L*.25),Y(lo));x.lineTo(X(L*.25+.4),Y(lo));x.lineTo(X(-L*.3+.4),Y(topY(d,-L*.3)));x.lineTo(X(-L*.3),Y(topY(d,-L*.3)));x.closePath();x.fillStyle=A;x.fill();
  for(let k=0;k<10;k++){const z1=-L+r()*d.L*.85,len=.5+r()*1.4,y1=lo+r()*Math.max(.05,topY(d,z1)-lo-.12),dy=.06+r()*.16;x.beginPath();x.moveTo(X(z1),Y(y1));x.lineTo(X(z1+len),Y(y1+dy));x.lineTo(X(z1+len*.85),Y(y1+dy+.06));x.lineTo(X(z1+.08),Y(y1+.05));x.closePath();x.fillStyle=k%3?A:K;x.fill();x.lineWidth=2.5;x.strokeStyle=KK;x.stroke();}}
 if(st===4){band(.42,.52,-L,L*.6,A);x.fillStyle=K;for(let k=0;k<5;k++){const z0=L-.25-k*.5,ym=yDoor+.02;x.beginPath();x.moveTo(X(z0),Y(ym-.06));x.quadraticCurveTo(X(z0-.3),Y(ym+.32),X(z0-.75),Y(ym+.18));x.quadraticCurveTo(X(z0-.4),Y(ym+.08),X(z0-.25),Y(ym-.02));x.quadraticCurveTo(X(z0-.4),Y(ym-.14),X(z0-.7),Y(ym-.2));x.quadraticCurveTo(X(z0-.3),Y(ym-.22),X(z0),Y(ym-.06));x.fill();}}
 if(st===5){band(.55,.75,zF+.1,L,A);band(.55,.75,-L,zR-.1,A);const zs=-d.wb/2+d.R+.15,ze=d.wb/2-d.R-.15,sq=.07;
  for(let z=zs,i=0;z<ze-sq;z+=sq,i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#f4f4f4':'#111111';x.fillRect(Math.min(X(z),X(z+sq)),Y(lo+(j+1)*sq),Math.abs(X(z+sq)-X(z))+.5,sq*pm+.5);}}
 if(st===6){x.save();x.strokeStyle=A;x.lineWidth=3;x.shadowColor=A;x.shadowBlur=10;x.fillStyle=A;for(let k=0;k<7;k++){let z=L-.1,y=lo+.05+r()*Math.max(.05,topY(d,0)-lo-.15);x.beginPath();x.moveTo(X(z),Y(y));while(z>-L){z-=.2+r()*.5;if(r()<.35){const dy=(r()<.5?-1:1)*.08;y+=dy;}x.lineTo(X(z),Y(y));if(r()<.25){x.stroke();x.beginPath();x.arc(X(z),Y(y),4,0,Math.PI*2);x.fill();x.beginPath();x.moveTo(X(z),Y(y));}}x.stroke();}x.restore();}
 if(st===7){const g=x.createLinearGradient(X(-L),0,X(L*.2),0);g.addColorStop(0,A);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,Wc,Hc);x.strokeStyle=A;x.lineWidth=3;for(let k=0;k<6;k++){const y=lo+.05+k*.07,z0=L-.1-r()*.6;x.beginPath();x.moveTo(X(z0),Y(y));x.lineTo(X(z0-.4-r()*.8),Y(y));x.stroke();}}
 if(st===1||st===3||st===5)numDisc(x,o.num,X(zDoor),Y(yDoor),.19*pm,A);
 if(st){const s1=SPONS[Math.floor(r()*SPONS.length)],s2=SPONS[Math.floor(r()*SPONS.length)];sticker(x,s1,X(-d.wb/2+d.R+.62),Y(lo+.12),.62*pm,.13*pm,'#111111',A);sticker(x,s2,X(zF-.2),Y(lo+.1),.5*pm,.1*pm,'#f4f4f4','#111111');}
 x.restore();}
function drawHood(x,o,w,h){const A=o.lc,K=contrast(o.paint),st=o.liv,r=rng(o.ls+3);
 if(st===1||st===5){x.fillStyle=A;x.fillRect(w*.28,0,w*.13,h);x.fillRect(w*.59,0,w*.13,h);x.fillStyle=K;x.fillRect(w*.41,0,w*.02,h);x.fillRect(w*.57,0,w*.02,h);}
 if(st===2)for(const [cc,k2] of[[A,1],['#ff7a1a',.75],['#ffd23f',.5]])for(let k=0;k<5;k++){const cx=w*(.1+k*.2),len=h*(.35+r()*.4)*k2;x.beginPath();x.moveTo(cx-w*.09*k2,0);x.quadraticCurveTo(cx-w*.05,len*.6,cx+(r()-.5)*w*.1,len);x.quadraticCurveTo(cx+w*.06,len*.5,cx+w*.09*k2,0);x.fillStyle=cc;x.fill();}
 if(st===3)for(let k=0;k<7;k++){x.beginPath();const y0=r()*h*.8,x0=r()*w;x.moveTo(x0,y0);x.lineTo(x0+w*.5*(r()-.5),y0+h*.35);x.lineTo(x0+w*.08,y0+h*.3);x.closePath();x.fillStyle=k%2?A:K;x.fill();}
 if(st===4){x.fillStyle=K;x.beginPath();x.moveTo(w/2,h*.08);x.quadraticCurveTo(w*.15,h*.3,w*.08,h*.72);x.quadraticCurveTo(w*.35,h*.45,w/2,h*.6);x.quadraticCurveTo(w*.65,h*.45,w*.92,h*.72);x.quadraticCurveTo(w*.85,h*.3,w/2,h*.08);x.fill();}
 if(st===6){x.save();x.strokeStyle=A;x.lineWidth=3;x.shadowColor=A;x.shadowBlur=8;for(let k=0;k<5;k++){let px=w*(.15+k*.17),py=0;x.beginPath();x.moveTo(px,py);while(py<h){py+=20+r()*40;if(r()<.4)px+=(r()-.5)*30;x.lineTo(px,py);}x.stroke();}x.restore();}
 if(st===7){const g=x.createLinearGradient(0,h,0,h*.3);g.addColorStop(0,A);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,w,h);}
 if(st)sticker(x,SPONS[Math.floor(r()*SPONS.length)],w/2,h*.8,w*.62,h*.09,'#111111',A);}
function addDecals(body,d,o,rz,rl){
 if(!o.liv)return;
 const dm=t=>new T.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.32,metalness:.15,polygonOffset:true,polygonOffsetFactor:-4,envMapIntensity:1.1});
 const Wc=1024,Hc=384,m=.15,Lp=d.L+2*m,Hm=Lp*Hc/Wc;
 for(const s of[-1,1]){const t=canvasTex(Wc,Hc,x=>drawSide(x,d,o,s,Wc,Hc));const pl=new T.Mesh(new T.PlaneGeometry(Lp,Hm),dm(t));pl.position.set(s*(d.W/2+.006),Hm/2,0);pl.rotation.y=s*Math.PI/2;body.add(pl);}
 const L=d.L/2,zf=L-.28,a=Math.atan2(d.hood-(d.nose+.08),zf-d.cs),hl=Math.hypot(zf-d.cs,d.hood-d.nose-.08),hw=d.W*.8,hp=Math.max(64,Math.round(256*hl/hw));
 const ht=canvasTex(256,hp,x=>drawHood(x,o,256,hp));const hm=new T.Mesh(new T.PlaneGeometry(hw,hl),dm(ht));hm.rotation.set(a-Math.PI/2,0,Math.PI,'XYZ');hm.position.set(0,(d.hood+d.nose+.08)/2+.078,(d.cs+zf)/2);body.add(hm);
 const rw=d.W*.66,rp=Math.max(64,Math.round(256*rl/rw)),r2=rng(o.ls+9);
 const rt=canvasTex(256,rp,x=>{if(o.liv===1||o.liv===3||o.liv===5)numDisc(x,o.num,128,rp/2,Math.min(100,rp*.4),o.lc);else sticker(x,SPONS[Math.floor(r2()*SPONS.length)],128,rp/2,220,Math.min(70,rp*.3),'#111111',o.lc);});
 const rm=new T.Mesh(new T.PlaneGeometry(rw,rl*.9),dm(rt));rm.rotation.set(-Math.PI/2,0,Math.PI,'XYZ');rm.position.set(0,d.roof+.065,rz);body.add(rm);
 const wl=Math.hypot(d.ws,d.roof-d.hood),ap=Math.atan2(d.ws,d.roof-d.hood),nz=(d.roof-d.hood)/wl,ny=d.ws/wl;
 const wt=canvasTex(512,64,x=>{x.fillStyle='rgba(8,8,10,.9)';x.fillRect(0,0,512,64);x.fillStyle=o.lc;x.font='900 40px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(SPONS[Math.floor(r2()*SPONS.length)]+' RACING',256,34);});
 const wm=new T.Mesh(new T.PlaneGeometry(d.W*.74,.16),dm(wt));wm.rotation.x=-ap;const f=.86;wm.position.set(0,d.hood+(d.roof-d.hood)*f+ny*.062,d.cs-d.ws*f+nz*.062);body.add(wm);}
TX.bark=canvasTex(128,256,(x)=>{x.fillStyle='#5a3f2a';x.fillRect(0,0,128,256);for(let i=0;i<60;i++){x.strokeStyle=`rgba(${20+Math.random()*30|0},${15+Math.random()*20|0},10,.6)`;x.lineWidth=1+Math.random()*3;x.beginPath();let px=Math.random()*128;x.moveTo(px,0);for(let y=0;y<=256;y+=16){px+=(Math.random()-.5)*6;x.lineTo(px,y);}x.stroke();}for(let i=0;i<800;i++){x.fillStyle=`rgba(140,110,80,${Math.random()*.15})`;x.fillRect(Math.random()*128,Math.random()*256,2,3);}},true);
TX.leaves=canvasTex(256,256,(x)=>{x.fillStyle='#3f6e2e';x.fillRect(0,0,256,256);for(let i=0;i<1600;i++){const g=60+Math.random()*90|0;x.fillStyle=`rgba(${g*.45|0},${g},${g*.3|0},.7)`;x.beginPath();x.ellipse(Math.random()*256,Math.random()*256,3+Math.random()*5,1.5+Math.random()*2.5,Math.random()*3,0,Math.PI*2);x.fill();}for(let i=0;i<300;i++){x.fillStyle='rgba(15,30,10,.35)';x.fillRect(Math.random()*256,Math.random()*256,3,3);}},true);
TX.palm=canvasTex(64,128,(x)=>{x.fillStyle='#8a6a48';x.fillRect(0,0,64,128);for(let y=0;y<128;y+=10){x.fillStyle='rgba(50,35,20,.55)';x.fillRect(0,y,64,3);x.fillStyle='rgba(190,160,120,.25)';x.fillRect(0,y+4,64,2);}},true);
TX.frond=canvasTex(256,64,(x)=>{const g=x.createLinearGradient(0,0,256,0);g.addColorStop(0,'#2f6a28');g.addColorStop(1,'#5a9a3a');x.fillStyle=g;x.fillRect(0,0,256,64);x.strokeStyle='rgba(20,40,10,.5)';x.lineWidth=2;x.beginPath();x.moveTo(0,32);x.lineTo(256,32);x.stroke();for(let i=0;i<256;i+=6){x.strokeStyle='rgba(20,50,15,.35)';x.beginPath();x.moveTo(i,32);x.lineTo(i+10,4);x.moveTo(i,32);x.lineTo(i+10,60);x.stroke();}},true);
TX.grass=canvasTex(256,256,(x)=>{x.fillStyle='#4f7f34';x.fillRect(0,0,256,256);for(let i=0;i<9000;i++){const g=90+Math.random()*80|0;x.fillStyle=`rgba(${g*.5|0},${g},${g*.32|0},.6)`;x.fillRect(Math.random()*256,Math.random()*256,1,2+Math.random()*3);}},true);

// texturas reais da Poly Haven (CC0). Sem servidor (arquivo aberto direto), fica tudo procedural.
const PHN=['asphalt_02_diff','asphalt_02_nor','asphalt_02_rough','concrete_pavement_diff','concrete_pavement_nor','leafy_grass_diff','leafy_grass_nor','bark_brown_02_diff','palm_tree_bark_diff','white_plaster_02_diff','concrete_wall_008_diff','cobblestone_floor_01_diff','cobblestone_floor_01_nor','red_brick_diff','red_brick_nor','rusty_painted_metal_diff'];
const PH={},PH_OK=location.protocol==='http:'||location.protocol==='https:';
function loadImg(src){return new Promise(r=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src;});}
const PHready=PH_OK?Promise.all(PHN.map(n=>loadImg('tex/'+n+'.jpg').then(i=>{if(i)PH[n]=i;}))):Promise.resolve();
function phTex(n,srgb=true){const i=PH[n];if(!i)return null;const t=new T.Texture(i);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(srgb)t.encoding=T.sRGBEncoding;t.needsUpdate=true;return t;}
function cloneRep(t,x,y){if(!t)return null;const c=t.clone();c.needsUpdate=true;c.repeat.set(x,y);return c;}
// modelos HD gerados na Tripo AI (designs originais): formato compacto .amdl + texturas PBR
const HD={},HDPOS={kaiser:{head:[.657,.666,1.98],tail:[.597,.837,-2.14],exh:[.47,.355]},stallion:{head:[.65,.69,2.24],tail:[.472,.737,-2.33],exh:[.535,.43]}};
async function loadAMDL(name){
 const r=await fetch('hd/'+name+'.amdl');if(!r.ok)throw new Error('sem '+name);const buf=await r.arrayBuffer(),dv=new DataView(buf);
 if(dv.getUint32(0,true)!==0x4C444D41)throw new Error('formato');const jl=dv.getUint32(8,true),js=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,12,jl))),base=12+jl;
 const parts=js.parts.map(p=>{const g=new T.BufferGeometry(),q=new Uint16Array(buf,base+p.p,p.nv*3),pos=new Float32Array(p.nv*3);
  for(let i=0;i<p.nv;i++)for(let a=0;a<3;a++)pos[i*3+a]=p.bmin[a]+q[i*3+a]/65535*(p.bmax[a]-p.bmin[a]);
  g.setAttribute('position',new T.BufferAttribute(pos,3));
  const nq=js.n16?new Int16Array(buf,base+p.nr,p.nv*3):new Int8Array(buf,base+p.nr,p.nv*3),nk=js.n16?32767:127,nf=new Float32Array(p.nv*3);for(let i=0;i<nf.length;i++)nf[i]=nq[i]/nk;g.setAttribute('normal',new T.BufferAttribute(nf,3));
  const uq=new Uint16Array(buf,base+p.uv,p.nv*2),uf=new Float32Array(p.nv*2);for(let i=0;i<uf.length;i++)uf[i]=uq[i]/65535;g.setAttribute('uv',new T.BufferAttribute(uf,2));
  g.userData.hd=1;g.setIndex(new T.BufferAttribute(p.i32?new Uint32Array(buf,base+p.ix,p.ni):new Uint16Array(buf,base+p.ix,p.ni),1));g.computeBoundingSphere();return {g,p};});
 const tl=(f,srgb)=>new Promise(res=>{if(!f)return res(null);new T.TextureLoader().load('hd/'+f,t=>{t.flipY=false;if(srgb)t.encoding=T.sRGBEncoding;t.anisotropy=8;res(t);},undefined,()=>res(null));});
 const [mb,mr,nor]=await Promise.all([tl(js.tex.base,true),tl(js.tex.mr,false),tl(js.tex.nor,false)]);
 const bodyM=new T.MeshPhysicalMaterial({map:mb,metalnessMap:mr,roughnessMap:mr,normalMap:nor,metalness:1,roughness:1,clearcoat:js.v>1?1:.6,clearcoatMap:js.v>1?mr:null,clearcoatRoughness:.14,envMapIntensity:1.05});
 const glassM=new T.MeshStandardMaterial({color:0x0b1013,metalness:0,roughness:.05,transparent:true,opacity:.42,depthWrite:false,envMapIntensity:1.6});
 const wheelM=new T.MeshStandardMaterial({map:mb,metalnessMap:mr,roughnessMap:mr,normalMap:nor,metalness:1,roughness:1,envMapIntensity:1.1});
 HD[name]={js,parts,bodyM,wheelM,glassM};const d=CARS.find(c=>c.id===name);if(d)d.R=js.R;}
const HDready=PH_OK?Promise.all(['kaiser','stallion'].map(n=>loadAMDL(n).catch(e=>console.warn('modelo HD',n,e)))):Promise.resolve();
function buildCarHD(d,o,H){
 const root=new T.Group(),body=new T.Group();root.add(body);const L=H.js.L,sz=H.js.size,W=sz[0],pos=HDPOS[d.id]||HDPOS.kaiser;
 const wheels=[];let bm=null;
 for(const {g,p} of H.parts){
  if(p.n==='body'){bm=new T.Mesh(g,H.bodyM);bm.castShadow=true;bm.receiveShadow=true;body.add(bm);continue;}
  if(p.n==='glass'){const gm=new T.Mesh(g,H.glassM);gm.renderOrder=2;body.add(gm);continue;}
  const st=new T.Group(),spin=new T.Group();st.position.set(p.piv[0],p.piv[1],p.piv[2]);st.add(spin);root.add(st);
  const m=new T.Mesh(g,H.wheelM);m.castShadow=true;spin.add(m);wheels.push({st,spin,front:p.front});
  if(H.js.v>1)continue; // modelos v2 já trazem a caixa de roda modelada
  // caixa de roda escura (cobre o vão entre o pneu e o para-lama)
  const lin=new T.Mesh(new T.CylinderGeometry(H.js.R*1.1,H.js.R*1.1,.42,20,1,true,-Math.PI*.55,Math.PI*1.1).rotateZ(Math.PI/2),MAT.dark);lin.material.side=T.DoubleSide;
  lin.position.set(p.piv[0]-p.side*.12,p.piv[1],p.piv[2]);body.add(lin);}
 const paint=new T.MeshStandardMaterial(),rimM=new T.MeshStandardMaterial(),tailM=new T.MeshBasicMaterial({color:0x6a0808,toneMapped:false});
 // brilhos de faróis e lanternas, posicionados no modelo
 const gs=o.beams?2.3:.7,hg=[];for(const s of[-1,1]){const q=new T.Sprite(MAT.headGlow);q.position.set(s*pos.head[0],pos.head[1],pos.head[2]);q.scale.set(gs,gs,1);body.add(q);hg.push(q);}
 const tgM=new T.SpriteMaterial({map:TX.glow,color:0xff1a1a,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
 for(const s of[-1,1]){const q=new T.Sprite(tgM);q.position.set(s*pos.tail[0],pos.tail[1],pos.tail[2]);const ts=o.beams?1.7:1;q.scale.set(ts,ts,1);body.add(q);}
 const beams=[];if(o.beams)for(const s of[-1,1]){const b=new T.Mesh(MAT.beamG,MAT.beam);b.position.set(s*pos.head[0],pos.head[1],L/2);b.rotation.x=.07;body.add(b);beams.push(b);}
 const flames=[],bfl=[],fg=new T.ConeGeometry(.11,.8,8).rotateX(-Math.PI/2);
 for(const s of[-1,1]){const f=new T.Mesh(fg,MAT.nflame);f.position.set(s*pos.exh[0],pos.exh[1],-L/2-.45);f.visible=false;body.add(f);flames.push(f);
  const b=new T.Mesh(fg,MAT.bflame);b.position.set(s*pos.exh[0],pos.exh[1],-L/2-.35);b.scale.set(.9,.9,.5);b.visible=false;body.add(b);bfl.push(b);}
 const blob=new T.Mesh(MAT.blobG,MAT.blob);blob.scale.set(W+.7,L+.9,1);blob.rotation.x=-Math.PI/2;blob.position.y=.025;root.add(blob);
 let neonM=null;if(o.neon){neonM=new T.MeshBasicMaterial({color:o.neon,map:TX.glow,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});const n=new T.Mesh(new T.PlaneGeometry(W+1.4,L+1.4),neonM);n.rotation.x=-Math.PI/2;n.position.y=.04;root.add(n);}
 return {root,body,wheels,paint,rimM,tailM,tgM,hg,beams,flames,bfl,bar:null,neonM,stripeM:null,hd:true};}
function applyPH(){
 if(PH.asphalt_02_diff){TX.asphalt=phTex('asphalt_02_diff');TX.asphN=phTex('asphalt_02_nor',false);TX.asphR=phTex('asphalt_02_rough',false);TX.real=1;}
 if(PH.concrete_pavement_diff){TX.tiles=phTex('concrete_pavement_diff');TX.tilesN=phTex('concrete_pavement_nor',false);}
 if(PH.cobblestone_floor_01_diff){TX.cobble=phTex('cobblestone_floor_01_diff');TX.cobbleN=phTex('cobblestone_floor_01_nor',false);}
 if(PH.leafy_grass_diff){TX.grass=phTex('leafy_grass_diff');TX.grassN=phTex('leafy_grass_nor',false);}
 if(PH.bark_brown_02_diff)TX.bark=phTex('bark_brown_02_diff');
 if(PH.palm_tree_bark_diff)TX.palm=phTex('palm_tree_bark_diff');
 if(PH.red_brick_diff){TX.brick=phTex('red_brick_diff');TX.brickN=phTex('red_brick_nor',false);}
 if(PH.rusty_painted_metal_diff){const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');x.filter='grayscale(1) brightness(1.35)';x.drawImage(PH.rusty_painted_metal_diff,0,0,512,256);x.filter='none';
  x.fillStyle='rgba(0,0,0,.22)';for(let i=0;i<512;i+=16)x.fillRect(i,0,5,256);x.fillStyle='rgba(255,255,255,.12)';for(let i=6;i<512;i+=16)x.fillRect(i,0,2,256);
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=8;TX.ribs=t;}
}
function colonialMat(night){const Z=512,C=64,c=document.createElement('canvas'),e=document.createElement('canvas');c.width=c.height=e.width=e.height=Z;const x=c.getContext('2d'),y=e.getContext('2d');y.fillStyle='#000';y.fillRect(0,0,Z,Z);
 x.fillStyle=night?'#6a6670':'#efe9dc';x.fillRect(0,0,Z,Z);if(PH.white_plaster_02_diff){x.globalAlpha=night?.45:1;x.drawImage(PH.white_plaster_02_diff,0,0,Z,Z);x.globalAlpha=1;x.fillStyle=night?'rgba(70,66,80,.35)':'rgba(255,250,240,.38)';x.fillRect(0,0,Z,Z);}for(let i=0;i<5000;i++){const v=night?90+Math.random()*30|0:200+Math.random()*50|0;x.fillStyle=`rgba(${v},${v-4},${v-10},.3)`;x.fillRect(Math.random()*Z,Math.random()*Z,2,2);}
 for(let r=0;r<8;r++)for(let k=0;k<8;k++){const px=k*C,py=r*C,ground=r===7,w=22,h=ground?44:36,wx=px+(C-w)/2,wy=py+(ground?14:16);
  x.fillStyle=night?'#57535c':'#fbf8f0';x.fillRect(px,py,C,5);x.fillStyle='rgba(0,0,0,.12)';x.fillRect(px,py+5,C,2);
  x.fillStyle=night?'#4a4650':'#fffdf6';x.fillRect(wx-4,wy-4,w+8,h+6);
  if(ground&&k%2===0){x.fillStyle=spick(['#5a3a22','#3a5a7a','#2f5a3a','#7a2f2a']);x.fillRect(wx,wy,w,h);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(wx+w/2-1,wy,2,h);}
  else{x.fillStyle=night?'#0a0c12':'#2c3a46';x.fillRect(wx,wy,w,h);if(srnd()<.6){x.fillStyle=spick(['#2f6a4a','#3a5f8a','#7a4a2a','#2a6f7a','#8a2f3a']);x.fillRect(wx-9,wy,8,h);x.fillRect(wx+w+1,wy,8,h);x.fillStyle='rgba(0,0,0,.25)';for(let q=wy;q<wy+h;q+=4){x.fillRect(wx-9,q,8,1);x.fillRect(wx+w+1,q,8,1);}}
   x.strokeStyle=night?'#3a3840':'#f5f0e4';x.lineWidth=2;x.beginPath();x.moveTo(wx+w/2,wy);x.lineTo(wx+w/2,wy+h);x.moveTo(wx,wy+h/2);x.lineTo(wx+w,wy+h/2);x.stroke();
   if(night&&srnd()<.45){y.fillStyle=spick(['#ffcf85','#ffe2a8','#ffb86a']);y.fillRect(wx+1,wy+1,w-2,h-2);}}
  if(!ground&&srnd()<.3){x.fillStyle=night?'#2a282e':'#3a3a3a';x.fillRect(wx-6,wy+h-2,w+12,3);for(let q=wx-6;q<wx+w+6;q+=4)x.fillRect(q,wy+h-10,1.5,8);}
  if(ground){x.fillStyle='rgba(90,80,70,.18)';x.fillRect(px,py+C-10,C,10);}}
 const t=new T.CanvasTexture(c),te=new T.CanvasTexture(e);for(const q of[t,te]){q.wrapS=q.wrapT=T.RepeatWrapping;q.encoding=T.sRGBEncoding;q.anisotropy=8;}
 return new T.MeshStandardMaterial({map:t,roughness:.9,metalness:0,vertexColors:true,emissiveMap:te,emissive:night?0xffffff:0x000000,emissiveIntensity:night?1.1:0});}
const PLC='ABCDEFGHJKLMNPRSTUVWXYZ';
function plateTex(){return canvasTex(256,84,(x)=>{x.fillStyle='#f6f6f2';x.fillRect(0,0,256,84);x.fillStyle='#1f4fb8';x.fillRect(0,0,256,20);x.fillStyle='#fff';x.font='bold 14px sans-serif';x.textAlign='center';x.fillText('BRASIL',128,15);x.fillStyle='#111';x.font='bold 44px monospace';const Lt=()=>PLC[Math.random()*PLC.length|0],D=()=>Math.random()*10|0;x.fillText(Lt()+Lt()+Lt()+D()+Lt()+D()+D(),128,66);x.strokeStyle='#222';x.lineWidth=3;x.strokeRect(1.5,1.5,253,81);});}
function shopMat(night){const c=document.createElement('canvas'),e=document.createElement('canvas');c.width=e.width=512;c.height=e.height=128;const x=c.getContext('2d'),y=e.getContext('2d');y.fillStyle='#000';y.fillRect(0,0,512,128);
 for(let s=0;s<2;s++){const ox=s*256,aw=spick(['#c0392b','#1f6fb2','#2e8b57','#e0a020','#8e44ad','#d35400','#16a085']);
  x.fillStyle=night?'#3a3640':'#cfc6b8';x.fillRect(ox,0,256,128);
  for(let k=0;k<16;k++){x.fillStyle=k%2?aw:'#f2efe8';x.fillRect(ox+8+k*15,6,15,22);}x.fillStyle='rgba(0,0,0,.25)';x.fillRect(ox+8,28,240,4);
  x.fillStyle=night?'#0d0f14':'#2a3440';x.fillRect(ox+14,38,170,86);x.fillRect(ox+196,44,46,80);
  x.fillStyle='rgba(255,255,255,.12)';x.fillRect(ox+14,38,170,6);
  x.strokeStyle=night?'#555':'#e6e0d4';x.lineWidth=4;x.strokeRect(ox+14,38,170,86);x.beginPath();x.moveTo(ox+99,38);x.lineTo(ox+99,124);x.stroke();x.strokeRect(ox+196,44,46,80);
  for(let k=0;k<7;k++){x.fillStyle=spick(['#e8c070','#d06050','#70a0d0','#90c070','#f0f0f0']);x.fillRect(ox+22+k*22,96,14,24-k%3*5);}
  if(srnd()<(night?.85:.55)){y.fillStyle=spick(['#ffd9a0','#fff0d0','#bfe6ff']);y.fillRect(ox+16,40,166,82);y.fillStyle='rgba(0,0,0,.55)';for(let k=0;k<7;k++)y.fillRect(ox+22+k*22,96,14,24-k%3*5);}}
 const t=new T.CanvasTexture(c),te=new T.CanvasTexture(e);for(const q of[t,te]){q.wrapS=q.wrapT=T.RepeatWrapping;q.encoding=T.sRGBEncoding;q.anisotropy=8;}
 return new T.MeshStandardMaterial({map:t,roughnessMap:t,roughness:1,metalness:.1,emissiveMap:te,emissive:0xffffff,emissiveIntensity:night?1.3:.3,vertexColors:true});}

/* mesclagem de geometrias (reduz chamadas de desenho) */
function merge(list){const P=[],N=[],C=[],U=[];for(const it of list){let g=it.g.index?it.g.toNonIndexed():it.g;if(it.m)g.applyMatrix4(it.m);const p=g.attributes.position.array,n=g.attributes.normal.array,u=g.attributes.uv?g.attributes.uv.array:null,c=it.c||{r:1,g:1,b:1},nv=p.length/3;for(let i=0;i<p.length;i++){P.push(p[i]);N.push(n[i]);}for(let i=0;i<nv;i++){C.push(c.r,c.g,c.b);U.push(u?u[i*2]:0,u?u[i*2+1]:0);}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));return g;}
const M4=(x,y,z,rx=0,ry=0,rz=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(1,1,1));

/* ================= MODELAGEM DOS CARROS ================= */
function topY(d,x){const p=[[d.L/2,d.nose],[d.L/2-.25,d.nose+.08],[d.cs,d.hood],[d.ce,d.deck],[-d.L/2+.15,d.tail],[-d.L/2,d.tail-.1]];for(let k=0;k<p.length-1;k++){const a=p[k],b=p[k+1];if(x<=a[0]&&x>=b[0])return a[1]+(b[1]-a[1])*(a[0]-x)/(a[0]-b[0]+1e-6);}return d.tail;}
function bodyPts(d){const L=d.L/2,R=d.R,Ra=R+.07,P=[[L,d.cl+.08],[L,d.nose],[L-.25,d.nose+.08],[d.cs,d.hood],[d.ce,d.deck],[-L+.15,d.tail],[-L,d.tail-.1],[-L,d.cl+.08]];
 for(const ax of[-d.wb/2,d.wb/2]){const apex=Math.min(R+Ra,topY(d,ax)-.08),ry=apex-R;P.push([ax-Ra,d.cl]);for(let k=0;k<=10;k++){const t=Math.PI-Math.PI*k/10;P.push([ax+Ra*Math.cos(t),R+ry*Math.sin(t)]);}P.push([ax+Ra,d.cl]);}return P;}
function bodyShape(d,sc=1){const s=new T.Shape();bodyPts(d).forEach((p,i)=>{const x=p[0]*sc,y=.7+(p[1]-.7)*sc;i?s.lineTo(x,y):s.moveTo(x,y);});return s;}
function ext(shape,w,b,cs=4){const dep=Math.max(.01,w-2*b),g=new T.ExtrudeGeometry(shape,{depth:dep,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:2,steps:1,curveSegments:cs});g.translate(0,0,-dep/2);g.rotateY(-Math.PI/2);return g;}

function cargoTex(){return canvasTex(512,256,(x)=>{const ac=pick(['#c0392b','#1f5aa8','#2e7d4f','#e07a1a','#6b2f8a']);x.fillStyle=pick(['#f2f2ee','#e9e4d6','#dfe6ea']);x.fillRect(0,0,512,256);for(let i=0;i<512;i+=16){x.fillStyle='rgba(0,0,0,.06)';x.fillRect(i,0,2,256);}
 x.fillStyle=ac;x.fillRect(0,196,512,26);x.font='900 52px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(pick(CARGO),256,104);x.fillStyle='#333';x.font='600 22px sans-serif';x.fillText('Entregas em todo o litoral',256,154);
 for(let i=0;i<50;i++){x.fillStyle='rgba(60,50,40,.06)';x.fillRect(Math.random()*512,Math.random()*256,30+Math.random()*80,2);}});}
function buildTruck(d,o){const root=new T.Group(),body=new T.Group();root.add(body);
 const paint=new T.MeshStandardMaterial({color:o.paint,metalness:.35,roughness:.4}),rimM=new T.MeshStandardMaterial({color:'#b8bcc2',metalness:.8,roughness:.3}),tailM=new T.MeshBasicMaterial({color:0x6a0808,toneMapped:false});
 const L=d.L,W=d.W,R=d.R,cz=L/2-1.1,B={paint:[],trim:[],glass:[],head:[],tail:[],chrome:[]};
 B.trim.push({g:new T.BoxGeometry(W*.8,.35,L-.3),m:M4(0,.75,0)});
 B.paint.push({g:new T.BoxGeometry(W,1.55,2.1),m:M4(0,1.0+.775,cz)},{g:new T.BoxGeometry(W*.98,.8,1.7),m:M4(0,2.55+.4,cz-.15)});
 B.glass.push({g:new T.BoxGeometry(W*.9,.85,.06),m:M4(0,2.4,L/2-.02,-.12,0,0)});
 for(const s of[-1,1]){B.glass.push({g:new T.BoxGeometry(.05,.7,1.1),m:M4(s*(W/2+.005),2.3,cz+.2)});B.head.push({g:new T.BoxGeometry(.38,.16,.06),m:M4(s*(W/2-.35),1.25,L/2+.03)});B.tail.push({g:new T.BoxGeometry(.16,.3,.05),m:M4(s*(W/2-.2),1.35,-L/2-.03)});
  B.chrome.push({g:new T.CylinderGeometry(.06,.06,1.6,8),m:M4(s*(W/2+.02),2.2,cz-1.0)},{g:new T.BoxGeometry(.06,.3,.28),m:M4(s*(W/2+.15),2.35,L/2-.3)});}
 B.trim.push({g:new T.BoxGeometry(W*.8,.6,.06),m:M4(0,1.45,L/2+.02)});B.chrome.push({g:new T.BoxGeometry(W*1.02,.22,.2),m:M4(0,.85,L/2+.08)});
 const cl=L-2.45,cg=new T.Mesh(new T.BoxGeometry(W*1.02,2.7,cl),new T.MeshStandardMaterial({map:cargoTex(),roughness:.7}));cg.position.set(0,1.05+1.35,-L/2+cl/2);cg.castShadow=true;body.add(cg);
 const mk=(arr,mat,cast=true)=>{if(!arr.length)return;const m=new T.Mesh(merge(arr),mat);m.castShadow=cast;body.add(m);};
 mk(B.paint,paint);mk(B.trim,MAT.trim);mk(B.glass,MAT.glass);mk(B.chrome,MAT.chrome,false);mk(B.head,MAT.head,false);mk(B.tail,tailM,false);
 const wheels=[],tireG=new T.CylinderGeometry(R,R,.38,16).rotateZ(Math.PI/2),hubG=new T.CylinderGeometry(R*.55,R*.55,.4,12).rotateZ(Math.PI/2);
 for(const z of[L/2-1.3,-L/2+1.5,-L/2+2.6])for(const sx of[-1,1]){const st=new T.Group(),spin=new T.Group();st.position.set(sx*(W/2-.2),R,z);st.add(spin);root.add(st);const t=new T.Mesh(tireG,MAT.tire);t.castShadow=true;spin.add(t,new T.Mesh(hubG,rimM));wheels.push({st,spin,front:z>0});}
 const tgM=new T.SpriteMaterial({map:TX.glow,color:0xff1a1a,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});for(const s of[-1,1]){const q=new T.Sprite(tgM);q.position.set(s*(W/2-.2),1.35,-L/2-.12);body.add(q);}
 const beams=[];if(o.beams)for(const s of[-1,1]){const b=new T.Mesh(MAT.beamG,MAT.beam);b.position.set(s*(W/2-.35),1.25,L/2);b.rotation.x=.07;body.add(b);beams.push(b);}
 const blob=new T.Mesh(MAT.blobG,MAT.blob);blob.scale.set(W+1,L+1,1);blob.rotation.x=-Math.PI/2;blob.position.y=.025;root.add(blob);
 return {root,body,wheels,paint,rimM,tailM,tgM,hg:[],beams,flames:[],bfl:[],bar:null,neonM:null,stripeM:null};}
function buildCar(d,o){
 if(o.hd&&!o.cop&&HD[d.id])return buildCarHD(d,o,HD[d.id]);
 const root=new T.Group(),body=new T.Group();root.add(body);
 const paint=new T.MeshPhysicalMaterial({color:o.paint,metalness:.55,roughness:.3,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1.3});
 const rimM=new T.MeshStandardMaterial({color:o.rim||'#c9ccd1',metalness:.92,roughness:.22,side:T.DoubleSide});
 const tailM=new T.MeshBasicMaterial({color:0x6a0808,toneMapped:false});
 const L=d.L,W=d.W,sw=W/2+.004,B={paint:[],trim:[],glass:[],chrome:[],head:[],tail:[],stripe:[],carbon:[],dark:[]};
 B.paint.push({g:ext(bodyShape(d),W,.07)});
 const cab=new T.Shape();cab.moveTo(d.cs+.02,d.hood-.03);cab.lineTo(d.cs-d.ws,d.roof);cab.lineTo(d.ce+d.rw,d.roof);cab.lineTo(d.ce-.02,d.deck-.03);
 B.glass.push({g:ext(cab,W*.8,.05)});
 const rl=(d.cs-d.ws)-(d.ce+d.rw),rz=((d.cs-d.ws)+(d.ce+d.rw))/2;
 B.paint.push({g:new T.BoxGeometry(W*.8,.06,rl+.08),m:M4(0,d.roof+.03,rz)});
 const ap=Math.atan2(d.ws,d.roof-d.hood),by=topY(d,rz),bl=Math.hypot(d.cs-d.ce,d.hood-d.deck),ba=Math.atan2(d.deck-d.hood,d.cs-d.ce);
 const fz=d.wb/2-d.R-.2,rzs=Math.max(d.ce+.25,-d.wb/2+d.R+.3);
 for(const s of[-1,1]){
  B.paint.push({g:new T.BoxGeometry(.07,Math.hypot(d.ws,d.roof-d.hood)+.04,.1),m:M4(s*W*.4,(d.roof+d.hood)/2,d.cs-d.ws/2,-ap,0,0)});
  B.paint.push({g:new T.BoxGeometry(.07,Math.max(.1,d.roof-by+.02),.13),m:M4(s*W*.4,(d.roof+by)/2,rz)});
  B.chrome.push({g:new T.BoxGeometry(.025,.028,bl),m:M4(s*(W*.4+.014),(d.hood+d.deck)/2+.02,(d.cs+d.ce)/2,ba,0,0)});
  for(const z of[fz,rzs]){const tp=topY(d,z)-.05,bt=d.cl+.3;if(tp>bt+.05)B.dark.push({g:new T.BoxGeometry(.012,tp-bt,.016),m:M4(s*sw,(tp+bt)/2,z)});}
  B.chrome.push({g:new T.BoxGeometry(.025,.035,.15),m:M4(s*(sw+.01),topY(d,rzs+.3)-.14,rzs+.3)});
  B.dark.push({g:new T.BoxGeometry(.5,.15,.1),m:M4(s*(W/2-.33),d.nose,L/2-.15,-.5,0,0)});
  B.head.push({g:new T.BoxGeometry(.4,.09,.08),m:M4(s*(W/2-.33),d.nose+.01,L/2-.1,-.5,0,0)});
  B.dark.push({g:new T.BoxGeometry(.5,.13,.05),m:M4(s*(W/2-.3),d.tail-.19,-L/2-.005)});
  B.tail.push({g:new T.BoxGeometry(.44,.09,.06),m:M4(s*(W/2-.3),d.tail-.19,-L/2-.025)});
  B.trim.push({g:new T.BoxGeometry(.07,.13,d.wb*.72),m:M4(s*(W/2+.02),d.cl+.08,0)});
  B.paint.push({g:new T.BoxGeometry(.17,.09,.11),m:M4(s*(W*.42+.08),d.hood+.14,d.cs-.22)});
  const ne=d.cyl>=8?2:d.cyl?1:0;for(let k=0;k<ne;k++)B.chrome.push({g:new T.CylinderGeometry(.055,.055,.2,10).rotateX(Math.PI/2),m:M4(s*(.3+k*.14),d.cl+.16,-L/2-.04)});
 }
 B.tail.push({g:new T.BoxGeometry(W*.5,.04,.05),m:M4(0,d.tail-.19,-L/2-.02)});
 B.trim.push({g:new T.BoxGeometry(W*.72,.14,.12),m:M4(0,d.cl+.2,L/2-.02)});
 B.carbon.push({g:new T.BoxGeometry(W*.82,.03,.2),m:M4(0,d.cl+.05,L/2-.02)});
 B.trim.push({g:new T.BoxGeometry(W*.74,.11,.18),m:M4(0,d.cl+.06,-L/2+.06)});
 for(const k of[-1.5,-.5,.5,1.5])B.carbon.push({g:new T.BoxGeometry(.025,.12,.26),m:M4(k*.24,d.cl+.1,-L/2+.03)});
 const sp=o.sp??0,tow=[];
 for(const s of[-1,1])B.head.push({g:new T.BoxGeometry(.34,.018,.02),m:M4(s*(W/2-.33),d.nose-.075,L/2+.005)});
 if(o.kit){const za=Math.atan2(d.hood-(d.nose+.08),(L/2-.28)-d.cs),zv=(d.cs+L/2-.25)/2+.1;
  for(const s of[-1,1]){
   for(const ax of[-d.wb/2,d.wb/2]){const Ra=d.R+.07,fs=new T.Shape();fs.moveTo(Ra+.11,0);fs.absarc(0,0,Ra+.11,0,Math.PI,false);fs.lineTo(-Ra,0);fs.absarc(0,0,Ra,Math.PI,0,true);fs.closePath();B.paint.push({g:ext(fs,.12,.02,8),m:M4(s*(W/2+.03),d.R,ax)});}
   B.carbon.push({g:new T.BoxGeometry(.2,.016,.13),m:M4(s*(W/2-.1),d.cl+.32,L/2-.06,0,0,s*.28)});
   B.carbon.push({g:new T.BoxGeometry(.16,.016,.11),m:M4(s*(W/2-.12),d.cl+.2,L/2-.04,0,0,s*.2)});
   B.dark.push({g:new T.BoxGeometry(.2,.02,.36),m:M4(s*.3,topY(d,zv)+.075,zv,za,0,0)});
   B.carbon.push({g:new T.BoxGeometry(.06,.1,d.wb*.78),m:M4(s*(W/2+.03),d.cl+.09,0)});}
  tow.push({g:new T.BoxGeometry(.05,.09,.1),m:M4(W/2-.42,d.cl+.22,L/2+.04)},{g:new T.BoxGeometry(.05,.09,.1),m:M4(-(W/2-.42),d.cl+.22,-L/2-.04)});
  B.paint.push({g:new T.BoxGeometry(.04,.08,.2),m:M4(0,d.roof+.1,rz-rl/2+.18)});}
 if(sp===3){const z=-L/2+.24,y=d.deck+.58;B.carbon.push({g:new T.BoxGeometry(W*1.02,.045,.4),m:M4(0,y,z,.1,0,0)},{g:new T.BoxGeometry(W*1.0,.03,.17),m:M4(0,y+.08,z-.22,.38,0,0)});
  for(const s of[-1,1]){B.carbon.push({g:new T.BoxGeometry(.04,.56,.09),m:M4(s*.45,d.deck+.3,z+.06,-.15,0,0)},{g:new T.BoxGeometry(.022,.3,.56),m:M4(s*W*.51,y+.02,z-.06)});}}
 if(o.stripe){for(const s of[-1,1]){const g=ext(bodyShape(d,1.012),.16,.01);g.translate(s*.2,0,0);B.stripe.push({g});B.stripe.push({g:new T.BoxGeometry(.16,.02,rl+.06),m:M4(s*.2,d.roof+.07,rz)});}}
 if(d.scoop){const z=(L/2+d.cs)/2;B.paint.push({g:new T.BoxGeometry(.55,.14,.8),m:M4(0,topY(d,z)+.05,z,-.08,0,0)});B.trim.push({g:new T.BoxGeometry(.45,.08,.05),m:M4(0,topY(d,z)+.08,z+.41)});}
 if(sp===1){const z=-L/2+.17;B.paint.push({g:new T.BoxGeometry(W*.88,.05,.24),m:M4(0,topY(d,z)+.07,z,.18,0,0)});}
 if(sp===2){const z=-L/2+.3,y=d.deck+.4;B.carbon.push({g:new T.BoxGeometry(W*.96,.045,.34),m:M4(0,y,z,.08,0,0)});
  for(const s of[-1,1]){B.carbon.push({g:new T.BoxGeometry(.045,.42,.12),m:M4(s*.52,d.deck+.18,z+.04)});B.carbon.push({g:new T.BoxGeometry(.02,.17,.38),m:M4(s*W*.48,y,z)});}}
 if(o.cop){const pm=new T.MeshStandardMaterial({color:'#f4f4f4',metalness:.4,roughness:.3});
  for(const s of[-1,1]){const pmsh=new T.Mesh(new T.BoxGeometry(.02,.36,d.wb*.82),pm);pmsh.position.set(s*(W/2+.012),d.cl+.47,0);body.add(pmsh);
   const tm=new T.Mesh(new T.PlaneGeometry(1.5,.37),new T.MeshBasicMaterial({map:TX.cop}));tm.position.set(s*(W/2+.026),d.cl+.47,0);tm.rotation.y=s*Math.PI/2;body.add(tm);}}
 const mk=(arr,mat,cast=true)=>{if(!arr.length)return;const m=new T.Mesh(merge(arr),mat);m.castShadow=cast;body.add(m);return m;};
 mk(B.paint,paint);mk(B.trim,MAT.trim);mk(B.glass,MAT.glass);mk(B.chrome,MAT.chrome,false);mk(B.head,MAT.head,false);mk(B.tail,tailM,false);mk(B.carbon,MAT.carbon);mk(B.dark,MAT.dark,false);mk(tow,MAT.tow,false);
 addDecals(body,d,o,rz,rl);
 const gr=new T.Mesh(new T.BoxGeometry(W*.38,.11,.05),MAT.grille);gr.position.set(0,d.nose-.13,L/2+.03);body.add(gr);
 const pmat=new T.MeshStandardMaterial({map:plateTex(),roughness:.5,metalness:.2});
 const pf=new T.Mesh(new T.PlaneGeometry(.52,.17),pmat);pf.position.set(0,d.cl+.36,L/2+.085);body.add(pf);
 const pr=new T.Mesh(pf.geometry,pmat);pr.position.set(0,Math.max(d.cl+.36,d.tail-.42),-L/2-.085);pr.rotation.y=Math.PI;body.add(pr);
 let stripeM=null;if(B.stripe.length){stripeM=new T.MeshStandardMaterial({color:o.stripe,metalness:.4,roughness:.3});mk(B.stripe,stripeM);}
 let bar=null;if(o.cop){const r=new T.MeshBasicMaterial({color:0xff1020,toneMapped:false}),b=new T.MeshBasicMaterial({color:0x1040ff,toneMapped:false});const g=new T.BoxGeometry(.42,.13,.3);const m1=new T.Mesh(g,r),m2=new T.Mesh(g,b);m1.position.set(-.23,d.roof+.13,rz);m2.position.set(.23,d.roof+.13,rz);body.add(m1,m2);
  const sg=c=>{const q=new T.Sprite(new T.SpriteMaterial({map:TX.glow,color:c,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));q.scale.set(2.4,2.4,1);body.add(q);return q;};
  const sr=sg(0xff2030),sb=sg(0x2050ff);sr.position.copy(m1.position);sb.position.copy(m2.position);
  const gm=new T.MeshBasicMaterial({map:TX.glow,color:0xff2030,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});const gp=new T.Mesh(new T.PlaneGeometry(10,10),gm);gp.rotation.x=-Math.PI/2;gp.position.y=.05;root.add(gp);
  bar={r,b,sr,sb,gm};}
 // brilhos dos faróis e lanternas
 const gs=o.beams?2.3:.7,hg=[];for(const s of[-1,1]){const q=new T.Sprite(MAT.headGlow);q.position.set(s*(W/2-.33),d.nose+.02,L/2+.04);q.scale.set(gs,gs,1);body.add(q);hg.push(q);}
 const tgM=new T.SpriteMaterial({map:TX.glow,color:0xff1a1a,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
 for(const s of[-1,1]){const q=new T.Sprite(tgM);q.position.set(s*(W/2-.3),d.tail-.19,-L/2-.12);const ts=o.beams?1.7:1;q.scale.set(ts,ts,1);body.add(q);}
 const beams=[];if(o.beams)for(const s of[-1,1]){const b=new T.Mesh(MAT.beamG,MAT.beam);b.position.set(s*(W/2-.33),d.nose,L/2);b.rotation.x=.07;body.add(b);beams.push(b);}
 const blob=new T.Mesh(MAT.blobG,MAT.blob);blob.scale.set(W+.9,L+.9,1);blob.rotation.x=-Math.PI/2;blob.position.y=.025;root.add(blob);
 let neonM=null;if(o.neon){neonM=new T.MeshBasicMaterial({color:o.neon,map:TX.glow,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});const n=new T.Mesh(new T.PlaneGeometry(W+1.6,L+1.4),neonM);n.rotation.x=-Math.PI/2;n.position.y=.04;root.add(n);}
 // rodas
 const wheels=[],R=d.R,rs=d.rs||[5,.06];
 const torG=new T.TorusGeometry(R-.13,.13,12,32).rotateY(Math.PI/2),coreG=new T.CylinderGeometry(R-.1,R-.1,.22,20).rotateZ(Math.PI/2);
 const calM=new T.MeshStandardMaterial({color:o.cal||(d.cls==='S'||d.cls==='A'?'#d4a017':'#c41e1e'),roughness:.4,metalness:.3});
 const discG=new T.CylinderGeometry(R*.52,R*.52,.03,20).rotateZ(Math.PI/2),calG=new T.BoxGeometry(.09,R*.36,R*.5),backG=new T.CylinderGeometry(R*.62,R*.62,.02,18).rotateZ(Math.PI/2);
 for(const [sx,sz] of[[-1,1],[1,1],[-1,-1],[1,-1]]){
  const st=new T.Group(),spin=new T.Group();st.position.set(sx*(W/2-.14),R,sz*d.wb/2);st.add(spin);root.add(st);
  const t=new T.Mesh(torG,MAT.tireT);t.castShadow=true;spin.add(t,new T.Mesh(coreG,MAT.tire));
  const parts=[{g:new T.CylinderGeometry(R*.64,R*.64,.22,20,1,true).rotateZ(Math.PI/2)},{g:new T.TorusGeometry(R*.63,.022,6,24).rotateY(Math.PI/2),m:M4(sx*.11,0,0)},{g:new T.CylinderGeometry(R*.15,R*.15,.05,10).rotateZ(Math.PI/2),m:M4(sx*.12,0,0)}];
  if(d.aero)parts.push({g:new T.CylinderGeometry(R*.62,R*.62,.02,18).rotateZ(Math.PI/2),m:M4(sx*.1,0,0)});
  else for(let k=0;k<rs[0];k++)parts.push({g:new T.BoxGeometry(.04,R*1.2,rs[1]),m:M4(sx*.095,0,0,k*Math.PI*2/rs[0],0,0)});
  spin.add(new T.Mesh(merge(parts),rimM));
  const back=new T.Mesh(backG,MAT.dark);back.position.x=-sx*.07;spin.add(back);
  const disc=new T.Mesh(discG,MAT.disc);disc.position.x=-sx*.01;spin.add(disc);
  const cal=new T.Mesh(calG,calM);cal.position.set(sx*.03,R*.24,-sz*R*.16);st.add(cal);
  wheels.push({st,spin,front:sz>0});
 }
 // chamas do nitro e estouros do escapamento
 const flames=[],bfl=[],fg=new T.ConeGeometry(.11,.8,8).rotateX(-Math.PI/2);
 for(const s of[-1,1]){const f=new T.Mesh(fg,MAT.nflame);f.position.set(s*.36,d.cl+.16,-L/2-.45);f.visible=false;body.add(f);flames.push(f);
  const b=new T.Mesh(fg,MAT.bflame);b.position.set(s*.36,d.cl+.16,-L/2-.35);b.scale.set(.9,.9,.5);b.visible=false;body.add(b);bfl.push(b);}
 return {root,body,wheels,paint,rimM,tailM,tgM,hg,beams,flames,bfl,bar,neonM,stripeM};
}

/* ================= MAPAS ================= */
const MAPS={
 porto:{name:'Porto Brasa',N:8,M:8,night:false,song:'rock',prize:[8000,4000,2000,0],
  race:{name:'Volta da Maré',laps:2,route:[[2,1],[6,1],[6,3],[8,3],[8,7],[5,7],[5,5],[3,5],[3,7],[0,7],[0,4],[2,4]]},spawn:[2,2]},
 serra:{name:'Serra Neon',N:9,M:9,night:true,song:'dnb',prize:[12000,6000,3000,0],
  race:{name:'Circuito de Vidro',laps:2,route:[[1,1],[5,1],[5,2],[9,2],[9,6],[7,6],[7,9],[4,9],[4,6],[2,6],[2,8],[0,8],[0,4],[1,4]]},spawn:[4,4]},
};

class GB{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.ix=[];this.v=0;}
 q(a,b,c,d,nx,ny,nz,uv,cl){for(const P of[a,b,c,d])this.p.push(P[0],P[1],P[2]);for(let k=0;k<4;k++){this.n.push(nx,ny,nz);this.c.push(cl.r,cl.g,cl.b);}for(const x of uv)this.u.push(x);const v=this.v;this.ix.push(v,v+1,v+2,v,v+2,v+3);this.v+=4;}
 box(cx,y0,cz,sx,sy,sz,cl,us=1/32,vs=1/28,top=true){const x0=cx-sx/2,x1=cx+sx/2,y1=y0+sy,z0=cz-sz/2,z1=cz+sz/2,fu=(w,h)=>[0,0,w*us,0,w*us,h*vs,0,h*vs];
  this.q([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],1,0,0,fu(sz,sy),cl);
  this.q([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],-1,0,0,fu(sz,sy),cl);
  this.q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],0,0,1,fu(sx,sy),cl);
  this.q([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],0,0,-1,fu(sx,sy),cl);
  if(top)this.q([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],0,1,0,[.001,.001,.002,.001,.002,.002,.001,.002],cl);}
 flat(x0,z0,x1,z1,y,cl,uv){this.q([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],0,1,0,uv||[0,0,1,0,1,1,0,1],cl);}
 vq(x,z,y,w,h,dir,uv,cl){ // quad vertical virado para dir (0:+x 1:-x 2:+z 3:-z)
  const hw=w/2;let a,b,c,d,n;
  if(dir===0){a=[x,y,z+hw];b=[x,y,z-hw];n=[1,0,0];}else if(dir===1){a=[x,y,z-hw];b=[x,y,z+hw];n=[-1,0,0];}else if(dir===2){a=[x-hw,y,z];b=[x+hw,y,z];n=[0,0,1];}else{a=[x+hw,y,z];b=[x-hw,y,z];n=[0,0,-1];}
  c=[b[0],y+h,b[2]];d=[a[0],y+h,a[2]];this.q(a,b,c,d,n[0],n[1],n[2],uv,cl);}
 mesh(mat){if(!this.v)return null;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.ix);g.computeBoundingSphere();return new T.Mesh(g,mat);}
}

function winTex(night,glass){
 const Z=512,C=64,c=document.createElement('canvas'),e=document.createElement('canvas');c.width=c.height=e.width=e.height=Z;
 const x=c.getContext('2d'),y=e.getContext('2d');y.fillStyle='#000';y.fillRect(0,0,Z,Z);
 x.fillStyle=night?'#4e4b57':'#dcd6cc';x.fillRect(0,0,Z,Z);if(!glass&&PH.concrete_wall_008_diff){x.globalAlpha=night?.4:1;for(let a=0;a<2;a++)for(let b=0;b<2;b++)x.drawImage(PH.concrete_wall_008_diff,a*Z/2,b*Z/2,Z/2,Z/2);x.globalAlpha=1;x.fillStyle=night?'rgba(60,58,70,.3)':'rgba(240,236,228,.3)';x.fillRect(0,0,Z,Z);}
 for(let i=0;i<3000;i++){const v=night?60+Math.random()*25|0:190+Math.random()*50|0;x.fillStyle=`rgba(${v},${v},${v-6},.35)`;x.fillRect(Math.random()*Z,Math.random()*Z,2,2);}
 for(let r=0;r<8;r++)for(let k=0;k<8;k++){const px=k*C,py=r*C,ix=glass?3:13,it=glass?4:12,ib=glass?4:20,w=C-ix*2,h=C-it-ib;
  const g=x.createLinearGradient(0,py+it,0,py+it+h);if(night){g.addColorStop(0,'#0c0e16');g.addColorStop(1,'#05060a');}else{g.addColorStop(0,spick(['#4a6378','#3b5266','#556f86','#61798c']));g.addColorStop(1,spick(['#1e2832','#25313c','#2c3946']));}
  x.fillStyle=g;x.fillRect(px+ix,py+it,w,h);
  if(!night){x.fillStyle='rgba(255,255,255,.09)';x.beginPath();x.moveTo(px+ix,py+it+h);x.lineTo(px+ix+w*.45,py+it);x.lineTo(px+ix+w*.65,py+it);x.lineTo(px+ix+w*.2,py+it+h);x.fill();}
  if(!glass&&srnd()<.35){x.fillStyle=night?'rgba(120,110,100,.35)':'rgba(232,226,210,.8)';x.fillRect(px+ix,py+it,w,h*(.2+srnd()*.6));}
  x.strokeStyle=night?'#2a2830':'#f0ece4';x.lineWidth=glass?1.5:3;x.strokeRect(px+ix,py+it,w,h);x.beginPath();x.moveTo(px+ix+w/2,py+it);x.lineTo(px+ix+w/2,py+it+h);x.stroke();
  if(!glass){x.fillStyle=night?'#3a3840':'#bfb8ac';x.fillRect(px+ix-3,py+it+h,w+6,4);if(srnd()<.12){x.fillStyle=night?'#555':'#d8d8d8';x.fillRect(px+ix+w-16,py+it+h+5,14,10);}}
  else{x.fillStyle=night?'#22202a':'#cfd8de';x.fillRect(px,py+C-3,C,3);}
  if(night&&srnd()<(glass?.42:.38)){y.fillStyle=spick(['#ffcf85','#ffe6b5','#c4e4ff','#ffb06a','#fff3d6']);y.fillRect(px+ix+2,py+it+2,w-4,h-4);
   if(srnd()<.4){y.fillStyle='rgba(0,0,0,.6)';y.fillRect(px+ix+2,py+it+2,w-4,(h-4)*(.3+srnd()*.4));}
   if(srnd()<.15){y.fillStyle='rgba(0,0,0,.75)';y.fillRect(px+ix+w*.35,py+it+h*.45,w*.18,h*.55);}}}
 if(!glass)for(let k=0;k<40;k++){const sx2=srnd()*Z,sy2=srnd()*Z,g2=x.createLinearGradient(0,sy2,0,sy2+100);g2.addColorStop(0,'rgba(40,35,30,.16)');g2.addColorStop(1,'rgba(40,35,30,0)');x.fillStyle=g2;x.fillRect(sx2,sy2,3+srnd()*8,100);}
 const t=new T.CanvasTexture(c),te=new T.CanvasTexture(e);for(const q of[t,te]){q.wrapS=q.wrapT=T.RepeatWrapping;q.encoding=T.sRGBEncoding;q.anisotropy=8;}
 return new T.MeshStandardMaterial({map:t,roughnessMap:t,roughness:1,metalness:.15,vertexColors:true,emissiveMap:te,emissive:night?0xffffff:0x000000,emissiveIntensity:night?1.25:0});}

const SIGNS=['HOTEL','BAR 24H','CINEMA','LANCHES','KARAOKÊ','FARMÁCIA','SORVETES','BOATE','JOGOS','OFICINA','PIZZA','NEON'];
const SIGNC=['#ff2bd6','#19e6ff','#ffe03a','#3dff7a','#ff4040','#ff8a1f','#b06bff'];
function signTex(){const c=document.createElement('canvas');c.width=512;c.height=1024;const x=c.getContext('2d');
 SIGNS.forEach((s,i)=>{const y=i*(1024/12),h=1024/12,cl=SIGNC[i%SIGNC.length];x.fillStyle='rgba(10,8,16,.85)';x.fillRect(6,y+6,500,h-12);x.strokeStyle=cl;x.lineWidth=5;x.shadowColor=cl;x.shadowBlur=18;x.strokeRect(12,y+11,488,h-22);x.font='bold 54px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle=cl;x.fillText(s,256,y+h/2+3);x.fillStyle='#fff';x.shadowBlur=0;x.globalAlpha=.55;x.fillText(s,256,y+h/2+3);x.globalAlpha=1;});
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t;}

function skyMesh(top,hor,bot,sd,sc,r=3000,cc='#ffffff',ca=0){return new T.Mesh(new T.SphereGeometry(r,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{t:{value:new T.Color(top)},h:{value:new T.Color(hor)},b:{value:new T.Color(bot)},sd:{value:sd.clone().normalize()},sc:{value:new T.Color(sc)},cc:{value:new T.Color(cc)},ca:{value:ca},tm:{value:0}},
 vertexShader:'varying vec3 vp;void main(){vp=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 t,h,b,sd,sc,cc;uniform float ca,tm;varying vec3 vp;'+
 'float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}'+
 'float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}'+
 'float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*ns(p);p*=2.03;a*=.5;}return v;}'+
 'void main(){float y=vp.y;vec3 c=y>0.?mix(h,t,pow(clamp(y,0.,1.),.5)):mix(h,b,clamp(-y*5.,0.,1.));float s=max(dot(vp,sd),0.);'+
 'if(y>0.&&ca>0.){vec2 uv=vp.xz/(y+.15)*1.6+vec2(tm*.012,tm*.004);float cl=smoothstep(.48,.82,fb(uv))*smoothstep(0.,.22,y);vec3 k=cc*(.75+.6*pow(s,4.));c=mix(c,k,cl*ca);}'+
 'c+=sc*(pow(s,700.)*3.+pow(s,10.)*.35);gl_FragColor=vec4(c,1.);}'}));}

function envSky(top,hor,bot,sd,sunCol,night){const g=new T.SphereGeometry(500,48,24),p=g.attributes.position,c=new Float32Array(p.count*3),T1=new T.Color(top),H=new T.Color(hor),B=new T.Color(bot),S=new T.Color(sunCol),v=new T.Vector3(),d=sd.clone().normalize(),k=new T.Color();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();const y=v.y;if(y>0)k.copy(H).lerp(T1,Math.pow(Math.min(1,y),.5));else k.copy(H).lerp(B,Math.min(1,-y*5));const q=Math.pow(Math.max(0,v.dot(d)),10)*.5;c[i*3]=k.r+S.r*q;c[i*3+1]=k.g+S.g*q;c[i*3+2]=k.b+S.b*q;}
 g.setAttribute('color',new T.BufferAttribute(c,3));const grp=new T.Group();grp.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false})));
 if(!night){const sun=new T.Mesh(new T.SphereGeometry(30,12,8),new T.MeshBasicMaterial({color:new T.Color(sunCol).multiplyScalar(3),fog:false}));sun.position.copy(d).multiplyScalar(420);grp.add(sun);}return grp;}
let W=null;
function disposeWorld(){if(!W)return;W.scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{for(const k of['map','emissiveMap'])if(m[k]&&!Object.values(TX).includes(m[k]))m[k].dispose();m.dispose();});}});if(W.env)W.env.dispose();W=null;}

function district(key,i,j){
 if(key==='porto'){if(j<=1&&i>=4)return'port';if((i===1&&j===2)||(i===6&&j===5))return'park';if(i<=2&&j>=4)return'hist';if(i===7)return'orla';if(i>=3&&i<=5&&j>=3&&j<=6)return'down';return'mid';}
 if((i===4&&j===7)||(i===1&&j===1))return'park';if(j<=1)return'ind';if(i>=3&&i<=6&&j>=3&&j<=6)return'fin';if(i<=2)return'luz';return'mid';}

function buildWorld(key,mode){
 const M=MAPS[key],night=M.night,N=M.N,Mz=M.M;seed=key==='porto'?11:29;
 const sc=new T.Scene(),w={key,M,night,N,Mz,scene:sc,solid:[],obstacles:[],anim:[],lampHeads:null};
 for(let i=0;i<N;i++){w.solid[i]=[];for(let j=0;j<Mz;j++)w.solid[i][j]=true;}
 const cx0=N*S/2,cz0=Mz*S/2;
 // céu, luz, névoa
 const sd=night?new T.Vector3(.3,.5,-.6):new T.Vector3(-.62,.16,-.76);
 const sky=night?skyMesh('#06050d','#4a2058','#130a1a',sd,'#9aa8ff',3000,'#3a2648',.9):skyMesh('#3d6aa0','#ffa65a','#d4875a',sd,'#ffd08a',3000,'#ffd2ac',.72);
 sky.frustumCulled=false;sc.add(sky);w.sky=sky;
 if(!night){const gl=new T.Sprite(new T.SpriteMaterial({map:TX.glow,color:0xffc070,transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false}));gl.scale.set(560,560,1);sc.add(gl);w.glare=gl;}
 sc.fog=night?new T.Fog('#2a1838',60,620):new T.Fog('#eaa06a',220,1500);
 const hemi=night?new T.HemisphereLight(0x6e5ab8,0x170c22,.85):new T.HemisphereLight(0xffe0bc,0x6a4b3a,.95);sc.add(hemi);w.hemi=hemi;
 const sun=new T.DirectionalLight(night?0x8fa6ff:0xffb06a,night?.5:2.7);sun.castShadow=Q()>0;const smz=Q()===2?2048:1024;sun.shadow.mapSize.set(smz,smz);const sh=sun.shadow.camera;sh.left=sh.bottom=-90;sh.right=sh.top=90;sh.near=10;sh.far=420;sun.shadow.bias=-.0006;sun.shadow.normalBias=.4;sc.add(sun);sc.add(sun.target);w.sun=sun;w.sunDir=sd.clone().normalize();
 // mapa de ambiente (reflexos)
 const es=new T.Scene();es.add(envSky(night?'#0a0816':'#4c78b0',night?'#6a2a7a':'#ffb070',night?'#1a0e24':'#5a4030',sd,night?'#8090ff':'#fff0c0',night));
 if(night)for(let k=0;k<14;k++){const m=new T.Mesh(new T.BoxGeometry(rnd(20,60),rnd(4,12),2),new T.MeshBasicMaterial({color:pick(SIGNC)}));const a=k/14*Math.PI*2;m.position.set(Math.cos(a)*200,rnd(10,60),Math.sin(a)*200);m.lookAt(0,m.position.y,0);es.add(m);}
 w.env=pmrem.fromScene(es,.02,.1,1200).texture;sc.environment=w.env;
 R3.toneMappingExposure=night?1.2:1.0;
 // chão
 const landW0=key==='porto'?N*S+16+420:N*S+1200,landD0=Mz*S+900,ar=TX.real?[landW0/4.5,landD0/4.5]:[220,220];const asph=cloneRep(TX.asphalt,ar[0],ar[1]),asphN=cloneRep(TX.asphN,ar[0],ar[1]),asphR=cloneRep(TX.asphR,ar[0],ar[1]);
 let pud=null;if(night){pud=TX.puddle.clone();pud.needsUpdate=true;pud.repeat.set(70,70);}
 const gm=TX.real?new T.MeshStandardMaterial({color:night?'#5a5a66':'#d2d0cc',map:asph,normalMap:asphN,normalScale:new T.Vector2(.9,.9),roughness:night?.85:1,roughnessMap:night?pud:asphR,metalness:night?.35:0}):new T.MeshStandardMaterial({color:night?'#2a2a32':'#5d5b5a',map:asph,roughness:night?1:.92,roughnessMap:pud,metalness:night?.4:0,bumpMap:asph,bumpScale:.03});
 const landW=key==='porto'?N*S+16+420:N*S+1200, ground=new T.Mesh(new T.PlaneGeometry(landW,Mz*S+900),gm);ground.rotation.x=-Math.PI/2;
 ground.position.set(key==='porto'?N*S+16-landW/2:cx0,0,key==='porto'?(-25+(Mz*S+900)/2):cz0);if(key==='porto')ground.position.z=-25+(Mz*S+900)/2;ground.receiveShadow=true;sc.add(ground);
 const bm=winTex(night,false),tm=winTex(night,true);
 const wkh=new GB(),brk=new GB(),bld=new GB(),tow=new GB(),pl=new GB(),glow=new GB(),sg=new GB(),wk=new GB(),shop=new GB(),neo=new GB(),colg=new GB(),grs=new GB();
 const lampPos=[],treePos=[],palmPos=[],contPos=[];
 const curbC=col(night?'#6e6a76':'#f2efe8'),grass=col(night?'#1f3a22':'#5f8f3e');
 const PAL={hist:['#f2c14e','#e9765b','#5fb3a6','#f5e6c8','#7fb4e0','#d96f9a','#f0a35e'],orla:['#f4efe6','#e8dcc8','#dfe9ee','#f3d9c4','#ffffff'],mid:['#cdbfae','#b9b0a5','#d9c7a7','#a89f97','#c9a98a','#e0d2bd'],down:['#9fc2d6','#b8c9d1','#8fb0b8','#c6d3da','#a7b8c8'],
  fin:['#7d90b8','#68749a','#8a7fb0','#5f7f96','#9aa6c8'],luz:['#8a7488','#76687a','#8e7e8e','#6a6176'],ind:['#77736e','#6a6d70','#837566'],nmid:['#7a7584','#6e7a86','#857a74']};
 const signs=[];
 // quarteirões
 for(let i=0;i<N;i++)for(let j=0;j<Mz;j++){
  const cx=(i+.5)*S,cz=(j+.5)*S,ty=district(key,i,j),h=HB-3;
  const WK=(ty==='hist'&&TX.cobble)?wkh:wk;WK.box(cx,0,cz,HB*2,.22,HB*2,curbC,.5,.5,false);WK.flat(cx-HB,cz-HB,cx+HB,cz+HB,.22,curbC,[0,0,HB,0,HB,HB,0,HB]);
  for(const sx of[-1,1])for(const sz of[-1,1])lampPos.push([cx+sx*(HB-1.2),cz+sz*(HB-1.2),sx,sz]);
  if(ty==='park'){grs.box(cx,.22,cz,h*2,.15,h*2,col('#ffffff'),.25,.25,false);grs.flat(cx-h,cz-h,cx+h,cz+h,.37,col('#ffffff'),[0,0,h/2,0,h/2,h/2,0,h/2]);for(let k=0;k<14;k++)treePos.push([cx+rnd(-h+3,h-3),cz+rnd(-h+3,h-3),rnd(.8,1.3)]);
   pl.box(cx,.3,cz,6,1,6,col('#bdb5a6'),1,1);continue;}
  if(ty==='port'){pl.box(cx,.22,cz,h*2,.1,h*2,col('#7c7a76'),1,1);
   for(const s of[-1,1]){pl.box(cx+s*h,.3,cz,.3,2.4,h*2,col('#3c4044'),1,1);pl.box(cx,.3,cz+s*h,h*2,2.4,.3,col('#3c4044'),1,1);}
   for(let r=-2;r<=2;r++)for(let k=-1;k<=1;k++){if(srnd()<.15)continue;const n=1+Math.floor(srnd()*3);for(let l=0;l<n;l++)contPos.push([cx+k*14,.32+l*2.62,cz+r*5.6,spick(['#b8322a','#1f5aa8','#e2781e','#2e7d4f','#8a8f96','#c9a227','#6b2f8a'])]);}
   continue;}
  const pal=night?(PAL[ty]||PAL.nmid):(PAL[ty]||PAL.mid);
  if(ty==='hist'){ // casarões coloridos na borda do quarteirão
   for(const side of[0,1,2,3]){let t=-h;while(t<h-4){const wdt=Math.min(rnd(6,10),h-t),ht=rnd(6,11),dep=10,cl=col(spick(pal));
     const along=t+wdt/2;let bx,bz,sx,sz;if(side===0){bx=cx+along;bz=cz-h+dep/2;sx=wdt-.3;sz=dep;}else if(side===1){bx=cx+along;bz=cz+h-dep/2;sx=wdt-.3;sz=dep;}else if(side===2){bx=cx-h+dep/2;bz=cz+along;sx=dep;sz=wdt-.3;}else{bx=cx+h-dep/2;bz=cz+along;sx=dep;sz=wdt-.3;}
     colg.box(bx,.22,bz,sx,ht,sz,cl);pl.box(bx,.22+ht,bz,sx+.4,.5,sz+.4,col(night?'#3a2a2a':'#a8553a'),1,1);t+=wdt;}}
   continue;}
  let lots;const r=srnd();
  if(ty==='ind'){lots=[[0,-h/2,h,h/2],[0,h/2,h,h/2]];}
  else lots=r<.3?[[0,0,h,h]]:r<.6?[[-h/2,0,h/2,h],[h/2,0,h/2,h]]:[[-h/2,-h/2,h/2,h/2],[h/2,-h/2,h/2,h/2],[-h/2,h/2,h/2,h/2],[h/2,h/2,h/2,h/2]];
  for(const [ox,oz,hx,hz] of lots){
   const g=1.6,bx=cx+ox,bz=cz+oz,sx=hx*2-g*2,sz=hz*2-g*2,cl=col(spick(pal));
   let ht;if(ty==='down')ht=rnd(34,88);else if(ty==='fin')ht=rnd(55,150);else if(ty==='orla')ht=rnd(22,52);else if(ty==='luz')ht=rnd(10,26);else if(ty==='ind')ht=rnd(8,13);else ht=rnd(12,30);
   const isT=ty==='down'||ty==='fin';const B=isT?tow:bld;
   if(ty==='ind'){(TX.brick?brk:pl).box(bx,.22,bz,sx,ht,sz,TX.brick?col(night?'#8a8a90':'#ffffff'):cl,.5,.5);pl.box(bx,.22+ht,bz,sx,.6,sz,col(night?'#2f3236':'#8b8f93'),1,1);if(srnd()<.6){const chx=bx+rnd(-sx/3,sx/3),chz=bz+rnd(-sz/3,sz/3);pl.box(chx,.22,chz,2.2,ht+rnd(14,26),2.2,col(night?'#4a3a36':'#9a6a5a'),1,1);}continue;}
   B.box(bx,.22,bz,sx,ht,sz,cl);
   if(srnd()<.85)shop.box(bx,.22,bz,sx+.3,4.4,sz+.3,col('#ffffff'),1/8,1/4.4,false);
   if(ht<45){const pc=col(night?'#2c2b31':'#8f887e');pl.box(bx,.22+ht,bz-sz/2+.2,sx,1,.4,pc,1,1);pl.box(bx,.22+ht,bz+sz/2-.2,sx,1,.4,pc,1,1);pl.box(bx-sx/2+.2,.22+ht,bz,.4,1,sz,pc,1,1);pl.box(bx+sx/2-.2,.22+ht,bz,.4,1,sz,pc,1,1);}
   if(night&&(ty==='luz'||ty==='fin')&&srnd()<.5){const nc=col(spick(SIGNC));for(const [ex,ez] of[[-1,-1],[1,-1],[-1,1],[1,1]])neo.box(bx+ex*(sx/2+.1),4.8,bz+ez*(sz/2+.1),.18,ht-4.6,.18,nc,1,1,false);neo.box(bx,.22+ht,bz-sz/2-.1,sx,.18,.18,nc,1,1);neo.box(bx,.22+ht,bz+sz/2+.1,sx,.18,.18,nc,1,1);}
   if(ht>40&&srnd()<.7){const k=rnd(.55,.8);B.box(bx,.22+ht,bz,sx*k,ht*rnd(.2,.45),sz*k,cl);}
   pl.box(bx+rnd(-sx/4,sx/4),.22+ht,bz+rnd(-sz/4,sz/4),rnd(2,5),rnd(1.2,2.5),rnd(2,4),col(night?'#3a3a40':'#9a958d'),1,1);
   // letreiros de neon
   const want=night?(ty==='luz'?.9:.45):(ty==='mid'||ty==='orla'?.12:0);
   for(const dir of[0,1,2,3]){if(srnd()>want)continue;const touches=(dir===0&&ox+hx>=h-.1)||(dir===1&&ox-hx<=-h+.1)||(dir===2&&oz+hz>=h-.1)||(dir===3&&oz-hz<=-h+.1);if(!touches)continue;
    const idx=Math.floor(srnd()*SIGNS.length),sw=rnd(6,9),shh=sw/5.3,sy=rnd(4,Math.min(ht-3,18));if(sy<3)continue;
    const fx=dir===0?bx+sx/2+.15:dir===1?bx-sx/2-.15:bx+rnd(-sx/4,sx/4),fz=dir===2?bz+sz/2+.15:dir===3?bz-sz/2-.15:bz+rnd(-sz/4,sz/4);
    const v0=1-(idx+1)/12,v1=1-idx/12;sg.vq(fx,fz,sy,sw,shh,dir,[0,v0,1,v0,1,v1,0,v1],col('#ffffff'));}
  }
 }
 // limites visíveis (mureta) e preenchimento externo
 const jer=col(night?'#5a5a60':'#c9c4b8');
 const XW=N*S,ZW=Mz*S;
 pl.box(-RW/2-.4,0,ZW/2,.8,.9,ZW+RW,jer,1,1);pl.box(XW/2,0,ZW+RW/2+.4,XW+RW,.9,.8,jer,1,1);pl.box(XW/2,0,-RW/2-.4,XW+RW,.9,.8,jer,1,1);
 if(key==='serra')pl.box(XW+RW/2+.4,0,ZW/2,.8,.9,ZW+RW,jer,1,1);
 const ring=(x0,z0,x1,z1)=>{for(let x=x0;x<x1;x+=rnd(16,26))for(let z=z0;z<z1;z+=rnd(16,26)){const ht=night?rnd(14,70):rnd(10,40);(night&&srnd()<.4?tow:bld).box(x,0,z,rnd(10,16),ht,rnd(10,16),col(spick(night?PAL.nmid:PAL.mid)));}};
 ring(-110,-30,-22,ZW+110);ring(-22,ZW+22,XW+(key==='porto'?6:110),ZW+110);
 if(key==='serra'){ring(XW+22,-110,XW+110,ZW+22);ring(-22,-110,XW+22,-22);}
 // marcações da pista
 const white=col(night?'#c8c8c8':'#eeeeea'),yel=col('#e8b81c');
 for(let i=0;i<=N;i++)for(let j=0;j<Mz;j++){const x=i*S,z0=j*S+RW/2,z1=(j+1)*S-RW/2;
  glow.flat(x-.32,z0,x-.18,z1,.03,yel);glow.flat(x+.18,z0,x+.32,z1,.03,yel);
  for(let z=z0+2;z<z1-3;z+=7){glow.flat(x-4.6,z,x-4.4,z+3.2,.03,white);glow.flat(x+4.4,z,x+4.6,z+3.2,.03,white);}}
 for(let j=0;j<=Mz;j++)for(let i=0;i<N;i++){const z=j*S,x0=i*S+RW/2,x1=(i+1)*S-RW/2;
  glow.flat(x0,z-.32,x1,z-.18,.03,yel);glow.flat(x0,z+.18,x1,z+.32,.03,yel);
  for(let x=x0+2;x<x1-3;x+=7){glow.flat(x,z-4.6,x+3.2,z-4.4,.03,white);glow.flat(x,z+4.4,x+3.2,z+4.6,.03,white);}}
 for(let i=0;i<=N;i++)for(let j=0;j<=Mz;j++){const x=i*S,z=j*S,o=RW/2+.6;
  for(let k=-RW/2+1;k<RW/2-1;k+=1.4){glow.flat(x+k,z+o,x+k+.7,z+o+3,.03,white);glow.flat(x+k,z-o-3,x+k+.7,z-o,.03,white);glow.flat(x+o,z+k,x+o+3,z+k+.7,.03,white);glow.flat(x-o-3,z+k,x-o,z+k+.7,.03,white);}}
 // extras de cada cidade
 if(key==='porto'){
  const wn=TX.waterN.clone();wn.needsUpdate=true;wn.repeat.set(170,170);
  const water=new T.Mesh(new T.PlaneGeometry(8000,8000),new T.MeshStandardMaterial({color:'#1c6a8c',roughness:.12,metalness:.3,normalMap:wn,normalScale:new T.Vector2(.6,.6)}));water.rotation.x=-Math.PI/2;water.position.y=-.5;sc.add(water);w.water=water;
  const foamM=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.5,depthWrite:false});const foam=new T.Mesh(new T.PlaneGeometry(5,ZW+900),foamM);foam.rotation.x=-Math.PI/2;foam.position.set(XW+16+90+1.5,-.42,-25+(ZW+900)/2);sc.add(foam);
  const boats=[];for(let k=0;k<8;k++){const g=new T.Group(),hc=pick(['#f4f4f4','#c0392b','#1f6fb2','#e0a020']);const hull=new T.Mesh(new T.BoxGeometry(2.6,1.1,7),new T.MeshStandardMaterial({color:hc,roughness:.5}));hull.position.y=.3;const cb=new T.Mesh(new T.BoxGeometry(1.8,1.2,2.4),new T.MeshStandardMaterial({color:'#f2f2f2'}));cb.position.set(0,1.3,-.6);const mast=new T.Mesh(new T.CylinderGeometry(.06,.06,6),new T.MeshStandardMaterial({color:'#dddddd'}));mast.position.set(0,3.5,.8);g.add(hull,cb,mast);g.position.set(XW+130+Math.random()*420,-.5,Math.random()*ZW);g.rotation.y=Math.random()*6;sc.add(g);boats.push(g);}
  w.anim.push((t,dt)=>{wn.offset.x=t*.004;wn.offset.y=t*.0025;foamM.opacity=.3+.22*Math.sin(t*1.3);boats.forEach((b,i)=>{b.position.y=-.55+Math.sin(t*1.1+i)*.15;b.rotation.z=Math.sin(t*.9+i*2)*.05;});if(Math.random()<dt*.07)gull();});
  const um=[];for(let z=10;z<ZW;z+=rnd(14,28)){const x=XW+30+rnd(0,40),cc=col(pick(['#e74c3c','#f1c40f','#3498db','#2ecc71','#ff7f50']));um.push({g:new T.ConeGeometry(1.8,.8,10),m:M4(x,2.4,z),c:cc},{g:new T.CylinderGeometry(.05,.05,2.4,5),m:M4(x,1.2,z),c:col('#eeeeee')});}
  const umM=new T.Mesh(merge(um),new T.MeshStandardMaterial({vertexColors:true,roughness:.8}));umM.castShadow=true;sc.add(umM);
  for(let z=60;z<ZW;z+=160){pl.box(XW+26,0,z,5,2.6,4,col('#d9b98a'),1,1);pl.box(XW+26,2.6,z,6.5,.4,5.5,col('#c0392b'),1,1);}
  const sand=new T.Mesh(new T.PlaneGeometry(90,ZW+900),new T.MeshStandardMaterial({color:'#e9d4a4',roughness:1}));sand.rotation.x=-Math.PI/2;sand.position.set(XW+16+45,-.05,-25+(ZW+900)/2);sand.receiveShadow=true;sc.add(sand);
  const cal=TX.calcadao.clone();cal.needsUpdate=true;cal.repeat.set(1,(ZW+60)/7);
  const prom=new T.Mesh(new T.BoxGeometry(7,.25,ZW+60),new T.MeshStandardMaterial({map:cal,roughness:.8}));prom.position.set(XW+12.5,.12,ZW/2);prom.receiveShadow=true;sc.add(prom);
  pl.box(XW+16.2,0,ZW/2,.3,1.1,ZW+60,col('#e6e1d6'),1,1);
  for(let z=-10;z<ZW+20;z+=16)palmPos.push([XW+13,z]);
  for(let j=0;j<Mz;j++)for(let k=0;k<3;k++)palmPos.push([XW-RW/2-2.2,j*S+RW/2+8+k*24]);
  pl.box(XW/2,-2,-32,XW+300,2.3,14,col('#8a857c'),1,1);
  for(let k=0;k<3;k++){const x=4.6*S+k*S*1.2,z=-30,cc=col(k%2?'#d7432a':'#e57a1e');
   for(const a of[-1,1])for(const b of[-1,1])pl.box(x+a*7,.3,z+b*5,1.2,32,1.2,cc,1,1);
   pl.box(x,32,z,16,2.4,12,cc,1,1);pl.box(x,34.4,z-14,3,3,52,cc,1,1);pl.box(x,36,z+10,6,4,8,col('#f0f0f0'),1,1);}
  pl.box(6.3*S,-6,-78,140,14,22,col('#8a1f1f'),1,1);pl.box(6.3*S-50,8,-78,18,12,18,col('#f2f2f2'),1,1);
  for(let k=0;k<5;k++)contPos.push([6.3*S-30+k*14,8,-78,spick(['#1f5aa8','#e2781e','#2e7d4f','#b8322a'])]);
  // farol
  const lx=XW+64,lz=ZW-40;for(let k=0;k<8;k++){const m=new T.Mesh(new T.CylinderGeometry(2.6-k*.15,2.75-k*.15,4,16),new T.MeshStandardMaterial({color:k%2?'#f4f4f4':'#c8202a',roughness:.6}));m.position.set(lx,2+k*4,lz);m.castShadow=true;sc.add(m);}
  const lamp=new T.Mesh(new T.CylinderGeometry(1.6,1.6,2.5,12),new T.MeshBasicMaterial({color:0xfff2b0,toneMapped:false}));lamp.position.set(lx,34,lz);sc.add(lamp);
  // ponte estaiada
  const bx0=XW+150,bz=-280;pl.box(bx0+500,18,bz,1000,2.5,24,col('#cfc8bc'),1,1);for(let k=0;k<9;k++)pl.box(bx0+k*120,-1,bz,7,19,7,col('#b9b2a6'),1,1);
  pl.box(bx0+500,0,bz-9,6,130,4,col('#e8e2d6'),1,1);pl.box(bx0+500,0,bz+9,6,130,4,col('#e8e2d6'),1,1);
  const cab=[];for(let k=-8;k<=8;k++){if(!k)continue;for(const s of[-9,9]){cab.push(bx0+500,126-Math.abs(k)*2,bz+s,bx0+500+k*44,20.5,bz+s);}}
  const cg=new T.BufferGeometry();cg.setAttribute('position',new T.Float32BufferAttribute(cab,3));sc.add(new T.LineSegments(cg,new T.LineBasicMaterial({color:0xf4efe4})));
  for(const [x,z,s] of[[-700,300,320],[-650,-250,260],[-500,1100,380],[200,1300,340],[700,1250,300],[-900,700,300]]){const m=new T.Mesh(new T.ConeGeometry(s,s*.55,7),new T.MeshStandardMaterial({color:'#5d6b3c',roughness:1,flatShading:true}));m.position.set(x,s*.25,z);sc.add(m);}
 } else {
  for(const [x,z,s] of[[-800,200,420],[-700,-500,380],[-300,1300,460],[500,1400,420],[1300,900,440],[1400,100,400],[1200,-600,380],[300,-800,420],[-800,1000,400]]){const m=new T.Mesh(new T.ConeGeometry(s,s*.6,8),new T.MeshStandardMaterial({color:'#1d1626',roughness:1,flatShading:true}));m.position.set(x+cx0,s*.3-20,z);sc.add(m);
   const pts=[];for(let k=0;k<260;k++){const a=Math.random()*Math.PI*2,rr=Math.sqrt(Math.random())*s*.95,hh=(1-rr/s)*s*.6;pts.push(x+cx0+Math.cos(a)*rr,hh-20+1,z+Math.sin(a)*rr);}
   const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(pts,3));sc.add(new T.Points(pg,new T.PointsMaterial({color:0xffc070,size:2.2,sizeAttenuation:true,toneMapped:false})));}
  const ant=new T.Mesh(new T.BoxGeometry(2,140,2),new T.MeshStandardMaterial({color:'#333'}));ant.position.set(cx0+500,280+70,1400);sc.add(ant);
  const blink=new T.Mesh(new T.SphereGeometry(3,8,8),new T.MeshBasicMaterial({color:0xff2020,toneMapped:false}));blink.position.set(cx0+500,422,1400);sc.add(blink);w.anim.push(t=>{blink.visible=(t%1.4)<.7;});
  // telão
  const tv=canvasTex(512,256,()=>{});const tvm=new T.MeshBasicMaterial({map:tv,toneMapped:false});const tvMesh=new T.Mesh(new T.PlaneGeometry(36,18),tvm);tvMesh.position.set(4.5*S,34,3*S+RW/2+4.4);tvMesh.rotation.y=Math.PI;sc.add(tvMesh);
  const tvc=tv.image.getContext('2d');let tvT=0;w.anim.push((t,dt)=>{tvT+=dt;if(tvT<.25)return;tvT=0;const hue=(t*40)%360;tvc.fillStyle=`hsl(${hue},80%,12%)`;tvc.fillRect(0,0,512,256);tvc.fillStyle=`hsl(${(hue+180)%360},100%,60%)`;tvc.font='bold 86px sans-serif';tvc.textAlign='center';tvc.textBaseline='middle';const p=G&&G.pursuit&&G.heat>0;tvc.fillText(p?'PROCURADO':'SERRA NEON',256,110);tvc.font='bold 34px sans-serif';tvc.fillStyle='#fff';tvc.fillText(p?'NÍVEL '+G.heat+' · '+fmt(G.bounty):'NOITE · CHUVA · VELOCIDADE',256,190);tv.needsUpdate=true;});
  // chuva
  const n=[900,1600,2200][Q()],rp=new Float32Array(n*6);for(let k=0;k<n;k++){const x=rnd(-60,60),y=rnd(0,40),z=rnd(-60,60);rp.set([x,y,z,x+.05,y-.9,z],k*6);}
  const rg=new T.BufferGeometry();rg.setAttribute('position',new T.BufferAttribute(rp,3));const rain=new T.LineSegments(rg,new T.LineBasicMaterial({color:0x9ab0d8,transparent:true,opacity:.35}));rain.frustumCulled=false;sc.add(rain);
  w.anim.push((t,dt)=>{rain.position.set(cam.position.x,cam.position.y-20,cam.position.z);const a=rg.attributes.position.array;for(let k=0;k<n;k++){const o=k*6;a[o+1]-=dt*38;a[o+4]-=dt*38;if(a[o+1]<0){a[o+1]+=40;a[o+4]+=40;}}rg.attributes.position.needsUpdate=true;});
 }
 if(night){let lt=rnd(6,14),fl=0;w.flash=0;w.anim.push((t,dt)=>{lt-=dt;if(lt<0){lt=rnd(9,22);fl=.4;thunder(rnd(.3,1.6));}if(fl>0){fl-=dt;const k=(fl>.28||(fl>.08&&fl<.16))?1:0;hemi.intensity=.85+k*2.4;w.flash=k;}else{hemi.intensity=.85;w.flash=0;}});
  const steam=[];for(let k=0;k<10;k++){const i=Math.floor(Math.random()*(N+1)),j=Math.floor(Math.random()*(Mz+1)),x=i*S+rnd(-5,5),z=j*S+rnd(-5,5);for(let q=0;q<4;q++){const sp=new T.Sprite(new T.SpriteMaterial({map:TX.smoke,color:0xb8b0d0,transparent:true,opacity:0,depthWrite:false}));sp.position.set(x,0,z);sc.add(sp);steam.push({s:sp,ph:q/4});}}
  w.anim.push((t,dt)=>{for(const o of steam){o.ph=(o.ph+dt*.25)%1;o.s.position.y=.3+o.ph*6;const z2=2+o.ph*5;o.s.scale.set(z2,z2,1);o.s.material.opacity=Math.sin(o.ph*Math.PI)*.28;}});}
 // malhas mescladas
 for(const [g,m] of[[bld,bm],[tow,tm]]){const ms=g.mesh(m);if(ms){ms.castShadow=true;ms.receiveShadow=true;sc.add(ms);}}
 const plm=pl.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.85,metalness:.05}));if(plm){plm.castShadow=true;plm.receiveShadow=true;sc.add(plm);}
 const glm=glow.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.7,polygonOffset:true,polygonOffsetFactor:-2}));if(glm){glm.receiveShadow=true;sc.add(glm);}
 const sgm=sg.mesh(new T.MeshBasicMaterial({map:signTex(),vertexColors:true,toneMapped:false,transparent:true,side:T.DoubleSide}));if(sgm)sc.add(sgm);
 const tl2=TX.tiles.clone();tl2.needsUpdate=true;const wkm=wk.mesh(new T.MeshStandardMaterial({map:tl2,normalMap:TX.tilesN||null,vertexColors:true,roughness:night?.5:.88,metalness:night?.2:0}));if(wkm){wkm.receiveShadow=true;sc.add(wkm);}
 if(TX.cobble){const whm=wkh.mesh(new T.MeshStandardMaterial({map:TX.cobble,normalMap:TX.cobbleN,vertexColors:true,roughness:night?.45:.9,metalness:night?.2:0}));if(whm){whm.receiveShadow=true;sc.add(whm);}}
 if(TX.brick){const brm=brk.mesh(new T.MeshStandardMaterial({map:TX.brick,normalMap:TX.brickN,vertexColors:true,roughness:.9}));if(brm){brm.castShadow=brm.receiveShadow=true;sc.add(brm);}}
 const shm=shop.mesh(shopMat(night));if(shm){shm.receiveShadow=true;sc.add(shm);}
 const nem=neo.mesh(new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}));if(nem)sc.add(nem);
 const cgm=colg.mesh(colonialMat(night));if(cgm){cgm.castShadow=cgm.receiveShadow=true;sc.add(cgm);}
 const gt=TX.grass.clone();gt.needsUpdate=true;const grm=grs.mesh(new T.MeshStandardMaterial({map:gt,normalMap:TX.grassN||null,vertexColors:true,color:night?'#5a6a5a':'#ffffff',roughness:1}));if(grm){grm.receiveShadow=true;sc.add(grm);}
 // postes
 const nL=lampPos.length,pole=new T.InstancedMesh(merge([{g:new T.BoxGeometry(.22,8,.22),m:M4(0,4,0)},{g:new T.BoxGeometry(2.4,.16,.16),m:M4(1.1,8,0)}]),new T.MeshStandardMaterial({color:'#3a3c40',metalness:.6,roughness:.4}),nL);
 const head=new T.InstancedMesh(new T.BoxGeometry(.9,.18,.4),new T.MeshBasicMaterial({color:night?0xffc27a:0x77736a,toneMapped:false}),nL);
 const pools=night?new T.InstancedMesh(new T.PlaneGeometry(16,16).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:TX.glow,color:0xff9a3a,transparent:true,opacity:.42,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}),nL):null;
 const m4=new T.Matrix4(),q=new T.Quaternion(),v1=new T.Vector3(1,1,1),up=new T.Vector3(0,1,0);
 lampPos.forEach(([x,z,sx,sz],k)=>{const ang=sx>0?0:Math.PI;q.setFromAxisAngle(up,ang);m4.compose(new T.Vector3(x,0,z),q,v1);pole.setMatrixAt(k,m4);const hx=x+sx*2.2;m4.compose(new T.Vector3(hx,7.85,z),q,v1);head.setMatrixAt(k,m4);if(pools){m4.compose(new T.Vector3(hx+sx*2,.06,z),q,v1);pools.setMatrixAt(k,m4);}});
 pole.castShadow=true;sc.add(pole,head);if(pools)sc.add(pools);
 if(night){const gp=new Float32Array(nL*3);lampPos.forEach(([x,z,sx],k)=>{gp.set([x+sx*2.2,7.7,z],k*3);});const gg=new T.BufferGeometry();gg.setAttribute('position',new T.BufferAttribute(gp,3));sc.add(new T.Points(gg,new T.PointsMaterial({map:TX.glow,color:0xffb060,size:7,transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false})));}
 // semáforos
 const ints=[];for(let i=0;i<=N;i++)for(let j=0;j<=Mz;j++)ints.push([i*S+RW/2+1.4,j*S+RW/2+1.4]);
 const tlG=merge([{g:new T.BoxGeometry(.25,6.2,.25),m:M4(0,3.1,0)},{g:new T.BoxGeometry(6.4,.18,.18),m:M4(-3.1,6.1,0)},{g:new T.BoxGeometry(.55,1.6,.5),m:M4(-5.6,5.4,0)}]);
 const tli=new T.InstancedMesh(tlG,new T.MeshStandardMaterial({color:'#2a2c30',metalness:.5,roughness:.5}),ints.length);
 const rM=new T.MeshBasicMaterial({color:0xff2a1a,toneMapped:false}),gM=new T.MeshBasicMaterial({color:0x1aff6a,toneMapped:false}),lg=new T.SphereGeometry(.17,8,6);
 const lr=new T.InstancedMesh(lg,rM,ints.length*2),lgm=new T.InstancedMesh(lg,gM,ints.length*2);
 ints.forEach(([x,z],k)=>{m4.makeTranslation(x,0,z);tli.setMatrixAt(k,m4);for(const s of[-1,1]){m4.makeTranslation(x-5.6,5.85,z+s*.27);lr.setMatrixAt(k*2+(s>0?1:0),m4);m4.makeTranslation(x-5.6,4.95,z+s*.27);lgm.setMatrixAt(k*2+(s>0?1:0),m4);}});
 tli.castShadow=true;sc.add(tli,lr,lgm);
 let tph=0;w.anim.push((t,dt)=>{tph+=dt;const red=(tph%14)<7;rM.color.setHex(red?0xff2a1a:0x3a0a08);gM.color.setHex(red?0x0a2a12:0x1aff6a);});
 // árvores e palmeiras
 if(treePos.length){const fol=merge([{g:new T.IcosahedronGeometry(2.6,1),m:M4(0,4.6,0)},{g:new T.IcosahedronGeometry(1.9,1),m:M4(.9,5.9,.4)},{g:new T.IcosahedronGeometry(1.7,1),m:M4(-1,5.4,-.6)}]);
  const bk=TX.bark.clone();bk.needsUpdate=true;bk.repeat.set(1,2);const lv=TX.leaves.clone();lv.needsUpdate=true;lv.repeat.set(2,2);
  const tr=new T.InstancedMesh(new T.CylinderGeometry(.22,.36,3.6,8).translate(0,1.8,0),new T.MeshStandardMaterial({map:bk,roughness:1}),treePos.length),fo=new T.InstancedMesh(fol,new T.MeshStandardMaterial({map:lv,color:night?'#6a8a70':'#ffffff',roughness:.95}),treePos.length);
  treePos.forEach(([x,z,s],k)=>{q.setFromAxisAngle(up,rnd(0,6));m4.compose(new T.Vector3(x,.3,z),q,new T.Vector3(s,s,s));tr.setMatrixAt(k,m4);fo.setMatrixAt(k,m4);});fo.castShadow=tr.castShadow=true;sc.add(tr,fo);}
 if(palmPos.length){const crown=merge(Array.from({length:7},(_,k)=>({g:new T.BoxGeometry(3.4,.07,.8).translate(1.7,0,0),m:new T.Matrix4().makeRotationY(k*Math.PI*2/7).multiply(new T.Matrix4().makeRotationZ(-.42))})));
  const pb=TX.palm.clone();pb.needsUpdate=true;pb.repeat.set(1,6);const tr=new T.InstancedMesh(new T.CylinderGeometry(.2,.32,9,8).translate(0,4.5,0),new T.MeshStandardMaterial({map:pb,roughness:1}),palmPos.length),cr=new T.InstancedMesh(crown,new T.MeshStandardMaterial({map:TX.frond,roughness:.9,side:T.DoubleSide}),palmPos.length);
  palmPos.forEach(([x,z],k)=>{const s=rnd(.85,1.2);q.setFromAxisAngle(up,rnd(0,6));m4.compose(new T.Vector3(x,.2,z),q,new T.Vector3(s,s,s));tr.setMatrixAt(k,m4);m4.compose(new T.Vector3(x,.2+9*s,z),q,new T.Vector3(s,s,s));cr.setMatrixAt(k,m4);});tr.castShadow=cr.castShadow=true;sc.add(tr,cr);}
 if(contPos.length){const rb=TX.ribs.clone();rb.needsUpdate=true;rb.repeat.set(3,1);const cm=new T.InstancedMesh(new T.BoxGeometry(12,2.6,2.45).translate(0,1.3,0),new T.MeshStandardMaterial({map:rb,roughness:.7,metalness:.3}),contPos.length);
  contPos.forEach(([x,y,z,c],k)=>{m4.compose(new T.Vector3(x,y,z),q.identity(),v1);cm.setMatrixAt(k,m4);cm.setColorAt(k,new T.Color(c));});cm.castShadow=true;cm.receiveShadow=true;sc.add(cm);}
 // rota da corrida e barreiras
 if(mode==='race')buildRoute(w);
 return w;
}

function buildRoute(w){
 const rt=w.M.race.route,n=rt.length,pts=rt.map(([i,j])=>[i*S,j*S]);
 const cum=[0];for(let k=1;k<=n;k++){const a=pts[k-1],b=pts[k%n];cum.push(cum[k-1]+Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]));}
 w.route={pts,n,cum,len:cum[n],laps:w.M.race.laps};
 // células percorridas
 const cells=[];for(let k=0;k<n;k++){const a=rt[k],b=rt[(k+1)%n],di=Math.sign(b[0]-a[0]),dj=Math.sign(b[1]-a[1]);let i=a[0],j=a[1];while(i!==b[0]||j!==b[1]){cells.push({i,j,out:[di,dj]});i+=di;j+=dj;}}
 cells.forEach((c,k)=>{const p=cells[(k-1+cells.length)%cells.length];c.inn=p.out;});
 w.redges=new Set();w.redgeList=[];cells.forEach((c,k)=>{const n=cells[(k+1)%cells.length];w.redges.add(c.i+','+c.j+'>'+n.i+','+n.j);w.redges.add(n.i+','+n.j+'>'+c.i+','+c.j);w.redgeList.push([[c.i,c.j],[n.i,n.j]]);});
 const bars=[];
 for(const c of cells)for(const D of[[1,0],[-1,0],[0,1],[0,-1]]){if(D[0]===c.out[0]&&D[1]===c.out[1])continue;if(D[0]===-c.inn[0]&&D[1]===-c.inn[1])continue;const ni=c.i+D[0],nj=c.j+D[1];if(ni<0||nj<0||ni>w.N||nj>w.Mz)continue;
  const x=c.i*S+D[0]*(RW/2+1.2),z=c.j*S+D[1]*(RW/2+1.2);bars.push([x,z,D[0]!==0]);w.obstacles.push({x,z,hx:D[0]?.5:RW/2,hz:D[0]?RW/2:.5});}
 const bm=new T.InstancedMesh(new T.BoxGeometry(RW,1.1,.45).translate(0,.75,0),new T.MeshStandardMaterial({map:TX.chevron,roughness:.6,emissive:0x330000}),bars.length);
 const m4=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0);
 bars.forEach(([x,z,alongX],k)=>{q.setFromAxisAngle(up,alongX?Math.PI/2:0);m4.compose(new T.Vector3(x,0,z),q,new T.Vector3(1,1,1));bm.setMatrixAt(k,m4);});bm.castShadow=true;w.scene.add(bm);
 // pórtico de largada
 const a=pts[0],b=pts[1],dx=Math.sign(b[0]-a[0]),dz=Math.sign(b[1]-a[1]),gx=a[0]+dx*(RW/2+3),gz=a[1]+dz*(RW/2+3);
 const g=new T.Group();g.position.set(gx,0,gz);g.rotation.y=Math.atan2(dx,dz);
 const pm=new T.MeshStandardMaterial({color:'#222',metalness:.6});for(const s of[-1,1]){const p=new T.Mesh(new T.BoxGeometry(.6,8,.6),pm);p.position.set(s*(RW/2+.6),4,0);g.add(p);}
 const ban=new T.Mesh(new T.BoxGeometry(RW+1.8,1.6,.3),new T.MeshBasicMaterial({map:TX.checker}));ban.position.y=7.8;g.add(ban);w.scene.add(g);
 // marcadores do próximo ponto
 const bm2=new T.MeshBasicMaterial({color:0xff9a2a,transparent:true,opacity:.45,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
 w.beacons=[0,1].map(()=>{const m=new T.Mesh(new T.CylinderGeometry(.7,.7,40,10,1,true),bm2);m.position.y=20;w.scene.add(m);return m;});w.beaconMat=bm2;
}

/* ================= GARAGEM ================= */
const GAR={};
(function(){const sc=new T.Scene();sc.background=new T.Color('#0c0b0e');sc.fog=new T.Fog('#0c0b0e',16,38);
 const fl=new T.Mesh(new T.CircleGeometry(40,48),new T.MeshStandardMaterial({color:'#1a191d',roughness:.3,metalness:.6}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;sc.add(fl);
 const tt=new T.Mesh(new T.CylinderGeometry(3.5,3.6,.12,64),new T.MeshStandardMaterial({color:'#2a2a30',metalness:.8,roughness:.25}));tt.position.y=.06;tt.receiveShadow=true;sc.add(tt);
 const ring=new T.Mesh(new T.TorusGeometry(3.6,.035,6,96),new T.MeshBasicMaterial({color:0xff8a1f,toneMapped:false}));ring.rotation.x=Math.PI/2;ring.position.y=.12;sc.add(ring);
 for(let k=0;k<7;k++){const a=Math.PI+(k-3)*.32,m=new T.Mesh(new T.BoxGeometry(.12,5,.12),new T.MeshBasicMaterial({color:k%2?0x19e6d8:0xff8a1f,toneMapped:false}));m.position.set(Math.sin(a)*13,3.2,Math.cos(a)*13);sc.add(m);}
 const wall=new T.Mesh(new T.CylinderGeometry(14,14,12,48,1,true,Math.PI*.55,Math.PI*.9),new T.MeshStandardMaterial({color:'#18171b',side:T.BackSide,roughness:.9}));wall.position.y=5;wall.rotation.y=Math.PI;sc.add(wall);
 sc.add(new T.HemisphereLight(0xffe6cc,0x101014,.35));
 const key=new T.SpotLight(0xfff0dd,4,40,.6,.5,1);key.position.set(4,12,6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);sc.add(key);
 const r1=new T.DirectionalLight(0xff8a3a,1.2);r1.position.set(-8,4,-6);sc.add(r1);const r2=new T.DirectionalLight(0x3ae6ff,1.0);r2.position.set(8,3,-6);sc.add(r2);
 const es=new T.Scene();es.background=new T.Color('#0b0b0e');
 const pan=(c,x,y,z,sx,sy)=>{const m=new T.Mesh(new T.PlaneGeometry(sx,sy),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m);};
 pan('#ffffff',0,14,0,14,6);pan('#ff8a1f',-12,3,-4,3,16);pan('#19e6d8',12,3,-4,3,16);pan('#ffe2b0',0,4,14,16,3);pan('#555',0,2,-14,20,4);
 GAR.env=pmrem.fromScene(es,.03,.1,200).texture;sc.environment=GAR.env;GAR.scene=sc;GAR.ang=.6;GAR.drag=null;GAR.car=null;
})();
function garageCar(){if(GAR.car){GAR.scene.remove(GAR.car.root);GAR.car.root.traverse(o=>{if(o.geometry&&!o.geometry.userData.hd)o.geometry.dispose();if(o.material&&o.material.map&&!Object.values(TX).includes(o.material.map))o.material.map.dispose();});}
 const d=CARS[save.car],c=cfgOf(save.car);GAR.car=buildCar(d,carOpts(save.car,c));GAR.car.root.position.y=.12;GAR.scene.add(GAR.car.root);}

/* ================= ÁUDIO ================= */
const AU={ctx:null,musicOn:true,heat:0};
const mf=m=>440*Math.pow(2,(m-69)/12);
function dcurve(k){const n=1024,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i*2/n-1;c[i]=(1+k)*x/(1+k*Math.abs(x));}return c;}
function initAudio(){if(AU.ctx){AU.ctx.resume();return;}
 try{const C=new(window.AudioContext||window.webkitAudioContext)();AU.ctx=C;}catch(e){return;}
 const C=AU.ctx,comp=C.createDynamicsCompressor();comp.connect(C.destination);
 AU.master=C.createGain();AU.master.gain.value=.85;AU.slowF=C.createBiquadFilter();AU.slowF.type='lowpass';AU.slowF.frequency.value=20000;AU.master.connect(AU.slowF).connect(comp);
 AU.music=C.createGain();AU.music.gain.value=.3;AU.music.connect(AU.master);
 AU.rev=C.createConvolver();AU.rev.buffer=reverbIR(C,2.4,3);AU.revIn=C.createGain();AU.revIn.gain.value=.5;AU.revIn.connect(AU.rev).connect(AU.music);
 AU.sfx=C.createGain();AU.sfx.gain.value=.9;AU.sfx.connect(AU.master);
 AU.layer=C.createGain();AU.layer.gain.value=0;AU.layer.connect(AU.music);
 const nb=C.createBuffer(1,C.sampleRate*2,C.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AU.noise=nb;
 const gs=C.createWaveShaper();gs.curve=dcurve(60);const gl=C.createBiquadFilter();gl.type='lowpass';gl.frequency.value=3400;const gg=C.createGain();gg.gain.value=.32;gs.connect(gl).connect(gg).connect(AU.music);AU.gtr=gs;
 for(const [k,pn] of[['gtrL',-.55],['gtrR',.55]]){const sh=C.createWaveShaper();sh.curve=dcurve(70);const lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3600;const pk=C.createBiquadFilter();pk.type='peaking';pk.frequency.value=800;pk.Q.value=1;pk.gain.value=-4;const g2=C.createGain();g2.gain.value=.26;const pp=C.createStereoPanner();pp.pan.value=pn;sh.connect(lp).connect(pk).connect(g2).connect(pp).connect(AU.music);AU[k]=sh;}
 // motor
 const E={};E.o1=C.createOscillator();E.o2=C.createOscillator();E.o3=C.createOscillator();E.o1.type='sawtooth';E.o2.type='square';E.o3.type='sine';
 E.lp=C.createBiquadFilter();E.lp.type='lowpass';E.lp.Q.value=3;const g1=C.createGain(),g2=C.createGain(),g3=C.createGain();g1.gain.value=.5;g2.gain.value=.3;g3.gain.value=.6;
 E.sh=C.createWaveShaper();E.sh.curve=dcurve(4);E.g=C.createGain();E.g.gain.value=0;
 E.o1.connect(g1).connect(E.lp);E.o2.connect(g2).connect(E.lp);E.o3.connect(g3).connect(E.lp);E.lp.connect(E.sh).connect(E.g).connect(AU.sfx);
 for(const o of[E.o1,E.o2,E.o3]){o.frequency.value=60;o.start();}
 E.o4=C.createOscillator();E.o4.type='sawtooth';const g4=C.createGain();g4.gain.value=.16;E.o4.connect(g4).connect(E.lp);E.o4.frequency.value=120;E.o4.start();
 E.tw=C.createOscillator();E.tw.type='sine';E.twg=C.createGain();E.twg.gain.value=0;E.tw.connect(E.twg).connect(AU.sfx);E.tw.start();
 const loop=(type,f,q)=>{const s=C.createBufferSource();s.buffer=nb;s.loop=true;const fl=C.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=C.createGain();g.gain.value=0;s.connect(fl).connect(g).connect(AU.sfx);s.start();g.f=fl;return g;};
 E.tire=loop('bandpass',1150,4);E.wind=loop('lowpass',450,.7);E.nit=loop('lowpass',260,1);
 E.rasp=loop('bandpass',300,2.5);E.amb=loop('lowpass',520,.5);E.rain=loop('highpass',2600,.4);const lfo=C.createOscillator();lfo.frequency.value=.11;E.ambL=C.createGain();E.ambL.gain.value=0;lfo.connect(E.ambL).connect(E.amb.gain);lfo.start();
 E.r1=C.createOscillator();E.r1.type='sawtooth';const rl=C.createBiquadFilter();rl.type='lowpass';rl.frequency.value=900;E.rg=C.createGain();E.rg.gain.value=0;E.r1.connect(rl).connect(E.rg).connect(AU.sfx);E.r1.frequency.value=100;E.r1.start();
 E.sir=C.createOscillator();E.sir.type='sawtooth';const sl=C.createBiquadFilter();sl.type='lowpass';sl.frequency.value=2200;E.sirg=C.createGain();E.sirg.gain.value=0;E.sir.connect(sl).connect(E.sirg).connect(AU.sfx);E.sir.start();
 AU.eng=E;setInterval(sched,25);}
function nsrc(t,dur){const s=AU.ctx.createBufferSource();s.buffer=AU.noise;s.start(t,Math.random()*1.5);s.stop(t+dur+.05);return s;}
function envG(t,a,peak,dec){const g=AU.ctx.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+dec);return g;}
function kick(t){const o=AU.ctx.createOscillator();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(42,t+.12);o.connect(envG(t,.002,.9,.3)).connect(AU.music);o.start(t);o.stop(t+.36);}
function snare(t){const C=AU.ctx,f=C.createBiquadFilter();f.type='highpass';f.frequency.value=1300;nsrc(t,.2).connect(f).connect(envG(t,.001,.42,.16)).connect(AU.music);const o=C.createOscillator();o.type='triangle';o.frequency.value=190;o.connect(envG(t,.001,.3,.08)).connect(AU.music);o.start(t);o.stop(t+.12);}
function hat(t,v=.1){const f=AU.ctx.createBiquadFilter();f.type='highpass';f.frequency.value=7500;nsrc(t,.06).connect(f).connect(envG(t,.001,v,.035)).connect(AU.music);}
function bassN(t,m,dur,type){const C=AU.ctx,f=C.createBiquadFilter();f.type='lowpass';f.Q.value=type==='reese'?7:3;
 if(type==='reese'){f.frequency.setValueAtTime(220,t);f.frequency.linearRampToValueAtTime(950,t+dur*.5);f.frequency.linearRampToValueAtTime(220,t+dur);}else{f.frequency.setValueAtTime(1300,t);f.frequency.exponentialRampToValueAtTime(260,t+dur);}
 const g=C.createGain(),pk=type==='reese'?.2:.3;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+.01);g.gain.setValueAtTime(pk,t+dur*.85);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 const fr=mf(m),os=type==='reese'?[['sawtooth',fr*.993],['sawtooth',fr*1.007]]:[[type,fr]];for(const [ty,fq] of os){const o=C.createOscillator();o.type=ty;o.frequency.value=fq;o.connect(f);o.start(t);o.stop(t+dur+.05);}f.connect(g).connect(AU.music);}
function power(t,m,dur,acc){const C=AU.ctx,g=C.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(acc?.5:.32,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+dur);g.connect(AU.gtr);for(const [r,dt] of[[1,0],[1.4983,3],[2,-4]]){const o=C.createOscillator();o.type='sawtooth';o.frequency.value=mf(m)*r;o.detune.value=dt;o.connect(g);o.start(t);o.stop(t+dur+.05);}}
function keys(t,ns,dur){const C=AU.ctx;for(const m of ns){const o=C.createOscillator();o.type='sine';o.frequency.value=mf(m);const o2=C.createOscillator();o2.type='triangle';o2.frequency.value=mf(m)*2;const g=envG(t,.01,.07,dur);o.connect(g);o2.connect(envG(t,.005,.02,dur*.4)).connect(AU.music);g.connect(AU.music);o.start(t);o2.start(t);o.stop(t+dur+.1);o2.stop(t+dur+.1);}}
function pad(t,ns,dur){const C=AU.ctx,f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=1500;const g=C.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.06,t+dur*.3);g.gain.exponentialRampToValueAtTime(.0001,t+dur);f.connect(g).connect(AU.music);for(const m of ns)for(const dt of[-7,7]){const o=C.createOscillator();o.type='sawtooth';o.frequency.value=mf(m);o.detune.value=dt;o.connect(f);o.start(t);o.stop(t+dur+.05);}}
function lead(t,m,dur){const o=AU.ctx.createOscillator();o.type='square';o.frequency.value=mf(m);o.connect(envG(t,.004,.09,dur)).connect(AU.layer);o.start(t);o.stop(t+dur+.05);}
const SONGS={
 garage:{bpm:86,swing:.18,style:'lofi',form:['intro','verso','refrao','verso','refrao','ponte'],
  drums:{intro:{k:'x.........x.....',s:'................',h:'..x...x...x...x.'},verso:{k:'x.....x...x..x..',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.'},refrao:{k:'x.....x.x.x.....',s:'....x.......x..x',h:'xxx.x.xxx.x.x.xx'},ponte:{k:'x...............',s:'........x.......',h:'x...x...x...x...'}},
  chords:[[57,60,64,67],[53,57,60,64],[55,59,62,65],[52,56,59,64]],root:[45,41,43,40],
  bell:[[76,0,0,72,0,0,74,0,76,0,0,0,79,0,0,0],[77,0,0,76,0,0,72,0,0,0,69,0,0,0,0,0],[74,0,0,72,0,71,0,0,74,0,0,0,71,0,67,0],[68,0,0,71,0,0,74,0,0,0,76,0,0,0,0,0]]},
 rock:{bpm:145,swing:0,style:'rock',form:['intro','verso','verso','refrao','refrao','ponte','verso','refrao','refrao'],
  drums:{intro:{k:'x.......x.......',s:'................',h:'x.x.x.x.x.x.x.x.'},verso:{k:'x.....x.x.x.....',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.'},refrao:{k:'x.x...x.x.x...x.',s:'....x.......x...',h:'xxxxxxxxxxxxxxxx'},ponte:{k:'x.......x.......',s:'........x.......',h:'x...x...x...x...'}},
  chords:[[52],[48],[50],[47]],root:[40,36,38,35],
  gtr:{intro:'x.xxx.xxx.xxx.xx',verso:'x.xxx.x.x.xxx.x.',refrao:'x.....x.x.......',ponte:''},gtrAcc:{refrao:'x.....x.x.......'},
  mel:[[76,0,0,74,76,0,79,0,76,0,74,0,71,0,0,0],[72,0,0,71,72,0,76,0,72,0,71,0,67,0,0,0],[74,0,0,72,74,0,78,0,74,0,72,0,69,0,71,0],[71,0,0,0,75,0,0,0,78,0,0,0,75,0,71,0]],
  lead:{sc:[64,67,69,71,74,76,79,71],p:'xxxxxxxxxxxxxxxx'}},
 dnb:{bpm:172,swing:0,style:'dnb',form:['intro','verso','refrao','verso','refrao','ponte'],
  drums:{intro:{k:'................',s:'................',h:'x.x.x.x.x.x.x.x.'},verso:{k:'x.........x.....',s:'....x.......x...',h:'x.xxx.x.x.xxx.xx'},refrao:{k:'x.........x..x..',s:'....x..x....x.x.',h:'xxxxxxxxxxxxxxxx'},ponte:{k:'x...............',s:'....x...........',h:'..x...x...x...x.'}},
  chords:[[65,68,72],[61,65,68],[63,67,70],[60,63,67]],root:[41,37,39,36],arpOn:['refrao'],padOn:['intro','verso','refrao','ponte'],
  lead:{sc:[77,80,82,84,87,89,84,80],p:'x.xx.x.xx.x.x.xx'}},
};
function reverbIR(C,sec,decay){const r=C.sampleRate,n=Math.floor(r*sec),b=C.createBuffer(2,n,r);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,decay);}return b;}
function outN(n,send,pan){const C=AU.ctx;let o=n;if(pan){const pp=C.createStereoPanner();pp.pan.value=pan;o.connect(pp);o=pp;}o.connect(AU.music);if(send&&AU.revIn){const g=C.createGain();g.gain.value=send;o.connect(g);g.connect(AU.revIn);}}
function kick2(t){const C=AU.ctx,o=C.createOscillator();o.frequency.setValueAtTime(165,t);o.frequency.exponentialRampToValueAtTime(44,t+.11);const g=envG(t,.002,1,.32);o.connect(g);outN(g);o.start(t);o.stop(t+.38);const f=C.createBiquadFilter();f.type='highpass';f.frequency.value=3000;const g2=envG(t,.001,.22,.012);nsrc(t,.03).connect(f).connect(g2);outN(g2);}
function snare2(t,v=1){const C=AU.ctx,o=C.createOscillator();o.type='triangle';o.frequency.setValueAtTime(205,t);o.frequency.exponentialRampToValueAtTime(160,t+.08);const g=envG(t,.001,.3*v,.09);o.connect(g);outN(g,.15);o.start(t);o.stop(t+.14);const f=C.createBiquadFilter();f.type='bandpass';f.frequency.value=1900;f.Q.value=.7;const g2=envG(t,.001,.5*v,.17);nsrc(t,.22).connect(f).connect(g2);outN(g2,.3);}
function hat2(t,open,v){const f=AU.ctx.createBiquadFilter();f.type='highpass';f.frequency.value=8200;const g=envG(t,.001,v,open?.28:.03);nsrc(t,open?.32:.06).connect(f).connect(g);outN(g,0,(Math.random()-.5)*.4);}
function tom(t,fr){const o=AU.ctx.createOscillator();o.frequency.setValueAtTime(fr,t);o.frequency.exponentialRampToValueAtTime(fr*.6,t+.2);const g=envG(t,.002,.55,.24);o.connect(g);outN(g,.15,fr>160?-.3:.3);o.start(t);o.stop(t+.3);}
function crash2(t){const f=AU.ctx.createBiquadFilter();f.type='highpass';f.frequency.value=4500;const g=envG(t,.002,.14,1.4);nsrc(t,1.5).connect(f).connect(g);outN(g,.2,.2);}
function bass2(t,m,dur,type){const C=AU.ctx,f=C.createBiquadFilter();f.type='lowpass';const g=C.createGain(),pk=type==='reese'?.2:type==='tri'?.3:.24;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+.01);g.gain.setValueAtTime(pk,t+dur*.85);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 if(type==='reese'){f.Q.value=6;f.frequency.setValueAtTime(220,t);f.frequency.linearRampToValueAtTime(1000,t+dur*.5);f.frequency.linearRampToValueAtTime(220,t+dur);}else{f.Q.value=2;f.frequency.setValueAtTime(type==='tri'?900:1600,t);f.frequency.exponentialRampToValueAtTime(type==='tri'?400:280,t+Math.min(dur,.4));}
 const fr=mf(m),os=type==='reese'?[['sawtooth',fr*.992],['sawtooth',fr*1.008]]:type==='tri'?[['triangle',fr]]:[['sawtooth',fr]];for(const [ty,fq] of os){const o=C.createOscillator();o.type=ty;o.frequency.value=fq;o.connect(f);o.start(t);o.stop(t+dur+.05);}
 if(type!=='tri'){const sub=C.createOscillator();sub.type='sine';sub.frequency.value=fr/2;const sg=C.createGain();sg.gain.value=.5;sub.connect(sg).connect(f);sub.start(t);sub.stop(t+dur+.05);}f.connect(g);outN(g);}
function gtr2(t,m,dur,acc){const C=AU.ctx;for(const [side,dt,dl] of[[0,0,0],[1,7,.009]]){const g=C.createGain();g.gain.setValueAtTime(.0001,t+dl);g.gain.exponentialRampToValueAtTime(acc?.45:.3,t+dl+.005);g.gain.exponentialRampToValueAtTime(.0001,t+dl+dur);g.connect(side?AU.gtrR:AU.gtrL);for(const r of[1,1.4983,2]){const o=C.createOscillator();o.type='sawtooth';o.frequency.value=mf(m)*r;o.detune.value=dt+(r===2?-4:0);o.connect(g);o.start(t+dl);o.stop(t+dl+dur+.05);}}}
function keys2(t,ns,dur){const C=AU.ctx;ns.forEach((m,i)=>{const tt=t+i*.012,o=C.createOscillator(),o2=C.createOscillator();o.type='sine';o.frequency.value=mf(m);o2.type='sine';o2.frequency.value=mf(m)*2.01;const g=envG(tt,.008,.075,dur),g2=envG(tt,.004,.03,dur*.35);o.connect(g);o2.connect(g2);outN(g,.3,(i-1.5)*.15);outN(g2,.2);o.start(tt);o2.start(tt);o.stop(tt+dur+.1);o2.stop(tt+dur+.1);});}
function pad2(t,ns,dur){const C=AU.ctx,f=C.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(700,t);f.frequency.linearRampToValueAtTime(1800,t+dur*.6);const g=C.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.05,t+dur*.35);g.gain.exponentialRampToValueAtTime(.0001,t+dur);f.connect(g);outN(g,.5);for(const m of ns)for(const dt of[-9,9]){const o=C.createOscillator();o.type='sawtooth';o.frequency.value=mf(m);o.detune.value=dt;o.connect(f);o.start(t);o.stop(t+dur+.05);}}
function lead3(t,m,dur){const C=AU.ctx,f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=3000;const g=envG(t,.012,.07,dur);f.connect(g);outN(g,.3);const lf=C.createOscillator();lf.frequency.value=5.5;const lg=C.createGain();lg.gain.value=12;lf.connect(lg);lf.start(t);lf.stop(t+dur+.05);for(const [ty,dt] of[['sawtooth',-6],['square',6]]){const o=C.createOscillator();o.type=ty;o.frequency.value=mf(m);o.detune.value=dt;lg.connect(o.detune);o.connect(f);o.start(t);o.stop(t+dur+.05);}}
function pluck2(t,m,dur){const o=AU.ctx.createOscillator();o.type='triangle';o.frequency.value=mf(m);const g=envG(t,.002,.07,dur);o.connect(g);outN(g,.35,Math.sin(t*3)*.5);o.start(t);o.stop(t+dur+.05);}
function stab(t,ns){const C=AU.ctx,f=C.createBiquadFilter();f.type='bandpass';f.frequency.value=1200;f.Q.value=1;const g=envG(t,.003,.08,.18);f.connect(g);outN(g,.4);for(const m of ns){const o=C.createOscillator();o.type='sawtooth';o.frequency.value=mf(m+12);o.connect(f);o.start(t);o.stop(t+.25);}}
function riser(t,dur){const C=AU.ctx,f=C.createBiquadFilter();f.type='bandpass';f.Q.value=2;f.frequency.setValueAtTime(400,t);f.frequency.exponentialRampToValueAtTime(7000,t+dur);const g=C.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+dur);g.gain.linearRampToValueAtTime(0,t+dur+.05);nsrc(t,dur+.1).connect(f).connect(g);outN(g,.3);}
function crackle(t){const f=AU.ctx.createBiquadFilter();f.type='highpass';f.frequency.value=2500;const tt=t+Math.random()*.1,g=envG(tt,.001,.03+Math.random()*.04,.008);nsrc(tt,.03).connect(f).connect(g);outN(g);}
let nextT=0,stepN=0;
function playSong(name){AU.song=SONGS[name];if(AU.ctx){nextT=AU.ctx.currentTime+.1;stepN=0;}}
function sched(){const C=AU.ctx,s=AU.song;if(!C||!s||!AU.musicOn)return;const sp=60/s.bpm/4;if(nextT<C.currentTime)nextT=C.currentTime+.05;
 while(nextT<C.currentTime+.15){const bar=Math.floor(stepN/16)%4,k=stepN%16,blk=Math.floor(stepN/64),sec=s.form[blk%s.form.length],nsec=s.form[(blk+1)%s.form.length],t=nextT+(k%2?s.swing*sp:0),D=s.drums[sec]||s.drums.verso,lastBar=bar===3;
  if(k===0&&bar===0&&blk>0&&sec!=='intro'&&s.style!=='lofi')crash2(t);
  if(D.k[k]==='x')kick2(t);if(D.s[k]==='x')snare2(t);if(D.h[k]==='x')hat2(t,s.style==='rock'&&k%8===6&&sec==='refrao',k%4===0?.12:.08);
  if(lastBar&&k>=12&&nsec!==sec&&s.style!=='lofi'){if(s.style==='rock')tom(t,[200,170,140,110][k-12]);else snare2(t,.7);}
  if(lastBar&&k===0&&nsec==='refrao'&&sec!=='refrao'&&s.style!=='lofi')riser(t,sp*16);
  const ch=s.chords[bar],root=s.root[bar];
  if(s.style==='lofi'){if(k===0||k===10)keys2(t,ch,sp*(k===0?9:6));if(sec!=='intro'&&(k===0||k===7||k===10))bass2(t,root,sp*(k===0?6:3),'tri');if(sec==='refrao'&&s.bell[bar][k])pluck2(t,s.bell[bar][k],sp*3);if(Math.random()<.25)crackle(t);}
  if(s.style==='rock'){if((s.gtr[sec]||'')[k]==='x'){const acc=(s.gtrAcc[sec]||'')[k]==='x';gtr2(t,ch[0],acc?sp*5.5:sp*.5,acc);}
   if(sec!=='intro'&&k%2===0)bass2(t,root+(sec==='refrao'&&k%8===4?12:0),sp*1.7,'saw');
   if(sec==='refrao'&&s.mel[bar][k])lead3(t,s.mel[bar][k],sp*1.8);
   if(sec==='ponte'&&k===0)pad2(t,[root+12,root+19,root+24],sp*16);}
  if(s.style==='dnb'){if(k===0&&sec!=='intro')bass2(t,root,sp*15.5,'reese');if(k===0&&s.padOn.includes(sec))pad2(t,ch,sp*16);if(s.arpOn.includes(sec))pluck2(t,ch[k%ch.length]+(k%2?12:24),sp*.9);if(sec==='verso'&&(k===6||k===14))stab(t,ch);}
  if(s.lead&&AU.heat>0&&s.lead.p[k]==='x'){const Ld=s.lead.sc;lead(t,Ld[(stepN*3+bar)%Ld.length]+(AU.heat>3?12:0),sp*.8);}
  nextT+=sp;stepN++;}}
function sfxThud(v){if(!AU.ctx)return;const C=AU.ctx,t=C.currentTime,f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=500;nsrc(t,.3).connect(f).connect(envG(t,.002,Math.min(.9,v),.25)).connect(AU.sfx);const o=C.createOscillator();o.type='square';o.frequency.value=90+Math.random()*60;o.connect(envG(t,.001,Math.min(.25,v*.3),.12)).connect(AU.sfx);o.start(t);o.stop(t+.2);}
function sfxBeep(f,d=.18){if(!AU.ctx)return;const C=AU.ctx,t=C.currentTime,o=C.createOscillator();o.type='square';o.frequency.value=f;o.connect(envG(t,.005,.18,d)).connect(AU.sfx);o.start(t);o.stop(t+d+.05);}
function sfxBurst(hp,f,v,d){if(!AU.ctx)return;const C=AU.ctx,t=C.currentTime,fl=C.createBiquadFilter();fl.type=hp;fl.frequency.value=f;nsrc(t,d).connect(fl).connect(envG(t,.005,v,d)).connect(AU.sfx);}
function sfxPop(v=.3){if(!AU.ctx)return;const C=AU.ctx,t=C.currentTime,f=C.createBiquadFilter();f.type='bandpass';f.frequency.value=700+Math.random()*500;f.Q.value=1.2;nsrc(t,.08).connect(f).connect(envG(t,.001,v,.06)).connect(AU.sfx);const o=C.createOscillator();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(50,t+.06);o.connect(envG(t,.001,v*.8,.07)).connect(AU.sfx);o.start(t);o.stop(t+.1);}
function sfxClick(){sfxBurst('highpass',3500,.08,.03);}
function thunder(delay){if(!AU.ctx)return;const C=AU.ctx,t=C.currentTime+delay,f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=160;const g=C.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.7,t+.08);g.gain.exponentialRampToValueAtTime(.0001,t+3.2);const s=C.createBufferSource();s.buffer=AU.noise;s.loop=true;s.connect(f).connect(g).connect(AU.sfx);s.start(t);s.stop(t+3.4);}
function gull(){if(!AU.ctx)return;const C=AU.ctx,t=C.currentTime,n=2+Math.floor(Math.random()*2);for(let k=0;k<n;k++){const o=C.createOscillator(),tt=t+k*.22;o.type='triangle';o.frequency.setValueAtTime(1700,tt);o.frequency.exponentialRampToValueAtTime(900,tt+.18);o.connect(envG(tt,.01,.035,.17)).connect(AU.sfx);o.start(tt);o.stop(tt+.22);}}
let lastRadio=0;function radio(txt){const now=performance.now();if(now-lastRadio<5000)return;lastRadio=now;sfxBurst('bandpass',1800,.08,.25);try{const ss=window.speechSynthesis;if(!ss)return;const u=new SpeechSynthesisUtterance(txt);u.lang='pt-BR';u.rate=1.15;u.pitch=.75;u.volume=.7;const v=ss.getVoices().find(v=>/pt/i.test(v.lang));if(v)u.voice=v;ss.cancel();ss.speak(u);}catch(e){}}
function crash(t){const f=AU.ctx.createBiquadFilter();f.type='highpass';f.frequency.value=5000;nsrc(t,1.3).connect(f).connect(envG(t,.002,.16,1.2)).connect(AU.music);}
function lead2(t,m,dur){const C=AU.ctx,f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=2600;const g=envG(t,.01,.06,dur);f.connect(g).connect(AU.music);for(const dt of[-8,8]){const o=C.createOscillator();o.type='sawtooth';o.frequency.value=mf(m);o.detune.value=dt;o.connect(f);o.start(t);o.stop(t+dur+.05);}}
function pluck(t,m,dur){const o=AU.ctx.createOscillator();o.type='triangle';o.frequency.value=mf(m);o.connect(envG(t,.003,.06,dur)).connect(AU.music);o.start(t);o.stop(t+dur+.05);}
function sfxCash(){if(!AU.ctx)return;[0,.08,.16].forEach((dt,i)=>{const C=AU.ctx,t=C.currentTime+dt,o=C.createOscillator();o.type='triangle';o.frequency.value=[880,1175,1568][i];o.connect(envG(t,.005,.15,.25)).connect(AU.sfx);o.start(t);o.stop(t+.3);});}

/* ================= ESTADO / MENUS ================= */
let state='title',G=null,paused=false;
const keysDown={},touch={};
const show=id=>{for(const s of['title','garage','events','pause','result'])$(s).classList.toggle('hide',s!==id);};
function toGarage(){R3.toneMappingExposure=1;state='garage';paused=false;$('hud').classList.add('hide');$('touch').classList.add('hide');show('garage');$('vig').style.display='';if(G){disposeWorld();G=null;}cv.style.filter='contrast(1.05) saturate(1.1)';playSong('garage');AU.heat=0;if(AU.layer)AU.layer.gain.value=0;if(AU.eng){const E=AU.eng;for(const g of[E.g,E.twg,E.tire,E.wind,E.nit,E.sirg,E.amb,E.ambL,E.rain,E.rg,E.rasp]){g.gain.cancelScheduledValues(0);g.gain.value=0;}}if(AU.slowF)AU.slowF.frequency.value=20000;$('warn').classList.add('hide');garageCar();renderGarageUI();}
function renderGarageUI(){
 $('money').textContent=fmt(save.money);
 $('carList').innerHTML=CARS.map((d,i)=>`<button data-i="${i}" class="${i===save.car?'sel':''}"><span>${d.name}</span><small>${d.cls}</small></button>`).join('');
 const d=CARS[save.car],c=cfgOf(save.car);
 $('carName').querySelector('b').textContent=d.name;$('carName').querySelector('span').textContent=`Classe ${d.cls} · tração ${d.drive==='FWD'?'dianteira':d.drive==='RWD'?'traseira':'integral'} · ${STAGES[c.stage][0]}`;
 const chips=(k,arr,sel,f)=>`<div class="chips" data-k="${k}">${arr.map((a,i)=>f(a,i,i===sel)).join('')}</div>`;
 const hdOn=HD[d.id]&&!c.cl,hdSel=HD[d.id]?`<h3>MODELO</h3>`+chips('cl',['HD (Tripo)','Clássico personalizável'],c.cl?1:0,(a,i,s)=>`<button class="${s?'sel':''}" data-v="${i}">${a}</button>`)+(hdOn?`<p class="note" style="margin:6px 0 0">Modelo 3D realista com pintura e kit de fábrica. Para mudar cor, rodas e adesivos, escolha o clássico.</p>`:''):'';
 $('custom').innerHTML=hdSel+(hdOn?`<h3>NEON</h3>`+chips('neon',NEON,c.neon,(a,i,s)=>`<button class="${s?'sel':''}" data-v="${i}">${a[0]}</button>`)+`<h3>DESEMPENHO</h3>`+chips('stage',STAGES,c.stage,(a,i,s)=>`<button class="${s?'sel':''}" data-v="${i}">${a[0]}${i>c.owned?' · '+fmt(a[1]):''}</button>`)+`<p class="note">Os estágios incluem motor, turbo, câmbio, suspensão, pneus, freios, nitro e redução de peso. Compre em ordem.</p>`:'')+(hdOn?'':
  `<h3>PINTURA</h3>`+chips('c',d.colors,c.c,(a,i,s)=>`<button class="sw ${s?'sel':''} ${a[2]?'sp':''}" data-v="${i}" title="${a[0]}${a[2]?' (especial)':''}" aria-label="${a[0]}" style="background:${a[1]}"></button>`)+
  `<p class="note" style="margin:6px 0 0">${d.colors[c.c][0]}${d.colors[c.c][2]?' · cor especial':''}</p>`+
  `<h3>RODAS</h3>`+chips('rim',RIMS,c.rim,(a,i,s)=>`<button class="${s?'sel':''}" data-v="${i}">${a[0]}</button>`)+
  `<h3>AEROFÓLIO</h3>`+chips('sp',SPOIL,c.sp,(a,i,s)=>`<button class="${s?'sel':''}" data-v="${i}">${a}</button>`)+
  `<h3>FAIXAS</h3>`+chips('st',STRIPES,c.st,(a,i,s)=>`<button class="${s?'sel':''}" data-v="${i}">${a[0]}</button>`)+
  `<h3>NEON</h3>`+chips('neon',NEON,c.neon,(a,i,s)=>`<button class="${s?'sel':''}" data-v="${i}">${a[0]}</button>`)+
  `<h3>ADESIVO</h3>`+chips('liv',LIVS,c.liv,(a,i,s)=>`<button class="${s?'sel':''}" data-v="${i}">${a}</button>`)+
  `<h3>COR DO ADESIVO</h3>`+chips('lc',LACC,c.lc,(a,i,s)=>`<button class="sw ${s?'sel':''}" data-v="${i}" title="${a[0]}" aria-label="${a[0]}" style="background:${a[1]}"></button>`)+
  `<h3>KIT DE CARROCERIA</h3>`+chips('kit',KITS,c.kit,(a,i,s)=>`<button class="${s?'sel':''}" data-v="${i}">${a}</button>`)+
  `<h3>DESEMPENHO</h3>`+chips('stage',STAGES,c.stage,(a,i,s)=>`<button class="${s?'sel':''}" data-v="${i}">${a[0]}${i>c.owned?' · '+fmt(a[1]):''}</button>`)+
  `<p class="note">Os estágios incluem motor, turbo, câmbio, suspensão, pneus, freios, nitro e redução de peso. Compre em ordem.</p>`);
 const st=c.stage,bar=(l,v,t)=>`<span>${l}</span><div class="bar"><i style="width:${clamp(v,0,1)*100}%"></i></div><b>${t}</b>`;
 $('stats').innerHTML=bar('Velocidade máx.',(d.top[st]-200)/190,d.top[st]+' km/h')+bar('Aceleração',(7-d.t100[st])/5.2,d.t100[st].toFixed(1)+' s')+bar('Controle',(d.grip+d.steer*.4-7)/3.6,d.grip.toFixed(1))+bar('Potência',d.hp[st]/1450,d.hp[st]+' cv');
}
$('carList').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;save.car=+b.dataset.i;persist();garageCar();renderGarageUI();sfxBeep(660,.05);});
$('custom').addEventListener('click',e=>{const b=e.target.closest('button[data-v]');if(!b)return;const k=b.parentElement.dataset.k,v=+b.dataset.v,c=cfgOf(save.car);
 if(k==='stage'){if(v>c.owned){if(v!==c.owned+1){flashMoney('Compre o estágio anterior primeiro');return;}const price=STAGES[v][1];if(save.money<price){flashMoney('Dinheiro insuficiente');return;}save.money-=price;c.owned=v;sfxCash();}c.stage=v;}
 else c[k]=v;persist();if(k!=='stage')garageCar();renderGarageUI();sfxBeep(760,.04);});
function flashMoney(t){const m=$('money');m.textContent=t;m.style.color='#ff6a6a';setTimeout(()=>{m.style.color='';m.textContent=fmt(save.money);},1400);}
$('garageGo').onclick=()=>{state='events';show('events');sfxBeep(880,.06);};
$('evBack').onclick=()=>{state='garage';show('garage');};
$('evGrid').addEventListener('click',e=>{const b=e.target.closest('.ev');if(b)startEvent(b.dataset.m,b.dataset.mode);});
$('startBtn').onclick=()=>{initAudio();toGarage();};
$('pResume').onclick=()=>setPause(false);
$('pRestart').onclick=()=>{const m=G.map,md=G.mode;startEvent(m,md);};
$('pQuit').onclick=toGarage;
$('rAgain').onclick=()=>{const m=G.map,md=G.mode;startEvent(m,md);};
$('rGarage').onclick=toGarage;
const QN=['Baixo','Médio','Alto'];function applyQ(){R3.setPixelRatio([1,1.25,Math.min(devicePixelRatio,1.75)][Q()]);resize();for(const id of['qBtn','pQual'])$(id).textContent='Gráficos: '+QN[Q()];}
const cycleQ=()=>{save.q=(Q()+2)%3;persist();applyQ();};$('qBtn').onclick=cycleQ;$('pQual').onclick=cycleQ;applyQ();
function setPause(p){if(!G)return;paused=p;$('pause').classList.toggle('hide',!p);if(AU.ctx){p?AU.ctx.suspend():AU.ctx.resume();}}
addEventListener('blur',()=>{if(G&&state==='game'&&!paused)setPause(true);});

/* entrada */
addEventListener('keydown',e=>{keysDown[e.code]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();
 if(state==='title'&&(e.code==='Enter'||e.code==='Space')&&!$('startBtn').disabled){$('startBtn').click();return;}
 if(state==='garage'){if(e.code==='ArrowRight'||e.code==='ArrowLeft'){save.car=(save.car+(e.code==='ArrowRight'?1:CARS.length-1))%CARS.length;persist();garageCar();renderGarageUI();}if(e.code==='Enter')$('garageGo').click();}
 if(state==='game'&&G){if(e.code==='Escape'||e.code==='KeyP')setPause(!paused);if(e.code==='KeyC')G.camMode=(G.camMode+1)%3;if(e.code==='KeyR'&&!paused)resetPlayer();if(e.code==='KeyM'){AU.musicOn=!AU.musicOn;if(AU.music)AU.music.gain.value=AU.musicOn?.3:0;}}});
addEventListener('keyup',e=>{keysDown[e.code]=false;});
const isTouch=matchMedia('(pointer:coarse)').matches;
document.querySelectorAll('#touch button').forEach(b=>{const k=b.dataset.k;b.addEventListener('pointerdown',e=>{touch[k]=true;b.setPointerCapture(e.pointerId);e.preventDefault();});for(const ev of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>{touch[k]=false;});});
cv.addEventListener('pointerdown',e=>{if(state==='garage')GAR.drag=e.clientX;});addEventListener('pointerup',()=>GAR.drag=null);
addEventListener('pointermove',e=>{if(GAR.drag!==null&&state==='garage'){GAR.ang-=(e.clientX-GAR.drag)*.01;GAR.drag=e.clientX;}});

/* ================= CARROS EM JOGO ================= */
function makeCar(def,o,kind,stage=0){
 o.beams=W.night;const m=def.truck?buildTruck(def,o):buildCar(def,o);W.scene.add(m.root);
 const c={def,m,kind,x:0,z:0,h:0,vx:0,vz:0,vf:0,vs:0,st:0,stv:0,thr:0,brk:0,hand:false,nitro:1,nitroOn:false,rpm:900,gear:1,shiftT:0,slip:0,mass:def.mass||1500,rad:Math.max(1.05,def.W/2+.12),health:100,dead:0,lap:0,t:1,wspin:0,ai:{},alive:true,roll:0,pitch:0};
 setStats(c,stage);return c;}
function setStats(c,stage,mul=1){const d=c.def;if(d.top){c.top=d.top[stage]/3.6/DS*mul;c.acc=(100/3.6/DS)/d.t100[stage]*1.3*mul;c.grip=d.grip*(1+stage*.05);c.steerMax=d.steer*(1+stage*.03);}else{c.top=170/3.6/DS;c.acc=4;c.grip=7;c.steerMax=2.2;}}
function removeCar(c){W.scene.remove(c.m.root);c.m.root.traverse(o=>{if(o.geometry&&!o.geometry.userData.hd)o.geometry.dispose();});c.alive=false;}

function stepCar(c,dt){
 const sh=Math.sin(c.h),ch=Math.cos(c.h);let vf=c.vx*sh+c.vz*ch,vs=c.vx*ch-c.vz*sh;
 const nit=c.nitroOn&&c.nitro>0.01,top=c.top*(nit?1.22:1);let thr=c.thr;
 if(c.dead){thr=0;}
 if(c.shiftT>0){c.shiftT-=dt;thr*=.3;}
 if(thr>0){if(vf<-.5)vf+=c.acc*2.4*thr*dt;else{const k=Math.max(.05,1-Math.pow(Math.max(0,vf)/top,2));vf+=c.acc*thr*k*(nit?1.8:1)*dt;}}
 const brk=c.dead?.4:c.brk;
 if(brk>0){if(vf>.5)vf-=28*brk*dt;else if(vf>-10)vf-=c.acc*.7*brk*dt;}
 if(thr===0&&brk===0)vf-=Math.sign(vf)*Math.min(Math.abs(vf),(1.4+Math.abs(vf)*.05)*dt);
 if(vf>top)vf-=(vf-top)*1.6*dt;
 const sp=Math.abs(vf);
 c.stv+=(c.st-c.stv)*Math.min(1,dt*(c.kind==='player'?9:6));
 const sf=clamp(sp/6,0,1)*(1-.48*clamp(sp/c.top,0,1));
 let yr=c.stv*c.steerMax*sf*(vf>=0?1:-1);if(c.hand&&sp>4)yr*=1.45;
 c.h+=yr*dt;
 let g=c.grip;if(c.hand)g*=.15;if(c.def.drive==='RWD'&&thr>.9&&sp<c.top*.3&&Math.abs(c.st)>.5)g*=.55;if(c.dead)g=3;
 const vs2=vs*Math.exp(-g*dt);vf-=Math.abs(vs-vs2)*.22*Math.sign(vf);vs=vs2;
 c.slip=Math.abs(vs)+(thr>.9&&brk>.5&&sp<8?8:0);
 c.vx=sh*vf+ch*vs;c.vz=ch*vf-sh*vs;c.x+=c.vx*dt;c.z+=c.vz*dt;
 c.latA=lerp(c.latA||0,yr*vf,dt*6);c.lonA=lerp(c.lonA||0,(vf-(c.vf||0))/dt,dt*6);c.vf=vf;c.vs=vs;
 if(nit)c.nitro=Math.max(0,c.nitro-dt*.2);else c.nitro=Math.min(1,c.nitro+dt*(c.hand&&sp>12?.05:.018));
 // marchas e giro
 const d=c.def,fr=clamp(Math.abs(vf)/c.top,0,1.25),G6=[0,.17,.31,.46,.62,.8,1.01];let gear=1;while(gear<6&&fr>G6[gear])gear++;
 const lo=G6[gear-1],hi=G6[gear],red=d.red||7000,f=(fr-lo)/(hi-lo);
 const target=gear===1?900+f*(red-900):red*(.56+.44*f);c.rpm=lerp(c.rpm,clamp(target+(thr>.5&&sp<2?2500:0),800,red),dt*10);
 if(gear!==c.gear){if(gear>c.gear&&c.thr>.5&&(c.kind==='player'||c.kind==='rival')){c.bfT=.08;if(c.kind==='player'){c.shiftT=.11;sfxClick();sfxPop(.3);if(d.turbo)sfxBurst('bandpass',2600,.12,.25);}}c.gear=gear;}
 if(c.kind==='player'&&d.cyl&&(c.pthr||0)>.5&&c.thr===0&&c.rpm>red*.62)c.crk=.8;c.pthr=c.thr;
}

function circBox(px,pz,r,bx,bz,hx,hz){const qx=clamp(px,bx-hx,bx+hx),qz=clamp(pz,bz-hz,bz+hz),dx=px-qx,dz=pz-qz,d2=dx*dx+dz*dz;if(d2>=r*r)return null;if(d2>1e-8){const d=Math.sqrt(d2);return[dx/d,dz/d,r-d];}const ox=hx-Math.abs(px-bx),oz=hz-Math.abs(pz-bz);return ox<oz?[Math.sign(px-bx)||1,0,ox+r]:[0,Math.sign(pz-bz)||1,oz+r];}
function staticHits(px,pz,r,out){const i=Math.floor(px/S),j=Math.floor(pz/S);
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const bi=i+a,bj=j+b;if(bi<0||bj<0||bi>=W.N||bj>=W.Mz)continue;const h=circBox(px,pz,r,(bi+.5)*S,(bj+.5)*S,HB,HB);if(h)out.push(h);}
 const xm=-RW/2,xM=W.N*S+RW/2,zm=-RW/2,zM=W.Mz*S+RW/2;
 if(px-r<xm)out.push([1,0,xm-(px-r)]);if(px+r>xM)out.push([-1,0,px+r-xM]);if(pz-r<zm)out.push([0,1,zm-(pz-r)]);if(pz+r>zM)out.push([0,-1,pz+r-zM]);
 for(const o of W.obstacles){if(Math.abs(o.x-px)>30||Math.abs(o.z-pz)>30)continue;const h=circBox(px,pz,r,o.x,o.z,o.hx,o.hz);if(h)out.push(h);}}
const hitsTmp=[];
function collideStatic(c){if(c.rail)return;const sh=Math.sin(c.h),ch=Math.cos(c.h),off=c.def.L/2-c.rad;let imp=0;
 for(const s of[1,-1]){const px=c.x+sh*off*s,pz=c.z+ch*off*s;hitsTmp.length=0;staticHits(px,pz,c.rad,hitsTmp);
  for(const [nx,nz,pen] of hitsTmp){c.x+=nx*pen;c.z+=nz*pen;const vn=c.vx*nx+c.vz*nz;if(vn<0){c.vx-=1.25*vn*nx;c.vz-=1.25*vn*nz;c.vx*=.94;c.vz*=.94;imp=Math.max(imp,-vn);
    const tq=(sh*nz-ch*nx)*s;c.h+=clamp(tq*-vn*.004,-.05,.05);}
   const tsp=Math.abs(c.vx*nz-c.vz*nx);if(G.sparks&&c.kind!=='traffic'&&(vn<-2.5||tsp>9)&&Math.random()<.6)G.sparks.emit(px-nx*c.rad,.45,pz-nz*c.rad,vn<-2.5?Math.min(24,(4-vn)|0):2,c.vx,c.vz);}}
 if(imp>4&&c.kind==='player'){sfxThud(imp/30);G.shake=Math.min(1,imp/25);rumble(imp/18,imp/12,200);}
 if(imp>8&&c.kind==='police')c.health-=(imp-8)*1.2;}

function collidePairs(list){for(let a=0;a<list.length;a++){const A=list[a];for(let b=a+1;b<list.length;b++){const B=list[b];const dx=B.x-A.x,dz=B.z-A.z,rr=(A.prad||A.rad)+(B.prad||B.rad)+.45,d2=dx*dx+dz*dz;if(d2>=rr*rr||d2<1e-6)continue;
 const d=Math.sqrt(d2),nx=dx/d,nz=dz/d,pen=rr-d;
 for(const C of[A,B])if(C.rail){C.rail=null;C.looseT=6;}
 const ia=A.fixed?0:1/A.mass,ib=B.fixed?0:1/B.mass,s=ia+ib;if(!s)continue;
 A.x-=nx*pen*ia/s;A.z-=nz*pen*ia/s;B.x+=nx*pen*ib/s;B.z+=nz*pen*ib/s;
 const rv=(B.vx-A.vx)*nx+(B.vz-A.vz)*nz;if(rv>=0)continue;const j=-(1.3)*rv/s;
 A.vx-=j*ia*nx;A.vz-=j*ia*nz;B.vx+=j*ib*nx;B.vz+=j*ib*nz;
 const dv=-rv;
 if(dv>5&&G.sparks)G.sparks.emit((A.x+B.x)/2,.6,(A.z+B.z)/2,Math.min(20,dv|0),(A.vx+B.vx)/2,(A.vz+B.vz)/2);
 if((A.kind==='player'||B.kind==='player')&&dv>3){sfxThud(dv/25);G.shake=Math.min(1,dv/20);rumble(dv/15,dv/10,180);}
 for(const [P,Q,sg] of[[A,B,-1],[B,A,1]]){if(P.kind==='police'&&Q.kind==='player'&&!P.dead){const vp=Math.max(0,(Q.vx*nx+Q.vz*nz)*sg);P.health-=vp*3.4;if(G.mode==='free'){if(!G.pursuit)startPursuit();G.bounty+=Math.round(vp*20);}}}
}}}

/* ================= EVENTOS ================= */
function startEvent(mapKey,mode){
 initAudio();disposeWorld();if(G)G=null;$('msg').style.opacity=0;
 W=buildWorld(mapKey,mode);
 const d=CARS[save.car],cf=cfgOf(save.car);
 G={map:mapKey,mode,time:0,cars:[],police:[],traffic:[],state:'count',count:3.6,camMode:0,shake:0,heat:0,pursuit:false,bounty:0,wrecked:0,bust:0,evade:0,lastSeen:null,pTime:0,spawnT:0,rbT:0,results:null,msgT:0,camH:0,camPos:new T.Vector3(),smoke:[],skid:null,slow:1,slowOn:false,lastHeat:0,baseFilter:''};
 const p=makeCar(d,carOpts(save.car,cf),'player',cf.stage);p.name='Você';G.player=p;G.cars.push(p);
 if(W.night){const sl=new T.SpotLight(0xfff0d8,3.5,110,.55,.55,1.1);sl.position.set(0,.9,1.8);sl.target.position.set(0,0,30);p.m.root.add(sl,sl.target);}
 G.skid=new Skids(W.scene);G.sparks=new Sparks(W.scene);
 for(let k=0;k<40;k++){const s=new T.Sprite(new T.SpriteMaterial({map:TX.smoke,transparent:true,opacity:0,depthWrite:false,color:W.night?0x9a98b0:0xe8e2d6}));s.visible=false;W.scene.add(s);G.smoke.push({s,t:0});}
 if(mode==='race'){
  const R=W.route,a=R.pts[0],b=R.pts[1],dx=Math.sign(b[0]-a[0]),dz=Math.sign(b[1]-a[1]),h=Math.atan2(dx,dz),px=-dz,pz=dx;
  const names=[...RIVALS].sort(()=>Math.random()-.5);const others=CARS.map((_,i)=>i).filter(i=>i!==save.car).sort(()=>Math.random()-.5).slice(0,3);
  const grid=[[22,-3.5],[22,3.5],[32,-3.5],[32,3.5]],pSlot=1;
  others.forEach((ci,k)=>{const rd=CARS[ci],ccol=rd.colors[Math.floor(Math.random()*4)];const r=makeCar(rd,carOpts(ci,{c:0,rim:0,sp:rd.spoiler===1?3:rd.spoiler,neon:0,st:rd.st,liv:rd.lv[0],lc:rd.lv[1],kit:1}),'rival',cf.stage);
   r.name=names[k];r.skill=[.99,.95,.92][k];r.lane=(k-1)*2.6;setStats(r,0,1);r.top=p.top*r.skill;r.acc=p.acc*r.skill;r.grip=Math.max(r.grip,p.grip);r.steerMax=Math.max(r.steerMax,p.steerMax);G.cars.push(r);});
  G.cars.forEach((c,k)=>{const slot=grid[k===0?pSlot:(k<=pSlot?k-1:k)];c.x=a[0]+dx*slot[0]+px*slot[1];c.z=a[1]+dz*slot[0]+pz*slot[1];c.h=h;c.t=1;c.lap=0;c.fin=null;});
  G.racers=[...G.cars];G.trafficN=9;for(let k=0;k<G.trafficN;k++)spawnTraffic();
  $('raceBox').classList.remove('hide');$('stand').classList.remove('hide');$('pur').classList.add('hide');
 }else{
  const [si,sj]=W.M.spawn;p.x=si*S;p.z=sj*S+20;p.h=0;
  for(let k=0;k<2;k++)spawnPolice(true);
  G.racers=[p];G.trafficN=16;for(let k=0;k<G.trafficN;k++)spawnTraffic();
  G.state='go';G.count=0;$('raceBox').classList.add('hide');$('stand').classList.add('hide');$('pur').classList.remove('hide');
  showMsg('ORLA LIVRE','Passe rápido perto de uma viatura para começar a perseguição',4);if(W.key==='serra')$('msg').firstChild.textContent='NOITE PROCURADA';
 }
 const e=AU.eng;if(e){e.o1.type=d.cyl?'sawtooth':'sine';e.o2.type=d.cyl?(d.id==='raiden'?'sawtooth':'square'):'triangle';e.sh.curve=dcurve(d.cyl===8?9:d.cyl===12?2.5:d.cyl===6?5:d.cyl?4:1);e.amb.gain.value=mapKey==='porto'?.05:.02;e.ambL.gain.value=mapKey==='porto'?.035:0;e.rain.gain.value=W.night?.05:0;}
 G.baseFilter=W.night?'saturate(1.18) contrast(1.08)':'sepia(.3) saturate(1.35) contrast(1.07) hue-rotate(-8deg)';cv.style.filter=G.baseFilter;$('warn').classList.add('hide');
 $('count').textContent='';state='game';paused=false;show(null);$('hud').classList.remove('hide');$('touch').classList.toggle('hide',!isTouch);document.body.classList.toggle('touch',isTouch);
 $('tips').innerHTML=PAD.g?PADTIPS:KBTIPS;$('tips').style.opacity=1;setTimeout(()=>{$('tips').style.opacity=0;},9000);
 playSong(W.M.song);AU.heat=0;
 placeCam(true);
}

function popTag(t){const e=$('tag');e.textContent=t;e.classList.remove('on');void e.offsetWidth;e.classList.add('on');}
function setSlow(on){G.slowOn=on;cv.style.filter=G.baseFilter+(on?' saturate(.45) contrast(1.2)':'');if(AU.slowF)AU.slowF.frequency.setTargetAtTime(on?1100:20000,AU.ctx.currentTime,.08);sfxBurst('lowpass',on?260:500,.25,.4);}
function showMsg(t,sub,dur=2){const m=$('msg');m.innerHTML='';m.append(document.createTextNode(t));if(sub){const s=document.createElement('small');s.textContent=sub;m.append(s);}m.style.opacity=1;G.msgT=dur;}

function resetPlayer(){const p=G.player;let x,z,h;
 if(G.mode==='race'){const R=W.route,pv=R.pts[(p.t-1+R.n)%R.n],nx=R.pts[p.t%R.n];x=pv[0];z=pv[1];h=Math.atan2(Math.sign(nx[0]-pv[0]),Math.sign(nx[1]-pv[1]));}
 else{const i=clamp(Math.round(p.x/S),0,W.N),j=clamp(Math.round(p.z/S),0,W.Mz);x=i*S;z=j*S;h=p.h;h=Math.round(h/(Math.PI/2))*(Math.PI/2);}
 p.x=x;p.z=z;p.h=h;p.vx=p.vz=0;G.skid.last.clear();}

/* polícia e trânsito */
function farIntersection(minD,maxD){const p=G.player;for(let k=0;k<60;k++){const i=Math.floor(Math.random()*(W.N+1)),j=Math.floor(Math.random()*(W.Mz+1)),d=Math.hypot(i*S-p.x,j*S-p.z);if(d>minD&&d<maxD)return[i,j];}return[0,0];}
function spawnPolice(patrol){const [i,j]=farIntersection(patrol?120:140,patrol?600:300);const c=makeCar(COP,{paint:'#111318',rim:'#9a9da2',sp:0,cop:true},'police');c.mass=1800;c.x=i*S;c.z=j*S;c.h=Math.random()*Math.PI*2;
 c.top=(patrol?250:290)/3.6/DS*(W.key==='serra'?1.05:1);c.acc=8.5;c.grip=8.6;c.steerMax=2.4;c.patrol=patrol;c.tgt=[i,j];G.police.push(c);G.cars.push(c);return c;}
function spawnTraffic(){const p=G.player;let a,b;
 if(W.redgeList){for(let k=0;k<40;k++){const e=pick(W.redgeList),f=Math.random()<.5;a=f?e[0]:e[1];b=f?e[1]:e[0];if(Math.hypot(a[0]*S-p.x,a[1]*S-p.z)>120)break;}}
 else{const [i,j]=farIntersection(60,700),dirs=[[1,0],[-1,0],[0,1],[0,-1]].filter(([x,y])=>i+x>=0&&i+x<=W.N&&j+y>=0&&j+y<=W.Mz),dd=pick(dirs);a=[i,j];b=[i+dd[0],j+dd[1]];}
 const r=Math.random(),d=r<.17?TRUCK:r<.3?VAN:r<.5?SUV:r<.72?HATCH:SEDAN,isT=d===TRUCK;
 const c=makeCar(d,{paint:isT?pick(['#e8e4dc','#c0392b','#1f5aa8','#e0a020','#2e7d4f']):pick(['#8a8f96','#3b4a5c','#a33','#e8e4dc','#2d5a3a','#c9a227','#222','#6b3a2a','#5a6e8a','#d8d8d8']),rim:'#888',sp:0},'traffic');
 c.mass=isT?7000:(d===VAN||d===SUV)?1900:1400;c.prad=isT?2.6:null;
 c.rail={a,b,t:Math.random()*.7,spd:isT?rnd(7,9.5):rnd(9,13)};c.lane=isT?3.6:rnd(2.6,6);G.traffic.push(c);G.cars.push(c);railPos(c,0,true);}
function railPos(c,dt,snap){const r=c.rail;r.t+=r.spd*dt/S;if(r.t>=1){const [i,j]=r.b,back=[r.a[0]-i,r.a[1]-j];let ds=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>i+a>=0&&i+a<=W.N&&j+b>=0&&j+b<=W.Mz&&!(a===back[0]&&b===back[1])&&(!W.redges||W.redges.has(i+','+j+'>'+(i+a)+','+(j+b))));if(!ds.length)ds=[back];const d=pick(ds);r.a=[i,j];r.b=[i+d[0],j+d[1]];r.t=0;}
 const ax=r.a[0]*S,az=r.a[1]*S,bx=r.b[0]*S,bz=r.b[1]*S,dx=Math.sign(bx-ax),dz=Math.sign(bz-az),x=lerp(ax,bx,r.t)-dz*c.lane,z=lerp(az,bz,r.t)+dx*c.lane,h=Math.atan2(dx,dz);
 if(snap){c.x=x;c.z=z;c.h=h;}else{const k=1-Math.exp(-dt*5);const ox=c.x,oz=c.z;c.x+=(x-c.x)*k;c.z+=(z-c.z)*k;c.h+=wrapA(h-c.h)*k;c.vx=(c.x-ox)/Math.max(dt,1e-4);c.vz=(c.z-oz)/Math.max(dt,1e-4);c.vf=r.spd;}}

function startPursuit(){G.pursuit=true;G.heat=Math.max(1,G.heat);G.pTime=0;G.evade=0;G.bust=0;showMsg('PERSEGUIÇÃO!','A polícia está atrás de você',2);sfxBeep(520,.25);radio(pick(['Central, suspeito em alta velocidade, iniciando perseguição!','Todas as unidades, veículo suspeito na área!']));}
function endPursuit(ok){const p=G.player;G.pursuit=false;AU.heat=0;if(AU.layer)AU.layer.gain.value=0;
 if(ok){save.money+=G.bounty;persist();sfxCash();showMsg('EVADIDO!','+'+fmt(G.bounty)+' na conta',3.5);radio('Perdemos o suspeito de vista. Encerrando buscas.');}
 else{p.vx=p.vz=0;showMsg('PRESO!','A recompensa foi perdida',3.5);sfxBeep(220,.5);radio('Suspeito detido. Perseguição encerrada.');}
 G.bounty=0;G.heat=0;G.bust=0;G.evade=0;G.lastHeat=0;
 for(const c of G.police.slice()){if(!c.patrol){removeCar(c);}}G.police=G.police.filter(c=>c.alive);G.cars=G.cars.filter(c=>c.alive);
 while(G.police.length<2)spawnPolice(true);if(!ok)resetPlayer();}

/* IA */
function aiRacer(c,dt){const R=W.route,tg=R.pts[c.t%R.n],pv=R.pts[(c.t-1+R.n)%R.n],nx=R.pts[(c.t+1)%R.n];
 const sx=Math.sign(tg[0]-pv[0]),sz=Math.sign(tg[1]-pv[1]),ox=-sz*c.lane,oz=sx*c.lane,av=avoid(c),tx=tg[0]+ox+av[0],tz=tg[1]+oz+av[1];
 const dx=tx-c.x,dz=tz-c.z,dist=Math.hypot(dx,dz),des=Math.atan2(dx,dz),diff=wrapA(des-c.h);
 c.st=clamp(diff*2.4,-1,1);
 const ix=Math.sign(nx[0]-tg[0]),iz=Math.sign(nx[1]-tg[1]),turn=1-(sx*ix+sz*iz);
 const vc=turn>.5?21.5*c.skill+(c.def.grip-7)*.8:c.top;const need=Math.sqrt(vc*vc+2*22*Math.max(0,dist-8));
 let thr=1,brk=0;if(c.vf>need){thr=0;brk=clamp((c.vf-need)/6,.3,1);}if(Math.abs(diff)>1.2&&c.vf>14){thr=0;brk=.6;}
 // elástico
 const pr=progress(c),pp=progress(G.player),gap=pr-pp;const band=clamp(1-gap/1500,.86,1.1);c.top=G.player.top*c.skill*band;
 c.nitroOn=c.nitro>.4&&dist>140&&Math.abs(diff)<.15&&gap<200;
 if(c.ai.rev>0){c.ai.rev-=dt;thr=0;brk=1;c.st=-c.st;}
 else if(Math.abs(c.vf)<1.5&&G.state==='go'){c.ai.stuck=(c.ai.stuck||0)+dt;if(c.ai.stuck>1.2){c.ai.rev=1.1;c.ai.stuck=0;c.ai.fails=(c.ai.fails||0)+1;if(c.ai.fails>3){c.x=pv[0];c.z=pv[1];c.h=Math.atan2(sx,sz);c.vx=c.vz=0;c.ai.fails=0;}}}else c.ai.stuck=0;
 c.thr=thr;c.brk=brk;c.hand=false;}
function avoid(c){const fx=Math.sin(c.h),fz=Math.cos(c.h),lx=Math.cos(c.h),lz=-Math.sin(c.h);for(const o of G.traffic){const ox=o.x-c.x,oz=o.z-c.z,f=ox*fx+oz*fz;if(f<2||f>30)continue;const l=ox*lx+oz*lz;if(Math.abs(l)<2.8){const sd=l>0?-1:1;return[lx*sd*4,lz*sd*4];}}return[0,0];}
function progress(c){const R=W.route,tg=R.pts[c.t%R.n];return c.lap*R.len+R.cum[c.t]-Math.hypot(tg[0]-c.x,tg[1]-c.z);}
function checkpoint(c,rad){const R=W.route,tg=R.pts[c.t%R.n];if(Math.hypot(tg[0]-c.x,tg[1]-c.z)<rad){if(c.t===R.n){c.lap++;c.t=1;if(c.lap>=R.laps&&!c.fin)c.fin=G.time;return'lap';}c.t++;return'cp';}return null;}

function aiPolice(c,dt){const p=G.player;if(c.dead){c.thr=0;c.brk=1;c.st=0;c.dead+=dt;return;}
 const dpx=p.x-c.x,dpz=p.z-c.z,dp=Math.hypot(dpx,dpz);let tx,tz;
 if(G.pursuit&&!c.patrol||G.pursuit&&dp<160){c.patrol=false;
  const sameRoad=(Math.abs(p.x-c.x)<RW*.6&&Math.abs(Math.round(c.x/S)*S-c.x)<RW/2)||(Math.abs(p.z-c.z)<RW*.6&&Math.abs(Math.round(c.z/S)*S-c.z)<RW/2);
  if(dp<45||sameRoad&&dp<220){tx=p.x+p.vx*.35;tz=p.z+p.vz*.35;c.tgt=null;}
  else{const ci=Math.round(c.x/S),cj=Math.round(c.z/S);if(!c.tgt||Math.hypot(c.tgt[0]*S-c.x,c.tgt[1]*S-c.z)<10){const lp=G.lastSeen||[p.x,p.z],pi=Math.round(lp[0]/S),pj=Math.round(lp[1]/S),di=pi-ci,dj=pj-cj;let ni=ci,nj=cj;if(!di&&!dj){ni=ci;nj=cj;}else if(Math.abs(di)>=Math.abs(dj))ni+=Math.sign(di);else nj+=Math.sign(dj);c.tgt=[clamp(ni,0,W.N),clamp(nj,0,W.Mz)];}tx=c.tgt[0]*S;tz=c.tgt[1]*S;}
 }else{if(!c.tgt||Math.hypot(c.tgt[0]*S-c.x,c.tgt[1]*S-c.z)<10){const ci=Math.round(c.x/S),cj=Math.round(c.z/S),ds=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>ci+a>=0&&ci+a<=W.N&&cj+b>=0&&cj+b<=W.Mz),d=pick(ds);c.tgt=[ci+d[0],cj+d[1]];}tx=c.tgt[0]*S;tz=c.tgt[1]*S;}
 const dx=tx-c.x,dz=tz-c.z,des=Math.atan2(dx,dz),diff=wrapA(des-c.h);c.st=clamp(diff*2.6,-1,1);
 const dist=Math.hypot(dx,dz);let lim=c.patrol?13:c.top;if(c.tgt)lim=Math.min(lim,17+dist*.45);else if(Math.abs(diff)>.35)lim=Math.min(lim,23);let thr=c.vf<lim?1:0,brk=c.vf>lim+3?clamp((c.vf-lim)/8,.2,1):0;if(Math.abs(diff)>.8&&c.vf>16){thr=.2;brk=.7;}if(Math.abs(diff)>2.3&&c.vf<6){c.st=-c.st;thr=0;brk=1;}
 if(dp<10&&!c.patrol){const ps=Math.hypot(p.vx,p.vz);if(c.vf>ps+2){thr=0;brk=.6;}}
 c.nitroOn=!c.patrol&&dp>60&&Math.abs(diff)<.2;
 if(c.ai.rev>0){c.ai.rev-=dt;thr=0;brk=1;c.st=-c.st;}else if(Math.abs(c.vf)<1.2){c.ai.stuck=(c.ai.stuck||0)+dt;if(c.ai.stuck>1.4){c.ai.rev=1;c.ai.stuck=0;}}else c.ai.stuck=0;
 c.thr=thr;c.brk=brk;}

/* ================= MARCAS DE PNEU ================= */
class Skids{constructor(sc){this.max=900;this.pos=new Float32Array(this.max*12);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(this.pos,3));const idx=[];for(let i=0;i<this.max;i++){const v=i*4;idx.push(v,v+1,v+2,v,v+2,v+3);}g.setIndex(idx);this.g=g;this.k=0;
 this.mesh=new T.Mesh(g,new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3}));this.mesh.frustumCulled=false;sc.add(this.mesh);this.last=new Map();}
 add(id,x,z){const L=this.last.get(id);this.last.set(id,[x,z]);if(!L)return;const ex=x-L[0],ez=z-L[1],len=Math.hypot(ex,ez);if(len<.08||len>4)return;const px=-ez/len*.14,pz=ex/len*.14,y=.04;
  this.pos.set([L[0]-px,y,L[1]-pz,L[0]+px,y,L[1]+pz,x+px,y,z+pz,x-px,y,z-pz],this.k*12);this.k=(this.k+1)%this.max;this.g.attributes.position.needsUpdate=true;}
 cut(id){this.last.delete(id);}}

class Sparks{constructor(sc){this.n=260;this.p=new Float32Array(this.n*3);this.c=new Float32Array(this.n*3);this.v=new Float32Array(this.n*3);this.l=new Float32Array(this.n);this.k=0;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(this.p,3));g.setAttribute('color',new T.BufferAttribute(this.c,3));this.g=g;
 this.pts=new T.Points(g,new T.PointsMaterial({size:.35,vertexColors:true,map:TX.glow,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));this.pts.frustumCulled=false;sc.add(this.pts);}
 emit(x,y,z,n,vx,vz){for(let i=0;i<n;i++){const k=this.k;this.k=(k+1)%this.n;this.p[k*3]=x;this.p[k*3+1]=y;this.p[k*3+2]=z;this.v[k*3]=vx*.5+rnd(-5,5);this.v[k*3+1]=rnd(1,5);this.v[k*3+2]=vz*.5+rnd(-5,5);this.l[k]=rnd(.3,.7);}}
 update(dt){for(let k=0;k<this.n;k++){const i=k*3;if(this.l[k]<=0){this.c[i]=this.c[i+1]=this.c[i+2]=0;continue;}this.l[k]-=dt;this.v[i+1]-=18*dt;this.p[i]+=this.v[i]*dt;this.p[i+1]=Math.max(.05,this.p[i+1]+this.v[i+1]*dt);this.p[i+2]+=this.v[i+2]*dt;const a=Math.max(0,this.l[k]*1.8);this.c[i]=a;this.c[i+1]=a*.6;this.c[i+2]=a*.2;}this.g.attributes.position.needsUpdate=true;this.g.attributes.color.needsUpdate=true;}}

/* ================= ATUALIZAÇÃO ================= */
function inputs(){const k=keysDown,p=G.player,P=PAD.state;
 const l=k.KeyA||k.ArrowLeft||touch.left,r=k.KeyD||k.ArrowRight||touch.right;
 p.st=(l||r)?(l?1:0)-(r?1:0):(P?-P.steer:0);
 p.thr=Math.max((k.KeyW||k.ArrowUp||touch.gas)?1:0,P?P.gas:0);p.brk=Math.max((k.KeyS||k.ArrowDown||touch.brake)?1:0,P?P.brake:0);p.hand=!!(k.Space||touch.hand||(P&&P.hand));
 const wn=!!(k.ShiftLeft||k.ShiftRight||k.KeyN||touch.nitro||(P&&P.nitro))&&p.thr>0;if(wn&&!p.nitroOn&&p.nitro>.05)rumble(.25,.6,260);p.nitroOn=wn;
 const ws=!!(k.KeyE||touch.slow||(P&&P.slow))&&G.slow>.05&&G.state==='go';if(ws!==G.slowOn)setSlow(ws);}

function update(rdt){const dt=G.slowOn?rdt*.42:rdt;if(G.slowOn){G.slow=Math.max(0,G.slow-rdt*.16);if(G.slow<=0)setSlow(false);}else G.slow=Math.min(1,G.slow+rdt*.025);
 G.time+=G.state==='go'?dt:0;
 const p=G.player;
 if(G.state==='count'){G.count-=dt;const n=Math.ceil(G.count-.6);const el=$('count');const txt=n>0?String(n):(G.count>0?'VAI!':'');if(el.textContent!==txt){el.textContent=txt;if(n>0){sfxBeep(440,.18);rumble(.1,.2,80);}else if(txt){sfxBeep(880,.4);rumble(.4,.4,220);}}
  if(G.count<=.6&&G.state==='count'){G.state='go';}}
 if(G.state==='go'&&$('count').textContent&&G.count<=0)$('count').textContent='';
 if(G.count>-1)G.count-=G.state==='go'?dt:0;
 if(G.state!=='done')inputs();else{p.thr=0;p.brk=.4;p.st=0;p.nitroOn=false;p.hand=false;}
 const frozen=G.state==='count';
 for(const c of G.cars){if(c===p)continue;if(c.kind==='rival')aiRacer(c,dt);else if(c.kind==='police')aiPolice(c,dt);}
 // física em subpassos
 const N=3,h=dt/N;
 for(let s=0;s<N;s++){
  for(const c of G.cars){if(frozen){c.vx=c.vz=0;continue;}
   if(c.kind==='traffic'){if(c.rail){railPos(c,h);continue;}c.thr=0;c.brk=.6;c.st=0;}
   if(c.fixed)continue;stepCar(c,h);collideStatic(c);}
  if(!frozen)collidePairs(G.cars);}
 // trânsito solto volta ao trilho
 for(const c of G.traffic){if(!c.rail){c.looseT-=dt;if(c.looseT<0&&Math.hypot(c.x-p.x,c.z-p.z)>120){removeCar(c);}}}
 if(G.traffic.some(c=>!c.alive)){G.traffic=G.traffic.filter(c=>c.alive);G.cars=G.cars.filter(c=>c.alive);while(G.traffic.length<G.trafficN)spawnTraffic();}
 if(G.state==='go'){const sp=Math.abs(p.vf);for(const c of G.traffic){const dd=Math.hypot(c.x-p.x,c.z-p.z);if(dd>14){c.nm=false;continue;}if(!c.nm&&c.rail&&dd<3.7&&sp>24){c.nm=true;p.nitro=Math.min(1,p.nitro+.15);if(G.mode==='free'){save.money+=150;}popTag('QUASE! +nitro');sfxBeep(1320,.05);}}}
 if(G.mode==='race')raceLogic(dt);else pursuitLogic(dt);
 visuals(dt);
 for(const f of W.anim)f(G.time+performance.now()/1000,dt);
 placeCam(false,rdt);
 hud(rdt);
 audioUpdate(dt);
 if(G.msgT>0){G.msgT-=dt;if(G.msgT<=0)$('msg').style.opacity=0;}
}

function raceLogic(dt){const R=W.route,p=G.player;
 if(G.state==='go'){for(const c of G.racers){const r=checkpoint(c,c===p?16:9);if(c===p&&r){sfxBeep(r==='lap'?990:740,.08);if(r==='lap'){if(p.lap>=R.laps)finishRace();else showMsg(p.lap===R.laps-1?'VOLTA FINAL':'VOLTA '+(p.lap+1),null,1.6);}}}}
 const tg=R.pts[p.t%R.n],pv=R.pts[(p.t-1+R.n)%R.n],nx=R.pts[(p.t+1)%R.n],ix=Math.sign(nx[0]-tg[0]),iz=Math.sign(nx[1]-tg[1]);
 const px=-iz,pz=ix;W.beacons[0].position.set(tg[0]+px*(RW/2+1)+ix*(RW/2+2),20,tg[1]+pz*(RW/2+1)+iz*(RW/2+2));W.beacons[1].position.set(tg[0]-px*(RW/2+1)+ix*(RW/2+2),20,tg[1]-pz*(RW/2+1)+iz*(RW/2+2));
 W.beaconMat.color.set(p.t===R.n&&p.lap===R.laps-1?0x3dff7a:0xff9a2a);
 const wx=tg[0]-p.x,wz=tg[1]-p.z,wl=Math.hypot(wx,wz)||1,dot=(Math.sin(p.h)*wx+Math.cos(p.h)*wz)/wl;G.ww=(dot<-.4&&Math.abs(p.vf)>5&&wl>25&&G.state==='go')?(G.ww||0)+dt:0;$('warn').classList.toggle('hide',G.ww<1);}
function finishRace(){const p=G.player;G.state='done';const order=[...G.racers].sort((a,b)=>(a.fin??1e9)-(b.fin??1e9)||progress(b)-progress(a));const place=order.indexOf(p);const prize=W.M.prize[place]||0;save.money+=prize;persist();
 showMsg(place===0?'VITÓRIA!':(place+1)+'º LUGAR',prize?'+'+fmt(prize):'',3);if(prize)sfxCash();
 setTimeout(()=>{if(!G)return;$('resTitle').textContent=place===0?'VITÓRIA!':(place+1)+'º LUGAR';
  const ft=t=>t==null?'em corrida':Math.floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0');
  $('resBody').innerHTML=`<p>${W.M.race.name} · ${W.M.name}</p><table>${order.map((c,i)=>`<tr class="${c===p?'me':''}"><td>${i+1}º</td><td>${c.name}</td><td>${c.def.name}</td><td>${ft(c.fin)}</td></tr>`).join('')}</table><p>Prêmio: <b>${fmt(prize)}</b> · Saldo: <b>${fmt(save.money)}</b></p>`;
  show('result');},3200);}

function pursuitLogic(dt){const p=G.player,spd=Math.abs(p.vf)*3.6*DS;
 let near=1e9;for(const c of G.police){if(c.dead)continue;const d=Math.hypot(c.x-p.x,c.z-p.z);near=Math.min(near,d);if(!G.pursuit&&d<48&&spd>115)startPursuit();}
 // viaturas destruídas
 for(const c of G.police){if(!c.dead&&c.health<=0){c.dead=.01;G.wrecked++;G.bounty+=2500;showMsg('VIATURA FORA DE AÇÃO','+$2.500',1.6);sfxThud(.8);radio('Unidade fora de ação! Repito, unidade fora de ação!');}if(c.dead>8){removeCar(c);}}
 if(G.police.some(c=>!c.alive)){G.police=G.police.filter(c=>c.alive);G.cars=G.cars.filter(c=>c.alive);}
 if(!G.pursuit){AU.heat=0;return;}
 G.pTime+=dt;G.heat=Math.min(5,1+Math.floor(G.pTime/30)+Math.floor(G.wrecked/3));if(G.heat>G.lastHeat){if(G.lastHeat>0){showMsg('NÍVEL '+G.heat,'Mais viaturas a caminho',1.6);radio('Central, suspeito perigoso, nível '+G.heat+'. Solicito reforço!');}G.lastHeat=G.heat;}
 AU.heat=G.heat;if(AU.layer)AU.layer.gain.setTargetAtTime(.25+G.heat*.12,AU.ctx.currentTime,.5);
 G.bounty+=dt*60*G.heat;
 const want=[0,2,3,4,5,6][G.heat]+(W.key==='serra'?1:0);const active=G.police.filter(c=>!c.dead).length;
 G.spawnT-=dt;if(active<want&&G.spawnT<0){spawnPolice(false);G.spawnT=4;}
 // bloqueio
 G.rbT-=dt;if(G.heat>=3&&G.rbT<0&&spd>60){G.rbT=32;roadblock();}
 const seen=near<115;if(seen)G.lastSeen=[p.x,p.z];
 if(spd<14&&near<15)G.bust=Math.min(1,G.bust+dt/3.5);else G.bust=Math.max(0,G.bust-dt/2);
 if(!seen)G.evade=Math.min(1,G.evade+dt/9);else G.evade=Math.max(0,G.evade-dt/1.5);
 $('purState').textContent=G.bust>.05?'Cercado!':!seen?'Fugindo…':'Em perseguição';
 if(G.bust>=1)endPursuit(false);else if(G.evade>=1)endPursuit(true);}
function roadblock(){const p=G.player,sh=Math.sin(p.h),ch=Math.cos(p.h);let i=Math.round(p.x/S),j=Math.round(p.z/S);const ax=Math.abs(sh)>Math.abs(ch);const dx=ax?Math.sign(sh):0,dz=ax?0:Math.sign(ch);i+=dx*2;j+=dz*2;if(i<0||j<0||i>W.N||j>W.Mz)return;
 for(const s of[-1,1]){const c=makeCar(COP,{paint:'#111318',rim:'#9a9da2',sp:0,cop:true},'police');c.x=i*S+(dz?s*4.2:0)-dx*6;c.z=j*S+(dx?s*4.2:0)-dz*6;c.h=Math.atan2(dx,dz)+Math.PI/2+s*.3;c.fixed=true;c.mass=9000;c.patrol=false;c.top=0;c.health=60;G.police.push(c);G.cars.push(c);c.rb=true;}
 showMsg('BLOQUEIO À FRENTE','Passe pelo vão entre as viaturas',1.8);radio('Bloqueio montado à frente, unidades em posição!');}

const v3=new T.Vector3();
function visuals(dt){const p=G.player,t=performance.now()/1000;
 for(const c of G.cars){const m=c.m;m.root.position.set(c.x,0,c.z);m.root.rotation.y=c.h;
  c.roll=lerp(c.roll,clamp(-(c.latA||0)*.006,-.07,.07),dt*6);c.pitch=lerp(c.pitch,clamp((c.lonA||0)*-.004,-.05,.05),dt*6);m.body.rotation.set(c.pitch,0,c.roll);
  c.wspin+=(c.vf||0)*dt/c.def.R;for(const w of m.wheels){w.spin.rotation.x=c.wspin;if(w.front)w.st.rotation.y=(c.stv||0)*.5;}
  m.tailM.color.setHex(c.brk>0&&(c.vf||0)>.5?0xff2020:(W.night?0x9a1010:0x6a0808));
  const brk=c.brk>0&&(c.vf||0)>.5;m.tgM.opacity=brk?(W.night?1:.75):(W.night?.45:0);
  if(c.bfT>0)c.bfT-=dt;if(c.crk>0){c.crk-=dt;if(Math.random()<dt*12){c.bfT=.05;if(c===p)sfxPop(.18);}}for(const f of m.bfl){f.visible=c.bfT>0;if(f.visible)f.scale.set(.9,.9,.4+Math.random()*.7);}
  const fl=c.nitroOn&&c.nitro>.01&&c.thr>0;for(const f of m.flames){f.visible=fl;if(fl)f.scale.set(1,1,.7+Math.random()*.7);}
  if(m.bar){const on=c.kind==='police'&&!c.dead&&(G.pursuit||c.rb);const ph=(t*7|0)%2;m.bar.r.color.setHex(on&&ph?0xff2030:0x400808);m.bar.b.color.setHex(on&&!ph?0x2050ff:0x081040);m.bar.sr.material.opacity=on&&ph?1:0;m.bar.sb.material.opacity=on&&!ph?1:0;m.bar.gm.opacity=on?.5:0;m.bar.gm.color.setHex(ph?0xff2030:0x2050ff);}
  if(c.dead&&Math.random()<dt*8)puff(c.x,1.2,c.z,2.5);
  // fumaça e marcas
  if(c.kind==='player'||c.kind==='rival'||c.kind==='police'){const slide=c.slip>4.5||(c.hand&&Math.abs(c.vf)>8);const sh=Math.sin(c.h),ch=Math.cos(c.h);
   for(const s of[-1,1]){const wx=c.x-sh*c.def.wb/2+ch*s*(c.def.W/2-.15),wz=c.z-ch*c.def.wb/2-sh*s*(c.def.W/2-.15),id=c.m.root.id*2+(s>0?1:0);
    if(slide){G.skid.add(id,wx,wz);if(Math.random()<dt*(c===p?22:10))puff(wx,.4,wz,1);}else G.skid.cut(id);}}}
 for(const s of G.smoke){if(!s.s.visible)continue;s.t+=dt;const k=s.t/s.life;if(k>=1){s.s.visible=false;continue;}s.s.position.y+=dt*.8;const sc=s.size*(1+k*2.5);s.s.scale.set(sc,sc,1);s.s.material.opacity=(1-k)*.45;}
 const sun=W.sun;sun.position.set(p.x+W.sunDir.x*200,W.sunDir.y*200+40,p.z+W.sunDir.z*200);sun.target.position.set(p.x,0,p.z);
 W.sky.position.copy(cam.position);W.sky.material.uniforms.tm.value=t;if(W.glare)W.glare.position.copy(cam.position).addScaledVector(W.sunDir,1500);if(G.sparks)G.sparks.update(dt);}
function puff(x,y,z,size){const s=G.smoke.find(q=>!q.s.visible);if(!s)return;s.s.visible=true;s.s.position.set(x,y,z);s.t=0;s.life=rnd(.9,1.5);s.size=size;}

function placeCam(snap,dt=.016){const p=G.player,sp=Math.abs(p.vf||0),ratio=clamp(sp/p.top,0,1.3);
 const vsp=Math.hypot(p.vx,p.vz),slipA=vsp>8&&p.vf>0&&G.camMode!==2?clamp(wrapA(Math.atan2(p.vx,p.vz)-p.h),-.7,.7)*.5:0,want=p.h+slipA;const camH=snap?p.h:G.camH+wrapA(want-G.camH)*(1-Math.exp(-dt*(G.camMode===2?20:5.5)));G.camH=camH;
 const sh=Math.sin(camH),ch=Math.cos(camH);let dist,height,look;
 if(G.camMode===0){dist=6.6+ratio*1.6;height=2.3;look=1.1;}else if(G.camMode===1){dist=10+ratio*2;height=3.8;look=1.3;}else{dist=-.4;height=1.25;look=1.1;}
 v3.set(p.x-sh*dist,height,p.z-ch*dist);
 if(G.state==='count'&&G.mode==='race'){const a=G.count*.9;v3.set(p.x+Math.sin(p.h+a)*9,2.6+G.count*.5,p.z+Math.cos(p.h+a)*9);}
 if(snap)G.camPos.copy(v3);else G.camPos.lerp(v3,G.camMode===2?1:1-Math.exp(-dt*9));
 cam.position.copy(G.camPos);
 if(G.shake>0){G.shake=Math.max(0,G.shake-dt*2.5);cam.position.x+=(Math.random()-.5)*G.shake*.5;cam.position.y+=(Math.random()-.5)*G.shake*.4;}
 if(p.nitroOn&&p.nitro>.01){cam.position.x+=(Math.random()-.5)*.06;cam.position.y+=(Math.random()-.5)*.05;}
 cam.lookAt(p.x+Math.sin(p.h)*4,look,p.z+Math.cos(p.h)*4);
 const fov=62+ratio*13+(p.nitroOn&&p.nitro>.01?9:0);cam.fov=lerp(cam.fov,fov,snap?1:dt*4);cam.updateProjectionMatrix();}

/* ================= HUD ================= */
const tc=$('tach').getContext('2d'),mc=$('mini').getContext('2d');
function hud(dt){const p=G.player,kmh=Math.abs(p.vf)*3.6*DS;
 // conta-giros
 const w=230,cx=115,cy=118,r=100;tc.clearRect(0,0,w,w);
 tc.fillStyle='rgba(10,10,12,.72)';tc.beginPath();tc.arc(cx,cy,r+6,0,Math.PI*2);tc.fill();
 const red=p.def.red||7000,maxR=p.def.cyl?Math.ceil(red/1000)+1:16,a0=Math.PI*.75,a1=Math.PI*2.25,ang=v=>a0+(a1-a0)*v;
 tc.lineWidth=7;tc.strokeStyle='rgba(255,255,255,.12)';tc.beginPath();tc.arc(cx,cy,r-6,a0,a1);tc.stroke();
 tc.strokeStyle='#ff3344';tc.beginPath();tc.arc(cx,cy,r-6,ang(red/1000/maxR),a1);tc.stroke();
 tc.fillStyle='#ddd';tc.font='500 19px Teko';tc.textAlign='center';tc.textBaseline='middle';
 for(let k=0;k<=maxR;k+=p.def.cyl?1:2){const a=ang(k/maxR);tc.fillRect(0,0,0,0);tc.save();tc.translate(cx,cy);tc.rotate(a);tc.fillStyle=k>=red/1000?'#ff5566':'#eee';tc.fillRect(r-14,-1.5,9,3);tc.restore();tc.fillText(p.def.cyl?k:k*25,cx+Math.cos(a)*(r-28),cy+Math.sin(a)*(r-28));}
 const rv=p.def.cyl?p.rpm/1000/maxR:clamp(kmh/400,0,1),na=ang(rv);
 tc.strokeStyle='#ff8a1f';tc.lineWidth=4;tc.beginPath();tc.moveTo(cx-Math.cos(na)*12,cy-Math.sin(na)*12);tc.lineTo(cx+Math.cos(na)*(r-10),cy+Math.sin(na)*(r-10));tc.stroke();
 tc.fillStyle='#222';tc.beginPath();tc.arc(cx,cy,9,0,Math.PI*2);tc.fill();
 tc.fillStyle='#fff';tc.font='600 58px Teko';tc.fillText(Math.round(kmh),cx,cy+44);tc.font='500 16px Teko';tc.fillStyle='#bbb';tc.fillText('KM/H',cx,cy+72);
 tc.fillStyle='rgba(0,0,0,.6)';tc.fillRect(cx+30,cy-12,34,30);tc.fillStyle='#ffd23f';tc.font='600 30px Teko';tc.fillText(p.vf<-.5?'R':p.gear,cx+47,cy+5);
 tc.lineWidth=8;tc.strokeStyle='rgba(255,255,255,.1)';tc.beginPath();tc.arc(cx,cy,r+1,Math.PI*.8,Math.PI*.2,true);tc.stroke();
 tc.strokeStyle=p.def.cyl?'#2bb8ff':'#7affff';tc.beginPath();tc.arc(cx,cy,r+1,Math.PI*.8,Math.PI*.8-(Math.PI*.6)*p.nitro,true);tc.stroke();
 tc.fillStyle='#9fdcff';tc.font='500 14px Teko';tc.fillText(p.def.cyl?'NITRO':'SOBRECARGA',cx,cy+r-2);
 tc.fillStyle='rgba(255,255,255,.12)';tc.fillRect(cx-36,cy-58,72,5);tc.fillStyle=G.slowOn?'#ffffff':'#ffd23f';tc.fillRect(cx-36,cy-58,72*G.slow,5);tc.font='500 13px Teko';tc.fillStyle='#bbb';tc.fillText('E · LENTO',cx,cy-66);if(p.def.cyl&&p.rpm>(p.def.red||7000)*.9){tc.fillStyle='#ff3344';tc.beginPath();tc.arc(cx+47,cy-24,6,0,Math.PI*2);tc.fill();}
 // minimapa
 const m=mc,sc=.42,s=Math.sin(p.h),c=Math.cos(p.h),A=-c*sc,B=-s*sc,C=s*sc,D=-c*sc;m.setTransform(1,0,0,1,0,0);m.clearRect(0,0,190,190);
 m.save();m.beginPath();m.arc(95,95,95,0,Math.PI*2);m.clip();m.fillStyle=W.night?'rgba(20,14,30,.85)':'rgba(40,36,30,.82)';m.fillRect(0,0,190,190);
 m.setTransform(A,B,C,D,95-(A*p.x+C*p.z),95-(B*p.x+D*p.z));m.fillStyle=W.night?'#5a4a70':'#9a917f';
 for(let i=0;i<=W.N;i++)m.fillRect(i*S-RW/2,-RW/2,RW,W.Mz*S+RW);for(let j=0;j<=W.Mz;j++)m.fillRect(-RW/2,j*S-RW/2,W.N*S+RW,RW);
 if(W.key==='porto'){m.fillStyle='#2a7c9a';m.fillRect(W.N*S+20,-400,600,W.Mz*S+800);m.fillRect(-400,-40,W.N*S+1200,-600);}
 if(G.mode==='race'){const R=W.route;m.strokeStyle='#ffb02a';m.lineWidth=9;m.beginPath();R.pts.forEach((q,i)=>i?m.lineTo(q[0],q[1]):m.moveTo(q[0],q[1]));m.closePath();m.stroke();const tg=R.pts[p.t%R.n];m.fillStyle='#3dff7a';m.beginPath();m.arc(tg[0],tg[1],14,0,Math.PI*2);m.fill();}
 const bl=(performance.now()/150|0)%2;
 for(const o of G.cars){if(o===p)continue;let cl=o.kind==='rival'?'#ffd23f':o.kind==='police'?(o.dead?'#555':(G.pursuit||o.rb)?(bl?'#ff2a3a':'#2a6bff'):'#9ab'):'#ccc';if(o.kind==='traffic')continue;m.fillStyle=cl;m.beginPath();m.arc(o.x,o.z,o.kind==='police'?9:8,0,Math.PI*2);m.fill();}
 m.setTransform(1,0,0,1,0,0);m.fillStyle='#fff';m.beginPath();m.moveTo(95,85);m.lineTo(102,103);m.lineTo(95,99);m.lineTo(88,103);m.closePath();m.fill();m.restore();
 // corrida
 if(G.mode==='race'){const R=W.route,order=[...G.racers].sort((a,b)=>(a.fin??1e9)-(b.fin??1e9)||progress(b)-progress(a));$('pos').textContent=(order.indexOf(p)+1)+'/'+G.racers.length;$('lap').textContent='Volta '+Math.min(R.laps,p.lap+1)+'/'+R.laps;
  const t=G.time;$('rtime').textContent=Math.floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0');
  if(!G.hudT||(G.hudT-=dt)<0){G.hudT=.25;$('stand').innerHTML=order.map((c,i)=>`<div class="${c===p?'me':''}"><span>${i+1}.</span><span>${c.name}</span></div>`).join('');}}
 else{document.querySelectorAll('#heat i').forEach((e,i)=>e.classList.toggle('on',i<G.heat));$('bounty').textContent=fmt(G.bounty);$('wreck').textContent=G.wrecked;
  $('bust').style.left=(50-G.bust*50)+'%';$('evd').style.right=(50-G.evade*50)+'%';if(!G.pursuit)$('purState').textContent='Patrulha';}
 // linhas de velocidade
 fx.clearRect(0,0,fxc.width,fxc.height);
 if(W.flash>0){fx.fillStyle='rgba(210,220,255,.22)';fx.fillRect(0,0,fxc.width,fxc.height);}
 if(W.night){G.drops=G.drops||[];if(Math.random()<dt*6&&G.drops.length<26)G.drops.push({x:Math.random()*fxc.width,y:Math.random()*fxc.height*.8,r:rnd(6,16),l:1});for(const d of G.drops){d.l-=dt*.35;d.y+=dt*(14+Math.abs(p.vf)*.8);fx.strokeStyle=`rgba(220,230,255,${Math.max(0,d.l*.35)})`;fx.lineWidth=1.5;fx.beginPath();fx.arc(d.x,d.y,d.r,0,Math.PI*2);fx.stroke();fx.fillStyle=`rgba(200,210,240,${Math.max(0,d.l*.08)})`;fx.fill();}G.drops=G.drops.filter(d=>d.l>0);}
 const ratio=Math.abs(p.vf)/p.top,nit=p.nitroOn&&p.nitro>.01;
 if(ratio>.6||nit){const n=nit?36:Math.floor((ratio-.6)*50),W2=fxc.width/2,H2=fxc.height/2,dg=Math.hypot(W2,H2);fx.strokeStyle=nit?'rgba(170,210,255,.35)':'rgba(255,255,255,.18)';fx.lineWidth=2;fx.beginPath();for(let k=0;k<n;k++){const a=Math.random()*Math.PI*2,r0=dg*rnd(.55,.8),r1=r0+dg*rnd(.12,.3);fx.moveTo(W2+Math.cos(a)*r0,H2+Math.sin(a)*r0);fx.lineTo(W2+Math.cos(a)*r1,H2+Math.sin(a)*r1);}fx.stroke();}
}

function audioUpdate(){if(!AU.eng)return;const E=AU.eng,p=G.player,t=AU.ctx.currentTime,d=p.def,on=!paused&&state==='game';
 if(d.cyl){const f=p.rpm/60*d.cyl/2;E.o1.frequency.setTargetAtTime(f,t,.02);E.o2.frequency.setTargetAtTime(f*.5,t,.02);E.o3.frequency.setTargetAtTime(f*.25,t,.02);E.o4.frequency.setTargetAtTime(f*2,t,.02);E.rasp.f.frequency.setTargetAtTime(f*1.5,t,.03);E.rasp.gain.setTargetAtTime(on?p.thr*.07:0,t,.04);E.lp.frequency.setTargetAtTime(260+p.thr*1900+p.rpm*.16,t,.03);E.g.gain.setTargetAtTime(on?(.1+p.thr*.1):0,t,.04);}
 else{const f=110+Math.abs(p.vf)*7;E.o1.frequency.setTargetAtTime(f,t,.03);E.o2.frequency.setTargetAtTime(f*2.01,t,.03);E.o3.frequency.setTargetAtTime(f*.5,t,.03);E.o4.frequency.setTargetAtTime(f*3,t,.03);E.rasp.gain.setTargetAtTime(0,t,.05);E.lp.frequency.setTargetAtTime(3000,t,.05);E.g.gain.setTargetAtTime(on?(.05+p.thr*.06):0,t,.05);}
 E.tw.frequency.setTargetAtTime(1600+p.rpm*.35,t,.05);E.twg.gain.setTargetAtTime(on&&d.turbo?p.thr*Math.pow(p.rpm/(d.red||7000),2)*.025:0,t,.05);
 const slip=clamp((p.slip-3.5)/10,0,1);E.tire.gain.setTargetAtTime(on?slip*.22:0,t,.04);
 E.wind.gain.setTargetAtTime(on?Math.pow(clamp(Math.abs(p.vf)/p.top,0,1.2),2)*.12:0,t,.1);
 E.nit.gain.setTargetAtTime(on&&p.nitroOn&&p.nitro>.01?.28:0,t,.05);
 let near=1e9;for(const c of G.police)if(!c.dead&&(G.pursuit||c.rb))near=Math.min(near,Math.hypot(c.x-p.x,c.z-p.z));
 const wail=650+500*(.5+.5*Math.sin(performance.now()/1000*2.6));E.sir.frequency.setTargetAtTime(wail,t,.02);E.sirg.gain.setTargetAtTime(on?clamp(1-near/200,0,1)*.07:0,t,.1);
 let rn=null,rd=1e9;for(const c of G.cars){if(c===p||c.kind==='traffic'||c.dead)continue;const dd=Math.hypot(c.x-p.x,c.z-p.z);if(dd<rd){rd=dd;rn=c;}}
 if(rn&&rd<80){const dop=clamp(((rn.vx-p.vx)*(p.x-rn.x)+(rn.vz-p.vz)*(p.z-rn.z))/(rd*340+1e-3),-.2,.2),f=(rn.rpm||1500)/60*(rn.def.cyl||8)/2*(1+dop);E.r1.frequency.setTargetAtTime(clamp(f,30,1500),t,.05);E.rg.gain.setTargetAtTime(on?clamp(1-rd/80,0,1)*.07:0,t,.08);}else E.rg.gain.setTargetAtTime(0,t,.1);}

/* ================= CONTROLE (XBOX / GAMEPAD) ================= */
const PAD={idx:null,prev:{},state:null,pressed:{},g:null};
let padT=0;function padToast(t){const e=$('padmsg');e.textContent=t;e.style.opacity=1;clearTimeout(padT);padT=setTimeout(()=>{e.style.opacity=0;},2600);}
addEventListener('gamepadconnected',e=>{PAD.idx=e.gamepad.index;padToast((/xbox|xinput|045e/i.test(e.gamepad.id)?'Controle de Xbox':'Controle')+' conectado');});
addEventListener('gamepaddisconnected',e=>{if(PAD.idx===e.gamepad.index){PAD.idx=null;PAD.state=null;padToast('Controle desconectado');}});
function readPad(){let gs=[];try{gs=navigator.getGamepads?navigator.getGamepads():[];}catch(e){}let g=PAD.idx!=null?gs[PAD.idx]:null;if(!g||!g.connected){g=null;for(const q of gs)if(q&&q.connected){g=q;PAD.idx=q.index;break;}}
 PAD.g=g;if(!g){PAD.state=null;PAD.pressed={};return;}
 const bt=i=>{const x=g.buttons[i];return x?(x.pressed||x.value>.5):false;},bv=i=>{const x=g.buttons[i];return x?(x.value>.06?x.value:(x.pressed?1:0)):0;},ax=i=>{const a=g.axes[i]||0;return Math.abs(a)>.15?(a-Math.sign(a)*.15)/.85:0;};
 const lx=ax(0),ly=ax(1),dl=bt(14),dr=bt(15);
 const st={steer:dl||dr?(dr?1:0)-(dl?1:0):lx,gas:bv(7),brake:bv(6),nitro:bt(0),hand:bt(1),slow:bt(2)||bt(4)||bt(5),cam:bt(3),reset:bt(8),pause:bt(9),a:bt(0),b:bt(1),up:bt(12)||ly<-.6,down:bt(13)||ly>.6,left:dl||lx<-.6,right:dr||lx>.6};
 const pr={};for(const k in st)pr[k]=!!st[k]&&!PAD.prev[k];PAD.prev=st;PAD.pressed=pr;PAD.state=st;}
function rumble(s,w,ms){try{const a=PAD.g&&PAD.g.vibrationActuator;if(a&&a.playEffect)a.playEffect('dual-rumble',{duration:ms,strongMagnitude:Math.min(1,s),weakMagnitude:Math.min(1,w)});}catch(e){}}
let evIdx=0;
function padMenu(){const s=PAD.state,pr=PAD.pressed;if(!s)return;
 if(state==='title'){if((pr.a||pr.pause)&&!$('startBtn').disabled)$('startBtn').click();return;}
 if(state==='garage'){if(pr.left||pr.right){save.car=(save.car+(pr.right?1:CARS.length-1))%CARS.length;persist();garageCar();renderGarageUI();sfxBeep(660,.05);}if(pr.a||pr.pause){$('garageGo').click();evIdx=0;}return;}
 if(state==='events'){const evs=[...document.querySelectorAll('#evGrid .ev')];if(pr.left)evIdx=Math.max(0,evIdx-1);if(pr.right)evIdx=Math.min(evs.length-1,evIdx+1);if(pr.up)evIdx=Math.max(0,evIdx-2);if(pr.down)evIdx=Math.min(evs.length-1,evIdx+2);evs.forEach((e,i)=>e.classList.toggle('pad',i===evIdx));if(pr.a)evs[evIdx].click();else if(pr.b)$('evBack').click();return;}
 if(state==='game'&&G){
  if(!$('result').classList.contains('hide')){if(pr.a)$('rAgain').click();else if(pr.b)$('rGarage').click();return;}
  if(pr.pause){setPause(!paused);return;}
  if(paused){if(pr.a)setPause(false);else if(pr.cam)$('pRestart').click();else if(pr.b)$('pQuit').click();return;}
  if(pr.cam)G.camMode=(G.camMode+1)%3;if(pr.reset)resetPlayer();}}
const KBTIPS=$('tips').innerHTML,PADTIPS='<b>RT</b> acelera · <b>LT</b> freia/ré · <b>analógico</b> direção · <b>A</b> nitro · <b>B</b> freio de mão · <b>X/LB/RB</b> câmera lenta · <b>Y</b> câmera · <b>View</b> reposicionar · <b>Menu</b> pausa';

/* ================= LAÇO PRINCIPAL ================= */
let last=performance.now();
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;readPad();padMenu();
 if(state==='game'&&G&&W){if(!paused)update(dt);R3.render(W.scene,cam);return;}
 // garagem/título
 const sc=GAR.scene;GAR.ang+=GAR.drag===null?dt*.25:0;const a=GAR.ang,rr=state==='title'?7.2:7.6;
 cam.position.set(Math.sin(a)*rr,state==='title'?1.6:2.2,Math.cos(a)*rr);cam.lookAt(0,.7,0);cam.fov=state==='title'?42:40;cam.updateProjectionMatrix();
 if(GAR.car)for(const w of GAR.car.wheels)w.spin.rotation.x+=state==='title'?dt*3:0;
 fx.clearRect(0,0,fxc.width,fxc.height);R3.render(sc,cam);}

// início
cfgOf(0);cfgOf(1);
garageCar();
requestAnimationFrame(loop);
$('startBtn').disabled=true;$('loading').textContent='Carregando texturas e modelos HD…';
Promise.race([Promise.all([PHready,HDready]),new Promise(r=>setTimeout(r,15000))]).then(()=>{try{applyPH();garageCar();}catch(e){console.warn(e);}
 window.__hd=Object.keys(HD);window.__ph=Object.keys(PH).length;
 $('startBtn').disabled=false;$('startBtn').textContent='COMEÇAR';$('loading').textContent='Enter, clique ou A no controle para entrar na garagem';});
cv.style.filter='contrast(1.05) saturate(1.1)';
}
