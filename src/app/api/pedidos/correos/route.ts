import { timingSafeEqual } from 'node:crypto';
import { deliverOrderEmails } from '@/lib/order-email';

export async function POST(request: Request) {
  const secret = process.env.DIVE_ORDER_WORKER_SECRET;
  const expected = Buffer.from('Bearer ' + (secret ?? ''));
  const received = Buffer.from(request.headers.get('authorization') ?? '');
  if (!secret || received.length !== expected.length || !timingSafeEqual(received, expected)) {
    return new Response(null, { status: 401 });
  }
  const result = await deliverOrderEmails();
  return Response.json({ status: result }, { status: result === 'failed' || result === 'unconfigured' ? 503 : 200 });
}
