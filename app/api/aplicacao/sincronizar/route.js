import { NextResponse } from 'next/server';
import { sincronizarCrm } from '@/lib/crm';

// Cron da Vercel (vercel.json) reenvia ao CRM o que ficou pendente ou com erro.
export async function GET(req) {
  const auth = req.headers.get('authorization') || '';
  const validos = [process.env.CRON_SECRET, process.env.AM_SYNC_CHAVE].filter(Boolean).map((s) => `Bearer ${s}`);
  if (!validos.includes(auth)) {
    return NextResponse.json({ erro: 'sem permissao' }, { status: 401 });
  }
  return NextResponse.json(await sincronizarCrm({ limite: 100 }));
}
