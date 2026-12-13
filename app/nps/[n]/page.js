import { notFound } from 'next/navigation';
import Selo from '@/components/Selo';
import { createClient } from '@supabase/supabase-js';
import NpsForm from '@/components/NpsForm';
import { SUPABASE_URL, SUPABASE_KEY } from '@/lib/config';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Avalie a aula' };

export default async function Nps({ params }) {
  const { n } = await params;
  const num = parseInt(n, 10);
  if (!num) notFound();
  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
  const { data: aula } = await supabase.rpc('am_aula_publica', { p_aula: num });
  if (!aula) notFound();
  return (
    <div style={{ minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px 16px' }}>
      <div style={{ width: '100%', maxWidth: 560, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <section className="navy" style={{ borderRadius: 28, padding: '30px 30px 28px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Selo size={260} color="#FAFAF7" dot="#FF5AA8" className="watermark" style={{ position: 'absolute', right: -70, top: -70, opacity: 0.12 }} />
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 12 }}>
            <Selo size={48} color="#FAFAF7" dot="#FF5AA8" label="Selo AI Master" />
            <span className="kicker" style={{ color: 'var(--pink-soft)' }}>Aula {String(num).padStart(2, '0')} · Turma #4</span>
          </div>
          <h1 className="serif" style={{ position: 'relative', margin: 0, fontSize: 32, lineHeight: 1.15 }}>Como foi a aula <em>de hoje</em>?</h1>
          <p style={{ position: 'relative', margin: 0, fontSize: 14.5, color: 'rgba(250,250,247,.75)', lineHeight: 1.5 }}>{aula.titulo}</p>
        </section>
        {aula.liberada ? <NpsForm aula={num} /> : (
          <div className="glass" style={{ borderRadius: 24, padding: 28, textAlign: 'center' }}>A avaliação abre no dia da aula.</div>
        )}
      </div>
    </div>
  );
}
