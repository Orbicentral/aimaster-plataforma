import { createClient } from '@supabase/supabase-js';
import Selo from '@/components/Selo';
import Icon from '@/components/Icon';
import AplicacaoForm from '@/components/AplicacaoForm';
import { AvisoCookies } from '@/components/Rastreio';
import { SUPABASE_URL, SUPABASE_KEY } from '@/lib/config';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Aplicação · Próxima turma',
  description: 'Formação AI Master: 4 encontros ao vivo, turma de até 15 pessoas. Aplique para a próxima turma.',
  robots: { index: true, follow: true },
  openGraph: { title: 'AI Master · Aplique para a próxima turma', description: 'Turma pequena, vagas limitadas. Em 1 mês, do problema ao software no ar.' },
};

export default async function Aplicacao({ searchParams }) {
  const sp = await searchParams;
  const origem = [sp?.utm_source, sp?.utm_campaign, sp?.ref].filter(Boolean).join(' / ').slice(0, 200) || null;
  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
  const { data: aberta } = await supabase.rpc('am_aplicacao_aberta');

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px 16px' }}>
      <div style={{ width: '100%', maxWidth: 560, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <section className="navy" style={{ borderRadius: 24, padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Selo size={200} color="#FAFAF7" dot="#FF5AA8" className="watermark" style={{ position: 'absolute', right: -60, top: -60, opacity: 0.1 }} />
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10 }}>
            <Selo size={36} color="#FAFAF7" dot="#FF5AA8" label="Selo AI Master" />
            <span className="kicker" style={{ color: 'var(--pink-soft)' }}>Formação AI Master</span>
          </div>
          <h1 className="serif" style={{ position: 'relative', margin: 0, fontSize: 26, lineHeight: 1.15 }}>Aplique para a <em>próxima turma</em>.</h1>
          <p style={{ position: 'relative', margin: 0, fontSize: 14, color: 'rgba(250,250,247,.8)', display: 'flex', alignItems: 'flex-start', gap: 8, lineHeight: 1.45 }}>
            <Icon name="users" size={16} color="var(--pink-soft)" style={{ marginTop: 2 }} /><span><strong style={{ color: '#FAFAF7' }}>Vagas limitadas:</strong> até 15 pessoas, 4 aulas ao vivo.</span>
          </p>
        </section>
        {aberta ? <AplicacaoForm origem={origem} /> : (
          <div className="glass" style={{ borderRadius: 24, padding: 28, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, textAlign: 'center' }}>
            <span className="tile" style={{ width: 52, height: 52, borderRadius: 16, background: 'rgba(8,22,81,.06)' }}><Icon name="hourglass" size={24} /></span>
            <strong style={{ fontSize: 19 }}>Aplicações encerradas</strong>
            <span className="muted" style={{ fontSize: 15, lineHeight: 1.5 }}>As vagas desta turma foram preenchidas. Fique de olho, a próxima abre em breve.</span>
          </div>
        )}
        <p className="muted" style={{ margin: 0, textAlign: 'center', fontSize: 12.5 }}>Orbi · Porto Alegre</p>
        <AvisoCookies />
      </div>
    </div>
  );
}
