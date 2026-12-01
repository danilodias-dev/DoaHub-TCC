-- Item 6: planejamento de lembretes sem custódia ou débito automático.
create type public.periodicidade_recorrencia as enum ('mensal', 'trimestral', 'anual');
create type public.status_plano_recorrencia as enum ('ativo', 'pausado', 'cancelado');

create table public.planos_recorrencia (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuarios(id) on delete cascade,
  ong_id uuid references public.ongs(id) on delete set null,
  campanha_id uuid references public.campanhas(id) on delete set null,
  valor_estimado numeric(14,2) not null check (valor_estimado > 0),
  periodicidade public.periodicidade_recorrencia not null,
  canal_notificacao text not null default 'in_app' check (canal_notificacao in ('in_app', 'email')),
  proxima_execucao date not null,
  status public.status_plano_recorrencia not null default 'ativo',
  criado_em timestamptz not null default now()
);

create table public.notificacoes (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuarios(id) on delete cascade,
  plano_id uuid references public.planos_recorrencia(id) on delete set null,
  titulo text not null,
  mensagem text not null,
  referencia_execucao date,
  lida_em timestamptz,
  criado_em timestamptz not null default now(),
  unique (plano_id, referencia_execucao)
);

create index planos_recorrencia_execucao_idx on public.planos_recorrencia (status, proxima_execucao);
create index notificacoes_usuario_idx on public.notificacoes (usuario_id, criado_em desc);
alter table public.planos_recorrencia enable row level security;
alter table public.notificacoes enable row level security;
create policy planos_recorrencia_proprios on public.planos_recorrencia for all to authenticated using (usuario_id = auth.uid()) with check (usuario_id = auth.uid());
create policy notificacoes_leitura_propria on public.notificacoes for select to authenticated using (usuario_id = auth.uid());
create policy notificacoes_atualiza_propria on public.notificacoes for update to authenticated using (usuario_id = auth.uid()) with check (usuario_id = auth.uid());

-- Agendamento sugerido no projeto Supabase com pg_cron:
-- select cron.schedule('doahub-lembretes-diarios', '0 9 * * *', $$ select net.http_post(url := current_setting('app.settings.supabase_url') || '/functions/v1/processar-lembretes-recorrencia', headers := jsonb_build_object('Authorization', 'Bearer ' || current_setting('app.settings.service_role_key'))); $$);
