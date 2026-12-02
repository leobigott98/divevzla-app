import { TicketDetail } from '../../components/StoreCatalog';

export default async function TicketPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <TicketDetail slug={slug} />;
}
