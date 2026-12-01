import { NextResponse, type NextRequest } from 'next/server';
import { getSupabase } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const code = params.get('code');
  const tokenHash = params.get('token_hash');
  const type = params.get('type');
  const supabase = await getSupabase();
  const result = code
    ? await supabase.auth.exchangeCodeForSession(code)
    : tokenHash && (type === 'email' || type === 'signup' || type === 'recovery')
      ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type })
      : null;

  if (!result || result.error) {
    return NextResponse.redirect(new URL('/?auth=invalid', request.url));
  }

  const recovery = type === 'recovery' || params.get('flow') === 'recovery';
  return NextResponse.redirect(new URL(recovery ? '/auth/recuperar' : '/cuenta', request.url));
}
