import 'server-only';
import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import { uuidPattern } from './business';

export function activityKey(headers: Headers, visitor: string) {
  if (!uuidPattern.test(visitor)) return null;
  const secret = process.env.DIVE_ACTIVITY_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) return null;
  const trustedHeader = process.env.DIVE_TRUSTED_CLIENT_IP_HEADER;
  const ip = trustedHeader ? headers.get(trustedHeader)?.trim() : null;
  const identity = ip && isIP(ip) ? 'ip:' + ip.toLowerCase() : 'browser:' + visitor.toLowerCase();
  return createHmac('sha256', secret).update(identity).digest('hex');
}
