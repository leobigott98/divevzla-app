import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { 
  Calendar, 
  MapPin, 
  Clock, 
  Users, 
  Award,
  Camera,
  Waves,
  Ship,
  Compass,
  ChevronRight,
  Ticket,
  Video,
  MessageSquare
} from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface ExpoCategory {
  id: string;
  title: string;
  icon: any;
  description: string;
  exhibitors: number;
  color: string;
  image: string;
}

interface Schedule {
  id: string;
  time: string;
  title: string;
  speaker: string;
  type: 'conference' | 'workshop' | 'demo';
  location: string;
}

const categories: ExpoCategory[] = [
  {
    id: '1',
    title: 'Equipamiento & Tecnología',
    icon: Compass,
    description: 'Las últimas innovaciones en equipos de buceo, computadoras de inmersión y tecnología submarina',
    exhibitors: 25,
    color: 'bg-blue-500',
    image: 'https://images.unsplash.com/photo-1647222887233-f933843cf5af?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzY3ViYSUyMGRpdmluZyUyMGVxdWlwbWVudCUyMGdlYXJ8ZW58MXx8fHwxNzY1Mjc0MDYxfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  },
  {
    id: '2',
    title: 'Destinos & Viajes',
    icon: Ship,
    description: 'Explora los mejores destinos de buceo en Venezuela y el mundo con operadores certificados',
    exhibitors: 18,
    color: 'bg-yellow-500',
    image: 'https://images.unsplash.com/photo-1564542747866-0132721bca30?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaXZpbmclMjBleHBvJTIwY29uZmVyZW5jZSUyMGhhbGx8ZW58MXx8fHwxNzY1MzQ4NTQ1fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  },
  {
    id: '3',
    title: 'Fotografía Submarina',
    icon: Camera,
    description: 'Cámaras, iluminación y accesorios para capturar la belleza del mundo submarino',
    exhibitors: 12,
    color: 'bg-purple-500',
    image: 'https://images.unsplash.com/photo-1485198849277-5e83d0736e85?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx1bmRlcndhdGVyJTIwcGhvdG9ncmFwaHklMjBjYW1lcmF8ZW58MXx8fHwxNzY1MzQ4NTQ1fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  },
  {
    id: '4',
    title: 'Conservación Marina',
    icon: Waves,
    description: 'Proyectos de conservación, buceo científico y sostenibilidad de los océanos',
    exhibitors: 15,
    color: 'bg-green-500',
    image: 'https://images.unsplash.com/photo-1758654859927-74a68e4e0bdb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaXZpbmclMjB0ZWNobm9sb2d5JTIwaW5ub3ZhdGlvbnxlbnwxfHx8fDE3NjUzNDg1NDZ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
  }
];

const schedule: Schedule[] = [
  {
    id: '1',
    time: '09:00 - 10:30',
    title: 'Inauguración: El Futuro del Buceo en Venezuela',
    speaker: 'Dr. Carlos Mendoza - PADI Regional Manager',
    type: 'conference',
    location: 'Sala Principal'
  },
  {
    id: '2',
    time: '11:00 - 12:30',
    title: 'Workshop: Fotografía Submarina para Principiantes',
    speaker: 'Ana Marino - Fotógrafa Profesional',
    type: 'workshop',
    location: 'Sala B'
  },
  {
    id: '3',
    time: '13:00 - 14:00',
    title: 'Demo: Nuevas Tecnologías en Computadoras de Buceo',
    speaker: 'TechDive Venezuela',
    type: 'demo',
    location: 'Stand 12'
  },
  {
    id: '4',
    time: '14:30 - 16:00',
    title: 'Panel: Conservación de Arrecifes Coralinos',
    speaker: 'Fundación Ambiente Marino',
    type: 'conference',
    location: 'Sala Principal'
  },
  {
    id: '5',
    time: '16:30 - 18:00',
    title: 'Networking: Conecta con Profesionales del Buceo',
    speaker: 'Comunidad Dive Venezuela',
    type: 'conference',
    location: 'Área Social'
  }
];

export function ExpoDiveSection() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'conference': return 'bg-blue-100 text-blue-800';
      case 'workshop': return 'bg-yellow-100 text-yellow-800';
      case 'demo': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'conference': return 'Conferencia';
      case 'workshop': return 'Taller';
      case 'demo': return 'Demostración';
      default: return type;
    }
  };

  return (
    <section id="expo-dive" className="py-16 bg-gradient-to-b from-blue-50 via-white to-yellow-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Banner */}
        <div className="relative rounded-3xl overflow-hidden mb-16 shadow-2xl">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1564542747866-0132721bca30?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaXZpbmclMjBleHBvJTIwY29uZmVyZW5jZSUyMGhhbGx8ZW58MXx8fHwxNzY1MzQ4NTQ1fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
            alt="Expo Dive Venezuela"
            className="w-full h-64 md:h-96 object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-blue-900/90 to-blue-700/80"></div>
          
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
            <Badge className="mb-4 bg-yellow-500 text-black border-none">
              EVENTO ANUAL 2025
            </Badge>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-4">
              EXPO DIVE VENEZUELA
            </h2>
            <p className="text-xl sm:text-2xl text-yellow-300 mb-6 max-w-3xl">
              La Feria de Buceo Más Grande del Caribe
            </p>
            
            {/* Event Info */}
            <div className="flex flex-col sm:flex-row items-center gap-6 text-white mb-8">
              <div className="flex items-center">
                <Calendar className="w-5 h-5 mr-2 text-yellow-400" />
                <span>15-17 Marzo 2025</span>
              </div>
              <div className="flex items-center">
                <MapPin className="w-5 h-5 mr-2 text-yellow-400" />
                <span>Centro de Convenciones, Caracas</span>
              </div>
              <div className="flex items-center">
                <Users className="w-5 h-5 mr-2 text-yellow-400" />
                <span>70+ Expositores</span>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" className="bg-yellow-500 hover:bg-yellow-600 text-black">
                <Ticket className="w-5 h-5 mr-2" />
                Comprar Entrada
              </Button>
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-blue-900">
                <Video className="w-5 h-5 mr-2" />
                Ver Edición Anterior
              </Button>
            </div>
          </div>
        </div>

        {/* Main Content Header */}
        <div className="text-center mb-12">
          <h3 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Explora Nuestras Áreas de Exposición
          </h3>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Cuatro zonas temáticas con lo último en tecnología, destinos, fotografía y conservación marina
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <Card 
                key={category.id} 
                className={`overflow-hidden cursor-pointer transition-all hover:shadow-xl ${
                  selectedCategory === category.id ? 'ring-4 ring-blue-500' : ''
                }`}
                onClick={() => setSelectedCategory(category.id === selectedCategory ? null : category.id)}
              >
                <div className="relative h-48">
                  <ImageWithFallback
                    src={category.image}
                    alt={category.title}
                    className="w-full h-full object-cover"
                  />
                  <div className={`absolute inset-0 ${category.color} opacity-80`}></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Icon className="w-16 h-16 text-white" />
                  </div>
                  <Badge className="absolute top-4 right-4 bg-white text-gray-900">
                    {category.exhibitors} expositores
                  </Badge>
                </div>
                
                <CardContent className="p-6">
                  <h3 className="font-bold text-xl mb-2 text-gray-900">{category.title}</h3>
                  <p className="text-gray-600 text-sm mb-4">{category.description}</p>
                  <Button variant="ghost" className="w-full justify-between group">
                    Explorar
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Event Highlights */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-3xl p-8 md:p-12 mb-16 text-white">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <Award className="w-12 h-12 mx-auto mb-4 text-yellow-400" />
              <div className="text-4xl font-bold mb-2">70+</div>
              <p className="text-blue-100">Marcas Internacionales</p>
            </div>
            <div>
              <Users className="w-12 h-12 mx-auto mb-4 text-yellow-400" />
              <div className="text-4xl font-bold mb-2">5,000+</div>
              <p className="text-blue-100">Visitantes Esperados</p>
            </div>
            <div>
              <MessageSquare className="w-12 h-12 mx-auto mb-4 text-yellow-400" />
              <div className="text-4xl font-bold mb-2">30+</div>
              <p className="text-blue-100">Conferencias & Talleres</p>
            </div>
          </div>
        </div>

        {/* Schedule Section */}
        <div className="mb-16">
          <div className="text-center mb-8">
            <h3 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Agenda del Evento
            </h3>
            <p className="text-lg text-gray-600">
              Día 1 - Sábado 15 de Marzo
            </p>
          </div>

          <div className="max-w-4xl mx-auto space-y-4">
            {schedule.map((item) => (
              <Card key={item.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center gap-4">
                    <div className="flex items-center md:w-48 shrink-0">
                      <Clock className="w-5 h-5 text-blue-600 mr-2" />
                      <span className="font-semibold text-gray-900">{item.time}</span>
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-bold text-lg text-gray-900">{item.title}</h4>
                        <Badge className={getTypeColor(item.type)}>
                          {getTypeLabel(item.type)}
                        </Badge>
                      </div>
                      <p className="text-gray-600 mb-2">{item.speaker}</p>
                      <div className="flex items-center text-sm text-gray-500">
                        <MapPin className="w-4 h-4 mr-1" />
                        {item.location}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-8">
            <Button variant="outline" size="lg">
              Ver Agenda Completa
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>

        {/* Registration CTA */}
        <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-3xl p-8 md:p-12 text-center shadow-xl">
          <h3 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            ¡Asegura Tu Entrada Hoy!
          </h3>
          <p className="text-lg text-gray-800 mb-8 max-w-2xl mx-auto">
            Descuentos especiales por compra anticipada. Accede a todas las conferencias, talleres y demostraciones.
          </p>
          
          <div className="grid md:grid-cols-3 gap-6 mb-8 max-w-4xl mx-auto">
            <Card className="border-2 border-gray-900">
              <CardContent className="p-6">
                <h4 className="font-bold text-xl mb-2">Entrada General</h4>
                <div className="text-3xl font-bold text-blue-600 mb-2">$25</div>
                <p className="text-sm text-gray-600 mb-4">Acceso a todas las áreas</p>
                <Button className="w-full bg-blue-600 hover:bg-blue-700">
                  Comprar
                </Button>
              </CardContent>
            </Card>
            
            <Card className="border-4 border-blue-600 relative transform md:scale-105 shadow-xl">
              <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-600 text-white">
                MÁS POPULAR
              </Badge>
              <CardContent className="p-6">
                <h4 className="font-bold text-xl mb-2">Pase VIP</h4>
                <div className="text-3xl font-bold text-blue-600 mb-2">$75</div>
                <p className="text-sm text-gray-600 mb-4">+ Talleres exclusivos</p>
                <Button className="w-full bg-blue-600 hover:bg-blue-700">
                  Comprar
                </Button>
              </CardContent>
            </Card>
            
            <Card className="border-2 border-gray-900">
              <CardContent className="p-6">
                <h4 className="font-bold text-xl mb-2">Pase 3 Días</h4>
                <div className="text-3xl font-bold text-blue-600 mb-2">$60</div>
                <p className="text-sm text-gray-600 mb-4">Ahorra 20%</p>
                <Button className="w-full bg-blue-600 hover:bg-blue-700">
                  Comprar
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" className="bg-gray-900 hover:bg-gray-800 text-white">
              <Ticket className="w-5 h-5 mr-2" />
              Comprar Entradas
            </Button>
            <Button size="lg" variant="outline" className="border-gray-900 text-gray-900 hover:bg-gray-900 hover:text-white">
              Información para Expositores
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
