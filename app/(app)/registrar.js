'use server';
import { createClient } from '@/lib/supabase/server';

const TIPOS = new Set(['visita', 'video_play', 'video_progresso', 'capitulo', 'resumo', 'resumo_pdf', 'material', 'post_download', 'post_share', 'post_zip']);

export async function registrarAtividade(tipo, aula, valor) {
  if (!TIPOS.has(tipo)) return;
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from('am_atividade').insert({
      user_id: user.id,
      tipo,
      aula: Number.isInteger(aula) ? aula : null,
      valor: Number.isInteger(valor) ? valor : null,
    });
  } catch { /* a tabela entra com a migration 007 */ }
}
