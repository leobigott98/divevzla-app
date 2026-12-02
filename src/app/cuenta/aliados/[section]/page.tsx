import { notFound } from 'next/navigation';
import { getAccount } from '@/lib/account';
import { contactChannels, money } from '@/lib/business';
import type { ContactRule, Organization } from '@/lib/partner';
import { getSupabase } from '@/lib/supabase/server';
import { DataUnavailable, panel, Workspace } from '../../../components/BusinessWorkspace';
import { CampaignReport, ContactReport, type Campaign } from '../../BusinessReports';

export default async function PartnerReport({ params, searchParams }: {
  params: Promise<{ section: string }>; searchParams: Promise<{ mes?: string }>;
}) {
  await getAccount();
  const [{ section }, { mes }, database] = await Promise.all([params, searchParams, getSupabase()]);
  if (section !== 'contactos' && section !== 'publicidad') notFound();
  const { data, error } = await database.rpc('my_partner_organizations');
  const organizations = (data ?? []) as Organization[];
  const ids = organizations.map(org => org.id);
  const back = { label: 'Portal de aliados', href: '/cuenta/aliados' };
  const title = section === 'contactos' ? 'Clics de contacto' : 'Campañas y gasto';
  if (error || !ids.length) return <Workspace title={title} back={back}>
    {error ? <DataUnavailable /> : <p className={panel}>Registra tu organización desde el portal para consultar su actividad.</p>}
  </Workspace>;

  if (section === 'publicidad') {
    const { data: campaigns, error: campaignError } = await database.from('ad_campaigns')
      .select('*').in('organization_id', ids).order('starts_at', { ascending: false });
    return <Workspace title={title} back={back}>
      {campaignError ? <DataUnavailable /> : <CampaignReport month={mes} campaigns={campaigns as Campaign[]} />}
    </Workspace>;
  }

  const { data: rules, error: ruleError } = await database.from('contact_billing_rules')
    .select('*').in('organization_id', ids).order('created_at', { ascending: false });
  return <Workspace title={title} back={back}>
    {ruleError ? <DataUnavailable /> : organizations.map(organization => {
      const rule = (rules as ContactRule[]).find(item => item.organization_id === organization.id);
      return <section key={organization.id} className={panel}>
        <h2 className="text-lg font-bold">Regla vigente</h2>
        {rule?.enabled ? <p>{money(Number(rule.rate), rule.currency, 4)} por clic en {rule.channels.map(channel => contactChannels[channel]).join(', ')}.
          Los clics del mismo visitante hacia esta ficha se deduplican durante {rule.duplicate_minutes} min.</p> :
          <p>El cobro por clic está desactivado para esta organización.</p>}
      </section>;
    })}
    <ContactReport month={mes} own />
  </Workspace>;
}
