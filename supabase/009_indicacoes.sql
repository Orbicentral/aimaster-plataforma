-- Indicações de alunos da Formação AI Master.
-- Não altera tabelas existentes de forma destrutiva.
-- Aplicar no SQL Editor do Supabase depois de 008_resumo_visual.sql.

create table if not exists public.am_indicacao_pix (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  chave text not null,
  tipo text check (tipo is null or tipo in ('cpf', 'cnpj', 'email', 'telefone', 'aleatoria')),
  atualizado_em timestamptz not null default now()
);

create table if not exists public.am_indicacoes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  indicador_email text not null,
  indicador_nome text,
  indicador_turma text,
  nome text not null,
  email text not null,
  whatsapp text not null,
  observacao text,
  status text not null default 'enviada' check (status in ('enviada', 'em_conversa', 'fechada', 'perdida')),
  duplicada boolean not null default false,
  duplicada_motivo text,
  pagamento_status text check (pagamento_status is null or pagamento_status in ('a_pagar', 'pago')),
  pago_em timestamptz,
  pagamento_obs text,
  crm_status text not null default 'pendente' check (crm_status in ('pendente', 'enviado', 'duplicado', 'erro')),
  crm_ref text,
  crm_erro text,
  crm_tentativas integer not null default 0,
  crm_enviado_em timestamptz,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create index if not exists am_indicacoes_user_em on public.am_indicacoes (user_id, criado_em desc);
create index if not exists am_indicacoes_email on public.am_indicacoes (lower(email));
create index if not exists am_indicacoes_whatsapp on public.am_indicacoes (whatsapp);
create index if not exists am_indicacoes_crm on public.am_indicacoes (crm_status, crm_tentativas);

alter table public.am_indicacao_pix enable row level security;
alter table public.am_indicacoes enable row level security;
revoke all on public.am_indicacao_pix from anon, authenticated;
revoke all on public.am_indicacoes from anon, authenticated;

create or replace function public.am_indicacao_zap(p_whatsapp text)
returns text language plpgsql immutable set search_path = public as $$
declare d text := regexp_replace(coalesce(p_whatsapp, ''), '\D', '', 'g');
begin
  if d like '55%' and length(d) in (12, 13) then return d; end if;
  if length(d) in (10, 11) then return '55' || d; end if;
  return '';
end $$;

create or replace function public.am_indicacao_pix_ler()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  if not am_is_aluno() then raise exception 'sem permissao'; end if;
  select jsonb_build_object('chave', p.chave, 'tipo', p.tipo, 'atualizado_em', p.atualizado_em)
    into r from am_indicacao_pix p where p.user_id = auth.uid();
  return coalesce(r, 'null'::jsonb);
end $$;

create or replace function public.am_indicacao_pix_salvar(p_chave text, p_tipo text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_chave text := left(trim(coalesce(p_chave, '')), 140);
  v_tipo text := nullif(lower(trim(coalesce(p_tipo, ''))), '');
  v_email text := lower(coalesce(auth.jwt()->>'email', ''));
begin
  if not am_is_aluno() then raise exception 'sem permissao'; end if;
  if length(v_chave) < 3 then raise exception 'chave pix invalida'; end if;
  if v_tipo is not null and v_tipo not in ('cpf', 'cnpj', 'email', 'telefone', 'aleatoria') then
    raise exception 'tipo de chave invalido';
  end if;
  insert into am_indicacao_pix (user_id, email, chave, tipo, atualizado_em)
  values (auth.uid(), v_email, v_chave, v_tipo, now())
  on conflict (user_id) do update set chave = excluded.chave, tipo = excluded.tipo, email = excluded.email, atualizado_em = now();
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.am_indicar(p_contatos jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_email_aluno text := lower(coalesce(auth.jwt()->>'email', ''));
  v_nome text;
  v_turma text;
  item jsonb;
  v_nome_i text;
  v_email text;
  v_zap text;
  v_obs text;
  v_dup boolean;
  v_motivo text;
  v_id uuid;
  ids uuid[] := '{}';
  n int := 0;
begin
  if not am_is_aluno() then raise exception 'sem permissao'; end if;
  if p_contatos is null or jsonb_typeof(p_contatos) <> 'array' or jsonb_array_length(p_contatos) < 1 then
    raise exception 'informe ao menos um contato';
  end if;
  if jsonb_array_length(p_contatos) > 20 then raise exception 'envie no maximo 20 contatos por vez'; end if;
  select a.nome, a.turma into v_nome, v_turma from am_alunos a where a.email = v_email_aluno;
  for item in select value from jsonb_array_elements(p_contatos)
  loop
    v_nome_i := left(trim(coalesce(item->>'nome', '')), 120);
    v_email := lower(left(trim(coalesce(item->>'email', '')), 200));
    v_zap := am_indicacao_zap(item->>'whatsapp');
    v_obs := nullif(left(trim(coalesce(item->>'observacao', '')), 500), '');
    if length(v_nome_i) < 2 then raise exception 'nome invalido'; end if;
    if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'email invalido'; end if;
    if v_zap = '' then raise exception 'whatsapp invalido'; end if;
    v_dup := exists (
      select 1 from am_indicacoes i
      where lower(i.email) = v_email or i.whatsapp = v_zap
    );
    v_motivo := case when v_dup then 'Este e-mail ou WhatsApp já tinha sido indicado antes.' else null end;
    insert into am_indicacoes (
      user_id, indicador_email, indicador_nome, indicador_turma,
      nome, email, whatsapp, observacao, duplicada, duplicada_motivo
    ) values (
      auth.uid(), v_email_aluno, v_nome, v_turma,
      v_nome_i, v_email, v_zap, v_obs, v_dup, v_motivo
    ) returning id into v_id;
    ids := ids || v_id;
    n := n + 1;
  end loop;
  return jsonb_build_object('ok', true, 'n', n, 'ids', to_jsonb(ids));
end $$;

create or replace function public.am_minhas_indicacoes()
returns table(
  id uuid, nome text, email text, whatsapp text, observacao text,
  status text, duplicada boolean, pagamento_status text, pago_em timestamptz, criado_em timestamptz
) language plpgsql stable security definer set search_path = public as $$
begin
  if not am_is_aluno() then raise exception 'sem permissao'; end if;
  return query
    select i.id, i.nome, i.email, i.whatsapp, i.observacao, i.status, i.duplicada, i.pagamento_status, i.pago_em, i.criado_em
    from am_indicacoes i
    where i.user_id = auth.uid()
    order by i.criado_em desc;
end $$;

create or replace function public.am_indicacao_crm_pendentes(p_chave text, p_id uuid default null, p_limite integer default 50)
returns table(
  id uuid, nome text, email text, whatsapp text, observacao text,
  indicador_nome text, indicador_email text, indicador_turma text,
  duplicada boolean, crm_tentativas integer
) language plpgsql stable security definer set search_path = public as $$
begin
  if not am_crm_chave_ok(p_chave) then raise exception 'sem permissao'; end if;
  return query
    select i.id, i.nome, i.email, i.whatsapp, i.observacao,
           i.indicador_nome, i.indicador_email, i.indicador_turma,
           i.duplicada, i.crm_tentativas
    from am_indicacoes i
    where (p_id is null or i.id = p_id)
      and i.crm_status in ('pendente', 'erro')
      and i.crm_tentativas < 10
    order by i.criado_em
    limit least(coalesce(p_limite, 50), 200);
end $$;

create or replace function public.am_indicacao_crm_marcar(p_chave text, p_id uuid, p_status text, p_ref text default null, p_erro text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not am_crm_chave_ok(p_chave) then raise exception 'sem permissao'; end if;
  if p_status not in ('pendente', 'enviado', 'duplicado', 'erro') then raise exception 'status crm invalido'; end if;
  update am_indicacoes set
    crm_status = p_status,
    crm_ref = coalesce(p_ref, crm_ref),
    crm_erro = left(p_erro, 500),
    crm_tentativas = case when p_status = 'pendente' then crm_tentativas else crm_tentativas + 1 end,
    crm_enviado_em = case when p_status in ('enviado', 'duplicado') then now() else crm_enviado_em end,
    duplicada = case when p_status = 'duplicado' then true else duplicada end,
    duplicada_motivo = case
      when p_status = 'duplicado' then coalesce(duplicada_motivo, 'Já havia um card aberto para esta pessoa.')
      else duplicada_motivo
    end,
    atualizado_em = now()
  where id = p_id;
end $$;

create or replace function public.am_admin_indicacoes()
returns table(
  id uuid, user_id uuid, indicador_email text, indicador_nome text, indicador_turma text,
  nome text, email text, whatsapp text, observacao text,
  status text, duplicada boolean, duplicada_motivo text,
  pagamento_status text, pago_em timestamptz, pagamento_obs text,
  crm_status text, crm_ref text, crm_erro text, crm_tentativas integer, crm_enviado_em timestamptz,
  pix_chave text, pix_tipo text, criado_em timestamptz
) language plpgsql stable security definer set search_path = public as $$
begin
  if not am_is_admin() then raise exception 'sem permissao'; end if;
  return query
    select i.id, i.user_id, i.indicador_email, i.indicador_nome, i.indicador_turma,
           i.nome, i.email, i.whatsapp, i.observacao,
           i.status, i.duplicada, i.duplicada_motivo,
           i.pagamento_status, i.pago_em, i.pagamento_obs,
           i.crm_status, i.crm_ref, i.crm_erro, i.crm_tentativas, i.crm_enviado_em,
           p.chave, p.tipo, i.criado_em
    from am_indicacoes i
    left join am_indicacao_pix p on p.user_id = i.user_id
    order by i.duplicada desc, i.criado_em desc;
end $$;

create or replace function public.am_admin_indicacao_status(p_id uuid, p_status text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not am_is_admin() then raise exception 'sem permissao'; end if;
  if p_status not in ('enviada', 'em_conversa', 'fechada', 'perdida') then raise exception 'status invalido'; end if;
  update am_indicacoes set
    status = p_status,
    pagamento_status = case
      when p_status = 'fechada' then coalesce(pagamento_status, 'a_pagar')
      when p_status <> 'fechada' and pagamento_status = 'a_pagar' then null
      else pagamento_status
    end,
    pago_em = case when p_status = 'fechada' then pago_em else null end,
    atualizado_em = now()
  where id = p_id;
end $$;

create or replace function public.am_admin_indicacao_pagamento(p_id uuid, p_status text, p_obs text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not am_is_admin() then raise exception 'sem permissao'; end if;
  if p_status not in ('a_pagar', 'pago') then raise exception 'pagamento invalido'; end if;
  update am_indicacoes set
    pagamento_status = p_status,
    pago_em = case when p_status = 'pago' then now() else null end,
    pagamento_obs = nullif(left(trim(coalesce(p_obs, pagamento_obs, '')), 400), ''),
    atualizado_em = now()
  where id = p_id and status = 'fechada';
  if not found then raise exception 'so e possivel pagar indicacao fechada'; end if;
end $$;

-- Quando o token do CRM falta, registra o motivo sem gastar tentativa.
create or replace function public.am_crm_marcar(p_chave text, p_id uuid, p_status text, p_ref text default null, p_erro text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not am_crm_chave_ok(p_chave) then raise exception 'sem permissao'; end if;
  update am_aplicacoes set crm_status = p_status, crm_ref = coalesce(p_ref, crm_ref), crm_erro = left(p_erro, 500),
    crm_tentativas = case when p_status = 'pendente' then crm_tentativas else crm_tentativas + 1 end,
    crm_enviado_em = case when p_status in ('enviado', 'duplicado') then now() else crm_enviado_em end
  where id = p_id;
end $$;

revoke all on function public.am_indicacao_zap(text) from public, anon, authenticated;
revoke all on function public.am_indicacao_pix_ler() from public, anon;
revoke all on function public.am_indicacao_pix_salvar(text, text) from public, anon;
revoke all on function public.am_indicar(jsonb) from public, anon;
revoke all on function public.am_minhas_indicacoes() from public, anon;
revoke all on function public.am_indicacao_crm_pendentes(text, uuid, integer) from public;
revoke all on function public.am_indicacao_crm_marcar(text, uuid, text, text, text) from public;
revoke all on function public.am_admin_indicacoes() from public, anon;
revoke all on function public.am_admin_indicacao_status(uuid, text) from public, anon;
revoke all on function public.am_admin_indicacao_pagamento(uuid, text, text) from public, anon;

grant execute on function public.am_indicacao_pix_ler() to authenticated;
grant execute on function public.am_indicacao_pix_salvar(text, text) to authenticated;
grant execute on function public.am_indicar(jsonb) to authenticated;
grant execute on function public.am_minhas_indicacoes() to authenticated;
grant execute on function public.am_indicacao_crm_pendentes(text, uuid, integer) to anon, authenticated;
grant execute on function public.am_indicacao_crm_marcar(text, uuid, text, text, text) to anon, authenticated;
grant execute on function public.am_admin_indicacoes() to authenticated;
grant execute on function public.am_admin_indicacao_status(uuid, text) to authenticated;
grant execute on function public.am_admin_indicacao_pagamento(uuid, text, text) to authenticated;
