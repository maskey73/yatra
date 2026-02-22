'use client';

import { useEffect, useState, useContext } from 'react';
import { AuthContext } from '@/context/AuthContext';
import api from '@/lib/api';
import { formatNPR } from '@/lib/currency';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer, cardHover, scaleIn } from '@/lib/animations';
import { MapPin, Calendar, Star, Heart, ChevronRight, TrendingUp, Compass } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

interface Destination {
  _id: string;
  name: string;
  category: string;
  images: string[];
  rating: number;
  location: { address: string };
  shortDescription?: string;
}

interface Guide {
  _id: string;
  name: string;
  avatar?: string;
  rating: number;
  reviewCount: number;
  languages: Array<{ code: string; name: string }>;
  specializations: string[];
  pricePerDay: number;
}

export default function UserDashboard() {
  const auth = useContext(AuthContext);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [guides, setGuides] = useState<Guide[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [destRes, guidesRes] = await Promise.all([
        api.get('/destinations?limit=4'),
        api.get('/guides?limit=3'),
      ]);
      setDestinations(destRes.data.data || []);
      setGuides(guidesRes.data.data || []);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const userStats = auth?.user?.stats || { placesVisited: 0, pinsCreated: 0, upcomingTrips: 0 };

  const stats = [
    { label: 'Places Visited', value: userStats.placesVisited, icon: MapPin, gradient: 'from-blue-500 to-blue-600' },
    { label: 'Saved Places', value: userStats.pinsCreated, icon: Heart, gradient: 'from-pink-500 to-rose-600' },
    { label: 'Upcoming Trips', value: userStats.upcomingTrips, icon: Calendar, gradient: 'from-emerald-500 to-green-600' },
  ];

  if (loading) {
    return (
      <div className="space-y-8">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 bg-muted animate-pulse rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      {/* Welcome Hero */}
      <motion.div
        variants={fadeInUp}
        custom={0}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary/90 to-primary p-8 text-white"
      >
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-72 h-72 bg-white rounded-full -translate-y-1/2 translate-x-1/3" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full translate-y-1/2 -translate-x-1/4" />
        </div>
        <div className="relative z-10">
          <motion.p
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="text-white/80 text-sm font-medium"
          >
            Namaste! Welcome back
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="font-serif text-3xl md:text-4xl font-bold mt-1"
          >
            {auth?.user?.name} 🙏
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mt-2 text-white/80 max-w-lg"
          >
            Ready to explore the beauty of Nepal? Discover new destinations, connect with local guides, and plan your next adventure.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-4 flex gap-3"
          >
            <Link href="/user/explore">
              <Button variant="secondary" className="gap-2">
                <Compass className="h-4 w-4" />
                Explore Map
              </Button>
            </Link>
            <Link href="/user/places">
              <Button variant="outline" className="gap-2 bg-white/10 border-white/30 text-white hover:bg-white/20">
                Browse Places
              </Button>
            </Link>
          </motion.div>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div variants={fadeInUp} custom={1} className="grid gap-4 md:grid-cols-3">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              variants={scaleIn}
              custom={i}
              whileHover={{ scale: 1.03, y: -4 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              <Card className="overflow-hidden">
                <CardContent className="p-6 relative">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                      <motion.p
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.3 + i * 0.1, type: 'spring' }}
                        className="text-3xl font-bold mt-2"
                      >
                        {stat.value}
                      </motion.p>
                    </div>
                    <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.gradient} shadow-lg`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Quick Actions */}
      <motion.div variants={fadeInUp} custom={2} className="grid md:grid-cols-2 gap-4">
        <motion.div whileHover={{ scale: 1.02, y: -4 }} whileTap={{ scale: 0.98 }}>
          <Card className="bg-gradient-to-br from-primary/5 via-primary/10 to-primary/5 border-primary/20 hover:shadow-xl transition-all duration-300 cursor-pointer group">
            <Link href="/user/explore">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="p-4 rounded-2xl bg-primary/10"
                  >
                    <MapPin className="h-8 w-8 text-primary" />
                  </motion.div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">Explore Interactive Map</h3>
                    <p className="text-sm text-muted-foreground mt-1">Find attractions near any location</p>
                  </div>
                  <ChevronRight className="h-6 w-6 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                </div>
              </CardContent>
            </Link>
          </Card>
        </motion.div>

        <motion.div whileHover={{ scale: 1.02, y: -4 }} whileTap={{ scale: 0.98 }}>
          <Card className="bg-gradient-to-br from-emerald-500/5 via-emerald-500/10 to-emerald-500/5 border-emerald-500/20 hover:shadow-xl transition-all duration-300 cursor-pointer group">
            <Link href="/user/trips">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <motion.div
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="p-4 rounded-2xl bg-emerald-500/10"
                  >
                    <TrendingUp className="h-8 w-8 text-emerald-600" />
                  </motion.div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg group-hover:text-emerald-600 transition-colors">Plan Your Trip</h3>
                    <p className="text-sm text-muted-foreground mt-1">Create custom itineraries</p>
                  </div>
                  <ChevronRight className="h-6 w-6 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                </div>
              </CardContent>
            </Link>
          </Card>
        </motion.div>
      </motion.div>

      {/* Recommended Places */}
      <motion.section variants={fadeInUp} custom={3}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-serif text-2xl font-bold">Recommended for You</h2>
            <p className="text-sm text-muted-foreground mt-1">Based on your preferences</p>
          </div>
          <Link href="/user/places">
            <Button variant="outline" className="gap-2 group">
              View All <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>

        {destinations.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">No destinations found</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {destinations.map((dest, i) => (
              <motion.div
                key={dest._id}
                variants={fadeInUp}
                custom={i}
                whileHover={{ y: -8 }}
                transition={{ type: 'spring', stiffness: 300 }}
              >
                <Link href={`/places/${dest._id}`}>
                  <Card className="group overflow-hidden hover:shadow-xl transition-all duration-300">
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <Image
                        src={dest.images[0] || '/placeholder.svg'}
                        alt={dest.name}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      <Badge className="absolute top-3 left-3 bg-primary/90 backdrop-blur-sm text-primary-foreground text-xs">
                        {dest.category}
                      </Badge>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold line-clamp-1">{dest.name}</h3>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{dest.location?.address}</p>
                      <div className="mt-3 flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                        <span className="text-sm font-medium">{dest.rating}</span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </motion.section>

      {/* Featured Guides */}
      <motion.section variants={fadeInUp} custom={4}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-serif text-2xl font-bold">Featured Guides</h2>
            <p className="text-sm text-muted-foreground mt-1">Experienced local guides</p>
          </div>
          <Link href="/user/guides">
            <Button variant="outline" className="gap-2 group">
              View All <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>

        {guides.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">No guides found</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {guides.map((guide, i) => (
              <motion.div
                key={guide._id}
                variants={fadeInUp}
                custom={i}
                whileHover={{ y: -8 }}
                transition={{ type: 'spring', stiffness: 300 }}
              >
                <Link href={`/guides/${guide._id}`}>
                  <Card className="hover:shadow-xl transition-all duration-300 group">
                    <CardContent className="p-6 text-center">
                      <motion.div
                        whileHover={{ scale: 1.1 }}
                        className="relative h-24 w-24 mx-auto overflow-hidden rounded-full border-3 border-primary/20 shadow-lg"
                      >
                        <Image src={guide.avatar || '/placeholder.svg'} alt={guide.name} fill className="object-cover" />
                      </motion.div>
                      <h3 className="mt-4 font-semibold text-lg group-hover:text-primary transition-colors">{guide.name}</h3>
                      <div className="mt-2 flex items-center justify-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                        <span className="text-sm font-medium">{guide.rating}</span>
                        <span className="text-xs text-muted-foreground">({guide.reviewCount})</span>
                      </div>
                      <div className="mt-3 flex flex-wrap justify-center gap-2">
                        {guide.specializations.slice(0, 2).map((spec) => (
                          <Badge key={spec} variant="secondary" className="text-xs">
                            {spec}
                          </Badge>
                        ))}
                      </div>
                      <p className="mt-3 text-sm font-bold text-primary">
                        {formatNPR(guide.pricePerDay)}/day
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </motion.section>
    </motion.div>
  );
}
