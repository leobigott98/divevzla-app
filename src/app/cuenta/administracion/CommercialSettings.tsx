import { adFormats, adModels, caracasDate, contactChannels, currencies, placements, type ContactChannel } from '@/lib/business';
import { caracasInput } from '@/lib/business-server';
import { getDirectory } from '@/lib/dive-directory';
import type { ContactRule } from '@/lib/partner';
import { getPublicDatabase } from '@/lib/supabase/business';
import { getSupabase } from '@/lib/supabase/server';
import { DataUnavailable, Field, input, panel, primary } from '../../components/BusinessWorkspace';
import { CampaignReport, ContactReport, type Campaign, type PublishedOrganization } from '../BusinessReports';
import { saveCampaign, saveContactRule } from './actions';

async function publishedOrganizations() {
  const database = getPublicDatabase();
  const result = await database?.rpc('published_partner_directory');
  return !result || result.error ? null : (result.data as PublishedOrganization[]).sort((a, b) => a.name.localeCompare(b.name, 'es'));
}

function CurrencyOptions() {
  return Object.keys(currencies).map(currency => <option key={currency}>{currency}</option>);
}

export async function ContactSettings({ month }: { month?: string }) {
  const database = await getSupabase();
  const [directory, organizations, rules] = await Promise.all([
    getDirectory().catch(() => []), publishedOrganizations(),
    database.from('contact_billing_rules').select('*').order('created_at', { ascending: false }),
  ]);
  const names = new Map(directory.map(item => [item.slug, item.name]));
  const current = new Map<string, ContactRule>();
  for (const rule of (rules.data ?? []) as ContactRule[]) {
    if (!current.has(rule.organization_id)) current.set(rule.organization_id, rule);
  }
  return <>
    <ContactReport month={month} names={names} />
    <section className={panel}>
      <h2 className="text-xl font-bold">Reglas por organización</h2>
      <p className="text-sm text-slate-700">Cada cambio rige desde que se guarda. El importe de los clics anteriores se conserva.</p>
      {!organizations || rules.error ? <DataUnavailable /> : !organizations.length ? <p>Las organizaciones aprobadas aparecerán aquí.</p> :
        organizations.map(org => {
          const rule = current.get(org.organization_id);
          return <details key={org.organization_id} className="rounded-lg border p-3">
            <summary className="cursor-pointer font-semibold">{org.name} · {rule?.enabled ? 'Cobro activo' : 'Cobro desactivado'}</summary>
            <form action={saveContactRule.bind(null, org.organization_id)} className="mt-4 grid gap-4 sm:grid-cols-3">
              <Field label="Tarifa por clic"><input name="rate" className={input} inputMode="decimal" required defaultValue={rule?.rate ?? 0} /></Field>
              <Field label="Moneda"><select name="currency" className={input} defaultValue={rule?.currency ?? 'USD'}><CurrencyOptions /></select></Field>
              <Field label="Ventana de duplicados (minutos)"><input name="duplicate_minutes" type="number" min={1} max={10080} required className={input} defaultValue={rule?.duplicate_minutes ?? 30} /></Field>
              <fieldset className="flex flex-wrap gap-x-4 gap-y-2 sm:col-span-3">
                <legend className="mb-2 font-semibold">Canales facturables</legend>
                {Object.entries(contactChannels).map(([key, label]) => <label key={key} className="flex gap-2">
                  <input type="checkbox" name="channels" value={key} defaultChecked={rule?.channels.includes(key as ContactChannel)} />{label}
                </label>)}
              </fieldset>
              <div className="flex flex-wrap items-center gap-3 sm:col-span-3">
                <label className="flex gap-2"><input type="checkbox" name="enabled" defaultChecked={rule?.enabled} />Activar cobro</label>
                <button className={primary}>Guardar regla</button>
                {rule && <p className="text-sm text-slate-600">Último cambio {caracasDate(rule.created_at)}</p>}
              </div>
            </form>
          </details>;
        })}
    </section>
  </>;
}

function CampaignForm({ item, organizations, delivered }: { item?: Campaign; organizations: PublishedOrganization[]; delivered?: boolean }) {
  return <form action={saveCampaign.bind(null, item?.id ?? null)} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    <Field label="Título"><input name="title" className={input} required minLength={2} maxLength={120} defaultValue={item?.title} /></Field>
    <Field label="Texto del botón"><input name="button_label" className={input} required minLength={2} maxLength={40} defaultValue={item?.button_label ?? 'Ver promoción'} /></Field>
    <Field label="Enlace del botón (HTTPS)"><input name="target_url" type="url" className={input} required maxLength={500} defaultValue={item?.target_url} /></Field>
    <div className="sm:col-span-2"><Field label="Descripción"><textarea name="description" className={input} rows={2} maxLength={400} defaultValue={item?.description} /></Field></div>
    <Field label="Imagen (URL HTTPS)"><input name="image_url" type="url" className={input} maxLength={500} defaultValue={item?.image_url ?? ''} /></Field>
    <Field label="Ubicación"><select name="placement" className={input} defaultValue={item?.placement}>
      {Object.entries(placements).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
    </select></Field>
    <Field label="Formato"><select name="format" className={input} defaultValue={item?.format}>
      {Object.entries(adFormats).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
    </select></Field>
    <Field label="Demora del pop-up (segundos)"><input name="popup_delay_seconds" type="number" min={0} max={60} className={input} required defaultValue={item?.popup_delay_seconds ?? 3} /></Field>
    <Field label="Inicio (hora de Caracas)"><input name="starts_at" type="datetime-local" className={input} required defaultValue={caracasInput(item?.starts_at)} /></Field>
    <Field label="Fin (hora de Caracas)"><input name="ends_at" type="datetime-local" className={input} required defaultValue={caracasInput(item?.ends_at)} /></Field>
    <Field label="Prioridad de publicación"><input name="priority" type="number" min={0} max={1000} className={input} required defaultValue={item?.priority ?? 0} /></Field>
    {delivered ? <p className="text-sm text-slate-700 sm:col-span-2 lg:col-span-3">Esta campaña ya tuvo actividad. Para cambiar el aliado, el modelo o la tarifa, crea otra campaña.</p> : <>
      <Field label="Aliado"><select name="organization_id" className={input} defaultValue={item?.organization_id ?? ''}>
        <option value="">Promoción de Dive Vzla</option>
        {organizations.map(org => <option key={org.organization_id} value={org.organization_id}>{org.name}</option>)}
      </select></Field>
      <Field label="Modelo contratado"><select name="model" className={input} defaultValue={item?.model ?? 'fixed'}>
        {Object.entries(adModels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select></Field>
      <div className="grid grid-cols-[1fr_6rem] gap-2">
        <Field label="Tarifa"><input name="rate" inputMode="decimal" className={input} required defaultValue={item?.rate ?? 0} /></Field>
        <Field label="Moneda"><select name="currency" className={input} defaultValue={item?.currency ?? 'USD'}><CurrencyOptions /></select></Field>
      </div>
    </>}
    <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-3">
      <label className="flex gap-2"><input type="checkbox" name="enabled" defaultChecked={item?.enabled} />Publicar según las fechas</label>
      <button className={primary}>{item ? 'Guardar campaña' : 'Crear campaña'}</button>
    </div>
  </form>;
}

export async function CampaignSettings({ month }: { month?: string }) {
  const database = await getSupabase();
  const [organizations, result, activity] = await Promise.all([
    publishedOrganizations(), database.from('ad_campaigns').select('*').order('starts_at', { ascending: false }),
    database.rpc('ad_delivered_campaigns'),
  ]);
  if (!organizations || result.error || activity.error) return <DataUnavailable />;
  const campaigns = result.data as Campaign[];
  const delivered = new Set<string>((activity.data ?? []).map((row: { campaign_id: string }) => row.campaign_id));
  return <>
    <CampaignReport month={month} campaigns={campaigns} />
    <section className={panel}>
      <h2 className="text-xl font-bold">Configurar campañas</h2>
      <p className="text-sm text-slate-700">Por ubicación se muestra un banner y un pop-up según la prioridad. El pop-up aparece una vez por pestaña. Las tarifas fijas se registran con la primera impresión.</p>
      <details className="rounded-lg border p-3">
        <summary className="cursor-pointer font-semibold">Nueva campaña</summary>
        <div className="mt-4"><CampaignForm organizations={organizations} /></div>
      </details>
      {campaigns.map(item => <details key={item.id} className="rounded-lg border p-3">
        <summary className="cursor-pointer font-semibold">{item.title} · {placements[item.placement]} · {adFormats[item.format]} · {item.enabled ? 'Habilitada' : 'Pausada'}</summary>
        <div className="mt-4"><CampaignForm item={item} organizations={organizations} delivered={delivered.has(item.id)} /></div>
      </details>)}
    </section>
  </>;
}
