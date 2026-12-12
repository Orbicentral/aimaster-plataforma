import Icon from './Icon';

export function Diamante({ etapas = [], atual = 1, compact }) {
  const labels = etapas.length === 4 ? etapas : ['Descobrir', 'Definir', 'Desenvolver', 'Entregar'];
  const w = 660, h = compact ? 96 : 108, m = h / 2;
  const fill = (i) => (i < atual ? '#081651' : 'rgba(8,22,81,.04)');
  const tc = (i) => (i < atual ? '#FAFAF7' : '#5A678C');
  const dotX = atual <= 2 ? 162 * atual : 338 + 160 * (atual - 2);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" role="img" aria-label={`Double Diamond: ${labels.join(', ')}`} style={{ maxWidth: w, display: 'block' }}>
      <path d={`M2 ${m} L162 4 L162 ${h - 4} Z`} fill={fill(0)} />
      <path d={`M162 4 L322 ${m} L162 ${h - 4} Z`} fill={fill(1)} />
      <path d={`M338 ${m} L498 4 L498 ${h - 4} Z`} fill={fill(2)} />
      <path d={`M498 4 L658 ${m} L498 ${h - 4} Z`} fill={fill(3)} />
      <path d={`M338 ${m} L498 4 L658 ${m} L498 ${h - 4} Z`} fill="none" stroke="rgba(8,22,81,.14)" strokeDasharray={atual < 3 ? '4 4' : '0'} />
      {[86, 240, 420, 576].map((x, i) => (
        <text key={i} x={x} y={m + 4} fill={tc(i)} fontFamily="Inter, sans-serif" fontSize="13" fontWeight={i < atual ? 600 : 400} textAnchor="middle">{labels[i]}</text>
      ))}
      <circle cx={Math.min(dotX, 656)} cy={m} r="9" fill="rgba(203,2,105,.2)" />
      <circle cx={Math.min(dotX, 656)} cy={m} r="5" fill="#CB0269" />
    </svg>
  );
}

const ICONES = ['eye', 'layers', 'chat', 'target', 'idea', 'puzzle', 'code', 'shield', 'rocket', 'grid', 'file', 'star', 'key'];

export default function ResumoView({ r }) {
  if (!r) return null;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
      {r.frase ? (
        <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
          <span style={{ marginTop: 4 }}><Icon name="quote" size={24} color="#CB0269" /></span>
          <p className="serif" style={{ margin: 0, fontSize: 24, lineHeight: 1.38 }}>{r.frase}</p>
        </div>
      ) : null}
      {r.metodo ? (
        <div className="glass" style={{ borderRadius: 20, padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span className="kicker pink" style={{ fontSize: 10 }}>O método · {r.metodo.nome}</span>
          <Diamante etapas={r.metodo.etapas} atual={r.metodo.atual || 2} />
          {r.metodo.legenda ? <span className="muted" style={{ fontSize: 13 }}>{r.metodo.legenda}</span> : null}
        </div>
      ) : null}
      {r.conceitos?.length ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 12 }}>
          {r.conceitos.map((c, i) => (
            <div key={i} style={{ borderRadius: 18, padding: 18, display: 'flex', flexDirection: 'column', gap: 10, background: 'linear-gradient(180deg, rgba(134,160,255,.08), rgba(255,255,255,0))', border: '1px solid rgba(8,22,81,.06)' }}>
              <span className="tile" style={{ width: 38, height: 38, borderRadius: 12, background: '#fff', color: '#CB0269', boxShadow: '0 4px 12px -6px rgba(8,22,81,.25)' }}><Icon name={ICONES.includes(c.icone) ? c.icone : 'idea'} size={19} /></span>
              <strong style={{ fontSize: 15 }}>{c.titulo}</strong>
              <span className="muted" style={{ fontSize: 13.5, lineHeight: 1.5 }}>{c.texto}</span>
            </div>
          ))}
        </div>
      ) : null}
      {r.pontos?.length ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span className="kicker">Pontos-chave</span>
          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {r.pontos.map((p, i) => (
              <li key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.55 }}>
                <span className="tile" style={{ width: 24, height: 24, borderRadius: 8, background: 'rgba(63,207,142,.14)', color: '#0d6b43', marginTop: 1 }}><Icon name="check" size={14} stroke={2} /></span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {r.citacao?.texto ? (
        <blockquote style={{ margin: 0, borderRadius: 18, padding: 20, background: 'rgba(134,160,255,.1)' }}>
          <p className="serif" style={{ margin: 0, fontStyle: 'italic', fontSize: 19, lineHeight: 1.45 }}>“{r.citacao.texto}”</p>
          {r.citacao.autor ? <footer className="muted" style={{ marginTop: 8, fontSize: 13 }}>{r.citacao.autor}</footer> : null}
        </blockquote>
      ) : null}
      {r.proximos_passos?.length ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span className="kicker">Próximos passos</span>
          <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {r.proximos_passos.map((p, i) => (
              <li key={i} style={{ display: 'flex', gap: 12, alignItems: 'baseline', fontSize: 15, lineHeight: 1.55 }}>
                <span className="mono" style={{ fontSize: 12, color: 'var(--magenta)' }}>{String(i + 1).padStart(2, '0')}</span>
                <span>{p}</span>
              </li>
            ))}
          </ol>
        </div>
      ) : null}
    </div>
  );
}
