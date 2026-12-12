import AuthShell from '@/components/AuthShell';
import PrimeiroAcesso from '@/components/PrimeiroAcesso';
export const metadata = { title: 'Primeiro acesso' };
export default function Page() {
  return (<AuthShell><PrimeiroAcesso /></AuthShell>);
}
