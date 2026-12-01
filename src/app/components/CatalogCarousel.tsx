'use client';

import { useRef } from 'react';
import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function CatalogCarousel({ label, children, cards = false }: { label: string; children: ReactNode; cards?: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  function move(direction: number) {
    const el = track.current;
    const first = el?.firstElementChild;
    if (!el || !first) return;
    const gap = Number.parseFloat(getComputedStyle(el).columnGap) || 0;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: direction * (first.getBoundingClientRect().width + gap), behavior: reduced ? 'instant' : 'smooth' });
  }
  return (
    <div className="space-y-3">
      <div className="flex justify-end gap-2">
        <button type="button" className="rounded-full border bg-white p-2 text-blue-800" aria-label="Anterior" onClick={() => move(-1)}><ChevronLeft /></button>
        <button type="button" className="rounded-full border bg-white p-2 text-blue-800" aria-label="Siguiente" onClick={() => move(1)}><ChevronRight /></button>
      </div>
      <div ref={track} tabIndex={0} aria-label={label} className={`flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 focus-visible:outline-2 focus-visible:outline-blue-700 [&>*]:shrink-0 [&>*]:snap-start ${cards ? '[&>*]:w-[85%] sm:[&>*]:w-[calc((100%-1rem)/2)] lg:[&>*]:w-[calc((100%-2rem)/3)]' : '[&>*]:w-full'}`}>
        {children}
      </div>
    </div>
  );
}
