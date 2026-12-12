-- Funil de aplicação para a próxima turma (página pública /aplicacao)
create table if not exists public.am_aplicacoes (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  whatsapp text not null,
  email text not null,
  empresario boolean not null,
  origem text,
  status text not null default 'nova' check (status in ('nova', 'contatada', 'aprovada', 'recusada')),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create unique index if not exists am_aplicacoes_email_key on public.am_aplicacoes (lower(email));
alter table public.am_aplicacoes enable row level security;
-- Sem policies: ninguém lê ou grava direto. Só pelas funções abaixo.
revoke all on public.am_aplicacoes from anon, authenticated;

insert into public.am_config (chave, valor) values ('aplicacao_aberta', 'true')
on conflict (chave) do nothing;

-- Envio público (sem login). Mesmo e-mail reenviado atualiza a aplicação.
create or replace function public.am_aplicar(p_nome text, p_whatsapp text, p_email text, p_empresario boolean, p_origem text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_nome text := left(trim(coalesce(p_nome, '')), 120);
        v_email text := lower(left(trim(coalesce(p_email, '')), 200));
        v_zap text := regexp_replace(coalesce(p_whatsapp, ''), '\D', '', 'g');
begin
  if coalesce((select valor from am_config where chave = 'aplicacao_aberta'), 'false') <> 'true' then raise exception 'aplicacoes fechadas'; end if;
  if length(v_nome) < 2 then raise exception 'nome invalido'; end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'email invalido'; end if;
  if length(v_zap) < 10 or length(v_zap) > 13 then raise exception 'whatsapp invalido'; end if;
  if p_empresario is null then raise exception 'empresario obrigatorio'; end if;
  insert into am_aplicacoes (nome, whatsapp, email, empresario, origem)
  values (v_nome, v_zap, v_email, p_empresario, nullif(left(trim(coalesce(p_origem, '')), 200), ''))
  on conflict (lower(email)) do update set nome = excluded.nome, whatsapp = excluded.whatsapp,
    empresario = excluded.empresario, origem = coalesce(excluded.origem, am_aplicacoes.origem), atualizado_em = now();
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.am_aplicacao_aberta()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select valor from am_config where chave = 'aplicacao_aberta'), 'false') = 'true';
$$;

-- Admin: listar, abrir/fechar e mudar status
create or replace function public.am_admin_aplicacoes()
returns table(id uuid, nome text, whatsapp text, email text, empresario boolean, origem text, status text, criado_em timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not am_is_admin() then raise exception 'sem permissao'; end if;
  return query select a.id, a.nome, a.whatsapp, a.email, a.empresario, a.origem, a.status, a.criado_em from am_aplicacoes a order by a.criado_em desc;
end $$;

create or replace function public.am_admin_aplicacao_aberta(p_aberta boolean default null)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not am_is_admin() then raise exception 'sem permissao'; end if;
  if p_aberta is not null then
    insert into am_config (chave, valor) values ('aplicacao_aberta', case when p_aberta then 'true' else 'false' end)
    on conflict (chave) do update set valor = excluded.valor;
  end if;
  return am_aplicacao_aberta();
end $$;

create or replace function public.am_admin_aplicacao_status(p_id uuid, p_status text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not am_is_admin() then raise exception 'sem permissao'; end if;
  update am_aplicacoes set status = p_status, atualizado_em = now() where id = p_id;
end $$;

revoke all on function public.am_aplicar(text, text, text, boolean, text) from public;
revoke all on function public.am_admin_aplicacoes() from public, anon;
revoke all on function public.am_admin_aplicacao_aberta(boolean) from public, anon;
revoke all on function public.am_admin_aplicacao_status(uuid, text) from public, anon;
grant execute on function public.am_aplicar(text, text, text, boolean, text) to anon, authenticated;
grant execute on function public.am_aplicacao_aberta() to anon, authenticated;
grant execute on function public.am_admin_aplicacoes() to authenticated;
grant execute on function public.am_admin_aplicacao_aberta(boolean) to authenticated;
grant execute on function public.am_admin_aplicacao_status(uuid, text) to authenticated;
