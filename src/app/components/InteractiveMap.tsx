import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { MapPin, Star, Waves, Fish, Camera, X } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface DivingSite {
  id: string;
  name: string;
  location: string;
  coordinates: { x: number; y: number };
  rating: number;
  depth: string;
  visibility: string;
  difficulty: 'Principiante' | 'Intermedio' | 'Avanzado';
  features: string[];
  description: string;
  image: string;
}

const divingSites: DivingSite[] = [
  {
    id: '1',
    name: 'Parque Nacional Morrocoy',
    location: 'Falcón',
    coordinates: { x: 25, y: 35 },
    rating: 4.8,
    depth: '5-25m',
    visibility: '15-30m',
    difficulty: 'Principiante',
    features: ['Arrecifes de coral', 'Tortugas marinas', 'Peces tropicales'],
    description: 'Un paraíso submarino con aguas cristalinas y abundante vida marina. Perfecto para buzos principiantes.',
    image: 'https://images.unsplash.com/photo-1715028045565-6cb2fdacd12c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx1bmRlcndhdGVyJTIwZGl2aW5nJTIwdmVuZXp1ZWxhJTIwY29yYWwlMjByZWVmfGVufDF8fHx8MTc1NzUxMTEzNHww&ixlib=rb-4.1.0&q=80&w=1080'
  },
  {
    id: '2',
    name: 'Isla La Tortuga',
    location: 'Dependencias Federales',
    coordinates: { x: 60, y: 25 },
    rating: 4.9,
    depth: '10-40m',
    visibility: '20-40m',
    difficulty: 'Intermedio',
    features: ['Mantas rayas', 'Tiburones', 'Paredes de coral'],
    description: 'Sitio de buceo avanzado con encuentros increíbles con megafauna marina.',
    image: 'https://images.unsplash.com/photo-1708206786697-c67a1ef411b4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzY3ViYSUyMGRpdmVyJTIwdW5kZXJ3YXRlciUyMHNpbGhvdWV0dGV8ZW58MXx8fHwxNzU3NTExMTM0fDA&ixlib=rb-4.1.0&q=80&w=1080'
  },
  {
    id: '3',
    name: 'Los Roques',
    location: 'Dependencias Federales',
    coordinates: { x: 45, y: 15 },
    rating: 5.0,
    depth: '8-35m',
    visibility: '25-50m',
    difficulty: 'Intermedio',
    features: ['Aguas cristalinas', 'Barracudas', 'Jardines de coral'],
    description: 'El archipiélago más hermoso de Venezuela con visibilidad excepcional.',
    image: 'https://images.unsplash.com/photo-1715028045565-6cb2fdacd12c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx1bmRlcndhdGVyJTIwZGl2aW5nJTIwdmVuZXp1ZWxhJTIwY29yYWwlMjByZWVmfGVufDF8fHx8MTc1NzUxMTEzNHww&ixlib=rb-4.1.0&q=80&w=1080'
  },
  {
    id: '4',
    name: 'Isla de Margarita',
    location: 'Nueva Esparta',
    coordinates: { x: 75, y: 30 },
    rating: 4.7,
    depth: '12-30m',
    visibility: '15-25m',
    difficulty: 'Principiante',
    features: ['Naufragios', 'Peces de arrecife', 'Cuevas submarinas'],
    description: 'Combina hermosas playas con sitios de buceo accesibles para toda la familia.',
    image: 'https://images.unsplash.com/photo-1697562601152-676344ba1c79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtYXJnYXJpdGElMjBpc2xhbmQlMjB2ZW5lenVlbGElMjBiZWFjaHxlbnwxfHx8fDE3NTc1MTExMzR8MA&ixlib=rb-4.1.0&q=80&w=1080'
  }
];

export function InteractiveMap() {
  const [selectedSite, setSelectedSite] = useState<DivingSite | null>(null);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Principiante': return 'bg-green-500';
      case 'Intermedio': return 'bg-yellow-500';
      case 'Avanzado': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <section id="sites" className="py-16 bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Mapa Interactivo de Sitios de Buceo
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Explora los mejores sitios de buceo de Venezuela. Haz clic en los marcadores para obtener información detallada.
          </p>
        </div>

        <div className="relative">
          {/* Map Container */}
          <div className="relative bg-blue-100 rounded-2xl p-8 min-h-[500px] overflow-hidden">
            {/* Venezuela Map Outline (simplified) */}
            <svg 
              viewBox="0 0 400 300" 
              className="w-full h-full opacity-20 absolute inset-0"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path 
                d="M50 150 Q100 100 200 120 Q300 140 350 160 Q340 200 300 220 Q200 240 100 220 Q60 180 50 150 Z" 
                fill="#1e40af" 
                stroke="#1e40af" 
                strokeWidth="2"
              />
            </svg>

            {/* Diving Site Markers */}
            {divingSites.map((site) => (
              <button
                key={site.id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 hover:scale-110 transition-all duration-200 z-10"
                style={{ 
                  left: `${site.coordinates.x}%`, 
                  top: `${site.coordinates.y}%` 
                }}
                onClick={() => setSelectedSite(site)}
              >
                <div className="relative">
                  <div className="w-8 h-8 bg-blue-600 rounded-full border-4 border-white shadow-lg flex items-center justify-center hover:bg-blue-700">
                    <MapPin className="w-4 h-4 text-white" />
                  </div>
                  <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 whitespace-nowrap bg-white px-2 py-1 rounded shadow-md text-xs font-medium opacity-0 hover:opacity-100 transition-opacity">
                    {site.name}
                  </div>
                </div>
              </button>
            ))}

            {/* Selected Site Info Card */}
            {selectedSite && (
              <div className="absolute bottom-4 left-4 right-4 md:left-auto md:w-96 z-20">
                <Card className="shadow-2xl">
                  <div className="relative">
                    <ImageWithFallback
                      src={selectedSite.image}
                      alt={selectedSite.name}
                      className="w-full h-48 object-cover rounded-t-lg"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute top-2 right-2 bg-white/80 hover:bg-white"
                      onClick={() => setSelectedSite(null)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-bold text-lg">{selectedSite.name}</h3>
                      <div className="flex items-center">
                        <Star className="w-4 h-4 text-yellow-400 fill-current" />
                        <span className="ml-1 text-sm font-medium">{selectedSite.rating}</span>
                      </div>
                    </div>
                    
                    <p className="text-gray-600 text-sm mb-3">{selectedSite.location}</p>
                    
                    <div className="grid grid-cols-3 gap-2 mb-3">
                      <div className="text-center">
                        <Waves className="w-4 h-4 mx-auto mb-1 text-blue-500" />
                        <p className="text-xs text-gray-600">Profundidad</p>
                        <p className="text-xs font-medium">{selectedSite.depth}</p>
                      </div>
                      <div className="text-center">
                        <Fish className="w-4 h-4 mx-auto mb-1 text-blue-500" />
                        <p className="text-xs text-gray-600">Visibilidad</p>
                        <p className="text-xs font-medium">{selectedSite.visibility}</p>
                      </div>
                      <div className="text-center">
                        <Camera className="w-4 h-4 mx-auto mb-1 text-blue-500" />
                        <p className="text-xs text-gray-600">Nivel</p>
                        <Badge className={`text-xs ${getDifficultyColor(selectedSite.difficulty)} text-white`}>
                          {selectedSite.difficulty}
                        </Badge>
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-700 mb-3">{selectedSite.description}</p>
                    
                    <div className="mb-3">
                      <p className="text-xs text-gray-600 mb-1">Características:</p>
                      <div className="flex flex-wrap gap-1">
                        {selectedSite.features.map((feature, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {feature}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    <Button className="w-full bg-blue-600 hover:bg-blue-700">
                      Reservar Buceo
                    </Button>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>

          {/* Map Legend */}
          <div className="mt-6 bg-white rounded-lg p-4 shadow-sm">
            <h4 className="font-medium mb-3">Niveles de Dificultad</h4>
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                <span className="text-sm">Principiante</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
                <span className="text-sm">Intermedio</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                <span className="text-sm">Avanzado</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}