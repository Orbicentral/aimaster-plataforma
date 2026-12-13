import Sidebar from '@/components/Sidebar';
import RegistrarVisita from '@/components/RegistrarVisita';
import { exigirAluno } from '@/lib/data';

export default async function AppLayout({ children }) {
  const { aluno, user } = await exigirAluno();
  const nome = aluno.nome || user.user_metadata?.nome || aluno.email.split('@')[0];
  return (
    <div className="shell">
      <Sidebar nome={nome} turma={aluno.turma} whatsapp={process.env.NEXT_PUBLIC_WHATSAPP_URL || ''} admin={aluno.papel === 'admin'} />
      <RegistrarVisita />
      <main className="main">{children}</main>
    </div>
  );
}
