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
      {r.mapa?.length ? (
        <section className="bloco" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span className="kicker">O desenho da aula</span>
          <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
            {r.mapa.map((m, i) => (
              <li key={i} style={{ position: 'relative', borderRadius: 16, padding: '14px 14px 16px', background: i === r.mapa.length - 1 ? 'var(--grad-btn)' : '#fff', color: i === r.mapa.length - 1 ? '#fff' : 'var(--navy)', border: '1px solid rgba(8,22,81,.07)', display: 'flex', flexDirection: 'column', gap: 6, breakInside: 'avoid' }}>
                <span className="mono" style={{ fontSize: 11, color: i === r.mapa.length - 1 ? 'rgba(255,255,255,.8)' : 'var(--magenta)' }}>{String(i + 1).padStart(2, '0')}{m.tempo ? ` · ${m.tempo}` : ''}</span>
                <strong style={{ fontSize: 14, lineHeight: 1.3 }}>{m.titulo}</strong>
                {m.texto ? <span style={{ fontSize: 12.5, lineHeight: 1.45, opacity: 0.78 }}>{m.texto}</span> : null}
              </li>
            ))}
          </ol>
        </section>
      ) : null}
      {r.caso ? (
        <section className="bloco navy" style={{ borderRadius: 22, padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: 14, boxShadow: 'none' }}>
          <span className="kicker" style={{ fontSize: 10, color: 'var(--pink-soft)' }}>Caso real · {r.caso.titulo}</span>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: 'rgba(250,250,247,.88)' }}>{r.caso.texto}</p>
          {r.caso.numeros?.length ? (
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${r.caso.numeros.length}, minmax(0, 1fr))`, gap: 10 }}>
              {r.caso.numeros.map((n, i) => (
                <div key={i} className="glass-dark" style={{ borderRadius: 14, padding: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span className="serif" style={{ fontSize: 24, color: '#FF8DC3' }}>{n.valor}</span>
                  <span style={{ fontSize: 12, lineHeight: 1.35, color: 'rgba(250,250,247,.75)' }}>{n.rotulo}</span>
                </div>
              ))}
            </div>
          ) : null}
          {r.caso.licao ? <strong style={{ fontSize: 15, lineHeight: 1.45 }}>{r.caso.licao}</strong> : null}
        </section>
      ) : null}
      {r.escada ? (
        <section className="bloco" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span className="kicker">{r.escada.titulo || 'Escada do problema'}</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {r.escada.degraus.map((d, i) => (
              <div key={i} style={{ marginLeft: `${i * 4}%`, display: 'flex', gap: 12, alignItems: 'baseline', borderRadius: 14, padding: '11px 14px', background: i === r.escada.degraus.length - 1 ? 'rgba(203,2,105,.08)' : 'rgba(8,22,81,.035)', border: i === r.escada.degraus.length - 1 ? '1px solid rgba(203,2,105,.25)' : '1px solid transparent', breakInside: 'avoid' }}>
                <span className="kicker" style={{ fontSize: 10, minWidth: 74, color: i === r.escada.degraus.length - 1 ? 'var(--magenta)' : 'var(--soft)' }}>{d.nome}</span>
                <span style={{ fontSize: 14.5, lineHeight: 1.45, fontWeight: i === r.escada.degraus.length - 1 ? 600 : 400 }}>{d.texto}</span>
              </div>
            ))}
          </div>
          {r.escada.legenda ? <span className="muted" style={{ fontSize: 13 }}>{r.escada.legenda}</span> : null}
        </section>
      ) : null}
      {r.conta || r.radar ? (
        <div className="bloco" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
          {r.conta ? (
            <section style={{ borderRadius: 20, padding: 20, background: '#fff', border: '1px solid rgba(8,22,81,.07)', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span className="kicker pink" style={{ fontSize: 10 }}>A conta do problema</span>
              <span className="muted" style={{ fontSize: 13.5, lineHeight: 1.5 }}>{r.conta.formula}</span>
              {r.conta.linhas.map((l, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 14, borderBottom: '1px dashed var(--line)', paddingBottom: 6 }}><span>{l.rotulo}</span><strong className="mono" style={{ fontSize: 13.5 }}>{l.valor}</strong></div>
              ))}
              {r.conta.resultado ? <strong style={{ fontSize: 14.5, lineHeight: 1.45, color: 'var(--magenta)' }}>{r.conta.resultado}</strong> : null}
            </section>
          ) : null}
          {r.radar ? (
            <section style={{ borderRadius: 20, padding: 20, background: '#fff', border: '1px solid rgba(8,22,81,.07)', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span className="kicker pink" style={{ fontSize: 10 }}>Radar da Dor · 0 a 5 em cada eixo</span>
              {r.radar.eixos.map((e, i) => (
                <div key={i} style={{ display: 'flex', gap: 10, fontSize: 13.5, lineHeight: 1.45 }}><strong style={{ minWidth: 88 }}>{e.nome}</strong><span className="muted">{e.pergunta}</span></div>
              ))}
              {r.radar.faixas?.length ? (
                <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                  {r.radar.faixas.map((f, i) => (
                    <span key={i} style={{ flex: 1, borderRadius: 10, padding: '8px 10px', fontSize: 12, lineHeight: 1.35, background: ['rgba(63,207,142,.15)', 'rgba(255,200,92,.2)', 'rgba(255,90,168,.14)'][i] || 'rgba(8,22,81,.05)' }}><strong>{f.faixa}</strong> {f.texto}</span>
                  ))}
                </div>
              ) : null}
            </section>
          ) : null}
        </div>
      ) : null}
      {r.perguntas?.length ? (
        <section className="bloco" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span className="kicker">Pergunta ruim → pergunta boa</span>
          {r.perguntas.map((q, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 10, alignItems: 'center', fontSize: 14, lineHeight: 1.4, breakInside: 'avoid' }}>
              <span style={{ borderRadius: 12, padding: '9px 12px', background: 'rgba(8,22,81,.04)', color: 'var(--soft)', textDecoration: 'line-through' }}>{q.ruim}</span>
              <Icon name="arrow" size={16} color="#CB0269" />
              <span style={{ borderRadius: 12, padding: '9px 12px', background: 'rgba(63,207,142,.12)', fontWeight: 600 }}>{q.boa}</span>
            </div>
          ))}
        </section>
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
