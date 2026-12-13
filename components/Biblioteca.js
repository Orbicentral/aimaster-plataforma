'use client';
import { useMemo, useState } from 'react';
import Selo from '@/components/Selo';
import Icon from './Icon';
import { registrarAtividade } from '@/app/(app)/registrar';
import { track } from '@/lib/analytics';

const TIPOS = {
  skill: { label: 'Skills', icon: 'puzzle', bg: 'rgba(203,2,105,.08)', c: '#CB0269', cta: 'Baixar' },
  tutorial: { label: 'Tutoriais', icon: 'file', bg: 'rgba(134,160,255,.16)', c: '#2F4FC8', cta: 'Ler' },
  modelo: { label: 'Modelos', icon: 'grid', bg: 'rgba(8,22,81,.06)', c: '#081651', cta: 'Abrir' },
  video: { label: 'Vídeos', icon: 'play', bg: 'rgba(255,200,92,.2)', c: '#8A5A00', cta: 'Assistir' },
};

export default function Biblioteca({ itens }) {
  const [filtro, setFiltro] = useState('tudo');
  const [busca, setBusca] = useState('');
  const destaque = itens.find((i) => i.destaque);
  const lista = useMemo(() => itens.filter((i) =>
    (filtro === 'tudo' || i.tipo === filtro) &&
    (!busca || `${i.titulo} ${i.descricao || ''}`.toLowerCase().includes(busca.toLowerCase()))
  ), [itens, filtro, busca]);
  const count = (t) => (t === 'tudo' ? itens.length : itens.filter((i) => i.tipo === t).length);

  return (
    <>
      {destaque ? (
        <section className="navy" style={{ borderRadius: 26, padding: 30, display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'center', justifyContent: 'space-between' }}>
          <Selo size={300} color="#FAFAF7" dot="#FF5AA8" className="watermark" style={{ position: 'absolute', right: -60, top: -80 }} />
          <div style={{ position: 'relative', display: 'flex', gap: 18, alignItems: 'center', flex: '1 1 380px' }}>
            <span className="tile glass-dark" style={{ width: 56, height: 56, borderRadius: 18 }}><Icon name={TIPOS[destaque.tipo]?.icon || 'file'} size={26} color="#FF8DC3" /></span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span className="kicker" style={{ fontSize: 10, color: 'var(--pink-soft)' }}>Destaque da semana</span>
              <strong style={{ fontSize: 20, letterSpacing: '-.01em' }}>{destaque.titulo}</strong>
              {destaque.descricao ? <span style={{ fontSize: 14, color: 'rgba(250,250,247,.72)' }}>{destaque.descricao}</span> : null}
            </div>
          </div>
          <a href={destaque.url} target={destaque.url?.startsWith('/') ? undefined : '_blank'} rel="noreferrer" data-track={destaque.url === '/resumo/1' ? 'resumo_abrir' : undefined} onClick={() => (destaque.url === '/resumo/1' ? track('resumo_abrir', { aula: 1 }) : registrarAtividade('material', destaque.aula || null, null))} className="btn btn-primary" style={{ position: 'relative' }}><Icon name="download" size={18} color="#fff" stroke={1.9} />{destaque.url === '/resumo/1' ? 'Abrir' : (TIPOS[destaque.tipo]?.cta || 'Abrir')}</a>
        </section>
      ) : null}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <div role="tablist" aria-label="Filtrar por tipo" className="tabs glass">
          {['tudo', 'skill', 'tutorial', 'modelo', 'video'].map((t) => (
            <button key={t} type="button" role="tab" aria-selected={filtro === t} className="tab" onClick={() => setFiltro(t)}>
              {t === 'tudo' ? 'Tudo' : TIPOS[t].label}
              <span className="mono" style={{ fontSize: 11, padding: '2px 7px', borderRadius: 999, background: filtro === t ? 'rgba(255,255,255,.16)' : 'rgba(8,22,81,.06)' }}>{count(t)}</span>
            </button>
          ))}
        </div>
        <label className="input-wrap" style={{ flex: '0 1 300px' }}>
          <span className="lead"><Icon name="search" size={18} /></span>
          <span className="sr">Buscar na biblioteca</span>
          <input className="input glass" type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar skill, tutorial…" style={{ height: 48, fontSize: 14 }} />
        </label>
      </div>

      {lista.length ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 16 }}>
          {lista.map((m) => {
            const t = TIPOS[m.tipo] || TIPOS.tutorial;
            return (
              <article key={m.id} className="card" style={{ borderRadius: 22, padding: 22, display: 'flex', flexDirection: 'column', gap: 14, minHeight: 210 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <span className="tile" style={{ width: 46, height: 46, background: t.bg, color: t.c }}><Icon name={t.icon} size={21} /></span>
                  <span className="kicker" style={{ fontSize: 10.5 }}>{m.aula ? `Aula ${String(m.aula).padStart(2, '0')}` : 'Geral'}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <strong style={{ fontSize: 16, lineHeight: 1.3 }}>{m.titulo}</strong>
                  {m.descricao ? <span className="muted" style={{ fontSize: 13.5, lineHeight: 1.5 }}>{m.descricao}</span> : null}
                </div>
                <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid var(--line)' }}>
                  <span className="muted" style={{ fontSize: 12.5 }}>{m.meta || t.label.slice(0, -1)}</span>
                  <a href={m.url} target={m.url?.startsWith('/') ? undefined : '_blank'} rel="noreferrer" data-track={m.url === '/resumo/1' ? 'resumo_abrir' : undefined} onClick={() => (m.url === '/resumo/1' ? track('resumo_abrir', { aula: m.aula || 1 }) : registrarAtividade('material', m.aula || null, null))} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, textDecoration: 'none' }}>{m.url === '/resumo/1' ? 'Abrir' : t.cta}<Icon name="arrow" size={15} /></a>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="glass" style={{ borderRadius: 24, padding: '48px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }}>
          <span className="tile" style={{ width: 52, height: 52, borderRadius: 16, background: 'rgba(203,2,105,.08)', color: '#CB0269' }}><Icon name="library" size={22} /></span>
          <strong>{itens.length ? 'Nada encontrado' : 'A biblioteca começa a encher a partir da Aula 1'}</strong>
          <span className="muted" style={{ fontSize: 14 }}>{itens.length ? 'Tente outro termo ou filtro.' : 'Skills, tutoriais, modelos e vídeos extras aparecem aqui.'}</span>
        </div>
      )}
    </>
  );
}
