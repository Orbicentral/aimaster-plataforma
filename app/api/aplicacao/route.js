import { NextResponse, after } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_KEY } from '@/lib/config';
import { sincronizarCrm } from '@/lib/crm';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  let b;
  try { b = await req.json(); } catch { return NextResponse.json({ erro: 'json' }, { status: 400 }); }
  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
  const { data, error } = await supabase.rpc('am_aplicar', {
    p_nome: String(b.nome || '').slice(0, 200),
    p_whatsapp: String(b.whatsapp || '').slice(0, 40),
    p_email: String(b.email || '').slice(0, 200),
    p_empresario: typeof b.empresario === 'boolean' ? b.empresario : null,
    p_origem: b.origem ? String(b.origem).slice(0, 200) : null,
  });
  if (error) return NextResponse.json({ erro: error.message }, { status: 400 });
  // A pessoa recebe a confirmação na hora; o envio ao CRM roda depois da resposta.
  // Se falhar, o motivo fica gravado e o cron / botão do admin reenvia.
  if (data?.id) {
    after(async () => {
      try {
        const r = await sincronizarCrm({ id: data.id, limite: 1 });
        if (r?.erro) console.error('[crm] aplicação', data.id, r.erro);
      } catch (e) {
        console.error('[crm] after aplicação falhou', data.id, e);
      }
    });
  } else {
    console.error('[crm] am_aplicar não devolveu id', data);
  }
  return NextResponse.json({ ok: true });
}
