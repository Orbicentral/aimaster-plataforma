'use client';
import { useMemo, useState } from 'react';
import Icon from './Icon';
import { PESOS, STATUS_ROTULO, casarParticipantes, parseCsvMeet } from '@/lib/engajamento';
import { dataCurta } from '@/lib/format';
import { importarPresencaMeet, marcarPresenca } from '@/app/(app)/admin/actions';

const COR = {
  engajado: { bg: 'rgba(63,207,142,.16)', c: '#0d6b43' },
  morno: { bg: 'rgba(255,200,92,.28)', c: '#8A5A00' },
  risco: { bg: 'rgba(203,2,105,.1)', c: '#9b0050' },
  nunca: { bg: 'rgba(8,22,81,.06)', c: '#5a678c' },
};
const TAR = { no_prazo: 'No prazo', atrasada: 'Atrasada', pendente: 'Pendente' };

function Chip({ status }) {
  const cor = COR[status] || COR.nunca;
  return <span className="chip" style={{ background: cor.bg, color: cor.c, fontWeight: 600, height: 26, flexShrink: 0 }}>{STATUS_ROTULO[status]}</span>;
}

export default function EngajamentoPainel({ painel, aulas, exemplo = false }) {
  const [status, setStatus] = useState('todos');
  const [aula, setAula] = useState('todas');
  const [busca, setBusca] = useState('');
  const [sel, setSel] = useState(null);
  const [csv, setCsv] = useState(null);
  const [aulaCsv, setAulaCsv] = useState(String(painel.feitas[0] || aulas[0]?.numero || 1));

  const lista = useMemo(() => painel.alunos.filter((a) => {
    if (status !== 'todos' && a.status !== status) return false;
    if (aula !== 'todas' && a.presenca.find((p) => p.aula === Number(aula))?.presente) return false;
    const q = busca.trim().toLowerCase();
    if (q && !`${a.nome} ${a.email}`.toLowerCase().includes(q)) return false;
    return true;
  }), [painel.alunos, status, aula, busca]);

  const aberto = painel.alunos.find((a) => a.email === sel) || null;

  function lerCsv(arquivo) {
    const reader = new FileReader();
    reader.onload = () => {
      const linhas = parseCsvMeet(String(reader.result || ''));
      setCsv(casarParticipantes(linhas, painel.alunos));
    };
    reader.readAsText(arquivo);
  }

  const casados = (csv || []).filter((l) => l.casado);

  return (
    <section id="engajamento" aria-label="Engajamento da turma" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h2 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            Engajamento
            <span className="eng-tip">
              <button type="button" className="eng-tip-btn" aria-describedby="pesos-engajamento">?</button>
              <span id="pesos-engajamento" role="tooltip">
                Score 0–100, só sobre as aulas que já aconteceram. Presença {PESOS.presenca}. Tarefa {PESOS.tarefa} (no prazo vale o todo, atrasada vale metade). Vídeo {PESOS.video} (play, progresso ou capítulo). Acesso {PESOS.acesso} (cheio se entrou nos últimos 3 dias). Engajado a partir de 70, morno a partir de 40. Nunca entrou não tem conta.
              </span>
            </span>
          </h2>
          <p className="muted" style={{ margin: '6px 0 0', fontSize: 13.5 }}>Turma #4 · AIMASTER4. Quem está junto, quem esfriou, quem precisa de um toque.</p>
        </div>
        {exemplo ? <span className="chip chip-pink" style={{ height: 28 }}>Dados de exemplo</span> : null}
      </div>

      <div className="eng-kpis">
        <article className="card eng-kpi"><span className="kicker">Ativos · 14 dias</span><strong className="serif">{painel.kpis.ativos}</strong><span className="muted">de {painel.kpis.total}</span></article>
        <article className="card eng-kpi"><span className="kicker">Presença média</span><strong className="serif">{painel.kpis.presencaMedia}%</strong><span className="muted">aulas já feitas</span></article>
        <article className="card eng-kpi"><span className="kicker">Tarefas entregues</span><strong className="serif">{painel.kpis.tarefasEntregues}</strong><span className="muted">{painel.kpis.aulaTarefa ? `aula ${String(painel.kpis.aulaTarefa).padStart(2, '0')} · de ${painel.kpis.tarefasBase}` : 'ainda sem aula'}</span></article>
        <article className="card eng-kpi"><span className="kicker">Nunca entraram</span><strong className="serif">{painel.kpis.nunca}</strong><span className="muted">sem conta</span></article>
      </div>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <label className="sr" htmlFor="busca-eng">Buscar aluno</label>
        <input id="busca-eng" className="input" style={{ maxWidth: 260, height: 42 }} placeholder="Buscar nome" value={busca} onChange={(e) => setBusca(e.target.value)} />
        <div className="tabs glass" role="tablist" aria-label="Status">
          {[['todos', 'Todos'], ['engajado', 'Engajado'], ['morno', 'Morno'], ['risco', 'Em risco'], ['nunca', 'Nunca entrou']].map(([id, rotulo]) => (
            <button key={id} type="button" role="tab" className="tab" aria-selected={status === id} onClick={() => setStatus(id)}>{rotulo}</button>
          ))}
        </div>
        <label className="sr" htmlFor="aula-eng">Aula</label>
        <select id="aula-eng" className="input" style={{ width: 'auto', height: 42 }} value={aula} onChange={(e) => setAula(e.target.value)}>
          <option value="todas">Todas as aulas</option>
          {painel.feitas.map((n) => <option key={n} value={n}>Sumiu na aula {String(n).padStart(2, '0')}</option>)}
        </select>
      </div>

      {!exemplo ? (
        <details className="card" style={{ borderRadius: 18, padding: '12px 16px' }}>
          <summary style={{ cursor: 'pointer', fontWeight: 600, fontSize: 14 }}>Importar presença do Meet</summary>
          <form action={importarPresencaMeet} style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 14 }}>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <label className="field" style={{ fontWeight: 500 }}>Aula
                <select className="input" name="aula" style={{ width: 'auto', height: 42 }} value={aulaCsv} onChange={(e) => setAulaCsv(e.target.value)}>
                  {aulas.map((a) => <option key={a.numero} value={a.numero}>Aula {String(a.numero).padStart(2, '0')}</option>)}
                </select>
              </label>
              <label className="field" style={{ fontWeight: 500 }}>CSV
                <input className="input" style={{ height: 42 }} type="file" accept=".csv,text/csv" onChange={(e) => e.target.files?.[0] && lerCsv(e.target.files[0])} />
              </label>
            </div>
            {csv ? <p className="muted" style={{ margin: 0, fontSize: 13 }}>{casados.length} de {csv.length} linhas casaram. {csv.length - casados.length} ficaram de fora.</p> : null}
            <input type="hidden" name="linhas" value={JSON.stringify(casados.map((l) => ({ email: l.email, minutos: l.minutos })))} />
            <button className="btn btn-primary" type="submit" disabled={!casados.length} style={{ alignSelf: 'flex-start' }}>Marcar presentes</button>
          </form>
        </details>
      ) : null}

      <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <div className="card" style={{ flex: '2 1 480px', borderRadius: 22, padding: '4px 8px' }}>
          {lista.length ? lista.map((a) => (
            <button key={a.email} type="button" onClick={() => setSel(a.email)} aria-current={sel === a.email ? 'true' : undefined}
              style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', textAlign: 'left', border: 0, borderBottom: '1px solid var(--line)', background: sel === a.email ? 'rgba(203,2,105,.05)' : 'transparent', padding: '12px 10px', cursor: 'pointer', font: 'inherit', color: 'inherit' }}>
              <span aria-hidden="true" style={{ width: 34, height: 34, borderRadius: 999, background: 'linear-gradient(135deg,#86A0FF,#FF5AA8)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, flexShrink: 0 }}>{a.nome.charAt(0)}</span>
              <span style={{ flex: '1 1 140px', minWidth: 0 }}>
                <strong style={{ display: 'block', fontSize: 14.5 }}>{a.nome}</strong>
                <span className="muted" style={{ fontSize: 12 }}>{a.dias_ativos} dia{a.dias_ativos === 1 ? '' : 's'} ativo{a.dias_ativos === 1 ? '' : 's'}{a.ultimo_acesso ? ` · último ${dataCurta(a.ultimo_acesso)}` : ''}</span>
              </span>
              <span style={{ display: 'flex', gap: 4 }} aria-label="Presença">
                {(a.presenca.length ? a.presenca : painel.feitas.map((n) => ({ aula: n, presente: false }))).map((p) => (
                  <span key={p.aula} title={`Aula ${p.aula}`} style={{ width: 8, height: 8, borderRadius: 999, background: p.presente ? '#0d6b43' : 'rgba(8,22,81,.15)' }} />
                ))}
              </span>
              <span style={{ width: 72 }}>
                <span className="mono" style={{ fontSize: 13, fontWeight: 600 }}>{a.score}</span>
                <span className="progress" style={{ marginTop: 4 }}><span style={{ width: `${a.score}%` }} /></span>
              </span>
              <Chip status={a.status} />
            </button>
          )) : <p className="muted" style={{ padding: 18 }}>Ninguém neste filtro.</p>}
        </div>

        {aberto ? (
          <aside className="card" style={{ flex: '1 1 280px', borderRadius: 22, padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <div>
                <strong style={{ fontSize: 16 }}>{aberto.nome}</strong>
                <div style={{ marginTop: 6 }}><Chip status={aberto.status} /></div>
              </div>
              <button type="button" className="icon-btn" aria-label="Fechar" onClick={() => setSel(null)} style={{ background: 'rgba(8,22,81,.05)' }}><Icon name="x" size={16} /></button>
            </div>
            <p className="muted" style={{ margin: 0, fontSize: 13, lineHeight: 1.5 }}>
              Presença {aberto.partes.presenca}/{PESOS.presenca} · Tarefa {aberto.partes.tarefa}/{PESOS.tarefa} · Vídeo {aberto.partes.video}/{PESOS.video} · Acesso {aberto.partes.acesso}/{PESOS.acesso}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span className="kicker">Presença</span>
              {aulas.map((aulaItem) => {
                const marcada = aberto.presenca.find((p) => p.aula === aulaItem.numero)?.presente;
                const aconteceu = painel.feitas.includes(aulaItem.numero);
                return (
                  <form key={aulaItem.numero} action={exemplo ? undefined : marcarPresenca} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <input type="hidden" name="email" value={aberto.email} />
                    <input type="hidden" name="aula" value={aulaItem.numero} />
                    <input type="hidden" name="presente" value={marcada ? 'false' : 'true'} />
                    <span style={{ fontSize: 13.5 }}>Aula {String(aulaItem.numero).padStart(2, '0')}{aconteceu ? '' : ' · ainda não'}</span>
                    <button className="chip" type="submit" disabled={exemplo || !aconteceu} style={{ height: 28, border: 0, cursor: 'pointer', background: marcada ? 'rgba(63,207,142,.16)' : 'rgba(8,22,81,.06)', color: marcada ? '#0d6b43' : '#5a678c' }}>
                      {marcada ? 'Presente' : 'Ausente'}
                    </button>
                  </form>
                );
              })}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span className="kicker">Tarefas</span>
              {aberto.tarefas.length ? aberto.tarefas.map((t) => (
                <span key={t.aula} style={{ fontSize: 13.5 }}>Aula {String(t.aula).padStart(2, '0')} · {TAR[t.situacao]}</span>
              )) : <span className="muted" style={{ fontSize: 13.5 }}>Nenhuma tarefa em aberto.</span>}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span className="kicker">Linha do tempo</span>
              {aberto.linha.length ? aberto.linha.slice(0, 12).map((item, i) => (
                <div key={i} style={{ display: 'flex', gap: 8, fontSize: 13, lineHeight: 1.4 }}>
                  <span className="mono muted" style={{ minWidth: 52 }}>{dataCurta(item.em).slice(0, 5)}</span>
                  <span>{item.texto}</span>
                </div>
              )) : <span className="muted" style={{ fontSize: 13.5 }}>Sem sinais ainda.</span>}
            </div>
          </aside>
        ) : null}
      </div>
    </section>
  );
}
