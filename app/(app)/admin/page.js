import { redirect } from 'next/navigation';
import Icon from '@/components/Icon';
import TopBar from '@/components/TopBar';
import { exigirAluno } from '@/lib/data';
import { dataCurta } from '@/lib/format';
import { adicionarAluno, removerAluno, trocarCodigo } from './actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Alunos' };

const MSG = { email: ['err', 'Nenhum e-mail válido.'], removido: ['ok', 'Aluno removido.'], codigo: ['ok', 'Código atualizado.'] };

export default async function Admin({ searchParams }) {
  const sp = await searchParams;
  const { supabase, aluno } = await exigirAluno();
  if (aluno.papel !== 'admin') redirect('/');
  const [{ data: alunos }, { data: codigo }] = await Promise.all([
    supabase.rpc('am_admin_alunos'),
    supabase.rpc('am_admin_codigo', { p_novo: null }),
  ]);
  const lista = alunos || [];
  const ativos = lista.filter((a) => a.tem_conta).length;
  const msg = sp?.erro ? MSG[sp.erro] : sp?.ok ? (MSG[sp.ok] || ['ok', `${sp.ok} aluno(s) liberado(s).`]) : null;

  return (
    <>
      <TopBar kicker="Turma #4">Gestão de <em>alunos</em>.</TopBar>
      {msg ? <div className={`alert alert-${msg[0]}`} role="status">{msg[1]}</div> : null}

      <div className="row" style={{ alignItems: 'stretch' }}>
        <section className="navy" style={{ flex: '1 1 320px', borderRadius: 26, padding: 28, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <span className="kicker" style={{ fontSize: 10, color: 'var(--pink-soft)' }}>Código da turma</span>
          <span className="mono" style={{ fontSize: 34, letterSpacing: '.08em' }}>{codigo || '—'}</span>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: 'rgba(250,250,247,.75)' }}>Mande no grupo junto com o link <strong>aimaster.orbi.design/primeiro-acesso</strong>. Quem tiver o código cria a própria conta.</p>
          <form action={trocarCodigo} style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
            <input className="input" name="codigo" minLength={4} maxLength={24} placeholder="Novo código" style={{ height: 44, background: 'rgba(255,255,255,.12)', color: '#fff', borderColor: 'rgba(255,255,255,.2)' }} />
            <button className="btn btn-primary" type="submit" style={{ height: 44 }}>Trocar</button>
          </form>
        </section>
        <section className="glass" style={{ flex: '1 1 320px', borderRadius: 26, padding: 28, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <span className="kicker">Liberar por e-mail</span>
          <form action={adicionarAluno} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <textarea className="input" name="emails" rows={3} placeholder="Um ou vários e-mails, separados por vírgula ou linha" />
            <button className="btn btn-primary" type="submit" style={{ alignSelf: 'flex-start' }}><Icon name="users" size={18} color="#fff" stroke={1.9} />Liberar acesso</button>
          </form>
          <div style={{ display: 'flex', gap: 24, marginTop: 'auto' }}>
            <span><strong className="serif" style={{ fontSize: 34 }}>{lista.length}</strong> <span className="muted">liberados</span></span>
            <span><strong className="serif" style={{ fontSize: 34 }}>{ativos}</strong> <span className="muted">com conta</span></span>
          </div>
        </section>
      </div>

      <section className="card" style={{ borderRadius: 24, padding: '10px 24px' }}>
        {lista.length ? lista.map((a) => (
          <div key={a.email} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 0', borderBottom: '1px solid var(--line)', flexWrap: 'wrap' }}>
            <span aria-hidden="true" style={{ width: 36, height: 36, borderRadius: 999, background: 'linear-gradient(135deg,#86A0FF,#FF5AA8)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600 }}>{(a.nome || a.email).charAt(0).toUpperCase()}</span>
            <span style={{ display: 'flex', flexDirection: 'column', flex: '1 1 220px', minWidth: 0 }}>
              <strong style={{ fontSize: 14.5 }}>{a.nome || a.email.split('@')[0]}{a.papel === 'admin' ? <span className="chip chip-pink" style={{ marginLeft: 8, height: 22 }}>admin</span> : null}</strong>
              <span className="muted" style={{ fontSize: 12.5 }}>{a.email}</span>
            </span>
            <span className={`chip ${a.tem_conta ? '' : 'chip-soft'}`} style={a.tem_conta ? { background: 'rgba(63,207,142,.14)', color: '#0d6b43' } : undefined}>
              <Icon name={a.tem_conta ? 'check' : 'clock'} size={13} />{a.tem_conta ? 'Conta criada' : 'Aguardando'}
            </span>
            <span className="muted" style={{ fontSize: 12.5, minWidth: 90 }}>{a.entregas} entrega{a.entregas == 1 ? '' : 's'}</span>
            <span className="muted" style={{ fontSize: 12.5, minWidth: 80 }}>{dataCurta(a.criado_em)}</span>
            {a.papel !== 'admin' ? (
              <form action={removerAluno}>
                <input type="hidden" name="email" value={a.email} />
                <button type="submit" className="icon-btn" aria-label={`Remover ${a.email}`} style={{ background: 'rgba(203,2,105,.06)', color: '#9b0050', width: 36, height: 36 }}><Icon name="trash" size={16} /></button>
              </form>
            ) : <span style={{ width: 36 }} />}
          </div>
        )) : <p className="muted" style={{ padding: '20px 0' }}>Nenhum aluno ainda.</p>}
      </section>
    </>
  );
}
