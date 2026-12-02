import type { ContactChannel, Currency, organizationKinds, revisionStatuses } from './business';

export type Organization = { id: string; slug: string; created_at: string };
export type Revision = {
  id: string; organization_id: string; status: keyof typeof revisionStatuses; kind: keyof typeof organizationKinds;
  name: string; location: string; specialty: string; instagram: string | null; phone: string | null;
  whatsapp: string | null; email: string | null; website: string | null; logo_path: string | null;
  destination_slug: string | null; claim_slug: string | null; review_note: string | null;
  created_at: string; reviewed_at: string | null;
};
export type ContactRule = {
  id: string; organization_id: string; enabled: boolean; channels: ContactChannel[];
  rate: number; currency: Currency; duplicate_minutes: number; created_at: string;
};
export type ContactTotal = {
  provider_slug: string; channel: ContactChannel; currency: Currency | null; clicks: number; amount: number;
  outcome: 'billable' | 'duplicate' | 'unconfigured' | 'channel_excluded' | 'unlinked';
};
