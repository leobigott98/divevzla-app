import Link from 'next/link';
import { notFound } from 'next/navigation';
import { courses } from '@/data/dive-courses';
import { money } from '@/lib/business';
import { panel, primary, Workspace } from '../../components/BusinessWorkspace';

export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = courses.find(item => item.slug === slug);
  if (!course) notFound();
  return <Workspace title={course.title} back={{ label: 'Cursos de buceo', href: '/cursos' }}>
    <div className="grid items-start gap-5 md:grid-cols-[1.15fr_1fr]">
      <img src={course.image} alt="" width={640} height={400} className="aspect-[8/5] w-full rounded-2xl object-cover" />
      <section className={panel} aria-labelledby="course-content">
        <p className="font-semibold text-blue-800">{course.level} · {course.duration} de referencia</p>
        <p className="text-slate-700">{course.description}</p>
        <h2 id="course-content" className="text-lg font-bold">Contenido orientativo</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">{course.topics.map(topic => <li key={topic}>{topic}</li>)}</ul>
        <p className="font-semibold text-blue-900">Precio referencial {money(course.price, 'USD')}</p>
        <p className="text-sm text-slate-700">Confirma fechas, requisitos y precio con el centro donde quieras cursarlo.</p>
        <Link href="/directorio" className={primary}>Consultar centros de buceo</Link>
      </section>
    </div>
  </Workspace>;
}
