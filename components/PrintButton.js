'use client';
import Icon from './Icon';
export default function PrintButton() {
  return (
    <button type="button" className="btn btn-primary" onClick={() => window.print()}>
      <Icon name="download" size={18} color="#fff" stroke={1.9} />Salvar como PDF
    </button>
  );
}
