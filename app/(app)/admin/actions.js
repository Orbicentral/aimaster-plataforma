'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export async function adicionarAluno(formData) {
  const supabase = await createClient();
  const emails = String(formData.get('emails') || '').split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter((e) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e));
  if (!emails.length) redirect('/admin?erro=email');
  for (const e of emails) await supabase.rpc('am_admin_salvar_aluno', { p_email: e, p_nome: null });
  revalidatePath('/admin');
  redirect(`/admin?ok=${emails.length}`);
}

export async function removerAluno(formData) {
  const supabase = await createClient();
  await supabase.rpc('am_admin_remover_aluno', { p_email: String(formData.get('email') || '') });
  revalidatePath('/admin');
  redirect('/admin?ok=removido');
}

export async function trocarCodigo(formData) {
  const supabase = await createClient();
  await supabase.rpc('am_admin_codigo', { p_novo: String(formData.get('codigo') || '') });
  revalidatePath('/admin');
  redirect('/admin?ok=codigo');
}
