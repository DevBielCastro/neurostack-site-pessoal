/* Maré Brava · controles de toque e ajuste automático para celular · Neuro Games */
(()=>{'use strict';
const T=window.TOQUE={on:!!window.App||navigator.maxTouchPoints>0&&matchMedia('(any-pointer:coarse)').matches};
/* no aplicativo de Android, App é a ponte com o sistema */
if(window.App&&window.App.sair)window.SAIR=()=>window.App.sair();
const NB=17,val=new Array(NB).fill(0),ax=[0,0,0,0];
const btns=val.map((_,i)=>({get value(){return val[i]},get pressed(){return val[i]>.5}}));
const fake={id:'Tela de toque',index:9,connected:true,mapping:'standard',get timestamp(){return performance.now()},axes:ax,buttons:btns,
 vibrationActuator:{playEffect:(_,o)=>{try{navigator.vibrate&&navigator.vibrate(Math.min(90,o.duration||0))}catch{}return Promise.resolve()}}};
const nat=navigator.getGamepads?navigator.getGamepads.bind(navigator):()=>[];
const reais=()=>{try{return [...nat()].filter(p=>p&&p.connected)}catch{return[]}};
Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>{
 const r=reais();
 if(r.some(p=>p.buttons.some(b=>b.value>.4)||p.axes.slice(0,4).some(a=>Math.abs(a)>.45)))T.usa(false);
 return T.on?[fake]:r;}});
T.usa=v=>{if(T.on===v)return;T.on=v;document.body.classList.toggle('sem-toque',!v);if(v)solta()};

/* no máximo 60 quadros por segundo: poupa bateria e calor em telas de 90 e 120 Hz */
const raf=window.requestAnimationFrame.bind(window);let ult=0;
window.requestAnimationFrame=cb=>raf(function f(t){if(t-ult<14.2){raf(f);return}ult=t;cb(t)});

/* interface */
const css=document.createElement('style');css.textContent=`
html,body{overscroll-behavior:none;touch-action:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
body:not(.sem-toque) #ui{font-size:min(calc(5px + .8vw),16px)!important}
body:not(.sem-toque) #mapa{left:calc(1.6vw + env(safe-area-inset-left));top:3vh;bottom:auto;width:11em;height:7.6em}
body:not(.sem-toque) #barras{left:calc(1.6vw + env(safe-area-inset-left));top:calc(3vh + 7.9em);bottom:auto;width:11em}
body:not(.sem-toque) #obj{left:calc(1.6vw + env(safe-area-inset-left) + 11.8em);max-width:19em}
body:not(.sem-toque) #alerta{left:59%}
body:not(.sem-toque) #grana,body:not(.sem-toque) #arma{right:calc(1.6vw + env(safe-area-inset-right))}
body:not(.sem-toque) #dica{display:none}
body:not(.sem-toque) #vel{right:auto;left:47%;transform:translateX(-50%);bottom:2.4vh;text-align:center}
body:not(.sem-toque) #vel .n{font-size:2.7em}body:not(.sem-toque) #vel .nit{margin:.3em auto 0}
body:not(.sem-toque) #fala{left:47%;bottom:4vh;max-width:31em;font-size:1.3em}
body:not(.sem-toque) .dirige #fala,body.dirige:not(.sem-toque) #fala{bottom:29vh}
body:not(.sem-toque) #toast{right:auto;left:50%;top:25vh;transform:translateX(-50%);align-items:center}
body:not(.sem-toque) #bairro{right:calc(1.6vw + env(safe-area-inset-right));top:27vh;bottom:auto;font-size:1.6em}
body:not(.sem-toque) #prog{bottom:33vh}
body:not(.sem-toque) #cartaz canvas{width:19em}
body:not(.sem-toque) #logo{left:calc(4vw + env(safe-area-inset-left));top:6vh}
body:not(.sem-toque) #logo h1{font-size:4.3em!important}body:not(.sem-toque) #logo p{font-size:1.15em}
body:not(.sem-toque) #menu.pausa #logo h1{font-size:3em!important}
body:not(.sem-toque) #itens{left:calc(4vw + env(safe-area-inset-left));bottom:5vh;display:grid;grid-template-columns:auto auto;gap:.5em .9em;justify-items:start}
body:not(.sem-toque) #itens button{font-size:1.34em;padding:.5em .75em;min-height:1.4em;touch-action:manipulation}
body:not(.sem-toque) #itens button:not(.s){background:rgba(23,17,13,.45)}
body:not(.sem-toque) #itens button small{display:inline-block;min-width:6.4em;text-align:center;margin-left:.6em;padding:.12em .2em;font-size:.86em;background:rgba(234,217,176,.16)}body:not(.sem-toque) #itens button.s small{background:rgba(23,17,13,.16)}
body:not(.sem-toque) #rod{display:none}
body:not(.sem-toque) #lado{right:calc(2.4vw + env(safe-area-inset-right));top:5vh;bottom:5vh;width:39vw;padding:1em 1.2em;touch-action:pan-y;overflow-y:auto}
body:not(.sem-toque) #loja{pointer-events:auto}body:not(.sem-toque) #loja div.i{padding:.5em .6em;touch-action:manipulation}
#tq{position:fixed;inset:0;z-index:4;pointer-events:none;font-family:"Barlow Condensed",sans-serif;--u:clamp(42px,13.4vh,66px);user-select:none;-webkit-user-select:none;display:none}
#tq.on{display:block}.sem-toque #tq{display:none!important}
#tq .z{position:absolute;top:0;bottom:0;pointer-events:auto;touch-action:none}#tq .ze{left:0;width:44%}#tq .zd{right:0;width:56%}
#tq .bt{position:absolute;pointer-events:auto;touch-action:none;border-radius:50%;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:700;line-height:1;letter-spacing:.03em;color:#ead9b0;background:rgba(23,17,13,.46);border:2px solid rgba(234,217,176,.72);font-size:calc(var(--u)*.25);text-shadow:0 1px 2px #17110d}
#tq .bt.a{background:#e9b44c;color:#17110d;text-shadow:none;border-color:#e9b44c}#tq .bt.f{border-color:#e8792b;background:rgba(197,64,46,.5)}
#tq .bt.f.a{background:#e9b44c;border-color:#e9b44c}#tq .bt.x{display:none}#tq .ac{border-radius:calc(var(--u)*.5);padding:0 calc(var(--u)*.3)}#tq .ac.v{background:#e9b44c;color:#17110d;text-shadow:none;border-color:#17110d}
#tq .js{position:absolute;width:calc(var(--u)*2.1);height:calc(var(--u)*2.1);border-radius:50%;border:2px solid rgba(234,217,176,.5);background:rgba(23,17,13,.28);transform:translate(-50%,-50%)}
#tq .js i{position:absolute;left:50%;top:50%;width:calc(var(--u)*.92);height:calc(var(--u)*.92);margin:calc(var(--u)*-.46);border-radius:50%;background:rgba(234,217,176,.72)}#tq .js.c i{background:#e9b44c}
#gira{position:fixed;inset:0;z-index:30;display:none;align-items:center;justify-content:center;text-align:center;background:#e9b44c;color:#17110d;font:700 22px/1.25 "Barlow Condensed",sans-serif;padding:2em}
#gira b{display:block;font:400 34px/1.05 "Alfa Slab One",serif;margin-bottom:.4em}
@media (orientation:portrait) and (max-width:820px){body:not(.sem-toque) #gira{display:flex}}`;
document.head.appendChild(css);
const el=(c,h,p)=>{const e=document.createElement('div');e.className=c;if(h)e.innerHTML=h;p&&p.appendChild(e);return e};
const tq=document.createElement('div');tq.id='tq';
const ze=el('z ze','',tq),zd=el('z zd','',tq),js=el('js','<i></i>',tq),jo=js.firstChild;
const gira=document.createElement('div');gira.id='gira';gira.innerHTML='<div><b>Vire o celular</b>O Maré Brava é jogado com o aparelho deitado.</div>';
const monta=()=>{document.body.append(tq,gira);document.body.classList.toggle('sem-toque',!T.on)};document.body?monta():addEventListener('DOMContentLoaded',monta);
const L=[];
/* nome, botões do controle, posição (direita, baixo, tamanho em u), onde aparece: p=a pé, c=carro */
const bt=(id,n,b,r,bo,s,on,cls)=>{const e=el('bt '+(cls||''),n,tq);e.style.cssText=`right:calc(var(--u)*${r} + env(safe-area-inset-right));bottom:calc(var(--u)*${bo});height:calc(var(--u)*${s});${/ac/.test(cls||'')?'min-width:calc(var(--u)*'+s+')':'width:calc(var(--u)*'+s+')'}`;
 const o={id,e,b,on,tg:false};L.push(o);
 e.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();try{e.setPointerCapture(ev.pointerId)}catch{}T.usa(true);if(o.t){o.tg=!o.tg;b.forEach(k=>val[k]=o.tg?1:0);e.classList.toggle('a',o.tg)}else{b.forEach(k=>val[k]=1);e.classList.add('a')}o.dn=performance.now()});
 const up=()=>{if(o.t)return;const fim=()=>{b.forEach(k=>val[k]=0);e.classList.remove('a')};const d=70-(performance.now()-o.dn);d>0?setTimeout(fim,d):fim()};
 e.addEventListener('pointerup',up);e.addEventListener('pointercancel',up);return o};
const B={
 soco:bt('soco','SOCAR',[7],.35,.4,1.55,'p','f'),pula:bt('pula','PULAR',[2],2.2,.35,1,'p'),acao:bt('acao','AÇÃO',[3],1.95,1.65,.92,'p','ac'),
 mira:bt('mira','MIRA',[6],.5,2.3,1,'p'),arma:bt('arma','ARMA',[5],1.75,2.85,.84,'p'),agac:bt('agac','<span style="font-size:.82em">ABAIXAR</span>',[1],3.45,.4,.86,'p'),
 acel:bt('acel','ACELERA',[7],.3,.35,1.6,'c','f'),freia:bt('freia','FREIO',[6],2.15,.35,1.3,'c'),mao:bt('mao','FREIO<br>DE MÃO',[0],2.05,1.95,1.02,'c'),
 nitro:bt('nitro','NITRO',[2],.55,2.3,1.08,'c'),sai:bt('sai','SAIR',[3],3.75,.45,.86,'c'),buz:bt('buz','BUZINA',[10],3.35,1.65,.84,'c'),
 radio:bt('radio','RÁDIO',[15],1.95,3.2,.8,'c'),atira:bt('atira','ATIRAR',[4,5],3.05,2.75,.95,'c','f'),
 segue:bt('segue','PULAR CENA ▸',[0],.5,.5,.8,'s','ac'),volta:bt('volta','FECHAR',[1],.5,.5,.8,'l','ac')};
B.mira.t=true;
const topo=(o,r)=>{o.e.style.bottom='auto';o.e.style.top='3vh';o.e.style.right=`calc(${r} + env(safe-area-inset-right))`;o.e.style.fontSize='calc(var(--u)*.24)'};
const pausa=bt('pausa','II',[9],0,0,.74,'pc'),mapa=bt('mapa','MAPA',[8],0,0,.74,'pc');topo(pausa,'calc(1.6vw + var(--u)*2.55)');topo(mapa,'calc(1.6vw + var(--u)*3.45)');

/* direcional */
let jid=null,jx=0,jy=0,cid=null,cx=0,cy=0;
const uu=()=>parseFloat(getComputedStyle(js).width)/2.1||52;
const casa=()=>{const u=uu();js.style.left=`calc(${u*1.55}px + env(safe-area-inset-left))`;js.style.top=(innerHeight-u*1.5)+'px';jo.style.transform='';js.classList.remove('c')};
const solta=()=>{jid=cid=null;ax[0]=ax[1]=0;for(let i=0;i<NB;i++)val[i]=0;L.forEach(o=>{o.tg=false;o.e.classList.remove('a')});casa()};T.solta=solta;
const mexe=(x,y)=>{const u=uu()*.98;let dx=(x-jx)/u,dy=(y-jy)/u;const m=Math.hypot(dx,dy);if(m>1){if(m>1.25){jx+=(dx-dx/m*1.25)*u;jy+=(dy-dy/m*1.25)*u;js.style.left=jx+'px';js.style.top=jy+'px'}dx/=m;dy/=m}
 const car=window.G&&G.player&&G.player.car;ax[0]=car?dx*.92:dx;ax[1]=car?0:dy;const corre=!car&&m>.9;if(!car)val[0]=corre?1:0;js.classList.toggle('c',corre);jo.style.transform=`translate(${dx*u}px,${dy*u}px)`};
ze.addEventListener('pointerdown',e=>{e.preventDefault();T.usa(true);if(jid!==null)return;jid=e.pointerId;try{ze.setPointerCapture(jid)}catch{}const u=uu();jx=Math.max(u*1.1,e.clientX);jy=Math.min(innerHeight-u*.75,Math.max(u,e.clientY));js.style.left=jx+'px';js.style.top=jy+'px';mexe(e.clientX,e.clientY)});
ze.addEventListener('pointermove',e=>{if(e.pointerId===jid)mexe(e.clientX,e.clientY)});
const jf=e=>{if(e.pointerId!==jid)return;jid=null;ax[0]=ax[1]=0;if(!(G.player&&G.player.car))val[0]=0;casa()};ze.addEventListener('pointerup',jf);ze.addEventListener('pointercancel',jf);
/* câmera: arrastar do lado direito */
zd.addEventListener('pointerdown',e=>{e.preventDefault();T.usa(true);if(cid!==null)return;cid=e.pointerId;cx=e.clientX;cy=e.clientY;try{zd.setPointerCapture(cid)}catch{}});
zd.addEventListener('pointermove',e=>{if(e.pointerId!==cid||!window.G||!G.input)return;const k=1.75*844/Math.max(560,innerWidth);G.input.mx+=(e.clientX-cx)*k;G.input.my+=(e.clientY-cy)*k*.8;cx=e.clientX;cy=e.clientY});
const cf=e=>{if(e.pointerId===cid)cid=null};zd.addEventListener('pointerup',cf);zd.addEventListener('pointercancel',cf);
addEventListener('pointerdown',e=>{if(e.pointerType==='touch')T.usa(true)},true);
addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('gesturestart',e=>e.preventDefault());

/* tela cheia deitada, no primeiro toque (no navegador) */
const cheia=()=>{if(window.SAIR)return;try{const d=document.documentElement;if(!document.fullscreenElement&&d.requestFullscreen)d.requestFullscreen({navigationUI:'hide'}).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{})}catch{}};
addEventListener('pointerup',e=>{if(e.pointerType==='touch')cheia()},true);

/* textos */
const nome={act:'AÇÃO',car:'AÇÃO',jump:'PULAR',run:'direcional até a borda',atk:'SOCAR',aim:'MIRA',weap:'ARMA',hb:'FREIO DE MÃO',horn:'BUZINA',radio:'RÁDIO',pause:'II',skip:'PULAR',nit:'NITRO',back:'',map:'MAPA'};
T.dica=car=>car?'Direcional vira, botões aceleram e freiam':'Direcional anda; até a borda, corre. AÇÃO entra no carro';
T.ajuda=()=>'<h3>Controles</h3><table>'+[['Andar','Direcional, lado esquerdo'],['Correr','Direcional até a borda'],['Câmera','Arraste do lado direito'],['Entrar, tomar carro, falar','AÇÃO'],['Socar / atirar','SOCAR ou ATIRAR'],['Mirar','MIRA liga e desliga'],['Trocar arma','ARMA'],['Dirigir','Direcional vira; ACELERA e FREIO'],['Ré','FREIO com o carro parado'],['Curva fechada','FREIO DE MÃO'],['Pausa e mapa','II e MAPA, no alto']].map(l=>`<tr><td>${l[0]}</td><td>${l[1]}</td></tr>`).join('')+'</table><p>Também funciona com controle de Xbox ou PlayStation ligado no celular.</p>';

/* ajuste automático de resolução */
window.RES=1;try{window.RES=Math.min(1,Math.max(.55,+localStorage.getItem('mareRes')||1))}catch{}
let am=[],bom=0,trava=0,min=false;const muda=r=>{window.RES=Math.round(r*100)/100;dispatchEvent(new Event('resize'));try{localStorage.setItem('mareRes',window.RES)}catch{}trava=performance.now()+2500;am=[]};
const mede=dt=>{if(G.mode!=='jogo'||G.menu.on||document.hidden||dt>400||performance.now()<trava){am=[];return}am.push(dt);if(am.length<75)return;const m=am.slice().sort((a,b)=>a-b)[37];am=[];
 if(m>36){bom=0;if(window.RES>.56)muda(Math.max(.55,window.RES*.86));else if(!min){min=true;G.traffic.max=6;G.crowd.max=7;G.Q.longe=150;G.Q.detail=8}}
 else if(m<21&&window.RES<1&&++bom>12){bom=0;muda(Math.min(1,window.RES*1.1))}else if(m>=21)bom=0};
T.res=()=>window.RES;

/* liga ao jogo */
let pron=false,ant=performance.now(),mz=null,pk='',cz=false;
const liga=()=>{pron=true;const I=G.input,g0=I.glyph.bind(I);const l0=I.lock.bind(I);I.lock=()=>{if(!T.on)l0()};I.glyph=t=>T.on?(nome[t]??t):g0(t);
 const h0=G.hud.hint.bind(G.hud);G.hud.hint=(t,e)=>{T.h=t?e:'';h0(t,e)};
 G.hud.loja.addEventListener('click',e=>{const d=e.target.closest('.i');if(!d||!G.shopS)return;G.shopS.i=[...G.hud.loja.querySelectorAll('.i')].indexOf(d);G.flow.shopDraw();val[0]=1;setTimeout(()=>val[0]=0,80)});
 G.hud.lado.style.touchAction='pan-y';tq.classList.add('on');casa()};
const vis=(o,v)=>o.e.classList.toggle('x',!v);
const passo=t=>{raf(passo);if(!window.G||window.READY!==1)return;if(!pron)liga();const dt=t-ant;if(dt<13)return;ant=t;mede(dt);
 const p=G.player,c=!!p.car,men=G.menu.on||G.bench&&G.bench.on,loja=!!G.shopS,cena=!!G.cut&&!loja,arm=!!p.weapon,mais=Object.keys(p.inv||{}).filter(k=>p.inv[k]).length>1;
 if(T.on)G.input.last='pad';document.body.classList.toggle('dirige',c&&!men);
 const k=[c,men,loja,cena,arm,mais,p.dead,T.h].join();if(k===pk)return;const era=pk;pk=k;
 const jogo=!men&&!loja&&!cena;ze.style.display=zd.style.display=js.style.display=jogo?'':'none';
 if(!jogo||era.split(',')[0]!==String(c)){solta()}
 for(const o of L)vis(o,jogo&&(o.on.includes(c?'c':'p')));vis(B.segue,cena);vis(B.volta,loja);vis(B.mira,jogo&&!c&&arm);vis(B.arma,jogo&&!c&&mais);vis(B.atira,jogo&&c&&arm);
 B.soco.e.textContent=arm?'ATIRAR':'SOCAR';const h=!c&&T.h;B.acao.e.textContent=h?String(T.h).toUpperCase():'AÇÃO';B.acao.e.classList.toggle('v',!!h);vis(B.acao,jogo&&!c&&!!h)};
raf(passo);
addEventListener('resize',casa);
document.addEventListener('visibilitychange',()=>document.hidden?window.PARAR&&PARAR():window.RETOMAR&&RETOMAR());
const para=()=>{if(!window.G||window.READY!==1)return;solta();try{if(G.mode==='jogo'&&!G.cut&&!G.shopS){G.save();G.menu.open('pausa')}}catch{}try{G.audio.c&&G.audio.c.suspend()}catch{}};
T.val=val;T.ax=ax;
window.PARAR=para;window.RETOMAR=()=>{try{G.audio.on&&G.audio.c.resume()}catch{}};
window.VOLTAR=()=>{if(!window.G||window.READY!==1){window.SAIR&&window.SAIR();return}if(G.shopS){val[1]=1;setTimeout(()=>val[1]=0,90);return}if(!G.menu.on){if(!G.cut)G.menu.open('pausa');return}if(G.menu.page){G.menu.page=null;G.menu.i=0;G.menu.draw();return}if(G.menu.kind==='main'){window.SAIR&&window.SAIR()}else G.menu.close()};
})();
