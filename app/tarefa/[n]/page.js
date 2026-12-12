import { notFound } from 'next/navigation';
import TarefaDoc from '@/components/TarefaDoc';
import { exigirAluno, getAulas } from '@/lib/data';
import { pad } from '@/lib/format';

export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }) {
  const { n } = await params;
  return { title: `Tarefa da Aula ${pad(n)}` };
}

export default async function TarefaGuia({ params }) {
  const { n } = await params;
  const num = parseInt(n, 10);
  const { supabase } = await exigirAluno();
  const aulas = await getAulas();
  const aula = aulas.find((a) => a.numero === num);
  if (!aula) notFound();
  const { data: t } = await supabase.from('am_tarefas').select('titulo, descricao, prazo, guia').eq('aula', num).maybeSingle();
  if (!t) notFound();
  const prox = aulas.find((a) => a.numero === num + 1);

  return <TarefaDoc t={t} num={num} prox={prox} />;
}
