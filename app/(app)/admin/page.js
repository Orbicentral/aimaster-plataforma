import { redirect } from 'next/navigation';
import Icon from '@/components/Icon';
import TopBar from '@/components/TopBar';
import { exigirAluno } from '@/lib/data';
import { dataCurta } from '@/lib/format';
import { adicionarAluno, trocarInscricao } from './actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Alunos' };

const MSG = { email: ['err', 'Nenhum e-mail válido.'], inscricao: ['ok', 'Inscrições atualizadas.'] };

export default async function Admin({ searchParams }) {
  const sp = await searchParams;
  const { supabase, aluno } = await exigirAluno();
  if (aluno.papel !== 'admin') redirect('/');
  const [{ data: alunos }, { data: aberta }] = await Promise.all([
    supabase.rpc('am_admin_alunos'),
    supabase.rpc('am_admin_inscricao', { p_aberta: null }),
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
          <span className="kicker" style={{ fontSize: 10, color: 'var(--pink-soft)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 8, height: 8, borderRadius: 999, background: aberta ? '#3FCF8E' : '#FF5AA8' }} />Inscrições {aberta ? 'abertas' : 'fechadas'}
          </span>
          <span className="mono" style={{ fontSize: 17, wordBreak: 'break-all' }}>aimaster.orbi.design/primeiro-acesso</span>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: 'rgba(250,250,247,.75)' }}>{aberta ? 'Quem abrir esse link cria a conta e já entra na turma. Feche quando todos tiverem entrado.' : 'Só os e-mails liberados ao lado conseguem criar conta.'}</p>
          <form action={trocarInscricao} style={{ marginTop: 'auto' }}>
            <input type="hidden" name="aberta" value={aberta ? 'false' : 'true'} />
            <button className={aberta ? 'btn btn-ghost-dark glass-dark' : 'btn btn-primary'} type="submit">{aberta ? 'Fechar inscrições' : 'Abrir inscrições'}</button>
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
            
          </div>
        )) : <p className="muted" style={{ padding: '20px 0' }}>Nenhum aluno ainda.</p>}
      </section>
    </>
  );
}
