import Link from 'next/link';
import { ArrowRight, Clock3 } from 'lucide-react';
import type { Course } from '@/data/dive-courses';
import { money } from '@/lib/business';

export function CourseCard({ course }: { course: Course }) {
  return <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
    <img src={course.image} alt="" width={640} height={360} loading="lazy" className="aspect-video w-full object-cover" />
    <div className="flex flex-1 flex-col items-start gap-3 p-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
        <span className="rounded-full bg-blue-50 px-2.5 py-1 font-medium text-blue-900">{course.level}</span>
        <span className="inline-flex items-center gap-1"><Clock3 size={15} />{course.duration}</span>
      </div>
      <h3 className="text-xl font-bold">{course.title}</h3>
      <p className="text-sm text-slate-700">{course.description}</p>
      <div className="mt-auto flex w-full flex-wrap items-center justify-between gap-3 pt-2">
        <p className="text-sm font-semibold text-blue-900">{money(course.price, 'USD')} <span className="font-normal text-slate-600">referencial</span></p>
        <Link href={`/cursos/${course.slug}`} aria-label={`Ver curso ${course.title}`} className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline">
          Ver curso <ArrowRight size={16} aria-hidden />
        </Link>
      </div>
    </div>
  </article>;
}
