'use client';
import { useEffect, useState } from 'react';
import Selo from '@/components/Selo';
import Icon from './Icon';

export default function Player({ videoId, status, meetUrl, inicio }) {
  const [start, setStart] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    function onClick(e) {
      const a = e.target.closest('[data-seek]');
      if (!a) return;
      e.preventDefault();
      setStart(parseInt(a.getAttribute('data-seek'), 10) || 0);
      setPlaying(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  const frame = { position: 'relative', width: '100%', aspectRatio: '16 / 9', borderRadius: 26 };

  if (videoId && playing) {
    return (
      <div className="navy" style={frame}>
        <iframe
          key={videoId.startsWith('drive:') ? 'drive' : start}
          src={videoId.startsWith('drive:') ? `https://drive.google.com/file/d/${encodeURIComponent(videoId.slice(6))}/preview` : `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0&modestbranding=1&start=${start}`}
          title="Gravação da aula"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
        />
      </div>
    );
  }

  const aoVivo = status === 'ao-vivo' || status === 'hoje';
  return (
    <div className="navy" style={frame}>
      <Selo size={300} color="#FAFAF7" dot="#FF5AA8" className="watermark" style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', opacity: 0.12 }} />
      <div style={{ position: 'absolute', left: 22, top: 20 }}>
        <span className="chip glass-dark" style={{ color: '#FAFAF7' }}>
          <Icon name="video" size={14} color="#FF8DC3" />
          {videoId ? 'Gravação da aula' : aoVivo ? `Ao vivo ${inicio}` : 'Gravação em preparo'}
        </span>
      </div>
      {videoId ? (
        <button type="button" onClick={() => setPlaying(true)} aria-label="Assistir gravação"
          style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: 84, height: 84, borderRadius: 999, border: '1px solid rgba(255,255,255,.3)', background: 'rgba(255,255,255,.14)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 0 0 10px rgba(255,255,255,.05)' }}>
          <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="#fff" /></svg>
        </button>
      ) : (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24, textAlign: 'center' }}>
          <p className="serif" style={{ margin: 0, fontSize: 24, lineHeight: 1.3, maxWidth: 440 }}>
            {aoVivo ? 'A aula acontece ao vivo no Meet. A gravação entra aqui logo depois.' : 'A gravação entra aqui em breve.'}
          </p>
          {aoVivo && meetUrl ? (
            <a href={meetUrl} target="_blank" rel="noreferrer" className="btn btn-primary"><Icon name="video" size={18} color="#fff" stroke={1.8} />Entrar no Meet</a>
          ) : null}
        </div>
      )}
    </div>
  );
}
