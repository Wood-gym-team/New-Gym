// Arma y manda una notificación web, sin librerías: solo la criptografía que ya traen Deno, Node y los navegadores.
//   - El contenido va cifrado para ese celular (RFC 8291 y RFC 8188): Google, Apple, Mozilla o Microsoft lo reparten sin poder leerlo.
//   - La firma VAPID (RFC 8292) dice que viene de Woodgym.
// Lo prueba scripts/pruebas/probar_avisos.cjs con el ejemplo del propio RFC 8291.

const T = new TextEncoder();
export const aB64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const deB64 = (t) => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const junta = (...xs) => { const r = new Uint8Array(xs.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of xs) { r.set(x, i); i += x.length; } return r; };

async function hkdf(sal, clave, info, largo) {
  const k = await crypto.subtle.importKey('raw', clave, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: sal, info }, k, largo * 8));
}

export async function crearLlaves() {
  const par = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  return { publica: aB64(await crypto.subtle.exportKey('raw', par.publicKey)), privada: JSON.stringify(await crypto.subtle.exportKey('jwk', par.privateKey)) };
}

// `fijo` ({ sal, par }) es solo para comprobarlo con el ejemplo del RFC; al mandar de verdad, cada aviso usa los suyos al azar
export async function cifrar(texto, { p256dh, auth }, fijo = {}) {
  const suya = deB64(p256dh), sal = fijo.sal || crypto.getRandomValues(new Uint8Array(16));
  const par = fijo.par || await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const mia = new Uint8Array(await crypto.subtle.exportKey('raw', par.publicKey));
  const comun = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', suya, { name: 'ECDH', namedCurve: 'P-256' }, false, []) }, par.privateKey, 256));
  const base = await hkdf(deB64(auth), comun, junta(T.encode('WebPush: info\0'), suya, mia), 32);
  const clave = await crypto.subtle.importKey('raw', await hkdf(sal, base, T.encode('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt']);
  const vector = await hkdf(sal, base, T.encode('Content-Encoding: nonce\0'), 12);
  const cifrado = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: vector }, clave, junta(T.encode(texto), new Uint8Array([2]))));
  return junta(sal, new Uint8Array([0, 0, 16, 0, mia.length]), mia, cifrado); // tamaño de registro: 4096
}

export async function firma(endpoint, { publica, privada }, contacto, ahora = Date.now()) {
  const parte = (o) => aB64(T.encode(JSON.stringify(o)));
  const texto = `${parte({ typ: 'JWT', alg: 'ES256' })}.${parte({ aud: new URL(endpoint).origin, exp: Math.floor(ahora / 1000) + 12 * 3600, sub: contacto })}`;
  const k = await crypto.subtle.importKey('jwk', JSON.parse(privada), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  return `vapid t=${texto}.${aB64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, T.encode(texto)))}, k=${publica}`;
}

// Cuánto esperan Google, Apple y los demás si el celular está apagado, en segundos. Un descanso que terminó hace rato ya no sirve.
const ESPERA = { plan: 3 * 3600, vivo: 60, prueba: 300 };

// Devuelve 'ok', 'caido' (ese celular ya no recibe: hay que borrarlo) o 'falla'
export async function mandar(aviso, aparato, llaves, contacto, pedir = fetch) {
  const { aparatos: _, ...dato } = aviso, cuerpo = await cifrar(JSON.stringify(dato), aparato);
  for (let i = 0; i < 2; i++) {
    try {
      const r = await pedir(aparato.endpoint, {
        method: 'POST', body: cuerpo, redirect: 'manual', signal: AbortSignal.timeout(8000),
        headers: { Authorization: await firma(aparato.endpoint, llaves, contacto), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: String(ESPERA[aviso.grupo] ?? 3600), Urgency: 'high' },
      });
      await r.body?.cancel();
      if (r.ok) return 'ok';
      if (r.status === 404 || r.status === 410) return 'caido';
      if (r.status < 500 && r.status !== 429) { console.error(`aviso rechazado: ${new URL(aparato.endpoint).host} ${r.status}`); return 'falla'; }
    } catch (e) { console.error(`aviso sin respuesta: ${new URL(aparato.endpoint).host} ${e.name}`); }
    if (!i) await new Promise((ok) => setTimeout(ok, 1000));
  }
  return 'falla';
}
