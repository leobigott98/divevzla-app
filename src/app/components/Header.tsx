import { useState } from 'react';
import Link from 'next/link';
import { Button } from './ui/button';
import { Menu, X, GraduationCap, MapPin, Store, Ticket, Users, Headphones } from 'lucide-react';
import { AuthDialog } from './AuthDialog';
import { CartLink } from './StoreButtons';

export function Header({ signedIn, authStatus, authPurpose }: { signedIn: boolean; authStatus?: string; authPurpose?: string }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [authDialog, setAuthDialog] = useState<'signin' | 'signup' | null>(
    !signedIn && (authStatus === 'signin' || authStatus === 'signup') ? authStatus : null,
  );

  const navigation = [
    { name: 'Sitios', href: '#sites', icon: MapPin },
    { name: 'Tienda', href: '/tienda', icon: Store },
    { name: 'Cursos', href: '/cursos', icon: GraduationCap },
    { name: 'Eventos', href: '/eventos', icon: Ticket },
    { name: 'Directorio', href: '/directorio', icon: Users },
    { name: 'Podcast', href: '#podcast', icon: Headphones },
  ];

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold">D</span>
                </div>
                <span className="font-bold text-xl text-gray-900">DIVE</span>
                <span className="text-sm text-gray-600">VENEZUELA</span>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-5">
              {navigation.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  className="flex items-center space-x-1 text-gray-700 hover:text-blue-600 transition-colors"
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </a>
              ))}
            </nav>

            {/* Auth Buttons */}
            <div className="hidden lg:flex items-center space-x-3"><CartLink compact />{signedIn ? <Link href="/cuenta">Mi cuenta</Link> : <>
              <Button 
                variant="ghost" 
                onClick={() => setAuthDialog('signin')}
              >
                Iniciar Sesión
              </Button>
              <Button 
                onClick={() => setAuthDialog('signup')}
                className="bg-yellow-500 hover:bg-yellow-600 text-black"
              >
                Registrarse
              </Button>
            </>}</div>

            {/* Mobile menu button */}
            <div className="flex items-center gap-1 lg:hidden">
              <CartLink compact />
              <Button
                variant="ghost"
                size="sm"
                aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                aria-expanded={isMenuOpen}
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </Button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {isMenuOpen && (
            <div className="lg:hidden border-t border-gray-200 py-4">
              <div className="flex flex-col space-y-4">
                {navigation.map((item) => (
                  <a
                    key={item.name}
                    href={item.href}
                    className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <item.icon className="w-4 h-4" />
                    <span>{item.name}</span>
                  </a>
                ))}
                <div className="flex flex-col space-y-2 pt-4 border-t border-gray-200">{signedIn ? <Link href="/cuenta">Mi cuenta</Link> : <>
                  <Button 
                    variant="ghost" 
                    onClick={() => {
                      setAuthDialog('signin');
                      setIsMenuOpen(false);
                    }}
                  >
                    Iniciar Sesión
                  </Button>
                  <Button 
                    onClick={() => {
                      setAuthDialog('signup');
                      setIsMenuOpen(false);
                    }}
                    className="bg-yellow-500 hover:bg-yellow-600 text-black"
                  >
                    Registrarse
                  </Button>
                </>}</div>
              </div>
            </div>
          )}
        </div>
      </header>

      {authStatus === 'invalid' && <p role="alert" className="fixed top-16 z-40 w-full bg-amber-100 p-3 text-center">El enlace caducó o ya se usó. Abre el formulario de acceso para solicitar uno nuevo.</p>}
      {authDialog && <AuthDialog type={authDialog} purpose={authPurpose} onClose={() => setAuthDialog(null)} />}
    </>
  );
}
