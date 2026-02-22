'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CheckCircle, XCircle, Clock, Search, MapPin } from 'lucide-react';
import { toast } from 'sonner';

interface Place {
  _id: string;
  name: string;
  category: string;
  region: string;
  description: string;
  location: {
    coordinates: [number, number];
    address: string;
  };
  verificationStatus: string;
  addedBy?: {
    name: string;
    email: string;
  };
  createdAt: string;
}

export default function AdminPlacesPage() {
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchPlaces();
  }, []);

  const fetchPlaces = async () => {
    try {
      const response = await api.get('/destinations');
      setPlaces(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch places:', error);
      toast.error('Failed to load places');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (placeId: string) => {
    try {
      await api.patch(`/destinations/${placeId}/verify`, { status: 'approved' });
      toast.success('Place approved successfully');
      fetchPlaces();
    } catch (error) {
      toast.error('Failed to approve place');
    }
  };

  const handleReject = async (placeId: string) => {
    try {
      await api.patch(`/destinations/${placeId}/verify`, { status: 'rejected' });
      toast.success('Place rejected');
      fetchPlaces();
    } catch (error) {
      toast.error('Failed to reject place');
    }
  };

  const getStatusBadge = (status: string) => {
    const config: { [key: string]: any } = {
      pending: { variant: 'secondary', icon: Clock, text: 'Pending' },
      approved: { variant: 'default', icon: CheckCircle, text: 'Approved' },
      rejected: { variant: 'destructive', icon: XCircle, text: 'Rejected' },
    };
    const statusConfig = config[status] || config.pending;
    const Icon = statusConfig.icon;
    
    return (
      <Badge variant={statusConfig.variant}>
        <Icon className="h-3 w-3 mr-1" />
        {statusConfig.text}
      </Badge>
    );
  };

  const filteredPlaces = places
    .filter((place) => {
      if (filter !== 'all') return place.verificationStatus === filter;
      return true;
    })
    .filter((place) =>
      place.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      place.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

  if (loading) {
    return <div>Loading places...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">Manage Places</h1>
        <p className="text-muted-foreground mt-1">Approve or reject place submissions</p>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search places..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filter} onValueChange={(v) => setFilter(v as any)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Places</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Places List */}
      {filteredPlaces.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No places found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredPlaces.map((place) => (
            <Card key={place._id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-lg">{place.name}</h3>
                      {getStatusBadge(place.verificationStatus)}
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                      <MapPin className="h-4 w-4" />
                      <span>{place.location.address}</span>
                    </div>

                    <div className="flex gap-2 mb-3">
                      <Badge variant="outline">{place.category}</Badge>
                      <Badge variant="outline">{place.region}</Badge>
                    </div>

                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                      {place.description}
                    </p>

                    {place.addedBy && (
                      <p className="text-xs text-muted-foreground">
                        Submitted by {place.addedBy.name} ({place.addedBy.email})
                      </p>
                    )}

                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(place.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  {place.verificationStatus === 'pending' && (
                    <div className="flex flex-col gap-2 ml-4">
                      <Button
                        size="sm"
                        onClick={() => handleApprove(place._id)}
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleReject(place._id)}
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Reject
                      </Button>
                    </div>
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
