-- Pruebas de permisos (las corre probar_permisos.sh). Ana y Beto son usuarios, Adm administra, Lec lee comentarios.
\set ana  '11111111-1111-1111-1111-111111111111'
\set beto '22222222-2222-2222-2222-222222222222'
insert into auth.users (id, email) values (:'ana', 'ana@prueba'), (:'beto', 'beto@prueba'),
  ('33333333-3333-3333-3333-333333333333', 'adm@prueba'), ('44444444-4444-4444-4444-444444444444', 'lec@prueba');
insert into public.admins values ('33333333-3333-3333-3333-333333333333');
insert into public.lectores_comentarios values ('44444444-4444-4444-4444-444444444444');
insert into public.suscripciones (user_id, estado, fuente) values (:'ana', 'activa', 'manual');

create schema prueba;
create table prueba.fallas (que text);
-- Corre algo como una persona (o sin cuenta) y devuelve el resultado: el valor, las filas tocadas o «rechazado».
create function prueba.como(quien text, orden text) returns text language plpgsql as $$
declare r text; n bigint; id uuid;
begin
  select u.id into id from auth.users u where u.email = quien || '@prueba';
  perform set_config('request.jwt.claims', case when id is null then '' else jsonb_build_object('sub', id, 'email', quien || '@prueba')::text end, true);
  execute format('set local role %I', case when id is null then 'anon' else 'authenticated' end);
  begin
    if orden ~* '^\s*select' then execute orden into r; else execute orden; get diagnostics n = row_count; r := n || ' filas'; end if;
  exception when insufficient_privilege or raise_exception then r := 'rechazado'; end;
  reset role; perform set_config('request.jwt.claims', '', true);
  return r;
end $$;
create function prueba.debe(que text, quien text, orden text, esperado text) returns text language plpgsql as $$
declare r text := prueba.como(quien, orden);
begin
  if r is not distinct from esperado then return '   ok     ' || que; end if;
  insert into prueba.fallas values (que);
  return format('   FALLA  %s: se esperaba «%s» y dio «%s»', que, esperado, r);
end $$;

-- Toda tabla de public, también las que se agreguen después
select case when count(*) = 0 then '   ok     todas las tablas tienen permisos por fila' else '   FALLA  tablas sin permisos por fila: ' || string_agg(relname, ', ') end
  from pg_class where relnamespace = 'public'::regnamespace and relkind in ('r', 'p') and not relrowsecurity;
insert into prueba.fallas select relname from pg_class where relnamespace = 'public'::regnamespace and relkind in ('r', 'p') and not relrowsecurity;
select case when count(*) = 0 then '   ok     sin cuenta no hay acceso a ninguna tabla (salvo leer config_app)' else '   FALLA  sin cuenta se puede: ' || string_agg(p || ' ' || relname, ', ') end
  from pg_class c cross join unnest(array['select', 'insert', 'update', 'delete', 'truncate']) p
  where relnamespace = 'public'::regnamespace and relkind in ('r', 'p', 'v', 'm') and has_table_privilege('anon', c.oid, p) and not (relname = 'config_app' and p = 'select');
insert into prueba.fallas select p || relname from pg_class c cross join unnest(array['select', 'insert', 'update', 'delete', 'truncate']) p
  where relnamespace = 'public'::regnamespace and relkind in ('r', 'p', 'v', 'm') and has_table_privilege('anon', c.oid, p) and not (relname = 'config_app' and p = 'select');

-- Datos de entrenamiento
create temp table casos (t text, crear text, cambiar text);
insert into casos values
  ('rutinas',  'insert into rutinas (id, user_id, nombre) values (%L, %L, ''x'')', 'nombre = ''robada'''),
  ('sesiones', 'insert into sesiones (id, user_id, notas) values (%L, %L, ''x'')', 'notas = ''robada'''),
  ('series',   'insert into series (id, user_id, sesion_id, ejercicio_id, numero) values (%L, %L, gen_random_uuid(), ''x'', 1)', 'reps = 1'),
  ('ajustes',  'insert into ajustes (id, user_id) values (%L, %L)', 'datos = ''{"a":1}''');
select prueba.debe(t || ': Ana crea lo suyo', 'ana', format(crear, md5(t)::uuid, :'ana'), '1 filas') from casos;
select prueba.debe(t || ': Ana lo ve', 'ana', format('select count(*) from %I', t), '1') from casos;
select prueba.debe(t || ': Beto no lo ve', 'beto', format('select count(*) from %I', t), '0') from casos;
select prueba.debe(t || ': el administrador tampoco', 'adm', format('select count(*) from %I', t), '0') from casos;
select prueba.debe(t || ': Beto no lo cambia', 'beto', format('update %I set %s, actualizado_en = now()', t, cambiar), '0 filas') from casos;
select prueba.debe(t || ': Beto no lo pisa subiendo el mismo id', 'beto', format(crear, md5(t)::uuid, :'beto') || format(' on conflict (id) do update set %s, actualizado_en = now()', cambiar), 'rechazado') from casos;
select prueba.debe(t || ': nadie borra de verdad', 'ana', format('delete from %I', t), 'rechazado') from casos;
select prueba.debe(t || ': lo de Beto a nombre de Ana queda como de Beto', 'beto', format(crear, md5(t || 'b')::uuid, :'ana'), '1 filas') from casos;
select prueba.debe(t || ': Ana sigue viendo solo lo suyo', 'ana', format('select count(*) from %I', t), '1') from casos;

-- Fotos de progreso (Storage): cada persona, solo su carpeta
select prueba.debe('fotos: Ana sube la suya', 'ana', format('insert into storage.objects (bucket_id, name) values (''fisico'', %L)', :'ana' || '/a.jpg'), '1 filas');
select prueba.debe('fotos: Ana la ve', 'ana', 'select count(*) from storage.objects', '1');
select prueba.debe('fotos: Beto no la ve', 'beto', 'select count(*) from storage.objects', '0');
select prueba.debe('fotos: el administrador tampoco', 'adm', 'select count(*) from storage.objects', '0');
select prueba.debe('fotos: sin cuenta tampoco', 'nadie', 'select count(*) from storage.objects', '0');
select prueba.debe('fotos: Beto no sube a la carpeta de Ana', 'beto', format('insert into storage.objects (bucket_id, name) values (''fisico'', %L)', :'ana' || '/b.jpg'), 'rechazado');
select prueba.debe('fotos: Beto no sube fuera de una carpeta', 'beto', 'insert into storage.objects (bucket_id, name) values (''fisico'', ''b.jpg'')', 'rechazado');
select prueba.debe('fotos: sin cuenta no se sube', 'nadie', format('insert into storage.objects (bucket_id, name) values (''fisico'', %L)', :'ana' || '/c.jpg'), 'rechazado');
select prueba.debe('fotos: Beto no la cambia', 'beto', 'update storage.objects set name = name', '0 filas');
select prueba.debe('fotos: Ana no la pasa a otra carpeta', 'ana', format('update storage.objects set name = %L', :'beto' || '/a.jpg'), 'rechazado');
select prueba.debe('fotos: Beto no la borra', 'beto', 'delete from storage.objects', '0 filas');
insert into storage.objects (bucket_id, name) select 'fisico', :'ana' || '/' || n || '.jpg' from generate_series(1, 999) n;
select prueba.debe('fotos: Ana llega al tope', 'ana', format('insert into storage.objects (bucket_id, name) values (''fisico'', %L)', :'ana' || '/mas.jpg'), 'rechazado');
select prueba.debe('fotos: el tope de Ana no frena a Beto', 'beto', format('insert into storage.objects (bucket_id, name) values (''fisico'', %L)', :'beto' || '/a.jpg'), '1 filas');
select prueba.debe('fotos: Ana borra las suyas', 'ana', 'delete from storage.objects', '1000 filas');
select case when not public then '   ok     fotos: el espacio es privado' else '   FALLA  el espacio de fotos es público' end from storage.buckets where id = 'fisico';
insert into prueba.fallas select 'fotos públicas' from storage.buckets where public;

-- Administración, Pro y configuración
select prueba.debe('nadie se hace administrador', 'beto', format('insert into admins (user_id) values (%L)', :'beto'), 'rechazado');
select prueba.debe('Beto no ve quién administra', 'beto', 'select count(*) from admins', '0');
select prueba.debe('nadie se regala Pro', 'beto', format('insert into suscripciones (user_id, estado, fuente) values (%L, ''activa'', ''manual'')', :'beto'), 'rechazado');
select prueba.debe('Beto no ve el plan de Ana', 'beto', 'select count(*) from suscripciones', '0');
select prueba.debe('Ana es Pro', 'ana', 'select es_pro()', 'true');
select prueba.debe('Beto no es Pro', 'beto', 'select es_pro()', 'false');
select prueba.debe('Beto no cambia la configuración', 'beto', 'insert into config_app (id) values (''app'')', 'rechazado');
select prueba.debe('el administrador sí', 'adm', 'insert into config_app (id) values (''app'')', '1 filas');
select prueba.debe('sin cuenta se lee la configuración', 'nadie', 'select count(*) from config_app', '1');
select prueba.debe('Beto no ve las métricas', 'beto', 'select count(*) from metricas_uso()', 'rechazado');
select prueba.debe('el administrador sí ve las métricas', 'adm', 'select count(*) from metricas_uso()', '12');

-- Comentarios
select prueba.debe('Ana comenta', 'ana', 'insert into comentarios (texto, email) values (''hola'', ''falso@x'')', '1 filas');
select prueba.debe('el correo lo pone la base', 'ana', 'select email from comentarios', 'ana@prueba');
select prueba.debe('Beto no ve el comentario', 'beto', 'select count(*) from comentarios', '0');
select prueba.debe('Beto no lo marca', 'beto', 'update comentarios set resuelto = true', '0 filas');
select prueba.debe('el lector lo ve', 'lec', 'select count(*) from comentarios', '1');
select prueba.debe('el lector responde', 'lec', 'update comentarios set respuesta = ''listo''', '1 filas');
select prueba.debe('el lector no cambia el texto', 'lec', 'update comentarios set texto = ''otro''', 'rechazado');
select prueba.debe('el lector no ve series', 'lec', 'select count(*) from series', '0');

-- Errores de la app
select prueba.debe('sin cuenta no se anotan errores', 'nadie', 'select anotar_error(''x'')', 'rechazado');
select prueba.debe('Beto anota un error', 'beto', 'select anotar_error(''falla'', veces => 2)', '');
select prueba.debe('Ana anota el mismo', 'ana', 'select anotar_error(''falla'')', '');
select prueba.debe('Beto no lee los errores', 'beto', 'select count(*) from errores', '0');
select prueba.debe('Beto no escribe directo', 'beto', 'insert into errores (huella, mensaje) values (''x'', ''x'')', 'rechazado');
select prueba.debe('el administrador los ve juntos', 'adm', 'select count(*) || ''/'' || sum(veces) from errores', '1/3');
select prueba.debe('un mensaje larguísimo se corta', 'beto', 'select anotar_error(repeat(''a'', 5000), veces => -5)', '');
do $$ begin perform prueba.como('beto', format('select anotar_error(%L)', 'e' || g)) from generate_series(1, 520) g; end $$;
select prueba.debe('nunca hay más de 500', 'adm', 'select count(*) from errores', '500');

-- Notificaciones: nadie lee las tablas, cada uno deja solo lo suyo y sale solo lo que sigue siendo cierto
\set k80 'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB'
select prueba.debe(q || ' no lee ' || t, q, 'select count(*) from ' || t, 'rechazado') from unnest(array['nadie', 'beto', 'adm']) q, unnest(array['avisos', 'avisos_aparatos', 'avisos_ultimo', 'avisos_llaves']) t;
select prueba.debe(q || ' no corre ' || f, q, 'select ' || f, 'rechazado') from unnest(array['nadie', 'beto', 'adm']) q, unnest(array['avisos_tomar()', 'avisos_tic()', 'avisos_preparar()', 'avisos_caidos(array[''x''])', 'avisos_dias(gen_random_uuid(), current_date, ''UTC'')']) f;
select prueba.debe('sin cuenta no se guarda un celular', 'nadie', format('select guardar_aparato(''https://fcm.googleapis.com/fcm/send/a'', %L, ''AAAAAAAAAAAAAAAAAAAAAA'')', :'k80'), 'rechazado');
select prueba.debe('dirección ajena: ' || u, 'ana', format('select guardar_aparato(%L, %L, ''AAAAAAAAAAAAAAAAAAAAAA'')', u, :'k80'), 'rechazado')
  from unnest(array['http://fcm.googleapis.com/x', 'https://malo.cl/x', 'https://fcm.googleapis.com.malo.cl/x', 'https://fcm.googleapis.com@malo.cl/x', 'https://169.254.169.254/x', 'https://malo.cl/?.push.apple.com/x']) u;
select prueba.debe('Ana sin celular no guarda avisos', 'ana', 'select guardar_avisos(''[{"tipo":"hoy","titulo":"x","cuando":"2026-12-31"}]'')', '0');
select prueba.debe('Ana prende ' || u, 'ana', format('select guardar_aparato(%L, %L, ''AAAAAAAAAAAAAAAAAAAAAA'')', u, :'k80'), '') from unnest(array['https://fcm.googleapis.com/fcm/send/ana', 'https://web.push.apple.com/ana']) u;
select prueba.debe('Beto prende el suyo', 'beto', format('select guardar_aparato(''https://updates.push.services.mozilla.com/wpush/v2/beto'', %L, ''AAAAAAAAAAAAAAAAAAAAAA'')', :'k80'), '');
create function prueba.av(tipo text, segundos int, extra jsonb default '{}') returns jsonb language sql as
  $$ select jsonb_build_object('tipo', tipo, 'titulo', 'Aviso ' || tipo, 'cuando', now() + make_interval(secs => segundos), 'zona', 'America/Santiago') || extra $$;
-- lo que saldría ahora, como «tipo×celulares»
create function prueba.salen() returns text language sql as $$ select coalesce(string_agg((x ->> 'tipo') || '×' || jsonb_array_length(x -> 'aparatos'), ' ' order by x ->> 'tipo'), '') from jsonb_array_elements(public.avisos_tomar()) x $$;
create function prueba.son(que text, r text, esperado text) returns text language plpgsql as $$
begin if r is not distinct from esperado then return '   ok     ' || que; end if; insert into prueba.fallas values (que); return format('   FALLA  %s: se esperaba «%s» y dio «%s»', que, esperado, r); end $$;
select prueba.debe('Ana deja dos avisos y uno a 90 días no entra', 'ana', format('select guardar_avisos(%L)', jsonb_build_array(prueba.av('a', 0), prueba.av('b', 3600), prueba.av('c', 90 * 86400))), '2');
select prueba.debe('Beto no borra los de Ana', 'beto', 'select guardar_avisos(''[]'')', '0');
select prueba.son('sale solo el que toca, a los dos celulares', prueba.salen(), 'a×2');
select prueba.son('no sale dos veces', prueba.salen(), '');
select prueba.debe('Ana deja otro para hoy', 'ana', format('select guardar_avisos(%L)', jsonb_build_array(prueba.av('a', 0))), '1');
select prueba.son('del plan, uno al día', prueba.salen(), '');
select prueba.debe('un descanso', 'ana', format('select guardar_avisos(%L, ''vivo'')', jsonb_build_array(prueba.av('desc', 0))), '1');
select prueba.son('el descanso no cuenta en ese límite', prueba.salen(), 'desc×2');
select prueba.debe('un descanso que se canceló', 'ana', format('select guardar_avisos(%L, ''vivo'')', jsonb_build_array(prueba.av('desc', 0))), '1');
select prueba.debe('se cancela', 'ana', 'select guardar_avisos(''[]'', ''vivo'')', '0');
select prueba.son('cancelado no sale', prueba.salen(), '');
-- Ana tiene una serie anotada hoy (la de «Datos de entrenamiento»); Beto, las suyas. Acá se miran las condiciones con Beto
set session_replication_role = replica;
truncate avisos_ultimo; update series set borrado = false, drop_de = null, hecha_en = now() where user_id = :'beto';
select prueba.debe('Beto ya entrenó', 'beto', format('select guardar_avisos(%L)', jsonb_build_array(prueba.av('hoy', 0, jsonb_build_object('sin_entrenar_desde', (now() at time zone 'America/Santiago')::date)))), '1');
select prueba.son('no se le recuerda', prueba.salen(), '');
update series set hecha_en = now() - interval '3 days' where user_id = :'beto';
set session_replication_role = default;
select prueba.debe('Beto no ha entrenado hoy', 'beto', format('select guardar_avisos(%L)', jsonb_build_array(prueba.av('hoy', 0, jsonb_build_object('sin_entrenar_desde', (now() at time zone 'America/Santiago')::date)))), '1');
select prueba.son('se le recuerda', prueba.salen(), 'hoy×1');
truncate avisos_ultimo;
select prueba.debe('con cuántos días lleva', 'beto', format('select guardar_avisos(%L)', jsonb_build_array(
  prueba.av('uno', 0, jsonb_build_object('cuenta_desde', current_date - 6, 'minimo', 1, 'maximo', 1)), prueba.av('dos', 0, jsonb_build_object('cuenta_desde', current_date - 6, 'minimo', 2)))), '2');
select prueba.son('sale el que calza', prueba.salen(), 'uno×1');
truncate avisos_ultimo;
select prueba.debe('uno que quedó viejo', 'beto', format('select guardar_avisos(%L)', jsonb_build_array(prueba.av('viejo', 0))), '1');
update avisos set cuando = now() - interval '4 hours';
select prueba.son('no sale atrasado', prueba.salen(), '');
select prueba.debe('Beto entra en el celular de Ana', 'beto', format('select guardar_aparato(''https://web.push.apple.com/ana'', %L, ''AAAAAAAAAAAAAAAAAAAAAA'')', :'k80'), '');
select prueba.debe('Beto no quita el otro de Ana', 'beto', 'select quitar_aparato(''https://fcm.googleapis.com/fcm/send/ana'')', '');
select prueba.son('cada celular queda con una sola persona', (select string_agg(u.email || n, ' ' order by u.email) from (select user_id, count(*) n from avisos_aparatos group by 1) a join auth.users u on u.id = a.user_id), 'ana@prueba1 beto@prueba2');
select prueba.debe('Beto deja un aviso', 'beto', format('select guardar_avisos(%L)', jsonb_build_array(prueba.av('z', 3600))), '1');
select prueba.debe('Beto apaga ' || u, 'beto', format('select quitar_aparato(%L)', u), '') from unnest(array['https://web.push.apple.com/ana', 'https://updates.push.services.mozilla.com/wpush/v2/beto']) u;
select prueba.son('sin celulares no quedan avisos', (select count(*)::text from avisos where user_id = :'beto'), '0');
select prueba.son('las llaves se crean una vez', (select avisos_preparar('p1', 's1', 'https://x') ->> 'publica') || (select avisos_preparar('p2', 's2', 'https://y') ->> 'publica'), 'p1p1');
do $$ begin perform avisos_tic(); end $$;

-- Borrar la cuenta
select prueba.debe('sin cuenta no se borra nada', 'nadie', 'select borrar_mi_cuenta()', 'rechazado');
select prueba.debe('Ana borra su cuenta', 'ana', 'select borrar_mi_cuenta()', '');
select prueba.debe('Beto conserva lo suyo', 'beto', 'select count(*) from series', '1');
insert into prueba.fallas select 'quedan datos de Ana' where exists (select 1 from auth.users where email = 'ana@prueba')
  or exists (select 1 from series where user_id = :'ana') or exists (select 1 from comentarios) or exists (select 1 from suscripciones) or exists (select 1 from avisos_aparatos) or exists (select 1 from avisos);
select case when exists (select 1 from prueba.fallas where que = 'quedan datos de Ana') then '   FALLA  quedan datos de Ana' else '   ok     no queda nada de Ana' end;

select count(*) = 0 as bien, count(*) as n from prueba.fallas \gset
\if :bien
  \echo PERMISOS OK
\else
  \echo :n FALLA(S)
  do $$ begin raise exception 'permisos'; end $$;
\endif
