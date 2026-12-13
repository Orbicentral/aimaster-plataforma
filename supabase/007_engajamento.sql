-- Painel de engajamento da turma. Não executado em produção por este PR.
-- am_is_admin já é usada pelos RPCs do admin; recriada aqui com a mesma regra
-- (e-mail do JWT com papel admin) para um banco que ainda não a tenha.

create or replace function public.am_is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.am_alunos
    where email = lower(coalesce(auth.jwt()->>'email', ''))
      and papel = 'admin'
  );
$$;

create table if not exists public.am_presencas (
  email text not null check (email = lower(email)),
  aula int not null references public.am_aulas(numero) on delete cascade,
  presente boolean not null default true,
  minutos int,
  fonte text not null default 'manual' check (fonte in ('manual', 'meet')),
  atualizado_em timestamptz not null default now(),
  primary key (email, aula)
);

create table if not exists public.am_atividade (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  tipo text not null check (tipo in (
    'visita', 'video_play', 'video_progresso', 'capitulo',
    'resumo', 'resumo_pdf', 'material',
    'post_download', 'post_share', 'post_zip'
  )),
  aula int,
  valor int,
  criado_em timestamptz not null default now()
);
create index if not exists am_atividade_user_em on public.am_atividade (user_id, criado_em desc);

alter table public.am_presencas enable row level security;
alter table public.am_atividade enable row level security;

drop policy if exists "admin presencas" on public.am_presencas;
create policy "admin presencas" on public.am_presencas
  for all to authenticated
  using (public.am_is_admin())
  with check (public.am_is_admin());

drop policy if exists "aluno registra atividade" on public.am_atividade;
create policy "aluno registra atividade" on public.am_atividade
  for insert to authenticated
  with check (user_id = auth.uid() and public.am_is_aluno());

drop policy if exists "admin le atividade" on public.am_atividade;
create policy "admin le atividade" on public.am_atividade
  for select to authenticated
  using (public.am_is_admin());

create or replace function public.am_admin_engajamento(p_turma text default '4')
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  turma text := coalesce(nullif(p_turma, ''), '4');
  r jsonb;
begin
  if not public.am_is_admin() then
    raise exception 'sem permissao';
  end if;
  select jsonb_build_object(
    'alunos', coalesce((
      select jsonb_agg(jsonb_build_object(
        'email', a.email,
        'nome', a.nome,
        'papel', a.papel,
        'tem_conta', u.id is not null,
        'primeiro_acesso', u.created_at,
        'ultimo_acesso', u.last_sign_in_at
      ) order by a.nome nulls last)
      from public.am_alunos a
      left join auth.users u on lower(u.email) = a.email
      where a.turma = turma and a.papel = 'aluno'
    ), '[]'::jsonb),
    'presencas', coalesce((
      select jsonb_agg(jsonb_build_object(
        'email', p.email, 'aula', p.aula, 'presente', p.presente,
        'minutos', p.minutos, 'fonte', p.fonte, 'em', p.atualizado_em
      ))
      from public.am_presencas p
      join public.am_alunos a on a.email = p.email
      where a.turma = turma
    ), '[]'::jsonb),
    'atividades', coalesce((
      select jsonb_agg(jsonb_build_object(
        'email', lower(u.email), 'tipo', t.tipo, 'aula', t.aula, 'valor', t.valor, 'em', t.criado_em
      ))
      from public.am_atividade t
      join auth.users u on u.id = t.user_id
      join public.am_alunos a on a.email = lower(u.email)
      where a.turma = turma and t.criado_em > now() - interval '120 days'
    ), '[]'::jsonb),
    'entregas', coalesce((
      select jsonb_agg(jsonb_build_object(
        'email', lower(u.email), 'aula', e.aula, 'em', e.criado_em
      ))
      from public.am_entregas e
      join auth.users u on u.id = e.user_id
      join public.am_alunos a on a.email = lower(u.email)
      where a.turma = turma
    ), '[]'::jsonb),
    'tarefas', coalesce((
      select jsonb_agg(jsonb_build_object('aula', tf.aula, 'prazo', tf.prazo))
      from public.am_tarefas tf
    ), '[]'::jsonb)
  ) into r;
  return r;
end;
$$;

revoke all on function public.am_is_admin() from public, anon;
grant execute on function public.am_is_admin() to authenticated;
revoke all on function public.am_admin_engajamento(text) from public, anon;
grant execute on function public.am_admin_engajamento(text) to authenticated;

grant select, insert, update, delete on public.am_presencas to authenticated;
grant select, insert on public.am_atividade to authenticated;
