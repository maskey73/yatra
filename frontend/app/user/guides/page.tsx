'use client';

import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Search, Star, MapPin, Filter, X, Banknote, Languages, CheckCircle, Wifi, Sparkles, SlidersHorizontal } from 'lucide-react';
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

const LANGUAGE_OPTIONS = ['All', 'English', 'Nepali', 'Hindi', 'Chinese', 'Japanese', 'Korean'];
const SPECIALIZATION_OPTIONS = ['All', 'Trekking', 'Cultural Tours', 'Adventure', 'Photography', 'Wildlife', 'Spiritual'];
const NORMALIZED_LANGUAGE_OPTIONS = LANGUAGE_OPTIONS.map((entry) => entry.toLowerCase());
const NORMALIZED_SPECIALIZATION_OPTIONS = SPECIALIZATION_OPTIONS.map((entry) => entry.toLowerCase());
const PRICE_MAX = 50000;

export default function GuidesPage() {
  const searchParams = useSearchParams();
  const [guides, setGuides] = useState<Guide[]>([]);
  const [filteredGuides, setFilteredGuides] = useState<Guide[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [languageFilter, setLanguageFilter] = useState<string>('all');
  const [specializationFilter, setSpecializationFilter] = useState<string>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<string>('all');
  const [priceRange, setPriceRange] = useState<[number]>([PRICE_MAX]);
  const [sortBy, setSortBy] = useState<string>('rating');
  const [onlineGuideIds, setOnlineGuideIds] = useState<string[]>([]);

  const fetchGuides = useCallback(async () => {
    try {
      const response = await api.get('/guides');
      setGuides(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch guides:', error);
    } finally {
      setLoading(false);
    }
  }, []);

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
  }, [fetchGuides, fetchOnlineGuides]);

  useEffect(() => {
    const query = searchParams.toString();
    if (!query) {
      setSearchTerm('');
      setLanguageFilter('all');
      setSpecializationFilter('all');
      setAvailabilityFilter('all');
      setPriceRange([PRICE_MAX]);
      setSortBy('rating');
      return;
    }

    const params = new URLSearchParams(query);
    const search = params.get('search') || params.get('q') || '';
    const language = (params.get('language') || 'all').toLowerCase();
    const specialization = (params.get('specialization') || 'all').toLowerCase();
    const availability = (params.get('availability') || 'all').toLowerCase();

    setSearchTerm(search);
    setLanguageFilter(NORMALIZED_LANGUAGE_OPTIONS.includes(language) ? language : 'all');
    setSpecializationFilter(
      NORMALIZED_SPECIALIZATION_OPTIONS.includes(specialization) ? specialization : 'all'
    );
    setAvailabilityFilter(
      availability === 'available' || availability === 'unavailable' ? availability : 'all'
    );
  }, [searchParams]);

  const filterAndSortGuides = useCallback(() => {
    let filtered = [...guides];
    const normalizedSearch = searchTerm.trim().toLowerCase();

    // Search filter
    if (normalizedSearch) {
      filtered = filtered.filter((guide) => {
        const name = (guide.name || '').toLowerCase();
        const bio = (guide.bio || '').toLowerCase();
        const location = (guide.location || '').toLowerCase();
        const specs = (guide.specializations || []).join(' ').toLowerCase();
        return (
          name.includes(normalizedSearch) ||
          bio.includes(normalizedSearch) ||
          location.includes(normalizedSearch) ||
          specs.includes(normalizedSearch)
        );
      });
    }

    // Language filter
    if (languageFilter !== 'all') {
      filtered = filtered.filter((guide) =>
        (guide.languages || []).some((lang) => lang.name.toLowerCase() === languageFilter.toLowerCase())
      );
    }

    // Specialization filter
    if (specializationFilter !== 'all') {
      filtered = filtered.filter((guide) =>
        (guide.specializations || []).some((spec) => spec.toLowerCase() === specializationFilter.toLowerCase())
      );
    }

    // Availability filter
    if (availabilityFilter === 'available') {
      filtered = filtered.filter((guide) => guide.available);
    } else if (availabilityFilter === 'unavailable') {
      filtered = filtered.filter((guide) => !guide.available);
    }

    // Price filter
    filtered = filtered.filter((guide) => (guide.pricePerDay || 0) <= priceRange[0]);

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
  }, [guides, searchTerm, languageFilter, specializationFilter, availabilityFilter, priceRange, sortBy]);

  useEffect(() => {
    filterAndSortGuides();
  }, [filterAndSortGuides]);

  const clearFilters = () => {
    setSearchTerm('');
    setLanguageFilter('all');
    setSpecializationFilter('all');
    setAvailabilityFilter('all');
    setPriceRange([PRICE_MAX]);
    setSortBy('rating');
  };

  const hasActiveFilters = searchTerm || languageFilter !== 'all' || specializationFilter !== 'all' || 
                           availabilityFilter !== 'all' || priceRange[0] < PRICE_MAX;

  if (loading) {
    return <GuideListSkeleton />;
  }

  return (
    <div className="space-y-8 pb-6">
      <div className="premium-hero p-8">
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Badge className="mb-3 border-white/25 bg-white/15 text-white backdrop-blur">
              <Sparkles className="mr-1 h-3.5 w-3.5" />
              Trusted Local Experts
            </Badge>
            <h1 className="premium-heading text-4xl font-bold mb-2">Our Expert Guides</h1>
            <p className="text-white/85 text-lg max-w-2xl">
              Connect with experienced local guides who turn your Nepal journey into a safe and memorable experience.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-center">
              <p className="text-xl font-bold">{guides.length}</p>
              <p className="text-xs text-white/80">Total Guides</p>
            </div>
            <div className="rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-center">
              <p className="text-xl font-bold">{filteredGuides.length}</p>
              <p className="text-xs text-white/80">Filtered</p>
            </div>
            <div className="rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-center">
              <p className="text-xl font-bold">{onlineGuideIds.length}</p>
              <p className="text-xs text-white/80">Online</p>
            </div>
          </div>
        </div>
      </div>

      <div className="premium-panel p-4 md:p-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <SlidersHorizontal className="h-4 w-4 text-primary" />
          Refine Guide Search
        </div>
        <div className="flex gap-3 flex-wrap items-center">
          {/* Search */}
          <div className="relative flex-1 min-w-[300px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search guides by name or expertise..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-11"
            />
          </div>

          {/* Language Filter */}
          <Select value={languageFilter} onValueChange={setLanguageFilter}>
            <SelectTrigger className="w-[160px] h-11">
              <Languages className="h-4 w-4 mr-2 text-muted-foreground" />
              <SelectValue placeholder="Language" />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGE_OPTIONS.map((lang) => (
                <SelectItem key={lang} value={lang.toLowerCase()}>
                  {lang}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Specialization Filter */}
          <Select value={specializationFilter} onValueChange={setSpecializationFilter}>
            <SelectTrigger className="w-[160px] h-11">
              <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
              <SelectValue placeholder="Specialty" />
            </SelectTrigger>
            <SelectContent>
              {SPECIALIZATION_OPTIONS.map((spec) => (
                <SelectItem key={spec} value={spec.toLowerCase()}>
                  {spec}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Availability Filter */}
          <Select value={availabilityFilter} onValueChange={setAvailabilityFilter}>
            <SelectTrigger className="w-[160px] h-11">
              <Wifi className="h-4 w-4 mr-2 text-muted-foreground" />
              <SelectValue placeholder="Availability" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="available">Available</SelectItem>
              <SelectItem value="unavailable">Unavailable</SelectItem>
            </SelectContent>
          </Select>

          {/* Sort */}
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[160px] h-11">
              <Star className="h-4 w-4 mr-2 text-muted-foreground" />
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
        <div className="flex items-center gap-4 rounded-xl border border-border/60 bg-muted/30 p-4">
          <span className="text-sm font-medium whitespace-nowrap flex items-center gap-2">
            <Banknote className="h-4 w-4" />
            Max Price:
          </span>
          <Slider
            value={priceRange}
            onValueChange={(value) => setPriceRange(value as [number])}
            max={PRICE_MAX}
            min={500}
            step={500}
            className="flex-1 max-w-md"
          />
          <span className="text-sm font-semibold text-primary min-w-[100px]">{formatNPR(priceRange[0])}/day</span>
        </div>

        {/* Active Filters */}
        {hasActiveFilters && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm text-muted-foreground">Active filters:</span>
            {searchTerm && (
              <Badge variant="secondary" className="gap-1">
                Search: {searchTerm}
                <button onClick={() => setSearchTerm('')} className="hover:text-primary">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {languageFilter !== 'all' && (
              <Badge variant="secondary" className="gap-1">
                {languageFilter}
                <button onClick={() => setLanguageFilter('all')} className="hover:text-primary">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {specializationFilter !== 'all' && (
              <Badge variant="secondary" className="gap-1">
                {specializationFilter}
                <button onClick={() => setSpecializationFilter('all')} className="hover:text-primary">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {availabilityFilter !== 'all' && (
              <Badge variant="secondary" className="gap-1">
                {availabilityFilter}
                <button onClick={() => setAvailabilityFilter('all')} className="hover:text-primary">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            <Button variant="ghost" size="sm" onClick={clearFilters} className="text-muted-foreground">
              Clear all
            </Button>
          </div>
        )}
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing <span className="font-semibold text-foreground">{filteredGuides.length}</span> of {guides.length} guides
        </p>
        {filteredGuides.length > 0 && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span>{filteredGuides.filter((guide) => onlineGuideIds.includes(guide._id)).length} online in results</span>
          </div>
        )}
      </div>

      {/* Guides Grid */}
      {filteredGuides.length === 0 ? (
        <Card className="border-dashed premium-surface">
          <CardContent className="py-16 text-center">
            <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-lg mb-2">No guides found</h3>
            <p className="text-muted-foreground mb-4">Try adjusting your filters or search criteria</p>
            <Button variant="outline" onClick={clearFilters}>
              Clear All Filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredGuides.map((guide) => (
            <Link key={guide._id} href={`/guides/${guide._id}`}>
              <Card className="group h-full border-0 shadow-md hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-card to-card/95 overflow-hidden">
                <CardContent className="p-0">
                  {/* Card Header with Avatar */}
                  <div className="p-6 pb-4">
                    <div className="flex items-start gap-4">
                      <div className="relative h-16 w-16 flex-shrink-0">
                        <div className="h-16 w-16 rounded-full overflow-hidden border-2 border-primary/20">
                          <Image
                            src={guide.avatar || '/placeholder.svg'}
                            alt={guide.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        {onlineGuideIds.includes(guide._id) ? (
                          <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-green-500 border-2 border-white animate-pulse" title="Online Now" />
                        ) : guide.available ? (
                          <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-green-500 border-2 border-white" title="Available" />
                        ) : (
                          <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-gray-400 border-2 border-white" title="Busy" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-lg truncate">{guide.name}</h3>
                          {guide.verified && (
                            <div className="p-0.5 bg-blue-500/10 rounded-full">
                              <CheckCircle className="h-4 w-4 text-blue-500" />
                            </div>
                          )}
                        </div>
                        {guide.location && (
                          <div className="flex items-center gap-1 mt-1 text-sm text-muted-foreground">
                            <MapPin className="h-3.5 w-3.5" />
                            <span className="truncate">{guide.location}</span>
                          </div>
                        )}
                        {guide.experience && (
                          <p className="text-xs text-muted-foreground mt-1">{guide.experience} experience</p>
                        )}
                      </div>
                    </div>

                    {/* Stats Row */}
                    <div className="flex items-center gap-4 mt-4">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-secondary text-secondary" />
                        <span className="font-semibold">{guide.rating > 0 ? guide.rating : 'New'}</span>
                        <span className="text-xs text-muted-foreground">({guide.reviewCount})</span>
                      </div>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Languages className="h-3.5 w-3.5" />
                        <span>{(guide.languages || []).length} languages</span>
                      </div>
                    </div>
                  </div>

                  {/* Specializations */}
                  <div className="px-6 py-3 bg-muted/30 border-y">
                    <div className="flex flex-wrap gap-2">
                      {(guide.specializations || []).slice(0, 3).map((spec) => (
                        <Badge key={spec} variant="secondary" className="text-xs font-medium">
                          {spec}
                        </Badge>
                      ))}
                      {(guide.specializations || []).length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{(guide.specializations || []).length - 3}
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Bio */}
                  {guide.bio && (
                    <div className="px-6 py-3">
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {guide.bio}
                      </p>
                    </div>
                  )}

                  {/* Price & Status Footer */}
                  <div className="px-6 py-4 bg-gradient-to-r from-primary/5 to-transparent flex items-center justify-between">
                    <div>
                      <span className="text-2xl font-bold text-primary">{formatNPR(guide.pricePerDay)}</span>
                      <span className="text-sm text-muted-foreground">/day</span>
                    </div>
                    {onlineGuideIds.includes(guide._id) ? (
                      <Badge className="bg-green-500 hover:bg-green-600 text-white gap-1.5 px-3 py-1">
                        <Wifi className="h-3 w-3" /> Online
                      </Badge>
                    ) : guide.available ? (
                      <Badge variant="outline" className="border-green-500 text-green-600 gap-1.5 px-3 py-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500" /> Available
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-muted-foreground px-3 py-1">
                        Currently Busy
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
