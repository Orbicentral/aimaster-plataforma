-- O aluno atualiza a própria entrega (link e comentário) enquanto o app permitir.
-- Sem esta policy, "Atualizar entrega" grava uma nova linha e a tela mostra a mais recente.
create policy "aluno atualiza entrega" on public.am_entregas
  for update to authenticated
  using (user_id = auth.uid() and public.am_is_aluno())
  with check (user_id = auth.uid() and public.am_is_aluno());
