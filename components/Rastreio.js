'use client';
// Rastreio do funil da /aplicacao.
// 1) Funil próprio (Supabase): sessão anônima, sem cookie e sem dado pessoal. Sempre ativo.
// 2) Meta Pixel: só carrega depois que a pessoa aceita os cookies (LGPD).
import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_KEY, META_PIXEL_ID } from '@/lib/config';

const PIXEL = { visitou: ['track', 'ViewContent'], iniciou: ['trackCustom', 'IniciouAplicacao'], enviou: ['track', 'Lead'], grupo: ['trackCustom', 'EntrouComunidade'] };
let sb = null;

function sessao() {
  try {
    let s = sessionStorage.getItem('am_sessao');
    if (!s) { s = (crypto.randomUUID?.() || String(Math.random()).slice(2) + Date.now()).replace(/-/g, ''); sessionStorage.setItem('am_sessao', s); }
    return s;
  } catch { return null; }
}

export function rastrear(evento, origem) {
  if (typeof window === 'undefined') return;
  const s = sessao();
  if (s) {
    sb = sb || createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
    sb.rpc('am_funil_registrar', { p_sessao: s, p_evento: evento, p_origem: origem || null }).then(() => {}, () => {});
  }
  const p = PIXEL[evento] || ['trackCustom', 'EtapaAplicacao', { etapa: evento }];
  try { if (window.fbq) window.fbq(p[0], p[1], { content_name: 'AI Master · aplicação', ...(p[2] || {}) }); } catch {}
}

function carregarPixel() {
  if (!META_PIXEL_ID || window.fbq) return;
  /* eslint-disable */
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  /* eslint-enable */
  window.fbq('init', META_PIXEL_ID);
  window.fbq('track', 'PageView');
}

export function AvisoCookies() {
  const [estado, setEstado] = useState(null);
  useEffect(() => {
    let v = null;
    try { v = localStorage.getItem('am_cookies'); } catch {}
    setEstado(v || 'perguntar');
    if (v === 'sim') carregarPixel();
  }, []);
  if (!META_PIXEL_ID || estado !== 'perguntar') return null;
  const escolher = (v) => {
    try { localStorage.setItem('am_cookies', v); } catch {}
    setEstado(v);
    if (v === 'sim') { carregarPixel(); window.fbq?.('track', 'ViewContent', { content_name: 'AI Master · aplicação' }); }
  };
  return (
    <div role="dialog" aria-label="Aviso de cookies" style={{ background: '#fff', border: '1px solid var(--line)', boxShadow: '0 18px 44px -18px rgba(8,22,81,.35)', position: 'fixed', left: 12, right: 12, bottom: 12, maxWidth: 560, margin: '0 auto', borderRadius: 18, padding: '14px 16px', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', zIndex: 50, fontSize: 13.5 }}>
      <span style={{ flex: '1 1 240px', lineHeight: 1.45 }}>Usamos cookies de medição (Meta) para entender nossas campanhas. Você escolhe.</span>
      <span style={{ display: 'flex', gap: 8 }}>
        <button type="button" className="btn btn-ghost" style={{ height: 38 }} onClick={() => escolher('nao')}>Só o essencial</button>
        <button type="button" className="btn btn-primary" style={{ height: 38 }} onClick={() => escolher('sim')}>Aceitar</button>
      </span>
    </div>
  );
}
