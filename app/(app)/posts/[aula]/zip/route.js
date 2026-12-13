import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createClient } from '@/lib/supabase/server';
import { arquivoNoFormato, formatoPost, postsDaAula } from '@/lib/posts';
import { zipStore } from '@/lib/zipStore';

export const dynamic = 'force-dynamic';

export async function GET(_request, { params }) {
  const { aula } = await params;
  const formato = formatoPost(new URL(_request.url).searchParams.get('formato'));
  const grupo = postsDaAula(aula);
  if (!grupo) return new Response('Não encontrado', { status: 404 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response('Não autorizado', { status: 401 });
  const { data: aluno } = await supabase.from('am_alunos').select('email').maybeSingle();
  if (!aluno) return new Response('Não autorizado', { status: 403 });
  const arquivos = await Promise.all(grupo.posts.map(async (post) => {
    const relativo = arquivoNoFormato(post, formato);
    return {
      nome: `aula-${grupo.aula}/${relativo}`,
      dados: await readFile(path.join(process.cwd(), 'public', 'posts', `aula-${grupo.aula}`, relativo)),
    };
  }));
  const zip = zipStore(arquivos);
  return new Response(new Uint8Array(zip), {
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="posta-e-marca-aula-${grupo.aula}-${formato}.zip"`,
      'Cache-Control': 'private, no-store',
    },
  });
}
