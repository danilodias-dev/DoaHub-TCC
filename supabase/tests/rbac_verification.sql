-- Execute no SQL Editor como administrador após aplicar as migrations.
-- Confirma que todas as tabelas públicas da aplicação têm RLS habilitado.
select relname, relrowsecurity from pg_class join pg_namespace n on n.oid = relnamespace
where n.nspname = 'public' and relname in ('usuarios','fundos_publicos','ongs','campanhas','relatorios_impacto','destinacoes') order by relname;

-- Confirma o bloqueio de papel: execute autenticado como doador; deve falhar.
-- update public.usuarios set tipo = 'admin' where id = auth.uid();
-- Atualização permitida para o próprio perfil:
-- update public.usuarios set nome = 'Nome de teste', telefone = '11999999999', cidade_estado = 'São Paulo - SP' where id = auth.uid();

-- Confirma que o papel não foi concedido entre as colunas editáveis pelo cliente.
select column_name, has_column_privilege('authenticated', 'public.usuarios', column_name, 'UPDATE') as pode_atualizar
from information_schema.columns
where table_schema = 'public' and table_name = 'usuarios'
order by ordinal_position;
