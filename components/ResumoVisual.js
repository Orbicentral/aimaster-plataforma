'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Icon from './Icon';
import { track } from '@/lib/analytics';
import { registrarAtividade } from '@/app/(app)/registrar';

function Zoom({ src, alt, onClose }) {
  const [z, setZ] = useState(1);
  useEffect(() => {
    const anterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function tecla(e) {
      if (e.key === 'Escape') onClose();
      if (e.key === '+' || e.key === '=') setZ((v) => Math.min(4, v + 0.5));
      if (e.key === '-' || e.key === '_') setZ((v) => Math.max(1, +(v - 0.5).toFixed(2)));
    }
    window.addEventListener('keydown', tecla);
    return () => {
      document.body.style.overflow = anterior;
      window.removeEventListener('keydown', tecla);
    };
  }, [onClose]);

  return (
    <div className="resumo-zoom" role="dialog" aria-modal="true" aria-label={alt}>
      <div className="resumo-zoom-bar">
        <button type="button" onClick={() => setZ((v) => Math.max(1, +(v - 0.5).toFixed(2)))} aria-label="Diminuir">−</button>
        <span className="mono">{Math.round(z * 100)}%</span>
        <button type="button" onClick={() => setZ((v) => Math.min(4, +(v + 0.5).toFixed(2)))} aria-label="Aumentar">+</button>
        <button type="button" onClick={onClose} aria-label="Fechar"><Icon name="x" size={18} color="#fff" /></button>
      </div>
      <div className="resumo-zoom-palco" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        <img src={src} alt={alt} style={{ width: `${Math.round(z * 100)}%` }} draggable={false} />
      </div>
    </div>
  );
}

export default function ResumoVisual({ aula, visual }) {
  const [zoom, setZoom] = useState(false);
  useEffect(() => { track('resumo_abrir', { aula }); }, [aula]);

  function baixar(evento, tipo) {
    track(evento, { aula });
    if (tipo) registrarAtividade(tipo, aula, null);
  }

  return (
    <div className="resumo-pagina">
      <header className="resumo-topo">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
          <Link href={`/aulas/${aula}`} className="muted" style={{ fontSize: 13, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Icon name="arrow" size={14} style={{ transform: 'rotate(180deg)' }} />Aula {String(aula).padStart(2, '0')}
          </Link>
          <h1 className="serif" style={{ margin: 0, fontSize: 36, fontWeight: 300, letterSpacing: '-.02em' }}>Resumo visual</h1>
        </div>
        <div className="resumo-acoes">
          <a className="btn btn-primary" href={visual.pdf} download data-track="resumo_baixar_pdf" onClick={() => baixar('resumo_baixar_pdf', 'resumo_pdf')}>
            <Icon name="download" size={18} color="#fff" stroke={1.9} />Baixar PDF
          </a>
          <a className="btn btn-ghost resumo-img-a3" href={visual.png} download data-track="resumo_baixar_imagem" onClick={() => baixar('resumo_baixar_imagem', null)}>
            <Icon name="download" size={18} color="#CB0269" />Baixar imagem
          </a>
          <a className="btn btn-ghost resumo-img-cel" href={visual.celular} download data-track="resumo_baixar_imagem" onClick={() => baixar('resumo_baixar_imagem', null)}>
            <Icon name="download" size={18} color="#CB0269" />Baixar imagem
          </a>
        </div>
      </header>
      <button type="button" className="resumo-a3" onClick={() => setZoom(true)} aria-label="Ampliar o resumo">
        <img src={visual.preview} alt={visual.alt} width={2686} height={1900} />
      </button>
      <img className="resumo-cel" src={visual.celular} alt={visual.alt} width={1080} height={8097} />
      {zoom ? <Zoom src={visual.png} alt={visual.alt} onClose={() => setZoom(false)} /> : null}
    </div>
  );
}
