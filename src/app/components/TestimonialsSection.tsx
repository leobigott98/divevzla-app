import { useState } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { ChevronLeft, ChevronRight, Star, Quote } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface Testimonial {
  id: string;
  name: string;
  location: string;
  certification: string;
  rating: number;
  comment: string;
  experience: string;
  image: string;
}

const testimonials: Testimonial[] = [
  {
    id: '1',
    name: 'Ana Rodríguez',
    location: 'Caracas, Venezuela',
    certification: 'Advanced Open Water',
    rating: 5,
    comment: 'Una experiencia increíble en Los Roques. La visibilidad era perfecta y pudimos ver tortugas, rayas y una gran variedad de peces tropicales. Los instructores fueron muy profesionales.',
    experience: 'Buceo en Los Roques - 2024',
    image: 'https://images.unsplash.com/photo-1499390155271-23e4667060f5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZXJzb24lMjBkaXZpbmclMjB0ZXN0aW1vbmlhbCUyMHBvcnRyYWl0fGVufDF8fHx8MTc1NzUxMTM2N3ww&ixlib=rb-4.1.0&q=80&w=1080'
  },
  {
    id: '2',
    name: 'Luis Morales',
    location: 'Valencia, Venezuela',
    certification: 'Rescue Diver',
    rating: 5,
    comment: 'Completé mi certificación Open Water con ScubaTec y fue fantástico. El equipo es de primera calidad y los sitios de buceo en Margarita son espectaculares.',
    experience: 'Certificación PADI - 2024',
    image: 'https://images.unsplash.com/photo-1544642058-1f01423e7a16?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYXBweSUyMGRpdmVyJTIwdW5kZXJ3YXRlciUyMHNtaWxpbmd8ZW58MXx8fHwxNzU3NTExMzY4fDA&ixlib=rb-4.1.0&q=80&w=1080'
  },
  {
    id: '3',
    name: 'Carmen Velásquez',
    location: 'Maracaibo, Venezuela',
    certification: 'PADI Instructor',
    rating: 5,
    comment: 'Como instructora, puedo decir que Venezuela tiene algunos de los mejores sitios de buceo del Caribe. La biodiversidad marina es impresionante.',
    experience: 'Instructor desde 2019',
    image: 'https://images.unsplash.com/photo-1544642058-1f01423e7a16?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzY3ViYSUyMGRpdmluZyUyMGluc3RydWN0b3IlMjBwb3J0cmFpdHxlbnwxfHx8fDE3NTc1MTEzNjh8MA&ixlib=rb-4.1.0&q=80&w=1080'
  },
  {
    id: '4',
    name: 'Miguel Santos',
    location: 'Barquisimeto, Venezuela',
    certification: 'Open Water Diver',
    rating: 5,
    comment: 'Mi primera experiencia de buceo fue en Chichiriviche y me enamoré completamente. Los corales son hermosos y la experiencia fue muy segura.',
    experience: 'Primer buceo - 2024',
    image: 'https://images.unsplash.com/photo-1499390155271-23e4667060f5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZXJzb24lMjBkaXZpbmclMjB0ZXN0aW1vbmlhbCUyMHBvcnRyYWl0fGVufDF8fHx8MTc1NzUxMTM2N3ww&ixlib=rb-4.1.0&q=80&w=1080'
  },
  {
    id: '5',
    name: 'Isabella Fernández',
    location: 'Puerto Ordaz, Venezuela',
    certification: 'Advanced Open Water',
    rating: 5,
    comment: 'El viaje a Curazao que organicé a través de la plataforma fue excepcional. Bucear desde la orilla y ver tantas especies fue un sueño hecho realidad.',
    experience: 'Viaje internacional - 2024',
    image: 'https://images.unsplash.com/photo-1544642058-1f01423e7a16?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYXBweSUyMGRpdmVyJTIwdW5kZXJ3YXRlciUyMHNtaWxpbmd8ZW58MXx8fHwxNzU3NTExMzY4fDA&ixlib=rb-4.1.0&q=80&w=1080'
  },
  {
    id: '6',
    name: 'Roberto Jiménez',
    location: 'San Cristóbal, Venezuela',
    certification: 'Nitrox Diver',
    rating: 5,
    comment: 'La plataforma me ayudó a encontrar el instructor perfecto para mi certificación Nitrox. Ahora puedo disfrutar buceos más largos y profundos.',
    experience: 'Especialidad Nitrox - 2024',
    image: 'https://images.unsplash.com/photo-1499390155271-23e4667060f5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZXJzb24lMjBkaXZpbmclMjB0ZXN0aW1vbmlhbCUyMHBvcnRyYWl0fGVufDF8fHx8MTc1NzUxMTM2N3ww&ixlib=rb-4.1.0&q=80&w=1080'
  }
];

export function TestimonialsSection() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextTestimonial = () => {
    setCurrentIndex((prev) => (prev + 1) % Math.ceil(testimonials.length / 3));
  };

  const prevTestimonial = () => {
    setCurrentIndex((prev) => (prev - 1 + Math.ceil(testimonials.length / 3)) % Math.ceil(testimonials.length / 3));
  };

  const visibleTestimonials = testimonials.slice(currentIndex * 3, (currentIndex + 1) * 3);

  return (
    <section className="py-16 bg-gradient-to-b from-yellow-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Testimonios de Nuestra Comunidad
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Descubre lo que dicen nuestros buceadores sobre sus experiencias submarinas en Venezuela
          </p>
        </div>

        {/* Testimonials Carousel */}
        <div className="relative">
          {/* Navigation Buttons */}
          <div className="flex justify-between items-center mb-8">
            <Button
              variant="outline"
              size="sm"
              onClick={prevTestimonial}
              className="flex items-center"
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Anterior
            </Button>
            <div className="flex space-x-2">
              {Array.from({ length: Math.ceil(testimonials.length / 3) }).map((_, index) => (
                <button
                  key={index}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    index === currentIndex ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                  onClick={() => setCurrentIndex(index)}
                />
              ))}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={nextTestimonial}
              className="flex items-center"
            >
              Siguiente
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>

          {/* Testimonials Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-8">
            {visibleTestimonials.map((testimonial) => (
              <Card key={testimonial.id} className="relative overflow-hidden hover:shadow-lg transition-shadow">
                <div className="absolute top-4 right-4 text-blue-200">
                  <Quote className="w-8 h-8" />
                </div>
                
                <CardContent className="p-6">
                  {/* User Info */}
                  <div className="flex items-center mb-4">
                    <div className="relative">
                      <ImageWithFallback
                        src={testimonial.image}
                        alt={testimonial.name}
                        className="w-16 h-16 rounded-full object-cover border-4 border-blue-100"
                      />
                      <div className="absolute -bottom-1 -right-1 bg-blue-600 rounded-full p-1">
                        <div className="w-3 h-3 bg-white rounded-full"></div>
                      </div>
                    </div>
                    <div className="ml-4">
                      <h3 className="font-bold text-gray-900">{testimonial.name}</h3>
                      <p className="text-sm text-gray-600">{testimonial.location}</p>
                      <div className="flex items-center mt-1">
                        <div className="flex">
                          {[...Array(testimonial.rating)].map((_, i) => (
                            <Star key={i} className="w-3 h-3 text-yellow-400 fill-current" />
                          ))}
                        </div>
                        <span className="ml-2 text-xs text-gray-500">{testimonial.certification}</span>
                      </div>
                    </div>
                  </div>

                  {/* Comment */}
                  <blockquote className="text-gray-700 mb-4 italic">
                    "{testimonial.comment}"
                  </blockquote>

                  {/* Experience */}
                  <div className="bg-blue-50 rounded-lg p-3">
                    <p className="text-sm text-blue-800 font-medium">
                      {testimonial.experience}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Statistics */}
        <div className="bg-white rounded-2xl p-8 shadow-sm">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-2">1,200+</div>
              <p className="text-gray-600">Buceadores Certificados</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-2">4.9</div>
              <p className="text-gray-600">Rating Promedio</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-2">500+</div>
              <p className="text-gray-600">Buceos Realizados</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-2">95%</div>
              <p className="text-gray-600">Satisfacción</p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-12">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">
            ¿Quieres ser parte de nuestra comunidad?
          </h3>
          <p className="text-gray-600 mb-6">
            Únete a miles de buceadores que han descubierto las maravillas submarinas de Venezuela
          </p>
          <Button size="lg" className="bg-yellow-500 hover:bg-yellow-600 text-black">
            Comenzar Mi Aventura
          </Button>
        </div>
      </div>
    </section>
  );
}