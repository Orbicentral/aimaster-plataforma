-- Funil da página /aplicacao: um registro por sessão anônima e etapa (sem dado pessoal, sem cookie)
create table if not exists public.am_funil (
  id bigint generated always as identity primary key,
  sessao text not null check (length(sessao) between 8 and 64),
  evento text not null check (evento in ('visitou', 'iniciou', 'nome', 'whatsapp', 'email', 'empresario', 'enviou', 'grupo')),
  origem text,
  criado_em timestamptz not null default now(),
  unique (sessao, evento)
);
alter table public.am_funil enable row level security;
revoke all on public.am_funil from anon, authenticated;

create or replace function public.am_funil_registrar(p_sessao text, p_evento text, p_origem text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into am_funil (sessao, evento, origem) values (left(p_sessao, 64), p_evento, nullif(left(trim(coalesce(p_origem, '')), 200), ''))
  on conflict (sessao, evento) do nothing;
exception when check_violation then null;
end $$;

create or replace function public.am_admin_funil(p_dias integer default 30)
returns table(evento text, sessoes bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  if not am_is_admin() then raise exception 'sem permissao'; end if;
  return query select f.evento, count(*) from am_funil f where f.criado_em > now() - make_interval(days => coalesce(p_dias, 30)) group by f.evento;
end $$;

revoke all on function public.am_funil_registrar(text, text, text) from public;
revoke all on function public.am_admin_funil(integer) from public, anon;
grant execute on function public.am_funil_registrar(text, text, text) to anon, authenticated;
grant execute on function public.am_admin_funil(integer) to authenticated;
