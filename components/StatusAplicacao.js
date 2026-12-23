'use client';
import { useRef } from 'react';

const ROTULO = { nova: 'Nova', contatada: 'Contatada', aprovada: 'Aprovada', recusada: 'Recusada' };
const COR = {
  nova: ['rgba(134,160,255,.18)', '#2b3f9e'],
  contatada: ['rgba(255,200,92,.22)', '#8A5A00'],
  aprovada: ['rgba(63,207,142,.15)', '#0d6b43'],
  recusada: ['rgba(8,22,81,.06)', '#5a678c'],
  enviada: ['rgba(134,160,255,.18)', '#2b3f9e'],
  em_conversa: ['rgba(255,200,92,.22)', '#8A5A00'],
  fechada: ['rgba(63,207,142,.15)', '#0d6b43'],
  perdida: ['rgba(8,22,81,.06)', '#5a678c'],
};

export default function StatusAplicacao({ id, status, action, rotulos }) {
  const ref = useRef(null);
  const mapa = rotulos || ROTULO;
  const [bg, fg] = COR[status] || COR.nova;
  return (
    <form ref={ref} action={action}>
      <input type="hidden" name="id" value={id} />
      <select name="status" defaultValue={status} aria-label="Status" onChange={() => ref.current?.requestSubmit()}
        style={{ height: 32, borderRadius: 999, border: 0, padding: '0 12px', fontWeight: 600, fontSize: 12.5, background: bg, color: fg, cursor: 'pointer' }}>
        {Object.entries(mapa).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
    </form>
  );
}
