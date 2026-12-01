import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';

export function PageBanner({ title, subtitle, image, back, children }: {
  title: string; subtitle?: string; image?: string; back: { href: string; label: string }; children?: ReactNode;
}) {
  return (
    <header className="relative isolate overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-cyan-800 text-white">
      {image && <img src={image} alt="" className="absolute inset-0 -z-20 size-full object-cover" />}
      {image && <div className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950 via-slate-950/70 to-cyan-950/40" />}
      <div className="mx-auto max-w-7xl space-y-5 px-5 pb-16 pt-7 sm:px-9 sm:pb-20">
        <Link href={back.href} className="inline-flex items-center gap-2 text-sm font-medium text-cyan-100 hover:underline"><ArrowLeft size={16} />{back.label}</Link>
        <div className="max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">{title}</h1>
          {subtitle && <p className="mt-4 max-w-2xl text-base text-cyan-50 sm:text-lg">{subtitle}</p>}
        </div>
        {children}
      </div>
    </header>
  );
}
