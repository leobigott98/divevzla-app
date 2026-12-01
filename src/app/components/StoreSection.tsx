import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { ShoppingCart, Star, Percent } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface Course {
  id: string;
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  duration: string;
  level: string;
  rating: number;
  image: string;
  discount?: number;
}

const courses: Course[] = [
  {
    id: '1',
    title: 'Open Water Diver',
    description: 'Curso básico de certificación PADI para principiantes',
    price: 350,
    originalPrice: 450,
    duration: '3-4 días',
    level: 'Principiante',
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1708206786697-c67a1ef411b4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzY3ViYSUyMGRpdmVyJTIwdW5kZXJ3YXRlciUyMHNpbGhvdWV0dGV8ZW58MXx8fHwxNzU3NTExMTM0fDA&ixlib=rb-4.1.0&q=80&w=1080',
    discount: 22
  },
  {
    id: '2',
    title: 'Advanced Open Water',
    description: 'Mejora tus habilidades con buceos de aventura',
    price: 280,
    originalPrice: 350,
    duration: '2-3 días',
    level: 'Intermedio',
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1715028045565-6cb2fdacd12c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx1bmRlcndhdGVyJTIwZGl2aW5nJTIwdmVuZXp1ZWxhJTIwY29yYWwlMjByZWVmfGVufDF8fHx8MTc1NzUxMTEzNHww&ixlib=rb-4.1.0&q=80&w=1080',
    discount: 20
  },
  {
    id: '3',
    title: 'Rescue Diver',
    description: 'Aprende técnicas de rescate y primeros auxilios',
    price: 400,
    originalPrice: 500,
    duration: '4-5 días',
    level: 'Avanzado',
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1708206786697-c67a1ef411b4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzY3ViYSUyMGRpdmVyJTIwdW5kZXJ3YXRlciUyMHNpbGhvdWV0dGV8ZW58MXx8fHwxNzU3NTExMTM0fDA&ixlib=rb-4.1.0&q=80&w=1080',
    discount: 20
  },
  {
    id: '4',
    title: 'Nitrox Specialty',
    description: 'Extiende tu tiempo de fondo con aire enriquecido',
    price: 180,
    originalPrice: 250,
    duration: '1-2 días',
    level: 'Intermedio',
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1715028045565-6cb2fdacd12c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx1bmRlcndhdGVyJTIwZGl2aW5nJTIwdmVuZXp1ZWxhJTIwY29yYWwlMjByZWVmfGVufDF8fHx8MTc1NzUxMTEzNHww&ixlib=rb-4.1.0&q=80&w=1080',
    discount: 28
  }
];

export function StoreSection() {
  const [cart, setCart] = useState<string[]>([]);

  const addToCart = (courseId: string) => {
    setCart([...cart, courseId]);
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Principiante': return 'bg-green-100 text-green-800';
      case 'Intermedio': return 'bg-yellow-100 text-yellow-800';
      case 'Avanzado': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <section id="store" className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Tienda de Cursos
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Certificaciones PADI con instructores experimentados en las mejores locaciones de Venezuela
          </p>
        </div>

        {/* Special Offer Banner */}
        <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-2xl p-6 mb-12 text-center">
          <div className="flex items-center justify-center mb-2">
            <Percent className="w-6 h-6 text-black mr-2" />
            <span className="text-black font-bold text-xl">SOLO POR HOY</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-bold text-black mb-2">
            10% DE DESCUENTO EN
          </h3>
          <p className="text-lg text-black font-medium">
            TODOS NUESTROS CURSOS
          </p>
          <p className="text-sm text-black/80 mt-2">
            Usa el código: DIVE10 al finalizar tu compra
          </p>
        </div>

        {/* Courses Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {courses.map((course) => (
            <Card key={course.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="relative">
                <ImageWithFallback
                  src={course.image}
                  alt={course.title}
                  className="w-full h-48 object-cover"
                />
                {course.discount && (
                  <Badge className="absolute top-2 right-2 bg-red-500 text-white">
                    -{course.discount}%
                  </Badge>
                )}
              </div>
              
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Badge className={getLevelColor(course.level)}>
                    {course.level}
                  </Badge>
                  <div className="flex items-center">
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    <span className="ml-1 text-sm">{course.rating}</span>
                  </div>
                </div>
                
                <h3 className="font-bold text-lg mb-2">{course.title}</h3>
                <p className="text-gray-600 text-sm mb-3">{course.description}</p>
                
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-gray-500">Duración: {course.duration}</span>
                </div>
                
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl font-bold text-green-600">${course.price}</span>
                    {course.originalPrice && (
                      <span className="text-sm text-gray-500 line-through">${course.originalPrice}</span>
                    )}
                  </div>
                </div>
                
                <Button 
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  onClick={() => addToCart(course.id)}
                >
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Agregar al Carrito
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Cart Summary */}
        {cart.length > 0 && (
          <div className="bg-blue-50 rounded-lg p-6 text-center">
            <p className="text-lg mb-4">
              Tienes {cart.length} curso{cart.length > 1 ? 's' : ''} en tu carrito
            </p>
            <Button size="lg" className="bg-green-600 hover:bg-green-700">
              Proceder al Pago
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}