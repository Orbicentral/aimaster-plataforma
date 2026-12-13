import TopBar from '@/components/TopBar';
import Biblioteca from '@/components/Biblioteca';
import { exigirAluno } from '@/lib/data';
import { apontarResumoVisual } from '@/lib/resumos';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Biblioteca' };

export default async function Page() {
  const { supabase } = await exigirAluno();
  const { data } = await supabase.from('am_materiais').select('id,tipo,titulo,descricao,aula,url,meta,destaque').order('criado_em', { ascending: false });
  return (
    <>
      <TopBar kicker="Biblioteca">Tudo para <em>construir</em>.</TopBar>
      <Biblioteca itens={apontarResumoVisual(data || [])} />
    </>
  );
}
