-- DoaHub: esquema completo reproduzível a partir do zero.
create extension if not exists pgcrypto;

create type public.tipo_usuario as enum ('doador', 'ong', 'admin');
create type public.tipo_fundo as enum ('ECA', 'IDOSO', 'AMBOS');
create type public.status_campanha as enum ('Rascunho', 'Ativa', 'Encerrada', 'Arquivada');
create type public.status_destinacao as enum ('Pendente', 'Confirmada', 'Consolidado', 'Cancelada');

create table public.usuarios (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null,
  email text not null unique,
  tipo public.tipo_usuario not null default 'doador',
  telefone text,
  cidade_estado text,
  avatar_url text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table public.fundos_publicos (
  id uuid primary key default gen_random_uuid(),
  regiao_label text not null unique,
  cidade text not null,
  estado char(2) not null check (estado = upper(estado)),
  esfera text not null default 'Municipal' check (esfera in ('Municipal', 'Estadual', 'Federal')),
  eca_nome text not null,
  eca_cnpj text not null,
  eca_banco_info text,
  eca_portal_url text,
  idoso_nome text not null,
  idoso_cnpj text not null,
  idoso_banco_info text,
  idoso_portal_url text,
  ativo boolean not null default true,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table public.ongs (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid unique references public.usuarios(id) on delete set null,
  nome text not null,
  cnpj text not null unique,
  email text not null,
  telefone text,
  website text,
  estado char(2) not null,
  cidade text not null,
  endereco text,
  bio text,
  categoria text,
  fundo_tipo public.tipo_fundo not null,
  fundo_cnpj text not null,
  fundo_nome text not null,
  is_verificada boolean not null default false,
  meta_global numeric(14,2) not null default 0 check (meta_global >= 0),
  avatar_url text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table public.campanhas (
  id uuid primary key default gen_random_uuid(),
  ong_id uuid not null references public.ongs(id) on delete cascade,
  titulo text not null,
  descricao text not null,
  categoria text not null,
  status public.status_campanha not null default 'Rascunho',
  valor_arrecadado numeric(14,2) not null default 0 check (valor_arrecadado >= 0),
  meta numeric(14,2) not null check (meta > 0),
  total_doadores integer not null default 0 check (total_doadores >= 0),
  imagem_url text,
  localizacao text,
  data_lancamento timestamptz,
  data_encerramento timestamptz,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  check (data_encerramento is null or data_lancamento is null or data_encerramento >= data_lancamento)
);

create table public.relatorios_impacto (
  id uuid primary key default gen_random_uuid(),
  ong_id uuid not null references public.ongs(id) on delete cascade,
  titulo text not null,
  descricao text not null,
  imagem_url text,
  metricas jsonb not null default '{}'::jsonb,
  data_publicacao timestamptz not null default now(),
  criado_em timestamptz not null default now()
);

create table public.destinacoes (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuarios(id) on delete cascade,
  ong_id uuid references public.ongs(id) on delete set null,
  campanha_id uuid references public.campanhas(id) on delete set null,
  relatorio_impacto_id uuid references public.relatorios_impacto(id) on delete set null,
  valor numeric(14,2) not null check (valor > 0),
  fundo_governamental text not null,
  codigo_darf char(4) not null check (codigo_darf in ('3351', '6023', '9090')),
  status public.status_destinacao not null default 'Pendente',
  comprovante_url text,
  data_destinacao timestamptz not null default now(),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create index campanhas_ong_id_idx on public.campanhas (ong_id);
create index campanhas_ativas_idx on public.campanhas (status) where status = 'Ativa';
create index ongs_verificadas_idx on public.ongs (is_verificada) where is_verificada;
create index destinacoes_usuario_id_idx on public.destinacoes (usuario_id, criado_em desc);
create index relatorios_impacto_ong_id_idx on public.relatorios_impacto (ong_id, data_publicacao desc);

create or replace function public.set_atualizado_em()
returns trigger language plpgsql set search_path = public as $$
begin new.atualizado_em = now(); return new; end;
$$;

create trigger usuarios_set_atualizado_em before update on public.usuarios for each row execute function public.set_atualizado_em();
create trigger fundos_set_atualizado_em before update on public.fundos_publicos for each row execute function public.set_atualizado_em();
create trigger ongs_set_atualizado_em before update on public.ongs for each row execute function public.set_atualizado_em();
create trigger campanhas_set_atualizado_em before update on public.campanhas for each row execute function public.set_atualizado_em();
create trigger destinacoes_set_atualizado_em before update on public.destinacoes for each row execute function public.set_atualizado_em();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.usuarios (id, nome, email, tipo)
  values (new.id, coalesce(nullif(new.raw_user_meta_data ->> 'nome', ''), split_part(new.email, '@', 1)), new.email, 'doador');
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.usuarios where id = auth.uid() and tipo = 'admin');
$$;

alter table public.usuarios enable row level security;
alter table public.fundos_publicos enable row level security;
alter table public.ongs enable row level security;
alter table public.campanhas enable row level security;
alter table public.relatorios_impacto enable row level security;
alter table public.destinacoes enable row level security;

create policy usuarios_select_proprio_ou_admin on public.usuarios for select to authenticated using (id = auth.uid() or public.is_admin());
create policy fundos_leitura_publica on public.fundos_publicos for select to anon, authenticated using (ativo or public.is_admin());
create policy fundos_admin_gerencia on public.fundos_publicos for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy ongs_leitura_publica_verificadas on public.ongs for select to anon, authenticated using (is_verificada or usuario_id = auth.uid() or public.is_admin());
create policy ongs_insere_propria on public.ongs for insert to authenticated with check (usuario_id = auth.uid());
create policy ongs_atualiza_propria_ou_admin on public.ongs for update to authenticated using (usuario_id = auth.uid() or public.is_admin()) with check (usuario_id = auth.uid() or public.is_admin());
create policy campanhas_leitura_publica_ativas on public.campanhas for select to anon, authenticated using (status = 'Ativa' or public.is_admin() or exists (select 1 from public.ongs o where o.id = ong_id and o.usuario_id = auth.uid()));
create policy campanhas_ong_ou_admin_escreve on public.campanhas for all to authenticated using (public.is_admin() or exists (select 1 from public.ongs o where o.id = ong_id and o.usuario_id = auth.uid())) with check (public.is_admin() or exists (select 1 from public.ongs o where o.id = ong_id and o.usuario_id = auth.uid()));
create policy relatorios_leitura_publica on public.relatorios_impacto for select to anon, authenticated using (true);
create policy relatorios_ong_ou_admin_escreve on public.relatorios_impacto for all to authenticated using (public.is_admin() or exists (select 1 from public.ongs o where o.id = ong_id and o.usuario_id = auth.uid())) with check (public.is_admin() or exists (select 1 from public.ongs o where o.id = ong_id and o.usuario_id = auth.uid()));
create policy destinacoes_leitura_propria_ou_admin on public.destinacoes for select to authenticated using (usuario_id = auth.uid() or public.is_admin());
create policy destinacoes_insere_propria on public.destinacoes for insert to authenticated with check (usuario_id = auth.uid());
create policy destinacoes_atualiza_propria_ou_admin on public.destinacoes for update to authenticated using (usuario_id = auth.uid() or public.is_admin()) with check (usuario_id = auth.uid() or public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('comprovantes', 'comprovantes', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
  ('documentos-ongs', 'documentos-ongs', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false;

create policy comprovantes_proprietario_leitura on storage.objects for select to authenticated using (bucket_id = 'comprovantes' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
create policy comprovantes_proprietario_insert on storage.objects for insert to authenticated with check (bucket_id = 'comprovantes' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
create policy comprovantes_proprietario_update on storage.objects for update to authenticated using (bucket_id = 'comprovantes' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())) with check (bucket_id = 'comprovantes' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
create policy documentos_ong_proprietario_leitura on storage.objects for select to authenticated using (bucket_id = 'documentos-ongs' and ((storage.foldername(name))[2] = auth.uid()::text or public.is_admin()));
create policy documentos_ong_proprietario_insert on storage.objects for insert to authenticated with check (bucket_id = 'documentos-ongs' and ((storage.foldername(name))[2] = auth.uid()::text or public.is_admin()));
