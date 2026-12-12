'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import Icon from './Icon';
import { SUPABASE_URL, SUPABASE_KEY } from '@/lib/config';

function token() {
  try {
    let t = localStorage.getItem('am_nps_token');
    if (!t) { t = (crypto.randomUUID?.() || String(Math.random()).slice(2) + Date.now()).replace(/-/g, ''); localStorage.setItem('am_nps_token', t); }
    return t.padEnd(16, '0');
  } catch { return (String(Math.random()).slice(2) + Date.now()).padEnd(16, '0'); }
}

export default function NpsForm({ aula }) {
  const [nota, setNota] = useState(null);
  const [comentario, setComentario] = useState('');
  const [nome, setNome] = useState('');
  const [estado, setEstado] = useState('form');
  const [jaRespondeu, setJa] = useState(false);

  useEffect(() => { try { setJa(localStorage.getItem(`am_nps_${aula}`) === '1'); } catch {} }, [aula]);

  async function enviar(e) {
    e.preventDefault();
    if (nota === null) return;
    setEstado('enviando');
    const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
    const { error } = await supabase.rpc('am_nps_responder', { p_aula: aula, p_nota: nota, p_comentario: comentario, p_nome: nome, p_token: token() });
    if (error) { setEstado('erro'); return; }
    try { localStorage.setItem(`am_nps_${aula}`, '1'); } catch {}
    setEstado('ok');
  }

  if (estado === 'ok') {
    return (
      <div className="glass" style={{ borderRadius: 24, padding: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }}>
        <span className="tile" style={{ width: 56, height: 56, borderRadius: 18, background: 'rgba(63,207,142,.15)', color: '#0d6b43' }}><Icon name="check" size={26} stroke={2} /></span>
        <strong style={{ fontSize: 20 }}>Obrigado!</strong>
        <span className="muted" style={{ fontSize: 15, lineHeight: 1.5 }}>Sua resposta ajuda a deixar a próxima aula ainda melhor.</span>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="glass" style={{ borderRadius: 24, padding: 28, display: 'flex', flexDirection: 'column', gap: 22 }}>
      {jaRespondeu ? <div className="alert alert-ok">Você já respondeu. Se enviar de novo, sua resposta anterior é atualizada.</div> : null}
      <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <legend style={{ fontSize: 15, fontWeight: 600, marginBottom: 12, lineHeight: 1.4 }}>De 0 a 10, quanto você recomendaria esta aula a um amigo?</legend>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(11, minmax(0, 1fr))', gap: 6 }}>
          {Array.from({ length: 11 }, (_, i) => {
            const on = nota === i;
            return (
              <button key={i} type="button" aria-pressed={on} aria-label={`Nota ${i}`} onClick={() => setNota(i)}
                style={{ height: 48, borderRadius: 12, border: on ? 0 : '1px solid rgba(8,22,81,.12)', background: on ? 'var(--grad-btn)' : 'rgba(255,255,255,.85)', color: on ? '#fff' : 'var(--navy)', fontWeight: 600, fontSize: 15, cursor: 'pointer', boxShadow: on ? '0 10px 22px -10px rgba(203,2,105,.75)' : 'none', padding: 0 }}>
                {i}
              </button>
            );
          })}
        </div>
        <div className="muted" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}><span>Nada provável</span><span>Muito provável</span></div>
      </fieldset>
      <label className="field">O que faria a próxima aula ser nota 10?
        <textarea className="input" rows={4} maxLength={2000} value={comentario} onChange={(e) => setComentario(e.target.value)} placeholder="Escreva à vontade" />
      </label>
      <label className="field">Seu nome <span className="muted" style={{ fontWeight: 400 }}>(opcional)</span>
        <input className="input" maxLength={120} value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Pode deixar em branco" />
      </label>
      {estado === 'erro' ? <div className="alert alert-err">Não conseguimos enviar. Tente de novo em instantes.</div> : null}
      <button className="btn btn-primary btn-lg" type="submit" disabled={nota === null || estado === 'enviando'}>
        {estado === 'enviando' ? 'Enviando…' : 'Enviar avaliação'} <Icon name="arrow" size={18} color="#fff" stroke={2} />
      </button>
      <p className="muted" style={{ margin: 0, display: 'flex', gap: 8, fontSize: 12.5 }}><Icon name="shield" size={15} />Só o Edu vê as respostas. Nada aparece no grupo.</p>
    </form>
  );
}
