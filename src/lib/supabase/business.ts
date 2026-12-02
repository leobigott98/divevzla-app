import 'server-only';
import { createClient } from '@supabase/supabase-js';

function client(key: string | undefined) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return url && key ? createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, options) => fetch(input, { ...options, cache: 'no-store' }) },
  }) : null;
}

export function getPublicDatabase() {
  return client(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
}

export function getBusinessService() {
  return client(process.env.SUPABASE_SERVICE_ROLE_KEY);
}
