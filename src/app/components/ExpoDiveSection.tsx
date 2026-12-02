import Link from 'next/link';
import { ArrowRight, Award, CalendarDays, Camera, Clock3, Compass, MapPin, MessageSquare, Ship, Ticket, Users, Waves } from 'lucide-react';
import { primary, secondary } from './BusinessWorkspace';

const expoImage = 'https://images.unsplash.com/photo-1564542747866-0132721bca30?auto=format&fit=crop&w=1440&q=85';

const categories = [
  {
    title: 'Equipamiento y Tecnología', icon: Compass, color: 'bg-blue-800/75', exhibitors: 25,
    description: 'Las últimas innovaciones en equipos de buceo, computadoras de inmersión y tecnología submarina.',
    image: 'https://images.unsplash.com/photo-1647222887233-f933843cf5af?auto=format&fit=crop&w=600&q=80',
  },
  {
    title: 'Destinos y Viajes', icon: Ship, color: 'bg-sky-900/75', exhibitors: 18,
    description: 'Explora los mejores destinos de buceo en Venezuela y el mundo con operadores certificados.',
    image: expoImage,
  },
  {
    title: 'Fotografía Submarina', icon: Camera, color: 'bg-indigo-900/75', exhibitors: 12,
    description: 'Cámaras, iluminación y accesorios para capturar la belleza del mundo submarino.',
    image: 'https://images.unsplash.com/photo-1485198849277-5e83d0736e85?auto=format&fit=crop&w=600&q=80',
  },
  {
    title: 'Conservación Marina', icon: Waves, color: 'bg-teal-900/75', exhibitors: 15,
    description: 'Proyectos de conservación, buceo científico y sostenibilidad de los ecosistemas marinos.',
    image: 'https://images.unsplash.com/photo-1758654859927-74a68e4e0bdb?auto=format&fit=crop&w=600&q=80',
  },
];

const schedule = [
  {
    time: '09:00 – 10:30', title: 'Inauguración: El Futuro del Buceo en Venezuela',
    speaker: 'Dr. Carlos Mendoza · PADI Regional Manager', type: 'Conferencia', location: 'Sala Principal',
  },
  {
    time: '11:00 – 12:30', title: 'Workshop: Fotografía Submarina para Principiantes',
    speaker: 'Ana Marino · Fotógrafa Profesional', type: 'Taller', location: 'Sala B',
  },
  {
    time: '13:00 – 14:00', title: 'Demo: Nuevas Tecnologías en Computadoras de Buceo',
    speaker: 'TechDive Venezuela', type: 'Demostración', location: 'Stand 12',
  },
  {
    time: '14:30 – 16:00', title: 'Panel: Conservación de Arrecifes Coralinos',
    speaker: 'Fundación Ambiente Marino', type: 'Conferencia', location: 'Sala Principal',
  },
  {
    time: '16:30 – 18:00', title: 'Networking: Conecta con Profesionales del Buceo',
    speaker: 'Comunidad Dive Venezuela', type: 'Conferencia', location: 'Área Social',
  },
];

const highlights = [
  { value: '70+', label: 'Marcas internacionales', icon: Award },
  { value: '5.000+', label: 'Visitantes esperados', icon: Users },
  { value: '30+', label: 'Conferencias y talleres', icon: MessageSquare },
];

const passes = [
  { name: 'Entrada General', price: '25', description: 'Acceso a todas las áreas.' },
  { name: 'Pase VIP', price: '75', description: 'Incluía talleres exclusivos.' },
  { name: 'Pase 3 Días', price: '60', description: 'Acceso durante los tres días, con un ahorro del 20% en el programa original.' },
];

const yellowLink = 'inline-flex items-center justify-center gap-2 rounded-lg bg-yellow-400 px-4 py-2.5 font-semibold text-slate-950 hover:bg-yellow-300';
const lightLink = 'inline-flex items-center justify-center rounded-lg border border-white/60 px-4 py-2.5 font-semibold text-white hover:bg-white/15';

function ExpoArtwork() {
  return <>
    <div className="absolute inset-0 -z-20 bg-[url('/images/catalog/buceo.jpg')] bg-cover bg-center" />
    <img src={expoImage} alt="" className="absolute inset-0 -z-20 size-full object-cover opacity-80" />
    <div className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950 via-blue-950/85 to-blue-950/55" />
  </>;
}

export function ExpoFeature({ onEventsPage = false }: { onEventsPage?: boolean }) {
  return <section id="expo-dive" className="relative isolate scroll-mt-20 overflow-hidden rounded-3xl bg-slate-950 px-6 py-12 text-white shadow-sm sm:px-10 sm:py-14"
    aria-labelledby="expo-feature-title">
    <ExpoArtwork />
    <div className="max-w-xl space-y-4">
      <h2 id="expo-feature-title" className="text-4xl font-bold tracking-tight sm:text-5xl">Expo Dive Vzla</h2>
      <p className="text-base text-blue-50 sm:text-lg">Equipamiento, destinos, fotografía submarina y conservación marina en la feria de buceo de Dive Vzla.</p>
      <div className="flex flex-wrap gap-3 pt-2">
        <Link href="/expo-dive-vzla" className={yellowLink}>Explorar la Expo <ArrowRight size={18} aria-hidden /></Link>
        {!onEventsPage && <Link href="/eventos" className={lightLink}>Ver eventos y entradas</Link>}
      </div>
    </div>
  </section>;
}

export function ExpoDiveSection() {
  return <main className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-yellow-50">
    <header className="relative isolate overflow-hidden bg-slate-950 text-white">
      <ExpoArtwork />
      <div className="mx-auto max-w-7xl space-y-6 px-5 py-9 sm:px-9 sm:pb-16">
        <nav className="flex flex-wrap gap-4 text-sm text-blue-100" aria-label="Expo Dive Vzla">
          <Link href="/" className="hover:underline">Portada</Link>
          <Link href="/eventos" className="hover:underline">Eventos y entradas</Link>
        </nav>
        <p className="font-semibold text-yellow-300">Programa original · marzo de 2025</p>
        <div className="space-y-3">
          <h1 className="text-5xl font-bold tracking-tight sm:text-7xl">Expo Dive Vzla</h1>
          <p className="text-lg text-blue-50 sm:text-2xl">La feria de buceo más grande del Caribe</p>
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-blue-100 sm:text-base">
          <li className="flex items-center gap-2"><CalendarDays size={19} aria-hidden />15–17 de marzo de 2025</li>
          <li className="flex items-center gap-2"><MapPin size={19} aria-hidden />Centro de Convenciones, Caracas</li>
          <li className="flex items-center gap-2"><Users size={19} aria-hidden />70+ expositores anunciados</li>
        </ul>
        <div className="flex flex-wrap gap-3">
          <a href="#agenda-expo" className={yellowLink}>Ver agenda original</a>
          <a href="#entradas-expo" className={lightLink}>Ver tipos de pase</a>
        </div>
      </div>
    </header>

    <div className="mx-auto max-w-7xl space-y-12 px-5 py-12 sm:px-9 sm:py-16">
      <section id="areas-expo" className="scroll-mt-6 space-y-5" aria-labelledby="expo-areas-title">
        <div className="space-y-2">
          <h2 id="expo-areas-title" className="text-3xl font-bold">Áreas de exposición</h2>
          <p className="text-slate-700">Cuatro zonas temáticas con lo último en tecnología, destinos, fotografía y conservación marina.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {categories.map(({ title, icon: Icon, image, color, exhibitors, description }) => <article key={title}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="relative grid h-36 place-items-center overflow-hidden bg-blue-900 text-white">
              <img src={image} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
              <div className={`absolute inset-0 ${color}`} />
              <Icon size={48} className="relative" aria-hidden />
            </div>
            <div className="space-y-2 p-5">
              <h3 className="text-xl font-bold">{title}</h3>
              <p className="text-sm text-slate-700">{description}</p>
              <p className="text-sm font-semibold text-blue-800">{exhibitors} expositores anunciados</p>
            </div>
          </article>)}
        </div>
      </section>

      <section aria-labelledby="expo-highlights" className="rounded-3xl bg-gradient-to-br from-blue-800 to-blue-950 p-6 text-white sm:p-8">
        <h2 id="expo-highlights" className="mb-6 text-2xl font-bold">Cifras del programa original</h2>
        <div className="grid gap-5 sm:grid-cols-3">
          {highlights.map(({ value, label, icon: Icon }) => <div key={label} className="flex items-center gap-3">
            <Icon size={32} className="shrink-0 text-yellow-300" aria-hidden />
            <p><strong className="block text-3xl">{value}</strong><span className="text-blue-100">{label}</span></p>
          </div>)}
        </div>
      </section>

      <section id="agenda-expo" className="scroll-mt-6 space-y-5" aria-labelledby="expo-agenda-title">
        <div className="space-y-2">
          <h2 id="expo-agenda-title" className="text-3xl font-bold">Agenda del evento</h2>
          <p className="text-slate-700">Día 1 · sábado 15 de marzo de 2025</p>
        </div>
        <ol className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-5 shadow-sm">
          {schedule.map(item => <li key={item.time} className="grid gap-2 py-4 sm:grid-cols-[10rem_1fr] sm:gap-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-blue-800"><Clock3 size={17} aria-hidden />{item.time}</p>
            <div className="space-y-1">
              <h3 className="font-bold">{item.title}</h3>
              <p className="text-sm text-slate-700">{item.speaker}</p>
              <p className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-slate-700">
                <span className="inline-flex items-center gap-1"><MapPin size={15} aria-hidden />{item.location}</span>
                <span className="text-blue-800">{item.type}</span>
              </p>
            </div>
          </li>)}
        </ol>
      </section>

      <section id="entradas-expo" className="scroll-mt-6 space-y-5 rounded-3xl bg-yellow-100 p-6 sm:p-8" aria-labelledby="expo-passes-title">
        <div className="space-y-2">
          <h2 id="expo-passes-title" className="text-3xl font-bold">Entradas de la Expo</h2>
          <p className="text-slate-800">Pases y precios de referencia del programa de 2025. El programa incluía conferencias, talleres y demostraciones.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {passes.map(pass => <article key={pass.name} className="space-y-2 rounded-2xl border border-yellow-300 bg-white p-5">
            <h3 className="text-lg font-bold">{pass.name}</h3>
            <p className="text-2xl font-bold text-blue-800">USD {pass.price}</p>
            <p className="text-sm text-slate-700">{pass.description}</p>
          </article>)}
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/eventos" className={primary}><Ticket size={18} className="mr-2" aria-hidden />Ver entradas disponibles</Link>
          <a href="#areas-expo" className={secondary}>Ver áreas de exposición</a>
        </div>
      </section>
    </div>
  </main>;
}
