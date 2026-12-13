'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import Selo from '@/components/Selo';
import Icon from './Icon';
import { drivePreviewSrc, indiceCapitulo, parseVideoSource } from '@/lib/videoSource';
import { registrarAtividade } from '@/app/(app)/registrar';

const PlayerCtx = createContext(null);

export function Reproducao({ children }) {
  const seekRef = useRef(() => {});
  const [tempo, setTempo] = useState(0);
  const [seguido, setSeguido] = useState(false);
  const seek = useCallback((segundos) => { seekRef.current(segundos); }, []);
  const value = useMemo(
    () => ({ tempo, seguido, setTempo, setSeguido, seek, seekRef }),
    [tempo, seguido, seek],
  );
  return <PlayerCtx.Provider value={value}>{children}</PlayerCtx.Provider>;
}

export function ListaCapitulos({ capitulos, aula }) {
  const ctx = useContext(PlayerCtx);
  if (!capitulos?.length) return null;
  const ativo = ctx?.seguido ? indiceCapitulo(capitulos, ctx.tempo) : -1;
  return (
    <section className="glass" style={{ borderRadius: 24, padding: '20px 14px', display: 'flex', flexDirection: 'column', gap: 2 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 8px 10px' }}>
        <Icon name="list" size={17} color="var(--soft)" />
        <span className="kicker">Capítulos</span>
      </div>
      {capitulos.map((c, i) => (
        <button
          key={`${c.segundos}-${i}`}
          type="button"
          className="capitulo"
          aria-current={i === ativo ? 'true' : undefined}
          onClick={() => { ctx?.seek(c.segundos || 0); if (aula) { registrarAtividade('capitulo', aula, c.segundos || 0); registrarAtividade('video_play', aula, null); } }}
        >
          <span className="mono" style={{ fontSize: 12, color: 'var(--magenta)', minWidth: 64 }}>{c.tempo}</span>
          <span style={{ flex: 1 }}>{c.titulo}</span>
        </button>
      ))}
    </section>
  );
}

let ytApi;
function loadYouTubeApi() {
  if (typeof window === 'undefined') return Promise.reject(new Error('sem window'));
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!ytApi) {
    ytApi = new Promise((resolve, reject) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prev === 'function') prev();
        if (window.YT?.Player) resolve(window.YT);
        else reject(new Error('YouTube API'));
      };
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.onerror = () => reject(new Error('YouTube API'));
      document.head.appendChild(script);
    });
  }
  return ytApi;
}

const frame = { position: 'relative', width: '100%', aspectRatio: '16 / 9', borderRadius: 26 };

export default function Player({ videoId, status, meetUrl, inicio, aula }) {
  const ctx = useContext(PlayerCtx);
  const source = useMemo(() => parseVideoSource(videoId), [videoId]);
  const [started, setStarted] = useState(false);
  const [falhou, setFalhou] = useState(false);
  const startRef = useRef(0);
  const goRef = useRef(() => {});
  const frameRef = useRef(null);
  const mediaRef = useRef(null);
  const ytHostRef = useRef(null);
  const ytRef = useRef(null);
  const ytTimer = useRef(undefined);
  const ytOpened = useRef(false);
  const ytReady = useRef(false);
  const progressoRef = useRef(0);
  function anotarProgresso(atual, duracao) {
    if (!aula || !duracao || !Number.isFinite(duracao)) return;
    const pct = Math.min(100, Math.round((atual / duracao) * 100));
    if (pct - progressoRef.current < 15) return;
    progressoRef.current = pct;
    registrarAtividade('video_progresso', aula, pct);
  }
  const seekGen = useRef(0);
  const setTempoRef = useRef(() => {});
  const setSeguidoRef = useRef(() => {});
  setTempoRef.current = ctx?.setTempo || (() => {});
  setSeguidoRef.current = ctx?.setSeguido || (() => {});

  const bindFrame = useCallback((node) => {
    frameRef.current = node;
    if (node && node.dataset.blank !== '1') {
      node.dataset.blank = '1';
      node.src = 'about:blank';
    }
  }, []);

  function marcar(segundos) {
    setTempoRef.current(segundos);
    setSeguidoRef.current(true);
  }

  function go(seconds, scroll) {
    const s = Math.max(0, Math.floor(Number(seconds) || 0));
    startRef.current = s;
    setStarted(true);
    setFalhou(false);
    marcar(s);
    if (source?.type === 'drive' && frameRef.current) {
      const frameEl = frameRef.current;
      frameEl.style.opacity = '1';
      frameEl.style.pointerEvents = 'auto';
      const url = drivePreviewSrc(source.id, s);
      const same = frameEl.src.split('&r=')[0] === url;
      frameEl.src = same ? `${url}&r=${Date.now()}` : url;
    } else if (source?.type === 'file' && mediaRef.current) {
      const el = mediaRef.current;
      el.style.opacity = '1';
      el.style.pointerEvents = 'auto';
      const gen = ++seekGen.current;
      const apply = () => {
        if (seekGen.current !== gen) return;
        try { el.currentTime = s; } catch { /* metadata ainda não chegou */ }
      };
      el.play().then(apply).catch(apply);
      if (el.readyState < 1) el.addEventListener('loadedmetadata', apply, { once: true });
    } else if (source?.type === 'youtube') {
      const player = ytRef.current;
      if (ytReady.current && player) {
        player.seekTo(s, true);
        player.playVideo();
      }
      if (ytHostRef.current) {
        ytHostRef.current.style.opacity = '1';
        ytHostRef.current.style.pointerEvents = 'auto';
      }
      openYouTube();
    }
    if (aula && !scroll) registrarAtividade('video_play', aula, null);
    if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  goRef.current = go;
  if (ctx) ctx.seekRef.current = (seconds) => goRef.current(seconds, true);

  function stopYouTubeTick() {
    clearInterval(ytTimer.current);
    ytTimer.current = undefined;
  }

  function openYouTube() {
    if (ytOpened.current || source?.type !== 'youtube' || !ytHostRef.current || !window.YT?.Player) return;
    ytOpened.current = true;
    const YT = window.YT;
    const mount = document.createElement('div');
    ytHostRef.current.replaceChildren(mount);
    const tick = () => {
      try {
        const t = ytRef.current?.getCurrentTime?.();
        const d = ytRef.current?.getDuration?.();
        if (typeof t === 'number' && !Number.isNaN(t)) marcar(t);
        if (typeof t === 'number' && typeof d === 'number') anotarProgresso(t, d);
      } catch { /* player destruído */ }
    };
    const player = new YT.Player(mount, {
      host: 'https://www.youtube-nocookie.com',
      width: '100%',
      height: '100%',
      videoId: source.id,
      playerVars: {
        autoplay: 1,
        rel: 0,
        modestbranding: 1,
        playsinline: 1,
        start: Math.floor(startRef.current) || 0,
        origin: window.location.origin,
      },
      events: {
        onReady: (e) => {
          ytRef.current = e.target;
          ytReady.current = true;
          const want = Math.floor(startRef.current) || 0;
          if (want > 0) e.target.seekTo(want, true);
          e.target.playVideo();
        },
        onStateChange: (e) => {
          if (e.data === YT.PlayerState.PLAYING) {
            stopYouTubeTick();
            ytTimer.current = setInterval(tick, 500);
          } else stopYouTubeTick();
          tick();
        },
      },
    });
    ytRef.current = player;
  }

  useEffect(() => {
    if (source?.type === 'youtube') loadYouTubeApi().catch(() => {});
  }, [source?.type]);

  useEffect(() => {
    if (!started || source?.type !== 'youtube') return undefined;
    let dead = false;
    loadYouTubeApi().then(() => { if (!dead) openYouTube(); }).catch(() => { if (!dead) setFalhou(true); });
    return () => {
      dead = true;
      stopYouTubeTick();
      ytOpened.current = false;
      ytReady.current = false;
      try { ytRef.current?.destroy?.(); } catch { /* já removido */ }
      ytRef.current = null;
      ytHostRef.current?.replaceChildren();
    };
  }, [started, source?.type, source?.id]);

  const aoVivo = status === 'ao-vivo' || status === 'hoje';
  const temVideo = source && source.type !== 'invalid';

  return (
    <div className="navy" style={frame}>
      {source?.type === 'drive' ? (
        <iframe
          ref={bindFrame}
          title="Gravação da aula"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0, opacity: started ? 1 : 0, pointerEvents: started ? 'auto' : 'none' }}
        />
      ) : null}
      {source?.type === 'file' ? (
        <video
          ref={mediaRef}
          src={source.url}
          controls={started}
          playsInline
          preload="metadata"
          onTimeUpdate={(e) => { marcar(e.currentTarget.currentTime); anotarProgresso(e.currentTarget.currentTime, e.currentTarget.duration); }}
          onError={() => setFalhou(true)}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', background: '#000', objectFit: 'contain', opacity: started ? 1 : 0, pointerEvents: started ? 'auto' : 'none' }}
        />
      ) : null}
      {source?.type === 'youtube' ? <div ref={ytHostRef} className="yt-host" style={{ opacity: started ? 1 : 0, pointerEvents: started ? 'auto' : 'none' }} /> : null}

      {!started ? (
        <>
          <Selo size={300} color="#FAFAF7" dot="#FF5AA8" className="watermark" style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', opacity: 0.12 }} />
          <div style={{ position: 'absolute', left: 22, top: 20, zIndex: 2 }}>
            <span className="chip glass-dark" style={{ color: '#FAFAF7' }}>
              <Icon name="video" size={14} color="#FF8DC3" />
              {temVideo ? 'Gravação da aula' : aoVivo ? `Ao vivo ${inicio}` : 'Gravação em preparo'}
            </span>
          </div>
          {temVideo ? (
            <button type="button" onClick={() => go(0, false)} aria-label="Assistir gravação"
              style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', zIndex: 2, width: 84, height: 84, borderRadius: 999, border: '1px solid rgba(255,255,255,.3)', background: 'rgba(255,255,255,.14)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 0 0 10px rgba(255,255,255,.05)' }}>
              <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="#fff" /></svg>
            </button>
          ) : (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24, textAlign: 'center', zIndex: 2 }}>
              <p className="serif" style={{ margin: 0, fontSize: 24, lineHeight: 1.3, maxWidth: 440 }}>
                {source?.type === 'invalid'
                  ? 'A gravação não pôde ser carregada.'
                  : aoVivo ? 'A aula acontece ao vivo no Meet. A gravação entra aqui logo depois.' : 'A gravação entra aqui em breve.'}
              </p>
              {aoVivo && meetUrl && source?.type !== 'invalid' ? (
                <a href={meetUrl} target="_blank" rel="noreferrer" className="btn btn-primary"><Icon name="video" size={18} color="#fff" stroke={1.8} />Entrar no Meet</a>
              ) : null}
            </div>
          )}
        </>
      ) : null}
      {falhou ? (
        <p className="serif" style={{ position: 'absolute', left: 24, right: 24, bottom: 18, margin: 0, zIndex: 3, fontSize: 16, lineHeight: 1.35 }}>
          A gravação não pôde ser carregada.
        </p>
      ) : null}
    </div>
  );
}
