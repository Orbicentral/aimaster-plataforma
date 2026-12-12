import AuthShell from '@/components/AuthShell';
export const metadata = { title: 'Sem acesso' };
export default function SemAcesso() {
  return (
    <AuthShell>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <span className="kicker pink">Acesso</span>
        <h2 style={{ margin: 0, fontSize: 26, fontWeight: 600 }}>Seu e-mail ainda não está na turma</h2>
        <p className="muted" style={{ margin: 0, fontSize: 15, lineHeight: 1.55 }}>Fale com o Edu no grupo do WhatsApp para liberar seu acesso.</p>
        <a href="/sair" className="btn btn-ghost">Sair e usar outro e-mail</a>
      </div>
    </AuthShell>
  );
}
