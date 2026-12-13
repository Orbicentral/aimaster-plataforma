import Icon from '@/components/Icon';
import Selo from '@/components/Selo';
import { exigirAluno, getAulas, aulaAtual } from '@/lib/data';
import { statusAula, diaCurto, dataCurta, pad } from '@/lib/format';
import { salvarProjeto, entregar } from './actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Meu espaço' };

const ETAPAS = [['target', 'Problema', 'Documento do problema'], ['layers', 'MVP', 'Escopo e telas'], ['code', 'Versão 1', 'Software funcionando'], ['rocket', 'No ar', 'Link publicado']];
const MSG = { 'ok=projeto': ['ok', 'Projeto salvo.'], 'erro=projeto': ['err', 'Não foi possível salvar o projeto.'], 'ok=entrega': ['ok', 'Entrega enviada. O Edu vai ver no painel.'], 'erro=entrega': ['err', 'Não foi possível enviar. A aula já está liberada?'], 'erro=link': ['err', 'Cole um link válido, começando com https://'], 'erro=prazo': ['err', 'O prazo encerrou. Esta entrega não pode mais ser alterada.'] };

export default async function MeuEspaco({ searchParams }) {
  const sp = await searchParams;
  const { supabase, aluno, user } = await exigirAluno();
  const aulas = await getAulas();
  const atual = aulaAtual(aulas);
  const liberadas = aulas.filter((a) => statusAula(a) !== 'bloqueada');
  const [{ data: projeto }, { data: entregas }, { data: tarefas }] = await Promise.all([
    supabase.from('am_projetos').select('*').maybeSingle(),
    supabase.from('am_entregas').select('id, aula, link, criado_em').order('criado_em', { ascending: false }),
    supabase.from('am_tarefas').select('aula, titulo, prazo'),
  ]);
  const realizadas = aulas.filter((a) => statusAula(a) === 'gravada').length;
  const feitas = new Set((entregas || []).map((e) => e.aula));
  const pct = Math.round((feitas.size / 4) * 100);
  const aulaSel = parseInt(sp?.aula, 10) || atual?.numero || 1;
  const tarefaSel = (tarefas || []).find((t) => t.aula === aulaSel);
  const msgKey = Object.keys(MSG).find((k) => { const [a, b] = k.split('='); return sp?.[a] === b; });
  const nome = aluno.nome || user.user_metadata?.nome || aluno.email.split('@')[0];

  return (
    <>
      <header style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
        <div style={{ padding: 3, borderRadius: 999, background: 'linear-gradient(135deg,#86A0FF,#FF5AA8)' }}>
          <div aria-hidden="true" style={{ width: 68, height: 68, borderRadius: 999, background: '#fff', border: '3px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 600 }}>{nome.charAt(0).toUpperCase()}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="kicker">Meu espaço</span>
          <h1 className="page-title" style={{ fontSize: 36 }}>{nome}</h1>
        </div>
      </header>

      {msgKey ? <div className={`alert alert-${MSG[msgKey][0]}`} role="status">{MSG[msgKey][1]}</div> : null}

      <section className="glass" style={{ borderRadius: 28, padding: 30, display: 'flex', flexDirection: 'column', gap: 26 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: '1 1 360px' }}>
            <span className="kicker pink">Meu projeto</span>
            <span className="serif" style={{ fontSize: 32, fontStyle: 'italic', lineHeight: 1.15 }}>{projeto?.nome || 'Seu software ainda sem nome'}</span>
            <span className="muted" style={{ fontSize: 14.5, lineHeight: 1.5 }}>{projeto?.problema || 'Descreva o problema em uma frase: para quem, qual dor, por que agora.'}</span>
            {projeto?.link ? <a href={projeto.link} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 600, textDecoration: 'none' }}><Icon name="link" size={16} />{projeto.link.replace(/^https?:\/\//, '')}</a> : null}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
            <span className="serif" style={{ fontSize: 44, lineHeight: 1 }}>{pct}<span style={{ fontSize: 20 }}>%</span></span>
            <span className="muted" style={{ fontSize: 12 }}>da jornada</span>
          </div>
        </div>
        <div className="progress"><span style={{ width: `${Math.max(pct, 3)}%` }} /></div>
        <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexWrap: 'wrap', gap: 20 }}>
          {ETAPAS.map(([ic, t, sub], i) => {
            const a = aulas[i];
            const done = feitas.has(i + 1);
            const now = !done && a && statusAula(a) !== 'bloqueada' && a.numero === atual?.numero;
            const tile = done ? { background: 'rgba(63,207,142,.15)', color: '#0d6b43' } : now ? { background: 'var(--grad-btn)', color: '#fff', boxShadow: '0 10px 22px -10px rgba(203,2,105,.75)' } : { background: 'rgba(8,22,81,.05)', color: 'var(--soft)' };
            return (
              <li key={t} style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: '1 1 150px' }}>
                <span className="tile" style={{ width: 48, height: 48, borderRadius: 16, ...tile }}><Icon name={done ? 'check' : ic} size={22} /></span>
                <span className="kicker" style={{ fontSize: 10 }}>Etapa {i + 1}</span>
                <strong style={{ fontSize: 15, color: done || now ? 'var(--navy)' : 'rgba(8,22,81,.6)' }}>{t}</strong>
                <span className="muted" style={{ fontSize: 13 }}>{sub}</span>
                <span style={{ fontSize: 12, fontWeight: done || now ? 600 : 400, color: done ? '#0d6b43' : now ? 'var(--magenta)' : 'var(--soft)', display: 'flex', alignItems: 'center', gap: 5 }}>
                  {done ? 'Entregue' : now ? 'Em andamento' : a ? <><Icon name="lock" size={13} />Libera {diaCurto(a.inicio)}</> : ''}
                </span>
              </li>
            );
          })}
        </ol>
        <details>
          <summary style={{ cursor: 'pointer', fontSize: 14, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 8 }}><Icon name="pen" size={16} />Editar projeto</summary>
          <form action={salvarProjeto} style={{ marginTop: 16, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
            <label className="field">Nome do software<input className="input" name="nome" defaultValue={projeto?.nome || ''} maxLength={80} /></label>
            <label className="field">Link (quando estiver no ar)<input className="input" name="link" type="url" defaultValue={projeto?.link || ''} placeholder="https://" /></label>
            <label className="field" style={{ gridColumn: '1 / -1' }}>O problema em uma frase<textarea className="input" name="problema" rows={2} defaultValue={projeto?.problema || ''} maxLength={400} /></label>
            <button className="btn btn-primary" type="submit" style={{ justifySelf: 'start' }}>Salvar projeto</button>
          </form>
        </details>
      </section>

      <div className="row" style={{ alignItems: 'flex-start' }}>
        <section id="entregar" className="card" style={{ flex: '2 1 420px', borderRadius: 24, padding: 28, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <h2 className="section-title" style={{ fontSize: 18 }}>Entregar tarefa</h2>
            {tarefaSel?.prazo ? <span className="chip chip-pink"><Icon name="clock" size={14} />Até {diaCurto(tarefaSel.prazo)}</span> : null}
          </div>
          {liberadas.length ? (
            <form action={entregar} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <label className="field">Aula
                <select className="input" name="aula" defaultValue={aulaSel}>
                  {liberadas.map((a) => <option key={a.numero} value={a.numero}>Aula {pad(a.numero)} · {a.titulo_curto}</option>)}
                </select>
              </label>
              {tarefaSel ? <p className="muted" style={{ margin: 0, fontSize: 14 }}>{tarefaSel.titulo}</p> : null}
              <label className="field">Link da entrega
                <span className="input-wrap"><span className="lead"><Icon name="link" size={17} /></span><input className="input" name="link" type="url" required placeholder="https://docs.google.com/…" /></span>
              </label>
              <label className="field">Comentário para o Edu (opcional)<textarea className="input" name="comentario" rows={3} maxLength={1000} /></label>
              <button className="btn btn-primary" type="submit" style={{ alignSelf: 'flex-start' }}>Enviar entrega <Icon name="arrow" size={17} color="#fff" stroke={1.9} /></button>
            </form>
          ) : <p className="muted">As entregas abrem com a primeira aula.</p>}
        </section>

        <div style={{ flex: '1 1 280px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <section className="card" style={{ borderRadius: 24, padding: '22px 24px', display: 'flex', flexDirection: 'column' }}>
            <span className="kicker" style={{ marginBottom: 4 }}>Minhas entregas</span>
            {aulas.map((a) => {
              const e = (entregas || []).find((x) => x.aula === a.numero);
              const bloq = statusAula(a) === 'bloqueada';
              return (
                <div key={a.numero} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--line)' }}>
                  <span className="tile" style={{ width: 28, height: 28, borderRadius: 999, ...(e ? { background: 'rgba(63,207,142,.15)', color: '#0d6b43' } : bloq ? { background: 'rgba(8,22,81,.05)', color: 'var(--soft)' } : { background: 'rgba(203,2,105,.1)', color: '#CB0269' }) }}>
                    <Icon name={e ? 'check' : bloq ? 'lock' : 'clock'} size={14} />
                  </span>
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1, minWidth: 0 }}>
                    <span style={{ fontSize: 14, fontWeight: 500, color: bloq ? 'var(--soft)' : 'var(--navy)' }}>Aula {pad(a.numero)} · {ETAPAS[a.numero - 1]?.[1]}</span>
                    <span className="muted" style={{ fontSize: 12 }}>{e ? <>Entregue em {dataCurta(e.criado_em)} · <a href={e.link} target="_blank" rel="noreferrer">ver</a></> : bloq ? `Libera ${diaCurto(a.inicio)}` : 'Pendente'}</span>
                  </span>
                </div>
              );
            })}
          </section>
          <section className="navy" style={{ borderRadius: 24, padding: 26, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, textAlign: 'center', boxShadow: 'none' }}>
            <div style={{ position: 'relative', width: 132, height: 132 }}>
              <div aria-hidden="true" style={{ position: 'absolute', inset: -20, borderRadius: 999, background: 'radial-gradient(circle, rgba(255,90,168,.3), transparent 68%)' }} />
              <Selo size={132} color="#FAFAF7" dot="#FF5AA8" label="Selo AI Master" style={{ position: 'relative', opacity: realizadas === 4 ? 1 : 0.55 }} />
            </div>
            <span className="kicker" style={{ fontSize: 10, color: 'var(--pink-soft)', display: 'flex', alignItems: 'center', gap: 6 }}><Icon name={realizadas === 4 ? 'award' : 'lock'} size={13} color="#FF8DC3" />Certificado de participação</span>
            <strong style={{ fontSize: 17 }}>{realizadas === 4 ? 'Em emissão pela Orbi' : 'Libera ao fim da 4ª aula'}</strong>
            <span style={{ fontSize: 13, color: 'rgba(250,250,247,.7)', lineHeight: 1.5 }}>Pela sua participação na formação, com link de verificação para o LinkedIn.</span>
            <span className="mono" style={{ fontSize: 11, color: 'rgba(250,250,247,.6)' }}>{realizadas} de 4 aulas realizadas</span>
          </section>
        </div>
      </div>
    </>
  );
}
