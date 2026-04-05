'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { formatNPR } from '@/lib/currency';
import { AdminPortalSkeleton } from '@/components/ui/skeleton-cards';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, ArrowRight, RefreshCw } from 'lucide-react';

interface Stats {
  totalUsers: number;
  totalGuides: number;
  totalTourists: number;
  pendingGuides: number;
  totalDestinations: number;
  pendingDestinations: number;
  totalBookings: number;
  pendingBookings: number;
  totalRevenue: number;
}

interface Booking {
  _id: string;
  destinations?: Array<{ name: string }>;
  user?: { name?: string; email?: string };
  guide?: { name?: string };
  tourist?: { name?: string; email?: string };
  totalPrice: number;
  status: string;
  createdAt: string;
}

interface Guide {
  _id: string;
  name: string;
  email: string;
  verified: boolean;
  createdAt: string;
}

interface UserStatsApi {
  data?: {
    total?: number;
    byRole?: {
      tourists?: number;
      guides?: number;
    };
  };
}

interface DestinationStatsApi {
  data?: {
    total?: number;
    pending?: number;
  };
}

interface BookingStatsApi {
  data?: {
    total?: number;
    pending?: number;
    negotiating?: number;
    revenue?: number;
  };
}

interface ListApi<T> {
  data?: T[];
  total?: number;
  pages?: number;
}

const bookingStatusClass: Record<string, string> = {
  confirmed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  pending: 'bg-amber-100 text-amber-800 border-amber-200',
  completed: 'bg-blue-100 text-blue-800 border-blue-200',
  cancelled: 'bg-red-100 text-red-800 border-red-200',
  negotiating: 'bg-violet-100 text-violet-800 border-violet-200',
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [recentGuides, setRecentGuides] = useState<Guide[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  const fetchDashboardData = useCallback(async (showRefreshing = false) => {
    if (showRefreshing) setRefreshing(true);
    else setLoading(true);
    setErrorMessage('');

    try {
      const [userStatsRes, destinationStatsRes, bookingStatsRes, bookingsRes, guidesRes] = await Promise.allSettled([
        api.get<UserStatsApi>('/auth/users/stats'),
        api.get<DestinationStatsApi>('/destinations/stats'),
        api.get<BookingStatsApi>('/bookings/stats'),
        api.get<ListApi<Booking>>('/bookings?limit=20'),
        api.get<ListApi<Guide>>('/auth/users?role=guide&limit=20'),
      ]);

      const failedCount = [userStatsRes, destinationStatsRes, bookingStatsRes, bookingsRes, guidesRes].filter(
        (res) => res.status === 'rejected'
      ).length;

      if (failedCount === 5) {
        setErrorMessage('Unable to load admin dashboard data. Please try again.');
      } else if (failedCount > 0) {
        setErrorMessage('Some sections could not be loaded. Data may be partial.');
      }

      const userStats = userStatsRes.status === 'fulfilled' ? userStatsRes.value.data.data || {} : {};
      const destinationStats =
        destinationStatsRes.status === 'fulfilled' ? destinationStatsRes.value.data.data || {} : {};
      const bookingStats = bookingStatsRes.status === 'fulfilled' ? bookingStatsRes.value.data.data || {} : {};
      const bookings = bookingsRes.status === 'fulfilled' ? bookingsRes.value.data.data || [] : [];
      const guides = guidesRes.status === 'fulfilled' ? guidesRes.value.data.data || [] : [];

      let pendingGuidesCount = guides.filter((guide) => !guide.verified).length;
      let totalGuidesCount = userStats.byRole?.guides || 0;

      if (!totalGuidesCount && guidesRes.status === 'fulfilled') {
        totalGuidesCount = guidesRes.value.data.total || guides.length;
      }

      if (guidesRes.status === 'fulfilled') {
        const totalPages = guidesRes.value.data.pages ?? 1;
        for (let page = 2; page <= totalPages; page += 1) {
          try {
            const extraGuidesRes = await api.get<ListApi<Guide>>('/auth/users', {
              params: { role: 'guide', limit: 20, page },
            });
            const extraGuides = extraGuidesRes.data.data || [];
            pendingGuidesCount += extraGuides.filter((guide) => !guide.verified).length;
          } catch {
            break;
          }
        }
      }

      setStats({
        totalUsers: userStats.total || 0,
        totalGuides: totalGuidesCount,
        totalTourists: userStats.byRole?.tourists || 0,
        pendingGuides: pendingGuidesCount,
        totalDestinations: destinationStats.total || 0,
        pendingDestinations: destinationStats.pending || 0,
        totalBookings: bookingStats.total || 0,
        pendingBookings: (bookingStats.pending || 0) + (bookingStats.negotiating || 0),
        totalRevenue: bookingStats.revenue || 0,
      });

      setRecentBookings(
        [...bookings]
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 6)
      );

      setRecentGuides(
        [...guides]
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 8)
      );

      setLastRefresh(new Date());
    } catch (error) {
      console.error('Admin dashboard fetch error:', error);
      setErrorMessage('Unable to load admin dashboard data. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const pendingGuideList = useMemo(() => recentGuides.filter((guide) => !guide.verified).slice(0, 5), [recentGuides]);

  if (loading) {
    return <AdminPortalSkeleton />;
  }

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-2xl border border-border bg-card p-5 md:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
            <p className="mt-1 text-sm text-muted-foreground">Platform operations, approvals, and booking health in one place.</p>
            <p className="mt-2 text-xs text-muted-foreground">
              Last updated {lastRefresh ? lastRefresh.toLocaleTimeString() : 'just now'}
            </p>
          </div>

          <Button variant="outline" className="w-fit gap-2" onClick={() => fetchDashboardData(true)} disabled={refreshing}>
            <RefreshCw className={refreshing ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} />
            Refresh data
          </Button>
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
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Users</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{stats?.totalUsers ?? 0}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {(stats?.totalGuides ?? 0).toLocaleString()} guides · {(stats?.totalTourists ?? 0).toLocaleString()} tourists
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Destinations</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{stats?.totalDestinations ?? 0}</p>
            <p className="mt-1 text-xs text-muted-foreground">{stats?.pendingDestinations ?? 0} pending approval</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Bookings</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{stats?.totalBookings ?? 0}</p>
            <p className="mt-1 text-xs text-muted-foreground">{stats?.pendingBookings ?? 0} need attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{formatNPR(stats?.totalRevenue ?? 0)}</p>
            <p className="mt-1 text-xs text-muted-foreground">Total confirmed platform revenue</p>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Link href="/admin/guides">
          <Card className="h-full transition-colors hover:bg-muted/40">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Pending Guide Verification</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold">{stats?.pendingGuides ?? 0}</p>
              <p className="mt-1 text-xs text-muted-foreground">Review new guide accounts</p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/places">
          <Card className="h-full transition-colors hover:bg-muted/40">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Pending Place Approval</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold">{stats?.pendingDestinations ?? 0}</p>
              <p className="mt-1 text-xs text-muted-foreground">Validate destination quality</p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/bookings">
          <Card className="h-full transition-colors hover:bg-muted/40">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Pending Booking Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold">{stats?.pendingBookings ?? 0}</p>
              <p className="mt-1 text-xs text-muted-foreground">Escalations, approvals, or follow-up</p>
            </CardContent>
          </Card>
        </Link>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-base">Latest Bookings</CardTitle>
            <Link href="/admin/bookings">
              <Button variant="outline" size="sm">
                Open bookings
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {recentBookings.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                No recent bookings available.
              </div>
            ) : (
              <div className="space-y-2.5">
                {recentBookings.map((booking) => (
                  <div key={booking._id} className="flex flex-col gap-2 rounded-xl border border-border p-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{booking.destinations?.[0]?.name || 'Tour package'}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {booking.tourist?.name || booking.user?.name || 'Unknown customer'}
                        {booking.guide?.name ? ` • Guide: ${booking.guide.name}` : ''}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <p className="text-sm font-semibold">{formatNPR(booking.totalPrice || 0)}</p>
                      <Badge className={`border capitalize ${bookingStatusClass[booking.status] || 'bg-muted text-foreground border-border'}`}>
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
            <CardTitle className="text-base">New Guide Signups</CardTitle>
          </CardHeader>
          <CardContent>
            {pendingGuideList.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                No pending guide verification.
              </div>
            ) : (
              <div className="space-y-2.5">
                {pendingGuideList.map((guide) => (
                  <div key={guide._id} className="rounded-xl border border-border p-3">
                    <p className="truncate text-sm font-semibold">{guide.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{guide.email}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Joined {new Date(guide.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <Link href="/admin/guides" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              Open guide verification
              <ArrowRight className="h-4 w-4" />
            </Link>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
