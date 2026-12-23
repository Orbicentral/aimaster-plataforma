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

async function exigirAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data: eu } = await supabase.from('am_alunos').select('papel').maybeSingle();
  if (eu?.papel !== 'admin') redirect('/');
  return supabase;
}

export async function marcarPresenca(formData) {
  const supabase = await exigirAdmin();
  const email = String(formData.get('email') || '').trim().toLowerCase();
  const aula = parseInt(formData.get('aula'), 10);
  const presente = formData.get('presente') === 'true';
  if (!email || !aula) redirect('/admin#engajamento');
  await supabase.from('am_presencas').upsert({ email, aula, presente, fonte: 'manual', atualizado_em: new Date().toISOString() });
  revalidatePath('/admin');
  redirect('/admin#engajamento');
}

export async function importarPresencaMeet(formData) {
  const supabase = await exigirAdmin();
  const aula = parseInt(formData.get('aula'), 10);
  let linhas = [];
  try { linhas = JSON.parse(String(formData.get('linhas') || '[]')); } catch { linhas = []; }
  if (!aula || !Array.isArray(linhas)) redirect('/admin#engajamento');
  for (const linha of linhas) {
    const email = String(linha.email || '').trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) continue;
    const minutos = Number.isFinite(Number(linha.minutos)) ? Number(linha.minutos) : null;
    await supabase.from('am_presencas').upsert({ email, aula, presente: true, minutos, fonte: 'meet', atualizado_em: new Date().toISOString() });
  }
  revalidatePath('/admin');
  redirect('/admin?ok=presenca#engajamento');
}

export async function reenviarCrm() {
  const supabase = await createClient();
  const { error } = await supabase.rpc('am_admin_aplicacao_aberta', { p_aberta: null }); // só admin passa
  if (error) redirect('/');
  const { sincronizarCrm } = await import('@/lib/crm');
  const r = await sincronizarCrm({ limite: 100 });
  revalidatePath('/admin');
  const falhas = (typeof r.erro === 'number' ? r.erro : 1) + (r.pendente || 0);
  redirect(`/admin?ok=crm&n=${(r.enviado || 0) + (r.duplicado || 0)}&e=${falhas}#aplicacoes`);
}

export async function statusIndicacao(formData) {
  const supabase = await exigirAdmin();
  await supabase.rpc('am_admin_indicacao_status', { p_id: formData.get('id'), p_status: formData.get('status') });
  revalidatePath('/admin');
}

export async function pagamentoIndicacao(formData) {
  const supabase = await exigirAdmin();
  await supabase.rpc('am_admin_indicacao_pagamento', {
    p_id: formData.get('id'),
    p_status: formData.get('status'),
    p_obs: String(formData.get('obs') || '').slice(0, 400) || null,
  });
  revalidatePath('/admin');
}

export async function reenviarIndicacoes() {
  await exigirAdmin();
  const { sincronizarIndicacoes } = await import('@/lib/crm');
  const r = await sincronizarIndicacoes({ limite: 100 });
  revalidatePath('/admin');
  const falhas = (typeof r.erro === 'number' ? r.erro : 1) + (r.pendente || 0);
  redirect(`/admin?ok=crmind&n=${(r.enviado || 0) + (r.duplicado || 0)}&e=${falhas}#indicacoes`);
}
