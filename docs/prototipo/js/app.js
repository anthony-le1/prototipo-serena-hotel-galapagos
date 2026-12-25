(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s);};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
var RM=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ───────── datos ficticios ───────── */
var DIAS=['Mié 9','Jue 10','Vie 11','Sáb 12','Dom 13','Lun 14','Mar 15','Mié 16','Jue 17','Vie 18'];
var HAB=[
 {n:'01',t:'Vista al mar',  p:240},{n:'02',t:'Vista al mar',  p:240},
 {n:'03',t:'Vista al mar',  p:240},{n:'04',t:'Jardín',        p:198},
 {n:'05',t:'Jardín',        p:198},{n:'06',t:'Jardín',        p:198},
 {n:'07',t:'Suite terraza', p:320},{n:'08',t:'Suite terraza', p:320},
 {n:'09',t:'Familiar',      p:290},{n:'10',t:'Familiar',      p:290},
 {n:'11',t:'Vista al mar',  p:240},{n:'12',t:'Suite terraza', p:320}
];
var CICLO=['libre','reservada','ocupada','bloqueada'];
var GL={libre:'',reservada:'○',ocupada:'●',bloqueada:'✕'};
var NB={libre:'Libre',reservada:'Reservada',ocupada:'Ocupada',bloqueada:'Bloqueada'};

var RES=[
 {n:'Familia Andrade',   h:'01', in:'09 dic', noches:4, pen:'Media', st:'En casa',      nota:'Dos niños'},
 {n:'Martina Solís',     h:'07', in:'09 dic', noches:3, pen:'Completa', st:'En casa',   nota:'Sin mariscos'},
 {n:'Peter Hoffmann',    h:'03', in:'09 dic', noches:5, pen:'Media', st:'En casa',      nota:'—'},
 {n:'Laura Benítez',     h:'09', in:'10 dic', noches:2, pen:'Media', st:'Confirmada',   nota:'Llega en el vuelo de la tarde'},
 {n:'Grupo Cousteau',    h:'11', in:'10 dic', noches:6, pen:'Completa', st:'Confirmada',nota:'Buceo los tres días'},
 {n:'Esteban Mora',      h:'05', in:'11 dic', noches:2, pen:'Media', st:'Sin confirmar',nota:'—'}
];

var EXP=[
 {n:'Buceo en Kicker Rock',   d:'Salida 07:00 · regreso 13:00', cupo:12, tom:12, p:180},
 {n:'Caminata a Punta Pitt',  d:'Salida 08:30 · regreso 12:30', cupo:16, tom:9,  p:95},
 {n:'Snorkel en la bahía',    d:'Salida 15:00 · regreso 17:30', cupo:14, tom:6,  p:70},
 {n:'Avistamiento al atardecer',d:'Salida 17:00 · regreso 19:00',cupo:10, tom:4, p:60}
];

var DIETA=[
 {n:'Martina Solís', h:'07', r:'Sin mariscos',        t:'19:30'},
 {n:'Peter Hoffmann',h:'03', r:'Celíaco',             t:'19:30'},
 {n:'Familia Andrade',h:'01',r:'Dos menús infantiles',t:'18:30'}
];

var MOV=[
 {h:'08:00', n:'Grupo Cousteau', hab:'11', m:'Salida a buceo'},
 {h:'11:00', n:'Peter Hoffmann', hab:'03', m:'Cambio de toallas'},
 {h:'13:30', n:'Laura Benítez',  hab:'09', m:'Llegada prevista'},
 {h:'15:00', n:'Familia Andrade',hab:'01', m:'Snorkel en la bahía'},
 {h:'19:30', n:'Todos',          hab:'—',  m:'Turno largo de cena'}
];

/* rack: estado por habitación y día */
var RACK={};
HAB.forEach(function(h,i){
  RACK[h.n]=DIAS.map(function(_,j){
    var s=(i*3+j*5)%11;
    if(i===6 && j===2) return 'bloqueada';
    return s<4?'ocupada':(s<6?'reservada':'libre');
  });
});

var S={bk:{step:1,hab:null,noches:null,fecha:null}};

/* ───────── utilidades ───────── */
function money(n){return '$'+n.toLocaleString('es-EC');}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function ini(n){return n.split(' ').map(function(w){return w[0];}).slice(0,2).join('');}
function note(m){
  var e=document.createElement('div');e.className='note';e.textContent=m;$('#notes').appendChild(e);
  setTimeout(function(){e.style.transition='opacity .4s';e.style.opacity='0';setTimeout(function(){e.remove();},420);},3400);
}

/* ───────── navegación ───────── */
window.addEventListener('scroll',function(){ $('#nav').classList.toggle('stuck', window.scrollY>24 || $('#v-app').classList.contains('active')); },{passive:true});
function view(v){
  var site=v==='site';
  $('#v-site').classList.toggle('active',site);
  $('#v-app').classList.toggle('active',!site);
  $('#t-site').setAttribute('aria-selected',site?'true':'false');
  $('#t-app').setAttribute('aria-selected',site?'false':'true');
  $('#navl').style.display=site?'':'none';
  $('#nav').classList.toggle('stuck',!site);
  window.scrollTo(0,0);
}
$('#t-site').addEventListener('click',function(){view('site');});
$('#t-app').addEventListener('click',function(){view('app');});
function mod(m){
  $$('.mod').forEach(function(x){x.classList.toggle('active',x.id==='m-'+m);});
  $$('.mi').forEach(function(b){ if(b.getAttribute('data-m')===m) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current'); });
}
$$('.mi').forEach(function(b){b.addEventListener('click',function(){mod(b.getAttribute('data-m'));});});
$$('[data-goto]').forEach(function(b){b.addEventListener('click',function(){mod(b.getAttribute('data-goto'));});});
$$('[data-go]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();view('app');mod(b.getAttribute('data-go'));});});
$$('[data-note]').forEach(function(b){b.addEventListener('click',function(){note(b.getAttribute('data-note'));});});

if('IntersectionObserver' in window && !RM){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px'});
  $$('.rv').forEach(function(el){io.observe(el);});
}else{$$('.rv').forEach(function(el){el.classList.add('in');});}

/* ───────── reserva (sitio) ───────── */
var TIPOS=[{k:'mar',n:'Vista al mar',d:'Cama king, terraza al oleaje',p:240},
           {k:'suite',n:'Suite terraza',d:'Salón, tina exterior y hamaca',p:320},
           {k:'fam',n:'Familiar',d:'Dos ambientes, hasta cuatro personas',p:290}];
function book(){
  var b=S.bk,h='';
  $$('#bs i').forEach(function(el,i){el.classList.toggle('on',i<b.step);});
  if(b.step===1){
    h+='<p class="xs soft" style="text-transform:uppercase;letter-spacing:.16em;margin-bottom:10px">Paso 1 · Habitación</p>';
    TIPOS.forEach(function(t){
      h+='<button class="opt" data-h="'+t.k+'" aria-pressed="'+(b.hab===t.k)+'"><span><span class="t">'+t.n+'</span><span class="d">'+t.d+'</span></span><span class="p">'+money(t.p)+'</span></button>';
    });
  } else if(b.step===2){
    h+='<p class="xs soft" style="text-transform:uppercase;letter-spacing:.16em;margin-bottom:12px">Paso 2 · ¿Cuántas noches?</p><div class="pax">';
    [2,3,4,5,6,7].forEach(function(n){ h+='<button data-n="'+n+'" aria-pressed="'+(b.noches===n)+'">'+n+'</button>'; });
    h+='</div><p class="xs soft" style="margin-top:14px">Dos noches como mínimo: el parque regula las salidas por grupo.</p>'+
       '<div style="margin-top:20px"><button class="quiet small" data-b="1">← Atrás</button></div>';
  } else if(b.step===3){
    var ocup={'Vie 11':1,'Sáb 12':1};
    h+='<p class="xs soft" style="text-transform:uppercase;letter-spacing:.16em;margin-bottom:12px">Paso 3 · Fecha de entrada</p><div class="slots">';
    DIAS.slice(0,8).forEach(function(d){
      h+='<button class="slot" data-f="'+d+'" '+(ocup[d]?'disabled':'')+' aria-pressed="'+(b.fecha===d)+'">'+d+'</button>';
    });
    h+='</div><div class="row between" style="margin-top:24px"><button class="quiet small" data-b="2">← Atrás</button>'+
       '<button class="btn btn-1 btn-s" id="bOk" '+(b.fecha?'':'disabled style="opacity:.4;pointer-events:none"')+'>Confirmar estadía</button></div>';
  } else {
    var t=null; TIPOS.forEach(function(x){if(x.k===b.hab)t=x;});
    h+='<div class="done"><div class="mk"></div><h3>Estadía reservada</h3>'+
       '<p class="small soft" style="margin:12px auto 24px;max-width:36ch">'+esc(t?t.n:'')+', '+b.noches+' noches desde el '+esc(b.fecha)+
       '. Media pensión incluida. La confirmación sale por correo.</p>'+
       '<button class="btn btn-2 btn-s" id="bAgain">Reservar otra</button></div>';
  }
  $('#bookBody').innerHTML=h;
  $$('#bookBody [data-h]').forEach(function(e){e.addEventListener('click',function(){S.bk.hab=e.getAttribute('data-h');S.bk.step=2;book();});});
  $$('#bookBody [data-n]').forEach(function(e){e.addEventListener('click',function(){S.bk.noches=parseInt(e.getAttribute('data-n'),10);S.bk.step=3;book();});});
  $$('#bookBody [data-f]').forEach(function(e){e.addEventListener('click',function(){S.bk.fecha=e.getAttribute('data-f');book();});});
  $$('#bookBody [data-b]').forEach(function(e){e.addEventListener('click',function(){S.bk.step=parseInt(e.getAttribute('data-b'),10);book();});});
  var ok=$('#bOk'); if(ok) ok.addEventListener('click',function(){S.bk.step=4;book();note('Estadía confirmada y habitación bloqueada en el rack');});
  var ag=$('#bAgain'); if(ag) ag.addEventListener('click',function(){S.bk={step:1,hab:null,noches:null,fecha:null};book();});
}

/* ───────── drawer ───────── */
function open(t,b,f){
  $('#dwT').textContent=t;$('#dwB').innerHTML=b;$('#dwF').innerHTML=f||'';
  $('#dw').classList.add('on');$('#scrim').classList.add('on');
  $$('#dwF [data-act]').forEach(function(btn){btn.addEventListener('click',function(){close();note(btn.getAttribute('data-act'));});});
  $$('#dwF [data-cyc]').forEach(function(btn){btn.addEventListener('click',function(){
    var k=btn.getAttribute('data-cyc').split('|');
    var arr=RACK[k[0]], j=parseInt(k[1],10);
    arr[j]=CICLO[(CICLO.indexOf(arr[j])+1)%CICLO.length];
    rack();dash();close();note('Habitación '+k[0]+' · '+DIAS[j]+': '+NB[arr[j]].toLowerCase());
  });});
}
function close(){$('#dw').classList.remove('on');$('#scrim').classList.remove('on');}
$('#dwX').addEventListener('click',close);$('#scrim').addEventListener('click',close);
document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});

function newRes(){
  var o=function(a){return a.map(function(x){return '<option>'+x+'</option>';}).join('');};
  open('Nueva reserva',
   '<div class="fld"><label>Huésped</label><input placeholder="Nombre y apellido"></div>'+
   '<div class="fld"><label>Correo</label><input placeholder="nombre@correo.com"></div>'+
   '<div class="row" style="gap:16px;align-items:flex-start">'+
     '<div class="fld" style="flex:1"><label>Habitación</label><select>'+o(HAB.map(function(h){return h.n+' · '+h.t;}))+'</select></div>'+
     '<div class="fld" style="flex:1"><label>Noches</label><select>'+o(['2','3','4','5','6','7'])+'</select></div>'+
   '</div>'+
   '<div class="fld"><label>Pensión</label><select>'+o(['Media','Completa','Solo alojamiento'])+'</select></div>'+
   '<div class="fld"><label>Restricciones de comida</label><textarea rows="3" placeholder="Alergias, celiaquía, menús infantiles"></textarea></div>'+
   '<p class="xs soft">Al confirmar se bloquea la habitación en el rack y se suman los cubiertos a la mesa.</p>',
   '<button class="btn btn-2 btn-s" data-act="Reserva descartada">Cancelar</button>'+
   '<button class="btn btn-1 btn-s" data-act="Reserva creada y habitación bloqueada">Reservar</button>');
}
$$('[data-newres]').forEach(function(b){b.addEventListener('click',newRes);});

/* ───────── resumen ───────── */
function dash(){
  var tot=0,oc=0;
  Object.keys(RACK).forEach(function(k){ RACK[k].forEach(function(s,j){ if(j===0){tot++; if(s==='ocupada'||s==='reservada')oc++;} }); });
  var pc=Math.round(oc/tot*100);
  $('#kOcc').textContent=pc+'%'; $('#kOccBar').style.width=pc+'%';
  $('#kIn').textContent=RES.filter(function(r){return r.st==='Confirmada';}).length;
  $('#kCub').textContent=oc*2+4;
  $('#cRes').textContent=RES.length; $('#cExp').textContent=EXP.length;
  $('#tbMov').innerHTML=MOV.map(function(m){
    return '<tr><td class="mono">'+m.h+'</td>'+
      '<td><span class="who"><span class="ini">'+ini(m.n)+'</span>'+esc(m.n)+'</span></td>'+
      '<td class="mono">'+m.hab+'</td><td class="soft">'+esc(m.m)+'</td></tr>';
  }).join('');
}

/* ───────── rack ───────── */
function rack(){
  var h='<div class="rh"></div>';
  DIAS.forEach(function(d){ h+='<div class="rh">'+d+'</div>'; });
  HAB.forEach(function(hab){
    h+='<div class="rr">'+hab.n+' <small>'+hab.t+'</small></div>';
    RACK[hab.n].forEach(function(st,j){
      h+='<button class="cell" data-h="'+hab.n+'" data-j="'+j+'" data-s="'+st+'" '+
         'aria-label="Habitación '+hab.n+', '+DIAS[j]+', '+NB[st]+'">'+
         '<span class="g">'+(GL[st]||'')+'</span></button>';
    });
  });
  var g=$('#rack');
  g.style.gridTemplateColumns='150px repeat('+DIAS.length+',minmax(62px,1fr))';
  g.innerHTML=h;
  $$('#rack .cell').forEach(function(b){
    b.addEventListener('click',function(){
      var hn=b.getAttribute('data-h'), j=parseInt(b.getAttribute('data-j'),10);
      var hab=null; HAB.forEach(function(x){if(x.n===hn)hab=x;});
      open('Habitación '+hn+' · '+DIAS[j],
        '<div class="dl"><dt>Tipo</dt><dd>'+hab.t+'</dd></div>'+
        '<div class="dl"><dt>Tarifa</dt><dd>'+money(hab.p)+' por noche</dd></div>'+
        '<div class="dl"><dt>Estado</dt><dd>'+NB[RACK[hn][j]]+'</dd></div>'+
        '<div class="dl" style="border-bottom:0"><dt>Fecha</dt><dd>'+DIAS[j]+'</dd></div>'+
        '<p class="xs soft" style="margin-top:20px">Bloquear una noche la saca de la venta en línea al instante y avisa a la mesa si había media pensión asociada.</p>',
        '<button class="btn btn-2 btn-s" data-act="Ficha enviada a recepción">Enviar ficha</button>'+
        '<button class="btn btn-1 btn-s" data-cyc="'+hn+'|'+j+'">Cambiar estado</button>');
    });
  });
  var libres=0; HAB.forEach(function(x){ if(RACK[x.n][0]==='libre') libres++; });
  $('#rackFree').textContent=libres+(libres===1?' libre hoy':' libres hoy');
}
$('#bClearRack').addEventListener('click',function(){
  HAB.forEach(function(x){ RACK[x.n]=DIAS.map(function(){return 'libre';}); });
  rack();dash();note('Rack liberado por completo');
});

/* ───────── reservas ───────── */
function reservas(f){
  f=(f||'').toLowerCase();
  $('#tbRes').innerHTML=RES.filter(function(r){return !f||r.n.toLowerCase().indexOf(f)>-1;}).map(function(r){
    var cls=r.st==='En casa'?'on':(r.st==='Confirmada'?'ring':'hot');
    return '<tr class="cl" data-h="'+r.h+'">'+
      '<td><span class="who"><span class="ini">'+ini(r.n)+'</span><span>'+esc(r.n)+'<br><span class="xs soft">'+esc(r.nota)+'</span></span></span></td>'+
      '<td class="mono">'+r.h+'</td><td>'+r.in+'</td><td class="mono">'+r.noches+'</td>'+
      '<td>'+r.pen+'</td><td><span class="tag '+cls+'">'+r.st+'</span></td></tr>';
  }).join('');
  $$('#tbRes tr').forEach(function(tr){tr.addEventListener('click',function(){ mod('rack'); note('Habitación '+tr.getAttribute('data-h')+' resaltada en el rack'); });});
}
$('#qRes').addEventListener('input',function(e){reservas(e.target.value);});

/* ───────── excursiones ───────── */
function exps(){
  var full=0;
  $('#expList').innerHTML=EXP.map(function(e,i){
    var pc=Math.round(e.tom/e.cupo*100);
    if(e.tom>=e.cupo)full++;
    return '<div class="exprow">'+
      '<span class="nm"><span>'+esc(e.n)+'</span><span class="d">'+esc(e.d)+'</span></span>'+
      '<span class="cupo '+(e.tom>=e.cupo?'full':'')+'"><span class="tr"><i style="width:'+pc+'%"></i></span></span>'+
      '<span class="mono">'+e.tom+' de '+e.cupo+'</span>'+
      '<span style="display:flex;gap:6px;justify-content:flex-end">'+
        '<button class="btn btn-2 btn-s" data-d="'+i+'" aria-label="Quitar una plaza">−</button>'+
        '<button class="btn btn-2 btn-s" data-a="'+i+'" aria-label="Sumar una plaza">+</button>'+
      '</span></div>';
  }).join('');
  $('#expFull').textContent=full+(full===1?' salida llena':' salidas llenas');
  $$('#expList [data-a]').forEach(function(b){b.addEventListener('click',function(){
    var e=EXP[parseInt(b.getAttribute('data-a'),10)];
    if(e.tom>=e.cupo){note('«'+e.n+'» ya está en el cupo máximo de la embarcación');return;}
    e.tom++; exps();
  });});
  $$('#expList [data-d]').forEach(function(b){b.addEventListener('click',function(){
    var e=EXP[parseInt(b.getAttribute('data-d'),10)];
    if(e.tom>0){e.tom--; exps();}
  });});
}

/* ───────── mesa ───────── */
function mesa(){
  var oc=0; HAB.forEach(function(x){ if(RACK[x.n][0]==='ocupada')oc++; });
  var T=[['Desayuno','07:00 – 09:30',oc*2+2],['Almuerzo','12:30 – 14:00',Math.max(0,oc*2-6)],['Cena','18:30 – 21:00',oc*2+4]];
  $('#turnos').innerHTML=T.map(function(t){
    return '<div><div class="t">'+t[0]+'</div><div class="v">'+t[2]+'</div><div class="s">cubiertos · '+t[1]+'</div></div>';
  }).join('');
  $('#tbDieta').innerHTML=DIETA.map(function(d){
    return '<tr><td>'+esc(d.n)+'</td><td class="mono">'+d.h+'</td>'+
      '<td><span class="tag hot">'+esc(d.r)+'</span></td><td class="mono">'+d.t+'</td></tr>';
  }).join('');
}

/* ───────── configuración ───────── */
function cfg(){
  var t=[['--bg','#F4F1EA'],['--surface','#E4EAE7'],['--surface-2','#D6E0DC'],['--ink','#101A1C'],
         ['--ink-soft','#4C5C5E'],['--line','#CCD8D5'],['--line-ui','#7C8E8E'],['--accent','#0E6E78'],['--accent-2','#C8763A']];
  $('#tok').innerHTML=t.map(function(x){return '<div><div class="sw2" style="background:'+x[1]+'"></div><div class="m">'+x[0]+'<br>'+x[1]+'</div></div>';}).join('');
  var sw=[['Motor de reservas en línea',1],['Confirmación por correo',1],['Cupos del parque sincronizados',1],
          ['Facturación electrónica (SRI)',1],['Maqueta 3D del lodge',0],['Parte de clima para salidas',1]];
  $('#sws').innerHTML=sw.map(function(s){
    return '<div class="sw-row"><span>'+s[0]+'</span><span class="tgl" role="switch" tabindex="0" aria-checked="'+(s[1]?'true':'false')+'" aria-label="'+s[0]+'"></span></div>';
  }).join('');
  $$('#sws .tgl').forEach(function(el){
    function t2(){el.setAttribute('aria-checked', el.getAttribute('aria-checked')==='true'?'false':'true');}
    el.addEventListener('click',t2);
    el.addEventListener('keydown',function(e){if(e.key===' '||e.key==='Enter'){e.preventDefault();t2();}});
  });
}

/* ───────── recorrido con scroll: la estadía ───────── */
(function(){
  var acts=document.getElementById('recorrido'); if(!acts) return;
  var FASES=[['Llegada',1],['Alojamiento',1],['Excursión',2],['La mesa',3],['Partida',4]];
  var HOR=560, CX=600;

  document.getElementById('scSea').innerHTML=
     '<path d="M0 '+HOR+'h1200" stroke="#7C8E8E" opacity=".5"/>'
    +'<g stroke="#9FC0BC" opacity=".55">'
    +'<path d="M40 614q70-20 140 0t140 0 140 0 140 0 140 0 140 0 140 0"/>'
    +'<path d="M20 666q70-20 140 0t140 0 140 0 140 0 140 0 140 0 140 0" opacity=".75"/>'
    +'<path d="M60 718q70-20 140 0t140 0 140 0 140 0 140 0 140 0 140 0" opacity=".5"/></g>';

  document.getElementById('scIsla').innerHTML=
     '<path d="M150 '+HOR+'q120-168 250-150 96 14 150 84 54-70 150-84 130-18 250 150z" fill="#DCE5E1" stroke="#9FB6B2"/>'
    +'<g stroke="#9FB6B2" opacity=".6"><path d="M330 466q40-34 80-20M770 452q44-26 86-6"/></g>'
    +'<g id="scSol"><circle cx="980" cy="210" r="46" fill="none" stroke="#C8763A" stroke-width="1.6"/></g>';

  /* cabañas del lodge en isométrico */
  var cab='', BX=[[430,470],[520,486],[610,470],[700,486],[475,512],[565,528],[655,512]];
  BX.forEach(function(c,i){
    var x=c[0],y=c[1],w=56,d=29,hh=37;
    cab+='<g class="cab" data-i="'+i+'" opacity="0">'
      +'<path d="M'+x+' '+(y-d)+' L'+(x+w)+' '+y+' L'+x+' '+(y+d)+' L'+(x-w)+' '+y+' Z" fill="#EFF3F0" stroke="#9FB6B2"/>'
      +'<path d="M'+(x-w)+' '+y+' L'+x+' '+(y+d)+' L'+x+' '+(y+d+hh)+' L'+(x-w)+' '+(y+hh)+' Z" fill="#D5E0DC" stroke="#8CA6A2"/>'
      +'<path d="M'+(x+w)+' '+y+' L'+x+' '+(y+d)+' L'+x+' '+(y+d+hh)+' L'+(x+w)+' '+(y+hh)+' Z" fill="#BFCFCA" stroke="#8CA6A2"/>'
      +'<g class="luz" opacity="0"><rect x="'+(x-32)+'" y="'+(y+12)+'" width="14" height="10" fill="#E6B57A"/>'
      +'<rect x="'+(x+18)+'" y="'+(y+12)+'" width="14" height="10" fill="#E6B57A" opacity=".8"/></g>'
      +'</g>';
  });
  document.getElementById('scLodge').innerHTML=cab;

  var RUTA=[[760,604],[850,628],[940,606],[1020,632],[1086,600]];
  document.getElementById('scRuta').innerHTML=
    '<path id="rutaL" d="M'+RUTA.map(function(p){return p[0]+' '+p[1];}).join(' L')+'" stroke="#0E6E78" stroke-width="1.6" stroke-dasharray="7 6" opacity="0"/>'
    + RUTA.map(function(p,i){ return '<circle class="pt" data-i="'+i+'" cx="'+p[0]+'" cy="'+p[1]+'" r="7" fill="none" stroke="#0E6E78" stroke-width="1.6" opacity="0"/>'; }).join('');

  document.getElementById('scBarco').innerHTML=
    '<g id="barco"><path d="M-34 0h68l-12 22h-44z" fill="#F4F1EA" stroke="#4C5C5E" stroke-width="1.4"/>'
   +'<path d="M0 0v-32M0 -32l26 22H0" fill="none" stroke="#4C5C5E" stroke-width="1.4"/>'
   +'<path d="M-34 0h68" stroke="#C8763A" stroke-width="2"/></g>';

  var cabs=$$('#scLodge .cab'), pts=$$('#scRuta .pt');
  var rutaL=document.getElementById('rutaL'), barco=document.getElementById('barco'), sol=document.getElementById('scSol');
  var dayEl=document.getElementById('scDay'), progEl=document.getElementById('actProg');
  var dusk=document.getElementById('skyDusk'), far=document.getElementById('bgFar'), near=document.getElementById('bgNear');

  document.getElementById('scFases').innerHTML=FASES.map(function(f){
    return '<div class="fase" data-d="'+f[1]+'"><span class="bx"></span><span>'+f[0]+'</span><span class="dd">día '+f[1]+'</span></div>';
  }).join('');
  var fases=$$('#scFases .fase');

  var sticky=acts.querySelector('.acts-sticky');
  var cards=$$('.act .copy',acts); cards.forEach(function(c){ sticky.appendChild(c); });
  var curCard=-1;
  function showCard(p){
    var i=Math.min(cards.length-1,Math.floor(p*cards.length));
    if(i===curCard) return; curCard=i;
    cards.forEach(function(c,k){ c.classList.toggle('on',k===i); });
  }
  var lastP=-1;
  function draw(p){
    if(Math.abs(p-lastP)<0.0015) return;
    lastP=p;
    /* la lancha entra 0-18% y se va 88-100% */
    var inP=Math.max(0,Math.min(1,p/.18)), outP=Math.max(0,Math.min(1,(p-.88)/.12));
    var bx=-120+inP*500+outP*900, by=HOR+62;
    barco.setAttribute('transform','translate('+bx.toFixed(0)+','+by+')');
    /* cabañas 18-44% · luces 52-74% */
    var ap=Math.max(0,Math.min(1,(p-.18)/.26));
    var lz=Math.max(0,Math.min(1,(p-.52)/.22));
    cabs.forEach(function(g,i){
      g.setAttribute('opacity', ap*cabs.length>i ? '1':'0');
      g.querySelector('.luz').setAttribute('opacity', lz*cabs.length>i ? '1':'0');
    });
    /* ruta de buceo 44-66% */
    var rp=Math.max(0,Math.min(1,(p-.44)/.22));
    rutaL.setAttribute('opacity', rp>.05 ? String(Math.min(1,rp*1.5)) : '0');
    pts.forEach(function(c,i){ c.setAttribute('opacity', rp*pts.length>i ? '1':'0'); });
    /* el sol cruza y baja */
    sol.setAttribute('transform','translate('+(-420*p).toFixed(0)+','+(220*p*p).toFixed(0)+')');
    /* día de la estadía */
    var d=Math.min(4,1+Math.floor(p*4));
    dayEl.textContent=d;
    fases.forEach(function(f){ f.classList.toggle('on', d>=parseInt(f.getAttribute('data-d'),10) && p>0.04); });
    progEl.style.width=(p*100).toFixed(1)+'%';
  }
  function drawBg(p,after){
    dusk.style.opacity=(Math.max(0,p-.35)*1.25*(1-after)).toFixed(3);
    var g=(window.scrollY||0)/600;
    far.style.transform='translate3d('+(-g*28).toFixed(1)+'px,0,0)';
    near.style.transform='translate3d('+(g*52).toFixed(1)+'px,0,0)';
  }
  var tick=false;
  function onScroll(){
    if(tick) return; tick=true;
    window.requestAnimationFrame(function(){
      var r=acts.getBoundingClientRect();
      var total=acts.offsetHeight-window.innerHeight;
      var pr=total>0 ? (-r.top)/total : 0;
      var cl=Math.max(0,Math.min(1,pr));
      var after=Math.max(0,Math.min(1,(-r.top-total)/(window.innerHeight*0.9)));
      showCard(cl); draw(cl); drawBg(cl,after);
      tick=false;
    });
  }
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',onScroll);
  draw(0); onScroll();
})();

/* ───────── refinamiento: titulares, botón magnético, cámara e inercia ───────── */
(function(){
  if(!RM){
    $$('.hero h1.rv, section.band h2.rv').forEach(function(h){
      if(h.children.length) return;
      var words=h.textContent.trim().split(/\s+/);
      if(words.length>26) return;
      h.textContent='';
      words.forEach(function(w,i){
        var s=document.createElement('span'); s.className='w';
        var t=document.createElement('i'); t.textContent=w; t.style.transitionDelay=(i*42)+'ms';
        s.appendChild(t); h.appendChild(s);
        if(i<words.length-1) h.appendChild(document.createTextNode(' '));
      });
      h.classList.add('split');
    });
  }
  if(!RM && window.matchMedia('(pointer:fine)').matches){
    $$('.hero .btn-1').forEach(function(b){
      b.classList.add('mag');
      b.addEventListener('pointermove',function(e){
        var r=b.getBoundingClientRect();
        b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.22).toFixed(1)+'px,'+((e.clientY-r.top-r.height/2)*.38).toFixed(1)+'px)';
        b.style.transitionDuration='.12s';
      });
      b.addEventListener('pointerleave',function(){ b.style.transitionDuration=''; b.style.transform=''; });
    });
  }
  /* cámara del hero: las capas se alejan a distinta velocidad */
  (function(){
    var hero=$('.hero'); if(!hero||RM) return;
    var img=hero.querySelector('.hero-img'), art=hero.querySelector('svg'), copy=hero.querySelector('.wrap');
    var base=art?(parseFloat(getComputedStyle(art).opacity)||1):1;
    if(img){img.style.transformOrigin='50% 56%';img.style.willChange='transform';}
    var tk=false;
    function frame(){
      var h=hero.offsetHeight||1, p=Math.max(0,Math.min(1,(window.scrollY||0)/h));
      if(img) img.style.transform='scale('+(1+p*0.44).toFixed(3)+') translate3d(0,'+(p*-4).toFixed(1)+'%,0)';
      if(art){ art.style.transform='scale('+(1+p*0.95).toFixed(3)+')'; art.style.opacity=(base*(1-p*0.92)).toFixed(3); }
      if(copy){ copy.style.transform='translate3d(0,'+(p*-72).toFixed(0)+'px,0)'; copy.style.opacity=Math.max(0,1-p*1.3).toFixed(3); }
      tk=false;
    }
    window.addEventListener('scroll',function(){ if(!tk){tk=true;requestAnimationFrame(frame);} },{passive:true});
    window.addEventListener('resize',frame); frame();
  })();
  window.addEventListener('load',function(){
    if(RM || !window.Lenis) return;
    try{
      var lenis=new window.Lenis({duration:1.08,smoothWheel:true,
        easing:function(t){return Math.min(1,1.001-Math.pow(2,-10*t));}});
      document.documentElement.classList.add('lenis');
      (function raf(t){ lenis.raf(t); requestAnimationFrame(raf); })();
      $$('a[href^="#"]').forEach(function(a){
        var id=a.getAttribute('href'); if(id.length<2) return;
        a.addEventListener('click',function(e){
          var el=document.querySelector(id); if(!el) return;
          e.preventDefault(); lenis.scrollTo(el,{offset:-76});
        });
      });
    }catch(err){}
  });
})();

book();dash();rack();reservas('');exps();mesa();cfg();
})();
