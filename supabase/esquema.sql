-- Esquema de la App GYM en Supabase.
--
-- Cómo se usa: en Supabase, SQL Editor → New query → pegar este archivo
-- completo → Run. Se puede correr más de una vez sin romper nada.
--
-- Idea general:
-- - Cada fila tiene dueño (user_id). Nadie ve ni toca filas de otro usuario
--   (Row Level Security). Por eso la clave pública (anon / publishable) puede
--   ir en el celular sin riesgo: sin sesión iniciada no se lee nada.
-- - Los id los crea el celular (uuid), así una serie anotada sin señal ya
--   tiene su id definitivo y se puede subir más tarde sin duplicarse.
-- - Nada se borra de verdad: se marca borrado = true, para que el borrado
--   también llegue a los otros aparatos.
-- - actualizado_en lo pone el celular (cuándo cambió el dato).
--   servidor_en lo pone la base (cuándo llegó). El celular baja "lo que llegó
--   después de mi última bajada" usando servidor_en.
-- - Si llegan dos versiones de la misma fila, gana la de actualizado_en más
--   nuevo (la más reciente según quien la editó).

-- ---------------------------------------------------------------------------
-- Funciones comunes
-- ---------------------------------------------------------------------------

create or replace function public.gym_al_guardar()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  -- El dueño siempre es quien está conectado; no se puede escribir a nombre de otro.
  new.user_id := auth.uid();
  if tg_op = 'UPDATE' then
    -- Una versión más vieja que llega tarde no pisa a la más nueva.
    if new.actualizado_en < old.actualizado_en then
      return null;
    end if;
    new.creado_en := old.creado_en;
  end if;
  new.servidor_en := clock_timestamp();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Rutinas: cada día de entrenamiento que arma el usuario en Editar.
-- Los slots (con sus alternativas A/B/C) van en un solo campo JSON porque
-- siempre se leen y se editan juntos.
-- ---------------------------------------------------------------------------

create table if not exists public.rutinas (
  id             uuid primary key,
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nombre         text not null,
  orden          integer not null default 0,          -- posición en la rotación
  slots          jsonb not null default '[]'::jsonb,
  borrado        boolean not null default false,
  creado_en      timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  servidor_en    timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Sesiones: cada vez que se entrena.
-- ---------------------------------------------------------------------------

create table if not exists public.sesiones (
  id             uuid primary key,
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  rutina_id      uuid,                                -- puede quedar null si se borra la rutina
  rutina_nombre  text,                                -- copia del nombre, por si la rutina cambia
  inicio         timestamptz not null default now(),
  fin            timestamptz,
  notas          text,
  borrado        boolean not null default false,
  creado_en      timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  servidor_en    timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Series: el registro en sí. Una fila por serie hecha.
-- ---------------------------------------------------------------------------

create table if not exists public.series (
  id             uuid primary key,
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  sesion_id      uuid not null,
  ejercicio_id   text not null,                       -- id de data/ejercicios.json
  slot_id        text,                                -- slot de la rutina (null si se agregó suelto)
  opcion         text check (opcion in ('A', 'B', 'C')),
  posicion       smallint,                            -- en qué lugar de la sesión se hizo el ejercicio (1º, 2º...)
  numero         smallint not null,                   -- número de serie dentro del ejercicio (1, 2, 3...)
  peso           numeric(6, 2) check (peso >= 0),
  unidad         text not null default 'kg' check (unidad in ('kg', 'lb')),
  reps           smallint check (reps >= 0),
  rir            smallint check (rir between 0 and 10),
  drop_de        uuid,                                -- si es un drop set, la serie de la que sale
  biserie_con    text,                                -- slot con el que va en biserie, si aplica
  aviso_orden    text,                                -- advertencia de orden aceptada, si la hubo
  hecha_en       timestamptz not null default now(),
  borrado        boolean not null default false,
  creado_en      timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  servidor_en    timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Ajustes: una fila por usuario (metas semanales por músculo, unidades, etc.).
-- ---------------------------------------------------------------------------

create table if not exists public.ajustes (
  id             uuid primary key,                    -- el celular usa el mismo id que el usuario
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  datos          jsonb not null default '{}'::jsonb,
  borrado        boolean not null default false,
  creado_en      timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  servidor_en    timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Índices: bajar cambios por usuario y buscar la sesión anterior de un ejercicio.
-- ---------------------------------------------------------------------------

create index if not exists rutinas_cambios  on public.rutinas  (user_id, servidor_en);
create index if not exists sesiones_cambios on public.sesiones (user_id, servidor_en);
create index if not exists series_cambios   on public.series   (user_id, servidor_en);
create index if not exists ajustes_cambios  on public.ajustes  (user_id, servidor_en);
create index if not exists series_ejercicio on public.series   (user_id, ejercicio_id, hecha_en desc);
create index if not exists series_sesion    on public.series   (sesion_id);

-- ---------------------------------------------------------------------------
-- Triggers y permisos (Row Level Security), iguales para las cuatro tablas.
-- ---------------------------------------------------------------------------

do $$
declare
  t text;
begin
  foreach t in array array['rutinas', 'sesiones', 'series', 'ajustes'] loop
    execute format('drop trigger if exists al_guardar on public.%I', t);
    execute format(
      'create trigger al_guardar before insert or update on public.%I
         for each row execute function public.gym_al_guardar()', t);

    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists solo_dueno on public.%I', t);
    execute format(
      'create policy solo_dueno on public.%I for all to authenticated
         using (user_id = (select auth.uid()))
         with check (user_id = (select auth.uid()))', t);

    -- Sin sesión iniciada no hay acceso. Borrar de verdad tampoco: se usa borrado = true.
    execute format('revoke all on public.%I from anon', t);
    execute format('revoke delete, truncate on public.%I from authenticated', t);
    execute format('grant select, insert, update on public.%I to authenticated', t);
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Ajustes de la app (para todos los usuarios) y administradores.
-- Hoy guarda el color del muñeco a carga máxima. Todos lo leen (también sin
-- cuenta); solo un administrador lo cambia.
-- Para hacerte administrador, corre UNA vez en el SQL Editor, con tu correo:
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'TU_CORREO' on conflict do nothing;
-- (El correo no va en este archivo: el repo es público.)
-- ---------------------------------------------------------------------------

create table if not exists public.admins (
  user_id  uuid primary key references auth.users (id) on delete cascade,
  creado_en timestamptz not null default now()
);
alter table public.admins enable row level security;
drop policy if exists ver_el_propio on public.admins;
-- Cada uno solo puede ver si él mismo es administrador; nadie se agrega desde la app.
create policy ver_el_propio on public.admins for select to authenticated
  using (user_id = (select auth.uid()));
revoke all on public.admins from anon, authenticated;
grant select on public.admins to authenticated;

create or replace function public.es_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

create table if not exists public.config_app (
  id             text primary key default 'app',
  datos          jsonb not null default '{}'::jsonb,
  actualizado_en timestamptz not null default now()
);
alter table public.config_app enable row level security;
drop policy if exists leer_todos on public.config_app;
drop policy if exists admin_crea on public.config_app;
drop policy if exists admin_cambia on public.config_app;
create policy leer_todos on public.config_app for select to anon, authenticated using (true);
create policy admin_crea on public.config_app for insert to authenticated with check ((select public.es_admin()));
create policy admin_cambia on public.config_app for update to authenticated
  using ((select public.es_admin())) with check ((select public.es_admin()));
revoke all on public.config_app from anon, authenticated;
grant select on public.config_app to anon, authenticated;
grant insert, update on public.config_app to authenticated;

-- ---------------------------------------------------------------------------
-- Comentarios sobre la app (burbuja flotante, Italo 2026-12-03).
-- Cualquier usuario con cuenta deja comentarios; solo ve los suyos. Los
-- administradores (tabla admins) ven todos y los marcan como resueltos.
-- Si el comentario va sobre un punto marcado, guarda dónde: x e y son la
-- fracción del ancho y del alto de la pantalla (0 a 1); vista guarda la
-- pestaña, la ventana abierta y el desplazamiento para volver a ese punto.
-- El dueño y el correo los pone la base (no se pueden falsear desde la app).
-- ---------------------------------------------------------------------------

create table if not exists public.comentarios (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  email     text,
  texto     text not null check (char_length(texto) between 1 and 2000),
  pantalla  text,
  vista     jsonb not null default '{}'::jsonb,
  x         real,
  y         real,
  elemento  text,
  version   text,
  hecho_en  timestamptz,
  creado_en timestamptz not null default now(),
  resuelto  boolean not null default false
);
create index if not exists comentarios_creado on public.comentarios (creado_en desc);
-- Respuesta a quien comentó (la escribe un administrador o la cuenta de Claude; la ve el dueño).
alter table public.comentarios add column if not exists respuesta text
  check (respuesta is null or char_length(respuesta) <= 2000);
alter table public.comentarios add column if not exists respondido_en timestamptz;

create or replace function public.comentario_dueno()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.user_id := auth.uid();
  new.email := auth.jwt() ->> 'email';
  new.creado_en := now();
  new.resuelto := false;
  return new;
end;
$$;
drop trigger if exists comentario_dueno on public.comentarios;
create trigger comentario_dueno before insert on public.comentarios
  for each row execute function public.comentario_dueno();

-- La fecha de la respuesta la pone la base, no la app.
create or replace function public.comentario_respuesta()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.respuesta is distinct from old.respuesta then
    new.respuesta := nullif(btrim(new.respuesta), '');
    new.respondido_en := case when new.respuesta is null then null else now() end;
  end if;
  return new;
end;
$$;
drop trigger if exists comentario_respuesta on public.comentarios;
create trigger comentario_respuesta before update on public.comentarios
  for each row execute function public.comentario_respuesta();

alter table public.comentarios enable row level security;
drop policy if exists deja_el_suyo on public.comentarios;
drop policy if exists ve_el_suyo_o_admin on public.comentarios;
drop policy if exists admin_resuelve on public.comentarios;
create policy deja_el_suyo on public.comentarios for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy ve_el_suyo_o_admin on public.comentarios for select to authenticated
  using (user_id = (select auth.uid()) or (select public.es_admin()));
create policy admin_resuelve on public.comentarios for update to authenticated
  using ((select public.es_admin())) with check ((select public.es_admin()));
revoke all on public.comentarios from anon, authenticated;
grant select, insert on public.comentarios to authenticated;
grant update (resuelto, respuesta) on public.comentarios to authenticated;

-- ---------------------------------------------------------------------------
-- Cuenta de Claude para los comentarios (u otra herramienta que los revise).
-- Es un usuario normal de Supabase Auth que además está en esta tabla: puede
-- LEER todos los comentarios, RESPONDERLOS y marcarlos como resueltos, y nada
-- más (no ve series, rutinas ni ajustes de nadie, ni cambia el texto de un
-- comentario). Se agrega una vez en el SQL Editor, con el correo de esa cuenta:
--   insert into public.lectores_comentarios (user_id)
--   select id from auth.users where email = 'CORREO_LECTOR' on conflict do nothing;
-- Pasos completos en supabase/LEEME.md › Cuenta de Claude para los comentarios.
-- ---------------------------------------------------------------------------

create table if not exists public.lectores_comentarios (
  user_id   uuid primary key references auth.users (id) on delete cascade,
  creado_en timestamptz not null default now()
);
alter table public.lectores_comentarios enable row level security;
-- Sin políticas: nadie la lee ni la cambia desde la app; solo el SQL Editor.
revoke all on public.lectores_comentarios from anon, authenticated;

create or replace function public.es_lector_comentarios()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.lectores_comentarios where user_id = auth.uid());
$$;

drop policy if exists lector_lee on public.comentarios;
drop policy if exists lector_responde on public.comentarios;
create policy lector_lee on public.comentarios for select to authenticated
  using ((select public.es_lector_comentarios()));
-- Solo puede tocar resuelto y respuesta (ver los grant de arriba).
create policy lector_responde on public.comentarios for update to authenticated
  using ((select public.es_lector_comentarios())) with check ((select public.es_lector_comentarios()));

-- ---------------------------------------------------------------------------
-- Borrar mi cuenta (2026-12-05). Lo pide la ley de datos y lo exigen Google
-- Play y App Store: cada usuario puede borrar su cuenta desde la app.
-- Borra el usuario de Supabase Auth; sus rutinas, sesiones, series, ajustes y
-- comentarios se van con él (on delete cascade). Solo puede borrarse a sí
-- mismo: la función usa auth.uid(), no recibe ningún id.
-- ---------------------------------------------------------------------------

create or replace function public.borrar_mi_cuenta()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'No hay sesión iniciada';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;
revoke all on function public.borrar_mi_cuenta() from public, anon;
grant execute on function public.borrar_mi_cuenta() to authenticated;

-- ---------------------------------------------------------------------------
-- Métricas de uso para administradores (2026-12-05, fase 1 del lanzamiento).
-- Solo números agregados por semana, nunca datos de una persona:
--   cuentas_nuevas    cuentas creadas esa semana
--   activos           personas con al menos una sesión esa semana
--   sesiones          sesiones registradas esa semana
--   siguen_4_semanas  de las cuentas creadas esa semana, cuántas entrenaron
--                     4 semanas después (null si esa semana todavía no llega)
-- Semanas de lunes a domingo, hora de Chile. Solo la puede usar un administrador.
-- ---------------------------------------------------------------------------

create or replace function public.metricas_uso(semanas integer default 12)
returns table (semana date, cuentas_nuevas bigint, activos bigint, sesiones bigint, siguen_4_semanas bigint)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  hoy date := date_trunc('week', now() at time zone 'America/Santiago')::date;
begin
  if not public.es_admin() then
    raise exception 'Solo administradores';
  end if;
  return query
  with s as (
    select date_trunc('week', x.inicio at time zone 'America/Santiago')::date as sem, x.user_id as uid
    from public.sesiones x where not x.borrado
  ), u as (
    select a.id as uid, date_trunc('week', a.created_at at time zone 'America/Santiago')::date as sem
    from auth.users a
  ), w as (
    select (hoy - 7 * g)::date as sem from generate_series(0, least(greatest(semanas, 1), 104) - 1) g
  )
  select w.sem,
    (select count(*) from u where u.sem = w.sem),
    (select count(distinct s.uid) from s where s.sem = w.sem),
    (select count(*) from s where s.sem = w.sem),
    case when w.sem + 28 > hoy then null else
      (select count(*) from u where u.sem = w.sem
         and exists (select 1 from s where s.uid = u.uid and s.sem = w.sem + 28)) end
  from w
  order by w.sem desc;
end;
$$;
revoke all on function public.metricas_uso(integer) from public, anon;
grant execute on function public.metricas_uso(integer) to authenticated;

-- ---------------------------------------------------------------------------
-- Cuentas Pro (2026-12-05, base para cobrar; todavía no se cobra).
-- Una fila por usuario con plan pagado o regalado. La app solo la LEE (cada
-- uno la suya). Nadie la escribe desde la app: la llenan el SQL Editor (para
-- regalar Pro a testers) y, más adelante, el aviso de pago de Flow o de las
-- tiendas, desde el servidor. Así nadie se marca Pro a sí mismo.
-- Regalar Pro a alguien (en el SQL Editor, con su correo):
--   insert into public.suscripciones (user_id, estado, fuente, hasta)
--   select id, 'activa', 'manual', null from auth.users where email = 'CORREO'
--   on conflict (user_id) do update set estado = 'activa', fuente = 'manual', hasta = null;
-- ---------------------------------------------------------------------------

create table if not exists public.suscripciones (
  user_id        uuid primary key references auth.users (id) on delete cascade,
  plan           text not null default 'pro' check (plan in ('pro')),
  estado         text not null check (estado in ('prueba', 'activa', 'cancelada', 'vencida')),
  fuente         text not null check (fuente in ('manual', 'flow', 'mercado_pago', 'google_play', 'app_store')),
  hasta          timestamptz,                         -- null = sin fecha de término
  referencia     text,                                -- id del pago o de la suscripción en la pasarela
  actualizado_en timestamptz not null default now()
);
alter table public.suscripciones enable row level security;
drop policy if exists ve_la_suya on public.suscripciones;
create policy ve_la_suya on public.suscripciones for select to authenticated
  using (user_id = (select auth.uid()));
revoke all on public.suscripciones from anon, authenticated;
grant select on public.suscripciones to authenticated;

create or replace function public.es_pro()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.suscripciones
    where user_id = auth.uid() and estado in ('prueba', 'activa') and (hasta is null or hasta > now())
  );
$$;
revoke all on function public.es_pro() from public, anon;
grant execute on function public.es_pro() to authenticated;

-- ---------------------------------------------------------------------------
-- Qué cambios de supabase/cambios/ ya se corrieron en esta base (2026-12-23).
-- Solo se mira desde el SQL Editor: select * from cambios_base order by numero;
-- ---------------------------------------------------------------------------

create table if not exists public.cambios_base (
  numero    integer primary key,
  nombre    text not null,
  corrido_en timestamptz not null default now()
);
alter table public.cambios_base enable row level security;
revoke all on public.cambios_base from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Errores de la app (Franco, 2026-12-22): para enterarse de lo que falla en
-- los celulares. Sin dueño a propósito: no se guarda quién fue. Los iguales se
-- juntan en una fila con cuántas veces pasó. Se escribe solo con la función
-- anotar_error (hay que tener cuenta) y solo un administrador los lee.
-- Se borran a los 90 días y nunca hay más de 500, para no llenar el plan gratis.
-- ---------------------------------------------------------------------------

create table if not exists public.errores (
  huella     text primary key,                        -- resumen del error: junta los iguales
  mensaje    text not null check (char_length(mensaje) <= 300),
  lugar      text not null default '' check (char_length(lugar) <= 400),
  version    text not null default '' check (char_length(version) <= 60),
  pantalla   text not null default '' check (char_length(pantalla) <= 60),
  aparato    text not null default '' check (char_length(aparato) <= 60),
  veces      integer not null default 1,
  primero_en timestamptz not null default now(),
  ultimo_en  timestamptz not null default now()
);
create index if not exists errores_ultimo on public.errores (ultimo_en desc);
alter table public.errores enable row level security;
drop policy if exists admin_lee on public.errores;
create policy admin_lee on public.errores for select to authenticated using ((select public.es_admin()));
revoke all on public.errores from anon, authenticated;
grant select on public.errores to authenticated;

create or replace function public.anotar_error(mensaje text, lugar text default '', version text default '',
  pantalla text default '', aparato text default '', veces integer default 1)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  m text := left(btrim(coalesce(anotar_error.mensaje, '')), 300);
  l text := left(coalesce(anotar_error.lugar, ''), 400);
  v text := left(coalesce(anotar_error.version, ''), 60);
  p text := left(coalesce(anotar_error.pantalla, ''), 60);
  a text := left(coalesce(anotar_error.aparato, ''), 60);
  n integer := least(greatest(coalesce(anotar_error.veces, 1), 1), 1000);
begin
  if auth.uid() is null then
    raise exception 'No hay sesión iniciada';
  end if;
  if m = '' then return; end if;
  insert into public.errores as e (huella, mensaje, lugar, version, pantalla, aparato, veces)
  values (md5(jsonb_build_array(m, l, v, p, a)::text), m, l, v, p, a, n)
  on conflict (huella) do update set veces = least(e.veces::bigint + excluded.veces, 1000000)::integer, ultimo_en = now();
  delete from public.errores e where e.ultimo_en < now() - interval '90 days'
    or e.huella in (select x.huella from public.errores x order by x.ultimo_en desc, x.huella offset 500);
end;
$$;
revoke all on function public.anotar_error(text, text, text, text, text, integer) from public, anon;
grant execute on function public.anotar_error(text, text, text, text, text, integer) to authenticated;

-- ---------------------------------------------------------------------------
-- Fotos de progreso del físico (Francois, 2026-12-31). Un espacio privado: sin
-- dirección pública, solo JPG y hasta 2 MB cada una. Cada archivo va en la
-- carpeta de su cuenta (<cuenta>/<foto>.jpg) y las reglas dejan ver, subir,
-- cambiar y borrar solo lo de esa carpeta. Ni los administradores de la app
-- las ven. El tope de fotos por persona cuida el gratis: 1 GB para todos.
-- Los archivos se borran con la API, no con SQL: borrar la fila deja el archivo.
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fisico', 'fisico', false, 2097152, array['image/jpeg'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.fisico_cabe() returns boolean
language sql stable security definer set search_path = ''
as $$ select count(*) < 1000 from storage.objects o where o.bucket_id = 'fisico' and o.name like (select auth.uid())::text || '/%' $$;
revoke all on function public.fisico_cabe() from public, anon;
grant execute on function public.fisico_cabe() to authenticated;

drop policy if exists fisico_ve on storage.objects;
create policy fisico_ve on storage.objects for select to authenticated
  using (bucket_id = 'fisico' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists fisico_sube on storage.objects;
create policy fisico_sube on storage.objects for insert to authenticated
  with check (bucket_id = 'fisico' and (storage.foldername(name))[1] = (select auth.uid())::text and (select public.fisico_cabe()));
drop policy if exists fisico_cambia on storage.objects;
create policy fisico_cambia on storage.objects for update to authenticated
  using (bucket_id = 'fisico' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'fisico' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists fisico_borra on storage.objects;
create policy fisico_borra on storage.objects for delete to authenticated
  using (bucket_id = 'fisico' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Este archivo ya incluye los cambios numerados hasta acá
insert into public.cambios_base (numero, nombre) values (1, 'errores'), (2, 'fotos-fisico') on conflict (numero) do nothing;
