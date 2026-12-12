import { redirect } from 'next/navigation';
import AuthShell from '@/components/AuthShell';
import NovaSenha from '@/components/NovaSenha';
import { createClient } from '@/lib/supabase/server';
export const metadata = { title: 'Nova senha' };
export default async function Page() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login?aviso=link');
  return (<AuthShell><NovaSenha email={user.email} /></AuthShell>);
}
