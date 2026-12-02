'use client';

import type { ReactNode } from 'react';
import { recordActivity } from '@/lib/browser-activity';
import type { ContactChannel } from '@/lib/business';

export function ContactLink({ href, slug, channel, children, className }: {
  href: string; slug: string; channel: ContactChannel; children: ReactNode; className?: string;
}) {
  const track = () => recordActivity({ type: 'contact', slug, channel });
  return <a href={href} className={className} onClick={track} onAuxClick={event => { if (event.button === 1) track(); }}>{children}</a>;
}
