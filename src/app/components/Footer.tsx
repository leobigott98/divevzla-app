import { Button } from './ui/button';
import { Input } from './ui/input';
import { Separator } from './ui/separator';
import { 
  MapPin, 
  Phone, 
  Mail, 
  Facebook, 
  Instagram, 
  Twitter, 
  Youtube,
  Send
} from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

export function Footer() {
  const instagramPosts = [
    'https://images.unsplash.com/photo-1715028045565-6cb2fdacd12c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx1bmRlcndhdGVyJTIwZGl2aW5nJTIwdmVuZXp1ZWxhJTIwY29yYWwlMjByZWVmfGVufDF8fHx8MTc1NzUxMTEzNHww&ixlib=rb-4.1.0&q=80&w=300',
    'https://images.unsplash.com/photo-1708206786697-c67a1ef411b4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzY3ViYSUyMGRpdmVyJTIwdW5kZXJ3YXRlciUyMHNpbGhvdWV0dGV8ZW58MXx8fHwxNzU3NTExMTM0fDA&ixlib=rb-4.1.0&q=80&w=300',
    'https://images.unsplash.com/photo-1697562601152-676344ba1c79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHxtYXJnYXJpdGElMjBpc2xhbmQlMjB2ZW5lenVlbGElMjBiZWFjaHxlbnwxfHx8fDE3NTc1MTExMzR8MA&ixlib=rb-4.1.0&q=80&w=300',
    'https://images.unsplash.com/photo-1586260790473-ddd85bf470f8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjdXJhY2FvJTIwYmVhY2glMjBkaXZpbmd8ZW58MXx8fHwxNzU3NTExMTM1fDA&ixlib=rb-4.1.0&q=80&w=300',
    'https://images.unsplash.com/photo-1608209957132-587daea098f3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxib25haXJlJTIwZGl2aW5nJTIwdW5kZXJ3YXRlcnxlbnwxfHx8fDE3NTc1MTExMzV8MA&ixlib=rb-4.1.0&q=80&w=300',
    'https://images.unsplash.com/photo-1715028045565-6cb2fdacd12c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx1bmRlcndhdGVyJTIwZGl2aW5nJTIwdmVuZXp1ZWxhJTIwY29yYWwlMjByZWVmfGVufDF8fHx8MTc1NzUxMTEzNHww&ixlib=rb-4.1.0&q=80&w=300',
    'https://images.unsplash.com/photo-1708206786697-c67a1ef411b4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzY3ViYSUyMGRpdmVyJTIwdW5kZXJ3YXRlciUyMHNpbGhvdWV0dGV8ZW58MXx8fHwxNzU3NTExMTM0fDA&ixlib=rb-4.1.0&q=80&w=300',
    'https://images.unsplash.com/photo-1697562601152-676344ba1c79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHxtYXJnYXJpdGElMjBpc2xhbmQlMjB2ZW5lenVlbGElMjBiZWFjaHxlbnwxfHx8fDE3NTc1MTExMzR8MA&ixlib=rb-4.1.0&q=80&w=300',
    'https://images.unsplash.com/photo-1586260790473-ddd85bf470f8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjdXJhY2FvJTIwYmVhY2glMjBkaXZpbmd8ZW58MXx8fHwxNzU3NTExMTM1fDA&ixlib=rb-4.1.0&q=80&w=300'
  ];

  return (
    <footer className="bg-gradient-to-b from-blue-900 to-blue-950 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          
          {/* Brand & Contact */}
          <div className="lg:col-span-1">
            <div className="flex items-center mb-6">
              <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center mr-3">
                <span className="text-black font-bold text-xl">D</span>
              </div>
              <div>
                <h3 className="font-bold text-xl">DIVE</h3>
                <p className="text-blue-200 text-sm">VENEZUELA</p>
              </div>
            </div>
            
            <p className="text-blue-200 mb-6 text-sm leading-relaxed">
              Dive Venezuela es la puerta de entrada a los mejores sitios de buceo del Caribe. 
              Conectamos buceadores con instructores, centros certificados y experiencias únicas 
              en las aguas más cristalinas de Venezuela.
            </p>
            
            <div className="space-y-3">
              <div className="flex items-center text-blue-200">
                <Phone className="w-4 h-4 mr-3 flex-shrink-0" />
                <span className="text-sm">+58 (212) 000-0000</span>
              </div>
              <div className="flex items-center text-blue-200">
                <Mail className="w-4 h-4 mr-3 flex-shrink-0" />
                <span className="text-sm">@divevenezuela.com</span>
              </div>
              <div className="flex items-start text-blue-200">
                <MapPin className="w-4 h-4 mr-3 flex-shrink-0 mt-0.5" />
                <span className="text-sm">Caracas, Venezuela</span>
              </div>
            </div>
          </div>

          {/* Enlaces */}
          <div>
            <h4 className="font-bold text-lg mb-6">Enlaces</h4>
            <ul className="space-y-3">
              <li><a href="#sites" className="text-blue-200 hover:text-white transition-colors text-sm">Sitios de Buceo en Venezuela</a></li>
              <li><a href="/tienda" className="text-blue-200 hover:text-white transition-colors text-sm">Tienda</a></li>
              <li><a href="/cursos" className="text-blue-200 hover:text-white transition-colors text-sm">Cursos de buceo</a></li>
              <li><a href="/expo-dive-vzla" className="text-blue-200 hover:text-white transition-colors text-sm">Expo Dive Vzla</a></li>
              <li><a href="/eventos" className="text-blue-200 hover:text-white transition-colors text-sm">Eventos y entradas</a></li>
              <li><a href="/directorio" className="text-blue-200 hover:text-white transition-colors text-sm">Directorio</a></li>
              <li><a href="#podcast" className="text-blue-200 hover:text-white transition-colors text-sm">Podcast</a></li>
              <li><a href="#" className="text-blue-200 hover:text-white transition-colors text-sm">Registro</a></li>
              <li><a href="#" className="text-blue-200 hover:text-white transition-colors text-sm">Contacto</a></li>
            </ul>
          </div>

          {/* Información */}
          <div>
            <h4 className="font-bold text-lg mb-6">Información</h4>
            <ul className="space-y-3">
              <li><a href="#" className="text-blue-200 hover:text-white transition-colors text-sm">Sobre Nosotros</a></li>
              <li><a href="#" className="text-blue-200 hover:text-white transition-colors text-sm">Bucear en Venezuela</a></li>
              <li><a href="#" className="text-blue-200 hover:text-white transition-colors text-sm">Registro</a></li>
              <li><a href="#" className="text-blue-200 hover:text-white transition-colors text-sm">Blog</a></li>
              <li><a href="#" className="text-blue-200 hover:text-white transition-colors text-sm">Términos y Condiciones</a></li>
            </ul>
          </div>

          {/* Instagram */}
          <div>
            <h4 className="font-bold text-lg mb-6">Instagram</h4>
            <div className="grid grid-cols-3 gap-2 mb-6">
              {instagramPosts.map((image, index) => (
                <div key={index} className="aspect-square overflow-hidden rounded-lg">
                  <ImageWithFallback
                    src={image}
                    alt={`Instagram post ${index + 1}`}
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-300 cursor-pointer"
                  />
                </div>
              ))}
            </div>
            <Button variant="outline" size="sm" className="w-full border-blue-400 text-blue-200 hover:bg-blue-800">
              <Instagram className="w-4 h-4 mr-2" />
              Seguir @divevenezuela
            </Button>
          </div>
        </div>

        {/* Newsletter */}
        <div className="bg-blue-800/50 rounded-2xl p-8 mb-12">
          <div className="text-center mb-6">
            <h3 className="text-2xl font-bold mb-2">Mantente Conectado</h3>
            <p className="text-blue-200">
              Recibe las últimas noticias sobre buceo, nuevos sitios y ofertas especiales
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <Input
              type="email"
              placeholder="Tu correo electrónico"
              className="flex-1 bg-white/10 border-white/20 text-white placeholder-blue-200"
            />
            <Button className="bg-yellow-500 hover:bg-yellow-600 text-black">
              <Send className="w-4 h-4 mr-2" />
              Suscribirse
            </Button>
          </div>
        </div>

        <Separator className="mb-8 bg-blue-700" />

        {/* Bottom Section */}
        <div className="flex flex-col md:flex-row items-center justify-between">
          <div className="flex items-center space-x-6 mb-4 md:mb-0">
            <a href="#" className="text-blue-200 hover:text-white transition-colors">
              <Facebook className="w-5 h-5" />
            </a>
            <a href="#" className="text-blue-200 hover:text-white transition-colors">
              <Instagram className="w-5 h-5" />
            </a>
            <a href="#" className="text-blue-200 hover:text-white transition-colors">
              <Twitter className="w-5 h-5" />
            </a>
            <a href="#" className="text-blue-200 hover:text-white transition-colors">
              <Youtube className="w-5 h-5" />
            </a>
          </div>
          
          <p className="text-blue-200 text-sm text-center md:text-right">
            © 2024 Dive Venezuela. Todos los derechos reservados.
            <br className="md:hidden" />
            <span className="hidden md:inline"> | </span>
            Hecho con ❤️ para la comunidad de buceo venezolana
          </p>
        </div>
      </div>
    </footer>
  );
}
