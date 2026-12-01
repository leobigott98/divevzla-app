import { useState } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Play, Pause, Download, Share2, Clock, Headphones } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface Episode {
  id: string;
  title: string;
  description: string;
  duration: string;
  date: string;
  category: string;
  audioUrl: string;
  downloadUrl: string;
  thumbnail: string;
  host: string;
  guests?: string[];
  featured?: boolean;
}

const episodes: Episode[] = [
  {
    id: '1',
    title: 'Los Secretos Submarinos de Los Roques',
    description: 'Exploramos la biodiversidad única del archipiélago más hermoso de Venezuela con el biólogo marino Dr. Carlos Rodríguez.',
    duration: '45:23',
    date: '2024-01-15',
    category: 'Destinos',
    audioUrl: '#',
    downloadUrl: '#',
    thumbnail: 'https://images.unsplash.com/photo-1715028045565-6cb2fdacd12c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx1bmRlcndhdGVyJTIwZGl2aW5nJTIwdmVuZXp1ZWxhJTIwY29yYWwlMjByZWVmfGVufDF8fHx8MTc1NzUxMTEzNHww&ixlib=rb-4.1.0&q=80&w=1080',
    host: 'María González',
    guests: ['Dr. Carlos Rodríguez'],
    featured: true
  },
  {
    id: '2',
    title: 'Certificación PADI: Tu Primera Inmersión',
    description: 'Todo lo que necesitas saber antes de obtener tu primera certificación de buceo. Consejos, requisitos y expectativas.',
    duration: '32:15',
    date: '2024-01-08',
    category: 'Educación',
    audioUrl: '#',
    downloadUrl: '#',
    thumbnail: 'https://images.unsplash.com/photo-1708206786697-c67a1ef411b4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzY3ViYSUyMGRpdmVyJTIwdW5kZXJ3YXRlciUyMHNpbGhvdWV0dGV8ZW58MXx8fHwxNzU3NTExMTM0fDA&ixlib=rb-4.1.0&q=80&w=1080',
    host: 'Luis Morales',
    guests: ['Ana Instructor PADI']
  },
  {
    id: '3',
    title: 'Conservación Marina en Venezuela',
    description: 'Hablamos sobre los esfuerzos de conservación en nuestros arrecifes y cómo los buceadores pueden contribuir.',
    duration: '28:45',
    date: '2024-01-01',
    category: 'Conservación',
    audioUrl: '#',
    downloadUrl: '#',
    thumbnail: 'https://images.unsplash.com/photo-1715028045565-6cb2fdacd12c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx1bmRlcndhdGVyJTIwZGl2aW5nJTIwdmVuZXp1ZWxhJTIwY29yYWwlMjByZWVmfGVufDF8fHx8MTc1NzUxMTEzNHww&ixlib=rb-4.1.0&q=80&w=1080',
    host: 'Carmen Velásquez',
    guests: ['Fundación Científica Los Roques']
  },
  {
    id: '4',
    title: 'Buceo Técnico: Más Allá de los Límites',
    description: 'Exploramos el mundo del buceo técnico con equipos especializados y inmersiones profundas.',
    duration: '52:10',
    date: '2023-12-25',
    category: 'Técnico',
    audioUrl: '#',
    downloadUrl: '#',
    thumbnail: 'https://images.unsplash.com/photo-1708206786697-c67a1ef411b4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzY3ViYSUyMGRpdmVyJTIwdW5kZXJ3YXRlciUyMHNpbGhvdWV0dGV8ZW58MXx8fHwxNzU3NTExMTM0fDA&ixlib=rb-4.1.0&q=80&w=1080',
    host: 'Roberto Tech',
    guests: ['Miguel Santos']
  },
  {
    id: '5',
    title: 'Fotografía Submarina: Capturando la Belleza',
    description: 'Técnicas y consejos para tomar fotografías espectaculares bajo el agua con cualquier equipo.',
    duration: '38:30',
    date: '2023-12-18',
    category: 'Fotografía',
    audioUrl: '#',
    downloadUrl: '#',
    thumbnail: 'https://images.unsplash.com/photo-1715028045565-6cb2fdacd12c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx1bmRlcndhdGVyJTIwZGl2aW5nJTIwdmVuZXp1ZWxhJTIwY29yYWwlMjByZWVmfGVufDF8fHx8MTc1NzUxMTEzNHww&ixlib=rb-4.1.0&q=80&w=1080',
    host: 'Isabella Photo',
    guests: ['Pedro Fotógrafo']
  },
  {
    id: '6',
    title: 'Destinos Internacionales: Curazao y Bonaire',
    description: 'Guía completa para planificar tu aventura de buceo en las islas ABC del Caribe holandés.',
    duration: '41:20',
    date: '2023-12-11',
    category: 'Destinos',
    audioUrl: '#',
    downloadUrl: '#',
    thumbnail: 'https://images.unsplash.com/photo-1586260790473-ddd85bf470f8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjdXJhY2FvJTIwYmVhY2glMjBkaXZpbmd8ZW58MXx8fHwxNzU3NTExMTM1fDA&ixlib=rb-4.1.0&q=80&w=1080',
    host: 'Carlos Viajero',
    guests: ['Dive Operator ABC']
  }
];

export function PodcastSection() {
  const [playingEpisode, setPlayingEpisode] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');

  const categories = ['Todos', 'Destinos', 'Educación', 'Conservación', 'Técnico', 'Fotografía'];

  const filteredEpisodes = selectedCategory === 'Todos' 
    ? episodes 
    : episodes.filter(episode => episode.category === selectedCategory);

  const togglePlay = (episodeId: string) => {
    if (playingEpisode === episodeId) {
      setPlayingEpisode(null);
    } else {
      setPlayingEpisode(episodeId);
    }
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      'Destinos': 'bg-blue-100 text-blue-800',
      'Educación': 'bg-green-100 text-green-800',
      'Conservación': 'bg-emerald-100 text-emerald-800',
      'Técnico': 'bg-red-100 text-red-800',
      'Fotografía': 'bg-purple-100 text-purple-800'
    };
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const featuredEpisode = episodes.find(ep => ep.featured);

  return (
    <section id="podcast" className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <Headphones className="w-8 h-8 text-blue-600 mr-3" />
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
              Podcast Dive Venezuela
            </h2>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Sumérgete en conversaciones profundas sobre buceo, conservación marina y las mejores aventuras submarinas de Venezuela
          </p>
        </div>

        {/* Featured Episode */}
        {featuredEpisode && (
          <div className="mb-12">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Episodio Destacado</h3>
            <Card className="overflow-hidden bg-gradient-to-r from-blue-600 to-blue-700 text-white">
              <CardContent className="p-0">
                <div className="md:flex">
                  <div className="md:w-1/3">
                    <ImageWithFallback
                      src={featuredEpisode.thumbnail}
                      alt={featuredEpisode.title}
                      className="w-full h-64 md:h-full object-cover"
                    />
                  </div>
                  <div className="md:w-2/3 p-8">
                    <Badge className="mb-4 bg-yellow-500 text-black">
                      Destacado
                    </Badge>
                    <h4 className="text-2xl font-bold mb-4">{featuredEpisode.title}</h4>
                    <p className="text-blue-100 mb-6">{featuredEpisode.description}</p>
                    
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center space-x-4 text-sm text-blue-200">
                        <span>Por {featuredEpisode.host}</span>
                        <span>•</span>
                        <span>{formatDate(featuredEpisode.date)}</span>
                        <span>•</span>
                        <div className="flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          {featuredEpisode.duration}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <Button
                        onClick={() => togglePlay(featuredEpisode.id)}
                        className="bg-yellow-500 hover:bg-yellow-600 text-black"
                      >
                        {playingEpisode === featuredEpisode.id ? (
                          <Pause className="w-4 h-4 mr-2" />
                        ) : (
                          <Play className="w-4 h-4 mr-2" />
                        )}
                        {playingEpisode === featuredEpisode.id ? 'Pausar' : 'Reproducir'}
                      </Button>
                      <Button variant="ghost" className="text-white hover:bg-white/20">
                        <Download className="w-4 h-4 mr-2" />
                        Descargar
                      </Button>
                      <Button variant="ghost" className="text-white hover:bg-white/20">
                        <Share2 className="w-4 h-4 mr-2" />
                        Compartir
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Category Filter */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                className={selectedCategory === category ? "bg-blue-600 hover:bg-blue-700" : ""}
              >
                {category}
              </Button>
            ))}
          </div>
        </div>

        {/* Episodes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {filteredEpisodes.filter(ep => !ep.featured).map((episode) => (
            <Card key={episode.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="relative">
                <ImageWithFallback
                  src={episode.thumbnail}
                  alt={episode.title}
                  className="w-full h-48 object-cover"
                />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                  <Button
                    onClick={() => togglePlay(episode.id)}
                    size="lg"
                    className="bg-white/90 hover:bg-white text-black"
                  >
                    {playingEpisode === episode.id ? (
                      <Pause className="w-6 h-6" />
                    ) : (
                      <Play className="w-6 h-6" />
                    )}
                  </Button>
                </div>
                <Badge className={`absolute top-4 left-4 ${getCategoryColor(episode.category)}`}>
                  {episode.category}
                </Badge>
              </div>
              
              <CardContent className="p-6">
                <h4 className="font-bold text-lg mb-2 line-clamp-2">{episode.title}</h4>
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">{episode.description}</p>
                
                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <span>Por {episode.host}</span>
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    {episode.duration}
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">{formatDate(episode.date)}</span>
                  <div className="flex space-x-2">
                    <Button variant="ghost" size="sm">
                      <Download className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Share2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Subscription CTA */}
        <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">
            No te pierdas ningún episodio
          </h3>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            Suscríbete a nuestro podcast y recibe notificaciones cuando publiquemos nuevos episodios
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" className="bg-green-600 hover:bg-green-700">
              Spotify
            </Button>
            <Button size="lg" className="bg-purple-600 hover:bg-purple-700">
              Apple Podcasts
            </Button>
            <Button size="lg" className="bg-red-600 hover:bg-red-700">
              YouTube
            </Button>
            <Button size="lg" variant="outline">
              RSS Feed
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}