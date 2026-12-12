import Link from 'next/link';
import { notFound } from 'next/navigation';
import Kit from '@/components/Kit';
import Icon from '@/components/Icon';
import { Wordmark } from '@/components/Selo';
import { exigirAluno } from '@/lib/data';
import { pad } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Kit da Aula 01' };

export default async function KitPage({ params }) {
  const { n } = await params;
  if (parseInt(n, 10) !== 1) notFound();
  await exigirAluno();
  return (
    <main style={{ maxWidth: 1040, margin: '0 auto', padding: '24px 16px 64px', display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <Link href="/aulas/1" className="btn btn-ghost"><Icon name="arrow" size={16} style={{ transform: 'rotate(180deg)' }} />Voltar para a aula</Link>
        <Link href="/tarefa/1" className="btn btn-primary"><Icon name="target" size={17} color="#fff" />Guia da tarefa</Link>
      </div>
      <header className="navy" style={{ borderRadius: 28, padding: '30px 32px', display: 'flex', flexDirection: 'column', gap: 12, boxShadow: 'none' }}>
        <Wordmark size={22} />
        <span className="kicker" style={{ fontSize: 10, color: 'var(--pink-soft)' }}>Aula {pad(1)} · Kit para usar nesta semana</span>
        <h1 style={{ margin: 0, fontSize: 30, fontWeight: 600, lineHeight: 1.2 }}>Radar da Dor, conta do problema, prompts e skill</h1>
        <p style={{ margin: 0, fontSize: 15, lineHeight: 1.55, color: 'rgba(250,250,247,.78)', maxWidth: 620 }}>Tudo o que apareceu ao vivo na aula, pronto para você usar no seu problema.</p>
      </header>
      <Kit />
    </main>
  );
}
