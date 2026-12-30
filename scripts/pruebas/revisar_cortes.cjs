// Compara la app de esta carpeta con otra versión de git: abre unas 60 pantallas y ventanas en cuatro anchos de celular y
// avisa si un texto queda cortado, se sale, ocupa más líneas, o si un campo baja de 16 px. Tarda cerca de un minuto.
// Uso: node scripts/pruebas/revisar_cortes.cjs [versión=origin/main] [anchos=320,360,390,430] [tema] [carpeta para fotos]
//   node scripts/pruebas/revisar_cortes.cjs                              # contra main, en los cuatro anchos
//   node scripts/pruebas/revisar_cortes.cjs HEAD 390 light /tmp/fotos    # contra el último commit, tema claro, con fotos
//   node scripts/pruebas/revisar_cortes.cjs origin/main 390 light+vidrio # tema claro con el acabado Vidrio
const fs = require('fs'), os = require('os'), path = require('path'), { execSync } = require('child_process');
const { chromium } = require('playwright');
const { crear, USUARIO } = require('./servidor.cjs');
const RAIZ = path.join(__dirname, '../..'), [, , REF = 'origin/main', ANCHOS = '320,360,390,430', TEMA = '', FOTOS = ''] = process.argv;
const espera = ms => new Promise(r => setTimeout(r, ms));
// Cierra todas las ventanas antes de abrir la siguiente
const limpia = `for(const k of ['cambia','exTodos','exZona','exAcc','exInfo','bodySheet','pctInfo','notaF','guiaPeso','hsVer','perfilF','disVer','libGuardar','crearVer','semAgrega','base','restF','horaVer','salidaProp','limite','finConf','cambio','comVer','iaVer','borrarF','prioSheet','altSheet','pick','sheet','filVer','edSheet','pgDetalle','pag','empVer','rachaInfo','carF','carDe'])S[k]=null;S.hsEditar=false;`;
const SIGUE = ['cardioAnda', 'cardioListo', 'drop', 'pgF', 'pgC', 'pgK', 'pgR', 'pgFin', 'pgM', 'pgM2', 'actMes', 'actSemana', 'listo1', 'crearCta', 'sesion1025', 'normal']; // parten de la anterior
const PANTALLAS = {
 inicio:()=>{act('tab','inicio')},
 insFuerza:()=>{act('tab','inicio');act('pag','fza')}, insCump:()=>{act('tab','inicio');act('pag','cump')}, insMus:()=>{act('tab','inicio');act('pag','mus')}, metas:()=>act('metasAbrir'),
 empezar:()=>{act('tab','inicio');act('empAbrir')},
 entrenamiento:()=>act('tab','hoy'),
 semHoy:()=>act('semVer','0'), agregaDia:()=>{act('tab','hoy');S.semana[2]=[];S.semDia=S.semAgrega=2;render()},
 exTodos:()=>act('exTodos'), exZona:()=>act('exZona',EXZ[0].n), exLista:()=>{act('exZona',EXZ[1].n);act('exMus',EXZ[1].mus[0])}, exFicha:()=>act('exInfo','press_banca_barra'), ficha:()=>act('exVer','press_banca_barra'), acciones:()=>{S.exAcc='press_banca_barra';render()},
 filtros:()=>{act('exZona',EXZ[0].n);act('exMus','');if(BOTONES.filAbrir)act('filAbrir')},
 crear:()=>act('rutNew'), objetivo:()=>act('crearObjetivo'), planVer:()=>{act('crearObjetivo');act('basePrev')}, listos:()=>{act('crearObjetivo');act('baseListos')}, listo1:()=>act('baseVer','fijo1'),
 editar:()=>act('rutEdit','0'), editarSlot:()=>{act('rutEdit','0');act('edOpen','0')},
 informe:()=>{act('tab','hoy');const h=HIST.filter(x=>x.id);act('hsAbrir',String((h[h.length-1]||HIST[HIST.length-1]).id))},
 sesion:()=>{act('tab','hoy');act('rutGo','0')},
 sesion1025:()=>{DAY[0]&&(S.draft.w=102.5);S.draft.r=12;S.draft.rir=2;act('log');S.draft.rir=2;act('log')},
 drop:()=>{act('dropAdd','0')},
 descanso:()=>act('restAbrir'), prioridad:()=>act('prioSheet','0'), nota:()=>act('nota',DAY[0].alts[0]), pct:()=>{S.pctInfo=0;render()}, cambia:()=>act('cambia','0'), opciones:()=>act('altSheet','0'), elegir:()=>act('addToday'),
 hora:()=>act('horaAbrir'), terminar:()=>act('finPedir'), muneco:()=>act('bodyOpen'),
 pesoIni:()=>act('pesoGuia','0'),
 guiada:()=>act('sesionVistaGuiada'), normal:()=>act('sesionVistaNormal'),
 resumen:()=>{act('finish')},
 progreso:()=>{act('tab','progreso')}, pgF:()=>act('pgFold','fza'), pgR:()=>{act('pgFold','fza');act('pgFold','rec')}, pgC:()=>{act('pgFold','rec');act('pgFold','cump')}, pgK:()=>{act('pgFold','cump');act('pgFold','const')}, pgM:()=>act('pgDetalle','cumpMusculo'), pgM2:()=>act('pgDetalle','fzaMusculo'), pgFin:()=>act('pgDetalle',''),
 rachas:()=>{act('tab','progreso');S.pgFold={racha:false};render()}, rachaInfo:()=>act('rachaInfo'), actAnio:()=>{S.pgFold={act:false};S.actVista=null;render()}, actMes:()=>{act('actVista','mes');act('actDia',String(diaNum(HOY)))}, actSemana:()=>act('actVista','semana'),
 cuenta:()=>act('tab','cuenta'), diseno:()=>act('disAbrir','menu'), disMuneco:()=>act('disAbrir','muneco'), perfil:()=>act('perfilAbrir'), aviso:()=>act('avisoAbrir'), guia:()=>act('guiaAbrir'), admin:()=>act('cuentaAdmin'), comentarios:()=>{S.comVer=true;render()}, borrar:()=>{S.borrarF={};render()}, ia:()=>act('iaAbrir'), historial:()=>{act('tab','hoy');act('hsTodas')}, hsEditar:()=>{act('hsAbrir',String(HIST[HIST.length-1].id));act('hsEditar')}, libre:()=>{S.hsVer=null;S.pag=null;act('empLibre')}, guardarRut:()=>{act('tab','hoy');S.libGuardar={id:RUT[0].id,nombre:'Pecho · Hombro · Tríceps'};render()}, login:()=>act('lgIr'), crearCta:()=>act('lgModo','crear'),
 // carpetas (2026-12-30): lo mismo
 carpetas:()=>{act('tab','hoy');if(BOTONES.carVer){carGuardar({a:{n:'Mis rutinas de vacaciones',o:0},b:{n:'Fuerza',o:1}},{[RUT[0].id]:'a'});S.carAb={a:true};act('semVer','7')}},
 carEditar:()=>{if(BOTONES.carVer)act('carEditar','a')}, carElegir:()=>{if(BOTONES.carVer){act('carCerrar');act('carElegir',RUT[0].id)}},
 // cardio: la versión con que se compara puede no tenerlo
 cardio:()=>{act('sesBorrar');act('sesBorrarSi');act('tab','hoy');if(EX.caminata_inclinada)act('empLibre','caminata_inclinada')},
 cardioAnda:()=>{if(BOTONES.cardioGo){act('cardioGo');S.crono.at-=4e6;S.cardioModo='cuenta';render()}},
 cardioListo:()=>{if(BOTONES.cardioGo)act('log')},
 cardioEditar:()=>{act('rutEdit','0');if(BOTONES.cardioGo){DAY.push(cardioSlot(20,'gym'));act('edOpen',String(DAY.length-1))}},
};
const medir = () => {
 const cv=window.__cv||(window.__cv=document.createElement('canvas').getContext('2d'));
 const hojas=document.querySelectorAll('.sheet-bg'),caja=hojas[hojas.length-1]||document.getElementById('root');
 const out=[],w=document.createTreeWalker(caja,NodeFilter.SHOW_TEXT);
 for(let n;(n=w.nextNode());){const t=n.textContent.trim(),p=n.parentElement;if(!t||!p||/^(STYLE|SCRIPT|OPTION|SELECT)$/.test(p.tagName)||p.closest('.solo-lector'))continue;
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
  out.push(o)}
 const campos=[...caja.querySelectorAll('input,select,textarea')].filter(e=>e.offsetParent&&!/checkbox|range|radio|color/.test(e.type)).map(e=>({n:e.dataset.f||e.id||e.dataset.in||e.type,f:parseFloat(getComputedStyle(e).fontSize),v:e.value,no:e.scrollWidth>e.clientWidth+1}));
 // Lo que se toca, con el borde invisible que agranda la zona (::after)
 const toques=[...caja.querySelectorAll('button,a,summary,[role=button],label')].filter(e=>e.offsetParent||getComputedStyle(e).position==='fixed').map(e=>{const b=e.getBoundingClientRect(),s=getComputedStyle(e,'::after'),x=s.content!=='none'&&s.position==='absolute'&&s.pointerEvents!=='none'?['top','bottom'].reduce((n,l)=>n+Math.max(0,-parseFloat(s[l])||0),0):0;return {c:String(e.className||e.tagName).slice(0,40),a:e.dataset.a||'',h:Math.round(b.height+x)}}).filter(o=>o.h>0);
 return {out,campos,toques,alto:document.documentElement.scrollHeight,ladoPag:document.documentElement.scrollWidth-innerWidth,hoja:hojas.length?Math.round(hojas[hojas.length-1].querySelector('.sheet')?.scrollHeight||0):0};
};
async function recorrer(br, app, ancho, fotos) {
  const s = await crear(app), R = {}, errores = [];
  const cx = await br.newContext({ viewport: { width: ancho, height: ancho < 350 ? 640 : 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: fotos ? 2 : 1, serviceWorkers: 'block', reducedMotion: 'reduce' });
  await cx.route(/raw\.github|fonts\.(googleapis|gstatic)/, r => r.abort());
  await cx.addInitScript(([id, t]) => { const [tema, acabado] = t.split('+'); if (tema) localStorage['gym-tema'] = tema; if (acabado) localStorage['gym-acabado'] = acabado; localStorage['gym-pase'] = JSON.stringify({ access_token: 'x', refresh_token: 'y', expires_at: 4e9, usuario: { id, email: 'prueba@ejemplo.cl', nombre: 'Prueba' } }); }, [USUARIO, TEMA]);
  const pg = await cx.newPage(); pg.on('pageerror', e => errores.push(String(e).slice(0, 160)));
  await pg.goto(s.url); await pg.waitForSelector('nav.tabs'); await pg.waitForFunction(() => HIST.length > 10); await pg.evaluate(() => document.fonts.ready); await espera(700);
  if (fotos) fs.mkdirSync(fotos, { recursive: true });
  for (const [k, f] of Object.entries(PANTALLAS)) {
    try { if (!SIGUE.includes(k)) await pg.evaluate(limpia); await pg.evaluate(f); } catch (e) { errores.push(`${k}: ${String(e.message).split('\n')[0].slice(0, 140)}`); }
    await espera(200); await pg.evaluate(() => scrollTo(0, 0)); await espera(40); R[k] = await pg.evaluate(medir);
    if (!R[k].out.length) errores.push(`${k}: quedó sin texto`);
    if (fotos) await pg.screenshot({ path: path.join(fotos, `${k}.png`) });
  }
  await cx.close(); s.cerrar(); return { R, errores };
}
function comparar(A, B) {
  const vistos = new Set(), L = [], nuevo = (k, m) => { if (!vistos.has(m)) { vistos.add(m); L.push(`  ${k.padEnd(14)} ${m}`); } };
  for (const k in B) {
    // Si un texto se repite (dos rutinas iguales), vale el caso que peor estaba
    const antes = new Map(); A[k].out.forEach(o => { const c = `${o.t}|${o.c}`, v = antes.get(c); if (!v) antes.set(c, { ...o }); else for (const q of ['l', 'arriba', 'abajo', 'lado', 'sale', 'fuera']) if (o[q] > (v[q] || 0)) v[q] = o[q]; });
    for (const o of B[k].out) {
      const v = antes.get(`${o.t}|${o.c}`);
      // la flecha «›» va girada y siempre parece salirse; «· Compuesto» se esconde a propósito si el nombre es largo
      if (/slot-type/.test(o.c)) continue;
      for (const q of ['arriba', 'abajo', 'lado', 'sale', 'fuera']) if (o.t !== '›' && o[q] && !(v && v[q] >= o[q] - 0.5)) nuevo(k, `CORTE ${q} ${o[q]} px «${o.t}» .${o.c}${o.en ? ` en .${o.en}` : ''}`);
      if (v && o.l > v.l) nuevo(k, `${v.l} → ${o.l} líneas «${o.t}» .${o.c} ${v.f} → ${o.f} px`);
    }
    for (const c of B[k].campos) { if (c.f < 16) nuevo(k, `CAMPO bajo 16 px: ${c.n} ${c.f}`); if (c.no && !A[k].campos.some(z => z.n === c.n && z.no)) nuevo(k, `CAMPO cortado: ${c.n} «${c.v}»`); }
    const alto = new Map(); A[k].toques.forEach(o => { const c = `${o.c}|${o.a}`; alto.set(c, Math.min(alto.get(c) ?? 999, o.h)); });
    for (const o of B[k].toques) { const v = alto.get(`${o.c}|${o.a}`); if (o.h < 44 && (v === undefined ? o.h < 36 : o.h < v - 1)) nuevo(k, `TOQUE ${v ?? 'nuevo'} → ${o.h} px .${o.c} [${o.a}]`); }
    if (B[k].ladoPag > 0) nuevo(k, `CORTE: la página se sale ${B[k].ladoPag} px de lado`);
  }
  return L;
}
(async () => {
  const vieja = fs.mkdtempSync(path.join(os.tmpdir(), 'woodgym-'));
  execSync(`git archive ${REF} app | tar -x -C ${vieja}`, { cwd: RAIZ });
  const br = await chromium.launch({ args: FOTOS ? [] : ['--font-render-hinting=full'] }); let mal = 0;
  try {
    const anchos = ANCHOS.split(',').map(Number), cola = [], hecho = {};
    for (const a of anchos) for (const [n, app] of [['antes', path.join(vieja, 'app')], ['ahora', path.join(RAIZ, 'app')]]) cola.push(async () => { hecho[`${a}-${n}`] = await recorrer(br, app, a, FOTOS && path.join(FOTOS, `${n}-${a}`)); });
    const uno = async () => { while (cola.length) await cola.shift()(); }; await Promise.all([uno(), uno(), uno(), uno()]);
    const tam = {};
    for (const a of anchos) {
      const A = hecho[`${a}-antes`], B = hecho[`${a}-ahora`], L = comparar(A.R, B.R); mal += L.filter(x => /CORTE|CAMPO/.test(x)).length + B.errores.length;
      console.log(`== ${a} px`); L.concat(B.errores.map(e => `  ERROR ${e}`)).forEach(x => console.log(x));
      const alto = k => `${k} ${A.R[k].hoja || A.R[k].alto}→${B.R[k].hoja || B.R[k].alto}`;
      console.log(`  alto: ${['inicio', 'entrenamiento', 'editar', 'exFicha', 'sesion', 'progreso', 'cuenta'].map(alto).join(' · ')}`);
      for (const k in B.R) for (const o of B.R[k].out) (tam[o.f] ??= new Set()).add(o.c);
    }
    console.log(`Tamaños de letra: ${Object.keys(tam).map(Number).sort((x, y) => x - y).map(t => `${t} (${tam[t].size})`).join(' · ')}`);
  } finally { await br.close(); fs.rmSync(vieja, { recursive: true, force: true }); }
  console.log(mal ? `${mal} CORTE(S)` : 'SIN CORTES NUEVOS'); process.exit(mal ? 1 : 0);
})();
