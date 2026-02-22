'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import Image from 'next/image';
import Link from 'next/link';
import { Plus, Trash2, MapPin, Calendar, DollarSign, Route, Users, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import Map from '@/components/Map';
import { toast } from 'sonner';

interface Place {
  _id: string;
  name: string;
  category: string;
  images: string[];
  location: {
    coordinates: [number, number];
    address: string;
  };
  duration?: string;
  difficulty?: string;
}

interface TripPlace extends Place {
  day: number;
  order: number;
}

export default function TripPlannerPage() {
  const [tripName, setTripName] = useState('My Nepal Adventure');
  const [places, setPlaces] = useState<Place[]>([]);
  const [tripPlaces, setTripPlaces] = useState<TripPlace[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [suggestedGuides, setSuggestedGuides] = useState<any[]>([]);

  useEffect(() => {
    fetchPlaces();
  }, []);

  useEffect(() => {
    if (tripPlaces.length > 0) {
      calculateItinerary();
    }
  }, [tripPlaces]);

  const fetchPlaces = async () => {
    try {
      const response = await api.get('/destinations');
      setPlaces(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch places:', error);
    }
  };

  const calculateItinerary = () => {
    // Auto-assign days based on place duration
    let currentDay = 1;
    const updatedPlaces = tripPlaces.map((place, index) => {
      const daysNeeded = place.duration ? parseInt(place.duration) || 1 : 1;
      const assignedDay = currentDay;
      currentDay += daysNeeded;
      return { ...place, day: assignedDay, order: index };
    });
    // Don't update state here to avoid infinite loop
  };

  const addPlaceToTrip = (place: Place) => {
    if (tripPlaces.find((p) => p._id === place._id)) {
      toast.error('Place already in trip');
      return;
    }
    setTripPlaces([
      ...tripPlaces,
      { ...place, day: tripPlaces.length + 1, order: tripPlaces.length },
    ]);
    setDialogOpen(false);
    toast.success(`Added ${place.name} to trip`);
  };

  const removePlaceFromTrip = (placeId: string) => {
    setTripPlaces(tripPlaces.filter((p) => p._id !== placeId));
    toast.success('Removed from trip');
  };

  const totalDays = tripPlaces.length > 0
    ? Math.max(...tripPlaces.map((p) => p.day)) + (parseInt(tripPlaces[tripPlaces.length - 1]?.duration || '1') - 1)
    : 0;

  const estimatedCost = totalDays * 150; // Average cost per day

  const mapMarkers = tripPlaces.map((place, index) => ({
    position: [place.location.coordinates[1], place.location.coordinates[0]] as [number, number],
    title: `${index + 1}. ${place.name}`,
    category: place.category,
  }));

  const filteredPlaces = places.filter((place) =>
    place.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-serif text-3xl font-bold">Trip Planner</h1>
        <p className="text-muted-foreground mt-1">
          Create your custom Nepal itinerary
        </p>
      </div>

      {/* Trip Overview */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <Input
              value={tripName}
              onChange={(e) => setTripName(e.target.value)}
              className="text-xl font-semibold border-none p-0 h-auto focus-visible:ring-0"
            />
            <Button size="sm">
              <Save className="h-4 w-4 mr-2" />
              Save Trip
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-blue-50">
                <MapPin className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{tripPlaces.length}</p>
                <p className="text-sm text-muted-foreground">Places</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-green-50">
                <Calendar className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalDays}</p>
                <p className="text-sm text-muted-foreground">Days</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-orange-50">
                <DollarSign className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">Rs. {estimatedCost.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">Est. Cost</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Itinerary */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-lg">Your Itinerary</h2>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Place
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Add Place to Trip</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <Input
                    placeholder="Search places..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <div className="space-y-2 max-h-[400px] overflow-y-auto">
                    {filteredPlaces.map((place) => (
                      <Card
                        key={place._id}
                        className="cursor-pointer hover:shadow-md transition-shadow"
                        onClick={() => addPlaceToTrip(place)}
                      >
                        <CardContent className="p-4 flex gap-4">
                          <div className="relative w-24 h-24 flex-shrink-0 rounded-md overflow-hidden">
                            <Image
                              src={place.images[0] || '/placeholder.svg'}
                              alt={place.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold">{place.name}</h3>
                            <p className="text-sm text-muted-foreground mt-1">
                              {place.location.address}
                            </p>
                            <div className="flex gap-2 mt-2">
                              <Badge variant="outline">{place.category}</Badge>
                              {place.duration && (
                                <Badge variant="secondary">{place.duration}</Badge>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {tripPlaces.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Route className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="font-medium">No places added yet</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Start building your itinerary by adding places
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {tripPlaces.map((place, index) => (
                <Card key={place._id}>
                  <CardContent className="p-4 flex gap-4">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
                        {index + 1}
                      </div>
                    </div>
                    <div className="relative w-20 h-20 flex-shrink-0 rounded-md overflow-hidden">
                      <Image
                        src={place.images[0] || '/placeholder.svg'}
                        alt={place.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold">{place.name}</h3>
                          <p className="text-xs text-muted-foreground mt-1">
                            Day {place.day}
                          </p>
                          <div className="flex gap-2 mt-2">
                            <Badge variant="outline" className="text-xs">
                              {place.category}
                            </Badge>
                            {place.duration && (
                              <Badge variant="secondary" className="text-xs">
                                {place.duration}
                              </Badge>
                            )}
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removePlaceFromTrip(place._id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Suggested Guides */}
          {tripPlaces.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Suggested Guides</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Based on your itinerary, these guides are available
                </p>
                <Link href="/user/guides">
                  <Button className="w-full">
                    <Users className="h-4 w-4 mr-2" />
                    Find Available Guides
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Map */}
        <div>
          <h2 className="font-semibold text-lg mb-4">Route Preview</h2>
          <Card>
            <CardContent className="p-4">
              {tripPlaces.length === 0 ? (
                <div className="aspect-video flex items-center justify-center bg-muted rounded-lg">
                  <p className="text-muted-foreground">Add places to see route</p>
                </div>
              ) : (
                <Map
                  center={
                    tripPlaces.length > 0
                      ? [
                          tripPlaces[0].location.coordinates[1],
                          tripPlaces[0].location.coordinates[0],
                        ]
                      : [27.7172, 85.324]
                  }
                  zoom={tripPlaces.length === 1 ? 12 : 8}
                  height="500px"
                  markers={mapMarkers}
                />
              )}
            </CardContent>
          </Card>

          {tripPlaces.length > 1 && (
            <p className="text-sm text-muted-foreground mt-2 text-center">
              Showing {tripPlaces.length} stops on your route
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
