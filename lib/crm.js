// Envio das aplicações e indicações ao CRM do Orbi Space (POST /api/v1/crm/deals).
// Roda só no servidor: ORBI_SPACE_TOKEN e AM_SYNC_CHAVE nunca vão para o navegador.
import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_KEY } from '@/lib/config';
import { corpoCrmIndicacao } from '@/lib/indicacoes';

const API = process.env.ORBI_SPACE_API || 'https://app.orbi.design/api/v1';
const FUNIL = 'ai-master';

function db() {
  return createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
}

async function postDeal(corpo, idempotencyKey) {
  const token = process.env.ORBI_SPACE_TOKEN;
  if (!token) return { status: 'pendente', erro: 'ORBI_SPACE_TOKEN não configurado' };
  try {
    const r = await fetch(`${API}/crm/deals`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey },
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

function corpoAplicacao(a) {
  return {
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
}

async function enviarLista({ chave, lista, marcar, montar, prefixo }) {
  const resumo = { total: lista.length, enviado: 0, duplicado: 0, erro: 0, pendente: 0 };
  const supabase = db();
  for (const a of lista) {
    const r = await postDeal(montar(a), `${prefixo}-${a.id}`);
    resumo[r.status] = (resumo[r.status] || 0) + 1;
    const { error } = await supabase.rpc(marcar, {
      p_chave: chave,
      p_id: a.id,
      p_status: r.status,
      p_ref: r.ref || null,
      p_erro: r.erro || null,
    });
    if (error) {
      console.error('[crm] não gravou status', a.id, error.message);
      resumo.erro += 1;
    } else if (r.status === 'erro' || r.status === 'pendente') {
      console.error('[crm] falhou', a.id, r.erro);
    }
  }
  return resumo;
}

export async function sincronizarCrm({ id = null, limite = 50 } = {}) {
  const chave = process.env.AM_SYNC_CHAVE;
  if (!chave) {
    console.error('[crm] AM_SYNC_CHAVE não configurada');
    return { erro: 'AM_SYNC_CHAVE não configurada', total: 0 };
  }
  const supabase = db();
  const { data: lista, error } = await supabase.rpc('am_crm_pendentes', { p_chave: chave, p_id: id, p_limite: limite });
  if (error) {
    console.error('[crm] pendentes', error.message);
    return { erro: error.message, total: 0 };
  }
  return enviarLista({
    chave,
    lista: lista || [],
    marcar: 'am_crm_marcar',
    montar: corpoAplicacao,
    prefixo: 'aimaster-aplicacao',
  });
}

export async function sincronizarIndicacoes({ id = null, limite = 50 } = {}) {
  const chave = process.env.AM_SYNC_CHAVE;
  if (!chave) {
    console.error('[crm] AM_SYNC_CHAVE não configurada');
    return { erro: 'AM_SYNC_CHAVE não configurada', total: 0 };
  }
  const supabase = db();
  const { data: lista, error } = await supabase.rpc('am_indicacao_crm_pendentes', { p_chave: chave, p_id: id, p_limite: limite });
  if (error) {
    if (/could not find|does not exist|schema cache/i.test(error.message)) return { total: 0, ausente: true };
    console.error('[crm] indicações pendentes', error.message);
    return { erro: error.message, total: 0 };
  }
  return enviarLista({
    chave,
    lista: lista || [],
    marcar: 'am_indicacao_crm_marcar',
    montar: corpoCrmIndicacao,
    prefixo: 'aimaster-indicacao',
  });
}

export async function sincronizarTudo({ limite = 100 } = {}) {
  const aplicacoes = await sincronizarCrm({ limite });
  const indicacoes = await sincronizarIndicacoes({ limite });
  return { aplicacoes, indicacoes };
}
