// Conector de IA de Woodgym: un servidor MCP que deja a la persona usar su propio
// Claude o ChatGPT con sus datos de Woodgym (ver docs/conector-ia.md).
//
// Corre como Edge Function de Supabase. La IA entra con OAuth 2.1 (Supabase Auth hace
// de servidor de autorización y la persona da el permiso en app/autorizar.html).
// Todas las consultas van con el pase de esa persona, así que las reglas RLS de
// supabase/esquema.sql deciden qué ve: solo lo suyo. No usa ninguna clave secreta.
//
// Es una función Pro: sin Woodgym Pro (es_pro() en esquema.sql) las herramientas
// responden que hace falta el plan.
//
// Publicar: .github/workflows/desplegar-conector.yml (o `supabase functions deploy mcp --no-verify-jwt`).

import 'jsr:@supabase/functions-js/edge-runtime.d.ts'

import { createMcpHandler, McpServer } from 'npm:@modelcontextprotocol/server@^2.4.0'
import { pipeline } from 'npm:@supabase/middleware@^1.0.0'
import { withOAuthProtectedResource, withSupabase } from 'npm:@supabase/server@^1.10.0'
import { z } from 'npm:zod@^4.3.6'

import catalogo from './catalogo.json' with { type: 'json' }

type Ej = { n: string; eq: string; p: string[]; s: string[]; comp: boolean; b?: number; g?: string; pat: string; tec: string; cuerpo?: number; seg?: number; cardio?: number }
const MUS = catalogo.MUS as Record<string, string>
const EX = catalogo.EX as Record<string, Ej>

// Metas semanales por defecto (series duras ponderadas). Las mismas de META_BASE en app/index.html;
// cada cuenta puede cambiarlas y quedan en ajustes.datos.metas.
const META_BASE: Record<string, [number, number]> = {
  espalda: [14, 16], pecho: [12, 14], cuad: [10, 12], isq: [10, 12], glu: [10, 12], lat: [8, 10], post: [8, 10], tri: [8, 10], bi: [8, 10], pant: [6, 8],
}
// Igual que metasDe() en la app: ajustes.datos.metas guarda solo lo que cambió respecto a META_BASE,
// con null para "sin meta". Devuelve solo los músculos que tienen meta.
type Metas = Record<string, [number, number] | null>
function metasDe(propias?: Metas | null): Record<string, [number, number]> {
  const m: Metas = { ...META_BASE, ...(propias || {}) }
  if (propias && 'isq' in propias && !('glu' in propias)) m.glu = m.isq // eran un solo grupo hasta el 2026-12-28
  const out: Record<string, [number, number]> = {}
  for (const [k, r] of Object.entries(m)) {
    if (!MUS[k] || !Array.isArray(r) || !(+r[0] > 0)) continue
    out[k] = [+r[0], Math.max(+r[0], +r[1] || +r[0])]
  }
  return out
}
function metasPropias(metas: Record<string, [number, number]>): Metas {
  const o: Metas = {}
  for (const k of Object.keys(MUS).sort((a, b) => +(a === 'glu') - +(b === 'glu'))) {
    const a = metas[k] || null, b = META_BASE[k] || null
    if (JSON.stringify(a) !== JSON.stringify(b) || (k === 'glu' && 'isq' in o)) o[k] = a
  }
  return o
}
const sinTildes = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
const musculoId = (t: string) => (MUS[t] ? t : Object.keys(MUS).find((k) => sinTildes(MUS[k]) === sinTildes(t)))
const listaMetas = (metas: Record<string, [number, number]>) =>
  Object.keys(MUS).map((m) => ({ id: m, musculo: MUS[m], minimo: metas[m]?.[0] ?? null, maximo: metas[m]?.[1] ?? null }))

const INSTRUCCIONES = `Woodgym es una app de registro de gimnasio en español de Chile.
Conceptos: una rutina tiene slots; cada slot es un hueco por patrón de movimiento con hasta 3 alternativas equivalentes (A/B/C) por si la máquina está ocupada.
Serie dura: a RIR 0-3. El volumen se cuenta por músculo y semana: el músculo principal suma 1 serie y cada secundario 0,5.
Regla de progresión: cada serie a 1-2 RIR dentro del rango de reps; es normal que las reps bajen de serie en serie. Se sube el peso (6 % o el mínimo del equipo; ACSM 2009 recomienda entre 2 y 10 %) cuando la ÚLTIMA serie llega al tope del rango con 1-2 RIR.
Las rutinas no tienen días numerados ni orden: la persona elige qué rutina hace cada día.
Fuerza estimada (1RM estimado): sale de cuántas repeticiones se logran al fallo con cada parte del máximo (Nuzzo 2023). Sin RIR no se calcula.
Todo lo que digas sobre entrenar tiene que salir de un estudio o un libro reconocido; si no lo hay, dilo y no lo inventes.
Ejercicios por tiempo (por_tiempo en ver_ejercicios: plancha, plancha lateral, pinza de discos, paseo del granjero y escaladores): se anotan segundos y no llevan RIR ni fuerza estimada. La meta es un rango de segundos que pone la persona (puede no tener); al llegar al tope en la última serie se sube el peso si llevan peso, o los segundos si no.
Cardio (cardio en ver_ejercicios: trote, bicicleta, caminata, natación…): es un ejercicio más de la rutina, en minutos. Se pone con minutos, series 1 y reps 1; no lleva peso ni RIR, no suma series a ningún músculo y sus reemplazos también son cardio.
Usa solo ejercicios del catálogo (ver_ejercicios) y sus ids. Habla simple, sin jerga, en español de Chile.
No inventes datos de entrenamiento: si no hay registros, dilo. No das consejo médico.
Rutinas y metas: la persona tiene una meta de series duras por semana para cada músculo (ver_metas). Cada vez que armes, crees o edites una rutina, antes de guardarla revisa con revisar_volumen cómo queda la semana completa (todas sus rutinas, con la nueva o la editada en vez de la anterior) contra esas metas. Si la persona eligió cumplir sus metas sin su día comodín (revisar_volumen lo indica), lo que va ese día no cuenta y las metas se tienen que cumplir con los otros días. Si algún músculo queda bajo su mínimo, o claramente sobre su máximo, díselo en simple (músculo, series que quedarían y su meta) y pregúntale qué prefiere: ajustar la rutina (propón cambios concretos: más o menos series, o un ejercicio para ese músculo), ajustar sus metas (con cambiar_metas) o dejarlo así. No decidas por la persona ni cambies sus metas sin que lo pida. Si todo calza, dilo en una línea y sigue.`

const texto = (t: string) => ({ content: [{ type: 'text' as const, text: t }] })
const json = (d: unknown) => texto(JSON.stringify(d))
const kg = (peso: number | null, unidad: string) => (peso == null ? null : unidad === 'lb' ? Math.round((peso / 2.20462) * 100) / 100 : +peso)
// Igual que maxEstimado() en app/ciencia.js
const FUERZA = catalogo.FUERZA as unknown as Record<string, number[]> & { familias: Record<string, string> }
const fuerza = (id: string, pesoKg: number | null, reps: number | null, rir: number | null) => {
  if (!pesoKg || pesoKg <= 0 || !reps || rir == null) return null
  const t = FUERZA[FUERZA.familias[EX[id]?.g ?? ''] ?? 'general'], p = FUERZA.porcentaje, n = reps + rir
  if (n > t[t.length - 1]) return null
  const i = Math.max(1, t.findIndex((r) => n <= r))
  return Math.round(pesoKg / ((p[i - 1] + ((p[i] - p[i - 1]) * (n - t[i - 1])) / (t[i] - t[i - 1])) / 100) * 10) / 10
}
// Donde se mueve el cuerpo (dominadas, fondos, muscle-up), la app guarda aparte el peso corporal y la ayuda de una banda
// (negativa): va en `aviso_orden`, igual que serieDesdeNube() en app/datos/remoto.js.
const SERIE_CUERPO = 'woodgym:dominadas:v1:'
function leerSerie(f: Serie & { aviso_orden: string | null }): Serie {
  if (!f.aviso_orden?.startsWith(SERIE_CUERPO)) return f
  try {
    const { corporal, asistencia } = JSON.parse(f.aviso_orden.slice(SERIE_CUERPO.length))
    return { ...f, peso: asistencia ?? f.peso, corporal: corporal ?? null }
  } catch { return f }
}
// Lo que de verdad se movió, igual que cargaEfectiva() en la app
const carga = (s: Serie) => {
  const p = kg(s.peso, s.unidad)
  if (!EX[s.ejercicio_id]?.cuerpo) return p
  return s.corporal && p != null && s.corporal + p > 0 ? s.corporal + p : null
}
// semana que parte el lunes, como en la app (en UTC: basta para resumir)
const lunes = (iso: string) => {
  const f = new Date(iso)
  f.setUTCHours(0, 0, 0, 0)
  f.setUTCDate(f.getUTCDate() - ((f.getUTCDay() + 6) % 7))
  return f.toISOString().slice(0, 10)
}
const haceSemanas = (n: number) => new Date(Date.now() - n * 7 * 864e5).toISOString()
const nombreEj = (id: string) => (EX[id] ? EX[id].n : id)

// Acepta la clave corta del catálogo ("cuad") o el nombre ("Cuádriceps", "cuadriceps").
const sinTilde = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
function claveMusculo(m: string): string | null {
  const b = sinTilde(m)
  for (const [k, n] of Object.entries(MUS)) if (k === b || sinTilde(n) === b || sinTilde(n).startsWith(b)) return k
  return null
}

const PAGINA = 1000
const MAX_FILAS = 20000 // tope de seguridad: 26 semanas de series sobran con esto
type Sesion = { id: string; rutina_nombre: string | null; inicio: string; fin: string | null }
type Serie = {
  id: string; sesion_id: string; ejercicio_id: string; numero: number; peso: number | null; unidad: string
  reps: number | null; rir: number | null; drop_de: string | null; hecha_en: string; corporal?: number | null
}

// Opciones de diseño, iguales a TEMAS y a los colores originales de app/index.html.
const TEMAS: Record<string, string> = { wood: 'Wood', dark: 'Roble oscuro', light: 'Roble claro', ash: 'Fresno claro', forest: 'Verde bosque', charcoal: 'Carbón' }
const COLOR_CIEN_ORIGINAL = '#de2b2b'
const color = z.string().trim().regex(/^(#[0-9a-fA-F]{6}|original)$/, 'Usa un color #RRGGBB (por ejemplo #2b6cde) o "original"')
type Diseno = { tema?: string; coral?: string; cero?: string }
const describirDiseno = (d: Diseno) => ({
  tema: d.tema && TEMAS[d.tema] ? { id: d.tema, nombre: TEMAS[d.tema] } : { id: null, nombre: 'el de cada dispositivo (Wood si nunca se eligió)' },
  color_cien: d.coral || `${COLOR_CIEN_ORIGINAL} (original)`,
  color_cero: d.cero || 'original (la madera natural)',
})

// Volumen planeado de la semana: series de cada rutina (solo la opción A) por las veces que va en la semana,
// ponderado como en la app (principal 1, secundario 0,5), contra las metas.
type RutinaPlan = { id: string; nombre: string; slots: Array<{ sets?: number; alts?: string[] }>; veces: number }
function volumenPlan(rutinas: RutinaPlan[], metas: Record<string, [number, number]>) {
  const v: Record<string, number> = {}
  for (const r of rutinas) {
    for (const d of r.slots || []) {
      const e = EX[(d.alts || [])[0]]
      if (!e || !r.veces) continue
      const n = (+(d.sets ?? 0) || 0) * r.veces
      for (const m of e.p) v[m] = (v[m] || 0) + n
      for (const m of e.s) v[m] = (v[m] || 0) + n * 0.5
    }
  }
  const musculos = [...new Set([...Object.keys(metas), ...Object.keys(v)])].filter((m) => MUS[m])
  const filas = musculos.map((m) => {
    const series = v[m] || 0, meta = metas[m] || null
    const estado = !meta ? 'sin meta' : series < meta[0] ? 'bajo la meta' : series > meta[1] ? 'sobre la meta' : 'en meta'
    return {
      id: m, musculo: MUS[m], series, meta_minimo: meta?.[0] ?? null, meta_maximo: meta?.[1] ?? null, estado,
      ...(meta && series < meta[0] ? { faltan: meta[0] - series } : {}),
      ...(meta && series > meta[1] ? { sobran: series - meta[1] } : {}),
    }
  })
  return {
    bajo_la_meta: filas.filter((x) => x.estado === 'bajo la meta'),
    sobre_la_meta: filas.filter((x) => x.estado === 'sobre la meta'),
    por_musculo: filas,
  }
}

const SOLO_LECTURA = { readOnlyHint: true, destructiveHint: false, openWorldHint: false }

// Ejercicios de una rutina, igual para crear_rutina y editar_rutina: cada uno es un slot.
const EJERCICIOS = z.array(z.object({
  alternativas: z.array(z.string()).min(1).max(3).describe('ids del catálogo: la primera es la opción A'),
  series: z.number().int().min(1).max(8),
  reps_min: z.number().int().min(1).max(50),
  reps_max: z.number().int().min(1).max(50),
  minutos: z.number().int().min(1).max(360).optional().describe('Solo en cardio: cuántos minutos (sin esto, 20). Con cardio, series y reps van en 1'),
  seg_min: z.number().int().min(5).max(300).optional().describe('Solo si alguna alternativa es por_tiempo: segundos mínimos (sin esto, no hay meta)'),
  seg_max: z.number().int().min(5).max(300).optional().describe('Solo si alguna alternativa es por_tiempo: segundos máximos (sin esto, no hay meta)'),
})).min(1).max(15)
type EjRutina = z.infer<typeof EJERCICIOS>[number]
type Slot = { id: string; name: string; sets: number; reps: [number, number]; seg?: [number, number]; min?: number; prio: string; type: string; alts: string[]; [k: string]: unknown }

const idsMalos = (ejercicios: EjRutina[]) => {
  const malos = ejercicios.flatMap((x) => x.alternativas).filter((id) => !EX[id])
  const mezcla = ejercicios.find((x) => x.alternativas.some((id) => EX[id]?.cardio) && x.alternativas.some((id) => EX[id] && !EX[id].cardio))
  if (mezcla) return texto(`${mezcla.alternativas.map(nombreEj).join(', ')}: un ejercicio de cardio solo puede tener reemplazos de cardio.`)
  return malos.length ? texto(`Estos ids no están en el catálogo: ${[...new Set(malos)].join(', ')}. Búscalos con ver_ejercicios.`) : null
}

// Mismo formato de slot que nuevoSlot() en app/index.html. Si viene un slot anterior,
// conserva su id y lo demás que la app le haya puesto: las series ya anotadas apuntan a ese id.
function armarSlot(x: EjRutina, antes?: Slot): Slot {
  const alts = [...new Set(x.alternativas)], e = EX[alts[0]]
  // cardio: una sola «serie» en minutos, igual que nuevoSlot() en la app
  if (e.cardio) return { id: antes?.id ?? crypto.randomUUID(), name: e.n, sets: 1, reps: [1, 1], min: x.minutos ?? antes?.min ?? 20, prio: 'media', type: 'cardio', alts: alts.slice(0, 1) }
  const s0 = x.seg_min ?? antes?.seg?.[0] ?? x.seg_max ?? 0, s1 = x.seg_max ?? antes?.seg?.[1] ?? x.seg_min ?? 0
  return {
    ...(antes ?? {}),
    id: antes?.id ?? crypto.randomUUID(), name: e.n, sets: x.series,
    reps: [Math.min(x.reps_min, x.reps_max), Math.max(x.reps_min, x.reps_max)],
    ...(x.seg_min != null || x.seg_max != null ? { seg: [Math.min(s0, s1), Math.max(s0, s1)] as [number, number] } : {}),
    prio: e.comp ? (e.b ? 'alta' : 'media') : 'baja', type: e.comp ? 'comp' : 'iso', alts,
  }
}

Deno.serve(
  pipeline(
    [withOAuthProtectedResource(), withSupabase({ auth: 'user' })],
    async (req, { supabase, userClaims }) => {
      // es_pro() se pregunta una sola vez por pedido
      let pro: boolean | null = null
      async function esPro() {
        if (pro === null) {
          const { data, error } = await supabase.rpc('es_pro')
          if (error) throw new Error('No se pudo revisar el plan: ' + error.message)
          pro = data === true
        }
        return pro
      }
      const SIN_PRO = texto('El conector de IA es parte de Woodgym Pro. Esta cuenta todavía no es Pro: puedes verlo en Woodgym → Cuenta.')

      const handler = createMcpHandler(
        () => {
          const server = new McpServer({ name: 'woodgym', version: '0.1.0' }, { instructions: INSTRUCCIONES })

          server.registerTool(
            'ver_ejercicios',
            {
              title: 'Ver ejercicios del catálogo',
              description: 'Lista los ejercicios del catálogo de Woodgym (id, nombre, equipo, músculo principal y secundarios). Filtra por músculo o por texto. Usa estos ids para crear rutinas.',
              inputSchema: z.object({
                musculo: z.string().optional().describe('Músculo, por ejemplo "pecho", "espalda", "cuádriceps", "hombro lateral"'),
                texto: z.string().optional().describe('Parte del nombre, por ejemplo "press" o "polea"'),
              }),
              annotations: SOLO_LECTURA,
            },
            async ({ musculo, texto: t }) => {
              if (!(await esPro())) return SIN_PRO
              const m = musculo ? claveMusculo(musculo) : null
              if (musculo && !m) return texto(`No conozco el músculo "${musculo}". Músculos: ${Object.values(MUS).join(', ')}.`)
              const b = t ? sinTilde(t) : null
              const lista = Object.entries(EX)
                .filter(([, e]) => !m || e.p.includes(m) || e.s.includes(m))
                .filter(([id, e]) => !b || sinTilde(e.n).includes(b) || id.includes(b))
                .map(([id, e]) => ({
                  id, nombre: e.n, equipo: e.eq, tipo: e.cardio ? 'cardio' : e.comp ? 'compuesto' : 'aislado', ...(e.cardio ? { cardio: true } : e.seg ? { por_tiempo: true } : {}),
                  principal: e.p.map((k) => MUS[k]), secundarios: e.s.map((k) => MUS[k]), tecnica: e.tec,
                }))
              return json({ musculos: Object.values(MUS), ejercicios: lista })
            },
          )

          server.registerTool(
            'ver_rutinas',
            {
              title: 'Ver mis rutinas',
              description: 'Muestra las rutinas de la persona (id y nombre): cada slot con sus alternativas A/B/C, series y rango de reps (segundos, en las alternativas por tiempo).',
              inputSchema: z.object({}),
              annotations: SOLO_LECTURA,
            },
            async () => {
              if (!(await esPro())) return SIN_PRO
              const { data, error } = await supabase.from('rutinas').select('id, nombre, orden, slots').eq('borrado', false).order('orden')
              if (error) throw new Error(error.message)
              const rutinas = (data ?? []).map((r: { id: string; nombre: string; slots: Array<Record<string, unknown>> }) => ({
                id: r.id, nombre: r.nombre,
                ejercicios: (r.slots || []).map((d) => ({
                  ...(EX[(d.alts as string[])?.[0]]?.cardio ? { minutos: d.min ?? 20 } : { series: d.sets, reps: d.reps }), ...(!EX[(d.alts as string[])?.[0]]?.cardio && ((d.alts as string[]) || []).some((id) => EX[id]?.seg) ? { segundos: d.seg ?? 'sin meta' } : {}),
                  alternativas: ((d.alts as string[]) || []).map((id, k) => ({ opcion: 'ABC'[k] || '', id, nombre: nombreEj(id) })),
                })),
              }))
              return rutinas.length ? json(rutinas) : texto('Todavía no tiene rutinas guardadas.')
            },
          )

          // Supabase entrega como mucho 1000 filas por consulta: se recorre de a páginas.
          async function todas<T>(tabla: string, campos: string, fecha: string, desde: string): Promise<T[]> {
            const filas: T[] = []
            for (let salto = 0; ; salto += PAGINA) {
              const { data, error } = await supabase.from(tabla).select(campos).eq('borrado', false).gte(fecha, desde)
                .order(fecha).order('id').range(salto, salto + PAGINA - 1)
              if (error) throw new Error(error.message)
              filas.push(...((data ?? []) as T[]))
              if (!data || data.length < PAGINA || filas.length >= MAX_FILAS) return filas
            }
          }

          // Series de las últimas semanas, con su sesión.
          async function leerSeries(semanas: number) {
            const desde = haceSemanas(semanas)
            const [sesiones, series] = await Promise.all([
              todas<Sesion>('sesiones', 'id, rutina_nombre, inicio, fin', 'inicio', desde),
              todas<Serie & { aviso_orden: string | null }>('series', 'id, sesion_id, ejercicio_id, numero, peso, unidad, reps, rir, drop_de, hecha_en, aviso_orden', 'hecha_en', desde),
            ])
            return { sesiones, series: series.map(leerSerie) }
          }

          server.registerTool(
            'ver_historial',
            {
              title: 'Ver mi historial',
              description: 'Entrenamientos de las últimas semanas: cada sesión con sus ejercicios y cada serie (peso, reps, RIR). Las series por tiempo traen segundos en vez de reps y RIR. En dominadas, fondos y muscle-up, peso 0 es solo el cuerpo, positivo es lastre y negativo es ayuda de una banda; peso_corporal_kg es lo que pesaba la persona.',
              inputSchema: z.object({ semanas: z.number().int().min(1).max(26).default(4).describe('Cuántas semanas hacia atrás (1 a 26)') }),
              annotations: SOLO_LECTURA,
            },
            async ({ semanas }) => {
              if (!(await esPro())) return SIN_PRO
              const { sesiones, series } = await leerSeries(semanas)
              if (!series.length) return texto(`No hay series registradas en las últimas ${semanas} semanas.`)
              const porSesion = new Map<string, typeof series>()
              for (const s of series) porSesion.set(s.sesion_id, [...(porSesion.get(s.sesion_id) || []), s])
              const salida = sesiones.filter((x) => porSesion.has(x.id)).map((x) => {
                const ej = new Map<string, Array<{ peso: number | null; unidad: string; reps?: number | null; rir?: number | null; segundos?: number | null; peso_corporal_kg?: number; bajada_drop_set?: true }>>()
                for (const s of porSesion.get(x.id)!) {
                  const f = { peso: s.peso, unidad: s.unidad, ...(EX[s.ejercicio_id]?.seg && s.rir == null ? { segundos: s.reps } : { reps: s.reps, rir: s.rir }), ...(s.corporal ? { peso_corporal_kg: s.corporal } : {}), ...(s.drop_de ? { bajada_drop_set: true as const } : {}) }
                  ej.set(s.ejercicio_id, [...(ej.get(s.ejercicio_id) || []), f])
                }
                return {
                  fecha: x.inicio, rutina: x.rutina_nombre || 'Sin rutina',
                  ejercicios: [...ej].map(([id, ss]) => ({ id, nombre: nombreEj(id), series: ss })),
                }
              })
              return json(salida)
            },
          )

          server.registerTool(
            'ver_progreso',
            {
              title: 'Ver mi progreso',
              description: 'Resumen por semana: días entrenados, series duras por músculo contra su meta semanal, y la mejor fuerza estimada (1RM estimado, en kg) de cada ejercicio. Sirve para analizar el avance y qué músculos van atrasados.',
              inputSchema: z.object({ semanas: z.number().int().min(1).max(26).default(8).describe('Cuántas semanas hacia atrás (1 a 26)') }),
              annotations: SOLO_LECTURA,
            },
            async ({ semanas }) => {
              if (!(await esPro())) return SIN_PRO
              const [{ sesiones, series }, aj] = await Promise.all([
                leerSeries(semanas),
                supabase.from('ajustes').select('datos').eq('borrado', false).limit(1).maybeSingle(),
              ])
              if (!series.length) return texto(`No hay series registradas en las últimas ${semanas} semanas.`)
              const metas = metasDe((aj.data?.datos as { metas?: Metas })?.metas)
              const dias = new Map<string, Set<string>>()
              for (const x of sesiones) {
                const w = lunes(x.inicio)
                dias.set(w, (dias.get(w) || new Set()).add(x.inicio.slice(0, 10)))
              }
              const volumen = new Map<string, Record<string, number>>()
              const mejor = new Map<string, Record<string, number>>()
              for (const s of series) {
                // las bajadas de un drop set no cuentan como serie ni para la fuerza (igual que en la app)
                if (s.drop_de) continue
                const w = lunes(s.hecha_en), e = EX[s.ejercicio_id]
                // serie dura: RIR 0-3 (sin RIR anotado también cuenta)
                if (e && (s.rir == null || s.rir <= 3)) {
                  const v = volumen.get(w) || {}
                  for (const m of e.p) v[m] = (v[m] || 0) + 1
                  for (const m of e.s) v[m] = (v[m] || 0) + 0.5
                  volumen.set(w, v)
                }
                const f = e?.seg ? null : fuerza(s.ejercicio_id, carga(s), s.reps, s.rir)
                if (f) {
                  const b = mejor.get(s.ejercicio_id) || {}
                  b[w] = Math.max(b[w] || 0, f)
                  mejor.set(s.ejercicio_id, b)
                }
              }
              const semanasOrden = [...new Set([...dias.keys(), ...volumen.keys()])].sort()
              return json({
                nota: 'Semanas desde el lunes. Series duras ponderadas (principal 1, secundario 0,5), sin las bajadas de drop sets. Meta = [mínimo, máximo] de series por semana.',
                semanas: semanasOrden.map((w) => ({
                  semana: w,
                  dias_entrenados: dias.get(w)?.size || 0,
                  // también los músculos con meta y cero series: son justo los que van atrasados
                  series_por_musculo: [...new Set([...Object.keys(metas), ...Object.keys(volumen.get(w) || {})])]
                    .map((m) => ({ musculo: MUS[m] || m, series: volumen.get(w)?.[m] || 0, meta: metas[m] || null })),
                })),
                fuerza_estimada_kg: [...mejor].map(([id, b]) => ({ id, nombre: nombreEj(id), por_semana: b })),
              })
            },
          )

          // Diseño: la fila de ajustes de la cuenta (su id es el de la cuenta, como en la app).
          async function leerAjustes() {
            const { data, error } = await supabase.from('ajustes').select('id, datos').eq('borrado', false).limit(1).maybeSingle()
            if (error) throw new Error(error.message)
            return data as { id: string; datos: Record<string, unknown> } | null
          }

          server.registerTool(
            'ver_diseno',
            {
              title: 'Ver el diseño de la app',
              description: `Muestra el tema (color del fondo) y los colores del muñeco muscular de esta cuenta. Temas posibles: ${Object.entries(TEMAS).map(([k, v]) => `${k} = ${v}`).join(', ')}.`,
              inputSchema: z.object({}),
              annotations: SOLO_LECTURA,
            },
            async () => {
              if (!(await esPro())) return SIN_PRO
              const a = await leerAjustes()
              return json({ ...describirDiseno(((a?.datos ?? {}) as { diseno?: Diseno }).diseno ?? {}), temas_posibles: TEMAS })
            },
          )

          server.registerTool(
            'cambiar_diseno',
            {
              title: 'Cambiar el diseño de la app',
              description: 'Cambia el tema de la app (color del fondo) y/o los colores del muñeco muscular: color_cien es el de un músculo con la carga de la semana completa (100%) y color_cero el de un músculo sin carga (0%); la media carga queda entre los dos. Colores en #RRGGBB, o "original" para volver al de fábrica. Elige colores que se distingan bien entre sí y sobre el fondo del tema. Solo cambia cómo ve la app esta persona. Se ve en Woodgym al abrir la app con señal.',
              inputSchema: z.object({
                tema: z.enum(Object.keys(TEMAS) as [string, ...string[]]).optional()
                  .describe(Object.entries(TEMAS).map(([k, v]) => `${k} = ${v}`).join(', ')),
                color_cien: color.optional().describe('Color a carga completa (100%), por ejemplo #de2b2b, o "original"'),
                color_cero: color.optional().describe('Color sin carga (0%), o "original" para la madera natural'),
              }),
              annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
            },
            async ({ tema, color_cien, color_cero }) => {
              if (!(await esPro())) return SIN_PRO
              if (!tema && !color_cien && !color_cero) return texto('No pediste ningún cambio: indica tema, color_cien o color_cero.')
              const a = await leerAjustes()
              const datos = { ...(a?.datos ?? {}) }
              const d: Diseno = { ...((datos.diseno ?? {}) as Diseno) }
              if (tema) d.tema = tema
              // "original" borra el color guardado, igual que "Volver al original" en la app
              const poner = (k: 'coral' | 'cero', v?: string) => {
                if (!v) return
                if (v === 'original') delete d[k]
                else d[k] = v.toLowerCase()
              }
              poner('coral', color_cien)
              poner('cero', color_cero)
              datos.diseno = d
              // actualizado_en = ahora: así gana sobre la copia del celular al sincronizar
              const ahora = new Date().toISOString()
              const { error } = a
                ? await supabase.from('ajustes').update({ datos, actualizado_en: ahora }).eq('id', a.id)
                : await supabase.from('ajustes').insert({ id: userClaims!.id, datos, actualizado_en: ahora })
              if (error) throw new Error(error.message)
              return json({ listo: true, aviso: 'Se ve en Woodgym al abrir la app (o al sincronizar) con señal.', diseno: describirDiseno(d) })
            },
          )

          server.registerTool(
            'ver_metas',
            {
              title: 'Ver las metas de series por semana',
              description: 'Muestra la meta de series duras por semana de cada músculo (mínimo y máximo, series ponderadas: principal 1, secundario 0,5). minimo null = ese músculo no tiene meta y no cuenta en el cumplimiento. También dice si son las de partida de la app.',
              inputSchema: z.object({}),
              annotations: SOLO_LECTURA,
            },
            async () => {
              if (!(await esPro())) return SIN_PRO
              const a = await leerAjustes()
              const propias = (a?.datos as { metas?: Metas } | undefined)?.metas
              const metas = metasDe(propias)
              return json({ de_partida: !Object.keys(metasPropias(metas)).length, metas: listaMetas(metas) })
            },
          )

          server.registerTool(
            'cambiar_metas',
            {
              title: 'Cambiar las metas de series por semana',
              description: 'Cambia la meta de series duras por semana de uno o más músculos (el mínimo es lo que cuenta para el cumplimiento, Series pendientes y el volumen de Inicio). Músculo por id o nombre (ver_metas los lista). minimo 0 = sin meta. Si no das maximo, queda el mínimo + la misma holgura que tenía (2 si no tenía meta). volver_a_las_de_partida = true deja todas como vienen en la app antes de aplicar los cambios. Rango sensato: 4 a 20 por músculo; si piden algo fuera de eso, pregunta antes. Se ve en Woodgym al abrir la app con señal.',
              inputSchema: z.object({
                cambios: z.array(z.object({
                  musculo: z.string().describe('id (p. ej. pecho, cuad, lat) o nombre (p. ej. "Hombro lateral")'),
                  minimo: z.number().int().min(0).max(40).describe('Series duras mínimas por semana; 0 = sin meta'),
                  maximo: z.number().int().min(1).max(50).optional(),
                })).optional(),
                volver_a_las_de_partida: z.boolean().optional(),
              }),
              annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
            },
            async ({ cambios, volver_a_las_de_partida }) => {
              if (!(await esPro())) return SIN_PRO
              if (!cambios?.length && !volver_a_las_de_partida) return texto('No pediste ningún cambio: indica cambios o volver_a_las_de_partida.')
              const desconocidos = (cambios || []).filter((c) => !musculoId(c.musculo)).map((c) => c.musculo)
              if (desconocidos.length) {
                return texto(`No reconozco: ${desconocidos.join(', ')}. Músculos posibles: ${Object.entries(MUS).map(([k, v]) => `${k} (${v})`).join(', ')}. No se guardó nada.`)
              }
              const a = await leerAjustes()
              const datos = { ...(a?.datos ?? {}) }
              const metas = volver_a_las_de_partida ? metasDe() : metasDe((datos as { metas?: Metas }).metas)
              for (const c of cambios || []) {
                const m = musculoId(c.musculo)!
                if (c.minimo < 1) { delete metas[m]; continue }
                const antes = metas[m]
                const max = c.maximo ?? c.minimo + (antes ? Math.max(0, antes[1] - antes[0]) : 2)
                metas[m] = [c.minimo, Math.max(c.minimo, max)]
              }
              datos.metas = metasPropias(metas)
              // actualizado_en = ahora: así gana sobre la copia del celular al sincronizar
              const ahora = new Date().toISOString()
              const { error } = a
                ? await supabase.from('ajustes').update({ datos, actualizado_en: ahora }).eq('id', a.id)
                : await supabase.from('ajustes').insert({ id: userClaims!.id, datos, actualizado_en: ahora })
              if (error) throw new Error(error.message)
              return json({ listo: true, aviso: 'Se ve en Woodgym al abrir la app (o al sincronizar) con señal.', metas: listaMetas(metas) })
            },
          )

          // Rutinas actuales con cuántas veces va cada una en la semana (ajustes.datos.semana: 7 listas de ids,
          // lunes primero). Si la persona no ha repartido ninguna rutina en días, se supone una vez por semana cada una.
          const DIAS_SEMANA = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']
          async function rutinasDeLaSemana() {
            const [{ data, error }, a] = await Promise.all([
              supabase.from('rutinas').select('id, nombre, orden, slots').eq('borrado', false).order('orden'),
              leerAjustes(),
            ])
            if (error) throw new Error(error.message)
            const datos = (a?.datos ?? {}) as { semana?: unknown; metas?: Metas; semanaComodin?: unknown; comodinAparte?: unknown }
            const semana = Array.isArray(datos.semana) ? (datos.semana as unknown[]).map((d) => (Array.isArray(d) ? d as string[] : [])) : []
            const conDias = semana.some((d) => d.length)
            // día comodín (Italo 2026-12-16): si la persona lo marcó en Metas («Cumplir sin el día comodín»), es un día
            // extra para recuperar lo que faltó y las metas se cumplen con los otros días: lo que va ese día no suma al
            // plan (sí suma lo que entrene de verdad). Es opcional; por defecto cuentan todos los días.
            const c = datos.semanaComodin
            const comodin = datos.comodinAparte === true ? (typeof c === 'number' && Number.isInteger(c) && c >= 0 && c < 7 ? c : 6) : -1
            const rutinas: RutinaPlan[] = ((data ?? []) as Array<{ id: string; nombre: string; slots: RutinaPlan['slots'] }>).map((r) => ({
              ...r, veces: conDias ? semana.filter((d, i) => i !== comodin && d.includes(r.id)).length : 1,
            }))
            const delComodin = comodin < 0 ? [] : rutinas.filter((r) => (semana[comodin] ?? []).includes(r.id)).map((r) => r.nombre)
            return { rutinas, conDias, metas: metasDe(datos.metas), comodin, delComodin }
          }

          server.registerTool(
            'revisar_volumen',
            {
              title: 'Revisar la semana contra las metas',
              description: 'Calcula las series duras por músculo que suma la semana con las rutinas de la persona (cada rutina por las veces que va en su semana, sin su día comodín si la persona eligió cumplir sin él; solo cuenta la opción A de cada ejercicio; principal 1, secundario 0,5) y las compara con sus metas semanales. Úsala ANTES de crear_rutina o editar_rutina, pasando la rutina propuesta en borrador: así ves cómo quedaría la semana sin guardar nada. Si algo queda bajo o sobre la meta, pregúntale a la persona si ajusta la rutina o sus metas.',
              inputSchema: z.object({
                borrador: z.object({
                  reemplaza: z.string().trim().optional().describe('id o nombre de la rutina que se está editando. Omítelo si es una rutina nueva.'),
                  ejercicios: EJERCICIOS.describe('La lista completa de ejercicios propuesta, igual que en crear_rutina o editar_rutina'),
                  veces_por_semana: z.number().int().min(0).max(7).optional().describe('Cuántas veces por semana la hará (sin el día comodín, si la persona eligió cumplir sin él). Por defecto: si edita, las mismas de antes; si es nueva, 1.'),
                }).optional(),
              }),
              annotations: SOLO_LECTURA,
            },
            async ({ borrador }) => {
              if (!(await esPro())) return SIN_PRO
              if (borrador) {
                const malos = idsMalos(borrador.ejercicios)
                if (malos) return malos
              }
              const { rutinas, conDias, metas, comodin, delComodin } = await rutinasDeLaSemana()
              let lista = rutinas
              if (borrador) {
                const slots = borrador.ejercicios.map((x) => ({ sets: x.series, alts: x.alternativas }))
                let previa: RutinaPlan | undefined
                if (borrador.reemplaza) {
                  const b = sinTilde(borrador.reemplaza)
                  const c = rutinas.filter((r) => r.id === borrador.reemplaza)
                  const porNombre = c.length ? c : rutinas.filter((r) => sinTilde(r.nombre) === b)
                  if (porNombre.length > 1) return texto(`Hay ${porNombre.length} rutinas llamadas "${borrador.reemplaza}". Indica cuál con su id: ${porNombre.map((r) => r.id).join(', ')}.`)
                  previa = porNombre[0]
                  if (!previa) return texto(`No encontré la rutina "${borrador.reemplaza}". Sus rutinas: ${rutinas.map((r) => `"${r.nombre}"`).join(', ') || 'ninguna'}.`)
                }
                // una rutina nueva todavía no tiene día: cuenta una vez, salvo que se diga otra cosa
                const veces = borrador.veces_por_semana ?? (previa ? previa.veces : 1)
                const nueva: RutinaPlan = { id: previa?.id ?? 'borrador', nombre: previa?.nombre ?? 'Rutina nueva (borrador)', slots, veces }
                lista = previa ? rutinas.map((r) => (r.id === previa!.id ? nueva : r)) : [...rutinas, nueva]
              }
              if (!lista.length) return texto('Todavía no tiene rutinas: no hay semana que revisar.')
              return json({
                nota: conDias
                  ? `Cada rutina cuenta tantas veces como días tiene en su semana (Entrenamiento → Rutinas). Una rutina sin día no suma.${comodin >= 0 ? ` La persona eligió cumplir sus metas sin su día comodín (el ${DIAS_SEMANA[comodin]}, día extra para recuperar lo que faltó): lo que va ese día no cuenta.` : ''} No incluye Series pendientes.`
                  : 'La persona no ha puesto sus rutinas en días de la semana: se supone que hace cada rutina una vez por semana. Pregúntale si no es así.',
                rutinas: lista.map((r) => ({ nombre: r.nombre, veces_por_semana: r.veces })),
                ...(conDias && comodin >= 0 ? { dia_comodin: { dia: DIAS_SEMANA[comodin], rutinas_que_no_cuentan: delComodin } } : {}),
                ...volumenPlan(lista, metas),
              })
            },
          )

          server.registerTool(
            'crear_rutina',
            {
              title: 'Crear una rutina',
              description: 'Guarda una rutina nueva en Woodgym. Cada ejercicio es un slot con 1 a 3 alternativas equivalentes (mismo patrón y músculo), en orden A, B, C. Usa solo ids de ver_ejercicios. La persona la ve en la app y la puede editar. Antes de crearla revisa con revisar_volumen cómo queda la semana contra sus metas y, si no calza, pregúntale si ajusta la rutina o sus metas. Confirma con la persona antes de crearla.',
              inputSchema: z.object({
                nombre: z.string().trim().min(1).max(60).describe('Nombre corto, por ejemplo "Torso" (sin "Día 1")'),
                ejercicios: EJERCICIOS,
              }),
              annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
            },
            async ({ nombre, ejercicios }) => {
              if (!(await esPro())) return SIN_PRO
              const malos = idsMalos(ejercicios)
              if (malos) return malos
              const { data: actuales, error: e1 } = await supabase.from('rutinas').select('nombre, orden').eq('borrado', false)
              if (e1) throw new Error(e1.message)
              // si el nombre ya existe se le suma un número, como con las rutinas base
              const usados = new Set((actuales ?? []).map((r: { nombre: string }) => r.nombre))
              let final = nombre, k = 2
              while (usados.has(final)) final = `${nombre} ${k++}`
              const orden = Math.max(-1, ...(actuales ?? []).map((r: { orden: number }) => r.orden)) + 1
              const slots = ejercicios.map((x) => armarSlot(x))
              const { error } = await supabase.from('rutinas').insert({ id: crypto.randomUUID(), nombre: final, orden, slots })
              if (error) throw new Error(error.message)
              return texto(`Listo: la rutina "${final}" quedó guardada con ${slots.length} ${slots.length === 1 ? "ejercicio" : "ejercicios"}. Aparece en Woodgym → Entrenamiento al abrir la app con señal.`)
            },
          )

          server.registerTool(
            'editar_rutina',
            {
              title: 'Editar una rutina',
              description: 'Cambia una rutina que ya existe: su nombre y/o su lista de ejercicios. La lista nueva reemplaza entera a la anterior, así que primero léela con ver_rutinas y manda todos los ejercicios que deben quedar (los que no cambian también), en el orden en que se hacen. Cada ejercicio es un slot con 1 a 3 alternativas equivalentes (A, B, C), solo ids de ver_ejercicios. Lo ya anotado no se toca. Antes de guardar revisa con revisar_volumen (reemplaza = esta rutina) cómo queda la semana contra sus metas y, si no calza, pregúntale si ajusta la rutina o sus metas. Muéstrale a la persona cómo queda y confirma antes de guardar.',
              inputSchema: z.object({
                rutina: z.string().trim().min(1).describe('id de la rutina (de ver_rutinas) o su nombre actual. Usa el id si hay dos rutinas con el mismo nombre.'),
                nuevo_nombre: z.string().trim().min(1).max(60).optional().describe('Nombre nuevo, si hay que cambiarlo'),
                ejercicios: EJERCICIOS.optional().describe('La lista completa de ejercicios como debe quedar. Omítela si solo cambia el nombre.'),
              }),
              annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
            },
            async ({ rutina, nuevo_nombre, ejercicios }) => {
              if (!(await esPro())) return SIN_PRO
              if (!nuevo_nombre && !ejercicios) return texto('No pediste ningún cambio: indica nuevo_nombre y/o ejercicios.')
              if (ejercicios) {
                const malos = idsMalos(ejercicios)
                if (malos) return malos
              }
              const { data: actuales, error: e1 } = await supabase.from('rutinas').select('id, nombre, slots').eq('borrado', false).order('orden')
              if (e1) throw new Error(e1.message)
              const lista = (actuales ?? []) as Array<{ id: string; nombre: string; slots: Slot[] }>
              // por id; si no, por nombre, y solo si un nombre apunta a una sola rutina
              const b = sinTilde(rutina)
              const porNombre = (f: (x: { nombre: string }) => boolean) => lista.filter(f)
              let candidatas = lista.filter((x) => x.id === rutina)
              if (!candidatas.length) candidatas = porNombre((x) => x.nombre === rutina)
              if (!candidatas.length) candidatas = porNombre((x) => sinTilde(x.nombre) === b)
              if (candidatas.length > 1)
                return texto(`Hay ${candidatas.length} rutinas llamadas "${rutina}". Indica cuál con su id: ${candidatas.map((x) => x.id).join(', ')} (los muestra ver_rutinas).`)
              const r = candidatas[0]
              if (!r) return texto(`No encontré la rutina "${rutina}". Sus rutinas: ${lista.map((x) => `"${x.nombre}"`).join(', ') || 'ninguna'}.`)
              const nombre = nuevo_nombre ?? r.nombre
              if (lista.some((x) => x.id !== r.id && sinTilde(x.nombre) === sinTilde(nombre)))
                return texto(`Ya hay otra rutina llamada "${nombre}". Elige otro nombre.`)
              let slots = r.slots || []
              if (ejercicios) {
                // cada ejercicio nuevo hereda el slot anterior que tenía la misma opción A (o, si no, alguna alternativa en común)
                const libres = [...slots]
                const tomar = (f: (d: Slot) => boolean) => {
                  const k = libres.findIndex(f)
                  return k < 0 ? undefined : libres.splice(k, 1)[0]
                }
                const previos = ejercicios.map((x) => tomar((d) => (d.alts || [])[0] === x.alternativas[0]))
                slots = ejercicios.map((x, k) => armarSlot(x, previos[k] ?? tomar((d) => (d.alts || []).some((a) => x.alternativas.includes(a)))))
              }
              // actualizado_en = ahora: así gana sobre la copia del celular al sincronizar
              const { error } = await supabase.from('rutinas').update({ nombre, slots, actualizado_en: new Date().toISOString() }).eq('id', r.id)
              if (error) throw new Error(error.message)
              const cambios = [nombre !== r.nombre ? `ahora se llama "${nombre}"` : '', ejercicios ? `quedó con ${slots.length} ${slots.length === 1 ? 'ejercicio' : 'ejercicios'}` : ''].filter(Boolean).join(' y ')
              return texto(`Listo: la rutina "${r.nombre}" ${cambios}. Se ve en Woodgym → Entrenamiento al abrir la app con señal.`)
            },
          )

          return server
        },
        { onerror: (error: unknown) => console.error('Falló un pedido MCP', error) },
      )
      return handler.fetch(req)
    },
  ),
)
