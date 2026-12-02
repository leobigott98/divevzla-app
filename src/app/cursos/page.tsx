import { courses } from '@/data/dive-courses';
import { CourseCard } from '../components/CourseCard';
import { panel, Workspace } from '../components/BusinessWorkspace';

export const metadata = { title: 'Cursos de buceo | Dive Vzla' };

export default function CoursesPage() {
  return <Workspace title="Cursos de buceo" back={{ label: 'Portada', href: '/' }}>
    <section className={panel}>
      <h2 className="text-2xl font-bold">Programas de formación</h2>
      <p className="text-sm text-slate-700">Explora cursos de referencia y consulta fechas, requisitos y precios con un centro de buceo.</p>
    </section>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map(course => <CourseCard key={course.slug} course={course} />)}
    </div>
  </Workspace>;
}
