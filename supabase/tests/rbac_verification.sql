-- Execute no SQL Editor como administrador após aplicar as migrations.
-- Confirma que todas as tabelas públicas da aplicação têm RLS habilitado.
select relname, relrowsecurity from pg_class join pg_namespace n on n.oid = relnamespace
where n.nspname = 'public' and relname in ('usuarios','fundos_publicos','ongs','campanhas','relatorios_impacto','destinacoes') order by relname;

-- Confirma o bloqueio de papel: execute autenticado como doador; deve falhar.
-- update public.usuarios set tipo = 'admin' where id = auth.uid();
-- Atualização permitida para o próprio perfil:
-- update public.usuarios set nome = 'Nome de teste', telefone = '11999999999', cidade_estado = 'São Paulo - SP' where id = auth.uid();
