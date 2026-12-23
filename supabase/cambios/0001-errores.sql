-- Cambio 1: registro de errores de la app. Pegar completo en Supabase → SQL Editor → Run.
-- Se puede correr más de una vez. No toca los datos que ya existen.
begin;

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

insert into public.cambios_base (numero, nombre) values (1, 'errores') on conflict (numero) do nothing;
commit;
