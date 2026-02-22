'use client';

import { useContext, useState, useEffect } from 'react';
import { AuthContext } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Calendar as CalendarIcon, MapPin, Users } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

interface Booking {
  _id: string;
  tourist: { name: string; email: string };
  startDate: string;
  endDate: string;
  numberOfDays: number;
  status: string;
  totalPrice: number;
  groupSize: number;
  destinations?: Array<{ name: string }>;
}

export default function AvailabilityPage() {
  const auth = useContext(AuthContext);
  const [available, setAvailable] = useState(auth?.user?.available !== false);
  const [loading, setLoading] = useState(false);
  const [upcomingBookings, setUpcomingBookings] = useState<Booking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);

  useEffect(() => {
    fetchUpcomingBookings();
  }, []);

  const fetchUpcomingBookings = async () => {
    try {
      const response = await api.get('/bookings/my-requests');
      const bookings = response.data.data || [];
      const upcoming = bookings.filter(
        (b: Booking) => b.status === 'confirmed' && new Date(b.startDate) >= new Date()
      );
      setUpcomingBookings(upcoming);
    } catch (error) {
      console.error('Failed to fetch bookings:', error);
    } finally {
      setBookingsLoading(false);
    }
  };

  const handleToggleAvailability = async () => {
    setLoading(true);
    try {
      await api.put('/auth/me', { available: !available });
      setAvailable(!available);
      toast.success(`You are now ${!available ? 'available' : 'unavailable'} for bookings`);
    } catch (error) {
      toast.error('Failed to update availability');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">Availability</h1>
        <p className="text-muted-foreground mt-1">Manage your availability for bookings</p>
      </div>

      {/* Quick Availability Toggle */}
      <Card>
        <CardHeader>
          <CardTitle>Current Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Accept new bookings</p>
              <p className="text-sm text-muted-foreground mt-1">
                {available
                  ? 'You are currently available for new tour bookings'
                  : 'You are not accepting new bookings'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant={available ? 'default' : 'secondary'}>
                {available ? 'Available' : 'Unavailable'}
              </Badge>
              <Switch
                checked={available}
                onCheckedChange={handleToggleAvailability}
                disabled={loading}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Booked Dates Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Booked Dates</CardTitle>
        </CardHeader>
        <CardContent>
          {upcomingBookings.length > 0 ? (
            <div className="space-y-3">
              {upcomingBookings.map((booking) => (
                <div key={booking._id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-50 rounded-lg">
                      <CalendarIcon className="h-4 w-4 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">
                        {new Date(booking.startDate).toLocaleDateString()} - {new Date(booking.endDate).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {booking.tourist.name} &middot; {booking.numberOfDays} days &middot; {booking.groupSize} people
                      </p>
                    </div>
                  </div>
                  <Badge>Confirmed</Badge>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 space-y-2">
              <CalendarIcon className="h-10 w-10 mx-auto text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                No booked dates. Your calendar is free!
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Upcoming Bookings */}
      <Card>
        <CardHeader>
          <CardTitle>Upcoming Confirmed Tours</CardTitle>
        </CardHeader>
        <CardContent>
          {bookingsLoading ? (
            <p className="text-center text-muted-foreground py-8">Loading...</p>
          ) : upcomingBookings.length > 0 ? (
            <div className="space-y-3">
              {upcomingBookings.map((booking) => (
                <div
                  key={booking._id}
                  className="flex items-center justify-between p-4 border border-border rounded-lg"
                >
                  <div className="flex-1">
                    <p className="font-medium">{booking.tourist.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(booking.startDate).toLocaleDateString()} - {new Date(booking.endDate).toLocaleDateString()}
                    </p>
                    {booking.destinations && booking.destinations.length > 0 && (
                      <div className="flex items-center gap-1 mt-1">
                        <MapPin className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                          {booking.destinations.map(d => d.name).join(', ')}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">Rs. {booking.totalPrice?.toLocaleString()}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Users className="h-3 w-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">{booking.groupSize} people</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              No confirmed tours yet
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
