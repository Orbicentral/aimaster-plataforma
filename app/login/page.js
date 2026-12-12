import AuthShell from '@/components/AuthShell';
import LoginForm from '@/components/LoginForm';
export const metadata = { title: 'Entrar' };
export default function Login() {
  return (<AuthShell><LoginForm /></AuthShell>);
}
