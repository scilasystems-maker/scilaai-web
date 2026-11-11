
import gsap from "gsap";

/* Motor de Scila: la línea, la demostración, la página y el formulario.
   Se arranca una sola vez desde Motor.tsx. */
export function iniciarScila() {
// Una sola vez por documento: la página vive lo mismo que el motor
if (window.__scila) return;
window.__scila = true;
const $=s=>document.querySelector(s);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const root=document.documentElement;
const WAVE='<svg viewBox="0 0 22 14" aria-hidden="true"><path d="M1 7c2 0 2-5 4-5s2 10 4 10 2-8 4-8 2 6 4 6 2-3 4-3"/></svg>';

/* ---------- sectores ---------- */
const SECT={
  clinica:{art:'una',label:'clínica dental',name:'Clínica Sonrisa',serv:'una limpieza',short:'Limpieza',busy:['Revisión','Ortodoncia','Empaste','Implante','Limpieza'],hours:['9:00','10:00','11:00','12:00','13:00'],chip:'Clínica dental',phrase:'Tengo una clínica dental',
    prices:[['Limpieza','45 €'],['Blanqueamiento','190 €'],['Revisión','gratis'],['Empaste','60 €']],sat:'de 10:00 a 14:00',
    call:{ask:'me duele mucho una muela desde ayer',mot:'Dolor de muela',urg:'Alta'},
    quote:{ask:'Hola, ¿cuánto me costaría un blanqueamiento con limpieza?',items:[['Limpieza','1','45 €'],['Blanqueamiento en clínica','1','190 €'],['Revisión previa','1','0 €']],total:'235 €',cheap:['Blanqueamiento en casa con férulas','1','120 €'],cheapTotal:'165 €'},
    rev:{good:'Me trataron genial, cero dolor',bad:'Esperé 40 minutos a que me atendieran',gift:'una limpieza con descuento'}},
  taller:{art:'un',label:'taller',name:'Taller Ruiz',serv:'revisar los frenos',short:'Frenos',busy:['Aceite','ITV previa','Neumáticos','Diagnosis','Embrague'],hours:['9:00','10:00','11:00','12:00','13:00'],chip:'Taller',phrase:'Tengo un taller mecánico',
    prices:[['Cambio de aceite','69 €'],['Pastillas de freno','95 €'],['Pre-ITV','35 €'],['Diagnosis','40 €']],sat:'de 9:00 a 13:00',
    call:{ask:'el coche me hace un ruido raro al frenar',mot:'Ruido al frenar',urg:'Media'},
    quote:{ask:'Hola, ¿me hacéis presupuesto para cambiar pastillas y discos delanteros?',items:[['Discos delanteros','2','140 €'],['Pastillas delanteras','1','65 €'],['Mano de obra','1,5 h','75 €']],total:'280 € + IVA',cheap:['Solo pastillas (discos en buen estado)','1','65 €'],cheapTotal:'140 € + IVA'},
    rev:{good:'Rápidos y honestos, volveré',bad:'Me dieron el coche un día tarde',gift:'un lavado gratis en la próxima revisión'}},
  peluqueria:{art:'una',label:'peluquería',name:'Peluquería Alba',serv:'un corte y color',short:'Corte y color',busy:['Corte','Mechas','Peinado','Color','Barba'],hours:['10:00','11:00','12:00','17:00','18:00'],chip:'Peluquería',phrase:'Tengo una peluquería',
    prices:[['Corte','18 €'],['Color','35 €'],['Mechas','55 €'],['Peinado','20 €']],sat:'de 9:00 a 14:00',
    call:{ask:'me caso en junio y quería reservar peinado y maquillaje',mot:'Novia · junio',urg:'Baja'},
    quote:{ask:'Hola, ¿cuánto cuesta el paquete de novia?',items:[['Prueba de peinado','1','40 €'],['Peinado y maquillaje','1','180 €'],['Desplazamiento','1','30 €']],total:'250 €',cheap:['Solo peinado, en el salón','1','120 €'],cheapTotal:'160 €'},
    rev:{good:'Me encanta cómo me ha quedado',bad:'Me cobraron más de lo que me dijeron',gift:'un tratamiento de regalo en tu próxima visita'}},
  restaurante:{art:'un',label:'restaurante',name:'Restaurante La Plaza',serv:'una mesa para cuatro',short:'Mesa 4',busy:['Mesa 2','Mesa 6','Mesa 8','Mesa 3','Mesa 5'],hours:['13:30','14:00','14:30','21:00','21:30'],chip:'Restaurante',phrase:'Tengo un restaurante',
    prices:[['Menú del día','14 €'],['Menú fin de semana','24 €'],['Menú infantil','10 €'],['Menú de grupo','30 €']],sat:'de 13:00 a 16:00 y de 20:30 a 23:30',
    call:{ask:'quería reservar mesa para doce personas el sábado',mot:'Grupo de 12 · sábado',urg:'Media'},
    quote:{ask:'Hola, ¿me pasáis presupuesto para una comunión de 30 personas?',items:[['Menú comunión adultos','24','720 €'],['Menú infantil','6','90 €'],['Tarta','1','60 €']],total:'870 €',cheap:['Menú adultos reducido','24','600 €'],cheapTotal:'750 €'},
    rev:{good:'La comida, de diez',bad:'Tardaron mucho en traer los postres',gift:'el postre invitado en tu próxima visita'}},
  fisio:{art:'una',label:'clínica de fisioterapia',name:'Fisio Vega',serv:'una sesión de espalda',short:'Espalda',busy:['Sesión','Valoración','Masaje','Punción','Sesión'],hours:['9:00','10:00','11:00','17:00','18:00'],chip:'Fisioterapia',phrase:'Tengo una clínica de fisio',
    prices:[['Sesión','35 €'],['Valoración','gratis'],['Bono 5 sesiones','160 €'],['Punción seca','40 €']],sat:'de 9:00 a 13:00',
    call:{ask:'me hice daño en la rodilla jugando al pádel',mot:'Lesión de rodilla',urg:'Media'},
    quote:{ask:'Hola, ¿cuánto me costaría el tratamiento para la espalda?',items:[['Valoración','1','0 €'],['Sesiones de tratamiento','8','280 €'],['Pauta de ejercicios','1','0 €']],total:'280 €',cheap:['Bono 5 sesiones','1','160 €'],cheapTotal:'160 €'},
    rev:{good:'Salí sin dolor después de dos sesiones',bad:'Me cambiaron la cita sin avisar',gift:'una sesión con descuento'}},
  inmobiliaria:{art:'una',label:'inmobiliaria',name:'Inmobiliaria Centro',serv:'ver el piso de la calle Mayor',short:'Visita c/ Mayor',busy:['Visita','Firma','Tasación','Visita','Llaves'],hours:['10:00','11:00','12:00','17:00','18:00'],chip:'Inmobiliaria',phrase:'Tengo una inmobiliaria',
    prices:[['Tasación','gratis'],['Gestión de alquiler','1 mes'],['Venta','3 %'],['Certificado energético','90 €']],sat:'de 10:00 a 13:30',
    call:{ask:'quería ver el piso de la calle Mayor',mot:'Visita piso c/ Mayor',urg:'Media'},
    quote:{ask:'Hola, ¿cuánto me cobraríais por vender mi piso?',items:[['Tasación','1','0 €'],['Honorarios de venta','3 %','4.500 €'],['Certificado energético','1','90 €']],total:'4.590 €',cheap:['Honorarios con exclusiva','2,5 %','3.750 €'],cheapTotal:'3.840 €'},
    rev:{good:'Nos encontraron piso en dos semanas',bad:'No me devolvieron la llamada',gift:'una tasación gratis'}},
  otro:{art:'un',label:'negocio',name:'Tu negocio',serv:'una cita',short:'Cita',busy:['Cita','Reunión','Cita','Visita','Cita'],hours:['9:00','10:00','11:00','12:00','13:00'],chip:null,phrase:'',
    prices:[['Servicio básico','40 €'],['Servicio completo','90 €'],['Revisión','gratis'],['Urgencia','60 €']],sat:'de 10:00 a 14:00',
    call:{ask:'quería pedir cita para esta semana',mot:'Pedir cita',urg:'Media'},
    quote:{ask:'Hola, ¿me hacéis presupuesto del servicio completo?',items:[['Servicio completo','1','90 €'],['Desplazamiento','1','20 €'],['Materiales','1','35 €']],total:'145 €',cheap:['Servicio básico','1','40 €'],cheapTotal:'95 €'},
    rev:{good:'Muy profesionales',bad:'Nadie me contestó el teléfono',gift:'un descuento en tu próxima visita'}}
};
const JOBS={
  citas:{chip:'Agendar citas',who:'Laura',time:'23:48',day:'Martes',left:'chat',big:'No era solo Laura.'},
  atencion:{chip:'Atender clientes',who:'Marcos',time:'21:37',day:'Viernes',left:'chat',big:'No era solo Marcos.'},
  llamadas:{chip:'Coger llamadas',who:'Andrés',time:'20:40',day:'Domingo',left:'call',big:'No era solo Andrés.'},
  presupuestos:{chip:'Hacer presupuestos',who:'Javier',time:'23:05',day:'Sábado',left:'chat',big:'No era solo Javier.'},
  facturas:{chip:'Ordenar facturas',who:null,time:'02:14',day:'Lunes',left:'inbox',big:'No era solo una factura.'},
  resenas:{chip:'Responder reseñas',who:null,time:'22:15',day:'Domingo',left:'reviews',big:'No era solo una reseña.'}
};
function detect(text){
  const t=norm(text);
  const has=(...k)=>k.some(x=>t.includes(x));
  let s='otro';
  if(has('fisio')) s='fisio';
  else if(has('dental','dentist','odonto','clinica','medic','consulta','veterin','psicolog')) s='clinica';
  else if(has('taller','mecanic','coche','vehicul','neumatic','chapa')) s='taller';
  else if(has('pelu','barber','estetica','belleza','unas')) s='peluqueria';
  else if(has('restaur','bar ','cafeter','comida','cocina','mesas')) s='restaurante';
  else if(has('inmobil','pisos','alquiler','vivienda')) s='inmobiliaria';
  let pr=null, job=null;
  if(has('presup')){ pr='presupuestos'; job='presupuestos'; }
  else if(has('factur','papeleo','contabil')){ pr='facturas'; job='facturas'; }
  else if(has('resen','opinion','google')){ pr='resenas'; job='resenas'; }
  else if(has('llamad','telefon','movil')){ pr='llamadas'; job='llamadas'; }
  else if(has('whatsapp','mensaj','chat','pregunt','clientes')){ pr='mensajes'; job='atencion'; }
  else if(has('noche','cerrad','fin de semana','horario')){ pr='fuera'; job='citas'; }
  else if(has('cita','agenda','reserv')){ pr='citas'; job='citas'; }
  return {s,pr,job};
}
function detectJob(text){ const t=norm(text); const map=[['presupuestos',['presup']],['facturas',['factur','papel']],['resenas',['resen','opinion']],['llamadas',['llamad','telefon']],['atencion',['atend','clientes','pregunt','mensaj']],['citas',['cita','agend','reserv']]]; for(const [k,ws] of map) if(ws.some(w=>t.includes(w))) return k; return null; }
const PROB={llamadas:', y se te escapan llamadas',mensajes:', y no llegas a todos los mensajes',fuera:', y fuera de horario no contesta nadie',citas:', y las citas te comen el día',presupuestos:', y los presupuestos se te acumulan',facturas:', y el papeleo te quita horas',resenas:', y las reseñas se quedan sin responder'};

/* ---------- estado ---------- */
const S={sector:'clinica',name:'Clínica Sonrisa',pr:null,job:'citas',suggested:'citas',step:'sector',branch:null,act:1,first:'',nameSug:'',ai:null,custom:null,design:null,spec:null,nameSet:false};

/* ---------- IA: Scila piensa casos nuevos ----------
   El navegador nunca habla con el proveedor de IA: pide a /api/scila
   («interpretar» o «diseñar») y el servidor construye las instrucciones,
   guarda la clave y limita las peticiones. La respuesta llega por partes
   (texto plano) para enseñar la idea mientras se escribe. */
const AI_ENDPOINT="/api/scila";
async function askAI(tipo,datos,{onText,signal}={}){
  const r=await fetch(AI_ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({tipo,...datos}),signal});
  if(!r.ok||!r.body) throw {code:r.status===429?"rate_limited":"http"};
  const lector=r.body.getReader(), dec=new TextDecoder(); let text="";
  for(;;){ const {done,value}=await lector.read(); if(done) break; text+=dec.decode(value,{stream:true}); if(onText) onText({text}); }
  return text;
}
function parseJSON(t){ const a=t.indexOf('{'), b=t.lastIndexOf('}'); if(a<0||b<=a) throw {code:'parse'}; return JSON.parse(t.slice(a,b+1)); }
function partialStr(text,key){ const m=text.match(new RegExp('"'+key+'"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)')); if(!m) return ''; return m[1].replace(/\\n/g,' ').replace(/\\"/g,'"').replace(/\\\\/g,'\\').replace(/\\u([0-9a-fA-F]{4})/g,(_,h)=>String.fromCharCode(parseInt(h,16))).replace(/\\$/,''); }
/* validación: la IA nunca toca el HTML; todo pasa por aquí y se pinta como texto */
const str=(v,n)=>(typeof v==='string'||typeof v==='number')?String(v).replace(/\s+/g,' ').trim().slice(0,n):'';
const arr=v=>Array.isArray(v)?v:[];
function cleanSteps(list,max){
  const out=[];
  for(const s of arr(list)){
    if(!s||typeof s!=='object') continue; const t=str(s.t,10);
    let o=null;
    if(t==='cap'||t==='cliente'||t==='scila'||t==='nota'){ const x=str(s.texto,t==='nota'?200:150); if(x) o={t,x}; }
    else if(t==='piensa'){ const x=str(s.texto,44).toLowerCase(); if(x) o={t,x}; }
    else if(t==='foto'){ o={t,x:str(s.texto,90)||'Foto'}; }
    else if(t==='dato'||t==='ficha'){ const c=str(s.campo,18), v=str(s.valor,44); if(c&&v) o={t,c,v}; }
    else if(t==='firma'){ o={t,x:str(s.nombre,30)||'Cliente'}; }
    else if(t==='boton'){ o={t,x:str(s.texto,26)||'Enviar'}; }
    else if(t==='entra'){ const de=str(s.de,26), as=str(s.asunto,60); if(de||as) o={t,c:[de||'—',as||'—']}; }
    else if(t==='fila'){ const c=arr(s.celdas).map(x=>str(x,40)).slice(0,3); if(c.some(Boolean)) o={t,c,st:['aviso','total'].includes(s.estilo)?s.estilo:'nueva'}; }
    else if(t==='marca'){ o={t,i:Math.max(0,Math.min(7,parseInt(s.fila,10)||0)),st:s.estilo==='aviso'?'warn':'hl'}; }
    else if(t==='sello'){ const x=str(s.texto,13).toUpperCase(); if(x) o={t,x}; }
    if(o) out.push(o); if(out.length>=max) break;
  }
  return out;
}
function normalizeSpec(r){
  if(!r||typeof r!=='object'||r.ok===false) return null;
  const LK={chat:'chat',llamada:'call',app:'app',bandeja:'inbox'}, RK={tabla:'table',ficha:'fields'};
  const iz=r.izq||{}, de=r.der||{};
  let hora=str(r.hora,5); const hh=parseInt(hora,10); if(!/^\d{1,2}:\d{2}$/.test(hora)||(hh>=5&&hh<17)) hora='21:30';
  const sp={idea:str(r.idea,320),titulo:str(r.titulo,34)||'Tu caso',dia:str(r.dia,12)||'Jueves',hora,reloj:str(r.reloj,64),
    L:{k:LK[iz.tipo]||'chat',title:str(iz.titulo,30),sub:str(iz.sub,40)},
    R:{k:RK[de.tipo]||'table',title:str(de.titulo,34)||'Tu plataforma',meta:str(de.meta,24)},
    grande:str(r.grande,40)||'No era solo un caso.'};
  if(sp.R.k==='table'){ sp.R.cols=arr(de.columnas).map(c=>str(c,16)).filter(Boolean).slice(0,3); if(!sp.R.cols.length) sp.R.cols=['Detalle','Estado'];
    sp.R.rows=arr(de.filas).slice(0,3).map(row=>fit(arr(row).map(x=>str(x,40)),sp.R.cols.length)); }
  else { sp.R.fields=arr(de.campos).map(c=>str(c,16)).filter(Boolean).slice(0,5); if(sp.R.fields.length<2) sp.R.fields=['Nombre','Motivo','Estado']; }
  sp.steps=cleanSteps(r.pasos,16);
  const d=r.decision||{}; const op=arr(d.opciones).map((o,i)=>({k:'o'+i,id:str(o&&o.id,6),t:str(o&&o.texto,34)})).filter(o=>o.t).slice(0,3);
  if(op.length>=2){ const ramas=d.ramas||{}; sp.choice={label:str(d.texto,60)||'Decide tú qué hace Scila:',opts:op.map(o=>[o.k,o.t]),br:Object.fromEntries(op.map(o=>[o.k,cleanSteps(ramas[o.id],6)]))}; }
  sp.night=arr(r.noche).slice(0,4).map(x=>({n:Math.max(0,Math.min(999,parseInt(x&&x.n,10)||0)),t:str(x&&x.texto,22)})).filter(x=>x.t);
  sp.pops=arr(r.pops).map(x=>str(x,36)).filter(Boolean).slice(0,10);
  sp.morning=arr(r.manana).slice(0,3).map(x=>[str(x&&x.n,5)||'1',str(x&&x.texto,42),str(x&&x.detalle,120)]).filter(x=>x[1]);
  if(sp.steps.length<3) return null;
  return sp;
}
function fit(c,n){ c=c.slice(0,n); while(c.length<n) c.push(''); return c; }
const fillN=s=>String(s).split('{NEGOCIO}').join(S.name);

/* compila la escena de la IA al guion que ya entiende exec() */
function compileSpec(sp){
  const T=sp.hora, Lk=sp.L.k, Rk=sp.R.k, out=[];
  let side='L', hung=false;
  const go=(to,list)=>{ if(!to||to===side) return; if(Lk==='call'&&!hung&&to!=='L'&&list.inBranch){ list.push(['hang']); hung=true; }
    if(to==='L') list.push(['cam','chat2']); else if(to==='R'){ list.push(['cam','tool2']); list.push(['pulse','c2',1]); } else list.push(['cam','all']); side=to; };
  const one=(s,list)=>{
    const x=s.x!==undefined?fillN(s.x):'';
    switch(s.t){
      case 'cap': list.push(['cap',T,x]); break;
      case 'piensa': list.push(['think',x]); break;
      case 'cliente': if(Lk==='inbox') return; go('L',list); list.push(Lk==='chat'?['in',x]:Lk==='call'?['cin',x]:['amsg','cl',x]); break;
      case 'scila': if(Lk==='inbox') return; go('L',list); list.push(Lk==='chat'?['out',x]:Lk==='call'?['cout',x]:['amsg','ag',x]); break;
      case 'foto': if(Lk!=='app') return; go('L',list); list.push(['afoto',x]); break;
      case 'dato': if(Lk!=='app') return; go('L',list); list.push(['adato',fillN(s.c),fillN(s.v)]); break;
      case 'firma': if(Lk!=='app') return; go('L',list); list.push(['afirma',x]); break;
      case 'boton': if(Lk!=='app') return; go('L',list); list.push(['aboton',x]); break;
      case 'entra': if(Lk!=='inbox') return; go('L',list); list.push(['row','L',s.c.map(fillN),'new']); list.push(['pulse','c1',1]); break;
      case 'fila': go('R',list); if(Rk==='table') list.push(['row','R',fit(s.c.map(fillN),sp.R.cols.length),s.st==='aviso'?'warn':s.st==='total'?'total':'new']); else list.push(['field',s.c[0]?fillN(s.c[0]):sp.R.fields[0],fillN(s.c.slice(1).filter(Boolean).join(' · ')||s.c[0])]); break;
      case 'ficha': go('R',list); if(Rk==='fields') list.push(['field',fillN(s.c),fillN(s.v)]); else list.push(['row','R',fit([fillN(s.c),fillN(s.v)],sp.R.cols.length),'new']); break;
      case 'marca': if(Rk!=='table') return; go('R',list); list.push(['hl','R',s.i,s.st]); break;
      case 'sello': go('R',list); list.push(['stamp',x,Rk==='table'?'lastR':null]); break;
      case 'nota': go('A',list); list.push(['note',x]); break;
    }
  };
  out.push(['cam','left',1.3]); if(Lk==='call') out.push(['ring']);
  sp.steps.forEach(s=>one(s,out));
  if(sp.choice){
    const echo=Lk==='chat'?'chat':Lk==='call'?'call':'none';
    const cside=(Lk==='chat'||Lk==='call')?'L':(side==='L'?'L':'R');
    if(cside==='L'&&side!=='L') out.push(['cam','chat2']);
    const startSide=cside, br={};
    for(const [k,lab] of sp.choice.opts){ const list=[]; list.inBranch=true; side=startSide; hung=false; const bs=sp.choice.br[k]||[]; if(!bs.length||bs[0].t!=='cap') list.push(['cap',T,echo==='none'?`${fillN(lab)}. Scila se pone con ello.`:'Scila le contesta al momento.']); bs.forEach(s=>one(s,list)); if(Lk==='call'&&!hung) list.push(['hang']); if(!list.some(st=>st[0]==='note')){ list.push(['cam','all']); list.push(['note',fillN((sp.morning[0]&&sp.morning[0][2])||'Todo apuntado. Lo tienes en el resumen de la mañana.')]); } br[k]=list; }
    out.push(['cap','Tu turno',echo==='none'?'Ahora decides tú.':'Ahora eres tú el cliente.']);
    out.push(['choice',sp.choice.opts.map(o=>[o[0],fillN(o[1])]),fillN(sp.choice.label),startSide,echo,br]);
  } else if(!sp.steps.some(s=>s.t==='nota')){ out.push(['cam','all']); }
  return out;
}

/* diseño en segundo plano, con la idea en directo */
function startDesign(ask){
  if(S.design&&S.design.ask===ask&&!S.design.err) return S.design;
  if(S.design&&S.design.ctrl) S.design.ctrl.abort();
  const D={ask,idea:'',spec:null,err:null,done:false,ctrl:(typeof AbortController!=='undefined'?new AbortController():null),subs:new Set()};
  const tell=()=>D.subs.forEach(f=>{ try{ f(D); }catch{ /* un oyente que falla no para a los demás */ } });
  D.promise=askAI('disenar',{negocio:(S.ai&&S.ai.negocio)||(S.sector!=='otro'?SECT[S.sector].label:'negocio'),contado:S.first||'',tarea:ask},{signal:D.ctrl&&D.ctrl.signal,onText:({text})=>{ const i=partialStr(text||'','idea'); if(i&&i!==D.idea){ D.idea=i; tell(); } }})
    .then(t=>{ const raw=parseJSON(t); if(raw&&raw.ok===false) throw {code:'refused',msg:str(raw.motivo,160)}; const sp=normalizeSpec(raw); if(!sp) throw {code:'invalid'}; D.spec=sp; if(sp.idea) D.idea=sp.idea; D.done=true; tell(); return sp; })
    .catch(e=>{ D.err=e||{code:'error'}; D.done=true; tell(); throw D.err; });
  D.promise.catch(()=>{});
  S.design=D; return D;
}


/* ---------- la línea: Scila ---------- */
const cv=$('#cv'), ctx=cv.getContext('2d');
let W=innerWidth, H=innerHeight, DPR=1;
const NP=900, PX=new Float32Array(NP), PY=new Float32Array(NP), FX=new Float32Array(NP), FY=new Float32Array(NP);
function resize(){ DPR=Math.min(2,devicePixelRatio||1); W=innerWidth; H=innerHeight; cv.width=Math.round(W*DPR); cv.height=Math.round(H*DPR); ctx.setTransform(DPR,0,0,DPR,0,0); }
addEventListener('resize',resize); resize();
const L={alpha:1,alphaT:1,focus:null,mode:'idle',t0:0,dur:1.2,energy:.6,listen:0,think:0,color:[120,101,255],width:2.6,netA:0};
let mouse={x:-999,y:-999}; addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY},{passive:true});
const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
function rectOf(sel){ const e=typeof sel==='string'?$(sel):sel; return e?e.getBoundingClientRect():null; }
function wave(u,t,amp,ph=0){ const env=Math.pow(Math.sin(Math.PI*u),1.4); return env*(Math.sin(u*9+t*2.1+ph)*.55+Math.sin(u*17-t*3.3+ph*1.7)*.3+Math.sin(u*31+t*5.2+ph*.6)*.18)*amp; }
function rrAt(r,rad,s,o){ const w=r.width,h=r.height; rad=Math.min(rad,w/2,h/2); const sw=w-2*rad,sh=h-2*rad,q=Math.PI*rad/2,Lg=2*sw+2*sh+4*q; let d=(((s%1)+1)%1)*Lg,a;
  if(d<sw){o.x=r.left+rad+d;o.y=r.top;return} if((d-=sw)<q){a=-Math.PI/2+d/rad;o.x=r.right-rad+Math.cos(a)*rad;o.y=r.top+rad+Math.sin(a)*rad;return}
  if((d-=q)<sh){o.x=r.right;o.y=r.top+rad+d;return} if((d-=sh)<q){a=d/rad;o.x=r.right-rad+Math.cos(a)*rad;o.y=r.bottom-rad+Math.sin(a)*rad;return}
  if((d-=q)<sw){o.x=r.right-rad-d;o.y=r.bottom;return} if((d-=sw)<q){a=Math.PI/2+d/rad;o.x=r.left+rad+Math.cos(a)*rad;o.y=r.bottom-rad+Math.sin(a)*rad;return}
  if((d-=q)<sh){o.x=r.left;o.y=r.bottom-rad-d;return} d-=sh;a=Math.PI+d/rad;o.x=r.left+rad+Math.cos(a)*rad;o.y=r.top+rad+Math.sin(a)*rad; }
function rrLen(r,rad){ rad=Math.min(rad,r.width/2,r.height/2); return 2*(r.width-2*rad)+2*(r.height-2*rad)+2*Math.PI*rad; }
function rrS(r,rad,side){ rad=Math.min(rad,r.width/2,r.height/2); const sw=r.width-2*rad,sh=r.height-2*rad,q=Math.PI*rad/2,Lg=2*sw+2*sh+4*q; return {top:(sw/2)/Lg,right:(sw+q+sh/2)/Lg,bottom:(sw+q+sh+q+sw/2)/Lg,left:(sw+q+sh+q+sw+q+sh/2)/Lg}[side]; }
let lay=null;
function readScene(){
  const pe=$('#L'), ae=$('#R'), ce=$('#core'); if(!pe||!ae||!ce) return null;
  const sc=CAM.s, g=r=>({left:r.left-1.4,top:r.top-1.4,right:r.right+1.4,bottom:r.bottom+1.4,width:r.width+2.8,height:r.height+2.8});
  const lr=g(pe.getBoundingClientRect()), rr=g(ae.getBoundingClientRect()), cr=ce.getBoundingClientRect();
  const cx=cr.left+cr.width/2, cy=cr.top+cr.height/2;
  const horiz=Math.abs((lr.left+lr.width/2)-cx)>Math.abs((lr.top+lr.height/2)-cy);
  const lrad=(+pe.dataset.rad||20)*sc, rrad=(+ae.dataset.rad||20)*sc, cw=Math.min(220,cr.width*.95);
  const ls=horiz?'right':'bottom', rs=horiz?'left':'top';
  const la={},ra={}; rrAt(lr,lrad,rrS(lr,lrad,ls),la); rrAt(rr,rrad,rrS(rr,rrad,rs),ra);
  const c0={x:cx-cw/2,y:cy}, c1={x:cx+cw/2,y:cy};
  const segs=[{k:'l',len:rrLen(lr,lrad)},{k:'c1',len:Math.hypot(c0.x-la.x,c0.y-la.y)},{k:'core',len:cw},{k:'c2',len:Math.hypot(ra.x-c1.x,ra.y-c1.y)},{k:'r',len:rrLen(rr,rrad)}];
  const tot=segs.reduce((a,s)=>a+s.len,0); let acc=0; segs.forEach(s=>{s.a=acc/tot; acc+=s.len; s.b=acc/tot;});
  return {lr,rr,lrad,rrad,la,ra,c0,c1,cw,cx,cy,ls,rs,segs};
}
const P={x:0,y:0};
function target(i,t){
  const u=i/(NP-1);
  if(L.mode==='cover'){ const c=clay; if(!c) return P; const n=c.length-1, f=Math.min(1,Math.max(0,u))*n, k=Math.max(0,Math.min(n-1,Math.floor(f))), v=f-k;
    const p0=c[Math.max(0,k-1)], p1=c[k], p2=c[k+1], p3=c[Math.min(n,k+2)], v2=v*v, v3=v2*v;
    P.x=.5*(2*p1.x+(-p0.x+p2.x)*v+(2*p0.x-5*p1.x+4*p2.x-p3.x)*v2+(-p0.x+3*p1.x-3*p2.x+p3.x)*v3);
    P.y=.5*(2*p1.y+(-p0.y+p2.y)*v+(2*p0.y-5*p1.y+4*p2.y-p3.y)*v2+(-p0.y+3*p1.y-3*p2.y+p3.y)*v3)+Math.sin(u*11+t*1.2)*(3+10*L.energy); return P; }
  if(L.mode==='mesa'){ const m=mlay; if(!m) return P;
    if(u<m.a){ const v=u/m.a; P.x=m.sx+(m.ent.x-m.sx)*v; P.y=m.sy+(m.ent.y-m.sy)*v+Math.sin(Math.PI*v)*Math.sin(v*8+t*2.2)*9; return P; }
    rrAt(m.r,m.rad,m.s0+((u-m.a)/(1-m.a))*.9995,P); return P; }
  if(L.mode==='idle'||L.mode==='morning'||L.mode==='cidle'){
    const r=rectOf(L.mode==='idle'?'#vslot':L.mode==='cidle'?'#cslot':'#mslot')||{top:H/2,height:0};
    const x0=Math.max(16,W*.05), x1=W-x0, x=x0+(x1-x0)*u, y=r.top+r.height/2;
    let bump=0; if(L.mode==='idle'||L.mode==='cidle'){ const dy=Math.abs(mouse.y-y); if(dy<150){ bump=Math.exp(-Math.pow((x-mouse.x)/130,2))*(1-dy/150)*28; } }
    const amp=(L.mode==='morning'?10:16)+Math.sin(t*.9)*4+46*L.energy+60*L.listen+bump;
    P.x=x; P.y=y+wave(u,t,amp); return P;
  }
  if(L.mode==='core'){
    const c=rectOf('#core'); const cx=c?c.left+c.width/2:W/2, cy=c?c.top+c.height/2:H/2; const w=Math.min(360,W*.55);
    P.x=cx-w/2+w*u; P.y=cy+wave(u,t*1.6,22+50*L.think+30*L.energy); return P;
  }
  if(!lay) return P;
  const s=lay.segs.find(g=>u<=g.b)||lay.segs[4], v=(u-s.a)/Math.max(1e-6,s.b-s.a);
  if(s.k==='l'){ rrAt(lay.lr,lay.lrad,rrS(lay.lr,lay.lrad,lay.ls)+v,P); return P; }
  if(s.k==='r'){ rrAt(lay.rr,lay.rrad,rrS(lay.rr,lay.rrad,lay.rs)+v,P); return P; }
  if(s.k==='c1'){ P.x=lay.la.x+(lay.c0.x-lay.la.x)*v; P.y=lay.la.y+(lay.c0.y-lay.la.y)*v; return P; }
  if(s.k==='c2'){ P.x=lay.c1.x+(lay.ra.x-lay.c1.x)*v; P.y=lay.c1.y+(lay.ra.y-lay.c1.y)*v; return P; }
  P.x=lay.c0.x+lay.cw*v; P.y=lay.cy+Math.pow(Math.sin(Math.PI*v),1.2)*(Math.sin(v*12+t*4.2)*.6+Math.sin(v*23-t*6.1)*.35)*(12+34*L.think); return P;
}
let clay=null;
function readCover(){ const fr=[...document.querySelectorAll('#frags .frag')].filter(e=>e.offsetParent); if(!fr.length) return null; const box=$('#portada').getBoundingClientRect();
  const narrow=W<860, f0=fr[0].getBoundingClientRect(), fl=fr[fr.length-1].getBoundingClientRect();
  const pts=[{x:-40,y:narrow?f0.top+f0.height*.5:box.top+box.height*.24}]; fr.forEach(e=>{ const r=e.getBoundingClientRect(); pts.push({x:r.left+r.width/2,y:r.top+r.height/2}); }); pts.push({x:W+40,y:narrow?fl.bottom+30:box.top+box.height*.97}); return pts; }
let mlay=null;
function readMesa(){ const el=L.focus; if(!el) return null; const b=el.getBoundingClientRect(); if(!b.width) return null;
  const g=1.6, r={left:b.left-g,top:b.top-g,right:b.right+g,bottom:b.bottom+g,width:b.width+2*g,height:b.height+2*g};
  const left=el.dataset.from==='left', rad=(+el.dataset.rad||20)+g, ent={}, s0=rrS(r,rad,left?'left':'right'); rrAt(r,rad,s0,ent);
  const sx=left?-40:W+40, sy=ent.y-Math.min(140,r.height*.3), inLen=Math.hypot(ent.x-sx,ent.y-sy), per=rrLen(r,rad);
  return {r,rad,s0,ent,sx,sy,a:inLen/(inLen+per)}; }
function lineTo(mode,dur=1.2,sweep=0){ L.sweep=sweep; for(let i=0;i<NP;i++){ FX[i]=PX[i]; FY[i]=PY[i]; } L.mode=mode; L.dur=RM?.01:dur; L.t0=performance.now()/1000; }
/* red de la escala */
const NET=[]; const NN=innerWidth<760?42:76;
for(let i=0;i<NN;i++){ const y=1-2*(i+.5)/NN, r=Math.sqrt(1-y*y), th=i*2.39996; NET.push({x:Math.cos(th)*r,y:y*.78,z:Math.sin(th)*r,born:1e9,ph:Math.random()*6.28,sp:.35+Math.random()*.5,dir:Math.random()<.5?1:-1}); }
let netR=0, pulses=[], rings=[];
function pulse(k,dir){ pulses.push({k,dir,t0:performance.now(),dur:650}); setTimeout(()=>{ L.think=Math.max(L.think,.6); setTimeout(()=>{ if(!thinking) L.think=0; },450); },600); }
let thinking=false;
function frame(now){
  const t=now/1000;
  L.energy+=(0-L.energy)*.025; L.listen+=(0-L.listen)*.08;
  if(L.mode==='scene') lay=readScene()||lay;
  if(L.mode==='mesa') mlay=readMesa()||mlay;
  if(L.mode==='cover') clay=readCover()||clay;
  L.alpha+=(L.alphaT-L.alpha)*.07;
  ctx.clearRect(0,0,W,H);
  /* escala */
  if(L.netA>0.01){
    const c=rectOf('#core'); const cx=c?c.left+c.width/2:W/2, cy=c?c.top+c.height/2:H/2;
    const R=netR, ry=t*.12, ca=Math.cos(ry), sa=Math.sin(ry);
    for(const n of NET){
      const age=now-n.born; if(age<0) continue;
      const a=Math.min(1,age/600);
      const X=n.x*ca+n.z*sa, Z=-n.x*sa+n.z*ca, sc=1+Z*.22;
      const px=cx+X*R*sc*1.25, py=cy+n.y*R*sc, f=(Z+1)/2;
      ctx.strokeStyle=`rgba(156,140,255,${(.05+.22*f)*a*L.netA})`; ctx.lineWidth=1;
      ctx.beginPath(); ctx.moveTo(cx,cy); ctx.quadraticCurveTo((cx+px)/2,(cy+py)/2-30*f,px,py); ctx.stroke();
      const pp=((t*n.sp+n.ph)%1+1)%1, q=n.dir>0?pp:1-pp; const mx=(cx+px)/2, my=(cy+py)/2-30*f;
      const bx=(1-q)*(1-q)*cx+2*(1-q)*q*mx+q*q*px, by=(1-q)*(1-q)*cy+2*(1-q)*q*my+q*q*py;
      ctx.fillStyle=`rgba(214,204,255,${(.25+.7*f)*a*L.netA})`; ctx.beginPath(); ctx.arc(bx,by,1.2+1.4*f,0,6.283); ctx.fill();
      ctx.fillStyle=`rgba(${f>.55?'236,232,255':'156,140,255'},${(.3+.7*f)*a*L.netA})`; ctx.beginPath(); ctx.arc(px,py,(2.2+3.2*f)*(.6+.4*a),0,6.283); ctx.fill();
      n.sx=px; n.sy=py; n.f=f;
    }
  }
  /* línea */
  if(L.draw&&L.mode==='cover'&&clay){ const pr=Math.min(1,Math.max(0,(t-L.t0)/L.draw)), head=1-Math.pow(1-pr,1.6);
    for(let i=0;i<NP;i++){ const tg=target(Math.round(Math.min(i/(NP-1),head)*(NP-1)),t); PX[i]=tg.x; PY[i]=tg.y; }
    if(pr>=1){ L.draw=0; for(let i=0;i<NP;i++){ FX[i]=PX[i]; FY[i]=PY[i]; } L.t0=t-10; }
  } else
  for(let i=0;i<NP;i++){
    const u=i/(NP-1), tg=target(i,t), d=RM?0:(L.sweep?u*L.sweep:Math.abs(u-.5)*.55);
    const k=ease(Math.min(1,Math.max(0,(t-L.t0-d)/L.dur)));
    PX[i]=FX[i]+(tg.x-FX[i])*k; PY[i]=FY[i]+(tg.y-FY[i])*k;
  }
  const [r,g,b]=L.color;
  const LA=L.alpha;
  if(LA>.01&&(L.mode==='idle'||L.mode==='morning'||L.mode==='cidle')){
    [[1.9,.55,.4],[3.7,.35,.22]].forEach(([ph,sc,al])=>{ ctx.beginPath(); for(let i=0;i<NP;i+=3){ const u=i/(NP-1); const x=PX[i], y=PY[i]+wave(u,t*1.07,(16+46*L.energy)*sc,ph)-wave(u,t,(16+46*L.energy)*sc*.6,0); if(i) ctx.lineTo(x,y); else ctx.moveTo(x,y);} ctx.strokeStyle=`rgba(${r},${g},${b},${al*LA})`; ctx.lineWidth=1; ctx.stroke(); });
  }
  if(LA>.01){ ctx.beginPath(); for(let i=0;i<NP;i++){ if(i) ctx.lineTo(PX[i],PY[i]); else ctx.moveTo(PX[i],PY[i]); }
  ctx.strokeStyle=`rgba(${r},${g},${b},${LA})`; ctx.lineWidth=L.width; ctx.lineJoin='round'; ctx.lineCap='round'; ctx.stroke(); }
  if(lay&&L.mode==='scene'){
    pulses=pulses.filter(p=>{ const e=(now-p.t0)/p.dur; if(e>1.12) return false; const s=lay.segs.find(g=>g.k===p.k); const ee=ease(Math.min(1,e));
      const head=p.dir>0?s.a+(s.b-s.a)*ee:s.b-(s.b-s.a)*ee, span=(s.b-s.a)*.4;
      const a0=Math.max(0,p.dir>0?head-span:head), a1=Math.min(1,p.dir>0?head:head+span), i0=Math.floor(a0*(NP-1)), i1=Math.ceil(a1*(NP-1));
      ctx.beginPath(); for(let i=i0;i<=i1;i++){ if(i===i0) ctx.moveTo(PX[i],PY[i]); else ctx.lineTo(PX[i],PY[i]); } ctx.strokeStyle='rgba(236,232,255,.95)'; ctx.lineWidth=4.5; ctx.stroke();
      const hi=Math.round(head*(NP-1)); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(PX[hi],PY[hi],4.5,0,6.283); ctx.fill(); return true; });
  }
  rings=rings.filter(q=>{ const e=(now-q.t0)/750; if(e>1) return false; ctx.beginPath(); ctx.arc(q.x,q.y,8+e*46,0,6.283); ctx.strokeStyle=`rgba(${r},${g},${b},${(1-e)*.85})`; ctx.lineWidth=1.6; ctx.stroke(); return true; });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
function ringAt(el){ const r=el.getBoundingClientRect(); rings.push({x:r.left+r.width/2,y:r.top+r.height/2,t0:performance.now()}); }

/* ---------- acto 1: conversación ---------- */
const log=$('#log'), inp=$('#inp'), err=$('#err'), chips=$('#chips');
let sayTok=0;
async function sayS(text){
  const tk=++sayTok; const p=document.createElement('p'); p.className='s'; p.innerHTML=text.split(' ').map(w=>`<span class="w">${esc(w)}</span>`).join(' ');
  log.appendChild(p); trimLog(); 
  for(const w of p.querySelectorAll('.w')){ if(tk!==sayTok){ p.querySelectorAll('.w').forEach(x=>x.classList.add('in')); return; } w.classList.add('in'); L.energy=Math.min(1.2,L.energy+.22); await sleep(RM?0:62); }
}
function sayU(text){ const p=document.createElement('p'); p.className='u'; p.textContent=text; log.appendChild(p); trimLog(); }
function trimLog(){ while(log.children.length>4) log.removeChild(log.firstChild); }
function setChips(list){ chips.innerHTML=list.map(([v,l,rec])=>`<button class="chip${rec?' rec':''}" type="button" data-v="${esc(v)}">${esc(l)}</button>`).join(''); chips.querySelectorAll('.chip').forEach(c=>c.addEventListener('click',()=>{ inp.value=c.dataset.v; submit(); })); }
inp.addEventListener('input',()=>{ L.listen=Math.min(1,L.listen+.35); err.textContent=''; });
$('#form').addEventListener('submit',e=>{ e.preventDefault(); submit(); });
function jobChips(){
  const order=[S.suggested,...Object.keys(JOBS).filter(k=>k!==S.suggested)];
  const std=order.map((k,i)=>{ const rec=i===0&&!!S.pr&&!S.custom; return [JOBS[k].chip, rec?`${JOBS[k].chip} · lo que me has contado`:JOBS[k].chip, rec]; });
  return S.custom?[[S.custom.chip,`${S.custom.chip} · lo que me has contado`,true],...std]:std;
}
async function askJob(){
  inp.placeholder='Elige una o escribe lo que quieras verme hacer'; setChips(jobChips()); S.step='job'; inp.focus({preventScroll:true});
}
function sectorChips(){ setChips(Object.values(SECT).filter(s=>s.chip).map(s=>[s.phrase,s.chip])); }
function waitDots(){ const p=document.createElement('p'); p.className='s wait'; p.setAttribute('role','status'); p.setAttribute('aria-label','Scila está pensando'); p.textContent='Pensando en tu caso…'; log.appendChild(p); trimLog();
  const iv=setInterval(()=>{ L.energy=Math.min(1.2,L.energy+.3); },220); return ()=>{ clearInterval(iv); p.remove(); }; }
const withTimeout=(pr,ms)=>Promise.race([pr,new Promise((_,rej)=>setTimeout(()=>rej({code:'timeout'}),ms))]);
const nWords=v=>v.split(/\s+/).filter(Boolean).length;
let goTok=0;
function goNight(ms){ chips.innerHTML=''; $('.field').style.display='none'; const tk=++goTok; setTimeout(()=>{ if(tk===goTok&&S.act===1&&S.step==='ready'){ startNight(); } },RM?400:ms); }
async function startJob(j){
  S.job=j; sayU(JOBS[j].chip); inp.value=''; S.step='ready';
  await sleep(300);
  const who=JOBS[j].who;
  await sayS(who?`Hecho. Te enseño una noche en ${S.name}. Tú harás de ${j==='llamadas'?'cliente que llama':'cliente'}.`:`Hecho. Te enseño una noche en ${S.name}. Cuando haya que decidir algo, decides tú.`);
  goNight(1300);
}
async function pickCustom(c,typed){
  sayU(typed?c.ask:c.chip); inp.value=''; S.step='designing'; chips.innerHTML=''; $('.field').style.display='none';
  const D=startDesign(c.ask);
  await sleep(300); await sayS(`Déjame pensar cómo lo haría en ${S.name}.`);
  const p=document.createElement('p'); p.className='s idea streaming'; p.innerHTML='<small>Scila está pensando</small><span class="tx"></span>'; log.appendChild(p); trimLog();
  const tx=p.querySelector('.tx'); const iv=setInterval(()=>{ L.energy=Math.min(1.25,L.energy+.32); },200);
  const show=()=>{ tx.textContent=fillN(D.idea||''); };
  show(); D.subs.add(show);
  let ok=true; try{ await withTimeout(D.promise,80000); }catch{ ok=false; }
  D.subs.delete(show); clearInterval(iv); p.classList.remove('streaming');
  if(S.step!=='designing') return;
  if(ok&&D.spec){
    show(); p.querySelector('small').textContent='Así lo haría'; S.spec=D.spec; S.job='custom'; S.step='ready';
    const k=D.spec.L.k; await sayS(k==='chat'||k==='call'?'Ya lo tengo. Cuando toque, tú harás de cliente.':'Ya lo tengo. Cuando haya que decidir algo, decides tú.');
    goNight(2600); return;
  }
  p.remove();
  if(D.err&&D.err.code==='refused'){ S.custom=null; S.design=null; await sayS(D.err.msg||'Eso no puedo enseñártelo. Elige otra cosa.'); $('.field').style.display=''; askJob(); return; }
  S.job=S.suggested; S.step='ready';
  await sayS('Ahora mismo no puedo pensarlo en directo. Te enseño lo más parecido que tengo.');
  goNight(1500);
}
async function submit(){
  const v=inp.value.trim();
  if(S.step==='busy'||S.step==='designing'||S.step==='ready') return;
  if(S.step==='sector'){
    if(!v){ err.textContent='Escribe a qué te dedicas o toca una de las opciones.'; inp.focus(); return; }
    sayU(v); inp.value=''; const d=detect(v);
    if(S.design&&S.design.ctrl) S.design.ctrl.abort();
    Object.assign(S,{sector:d.s,pr:d.pr,suggested:d.job||'citas',first:v,ai:null,custom:null,design:null,spec:null,step:'busy'}); chips.innerHTML='';
    let msg='', nameSug=SECT[S.sector].name;
    if(d.s==='otro'||(!d.pr&&nWords(v)>5)){
      const stop=waitDots();
      try{
        const r=parseJSON(await withTimeout(askAI('interpretar',{texto:v}),25000)); stop();
        if(r&&r.ok===false){ await sayS(str(r.respuesta,200)||'Cuéntame a qué se dedica tu negocio y qué te quita tiempo.'); S.step='sector'; sectorChips(); inp.focus({preventScroll:true}); return; }
        const neg=str(r.negocio,40).toLowerCase(); if(neg) S.ai={negocio:neg,art:r.art==='una'?'una':'un'};
        if(str(r.nombre,40)) nameSug=str(r.nombre,40);
        msg=str(r.respuesta,240);
        if(r.trabajo&&JOBS[r.trabajo]){ S.suggested=r.trabajo; S.pr=S.pr||r.trabajo; }
        if(r.propuesta&&str(r.propuesta.chip,34)){ S.custom={chip:str(r.propuesta.chip,34),ask:str(r.propuesta.tarea,220)||v}; startDesign(S.custom.ask); }
      }catch{ stop(); }
    } else await sleep(350);
    if(!msg){ const se=SECT[S.sector]; msg=(S.sector==='otro'?'Entendido. Te lo enseño con tu negocio':`Entendido: ${se.art} ${se.label}`)+(S.pr&&PROB[S.pr]?PROB[S.pr]:'')+'.'; }
    S.step='name'; S.nameSug=nameSug;
    await sayS(msg);
    await sayS('¿Cómo se llama tu negocio?');
    inp.placeholder=nameSug; setChips([[nameSug,`Usar «${nameSug}»`]]); inp.focus({preventScroll:true});
    return;
  }
  if(S.step==='name'){
    S.name=(v||S.nameSug||SECT[S.sector].name).slice(0,40); sayU(S.name); inp.value='';
    await sleep(300); await sayS(`Perfecto. ¿Qué quieres verme hacer esta noche en ${S.name}?`);
    askJob(); return;
  }
  if(S.step==='job'){
    if(!v){ err.textContent='Toca una de las opciones o escribe lo que quieras verme hacer.'; return; }
    if(S.custom&&v===S.custom.chip) return pickCustom(S.custom,false);
    const std=Object.keys(JOBS).find(k=>JOBS[k].chip===v)||(nWords(v)<=3?detectJob(v):null);
    if(std) return startJob(std);
    if(v.length<6){ err.textContent='Cuéntamelo con un poco más de detalle o toca una opción.'; return; }
    S.custom={chip:v.length>34?v.slice(0,33).trim()+'…':v,ask:v};
    return pickCustom(S.custom,true);
  }
}
function resetTalk(full=true){
  goTok++; log.innerHTML=''; $('.field').style.display=''; inp.value=''; err.textContent='';
  if(full){
    S.step='sector'; inp.placeholder='Tengo un taller en Lorca y se me escapan llamadas';
    if(S.design&&S.design.ctrl) S.design.ctrl.abort(); Object.assign(S,{ai:null,custom:null,design:null,spec:null});
    sectorChips();
    sayS('Cuéntame a qué te dedicas y qué te quita más tiempo. Te enseño cómo lo haría yo.');
  } else {
    S.step='job'; sayS(`¿Qué otra cosa quieres verme hacer en ${S.name}?`); askJob();
  }
}
resetTalk();
(function initLine(){ const b=$('#portada').getBoundingClientRect(), y=b.top+b.height*.24; for(let i=0;i<NP;i++){ PX[i]=-60; PY[i]=y; } })();

/* ---------- cámara y mundo ---------- */
const world=$('#world');
const CAM={x:0,y:0,s:1};
function applyCam(){ world.style.transform=`translate(${CAM.x}px,${CAM.y}px) scale(${CAM.s})`; }
let LAYOUT=null;
function layoutFor(leftKind){
  const mob=W<860, phone=leftKind==='chat'||leftKind==='call'||leftKind==='app';
  return mob ? {mob, ww:380, wh:1360, L:phone?[30,0,320,520]:[0,70,380,400], core:[90,560,200,170], R:[0,760,380,420], note:[40,1205,300,0]}
             : {mob, ww:1560, wh:820, L:phone?[60,60,320,640]:[20,170,440,420], core:[560,280,300,240], R:[1040,170,480,420], note:[1090,620,330,0]};
}
const DAYS=['Lun','Mar','Mié','Jue','Vie'];
const BUSY=[[0,0],[0,1],[0,3],[1,0],[1,2],[1,3],[1,4],[2,1],[2,2],[2,4],[3,0],[3,2],[3,4],[4,0],[4,1],[4,2],[4,4]];
const PHOTO='<svg class="photo" viewBox="0 0 190 116" aria-label="Foto que envía el cliente"><rect width="190" height="116" fill="#1E1F45"/><rect x="0" y="96" width="190" height="20" fill="#17183A"/><rect x="45" y="14" width="100" height="82" rx="3" fill="#2E3166" stroke="#9C97C8" stroke-width="3"/><path d="M95 14v82M45 55h100" stroke="#9C97C8" stroke-width="3"/></svg>';
const FILEI='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/></svg>';
function rowsPanel(id,title,meta,cols,grid,rows,one){
  return `<div class="w-el panel" id="${id}" data-rad="20"><div class="pn-head"><span class="pn-title">${esc(title)}</span><span class="pn-meta">${esc(meta)}</span></div>
  <div class="rows" data-grid="${grid}" data-one="${one?1:0}"><div class="rw head${one?' one':''}" style="grid-template-columns:${grid}">${cols.map(x=>`<span>${esc(x)}</span>`).join('')}</div>
  ${rows.map(r=>`<div class="rw${one?' one':''}" style="grid-template-columns:${grid}">${r.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`).join('')}</div><div class="stamp"></div></div>`;
}
function leftHTML(job){
  const k=JOBS[job].left;
  if(k==='chat') return `<div class="w-el phone" id="L" data-rad="38"><div class="ph-head"><div class="av">${WAVE}</div><div><div class="ph-name">${esc(S.name)}</div><div class="ph-st">Asistente · responde al momento</div></div></div><div class="msgs" id="msgs"></div><div class="ph-input">Escribe un mensaje</div></div>`;
  if(k==='call') return `<div class="w-el phone" id="L" data-rad="38"><div class="call" id="callbox"><div class="av av-lg">${WAVE}</div><div class="call-name">${esc(S.name)}</div><div class="call-st" id="cst">Llamando…</div><div class="wave" id="wave">${'<i></i>'.repeat(26)}</div><div class="trans" id="trans"></div></div></div>`;
  if(k==='inbox') return rowsPanel('L','Bandeja de entrada','facturas@','De,Asunto'.split(','),'minmax(0,1fr) minmax(0,1.25fr)',[],false);
  return rowsPanel('L','Reseñas nuevas',S.name,['Reseña'],'minmax(0,1fr)',[],true);
}
function rightHTML(job){
  const se=SECT[S.sector];
  if(job==='citas'){
    let cal=`<span></span>${DAYS.map(d=>`<span class="h">${d}</span>`).join('')}`;
    se.hours.forEach((hr,hi)=>{ cal+=`<span class="t">${hr}</span>`; for(let d=0;d<5;d++){ const bi=BUSY.findIndex(x=>x[0]===d&&x[1]===hi); cal+=`<div class="cell${bi>=0?' busy':''}" id="c${d}-${hi}">${bi>=0?esc(se.busy[(bi*3+d)%se.busy.length]):''}</div>`; } });
    return `<div class="w-el panel" id="R" data-rad="20"><div class="pn-head"><span class="pn-title">Tu agenda · semana 46</span><span class="pn-meta">${esc(S.name)}</span></div><div class="cal">${cal}</div><div class="stamp"></div></div>`;
  }
  if(job==='atencion') return rowsPanel('R','Lo que Scila sabe de tu negocio',S.name,['Tema','Respuesta'],'minmax(0,1fr) auto',[...se.prices.map(p=>[p[0],p[1]]),['Sábados',se.sat],['Aparcamiento','En la misma calle']],false);
  if(job==='llamadas') return `<div class="w-el panel" id="R" data-rad="20"><div class="pn-head"><span class="pn-title">Ficha de llamada</span><span class="pn-meta">${esc(S.name)}</span></div><div class="fields">${['Nombre','Motivo','Urgencia','Cita','Notas'].map(f=>`<div class="fd" data-k="${f}"><span>${f}</span><span class="v">—</span></div>`).join('')}</div><div class="stamp"></div></div>`;
  if(job==='presupuestos') return rowsPanel('R','Presupuesto #0231',S.name,['Concepto','Ud.','Importe'],'minmax(0,1fr) 44px 84px',[],false);
  if(job==='facturas') return rowsPanel('R','Facturas.xlsx','noviembre',['Proveedor','Fecha','Total'],'minmax(0,1fr) 52px 88px',[['Papelería Centro','01/11','42,10 €']],false);
  return rowsPanel('R','Respuestas de Scila',S.name,['Respuesta','Estado'],'minmax(0,1fr) auto',[],false);
}
const CAMI='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
const SCENE='<svg class="sc" viewBox="0 0 260 112" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="260" height="112" fill="#2A2C66"/><path d="M0 78 L260 64 V112 H0Z" fill="#1E1F4A"/><rect x="58" y="40" width="62" height="40" rx="4" fill="#4B4FA0"/><rect x="66" y="22" width="48" height="20" rx="4" fill="#5A5EB4"/><rect x="134" y="48" width="70" height="30" rx="4" fill="#3D4190"/><rect x="0" y="0" width="260" height="112" fill="#7865FF" opacity=".08"/></svg>';
function leftHTMLSpec(sp){ const L=sp.L;
  if(L.k==='chat') return `<div class="w-el phone" id="L" data-rad="38"><div class="ph-head"><div class="av">${WAVE}</div><div><div class="ph-name">${esc(fillN(L.title)||S.name)}</div><div class="ph-st">${esc(fillN(L.sub)||'Asistente · responde al momento')}</div></div></div><div class="msgs" id="msgs"></div><div class="ph-input">Escribe un mensaje</div></div>`;
  if(L.k==='call') return `<div class="w-el phone" id="L" data-rad="38"><div class="call" id="callbox"><div class="av av-lg">${WAVE}</div><div class="call-name">${esc(S.name)}</div><div class="call-st" id="cst">Llamando…</div><div class="wave" id="wave">${'<i></i>'.repeat(26)}</div><div class="trans" id="trans"></div></div></div>`;
  if(L.k==='app') return `<div class="w-el phone" id="L" data-rad="38"><div class="ph-head"><div class="av">${WAVE}</div><div><div class="ph-name">${esc(fillN(L.title)||'App de '+S.name)}</div><div class="ph-st">${esc(fillN(L.sub)||'Con Scila')}</div></div></div><div class="app" id="app"></div><div class="app-btn" id="appbtn"><i></i><span>Enviar</span></div></div>`;
  return rowsPanel('L',fillN(L.title)||'Bandeja de entrada',fillN(L.sub)||S.name,['De','Asunto'],'minmax(0,.85fr) minmax(0,1.15fr)',[],false);
}
function rightHTMLSpec(sp){ const R=sp.R;
  if(R.k==='fields') return `<div class="w-el panel" id="R" data-rad="20"><div class="pn-head"><span class="pn-title">${esc(fillN(R.title))}</span><span class="pn-meta">${esc(fillN(R.meta)||S.name)}</span></div><div class="fields">${R.fields.map(f=>`<div class="fd" data-k="${esc(norm(f))}"><span>${esc(f)}</span><span class="v">—</span></div>`).join('')}</div><div class="stamp"></div></div>`;
  const n=R.cols.length, grid=n===1?'minmax(0,1fr)':n===2?'minmax(0,1fr) auto':'minmax(0,1.15fr) minmax(0,.85fr) auto';
  return rowsPanel('R',fillN(R.title),fillN(R.meta)||S.name,R.cols,grid,R.rows.map(r=>r.map(fillN)),n===1);
}
function curJob(){
  if(S.job==='custom'&&S.spec){ const sp=S.spec; return {chip:sp.titulo,time:sp.hora,day:sp.dia,big:fillN(sp.grande),clock:sp.reloj?fillN(sp.reloj):`${sp.dia} ${sp.hora} · ${S.name}`}; }
  const J=JOBS[S.job]; return {...J,clock:`${J.day} ${J.time} · ${S.name} está cerrado`};
}
function bizLabel(){ return (S.ai&&S.ai.negocio)||SECT[S.sector].label; }
function buildWorld(){
  const sp=S.job==='custom'?S.spec:null;
  LAYOUT=layoutFor(sp?sp.L.k:JOBS[S.job].left); const Lo=LAYOUT;
  world.style.width=Lo.ww+'px'; world.style.height=Lo.wh+'px';
  const pos=a=>`left:${a[0]}px;top:${a[1]}px;width:${a[2]}px;${a[3]?`height:${a[3]}px;`:''}`;
  world.innerHTML=(sp?leftHTMLSpec(sp):leftHTML(S.job))+`<div class="w-el core-el" id="core"><div class="halo"></div><div class="think" id="think"></div><div class="core-name">Scila</div></div>`+(sp?rightHTMLSpec(sp):rightHTML(S.job))+`<div class="w-el note" id="note"><small>Para ti · Scila</small><p id="notep"></p></div>`;
  $('#L').style.cssText+=pos(Lo.L); $('#core').style.cssText+=pos(Lo.core); $('#R').style.cssText+=pos(Lo.R); $('#note').style.cssText+=pos(Lo.note);
  world.querySelectorAll('#L > *:not(.stamp), #R > *:not(.stamp)').forEach(e=>e.style.opacity=0);
}
function shot(name){
  const Lo=LAYOUT, mob=Lo.mob; const ctr=a=>({x:a[0]+a[2]/2,y:a[1]+(a[3]||120)/2});
  const fitAll=Math.min(W*.92/Lo.ww,(H-(mob?190:210))/Lo.wh);
  const topPad=mob?100:(name==='tool2'||name==='replyR'?104:70); let c,s,bottom=mob?150:130;
  if(name==='all'){ c={x:Lo.ww/2,y:Lo.wh/2}; s=fitAll; }
  else if(name==='left'){ c=ctr(Lo.L); s=Math.min((H-(mob?262:230))/Lo.L[3],(W*.9)/Lo.L[2],1.6); }
  else if(name==='tool'){ c=ctr(Lo.R); s=Math.min((W*.9)/Lo.R[2],(H-(mob?262:240))/Lo.R[3],1.5); }
  else if(name==='chat2'||name==='replyL'){ const a=Lo.L, b=Lo.core; bottom=name==='replyL'?(mob?330:250):bottom;
    c={x:mob?a[0]+a[2]/2:(a[0]+b[0]+b[2])/2,y:mob?(name==='replyL'?a[1]+a[3]/2:(a[1]+b[1]+b[3])/2):a[1]+a[3]/2};
    const hNeed=mob?(name==='replyL'?a[3]:b[1]+b[3]-a[1]):a[3];
    s=Math.min((W*.9)/(mob?Lo.ww:(b[0]+b[2]-a[0])),(H-topPad-bottom)/hNeed); }
  else if(name==='tool2'||name==='replyR'){ const a=Lo.core, b=Lo.R; bottom=name==='replyR'?(mob?330:250):bottom;
    c={x:mob?b[0]+b[2]/2:(a[0]+b[0]+b[2])/2,y:mob?(name==='replyR'?b[1]+b[3]/2:(a[1]+b[1]+b[3])/2):b[1]+b[3]/2};
    const hNeed=mob?(name==='replyR'?b[3]:b[1]+b[3]-a[1]):b[3];
    s=Math.min((W*.9)/(mob?Lo.ww:(b[0]+b[2]-a[0])),(H-topPad-bottom)/hNeed); }
  else if(name==='far'){ const k=ctr(Lo.core); s=fitAll*.62; return {x:(mob?W*.5:W*.6)-k.x*s, y:H*.5-k.y*s, s}; }
  const avail=H-topPad-bottom;
  return {x:W/2-c.x*s, y:topPad+avail/2-c.y*s, s};
}
let curShot='all';
function camTo(name,dur=1.3,ease='power3.inOut'){ curShot=name; const s=shot(name); if(!RM) world.style.willChange='transform';
  /* will-change solo mientras se mueve: al parar, Chrome vuelve a pintar el texto nítido a la escala final */
  return gsap.to(CAM,{x:s.x,y:s.y,s:s.s,duration:RM?0:dur,ease,overwrite:'auto',onUpdate:applyCam,onComplete:()=>{ world.style.willChange='auto'; }}); }
addEventListener('resize',()=>{ if((S.act===2||S.act===3)&&LAYOUT){ const s=shot(curShot); Object.assign(CAM,s); applyCam(); } });

/* ---------- utilidades de escena ---------- */
function appItem(html,cls){ const a=$('#app'); if(!a) return null; const d=document.createElement('div'); d.className=cls; d.innerHTML=html; a.appendChild(d); if(!RM) gsap.from(d,{y:10,opacity:0,duration:.45,ease:'expo.out'}); while(a.children.length>6) a.removeChild(a.firstChild); return d; }
function sigPath(n){ let s=7; for(const ch of String(n)) s=(s*31+ch.charCodeAt(0))>>>0; const r=()=>{ s=(Math.imul(s,1103515245)+12345)>>>0; return (s>>>8)/16777216; };
  let x=10,y=36,d=`M${x} ${y}`; for(let i=0;i<7;i++){ const nx=x+16+r()*12, ny=12+r()*32; d+=` C${(x+6).toFixed(1)} ${(y-22*r()).toFixed(1)} ${(nx-8).toFixed(1)} ${(ny+22*r()).toFixed(1)} ${nx.toFixed(1)} ${ny.toFixed(1)}`; x=nx; y=ny; }
  return d+` M14 50 Q${((x+14)/2).toFixed(1)} ${(55+r()*3).toFixed(1)} ${Math.min(214,x+6).toFixed(1)} 46`; }
let runId=0; const live=id=>id===runId;
function setAct(n){ S.act=n; document.body.classList.toggle('demo',n>=2); if(n>=2) L.alphaT=1; document.querySelectorAll('#acts li').forEach((li,i)=>{ if(i===n-1) li.setAttribute('aria-current','step'); else li.removeAttribute('aria-current'); }); }
async function cap(k,text){ const tx=$('#captx'); tx.style.opacity=0; await sleep(200); $('#capk').textContent=k; tx.textContent=text; tx.style.opacity=1; }
function bubble(cls,html){ const m=$('#msgs'); if(!m) return null; const d=document.createElement('div'); d.className='b '+cls; d.innerHTML=html; m.appendChild(d); if(!RM) gsap.from(d,{y:10,opacity:0,scale:.97,duration:.45,ease:'expo.out',transformOrigin:cls.includes('me')?'100% 100%':'0% 100%'}); while(m.children.length>7) m.removeChild(m.firstChild); return d; }
async function typing(cls,ms){ const d=bubble(cls+' typing','<i></i><i></i><i></i>'); if(!d) return; const dots=d.querySelectorAll('i'); const tw=RM?null:gsap.to(dots,{y:-3,opacity:1,duration:.3,repeat:-1,yoyo:true,stagger:.12,ease:'sine.inOut'}); await sleep(RM?0:ms); if(tw) tw.kill(); d.remove(); }
let thinkTok=0;
async function think(id,text){ const tk=++thinkTok; thinking=true; L.think=1; const th=$('#think'); th.textContent=''; th.classList.add('on'); for(const ch of text){ if(!live(id)) return; th.textContent+=ch; await sleep(RM?2:24); } await sleep(RM?0:900); thinking=false; L.think=.25; setTimeout(()=>{ if(tk===thinkTok) th.classList.remove('on'); },2600); }
let waveT=null;
function bars(who){ clearInterval(waveT); const w=$('#wave'); if(!w) return; const bars=[...w.children]; w.classList.toggle('ag',who==='ag'); if(!who){ bars.forEach(b=>b.style.height='5px'); return; } waveT=setInterval(()=>{ const t=performance.now()/170; bars.forEach((b,i)=>{ const v=Math.abs(Math.sin(t+i*.55)*Math.sin(t*.7+i*.31)); b.style.height=(5+v*(RM?16:38))+'px'; }); },90); }
async function words(el,text,id,ms=80){ const span=document.createElement('span'); el.appendChild(span); const ws=text.split(' '); for(let i=0;i<ws.length;i++){ if(!live(id)) return; span.textContent+=(i?' ':'')+ws[i]; await sleep(RM?10:ms); } }
function transLine(who){ const tr=$('#trans'); const p=document.createElement('p'); p.className=who; p.innerHTML=`<b>${who==='ag'?'SCILA':'CLIENTE'}</b>`; tr.appendChild(p); while(tr.children.length>4) tr.removeChild(tr.firstChild); return p; }
let callT=null;
function addRow(side,cells,cls){
  const box=document.querySelector(`#${side} .rows`); if(!box) return null; const one=box.dataset.one==='1';
  const d=document.createElement('div'); d.className='rw '+(one?'one ':'')+(cls==='total'?'total':'new'+(cls==='warn'?' warn':''));
  d.style.gridTemplateColumns=box.dataset.grid;
  d.innerHTML=cells.map((x,i)=>{ let c=''; if(i===cells.length-1&&cells.length>1){ if(/Publicad|Enviad|Resuelt|Firmad|Hech|Confirmad|Entregad|Pagad|Cobrad|Devuelt|Recibid|Al día|Cuadra/i.test(x)) c='st-ok'; if(/Pendiente|Falta|Revisar|Sin devolver|Retras|No cuadra/i.test(x)||/\bOK\b/.test(x)) c='st-warn'; } return `<span class="${c}">${esc(x)}</span>`; }).join('');
  box.appendChild(d); const rws=box.querySelectorAll('.rw:not(.head)'); if(rws.length>(one?5:7)) rws[0].remove();
  if(!RM) gsap.from(d,{y:8,opacity:0,duration:.5,ease:'expo.out'});
  setTimeout(()=>{ if(cls!=='warn') d.classList.remove('new'); },1800); ringAt(d); return d;
}
function rowAt(side,i){ return document.querySelectorAll(`#${side} .rw:not(.head)`)[i]; }
function stampOn(word,el){ const R=$('#R'); el=el||R; const host=el.closest('.w-el')||R; const st=host.querySelector(':scope > .stamp'); if(!st) return; st.textContent=word; st.classList.remove('on');
  let x,y; if(el===host){ x=host.offsetWidth/2; y=host.offsetHeight*.62; } else { const hb=host.getBoundingClientRect(), eb=el.getBoundingClientRect(), k=host.offsetWidth/(hb.width||1); x=(eb.left-hb.left+eb.width/2)*k; y=(eb.top-hb.top+eb.height)*k; }
  st.style.left=x+'px'; st.style.top=y+'px'; void st.offsetWidth; st.classList.add('on'); }
async function choose(opts,label,side,echo,id){
  $('#replabel').textContent=label;
  $('#repbtns').innerHTML=opts.map(([k,l])=>`<button class="rep" type="button" data-k="${k}">${esc(l)}</button>`).join('');
  camTo(side==='R'?'replyR':'replyL',.9); $('#replies').classList.add('on'); $('#repbtns .rep')?.focus({preventScroll:true});
  const ch=await new Promise(res=>{ const tm=setTimeout(()=>res(opts[0][0]),16000); $('#repbtns').querySelectorAll('.rep').forEach(b=>b.addEventListener('click',()=>{ clearTimeout(tm); res(b.dataset.k); },{once:true})); });
  $('#replies').classList.remove('on'); if(!live(id)) return ch;
  const lab=opts.find(o=>o[0]===ch)[1];
  if(echo==='chat'){ bubble('me',esc(lab)); await sleep(RM?0:400); pulse('c1',1); await sleep(RM?0:600); }
  else if(echo==='call'){ bars('cl'); const p=transLine('cl'); await words(p,lab,id); bars(null); pulse('c1',1); await sleep(RM?0:500); }
  else { await think(id,'decisión tuya · '+lab.toLowerCase()); }
  return ch;
}
async function exec(st,id){
  if(!live(id)) return;
  const [k,a,b,c,d]=st;
  switch(k){
    case 'cam': camTo(a,b||1.25); break;
    case 'wait': await sleep(RM?0:a); break;
    case 'cap': await cap(a,b); break;
    case 'in': { await typing('me',900); if(!live(id)) return; bubble('me',(b&&b.img?PHOTO:'')+esc(a)); await sleep(RM?0:400); pulse('c1',1); await sleep(RM?0:800); break; }
    case 'out': { pulse('c1',-1); await sleep(RM?0:600); await typing('ag',800); if(!live(id)) return; bubble('ag',esc(a)+(b&&b.file?`<div class="file">${FILEI}${esc(b.file)}</div>`:'')); await sleep(RM?0:Math.min(2400,700+a.length*15)); break; }
    case 'ring': { const cb=$('#callbox'); cb.classList.add('ringing'); $('#cst').textContent='Llamada entrante…'; await sleep(RM?0:600); await sleep(RM?0:900); if(!live(id)) return; cb.classList.remove('ringing'); let s=0; $('#cst').textContent='En llamada · 00:00'; clearInterval(callT); callT=setInterval(()=>{ s++; $('#cst').textContent='En llamada · 00:'+String(s).padStart(2,'0'); },1000); break; }
    case 'cin': { bars('cl'); const p=transLine('cl'); await words(p,a,id); bars(null); await sleep(RM?0:200); pulse('c1',1); await sleep(RM?0:700); break; }
    case 'cout': { pulse('c1',-1); await sleep(RM?0:600); if(!live(id)) return; bars('ag'); const p=transLine('ag'); await words(p,a,id,95); bars(null); await sleep(RM?0:450); break; }
    case 'hang': { clearInterval(callT); bars(null); const cst=$('#cst'); if(cst) cst.textContent=cst.textContent.replace('En llamada','Llamada terminada'); await sleep(RM?0:600); break; }
    case 'think': await think(id,a); break;
    case 'pulse': pulse(a,b); await sleep(RM?0:750); break;
    case 'scan': a.forEach(dd=>{ for(let h=0;h<5;h++) document.getElementById(`c${dd}-${h}`)?.classList.add('scan'); }); await sleep(RM?0:700); break;
    case 'free': a.forEach(([dd,h])=>document.getElementById(`c${dd}-${h}`)?.classList.add('free')); await sleep(RM?0:1100); break;
    case 'book': { document.querySelectorAll('.cell').forEach(x=>x.classList.remove('scan','free')); const cell=document.getElementById(`c${a}-${b}`); if(cell){ cell.classList.add('new'); cell.textContent=c; ringAt(cell); } await sleep(RM?0:450); stampOn('RESERVADO',cell); await sleep(RM?0:1000); break; }
    case 'row': addRow(a,b,c); await sleep(RM?0:620); break;
    case 'hl': { const el=rowAt(a,b); if(el){ el.classList.add(c); ringAt(el); } await sleep(RM?0:900); break; }
    case 'field': { const fs=[...document.querySelectorAll('.fd')]; let f=fs.find(x=>norm(x.dataset.k)===norm(a)); if(!f){ f=fs.find(x=>!x.classList.contains('set')); if(f){ f.dataset.k=norm(a); f.firstElementChild.textContent=a; } } if(f){ f.classList.add('set'); const v=f.querySelector('.v'); v.textContent=''; for(const ch of b){ if(!live(id)) return; v.textContent+=ch; await sleep(RM?2:26); } ringAt(f); } await sleep(RM?0:300); break; }
    case 'stamp': { let el=null; if(b==='lastR'){ const r=document.querySelectorAll('#R .rw:not(.head)'); el=r[r.length-1]; } else if(typeof b==='number'){ el=rowAt('R',b); } else if(b){ el=document.querySelector(b); } stampOn(a,el); await sleep(RM?0:1100); break; }
    case 'amsg': { const ag=a==='ag'; if(ag){ pulse('c1',-1); await sleep(RM?0:550); if(!live(id)) return; }
      const who=ag?'Scila':((S.spec&&S.spec.L.sub||'').split('·')[0].trim()||'Equipo');
      appItem(`<b>${esc(who)}</b>${esc(b)}`,'ap-msg '+(ag?'ag':'me')); 
      await sleep(RM?0:Math.min(2300,800+b.length*14)); if(!ag){ pulse('c1',1); await sleep(RM?0:450); } break; }
    case 'afoto': { const d=appItem(`<div class="ap-cam"><i></i><i></i><i></i><i></i><span>Cámara</span></div>`,'ap-shot'); await sleep(RM?0:800); if(!live(id)||!d) return;
      d.classList.add('flash'); await sleep(RM?0:110);
      d.innerHTML=`<div class="ap-photo">${SCENE}<small>${esc((S.spec&&S.spec.hora)||'')}</small>${CAMI}</div><p>${esc(a)}</p>`; ringAt(d); await sleep(RM?0:1200); break; }
    case 'adato': { const d=appItem(`<span>${esc(a)}</span><b></b>`,'ap-row'); const v=d&&d.querySelector('b'); if(v) for(const ch of b){ if(!live(id)) return; v.textContent+=ch; await sleep(RM?2:28); } await sleep(RM?0:380); break; }
    case 'afirma': { const d=appItem(`<svg viewBox="0 0 220 60" aria-hidden="true"><path d="${sigPath(a)}"/></svg><span>Firma · ${esc(a)}</span>`,'ap-sig'); const pth=d&&d.querySelector('path');
      if(pth&&!RM){ const len=pth.getTotalLength(); pth.style.strokeDasharray=len; pth.style.strokeDashoffset=len; gsap.to(pth,{strokeDashoffset:0,duration:1.4,ease:'power1.inOut'}); }
      await sleep(RM?0:1700); if(d) ringAt(d); break; }
    case 'aboton': { const bt=$('#appbtn'); if(!bt) break; const sp=bt.querySelector('span'), bar=bt.querySelector('i'); bt.classList.remove('done'); sp.textContent=a; await sleep(RM?0:450); if(!live(id)) return;
      bt.classList.add('press'); await sleep(RM?0:170); bt.classList.remove('press'); sp.textContent='Enviando…';
      if(!RM) await gsap.fromTo(bar,{width:'0%'},{width:'100%',duration:.9,ease:'power2.inOut'}); bar.style.width='0%'; if(!live(id)) return;
      bt.classList.add('done'); sp.textContent='Enviado ✓'; pulse('c1',1); ringAt(bt); await sleep(RM?0:900); break; }
    case 'note': { $('#notep').textContent=a; $('#note').classList.add('on'); ringAt($('#note')); await sleep(RM?0:1800); break; }
    case 'choice': { const ch=await choose(a,b,c,d,id); if(!live(id)) return; S.branch=ch; for(const s2 of st[5][ch]){ if(!live(id)) return; await exec(s2,id); } break; }
  }
}

/* ---------- los seis trabajos ---------- */
function script(job){
  const se=SECT[S.sector], n=S.name, T=JOBS[job].time, h=se.hours;
  if(job==='citas'){
    const book=(dd,hh,lab)=>[['think',`reservar · ${lab.toLowerCase()}`],['cam','tool'],['cap',T,'Lo apunta en tu agenda.'],['pulse','c2',1],['book',dd,hh,`${se.short} · Laura M.`],['cam','chat2'],['pulse','c2',-1],['out',`Hecho, Laura. ${lab}. Te mando un recordatorio el día antes.`],['cap',T,'Lo confirma al momento y a ti te deja una nota.'],['cam','all'],['note',`Nueva cita: Laura M., ${se.short.toLowerCase()}, ${lab.toLowerCase()}. Recordatorio programado.`]];
    return [['cam','left',1.4],['cap',T,`Una clienta escribe a ${n}. Está cerrado.`],['wait',900],
      ['in',`Hola, ¿tenéis hueco para ${se.serv} esta semana?`],
      ['cam','chat2'],['cap',T,'Scila lo lee y entiende lo que quiere.'],['think',`cita · ${se.short.toLowerCase()} · esta semana`],
      ['cam','tool'],['cap',T,'Mira tu agenda real.'],['pulse','c2',1],['scan',[3,4]],['free',[[3,1],[3,3],[4,3]]],['wait',700],
      ['cam','chat2'],['pulse','c2',-1],
      ['out',`¡Hola! Soy el asistente de ${n}. Tengo el jueves a las ${h[1]} o el viernes a las ${h[3]}. ¿Cuál te va mejor?`],
      ['cap','Tu turno','Ahora tú eres la clienta.'],
      ['choice',[['jue',`El jueves a las ${h[1]}`],['vie',`Mejor el viernes a las ${h[3]}`],['per','Quiero hablar con una persona']],'Contesta tú por Laura:','L','chat',{
        jue:book(3,1,`Jueves a las ${h[1]}`), vie:book(4,3,`Viernes a las ${h[3]}`),
        per:[['think','quiere una persona · se lo paso al equipo'],['out',`Claro, Laura. Le paso tu mensaje al equipo de ${n} y te llaman mañana a primera hora.`],['cap',T,'Si piden una persona, no improvisa. Te lo pasa a ti.'],['cam','all'],['note',`Llamar a Laura mañana a primera hora. Quiere ${se.serv}; hay hueco el jueves a las ${h[1]} y el viernes a las ${h[3]}.`]]
      }]];
  }
  if(job==='atencion'){
    const it=se.prices[1];
    return [['cam','left',1.4],['cap',T,`Un cliente pregunta. En ${n} ya no queda nadie.`],['wait',900],
      ['in',`Buenas, ¿cuánto cuesta ${it[0].toLowerCase()}? ¿Y el sábado abrís?`],
      ['cam','chat2'],['cap',T,'Scila entiende las dos preguntas.'],['think','precio · horario del sábado'],
      ['cam','tool'],['cap',T,'Busca la respuesta en la información de tu negocio.'],['pulse','c2',1],['hl','R',1,'hl'],['hl','R',4,'hl'],
      ['cam','chat2'],['pulse','c2',-1],
      ['out',`¡Hola! ${it[0]} cuesta ${it[1]}. Y sí, el sábado abrimos ${se.sat}.`],
      ['cap','Tu turno','Ahora eres tú el cliente.'],
      ['choice',[['ok','Perfecto, gracias'],['dto','¿Me hacéis algún descuento?'],['queja','Por cierto, tengo una queja']],'Contesta tú por Marcos:','L','chat',{
        ok:[['out','¡A ti, Marcos! Si quieres, te reservo hora. Aquí estoy a cualquier hora.'],['stamp','RESUELTO',1],['cap',T,'Lo de siempre, resuelto sin molestarte.'],['cam','all'],['note',`Consulta resuelta: precio de ${it[0].toLowerCase()} y horario del sábado. No tienes que hacer nada.`]],
        dto:[['think','descuento · lo decide el equipo'],['out','Eso lo decide el equipo. Les paso tu petición y mañana te contestan.'],['stamp','PARA TI',1],['cap',T,'Lo que no le toca decidir, te lo pasa a ti.'],['cam','all'],['note',`Marcos pide descuento en ${it[0].toLowerCase()}. Le dije que mañana le contestáis.`]],
        queja:[['out','Siento que algo no fuera bien. Cuéntame qué pasó y se lo paso ahora mismo a una persona.'],['in','La última vez me cobraron de más.'],['think','queja · cobro · prioridad alta'],['out',`Lo dejo anotado con todo el detalle. Mañana te llaman de ${n} a primera hora.`],['stamp','URGENTE',1],['cap',T,'Las quejas no se pierden: te llegan con todo el contexto.'],['cam','all'],['note','Queja de Marcos: dice que la última vez le cobraron de más. Quiere que le llames. Prioridad alta.']]
      }]];
  }
  if(job==='llamadas'){
    const c=se.call, slot=`mañana a las ${h[0]}`;
    return [['cam','left',1.4],['cap',T,`Suena el teléfono de ${n}. No hay nadie para cogerlo.`],['wait',500],
      ['ring'],['cout',`${n}, buenas tardes. Le atiende el asistente. ¿En qué puedo ayudarle?`],
      ['cin',`Hola, ${c.ask}.`],
      ['cam','tool2'],['cap',T,'Scila entiende el motivo y empieza la ficha.'],['think',`${c.mot.toLowerCase()} · urgencia ${c.urg.toLowerCase()}`],['pulse','c2',1],['field','Motivo',c.mot],['field','Urgencia',c.urg],
      ['cam','chat2'],['cout','Entendido. ¿Me dice su nombre, por favor?'],['cin','Andrés Molina.'],['pulse','c2',1],['field','Nombre','Andrés Molina'],
      ['cout',`Gracias, Andrés. Tengo hueco ${slot}. ¿Le viene bien?`],
      ['cap','Tu turno','Ahora eres tú quien llama.'],
      ['choice',[['ok','Sí, perfecto'],['antes','¿No hay nada antes?'],['per','Prefiero hablar con alguien']],'Contesta tú por Andrés:','L','call',{
        ok:[['cout','Hecho. Le llegará un mensaje con la confirmación. ¡Hasta mañana!'],['pulse','c2',1],['field','Cita',slot],['hang'],['cam','tool'],['stamp','FICHA HECHA',null],['cap',T,'Cuelga y te deja la ficha hecha.'],['cam','all'],['note',`Llamada de Andrés Molina: ${c.mot.toLowerCase()}. Cita ${slot}.`]],
        antes:[['think','buscar hueco antes'],['cout',`Hoy a las ${h[4]} se ha quedado un hueco libre. ¿Se lo reservo?`],['cin','Sí, genial.'],['pulse','c2',1],['field','Cita',`hoy a las ${h[4]}`],['cout','Reservado. ¡Hasta luego, Andrés!'],['hang'],['cam','tool'],['stamp','FICHA HECHA',null],['cap',T,'Busca la mejor opción y te deja la ficha hecha.'],['cam','all'],['note',`Andrés Molina viene hoy a las ${h[4]}: ${c.mot.toLowerCase()}.`]],
        per:[['cout','Claro. Le paso su número al equipo y le llaman en menos de una hora.'],['pulse','c2',1],['field','Cita','Pendiente'],['field','Notas','Quiere hablar con una persona'],['hang'],['cam','tool'],['stamp','PARA TI',null],['cap',T,'Si quieren una persona, te lo pasa con todo anotado.'],['cam','all'],['note',`Llama a Andrés Molina antes de una hora: ${c.mot.toLowerCase()}.`]]
      }]];
  }
  if(job==='presupuestos'){
    const q=se.quote;
    return [['cam','left',1.4],['cap',T,`Un cliente pide presupuesto a ${n} un sábado por la noche.`],['wait',900],
      ['in',q.ask],
      ['cam','chat2'],['cap',T,'Scila entiende qué necesita.'],['think',`presupuesto · ${q.items[1][0].toLowerCase()}`],
      ['out','¡Claro! Te lo preparo ahora mismo con nuestros precios.'],
      ['cam','tool'],['cap',T,'Lo calcula con tus tarifas.'],['pulse','c2',1],...q.items.map(r=>['row','R',r,'new']),['row','R',['Total','',q.total],'total'],
      ['cam','chat2'],['pulse','c2',-1],
      ['out',`Aquí lo tienes: ${q.total}.`,{file:'Presupuesto_0231.pdf'}],
      ['cap','Tu turno','Ahora eres tú el cliente.'],
      ['choice',[['ok','Adelante, lo acepto'],['caro','¿Hay algo más económico?'],['pienso','Lo pienso y te digo']],'Contesta tú por Javier:','L','chat',{
        ok:[['out','¡Genial, Javier! Te reservo fecha y te mando la confirmación.'],['cam','tool'],['stamp','ACEPTADO','lastR'],['cap',T,'Presupuesto aceptado sin que tú muevas un dedo.'],['cam','all'],['note',`Presupuesto #0231 aceptado por Javier: ${q.total}. Solo falta darle fecha.`]],
        caro:[['think','buscar opción más económica'],['cam','tool'],['pulse','c2',1],['row','R',q.cheap,'new'],['row','R',['Nueva opción','',q.cheapTotal],'total'],['cam','chat2'],['out',`Te propongo esto: ${q.cheap[0].toLowerCase()}. Se queda en ${q.cheapTotal}.`],['cam','tool'],['stamp','ALTERNATIVA','lastR'],['cap',T,'Si es caro, ofrece otra opción en lugar de perder la venta.'],['cam','all'],['note',`Javier pidió algo más barato. Le ofrecí: ${q.cheap[0].toLowerCase()} (${q.cheapTotal}).`]],
        pienso:[['out','Sin problema. Te escribo el martes por si te ha surgido alguna duda.'],['cam','tool'],['stamp','SEGUIMIENTO','lastR'],['cap',T,'Ningún presupuesto se queda olvidado.'],['cam','all'],['note','Javier se lo está pensando. Si no contesta, Scila le escribe el martes.']]
      }]];
  }
  if(job==='facturas'){
    return [['cam','left',1.3],['cap',T,'Mientras duermes, llegan las facturas al correo.'],['wait',600],
      ['row','L',['Suministros Norte','Factura F-0425 · PDF'],'new'],['row','L',['Gasóleos del Sur','Factura 8812 · PDF'],'new'],['row','L',['Telefonía Uno','Recibo noviembre · PDF'],'new'],
      ['cam','chat2'],['pulse','c1',1],['cap',T,'Scila las abre y las lee.'],['think','3 facturas · leyendo los PDF'],
      ['cam','tool'],['cap',T,'Las apunta donde tú las llevas.'],['pulse','c2',1],['row','R',['Suministros Norte','03/11','1.248,60 €'],'new'],['row','R',['Gasóleos del Sur','04/11','612,40 €'],'new'],['row','R',['Telefonía Uno','05/11','86,90 €'],'new'],
      ['cam','tool2'],['think','la 8812 no cuadra con el pedido'],['hl','R',2,'warn'],
      ['cap','Tu turno','Una factura no cuadra con lo que pediste.'],
      ['choice',[['avisa','Avísame y lo miro yo'],['reclama','Reclama al proveedor'],['apunta','Apúntala igualmente']],'Decide tú qué hace Scila:','R','none',{
        avisa:[['stamp','REVISAR',2],['cap',T,'Tú solo miras lo que no cuadra.'],['cam','all'],['note','Gasóleos del Sur cobra 84 € más de lo pedido en la factura 8812. Te la he dejado marcada.']],
        reclama:[['cam','chat2'],['pulse','c1',-1],['row','L',['Para: Gasóleos del Sur','Reclamación factura 8812'],'new'],['cam','tool'],['stamp','RECLAMADA',2],['cap',T,'Reclama por ti y te avisa cuando contesten.'],['cam','all'],['note','He reclamado a Gasóleos del Sur la diferencia de 84 € de la factura 8812. Te aviso cuando contesten.']],
        apunta:[['stamp','APUNTADA',2],['cap',T,'La apunta y deja la diferencia anotada.'],['cam','all'],['note','Apuntada la factura 8812 con la diferencia de 84 € anotada para el cierre del mes.']]
      }]];
  }
  const r=se.rev;
  return [['cam','left',1.3],['cap',T,`Entran reseñas nuevas de ${n}.`],['wait',600],
    ['row','L',[`★★★★★  María P. · «${r.good}»`],'new'],['cam','chat2'],['pulse','c1',1],['think','reseña positiva · responder'],
    ['cam','tool2'],['pulse','c2',1],['row','R',[`«¡Gracias, María! Os esperamos pronto.»`,'Publicada'],'new'],
    ['cam','chat2'],['row','L',[`★★☆☆☆  Javier T. · «${r.bad}»`],'new'],['pulse','c1',1],['cap',T,'Una reseña negativa necesita cuidado.'],['think','reseña negativa · con tacto'],
    ['cap','Tu turno','Decide cómo le contesta Scila.'],
    ['choice',[['regalo','Disculpa y un detalle'],['disc','Disculpa sin más'],['yo','Déjamela a mí']],'Decide tú cómo responde Scila:','R','none',{
      regalo:[['pulse','c2',1],['row','R',[`Disculpa y ${r.gift}`,'Publicada'],'new'],['stamp','RESPONDIDA','lastR'],['cap',T,'Responde con tacto y convierte una queja en otra visita.'],['row','R',['Petición de reseña a 12 clientes contentos','Enviada'],'new'],['cam','all'],['note',`Respondí a Javier T. con una disculpa y ${r.gift}. Y pedí reseña a 12 clientes contentos.`]],
      disc:[['pulse','c2',1],['row','R',['Disculpa personalizada para Javier','Publicada'],'new'],['stamp','RESPONDIDA','lastR'],['cap',T,'Ninguna reseña mala se queda sin respuesta.'],['row','R',['Petición de reseña a 12 clientes contentos','Enviada'],'new'],['cam','all'],['note','Respondí a Javier T. con una disculpa. Y pedí reseña a 12 clientes contentos.']],
      yo:[['pulse','c2',1],['row','R',['Borrador de respuesta para Javier','Espera tu OK'],'warn'],['stamp','PARA TI','lastR'],['cap',T,'Si prefieres hacerlo tú, te deja el borrador listo.'],['cam','all'],['note','Tienes un borrador de respuesta para la reseña de Javier T. Revísalo y lo publico.']]
    }]];
}

/* ---------- acto 2: la noche ---------- */
const theme={night:{'--bg':'#0B0C1F','--fg':'#EEEBFA','--dim':'#9C97B8','--card':'#15163A','--hair':'rgba(205,189,255,.16)','--acc':'#B3A6FF'},day:{'--bg':'#F4F2FA','--fg':'#17142E','--dim':'#625D7A','--card':'#FFFFFF','--hair':'#E3DFEF','--acc':'#4F3BD6'}};
function toTheme(name,dur){ const night=name==='night'; root.style.colorScheme=night?'dark':'light'; document.body.classList.toggle('night',night);
  gsap.to(L.color,{0:night?169:120,1:night?155:101,2:255,duration:RM?0:dur,ease:'sine.inOut'});
  return gsap.to(root,{...theme[night?'night':'day'],duration:RM?0:dur,ease:'sine.inOut'}); }
async function startNight(){
  if(S.job==='custom'&&!S.spec) S.job=S.suggested;
  updateBiz();
  const id=++runId, J=curJob(); S.branch=null;
  setAct(2); $('#skip').classList.add('on');
  gsap.to('#a1 .greet, #a1 .talk',{opacity:0,y:-10,duration:RM?0:.45,ease:'power2.out'});
  L.energy=1.2; toTheme('night',1.4);
  await sleep(RM?0:600); if(!live(id)) return;
  buildWorld(); Object.assign(CAM,shot('all')); applyCam(); curShot='all';
  $('#a2').classList.add('on'); $('#a1').classList.remove('on');
  gsap.set('.cap',{opacity:1}); $('#captx').textContent=''; $('#capk').textContent='';
  $('#clock').textContent=J.clock;
  lay=readScene(); lineTo('scene',1.35);
  await sleep(RM?0:1250); if(!live(id)) return;
  gsap.to(world.querySelectorAll('#L > *:not(.stamp), #R > *:not(.stamp)'),{opacity:1,duration:RM?0:.6,stagger:RM?0:.06,ease:'power2.out'});
  await sleep(RM?0:700); if(!live(id)) return;
  const steps=S.job==='custom'?compileSpec(S.spec):script(S.job);
  for(const st of steps){ if(!live(id)) return; await exec(st,id); }
  if(!live(id)) return;
  await sleep(RM?0:2000); if(!live(id)) return;
  await cap(J.time,'Y tú, mientras tanto, durmiendo.');
  await sleep(RM?0:1500); if(!live(id)) return;
  startScale(id);
}

/* ---------- acto 3: la escala ---------- */
const POPS=()=>{ const se=SECT[S.sector]; return [`Cita · ${se.short} · vie ${se.hours[0]}`,'Pregunta de precios','Cambio de cita','Llamada · 2 min · ficha hecha','Presupuesto enviado','Reseña respondida','Factura apuntada','Caso para ti','Cita cancelada · hueco libre',`Cita · ${se.short} · jue ${se.hours[4]}`,'Horario consultado','Mensaje de voz entendido']; };
async function startScale(id){
  const J=curJob(), sp=S.job==='custom'?S.spec:null;
  setAct(3); $('#skip').classList.remove('on');
  gsap.to(['#L','#R','#note'],{opacity:0,duration:RM?0:1,ease:'power2.inOut'});
  $('#replies').classList.remove('on'); gsap.to('.cap',{opacity:0,duration:.4});
  camTo('far',1.6); lineTo('core',1.4);
  await sleep(RM?0:900); if(!live(id)) return;
  $('#a3').classList.add('on'); $('#clock').textContent='';
  $('#big .l1').textContent=J.big;
  gsap.fromTo('#big .l1',{opacity:0,y:16},{opacity:1,y:0,duration:RM?0:.8,ease:'expo.out'});
  gsap.fromTo('#big .l2',{opacity:0,y:16},{opacity:1,y:0,duration:RM?0:.8,ease:'expo.out',delay:RM?0:1.1});
  gsap.fromTo('.tl, .counters',{opacity:0},{opacity:1,duration:.6,delay:RM?0:.4});
  netR=Math.min(W,H)*(W<760?.33:.36);
  gsap.to(L,{netA:1,duration:RM?0:.8});
  const now=performance.now(); NET.forEach((n,i)=>{ n.born=now+(RM?0:Math.pow(i/NET.length,1.6)*5200); });
  const tot=RM?0:7; const [hh,mm]=J.time.split(':').map(Number); let start=hh*60+mm; const end=24*60+7*60+30; if(start<12*60) start+=24*60;
  const tl={m:start};
  gsap.to(tl,{m:end,duration:tot,ease:'power1.inOut',onUpdate(){ const v=Math.round(tl.m)%(24*60); $('#tlc').textContent=String(Math.floor(v/60)).padStart(2,'0')+':'+String(v%60).padStart(2,'0'); }});
  const KL=['conversaciones','citas nuevas','llamadas atendidas','casos para ti'], fv=[23,7,5,2];
  const night=sp&&sp.night.length===4?sp.night:null;
  ['#kl1','#kl2','#kl3','#kl4'].forEach((k,i)=>{ $(k).textContent=night?night[i].t:KL[i]; });
  const K={a:0,b:0,c:0,d:0}, fin=night?{a:night[0].n,b:night[1].n,c:night[2].n,d:night[3].n}:{a:fv[0],b:fv[1],c:fv[2],d:fv[3]};
  gsap.to(K,{a:fin.a,b:fin.b,c:fin.c,d:fin.d,duration:tot,ease:'power1.inOut',onUpdate(){ $('#k1').textContent=Math.round(K.a); $('#k2').textContent=Math.round(K.b); $('#k3').textContent=Math.round(K.c); $('#k4').textContent=Math.round(K.d); }});
  const list=sp&&sp.pops.length>=3?sp.pops.map(fillN):POPS(); let pi=0; const popT=setInterval(()=>{ if(!live(id)){ clearInterval(popT); return; } const vis=NET.filter(n=>n.f>.6&&n.sx); if(!vis.length) return; const n=vis[Math.floor(Math.random()*vis.length)];
    const el=document.createElement('div'); el.className='pop'; el.textContent=list[pi++%list.length]; el.style.left=n.sx+'px'; el.style.top=n.sy+'px'; $('#pops').appendChild(el); requestAnimationFrame(()=>el.classList.add('on')); 
    setTimeout(()=>{ el.classList.remove('on'); setTimeout(()=>el.remove(),400); },1500); },RM?100000:520);
  await sleep(RM?400:tot*1000+600); clearInterval(popT); if(!live(id)) return;
  startMorning(id);
}

/* ---------- acto 4: tu mañana ---------- */
async function startMorning(id){
  setAct(4); $('#skip').classList.remove('on');
  gsap.to(L,{netA:0,duration:RM?0:1});
  gsap.to('#a3 > *',{opacity:0,duration:RM?0:.6});
  toTheme('day',1.6);
  fillMorning();
  await sleep(RM?0:700); if(id!==undefined&&!live(id)) return;
  $('#a4').classList.add('on'); $('#a2').classList.remove('on');
  lineTo('morning',1.5); L.energy=.9;
  gsap.fromTo('#a4 .hd',{opacity:0,y:18},{opacity:1,y:0,duration:RM?0:.9,ease:'expo.out'});
  gsap.fromTo('#sum li',{opacity:0,y:12},{opacity:1,y:0,duration:RM?0:.7,ease:'expo.out',stagger:RM?0:.09,delay:RM?0:.35});
  gsap.fromTo('#mnote',{opacity:0,y:16,rotate:-4},{opacity:1,y:0,rotate:-1.5,duration:RM?0:.8,ease:'expo.out',delay:RM?0:.9});
  gsap.fromTo('#a4 .calc',{opacity:0,y:12},{opacity:1,y:0,duration:RM?0:.7,ease:'expo.out',delay:RM?0:.6});
  setTimeout(()=>{ $('#a3').classList.remove('on'); gsap.set('#a3 > *',{opacity:1}); },900);
  
}
function jobRow(){
  if(S.job==='custom'&&S.spec) return (S.spec.morning[0]||['1',S.spec.titulo.toLowerCase(),'Hecho anoche, sin que tuvieras que hacer nada.']).map(fillN);
  const se=SECT[S.sector], b=S.branch, h=se.hours, c=se.call, q=se.quote;
  switch(S.job){
    case 'citas': return ['7','citas nuevas en tu agenda', b==='per'?`Laura quiere ${se.serv}: te pide que la llames a primera hora.`:`Incluida Laura M., ${se.short.toLowerCase()}, ${b==='vie'?'viernes a las '+h[3]:'jueves a las '+h[1]}.`];
    case 'atencion': return ['31','consultas respondidas al momento', b==='queja'?'Incluida una queja de Marcos que te espera con prioridad alta.':b==='dto'?'Marcos pide un descuento: decides tú.':`Incluido Marcos: precio de ${se.prices[1][0].toLowerCase()} y horario del sábado.`];
    case 'llamadas': return ['5','llamadas con su ficha hecha', b==='per'?`Andrés Molina espera tu llamada: ${c.mot.toLowerCase()}.`:`Incluido Andrés Molina: ${c.mot.toLowerCase()}, ${b==='antes'?'hoy a las '+h[4]:'mañana a las '+h[0]}.`];
    case 'presupuestos': return ['3','presupuestos enviados', b==='ok'?`El de Javier ya está aceptado: ${q.total}.`:b==='caro'?`A Javier le ofrecí una opción de ${q.cheapTotal}.`:'Javier se lo piensa: le escribo el martes.'];
    case 'facturas': return ['9','facturas leídas y apuntadas', b==='reclama'?'Reclamada la diferencia de 84 € a Gasóleos del Sur.':b==='apunta'?'La 8812 está apuntada con la diferencia anotada.':'Una no cuadra: te la he dejado marcada.'];
    default: return ['4','reseñas respondidas', b==='yo'?'La de Javier T. te espera como borrador.':'Incluida la de Javier T., respondida con tacto. Y pedí reseña a 12 clientes.'];
  }
}
function fillMorning(){
  $('#msub').textContent=`Esto es lo que Scila hizo anoche en ${S.name} mientras dormías.`;
  const pool={citas:['7','citas nuevas en tu agenda','Con recordatorio programado para cada una.'],atencion:['23','conversaciones atendidas','Todas respondidas en segundos, a cualquier hora.'],llamadas:['5','llamadas con su ficha hecha','Nombre, motivo y lo que necesitan, listo para ti.'],presupuestos:['3','presupuestos enviados','Con seguimiento automático si no contestan.']};
  const casos=['2','casos que te esperan','Lo que necesita a una persona, con todo el contexto.'];
  const rows=S.job==='custom'&&S.spec&&S.spec.morning.length ? [...S.spec.morning.slice(0,3).map(r=>r.map(fillN)),casos] : [jobRow(), ...Object.keys(pool).filter(k=>k!==S.job).slice(0,2).map(k=>pool[k]), casos];
  const nt=$('#notep')&&$('#notep').textContent ? $('#notep').textContent : jobRow()[2];
  $('#mnotep').textContent=nt;
  $('#sum').innerHTML=rows.map(r=>`<li><b>${r[0]}</b><p>${esc(r[1])}<small>${esc(r[2])}</small></p></li>`).join('');
  $('#want').textContent='Quiero mi Scila';
  calc();
}
function calc(){ const q=+$('#q').value,m=+$('#m').value,p=+$('#p').value; $('#qo').textContent=q; $('#mo').textContent=m+' min'; $('#po').textContent=p+' %'; $('#hrs').textContent=Math.round(q*m*(p/100)*22/60)+' h'; }
['#q','#m','#p'].forEach(s=>$(s).addEventListener('input',calc));

$('#again').addEventListener('click',()=>replay('same'));
$('#otherjob').addEventListener('click',()=>replay('job'));
$('#other').addEventListener('click',()=>replay('business'));
function cleanScene(){ runId++; clearInterval(callT); bars(null); $('#note')?.classList.remove('on'); $('#pops').innerHTML=''; pulses=[]; L.netA=0; gsap.set(['#a3 > *','.cap'],{opacity:1}); $('#captx').textContent=''; $('#capk').textContent=''; if($('#notep')) $('#notep').textContent=''; }
function replay(kind){
  cleanScene(); $('#a4').classList.remove('on');
  if(kind==='same'){ gsap.set('#a1 .greet, #a1 .talk',{opacity:0}); startNight(); return; }
  setAct(1); $('#a1').classList.add('on'); gsap.set('#a1 .greet, #a1 .talk',{opacity:1,y:0});
  resetTalk(kind==='business'); toTheme(isDark()?'night':'day',RM?0:.6); lineMode='idle'; lineFocus=$('#vslot'); $('#scila').scrollIntoView({behavior:'instant',block:'start'}); lineTo('idle',1.3);
}
$('#skip').addEventListener('click',()=>{ cleanScene(); $('#replies').classList.remove('on'); L.netA=0; $('#a2').classList.remove('on'); $('#a3').classList.remove('on'); startMorning(); });

/* ================= la web alrededor de Scila ================= */
/* nombre del negocio en las escenas de ejemplo */
function updateBiz(){ if(S.name&&S.step!=='sector') S.nameSet=true; const n=mesaData().name; document.querySelectorAll('[data-biz]').forEach(e=>{ e.textContent=n; }); }
function mesaData(){
  const se=SECT[S.sector]||SECT.clinica, n=S.nameSet?S.name:se.name, low=s=>s.charAt(0).toLowerCase()+s.slice(1), p=se.prices[1], h=se.hours;
  return {name:n,
    chat:[['me',`Hola, ¿cuánto cuesta ${low(p[0])}?`],['ag',`¡Hola! Soy el asistente de ${n}. ${p[0]}: ${p[1]}. ¿Quieres reservar?`],['me','Sí, el jueves si puede ser'],['ag',`Hecho: jueves a las ${h[3]}. Te mando un recordatorio el día antes.`]],
    note:`Nueva cita: jueves ${h[3]} · ${low(p[0])}.`,
    call:[['cl',`Hola, ${se.call.ask}.`],['ag','Entendido. ¿Me dice su nombre, por favor?'],['cl','Andrés Molina.'],['ag',`Gracias, Andrés. Mañana a las ${h[0]} hay hueco. ¿Le viene bien?`],['cl','Perfecto, gracias.']],
    fields:{Nombre:'Andrés Molina',Motivo:se.call.mot,Urgencia:se.call.urg,Cita:`Mañana · ${h[0]}`},
    quote:se.quote};
}

/* ---------- la línea en la página ---------- */
let lineMode=null, lineFocus=null, plq=false, coverDone=false;
function anchors(){ return [['cover',$('#frags')],...[...document.querySelectorAll(W>860?'.mst.on':'.mst')].map(v=>['mesa',v]),['idle',$('#vslot')],['mesa',$('#desk')],['mesa',$('#fWa')],['mesa',$('#fCall')],['mesa',$('#fSheet')],['cidle',$('#cslot')]]; }
function headerTone(){ const y=40, hit=s=>{ const e=$(s); if(!e) return false; const r=e.getBoundingClientRect(); return r.top<=y&&r.bottom>y; }; document.body.classList.toggle('hdr-violet',!document.body.classList.contains('demo')&&hit('#limites')); document.body.classList.toggle('hdr-night',!document.body.classList.contains('demo')&&(hit('#contacto')||hit('#metodo'))); }
function pageLine(){
  headerTone();
  if(document.body.classList.contains('demo')) return;
  let best=null, bd=1e9; const mid=H*.5;
  for(const [m,el] of anchors()){ if(!el) continue; const r=el.getBoundingClientRect(); if(!r.height||r.bottom<H*.1||r.top>H*.9) continue; const d=Math.abs(r.top+r.height/2-mid); if(d<bd){ bd=d; best=[m,el]; } }
  if(!best){ L.alphaT=0; return; }
  L.alphaT=1;
  if(best[0]!==lineMode||best[1]!==lineFocus){ lineMode=best[0]; lineFocus=best[1]; L.focus=best[1]; if(best[0]==='mesa') mlay=readMesa(); if(best[0]==='cover'&&!coverDone){ clay=readCover(); coverIntro(); coverDone=true; } else lineTo(best[0],1.15); }
}
addEventListener('scroll',()=>{ if(plq) return; plq=true; requestAnimationFrame(()=>{ plq=false; metScroll(); pageLine(); }); },{passive:true});
addEventListener('resize',()=>{ sizeDesk(); pageLine(); });

/* ---------- cerrar la demostración ---------- */
function closeDemo(target){
  cleanScene(); goTok++;
  $('#replies').classList.remove('on'); $('#skip').classList.remove('on');
  ['#a2','#a3','#a4'].forEach(s=>$(s).classList.remove('on'));
  setAct(1); toTheme(isDark()?'night':'day',RM?0:.6);
  gsap.set('#a1 .greet, #a1 .talk',{opacity:1,y:0});
  resetTalk(!(S.nameSet));
  lineMode=null; lineFocus=null;
  const el=target&&$(target);
  (el||$('#scila')).scrollIntoView({behavior:'instant',block:'start'});
  requestAnimationFrame(pageLine);
}
$('#exit').addEventListener('click',()=>closeDemo(null));
$('#keep').addEventListener('click',()=>closeDemo('#agentes'));
$('#want').addEventListener('click',()=>{
  const lab=bizLabel(), j=curJob();
  $('#f-biz').value=S.name+(lab&&lab!=='negocio'&&!norm(S.name).includes(norm(lab))?` (${lab})`:'');
  $('#f-msg').value=S.job==='custom'&&S.custom?`Me gustaría que Scila se encargara de esto: ${S.custom.ask}`:`Me gustaría que Scila se encargara de ${j.chip.toLowerCase()} en mi negocio.`;
  closeDemo('#contacto');
  setTimeout(()=>$('#f-name').focus({preventScroll:true}),400);
});
addEventListener('keydown',e=>{ if(e.key==='Escape'&&document.body.classList.contains('demo')) closeDemo(null); });

/* botones de los capítulos: de vuelta a Scila */
document.querySelectorAll('.try').forEach(b=>b.addEventListener('click',()=>{
  const job=b.dataset.job;
  $('#scila').scrollIntoView({behavior:RM?'instant':'smooth',block:'start'});
  setTimeout(()=>{
    if(job&&S.step==='job') return startJob(job);
    if(!job&&S.step==='job') inp.placeholder='Cuéntame la tarea que te quieres quitar de encima';
    inp.focus({preventScroll:true});
  },RM?0:650);
}));

/* ---------- la mesa: escenas de ejemplo que se mueven solo cuando se ven ---------- */
const SCN={};
function scene(id,fn){ SCN[id]={fn,tok:0,vis:false}; }
const seen=new IntersectionObserver(es=>es.forEach(e=>{ const s=SCN[e.target.id]; if(!s) return;
  if(e.isIntersecting&&!s.vis){ s.vis=true; const tk=++s.tok; s.fn(()=>tk===s.tok&&s.vis); }
  else if(!e.isIntersecting&&s.vis){ s.vis=false; s.tok++; } }),{threshold:.3});

/* la mesa vista desde arriba */
// En pantallas grandes el tablero no pasa de 1,1×: se ensancha y las piezas se reparten (--sx)
function sizeDesk(){ const d=$('#desk'), di=$('#deskIn'); if(!d||!di) return; const dw=d.clientWidth, narrow=dw<700;
  const bh=narrow?820:620, k=narrow?dw/640:Math.min(dw/1280,1.1), bw=narrow?640:dw/k, sx=narrow?1:bw/1280;
  di.classList.toggle('narrow',narrow); di.classList.toggle('wide',sx>=1.45); di.style.setProperty('--sx',sx.toFixed(4));
  di.style.width=bw+'px'; di.style.height=bh+'px'; di.style.transform=`scale(${k})`; d.style.height=Math.round(bh*k)+'px'; }
sizeDesk();
(function deskWave(){ const w=document.querySelectorAll('.d-wave i'); w.forEach((b,i)=>{ b.style.height=(8+Math.abs(Math.sin(i*1.7))*26)+'px'; }); })();
scene('desk',async alive=>{
  if(SCN.desk.done||RM) return; SCN.desk.done=true;
  gsap.from('#deskIn > *',{y:34,opacity:0,rotate:'+=4',duration:.9,ease:'expo.out',stagger:.11});
  const cell=document.querySelector('.d-ag .new'); if(cell) gsap.from(cell,{backgroundColor:'rgba(106,85,245,0)',borderColor:'#D3CDE6',duration:.6,delay:.9});
  const bars=[...document.querySelectorAll('.d-wave i')]; let t0=performance.now();
  while(alive()){ const t=(performance.now()-t0)/170; bars.forEach((b,i)=>{ b.style.height=(8+Math.abs(Math.sin(t+i*.6)*Math.sin(t*.7+i*.3))*28)+'px'; }); await sleep(110); }
});

/* WhatsApp */
scene('fWa',async alive=>{
  const m=$('#fWaMsgs'), note=$('#fWaNote');
  const add=(c,tx)=>{ const d=document.createElement('div'); d.className='b '+c; d.textContent=tx; m.appendChild(d); if(!RM) gsap.from(d,{y:10,opacity:0,scale:.97,duration:.45,ease:'expo.out',transformOrigin:c==='me'?'100% 100%':'0% 100%'}); while(m.children.length>6) m.firstChild.remove(); };
  const typ=async ms=>{ const d=document.createElement('div'); d.className='b ag typing'; d.innerHTML='<i></i><i></i><i></i>'; m.appendChild(d); const tw=gsap.to(d.querySelectorAll('i'),{y:-3,opacity:1,duration:.3,repeat:-1,yoyo:true,stagger:.12,ease:'sine.inOut'}); await sleep(ms); tw.kill(); d.remove(); };
  do{
    const D=mesaData(); m.innerHTML=''; note.classList.remove('on'); $('#fWaNoteP').textContent=D.note;
    if(RM){ D.chat.forEach(([c,tx])=>add(c,tx)); note.classList.add('on'); return; }
    await sleep(600);
    for(const [c,tx] of D.chat){ if(!alive()) return; if(c==='ag') await typ(950); if(!alive()) return; add(c,tx); await sleep(c==='me'?900:1300+tx.length*14); }
    if(!alive()) return; note.classList.add('on'); await sleep(4600);
  } while(alive());
});

/* llamadas */
scene('fCall',async alive=>{
  const st=$('#fCallSt'), tr=$('#fCallTrans'), fl=$('#fFields'), wv=$('#fCallWave'), box=$('#fCall .call'), stamp=$('#fFicha .stamp');
  if(!wv.children.length) wv.innerHTML='<i></i>'.repeat(24);
  const bs=[...wv.children]; let wt=null;
  const talk=who=>{ clearInterval(wt); wv.classList.toggle('ag',who==='ag'); if(!who){ bs.forEach(b=>b.style.height='5px'); return; } wt=setInterval(()=>{ const t=performance.now()/170; bs.forEach((b,i)=>{ b.style.height=(5+Math.abs(Math.sin(t+i*.55)*Math.sin(t*.7+i*.31))*34)+'px'; }); },90); };
  const line=async(who,tx)=>{ const p=document.createElement('p'); p.className=who; p.innerHTML=`<b>${who==='ag'?'SCILA':'CLIENTE'}</b>`; const sp=document.createElement('span'); p.appendChild(sp); tr.appendChild(p); while(tr.children.length>4) tr.firstChild.remove();
    if(RM){ sp.textContent=tx; return; } talk(who); for(const w of tx.split(' ')){ if(!alive()) break; sp.textContent+=(sp.textContent?' ':'')+w; await sleep(who==='ag'?95:80); } talk(null); await sleep(450); };
  const fill=async(k,v)=>{ const f=fl.querySelector(`[data-k="${k}"]`); if(!f) return; f.classList.add('set'); const s=f.querySelector('.v'); s.textContent=''; if(RM){ s.textContent=v; return; } for(const ch of v){ if(!alive()) return; s.textContent+=ch; await sleep(24); } };
  do{
    const D=mesaData(); clearInterval(wt); tr.innerHTML=''; stamp.classList.remove('on');
    fl.innerHTML=Object.keys(D.fields).map(k=>`<div class="fd" data-k="${k}"><span>${k}</span><span class="v">—</span></div>`).join('');
    if(RM){ st.textContent='Llamada terminada'; for(const [w,tx] of D.call.slice(-3)) await line(w,tx); for(const k in D.fields) await fill(k,D.fields[k]); return; }
    st.textContent='Llamada entrante…'; box.classList.add('ringing'); await sleep(1700); box.classList.remove('ringing'); if(!alive()) return;
    let s=0; st.textContent='En llamada · 00:00'; const ct=setInterval(()=>{ s++; st.textContent='En llamada · 00:'+String(s).padStart(2,'0'); },1000);
    await line(...D.call[0]); await fill('Motivo',D.fields.Motivo); await fill('Urgencia',D.fields.Urgencia);
    await line(...D.call[1]); await line(...D.call[2]); await fill('Nombre',D.fields.Nombre);
    await line(...D.call[3]); await line(...D.call[4]); await fill('Cita',D.fields.Cita);
    clearInterval(ct); if(!alive()) return; st.textContent='Llamada terminada';
    stamp.textContent='FICHA HECHA'; stamp.style.left='50%'; stamp.style.top='72%'; stamp.classList.add('on');
    await sleep(4800);
  } while(alive());
});

/* a medida: tres ejemplos que se turnan en la misma hoja */
scene('fSheet',async alive=>{
  const P=$('#fSheet'), T=$('#fSheetT'), M=$('#fSheetM'), R=$('#fSheetRows'), stamp=P.querySelector('.stamp');
  const ex=D=>[
    {t:'Presupuesto #0231',m:D.name,cols:['Concepto','Ud.','Importe'],grid:'minmax(0,1fr) 44px 84px',rows:[...D.quote.items.map(r=>[r,'']),[['Total','',D.quote.total],'total']],stamp:'ENVIADO',at:-1},
    {t:'Facturas.xlsx',m:'noviembre',cols:['Proveedor','Fecha','Total'],grid:'minmax(0,1fr) 52px 88px',rows:[[['Papelería Centro','01/11','42,10 €'],''],[['Suministros Norte','03/11','1.248,60 €'],''],[['Gasóleos del Sur','04/11','612,40 €'],'warn'],[['Telefonía Uno','05/11','86,90 €'],'']],stamp:'REVISAR',at:2},
    {t:'Control de europalets',m:'Plataforma',cols:['Cliente','Palets','Estado'],grid:'minmax(0,1.15fr) minmax(0,.85fr) auto',rows:[[['Frutas Lorca','8 pendientes','Firmado'],''],[['Hortícola Segura','+8 pendientes','Firmado'],''],[['Conservas Mula','15 sin devolver','Pendiente'],'warn']],stamp:'RECLAMADO',at:2}];
  const row=(cells,cls,grid,head)=>{ const d=document.createElement('div'); d.className='rw'+(head?' head':'')+(cls==='warn'?' warn':cls==='total'?' total':''); d.style.gridTemplateColumns=grid;
    d.innerHTML=cells.map((x,i)=>{ let c=''; if(!head&&i===cells.length-1&&cells.length>2){ if(/Firmad|Enviad/.test(x)) c='st-ok'; if(/Pendiente/.test(x)) c='st-warn'; } return `<span class="${c}">${esc(x)}</span>`; }).join(''); R.appendChild(d); return d; };
  let k=0;
  do{
    const E=ex(mesaData())[k%3]; k++;
    if(!RM){ P.classList.add('out'); await sleep(420); if(!alive()) return; }
    stamp.classList.remove('on'); R.innerHTML=''; T.textContent=E.t; M.textContent=E.m; row(E.cols,'',E.grid,true); P.classList.remove('out');
    const els=[]; for(const [cells,cls] of E.rows){ if(!alive()) return; const d=row(cells,cls,E.grid,false); els.push(d); if(!RM){ gsap.from(d,{y:8,opacity:0,duration:.5,ease:'expo.out'}); await sleep(650); } }
    const el=E.at<0?els[els.length-1]:els[E.at];
    if(el){ const hb=P.getBoundingClientRect(), eb=el.getBoundingClientRect(), kk=P.offsetWidth/(hb.width||1); stamp.textContent=E.stamp; stamp.style.left=((eb.left-hb.left+eb.width/2)*kk)+'px'; stamp.style.top=((eb.top-hb.top+eb.height)*kk)+'px'; stamp.classList.add('on'); }
    if(RM) return; await sleep(3800);
  } while(alive());
});
['desk','fWa','fCall','fSheet'].forEach(id=>{ const e=document.getElementById(id); if(e) seen.observe(e); });

/* ---------- contacto ---------- */
const abiertoEn=Date.now();
const CAMPOS={nombre:'#f-name',negocio:'#f-biz',contacto:'#f-contact',mensaje:'#f-msg',privacidad:'#f-ok'};
$('#cform').addEventListener('submit',async e=>{
  e.preventDefault(); const st=$('#fstat'); st.classList.remove('bad');
  const req=['#f-name','#f-biz','#f-contact']; let bad=null;
  req.forEach(s=>{ const el=$(s), ko=!el.value.trim(); el.setAttribute('aria-invalid',ko); if(ko&&!bad) bad=el; });
  if(bad){ st.classList.add('bad'); st.textContent='Falta '+(bad.id==='f-name'?'tu nombre':bad.id==='f-biz'?'el nombre de tu negocio':'un teléfono o un correo para contestarte')+'.'; bad.focus(); return; }
  const c=$('#f-contact').value.trim(); if(!/@/.test(c)&&c.replace(/\D/g,'').length<9){ st.classList.add('bad'); st.textContent='Ese teléfono o correo no parece completo. Revísalo para que podamos contestarte.'; $('#f-contact').setAttribute('aria-invalid','true'); $('#f-contact').focus(); return; }
  if(!$('#f-ok').checked){ st.classList.add('bad'); st.textContent='Marca la casilla de privacidad para poder contestarte.'; $('#f-ok').focus(); return; }
  const btn=$('#f-send'); btn.disabled=true; btn.textContent='Enviando…';
  try{
    const vio=S.nameSet?{negocio:S.name,sector:bizLabel(),trabajo:curJob().chip,caso:S.job==='custom'&&S.custom?S.custom.ask:''}:null;
    const datos={nombre:$('#f-name').value,negocio:$('#f-biz').value,contacto:c,mensaje:$('#f-msg').value,privacidad:true,demo:vio,sitioWeb:$('#f-web').value,segundos:Math.round((Date.now()-abiertoEn)/1000)};
    const r=await fetch('/api/contacto',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(datos)});
    const j=await r.json().catch(()=>({ok:false,error:'No se ha podido enviar. Prueba otra vez o escríbenos por WhatsApp.'}));
    if(!j.ok){ st.classList.add('bad'); st.textContent=j.error||'No se ha podido enviar. Prueba otra vez o escríbenos por WhatsApp.';
      const k=j.campos&&Object.keys(j.campos)[0]; if(k&&CAMPOS[k]){ $(CAMPOS[k]).setAttribute('aria-invalid','true'); $(CAMPOS[k]).focus(); } }
    else { $('#cform').reset(); st.textContent='Recibido. Te contestamos lo antes posible.'; }
  }catch{ st.classList.add('bad'); st.textContent='No se ha podido enviar. Prueba otra vez o escríbenos por WhatsApp.'; }
  btn.disabled=false; btn.textContent='Enviar';
});
['#f-name','#f-biz','#f-contact'].forEach(s=>$(s).addEventListener('input',e=>e.target.removeAttribute('aria-invalid')));
/* Enlaces internos (#portada, #contacto…): bajan a la sección sin dejar «#sección» en la dirección */
document.addEventListener('click',e=>{ if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
  const a=e.target.closest('a[href^="#"]'); if(!a) return; const t=document.getElementById(a.getAttribute('href').slice(1)); if(!t) return;
  e.preventDefault(); t.scrollIntoView({behavior:RM?'instant':'smooth',block:'start'});
  // El foco va a la sección, como haría el ancla, para quien navega con teclado
  if(!t.hasAttribute('tabindex')) t.setAttribute('tabindex','-1'); t.focus({preventScroll:true});
  if(location.hash) history.replaceState(null,'',location.pathname+location.search); });
['.tolink','#toScila'].forEach(sel=>$(sel)?.addEventListener('click',e=>{ e.preventDefault(); $('#scila').scrollIntoView({behavior:RM?'instant':'smooth',block:'start'}); setTimeout(()=>inp.focus({preventScroll:true}),RM?0:700); }));

/* ---------- así trabajamos: cuatro escenas ---------- */
const MS=[0,1,2,3].map(i=>({tok:0,el:document.getElementById('ms'+i)}));
let metI=0;
function runStage(i){ const st=MS[i]; const tk=++st.tok; STG[i](()=>tk===st.tok); }
function stopStage(i){ MS[i].tok++; }
function setPhase(i){ if(i===metI) return; stopStage(metI); metI=i;
  document.querySelectorAll('#metSteps li').forEach((li,k)=>li.classList.toggle('on',k===i));
  MS.forEach((m,k)=>m.el.classList.toggle('on',k===i)); runStage(i); lineFocus=null; pageLine(); }
let metStarted=false;
function metScroll(){ const sec=$('#metodo'); if(!sec) return; const r=sec.getBoundingClientRect();
  if(W<861) return;
  const p=Math.min(1,Math.max(0,-r.top/Math.max(1,r.height-H))); $('#metSteps').style.setProperty('--p',p.toFixed(4));
  if(r.top<H*.6&&r.bottom>H*.4){ if(!metStarted){ metStarted=true; runStage(metI); } setPhase(Math.min(3,Math.floor(p*4*.9999))); } }
document.querySelectorAll('.vb').forEach(b=>b.addEventListener('click',()=>{ if(W<861) return; const sec=$('#metodo'), i=+b.dataset.i, top=sec.getBoundingClientRect().top+scrollY;
  window.scrollTo({top:top+(i+.5)/4*(sec.offsetHeight-H),behavior:RM?'instant':'smooth'}); }));
const metIO=new IntersectionObserver(es=>es.forEach(e=>{ if(W>860) return; const i=MS.findIndex(m=>m.el===e.target); if(i<0) return; if(e.isIntersecting) runStage(i); else stopStage(i); }),{threshold:.35});
MS.forEach(m=>metIO.observe(m.el));

/* 1 · la semana: se leen los días y cada fila crece con lo que se repite */
const WK_FIN='Semana leída · 74 tareas que se repiten', WK_DIAS=['lunes','martes','miércoles','jueves','viernes','sábado'];
async function runWeek(alive){ const days=[...document.querySelectorAll('#wkDays span')], rows=[...document.querySelectorAll('.wk-rows li')], st=$('#wkSt'), sum=$('#wkSum');
  const fin=()=>{ days.forEach(d=>d.classList.remove('wait','now')); rows.forEach(r=>{ r.classList.remove('dim'); r.querySelector('em').style.width=''; r.querySelector('b').textContent=r.dataset.n; }); st.textContent=WK_FIN; sum.classList.add('on'); };
  if(RM){ fin(); return; }
  days.forEach(d=>{ d.classList.add('wait'); d.classList.remove('now'); }); sum.classList.remove('on'); st.textContent='';
  rows.forEach(r=>{ r.classList.add('dim'); r.querySelector('em').style.width='0%'; r.querySelector('b').textContent='0'; });
  await sleep(450);
  const max=Math.max(...rows.map(r=>+r.dataset.n));
  for(let i=0;i<days.length;i++){ if(!alive()) return;
    days.forEach((d,k)=>d.classList.toggle('now',k===i)); days[i].classList.remove('wait'); st.textContent=`Leyendo el ${WK_DIAS[i]}…`;
    const f=(i+1)/days.length;
    rows.forEach(r=>{ const n=Math.round(+r.dataset.n*f); if(n>0) r.classList.remove('dim'); gsap.to(r.querySelector('em'),{width:(n/max*100)+'%',duration:.5,ease:'power2.out'}); r.querySelector('b').textContent=n; });
    L.energy=Math.min(1.2,L.energy+.15); await sleep(560); }
  if(!alive()) return; fin(); }

/* 2 · la ficha: las etiquetas entran por filas y Scila contesta aplicándolas */
async function runFicha(alive){ const chips=[...document.querySelectorAll('#ms1 .fi-c')], bs=[...document.querySelectorAll('#fiPv .b')], dto=$('#fiDto'), stamp=$('#ms1 .stamp');
  const sello=()=>{ stamp.textContent='DISEÑADA'; stamp.style.left=W<861?'78%':'84%'; stamp.style.top=W<861?'11%':'9%'; stamp.classList.add('on'); };
  stamp.classList.remove('on'); dto.classList.remove('hl');
  if(RM){ chips.forEach(c=>c.classList.remove('wait')); bs.forEach(b=>b.classList.remove('wait')); dto.classList.add('hl'); sello(); return; }
  chips.forEach(c=>c.classList.add('wait')); bs.forEach(b=>b.classList.add('wait'));
  await sleep(350);
  for(const c of chips){ if(!alive()) return; c.classList.remove('wait'); await sleep(120); }
  await sleep(450);
  for(const b of bs){ if(!alive()) return; b.classList.remove('wait'); await sleep(850); }
  if(!alive()) return; dto.classList.add('hl'); L.energy=Math.min(1.2,L.energy+.4); await sleep(700);
  if(!alive()) return; sello(); }

/* 3 · la red: lo que llega viaja hasta Scila y cae, ya resuelto, en su sitio */
function netGeom(){ const st=$('#ms2'), core=$('#ntCore .av'), srcs=[...st.querySelectorAll('.nt-src')], dsts=[...st.querySelectorAll('.nt-dst')], svg=$('#netSvg');
  // Posiciones de maqueta (sin transformaciones) respecto a la escena
  const rel=e=>{ let x=0,y=0,n=e; while(n&&n!==st){ x+=n.offsetLeft; y+=n.offsetTop; n=n.offsetParent; } return {l:x,t:y,w:e.offsetWidth,h:e.offsetHeight,cx:x+e.offsetWidth/2,cy:y+e.offsetHeight/2}; };
  const c=rel(core), S=srcs.map(rel), D=dsts.map(rel), W2=st.offsetWidth, H2=st.offsetHeight;
  const flat=S[0].l+S[0].w<c.l; // en ancho: entradas a la izquierda, Scila en medio y destinos a la derecha
  const cv=(a,b,hz)=>hz?[a,{x:(a.x+b.x)/2,y:a.y},{x:(a.x+b.x)/2,y:b.y},b]:[a,{x:a.x,y:(a.y+b.y)/2},{x:b.x,y:(a.y+b.y)/2},b];
  const C={x:c.cx,y:c.cy};
  const inn=S.map(s=>flat?cv({x:s.l+s.w,y:s.cy},C,true):cv({x:s.cx,y:s.cy},C,false));
  const out=D.map(d=>flat?cv(C,{x:d.l,y:d.cy},true):cv(C,{x:d.cx,y:d.cy},false));
  const dPath=p=>`M${p[0].x} ${p[0].y}C${p[1].x} ${p[1].y} ${p[2].x} ${p[2].y} ${p[3].x} ${p[3].y}`;
  svg.setAttribute('viewBox',`0 0 ${W2} ${H2}`);
  // En estrecho las líneas van de bloque a bloque; el viaje sigue su propia curva
  const lines=flat?[...inn,...out]:[cv({x:C.x,y:S[S.length-1].t+S[S.length-1].h},{x:C.x,y:c.t},false),cv({x:C.x,y:c.t+c.h},{x:C.x,y:D[0].t},false)];
  svg.innerHTML=lines.map(dPath).map(d=>`<path d="${d}"/>`).join('');
  const ps=[...svg.querySelectorAll('path')];
  return {srcs,dsts,inn,out,pin:i=>flat?ps[i]:ps[0],pout:i=>flat?ps[S.length+i]:ps[1]}; }
const bez=(p,t)=>{ const u=1-t; return {x:u*u*u*p[0].x+3*u*u*t*p[1].x+3*u*t*t*p[2].x+t*t*t*p[3].x,y:u*u*u*p[0].y+3*u*u*t*p[1].y+3*u*t*t*p[2].y+t*t*t*p[3].y}; };
async function runNet(alive){ const st=$('#ms2'), fly=$('#ntFly'), fi=fly.querySelector('.nd-i'), ft=fly.querySelector('.nt-fly-t'), core=$('#ntCore');
  const srcs=[...st.querySelectorAll('.nt-src')], dsts=[...st.querySelectorAll('.nt-dst')], news=dsts.map(d=>d.querySelector('li.new'));
  const done=()=>{ srcs.forEach(s=>{ s.classList.remove('hit'); s.classList.add('done'); const m=s.querySelector('small'); m.textContent=m.dataset.d; }); news.forEach(n=>n.classList.remove('wait')); };
  const reset=()=>{ srcs.forEach(s=>{ s.classList.remove('hit','done'); const m=s.querySelector('small'); m.textContent=m.dataset.s; }); dsts.forEach(d=>d.classList.remove('got')); news.forEach(n=>n.classList.add('wait')); };
  fly.classList.remove('on'); gsap.set(fly,{xPercent:-50,yPercent:-50});
  if(RM){ await sleep(80); netGeom(); done(); return; }
  reset(); await sleep(650); if(!alive()) return;
  let g=netGeom();
  gsap.fromTo([...srcs,...dsts],{opacity:0,y:8},{opacity:1,y:0,duration:.5,stagger:.07,ease:'expo.out'});
  await sleep(900);
  const go=(p,a,b)=>new Promise(r=>{ const o={t:a}; gsap.to(o,{t:b,duration:.95,ease:'power1.inOut',onUpdate(){ const q=bez(p,o.t); fly.style.left=q.x+'px'; fly.style.top=q.y+'px'; },onComplete:r}); });
  for(let k=0;alive();k++){ const i=k%srcs.length;
    if(i===0&&k>0){ await sleep(1800); if(!alive()) break; reset(); await sleep(500); if(!alive()) break; }
    g=netGeom(); const s=srcs[i], d=dsts[i], pin=g.pin(i), pout=g.pout(i);
    s.classList.add('hit'); fi.innerHTML=s.querySelector('.nd-i').innerHTML; ft.textContent=s.dataset.q; fly.classList.add('on'); pin.classList.add('live');
    await go(g.inn[i],0,1); if(!alive()) break;
    pin.classList.remove('live'); s.classList.remove('hit'); core.classList.add('pulse'); L.energy=Math.min(1.2,L.energy+.35);
    fi.innerHTML=d.querySelector('.nd-i').innerHTML; ft.textContent=d.dataset.r; gsap.fromTo(fly,{scale:.8},{scale:1,duration:.4,ease:'back.out(2)'});
    await sleep(300); core.classList.remove('pulse'); if(!alive()) break;
    pout.classList.add('live'); await go(g.out[i],0,1); if(!alive()) break;
    pout.classList.remove('live'); fly.classList.remove('on'); d.classList.add('got'); news[i].classList.remove('wait');
    const m=s.querySelector('small'); s.classList.add('done'); m.textContent=m.dataset.d;
    await sleep(1300); d.classList.remove('got'); }
  fly.classList.remove('on'); core.classList.remove('pulse'); st.querySelectorAll('.net path').forEach(p=>p.classList.remove('live')); }

/* 4 · el chat: la pruebas tú, se activa y, cuando algo cambia, se ajusta */
async function runChat(alive){ const m=$('#chMsgs'), ch=$('#chChange'), stamp=ch.querySelector('.stamp'), items=[...document.querySelectorAll('#chTest li')], on=$('#chOn');
  const msgs=[['me','Tú','En diciembre abrimos también los sábados.'],['ag','Scila AI','Hecho. Scila ya da citas los sábados.'],['me','Tú','¿Podría recordar las revisiones cada seis meses?'],['ag','Scila AI','Sí. Lo preparamos, lo pruebas tú y lo activamos.']];
  const add=(c,who,t)=>{ const d=document.createElement('div'); d.className='b '+c; d.innerHTML=`<small>${esc(who)}</small>${esc(t)}`; m.appendChild(d); if(!RM) gsap.from(d,{y:10,opacity:0,duration:.45,ease:'expo.out'}); };
  m.innerHTML=''; ch.classList.remove('done'); stamp.classList.remove('on');
  if(RM){ items.forEach(i=>i.classList.remove('wait')); on.classList.remove('wait'); msgs.forEach(x=>add(...x)); ch.classList.add('done'); return; }
  items.forEach(i=>i.classList.add('wait')); on.classList.add('wait');
  await sleep(400);
  for(const it of items){ if(!alive()) return; it.classList.remove('wait'); await sleep(420); }
  if(!alive()) return; on.classList.remove('wait'); L.energy=Math.min(1.2,L.energy+.3); await sleep(900);
  for(let i=0;i<msgs.length;i++){ if(!alive()) return; add(...msgs[i]); await sleep(i%2?900:1300);
    if(i===1){ if(!alive()) return; ch.classList.add('done'); stamp.textContent='AJUSTADA'; stamp.style.left=W<861?'76%':'78%'; stamp.style.top=W<861?'16%':'56%'; stamp.classList.add('on'); await sleep(1200); } } }
const STG=[runWeek,runFicha,runNet,runChat];

/* ---------- portada: Scila resuelve lo pendiente ---------- */
function coverIntro(){ if(coverDone) return; const fr=[...document.querySelectorAll('#frags .frag')].filter(e=>e.offsetParent), n=fr.length+1, D=2.4;
  if(!RM){ L.draw=D; L.mode='cover'; L.t0=performance.now()/1000; } else lineTo('cover',.01);
  fr.forEach((e,i)=>{ const at=RM?0:(1-Math.pow(1-(i+1)/n,1/1.6))*D*1000+120; setTimeout(()=>{ const b=e.querySelector('.fs b'); e.classList.add('done'); b.textContent=b.dataset.done; ringAt(e); L.energy=Math.min(1.2,L.energy+.5); },at); }); }

/* ---------- tema claro / oscuro ---------- */
function isDark(){ const t=root.dataset.theme; return t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches; }
function paintTheme(dur){ const d=isDark(); if(!document.body.classList.contains('demo')) toTheme(d?'night':'day',dur);
  const b=$('#themeb'); if(b) b.setAttribute('aria-label',d?'Cambiar a modo claro':'Cambiar a modo oscuro');
  const m=document.querySelector('meta[name="theme-color"]'); if(m) m.content=d?'#0B0C1F':'#F4F2FA'; }
$('#themeb')?.addEventListener('click',()=>{ const d=!isDark(); root.dataset.theme=d?'dark':'light'; try{ localStorage.setItem('scila-tema',root.dataset.theme); }catch{ /* navegador sin almacenamiento */ } paintTheme(RM?0:.5); });
try{ matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{ if(!root.dataset.theme) paintTheme(.5); }); }catch{ /* navegador antiguo */ }
paintTheme(0);
requestAnimationFrame(pageLine);

}

