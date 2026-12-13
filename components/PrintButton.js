'use client';
import Icon from './Icon';
import { registrarAtividade } from '@/app/(app)/registrar';
export default function PrintButton({ aula }) {
  return (
    <button type="button" className="btn btn-primary" onClick={() => { if (aula) registrarAtividade('resumo_pdf', aula, null); window.print(); }}>
      <Icon name="download" size={18} color="#fff" stroke={1.9} />Salvar como PDF
    </button>
  );
}
