import AuthShell from '@/components/AuthShell';
import PrimeiroAcesso from '@/components/PrimeiroAcesso';
export const metadata = { title: 'Primeiro acesso' };
export default async function Page({ searchParams }) {
  const sp = await searchParams;
  const turma = (typeof sp?.turma === 'string' && /^[A-Za-z0-9-]{3,20}$/.test(sp.turma) ? sp.turma : 'AIMASTER4').toUpperCase();
  return (<AuthShell><PrimeiroAcesso turma={turma} /></AuthShell>);
}
