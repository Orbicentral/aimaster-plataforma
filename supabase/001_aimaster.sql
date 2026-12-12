create table public.am_alunos (
  email text primary key check (email = lower(email)),
  nome text,
  turma text not null default '4',
  papel text not null default 'aluno' check (papel in ('aluno','admin')),
  criado_em timestamptz not null default now()
);
create table public.am_aulas (
  numero int primary key,
  titulo text not null,
  titulo_curto text not null,
  descricao text,
  inicio timestamptz not null,
  duracao_min int not null default 90,
  liberada_em timestamptz not null,
  meet_url text,
  entrega text,
  icone text
);
create table public.am_aula_conteudo (
  aula int primary key references public.am_aulas(numero) on delete cascade,
  video_youtube_id text,
  capitulos jsonb not null default '[]',
  transcricao text,
  atualizado_em timestamptz not null default now()
);
create table public.am_resumos (
  aula int primary key references public.am_aulas(numero) on delete cascade,
  conteudo jsonb not null,
  publicado boolean not null default false,
  atualizado_em timestamptz not null default now()
);
create table public.am_tarefas (
  aula int primary key references public.am_aulas(numero) on delete cascade,
  titulo text not null,
  descricao text,
  prazo timestamptz
);
create table public.am_materiais (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('skill','tutorial','modelo','video')),
  titulo text not null,
  descricao text,
  aula int references public.am_aulas(numero) on delete set null,
  url text not null,
  meta text,
  destaque boolean not null default false,
  criado_em timestamptz not null default now()
);
create table public.am_projetos (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  nome text,
  problema text,
  link text,
  atualizado_em timestamptz not null default now()
);
create table public.am_entregas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  aula int not null references public.am_aulas(numero),
  link text not null,
  comentario text,
  criado_em timestamptz not null default now()
);
create table public.am_anotacoes (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  aula int not null references public.am_aulas(numero),
  texto text not null default '',
  atualizado_em timestamptz not null default now(),
  primary key (user_id, aula)
);
create table public.am_config (chave text primary key, valor text not null);

alter table public.am_alunos enable row level security;
alter table public.am_aulas enable row level security;
alter table public.am_aula_conteudo enable row level security;
alter table public.am_resumos enable row level security;
alter table public.am_tarefas enable row level security;
alter table public.am_materiais enable row level security;
alter table public.am_projetos enable row level security;
alter table public.am_entregas enable row level security;
alter table public.am_anotacoes enable row level security;
alter table public.am_config enable row level security;

create or replace function public.am_is_aluno() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.am_alunos where email = lower(coalesce(auth.jwt()->>'email','')))
;
$$;
create or replace function public.am_aula_liberada(n int) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.am_aulas where numero = n and liberada_em <= now());
$$;
create or replace function public.am_email_convidado(e text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.am_alunos where email = lower(trim(e)));
$$;

create policy "aluno ve o proprio cadastro" on public.am_alunos for select to authenticated using (email = lower(auth.jwt()->>'email'));
create policy "aluno ve aulas" on public.am_aulas for select to authenticated using (public.am_is_aluno());
create policy "aluno ve conteudo liberado" on public.am_aula_conteudo for select to authenticated using (public.am_is_aluno() and public.am_aula_liberada(aula));
create policy "aluno ve resumo publicado" on public.am_resumos for select to authenticated using (public.am_is_aluno() and publicado and public.am_aula_liberada(aula));
create policy "aluno ve tarefa liberada" on public.am_tarefas for select to authenticated using (public.am_is_aluno() and public.am_aula_liberada(aula));
create policy "aluno ve materiais" on public.am_materiais for select to authenticated using (public.am_is_aluno() and (aula is null or public.am_aula_liberada(aula)));
create policy "aluno le projeto" on public.am_projetos for select to authenticated using (user_id = auth.uid() and public.am_is_aluno());
create policy "aluno cria projeto" on public.am_projetos for insert to authenticated with check (user_id = auth.uid() and public.am_is_aluno());
create policy "aluno edita projeto" on public.am_projetos for update to authenticated using (user_id = auth.uid() and public.am_is_aluno()) with check (user_id = auth.uid());
create policy "aluno le entregas" on public.am_entregas for select to authenticated using (user_id = auth.uid() and public.am_is_aluno());
create policy "aluno entrega" on public.am_entregas for insert to authenticated with check (user_id = auth.uid() and public.am_is_aluno() and public.am_aula_liberada(aula));
create policy "aluno le anotacoes" on public.am_anotacoes for select to authenticated using (user_id = auth.uid());
create policy "aluno cria anotacoes" on public.am_anotacoes for insert to authenticated with check (user_id = auth.uid() and public.am_is_aluno());
create policy "aluno edita anotacoes" on public.am_anotacoes for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

revoke all on function public.am_is_aluno() from public, anon;
revoke all on function public.am_aula_liberada(int) from public, anon;
grant execute on function public.am_is_aluno() to authenticated;
grant execute on function public.am_aula_liberada(int) to authenticated;
grant execute on function public.am_email_convidado(text) to anon, authenticated;

insert into public.am_config values ('mcp_key_sha256', 'af3eb4428ab8923a96d0cce4d771bce90858025cb11430623c4bff93404a455f');
