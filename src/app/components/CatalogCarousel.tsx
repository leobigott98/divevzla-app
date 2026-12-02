'use client';

import { Children, type ReactNode } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function CatalogCarousel({ label, children, cards = false }: { label: string; children: ReactNode; cards?: boolean }) {
  const slides = Children.toArray(children);
  const [viewport, embla] = useEmblaCarousel({ loop: true, align: 'start', watchDrag: slides.length > 1 });

  function move(direction: number) {
    if (!embla) return;
    const instant = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (direction < 0) {
      if (embla.canScrollPrev()) embla.scrollPrev(instant);
      else embla.scrollTo(embla.scrollSnapList().length - 1, instant);
    } else if (embla.canScrollNext()) embla.scrollNext(instant);
    else embla.scrollTo(0, instant);
  }

  return (
    <section aria-label={label} className="group/carousel relative">
      <div ref={viewport} className="overflow-hidden">
        <div className={`flex touch-pan-y ${cards ? '-ml-5 items-stretch' : ''}`}>
          {slides.map((slide, index) => (
            <div key={index} className={`min-w-0 shrink-0 grow-0 ${cards ? 'basis-full pl-5 sm:basis-1/2 lg:basis-1/3 [&>*]:h-full' : 'basis-full'}`}>{slide}</div>
          ))}
        </div>
      </div>
      {slides.length > 1 && [-1, 1].map(direction => (
        <button type="button" key={direction} onClick={() => move(direction)} disabled={!embla}
          aria-label={direction < 0 ? 'Anterior' : 'Siguiente'}
          className={`absolute top-1/2 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-slate-200 bg-white/95 text-slate-900 shadow-lg transition enabled:hover:bg-yellow-300 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-blue-700 sm:size-12 ${direction < 0 ? 'left-1 sm:-left-5' : 'right-1 sm:-right-5'}`}>
          {direction < 0 ? <ChevronLeft size={20} aria-hidden /> : <ChevronRight size={20} aria-hidden />}
        </button>
      ))}
    </section>
  );
}
