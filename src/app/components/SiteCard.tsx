import type { Destination, DiveSite } from '@/lib/diving-catalog';
import { CatalogCard } from './CatalogCard';

export function SiteCard({ site, destination }: { site: DiveSite; destination: Destination }) {
  return <CatalogCard destination={destination} site={site} />;
}
