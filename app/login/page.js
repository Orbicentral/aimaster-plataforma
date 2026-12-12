import AuthShell from '@/components/AuthShell';
import LoginForm from '@/components/LoginForm';
export const metadata = { title: 'Entrar' };
export default async function Login({ searchParams }) {
  const sp = await searchParams;
  const aviso = sp?.aviso === 'link' ? 'Esse link já foi usado ou expirou. Entre com seu e-mail e senha, ou peça um link novo abaixo.' : null;
  return (<AuthShell><LoginForm aviso={aviso} /></AuthShell>);
}
