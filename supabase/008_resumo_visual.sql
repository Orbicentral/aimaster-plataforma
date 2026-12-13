-- Resumo visual da aula 1. Não executado em produção por este PR.
-- O card da biblioteca passa a abrir a página /resumo/1
-- (PDF e imagem ficam nessa página, com o arquivo original).

update public.am_materiais
set url = '/resumo/1',
    meta = coalesce(nullif(meta, ''), 'PDF · A3')
where id = '90b4d776-691d-4353-aca1-25448823f073';
