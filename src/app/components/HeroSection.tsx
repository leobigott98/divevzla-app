import { Button } from './ui/button';
import { MapPin, Play } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <ImageWithFallback
          src="https://images.unsplash.com/photo-1715028045565-6cb2fdacd12c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx1bmRlcndhdGVyJTIwZGl2aW5nJTIwdmVuZXp1ZWxhJTIwY29yYWwlMjByZWVmfGVufDF8fHx8MTc1NzUxMTEzNHww&ixlib=rb-4.1.0&q=80&w=1080"
          alt="Underwater diving in Venezuela"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-blue-900/60"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 text-center px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-4">
            DIVE
            <span className="block text-yellow-400">VENEZUELA</span>
          </h1>
          <p className="text-xl sm:text-2xl text-gray-200 mb-8 max-w-2xl mx-auto">
            Descubre las profundidades más espectaculares del Caribe venezolano
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
          <Button 
            size="lg" 
            className="bg-yellow-500 hover:bg-yellow-600 text-black px-8 py-3 text-lg"
          >
            <MapPin className="w-5 h-5 mr-2" />
            Explorar Sitios
          </Button>
          <Button 
            size="lg" 
            variant="outline" 
            className="border-white text-white hover:bg-white hover:text-blue-900 px-8 py-3 text-lg"
          >
            <Play className="w-5 h-5 mr-2" />
            Ver Video
          </Button>
        </div>

        {/* BUCEA Section */}
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-6 sm:p-8 shadow-2xl max-w-2xl mx-auto">
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center mr-4">
              <span className="text-black font-bold text-xl">B</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">BUCEA</h2>
          </div>
          <p className="text-gray-700 mb-6">
            Sumérgete, respira y siente cómo el mar te transforma
          </p>
          <p className="text-sm text-gray-600 mb-6">
            Con más de 300 especies marinas, Venezuela es uno de los 
            mejores destinos de buceo en el Caribe. Explora arrecifes 
            vírgenes, cavernas submarinas y naufragios históricos.
          </p>
          
          <div className="flex items-center justify-center space-x-4">
            <div className="flex space-x-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <div key={star} className="w-3 h-3 bg-yellow-400 rounded-full"></div>
              ))}
            </div>
            <span className="text-sm text-gray-600">4.9/5 estrellas</span>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 border-2 border-white rounded-full flex justify-center">
          <div className="w-1 h-3 bg-white rounded-full mt-2"></div>
        </div>
      </div>
    </section>
  );
}