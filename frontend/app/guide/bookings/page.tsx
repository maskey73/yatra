'use client';

import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  CheckCircle, XCircle, Clock, MapPin, Users, Calendar,
  MessageSquare, Send, Loader2, Banknote
} from 'lucide-react';
import { toast } from 'sonner';
import NegotiationPanel from '@/components/booking/negotiation-panel';
import { BookingListSkeleton } from '@/components/ui/skeleton-cards';

interface Booking {
  _id: string;
  tourist: {
    _id: string;
    name: string;
    email: string;
    country?: string;
  };
  startDate: string;
  endDate: string;
  numberOfDays: number;
  packageType: string;
  groupSize: number;
  offeredPrice: number;
  counterPrice?: number;
  agreedPrice?: number;
  totalPrice: number;
  status: string;
  paymentStatus?: string;
  paymentMethod?: string;
  specialRequirements?: string;
  expiresAt?: string;
  negotiationHistory: Array<{
    price: number;
    by: 'tourist' | 'guide';
    message?: string;
    at: string;
  }>;
  destinations: Array<{ name: string; category?: string }>;
  createdAt: string;
  guide?: { pricePerDay?: number };
}

export default function GuideBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [counterOfferBookingId, setCounterOfferBookingId] = useState<string | null>(null);
  const [counterPrice, setCounterPrice] = useState(0);
  const [counterMessage, setCounterMessage] = useState('');
  const [sendingCounter, setSendingCounter] = useState(false);

  const fetchBookings = useCallback(async () => {
    try {
      const response = await api.get('/bookings/my-requests');
      setBookings(response.data.data || []);
    } catch {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  useEffect(() => {
    const hasPending = bookings.some(b => ['pending', 'negotiating'].includes(b.status));
    if (!hasPending) return;
    const interval = setInterval(fetchBookings, 8000);
    return () => clearInterval(interval);
  }, [bookings, fetchBookings]);

  const handleAccept = async (bookingId: string) => {
    try {
      await api.put(`/bookings/${bookingId}/accept`);
      toast.success('Booking accepted!');
      fetchBookings();
    } catch {
      toast.error('Failed to accept booking');
    }
  };

  const handleDecline = async (bookingId: string) => {
    try {
      await api.put(`/bookings/${bookingId}/decline`);
      toast.success('Booking declined');
      fetchBookings();
    } catch {
      toast.error('Failed to decline booking');
    }
  };

  const handleSendCounterOffer = async (bookingId: string) => {
    if (counterPrice <= 0) {
      toast.error('Please enter a valid price');
      return;
    }
    setSendingCounter(true);
    try {
      await api.put(`/bookings/${bookingId}/counter-offer`, {
        price: counterPrice,
        message: counterMessage,
      });
      toast.success('Counter offer sent!');
      setCounterOfferBookingId(null);
      setCounterPrice(0);
      setCounterMessage('');
      fetchBookings();
    } catch {
      toast.error('Failed to send counter offer');
    } finally {
      setSendingCounter(false);
    }
  };

  const handleAcceptPrice = async (bookingId: string) => {
    try {
      await api.put(`/bookings/${bookingId}/accept-price`);
      toast.success('Price accepted! Booking confirmed.');
      fetchBookings();
    } catch {
      toast.error('Failed to accept price');
    }
  };

  const handleConfirmCash = async (bookingId: string) => {
    try {
      await api.post('/payments/confirm-cash', { bookingId });
      toast.success('Cash payment confirmed!');
      fetchBookings();
    } catch {
      toast.error('Failed to confirm payment');
    }
  };

  const filteredBookings = filter === 'all'
    ? bookings
    : bookings.filter(b => {
        if (filter === 'pending') return ['pending', 'negotiating'].includes(b.status);
        return b.status === filter;
      });

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; icon: typeof Clock; color: string }> = {
      pending: { variant: 'secondary', icon: Clock, color: 'text-warning' },
      negotiating: { variant: 'secondary', icon: MessageSquare, color: 'text-info' },
      confirmed: { variant: 'default', icon: CheckCircle, color: 'text-success' },
      completed: { variant: 'outline', icon: CheckCircle, color: 'text-success' },
      declined: { variant: 'destructive', icon: XCircle, color: 'text-destructive' },
      expired: { variant: 'outline', icon: Clock, color: 'text-gray-500' },
    };
    const config = variants[status] || variants.pending;
    const Icon = config.icon;
    return (
      <Badge variant={config.variant} className="capitalize">
        <Icon className={`h-3 w-3 mr-1 ${config.color}`} />
        {status}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-3xl font-bold">My Bookings</h1>
          <p className="text-muted-foreground mt-1">Manage your booking requests</p>
        </div>
        <BookingListSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">My Bookings</h1>
        <p className="text-muted-foreground mt-1">Manage your booking requests</p>
      </div>

      <Tabs defaultValue="all" onValueChange={(v) => setFilter(v)}>
        <TabsList>
          <TabsTrigger value="all">All ({bookings.length})</TabsTrigger>
          <TabsTrigger value="pending">
            Pending ({bookings.filter(b => ['pending', 'negotiating'].includes(b.status)).length})
          </TabsTrigger>
          <TabsTrigger value="confirmed">Confirmed</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
        </TabsList>

        <TabsContent value={filter} className="mt-6">
          {filteredBookings.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">No {filter !== 'all' ? filter : ''} bookings</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredBookings.map((booking) => (
                <Card
                  key={booking._id}
                  className={['pending', 'negotiating'].includes(booking.status) ? 'border-primary/30 shadow-md' : ''}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          {booking.tourist.name}
                          {['pending', 'negotiating'].includes(booking.status) && (
                            <span className="relative flex h-3 w-3">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
                            </span>
                          )}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                          {booking.tourist.email} {booking.tourist.country && `- ${booking.tourist.country}`}
                        </p>
                      </div>
                      {getStatusBadge(booking.status)}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {new Date(booking.startDate).toLocaleDateString()} - {new Date(booking.endDate).toLocaleDateString()}
                        </span>
                        <Badge variant="outline">{booking.numberOfDays} days</Badge>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span>Group size: {booking.groupSize}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span>Package: {booking.packageType}</span>
                    </div>

                    {booking.destinations && booking.destinations.length > 0 && (
                      <div>
                        <p className="text-sm font-medium mb-2">Destinations:</p>
                        <div className="flex flex-wrap gap-2">
                          {booking.destinations.map((dest, idx) => (
                            <Badge key={idx} variant="secondary">{dest.name}</Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {booking.specialRequirements && (
                      <div>
                        <p className="text-sm font-medium mb-1">Special Requirements:</p>
                        <p className="text-sm text-muted-foreground">{booking.specialRequirements}</p>
                      </div>
                    )}

                    {/* Price negotiation display */}
                    <div className="p-4 bg-muted/50 rounded-lg">
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div>
                          <p className="text-xs text-muted-foreground">Tourist Offer</p>
                          <p className="text-lg font-bold">Rs. {booking.offeredPrice?.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Your Counter</p>
                          <p className="text-lg font-bold">
                            {booking.counterPrice ? `Rs. ${booking.counterPrice.toLocaleString()}` : '--'}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">{booking.agreedPrice ? 'Agreed' : 'Total'}</p>
                          <p className="text-lg font-bold text-primary">
                            Rs. {(booking.agreedPrice || booking.totalPrice)?.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Negotiation history */}
                    {booking.negotiationHistory && booking.negotiationHistory.length > 1 && (
                      <div className="border rounded-lg overflow-hidden">
                        <NegotiationPanel
                          history={booking.negotiationHistory}
                          currentUserRole="guide"
                          guideRate={booking.guide?.pricePerDay || 0}
                          numberOfDays={booking.numberOfDays}
                          onAcceptPrice={() => handleAcceptPrice(booking._id)}
                          status={booking.status}
                        />
                      </div>
                    )}

                    {/* Counter offer form */}
                    {counterOfferBookingId === booking._id && (
                      <div className="p-4 border-2 border-primary/20 rounded-lg bg-primary/5">
                        <p className="text-sm font-medium mb-3 flex items-center gap-2">
                          <Banknote className="h-4 w-4" />
                          Send Counter Offer
                        </p>
                        <div className="space-y-3">
                          <div>
                            <label className="text-xs text-muted-foreground">Your price (Rs.)</label>
                            <Input
                              type="number"
                              value={counterPrice}
                              onChange={(e) => setCounterPrice(parseInt(e.target.value) || 0)}
                              placeholder="Enter your price"
                              className="h-12 text-lg font-bold"
                            />
                          </div>
                          <Textarea
                            value={counterMessage}
                            onChange={(e) => setCounterMessage(e.target.value)}
                            placeholder="Add a message explaining your counter offer..."
                            rows={2}
                          />
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => setCounterOfferBookingId(null)} className="flex-1">
                              Cancel
                            </Button>
                            <Button size="sm" onClick={() => handleSendCounterOffer(booking._id)} disabled={sendingCounter} className="flex-1">
                              {sendingCounter ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
                              Send Counter
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Payment status for confirmed bookings */}
                    {booking.status === 'confirmed' && (
                      <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                        <div className="flex items-center gap-2 text-sm">
                          <Banknote className="h-4 w-4" />
                          <span className="font-medium">Payment:</span>
                          {booking.paymentStatus === 'paid' ? (
                            <Badge className="bg-success/10 text-success border-success/20">✓ Paid</Badge>
                          ) : booking.paymentMethod === 'cash' ? (
                            <Badge className="bg-info/10 text-info border-info/20">Cash - Pending</Badge>
                          ) : (
                            <Badge className="bg-warning/10 text-warning border-warning/20">Awaiting Payment</Badge>
                          )}
                        </div>
                        {booking.paymentMethod === 'cash' && booking.paymentStatus !== 'paid' && (
                          <Button size="sm" className="bg-success hover:bg-success/90 text-success-foreground" onClick={() => handleConfirmCash(booking._id)}>
                            <Banknote className="h-4 w-4 mr-1" /> Confirm Cash Received
                          </Button>
                        )}
                      </div>
                    )}

                    {/* Action buttons */}
                    <div className="flex items-center justify-between pt-4 border-t">
                      <div>
                        <p className="text-2xl font-bold">Rs. {(booking.agreedPrice || booking.totalPrice)?.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">{booking.agreedPrice ? 'Agreed price' : 'Offered price'}</p>
                      </div>

                      {['pending', 'negotiating'].includes(booking.status) && (
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => handleDecline(booking._id)}>
                            <XCircle className="h-4 w-4 mr-1" /> Decline
                          </Button>
                          {counterOfferBookingId !== booking._id && (
                            <Button variant="secondary" size="sm" onClick={() => {
                              setCounterOfferBookingId(booking._id);
                              setCounterPrice(booking.offeredPrice);
                            }}>
                              <MessageSquare className="h-4 w-4 mr-1" /> Counter
                            </Button>
                          )}
                          <Button size="sm" onClick={() => handleAccept(booking._id)}>
                            <CheckCircle className="h-4 w-4 mr-1" /> Accept
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
