import Link from 'next/link';
import Icon from './Icon';

// Guia da tarefa em PDF desenhado: mostra as páginas e deixa baixar o PDF
// com nome legível.
export default function TarefaPdf({ aula, doc, titulo }) {
  return (
    <div className="resumo-pagina">
      <header className="resumo-topo">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
          <Link href={'/aulas/' + aula + '?aba=tarefa'} className="muted" style={{ fontSize: 13, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Icon name="arrow" size={14} style={{ transform: 'rotate(180deg)' }} />Aula {String(aula).padStart(2, '0')}
          </Link>
          <h1 className="serif" style={{ margin: 0, fontSize: 36, fontWeight: 300, letterSpacing: '-.02em' }}>{titulo || 'Tarefa da aula'}</h1>
        </div>
        <div className="resumo-acoes">
          <a className="btn btn-primary" href={doc.pdf}>
            <Icon name="download" size={18} color="#fff" stroke={1.9} />Baixar PDF
          </a>
        </div>
      </header>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18, width: '100%', maxWidth: 820, margin: '0 auto' }}>
        {doc.paginas.map((src, i) => (
          <img key={src} src={src} alt={'Página ' + (i + 1) + ' da tarefa da aula ' + aula} width={909} height={1287} loading={i ? 'lazy' : 'eager'} style={{ width: '100%', height: 'auto', borderRadius: 8, boxShadow: '0 20px 50px -30px rgba(8,22,81,.45)' }} />
        ))}
      </div>
    </div>
  );
}
