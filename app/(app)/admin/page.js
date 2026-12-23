import { redirect } from 'next/navigation';
import Icon from '@/components/Icon';
import TopBar from '@/components/TopBar';
import { exigirAluno, getAulas } from '@/lib/data';
import { dataCurta } from '@/lib/format';
import StatusAplicacao from '@/components/StatusAplicacao';
import { adicionarAluno, trocarInscricao, trocarAplicacao, statusAplicacao, reenviarCrm } from './actions';
import EngajamentoPainel from '@/components/EngajamentoPainel';
import IndicacoesAdmin from '@/components/IndicacoesAdmin';
import { montarEngajamento } from '@/lib/engajamento';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Alunos' };

const MSG = { email: ['err', 'Nenhum e-mail válido.'], inscricao: ['ok', 'Inscrições atualizadas.'], aplicacao: ['ok', 'Aplicações atualizadas.'], presenca: ['ok', 'Presença da aula atualizada.'] };
const CRM_ROTULO = { enviado: 'No Orbi Space', duplicado: 'Já estava no CRM', pendente: 'CRM pendente', erro: 'Erro no CRM' };
const zapFmt = (z) => { const d = String(z || '').replace(/^55/, ''); return d.length >= 10 ? `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}` : z; };

export default async function Admin({ searchParams }) {
  const sp = await searchParams;
  const { supabase, aluno } = await exigirAluno();
  if (aluno.papel !== 'admin') redirect('/');
  const aulasTodas = await getAulas();
  const { data: bruto, error: engErro } = await supabase.rpc('am_admin_engajamento', { p_turma: '4' });
  const painel = !engErro && bruto ? montarEngajamento({
    alunos: bruto.alunos || [],
    aulas: aulasTodas,
    presencas: bruto.presencas || [],
    entregas: bruto.entregas || [],
    tarefas: bruto.tarefas || [],
    atividades: bruto.atividades || [],
  }) : null;
  const [{ data: alunos }, { data: nps }, { data: aberta }, { data: aplicacoes }, { data: aplicacaoAberta }] = await Promise.all([
    supabase.rpc('am_admin_alunos'),
    supabase.rpc('am_admin_nps'),
    supabase.rpc('am_admin_inscricao', { p_aberta: null }),
    supabase.rpc('am_admin_aplicacoes_crm'),
    supabase.rpc('am_admin_aplicacao_aberta', { p_aberta: null }),
  ]);
  const { data: indicacoes, error: indicErro } = await supabase.rpc('am_admin_indicacoes');
  const { data: funilDados } = await supabase.rpc('am_admin_funil', { p_dias: 30 });
  const funilMapa = Object.fromEntries((funilDados || []).map((x) => [x.evento, Number(x.sessoes)]));
  const funilBase = funilMapa.visitou || 0;
  const FUNIL = [['visitou', 'Visitou a página'], ['iniciou', 'Começou a preencher'], ['nome', 'Nome'], ['whatsapp', 'WhatsApp'], ['email', 'E-mail'], ['empresario', 'Empresário?'], ['enviou', 'Enviou a aplicação'], ['grupo', 'Entrou no grupo']];
  const apps = aplicacoes || [];
  const appsEmp = apps.filter((a) => a.empresario).length;
  const appsNovas = apps.filter((a) => a.status === 'nova').length;
  const temCrm = apps.some((a) => 'crm_status' in a);
  const appsCrmFalta = apps.filter((a) => a.crm_status === 'pendente' || a.crm_status === 'erro').length;
  const porAula = [1, 2, 3, 4].map((n) => {
    const r = (nps || []).filter((x) => x.aula === n);
    const prom = r.filter((x) => x.nota >= 9).length, det = r.filter((x) => x.nota <= 6).length;
    return { n, r, media: r.length ? (r.reduce((a, x) => a + x.nota, 0) / r.length).toFixed(1) : null, nps: r.length ? Math.round(((prom - det) / r.length) * 100) : null };
  }).filter((a) => a.r.length);
  const lista = alunos || [];
  const ativos = lista.filter((a) => a.tem_conta).length;
  const msg = sp?.erro ? MSG[sp.erro] : sp?.ok === 'crm'
    ? (Number(sp.e) ? ['err', `${sp.n || 0} enviada(s) ao Orbi Space, ${sp.e} ainda com erro. Veja o motivo na lista.`] : ['ok', `${sp.n || 0} aplicação(ões) enviada(s) ao Orbi Space.`])
    : sp?.ok === 'crmind'
    ? (Number(sp.e) ? ['err', `${sp.n || 0} indicação(ões) enviada(s), ${sp.e} ainda com erro.`] : ['ok', `${sp.n || 0} indicação(ões) enviada(s).`])
    : sp?.ok ? (MSG[sp.ok] || ['ok', `${sp.ok} aluno(s) liberado(s).`]) : null;

  return (
    <>
      <TopBar kicker="Turma #4">Gestão de <em>alunos</em>.</TopBar>
      {msg ? <div className={`alert alert-${msg[0]}`} role="status">{msg[1]}</div> : null}
      {painel ? <EngajamentoPainel painel={painel} aulas={aulasTodas.map((a) => ({ numero: a.numero }))} /> : (
        <p className="muted">O painel de engajamento aparece depois de aplicar <span className="mono">supabase/007_engajamento.sql</span>.</p>
      )}

      <div className="row" style={{ alignItems: 'stretch' }}>
        <section className="navy" style={{ flex: '1 1 320px', borderRadius: 26, padding: 28, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <span className="kicker" style={{ fontSize: 10, color: 'var(--pink-soft)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 8, height: 8, borderRadius: 999, background: aberta ? '#3FCF8E' : '#FF5AA8' }} />Inscrições {aberta ? 'abertas' : 'fechadas'}
          </span>
          <span className="mono" style={{ fontSize: 26, fontWeight: 600, letterSpacing: '.06em' }}>AIMASTER4</span>
          <span className="mono" style={{ fontSize: 14, wordBreak: 'break-all', color: 'rgba(250,250,247,.8)' }}>aimaster.orbi.design/primeiro-acesso?turma=AIMASTER4</span>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: 'rgba(250,250,247,.75)' }}>{aberta ? 'Código da turma #4. O link já abre com ele preenchido: a pessoa cria a senha e entra na turma. Feche quando todos tiverem entrado.' : 'Só os e-mails liberados ao lado conseguem criar conta.'}</p>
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

      <section id="aplicacoes" style={{ display: 'flex', flexDirection: 'column', gap: 14, scrollMarginTop: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
          <h2 className="section-title">Aplicações · próxima turma</h2>
          <span className="muted" style={{ fontSize: 13 }}>Link público: aimaster.orbi.design/aplicacao</span>
        </div>
        <div className="card" style={{ borderRadius: 24, padding: 24, display: 'flex', gap: 28, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="kicker" style={{ fontSize: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 8, height: 8, borderRadius: 999, background: aplicacaoAberta ? '#3FCF8E' : '#FF5AA8' }} />Aplicações {aplicacaoAberta ? 'abertas' : 'fechadas'}
          </span>
          <span><strong className="serif" style={{ fontSize: 34 }}>{apps.length}</strong> <span className="muted">aplicações</span></span>
          <span><strong className="serif" style={{ fontSize: 34 }}>{appsEmp}</strong> <span className="muted">empresários</span></span>
          <span><strong className="serif" style={{ fontSize: 34 }}>{appsNovas}</strong> <span className="muted">a contatar</span></span>
          {temCrm ? <span><strong className="serif" style={{ fontSize: 34 }}>{apps.length - appsCrmFalta}</strong> <span className="muted">no Orbi Space</span></span> : null}
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {appsCrmFalta ? (
            <form action={reenviarCrm}><button className="btn btn-ghost" type="submit">Enviar {appsCrmFalta} ao Orbi Space</button></form>
          ) : null}
          <form action={trocarAplicacao}>
            <input type="hidden" name="aberta" value={aplicacaoAberta ? 'false' : 'true'} />
            <button className={aplicacaoAberta ? 'btn btn-ghost' : 'btn btn-primary'} type="submit">{aplicacaoAberta ? 'Fechar aplicações' : 'Abrir aplicações'}</button>
          </form>
          </div>
        </div>
        {funilDados ? (
          <div className="card" style={{ borderRadius: 24, padding: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="kicker">Funil da página · últimos 30 dias</span>
            {FUNIL.map(([k, t]) => {
              const v = funilMapa[k] || 0;
              const pct = funilBase ? Math.round((v / funilBase) * 100) : 0;
              return (
                <div key={k} className="funil-linha" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 150px) minmax(0, 1fr) auto', gap: 12, alignItems: 'center', fontSize: 13.5 }}>
                  <span>{t}</span>
                  <span style={{ height: 10, borderRadius: 999, background: 'rgba(8,22,81,.06)', overflow: 'hidden' }}>
                    <span style={{ display: 'block', height: '100%', width: `${pct}%`, background: 'var(--grad-progress)', borderRadius: 999 }} />
                  </span>
                  <span className="mono" style={{ textAlign: 'right' }}>{v} · {pct}%</span>
                </div>
              );
            })}
          </div>
        ) : null}
        {apps.length ? (
          <div className="card" style={{ borderRadius: 24, padding: '10px 24px' }}>
            {apps.map((a) => (
              <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 0', borderBottom: '1px solid var(--line)', flexWrap: 'wrap' }}>
                <span style={{ display: 'flex', flexDirection: 'column', flex: '1 1 220px', minWidth: 0 }}>
                  <strong style={{ fontSize: 14.5 }}>{a.nome}{a.empresario ? <span className="chip chip-pink" style={{ marginLeft: 8, height: 22 }}><Icon name="briefcase" size={12} />empresário</span> : null}</strong>
                  <span className="muted" style={{ fontSize: 12.5, overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.email}{a.origem ? ` · ${a.origem}` : ''}</span>
                  {a.crm_erro ? <span style={{ fontSize: 12.5, color: '#9b0050' }}>{a.crm_erro}</span> : null}
                </span>
                <a className="chip" href={`https://wa.me/${a.whatsapp}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', background: 'rgba(63,207,142,.14)', color: '#0d6b43' }}>
                  <Icon name="whatsapp" size={14} />{zapFmt(a.whatsapp)}
                </a>
                {a.crm_status ? <span className="chip" title={a.crm_erro || ''} style={{ background: a.crm_status === 'erro' ? 'rgba(203,2,105,.1)' : a.crm_status === 'pendente' ? 'rgba(8,22,81,.06)' : 'rgba(134,160,255,.18)', color: a.crm_status === 'erro' ? '#9b0050' : a.crm_status === 'pendente' ? '#5a678c' : '#2b3f9e' }}>
                  <Icon name={a.crm_status === 'erro' ? 'bell' : a.crm_status === 'pendente' ? 'clock' : 'check'} size={13} />{CRM_ROTULO[a.crm_status] || 'CRM'}
                </span> : null}
                <span className="muted" style={{ fontSize: 12.5, minWidth: 80 }}>{dataCurta(a.criado_em)}</span>
                <StatusAplicacao id={a.id} status={a.status} action={statusAplicacao} />
              </div>
            ))}
          </div>
        ) : <p className="muted">Nenhuma aplicação ainda.</p>}
      </section>

      <IndicacoesAdmin lista={indicacoes} erro={indicErro} />

      <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
          <h2 className="section-title">Avaliações (NPS)</h2>
          <span className="muted" style={{ fontSize: 13 }}>Link para a turma: aimaster.orbi.design/nps/1, /nps/2…</span>
        </div>
        {porAula.length ? porAula.map((a) => (
          <div key={a.n} className="card" style={{ borderRadius: 24, padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', gap: 28, alignItems: 'baseline', flexWrap: 'wrap' }}>
              <span className="kicker pink">Aula {String(a.n).padStart(2, '0')}</span>
              <span><strong className="serif" style={{ fontSize: 34 }}>{a.nps}</strong> <span className="muted">NPS</span></span>
              <span><strong className="serif" style={{ fontSize: 34 }}>{a.media}</strong> <span className="muted">média</span></span>
              <span><strong className="serif" style={{ fontSize: 34 }}>{a.r.length}</strong> <span className="muted">respostas</span></span>
            </div>
            {a.r.map((x, i) => (
              <div key={i} style={{ display: 'flex', gap: 14, alignItems: 'flex-start', paddingTop: 12, borderTop: '1px solid var(--line)' }}>
                <span className="tile" style={{ width: 38, height: 38, borderRadius: 12, fontWeight: 700, background: x.nota >= 9 ? 'rgba(63,207,142,.15)' : x.nota >= 7 ? 'rgba(255,200,92,.22)' : 'rgba(203,2,105,.1)', color: x.nota >= 9 ? '#0d6b43' : x.nota >= 7 ? '#8A5A00' : '#9b0050' }}>{x.nota}</span>
                <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <strong style={{ fontSize: 14 }}>{x.nome || 'Anônimo'}</strong>
                  <span className="muted" style={{ fontSize: 14, lineHeight: 1.5 }}>{x.comentario || 'Sem comentário.'}</span>
                </span>
              </div>
            ))}
          </div>
        )) : <p className="muted">Nenhuma avaliação ainda.</p>}
      </section>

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
