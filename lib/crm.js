// Envio das aplicações ao CRM do Orbi Space pela API oficial (POST /api/v1/crm/deals).
// Roda só no servidor: ORBI_SPACE_TOKEN e AM_SYNC_CHAVE nunca vão para o navegador.
import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_KEY } from '@/lib/config';

const API = process.env.ORBI_SPACE_API || 'https://app.orbi.design/api/v1';
const FUNIL = 'ai-master';

function db() {
  return createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
}

async function enviar(a) {
  const token = process.env.ORBI_SPACE_TOKEN;
  if (!token) return { status: 'pendente', erro: 'ORBI_SPACE_TOKEN não configurado' };
  const corpo = {
    company: a.nome,
    contact: a.nome,
    email: a.email,
    whatsapp: a.whatsapp,
    pipeline: FUNIL,
    title: `AI Master · ${a.nome}`,
    product: 'Formação AI Master (próxima turma)',
    source: 'site',
    source_detail: ['aimaster.orbi.design/aplicacao', a.origem].filter(Boolean).join(' · ').slice(0, 200),
    notes: `Aplicou para a próxima turma. Empresário(a): ${a.empresario ? 'sim' : 'não'}.`,
    temperature: 'hot',
    amount_setup: 3800,
  };
  try {
    const r = await fetch(`${API}/crm/deals`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'Idempotency-Key': `aimaster-aplicacao-${a.id}` },
      body: JSON.stringify(corpo),
      signal: AbortSignal.timeout(10000),
    });
    const j = await r.json().catch(() => ({}));
    if (r.ok) {
      const d = j?.data || {};
      return { status: 'enviado', ref: String(d.ref || d.id || d.deal?.id || d.deal_id || '').slice(0, 120) || null };
    }
    const code = j?.error?.code || `HTTP ${r.status}`;
    if (code === 'DUPLICATE_DEAL') return { status: 'duplicado', erro: 'Já havia um card aberto para esta pessoa no Orbi Space.' };
    return { status: 'erro', erro: `${code}: ${j?.error?.message || ''}`.slice(0, 500) };
  } catch (e) {
    return { status: 'erro', erro: `rede: ${e?.message || e}`.slice(0, 500) };
  }
}

// Manda ao CRM o que estiver pendente (ou só uma aplicação, se id vier). Devolve um resumo.
export async function sincronizarCrm({ id = null, limite = 50 } = {}) {
  const chave = process.env.AM_SYNC_CHAVE;
  if (!chave) return { erro: 'AM_SYNC_CHAVE não configurada', total: 0 };
  const supabase = db();
  const { data: lista, error } = await supabase.rpc('am_crm_pendentes', { p_chave: chave, p_id: id, p_limite: limite });
  if (error) return { erro: error.message, total: 0 };
  const resumo = { total: lista.length, enviado: 0, duplicado: 0, erro: 0, pendente: 0 };
  for (const a of lista) {
    const r = await enviar(a);
    resumo[r.status] = (resumo[r.status] || 0) + 1;
    if (r.status === 'pendente') continue; // sem token: não gasta tentativa
    await supabase.rpc('am_crm_marcar', { p_chave: chave, p_id: a.id, p_status: r.status, p_ref: r.ref || null, p_erro: r.erro || null });
    if (r.status === 'erro') console.error('[crm] falhou', a.id, r.erro);
  }
  return resumo;
}
