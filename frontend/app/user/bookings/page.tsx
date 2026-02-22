'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import Image from 'next/image';
import Link from 'next/link';
import { Calendar, MapPin, Users, DollarSign, X, Star, MessageCircle, CreditCard, Loader2, Banknote } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { formatNPR } from '@/lib/currency';

interface Booking {
  _id: string;
  guide: {
    _id: string;
    name: string;
    avatar?: string;
    rating: number;
  };
  destinations: Array<{
    _id: string;
    name: string;
    images: string[];
  }>;
  startDate: string;
  endDate: string;
  numberOfDays: number;
  packageType: string;
  groupSize: number;
  totalPrice: number;
  offeredPrice?: number;
  counterPrice?: number;
  agreedPrice?: number;
  status: string;
  paymentStatus?: string;
  paymentMethod?: string;
  paymentTransactionId?: string;
  specialRequirements?: string;
  expiresAt?: string;
  negotiationHistory?: Array<{
    price: number;
    by: string;
    message?: string;
    at: string;
  }>;
  createdAt: string;
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [payingBookingId, setPayingBookingId] = useState<string | null>(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await api.get('/bookings/my-bookings');
      setBookings(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch bookings:', error);
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async () => {
    if (!selectedBooking || !cancelReason) {
      toast.error('Please provide a cancellation reason');
      return;
    }

    try {
      await api.put(`/bookings/${selectedBooking._id}/cancel`, {
        cancellationReason: cancelReason,
      });
      toast.success('Booking cancelled successfully');
      setCancelDialogOpen(false);
      setCancelReason('');
      setSelectedBooking(null);
      fetchBookings();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to cancel booking');
    }
  };

  const handleSubmitReview = async () => {
    if (!selectedBooking) return;

    try {
      await api.post(`/bookings/${selectedBooking._id}/review`, {
        rating: reviewRating,
        comment: reviewComment,
      });
      toast.success('Review submitted successfully');
      setReviewDialogOpen(false);
      setReviewRating(5);
      setReviewComment('');
      setSelectedBooking(null);
      fetchBookings();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to submit review');
    }
  };

  const handlePayment = async (bookingId: string) => {
    setPayingBookingId(bookingId);
    try {
      const response = await api.post('/payments/initiate', { bookingId });
      const { payment_url, formData } = response.data.data;

      // eSewa requires a form POST submission
      const form = document.createElement('form');
      form.method = 'POST';
      form.action = payment_url;

      Object.entries(formData).forEach(([key, value]) => {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = key;
        input.value = String(value);
        form.appendChild(input);
      });

      document.body.appendChild(form);
      form.submit();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to initiate payment');
      setPayingBookingId(null);
    }
  };

  const handleCashPayment = async (bookingId: string) => {
    setPayingBookingId(bookingId);
    try {
      await api.post('/payments/cash', { bookingId });
      toast.success('Cash payment selected! Please pay the guide directly.');
      fetchBookings();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to select cash payment');
    } finally {
      setPayingBookingId(null);
    }
  };

  const getPaymentBadge = (booking: Booking) => {
    if (booking.paymentStatus === 'paid') {
      return <Badge className="bg-green-100 text-green-700 border-green-200">✓ Paid</Badge>;
    }
    if (booking.paymentStatus === 'refunded') {
      return <Badge className="bg-orange-100 text-orange-700 border-orange-200">Refunded</Badge>;
    }
    if (booking.status === 'confirmed' && booking.paymentMethod === 'cash') {
      return <Badge className="bg-blue-100 text-blue-700 border-blue-200">Cash - Awaiting Confirmation</Badge>;
    }
    if (booking.status === 'confirmed') {
      return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">Payment Pending</Badge>;
    }
    return null;
  };

  const getStatusBadge = (status: string) => {
    const variants: { [key: string]: any } = {
      pending: { variant: 'secondary', label: 'Pending' },
      negotiating: { variant: 'secondary', label: '🔄 Negotiating', className: 'bg-amber-100 text-amber-700 border-amber-200' },
      confirmed: { variant: 'default', label: 'Confirmed' },
      completed: { variant: 'outline', label: 'Completed' },
      cancelled: { variant: 'destructive', label: 'Cancelled' },
      declined: { variant: 'destructive', label: 'Declined' },
      expired: { variant: 'destructive', label: 'Expired', className: 'bg-gray-100 text-gray-600 border-gray-200' },
    };
    const config = variants[status] || variants.pending;
    return <Badge variant={config.variant} className={config.className}>{config.label}</Badge>;
  };

  const upcomingBookings = bookings.filter(
    (b) => ['pending', 'negotiating', 'confirmed'].includes(b.status)
  );
  const pastBookings = bookings.filter(
    (b) => b.status === 'completed'
  );
  const cancelledBookings = bookings.filter((b) => ['cancelled', 'declined', 'expired'].includes(b.status));

  const BookingCard = ({ booking }: { booking: Booking }) => (
    <Card key={booking._id}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="relative h-12 w-12 overflow-hidden rounded-full">
              <Image
                src={booking.guide.avatar || '/placeholder.svg'}
                alt={booking.guide.name}
                fill
                className="object-cover"
              />
            </div>
            <div>
              <CardTitle className="text-lg">{booking.guide.name}</CardTitle>
              <div className="flex items-center gap-1 mt-1">
                <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                <span className="text-sm text-muted-foreground">{booking.guide.rating}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            {getStatusBadge(booking.status)}
            {getPaymentBadge(booking)}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Dates */}
        <div className="flex items-center gap-2 text-sm">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span>
            {new Date(booking.startDate).toLocaleDateString()} - {new Date(booking.endDate).toLocaleDateString()}
          </span>
          <Badge variant="outline">{booking.numberOfDays} days</Badge>
        </div>

        {/* Package & Group */}
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span>{booking.packageType}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span>{booking.groupSize} people</span>
          </div>
        </div>

        {/* Destinations */}
        {booking.destinations && booking.destinations.length > 0 && (
          <div>
            <p className="text-sm font-medium mb-2">Destinations:</p>
            <div className="flex flex-wrap gap-2">
              {booking.destinations.map((dest) => (
                <Badge key={dest._id} variant="secondary">
                  {dest.name}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Special Requirements */}
        {booking.specialRequirements && (
          <div>
            <p className="text-sm font-medium mb-1">Special Requirements:</p>
            <p className="text-sm text-muted-foreground">{booking.specialRequirements}</p>
          </div>
        )}

        {/* Negotiation Info */}
        {booking.status === 'negotiating' && booking.negotiationHistory && booking.negotiationHistory.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 space-y-1">
            <p className="text-sm font-medium text-amber-800">Price Negotiation</p>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Your offer:</span>
              <span className="font-medium">{formatNPR(booking.offeredPrice || 0)}</span>
            </div>
            {booking.counterPrice && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Guide&apos;s counter:</span>
                <span className="font-medium text-amber-700">{formatNPR(booking.counterPrice)}</span>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="pt-4 border-t flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1">
              <span className="text-2xl font-bold">{formatNPR(booking.agreedPrice || booking.totalPrice)}</span>
            </div>
            <p className="text-xs text-muted-foreground">
              {booking.agreedPrice ? 'Agreed price' : booking.status === 'negotiating' ? 'Current offer' : 'Total amount'}
            </p>
          </div>

          <div className="flex gap-2 flex-wrap justify-end">
            {booking.status === 'confirmed' && booking.paymentStatus !== 'paid' && booking.paymentMethod !== 'cash' && (
              <>
                <Button
                  size="sm"
                  className="bg-purple-600 hover:bg-purple-700"
                  onClick={() => handlePayment(booking._id)}
                  disabled={payingBookingId === booking._id}
                >
                  {payingBookingId === booking._id ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <CreditCard className="h-4 w-4 mr-2" />
                  )}
                  Pay with eSewa
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleCashPayment(booking._id)}
                  disabled={payingBookingId === booking._id}
                >
                  <Banknote className="h-4 w-4 mr-2" />
                  Pay by Cash
                </Button>
              </>
            )}
            {booking.status === 'negotiating' && booking.counterPrice && (
              <Button
                size="sm"
                onClick={async () => {
                  try {
                    await api.put(`/bookings/${booking._id}/accept-price`);
                    toast.success('Price accepted! Booking confirmed.');
                    fetchBookings();
                  } catch (error: any) {
                    toast.error(error.response?.data?.message || 'Failed to accept price');
                  }
                }}
              >
                Accept {formatNPR(booking.counterPrice)}
              </Button>
            )}
            {['pending', 'negotiating'].includes(booking.status) && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  setSelectedBooking(booking);
                  setCancelDialogOpen(true);
                }}
              >
                Cancel
              </Button>
            )}
            {booking.status === 'confirmed' && new Date(booking.startDate) > new Date() && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  setSelectedBooking(booking);
                  setCancelDialogOpen(true);
                }}
              >
                Cancel Booking
              </Button>
            )}
            {booking.status === 'completed' && (
              <Button
                size="sm"
                onClick={() => {
                  setSelectedBooking(booking);
                  setReviewDialogOpen(true);
                }}
              >
                <Star className="h-4 w-4 mr-2" />
                Leave Review
              </Button>
            )}
            <Link href={`/guides/${booking.guide._id}`}>
              <Button variant="outline" size="sm">
                View Guide
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return <div>Loading bookings...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-serif text-3xl font-bold">My Bookings</h1>
        <p className="text-muted-foreground mt-1">Manage your tour bookings</p>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="upcoming">
        <TabsList>
          <TabsTrigger value="upcoming">
            Upcoming ({upcomingBookings.length})
          </TabsTrigger>
          <TabsTrigger value="past">
            Past ({pastBookings.length})
          </TabsTrigger>
          <TabsTrigger value="cancelled">
            Cancelled ({cancelledBookings.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="mt-6">
          {upcomingBookings.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="font-medium">No upcoming bookings</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Browse places and find a guide to start your adventure!
                </p>
                <Link href="/user/places">
                  <Button className="mt-4">Explore Places</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {upcomingBookings.map((booking) => (
                <BookingCard key={booking._id} booking={booking} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="past" className="mt-6">
          {pastBookings.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">No past bookings</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {pastBookings.map((booking) => (
                <BookingCard key={booking._id} booking={booking} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="cancelled" className="mt-6">
          {cancelledBookings.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">No cancelled bookings</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {cancelledBookings.map((booking) => (
                <BookingCard key={booking._id} booking={booking} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Cancel Dialog */}
      <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Booking</DialogTitle>
            <DialogDescription>
              Please provide a reason for cancellation. This helps us improve our service.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="Reason for cancellation..."
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            rows={4}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelDialogOpen(false)}>
              Keep Booking
            </Button>
            <Button variant="destructive" onClick={handleCancelBooking}>
              Cancel Booking
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Review Dialog */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Leave a Review</DialogTitle>
            <DialogDescription>
              Share your experience with {selectedBooking?.guide.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Rating</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setReviewRating(star)}
                    className="focus:outline-none"
                  >
                    <Star
                      className={`h-8 w-8 ${
                        star <= reviewRating
                          ? 'fill-yellow-500 text-yellow-500'
                          : 'text-gray-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Comment</label>
              <Textarea
                placeholder="Share your experience..."
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmitReview}>Submit Review</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
