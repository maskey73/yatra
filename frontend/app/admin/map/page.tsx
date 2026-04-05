'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import dynamic from 'next/dynamic';
const MapAdvanced = dynamic(() => import('@/components/MapAdvanced'), { ssr: false });
import { Skeleton } from '@/components/ui/skeleton';

interface Place {
  _id: string;
  name: string;
  category: string;
  region: string;
  location: {
    coordinates: [number, number];
    address: string;
  };
  verificationStatus: string;
}

export default function AdminMapPage() {
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);

  useEffect(() => {
    fetchPlaces();
  }, []);

  const fetchPlaces = async () => {
    try {
      const response = await api.get('/destinations');
      setPlaces(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch places:', error);
    } finally {
      setLoading(false);
    }
  };

  const markers = places
    .filter(place => place.location?.coordinates)
    .map((place) => ({
      position: [place.location.coordinates[1], place.location.coordinates[0]] as [number, number],
      title: place.name,
      category: place.category,
      onClick: () => setSelectedPlace(place),
    }));

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-9 w-40" />
          <Skeleton className="h-4 w-56 mt-2" />
        </div>
        <div className="grid lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3">
            <Skeleton className="h-[600px] w-full rounded-xl" />
          </div>
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">Map View</h1>
        <p className="text-muted-foreground mt-1">All places on the map</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Map */}
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="p-4">
              <MapAdvanced
                center={[27.7172, 85.324]}
                zoom={7}
                height="600px"
                markers={markers}
              />
            </CardContent>
          </Card>
        </div>

        {/* Selected Place Details */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Place Details</CardTitle>
            </CardHeader>
            <CardContent>
              {selectedPlace ? (
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-lg">{selectedPlace.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {selectedPlace.location.address}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Badge variant="outline">{selectedPlace.category}</Badge>
                    <Badge variant="outline">{selectedPlace.region}</Badge>
                    <Badge variant={selectedPlace.verificationStatus === 'approved' ? 'default' : 'secondary'}>
                      {selectedPlace.verificationStatus}
                    </Badge>
                  </div>

                  <div className="text-sm">
                    <p className="text-muted-foreground">Coordinates:</p>
                    <p className="font-mono text-xs">
                      {selectedPlace.location.coordinates[1].toFixed(4)}, {selectedPlace.location.coordinates[0].toFixed(4)}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">Click on a marker to view details</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Statistics */}
          <Card className="mt-4">
            <CardHeader>
              <CardTitle>Statistics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Total Places</span>
                <span className="font-semibold">{places.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Approved</span>
                <span className="font-semibold">
                  {places.filter(p => p.verificationStatus === 'approved').length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Pending</span>
                <span className="font-semibold">
                  {places.filter(p => p.verificationStatus === 'pending').length}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

