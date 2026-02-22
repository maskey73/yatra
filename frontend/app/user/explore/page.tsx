'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer } from '@/lib/animations';
import { MapPin, Search, Star, Navigation, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import Image from 'next/image';
import { getDistance, formatDistance } from '@/lib/mapUtils';

const Map = dynamic(() => import('@/components/Map'), { ssr: false });

interface Destination {
  _id: string;
  name: string;
  slug: string;
  category: string;
  images: string[];
  rating: number;
  shortDescription?: string;
  location: {
    type: string;
    coordinates: [number, number];
    address: string;
  };
}

export default function ExplorePage() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [nearbyDestinations, setNearbyDestinations] = useState<(Destination & { distance: number })[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState<[number, number] | null>(null);
  const [searchingNearby, setSearchingNearby] = useState(false);

  useEffect(() => {
    fetchDestinations();
  }, []);

  const fetchDestinations = async () => {
    try {
      const res = await api.get('/destinations');
      setDestinations(res.data.data || []);
    } catch (error) {
      console.error('Failed to fetch destinations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMapClick = (lat: number, lng: number) => {
    setSelectedLocation([lat, lng]);
    setSearchingNearby(true);

    const nearby = destinations
      .filter((d) => d.location?.coordinates)
      .map((d) => {
        const [dLng, dLat] = d.location.coordinates;
        const dist = getDistance(lat, lng, dLat, dLng);
        return { ...d, distance: dist };
      })
      .filter((d) => d.distance <= 100)
      .sort((a, b) => a.distance - b.distance);

    setNearbyDestinations(nearby);
    setSearchingNearby(false);
  };

  const clearSelection = () => {
    setSelectedLocation(null);
    setNearbyDestinations([]);
  };

  const filteredDestinations = destinations.filter(
    (d) =>
      !searchQuery ||
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.location?.address?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const mapMarkers = (selectedLocation ? nearbyDestinations : filteredDestinations)
    .filter((d) => d.location?.coordinates)
    .map((d) => ({
      position: [d.location.coordinates[1], d.location.coordinates[0]] as [number, number],
      title: d.name,
      description: d.shortDescription || d.location.address,
      category: d.category,
      id: d._id,
    }));

  if (selectedLocation) {
    mapMarkers.unshift({
      position: selectedLocation,
      title: 'Selected Location',
      description: `${selectedLocation[0].toFixed(4)}, ${selectedLocation[1].toFixed(4)}`,
      category: '',
      id: '',
    });
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <motion.div variants={fadeInUp} custom={0}>
        <h1 className="font-serif text-3xl font-bold">Explore Nepal</h1>
        <p className="text-muted-foreground mt-1">
          Click anywhere on the map to find nearby destinations within 100km
        </p>
      </motion.div>

      <motion.div variants={fadeInUp} custom={1} className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search destinations, categories, or locations..."
            className="pl-10"
          />
        </div>
        {selectedLocation && (
          <Button variant="outline" onClick={clearSelection} className="gap-2">
            <X className="h-4 w-4" />
            Clear Selection
          </Button>
        )}
      </motion.div>

      <motion.div variants={fadeInUp} custom={2}>
        <Map
          center={selectedLocation || [27.7172, 85.324]}
          zoom={selectedLocation ? 10 : 7}
          markers={mapMarkers}
          onMapClick={handleMapClick}
          height="500px"
          enableClickToSelect={true}
        />
      </motion.div>

      {selectedLocation && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/20"
        >
          <Navigation className="h-5 w-5 text-primary" />
          <div>
            <p className="font-medium">
              Location: {selectedLocation[0].toFixed(4)}N, {selectedLocation[1].toFixed(4)}E
            </p>
            <p className="text-sm text-muted-foreground">
              {searchingNearby
                ? 'Searching nearby...'
                : `Found ${nearbyDestinations.length} destinations within 100km`}
            </p>
          </div>
        </motion.div>
      )}

      {selectedLocation && nearbyDestinations.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          <h2 className="font-serif text-2xl font-bold mb-4">Nearby Destinations</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {nearbyDestinations.map((dest, i) => (
              <motion.div
                key={dest._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ y: -4 }}
              >
                <Link href={`/places/${dest._id}`}>
                  <Card className="overflow-hidden hover:shadow-lg transition-all group">
                    <div className="relative aspect-video overflow-hidden">
                      <Image
                        src={dest.images[0] || '/placeholder.svg'}
                        alt={dest.name}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <Badge className="absolute top-2 left-2 bg-primary/90 backdrop-blur-sm text-xs">
                        {dest.category}
                      </Badge>
                      <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm text-white px-2 py-1 rounded-md text-xs font-medium">
                        {formatDistance(dest.distance)}
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold line-clamp-1">{dest.name}</h3>
                      <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {dest.location.address}
                      </p>
                      <div className="flex items-center gap-1 mt-2">
                        <Star className="h-3.5 w-3.5 fill-yellow-500 text-yellow-500" />
                        <span className="text-sm font-medium">{dest.rating}</span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {selectedLocation && nearbyDestinations.length === 0 && !searchingNearby && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
          <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <h3 className="text-lg font-semibold">No destinations found nearby</h3>
          <p className="text-muted-foreground mt-1">Try clicking on a different area of the map</p>
        </motion.div>
      )}

      {!selectedLocation && !loading && (
        <motion.div variants={fadeInUp} custom={3}>
          <h2 className="font-serif text-2xl font-bold mb-4">
            All Destinations ({filteredDestinations.length})
          </h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredDestinations.slice(0, 12).map((dest, i) => (
              <motion.div
                key={dest._id}
                variants={fadeInUp}
                custom={i}
                whileHover={{ y: -4 }}
              >
                <Link href={`/places/${dest._id}`}>
                  <Card className="overflow-hidden hover:shadow-lg transition-all group">
                    <div className="relative aspect-video overflow-hidden">
                      <Image
                        src={dest.images[0] || '/placeholder.svg'}
                        alt={dest.name}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <Badge className="absolute top-2 left-2 bg-primary/90 backdrop-blur-sm text-xs">
                        {dest.category}
                      </Badge>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold line-clamp-1">{dest.name}</h3>
                      <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {dest.location?.address}
                      </p>
                      <div className="flex items-center gap-1 mt-2">
                        <Star className="h-3.5 w-3.5 fill-yellow-500 text-yellow-500" />
                        <span className="text-sm font-medium">{dest.rating}</span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
