-- Cambio 2: notificaciones al celular. Pegar completo en Supabase → SQL Editor → Run.
-- Se puede correr más de una vez. No toca los datos que ya existen.
begin;

-- ---------------------------------------------------------------------------
-- Notificaciones al celular (Francois, 2026-12-31; ver docs/notificaciones.md).
-- La app calcula los próximos avisos, porque sabe el plan, y los deja acá con su hora. La base solo
-- mira si hay uno que toca y si sigue siendo cierto (por ejemplo, que no haya entrenado ya), y le
-- pide a la función supabase/functions/avisos que lo mande. Los celulares no leen estas tablas:
-- todo pasa por las funciones de abajo.
-- ---------------------------------------------------------------------------

-- Los celulares y computadores donde cada persona prendió las notificaciones. La dirección la da Google, Apple, Mozilla o Microsoft.
create table if not exists public.avisos_aparatos (
  endpoint  text primary key check (char_length(endpoint) <= 1000),
  user_id   uuid not null references auth.users (id) on delete cascade,
  p256dh    text not null check (char_length(p256dh) <= 120),
  auth      text not null check (char_length(auth) <= 40),
  visto_en  timestamptz not null default now()
);
create index if not exists avisos_aparatos_usuario on public.avisos_aparatos (user_id);

-- Los avisos por mandar. grupo: plan (uno al día como máximo), vivo (termina un descanso o un cardio) o prueba.
-- Condiciones, todas opcionales: días entrenados desde cuenta_desde, entre minimo y maximo; y no haber entrenado desde sin_entrenar_desde.
create table if not exists public.avisos (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references auth.users (id) on delete cascade,
  grupo      text not null check (grupo in ('plan', 'vivo', 'prueba')),
  tipo       text not null check (char_length(tipo) <= 20),
  cuando     timestamptz not null,
  titulo     text not null check (char_length(titulo) between 1 and 80),
  cuerpo     text not null default '' check (char_length(cuerpo) <= 240),
  ruta       text not null default '' check (char_length(ruta) <= 20),
  zona       text not null default 'UTC',
  cuenta_desde       date,
  minimo             smallint,
  maximo             smallint,
  sin_entrenar_desde date
);
create index if not exists avisos_cuando on public.avisos (cuando);
create index if not exists avisos_usuario on public.avisos (user_id, grupo);

-- Qué día se le mandó el último aviso del plan a cada persona: nunca más de uno al día.
create table if not exists public.avisos_ultimo (
  user_id uuid primary key references auth.users (id) on delete cascade,
  dia     date not null
);

-- Las llaves con que se firman los avisos: las crea sola la función la primera vez. Una sola fila.
create table if not exists public.avisos_llaves (
  unica    boolean primary key default true check (unica),
  pase     text not null,                       -- con esto la base le demuestra a la función que es ella
  publica  text,
  privada  text,
  direccion text
);
insert into public.avisos_llaves (pase) values (replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')) on conflict (unica) do nothing;

do $$
declare t text;
begin
  foreach t in array array['avisos_aparatos', 'avisos', 'avisos_ultimo', 'avisos_llaves'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;

-- Guarda este celular a nombre de quien está conectado. Si antes lo usó otra cuenta, deja de ser de ella. Solo se aceptan
-- las direcciones de los servicios de notificaciones de los navegadores: la función no le escribe a ninguna otra.
create or replace function public.guardar_aparato(endpoint text, p256dh text, auth text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare yo uuid := auth.uid();
begin
  if yo is null then raise exception 'No hay sesión iniciada'; end if;
  if guardar_aparato.endpoint !~ '^https://(fcm\.googleapis\.com|[a-z0-9-]+\.google\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com)/[^\s@]+$'
    or guardar_aparato.p256dh !~ '^[A-Za-z0-9_-]{80,100}$' or guardar_aparato.auth !~ '^[A-Za-z0-9_-]{20,30}$' then
    raise exception 'Dirección de notificaciones no válida';
  end if;
  insert into public.avisos_aparatos as a (endpoint, user_id, p256dh, auth)
  values (guardar_aparato.endpoint, yo, guardar_aparato.p256dh, guardar_aparato.auth)
  on conflict on constraint avisos_aparatos_pkey do update set user_id = yo, p256dh = excluded.p256dh, auth = excluded.auth, visto_en = now();
  delete from public.avisos_aparatos a where a.user_id = yo and a.endpoint in
    (select x.endpoint from public.avisos_aparatos x where x.user_id = yo order by x.visto_en desc, x.endpoint offset 10);
end;
$$;

create or replace function public.quitar_aparato(endpoint text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'No hay sesión iniciada'; end if;
  delete from public.avisos_aparatos a where a.user_id = auth.uid() and a.endpoint = quitar_aparato.endpoint;
  -- sin ningún celular prendido no queda nada por mandar
  if not exists (select 1 from public.avisos_aparatos a where a.user_id = auth.uid()) then
    delete from public.avisos v where v.user_id = auth.uid();
  end if;
end;
$$;

-- Reemplaza de una vez todos los avisos de un grupo de la persona. Devuelve cuántos quedaron.
create or replace function public.guardar_avisos(lista jsonb, grupo text default 'plan')
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare yo uuid := auth.uid(); n integer; z text;
begin
  if yo is null then raise exception 'No hay sesión iniciada'; end if;
  if guardar_avisos.grupo is null or guardar_avisos.grupo not in ('plan', 'vivo', 'prueba') or jsonb_typeof(lista) is distinct from 'array' or jsonb_array_length(lista) > 60 then
    raise exception 'Lista de avisos no válida';
  end if;
  z := coalesce(lista -> 0 ->> 'zona', 'UTC');
  begin perform now() at time zone z; exception when others then z := 'UTC'; end;
  -- de a uno por persona: dos celulares a la vez no dejan los avisos repetidos
  perform pg_advisory_xact_lock(hashtextextended('avisos' || yo, 0));
  delete from public.avisos a where a.user_id = yo and a.grupo = guardar_avisos.grupo;
  if not exists (select 1 from public.avisos_aparatos a where a.user_id = yo) then return 0; end if;
  insert into public.avisos (user_id, grupo, tipo, cuando, titulo, cuerpo, ruta, zona, cuenta_desde, minimo, maximo, sin_entrenar_desde)
  select yo, guardar_avisos.grupo, left(x.tipo, 20), x.cuando, left(x.titulo, 80), left(coalesce(x.cuerpo, ''), 240), left(coalesce(x.ruta, ''), 20), z,
    x.cuenta_desde, x.minimo, x.maximo, x.sin_entrenar_desde
  from jsonb_to_recordset(lista) as x (tipo text, cuando timestamptz, titulo text, cuerpo text, ruta text, cuenta_desde date, minimo smallint, maximo smallint, sin_entrenar_desde date)
  where x.tipo is not null and x.titulo <> '' and x.cuando between now() - interval '1 minute' and now() + interval '60 days';
  get diagnostics n = row_count;
  return n;
end;
$$;

-- Días distintos que entrenó desde una fecha. Un entrenamiento cuenta en el día en que partió, igual que en la app (calcActividad).
create or replace function public.avisos_dias(quien uuid, desde date, zona text)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select count(distinct (s.partio at time zone avisos_dias.zona)::date)::integer
  from (select min(x.hecha_en) as partio from public.series x
        where x.user_id = quien and not x.borrado and x.drop_de is null and x.hecha_en >= desde::timestamp at time zone avisos_dias.zona - interval '1 day'
        group by x.sesion_id) s
  where s.partio >= desde::timestamp at time zone avisos_dias.zona;
$$;

-- Saca los avisos que ya tocan y devuelve solo los que siguen siendo ciertos, con los celulares a donde van. Solo la usa la función.
-- Un aviso atrasado no sirve: el del plan se bota a las 3 horas y el de un descanso, a los 2 minutos.
create or replace function public.avisos_tomar()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare a public.avisos; r jsonb := '[]'; hoy date; ds jsonb;
begin
  for a in
    with toca as (select v.id from public.avisos v where v.cuando <= now() + interval '4 seconds' order by v.cuando limit 500 for update skip locked),
      saca as (delete from public.avisos v using toca where v.id = toca.id returning v.*)
    select * from saca order by cuando, id
  loop
    if a.cuando < now() - (case when a.grupo = 'plan' then interval '3 hours' else interval '2 minutes' end) then continue; end if;
    if a.sin_entrenar_desde is not null and public.avisos_dias(a.user_id, a.sin_entrenar_desde, a.zona) > 0 then continue; end if;
    if a.cuenta_desde is not null and public.avisos_dias(a.user_id, a.cuenta_desde, a.zona) not between coalesce(a.minimo, 0) and coalesce(a.maximo, 32767) then continue; end if;
    select jsonb_agg(jsonb_build_object('endpoint', d.endpoint, 'p256dh', d.p256dh, 'auth', d.auth)) into ds from public.avisos_aparatos d where d.user_id = a.user_id;
    if ds is null then continue; end if;
    if a.grupo = 'plan' then
      hoy := (now() at time zone a.zona)::date;
      insert into public.avisos_ultimo as u (user_id, dia) values (a.user_id, hoy) on conflict (user_id) do update set dia = excluded.dia where u.dia < excluded.dia;
      if not found then continue; end if;
    end if;
    r := r || jsonb_build_object('grupo', a.grupo, 'tipo', a.tipo, 'titulo', a.titulo, 'cuerpo', a.cuerpo, 'ruta', a.ruta, 'aparatos', ds);
  end loop;
  return r;
end;
$$;

-- Los celulares que ya no reciben (se borró la app o se quitó el permiso)
create or replace function public.avisos_caidos(lista text[])
returns void
language sql
security definer
set search_path = public
as $$ delete from public.avisos_aparatos a where a.endpoint = any (lista); $$;

-- La función guarda acá sus llaves la primera vez; después devuelve siempre las mismas.
create or replace function public.avisos_preparar(publica text default null, privada text default null, direccion text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare r public.avisos_llaves;
begin
  if avisos_preparar.publica is not null and avisos_preparar.privada is not null and avisos_preparar.direccion ~ '^https://' then
    update public.avisos_llaves l set publica = avisos_preparar.publica, privada = avisos_preparar.privada, direccion = avisos_preparar.direccion where l.publica is null;
  end if;
  select * into r from public.avisos_llaves;
  return jsonb_build_object('pase', r.pase, 'publica', r.publica, 'privada', r.privada);
end;
$$;

-- Corre cada 10 segundos: si hay un aviso que toca, despierta a la función. Si no, no hace nada.
create or replace function public.avisos_tic()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare l public.avisos_llaves;
begin
  if not exists (select 1 from public.avisos v where v.cuando <= now() + interval '4 seconds') then return; end if;
  select * into l from public.avisos_llaves;
  if l.direccion is null or to_regnamespace('net') is null then return; end if;
  perform net.http_post(url := l.direccion, body := '{}'::jsonb, headers := jsonb_build_object('Content-Type', 'application/json', 'x-avisos-pase', l.pase), timeout_milliseconds := 20000);
end;
$$;

do $$
declare f text;
begin
  foreach f in array array['guardar_aparato(text, text, text)', 'quitar_aparato(text)', 'guardar_avisos(jsonb, text)'] loop
    execute 'revoke all on function public.' || f || ' from public, anon';
    execute 'grant execute on function public.' || f || ' to authenticated';
  end loop;
  foreach f in array array['avisos_dias(uuid, date, text)', 'avisos_tomar()', 'avisos_caidos(text[])', 'avisos_preparar(text, text, text)', 'avisos_tic()'] loop
    execute 'revoke all on function public.' || f || ' from public, anon, authenticated';
  end loop;
  grant execute on function public.avisos_tomar(), public.avisos_caidos(text[]), public.avisos_preparar(text, text, text) to service_role;
end $$;

-- El reloj. En un Postgres que no es Supabase estas dos extensiones no están: todo lo demás queda igual, pero nada se manda solo.
do $$
begin
  if (select count(*) from pg_available_extensions where name in ('pg_cron', 'pg_net')) = 2 then
    create extension if not exists pg_cron;
    create extension if not exists pg_net;
    perform cron.schedule('avisos', '10 seconds', 'select public.avisos_tic()');
    -- cada corrida queda anotada: sin esto la tabla crecería unas 8.600 filas al día
    perform cron.schedule('avisos-limpiar', '17 4 * * *', $c$delete from cron.job_run_details where end_time < now() - interval '1 day'$c$);
  end if;
end $$;

insert into public.cambios_base (numero, nombre) values (2, 'avisos') on conflict (numero) do nothing;
commit;
