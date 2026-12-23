import { NextResponse } from 'next/server';
import { sincronizarTudo } from '@/lib/crm';

export const dynamic = 'force-dynamic';

// Cron da Vercel (vercel.json) reenvia ao CRM o que ficou pendente ou com erro.
export async function GET(req) {
  const auth = req.headers.get('authorization') || '';
  const validos = [process.env.CRON_SECRET, process.env.AM_SYNC_CHAVE].filter(Boolean).map((s) => `Bearer ${s}`);
  if (!validos.includes(auth)) {
    return NextResponse.json({ erro: 'sem permissao' }, { status: 401 });
  }
  const r = await sincronizarTudo({ limite: 100 });
  const falhou = Boolean(r.aplicacoes?.erro || (r.indicacoes?.erro && !r.indicacoes?.ausente));
  if (falhou) console.error('[crm] cron', r);
  return NextResponse.json(r, { status: falhou ? 500 : 200 });
}
