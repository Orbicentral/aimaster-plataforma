import { createClient } from '@supabase/supabase-js';
import Selo from '@/components/Selo';
import Icon from '@/components/Icon';
import AplicacaoForm from '@/components/AplicacaoForm';
import { SUPABASE_URL, SUPABASE_KEY } from '@/lib/config';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Aplicação · Próxima turma',
  description: 'Formação AI Master: 4 encontros ao vivo, turma de até 15 pessoas. Aplique para a próxima turma.',
  robots: { index: true, follow: true },
  openGraph: { title: 'AI Master · Aplique para a próxima turma', description: 'Turma pequena, vagas limitadas. Em 1 mês, do problema ao software no ar.' },
};

const PONTOS = [
  ['calendar', '4 encontros ao vivo com o Edu, 1h30 cada'],
  ['rocket', 'Em 1 mês, da ideia ao software no ar'],
  ['award', 'Certificado de participação'],
];

export default async function Aplicacao({ searchParams }) {
  const sp = await searchParams;
  const origem = [sp?.utm_source, sp?.utm_campaign, sp?.ref].filter(Boolean).join(' / ').slice(0, 200) || null;
  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
  const { data: aberta } = await supabase.rpc('am_aplicacao_aberta');

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px 16px' }}>
      <div style={{ width: '100%', maxWidth: 560, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <section className="navy" style={{ borderRadius: 28, padding: '30px 30px 28px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Selo size={260} color="#FAFAF7" dot="#FF5AA8" className="watermark" style={{ position: 'absolute', right: -70, top: -70, opacity: 0.12 }} />
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <Selo size={48} color="#FAFAF7" dot="#FF5AA8" label="Selo AI Master" />
            <span className="kicker" style={{ color: 'var(--pink-soft)' }}>Formação AI Master · Próxima turma</span>
          </div>
          <h1 className="serif" style={{ position: 'relative', margin: 0, fontSize: 34, lineHeight: 1.12 }}>Aplique para a <em>próxima turma</em>.</h1>
          <p style={{ position: 'relative', margin: 0, fontSize: 15, color: 'rgba(250,250,247,.78)', lineHeight: 1.55 }}>
            Formando profissionais fluentes em IA. Uma turma pequena, com acompanhamento de perto, para tirar sua ideia do papel.
          </p>
          <ul style={{ position: 'relative', listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {PONTOS.map(([ic, t]) => (
              <li key={t} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14.5, color: 'rgba(250,250,247,.9)' }}>
                <Icon name={ic} size={18} color="var(--pink-soft)" />{t}
              </li>
            ))}
          </ul>
          <div className="glass-dark" style={{ position: 'relative', borderRadius: 16, padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
            <Icon name="users" size={18} color="#FAFAF7" />
            <span><strong>Vagas limitadas:</strong> no máximo 15 pessoas por turma.</span>
          </div>
        </section>
        {aberta ? <AplicacaoForm origem={origem} /> : (
          <div className="glass" style={{ borderRadius: 24, padding: 28, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, textAlign: 'center' }}>
            <span className="tile" style={{ width: 52, height: 52, borderRadius: 16, background: 'rgba(8,22,81,.06)' }}><Icon name="hourglass" size={24} /></span>
            <strong style={{ fontSize: 19 }}>Aplicações encerradas</strong>
            <span className="muted" style={{ fontSize: 15, lineHeight: 1.5 }}>As vagas desta turma foram preenchidas. Fique de olho, a próxima abre em breve.</span>
          </div>
        )}
        <p className="muted" style={{ margin: 0, textAlign: 'center', fontSize: 12.5 }}>Orbi · Porto Alegre</p>
      </div>
    </div>
  );
}
