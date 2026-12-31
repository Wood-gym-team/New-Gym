// Compara la app de esta carpeta con otra versión de git: abre unas 80 pantallas y ventanas en cuatro anchos de celular y
// avisa si un texto queda cortado, se sale, ocupa más líneas, o si un campo baja de 16 px. Tarda cerca de un minuto.
// Uso: node scripts/pruebas/revisar_cortes.cjs [versión=origin/main] [anchos=320,360,390,430] [tema] [carpeta para fotos]
//   node scripts/pruebas/revisar_cortes.cjs                              # contra main, en los cuatro anchos
//   node scripts/pruebas/revisar_cortes.cjs HEAD 390 light /tmp/fotos    # contra el último commit, tema claro, con fotos
//   TODO=1 node scripts/pruebas/revisar_cortes.cjs                       # además, lo que ya estaba cortado en main
//   node scripts/pruebas/revisar_cortes.cjs origin/main 390 light+vidrio # tema claro con el acabado Vidrio
const fs = require('fs'), os = require('os'), path = require('path'), { execSync } = require('child_process');
const { chromium } = require('playwright');
const { crear, USUARIO } = require('./servidor.cjs'), { medir, malos } = require('./medir_textos.cjs');
const RAIZ = path.join(__dirname, '../..'), [, , REF = 'origin/main', ANCHOS = '320,360,390,430', TEMA = '', FOTOS = ''] = process.argv;
const espera = ms => new Promise(r => setTimeout(r, ms));
// Cierra todas las ventanas antes de abrir la siguiente
const limpia = `for(const k of ['cambia','exTodos','exZona','exAcc','exInfo','bodySheet','pctInfo','notaF','guiaPeso','hsVer','perfilF','disVer','libGuardar','crearVer','semAgrega','base','restF','horaVer','salidaProp','limite','finConf','cambio','comVer','iaVer','borrarF','prioSheet','altSheet','pick','sheet','filVer','edSheet','pgDetalle','pag','empVer','rachaInfo','carF','carDe','nomF','lugVer','adF','tempF','semMueve','semHoja','fotoF','fisF','fisV','fisElige','todasVer','planVe','planVer','planMes','planCal','verMias'])S[k]=null;S.hsEditar=false;`;
const SIGUE = ['fisVer', 'fisDatos', 'fisElige', 'cardioAnda', 'cardioListo', 'drop', 'pgF', 'pgC', 'pgK', 'pgR', 'pgFin', 'pgM', 'pgM2', 'planOtro', 'planOtroLug', 'planLugar', 'planSemana', 'planMover', 'semHoja', 'planAjustar', 'adaptada', 'actMes', 'actSemana', 'listo1', 'crearCta', 'sesion1025', 'normal', 'nomHoja', 'nomRut', 'nomPlan', 'nomIni', 'nomPlanHoja']; // parten de la anterior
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
 // personaliza tu app, peso y macros (2026-12-31): la versión con que se compara puede no tenerlos
 persAviso:()=>{if(BOTONES.persAbrir){S.yo={};S.guia={};const a=ACTIV.desde;ACTIV.desde=null;act('tab','inicio');ACTIV.desde=a}}, persChico:()=>{if(BOTONES.persAbrir){S.yo={aviso:'chico'};act('tab','inicio')}},
 ...Object.fromEntries(['obj','exp','n','min','lugs','sexo','peso','altura'].map(k=>['pers_'+k,new Function(`if(BOTONES.persAbrir){act('tab','cuenta');act('persLista');act('persIr','${k}')}`)])),
 persLista:()=>{if(BOTONES.persAbrir){S.yo={obj:'musculo',n:4,min:90,lugs:['gym','casa','parque']};act('tab','cuenta');act('persLista')}}, persListo:()=>{if(BOTONES.persAbrir){S.persF={listo:true};render()}},
 persPlan:()=>{act('tab','hoy');act('tempAbrir');if(BOTONES.persAbrir){S.tempF.modo='app';S.tempF.corto=true;render()}},
 pesoIni:()=>{if(BOTONES.persAbrir){S.yo={obj:'peso',aviso:'no'};S.perfil={pesoKg:102.4,alturaCm:185};const h=diaNum(new Date());S.pesos=Object.fromEntries([[400,110.5],[90,106],[30,104.2],[0,102.4]].map(([d,k])=>[claveDia(h-d),k]));act('tab','inicio')}}, pesoPag:()=>{if(BOTONES.persAbrir){act('tab','progreso');act('pag','peso')}},
 // mis metas y Tu Inicio (2026-12-31)
 metasPag:()=>{if(BOTONES.miasAbrir){const ini=claveDia(diaNum(new Date())-40);S.metasMias={a:{t:'kg',ej:'press_inclinado_smith',de:20,a:102.5,ini},b:{t:'peso',de:102.4,a:92.5,ini},c:{t:'dias',de:0,a:1000,ini},d:{t:'dias',de:0,a:2,ini}};act('tab','progreso');act('miasAbrir')}},
 metasForm:()=>{if(BOTONES.miasAbrir){S.pesos={};S.perfil={alturaCm:185};act('tab','inicio');act('miasAbrir');S.miaF={t:'peso',txt:'50',peso:'102,4',error:'Para tu altura, el peso saludable de un adulto parte en 64 kg. Pon 64 o más.',fte:true};render()}},
 metasIni:()=>{if(BOTONES.miasAbrir){const ini=claveDia(diaNum(new Date())-40);S.metasMias={a:{t:'kg',ej:'press_inclinado_smith',de:20,a:102.5,ini},c:{t:'dias',de:0,a:1000,ini}};act('tab','inicio')}},
 ordenPag:()=>{if(BOTONES.iniAbrir){S.metasMias={};S.inicio={ver:{mus:false}};act('tab','inicio');act('iniAbrir')}},
 macPag:()=>{if(BOTONES.persAbrir){const h=diaNum(new Date());S.habitos={macros:Object.fromEntries(Array.from({length:120},(_,i)=>[claveDia(h-i),{ok:1,p:1500,c:1250,g:1100}]))};act('tab','inicio');act('pag','macros')}},
 fisVacia:()=>{act('tab','progreso');act('pag','fotos')},
 fisFotos:()=>{act('tab','progreso');act('pag','fotos');if(typeof fisPagina==='function'){S.fis={quien:fisQuien(),fijo:false,lista:['2026-12-30','2026-09-28','2025-11-02'].map((dia,i)=>({id:'f'+i,dia,pose:'frente',mom:'ayunas',creado:i,mini:IMG.plancha}))};render()}}, fisVer:()=>{if(typeof fisPagina==='function')act('fisVer','f1')}, fisDatos:()=>{if(typeof fisPagina==='function')act('fisCorregir')}, fisElige:()=>{if(typeof fisPagina==='function'){S.fisF=S.fisV=null;act('fisElige','a')}},
 cuenta:()=>act('tab','cuenta'), foto:()=>{act('tab','cuenta');S.foto=IMG.plancha;S.fotoF={ver:true};render()}, fotoRecorte:()=>{act('tab','cuenta');const c=document.createElement('canvas');c.width=300;c.height=400;S.fotoF={lienzo:c,src:c.toDataURL(),w:300,h:400,z:1,x:150,y:200};render()}, diseno:()=>act('disAbrir','menu'), disMuneco:()=>act('disAbrir','muneco'), perfil:()=>act('perfilAbrir'), aviso:()=>act('avisoAbrir'), notif:()=>{act('tab','cuenta');if(BOTONES.notifAbrir)act('notifAbrir')}, guia:()=>act('guiaAbrir'), admin:()=>act('cuentaAdmin'), comentarios:()=>{S.comVer=true;render()}, borrar:()=>{S.borrarF={};render()}, ia:()=>act('iaAbrir'), historial:()=>{act('tab','hoy');if(BOTONES.hsMas)act('hsMas')}, hsEditar:()=>{act('hsAbrir',String(HIST[HIST.length-1].id));act('hsEditar')}, libre:()=>{S.hsVer=null;S.pag=null;act('empLibre')}, guardarRut:()=>{act('tab','hoy');S.libGuardar={id:RUT[0].id,nombre:'Pecho · Hombro · Tríceps'};render()}, login:()=>act('lgIr'), crearCta:()=>act('lgModo','crear'),
 // carpetas (2026-12-30): lo mismo
 carpetas:()=>{act('tab','hoy');if(BOTONES.carVer){carGuardar({a:{n:'Mis rutinas de vacaciones',o:0},b:{n:'Fuerza',o:1}},{[RUT[0].id]:'a'});S.carAb={a:true};act('semVer','7')}},
 carEditar:()=>{if(BOTONES.carVer)act('carEditar','a')}, carElegir:()=>{if(BOTONES.carVer){act('carCerrar');act('carElegir',RUT[0].id)}},
 // cardio: la versión con que se compara puede no tenerlo
 cardio:()=>{act('sesBorrar');act('sesBorrarSi');act('tab','hoy');if(EX.caminata_inclinada)act('empLibre','caminata_inclinada')},
 cardioAnda:()=>{if(BOTONES.cardioGo){act('cardioGo');S.crono.at-=4e6;S.cardioModo='cuenta';render()}},
 cardioListo:()=>{if(BOTONES.cardioGo)act('log')},
 cardioEditar:()=>{act('rutEdit','0');if(BOTONES.cardioGo){DAY.push(cardioSlot(20,'gym'));act('edOpen',String(DAY.length-1))}},
 // el plan (2026-12-31): no estaba en esta lista, y por eso nadie vio los nombres encimados de la semana
 planCrear:()=>{act('tab','hoy');act('tempAbrir');act('tempPon','modo:app');if(BOTONES.tempMia){act('tempPon','n:5');act('tempPon','lugar:casa');act('tempPon','lugar:parque')}},
 planMezcla:()=>{act('tab','hoy');act('tempAbrir');act('tempPon','modo:mix')},
 planLugar:()=>act('lugAbrir','base'),
 planSemana:()=>{S.lugVer=null;act('tempPon','modo:app');act('tempCrear')},
 planOtro:()=>{act('tab','hoy');if(BOTONES.planVer){const r=planRuts()[0];act('planPag');verAgregar(r.id,'parque');}}, planOtroLug:()=>{if(BOTONES.planVer)act('lugAbrir','ver:'+planRuts()[0].id)},
 planPagina:()=>{act('tab','hoy');if(BOTONES.planPag){act('planPag');act('planVe',planRuts()[0].id)}}, planFilas:()=>{act('tab','hoy');if(BOTONES.planPag)act('planPag');act('planAbrir','cal')}, planMus:()=>{act('tab','hoy');if(BOTONES.planPag)act('planPag');act('planAbrir','mus')}, planDonde:()=>{act('tab','hoy');if(BOTONES.planPag)act('planPag');act('planLug')}, planDejar:()=>{act('tab','hoy');if(BOTONES.planPag)act('planPag');act('tempTerminar')},
 planMover:()=>{act('tempTerminar','no');act('tab','hoy');const d=[0,1,2,3,4,5,6].find(d=>semDe(d).length);if(BOTONES.semMueve&&d!=null)act('semMueve',`${d},${semDe(d)[0]}`)},
 semHoja:()=>{act('tempTerminar','no');S.semMueve=null;act('tab','hoy');const d=[0,1,2,3,4,5,6].find(d=>semDe(d).length);if(BOTONES.semHojaNo&&d!=null)act('semVer',String(d))},
 planAjustar:()=>{S.semMueve=null;S.semHoja=null;act('tempAjustar')}, adaptar:()=>{S.tempF=null;act('tab','hoy');act('adAbrir')}, adaptada:()=>{if(!S.adF){act('adAbrir')}act('adPoner');act('tab','hoy')},
 semLarga:()=>{S.adapta=null;S.temporada=null;RUT[0].name='Pecho · Hombro anterior · Tríceps largo';RUT[1].name='Entrenamientoextralargosinespacios';S.semana=[[RUT[0].id,RUT[1].id],[RUT[1].id],[RUT[0].id,RUT[1].id,RUT[2].id],[RUT[0].id],[],[],[RUT[2].id]];act('tab','hoy')},
 // nombres (2026-12-31): parten de semLarga, con nombres largos. La versión con que se compara puede no tenerlos
 nomDia:()=>{act('tab','hoy');act('semVer','7');if(BOTONES.nomAbrir)act('rutVer','0')}, nomHoja:()=>{act('semHojaNo');const d=hoyDia();S.semana[d]=[RUT[0].id];act('semVer',String(d));S.semHoja=d;render()},
 nomRut:()=>{if(BOTONES.nomAbrir)act('nomAbrir',RUT[1].id)},
 nomPlanCrear:()=>{S.nomF=S.semHoja=null;act('tab','hoy');act('tempAbrir');act('tempPon','modo:app');act('tempPon','ver:0')},
 nomPlan:()=>{act('tempCrear');S.temporada.nom='Volver a estar fuerte después del verano';S.finRes=null;act('tab','hoy')}, nomIni:()=>act('tab','inicio'), nomPlanHoja:()=>{if(BOTONES.nomAbrir)act('nomAbrir','plan')},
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
    await espera(200); await pg.evaluate(() => { const p = document.getElementById('pagina'); if (p) p.scrollTop = 0; else scrollTo(0, 0); }); await espera(40); R[k] = await pg.evaluate(medir);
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
    for (const x of B[k].encima) if (!A[k].encima.includes(x)) nuevo(k, `CORTE: textos encimados ${x}`);
    if (process.env.TODO) malos(B[k]).forEach(x => nuevo(k, `YA ESTABA ${x}`));
    if (B[k].docCorre) nuevo(k, 'CORTE: se desliza el documento y no #pagina (en el iPhone las pestañas se van a media pantalla)');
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
