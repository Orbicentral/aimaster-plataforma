'use server';
import { revalidatePath } from 'next/cache';
import { after } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { parseContatosColados, validarContato } from '@/lib/indicacoes';

function lerContatos(formData) {
  const colados = parseContatosColados(formData.get('colados'));
  const nomes = formData.getAll('nome');
  const emails = formData.getAll('email');
  const whatsapps = formData.getAll('whatsapp');
  const observacoes = formData.getAll('observacao');
  const linhas = nomes.map((nome, i) => ({
    nome, email: emails[i], whatsapp: whatsapps[i], observacao: observacoes[i],
  })).filter((c) => String(c.nome || '').trim() || String(c.email || '').trim() || String(c.whatsapp || '').trim());
  return [...linhas, ...colados];
}

export async function enviarIndicacoes(_prev, formData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, erro: 'Entre de novo para indicar.' };
  const brutos = lerContatos(formData);
  if (!brutos.length) return { ok: false, erro: 'Inclua pelo menos uma pessoa para indicar.' };
  const contatos = [];
  for (const bruto of brutos) {
    const v = validarContato(bruto);
    if (!v.ok) return { ok: false, erro: v.erro };
    contatos.push(v.contato);
  }
  const { data, error } = await supabase.rpc('am_indicar', { p_contatos: contatos });
  if (error) {
    const msg = /maximo 20/.test(error.message) ? 'Envie no máximo 20 pessoas por vez.'
      : /whatsapp/.test(error.message) ? 'Confira o WhatsApp com DDD.'
      : /email/.test(error.message) ? 'Confira o e-mail da pessoa indicada.'
      : /nome/.test(error.message) ? 'Informe o nome de quem você está indicando.'
      : 'Não conseguimos registrar agora. Tente de novo em instantes.';
    return { ok: false, erro: msg };
  }
  const ids = Array.isArray(data?.ids) ? data.ids : [];
  after(async () => {
    try {
      const { sincronizarIndicacoes } = await import('@/lib/crm');
      for (const id of ids) await sincronizarIndicacoes({ id, limite: 1 });
    } catch (e) {
      console.error('[crm] after indicação falhou', e);
    }
  });
  revalidatePath('/indicacoes');
  revalidatePath('/admin');
  return { ok: true, n: data?.n || ids.length };
}

export async function salvarPix(_prev, formData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, erro: 'Entre de novo para salvar a chave.' };
  const chave = String(formData.get('chave') || '').trim();
  const tipo = String(formData.get('tipo') || '').trim() || null;
  if (chave.length < 3) return { ok: false, erro: 'Informe a chave Pix para receber a comissão.' };
  const { error } = await supabase.rpc('am_indicacao_pix_salvar', { p_chave: chave, p_tipo: tipo });
  if (error) return { ok: false, erro: 'Não conseguimos salvar a chave agora. Tente de novo.' };
  revalidatePath('/indicacoes');
  revalidatePath('/admin');
  return { ok: true };
}
