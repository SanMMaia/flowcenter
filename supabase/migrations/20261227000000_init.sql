-- FlowCenter — schema inicial (Fase 0 + Fase 1)
-- Supabase/Postgres. Rodar uma vez no SQL Editor do projeto (ou via `supabase db push`).

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.user_role as enum ('admin', 'membro');
create type public.request_type as enum ('correcao', 'novo_recurso', 'duvida', 'melhoria', 'outro');
create type public.request_status as enum (
  'novo',
  'em_analise',
  'aguardando_dev',
  'em_desenvolvimento',
  'aguardando_cliente',
  'resolvido',
  'cancelado'
);
create type public.priority as enum ('urgente', 'alta', 'normal', 'baixa');
create type public.return_origin as enum ('cliente', 'dev', 'suporte', 'sistema');
create type public.reminder_status as enum ('pendente', 'concluido', 'convertido', 'arquivado');

-- ---------------------------------------------------------------------------
-- Tabelas operacionais
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null default '',
  email text,
  papel public.user_role not null default 'membro',
  clickup_user_id text,
  ativo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  contato_nome text,
  contato_email text,
  contato_telefone text,
  observacoes text,
  -- Nome da opção do campo personalizado "Clientes x Produtos" no ClickUp (ex.: "Acip - Eobra")
  clickup_client_product_option text,
  ativo boolean not null default true,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.requests (
  id uuid primary key default gen_random_uuid(),
  numero bigint generated always as identity unique,
  client_id uuid references public.clients (id) on delete set null,
  titulo text not null,
  descricao text,
  tipo public.request_type not null default 'correcao',
  modulo text,
  prioridade public.priority not null default 'normal',
  status public.request_status not null default 'novo',
  responsavel_id uuid,
  proximo_retorno_em timestamptz,
  ultimo_retorno_em timestamptz,
  clickup_task_id text,
  clickup_list_id text,
  clickup_url text,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  resolvido_em timestamptz,
  constraint requests_responsavel_fkey foreign key (responsavel_id) references public.profiles (id) on delete set null,
  constraint requests_created_by_fkey foreign key (created_by) references public.profiles (id) on delete set null
);

create table public.request_returns (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.requests (id) on delete cascade,
  origem public.return_origin not null default 'suporte',
  conteudo text not null,
  ocorrido_em timestamptz not null default now(),
  autor_id uuid,
  created_at timestamptz not null default now(),
  constraint request_returns_autor_fkey foreign key (autor_id) references public.profiles (id) on delete set null
);

create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  notas text,
  lembrar_em timestamptz,
  status public.reminder_status not null default 'pendente',
  client_id uuid references public.clients (id) on delete set null,
  request_id uuid references public.requests (id) on delete set null,
  responsavel_id uuid references public.profiles (id) on delete set null,
  clickup_task_id text,
  clickup_list_id text,
  clickup_url text,
  convertido_em timestamptz,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Cache local do ClickUp (Fase 2)
-- ---------------------------------------------------------------------------
create table public.clickup_lists (
  list_id text primary key,
  nome text not null,
  space_id text,
  space_nome text,
  folder_id text,
  folder_nome text,
  ativo boolean not null default true,
  padrao_para_criacao boolean not null default false,
  ultima_sincronizacao_em timestamptz,
  erro_sincronizacao text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.clickup_tasks (
  task_id text primary key,
  list_id text,
  nome text not null,
  descricao text,
  status_nome text,
  status_tipo text,
  prioridade text,
  responsaveis jsonb not null default '[]'::jsonb,
  vence_em timestamptz,
  criado_em timestamptz,
  atualizado_em timestamptz,
  concluido_em timestamptz,
  url text,
  parent_task_id text,
  tags jsonb not null default '[]'::jsonb,
  campos_personalizados jsonb not null default '[]'::jsonb,
  bruto jsonb,
  sincronizado_em timestamptz not null default now(),
  mudou_desde_ultima_sync boolean not null default false
);

create table public.clickup_fields (
  list_id text not null,
  field_id text not null,
  nome text not null,
  tipo text,
  opcoes jsonb not null default '[]'::jsonb,
  primary key (list_id, field_id)
);

create table public.clickup_members (
  user_id text primary key,
  username text,
  email text,
  avatar_url text,
  papel text,
  sincronizado_em timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Índices
-- ---------------------------------------------------------------------------
create index requests_status_idx on public.requests (status);
create index requests_client_idx on public.requests (client_id);
create index requests_responsavel_idx on public.requests (responsavel_id);
create index requests_proximo_retorno_idx on public.requests (proximo_retorno_em);
create index request_returns_request_idx on public.request_returns (request_id, ocorrido_em desc);
create index reminders_status_idx on public.reminders (status, lembrar_em);
create index reminders_client_idx on public.reminders (client_id);
create index clickup_tasks_list_idx on public.clickup_tasks (list_id);

-- ---------------------------------------------------------------------------
-- Funções e triggers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger clients_set_updated_at before update on public.clients
  for each row execute function public.set_updated_at();
create trigger requests_set_updated_at before update on public.requests
  for each row execute function public.set_updated_at();
create trigger reminders_set_updated_at before update on public.reminders
  for each row execute function public.set_updated_at();
create trigger clickup_lists_set_updated_at before update on public.clickup_lists
  for each row execute function public.set_updated_at();

-- Cria o perfil automaticamente quando um usuário é criado no Auth.
-- O primeiro usuário do projeto vira admin; os demais entram como membro.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, nome, email, papel)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'nome', ''), split_part(coalesce(new.email, ''), '@', 1)),
    new.email,
    case
      when not exists (select 1 from public.profiles) then 'admin'::public.user_role
      else 'membro'::public.user_role
    end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Perfis de usuários que já existiam antes da migração.
insert into public.profiles (id, nome, email, papel)
select
  u.id,
  coalesce(nullif(u.raw_user_meta_data ->> 'nome', ''), split_part(coalesce(u.email, ''), '@', 1)),
  u.email,
  case
    when row_number() over (order by u.created_at) = 1 then 'admin'::public.user_role
    else 'membro'::public.user_role
  end
from auth.users u
on conflict (id) do nothing;

-- Helpers de autorização usados nas policies (security definer evita recursão no RLS).
create or replace function public.is_member()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.ativo
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.ativo and p.papel = 'admin'
  );
$$;

-- Só admin (ou service_role, que não tem auth.uid()) pode mudar papel/ativo de alguém.
create or replace function public.guard_profile_changes()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null
     and not public.is_admin()
     and (new.papel <> old.papel or new.ativo <> old.ativo) then
    raise exception 'Apenas administradores podem alterar papel ou status do usuário';
  end if;
  return new;
end;
$$;

create trigger profiles_guard before update on public.profiles
  for each row execute function public.guard_profile_changes();

-- ---------------------------------------------------------------------------
-- Grants
-- ---------------------------------------------------------------------------
grant usage on schema public to authenticated, service_role;
grant select, insert, update, delete on all tables in schema public to authenticated, service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.clients enable row level security;
alter table public.requests enable row level security;
alter table public.request_returns enable row level security;
alter table public.reminders enable row level security;
alter table public.clickup_lists enable row level security;
alter table public.clickup_tasks enable row level security;
alter table public.clickup_fields enable row level security;
alter table public.clickup_members enable row level security;

-- profiles
create policy profiles_select on public.profiles
  for select to authenticated
  using (public.is_member() or id = auth.uid());

create policy profiles_update on public.profiles
  for update to authenticated
  using (public.is_admin() or id = auth.uid())
  with check (public.is_admin() or id = auth.uid());

create policy profiles_admin_insert on public.profiles
  for insert to authenticated
  with check (public.is_admin());

-- clients
create policy clients_select on public.clients
  for select to authenticated using (public.is_member());
create policy clients_insert on public.clients
  for insert to authenticated with check (public.is_member());
create policy clients_update on public.clients
  for update to authenticated using (public.is_member()) with check (public.is_member());
create policy clients_delete on public.clients
  for delete to authenticated using (public.is_admin());

-- requests
create policy requests_select on public.requests
  for select to authenticated using (public.is_member());
create policy requests_insert on public.requests
  for insert to authenticated with check (public.is_member());
create policy requests_update on public.requests
  for update to authenticated using (public.is_member()) with check (public.is_member());
create policy requests_delete on public.requests
  for delete to authenticated using (public.is_admin());

-- request_returns
create policy request_returns_select on public.request_returns
  for select to authenticated using (public.is_member());
create policy request_returns_insert on public.request_returns
  for insert to authenticated with check (public.is_member());
create policy request_returns_update on public.request_returns
  for update to authenticated using (public.is_member()) with check (public.is_member());
create policy request_returns_delete on public.request_returns
  for delete to authenticated using (public.is_member());

-- reminders
create policy reminders_select on public.reminders
  for select to authenticated using (public.is_member());
create policy reminders_insert on public.reminders
  for insert to authenticated with check (public.is_member());
create policy reminders_update on public.reminders
  for update to authenticated using (public.is_member()) with check (public.is_member());
create policy reminders_delete on public.reminders
  for delete to authenticated using (public.is_admin());

-- Cache ClickUp: todos os membros leem; escrita só via service_role (sync no servidor)
-- ou admin, no caso das listas monitoradas.
create policy clickup_lists_select on public.clickup_lists
  for select to authenticated using (public.is_member());
create policy clickup_lists_admin on public.clickup_lists
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy clickup_tasks_select on public.clickup_tasks
  for select to authenticated using (public.is_member());
create policy clickup_fields_select on public.clickup_fields
  for select to authenticated using (public.is_member());
create policy clickup_members_select on public.clickup_members
  for select to authenticated using (public.is_member());
