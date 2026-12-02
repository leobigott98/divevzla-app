import App from './App';
import Link from 'next/link';
import { courses } from '@/data/dive-courses';
import { getAds, getStoreCatalog } from '@/lib/business-server';
import { getDivingCatalog } from '@/lib/diving-catalog';
import { getDirectory } from '@/lib/dive-directory';
import { getProducts } from '@/lib/merchandise';
import { getSupabase } from '@/lib/supabase/server';
import { primary } from './components/BusinessWorkspace';
import { CatalogCarousel } from './components/CatalogCarousel';
import { CourseCard } from './components/CourseCard';
import { ExpoFeature } from './components/ExpoDiveSection';
import { ProductCard } from './components/Merchandise';

export default async function Home({ searchParams }: { searchParams: Promise<{ auth?: string; para?: string }> }) {
  const params = await searchParams;
  const supabase = await getSupabase();
  const [{ data: { user } }, catalog, providers, ads, store] = await Promise.all([
    supabase.auth.getUser(), getDivingCatalog(), getDirectory(), getAds('home'), getStoreCatalog(),
  ]);
  const products = getProducts(store.items);
  const commerce = <>
    <div className="mx-auto max-w-7xl px-5 pb-12 sm:px-9"><ExpoFeature /></div>
    <section id="store" aria-labelledby="home-products" className="scroll-mt-20 border-y border-slate-100 bg-slate-50 py-12">
      <div className="mx-auto max-w-7xl space-y-5 px-5 sm:px-9">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="home-products" className="text-3xl font-bold">Productos Dive Vzla</h2>
          <Link href="/tienda" className={primary}>Ver todos los productos</Link>
        </div>
        <CatalogCarousel label="Carrusel de productos" cards>
          {products.map(product => <ProductCard key={product.slug} product={product} />)}
        </CatalogCarousel>
      </div>
    </section>
    <section id="cursos" aria-labelledby="home-courses" className="scroll-mt-20 bg-white py-12">
      <div className="mx-auto max-w-7xl space-y-5 px-5 sm:px-9">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-2">
            <h2 id="home-courses" className="text-3xl font-bold">Cursos de buceo</h2>
            <p className="text-slate-700">Desde tu primera certificación hasta las especialidades.</p>
          </div>
          <Link href="/cursos" className={primary}>Ver todos los cursos</Link>
        </div>
        <CatalogCarousel label="Carrusel de cursos" cards>
          {courses.map(course => <CourseCard key={course.slug} course={course} />)}
        </CatalogCarousel>
      </div>
    </section>
  </>;

  return <App signedIn={Boolean(user)} authStatus={params.auth} authPurpose={params.para} {...catalog} providers={providers} ads={ads} commerce={commerce} />;
}

