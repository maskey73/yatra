'use client';

import { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AuthContext } from '@/context/AuthContext';
import api from '@/lib/api';
import { formatNPR } from '@/lib/currency';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GuidePortalSkeleton } from '@/components/ui/skeleton-cards';
import { AlertCircle, ArrowRight, Calendar, RefreshCw, Star } from 'lucide-react';

interface DashboardStats {
  totalBookings: number;
  pendingBookings: number;
  completedBookings: number;
  totalEarnings: number;
  recentBookings: Array<{
    _id: string;
    tourist?: { name?: string };
    startDate: string;
    endDate: string;
    status: string;
    totalPrice: number;
    agreedPrice?: number;
  }>;
}

interface GuideBooking {
  _id: string;
  tourist?: { _id?: string; name?: string };
  startDate: string;
  endDate: string;
  status: string;
  totalPrice: number;
  agreedPrice?: number;
  createdAt?: string;
}

const statusClass: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800 border-amber-200',
  negotiating: 'bg-violet-100 text-violet-800 border-violet-200',
  confirmed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  completed: 'bg-blue-100 text-blue-800 border-blue-200',
  cancelled: 'bg-red-100 text-red-800 border-red-200',
  declined: 'bg-slate-100 text-slate-700 border-slate-200',
};

const toTimestamp = (value?: string) => {
  if (!value) return Number.NaN;
  const ts = new Date(value).getTime();
  return Number.isFinite(ts) ? ts : Number.NaN;
};

export default function GuideDashboard() {
  const auth = useContext(AuthContext);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [bookings, setBookings] = useState<GuideBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  const fetchDashboardData = useCallback(async (showRefreshing = false) => {
    if (showRefreshing) setRefreshing(true);
    else setLoading(true);
    setErrorMessage('');

    try {
      const [statsResponse, requestsResponse] = await Promise.all([
        api.get('/bookings/guide/stats'),
        api.get('/bookings/my-requests'),
      ]);

      setStats(statsResponse.data.data || null);
      setBookings(requestsResponse.data.data || []);
      setLastRefresh(new Date());
    } catch (error) {
      console.error('Failed to fetch guide stats:', error);
      setBookings([]);
      setErrorMessage('Unable to load guide dashboard right now. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const calculateProfileCompletion = () => {
    if (!auth?.user) return { pct: 0, missing: [] as string[] };

    const checks: Array<[boolean, string]> = [
      [!!auth.user.name, 'Full name'],
      [!!auth.user.email, 'Email'],
      [!!auth.user.avatar, 'Profile photo'],
      [!!auth.user.bio, 'Bio'],
      [!!auth.user.location, 'Location'],
      [!!auth.user.experience, 'Experience'],
      [!!auth.user.pricePerDay, 'Price per day'],
      [!!(auth.user.languages && auth.user.languages.length > 0), 'Languages'],
      [!!(auth.user.specializations && auth.user.specializations.length > 0), 'Specializations'],
      [!!auth.user.phone, 'Phone number'],
    ];

    const missing = checks.filter(([ok]) => !ok).map(([, label]) => label);
    const pct = Math.round(((checks.length - missing.length) / checks.length) * 100);
    return { pct, missing };
  };

  const { pct: profileCompletion, missing: missingFields } = calculateProfileCompletion();

  const pendingRequests = useMemo(
    () =>
      bookings
        .filter((booking) => booking.status === 'pending' || booking.status === 'negotiating')
        .sort((a, b) => {
          const aTs = toTimestamp(a.createdAt);
          const bTs = toTimestamp(b.createdAt);
          const safeA = Number.isFinite(aTs) ? aTs : 0;
          const safeB = Number.isFinite(bTs) ? bTs : 0;
          return safeB - safeA;
        })
        .slice(0, 5),
    [bookings]
  );

  const upcomingTrips = useMemo(
    () => {
      const now = Date.now();
      return bookings
        .filter((booking) => booking.status === 'confirmed')
        .filter((booking) => {
          const endTs = toTimestamp(booking.endDate);
          return Number.isFinite(endTs) ? endTs >= now : true;
        })
        .sort((a, b) => {
          const aTs = toTimestamp(a.startDate);
          const bTs = toTimestamp(b.startDate);
          const safeA = Number.isFinite(aTs) ? aTs : Number.MAX_SAFE_INTEGER;
          const safeB = Number.isFinite(bTs) ? bTs : Number.MAX_SAFE_INTEGER;
          return safeA - safeB;
        })
        .slice(0, 5);
    },
    [bookings]
  );

  const formatDateLabel = (value?: string) => {
    const ts = toTimestamp(value);
    return Number.isFinite(ts) ? new Date(ts).toLocaleDateString() : 'Date TBD';
  };

  if (loading) {
    return <GuidePortalSkeleton />;
  }

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-2xl border border-border bg-card p-5 md:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Guide Dashboard</h1>
            <p className="mt-1 text-sm text-muted-foreground">Focus on requests, upcoming trips, and profile readiness.</p>
            <p className="mt-2 text-xs text-muted-foreground">
              Last updated {lastRefresh ? lastRefresh.toLocaleTimeString() : 'just now'}
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/guide/availability">
              <Button variant="outline">Set availability</Button>
            </Link>
            <Button variant="outline" className="gap-2" onClick={() => fetchDashboardData(true)} disabled={refreshing}>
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
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Earnings</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{formatNPR(stats?.totalEarnings || 0)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Trips</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{stats?.totalBookings || 0}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{stats?.pendingBookings || 0}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Rating</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <p className="text-2xl font-semibold">{(auth?.user?.rating || 0).toFixed(1)}</p>
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{auth?.user?.reviewCount || 0} reviews</p>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-base">Requests To Handle</CardTitle>
            <Link href="/guide/bookings">
              <Button variant="outline" size="sm">
                Open bookings
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {pendingRequests.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                No pending requests right now.
              </div>
            ) : (
              <div className="space-y-2.5">
                {pendingRequests.map((booking) => (
                  <div key={booking._id} className="flex flex-col gap-2 rounded-xl border border-border p-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-semibold">{booking.tourist?.name || 'Traveler'}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDateLabel(booking.startDate)} - {formatDateLabel(booking.endDate)}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <p className="text-sm font-semibold">{formatNPR(booking.agreedPrice || booking.totalPrice || 0)}</p>
                      <Badge className={`border capitalize ${statusClass[booking.status] || 'bg-muted text-foreground border-border'}`}>
                        {booking.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Profile Readiness</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium">Completion</span>
                <span className="text-sm font-semibold text-primary">{profileCompletion}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary" style={{ width: `${profileCompletion}%` }} />
              </div>
            </div>

            {missingFields.length > 0 ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                <p className="text-xs font-medium text-amber-800">Missing details</p>
                <p className="mt-1 text-xs text-amber-700">{missingFields.slice(0, 4).join(', ')}</p>
              </div>
            ) : (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                Profile is complete and ready.
              </div>
            )}

            <Link href="/guide/profile">
              <Button className="w-full">Update profile</Button>
            </Link>
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Upcoming Confirmed Trips</CardTitle>
        </CardHeader>
        <CardContent>
          {upcomingTrips.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
              No upcoming confirmed trips yet.
            </div>
          ) : (
            <div className="space-y-2.5">
              {upcomingTrips.map((booking) => (
                <div key={booking._id} className="flex items-center justify-between rounded-xl border border-border p-3">
                  <div>
                    <p className="text-sm font-semibold">{booking.tourist?.name || 'Traveler'}</p>
                    <p className="text-xs text-muted-foreground">
                      <Calendar className="mr-1 inline h-3.5 w-3.5" />
                      {formatDateLabel(booking.startDate)} - {formatDateLabel(booking.endDate)}
                    </p>
                  </div>
                  <p className="text-sm font-semibold">{formatNPR(booking.agreedPrice || booking.totalPrice || 0)}</p>
                </div>
              ))}
            </div>
          )}

          <Link href="/guide/bookings" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
            Open booking workspace
            <ArrowRight className="h-4 w-4" />
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
