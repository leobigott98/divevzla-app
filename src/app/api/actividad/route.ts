import { NextResponse } from 'next/server';
import { activityKey } from '@/lib/activity-server';
import { contactChannels, placements, slugPattern, uuidPattern, type ContactChannel } from '@/lib/business';
import { contactHref, getDirectory } from '@/lib/dive-directory';
import { getBusinessService } from '@/lib/supabase/business';

export async function POST(request: Request) {
  const site = request.headers.get('sec-fetch-site');
  if ((site && site !== 'same-origin') || /bot|crawler|spider|headless|preview/i.test(request.headers.get('user-agent') ?? '')) {
    return new NextResponse(null, { status: 204 });
  }
  const origin = request.headers.get('origin');
  if (origin) {
    let originHost: string;
    try { originHost = new URL(origin).host; } catch { return new NextResponse(null, { status: 403 }); }
    const hosts = [new URL(request.url).host, request.headers.get('host'), request.headers.get('x-forwarded-host')];
    if (!hosts.includes(originHost)) return new NextResponse(null, { status: 403 });
  }
  if (!request.headers.get('content-type')?.startsWith('application/json')) return new NextResponse(null, { status: 415 });
  if (Number(request.headers.get('content-length')) > 600) return new NextResponse(null, { status: 413 });
  const content = await request.text();
  if (content.length > 600) return new NextResponse(null, { status: 413 });
  let event;
  try { event = JSON.parse(content); } catch { return new NextResponse(null, { status: 400 }); }
  if (typeof event?.visitor !== 'string') return new NextResponse(null, { status: 400 });
  const key = activityKey(request.headers, event.visitor);
  const database = getBusinessService();
  if (!key || !database) return new NextResponse(null, { status: 204 });

  if (event.type === 'contact' && typeof event.slug === 'string' && event.slug.length <= 120 &&
    slugPattern.test(event.slug) && typeof event.channel === 'string' && Object.hasOwn(contactChannels, event.channel)) {
    const provider = (await getDirectory()).find(item => item.slug === event.slug);
    if (!provider || !contactHref(provider, event.channel as ContactChannel)) return new NextResponse(null, { status: 404 });
    const { error } = await database.rpc('record_contact_click', {
      provider: event.slug, contact_channel: event.channel, visitor_key: key,
    });
    return new NextResponse(null, { status: error ? 503 : 204 });
  }
  if (event.type === 'ad' && typeof event.campaign === 'string' && uuidPattern.test(event.campaign) &&
    ['impression', 'click'].includes(event.kind) && typeof event.placement === 'string' && Object.hasOwn(placements, event.placement)) {
    const { error } = await database.rpc('record_ad_event', {
      campaign: event.campaign, event_kind: event.kind, visitor_key: key, location: event.placement,
    });
    return new NextResponse(null, { status: error ? 503 : 204 });
  }
  return new NextResponse(null, { status: 400 });
}
