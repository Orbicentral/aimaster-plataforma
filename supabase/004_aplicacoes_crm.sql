-- Status de sincronização das aplicações com o CRM do Orbi Space (API /api/v1/crm/deals)
alter table public.am_aplicacoes
  add column if not exists crm_status text not null default 'pendente' check (crm_status in ('pendente', 'enviado', 'duplicado', 'erro')),
  add column if not exists crm_ref text,
  add column if not exists crm_erro text,
  add column if not exists crm_tentativas integer not null default 0,
  add column if not exists crm_enviado_em timestamptz;

-- Chave do servidor (só o hash fica no banco; o valor fica na variável AM_SYNC_CHAVE da Vercel)
insert into public.am_config (chave, valor) values ('crm_sync_hash', '__HASH__')
on conflict (chave) do update set valor = excluded.valor;

create or replace function public.am_crm_chave_ok(p_chave text)
returns boolean language sql stable security definer set search_path = public, extensions as $$
  select coalesce(p_chave, '') <> '' and encode(extensions.digest(p_chave, 'sha256'), 'hex') = (select valor from am_config where chave = 'crm_sync_hash');
$$;
revoke all on function public.am_crm_chave_ok(text) from public, anon, authenticated;

-- am_aplicar passa a devolver o id
create or replace function public.am_aplicar(p_nome text, p_whatsapp text, p_email text, p_empresario boolean, p_origem text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_nome text := left(trim(coalesce(p_nome, '')), 120);
        v_email text := lower(left(trim(coalesce(p_email, '')), 200));
        v_zap text := regexp_replace(coalesce(p_whatsapp, ''), '\D', '', 'g');
        v_id uuid;
begin
  if coalesce((select valor from am_config where chave = 'aplicacao_aberta'), 'false') <> 'true' then raise exception 'aplicacoes fechadas'; end if;
  if length(v_nome) < 2 then raise exception 'nome invalido'; end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'email invalido'; end if;
  if length(v_zap) < 10 or length(v_zap) > 13 then raise exception 'whatsapp invalido'; end if;
  if p_empresario is null then raise exception 'empresario obrigatorio'; end if;
  insert into am_aplicacoes (nome, whatsapp, email, empresario, origem)
  values (v_nome, v_zap, v_email, p_empresario, nullif(left(trim(coalesce(p_origem, '')), 200), ''))
  on conflict (lower(email)) do update set nome = excluded.nome, whatsapp = excluded.whatsapp,
    empresario = excluded.empresario, origem = coalesce(excluded.origem, am_aplicacoes.origem), atualizado_em = now()
  returning id into v_id;
  return jsonb_build_object('ok', true, 'id', v_id);
end $$;

-- Servidor: o que falta mandar ao CRM (pendentes e erros, até 10 tentativas)
create or replace function public.am_crm_pendentes(p_chave text, p_id uuid default null, p_limite integer default 50)
returns table(id uuid, nome text, whatsapp text, email text, empresario boolean, origem text, crm_tentativas integer)
language plpgsql stable security definer set search_path = public as $$
begin
  if not am_crm_chave_ok(p_chave) then raise exception 'sem permissao'; end if;
  return query select a.id, a.nome, a.whatsapp, a.email, a.empresario, a.origem, a.crm_tentativas from am_aplicacoes a
    where (p_id is null or a.id = p_id) and a.crm_status in ('pendente', 'erro') and a.crm_tentativas < 10
    order by a.criado_em limit least(coalesce(p_limite, 50), 200);
end $$;

create or replace function public.am_crm_marcar(p_chave text, p_id uuid, p_status text, p_ref text default null, p_erro text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not am_crm_chave_ok(p_chave) then raise exception 'sem permissao'; end if;
  update am_aplicacoes set crm_status = p_status, crm_ref = coalesce(p_ref, crm_ref), crm_erro = left(p_erro, 500),
    crm_tentativas = crm_tentativas + 1, crm_enviado_em = case when p_status in ('enviado', 'duplicado') then now() else crm_enviado_em end
  where id = p_id;
end $$;

-- Admin vê o status
drop function if exists public.am_admin_aplicacoes();
create function public.am_admin_aplicacoes()
returns table(id uuid, nome text, whatsapp text, email text, empresario boolean, origem text, status text, criado_em timestamptz, crm_status text, crm_erro text)
language plpgsql stable security definer set search_path = public as $$
begin
  if not am_is_admin() then raise exception 'sem permissao'; end if;
  return query select a.id, a.nome, a.whatsapp, a.email, a.empresario, a.origem, a.status, a.criado_em, a.crm_status, a.crm_erro from am_aplicacoes a order by a.criado_em desc;
end $$;

revoke all on function public.am_crm_pendentes(text, uuid, integer) from public;
revoke all on function public.am_crm_marcar(text, uuid, text, text, text) from public;
revoke all on function public.am_admin_aplicacoes() from public, anon;
grant execute on function public.am_crm_pendentes(text, uuid, integer) to anon, authenticated;
grant execute on function public.am_crm_marcar(text, uuid, text, text, text) to anon, authenticated;
grant execute on function public.am_admin_aplicacoes() to authenticated;
