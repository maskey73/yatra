'use client';

import { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AuthContext } from '@/context/AuthContext';
import api from '@/lib/api';
import { formatNPR } from '@/lib/currency';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { UserPortalSkeleton } from '@/components/ui/skeleton-cards';
import { AlertCircle, ArrowRight, Calendar, Clock3, Heart, RefreshCw, Route, Wallet } from 'lucide-react';

interface Booking {
  _id: string;
  status: string;
  startDate?: string;
  endDate?: string;
  totalPrice?: number;
  destinations?: Array<{ _id: string; name: string }>;
  guide?: { name?: string };
}

interface ApiListResponse<T> {
  data?: T[];
}

interface WishlistResponse {
  data?: {
    destinations?: Array<{ _id: string }>;
  };
}

interface DashboardStats {
  upcomingTrips: number;
  activeNegotiations: number;
  completedTrips: number;
  savedPlaces: number;
  totalCompletedSpend: number;
}

const ACTIVE_BOOKING_STATUSES = new Set(['pending', 'negotiating', 'confirmed']);

const statusBadgeClass: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800 border-amber-200',
  negotiating: 'bg-violet-100 text-violet-800 border-violet-200',
  confirmed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  completed: 'bg-blue-100 text-blue-800 border-blue-200',
  cancelled: 'bg-red-100 text-red-800 border-red-200',
};

const isValidDate = (value?: string) => {
  if (!value) return false;
  return !Number.isNaN(new Date(value).getTime());
};

export default function UserDashboard() {
  const auth = useContext(AuthContext);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    upcomingTrips: 0,
    activeNegotiations: 0,
    completedTrips: 0,
    savedPlaces: 0,
    totalCompletedSpend: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchDashboardData = useCallback(
    async (showRefreshing = false) => {
      if (showRefreshing) setRefreshing(true);
      else setLoading(true);

      setErrorMessage('');

      try {
        const [bookingsRes, wishlistRes] = await Promise.allSettled([
          api.get<ApiListResponse<Booking>>('/bookings/my-bookings'),
          api.get<WishlistResponse>('/wishlist'),
        ]);

        let bookingsData: Booking[] = [];
        if (bookingsRes.status === 'fulfilled') {
          bookingsData = bookingsRes.value.data.data || [];
          setBookings(bookingsData);
        } else {
          setBookings([]);
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const upcomingTrips = bookingsData.filter((booking) => {
          if (!ACTIVE_BOOKING_STATUSES.has(booking.status)) return false;
          if (!isValidDate(booking.endDate)) return true;
          return new Date(booking.endDate as string) >= today;
        }).length;

        const activeNegotiations = bookingsData.filter((booking) => booking.status === 'negotiating').length;
        const completedTrips = bookingsData.filter((booking) => booking.status === 'completed').length;
        const totalCompletedSpend = bookingsData
          .filter((booking) => booking.status === 'completed')
          .reduce((sum, booking) => sum + (booking.totalPrice || 0), 0);

        let savedPlaces = auth?.user?.stats?.pinsCreated || 0;
        if (wishlistRes.status === 'fulfilled') {
          savedPlaces = wishlistRes.value.data.data?.destinations?.length || 0;
        }

        if (bookingsRes.status === 'rejected' && wishlistRes.status === 'rejected') {
          setErrorMessage('Unable to load dashboard data right now. Please try again.');
        } else if (bookingsRes.status === 'rejected' || wishlistRes.status === 'rejected') {
          setErrorMessage('Some data could not be loaded. Refresh to try again.');
        }

        setStats({
          upcomingTrips,
          activeNegotiations,
          completedTrips,
          savedPlaces,
          totalCompletedSpend,
        });

        setLastUpdated(new Date());
      } catch (error) {
        console.error('Failed to fetch user dashboard data:', error);
        setErrorMessage('Unable to load dashboard data right now. Please try again.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [auth?.user?.stats?.pinsCreated]
  );

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const activeBookings = useMemo(
    () =>
      bookings
        .filter((booking) => ACTIVE_BOOKING_STATUSES.has(booking.status))
        .sort((a, b) => {
          const aTime = isValidDate(a.startDate) ? new Date(a.startDate as string).getTime() : Number.MAX_SAFE_INTEGER;
          const bTime = isValidDate(b.startDate) ? new Date(b.startDate as string).getTime() : Number.MAX_SAFE_INTEGER;
          return aTime - bTime;
        })
        .slice(0, 5),
    [bookings]
  );

  if (loading) {
    return <UserPortalSkeleton />;
  }

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-2xl border border-border bg-card p-5 md:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Trip Dashboard</h1>
            <p className="mt-1 text-sm text-muted-foreground">Focus only on what needs action for your next trip.</p>
            <p className="mt-2 text-xs text-muted-foreground">
              Last updated {lastUpdated ? lastUpdated.toLocaleTimeString() : 'just now'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link href="/user/trips">
              <Button className="gap-2">
                <Route className="h-4 w-4" />
                Open Trips
              </Button>
            </Link>
            <Button variant="outline" onClick={() => fetchDashboardData(true)} disabled={refreshing} className="gap-2">
              <RefreshCw className={refreshing ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} />
              Refresh
            </Button>
          </div>
        </div>
      </section>

      {errorMessage ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        </div>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Upcoming Trips</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{stats.upcomingTrips}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Negotiations</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{stats.activeNegotiations}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Completed Trips</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{stats.completedTrips}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Saved Places</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{stats.savedPlaces}</p>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">Active Bookings</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">Your current trips and requests</p>
            </div>
            <Link href="/user/bookings">
              <Button size="sm" variant="outline">
                View all
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {activeBookings.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                No active bookings right now.
              </div>
            ) : (
              <div className="space-y-3">
                {activeBookings.map((booking) => (
                  <div key={booking._id} className="flex flex-col gap-3 rounded-xl border border-border p-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {booking.destinations?.[0]?.name || 'Trip request'}
                      </p>
                      <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {booking.startDate ? new Date(booking.startDate).toLocaleDateString() : 'Date pending'}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Wallet className="h-3.5 w-3.5" />
                          {formatNPR(booking.totalPrice || 0)}
                        </span>
                      </div>
                    </div>

                    <Badge className={`w-fit border capitalize ${statusBadgeClass[booking.status] ?? 'bg-muted text-foreground border-border'}`}>
                      {booking.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Priority Actions</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">Only high-value tasks</p>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/user/explore" className="block rounded-xl border border-border p-3 transition-colors hover:bg-muted/40">
              <p className="text-sm font-semibold">Find destinations</p>
              <p className="mt-1 text-xs text-muted-foreground">Discover new places based on your trip plan.</p>
            </Link>

            <Link href="/user/bookings" className="block rounded-xl border border-border p-3 transition-colors hover:bg-muted/40">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold">Respond to negotiations</p>
                  <p className="mt-1 text-xs text-muted-foreground">Keep pricing conversations moving.</p>
                </div>
                {stats.activeNegotiations > 0 ? (
                  <Badge className="border-amber-200 bg-amber-100 text-amber-800">{stats.activeNegotiations}</Badge>
                ) : null}
              </div>
            </Link>

            <Link href="/user/wishlist" className="block rounded-xl border border-border p-3 transition-colors hover:bg-muted/40">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold">Review saved places</p>
                  <p className="mt-1 text-xs text-muted-foreground">Shortlist your next stop.</p>
                </div>
                <Heart className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Travel Spend</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{formatNPR(stats.totalCompletedSpend)}</p>
            <p className="mt-1 text-xs text-muted-foreground">Total across completed trips</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Booking Response Time</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-semibold">
                {stats.activeNegotiations > 0 ? 'Action needed' : 'On track'}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">Keep responses fast for better confirmations.</p>
            </div>
            <Clock3 className="h-8 w-8 text-muted-foreground" />
          </CardContent>
        </Card>
      </section>

      <div>
        <Link href="/user/bookings" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
          Open bookings workspace
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
