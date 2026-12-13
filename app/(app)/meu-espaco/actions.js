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

function destinoEntrega(aula, retorno, flag) {
  if (retorno === 'inicio') return `/?${flag}#tarefa`;
  if (retorno === 'aula') return `/aulas/${aula}?${flag}&aba=tarefa#entrega`;
  return `/meu-espaco?aula=${aula}&${flag}#entregar`;
}

export async function entregar(formData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const aula = parseInt(formData.get('aula'), 10);
  const retorno = limpa(formData.get('retorno'), 12);
  const link = limpa(formData.get('link'), 500);
  const comentario = limpa(formData.get('comentario'), 1000) || null;
  if (!aula || !urlOk(link)) redirect(destinoEntrega(aula, retorno, 'erro=link'));
  const [{ data: anteriores }, { data: tarefa }] = await Promise.all([
    supabase.from('am_entregas').select('id, criado_em').eq('aula', aula).eq('user_id', user.id).order('criado_em', { ascending: false }).limit(1),
    supabase.from('am_tarefas').select('prazo').eq('aula', aula).maybeSingle(),
  ]);
  const atual = anteriores?.[0];
  const fim = tarefa?.prazo ? new Date(tarefa.prazo).getTime() : null;
  const encerrado = Number.isFinite(fim) && Date.now() > fim;
  if (encerrado && atual) redirect(destinoEntrega(aula, retorno, 'erro=prazo'));
  let error = null;
  if (atual) {
    const upd = await supabase.from('am_entregas').update({ link, comentario }).eq('id', atual.id).eq('user_id', user.id).select('id');
    if (!upd.error && upd.data?.length) error = null;
    else {
      const ins = await supabase.from('am_entregas').insert({ user_id: user.id, aula, link, comentario });
      error = ins.error;
    }
  } else {
    const ins = await supabase.from('am_entregas').insert({ user_id: user.id, aula, link, comentario });
    error = ins.error;
  }
  revalidatePath('/meu-espaco');
  revalidatePath('/');
  revalidatePath(`/aulas/${aula}`);
  redirect(destinoEntrega(aula, retorno, error ? 'erro=entrega' : 'ok=entrega'));
}
