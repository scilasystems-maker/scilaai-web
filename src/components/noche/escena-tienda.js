/* eslint-disable */
// @ts-nocheck
/* «Una noche en tu negocio»: la tienda en 3D que cierra, se queda de noche,
   Scila resuelve los mensajes y amanece. Es la cabecera de la portada, como
   en la web anterior (cabecera-3d-scilaai.html), con los colores y la letra
   nuevos, bajo el menú de la página y con pausa fuera de pantalla. Necesita
   three.js 0.128.0 exacto: con versiones nuevas cambian luces y colores. */

export function escenaTienda(root,THREE,EXT){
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
const html=document.documentElement;

const stage=q('.h3d-stage'),canvas=q('.h3d-canvas');
const copies=qa('.h3d-copy').map(el=>({el,w:el.dataset.w.split(',').map(Number)}));
const cards=qa('.h3d-card'),lines=qa('.h3d-beams line'),report=q('.h3d-report'),clock=q('.h3d-clock'),rail=qa('.h3d-rail button');
const pendEl=q('.h3d-pend'),doneEl=q('.h3d-done-n'),estadoEl=q('.h3d-estado');
/* modo tarjeta: los textos van fuera, en capítulos (.h3d-cap) que mandan el progreso */
const caps=qa('.h3d-cap'),tarjeta=!copies.length;
const ESTADOS=['Abierto','Cerrado','Cerrado, Scila atiende','Abierto'];

let R;
try{R=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true})}catch(e){root.classList.add('h3d-flat');return noop}
R.setClearColor(0x000000,0);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;

/* texturas dibujadas en canvas con la tipografía de la web */
const FONT=getComputedStyle(root).fontFamily||'sans-serif';
const mk=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.anisotropy=R.capabilities.getMaxAnisotropy();t.redraw=()=>{draw(c.getContext('2d'),w,h);t.needsUpdate=true};t.redraw();return t};
const label=(bg,fg,txt,size,weight)=>(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.font=weight+' '+size+'px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText(txt,w/2,h/2+3)};
const openT=mk(256,120,label('#5a16e8','#ffffff','ABIERTO',50,700));
const shutT=mk(256,120,label('#ffffff','#120f2a','CERRADO',50,700));
const awnT=mk(128,8,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#f7f5fd':'#5a16e8';x.fillRect(i*16,0,16,h)}});
awnT.wrapS=THREE.RepeatWrapping;awnT.repeat.set(3,1);
const slatT=mk(32,32,(x,w,h)=>{x.fillStyle='#d6cfe9';x.fillRect(0,0,w,h);x.fillStyle='#b2a9cf';x.fillRect(0,0,w,4);x.fillStyle='#ece8f7';x.fillRect(0,5,w,2)});
slatT.wrapS=slatT.wrapT=THREE.RepeatWrapping;
const soft=(a,b)=>(x,w,h)=>{const g=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,a);g.addColorStop(.28,b);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,w,h)};
const dotT=mk(64,64,soft('rgba(255,255,255,1)','rgba(255,255,255,.55)'));
const haloT=mk(128,128,soft('rgba(196,184,255,.95)','rgba(130,110,255,.4)'));
const signDraw=glow=>(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle=glow?'#000000':'#17133a';x.fillRect(0,0,w,h);
 if(!glow){x.strokeStyle='#3a3470';x.lineWidth=5;x.strokeRect(6,6,w-12,h-12)}
 x.font='600 58px '+FONT;x.textAlign='center';x.textBaseline='middle';
 if(glow){x.shadowColor='#d9ceff';x.shadowBlur=16;x.fillStyle='#ffffff';x.fillText('Tu negocio',w/2,h/2+3);x.shadowBlur=0;x.fillText('Tu negocio',w/2,h/2+3)}
 else{x.fillStyle='#07051a';x.fillText('Tu negocio',w/2+3,h/2+7);x.fillStyle='#ffffff';x.fillText('Tu negocio',w/2,h/2+3);x.fillStyle='rgba(255,255,255,.35)';x.fillText('Tu negocio',w/2-1,h/2+2)}};
const signT=mk(512,112,signDraw(false)),signE=mk(512,112,signDraw(true));
const valT=mk(256,48,(x,w,h)=>{x.clearRect(0,0,w,h);const n=8,sw=w/n;for(let i=0;i<n;i++){x.fillStyle=i%2?'#f7f5fd':'#5a16e8';x.beginPath();x.moveTo(i*sw,0);x.lineTo((i+1)*sw,0);x.lineTo((i+1)*sw,h*.5);x.arc(i*sw+sw/2,h*.5,sw/2,0,Math.PI,false);x.closePath();x.fill()}});
valT.wrapS=THREE.RepeatWrapping;valT.repeat.set(3,1);
const boardT=mk(160,224,(x,w,h)=>{x.fillStyle='#8a6b5a';x.fillRect(0,0,w,h);x.fillStyle='#22302a';x.fillRect(10,10,w-20,h-20);x.fillStyle='rgba(255,255,255,.92)';x.textAlign='center';x.textBaseline='middle';x.font='700 30px '+FONT;x.fillText('ABIERTO',w/2,72);x.font='500 20px '+FONT;x.fillText('Pasa y',w/2,124);x.fillText('pregunta',w/2,150);x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=2;x.beginPath();x.moveTo(44,98);x.lineTo(w-44,98);x.stroke()});
const tileT=mk(128,128,(x,w,h)=>{x.fillStyle='#ece7f7';x.fillRect(0,0,w,h);x.strokeStyle='#cfc6e6';x.lineWidth=3;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*32,0);x.lineTo(i*32,h);x.moveTo(0,i*32);x.lineTo(w,i*32);x.stroke()}});
tileT.wrapS=tileT.wrapT=THREE.RepeatWrapping;tileT.repeat.set(8,2);
const roadT=mk(256,32,(x,w,h)=>{x.fillStyle='#b8afd6';x.fillRect(0,0,w,h);x.fillStyle='#f7f5fd';x.fillRect(16,14,80,4);x.fillRect(144,14,80,4)});
roadT.wrapS=THREE.RepeatWrapping;roadT.repeat.set(4,1);
const blobT=mk(64,64,(x,w,h)=>{const g=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(18,15,42,.6)');g.addColorStop(.55,'rgba(18,15,42,.25)');g.addColorStop(1,'rgba(18,15,42,0)');x.fillStyle=g;x.fillRect(0,0,w,h)});
const rectT=mk(128,96,(x,w,h)=>{x.clearRect(0,0,w,h);x.shadowColor='rgba(18,15,42,.6)';x.shadowBlur=20;x.fillStyle='rgba(18,15,42,.45)';x.fillRect(28,28,w-56,h-56)});
const coneT=mk(8,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,.85)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)});
const poolT=mk(128,128,soft('rgba(255,214,150,.9)','rgba(255,190,120,.45)'));
const curt=glow=>(x,w,h)=>{x.fillStyle=glow?'#000':'#2a2556';x.fillRect(0,0,w,h);
 if(glow){const g=x.createRadialGradient(w/2,h*.55,4,w/2,h*.55,w*.6);g.addColorStop(0,'#ffe2b0');g.addColorStop(1,'#d9934e');x.fillStyle=g;x.fillRect(w*.22,0,w*.56,h)}
 else{x.fillStyle='rgba(255,255,255,.12)';x.beginPath();x.moveTo(w*.3,0);x.lineTo(w*.5,0);x.lineTo(w*.2,h);x.lineTo(0,h);x.fill()}
 x.fillStyle=glow?'#7a5a46':'#d9d0f2';for(const s of[0,1]){x.beginPath();const a=s?w:0,b=s?w*.76:w*.24;x.moveTo(a,0);x.lineTo(b,0);x.quadraticCurveTo(s?w*.84:w*.16,h*.5,s?w*.8:w*.2,h);x.lineTo(a,h);x.fill()}
 x.fillRect(0,0,w,h*.1)};
const curtT=mk(128,96,curt(false)),curtE=mk(128,96,curt(true));
if(document.fonts)Promise.all([document.fonts.load('600 56px '+FONT),document.fonts.load('700 50px '+FONT)]).then(()=>[signT,signE,openT,shutT,boardT].forEach(t=>t.redraw())).catch(noop);

/* escena */
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(32,1,.1,240);
const hemi=new THREE.HemisphereLight(0xffffff,0xd7cff2,.85);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,.95);
sun.castShadow=true;{const q=matchMedia('(min-width: 760px)').matches?2048:1024;sun.shadow.mapSize.set(q,q)}sun.shadow.bias=-.0006;
Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:1,far:60});sun.shadow.camera.updateProjectionMatrix();
scene.add(sun,sun.target);

const M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.82,metalness:0},o));
const G=new THREE.Group();scene.add(G);
const add=(geo,m,x,y,z,sh=true)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;G.add(o);return o};
const box=(w,h,d,m,x,y,z,sh)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,sh);
const ink=M('#120f2a',{roughness:.55}),white=M('#ffffff'),lav=M('#cdbdff'),lav2=M('#d9d2f0'),vio=M('#5a16e8',{roughness:.6});
const leaf=M('#4f9e7a',{flatShading:true}),leaf2=M('#3d8765',{flatShading:true});
const glass=M('#262150',{roughness:.25,metalness:.1,emissive:new THREE.Color('#ffc27e'),emissiveIntensity:.4});
const upG=M('#ffffff',{map:curtT,emissive:new THREE.Color('#ffffff'),emissiveMap:curtE,emissiveIntensity:0,roughness:.3});
/* reflejos del cristal del escaparate: un entorno de estudio (solo para el cristal) */
let envT=null;
if(EXT&&EXT.RoomEnvironment){try{const pm=new THREE.PMREMGenerator(R);envT=pm.fromScene(new EXT.RoomEnvironment(),.04).texture;pm.dispose()}catch(e){envT=null}}
const glassW=M('#1d1846',{transparent:true,opacity:.34,roughness:.05,metalness:0,envMap:envT,envMapIntensity:1.4,depthWrite:false});
const room=M('#f3e6d6'),stone=M('#d6cde9',{roughness:.95}),floorM=M('#e6d3bd',{roughness:.8}),woodM=M('#c99b74',{roughness:.7}),woodD=M('#7a5a46',{roughness:.85});
const flowers=[M('#ff8fb1',{roughness:.6}),M('#ffd36e',{roughness:.6}),M('#ffffff',{roughness:.6})];
const bulb=M('#3a3360',{emissive:new THREE.Color('#ffd59a'),emissiveIntensity:0});

const rr=(w,d,r)=>{const s=new THREE.Shape(),x=-w/2,y=-d/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+d-r);s.quadraticCurveTo(x+w,y+d,x+w-r,y+d);s.lineTo(x+r,y+d);s.quadraticCurveTo(x,y+d,x,y+d-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
const sg=new THREE.ExtrudeGeometry(rr(11.4,8.4,1.3),{depth:.5,bevelEnabled:true,bevelThickness:.14,bevelSize:.14,bevelSegments:3,curveSegments:12});
sg.rotateX(-Math.PI/2);
add(sg,[M('#e7e1f8'),vio],0,-.64,0,false);
box(10.4,.05,2.7,M('#d6d0e8',{map:tileT,roughness:.9}),0,.025,1.95,false);
box(10.4,.09,.12,M('#ffffff',{roughness:.8}),0,.045,3.31,false);
box(10.8,.03,.85,M('#c9c3dd',{map:roadT,roughness:.95}),0,.015,3.75,false);

/* la tienda: planta de arriba, local con interior a la vista y fachada */
const F=.5;
const RB=EXT&&EXT.RoundedBoxGeometry;
const rbox=(w,h,d,r,m,x,y,z,sh)=>add(RB?new RB(w,h,d,3,r):new THREE.BoxGeometry(w,h,d),m,x,y,z,sh);
rbox(4.4,1.84,2.8,.06,white,0,3.08,-.9);
box(4.4,2.16,1.75,[white,white,white,white,room,white],0,1.08,-1.425);
box(.34,2.16,1.05,white,-2.03,1.08,-.025);box(.34,2.16,1.05,white,2.03,1.08,-.025);
box(4.5,.2,2.9,stone,0,.1,-.9);
box(4.5,.07,2.9,lav2,0,2.19,-.9,false);
box(3.72,.012,1.03,floorM,0,.206,-.03,false);
/* dentro: estanterías con género, mostrador con caja y dos lámparas */
const shelfC=['#5a16e8','#4f9e7a','#f2b66b','#ffffff','#cdbdff','#ff8fb1','#2c2858'];
let sc=0;
[.86,1.26,1.66].forEach(y=>{box(2.05,.04,.22,woodM,-.72,y,-.43,false);
 for(let x=-1.62;x<.2;x+=.27){const h=.14+((sc*37)%9)/80,w=.13+((sc*13)%5)/60;box(w,h,.12,M(shelfC[sc++%shelfC.length],{roughness:.6}),x+((sc*7)%3)/40,y+.02+h/2,-.43,false)}});
box(1.3,.66,.4,M('#2c2858',{roughness:.5}),-.15,.53,-.02);
box(1.4,.05,.46,woodM,-.15,.885,-.02,false);
box(.22,.13,.18,ink,.2,.975,-.05,false);
const screenM=M('#1a1640',{emissive:new THREE.Color('#9d84ff'),emissiveIntensity:.8,roughness:.3});
box(.18,.1,.015,screenM,.2,1.07,.02,false);
const inBulb=M('#fff3dd',{emissive:new THREE.Color('#ffd59a'),emissiveIntensity:1.2});
[-1.15,-.25].forEach(x=>{box(.012,.32,.012,ink,x,2,-.12,false);
 add(new THREE.CylinderGeometry(.05,.17,.14,18,1,true),M('#120f2a',{side:THREE.DoubleSide,roughness:.5}),x,1.78,-.12,false);
 add(new THREE.SphereGeometry(.055,14,10),inBulb,x,1.72,-.12,false)});
box(.24,.26,.24,M('#d9c7b5'),-1.55,.34,.22,false);add(new THREE.IcosahedronGeometry(.24,0),leaf,-1.55,.66,.22,false);
const inL=new THREE.PointLight(0xffd6a0,0,4.2,2);inL.position.set(-.7,1.6,0);G.add(inL);
/* escaparate: marco, cristal con reflejos y puerta */
const fr=(w,h,x,y)=>box(w,h,.12,ink,x,y,F+.04);
fr(.11,2.16,-1.805,1.08);fr(2.14,.36,-.68,.18);fr(2.14,.24,-.68,2.04);fr(.31,2.16,.545,1.08);fr(.92,.28,1.16,2.02);fr(.24,2.16,1.74,1.08);
const win=box(2.14,1.56,.02,glassW,-.68,1.14,F+.02,false);win.castShadow=false;win.renderOrder=2;
box(.05,1.56,.05,ink,-.68,1.14,F+.04,false);
box(.92,1.86,.08,M('#4510c4',{roughness:.5}),1.16,.95,F+.1);
box(.56,.84,.05,glass,1.16,1.28,F+.15,false);
box(.035,.3,.05,M('#f2b66b',{metalness:.6,roughness:.3}),.8,.95,F+.17,false);
box(.7,.015,.34,M('#3d3470',{roughness:.95}),1.16,.058,.78,false);
box(2.32,.2,.24,lav2,-.68,2.22,F+.12);
const shG=new THREE.BoxGeometry(2.2,2.1,.04);shG.translate(0,-1.05,0);
const shutter=add(shG,M('#ffffff',{map:slatT,roughness:.7}),-.68,2.12,F+.2);
/* toldo que se recoge al cerrar, con faldón ondulado */
const awG=new THREE.Group();awG.position.set(0,2.6,F+.04);awG.rotation.x=.42;G.add(awG);
const awM=M('#ffffff',{map:awnT,roughness:.75});
const canopy=new THREE.Mesh(new THREE.BoxGeometry(4,.04,1.1),awM);canopy.castShadow=canopy.receiveShadow=true;awG.add(canopy);
const valG=new THREE.Group();valG.rotation.x=-.42;awG.add(valG);
const val=new THREE.Mesh(new THREE.PlaneGeometry(4,.3),M('#ffffff',{map:valT,alphaTest:.5,side:THREE.DoubleSide,roughness:.75}));val.position.y=-.15;val.castShadow=true;valG.add(val);
box(4.06,.12,.14,ink,0,2.62,F+.08,false);
/* rótulo con letras en relieve que de noche se enciende */
const bandM=M('#ffffff',{map:signT,emissive:new THREE.Color('#d9ceff'),emissiveMap:signE,emissiveIntensity:0,roughness:.45});
add(new THREE.BoxGeometry(2.7,.5,.1),[ink,ink,ink,ink,bandM,ink],0,2.97,F+.06);
const glowS=(c,sx,sy,x,y,z)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dotT,color:c,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));s.scale.set(sx,sy,1);s.position.set(x,y,z);G.add(s);return s};
const signGlow=glowS(0xa996ff,3.6,1.15,0,2.97,F+.3);
/* planta de arriba: ventanas con cortinas, alféizar y bajante */
const upGlows=[];
[-1.15,1.15].forEach(x=>{box(1,.74,.05,ink,x,3.58,F+.02,false);box(.86,.6,.05,upG,x,3.58,F+.05,false);box(.03,.6,.06,ink,x,3.58,F+.07,false);box(1.12,.05,.16,white,x,3.2,F+.08);upGlows.push(glowS(0xffd59a,1.6,1.1,x,3.58,F+.3))});
box(.05,.74,1,ink,2.22,3.58,-.9,false);box(.05,.6,.86,upG,2.235,3.58,-.9,false);
add(new THREE.CylinderGeometry(.04,.04,3.95,10),lav2,2.16,1.98,.42);
rbox(4.72,.24,3.12,.06,lav,0,4.12,-.9);
rbox(.8,.42,.62,.05,M('#bdb5da'),1.2,4.45,-1.6);
add(new THREE.CylinderGeometry(.06,.06,.34,12),ink,-1.4,4.41,-1.9);
const sign=new THREE.Group();sign.position.set(1.16,1.3,F+.22);G.add(sign);
const sgm=t=>M('#ffffff',{map:t,emissive:new THREE.Color('#ffffff'),emissiveMap:t,emissiveIntensity:0,roughness:.6});
const pg=new THREE.PlaneGeometry(.5,.235);
const s1=new THREE.Mesh(pg,sgm(openT)),s2=new THREE.Mesh(pg,sgm(shutT));
s1.position.z=.006;s2.position.z=-.006;s2.rotation.y=Math.PI;sign.add(s1,s2);
box(.012,.2,.012,ink,1.16,1.51,F+.2,false);

/* calle: acera de baldosas, bordillo, calzada, farola, jardineras con flores, pizarra y banco */
const blob=(t,w,d,x,y,z,o)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity:o}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.renderOrder=1;G.add(m);return m};
blob(rectT,5.6,4,0,.012,-.85,.9);blob(rectT,4.9,.7,0,.057,.68,.8);
const lx=-4.2,lz=2.9;
add(new THREE.CylinderGeometry(.12,.15,.16,16),ink,lx,.13,lz);
add(new THREE.CylinderGeometry(.04,.06,2.75,12),ink,lx,1.5,lz);
box(.55,.05,.05,ink,lx+.25,2.88,lz);box(.36,.12,.28,ink,lx+.48,2.82,lz);box(.28,.03,.2,bulb,lx+.48,2.755,lz,false);
const lampL=new THREE.PointLight(0xffc98a,0,7,2);lampL.position.set(lx+.48,2.5,lz);G.add(lampL);
const cone=new THREE.Mesh(new THREE.CylinderGeometry(.13,.95,2.62,28,1,true),new THREE.MeshBasicMaterial({map:coneT,color:0xffd59a,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0,side:THREE.DoubleSide}));
cone.position.set(lx+.48,1.43,lz);G.add(cone);
const pool=blob(poolT,2.6,2.6,lx+.48,.058,lz,0);pool.material.blending=THREE.AdditiveBlending;
const lampGlow=glowS(0xffd59a,1.1,1.1,lx+.48,2.72,lz);
blob(blobT,.7,.7,lx,.057,lz,.6);
[[-2.5,1.05],[2.45,1.05]].forEach(([x,z],k)=>{box(.56,.42,.56,ink,x,.21,z);box(.5,.02,.5,M('#5a4436',{roughness:1}),x,.42,z,false);
 add(new THREE.IcosahedronGeometry(.4,0),leaf,x,.78,z);add(new THREE.IcosahedronGeometry(.27,0),leaf2,x+.18,1.08,z-.05);
 for(let i=0;i<9;i++){const a=i*2.4+k,b=.25+((i*5)%7)/10;add(new THREE.SphereGeometry(.05,8,6),flowers[i%3],x+Math.cos(a)*.36*Math.cos(b),.8+Math.sin(b)*.36,z+Math.sin(a)*.36*Math.cos(b),false)}
 blob(blobT,1.05,1.05,x,.057,z,.65)});
/* pizarra de «Abierto»: entra en el local al cerrar */
const board=new THREE.Group();board.position.set(2,0,1.62);board.rotation.y=-.45;G.add(board);
const boardM=M('#ffffff',{map:boardT,roughness:.9});
const b1=new THREE.Mesh(new THREE.BoxGeometry(.42,.6,.025),[woodD,woodD,woodD,woodD,boardM,woodD]);b1.position.set(0,.3,.07);b1.rotation.x=-.2;b1.castShadow=true;
const b2=new THREE.Mesh(new THREE.BoxGeometry(.42,.6,.025),woodD);b2.position.set(0,.3,-.07);b2.rotation.x=.2;b2.castShadow=true;
board.add(b1,b2);
const boardSh=blob(blobT,.7,.5,2,.057,1.62,.5);
box(1.4,.08,.42,lav,3.75,.5,2.35);box(.08,.46,.36,ink,3.15,.23,2.35);box(.08,.46,.36,ink,4.35,.23,2.35);
const back=box(1.4,.26,.05,lav,3.75,.84,2.58);back.rotation.x=-.16;box(.05,.42,.05,ink,3.2,.72,2.56,false);box(.05,.42,.05,ink,4.3,.72,2.56,false);
blob(blobT,1.9,.9,3.75,.057,2.4,.6);
add(new THREE.CylinderGeometry(.08,.12,1.5,8),M('#8a6b5a'),-4,.75,-2.4);
add(new THREE.IcosahedronGeometry(1,0),leaf,-4,2.1,-2.4);add(new THREE.IcosahedronGeometry(.62,0),leaf2,-4.55,1.6,-1.85);
add(new THREE.IcosahedronGeometry(.55,0),leaf2,4,.42,-2.5);add(new THREE.IcosahedronGeometry(.35,0),leaf,4.55,.3,-1.9);
blob(blobT,2.2,2.2,-4,.012,-2.3,.55);blob(blobT,1.6,1.4,4.2,.012,-2.3,.45);

/* cielo de noche */
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const pts=(n,f)=>{const a=[];for(let i=0;i<n;i++)a.push(...f());const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));return g};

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

/* ── detalles: el cielo, Scila dentro del local cerrado y la calle ──────── */
/* cielo en el espacio de la cámara: (u,v) de -1 a 1 sobre la vista */
scene.add(cam);
const SKD=50,TV=Math.tan(16*Math.PI/180);
const enCielo=(o,u,v)=>o.position.set(u*SKD*TV*cam.aspect,v*SKD*TV,-SKD);
const skyS=(t,sc,blend)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,opacity:0,blending:blend||THREE.NormalBlending}));s.scale.set(sc,sc,1);s.renderOrder=-1;cam.add(s);return s};
const sunT=mk(128,128,(x,w,h)=>{const g=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(255,250,232,1)');g.addColorStop(.3,'rgba(255,224,150,1)');g.addColorStop(.34,'rgba(255,205,120,.55)');g.addColorStop(1,'rgba(255,190,120,0)');x.fillStyle=g;x.fillRect(0,0,w,h)});
const moonT=mk(128,128,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#f4f1ff';x.beginPath();x.arc(64,64,30,0,7);x.fill();x.fillStyle='rgba(180,170,220,.45)';[[54,56,6],[72,74,4],[60,80,3]].forEach(([a,b,r])=>{x.beginPath();x.arc(a,b,r,0,7);x.fill()});x.globalCompositeOperation='destination-out';x.beginPath();x.arc(80,54,28,0,7);x.fill()});
const sunS=skyS(sunT,7),moonS=skyS(moonT,5.2),moonGlow=skyS(dotT,9,THREE.AdditiveBlending);moonGlow.material.color.set(0xb9adff);
const streakT=mk(256,16,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.85,'rgba(220,212,255,.75)');g.addColorStop(1,'rgba(255,255,255,1)');x.fillStyle=g;x.beginPath();x.moveTo(0,h/2);x.lineTo(w,h*.15);x.lineTo(w,h*.85);x.closePath();x.fill()});
const fugazS=skyS(streakT,1,THREE.AdditiveBlending);fugazS.scale.set(5.5,.16,1);
let fugazT=-99,lastIgn=0,proxFugaz=0;
/* estrellas que titilan: tres grupos con su propio ritmo */
const starSets=[0,1,2].map(()=>{const s=new THREE.Points(pts(175,()=>{const th=Math.PI+(rnd()*2-1)*1.7,u=.03+rnd()*.6,qq=Math.sqrt(1-u*u),r=70+rnd()*20;return[Math.sin(th)*qq*r,u*r*.8+3,Math.cos(th)*qq*r]}),new THREE.PointsMaterial({map:dotT,color:0xffffff,size:2.8,transparent:true,opacity:0,depthWrite:false}));scene.add(s);return s});

/* Scila trabajando dentro con la persiana bajada: luz violeta por las rendijas */
const gapT=mk(32,32,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.fillRect(0,0,w,5);x.fillStyle='#777';x.fillRect(0,5,w,2)});
gapT.wrapS=gapT.wrapT=THREE.RepeatWrapping;
shutter.material.emissive=new THREE.Color('#a48dff');shutter.material.emissiveMap=gapT;shutter.material.emissiveIntensity=0;shutter.material.needsUpdate=true;
const poolV=blob(poolT,3,1.3,-.68,.059,1.05,0);poolV.material.blending=THREE.AdditiveBlending;poolV.material.color=new THREE.Color('#9d84ff');
const shutGlow=glowS(0x9d84ff,3.2,2.4,-.68,1.1,F+.4);

/* un coche que pasa de noche con los faros encendidos */
const car=new THREE.Group();car.position.set(-9,0,3.76);G.add(car);
const carM=M('#f1effc',{roughness:.45,metalness:.1}),carD=M('#2c2858',{roughness:.3}),tyre=M('#14112b',{roughness:.9});
const headM=M('#fff6dd',{emissive:new THREE.Color('#ffe6b0'),emissiveIntensity:1.6}),tailM=M('#ff5a6e',{emissive:new THREE.Color('#ff3355'),emissiveIntensity:1.2});
const carB=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;car.add(o);return o};
carB(1.3,.3,.62,carM,0,.29,0);carB(.72,.26,.54,carD,-.06,.56,0);carB(.62,.2,.56,carM,-.06,.6,0).scale.set(1,.35,1);
[[-.42,.3],[.42,.3],[-.42,-.3],[.42,-.3]].forEach(([x,z])=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.1,14),tyre);w.rotation.x=Math.PI/2;w.position.set(x,.14,z);car.add(w)});
carB(.04,.07,.14,headM,.65,.32,.2);carB(.04,.07,.14,headM,.65,.32,-.2);carB(.04,.07,.12,tailM,-.65,.33,.21);carB(.04,.07,.12,tailM,-.65,.33,-.21);
const beamT=mk(128,64,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(255,230,180,.9)');g.addColorStop(1,'rgba(255,230,180,0)');x.fillStyle=g;x.beginPath();x.moveTo(0,h*.4);x.lineTo(w,0);x.lineTo(w,h);x.lineTo(0,h*.6);x.closePath();x.fill()});
const beam=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.1),new THREE.MeshBasicMaterial({map:beamT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.55}));beam.rotation.x=-Math.PI/2;beam.position.set(1.75,.05,0);car.add(beam);
const carGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:dotT,color:0xffe2b0,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.8}));carGlow.scale.set(.9,.6,1);carGlow.position.set(.7,.33,0);car.add(carGlow);
car.visible=false;

/* un gato que llega andando desde detrás del edificio, se duerme en el felpudo
   y al amanecer se despierta y se va andando por el otro lado */
const cat=new THREE.Group();G.add(cat);cat.visible=false;
const catM=M('#f2a65a',{roughness:.85}),catD=M('#c97a35',{roughness:.85});
const catBody=new THREE.Mesh(new THREE.SphereGeometry(.16,14,10),catM);catBody.castShadow=true;cat.add(catBody);
const catHead=new THREE.Group();cat.add(catHead);
catHead.add(new THREE.Mesh(new THREE.SphereGeometry(.085,12,10),catM));
[[-.025,-.04],[.025,.04]].forEach(([x,z])=>{const e=new THREE.Mesh(new THREE.ConeGeometry(.03,.07,4),catD);e.position.set(x,.085,z);catHead.add(e)});
const legG=new THREE.CylinderGeometry(.024,.02,.15,6);legG.translate(0,-.075,0);
const legs=[[.12,.065,0],[.12,-.065,Math.PI],[-.12,.065,Math.PI],[-.12,-.065,0]].map(([x,z,f])=>{const l=new THREE.Mesh(legG,catM);l.position.set(x,.15,z);l.userData.f=f;cat.add(l);return l});
const tailUp=new THREE.Mesh(new THREE.CylinderGeometry(.02,.026,.26,6),catD);tailUp.geometry.translate(0,.13,0);tailUp.position.set(-.2,.2,0);cat.add(tailUp);
const tailCurl=new THREE.Mesh(new THREE.TorusGeometry(.16,.026,6,14,Math.PI*1.1),catD);tailCurl.rotation.x=Math.PI/2;tailCurl.rotation.z=1.4;tailCurl.position.set(-.02,.04,0);cat.add(tailCurl);
const catSh=blob(blobT,.6,.45,0,.06,0,0);
/* recorridos: entra por detrás del edificio (no se ve desde la cámara) y sale por el otro lado */
const ruta=pts2=>{const L=[0];for(let i=1;i<pts2.length;i++)L.push(L[i-1]+Math.hypot(pts2[i][0]-pts2[i-1][0],pts2[i][1]-pts2[i-1][1]));return{p:pts2,L,T:L[L.length-1]}};
const enRuta=(r,u)=>{const d=clamp(u)*r.T;let i=1;while(i<r.L.length-1&&r.L[i]<d)i++;const a=r.p[i-1],b=r.p[i],k=(d-r.L[i-1])/((r.L[i]-r.L[i-1])||1);return[lerp(a[0],b[0],k),lerp(a[1],b[1],k),Math.atan2(-(b[1]-a[1]),b[0]-a[0]),d]};
const CASA=[1.12,.8],DESCANSO=.5;
const rutaIn=ruta([[.4,-2.75],[-2.6,-2.1],[-2.62,.62],[-2.05,.66],[-1.55,.98],[.45,1],[CASA[0],CASA[1]]]);
const rutaOut=ruta([[CASA[0],CASA[1]],[1.9,.69],[2.62,.66],[2.64,-1.2],[1.2,-2.75]]);
let catRot=DESCANSO;
const angulo=(a,b)=>{let d=b-a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d};

/* por la mañana, un café humeando en la jardinera */
const cafe=new THREE.Group();cafe.position.set(-2.27,.42,1.28);G.add(cafe);
const cupM=M('#ffffff',{roughness:.4});
const cup=new THREE.Mesh(new THREE.CylinderGeometry(.055,.044,.1,16),cupM);cup.position.y=.06;cafe.add(cup);
const saucer=new THREE.Mesh(new THREE.CylinderGeometry(.085,.085,.012,18),cupM);saucer.position.y=.006;cafe.add(saucer);
const handle=new THREE.Mesh(new THREE.TorusGeometry(.028,.008,6,12),cupM);handle.position.set(.065,.065,0);cafe.add(handle);
const coffee=new THREE.Mesh(new THREE.CircleGeometry(.05,16),M('#6b4430',{roughness:.3}));coffee.rotation.x=-Math.PI/2;coffee.position.y=.106;cafe.add(coffee);
const steam=[0,1,2].map(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dotT,color:0xffffff,transparent:true,depthWrite:false,opacity:0}));cafe.add(s);return s});

/* guion: p va de 0 a 1 a lo largo de la sección */
const SK1=colK([[0,'#f6f5fb'],[.165,'#f1eefa'],[.215,'#3a2f80'],[.27,'#0b0c1f'],[.8,'#0b0c1f'],[.87,'#5b4fb3'],[.93,'#efeafb'],[1,'#f6f5fb']]);
const SK2=colK([[0,'#e3dcf6'],[.165,'#efd9e6'],[.215,'#f2b66b'],[.27,'#1a1d4a'],[.8,'#1a1d4a'],[.87,'#f6b98f'],[.93,'#fbe6d4'],[1,'#f6e9e2']]);
const SUNC=colK([[0,'#ffffff'],[.165,'#fff1e0'],[.215,'#ff9f6e'],[.27,'#7d86ff'],[.8,'#7d86ff'],[.87,'#ffb489'],[.93,'#fff3e6'],[1,'#ffffff']]);
const SUNI=[[0,.86],[.165,.8],[.215,.55],[.27,.22],[.8,.22],[.87,.5],[.93,.84],[1,.86]];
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
const TY=.04;
let tyN=.16;
let W=1,H=1,stTop=0,copyR=0,wide=true,rMul=1,cBase=1,cw=228,rw=330,rh=320,mx=0,my=0,tmx=0,tmy=0;
function resize(){
W=stage.clientWidth;H=stage.clientHeight;stTop=parseFloat(getComputedStyle(stage).top)||0;const a=W/H;
wide=!tarjeta&&W>=760&&a>=1.05;
/* hueco libre a la derecha del texto: la tienda se centra ahí y se aleja si no cabe */
copyR=tarjeta?0:copies[0].el.offsetLeft+copies[0].el.offsetWidth+28;
rMul=wide?clamp(Math.max(1+(1300-W)/900*.35,.955*H/Math.max(1,W-copyR))*1.06,1.06,1.75):(.95+(1-Math.min(a,1))*1.1)*(tarjeta?1.1:1);
cBase=wide?(W<1100?.9:1):.8;
R.setPixelRatio(Math.min(devicePixelRatio||1,wide?2:1.6));R.setSize(W,H,false);
cam.aspect=a;
cw=cards[0].offsetWidth;S.forEach(c=>c.h=c.el.offsetHeight);if(report){rw=report.offsetWidth;rh=report.offsetHeight}else{rw=rh=0}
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
/* de noche, la cabecera de la web se pone de noche mientras está pegada a la escena */
noche=nF>.5;html.classList.toggle('cabecera-noche',noche&&dentro);

col(sun.color,pwc(p,SUNC));sun.intensity=pw(p,SUNI,true);sun.position.set(pw(p,SUNX,true),pw(p,SUNY,true),pw(p,SUNZ,true));
hemi.intensity=lerp(.78,.3,nF);hemi.color.setRGB(lerp(1,.6,nF),lerp(1,.57,nF),lerp(1,.9,nF));hemi.groundColor.setRGB(lerp(.84,.13,nF),lerp(.81,.14,nF),lerp(.95,.35,nF));

/* la tienda cierra y abre */
const closed=seg(p,.19,.245)*(1-seg(p,.86,.915));
shutter.scale.y=Math.max(.002,closed);shutter.visible=closed>.004;slatT.repeat.y=Math.max(.01,closed*10);
/* el toldo se recoge, la pizarra entra y se apagan las luces de dentro */
const L=lerp(1.1,.16,seg(p,.2,.245)*(1-seg(p,.86,.9)));canopy.scale.z=L/1.1;canopy.position.z=L/2;valG.position.z=L;
const fuera=1-seg(p,.17,.195)*(1-seg(p,.905,.93));board.scale.setScalar(Math.max(.001,fuera));board.visible=fuera>.01;boardSh.material.opacity=.5*fuera;
const luzDentro=1-closed;inL.intensity=luzDentro*lerp(.8,1.7,nF);inBulb.emissiveIntensity=luzDentro*lerp(.9,1.6,nF);screenM.emissiveIntensity=luzDentro*.8;
glassW.envMapIntensity=lerp(1.4,.45,nF);
sign.rotation.y=seg(p,.18,.215)*(1-seg(p,.9,.93))*Math.PI+Math.sin(t*1.7)*.05;
glass.emissiveIntensity=(1-closed)*lerp(.35,1.15,nF);
upG.emissiveIntensity=seg(p,.215,.25)*(1-seg(p,.355,.385))+seg(p,.82,.85)*(1-seg(p,.9,.94));
const lamp=seg(nF,.35,.75);bulb.emissiveIntensity=lamp*1.4;lampL.intensity=lamp*2.2;cone.material.opacity=lamp*.22;pool.material.opacity=lamp*.6;lampGlow.material.opacity=lamp*.85;
bandM.emissiveIntensity=nF*1.25;signGlow.material.opacity=nF*.42;upGlows.forEach(g=>g.material.opacity=upG.emissiveIntensity*.35);s1.material.emissiveIntensity=s2.material.emissiveIntensity=nF*.35;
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

/* ── detalles en cada fotograma ── */
/* sol que baja, luna, sol que vuelve a salir y estrellas que titilan */
const sunU=p<.5?pw(p,[[0,.42],[.165,.38],[.215,.3],[.26,.26]],true):pw(p,[[.84,.06],[.9,.1],[1,.14]],true);
const sunV=p<.5?pw(p,[[0,.66],[.165,.5],[.215,.04],[.26,-.45]],true):pw(p,[[.84,-.4],[.9,.3],[1,.72]],true);
enCielo(sunS,sunU,sunV);sunS.material.opacity=p<.5?(1-seg(p,.22,.26))*(wide?1:seg(p,.1,.16)):seg(p,.85,.9);
const calido=p<.5?seg(p,.17,.22):1-seg(p,.9,.97);sunS.material.color.setRGB(1,lerp(1,.78,calido),lerp(1,.62,calido));
const moonV=pw(p,[[.26,-.35],[.4,.66],[.78,.72],[.87,-.2]],true),moonU=pw(p,[[.26,.52],[.4,.4],[.78,.3],[.87,.2]],true);
enCielo(moonS,moonU,moonV);enCielo(moonGlow,moonU,moonV);moonGlow.position.z+=.1;
const mo=seg(p,.27,.33)*(1-seg(p,.82,.87));moonS.material.opacity=mo;moonGlow.material.opacity=mo*.35;
starSets.forEach((s,i)=>{s.material.opacity=seg(nF,.5,1)*(RM?.85:.62+.3*Math.sin(t*(1.1+i*.45)+i*2.1));s.rotation.y=t*.004});
/* estrella fugaz cuando Scila se enciende (y de vez en cuando de noche) */
if(!RM){if(ign>.05&&lastIgn<=.05)fugazT=t;if(nF>.95&&ign>.9&&t>proxFugaz){if(proxFugaz)fugazT=t;proxFugaz=t+11+((t*7)%5)}}
lastIgn=ign;
const fz=(t-fugazT)/1.1;
if(fz>=0&&fz<=1){const u=lerp(.15,-.55,fz),v=lerp(.82,.5,fz);enCielo(fugazS,u,v);fugazS.material.rotation=Math.atan2(-.32,-.7*cam.aspect);fugazS.material.opacity=Math.sin(fz*Math.PI)*.95}else fugazS.material.opacity=0;
/* Scila dentro: rendijas violetas que laten con cada respuesta */
const scilaDentro=ign*closed,latido=pulse*1.6+(RM?0:.12*Math.sin(t*9)*Math.sin(t*3.7));
shutter.material.emissiveIntensity=scilaDentro*(1.1+latido*1.2);
poolV.material.opacity=scilaDentro*(.35+pulse*.5);shutGlow.material.opacity=scilaDentro*(.22+pulse*.4);
screenM.emissiveIntensity=Math.max((1-closed)*.8,ign*(1-seg(p,.93,1))*(1.1+pulse*1.4));
/* coche de noche */
if(!RM&&nF>.55){const fase=(t%8)/4;if(fase<1){const x=lerp(-5.6,5.6,fase);car.position.x=x;car.visible=true;car.scale.setScalar(clamp((5.6-Math.abs(x))/.5,.001,1))}else car.visible=false}else car.visible=false;
/* el gato: llega andando al cerrar, se acurruca, duerme y se va al amanecer */
{
const ida=seg(p,.245,.36),rizo=seg(p,.36,.376)*(1-seg(p,.81,.826)),vuelta=seg(p,.828,.9);
const visible=p>.24&&p<.905;cat.visible=visible;catSh.material.opacity=visible?.5:0;
if(visible){
let x=CASA[0],z=CASA[1],rot=DESCANSO,dist=0,anda=false;
if(p<.38){const r=enRuta(rutaIn,ida);x=r[0];z=r[1];dist=r[3];anda=ida>0&&ida<1;if(ida<1)rot=r[2];else rot=lerp(r[2],DESCANSO,rizo)}
else if(p>.805){const r=enRuta(rutaOut,vuelta);x=r[0];z=r[1];dist=r[3];anda=vuelta>0&&vuelta<1;rot=vuelta>0?r[2]:lerp(rutaOut.p.length?Math.atan2(-(rutaOut.p[1][1]-rutaOut.p[0][1]),rutaOut.p[1][0]-rutaOut.p[0][0]):0,DESCANSO,rizo)}
catRot+=angulo(catRot,rot)*(RM?1:.22);
cat.position.set(x,.058,z);cat.rotation.y=catRot;catSh.position.set(x,.06,z);
/* postura: de pie (0) a acurrucado (1) */
const c=rizo,res=RM?0:.05*Math.sin(t*2.2)*c;
catBody.position.set(lerp(0,0,c),lerp(.21,.085,c),0);catBody.scale.set(lerp(1.5,1.35,c),lerp(.62,.55,c)*(1+res),lerp(.62,1,c));
catHead.position.set(lerp(.25,.19,c),lerp(.29,.08,c)+(anda?Math.abs(Math.sin(dist*14))*.012:0),lerp(0,.07,c));catHead.rotation.y=lerp(0,.4,c);
const paso=dist*14;legs.forEach(l=>{l.scale.y=Math.max(.001,1-c*1.2);l.visible=c<.8;l.rotation.z=anda?Math.sin(paso+l.userData.f)*.55:0});
tailUp.visible=c<.5;tailUp.scale.setScalar(Math.max(.001,1-c*2));tailUp.rotation.z=.75+(RM?0:Math.sin(t*2.6)*.12);
tailCurl.visible=c>=.5;tailCurl.scale.setScalar(Math.max(.001,c*2-1));
}
}
/* café de la mañana */
const cf=seg(p,.9,.93);cafe.visible=cf>.01;cafe.scale.setScalar(Math.max(.001,cf*1.9));
steam.forEach((s,i)=>{const k=((t*.45+i/3)%1);s.position.set(Math.sin(t*1.3+i*2)*.03*k,.14+k*.42,0);const sc=.07+k*.16;s.scale.set(sc,sc,1);s.material.opacity=RM?0:cf*Math.sin(k*Math.PI)*.45});

/* cámara */
mx+=(tmx-mx)*.05;my+=(tmy-my)*.05;
const az=pw(p,CP[0],true)+mx*.06,el=pw(p,CP[1],true)+my*.03,r=pw(p,CP[2],true)*rMul,ty=pw(p,CP[3],true);
cam.position.set(Math.sin(az)*Math.cos(el)*r,ty+Math.sin(el)*r,Math.cos(az)*Math.cos(el)*r);cam.lookAt(0,ty,0);cam.updateMatrixWorld();
if(wide)cam.setViewOffset(W,H,-copyR/2*lerp(1,W>=1100?.6:1,seg(p,.82,.9)),0,W,H);else cam.setViewOffset(W,H,0,-H*(tarjeta?TY:tyN),W,H);

/* textos de cada escena */
let best=0,bo=0;
copies.forEach((c,i)=>{const[a,b,d,e]=c.w;const o=(a<0?1:seg(p,a,b))*(1-seg(p,d,e));c.el.style.opacity=o;c.el.style.visibility=o<.02?'hidden':'visible';c.el.style.setProperty('--h3d-dy',((1-o)*24*(p<(a<0?0:b)?1:-1)).toFixed(1)+'px');if(o>bo){bo=o;best=i}});
let x0=12,x1=W-12,y0=76,y1=H-58;
if(tarjeta){y0=58;y1=H-12}else{const cr=copies[best].el.getBoundingClientRect(),sr=stage.getBoundingClientRect();
if(wide){x0=Math.max(x0,cr.right-sr.left+28);y1=H-16}else{if(bo>.05)y0=Math.max(y0,cr.bottom-sr.top+10);
/* en estrecho, la tienda baja o sube para quedar en el hueco libre bajo el texto */
const cb=bo>.05?cr.bottom-sr.top:H*.3,tg=clamp(((cb+H)/2-H/2)/H*.9,.12,.24);tyN+=(tg-tyN)*(RM?1:.08)}}

/* resumen de la mañana */
const ro=seg(p,.845,.9);
let rx,ry;
if(!report){rx=W/2;ry=H*.42}else if(wide){rx=W-28-rw-Math.max(0,(W-1500)*.3);ry=H/2-rh/2}else{rx=(W-rw)/2;ry=Math.max(12,Math.min(y0,y1-rh))}
if(report){report.style.opacity=ro;report.style.visibility=ro<.01?'hidden':'visible';report.style.transform='translate3d('+rx.toFixed(1)+'px,'+(ry+(1-ro)*16).toFixed(1)+'px,0)'}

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
if(pend!==lastPend){lastPend=pend;if(pendEl)pendEl.textContent=pend}
if(done!==lastDone){lastDone=done;if(doneEl)doneEl.textContent=done}
const ck=fmt(pw(p,KC));if(ck!==lastClock){lastClock=ck;if(clock)clock.textContent=ck}
const step=p<.18?0:p<.44?1:p<.8?2:3;
if(step!==lastStep){lastStep=step;rail.forEach((b,i)=>i===step?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));caps.forEach((c,i)=>c.classList.toggle('es-activo',i===step));if(estadoEl)estadoEl.textContent=ESTADOS[step]}
}

/* progreso 0–1. Con capítulos: cada uno lleva la escena a su momento (K)
   cuando su centro pasa por la línea de lectura (el centro de la tarjeta si
   está al lado; el centro del hueco bajo la tarjeta si está encima). */
const K=[0,.33,.62,.95];
let noche=false,dentro=false;
const prog=()=>{
if(!caps.length){const r=root.getBoundingClientRect();dentro=r.top<stTop+2&&r.bottom>stTop+2;return clamp((stTop-r.top)/Math.max(1,r.height-H))}
const sr=stage.getBoundingClientRect(),c0=caps[0].getBoundingClientRect();
const f=sr.left>=c0.right-1?(sr.top+sr.bottom)/2:(sr.bottom+innerHeight)/2;
const cs=caps.map(c=>{const r=c.getBoundingClientRect();return[(r.top+r.bottom)/2,r.bottom]}),n=cs.length-1;
if(f<=cs[0][0])return K[0];
if(f>=cs[n][0])return clamp(K[n]+(1-K[n])*(f-cs[n][0])/Math.max(1,cs[n][1]-cs[n][0]));
for(let i=0;i<n;i++)if(f<cs[i+1][0])return K[i]+(K[i+1]-K[i])*(f-cs[i][0])/Math.max(1,cs[i+1][0]-cs[i][0]);
return 1};
const onRail=e=>{const b=e.currentTarget;const top=root.getBoundingClientRect().top+scrollY-stTop+(+b.dataset.go)*(root.offsetHeight-H);scrollTo({top,behavior:RM?'auto':'smooth'})};
rail.forEach(b=>b.addEventListener('click',onRail));

let ps=0,last=performance.now(),raf=0,running=true,alive=true;
function loop(now){
if(!running||!alive){raf=0;return}
raf=requestAnimationFrame(loop);
const dt=Math.min(.05,(now-last)/1000);last=now;if(!RM)t+=dt;
const p=prog();ps=RM?p:ps+(p-ps)*(1-Math.exp(-dt*7));
update(ps);R.render(scene,cam);
}
const io=new IntersectionObserver(es=>{running=es[0].isIntersecting;if(running&&!raf&&alive){last=performance.now();raf=requestAnimationFrame(loop)}if(!running)html.classList.remove('cabecera-noche')});
io.observe(root);
resize();ps=prog();update(ps);R.render(scene,cam);raf=requestAnimationFrame(loop);

return()=>{alive=false;if(raf)cancelAnimationFrame(raf);raf=0;io.disconnect();removeEventListener('resize',resize);if(fine)removeEventListener('pointermove',onMove);rail.forEach(b=>b.removeEventListener('click',onRail));R.dispose();html.classList.remove('cabecera-noche')};
}

/* Carga three.js solo cuando la sección se acerca a la pantalla (no pesa en
   la primera carga) y monta la escena. Devuelve la limpieza. Sin three.js o
   sin WebGL, la sección se queda en texto (.h3d-flat). */
export function montarEscenaTienda(root){
  let quitar=()=>{}, vivo=true, cargada=false;
  const cargar=()=>{ if(cargada) return; cargada=true;
    Promise.all([
      import('three'),
      import('three/examples/jsm/geometries/RoundedBoxGeometry.js').catch(()=>({})),
      import('three/examples/jsm/environments/RoomEnvironment.js').catch(()=>({})),
    ])
      .then(([THREE,a,b])=>{ if(vivo) quitar=escenaTienda(root,THREE,{RoundedBoxGeometry:a.RoundedBoxGeometry,RoomEnvironment:b.RoomEnvironment}); })
      .catch(()=>{ if(vivo) quitar=escenaTienda(root,null); });
  };
  const io=new IntersectionObserver(es=>{ if(es[0].isIntersecting){ io.disconnect(); cargar(); } },{rootMargin:'800px 0px'});
  io.observe(root);
  return ()=>{ vivo=false; io.disconnect(); quitar(); };
}
