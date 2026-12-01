-- Item 5: situação cadastral e documentos submetidos para homologação.
create type public.status_documento_ong as enum ('pendente', 'enviado', 'aprovado', 'rejeitado');
create type public.status_cnpj_ong as enum ('pendente', 'ativo', 'irregular');

alter table public.ongs add column situacao_cnpj public.status_cnpj_ong not null default 'pendente';
alter table public.ongs add column motivo_situacao_cnpj text;
alter table public.ongs add column verificado_cnpj_em timestamptz;

create table public.documentos_ong (
  id uuid primary key default gen_random_uuid(),
  ong_id uuid not null references public.ongs(id) on delete cascade,
  tipo_documento text not null check (tipo_documento in ('estatuto', 'ata', 'comprovante', 'conselho')),
  caminho_storage text,
  status public.status_documento_ong not null default 'pendente',
  motivo_erro text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  unique (ong_id, tipo_documento),
  check ((status = 'enviado' and caminho_storage is not null) or status <> 'enviado')
);

create trigger documentos_ong_set_atualizado_em before update on public.documentos_ong for each row execute function public.set_atualizado_em();
alter table public.documentos_ong enable row level security;
create policy documentos_ong_leitura_dono_ou_admin on public.documentos_ong for select to authenticated using (public.is_admin() or exists (select 1 from public.ongs o where o.id = ong_id and o.usuario_id = auth.uid()));
create policy documentos_ong_escrita_dono_ou_admin on public.documentos_ong for all to authenticated using (public.is_admin() or exists (select 1 from public.ongs o where o.id = ong_id and o.usuario_id = auth.uid())) with check (public.is_admin() or exists (select 1 from public.ongs o where o.id = ong_id and o.usuario_id = auth.uid()));
