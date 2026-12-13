import Icon from './Icon';
import Selo, { Wordmark } from '@/components/Selo';

export default function AuthShell({ children }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', minHeight: '100dvh', width: '100%' }}>
      <section className="navy auth-hero" style={{ flex: '1 1 520px', margin: 16, borderRadius: 32, padding: 48, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 40, minHeight: 520 }}>
        <Selo size={520} color="#FAFAF7" dot="#FF5AA8" className="watermark" style={{ position: 'absolute', right: -150, bottom: -150 }} />
        <span style={{ position: 'relative' }}><Wordmark size={30} /></span>
        <div className="auth-hero-body" style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 28, maxWidth: 470 }}>
          <div style={{ position: 'relative', width: 168, height: 168 }}>
            <div aria-hidden="true" style={{ position: 'absolute', inset: -28, borderRadius: 999, background: 'radial-gradient(circle, rgba(255,90,168,.35), transparent 68%)' }} />
            <Selo size={168} color="#FAFAF7" dot="#FF5AA8" label="Selo Formação AI Master" style={{ position: 'relative' }} />
          </div>
          <h1 className="serif" style={{ margin: 0, fontSize: 50, lineHeight: 1.06, letterSpacing: '-.015em' }}>Formando profissionais <em style={{ color: '#FF8DC3' }}>fluentes em IA</em>.</h1>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, color: 'rgba(250,250,247,.72)' }}>Suas aulas, resumos, materiais e o seu projeto, num só lugar.</p>
        </div>
        <div className="auth-steps" style={{ position: 'relative', display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8 }}>
          {['Descobrir', 'Desenhar', 'Construir', 'Publicar'].map((t, i) => (
            <div key={t} className="glass-dark" style={{ borderRadius: 14, padding: 12 }}>
              <span className="mono" style={{ fontSize: 10, color: i === 0 ? '#FF8DC3' : 'rgba(250,250,247,.55)' }}>0{i + 1}</span>
              <div style={{ fontSize: 13, marginTop: 4 }}>{t}</div>
            </div>
          ))}
        </div>
      </section>
      <section className="auth-form" style={{ flex: '1 1 460px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
        <div className="glass auth-card" style={{ width: '100%', maxWidth: 410, borderRadius: 28, padding: 36, display: 'flex', flexDirection: 'column', gap: 22 }}>
          {children}
          <p className="muted" style={{ margin: 0, display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 12.5, lineHeight: 1.5 }}>
            <Icon name="shield" size={16} /><span>Acesso exclusivo para alunos convidados. Seus dados ficam protegidos.</span>
          </p>
        </div>
      </section>
    </div>
  );
}
