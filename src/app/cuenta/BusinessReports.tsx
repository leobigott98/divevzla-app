import { adFormats, adModels, caracasDate, contactChannels, money, placements, type Ad, type Currency, type Placement } from '@/lib/business';
import { monthRange } from '@/lib/business-server';
import type { ContactTotal } from '@/lib/partner';
import { getSupabase } from '@/lib/supabase/server';
import { DataUnavailable, Field, input, panel, secondary } from '../components/BusinessWorkspace';

export type Campaign = Ad & {
  organization_id: string | null; placement: Placement; model: keyof typeof adModels; rate: number; currency: Currency;
  starts_at: string; ends_at: string; enabled: boolean; priority: number;
};
export type PublishedOrganization = { organization_id: string; name: string; slug: string };
type AdTotals = { campaign_id: string; placement: Placement; format: Ad['format']; impressions: number; clicks: number; amount: number };

const clickReasons = {
  billable: 'Facturable', duplicate: 'Duplicado', unconfigured: 'Cobro desactivado',
  channel_excluded: 'Canal excluido', unlinked: 'Ficha sin organización',
};

export function MonthFilter({ month }: { month: string }) {
  return <form className="flex flex-wrap items-end gap-3">
    <Field label="Mes (hora de Caracas)"><input name="mes" type="month" className={input} defaultValue={month} required /></Field>
    <button className={secondary}>Ver mes</button>
  </form>;
}

export async function ContactReport({ month, names, own = false }: { month?: string; names?: Map<string, string>; own?: boolean }) {
  const database = await getSupabase();
  const { month: selected, ...range } = monthRange(month);
  const { data, error } = await database.rpc('contact_click_totals', { ...range, own_only: own });
  const rows = (data ?? []) as ContactTotal[];
  const totals = new Map<Currency, number>();
  for (const row of rows) if (row.currency && row.outcome === 'billable') {
    totals.set(row.currency, (totals.get(row.currency) ?? 0) + Number(row.amount));
  }
  return <section className={panel}>
    <div className="flex flex-wrap items-end justify-between gap-4">
      <h2 className="text-xl font-bold">Desglose de clics</h2>
      <MonthFilter month={selected} />
    </div>
    {!!totals.size && <p className="font-semibold">Total del período {[...totals].map(([currency, total]) => money(total, currency, 4)).join(' · ')}</p>}
    {error ? <DataUnavailable /> : !rows.length ? <p className="text-slate-600">Todavía no hay clics en este período.</p> :
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b text-slate-600">
            {['Ficha', 'Canal', 'Motivo', 'Clics', 'Cargo'].map(label => <th key={label} scope="col" className="p-2">{label}</th>)}
          </tr></thead>
          <tbody>{rows.map(row => <tr key={[row.provider_slug, row.channel, row.outcome, row.currency].join(':')} className="border-b last:border-0">
            <td className="p-2">{names?.get(row.provider_slug) ?? row.provider_slug}</td>
            <td className="p-2">{contactChannels[row.channel]}</td><td className="p-2">{clickReasons[row.outcome]}</td>
            <td className="p-2 tabular-nums">{row.clicks}</td>
            <td className="whitespace-nowrap p-2 tabular-nums">{row.currency && row.outcome === 'billable' ? money(Number(row.amount), row.currency, 4) : '—'}</td>
          </tr>)}</tbody>
        </table>
      </div>}
  </section>;
}

export async function CampaignReport({ month, campaigns }: { month?: string; campaigns: Campaign[] }) {
  const database = await getSupabase();
  const { month: selected, ...range } = monthRange(month);
  const { data, error } = await database.rpc('ad_totals', range);
  const rows = (data ?? []) as AdTotals[];
  return <section className={panel}>
    <div className="flex flex-wrap items-end justify-between gap-4">
      <h2 className="text-xl font-bold">Impresiones, clics y gasto</h2>
      <MonthFilter month={selected} />
    </div>
    {error ? <DataUnavailable /> : !campaigns.length ? <p className="text-slate-600">Todavía no hay campañas asignadas.</p> :
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b text-slate-600">
            {['Campaña', 'Ubicación y formato', 'Impresiones', 'Clics', 'Gasto'].map(label => <th key={label} scope="col" className="p-2">{label}</th>)}
          </tr></thead>
          <tbody>{campaigns.flatMap(campaign => {
            const totals = rows.filter(row => row.campaign_id === campaign.id);
            const lines = totals.length ? totals : [{ placement: campaign.placement, format: campaign.format, impressions: 0, clicks: 0, amount: 0 }];
            return lines.map(row => <tr key={[campaign.id, row.placement, row.format].join(':')} className="border-b last:border-0">
              <td className="p-2">
                <strong className="block">{campaign.title}</strong>
                <span className="text-xs text-slate-600">{adModels[campaign.model]} · {money(Number(campaign.rate), campaign.currency, 4)}</span>
                <span className="block text-xs text-slate-600">{caracasDate(campaign.starts_at)} – {caracasDate(campaign.ends_at)}</span>
              </td>
              <td className="p-2">{placements[row.placement]} · {adFormats[row.format]}</td>
              <td className="p-2 tabular-nums">{row.impressions}</td><td className="p-2 tabular-nums">{row.clicks}</td>
              <td className="whitespace-nowrap p-2 tabular-nums">{money(Number(row.amount), campaign.currency, 7)}</td>
            </tr>);
          })}</tbody>
        </table>
      </div>}
  </section>;
}
