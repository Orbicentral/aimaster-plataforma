import { NextResponse } from 'next/server';
import { sincronizarCrm } from '@/lib/crm';

// Cron da Vercel (vercel.json) reenvia ao CRM o que ficou pendente ou com erro.
export async function GET(req) {
  const segredo = process.env.CRON_SECRET;
  if (!segredo || req.headers.get('authorization') !== `Bearer ${segredo}`) {
    return NextResponse.json({ erro: 'sem permissao' }, { status: 401 });
  }
  return NextResponse.json(await sincronizarCrm({ limite: 100 }));
}
