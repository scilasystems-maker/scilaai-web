// Ayudas comunes de las escenas (todas son función del tiempo t, en segundos)
const $=id=>document.getElementById(id);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const seg=(t,a,b)=>cl((t-a)/(b-a));
const eo=x=>1-Math.pow(1-x,3);
const back=x=>{const c1=1.7,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
// de-DE pone el punto también en los miles de 4 cifras (4.300), como se escribe en la web
const eur=(n,d=2)=>n.toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d})+' €';
const ent=n=>Math.round(n).toLocaleString('de-DE');
function show(el,p,dy=24){el.style.opacity=p;el.style.transform=`translateY(${(1-p)*dy}px)`}
function pop(el,p,out){el.style.opacity=eo(p)*out;el.style.transform=`translateY(${(1-eo(p))*16}px) scale(${.88+.12*back(p)})`}
function type(el,txt,p){el.textContent=txt.slice(0,Math.round(txt.length*eo(p)))}
const OUT=t=>1-seg(t,8.55,9.0);   // al final todo se vacía para empezar otra vez sin corte
(()=>{const c=$('stars').getContext('2d');let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<120;i++){c.fillStyle=`rgba(255,255,255,${.15+r()*.45})`;c.beginPath();c.arc(r()*1600,r()*1000,r()*1.6+.3,0,7);c.fill()}})();
const CHK='<svg viewBox="0 0 18 18" width="18" height="18"><path d="M3.5 9.5l3.5 3.5 7.5-8" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function check(el,p,out){el.style.background=p>0?`rgba(11,122,85,${p*out})`:'transparent';el.style.borderColor=p>0?`rgba(11,122,85,${Math.max(p,.25)*out})`:'#d9d5e8';el.style.transform=`scale(${p>0?.7+.3*back(cl(p*1.5)):1})`}
