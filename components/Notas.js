'use client';
import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { createClient } from '@/lib/supabase/client';

export default function Notas({ aula, inicial }) {
  const [texto, setTexto] = useState(inicial);
  const [estado, setEstado] = useState('Só você vê');
  const timer = useRef(null);
  const primeira = useRef(true);

  useEffect(() => {
    if (primeira.current) { primeira.current = false; return; }
    setEstado('Salvando…');
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      const { error } = await supabase.from('am_anotacoes').upsert({ user_id: user.id, aula, texto, atualizado_em: new Date().toISOString() });
      setEstado(error ? 'Não salvou, tente de novo' : 'Salvo');
    }, 800);
    return () => clearTimeout(timer.current);
  }, [texto, aula]);

  return (
    <section className="card" style={{ borderRadius: 24, padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <label htmlFor="notas" style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 600 }}>
        <Icon name="pen" size={17} color="#CB0269" />Minhas anotações
        <span className="muted" style={{ marginLeft: 'auto', fontSize: 12, fontWeight: 400 }} aria-live="polite">{estado}</span>
      </label>
      <textarea id="notas" className="input" rows={5} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Anote enquanto assiste…" style={{ background: '#FAFAF7', fontSize: 14 }} />
    </section>
  );
}
