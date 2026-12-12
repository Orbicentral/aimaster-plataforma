const SVG = "<svg width='100%' height='100%' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><circle cx='60' cy='60' r='57' fill='none' stroke='currentColor' stroke-width='2'/><circle cx='60' cy='60' r='41' fill='none' stroke='currentColor' stroke-width='.9' opacity='.55'/><path fill='currentColor' d='M38.69 72.35 47.19 47.62H55.07L63.61 72.35H56.94L53.58 61.48Q52.78 58.76 51.98 55.99Q51.19 53.21 50.34 49.97H51.96Q51.10 53.21 50.29 55.99Q49.48 58.76 48.65 61.48L45.18 72.35ZM44.53 67.60V62.92H57.78V67.60Z M70.66 47.62V72.35H64.69V47.62Z'/><circle class='sl-dot' cx='78.32' cy='69.30' r='3.06' fill='__DOT__'/><defs><path id='slr' d='M60 60m-50 0a50 50 0 1 1 100 0a50 50 0 1 1 -100 0'/></defs><text style='font-family:var(--font-mono),monospace' font-size='7.6' letter-spacing='2.1' fill='currentColor' fill-opacity='.7'><textPath href='#slr' startOffset='25%'>FORMAÇÃO AI MASTER · UMA FORMAÇÃO ORBI ·</textPath></text></svg>";

export default function Selo({ size = 52, color = '#081651', dot = '#CB0269', style, className, label }) {
  return (
    <span
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ display: 'inline-flex', width: size, height: size, color, flexShrink: 0, ...style }}
      dangerouslySetInnerHTML={{ __html: SVG.replace('__DOT__', dot) }}
    />
  );
}

export function Wordmark({ size = 30, color = '#FAFAF7', sub = true }) {
  return (
    <span aria-label="Formação AI Master · por Orbi" role="img" style={{ display: 'inline-flex', flexDirection: 'column', gap: size * 0.18, color }}>
      <span aria-hidden="true" style={{ fontSize: size, lineHeight: 1, letterSpacing: '.02em', whiteSpace: 'nowrap' }}>
        <strong style={{ fontWeight: 800, letterSpacing: '-.02em' }}>AI</strong>
        <span style={{ fontWeight: 300, marginLeft: size * 0.22 }}>MASTER</span>
        <span style={{ color: '#FF5AA8', fontWeight: 800 }}>.</span>
      </span>
      {sub ? (
        <span aria-hidden="true" className="mono" style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid currentColor', paddingTop: size * 0.18, fontSize: Math.max(9, size * 0.3), letterSpacing: '.24em', opacity: 0.7 }}>
          <span>FORMAÇÃO</span><span>POR ORBI</span>
        </span>
      ) : null}
    </span>
  );
}
