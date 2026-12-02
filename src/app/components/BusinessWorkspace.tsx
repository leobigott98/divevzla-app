import Link from 'next/link';
import type { ReactNode } from 'react';
import { PageBanner } from './PageBanner';

export const panel = 'space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6';
export const primary = 'inline-flex items-center justify-center rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-800 disabled:opacity-50';
export const secondary = 'inline-flex items-center justify-center rounded-lg border border-blue-200 bg-white px-4 py-2 font-semibold text-blue-800 hover:bg-blue-50 disabled:opacity-50';
export const input = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900';

export function Workspace({ title, back, children }: {
  title: string; back: { label: string; href: string }; children: ReactNode;
}) {
  return <main className="min-h-screen bg-slate-50">
    <PageBanner title={title} back={back} />
    <div className="relative mx-auto -mt-7 max-w-6xl space-y-5 px-4 pb-12 sm:px-8">{children}</div>
  </main>;
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="flex min-w-0 flex-col gap-1 text-sm font-medium text-slate-800">{label}{children}</label>;
}

export function Status({ code, messages }: { code?: string; messages: Record<string, string> }) {
  if (!code || !Object.hasOwn(messages, code)) return null;
  return <p role="status" className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-blue-950">{messages[code]}</p>;
}

export function DataUnavailable() {
  return <p role="alert" className={panel}>No pudimos cargar los datos. <Link className="text-blue-700 underline" href="/cuenta">Volver a mi cuenta</Link></p>;
}
