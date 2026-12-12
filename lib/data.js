import { cache } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export const getSessao = cache(async () => {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data: aluno } = await supabase.from('am_alunos').select('email, nome, papel, turma').maybeSingle();
  return { supabase, user, aluno };
});

export async function exigirAluno() {
  const s = await getSessao();
  if (!s.aluno) redirect('/sem-acesso');
  return s;
}

export const getAulas = cache(async () => {
  const { supabase } = await getSessao();
  const { data } = await supabase.from('am_aulas').select('*').order('numero');
  return data || [];
});

export function aulaAtual(aulas, now = new Date()) {
  const liberadas = aulas.filter((a) => new Date(a.liberada_em) <= now);
  return liberadas[liberadas.length - 1] || aulas[0];
}
