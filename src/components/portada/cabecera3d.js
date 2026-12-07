/* eslint-disable */
/* Cabecera 3D de Scila AI (#portada). La función scilaHero3D es la del
   archivo entregado (cabecera-3d-scilaai.html), copiada sin cambios; por eso
   no pasa por el linter. Necesita three.js 0.128.0 exacto: con versiones nuevas
   cambian las luces y los colores. */

export function scilaHero3D(root,THREE){
const noop=()=>{};
if(!root)return noop;
if(!THREE){root.classList.add('h3d-flat');return noop}
const q=s=>root.querySelector(s),qa=s=>[...root.querySelectorAll(s)];
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const ease=t=>t*t*(3-2*t);
const seg=(p,a,b)=>ease(clamp((p-a)/(b-a)));
const lerp=(a,b,t)=>a+(b-a)*t;
const pw=(p,k,e)=>{if(p<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++){const b=k[i];if(p<=b[0]){const a=k[i-1];let t=(p-a[0])/((b[0]-a[0])||1);if(e)t=ease(t);return lerp(a[1],b[1],t)}}return k[k.length-1][1]};
const colK=k=>[0,1,2].map(c=>k.map(([p,h])=>[p,parseInt(h.slice(1+2*c,3+2*c),16)]));
const pwc=(p,K)=>K.map(k=>pw(p,k,true));
const rgb=c=>'rgb('+c.map(Math.round).join(',')+')';
const col=(o,c)=>o.setRGB(c[0]/255,c[1]/255,c[2]/255);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const body=document.body;

const stage=q('.h3d-stage'),canvas=q('.h3d-canvas');
const copies=qa('.h3d-copy').map(el=>({el,w:el.dataset.w.split(',').map(Number)}));
const cards=qa('.h3d-card'),lines=qa('.h3d-beams line'),report=q('.h3d-report'),clock=q('.h3d-clock'),rail=qa('.h3d-rail button');
const pendEl=q('.h3d-pend'),doneEl=q('.h3d-done-n');

let R;
try{R=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true})}catch(e){root.classList.add('h3d-flat');return noop}
R.setClearColor(0x000000,0);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;

/* texturas dibujadas en canvas con la tipografía de la web */
const FONT=getComputedStyle(q('h1')).fontFamily||'sans-serif';
const mk=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.anisotropy=R.capabilities.getMaxAnisotropy();t.redraw=()=>{draw(c.getContext('2d'),w,h);t.needsUpdate=true};t.redraw();return t};
const label=(bg,fg,txt,size,weight)=>(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.font=weight+' '+size+'px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText(txt,w/2,h/2+3)};
const signT=mk(512,96,label('#17142e','#ffffff','Tu negocio',56,600));
const openT=mk(256,120,label('#6a55f5','#ffffff','ABIERTO',50,700));
const shutT=mk(256,120,label('#ffffff','#17142e','CERRADO',50,700));
const awnT=mk(128,8,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#f7f5fd':'#6a55f5';x.fillRect(i*16,0,16,h)}});
awnT.wrapS=THREE.RepeatWrapping;awnT.repeat.set(3,1);
const slatT=mk(32,32,(x,w,h)=>{x.fillStyle='#d6cfe9';x.fillRect(0,0,w,h);x.fillStyle='#b2a9cf';x.fillRect(0,0,w,4);x.fillStyle='#ece8f7';x.fillRect(0,5,w,2)});
slatT.wrapS=slatT.wrapT=THREE.RepeatWrapping;
const soft=(a,b)=>(x,w,h)=>{const g=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,a);g.addColorStop(.28,b);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,w,h)};
const dotT=mk(64,64,soft('rgba(255,255,255,1)','rgba(255,255,255,.55)'));
const haloT=mk(128,128,soft('rgba(196,184,255,.95)','rgba(130,110,255,.4)'));
if(document.fonts)Promise.all([document.fonts.load('600 56px '+FONT),document.fonts.load('700 50px '+FONT)]).then(()=>[signT,openT,shutT].forEach(t=>t.redraw())).catch(noop);

/* escena */
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(32,1,.1,240);
const hemi=new THREE.HemisphereLight(0xffffff,0xd7cff2,.85);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,.95);
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0006;
Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:1,far:60});sun.shadow.camera.updateProjectionMatrix();
scene.add(sun,sun.target);

const M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.82,metalness:0},o));
const G=new THREE.Group();scene.add(G);
const add=(geo,m,x,y,z,sh=true)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;G.add(o);return o};
const box=(w,h,d,m,x,y,z,sh)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,sh);
const ink=M('#17142e',{roughness:.55}),white=M('#ffffff'),lav=M('#cdbdff'),lav2=M('#d9d2f0'),vio=M('#6a55f5',{roughness:.6});
const leaf=M('#4f9e7a',{flatShading:true}),leaf2=M('#3d8765',{flatShading:true});
const glass=M('#262150',{roughness:.25,metalness:.1,emissive:new THREE.Color('#ffc27e'),emissiveIntensity:.4});
const upG=M('#262150',{roughness:.25,metalness:.1,emissive:new THREE.Color('#ffcf8f'),emissiveIntensity:0});
const bulb=M('#3a3360',{emissive:new THREE.Color('#ffd59a'),emissiveIntensity:0});

const rr=(w,d,r)=>{const s=new THREE.Shape(),x=-w/2,y=-d/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+d-r);s.quadraticCurveTo(x+w,y+d,x+w-r,y+d);s.lineTo(x+r,y+d);s.quadraticCurveTo(x,y+d,x,y+d-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
const sg=new THREE.ExtrudeGeometry(rr(11.4,8.4,1.3),{depth:.5,bevelEnabled:true,bevelThickness:.14,bevelSize:.14,bevelSegments:3,curveSegments:12});
sg.rotateX(-Math.PI/2);
add(sg,[M('#e7e1f8'),vio],0,-.64,0,false);
box(10.4,.05,2.7,M('#f7f5fd'),0,.025,1.95,false);
box(10.8,.03,.85,M('#d3cbed'),0,.015,3.75,false);

/* la tienda */
const F=.5;
box(4.4,4,2.8,white,0,2,-.9);
box(4.5,.2,2.9,lav2,0,.1,-.9);
box(3.72,2.16,.12,ink,0,1.08,F+.04);
box(2.14,1.56,.06,glass,-.68,1.14,F+.11,false);
box(.06,1.56,.08,ink,-.68,1.14,F+.14,false);
box(.92,1.86,.08,M('#4f3bd6',{roughness:.5}),1.16,.95,F+.1);
box(.56,.84,.05,glass,1.16,1.28,F+.15,false);
add(new THREE.SphereGeometry(.045,12,12),M('#f2b66b',{metalness:.5,roughness:.35}),.8,.92,F+.17,false);
box(2.32,.2,.24,lav2,-.68,2.22,F+.12);
const shG=new THREE.BoxGeometry(2.2,2.1,.04);shG.translate(0,-1.05,0);
const shutter=add(shG,M('#ffffff',{map:slatT,roughness:.7}),-.68,2.12,F+.2);
const aw=box(4,.05,1.05,M('#ffffff',{map:awnT,roughness:.75}),0,2.405,F+.48);aw.rotation.x=.42;
box(4,.2,.04,aw.material,0,2.09,F+.96);
const bandM=M('#ffffff',{map:signT,emissive:new THREE.Color('#ffffff'),emissiveMap:signT,emissiveIntensity:0});
add(new THREE.BoxGeometry(2.7,.46,.08),[ink,ink,ink,ink,bandM,ink],0,2.95,F+.05);
[-1.15,1.15].forEach(x=>{box(1,.74,.05,ink,x,3.58,F+.02,false);box(.86,.6,.05,upG,x,3.58,F+.05,false);box(.03,.6,.06,ink,x,3.58,F+.07,false)});
box(.05,.74,1,ink,2.22,3.58,-.9,false);box(.05,.6,.86,upG,2.235,3.58,-.9,false);
box(4.72,.24,3.12,lav,0,4.12,-.9);
box(.8,.42,.62,M('#bdb5da'),1.2,4.45,-1.6);
const sign=new THREE.Group();sign.position.set(1.16,1.3,F+.22);G.add(sign);
const sgm=t=>M('#ffffff',{map:t,emissive:new THREE.Color('#ffffff'),emissiveMap:t,emissiveIntensity:0,roughness:.6});
const pg=new THREE.PlaneGeometry(.5,.235);
const s1=new THREE.Mesh(pg,sgm(openT)),s2=new THREE.Mesh(pg,sgm(shutT));
s1.position.z=.006;s2.position.z=-.006;s2.rotation.y=Math.PI;sign.add(s1,s2);
box(.012,.2,.012,ink,1.16,1.51,F+.2,false);

/* calle */
const lx=-4.2,lz=2.9;
add(new THREE.CylinderGeometry(.045,.065,2.9,12),ink,lx,1.45,lz);
box(.55,.05,.05,ink,lx+.25,2.88,lz);box(.36,.12,.28,ink,lx+.48,2.82,lz);box(.28,.03,.2,bulb,lx+.48,2.755,lz,false);
const lampL=new THREE.PointLight(0xffc98a,0,7,2);lampL.position.set(lx+.48,2.5,lz);G.add(lampL);
[[-2.5,1.05],[2.45,1.05]].forEach(([x,z])=>{box(.56,.42,.56,ink,x,.21,z);add(new THREE.IcosahedronGeometry(.4,0),leaf,x,.78,z);add(new THREE.IcosahedronGeometry(.27,0),leaf2,x+.18,1.08,z-.05)});
box(1.4,.08,.42,lav,3.75,.5,2.35);box(.08,.46,.36,ink,3.15,.23,2.35);box(.08,.46,.36,ink,4.35,.23,2.35);
add(new THREE.CylinderGeometry(.08,.12,1.5,8),M('#8a6b5a'),-4,.75,-2.4);
add(new THREE.IcosahedronGeometry(1,0),leaf,-4,2.1,-2.4);add(new THREE.IcosahedronGeometry(.62,0),leaf2,-4.55,1.6,-1.85);
add(new THREE.IcosahedronGeometry(.55,0),leaf2,4,.42,-2.5);add(new THREE.IcosahedronGeometry(.35,0),leaf,4.55,.3,-1.9);

/* cielo de noche */
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const pts=(n,f)=>{const a=[];for(let i=0;i<n;i++)a.push(...f());const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));return g};
const stars=new THREE.Points(pts(520,()=>{const th=Math.PI+(rnd()*2-1)*1.7,u=.03+rnd()*.6,qq=Math.sqrt(1-u*u),r=70+rnd()*20;return[Math.sin(th)*qq*r,u*r*.8+3,Math.cos(th)*qq*r]}),new THREE.PointsMaterial({map:dotT,color:0xffffff,size:2.8,transparent:true,opacity:0,depthWrite:false}));
scene.add(stars);

/* Scila */
const orbU={uT:{value:0},uA:{value:0}};
const orb=new THREE.Mesh(new THREE.IcosahedronGeometry(.62,8),new THREE.ShaderMaterial({uniforms:orbU,
vertexShader:'uniform float uT;varying vec3 vN;varying vec3 vV;void main(){vec3 p=position;float n=sin(p.x*4.0+uT*1.3)*sin(p.y*5.0+uT)*sin(p.z*3.5+uT*0.8);p+=normal*n*0.07;vec4 mv=modelViewMatrix*vec4(p,1.0);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
fragmentShader:'uniform float uA;varying vec3 vN;varying vec3 vV;void main(){vec3 n=normalize(vN);float f=pow(1.0-max(dot(n,normalize(vV)),0.0),2.0);vec3 c=mix(vec3(0.28,0.2,0.9),vec3(0.47,0.4,1.0),0.5+0.5*n.y);vec3 rim=vec3(0.84,0.79,1.0);c=mix(c,rim,f)+rim*f*0.45;gl_FragColor=vec4(mix(vec3(0.08,0.07,0.16),c,uA),1.0);}'}));
const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:haloT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
const ringM=new THREE.MeshBasicMaterial({color:0xb3a6ff,transparent:true,opacity:0,depthWrite:false});
const ring1=new THREE.Mesh(new THREE.TorusGeometry(1.05,.012,6,140),ringM),ring2=new THREE.Mesh(new THREE.TorusGeometry(1.34,.01,6,160),ringM);
ring1.rotation.x=1.25;ring2.rotation.x=1.9;ring2.rotation.y=.5;
const orbL=new THREE.PointLight(0x8a78ff,0,18,2);
const motes=new THREE.Points(pts(140,()=>{const a=rnd()*Math.PI*2,b=rnd()*2-1,r=1.5+rnd()*1.3,qq=Math.sqrt(1-b*b);return[Math.cos(a)*qq*r,b*r*.6,Math.sin(a)*qq*r]}),new THREE.PointsMaterial({map:dotT,color:0xcdbdff,size:.16,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));
const orbG=new THREE.Group();orbG.add(halo,orb,ring1,ring2,motes);scene.add(orbG,orbL);

/* guion: p va de 0 a 1 a lo largo de la sección */
const SK1=colK([[0,'#f4f2fa'],[.165,'#f1eefa'],[.215,'#3a2f80'],[.27,'#0b0c1f'],[.8,'#0b0c1f'],[.87,'#5b4fb3'],[.93,'#efeafb'],[1,'#f4f2fa']]);
const SK2=colK([[0,'#e3dcf6'],[.165,'#efd9e6'],[.215,'#f2b66b'],[.27,'#1a1d4a'],[.8,'#1a1d4a'],[.87,'#f6b98f'],[.93,'#fbe6d4'],[1,'#f6e9e2']]);
const SUNC=colK([[0,'#ffffff'],[.165,'#fff1e0'],[.215,'#ff9f6e'],[.27,'#7d86ff'],[.8,'#7d86ff'],[.87,'#ffb489'],[.93,'#fff3e6'],[1,'#ffffff']]);
const SUNI=[[0,.95],[.165,.85],[.215,.55],[.27,.22],[.8,.22],[.87,.5],[.93,.9],[1,.95]];
const SUNX=[[0,6],[.215,10],[.27,-6],[.8,-6],[.87,-10],[1,-6]],SUNY=[[0,11],[.215,4],[.27,10],[.8,10],[.87,4],[1,11]],SUNZ=[[0,8],[.215,4],[.27,6],[.8,6],[.87,6],[1,8]];
const CK=[[0,.62,.3,21,2],[.18,.52,.27,19.5,2.2],[.42,.38,.25,19.5,2.6],[.52,.32,.34,24,4.4],[.78,-.3,.32,24,4.4],[.9,-.45,.27,27,2.4],[1,-.5,.28,28,2.4]];
const CP=[1,2,3,4].map(j=>CK.map(r=>[r[0],r[j]]));
const K2=[[.245,1260],[.28,1272],[.31,1300],[.34,1335],[.37,1428],[.4,1574],[.43,1580]];
const K3=[[.47,1260],[.495,1272],[.51,1273],[.535,1300],[.55,1301],[.575,1335],[.59,1336],[.615,1428],[.63,1429],[.655,1574],[.67,1575],[.72,1590]];
const KC=[[0,1170],[.18,1255],...K2,[.47,1260],...K3.slice(1),[.86,1920],[1,1950]];
const S=[
{a:[-3.5,4.7,.2],k:['Presupuesto pedido','Presupuesto pedido','Presupuesto pedido'],s:['Pendiente','Preparando el presupuesto…','Enviado a las 21:13']},
{a:[3.9,3.8,.6],k:['Llamada perdida','Llamada entrante','Llamada atendida'],s:['Nadie la cogió','Atendiendo la llamada…','Cita anotada a las 21:41']},
{a:[-4.1,2,2],k:['Reseña nueva','Reseña nueva','Reseña nueva'],s:['Sin responder','Escribiendo la respuesta…','Respondida a las 22:16']},
{a:[3,5.6,-.8],k:['WhatsApp','WhatsApp','WhatsApp'],s:['Sin contestar','Contestando…','Cita mañana a las 17:30']},
{a:[3.5,1.4,2.8],k:['Factura recibida','Factura recibida','Factura recibida'],s:['Sin revisar','Revisando la factura…','Registrada a las 02:15']}
].map((c,i)=>Object.assign(c,{a2:.28+i*.03,a3:.495+i*.04,d3:.51+i*.04,st:-1,el:cards[i],kEl:cards[i].querySelector('.h3d-k'),sEl:cards[i].querySelector('.h3d-s'),h:0}));

/* medidas */
let W=1,H=1,wide=true,rMul=1,cBase=1,cw=228,rw=330,rh=320,mx=0,my=0,tmx=0,tmy=0;
function resize(){
W=stage.clientWidth;H=stage.clientHeight;const a=W/H;
wide=W>=760&&a>=1.05;
rMul=wide?clamp(1+(1300-W)/900*.35,1,1.3):.95+(1-Math.min(a,1))*1.1;
cBase=wide?(W<1100?.9:1):.8;
R.setPixelRatio(Math.min(devicePixelRatio||1,wide?2:1.6));R.setSize(W,H,false);
cam.aspect=a;
cw=cards[0].offsetWidth;S.forEach(c=>c.h=c.el.offsetHeight);rw=report.offsetWidth;rh=report.offsetHeight;
}
const onMove=e=>{tmx=e.clientX/innerWidth-.5;tmy=e.clientY/innerHeight-.5};
addEventListener('resize',resize);
const fine=!RM&&matchMedia('(pointer:fine)').matches;
if(fine)addEventListener('pointermove',onMove);

const V=new THREE.Vector3(),V2=new THREE.Vector3();
const proj=(x,y,z)=>{V.set(x,y,z).project(cam);return[(V.x+1)*W/2,(1-V.y)*H/2]};
const fmt=m=>{m=Math.floor(m);return String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
let t=0,lastClock='',lastPend=-1,lastDone=-1,lastStep=-1;

function update(p){
const nF=seg(p,.165,.27)*(1-seg(p,.8,.93));
stage.style.setProperty('--h3d-s1',rgb(pwc(p,SK1)));stage.style.setProperty('--h3d-s2',rgb(pwc(p,SK2)));
stage.classList.toggle('h3d-dark',nF>.5);
body.classList.toggle('h3d-night',nF>.5);
col(sun.color,pwc(p,SUNC));sun.intensity=pw(p,SUNI,true);sun.position.set(pw(p,SUNX,true),pw(p,SUNY,true),pw(p,SUNZ,true));
hemi.intensity=lerp(.85,.3,nF);hemi.color.setRGB(lerp(1,.6,nF),lerp(1,.57,nF),lerp(1,.9,nF));hemi.groundColor.setRGB(lerp(.84,.13,nF),lerp(.81,.14,nF),lerp(.95,.35,nF));

/* la tienda cierra y abre */
const closed=seg(p,.19,.245)*(1-seg(p,.86,.915));
shutter.scale.y=Math.max(.002,closed);shutter.visible=closed>.004;slatT.repeat.y=Math.max(.01,closed*13);
sign.rotation.y=seg(p,.18,.215)*(1-seg(p,.9,.93))*Math.PI+Math.sin(t*1.7)*.05;
glass.emissiveIntensity=(1-closed)*lerp(.35,1.15,nF);
upG.emissiveIntensity=seg(p,.215,.25)*(1-seg(p,.355,.385))+seg(p,.82,.85)*(1-seg(p,.9,.94));
const lamp=seg(nF,.35,.75);bulb.emissiveIntensity=lamp*1.4;lampL.intensity=lamp*2.2;
bandM.emissiveIntensity=nF*.45;s1.material.emissiveIntensity=s2.material.emissiveIntensity=nF*.35;
stars.material.opacity=seg(nF,.5,1)*.9;stars.rotation.y=t*.004;
G.position.y=Math.sin(t*.6)*.05;

/* Scila se enciende */
const ign=seg(p,.445,.5),dawn=seg(p,.8,.9),sz=ign*(1-.45*dawn);
let pulse=0;S.forEach(c=>{pulse+=Math.max(0,1-Math.abs(p-c.d3)/.012)});
orbG.visible=sz>.003;orbG.scale.setScalar(Math.max(.001,sz));
const oy=lerp(3,6.5,seg(p,.445,.53))-1.2*dawn;orbG.position.set(0,oy,-.4);
orb.scale.setScalar(1+pulse*.12);orb.rotation.y=t*.3;orbU.uT.value=t;orbU.uA.value=clamp(ign*1.4);
halo.scale.setScalar(4.6*(1+pulse*.5));ringM.opacity=.65*ign;
ring1.rotation.z=t*.35+p*4;ring2.rotation.z=-t*.25-p*3;
orbL.position.set(0,oy,-.4);orbL.intensity=3.2*ign*(1-.5*dawn)+pulse*2*ign;motes.material.opacity=.85*ign*(1-.5*dawn);motes.rotation.y=t*.25+p*2;

/* cámara */
mx+=(tmx-mx)*.05;my+=(tmy-my)*.05;
const az=pw(p,CP[0],true)+mx*.06,el=pw(p,CP[1],true)+my*.03,r=pw(p,CP[2],true)*rMul,ty=pw(p,CP[3],true);
cam.position.set(Math.sin(az)*Math.cos(el)*r,ty+Math.sin(el)*r,Math.cos(az)*Math.cos(el)*r);cam.lookAt(0,ty,0);cam.updateMatrixWorld();
if(wide)cam.setViewOffset(W,H,-W*lerp(.2,.12,seg(p,.82,.9)),0,W,H);else cam.setViewOffset(W,H,0,-H*.16,W,H);

/* textos de cada escena */
let best=0,bo=0;
copies.forEach((c,i)=>{const[a,b,d,e]=c.w;const o=(a<0?1:seg(p,a,b))*(1-seg(p,d,e));c.el.style.opacity=o;c.el.style.visibility=o<.02?'hidden':'visible';c.el.style.setProperty('--h3d-dy',((1-o)*24*(p<(a<0?0:b)?1:-1)).toFixed(1)+'px');if(o>bo){bo=o;best=i}});
const cr=copies[best].el.getBoundingClientRect(),sr=stage.getBoundingClientRect();
let x0=12,x1=W-12,y0=76,y1=H-58;
if(wide){x0=Math.max(x0,cr.right-sr.left+28);y1=H-16}else if(bo>.05)y0=Math.max(y0,cr.bottom-sr.top+10);

/* resumen de la mañana */
const ro=seg(p,.845,.9);
let rx,ry;
if(wide){rx=W-28-rw-Math.max(0,(W-1500)*.3);ry=H/2-rh/2}else{rx=(W-rw)/2;ry=Math.max(12,Math.min(y0,y1-rh))}
report.style.opacity=ro;report.style.visibility=ro<.01?'hidden':'visible';report.style.transform='translate3d('+rx.toFixed(1)+'px,'+(ry+(1-ro)*16).toFixed(1)+'px,0)';

/* tarjetas de mensajes */
const [ox,oyS]=proj(0,oy,-.4),rot=(p-.47)*1.6+t*.03,k=seg(p,.8,.86);
let pend=0,done=0;
S.forEach((c,i)=>{
let vis,st,P;
if(p<.465){vis=seg(p,c.a2-.014,c.a2)*(1-seg(p,.43,.465));st=0;P=c.a;if(p>=c.a2)pend++}
else{vis=seg(p,c.a3-.012,c.a3)*(1-seg(p,.81,.86));if(!wide&&i<4)vis*=1-seg(p,c.d3+.03,c.d3+.05);st=p<c.d3?1:2;if(p>=c.d3)done++;const g=i/5*Math.PI*2+rot;P=wide?[Math.sin(g)*4.2,oy-.4-Math.cos(g)*1.7,-.4+Math.cos(g)*1.8]:[Math.sin(g)*2.3,oy+Math.cos(g)*2.4,-.4]}
if(st!==c.st){c.st=st;c.el.className='h3d-card'+['',' h3d-work',' h3d-done'][st];c.kEl.textContent=c.k[st];c.sEl.textContent=c.s[st];c.h=c.el.offsetHeight}
const ln=lines[i];
if(vis<.01){c.el.style.visibility='hidden';c.el.style.opacity=0;ln.style.opacity=0;return}
const[sx,sy]=proj(P[0],P[1],P[2]);const d=cam.position.distanceTo(V2.set(P[0],P[1],P[2]));
const s=clamp(21*rMul/d,.82,1.08)*cBase*(.92+.08*vis)*(1-.35*k);
const w=cw*s,h=c.h*s;let x=sx-w/2,y=sy-h/2;
if(k>0){x=lerp(x,rx+rw/2-w/2,k);y=lerp(y,ry+rh/2-h/2,k)}
x=clamp(x,x0,Math.max(x0,x1-w));y=clamp(y,y0,Math.max(y0,y1-h));
c.el.style.visibility='visible';c.el.style.opacity=vis;c.el.style.zIndex=Math.round(1000-d*20);
c.el.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) scale('+s.toFixed(3)+')';
const bo2=st===1?.9:st===2?lerp(.9,.16,seg(p,c.d3,c.d3+.03)):0;
ln.setAttribute('x1',ox.toFixed(1));ln.setAttribute('y1',oyS.toFixed(1));ln.setAttribute('x2',(x+w/2).toFixed(1));ln.setAttribute('y2',(y+h/2).toFixed(1));ln.style.opacity=(bo2*vis*sz).toFixed(3);
});
if(pend!==lastPend){pendEl.textContent=lastPend=pend}
if(done!==lastDone){doneEl.textContent=lastDone=done}
const ck=fmt(pw(p,KC));if(ck!==lastClock){clock.textContent=lastClock=ck}
const step=p<.18?0:p<.44?1:p<.8?2:3;
if(step!==lastStep){lastStep=step;rail.forEach((b,i)=>i===step?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'))}
}

const prog=()=>{const r=root.getBoundingClientRect();body.classList.toggle('h3d-in',r.bottom>68);return clamp(-r.top/Math.max(1,r.height-innerHeight))};
const onRail=e=>{const b=e.currentTarget;const top=root.getBoundingClientRect().top+scrollY+(+b.dataset.go)*(root.offsetHeight-innerHeight);scrollTo({top,behavior:RM?'auto':'smooth'})};
rail.forEach(b=>b.addEventListener('click',onRail));

let ps=0,last=performance.now(),raf=0,running=true,alive=true;
function loop(now){
if(!running||!alive){raf=0;return}
raf=requestAnimationFrame(loop);
const dt=Math.min(.05,(now-last)/1000);last=now;if(!RM)t+=dt;
const p=prog();ps=RM?p:ps+(p-ps)*(1-Math.exp(-dt*7));
update(ps);R.render(scene,cam);
}
const io=new IntersectionObserver(es=>{running=es[0].isIntersecting;if(running&&!raf&&alive){last=performance.now();raf=requestAnimationFrame(loop)}if(!running)body.classList.remove('h3d-night','h3d-in')});
io.observe(root);
resize();ps=prog();update(ps);R.render(scene,cam);raf=requestAnimationFrame(loop);

return()=>{alive=false;if(raf)cancelAnimationFrame(raf);raf=0;io.disconnect();removeEventListener('resize',resize);if(fine)removeEventListener('pointermove',onMove);rail.forEach(b=>b.removeEventListener('click',onRail));R.dispose();body.classList.remove('h3d-night','h3d-in')};
}

/* Carga three.js solo en el navegador y cuando hace falta (no engorda la
   primera carga de la página) y monta la escena. Devuelve la limpieza para el
   useEffect de Cabecera3D.tsx. Si three.js no carga, la cabecera se queda en
   texto (scilaHero3D sin THREE pone .h3d-flat). */
export function montarCabecera3D(root){
  let quitar=()=>{}, vivo=true;
  import('three')
    .then(THREE=>{ if(vivo) quitar=scilaHero3D(root,THREE); })
    .catch(()=>{ if(vivo) quitar=scilaHero3D(root,null); });
  return ()=>{ vivo=false; quitar(); };
}
