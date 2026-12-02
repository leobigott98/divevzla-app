import { NextResponse, type NextRequest } from 'next/server';
import { accountDestination } from '@/lib/auth-destination';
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
  const purpose = params.get('para') ?? result.data.user?.user_metadata.signup_destination;
  return NextResponse.redirect(new URL(recovery ? '/auth/recuperar' : accountDestination(purpose), request.url));
}
