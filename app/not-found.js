import Link from 'next/link';
import Selo from '@/components/Selo';
export const metadata = { title: 'Página não encontrada' };
export default function NotFound() {
  return (
    <main style={{ minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div className="glass" style={{ maxWidth: 420, width: '100%', borderRadius: 28, padding: 36, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 16 }}>
        <Selo size={88} label="Selo AI Master" />
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 600 }}>Página não encontrada</h1>
        <p className="muted" style={{ margin: 0, fontSize: 15, lineHeight: 1.55 }}>O link pode estar incompleto ou a página ainda não foi liberada.</p>
        <Link href="/" className="btn btn-primary">Ir para a plataforma</Link>
      </div>
    </main>
  );
}
