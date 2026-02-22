'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import api from '@/lib/api';
import Image from 'next/image';
import Link from 'next/link';
import { 
  Star, MapPin, Calendar, Heart, Share2, ArrowLeft,
  Clock, DollarSign, Users, CheckCircle, Info
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Map from '@/components/Map';
import { getNearbyAttractions, formatDistance } from '@/lib/mapUtils';
import { toast } from 'sonner';

interface Place {
  _id: string;
  name: string;
  category: string;
  region: string;
  description: string;
  shortDescription?: string;
  images: string[];
  rating: number;
  reviewCount: number;
  location: {
    coordinates: [number, number];
    address: string;
  };
  difficulty?: string;
  duration?: string;
  bestSeason?: string;
  features?: string[];
  priceRange?: string;
}

interface Review {
  _id: string;
  user: {
    name: string;
    avatar?: string;
  };
  rating: number;
  comment: string;
  createdAt: string;
}

export default function PlaceDetailPage() {
  const params = useParams();
  const [place, setPlace] = useState<Place | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [nearbyPlaces, setNearbyPlaces] = useState<any[]>([]);
  const [availableGuides, setAvailableGuides] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    if (params.id) {
      fetchPlaceDetails();
    }
  }, [params.id]);

  const fetchPlaceDetails = async () => {
    try {
      // Fetch destination first - this is the critical request
      const placeRes = await api.get(`/destinations/${params.id}`);
      const placeData = placeRes.data.data;

      if (!placeData) {
        setLoading(false);
        return;
      }

      setPlace(placeData);

      // Fetch supplementary data - don't let failures break the page
      const [placesRes, guidesRes] = await Promise.all([
        api.get('/destinations').catch(() => ({ data: { data: [] } })),
        api.get('/guides').catch(() => ({ data: { data: [] } })),
      ]);
      setAvailableGuides(guidesRes.data.data?.slice(0, 3) || []);

      // Calculate nearby places
      if (placeData.location?.coordinates) {
        const [lng, lat] = placeData.location.coordinates;
        const nearby = getNearbyAttractions(
          lat,
          lng,
          placesRes.data.data || [],
          50
        ).filter((p: any) => p._id !== placeData._id).slice(0, 4);
        setNearbyPlaces(nearby);
      }
    } catch (error) {
      console.error('Failed to fetch place details:', error);
      toast.error('Failed to load place details');
    } finally {
      setLoading(false);
    }
  };

  const toggleSaved = async () => {
    try {
      if (isSaved) {
        await api.delete(`/wishlist/${params.id}`);
        toast.success('Removed from saved places');
      } else {
        await api.post(`/wishlist/${params.id}`);
        toast.success('Added to saved places');
      }
      setIsSaved(!isSaved);
    } catch (error) {
      toast.error('Failed to update wishlist');
    }
  };

  if (loading) {
    return <div className="container mx-auto p-8">Loading...</div>;
  }

  if (!place) {
    return <div className="container mx-auto p-8">Place not found</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Back Button */}
      <div className="container mx-auto px-4 py-4">
        <Link href="/user/places">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Places
          </Button>
        </Link>
      </div>

      {/* Image Gallery */}
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-2 h-[500px]">
          <div className="relative overflow-hidden rounded-lg">
            <Image
              src={place.images[currentImageIndex] || '/placeholder.svg'}
              alt={place.name}
              fill
              className="object-cover"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {place.images.slice(1, 5).map((img, idx) => (
              <div
                key={idx}
                className="relative overflow-hidden rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => setCurrentImageIndex(idx + 1)}
              >
                <Image src={img} alt={`${place.name} ${idx + 2}`} fill className="object-cover" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header */}
            <div>
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge>{place.category}</Badge>
                    <Badge variant="outline">{place.region}</Badge>
                    {place.difficulty && <Badge variant="secondary">{place.difficulty}</Badge>}
                  </div>
                  <h1 className="font-serif text-4xl font-bold">{place.name}</h1>
                  <div className="flex items-center gap-4 mt-3">
                    <div className="flex items-center gap-1">
                      <Star className="h-5 w-5 fill-yellow-500 text-yellow-500" />
                      <span className="text-lg font-semibold">{place.rating}</span>
                      <span className="text-muted-foreground">
                        ({place.reviewCount} reviews)
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>{place.location.address}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="icon" onClick={toggleSaved}>
                    <Heart className={`h-5 w-5 ${isSaved ? 'fill-primary text-primary' : ''}`} />
                  </Button>
                  <Button variant="outline" size="icon">
                    <Share2 className="h-5 w-5" />
                  </Button>
                </div>
              </div>

              <Separator />
            </div>

            {/* Quick Info */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {place.duration && (
                <div className="flex items-center gap-3 p-4 rounded-lg bg-muted">
                  <Clock className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">Duration</p>
                    <p className="font-semibold">{place.duration}</p>
                  </div>
                </div>
              )}
              {place.bestSeason && (
                <div className="flex items-center gap-3 p-4 rounded-lg bg-muted">
                  <Calendar className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">Best Season</p>
                    <p className="font-semibold">{place.bestSeason}</p>
                  </div>
                </div>
              )}
              {place.priceRange && (
                <div className="flex items-center gap-3 p-4 rounded-lg bg-muted">
                  <DollarSign className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">Price Range</p>
                    <p className="font-semibold">{place.priceRange}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Description */}
            <div>
              <h2 className="font-serif text-2xl font-bold mb-4">About This Place</h2>
              <p className="text-muted-foreground leading-relaxed">{place.description}</p>
            </div>

            {/* Features */}
            {place.features && place.features.length > 0 && (
              <div>
                <h2 className="font-serif text-2xl font-bold mb-4">What to Expect</h2>
                <div className="grid md:grid-cols-2 gap-3">
                  {place.features.map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Map */}
            <div>
              <h2 className="font-serif text-2xl font-bold mb-4">Location</h2>
              <Card>
                <CardContent className="p-4">
                  <Map
                    center={[place.location.coordinates[1], place.location.coordinates[0]]}
                    zoom={13}
                    height="400px"
                    markers={[
                      {
                        position: [place.location.coordinates[1], place.location.coordinates[0]],
                        title: place.name,
                        category: place.category,
                      },
                    ]}
                  />
                </CardContent>
              </Card>
            </div>

            {/* Reviews */}
            <div>
              <h2 className="font-serif text-2xl font-bold mb-4">
                Reviews ({reviews.length})
              </h2>
              {reviews.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">
                    No reviews yet. Be the first to review this place!
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <Card key={review._id}>
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          <div className="relative h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                            <span className="font-semibold">{review.user.name[0]}</span>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <p className="font-semibold">{review.user.name}</p>
                              <div className="flex items-center gap-1">
                                <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                                <span className="text-sm font-medium">{review.rating}</span>
                              </div>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">
                              {new Date(review.createdAt).toLocaleDateString()}
                            </p>
                            <p className="mt-2">{review.comment}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Available Guides */}
            <Card>
              <CardHeader>
                <CardTitle>Available Guides</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {availableGuides.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No guides available</p>
                ) : (
                  availableGuides.map((guide) => (
                    <Link key={guide._id} href={`/guides/${guide._id}`}>
                      <div className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted transition-colors">
                        <div className="relative h-12 w-12 rounded-full overflow-hidden">
                          <Image
                            src={guide.avatar || '/placeholder.svg'}
                            alt={guide.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold truncate">{guide.name}</p>
                          <div className="flex items-center gap-1 mt-1">
                            <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                            <span className="text-sm">{guide.rating}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-primary">Rs. {guide.pricePerDay?.toLocaleString()}/day</p>
                          <p className="text-xs text-muted-foreground">/day</p>
                        </div>
                      </div>
                    </Link>
                  ))
                )}
                <Link href="/user/guides">
                  <Button className="w-full">View All Guides</Button>
                </Link>
              </CardContent>
            </Card>

            {/* Nearby Places */}
            {nearbyPlaces.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Nearby Attractions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {nearbyPlaces.map((nearby: any) => (
                    <Link key={nearby._id} href={`/places/${nearby._id}`}>
                      <div className="flex gap-3 p-2 rounded-lg hover:bg-muted transition-colors">
                        <div className="relative w-16 h-16 rounded-md overflow-hidden flex-shrink-0">
                          <Image
                            src={nearby.images[0] || '/placeholder.svg'}
                            alt={nearby.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm truncate">{nearby.name}</p>
                          <Badge variant="outline" className="mt-1 text-xs">
                            {formatDistance(nearby.distance)} away
                          </Badge>
                        </div>
                      </div>
                    </Link>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
