'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

const limpa = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const urlOk = (u) => { try { const x = new URL(u); return x.protocol === 'https:' || x.protocol === 'http:'; } catch { return false; } };

export async function salvarProjeto(formData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const link = limpa(formData.get('link'), 500);
  const { error } = await supabase.from('am_projetos').upsert({
    user_id: user.id,
    nome: limpa(formData.get('nome'), 80) || null,
    problema: limpa(formData.get('problema'), 400) || null,
    link: link && urlOk(link) ? link : null,
    atualizado_em: new Date().toISOString(),
  });
  revalidatePath('/meu-espaco');
  revalidatePath('/');
  redirect(`/meu-espaco?${error ? 'erro=projeto' : 'ok=projeto'}`);
}

export async function entregar(formData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const aula = parseInt(formData.get('aula'), 10);
  const link = limpa(formData.get('link'), 500);
  if (!aula || !urlOk(link)) redirect(`/meu-espaco?aula=${aula || ''}&erro=link#entregar`);
  const { error } = await supabase.from('am_entregas').insert({ user_id: user.id, aula, link, comentario: limpa(formData.get('comentario'), 1000) || null });
  revalidatePath('/meu-espaco');
  redirect(`/meu-espaco?aula=${aula}&${error ? 'erro=entrega' : 'ok=entrega'}#entregar`);
}
