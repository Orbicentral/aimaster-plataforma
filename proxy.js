import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { SUPABASE_URL, SUPABASE_KEY } from '@/lib/config';

const PUBLIC = ['/login', '/primeiro-acesso', '/auth', '/api/mcp', '/nps', '/aplicacao', '/api/aplicacao'];

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith('/api/mcp')) return NextResponse.next();
  let response = NextResponse.next({ request });
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll() { return request.cookies.getAll(); },
      setAll(list) {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data: { user } } = await supabase.auth.getUser();
  const isPublic = PUBLIC.some((p) => pathname === p || pathname.startsWith(p + '/'));
  if (user && (pathname.startsWith('/posts') || pathname.startsWith('/resumos'))) {
    const { data: aluno } = await supabase.from('am_alunos').select('email').maybeSingle();
    if (!aluno) {
      const url = request.nextUrl.clone();
      url.pathname = '/sem-acesso';
      url.search = '';
      return NextResponse.redirect(url);
    }
  }
  if (!user && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.search = '';
    return NextResponse.redirect(url);
  }
  if (user && (pathname === '/login' || pathname === '/primeiro-acesso')) {
    const url = request.nextUrl.clone();
    url.pathname = '/';
    url.search = '';
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  matcher: [
    '/posts/:path*',
    '/resumos/:path*',
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|webmanifest|woff2?)$).*)',
  ],
};
