'use client';

import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';
import Image from 'next/image';
import Link from 'next/link';
import { Search, Star, MapPin, Filter, X, DollarSign, Languages, CheckCircle, Wifi } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { formatNPR } from '@/lib/currency';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { GuideListSkeleton } from '@/components/ui/skeleton-cards';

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
}

export default function GuidesPage() {
  const [guides, setGuides] = useState<Guide[]>([]);
  const [filteredGuides, setFilteredGuides] = useState<Guide[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [languageFilter, setLanguageFilter] = useState<string>('all');
  const [specializationFilter, setSpecializationFilter] = useState<string>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<string>('all');
  const [priceRange, setPriceRange] = useState<[number]>([10000]);
  const [sortBy, setSortBy] = useState<string>('rating');
  const [onlineGuideIds, setOnlineGuideIds] = useState<string[]>([]);

  const languages = ['All', 'English', 'Nepali', 'Hindi', 'Chinese', 'Japanese', 'Korean'];
  const specializations = ['All', 'Trekking', 'Cultural Tours', 'Adventure', 'Photography', 'Wildlife', 'Spiritual'];

  const fetchOnlineGuides = useCallback(async () => {
    try {
      const res = await api.get('/guides/online');
      setOnlineGuideIds(res.data.data || []);
    } catch {
      // silently fail
    }
  }, []);

  useEffect(() => {
    fetchGuides();
    fetchOnlineGuides();
    const interval = setInterval(fetchOnlineGuides, 15000);
    return () => clearInterval(interval);
  }, [fetchOnlineGuides]);

  useEffect(() => {
    filterAndSortGuides();
  }, [guides, searchTerm, languageFilter, specializationFilter, availabilityFilter, priceRange, sortBy]);

  const fetchGuides = async () => {
    try {
      const response = await api.get('/guides');
      setGuides(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch guides:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortGuides = () => {
    let filtered = [...guides];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter((guide) =>
        guide.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        guide.bio?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Language filter
    if (languageFilter !== 'all') {
      filtered = filtered.filter((guide) =>
        guide.languages.some(lang => lang.name.toLowerCase() === languageFilter.toLowerCase())
      );
    }

    // Specialization filter
    if (specializationFilter !== 'all') {
      filtered = filtered.filter((guide) =>
        guide.specializations.some(spec => spec.toLowerCase() === specializationFilter.toLowerCase())
      );
    }

    // Availability filter
    if (availabilityFilter === 'available') {
      filtered = filtered.filter((guide) => guide.available);
    } else if (availabilityFilter === 'unavailable') {
      filtered = filtered.filter((guide) => !guide.available);
    }

    // Price filter
    filtered = filtered.filter((guide) => guide.pricePerDay <= priceRange[0]);

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          return b.rating - a.rating;
        case 'price-low':
          return a.pricePerDay - b.pricePerDay;
        case 'price-high':
          return b.pricePerDay - a.pricePerDay;
        case 'popular':
          return b.reviewCount - a.reviewCount;
        case 'name':
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

    setFilteredGuides(filtered);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setLanguageFilter('all');
    setSpecializationFilter('all');
    setAvailabilityFilter('all');
    setPriceRange([10000]);
    setSortBy('rating');
  };

  const hasActiveFilters = searchTerm || languageFilter !== 'all' || specializationFilter !== 'all' || 
                           availabilityFilter !== 'all' || priceRange[0] < 10000;

  if (loading) {
    return <GuideListSkeleton />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-serif text-3xl font-bold">Find Your Guide</h1>
        <p className="text-muted-foreground mt-1">
          Connect with experienced local guides
        </p>
      </div>

      {/* Search and Filters */}
      <div className="space-y-4">
        <div className="flex gap-4 flex-wrap">
          {/* Search */}
          <div className="relative flex-1 min-w-[300px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search guides by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Language Filter */}
          <Select value={languageFilter} onValueChange={setLanguageFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Language" />
            </SelectTrigger>
            <SelectContent>
              {languages.map((lang) => (
                <SelectItem key={lang} value={lang.toLowerCase()}>
                  {lang}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Specialization Filter */}
          <Select value={specializationFilter} onValueChange={setSpecializationFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Specialization" />
            </SelectTrigger>
            <SelectContent>
              {specializations.map((spec) => (
                <SelectItem key={spec} value={spec.toLowerCase()}>
                  {spec}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Availability Filter */}
          <Select value={availabilityFilter} onValueChange={setAvailabilityFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Availability" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Guides</SelectItem>
              <SelectItem value="available">Available Now</SelectItem>
              <SelectItem value="unavailable">Unavailable</SelectItem>
            </SelectContent>
          </Select>

          {/* Sort */}
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="rating">Highest Rated</SelectItem>
              <SelectItem value="popular">Most Popular</SelectItem>
              <SelectItem value="price-low">Price: Low to High</SelectItem>
              <SelectItem value="price-high">Price: High to Low</SelectItem>
              <SelectItem value="name">Name (A-Z)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Price Range Slider */}
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium min-w-[100px]">Max Price/Day:</span>
          <Slider
            value={priceRange}
            onValueChange={(value) => setPriceRange(value as [number])}
            max={10000}
            min={500}
            step={500}
            className="flex-1 max-w-md"
          />
          <span className="text-sm font-medium min-w-[80px]">{formatNPR(priceRange[0])}</span>
        </div>

        {/* Active Filters */}
        {hasActiveFilters && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm text-muted-foreground">Active filters:</span>
            {searchTerm && (
              <Badge variant="secondary">
                Search: {searchTerm}
                <button onClick={() => setSearchTerm('')} className="ml-2">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {languageFilter !== 'all' && (
              <Badge variant="secondary">
                Language: {languageFilter}
                <button onClick={() => setLanguageFilter('all')} className="ml-2">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {specializationFilter !== 'all' && (
              <Badge variant="secondary">
                Specialization: {specializationFilter}
                <button onClick={() => setSpecializationFilter('all')} className="ml-2">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {availabilityFilter !== 'all' && (
              <Badge variant="secondary">
                {availabilityFilter}
                <button onClick={() => setAvailabilityFilter('all')} className="ml-2">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Clear all
            </Button>
          </div>
        )}
      </div>

      {/* Results Count */}
      <div className="text-sm text-muted-foreground">
        Showing {filteredGuides.length} of {guides.length} guides
      </div>

      {/* Guides Grid */}
      {filteredGuides.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No guides found matching your criteria</p>
            <Button variant="outline" onClick={clearFilters} className="mt-4">
              Clear Filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredGuides.map((guide) => (
            <Link key={guide._id} href={`/guides/${guide._id}`}>
              <Card className="group hover:shadow-lg transition-shadow h-full">
                <CardContent className="p-6">
                  {/* Header */}
                  <div className="flex items-start gap-4">
                    <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-full border-2 border-primary/20">
                      <Image
                        src={guide.avatar || '/placeholder.svg'}
                        alt={guide.name}
                        fill
                        className="object-cover"
                      />
                      {onlineGuideIds.includes(guide._id) ? (
                        <div className="absolute bottom-0 right-0 h-4 w-4 rounded-full bg-emerald-500 border-2 border-white animate-pulse" title="Online Now"></div>
                      ) : guide.available ? (
                        <div className="absolute bottom-0 right-0 h-4 w-4 rounded-full bg-yellow-400 border-2 border-white" title="Available"></div>
                      ) : null}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-lg truncate">{guide.name}</h3>
                        {guide.verified && (
                          <CheckCircle className="h-4 w-4 text-blue-500 flex-shrink-0" />
                        )}
                      </div>
                      {guide.location && (
                        <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                          <MapPin className="h-3 w-3" />
                          <span>{guide.location}</span>
                        </div>
                      )}
                      {guide.experience && (
                        <p className="text-xs text-muted-foreground mt-1">{guide.experience} experience</p>
                      )}
                    </div>
                  </div>

                  {/* Rating */}
                  <div className="mt-4 flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                    <span className="text-sm font-medium">{guide.rating}</span>
                    <span className="text-xs text-muted-foreground">
                      ({guide.reviewCount} reviews)
                    </span>
                  </div>

                  {/* Languages */}
                  <div className="mt-3 flex items-center gap-2 flex-wrap">
                    <Languages className="h-4 w-4 text-muted-foreground" />
                    {guide.languages.slice(0, 3).map((lang) => (
                      <Badge key={lang.code} variant="outline" className="text-xs">
                        {lang.name}
                      </Badge>
                    ))}
                    {guide.languages.length > 3 && (
                      <span className="text-xs text-muted-foreground">
                        +{guide.languages.length - 3} more
                      </span>
                    )}
                  </div>

                  {/* Specializations */}
                  <div className="mt-3 flex flex-wrap gap-2">
                    {guide.specializations.slice(0, 3).map((spec) => (
                      <Badge key={spec} variant="secondary" className="text-xs">
                        {spec}
                      </Badge>
                    ))}
                  </div>

                  {/* Bio */}
                  {guide.bio && (
                    <p className="mt-3 text-sm text-muted-foreground line-clamp-2">
                      {guide.bio}
                    </p>
                  )}

                  {/* Price */}
                  <div className="mt-4 pt-4 border-t flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <span className="text-lg font-bold text-primary">{formatNPR(guide.pricePerDay)}</span>
                      <span className="text-xs text-muted-foreground">/day</span>
                    </div>
                    {onlineGuideIds.includes(guide._id) ? (
                      <Badge className="bg-emerald-500 text-white gap-1">
                        <Wifi className="h-3 w-3" /> Online
                      </Badge>
                    ) : (
                      <Badge variant={guide.available ? 'default' : 'secondary'}>
                        {guide.available ? 'Available' : 'Busy'}
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
