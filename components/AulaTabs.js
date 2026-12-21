'use client';
import { useState } from 'react';
import Link from 'next/link';
import Icon from './Icon';
import { registrarAtividade } from '@/app/(app)/registrar';
import { track } from '@/lib/analytics';
import ResumoView from './ResumoView';
import { RESUMO_VISUAL } from '@/lib/resumos';

const TIPO_ICONE = { skill: 'puzzle', tutorial: 'file', modelo: 'grid', video: 'play' };

export default function AulaTabs({ aula, resumo, transcricao, tarefa, materiais, entregue, tarefaPainel, abaInicial = 'resumo' }) {
  const tabs = [
    { id: 'resumo', label: 'Resumo', icon: 'notebook' },
    { id: 'transcricao', label: 'Transcrição', icon: 'file' },
    { id: 'tarefa', label: 'Tarefa', icon: 'target' },
    { id: 'materiais', label: 'Materiais', icon: 'library', count: materiais.length },
  ];
  const [tab, setTab] = useState(abaInicial);
  const [busca, setBusca] = useState('');

  const vazio = (icon, titulo, texto) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 12, padding: '28px 12px' }}>
      <span className="tile" style={{ width: 52, height: 52, borderRadius: 16, background: 'rgba(203,2,105,.08)', color: '#CB0269' }}><Icon name={icon} size={22} /></span>
      <strong style={{ fontSize: 16 }}>{titulo}</strong>
      <span className="muted" style={{ fontSize: 14, maxWidth: 420, lineHeight: 1.5 }}>{texto}</span>
    </div>
  );

  const linhas = (transcricao || '').split(/\n+/).filter((l) => !busca || l.toLowerCase().includes(busca.toLowerCase()));

  return (
    <>
      <div role="tablist" aria-label="Conteúdo da aula" className="tabs glass" style={{ alignSelf: 'flex-start' }}>
        {tabs.map((t) => (
          <button key={t.id} role="tab" type="button" aria-selected={tab === t.id} aria-controls={`painel-${t.id}`} className="tab" onClick={() => setTab(t.id)}>
            <Icon name={t.icon} size={16} />{t.label}
          </button>
        ))}
      </div>
      <article id={`painel-${tab}`} role="tabpanel" className="card" style={{ borderRadius: 24, padding: 30 }}>
        {tab === 'resumo' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            {RESUMO_VISUAL[aula] ? (
              <Link href={"/resumo/" + aula} data-track="resumo_abrir" onClick={() => track('resumo_abrir', { aula })} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 600, textDecoration: 'none', alignSelf: 'flex-start' }}>
                Abrir o resumo visual <Icon name="arrow" size={16} />
              </Link>
            ) : null}
            {resumo ? <ResumoView r={resumo} /> : vazio('notebook', 'O resumo está a caminho', 'Ele é gerado a partir da gravação e publicado aqui logo depois da aula, junto com o PDF.')}
          </div>
        )}
        {tab === 'transcricao' && (transcricao ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <label className="input-wrap" style={{ maxWidth: 360 }}>
              <span className="lead"><Icon name="search" size={17} /></span>
              <span className="sr">Buscar na transcrição</span>
              <input className="input" type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar na transcrição" style={{ height: 44, fontSize: 14 }} />
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 15, lineHeight: 1.65, maxHeight: 560, overflowY: 'auto', paddingRight: 8 }}>
              {linhas.map((l, i) => <p key={i} style={{ margin: 0 }}>{l}</p>)}
            </div>
          </div>
        ) : vazio('file', 'Transcrição em preparo', 'A transcrição completa da aula aparece aqui depois do encontro.'))}
        {tab === 'tarefa' && (tarefaPainel || (tarefa ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <strong style={{ fontSize: 19, lineHeight: 1.35 }}>{tarefa.titulo}</strong>
            {tarefa.descricao ? <div className="muted" style={{ fontSize: 15, lineHeight: 1.6, whiteSpace: 'pre-line' }}>{tarefa.descricao}</div> : null}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link href={`/tarefa/${aula}`} className="btn btn-primary"><Icon name="file" size={18} color="#fff" />Abrir o guia da tarefa</Link>
            <Link href={`/kit/${aula}`} className="btn btn-ghost"><Icon name="puzzle" size={18} color="#CB0269" />Kit da aula</Link>
            <Link href={`/?#tarefa`} className="btn btn-ghost">
              <Icon name={entregue ? 'check' : 'upload'} size={18} color="#CB0269" stroke={1.9} />{entregue ? 'Entregue · atualizar' : 'Entregar tarefa'}
            </Link>
            </div>
          </div>
        ) : vazio('target', 'Sem tarefa por enquanto', 'A tarefa desta aula aparece aqui assim que for publicada.')))}
        {tab === 'materiais' && (materiais.length ? (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {materiais.map((m) => (
              <a key={m.id} href={m.url} target={m.url?.startsWith('/') ? undefined : '_blank'} rel="noreferrer" data-track={m.url === '/resumo/1' ? 'resumo_abrir' : undefined} onClick={() => (m.url === '/resumo/1' ? track('resumo_abrir', { aula }) : registrarAtividade('material', aula, null))} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 0', borderBottom: '1px solid var(--line)', textDecoration: 'none', color: 'var(--navy)' }}>
                <span className="tile" style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(203,2,105,.08)', color: '#CB0269' }}><Icon name={TIPO_ICONE[m.tipo] || 'file'} size={19} /></span>
                <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><strong style={{ fontSize: 15 }}>{m.titulo}</strong>{m.meta ? <span className="muted" style={{ fontSize: 12.5 }}>{m.meta}</span> : null}</span>
                <span className="muted" style={{ marginLeft: 'auto' }}><Icon name="arrow" size={17} /></span>
              </a>
            ))}
          </div>
        ) : vazio('library', 'Nenhum material ainda', 'Skills, modelos e slides desta aula aparecem aqui.'))}
      </article>
    </>
  );
}
