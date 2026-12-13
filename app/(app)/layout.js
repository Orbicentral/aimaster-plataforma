import Sidebar from '@/components/Sidebar';
import RegistrarVisita from '@/components/RegistrarVisita';
import { ClarityIdentidade } from '@/components/Clarity';
import { exigirAluno } from '@/lib/data';
import { idPublico } from '@/lib/idPublico';

export default async function AppLayout({ children }) {
  const { aluno, user } = await exigirAluno();
  const nome = aluno.nome || user.user_metadata?.nome || aluno.email.split('@')[0];
  return (
    <div className="shell">
      <Sidebar nome={nome} turma={aluno.turma} whatsapp={process.env.NEXT_PUBLIC_WHATSAPP_URL || ''} admin={aluno.papel === 'admin'} />
      <ClarityIdentidade id={idPublico(user.id)} papel={aluno.papel} turma={aluno.turma} />
      <RegistrarVisita />
      <main className="main">{children}</main>
    </div>
  );
}
