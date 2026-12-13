'use client';
import { useEffect, useState } from 'react';
import Icon from './Icon';
import { arquivoNoFormato, MARCA, urlDoPost, urlMiniatura } from '@/lib/posts';
import { registrarAtividade } from '@/app/(app)/registrar';

async function baixar(url, nome) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('arquivo');
  const blob = await res.blob();
  const href = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = href;
  a.download = nome;
  a.click();
  URL.revokeObjectURL(href);
  registrarAtividade('post_download', null, null);
}

async function compartilhar(url, nome) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('arquivo');
  const blob = await res.blob();
  const file = new File([blob], nome, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file], title: 'Posta e marca :)', text: `Salva, posta e marca ${MARCA}` });
    registrarAtividade('post_share', null, null);
    return true;
  }
  return false;
}

function Lightbox({ grupo, formato, index, onClose, onIndex }) {
  const post = grupo.posts[index];
  const arquivo = arquivoNoFormato(post, formato);
  const url = urlDoPost(grupo.aula, arquivo);
  const [aviso, setAviso] = useState('');
  const [toque, setToque] = useState(null);

  useEffect(() => {
    const anterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function tecla(e) {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onIndex(1);
      if (e.key === 'ArrowLeft') onIndex(-1);
    }
    window.addEventListener('keydown', tecla);
    return () => {
      document.body.style.overflow = anterior;
      window.removeEventListener('keydown', tecla);
    };
  }, [onClose, onIndex]);

  async function salvarOuCompartilhar() {
    setAviso('');
    try {
      const compartilhou = await compartilhar(url, arquivo);
      if (!compartilhou) await baixar(url, arquivo);
    } catch (err) {
      if (err?.name === 'AbortError') return;
      try { await baixar(url, arquivo); } catch { setAviso('Não foi possível salvar agora.'); }
    }
  }

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={post.alt}
      onClick={onClose}
      onTouchStart={(e) => setToque(e.changedTouches[0].clientX)}
      onTouchEnd={(e) => {
        if (toque == null) return;
        const dx = e.changedTouches[0].clientX - toque;
        if (Math.abs(dx) > 48) onIndex(dx < 0 ? 1 : -1);
        setToque(null);
      }}>
      <button type="button" className="lightbox-x" aria-label="Fechar" onClick={onClose}><Icon name="x" size={22} color="#fff" /></button>
      <button type="button" className="lightbox-seta lightbox-antes" aria-label="Post anterior" onClick={(e) => { e.stopPropagation(); onIndex(-1); }}><Icon name="arrow" size={22} color="#fff" style={{ transform: 'rotate(180deg)' }} /></button>
      <button type="button" className="lightbox-seta lightbox-depois" aria-label="Próximo post" onClick={(e) => { e.stopPropagation(); onIndex(1); }}><Icon name="arrow" size={22} color="#fff" /></button>
      <figure onClick={(e) => e.stopPropagation()} style={{ width: formato === 'stories' ? 'min(340px, calc(100vw - 28px))' : 'min(520px, calc(100vw - 28px))', maxHeight: '100%', margin: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
        <img src={url} alt={post.alt} style={{ width: '100%', height: 'auto', maxHeight: 'calc(100dvh - 200px)', objectFit: 'contain' }} />
        <figcaption>
          <span className="mono">{index + 1}/{grupo.posts.length}</span>
          <span style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button type="button" className="btn btn-ghost-dark glass-dark" style={{ height: 42, padding: '0 14px' }} onClick={() => baixar(url, arquivo).catch(() => setAviso('Não foi possível baixar agora.'))}>
              <Icon name="download" size={16} color="#fff" />Baixar
            </button>
            <button type="button" className="btn btn-primary post-share" style={{ height: 42, padding: '0 14px' }} onClick={salvarOuCompartilhar}>
              <Icon name="share" size={16} color="#fff" />Salvar ou compartilhar
            </button>
          </span>
          {aviso ? <span style={{ fontSize: 13 }}>{aviso}</span> : null}
        </figcaption>
      </figure>
    </div>
  );
}

export default function PostsGrade({ grupos }) {
  const [copiado, setCopiado] = useState(false);
  const [formato, setFormato] = useState('feed');
  const [aberto, setAberto] = useState(null);

  function escolher(proximo) {
    setFormato(proximo);
    setAberto(null);
  }

  async function copiarMarca() {
    try {
      await navigator.clipboard.writeText(MARCA);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1600);
    } catch { setCopiado(false); }
  }

  const grupoAberto = aberto ? grupos.find((g) => g.aula === aberto.aula) : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div role="tablist" aria-label="Formato" className="tabs glass" style={{ alignSelf: 'flex-start' }}>
        <button type="button" role="tab" className="tab" aria-selected={formato === 'feed'} onClick={() => escolher('feed')}>Feed</button>
        <button type="button" role="tab" className="tab" aria-selected={formato === 'stories'} onClick={() => escolher('stories')}>Stories</button>
      </div>
      {grupos.map((grupo) => (
        <section key={grupo.aula} aria-label={`Aula ${grupo.aula}`} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {grupos.length > 1 ? <span className="kicker pink">Aula {String(grupo.aula).padStart(2, '0')}</span> : null}
              <p className="muted" style={{ margin: 0, fontSize: 16, lineHeight: 1.5 }}>
                Salva, posta no story ou feed e marca{' '}
                <button type="button" onClick={copiarMarca} className="marca-copy" aria-label={copiado ? 'Copiado' : `Copiar ${MARCA}`}>
                  {MARCA}
                </button>
                {copiado ? <span className="muted"> · copiado</span> : null}
              </p>
            </div>
            <a className="btn btn-primary" href={`${grupo.zip}?formato=${formato}`} onClick={() => registrarAtividade('post_zip', grupo.aula, null)} style={{ alignSelf: 'flex-start' }}>
              <Icon name="download" size={18} color="#fff" />Baixar todos
            </a>
          </div>
          <div className={formato === 'stories' ? 'posts-grid stories' : 'posts-grid'}>
            {grupo.posts.map((post, i) => (
              <button key={arquivoNoFormato(post, formato)} type="button" className="post-tile" onClick={() => setAberto({ aula: grupo.aula, index: i })}>
                <img src={urlMiniatura(grupo.aula, arquivoNoFormato(post, formato))} alt={post.alt} width={1080} height={formato === 'stories' ? 1920 : 1350} />
                <span className="post-hover" aria-hidden="true"><Icon name="max" size={28} color="#fff" /></span>
              </button>
            ))}
          </div>
        </section>
      ))}
      {grupoAberto && aberto ? (
        <Lightbox
          grupo={grupoAberto}
          formato={formato}
          index={aberto.index}
          onClose={() => setAberto(null)}
          onIndex={(delta) => setAberto((atual) => {
            if (!atual) return atual;
            const n = grupoAberto.posts.length;
            return { aula: atual.aula, index: (atual.index + delta + n) % n };
          })}
        />
      ) : null}
    </div>
  );
}
