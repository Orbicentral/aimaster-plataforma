import { redirect } from 'next/navigation';
import { exigirAluno, getAulas, aulaAtual } from '@/lib/data';
export default async function Aulas() {
  await exigirAluno();
  const a = aulaAtual(await getAulas());
  redirect(`/aulas/${a?.numero || 1}`);
}
