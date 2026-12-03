-- Juntar dos cuentas en una (solo si hace falta).
--
-- Cuándo: si al entrar con Google quedaron DOS usuarios en Authentication →
-- Users (uno con proveedor "email" y otro con "google") en vez de uno solo con
-- los dos. Normalmente Supabase los junta solo cuando el correo es el mismo,
-- así que primero revisa con la consulta 1.
--
-- Cómo: SQL Editor → New query → pega esto → cambia los dos correos de abajo
-- si hace falta → Run. Pasa todo lo de la cuenta vieja (correo y contraseña)
-- a la nueva (Google). No borra la cuenta vieja: queda vacía.

-- 1) Revisar: cuántos usuarios hay con ese correo y con qué proveedores.
select u.id, u.email, u.created_at,
       array_agg(i.provider) as proveedores
from auth.users u left join auth.identities i on i.user_id = u.id
group by u.id order by u.created_at;

-- 2) Juntar. Pon en vieja_id y nueva_id los id que muestra la consulta 1.
begin;
create temp table cuentas (vieja uuid, nueva uuid) on commit drop;
insert into cuentas values (
  '00000000-0000-0000-0000-000000000000',  -- vieja_id: la de correo y contraseña
  '00000000-0000-0000-0000-000000000000'   -- nueva_id: la de Google
);

-- El trigger al_guardar pone como dueño a quien está conectado; acá no hay
-- nadie conectado, así que se apaga mientras se mueven las filas.
alter table public.rutinas  disable trigger al_guardar;
alter table public.sesiones disable trigger al_guardar;
alter table public.series   disable trigger al_guardar;
alter table public.ajustes  disable trigger al_guardar;

-- servidor_en = ahora, para que los celulares bajen las filas movidas.
update public.rutinas  set user_id = c.nueva, servidor_en = clock_timestamp() from cuentas c where user_id = c.vieja;
update public.sesiones set user_id = c.nueva, servidor_en = clock_timestamp() from cuentas c where user_id = c.vieja;
update public.series   set user_id = c.nueva, servidor_en = clock_timestamp() from cuentas c where user_id = c.vieja;
-- Los ajustes usan el id del usuario como id de la fila. Si la cuenta nueva
-- ya tiene ajustes propios, se quedan esos.
update public.ajustes a set id = c.nueva, user_id = c.nueva, servidor_en = clock_timestamp()
from cuentas c
where a.user_id = c.vieja and not exists (select 1 from public.ajustes b where b.id = c.nueva);

alter table public.rutinas  enable trigger al_guardar;
alter table public.sesiones enable trigger al_guardar;
alter table public.series   enable trigger al_guardar;
alter table public.ajustes  enable trigger al_guardar;
commit;
