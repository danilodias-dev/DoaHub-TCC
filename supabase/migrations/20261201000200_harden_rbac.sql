-- Item 2: papéis são controlados somente no banco e em função administrativa.
create table public.auditoria_papeis (
  id uuid primary key default gen_random_uuid(),
  administrador_id uuid not null references public.usuarios(id),
  usuario_alvo_id uuid not null references public.usuarios(id),
  papel_anterior public.tipo_usuario not null,
  papel_novo public.tipo_usuario not null,
  criado_em timestamptz not null default now(),
  check (administrador_id <> usuario_alvo_id)
);

alter table public.auditoria_papeis enable row level security;
create policy auditoria_papeis_somente_admin on public.auditoria_papeis for select to authenticated using (public.is_admin());

revoke update on public.usuarios from authenticated;
grant update (nome, telefone, cidade_estado, avatar_url, atualizado_em) on public.usuarios to authenticated;
create policy usuarios_atualiza_perfil_proprio on public.usuarios for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create or replace function public.bloquear_alteracao_de_tipo()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.tipo is distinct from new.tipo
     and coalesce(auth.role(), '') <> 'service_role'
     and current_user not in ('postgres', 'supabase_admin') then
    raise exception 'Alteração de papel não permitida';
  end if;
  return new;
end;
$$;

create trigger usuarios_bloqueia_alteracao_tipo
before update on public.usuarios
for each row execute function public.bloquear_alteracao_de_tipo();

create or replace function public.promover_dono_da_ong()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.usuario_id is not null then
    update public.usuarios set tipo = 'ong'
    where id = new.usuario_id and tipo = 'doador';
  end if;
  return new;
end;
$$;

create trigger ongs_promovem_dono
after insert on public.ongs
for each row execute function public.promover_dono_da_ong();
