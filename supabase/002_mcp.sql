create or replace function public.am_mcp(chave text, acao text, dados jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  r jsonb;
  n int;
begin
  if chave is null or encode(extensions.digest(chave, 'sha256'), 'hex') is distinct from (select valor from am_config where chave = 'mcp_key_sha256') then
    raise exception 'chave invalida';
  end if;
  dados := coalesce(dados, '{}'::jsonb);

  if acao = 'listar_aulas' then
    select coalesce(jsonb_agg(jsonb_build_object(
      'numero', a.numero, 'titulo', a.titulo, 'titulo_curto', a.titulo_curto, 'inicio', a.inicio, 'liberada_em', a.liberada_em,
      'meet_url', a.meet_url, 'entrega', a.entrega,
      'video_youtube_id', c.video_youtube_id, 'capitulos', coalesce(c.capitulos, '[]'::jsonb),
      'tem_transcricao', c.transcricao is not null,
      'resumo', case when s.aula is null then 'nenhum' when s.publicado then 'publicado' else 'rascunho' end,
      'tarefa', t.titulo) order by a.numero), '[]'::jsonb) into r
    from am_aulas a left join am_aula_conteudo c on c.aula = a.numero left join am_resumos s on s.aula = a.numero left join am_tarefas t on t.aula = a.numero;
    return r;

  elsif acao = 'salvar_aula' then
    n := (dados->>'numero')::int;
    if n is null then raise exception 'numero obrigatorio'; end if;
    update am_aulas set
      titulo = coalesce(dados->>'titulo', titulo),
      titulo_curto = coalesce(dados->>'titulo_curto', titulo_curto),
      descricao = coalesce(dados->>'descricao', descricao),
      inicio = coalesce((dados->>'inicio')::timestamptz, inicio),
      liberada_em = coalesce((dados->>'liberada_em')::timestamptz, liberada_em),
      meet_url = coalesce(dados->>'meet_url', meet_url),
      entrega = coalesce(dados->>'entrega', entrega)
    where numero = n;
    if not found then raise exception 'aula % nao existe', n; end if;
    if dados ? 'video_youtube_id' or dados ? 'capitulos' or dados ? 'transcricao' then
      insert into am_aula_conteudo (aula, video_youtube_id, capitulos, transcricao)
      values (n, dados->>'video_youtube_id', coalesce(dados->'capitulos', '[]'::jsonb), dados->>'transcricao')
      on conflict (aula) do update set
        video_youtube_id = coalesce(excluded.video_youtube_id, am_aula_conteudo.video_youtube_id),
        capitulos = case when dados ? 'capitulos' then excluded.capitulos else am_aula_conteudo.capitulos end,
        transcricao = coalesce(excluded.transcricao, am_aula_conteudo.transcricao),
        atualizado_em = now();
    end if;
    return jsonb_build_object('ok', true, 'aula', n);

  elsif acao = 'publicar_resumo' then
    n := (dados->>'aula')::int;
    if n is null or dados->'conteudo' is null then raise exception 'aula e conteudo obrigatorios'; end if;
    insert into am_resumos (aula, conteudo, publicado) values (n, dados->'conteudo', coalesce((dados->>'publicado')::boolean, true))
    on conflict (aula) do update set conteudo = excluded.conteudo, publicado = excluded.publicado, atualizado_em = now();
    return jsonb_build_object('ok', true, 'aula', n);

  elsif acao = 'ler_resumo' then
    select to_jsonb(s) into r from am_resumos s where aula = (dados->>'aula')::int;
    return coalesce(r, 'null'::jsonb);

  elsif acao = 'salvar_tarefa' then
    n := (dados->>'aula')::int;
    insert into am_tarefas (aula, titulo, descricao, prazo) values (n, dados->>'titulo', dados->>'descricao', (dados->>'prazo')::timestamptz)
    on conflict (aula) do update set titulo = coalesce(excluded.titulo, am_tarefas.titulo), descricao = coalesce(excluded.descricao, am_tarefas.descricao), prazo = coalesce(excluded.prazo, am_tarefas.prazo);
    return jsonb_build_object('ok', true, 'aula', n);

  elsif acao = 'adicionar_material' then
    insert into am_materiais (tipo, titulo, descricao, aula, url, meta, destaque)
    values (dados->>'tipo', dados->>'titulo', dados->>'descricao', (dados->>'aula')::int, dados->>'url', dados->>'meta', coalesce((dados->>'destaque')::boolean, false))
    returning jsonb_build_object('ok', true, 'id', id) into r;
    if coalesce((dados->>'destaque')::boolean, false) then
      update am_materiais set destaque = false where destaque and id <> (r->>'id')::uuid;
    end if;
    return r;

  elsif acao = 'listar_materiais' then
    select coalesce(jsonb_agg(to_jsonb(m) order by m.criado_em desc), '[]'::jsonb) into r from am_materiais m;
    return r;

  elsif acao = 'remover_material' then
    delete from am_materiais where id = (dados->>'id')::uuid;
    return jsonb_build_object('ok', found);

  elsif acao = 'adicionar_alunos' then
    insert into am_alunos (email, nome, papel)
    select lower(trim(x->>'email')), x->>'nome', coalesce(x->>'papel', 'aluno') from jsonb_array_elements(dados->'alunos') x
    on conflict (email) do update set nome = coalesce(excluded.nome, am_alunos.nome), papel = excluded.papel;
    get diagnostics n = row_count;
    return jsonb_build_object('ok', true, 'salvos', n);

  elsif acao = 'remover_aluno' then
    delete from am_alunos where email = lower(trim(dados->>'email'));
    return jsonb_build_object('ok', found);

  elsif acao = 'listar_alunos' then
    select coalesce(jsonb_agg(jsonb_build_object(
      'email', al.email, 'nome', al.nome, 'papel', al.papel,
      'conta_criada', u.id is not null,
      'projeto', p.nome,
      'entregas', (select count(*) from am_entregas e where e.user_id = u.id)) order by al.nome nulls last), '[]'::jsonb) into r
    from am_alunos al left join auth.users u on lower(u.email) = al.email left join am_projetos p on p.user_id = u.id;
    return r;

  elsif acao = 'listar_entregas' then
    select coalesce(jsonb_agg(jsonb_build_object(
      'aula', e.aula, 'email', u.email, 'nome', al.nome, 'link', e.link, 'comentario', e.comentario, 'criado_em', e.criado_em) order by e.criado_em desc), '[]'::jsonb) into r
    from am_entregas e join auth.users u on u.id = e.user_id left join am_alunos al on al.email = lower(u.email)
    where (dados->>'aula') is null or e.aula = (dados->>'aula')::int;
    return r;
  end if;

  raise exception 'acao desconhecida: %', acao;
end $$;
revoke all on function public.am_mcp(text, text, jsonb) from public;
grant execute on function public.am_mcp(text, text, jsonb) to anon;

insert into public.am_aulas (numero, titulo, titulo_curto, descricao, inicio, liberada_em, entrega, icone) values
 (1, 'Princípios da IA e Produto & Descobrir o problema certo para resolver', 'Descobrir o problema certo', 'Design Thinking, Double Diamond e entrevistas.', '2026-12-12 09:00-03', '2026-12-12 00:00-03', 'Documento do problema', 'target'),
 (2, 'Primeira versão do seu produto: como priorizar e desenhar um MVP', 'Priorizar e desenhar o MVP', 'MVP, MoSCoW, UX/UI e usabilidade.', '2026-12-19 09:00-03', '2026-12-19 00:00-03', 'Escopo e telas do MVP', 'layers'),
 (3, 'Fluxos de automação pro dia a dia e Construção com IA', 'Construção com IA', 'Banco e login, voz, imagem e agentes.', '2026-12-26 09:00-03', '2026-12-26 00:00-03', 'Versão 1 funcionando', 'code'),
 (4, 'Segurança de dados, publicação e melhoria contínua do produto', 'Segurança e publicação', 'Autenticação, RLS, segredos, OWASP básico e deploy na Vercel.', '2027-01-04 12:00-03', '2027-01-04 00:00-03', 'Software no ar', 'rocket');
