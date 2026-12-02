import 'server-only';
import { money, type Currency } from './business';
import { getBusinessService } from './supabase/business';

type EmailJob = {
  order_id: string; recipient: 'buyer' | 'team'; attempts: number; buyer_name: string; buyer_email: string;
  buyer_phone: string; notes: string; currency: Currency; total_minor: number;
  items: { name: string; quantity: number; price_minor: number }[];
};

export async function deliverOrderEmails(order?: string): Promise<'done' | 'nothing' | 'failed' | 'unconfigured'> {
  const database = getBusinessService();
  const apiKey = process.env.RESEND_API_KEY;
  const sender = process.env.DIVE_ORDER_EMAIL_FROM;
  const team = process.env.DIVE_ORDER_EMAIL_TO;
  if (!database || !apiKey || !sender || !team) return 'unconfigured';

  const { data, error } = await database.rpc('claim_store_emails', { target: order ?? null });
  if (error) return 'failed';
  let failed = false;
  const jobs = (data ?? []) as EmailJob[];
  for (const job of jobs) {
    const isBuyer = job.recipient === 'buyer';
    const total = money(Number(job.total_minor) / 100, job.currency);
    const lines = job.items.map(item => `${item.quantity} × ${item.name} · ${money(item.price_minor * item.quantity / 100, job.currency)}`);
    const text = [
      isBuyer ? `Hola, ${job.buyer_name}. Recibimos tu solicitud. El equipo de Dive Vzla se pondrá en contacto para confirmar disponibilidad, pago y entrega o acceso.`
        : `Nueva solicitud de ${job.buyer_name}.`,
      `Referencia: ${job.order_id}`, ...lines, `Total solicitado: ${total}`,
      ...(!isBuyer ? [`Correo: ${job.buyer_email}`, `Teléfono: ${job.buyer_phone}`, job.notes && `Notas: ${job.notes}`] : []),
    ].filter(Boolean).join('\n\n');

    let failure: string | null = null;
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        signal: AbortSignal.timeout(5000),
        headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json',
          'Idempotency-Key': `dive-order/${job.order_id}/${job.recipient}` },
        body: JSON.stringify({
          from: sender, to: [isBuyer ? job.buyer_email : team],
          reply_to: isBuyer ? team : job.buyer_email,
          subject: (isBuyer ? 'Recibimos tu solicitud | Dive Vzla' : 'Nueva solicitud | Dive Vzla'),
          text,
        }),
      });
      if (!response.ok) failure = 'Resend HTTP ' + response.status;
    } catch {
      failure = 'Error de conexión con Resend';
    }
    const result = await database.rpc('finish_store_email', {
      target: job.order_id, recipient_kind: job.recipient, attempt: job.attempts, delivery_error: failure,
    });
    failed ||= Boolean(failure || result.error);
  }
  return failed ? 'failed' : jobs.length ? 'done' : 'nothing';
}
