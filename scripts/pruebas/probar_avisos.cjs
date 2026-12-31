// Prueba el envío de notificaciones (supabase/functions/avisos/push.js) sin mandar nada a nadie:
// el cifrado con el ejemplo del RFC 8291 (apéndice A), la ida y vuelta, la firma y qué hace con cada respuesta.
// Uso: node scripts/pruebas/probar_avisos.cjs
const path = require('path'), assert = require('assert');
globalThis.crypto ??= require('crypto').webcrypto;
(async () => {
  const fs = require('fs'), src = fs.readFileSync(path.join(__dirname, '../../supabase/functions/avisos/push.js'), 'utf8');
  const { cifrar, crearLlaves, firma, mandar, aB64, deB64 } = await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));
  const P = { name: 'ECDH', namedCurve: 'P-256' }, ok = t => console.log('   ok     ' + t);
  const parDe = async (priv, pub) => { const b = deB64(pub), jwk = { kty: 'EC', crv: 'P-256', x: aB64(b.slice(1, 33)), y: aB64(b.slice(33)) };
    return { publicKey: await crypto.subtle.importKey('jwk', jwk, P, true, []), privateKey: await crypto.subtle.importKey('jwk', { ...jwk, d: priv }, P, true, ['deriveBits']) }; };

  const c = await cifrar('When I grow up, I want to be a watermelon',
    { p256dh: 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4', auth: 'BTBZMqHH6r4Tts7J_aSIgg' },
    { sal: deB64('DGv6ra1nlYgDCS1FRnbzlw'), par: await parDe('yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw', 'BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8') });
  assert.equal(aB64(c), 'DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN');
  ok('el cifrado da lo mismo que el ejemplo del RFC 8291');

  const ll = await crearLlaves(), t = Date.UTC(2026, 11, 31), f = await firma('https://web.push.apple.com/abc', ll, 'https://woodgym.fit', t);
  const [, jwt, k] = f.match(/^vapid t=([^,]+), k=(.+)$/), [h, p, s] = jwt.split('.');
  assert.equal(k, ll.publica); assert.deepEqual(JSON.parse(Buffer.from(p, 'base64url')), { aud: 'https://web.push.apple.com', exp: t / 1000 + 43200, sub: 'https://woodgym.fit' });
  const pub = await crypto.subtle.importKey('raw', deB64(k), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  assert(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pub, deB64(s), new TextEncoder().encode(`${h}.${p}`)));
  ok('la firma se comprueba con la llave pública y dura 12 horas');

  const cel = await crypto.subtle.generateKey(P, true, ['deriveBits']), ap = { endpoint: 'https://fcm.googleapis.com/fcm/send/x', p256dh: aB64(await crypto.subtle.exportKey('raw', cel.publicKey)), auth: aB64(crypto.getRandomValues(new Uint8Array(16))) };
  const av = { grupo: 'vivo', tipo: 'desc', titulo: 'Terminó tu descanso 💪', cuerpo: 'ñandú', aparatos: [ap] };
  for (const [estados, esperado, veces] of [[[201], 'ok', 1], [[410], 'caido', 1], [[404], 'caido', 1], [[403], 'falla', 1], [[503, 201], 'ok', 2], [[500, 500], 'falla', 2], [['corte', 201], 'ok', 2]]) {
    let n = 0, ult; const r = await mandar(av, ap, ll, 'https://woodgym.fit', async (u, o) => { ult = o; const e = estados[n++]; if (e === 'corte') throw new Error('red'); return new Response(null, { status: e }); });
    assert.equal(r, esperado); assert.equal(n, veces); assert.equal(ult.headers.TTL, '60'); assert(ult.body.length < 4096);
    assert(!Buffer.from(ult.body).includes('aparatos'));
  }
  ok('borra los celulares caídos, reintenta una vez y no insiste con un rechazo');

  // La función entera, con una base y un Google de mentira
  const { stripTypeScriptTypes } = require('module'), ts = fs.readFileSync(path.join(__dirname, '../../supabase/functions/avisos/index.ts'), 'utf8');
  const js = stripTypeScriptTypes(ts).replace(/^import 'jsr:.*$/m, '').replace("'./push.js'", `'data:text/javascript;base64,${Buffer.from(src).toString('base64')}'`);
  const base = { pase: 'p'.repeat(64), publica: null, privada: null }, rpcs = [], envios = [], real = globalThis.fetch; let atender, toca = [], direccion;
  globalThis.Deno = { env: { get: k => ({ SUPABASE_URL: 'https://x.supabase.co', SUPABASE_SECRET_KEYS: '{"default":"sb_secret_x"}' })[k] }, serve: f => { atender = f; } };
  globalThis.fetch = async (u, o) => {
    if (!String(u).startsWith('https://x.supabase.co/')) { envios.push(String(u)); return new Response(null, { status: /caido/.test(u) ? 410 : 201 }); }
    const n = String(u).split('/').pop(), c = JSON.parse(o.body); rpcs.push([n, c]); assert.equal(o.headers.apikey, 'sb_secret_x'); assert(!o.headers.Authorization);
    if (n === 'avisos_preparar' && c.publica && !base.publica) { Object.assign(base, { publica: c.publica, privada: c.privada }); direccion = c.direccion; }
    return Response.json(n === 'avisos_preparar' ? base : n === 'avisos_tomar' ? toca : null);
  };
  await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
  const pide = (m, h = {}) => atender(new Request('https://x.supabase.co/functions/v1/avisos', { method: m, headers: h }));
  let r = await pide('GET'); const dada = await r.json(); assert.equal(deB64(dada.publica).length, 65); assert.deepEqual(Object.keys(dada), ['publica']); assert.equal(direccion, 'https://x.supabase.co/functions/v1/avisos');
  toca = [{ ...av, aparatos: [ap, { ...ap, endpoint: 'https://web.push.apple.com/caido' }, { ...ap, p256dh: 'rota', endpoint: 'https://web.push.apple.com/rota' }] }];
  for (const h of [{}, { 'x-avisos-pase': 'malo' }, { 'x-avisos-pase': 'q'.repeat(64) }]) assert.equal((await pide('POST', h)).status, 401);
  assert(!rpcs.some(([n]) => n === 'avisos_tomar')); r = await pide('POST', { 'x-avisos-pase': base.pase });
  assert.deepEqual(await r.json(), { ok: 1, caido: 1, falla: 1 }); assert.deepEqual(rpcs.at(-1), ['avisos_caidos', { lista: ['https://web.push.apple.com/caido'] }]); assert.equal(envios.length, 2);
  globalThis.fetch = real; ok('la función crea sus llaves una vez, solo le hace caso a la base y una dirección rota no frena a las demás');

  // Lo que hace el celular al recibirla y al tocarla (app/sw.js), con un navegador de mentira: el de las pruebas no deja mostrar notificaciones
  const oye = {}, hay = []; let vent = [], abrio = null;
  const self = { location: { origin: 'https://woodgym.fit' }, addEventListener: (t, f) => { oye[t] = f; }, registration: { scope: 'https://woodgym.fit/', showNotification: async (t, o) => hay.push({ title: t, ...o, close() { hay.splice(hay.indexOf(this), 1); } }), getNotifications: async ({ tag }) => hay.filter(n => n.tag === tag) }, clients: { matchAll: async () => vent, openWindow: async u => { abrio = u; } } };
  new Function('self', 'caches', fs.readFileSync(path.join(__dirname, '../../app/sw.js'), 'utf8'))(self, {});
  const pasa = async (t, e) => { let p; oye[t]({ ...e, waitUntil: x => { p = x; } }); await p; }, llega = d => pasa('push', { data: { json: () => JSON.parse(d) } });
  await llega(JSON.stringify({ grupo: 'plan', titulo: 'Hoy toca Pierna', cuerpo: '6 ejercicios', ruta: 'plan' })); assert.deepEqual([hay[0].title, hay[0].body, hay[0].data.ruta], ['Hoy toca Pierna', '6 ejercicios', 'plan']);
  await llega('roto'); assert.equal(hay[1].title, 'Woodgym'); await pasa('push', { data: null }); assert.equal(hay.length, 3);
  const mia = { url: 'https://woodgym.fit/', visibilityState: 'visible', focus: async () => { mia.foco = true; }, postMessage: m => { mia.dijo = m; } }, prueba = { ...mia, url: 'https://woodgym.fit/pr/9/' };
  const n0 = hay.length; vent = [prueba]; await llega('{"grupo":"vivo"}'); assert.equal(hay.length, n0 + 1); vent = [mia]; await llega('{"grupo":"vivo"}'); assert.equal(hay.filter(n => n.tag === 'vivo').length, 0);
  const toca1 = () => pasa('notificationclick', { notification: { data: { ruta: 'plan' }, close() {} } });
  await toca1(); assert.deepEqual([mia.foco, mia.dijo, abrio], [true, { abrir: 'plan' }, null]); vent = [prueba]; await toca1(); assert.equal(abrio, './?abrir=plan');
  ok('el celular la muestra, tocarla abre la app, y con la app a la vista el descanso no se repite');
  console.log('AVISOS OK');
})().catch(e => { console.log('   FALLA  ' + e.message); process.exit(1); });
