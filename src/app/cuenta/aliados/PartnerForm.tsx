import { organizationKinds } from '@/lib/business';
import type { Provider } from '@/lib/dive-directory';
import type { Destination } from '@/lib/diving-catalog';
import type { Revision } from '@/lib/partner';
import { Field, input, panel, primary } from '../../components/BusinessWorkspace';
import { submitPartner } from './actions';

export function PartnerForm({ organization, revision, destinations, directory }: {
  organization: string | null; revision?: Revision; destinations: Destination[]; directory?: Provider[];
}) {
  return <section className={panel}>
    <h2 className="text-xl font-bold">{organization ? 'Editar ficha' : 'Registrar una organización'}</h2>
    <p className="text-sm text-slate-600">Dive Vzla revisará los datos antes de publicarlos. Agrega al menos un canal de contacto.</p>
    <form action={submitPartner.bind(null, organization)} className="grid gap-4 sm:grid-cols-2">
      <Field label="Tipo de organización"><select name="kind" className={input} defaultValue={revision?.kind}>
        {Object.entries(organizationKinds).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select></Field>
      <Field label="Nombre comercial"><input name="name" className={input} minLength={2} maxLength={120} required defaultValue={revision?.name} /></Field>
      <Field label="Ciudad o región"><input name="location" className={input} maxLength={150} defaultValue={revision?.location} /></Field>
      <Field label="Destino de buceo"><select name="destination_slug" className={input} defaultValue={revision?.destination_slug ?? ''}>
        <option value="">Sin destino asociado</option>
        {destinations.map(destination => <option key={destination.slug} value={destination.slug}>{destination.name}</option>)}
      </select></Field>
      <div className="sm:col-span-2"><Field label="Descripción y servicios"><textarea name="specialty" className={input} minLength={2} maxLength={500} rows={3} required defaultValue={revision?.specialty} /></Field></div>
      <Field label="Instagram (URL del perfil)"><input name="instagram" type="url" className={input} maxLength={250} defaultValue={revision?.instagram ?? ''} /></Field>
      <Field label="Correo público"><input name="email" type="email" className={input} maxLength={254} defaultValue={revision?.email ?? ''} /></Field>
      <Field label="Teléfono (formato +58…)"><input name="phone" type="tel" className={input} pattern="[+][0-9]{8,16}" defaultValue={revision?.phone ?? ''} /></Field>
      <Field label="WhatsApp (formato +58…)"><input name="whatsapp" type="tel" className={input} pattern="[+][0-9]{8,16}" defaultValue={revision?.whatsapp ?? ''} /></Field>
      <Field label="Sitio web (HTTPS)"><input name="website" type="url" className={input} maxLength={500} defaultValue={revision?.website ?? ''} /></Field>
      <Field label="Logo (URL HTTPS)"><input name="logo_path" type="url" className={input} maxLength={500} defaultValue={revision?.logo_path ?? ''} /></Field>
      {!!directory?.length && <div className="sm:col-span-2"><Field label="¿Tu organización ya aparece en el directorio?">
        <select name="claim_slug" className={input} defaultValue={revision?.claim_slug ?? ''}>
          <option value="">Crear una ficha nueva</option>
          {directory.map(item => <option key={item.slug} value={item.slug}>{item.name}</option>)}
        </select>
      </Field></div>}
      <div className="sm:col-span-2"><button className={primary}>Enviar a revisión</button></div>
    </form>
  </section>;
}
