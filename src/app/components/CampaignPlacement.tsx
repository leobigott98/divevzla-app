'use client';

import { useEffect, useRef, useState } from 'react';
import { httpsUrl, type Ad, type Placement } from '@/lib/business';
import { recordActivity } from '@/lib/browser-activity';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './ui/dialog';

function track(ad: Ad, placement: Placement, kind: 'impression' | 'click') {
  recordActivity({ type: 'ad', campaign: ad.id, placement, kind });
}

function CreativeLink({ ad, placement }: { ad: Ad; placement: Placement }) {
  const link = httpsUrl(ad.target_url);
  if (!link) return null;
  return <a href={link} className="inline-flex rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
    onClick={() => track(ad, placement, 'click')} onAuxClick={event => { if (event.button === 1) track(ad, placement, 'click'); }}>
    {ad.button_label}
  </a>;
}

function Banner({ ad, placement }: { ad: Ad; placement: Placement }) {
  const element = useRef<HTMLElement>(null);
  const image = httpsUrl(ad.image_url);
  useEffect(() => {
    if (!element.current || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.5)) return;
      track(ad, placement, 'impression');
      observer.disconnect();
    }, { threshold: 0.5 });
    observer.observe(element.current);
    return () => observer.disconnect();
  }, [ad, placement]);

  return <aside ref={element} aria-label="Publicidad" className="overflow-hidden rounded-2xl border border-blue-100 bg-blue-50">
    <div className={`grid items-center ${image ? 'sm:grid-cols-[1fr_2fr]' : ''}`}>
      {image && <img src={image} alt="" loading="lazy" className="h-44 w-full object-cover" />}
      <div className="space-y-2 p-5">
        <p className="text-xs font-semibold text-blue-800">Publicidad</p>
        <h2 className="text-xl font-bold">{ad.title}</h2>
        {ad.description && <p className="text-sm text-slate-700">{ad.description}</p>}
        <CreativeLink ad={ad} placement={placement} />
      </div>
    </div>
  </aside>;
}

function Popup({ ad, placement }: { ad: Ad; placement: Placement }) {
  const [open, setOpen] = useState(false);
  const image = httpsUrl(ad.image_url);
  useEffect(() => {
    const key = 'divevzla-popup-' + ad.id;
    try { if (window.sessionStorage.getItem(key)) return; } catch {}
    const timer = window.setTimeout(() => {
      try { window.sessionStorage.setItem(key, 'seen'); } catch {}
      setOpen(true);
    }, ad.popup_delay_seconds * 1000);
    return () => window.clearTimeout(timer);
  }, [ad.id, ad.popup_delay_seconds]);
  useEffect(() => { if (open) track(ad, placement, 'impression'); }, [open, ad, placement]);

  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogContent className="max-h-[90dvh] overflow-y-auto">
      <p className="text-xs font-semibold text-blue-800">Publicidad</p>
      <DialogTitle className="pr-6">{ad.title}</DialogTitle>
      <DialogDescription>{ad.description || 'Consulta los detalles de esta promoción.'}</DialogDescription>
      {image && <img src={image} alt="" className="max-h-52 w-full rounded-xl object-cover" />}
      <div><CreativeLink ad={ad} placement={placement} /></div>
    </DialogContent>
  </Dialog>;
}

export function CampaignPlacement({ ads, placement }: { ads: Ad[]; placement: Placement }) {
  const banner = ads.find(ad => ad.format === 'banner');
  const popup = ads.find(ad => ad.format === 'popup');
  return <>
    {banner && <Banner key={banner.id} ad={banner} placement={placement} />}
    {popup && <Popup key={popup.id} ad={popup} placement={placement} />}
  </>;
}
