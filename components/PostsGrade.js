'use client';
import { useState } from 'react';
import Icon from './Icon';
import { MARCA, urlDoPost } from '@/lib/posts';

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
}

async function compartilhar(url, nome) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('arquivo');
  const blob = await res.blob();
  const file = new File([blob], nome, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file], title: 'Posta e marca :)', text: `Salva, posta e marca ${MARCA}` });
    return true;
  }
  return false;
}

function BotaoPost({ post, aula }) {
  const [aviso, setAviso] = useState('');
  const url = urlDoPost(aula, post.arquivo);

  async function salvarOuCompartilhar() {
    setAviso('');
    try {
      const compartilhou = await compartilhar(url, post.arquivo);
      if (!compartilhou) await baixar(url, post.arquivo);
    } catch (err) {
      if (err?.name === 'AbortError') return;
      try { await baixar(url, post.arquivo); } catch { setAviso('Não foi possível salvar agora.'); }
    }
  }

  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <a className="btn btn-ghost" href={url} download={post.arquivo} style={{ height: 40, padding: '0 12px', fontSize: 13.5 }}>
        <Icon name="download" size={16} color="#CB0269" />Baixar
      </a>
      <button type="button" className="btn btn-primary post-share" onClick={salvarOuCompartilhar} style={{ height: 40, padding: '0 12px', fontSize: 13.5 }}>
        <Icon name="share" size={16} color="#fff" />Salvar ou compartilhar
      </button>
      {aviso ? <span className="muted" style={{ fontSize: 12.5 }}>{aviso}</span> : null}
    </div>
  );
}

export default function PostsGrade({ grupos }) {
  const [copiado, setCopiado] = useState(false);

  async function copiarMarca() {
    try {
      await navigator.clipboard.writeText(MARCA);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1600);
    } catch { setCopiado(false); }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      {grupos.map((grupo) => (
        <section key={grupo.aula} aria-label={`Aula ${grupo.aula}`} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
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
            <a className="btn btn-primary" href={grupo.zip} style={{ alignSelf: 'flex-start' }}>
              <Icon name="download" size={18} color="#fff" />Baixar todos
            </a>
          </div>
          <div className="posts-grid">
            {grupo.posts.map((post, i) => (
              <article key={post.arquivo} className="card" style={{ borderRadius: 22, padding: 12, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <a href={urlDoPost(grupo.aula, post.arquivo)} target="_blank" rel="noreferrer" style={{ display: 'block', borderRadius: 16, overflow: 'hidden', lineHeight: 0 }}>
                  <img src={urlDoPost(grupo.aula, post.arquivo)} alt={post.alt} width={1080} height={1350} style={{ width: '100%', height: 'auto', display: 'block' }} />
                </a>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '0 4px' }}>
                  <span className="mono muted" style={{ fontSize: 12 }}>{String(i + 1).padStart(2, '0')}</span>
                </div>
                <BotaoPost post={post} aula={grupo.aula} />
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
