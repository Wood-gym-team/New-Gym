// Se corre dentro de la página: mide cada texto de la ventana de encima (o de la pantalla) y dice cuáles se cortan, se salen o quedan uno
// encima de otro. Lo usan revisar_cortes.cjs (todas las pantallas) y probar_app.cjs (las del plan, en cada PR).
const medir = () => {
 const cv=window.__cv||(window.__cv=document.createElement('canvas').getContext('2d'));
 const hojas=document.querySelectorAll('.sheet-bg'),caja=hojas[hojas.length-1]||document.getElementById('root');
 const out=[],w=document.createTreeWalker(caja,NodeFilter.SHOW_TEXT);
 for(let n;(n=w.nextNode());){const t=n.textContent.trim(),p=n.parentElement;if(!t||!p||p.checkVisibility&&!p.checkVisibility()||/^(STYLE|SCRIPT|OPTION|SELECT)$/.test(p.tagName)||p.closest('.solo-lector'))continue;
  const r=document.createRange();r.selectNodeContents(n);const rs=[...r.getClientRects()].filter(x=>x.width>0.5);if(!rs.length)continue;
  const cs=getComputedStyle(p);if(cs.visibility==='hidden'||p.closest('svg')&&0)continue;
  const tops=rs.map(x=>x.top).sort((a,b)=>a-b),lineas=1+tops.filter((x,i)=>i&&x-tops[i-1]>5).length;const o={t:t.slice(0,60),l:lineas,f:parseFloat(cs.fontSize),c:p.className&&String(p.className.baseVal??p.className)||p.tagName};
  if(!p.closest('svg')){cv.font=`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;const T=cs.textTransform==='uppercase'?t.toUpperCase():t,m=cv.measureText(T);
   const top=rs[0].top+(m.fontBoundingBoxAscent-m.actualBoundingBoxAscent),bot=rs[rs.length-1].bottom-(m.fontBoundingBoxDescent-m.actualBoundingBoxDescent);
   const izq=Math.min(...rs.map(x=>x.left)),der=Math.max(...rs.map(x=>x.right));
   for(let a=p;a&&a!==document.body;a=a.parentElement){const s=getComputedStyle(a);if(s.overflowX==='visible'&&s.overflowY==='visible')continue;const b=a.getBoundingClientRect(),bt=b.top+a.clientTop,bb=bt+a.clientHeight,bi=b.left+a.clientLeft,bd=bi+a.clientWidth;
    const desl=/(auto|scroll)/.test(s.overflowY)||/(auto|scroll)/.test(s.overflowX);if(desl)break;
    if(top<bt-0.6)o.arriba=+(bt-top).toFixed(1);if(bot>bb+0.6)o.abajo=+(bot-bb).toFixed(1);if(izq<bi-0.6||der>bd+0.6)o.lado=+Math.max(bi-izq,der-bd).toFixed(1);
    if(o.arriba||o.abajo||o.lado){o.en=String(a.className||a.tagName);break}if(s.position==='fixed')break}
   const bo=p.closest('button,.pct,.exz-chip,.tag');if(bo&&!o.lado){const b=bo.getBoundingClientRect();if(der>b.right+0.6||izq<b.left-0.6)o.sale=+Math.max(der-b.right,b.left-izq).toFixed(1)}
   if(der>innerWidth+0.6&&!p.closest('.exc,.exz-chips,.pk-top,[class*=chips],[class*=carr]'))o.fuera=+(der-innerWidth).toFixed(1)}
  // con «…» a propósito (dos líneas y puntos suspensivos) no está roto: se ve entero al abrirlo
  let pts=false;for(let a=p,k=0;a&&k<3;a=a.parentElement,k++){const c=getComputedStyle(a);if(c.webkitLineClamp!=='none'||c.textOverflow==='ellipsis'&&c.whiteSpace==='nowrap'){pts=true;if(c.webkitLineClamp!=='none')delete o.abajo;else {delete o.lado;delete o.sale;delete o.fuera}break}}
  if(!pts&&!p.closest('svg')&&t!=='›'){o.p=p;o.r=rs.map(x=>({left:x.left,right:x.right,top:x.top+3,bottom:x.bottom-3}))}
  out.push(o)}
 // dos textos uno encima del otro (Francois 2026-12-30: los nombres de la semana). Lo que flota sobre la página no cuenta
 const flota=e=>{for(let a=e;a&&a!==document.body;a=a.parentElement)if(/fixed|sticky|absolute/.test(getComputedStyle(a).position))return !a.matches('.sheet-bg,.sheet');return false};
 const cajas=out.filter(o=>o.r&&!flota(o.p)),encima=[];for(let i=0;i<cajas.length;i++)for(let j=i+1;j<cajas.length;j++){const a=cajas[i],b=cajas[j];if(a.p===b.p)continue;for(const x of a.r)for(const y of b.r){const w=Math.min(x.right,y.right)-Math.max(x.left,y.left),h=Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top);if(w>3&&h>5){encima.push(`«${a.t}» y «${b.t}» .${a.c}`);x.right=x.left}}}
 out.forEach(o=>{delete o.r;delete o.p});
 const campos=[...caja.querySelectorAll('input,select,textarea')].filter(e=>e.offsetParent&&!/checkbox|range|radio|color/.test(e.type)).map(e=>({n:e.dataset.f||e.id||e.dataset.in||e.type,f:parseFloat(getComputedStyle(e).fontSize),v:e.value,no:e.scrollWidth>e.clientWidth+1}));
 // Lo que se toca, con el borde invisible que agranda la zona (::after)
 const toques=[...caja.querySelectorAll('button,a,summary,[role=button],label')].filter(e=>e.offsetParent||getComputedStyle(e).position==='fixed').map(e=>{const b=e.getBoundingClientRect(),s=getComputedStyle(e,'::after'),x=s.content!=='none'&&s.position==='absolute'&&s.pointerEvents!=='none'?['top','bottom'].reduce((n,l)=>n+Math.max(0,-parseFloat(s[l])||0),0):0;return {c:String(e.className||e.tagName).slice(0,40),a:e.dataset.a||'',h:Math.round(b.height+x)}}).filter(o=>o.h>0);
 return {out,encima,campos,toques,alto:(document.getElementById('pagina')||document.documentElement).scrollHeight,ladoPag:(document.getElementById('pagina')||document.documentElement).scrollWidth-innerWidth,docCorre:document.getElementById('pagina')?(()=>{window.scrollTo(0,600);const y=window.scrollY;window.scrollTo(0,0);return y>0||document.documentElement.scrollHeight>innerHeight+1})():false,hoja:hojas.length?Math.round(hojas[hojas.length-1].querySelector('.sheet')?.scrollHeight||0):0};
};
// Lo que está mal por sí solo, sin compararlo con otra versión
const malos = R => [...R.out.filter(o => o.t !== '›' && !/slot-type/.test(o.c)).flatMap(o => ['arriba', 'abajo', 'lado', 'sale', 'fuera'].filter(q => o[q]).map(q => `${q} ${o[q]} px «${o.t}» .${o.c}`)), ...R.encima.map(x => `encima ${x}`), ...(R.ladoPag > 0 ? [`la página se sale ${R.ladoPag} px`] : [])];
module.exports = { medir, malos };
