'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { getAccount } from '@/lib/account';
import { httpsUrl, organizationKinds, slugPattern, uuidPattern } from '@/lib/business';
import { field, requireDiveAdmin } from '@/lib/business-server';
import { getBaseDirectory, providerContacts } from '@/lib/dive-directory';
import { getSupabase } from '@/lib/supabase/server';

const partnerPath = '/cuenta/aliados';
const adminPath = '/cuenta/administracion/aliados';

export async function submitPartner(organization: string | null, form: FormData) {
  await getAccount();
  const kind = field(form, 'kind');
  const name = field(form, 'name');
  const specialty = field(form, 'specialty');
  const location = field(form, 'location');
  const instagram = field(form, 'instagram');
  const phone = field(form, 'phone');
  const email = field(form, 'email');
  const whatsapp = field(form, 'whatsapp');
  const website = field(form, 'website');
  const logo = field(form, 'logo_path');
  const destination = field(form, 'destination_slug');
  const claim = field(form, 'claim_slug');
  const contacts = providerContacts({ slug: '', name, specialty, instagram, phone, email, whatsapp, website });
  if ((organization && !uuidPattern.test(organization)) || !Object.hasOwn(organizationKinds, kind) ||
    name.length < 2 || name.length > 120 || specialty.length < 2 || specialty.length > 500 || location.length > 150 ||
    (instagram && !contacts.instagram) || (phone && !contacts.phone) || (whatsapp && !contacts.whatsapp) ||
    (email && !contacts.email) || (website && !contacts.website) || (logo && !httpsUrl(logo)) ||
    !Object.values(contacts).some(Boolean) || (destination && !slugPattern.test(destination)) ||
    (claim && !(await getBaseDirectory()).some(entry => entry.slug === claim))) {
    redirect(partnerPath + '?estado=datos');
  }
  const database = await getSupabase();
  const { error } = await database.rpc('submit_partner_revision', {
    target: organization,
    details: { kind, name, specialty, location, ...contacts, logo_path: httpsUrl(logo), destination_slug: destination, claim_slug: claim },
  });
  const status = error?.code === '23505' ? 'pendiente' : error?.code === 'PGRST202' || error?.code === '42883' ?
    'configuracion' : error ? 'error' : 'enviada';
  redirect(partnerPath + '?estado=' + status);
}

export async function reviewPartner(id: string, form: FormData) {
  await requireDiveAdmin();
  const decision = field(form, 'decision');
  const note = field(form, 'note');
  if (!uuidPattern.test(id) || !['approved', 'rejected'].includes(decision) || note.length > 500 ||
    (decision === 'rejected' && !note)) redirect(adminPath + '?estado=datos');
  const database = await getSupabase();
  const { data: revision } = await database.from('partner_revisions')
    .select('organization_id,name,claim_slug,status').eq('id', id).maybeSingle();
  if (!revision || revision.status !== 'pending') redirect(adminPath + '?estado=revisada');
  let slug: string | null = null;
  if (decision === 'approved') {
    const { data: approved, error } = await database.from('partner_revisions')
      .select('id').eq('organization_id', revision.organization_id).eq('status', 'approved').limit(1);
    if (error) redirect(adminPath + '?estado=error');
    if (!approved.length) {
      const existing = await getBaseDirectory();
      if (revision.claim_slug) {
        if (form.get('verified') !== 'on' || !existing.some(entry => entry.slug === revision.claim_slug)) {
          redirect(adminPath + '?estado=verificar');
        }
        slug = revision.claim_slug;
      } else {
        const base = revision.name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
          .replace(/[^a-z0-9]+/g, '-').slice(0, 70).replace(/^-|-$/g, '') || 'aliado';
        const { data: reserved } = await database.from('partner_organizations').select('id').eq('slug', base).maybeSingle();
        slug = reserved || existing.some(entry => entry.slug === base) ? base + '-' + revision.organization_id : base;
      }
    }
  }
  const { error } = await database.rpc('review_partner_revision', {
    request_id: id, decision, note, published_slug: slug,
  });
  if (!error) {
    revalidatePath('/');
    revalidatePath('/directorio');
    revalidatePath('/directorio/[slug]', 'page');
    revalidatePath(partnerPath);
  }
  redirect(adminPath + '?estado=' + (error?.code === '23505' ? 'ocupada' : error?.code === 'P0002' ? 'revisada' :
    error ? 'error' : decision === 'approved' ? 'aprobada' : 'devuelta'));
}
