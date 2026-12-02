import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '../styles/index.css';
import { CartDrawer } from './components/CartDrawer';

export const metadata: Metadata = { title: 'Dive Vzla', description: 'Explora el buceo en Venezuela.' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="es"><body>{children}<CartDrawer /></body></html>;
}
