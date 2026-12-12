import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const TIPOS = new Set(['email', 'signup', 'magiclink', 'recovery', 'invite', 'email_change']);

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type');
  const nextRaw = searchParams.get('next') || '';
  const next = type === 'recovery' ? '/nova-senha' : (/^\/[a-z0-9\-\/]*$/i.test(nextRaw) && !nextRaw.startsWith('//') ? nextRaw : '');
  const supabase = await createClient();
  let error = null;
  if (tokenHash && TIPOS.has(type)) {
    ({ error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type }));
  } else if (code) {
    ({ error } = await supabase.auth.exchangeCodeForSession(code));
  } else {
    error = true;
  }
  if (error) {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) return NextResponse.redirect(`${origin}/`);
    return NextResponse.redirect(`${origin}/login?aviso=link`);
  }
  return NextResponse.redirect(next ? `${origin}${next}` : `${origin}/?bemvindo=1`);
}
