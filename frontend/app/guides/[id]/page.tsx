'use client';

import { useEffect, useState, useContext } from 'react';
import { useParams } from 'next/navigation';
import api from '@/lib/api';
import { AuthContext } from '@/context/AuthContext';
import { NotificationContext } from '@/context/NotificationContext';
import Image from 'next/image';
import Link from 'next/link';
import {
  Star, MapPin, Languages, Calendar, DollarSign, CheckCircle,
  Award, Users, ArrowLeft, MessageCircle, Shield, Loader2, Send
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger, DialogFooter,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import LiveRequestCard from '@/components/booking/live-request-card';
import NegotiationPanel from '@/components/booking/negotiation-panel';
import { ProfileSkeleton } from '@/components/ui/skeleton-cards';

interface Guide {
  _id: string;
  name: string;
  avatar?: string;
  bio?: string;
  rating: number;
  reviewCount: number;
  languages: Array<{ code: string; name: string }>;
  specializations: string[];
  pricePerDay: number;
  experience?: string;
  available: boolean;
  verified: boolean;
  location?: string;
  totalTrips?: number;
  responseTime?: string;
}

interface Review {
  _id: string;
  user: { name: string };
  rating: number;
  comment: string;
  createdAt: string;
}

interface ActiveBooking {
  _id: string;
  status: string;
  offeredPrice: number;
  counterPrice?: number;
  agreedPrice?: number;
  totalPrice: number;
  numberOfDays: number;
  expiresAt?: string;
  negotiationHistory: Array<{
    price: number;
    by: 'tourist' | 'guide';
    message?: string;
    at: string;
  }>;
  guide: { _id: string; name: string; pricePerDay: number };
}

export default function GuideProfilePage() {
  const params = useParams();
  const auth = useContext(AuthContext);
  const [guide, setGuide] = useState<Guide | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  const [bookingStep, setBookingStep] = useState<'details' | 'price' | 'waiting'>(
    'details'
  );
  const [submitting, setSubmitting] = useState(false);
  const [activeBooking, setActiveBooking] = useState<ActiveBooking | null>(null);

  const [bookingData, setBookingData] = useState({
    startDate: '',
    endDate: '',
    groupSize: 1,
    packageType: 'Full Day Adventure',
    specialRequirements: '',
    message: '',
  });

  const [offeredPrice, setOfferedPrice] = useState(0);

  useEffect(() => {
    if (params.id) {
      fetchGuideDetails();
    }
  }, [params.id]);

  // Initialize offered price when guide loads or dates change
  useEffect(() => {
    if (guide && bookingData.startDate && bookingData.endDate) {
      const days = calculateDays();
      setOfferedPrice(days * guide.pricePerDay);
    }
  }, [guide, bookingData.startDate, bookingData.endDate]);

  // Poll active booking for real-time updates
  useEffect(() => {
    if (!activeBooking || !['pending', 'negotiating'].includes(activeBooking.status)) return;

    const interval = setInterval(async () => {
      try {
        const res = await api.get(`/bookings/${activeBooking._id}`);
        setActiveBooking(res.data.data);
      } catch {
        // ignore polling errors
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [activeBooking?._id, activeBooking?.status]);

  const fetchGuideDetails = async () => {
    try {
      const guideRes = await api.get(`/guides/${params.id}`);
      setGuide(guideRes.data.data);

      try {
        const reviewsRes = await api.get(`/reviews/guide/${params.id}`);
        setReviews(reviewsRes.data.data || []);
      } catch {
        setReviews([]);
      }
    } catch (error) {
      console.error('Failed to fetch guide details:', error);
      toast.error('Failed to load guide profile');
    } finally {
      setLoading(false);
    }
  };

  const calculateDays = () => {
    if (!bookingData.startDate || !bookingData.endDate) return 0;
    const start = new Date(bookingData.startDate);
    const end = new Date(bookingData.endDate);
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  };

  const guideTotal = () => {
    if (!guide) return 0;
    return calculateDays() * guide.pricePerDay;
  };

  const handleSendRequest = async () => {
    if (!bookingData.startDate || !bookingData.endDate) {
      toast.error('Please select dates');
      return;
    }
    if (offeredPrice <= 0) {
      toast.error('Please set a valid offer price');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/bookings', {
        guideId: params.id,
        startDate: bookingData.startDate,
        endDate: bookingData.endDate,
        numberOfDays: calculateDays(),
        packageType: bookingData.packageType,
        groupSize: bookingData.groupSize,
        specialRequirements: bookingData.specialRequirements,
        offeredPrice,
        message: bookingData.message,
      });

      setActiveBooking(res.data.data);
      setBookingStep('waiting');
      toast.success('Booking request sent!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to send request');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelBooking = async () => {
    if (!activeBooking) return;
    try {
      await api.put(`/bookings/${activeBooking._id}/cancel`);
      setActiveBooking(null);
      setBookingStep('details');
      setBookingDialogOpen(false);
      toast.success('Booking cancelled');
    } catch {
      toast.error('Failed to cancel booking');
    }
  };

  const handleAcceptPrice = async (price: number) => {
    if (!activeBooking) return;
    try {
      const res = await api.put(`/bookings/${activeBooking._id}/accept-price`);
      setActiveBooking(res.data.data);
      toast.success(`Booking confirmed at Rs. ${price.toLocaleString()}!`);
    } catch {
      toast.error('Failed to accept price');
    }
  };

  const handleReviseOffer = async (newPrice: number, message: string) => {
    if (!activeBooking) return;
    try {
      const res = await api.put(`/bookings/${activeBooking._id}/revise-offer`, {
        price: newPrice,
        message,
      });
      setActiveBooking(res.data.data);
      toast.success('Revised offer sent');
    } catch {
      toast.error('Failed to revise offer');
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-8">
        <ProfileSkeleton />
      </div>
    );
  }

  if (!guide) {
    return <div className="container mx-auto p-8">Guide not found</div>;
  }

  const ratingBreakdown = [
    { stars: 5, count: Math.floor(reviews.length * 0.7), percentage: 70 },
    { stars: 4, count: Math.floor(reviews.length * 0.2), percentage: 20 },
    { stars: 3, count: Math.floor(reviews.length * 0.1), percentage: 10 },
    { stars: 2, count: 0, percentage: 0 },
    { stars: 1, count: 0, percentage: 0 },
  ];

  const days = calculateDays();
  const priceDiff = offeredPrice > 0 && guideTotal() > 0
    ? Math.round(((offeredPrice - guideTotal()) / guideTotal()) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-background">
      {/* Back Button */}
      <div className="container mx-auto px-4 py-4">
        <Link href="/user/guides">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Guides
          </Button>
        </Link>
      </div>

      {/* Profile Header */}
      <div className="bg-gradient-to-b from-primary/5 to-background">
        <div className="container mx-auto px-4 py-12">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Profile Image */}
            <div className="relative">
              <div className="relative h-48 w-48 rounded-full overflow-hidden border-4 border-white shadow-lg">
                <Image
                  src={guide.avatar || '/placeholder.svg'}
                  alt={guide.name}
                  fill
                  className="object-cover"
                />
                {guide.available && (
                  <div className="absolute bottom-4 right-4 h-6 w-6 bg-green-500 rounded-full border-4 border-white"></div>
                )}
              </div>
              {guide.verified && (
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-blue-500 text-white px-3 py-1 rounded-full text-sm">
                  <CheckCircle className="h-4 w-4" />
                  <span>Verified</span>
                </div>
              )}
            </div>

            {/* Profile Info */}
            <div className="flex-1">
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="font-serif text-4xl font-bold mb-2">{guide.name}</h1>
                  {guide.location && (
                    <div className="flex items-center gap-2 text-muted-foreground mb-4">
                      <MapPin className="h-5 w-5" />
                      <span>{guide.location}</span>
                    </div>
                  )}
                </div>
                <Badge
                  variant={guide.available ? 'default' : 'secondary'}
                  className="text-lg py-2 px-4"
                >
                  {guide.available ? 'Available' : 'Busy'}
                </Badge>
              </div>

              <div className="flex items-center gap-6 mb-4">
                <div className="flex items-center gap-2">
                  <Star className="h-6 w-6 fill-yellow-500 text-yellow-500" />
                  <span className="text-2xl font-bold">{guide.rating}</span>
                  <span className="text-muted-foreground">
                    ({guide.reviewCount} reviews)
                  </span>
                </div>
                {guide.totalTrips && (
                  <div className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-muted-foreground" />
                    <span className="font-semibold">{guide.totalTrips}</span>
                    <span className="text-muted-foreground">trips completed</span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 mb-4">
                <Languages className="h-5 w-5 text-muted-foreground" />
                {guide.languages.map((lang) => (
                  <Badge key={lang.code} variant="outline">
                    {lang.name}
                  </Badge>
                ))}
              </div>

              <div className="flex flex-wrap gap-2 mb-6">
                {guide.specializations.map((spec) => (
                  <Badge key={spec} className="text-sm">
                    {spec}
                  </Badge>
                ))}
              </div>

              <div className="flex gap-4 text-sm">
                {guide.experience && (
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-primary" />
                    <span>{guide.experience}</span>
                  </div>
                )}
                {guide.responseTime && (
                  <div className="flex items-center gap-2">
                    <MessageCircle className="h-4 w-4 text-primary" />
                    <span>Responds in {guide.responseTime}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Booking Card - InDrive Style */}
            <Card className="w-full md:w-80 shadow-lg border-2">
              <CardContent className="p-6">
                <div className="text-center mb-4">
                  <p className="text-sm text-muted-foreground mb-1">Guide&apos;s Daily Rate</p>
                  <div className="flex items-baseline justify-center gap-2">
                    <span className="text-4xl font-bold text-primary">
                      Rs. {guide.pricePerDay.toLocaleString()}
                    </span>
                    <span className="text-muted-foreground">/day</span>
                  </div>
                </div>
                <Dialog open={bookingDialogOpen} onOpenChange={(open) => {
                  setBookingDialogOpen(open);
                  if (!open) {
                    if (!activeBooking) {
                      setBookingStep('details');
                    }
                  }
                }}>
                  <DialogTrigger asChild>
                    <Button className="w-full" size="lg" disabled={!guide.available}>
                      {guide.available ? (
                        <>
                          <Send className="h-5 w-5 mr-2" />
                          Hire This Guide
                        </>
                      ) : (
                        'Currently Unavailable'
                      )}
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                    {/* Step 1: Trip Details */}
                    {bookingStep === 'details' && (
                      <>
                        <DialogHeader>
                          <DialogTitle>Hire {guide.name}</DialogTitle>
                          <DialogDescription>
                            Step 1: Tell us about your trip
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="text-sm font-medium">Start Date</label>
                              <Input
                                type="date"
                                value={bookingData.startDate}
                                onChange={(e) =>
                                  setBookingData({ ...bookingData, startDate: e.target.value })
                                }
                                min={new Date().toISOString().split('T')[0]}
                              />
                            </div>
                            <div>
                              <label className="text-sm font-medium">End Date</label>
                              <Input
                                type="date"
                                value={bookingData.endDate}
                                onChange={(e) =>
                                  setBookingData({ ...bookingData, endDate: e.target.value })
                                }
                                min={
                                  bookingData.startDate ||
                                  new Date().toISOString().split('T')[0]
                                }
                              />
                            </div>
                          </div>
                          <div>
                            <label className="text-sm font-medium">Group Size</label>
                            <Input
                              type="number"
                              value={bookingData.groupSize}
                              onChange={(e) =>
                                setBookingData({
                                  ...bookingData,
                                  groupSize: parseInt(e.target.value) || 1,
                                })
                              }
                              min="1"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium">Package Type</label>
                            <select
                              value={bookingData.packageType}
                              onChange={(e) =>
                                setBookingData({ ...bookingData, packageType: e.target.value })
                              }
                              className="w-full px-3 py-2 border rounded-md bg-background"
                            >
                              <option>Half Day Tour</option>
                              <option>Full Day Adventure</option>
                              <option>Multi-Day Expedition</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-sm font-medium">Special Requirements</label>
                            <Textarea
                              value={bookingData.specialRequirements}
                              onChange={(e) =>
                                setBookingData({
                                  ...bookingData,
                                  specialRequirements: e.target.value,
                                })
                              }
                              placeholder="Any special requests or requirements..."
                              rows={2}
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button
                            variant="outline"
                            onClick={() => setBookingDialogOpen(false)}
                          >
                            Cancel
                          </Button>
                          <Button
                            onClick={() => {
                              if (!bookingData.startDate || !bookingData.endDate) {
                                toast.error('Please select dates');
                                return;
                              }
                              setBookingStep('price');
                            }}
                          >
                            Next: Set Your Price
                          </Button>
                        </DialogFooter>
                      </>
                    )}

                    {/* Step 2: Price Proposal */}
                    {bookingStep === 'price' && (
                      <>
                        <DialogHeader>
                          <DialogTitle>Propose Your Price</DialogTitle>
                          <DialogDescription>
                            Set the price you&apos;re willing to pay. The guide can accept, counter, or
                            decline.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-6">
                          {/* Guide rate reference */}
                          <div className="p-4 bg-muted rounded-lg">
                            <div className="flex justify-between mb-1">
                              <span className="text-sm text-muted-foreground">
                                Guide&apos;s rate
                              </span>
                              <span className="font-medium">
                                Rs. {guide.pricePerDay.toLocaleString()}/day
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-muted-foreground">
                                {days} days total
                              </span>
                              <span className="font-bold text-lg">
                                Rs. {guideTotal().toLocaleString()}
                              </span>
                            </div>
                          </div>

                          {/* Price slider */}
                          <div>
                            <div className="flex items-center justify-between mb-3">
                              <label className="text-sm font-medium">Your Offer</label>
                              {priceDiff !== 0 && (
                                <Badge
                                  variant={priceDiff >= 0 ? 'default' : 'secondary'}
                                  className={
                                    priceDiff >= 0
                                      ? 'bg-green-100 text-green-800'
                                      : 'bg-amber-100 text-amber-800'
                                  }
                                >
                                  {priceDiff > 0 ? '+' : ''}
                                  {priceDiff}% vs guide rate
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-4">
                              <span className="text-sm text-muted-foreground whitespace-nowrap">
                                Rs.
                              </span>
                              <Input
                                type="number"
                                value={offeredPrice}
                                onChange={(e) =>
                                  setOfferedPrice(parseInt(e.target.value) || 0)
                                }
                                className="text-2xl font-bold text-center h-14"
                                min={0}
                              />
                            </div>
                            {guideTotal() > 0 && (
                              <Slider
                                value={[offeredPrice]}
                                onValueChange={(v) => setOfferedPrice(v[0])}
                                min={Math.round(guideTotal() * 0.5)}
                                max={Math.round(guideTotal() * 1.5)}
                                step={100}
                                className="mt-4"
                              />
                            )}
                            <div className="flex justify-between text-xs text-muted-foreground mt-1">
                              <span>50% off</span>
                              <span>Guide rate</span>
                              <span>50% above</span>
                            </div>
                          </div>

                          {/* Message */}
                          <div>
                            <label className="text-sm font-medium">
                              Message to Guide (optional)
                            </label>
                            <Textarea
                              value={bookingData.message}
                              onChange={(e) =>
                                setBookingData({ ...bookingData, message: e.target.value })
                              }
                              placeholder="Tell the guide why they should accept your offer..."
                              rows={2}
                            />
                          </div>

                          {/* Summary */}
                          <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                            <div className="flex justify-between mb-2">
                              <span className="text-sm">Trip Duration</span>
                              <span className="font-semibold">{days} days</span>
                            </div>
                            <div className="flex justify-between mb-2">
                              <span className="text-sm">Group Size</span>
                              <span className="font-semibold">
                                {bookingData.groupSize} person(s)
                              </span>
                            </div>
                            <Separator className="my-2" />
                            <div className="flex justify-between">
                              <span className="font-medium">Your Total Offer</span>
                              <span className="text-2xl font-bold text-primary">
                                Rs. {offeredPrice.toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </div>
                        <DialogFooter>
                          <Button
                            variant="outline"
                            onClick={() => setBookingStep('details')}
                          >
                            Back
                          </Button>
                          <Button onClick={handleSendRequest} disabled={submitting}>
                            {submitting ? (
                              <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Sending...
                              </>
                            ) : (
                              <>
                                <Send className="h-4 w-4 mr-2" />
                                Send Request
                              </>
                            )}
                          </Button>
                        </DialogFooter>
                      </>
                    )}

                    {/* Step 3: Waiting / Negotiation */}
                    {bookingStep === 'waiting' && activeBooking && (
                      <>
                        <DialogHeader>
                          <DialogTitle>
                            {activeBooking.status === 'confirmed'
                              ? 'Booking Confirmed!'
                              : 'Live Request Status'}
                          </DialogTitle>
                          <DialogDescription>
                            {activeBooking.status === 'pending' &&
                              'Your request has been sent. Waiting for the guide to respond...'}
                            {activeBooking.status === 'negotiating' &&
                              'The guide has sent a counter offer. Review and respond below.'}
                            {activeBooking.status === 'confirmed' &&
                              'Your booking has been confirmed! Proceed to payment.'}
                            {activeBooking.status === 'declined' &&
                              'Unfortunately, the guide declined your request.'}
                          </DialogDescription>
                        </DialogHeader>

                        <LiveRequestCard
                          status={activeBooking.status}
                          offeredPrice={activeBooking.offeredPrice}
                          counterPrice={activeBooking.counterPrice}
                          agreedPrice={activeBooking.agreedPrice}
                          expiresAt={activeBooking.expiresAt}
                          onCancel={handleCancelBooking}
                          guideName={guide.name}
                        />

                        {activeBooking.negotiationHistory.length > 0 && (
                          <div className="border rounded-lg overflow-hidden">
                            <NegotiationPanel
                              history={activeBooking.negotiationHistory}
                              currentUserRole="tourist"
                              guideRate={guide.pricePerDay}
                              numberOfDays={activeBooking.numberOfDays || days}
                              onAcceptPrice={handleAcceptPrice}
                              status={activeBooking.status}
                            />
                          </div>
                        )}

                        {/* Revise offer section for tourist during negotiation */}
                        {activeBooking.status === 'negotiating' && (
                          <ReviseOfferForm
                            currentPrice={
                              activeBooking.negotiationHistory[
                                activeBooking.negotiationHistory.length - 1
                              ]?.price || offeredPrice
                            }
                            onRevise={handleReviseOffer}
                          />
                        )}

                        {activeBooking.status === 'confirmed' && (
                          <div className="text-center">
                            <Link href="/user/bookings">
                              <Button size="lg">
                                View My Bookings
                              </Button>
                            </Link>
                          </div>
                        )}

                        {['declined', 'expired', 'cancelled'].includes(
                          activeBooking.status
                        ) && (
                          <Button
                            variant="outline"
                            className="w-full"
                            onClick={() => {
                              setActiveBooking(null);
                              setBookingStep('details');
                            }}
                          >
                            Try Again
                          </Button>
                        )}
                      </>
                    )}
                  </DialogContent>
                </Dialog>
                <p className="text-xs text-center text-muted-foreground mt-3">
                  Propose your price - the guide can accept, counter, or decline
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {guide.bio && (
              <div>
                <h2 className="font-serif text-2xl font-bold mb-4">About {guide.name}</h2>
                <p className="text-muted-foreground leading-relaxed">{guide.bio}</p>
              </div>
            )}

            <Separator />

            <div>
              <h2 className="font-serif text-2xl font-bold mb-6">
                Reviews ({reviews.length})
              </h2>

              <div className="grid md:grid-cols-2 gap-8 mb-8">
                <div className="text-center">
                  <div className="text-5xl font-bold mb-2">{guide.rating}</div>
                  <div className="flex justify-center gap-1 mb-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-5 w-5 ${
                          star <= guide.rating
                            ? 'fill-yellow-500 text-yellow-500'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Based on {guide.reviewCount} reviews
                  </p>
                </div>

                <div className="space-y-2">
                  {ratingBreakdown.map((item) => (
                    <div key={item.stars} className="flex items-center gap-3">
                      <span className="text-sm w-8">{item.stars} ★</span>
                      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-yellow-500"
                          style={{ width: `${item.percentage}%` }}
                        ></div>
                      </div>
                      <span className="text-sm w-12 text-right text-muted-foreground">
                        {item.count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {reviews.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">
                    No reviews yet
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <Card key={review._id}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="font-semibold">{review.user.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(review.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                            <span className="font-medium">{review.rating}</span>
                          </div>
                        </div>
                        <p className="text-muted-foreground">{review.comment}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Quick Facts</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Member Since</span>
                  <span className="font-medium">2022</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Trips</span>
                  <span className="font-medium">{guide.totalTrips || 0}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Response Time</span>
                  <span className="font-medium">
                    {guide.responseTime || 'Within 24 hours'}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Languages</span>
                  <span className="font-medium">{guide.languages.length}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Safety & Trust
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Identity Verified</p>
                    <p className="text-sm text-muted-foreground">
                      Government ID confirmed
                    </p>
                  </div>
                </div>
                {guide.verified && (
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Certified Guide</p>
                      <p className="text-sm text-muted-foreground">
                        Licensed by tourism board
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

// Sub-component for tourist to revise their offer
function ReviseOfferForm({
  currentPrice,
  onRevise,
}: {
  currentPrice: number;
  onRevise: (price: number, message: string) => void;
}) {
  const [price, setPrice] = useState(currentPrice);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async () => {
    setSending(true);
    await onRevise(price, message);
    setMessage('');
    setSending(false);
  };

  return (
    <div className="p-4 border rounded-lg bg-muted/30">
      <p className="text-sm font-medium mb-3">Revise Your Offer</p>
      <div className="flex gap-2 mb-2">
        <div className="flex-1">
          <Input
            type="number"
            value={price}
            onChange={(e) => setPrice(parseInt(e.target.value) || 0)}
            placeholder="Your new price"
            className="h-10"
          />
        </div>
      </div>
      <Textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Add a message..."
        rows={2}
        className="mb-2"
      />
      <Button onClick={handleSubmit} disabled={sending} size="sm" className="w-full">
        {sending ? (
          <Loader2 className="h-4 w-4 animate-spin mr-2" />
        ) : (
          <Send className="h-4 w-4 mr-2" />
        )}
        Send Revised Offer
      </Button>
    </div>
  );
}
