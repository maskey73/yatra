'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, Star, MapPin, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';

interface Place {
  _id: string;
  name: string;
  category?: string;
  images: string[];
  rating: number;
  reviewCount?: number;
  location: { address?: string; coordinates?: [number, number] } | string;
  shortDescription?: string;
  priceRange?: string;
}

export default function WishlistPage() {
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    try {
      const response = await api.get('/wishlist');
      // API returns { data: { destinations: [...] } }
      const wishlist = response.data.data;
      setPlaces(wishlist?.destinations || []);
    } catch (error) {
      console.error('Failed to fetch wishlist:', error);
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (placeId: string) => {
    try {
      await api.delete(`/wishlist/${placeId}`);
      setPlaces(places.filter((p) => p._id !== placeId));
      toast.success('Removed from saved places');
    } catch (error) {
      toast.error('Failed to remove from wishlist');
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-serif text-3xl font-bold">Saved Places</h1>
        <p className="text-muted-foreground mt-1">
          Your favorite destinations in Nepal
        </p>
      </div>

      {/* Places Grid */}
      {places.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Heart className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-semibold text-lg mb-2">No saved places yet</h3>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto">
              Start exploring and save your favorite places to plan your trip later
            </p>
            <Link href="/user/places">
              <Button className="mt-6">
                <MapPin className="h-4 w-4 mr-2" />
                Explore Places
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {places.map((place) => (
            <Card key={place._id} className="group overflow-hidden hover:shadow-lg transition-all">
              <Link href={`/places/${place._id}`}>
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={place.images[0] || '/placeholder.svg'}
                    alt={place.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {place.category && (
                    <Badge className="absolute top-3 left-3 bg-primary text-primary-foreground text-xs">
                      {place.category}
                    </Badge>
                  )}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      removeFromWishlist(place._id);
                    }}
                    className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-card/80 backdrop-blur-sm transition-colors hover:bg-card"
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </button>
                </div>
              </Link>
              <CardContent className="p-4">
                <Link href={`/places/${place._id}`}>
                  <h3 className="font-semibold line-clamp-1 hover:text-primary transition-colors">
                    {place.name}
                  </h3>
                </Link>
                <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3" />
                  <span className="line-clamp-1">
                    {typeof place.location === 'string' ? place.location : place.location?.address || 'Nepal'}
                  </span>
                </div>
                {place.shortDescription && (
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                    {place.shortDescription}
                  </p>
                )}
                <div className="mt-3 flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                  <span className="text-sm font-medium">{place.rating || 0}</span>
                  {place.reviewCount !== undefined && (
                    <span className="text-xs text-muted-foreground">
                      ({place.reviewCount})
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
