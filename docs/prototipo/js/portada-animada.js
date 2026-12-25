/* Lienzo que se pega a la foto de portada y sigue su encuadre. Coordenadas en píxeles de la foto (W×H). */
function escena(W,H,dibuja,opc){
  opc=opc||{};var hero=document.querySelector('.hero'),med=hero&&hero.querySelector('.hero-media'),im=med&&med.querySelector('.hero-img');if(!im)return null;
  var cv=document.createElement('canvas'),c=cv.getContext('2d');cv.className='esc';cv.setAttribute('aria-hidden','true');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none';im.insertAdjacentElement('afterend',cv);
  var RM=matchMedia('(prefers-reduced-motion:reduce)').matches,M={},t=0,ult=0,raf=0,vis=true;
  function mide(){var w=med.clientWidth,h=med.clientHeight,d=Math.min(devicePixelRatio||1,1.5),cw=Math.round(w*d),ch=Math.round(h*d);if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch}
    var k=Math.max(w/W,h/H),op=getComputedStyle(im).objectPosition.split(' '),px=parseFloat(op[0])/100,py=parseFloat(op[1]===undefined?'50':op[1])/100;if(isNaN(px))px=.5;if(isNaN(py))py=.5;
    M={k:k,x:(w-W*k)*px,y:(h-H*k)*py,d:d,x0:-(w-W*k)*px/k,x1:(w-(w-W*k)*px)/k,movil:w<860}}
  function cuadro(dt){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.setTransform(M.k*M.d,0,0,M.k*M.d,M.x*M.d,M.y*M.d);dibuja(c,t,dt,M)}
  function bucle(ms){raf=0;if(!vis)return;var n=ms/1000,dt=Math.min(.05,n-ult||.016);ult=n;t+=dt;cv.style.transform=im.style.transform;cv.style.transformOrigin=im.style.transformOrigin;cuadro(dt);raf=requestAnimationFrame(bucle)}
  mide();new ResizeObserver(function(){mide();if(RM)cuadro(0)}).observe(med);
  if(RM){setTimeout(function(){cuadro(0)},400);im.addEventListener('load',function(){cuadro(0)});return {quieto:true}}
  new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(vis&&!raf)raf=requestAnimationFrame(bucle)}).observe(hero);
  function pos(e){var r=med.getBoundingClientRect();return {x:(e.clientX-r.left-M.x)/M.k,y:(e.clientY-r.top-M.y)/M.k}}
  if(opc.toca)hero.addEventListener('click',function(e){if(!e.target.closest('button,a,input'))opc.toca(pos(e))});
  return {hasta:function(s,p){/* prueba */vis=false;for(var i=0;i<s*60;i++){t+=1/60;cuadro(1/60)}}};
}
function capas(o){var r={};Object.keys(o).forEach(function(k){r[k]=new Image();r[k].src='img/'+o[k]+'.webp'});return r}
function lista(L){return Object.keys(L).every(function(k){return L[k].complete&&L[k].naturalWidth})}
/* ── fauna: tortuga gigante que camina y la iguana marina que sale corriendo ── */
(function(){
  var L=capas({tc:'to-cuerpo',ta:'to-a',tb:'to-b',tz:'to-c',ic:'ig-cuerpo',ia:'ig-a',ib:'ig-b',iz:'ig-c',f1:'fr1',f2:'fr2'});
  var T={x:null,f:0,alto:0,v:20},I={e:'espera',t:1.3,x:-900,f:0,v:0,n:0,pos:0},P=[],sg=Math.sin;
  function pieza(c,im,px,py,an,dy){c.save();c.translate(px,py+(dy||0));c.rotate(an);c.drawImage(im,-px,-py);c.restore()}
  function sombra(c,x,y,rx,ry,a){c.save();c.translate(x,y);c.scale(1,ry/rx);var g=c.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,'rgba(38,30,24,'+a+')');g.addColorStop(.55,'rgba(38,30,24,'+a*.62+')');g.addColorStop(1,'rgba(38,30,24,0)');c.fillStyle=g;c.fillRect(-rx,-rx,rx*2,rx*2);c.restore()}
  function tortuga(c,dt,M){
    var s=.47,w=620*s;if(T.x===null)T.x=Math.max(M.x0+(M.movil?-90:(M.x1-M.x0)*.27),30);
    var an=T.alto>0?(T.alto-=dt,0):1;T.v+=((an?20:0)-T.v)*Math.min(1,dt*3);T.x+=T.v*dt;T.f+=dt*T.v/20*2.5;if(T.x>M.x1+40)T.x=M.x0-w-20;
    var q=T.v/20,f=T.f,A=.17*q;c.save();c.translate(T.x,466-374*s);c.scale(s,s);
    sombra(c,310,352,330,46,.62);sombra(c,395,372,80,16,.5);
    pieza(c,L.tz,84,226,A*.8*sg(f+2.6),-Math.max(0,Math.cos(f+2.6))*5*q);
    c.save();c.translate(310,300);c.rotate(.011*sg(f)*q);c.translate(-310,-300+2.5*Math.abs(sg(f))*q);
    c.drawImage(L.tc,0,0);c.restore();
    pieza(c,L.tb,505,232,A*sg(f+Math.PI),-Math.max(0,Math.cos(f+Math.PI))*9*q);
    pieza(c,L.ta,350,221,A*sg(f),-Math.max(0,Math.cos(f))*9*q);c.restore();
    c.drawImage(L.f2,1089,269);c.drawImage(L.f1,584,370);
  }
  function iguana(c,t,dt,M){
    var s=M.movil?.30:.64,w=1014*s,suelo=M.movil?424:668,parada=M.movil?M.x0-w*.42:M.x0+(M.x1-M.x0)*.02,vel=0;I.t-=dt;
    if(I.e==='espera'){if(I.t<=0){I.e='entra';I.x=M.x0-w-30}return polvo(c,dt)}
    if(I.e==='entra'){var falta=parada-I.x;vel=Math.min(820,falta*3.4+40);if(falta<3){I.e='mira';I.t=3.6}}
    if(I.e==='mira'&&I.t<=0){I.e='corre'}
    if(I.e==='corre'){I.v=Math.min(980,I.v+1500*dt);vel=I.v;if(I.x>M.x1+60){I.e='espera';I.t=8+Math.random()*5;I.v=0;I.n++;return polvo(c,dt)}}
    I.x+=vel*dt;var q=Math.min(1,vel/420);I.f+=dt*(vel*.031+(q>.05?4:0));var f=I.f,am=q;
    /* saludo típico de la iguana marina: sube y baja la cabeza */
    var sal=I.e==='mira'?Math.max(0,sg((3.6-I.t)*7))*(I.t<2.9&&I.t>1.3?1:0):0;
    var bob=-Math.abs(sg(f))*13*am-sal*9;
    c.save();c.translate(I.x,suelo-250*s);c.scale(s,s);
    sombra(c,690,250,300,26,.6-.18*am);sombra(c,300,226,300,15,.4);
    /* patas del otro lado, más oscuras */
    c.save();c.filter='brightness(.55)';if(am>.05)pieza(c,L.ia,587,132,.62*sg(f+Math.PI)*am,-4+bob*.4);pieza(c,L.iz,841,140,(.42+.52*sg(f+.4))*am,bob*.5-Math.max(0,Math.cos(f+.4))*10*am);c.restore();
    /* cuerpo en franjas: la cola serpentea */
    var N=130,an=1014/N;for(var i=0;i<N;i++){var x=i*an,u=Math.max(0,1-(x+an/2)/600),dy=sg(f*.9-x*.0115)*u*(30*am+3)+(I.e==='mira'?sg(t*1.6-x*.008)*u*5:0)+bob*(1-u)-(x>700?sal*(x-700)*.055:0);c.drawImage(L.ic,x,0,an+1.2,294,x,dy,an+1.2,294)}
    pieza(c,L.ia,587,132,.55*sg(f)*am,bob*.7-Math.max(0,Math.cos(f))*10*am);
    pieza(c,L.ib,695,138,(-.42+.5*sg(f+Math.PI))*am,bob*.7-Math.max(0,Math.cos(f+Math.PI))*10*am);
    c.restore();
    if(am>.5&&Math.random()<dt*70)for(var j=0;j<2;j++)P.push({x:I.x+(540+Math.random()*160)*s,y:suelo-4,vx:-90-Math.random()*200,vy:-40-Math.random()*130,r:5+Math.random()*15,a:.75,l:0});
    polvo(c,dt);
  }
  function polvo(c,dt){for(var i=P.length-1;i>=0;i--){var p=P[i];p.l+=dt*1.7;p.x+=p.vx*dt;p.y=Math.min(674,p.y+p.vy*dt);p.vy+=330*dt;p.vx*=1-2*dt;p.r+=26*dt;if(p.l>=1){P.splice(i,1);continue}var a=p.a*(1-p.l),g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);g.addColorStop(0,'rgba(238,226,208,'+a+')');g.addColorStop(1,'rgba(238,226,208,0)');c.fillStyle=g;c.fillRect(p.x-p.r,p.y-p.r,p.r*2,p.r*2)}}
  window.FAUNA=escena(1600,700,function(c,t,dt,M){if(!lista(L))return;if(dt&&M.movil)iguana(c,t,dt,M);tortuga(c,dt,M);if(dt&&!M.movil)iguana(c,t,dt,M)},{toca:function(p){
    if(p.x>T.x&&p.x<T.x+300&&p.y>280&&p.y<480)T.alto=2.6;else if(I.e==='mira')I.t=0;else if(I.e==='espera')I.t=0}});
})();
