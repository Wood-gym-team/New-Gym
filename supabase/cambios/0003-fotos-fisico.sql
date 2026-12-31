-- Cambio 3: fotos de progreso en la nube, privadas. Pegar completo en Supabase → SQL Editor → Run.
-- Se puede correr más de una vez. No toca los datos que ya existen.
begin;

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

insert into public.cambios_base (numero, nombre) values (3, 'fotos-fisico') on conflict (numero) do nothing;
commit;
