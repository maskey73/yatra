'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, MapPin, BookOpen, DollarSign, TrendingUp, Clock } from 'lucide-react';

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
  recentActivity: Array<{
    type: string;
    message: string;
    timestamp: string;
  }>;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [users, destinations, bookings] = await Promise.all([
        api.get('/auth/users/stats'),
        api.get('/destinations/stats'),
        api.get('/bookings/stats'),
      ]);

      setStats({
        totalUsers: users.data.data?.totalUsers || 0,
        totalGuides: users.data.data?.totalGuides || 0,
        totalTourists: users.data.data?.totalTourists || 0,
        pendingGuides: users.data.data?.pendingGuides || 0,
        totalDestinations: destinations.data.data?.total || 0,
        pendingDestinations: destinations.data.data?.pending || 0,
        totalBookings: bookings.data.data?.total || 0,
        pendingBookings: bookings.data.data?.pending || 0,
        totalRevenue: bookings.data.data?.revenue || 0,
        recentActivity: [],
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Loading dashboard...</div>;
  }

  const statCards = [
    {
      title: 'Total Users',
      value: stats?.totalUsers || 0,
      subtitle: `${stats?.totalGuides || 0} guides, ${stats?.totalTourists || 0} tourists`,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Total Destinations',
      value: stats?.totalDestinations || 0,
      subtitle: `${stats?.pendingDestinations || 0} pending approval`,
      icon: MapPin,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Total Bookings',
      value: stats?.totalBookings || 0,
      subtitle: `${stats?.pendingBookings || 0} pending`,
      icon: BookOpen,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      title: 'Total Revenue',
      value: `$${stats?.totalRevenue || 0}`,
      subtitle: 'Platform earnings',
      icon: DollarSign,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-foreground">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-1">Manage the Yatra platform</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                  <div className={`${stat.bgColor} p-2 rounded-lg`}>
                    <Icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                </div>
                <div>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-xs text-muted-foreground mt-1">{stat.subtitle}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="hover:shadow-lg transition-shadow cursor-pointer">
          <CardContent className="p-6 text-center">
            <Clock className="h-8 w-8 mx-auto mb-3 text-orange-600" />
            <p className="font-medium">Pending Guides</p>
            <p className="text-2xl font-bold mt-2">{stats?.pendingGuides || 0}</p>
            <p className="text-xs text-muted-foreground mt-1">Need verification</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer">
          <CardContent className="p-6 text-center">
            <MapPin className="h-8 w-8 mx-auto mb-3 text-green-600" />
            <p className="font-medium">Pending Places</p>
            <p className="text-2xl font-bold mt-2">{stats?.pendingDestinations || 0}</p>
            <p className="text-xs text-muted-foreground mt-1">Need approval</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer">
          <CardContent className="p-6 text-center">
            <BookOpen className="h-8 w-8 mx-auto mb-3 text-purple-600" />
            <p className="font-medium">Pending Bookings</p>
            <p className="text-2xl font-bold mt-2">{stats?.pendingBookings || 0}</p>
            <p className="text-xs text-muted-foreground mt-1">Awaiting guides</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <p>No recent activity</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
