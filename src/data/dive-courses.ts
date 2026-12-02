export const courses = [
  {
    slug: 'open-water-diver', title: 'Open Water Diver', level: 'Principiante', duration: '3 a 4 días',
    price: 350, image: '/images/catalog/buceo.jpg',
    description: 'Una introducción al buceo recreativo para quienes buscan su primera certificación.',
    topics: ['Fundamentos del buceo y del equipo', 'Prácticas en aguas confinadas', 'Inmersiones de formación en aguas abiertas'],
  },
  {
    slug: 'advanced-open-water', title: 'Advanced Open Water', level: 'Intermedio', duration: '2 a 3 días',
    price: 280, image: '/images/catalog/hilma-hooker-sitio-1.jpg',
    description: 'Inmersiones de aventura para ampliar la experiencia después de la certificación inicial.',
    topics: ['Navegación bajo el agua', 'Planificación de inmersiones de aventura', 'Especialidades según el centro y el sitio de buceo'],
  },
  {
    slug: 'rescue-diver', title: 'Rescue Diver', level: 'Avanzado', duration: '4 a 5 días',
    price: 400, image: '/images/catalog/los-roques.jpg',
    description: 'Formación orientada a reconocer incidentes de buceo y responder con un equipo de apoyo.',
    topics: ['Reconocimiento de riesgos y prevención', 'Simulacros supervisados de asistencia', 'Coordinación entre compañeros de buceo'],
  },
  {
    slug: 'nitrox-specialty', title: 'Nitrox Specialty', level: 'Intermedio', duration: '1 a 2 días',
    price: 180, image: '/images/catalog/arrecife.jpg',
    description: 'Introducción al buceo recreativo con aire enriquecido.',
    topics: ['Conceptos del aire enriquecido', 'Planificación con un instructor', 'Uso y comprobación del equipo según el programa del centro'],
  },
];

export type Course = (typeof courses)[number];
