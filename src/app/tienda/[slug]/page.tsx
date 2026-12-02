import { MerchandiseDetail } from '../../components/Merchandise';

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <MerchandiseDetail slug={slug} />;
}
