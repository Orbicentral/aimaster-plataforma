import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_KEY } from '@/lib/config';

export const dynamic = 'force-dynamic';

const obj = (properties, required = []) => ({ type: 'object', properties, required, additionalProperties: false });
const RESUMO_SCHEMA = obj({
  frase: { type: 'string', description: 'A ideia central da aula em uma frase forte.' },
  metodo: obj({ nome: { type: 'string' }, etapas: { type: 'array', items: { type: 'string' }, description: '4 etapas, ex.: Descobrir, Definir, Desenvolver, Entregar' }, atual: { type: 'integer', description: 'Quantas etapas a turma já cobriu (1-4).' }, legenda: { type: 'string' } }),
  conceitos: { type: 'array', items: obj({ titulo: { type: 'string' }, texto: { type: 'string' }, icone: { type: 'string', enum: ['eye', 'layers', 'chat', 'target', 'idea', 'puzzle', 'code', 'shield', 'rocket', 'grid', 'file', 'star', 'key'] } }, ['titulo', 'texto']), description: '3 conceitos-chave, texto curto (até 110 caracteres).' },
  pontos: { type: 'array', items: { type: 'string' }, description: '3 a 6 pontos-chave da aula.' },
  citacao: obj({ texto: { type: 'string' }, autor: { type: 'string' } }),
  proximos_passos: { type: 'array', items: { type: 'string' } },
});

const TOOLS = [
  { name: 'listar_aulas', description: 'Lista as 4 aulas com datas, link do Meet, vídeo, capítulos, status do resumo e tarefa.', inputSchema: obj({}) },
  { name: 'salvar_aula', description: 'Atualiza dados de uma aula: link do Meet, vídeo (YouTube não listado, drive:<id> ou mp4:https://…), capítulos, transcrição, datas.', inputSchema: obj({
    numero: { type: 'integer' }, titulo: { type: 'string' }, titulo_curto: { type: 'string' }, descricao: { type: 'string' }, entrega: { type: 'string' },
    inicio: { type: 'string', description: 'ISO 8601 com fuso, ex.: 2026-12-19T09:00:00-03:00' }, liberada_em: { type: 'string' }, meet_url: { type: 'string' },
    video_youtube_id: { type: 'string', description: 'Mesmo campo de sempre. YouTube não listado: só o id (dQw4w9WgXcQ), yt:<id> ou youtube:<id> — capítulos pulam com seekTo e acompanham o play. Drive: drive:<id do arquivo> — o preview recarrega em ?t=<segundos>s&autoplay=1 (não há API para acompanhar o capítulo durante a reprodução). MP4 direto (Supabase Storage, Vercel Blob ou Mux high.mp4): mp4:https://… video:https://… ou file:https://… — capítulos usam currentTime. A URL precisa aceitar Range.' },
    capitulos: { type: 'array', items: obj({ tempo: { type: 'string', description: 'mm:ss ou h:mm:ss' }, segundos: { type: 'integer' }, titulo: { type: 'string' } }, ['tempo', 'segundos', 'titulo']) },
    transcricao: { type: 'string', description: 'Transcrição completa, um parágrafo por linha.' },
  }, ['numero']) },
  { name: 'publicar_resumo', description: 'Publica (ou salva como rascunho) o resumo visual de uma aula. Vira a aba Resumo e o PDF.', inputSchema: obj({ aula: { type: 'integer' }, conteudo: RESUMO_SCHEMA, publicado: { type: 'boolean', description: 'false = rascunho, só o Edu decide publicar' } }, ['aula', 'conteudo']) },
  { name: 'ler_resumo', description: 'Lê o resumo atual de uma aula.', inputSchema: obj({ aula: { type: 'integer' } }, ['aula']) },
  { name: 'salvar_tarefa', description: 'Cria ou atualiza a tarefa de uma aula.', inputSchema: obj({ aula: { type: 'integer' }, titulo: { type: 'string' }, descricao: { type: 'string' }, prazo: { type: 'string', description: 'ISO 8601 com fuso' } }, ['aula', 'titulo']) },
  { name: 'adicionar_material', description: 'Adiciona um item na Biblioteca (skill, tutorial, modelo ou vídeo) por link.', inputSchema: obj({ tipo: { type: 'string', enum: ['skill', 'tutorial', 'modelo', 'video'] }, titulo: { type: 'string' }, descricao: { type: 'string' }, aula: { type: 'integer' }, url: { type: 'string' }, meta: { type: 'string', description: 'Ex.: ".zip · skill", "12 min", "Google Docs"' }, destaque: { type: 'boolean' } }, ['tipo', 'titulo', 'url']) },
  { name: 'listar_materiais', description: 'Lista os itens da Biblioteca.', inputSchema: obj({}) },
  { name: 'remover_material', description: 'Remove um item da Biblioteca pelo id.', inputSchema: obj({ id: { type: 'string' } }, ['id']) },
  { name: 'adicionar_alunos', description: 'Libera o acesso de alunos pelo e-mail (eles criam a senha no primeiro acesso).', inputSchema: obj({ alunos: { type: 'array', items: obj({ email: { type: 'string' }, nome: { type: 'string' }, papel: { type: 'string', enum: ['aluno', 'admin'] } }, ['email']) } }, ['alunos']) },
  { name: 'listar_alunos', description: 'Lista os alunos liberados, se já criaram conta, projeto e número de entregas.', inputSchema: obj({}) },
  { name: 'remover_aluno', description: 'Remove o acesso de um aluno pelo e-mail.', inputSchema: obj({ email: { type: 'string' } }, ['email']) },
  { name: 'resultado_nps', description: 'Resultado da avaliação (NPS) de uma aula ou de todas: respostas, média, NPS e comentários.', inputSchema: obj({ aula: { type: 'integer' } }) },
  { name: 'listar_entregas', description: 'Lista as entregas de tarefas dos alunos, opcionalmente de uma aula.', inputSchema: obj({ aula: { type: 'integer' } }) },
];
const NOMES = new Set(TOOLS.map((t) => t.name));

const INSTRUCOES = 'Plataforma de alunos da Formação AI Master (aimaster.orbi.design). Fluxo pós-aula: 1) ler a transcrição no Tactiq; 2) salvar_aula com transcricao, capitulos e video_youtube_id; 3) publicar_resumo com frase, metodo, 3 conceitos, pontos, citacao e proximos_passos, em português, tom do Edu; 4) salvar_tarefa. Avaliação: link público /nps/<aula>; resultado com resultado_nps. Não invente fatos que não estão na transcrição. video_youtube_id: id do YouTube não listado (capítulos com seek), drive:<id> (preview com ?t=) ou mp4:https://… (arquivo direto).';

const rpcRes = (id, result) => ({ jsonrpc: '2.0', id, result });
const rpcErr = (id, code, message) => ({ jsonrpc: '2.0', id, error: { code, message } });

async function handle(msg, chave) {
  const { id, method, params } = msg || {};
  if (method === 'initialize') {
    return rpcRes(id, {
      protocolVersion: params?.protocolVersion || '2025-06-18',
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: 'aimaster-plataforma', title: 'Plataforma AI Master', version: '1.0.0' },
      instructions: INSTRUCOES,
    });
  }
  if (typeof method === 'string' && method.startsWith('notifications/')) return null;
  if (method === 'ping') return rpcRes(id, {});
  if (method === 'tools/list') return rpcRes(id, { tools: TOOLS });
  if (method === 'tools/call') {
    const nome = params?.name;
    if (!NOMES.has(nome)) return rpcErr(id, -32602, `Ferramenta desconhecida: ${nome}`);
    const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
    const args = params?.arguments || {};
    const { data, error } = nome === 'resultado_nps'
      ? await supabase.rpc('am_mcp_nps', { chave, p_aula: args.aula ?? null })
      : await supabase.rpc('am_mcp', { chave, acao: nome, dados: args });
    if (error) return rpcRes(id, { content: [{ type: 'text', text: `Erro: ${error.message}` }], isError: true });
    return rpcRes(id, { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }], structuredContent: Array.isArray(data) ? { itens: data } : data && typeof data === 'object' ? data : { valor: data } });
  }
  if (id === undefined) return null;
  return rpcErr(id, -32601, `Método não suportado: ${method}`);
}

export async function POST(request, { params }) {
  const { chave } = await params;
  if (!chave || chave.length < 32) return new Response('Não encontrado', { status: 404 });
  let body;
  try { body = await request.json(); } catch { return Response.json(rpcErr(null, -32700, 'JSON inválido'), { status: 400 }); }
  if (Array.isArray(body)) {
    const out = (await Promise.all(body.map((m) => handle(m, chave)))).filter(Boolean);
    return out.length ? Response.json(out) : new Response(null, { status: 202 });
  }
  const out = await handle(body, chave);
  return out ? Response.json(out) : new Response(null, { status: 202 });
}

export async function GET() {
  return new Response('Use POST (MCP streamable HTTP).', { status: 405, headers: { Allow: 'POST' } });
}
export async function DELETE() { return new Response(null, { status: 204 }); }
