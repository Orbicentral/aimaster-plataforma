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

export async function trocarInscricao(formData) {
  const supabase = await createClient();
  await supabase.rpc('am_admin_inscricao', { p_aberta: formData.get('aberta') === 'true' });
  revalidatePath('/admin');
  redirect('/admin?ok=inscricao');
}

export async function trocarAplicacao(formData) {
  const supabase = await createClient();
  await supabase.rpc('am_admin_aplicacao_aberta', { p_aberta: formData.get('aberta') === 'true' });
  revalidatePath('/admin');
  redirect('/admin?ok=aplicacao#aplicacoes');
}

export async function statusAplicacao(formData) {
  const supabase = await createClient();
  await supabase.rpc('am_admin_aplicacao_status', { p_id: formData.get('id'), p_status: formData.get('status') });
  revalidatePath('/admin');
}

export async function reenviarCrm() {
  const supabase = await createClient();
  const { error } = await supabase.rpc('am_admin_aplicacao_aberta', { p_aberta: null }); // só admin passa
  if (error) redirect('/');
  const { sincronizarCrm } = await import('@/lib/crm');
  const r = await sincronizarCrm({ limite: 100 });
  revalidatePath('/admin');
  redirect(`/admin?ok=crm&n=${(r.enviado || 0) + (r.duplicado || 0)}&e=${(r.erro || 0) + (r.pendente || 0)}#aplicacoes`);
}
