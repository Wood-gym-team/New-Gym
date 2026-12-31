// Notificaciones de Woodgym (Francois, 2026-12-31; ver docs/notificaciones.md).
//   GET   → la llave pública con que el celular pide permiso para recibirlas. La primera vez crea las llaves.
//   POST  → solo la base (avisos_tic, en supabase/esquema.sql): saca los avisos que tocan y los manda.
//
// Las llaves y el pase viven en la tabla cerrada avisos_llaves: nadie las copia ni las pega, y no van al repo.
// Publicar: .github/workflows/desplegar-conector.yml (o `supabase functions deploy avisos --no-verify-jwt`).

import 'jsr:@supabase/functions-js/edge-runtime.d.ts'

import { crearLlaves, mandar } from './push.js'

const BASE = Deno.env.get('SUPABASE_URL')!
const CONTACTO = 'https://woodgym.fit' // a quién escribirle si algo anda mal: lo piden Apple y Google
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'apikey, authorization, content-type', 'Access-Control-Allow-Methods': 'GET, OPTIONS' }

// La clave con que las funciones entran a la base la pone Supabase solo. Las nuevas (sb_secret_…) van únicamente en `apikey`.
function secreta(): string {
  try { const k = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default; if (k) return k } catch { /* sigue con la antigua */ }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''
}
async function rpc(nombre: string, cuerpo: unknown = {}) {
  const k = secreta()
  const r = await fetch(`${BASE}/rest/v1/rpc/${nombre}`, {
    method: 'POST', body: JSON.stringify(cuerpo),
    headers: { apikey: k, 'Content-Type': 'application/json', ...(k.startsWith('sb_') ? {} : { Authorization: `Bearer ${k}` }) },
  })
  const texto = await r.text()
  if (!r.ok) throw new Error(`${nombre}: ${r.status} ${texto.slice(0, 200)}`)
  return texto ? JSON.parse(texto) : null
}

type Llaves = { pase: string; publica: string; privada: string }
let guardadas: Llaves | null = null
async function llaves(): Promise<Llaves> {
  if (guardadas) return guardadas
  let l = await rpc('avisos_preparar')
  if (!l.publica) l = await rpc('avisos_preparar', { ...await crearLlaves(), direccion: `${BASE}/functions/v1/avisos` })
  return guardadas = l
}
// compara sin dejar ver, por el tiempo que tarda, cuántas letras calzaron
function iguales(a: string, b: string) {
  if (!a || a.length !== b.length) return false
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return d === 0
}
const json = (x: unknown, status = 200, mas = {}) => new Response(JSON.stringify(x), { status, headers: { ...CORS, 'Content-Type': 'application/json', ...mas } })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS })
  try {
    const l = await llaves()
    if (req.method === 'GET') return json({ publica: l.publica })
    if (req.method !== 'POST' || !iguales(req.headers.get('x-avisos-pase') || '', l.pase)) return json({ error: 'No autorizado' }, 401)
    const envios = ((await rpc('avisos_tomar')) || []).flatMap((a: { aparatos: unknown[] }) => a.aparatos.map((d) => ({ a, d })))
    const cuenta: Record<string, number> = { ok: 0, caido: 0, falla: 0 }, caidos: string[] = []
    const uno = async () => {
      for (let e = envios.shift(); e; e = envios.shift()) {
        let r = 'falla'
        try { r = await mandar(e.a, e.d, l, CONTACTO) } catch (x) { console.error('aviso', (x as Error).message) }
        cuenta[r]++; if (r === 'caido') caidos.push(e.d.endpoint)
      }
    }
    await Promise.all(Array.from({ length: 20 }, uno))
    if (caidos.length) await rpc('avisos_caidos', { lista: caidos })
    return json(cuenta)
  } catch (e) {
    console.error((e as Error).message) // el detalle queda en los registros de Supabase, no en la respuesta
    return json({ error: 'No se pudo' }, 503)
  }
})
