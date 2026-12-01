import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Star, MapPin, Phone, Mail, Globe } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface Provider {
  id: string;
  name: string;
  type: 'Centro de Buceo' | 'Instructor Independiente' | 'Operador Turístico';
  location: string;
  rating: number;
  specialties: string[];
  description: string;
  contact: {
    phone?: string;
    email?: string;
    website?: string;
  };
  image: string;
  verified: boolean;
}

const providers: Provider[] = [
  {
    id: '1',
    name: 'ScubaTec Venezuela',
    type: 'Centro de Buceo',
    location: 'Margarita, Nueva Esparta',
    rating: 4.9,
    specialties: ['PADI', 'Nitrox', 'Rescue Diver', 'Instructor Development'],
    description: 'Centro de buceo PADI 5 estrellas con más de 15 años de experiencia. Equipos de última generación y instructores certificados.',
    contact: {
      phone: '+58 295 123 4567',
      email: 'info@scubatecve.com',
      website: 'www.scubatecvenezuela.com'
    },
    image: 'https://images.unsplash.com/photo-1708206786697-c67a1ef411b4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzY3ViYSUyMGRpdmVyJTIwdW5kZXJ3YXRlciUyMHNpbGhvdWV0dGV8ZW58MXx8fHwxNzU3NTExMTM0fDA&ixlib=rb-4.1.0&q=80&w=1080',
    verified: true
  },
  {
    id: '2',
    name: 'VIP Diving Pro Ciudad',
    type: 'Centro de Buceo',
    location: 'Los Roques, Dependencias Federales',
    rating: 4.8,
    specialties: ['PADI', 'Deep Diving', 'Photography', 'Marine Biology'],
    description: 'Especialistas en buceo en Los Roques. Ofrecemos tours exclusivos y certificaciones avanzadas en el paraíso del Caribe.',
    contact: {
      phone: '+58 212 987 6543',
      email: 'contact@vipdiving.ve'
    },
    image: 'https://images.unsplash.com/photo-1715028045565-6cb2fdacd12c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx1bmRlcndhdGVyJTIwZGl2aW5nJTIwdmVuZXp1ZWxhJTIwY29yYWwlMjByZWVmfGVufDF8fHx8MTc1NzUxMTEzNHww&ixlib=rb-4.1.0&q=80&w=1080',
    verified: true
  },
  {
    id: '3',
    name: 'Dive & Sea Adventures',
    type: 'Operador Turístico',
    location: 'Chichiriviche, Falcón',
    rating: 4.7,
    specialties: ['Tours Familiares', 'Snorkeling', 'Eco-turismo', 'Open Water'],
    description: 'Operador turístico especializado en experiencias familiares y eco-turismo en el Parque Nacional Morrocoy.',
    contact: {
      phone: '+58 259 456 7890',
      email: 'tours@diveseaadventures.com',
      website: 'www.diveseaadventures.com'
    },
    image: 'https://images.unsplash.com/photo-1708206786697-c67a1ef411b4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzY3ViYSUyMGRpdmVyJTIwdW5kZXJ3YXRlciUyMHNpbGhvdWV0dGV8ZW58MXx8fHwxNzU3NTExMTM0fDA&ixlib=rb-4.1.0&q=80&w=1080',
    verified: true
  },
  {
    id: '4',
    name: 'Carlos Mendoza - Instructor PADI',
    type: 'Instructor Independiente',
    location: 'Caracas, Distrito Capital',
    rating: 4.9,
    specialties: ['PADI IDC', 'Technical Diving', 'Cave Diving', 'Instructor Training'],
    description: 'Instructor PADI con más de 20 años de experiencia. Especialista en formación de instructores y buceo técnico.',
    contact: {
      phone: '+58 414 123 9876',
      email: 'carlos.mendoza@padi.com'
    },
    image: 'https://images.unsplash.com/photo-1708206786697-c67a1ef411b4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzY3ViYSUyMGRpdmVyJTIwdW5kZXJ3YXRlciUyMHNpbGhvdWV0dGV8ZW58MXx8fHwxNzU3NTExMTM0fDA&ixlib=rb-4.1.0&q=80&w=1080',
    verified: true
  },
  {
    id: '5',
    name: 'Blue Ocean Diving',
    type: 'Centro de Buceo',
    location: 'Puerto La Cruz, Anzoátegui',
    rating: 4.6,
    specialties: ['PADI', 'Wreck Diving', 'Night Diving', 'Marine Conservation'],
    description: 'Centro de buceo enfocado en la conservación marina y el buceo en naufragios históricos de la región oriental.',
    contact: {
      phone: '+58 281 555 0123',
      email: 'info@blueoceandiving.ve',
      website: 'www.blueoceandiving.ve'
    },
    image: 'https://images.unsplash.com/photo-1715028045565-6cb2fdacd12c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx1bmRlcndhdGVyJTIwZGl2aW5nJTIwdmVuZXp1ZWxhJTIwY29yYWwlMjByZWVmfGVufDF8fHx8MTc1NzUxMTEzNHww&ixlib=rb-4.1.0&q=80&w=1080',
    verified: false
  },
  {
    id: '6',
    name: 'Maria Rodriguez - SSI Instructor',
    type: 'Instructor Independiente',
    location: 'Valencia, Carabobo',
    rating: 4.8,
    specialties: ['SSI', 'Women Diving', 'Underwater Photography', 'Stress & Rescue'],
    description: 'Instructora SSI especializada en programas para mujeres y fotografía submarina. Pionera en Venezuela.',
    contact: {
      phone: '+58 424 987 6543',
      email: 'maria.rodriguez@ssi.com'
    },
    image: 'https://images.unsplash.com/photo-1708206786697-c67a1ef411b4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzY3ViYSUyMGRpdmVyJTIwdW5kZXJ3YXRlciUyMHNpbGhvdWV0dGV8ZW58MXx8fHwxNzU3NTExMTM0fDA&ixlib=rb-4.1.0&q=80&w=1080',
    verified: true
  }
];

export function ProvidersSection() {
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Centro de Buceo': return 'bg-blue-100 text-blue-800';
      case 'Instructor Independiente': return 'bg-green-100 text-green-800';
      case 'Operador Turístico': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <section id="providers" className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Proveedores de Servicios
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Red de instructores certificados, centros de buceo y operadores turísticos de confianza en toda Venezuela.
          </p>
        </div>

        {/* Providers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {providers.map((provider) => (
            <Card key={provider.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="relative">
                <ImageWithFallback
                  src={provider.image}
                  alt={provider.name}
                  className="w-full h-48 object-cover"
                />
                <div className="absolute top-4 left-4 flex gap-2">
                  <Badge className={getTypeColor(provider.type)}>
                    {provider.type}
                  </Badge>
                  {provider.verified && (
                    <Badge className="bg-green-600 text-white">
                      ✓ Verificado
                    </Badge>
                  )}
                </div>
              </div>
              
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-bold text-lg">{provider.name}</h3>
                  <div className="flex items-center">
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    <span className="ml-1 text-sm font-medium">{provider.rating}</span>
                  </div>
                </div>
                
                <div className="flex items-center text-gray-600 mb-3">
                  <MapPin className="w-4 h-4 mr-1" />
                  <span className="text-sm">{provider.location}</span>
                </div>
                
                <p className="text-gray-600 text-sm mb-4">{provider.description}</p>
                
                {/* Specialties */}
                <div className="mb-4">
                  <h4 className="font-medium text-sm text-gray-800 mb-2">Especialidades:</h4>
                  <div className="flex flex-wrap gap-1">
                    {provider.specialties.slice(0, 3).map((specialty, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {specialty}
                      </Badge>
                    ))}
                    {provider.specialties.length > 3 && (
                      <Badge variant="secondary" className="text-xs">
                        +{provider.specialties.length - 3} más
                      </Badge>
                    )}
                  </div>
                </div>
                
                {/* Contact Info */}
                <div className="space-y-2 mb-4">
                  {provider.contact.phone && (
                    <div className="flex items-center text-gray-600">
                      <Phone className="w-3 h-3 mr-2" />
                      <span className="text-xs">{provider.contact.phone}</span>
                    </div>
                  )}
                  {provider.contact.email && (
                    <div className="flex items-center text-gray-600">
                      <Mail className="w-3 h-3 mr-2" />
                      <span className="text-xs">{provider.contact.email}</span>
                    </div>
                  )}
                  {provider.contact.website && (
                    <div className="flex items-center text-gray-600">
                      <Globe className="w-3 h-3 mr-2" />
                      <span className="text-xs">{provider.contact.website}</span>
                    </div>
                  )}
                </div>
                
                <Button className="w-full bg-blue-600 hover:bg-blue-700">
                  Contactar Proveedor
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Call to Action */}
        <div className="bg-blue-50 rounded-2xl p-8 text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">
            ¿Eres un proveedor de servicios de buceo?
          </h3>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            Únete a nuestra red de proveedores verificados y llega a miles de buceadores en Venezuela y el mundo.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
              Registrarse como Proveedor
            </Button>
            <Button size="lg" variant="outline">
              Información para Proveedores
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}