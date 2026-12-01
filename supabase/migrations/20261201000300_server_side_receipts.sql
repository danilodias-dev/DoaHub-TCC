-- Item 4: comprovantes gerados no servidor e rastreáveis por hash.
create table public.comprovantes (
  id uuid primary key default gen_random_uuid(),
  destinacao_id uuid not null references public.destinacoes(id) on delete cascade,
  usuario_id uuid not null references public.usuarios(id) on delete cascade,
  caminho_storage text not null unique,
  sha256 char(64) not null check (sha256 ~ '^[0-9a-f]{64}$'),
  versao integer not null default 1 check (versao > 0),
  emitido_em timestamptz not null default now(),
  unique (destinacao_id, versao)
);

create index comprovantes_destinacao_idx on public.comprovantes (destinacao_id, versao desc);
create unique index comprovantes_sha256_idx on public.comprovantes (sha256);
alter table public.comprovantes enable row level security;
create policy comprovantes_leitura_propria_ou_admin on public.comprovantes for select to authenticated using (usuario_id = auth.uid() or public.is_admin());
