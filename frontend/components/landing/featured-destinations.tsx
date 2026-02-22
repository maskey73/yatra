"use client"

import Image from "next/image"
import Link from "next/link"
import { Star, ChevronLeft, ChevronRight, ArrowRight, MapPin } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import api from "@/lib/api"
import { useRef, useState, useEffect } from "react"
import { motion } from "framer-motion"

interface Destination {
  _id: string
  name: string
  slug: string
  category: string
  images: string[]
  rating: number
  reviewCount: number
  location: { address: string; coordinates: [number, number] }
}

const getCategoryColor = (category: string) => {
  const colors: Record<string, string> = {
    Adventure: "bg-orange-500 text-white",
    Nature: "bg-emerald-500 text-white",
    Religious: "bg-violet-500 text-white",
    Cultural: "bg-blue-500 text-white",
    Urban: "bg-slate-700 text-white",
  }
  return colors[category] || "bg-primary text-primary-foreground"
}

export function FeaturedDestinations() {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [destinations, setDestinations] = useState<Destination[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDestinations = async () => {
      try {
        const response = await api.get('/destinations?limit=6')
        setDestinations(response.data.data || [])
      } catch (error) {
        console.error('Failed to fetch featured destinations:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchDestinations()
  }, [])

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const amount = 370
      scrollRef.current.scrollBy({
        left: direction === "left" ? -amount : amount,
        behavior: "smooth",
      })
    }
  }

  return (
    <section id="destinations" className="relative bg-background py-24 lg:py-32 overflow-hidden">
      {/* Background accents */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_50%,rgba(220,38,38,0.04),transparent_50%)]" />

      <div className="relative mx-auto max-w-7xl px-4 lg:px-8">
        <div className="flex items-end justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
              Top Picks
            </span>
            <h2 className="mt-6 text-balance font-serif text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">
              Featured Destinations
            </h2>
            <p className="mt-3 text-muted-foreground max-w-md">
              Hand-picked destinations loved by travelers from around the world
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="hidden gap-2 sm:flex"
          >
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
              <Button
                variant="outline"
                size="icon"
                className="rounded-full border-border text-foreground bg-card hover:bg-muted h-11 w-11"
                onClick={() => scroll("left")}
                aria-label="Scroll left"
              >
                <ChevronLeft className="h-5 w-5" />
              </Button>
            </motion.div>
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
              <Button
                variant="outline"
                size="icon"
                className="rounded-full border-border text-foreground bg-card hover:bg-muted h-11 w-11"
                onClick={() => scroll("right")}
                aria-label="Scroll right"
              >
                <ChevronRight className="h-5 w-5" />
              </Button>
            </motion.div>
          </motion.div>
        </div>

        {loading ? (
          <div className="mt-12 flex gap-6 overflow-hidden">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="min-w-[320px] max-w-[350px] overflow-hidden rounded-2xl border border-border/50 bg-card"
              >
                <div className="aspect-[16/10] animate-pulse bg-muted" />
                <div className="p-5 space-y-3">
                  <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
                  <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
                  <div className="flex items-center justify-between pt-2">
                    <div className="h-4 w-20 animate-pulse rounded bg-muted" />
                    <div className="h-4 w-12 animate-pulse rounded bg-muted" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : destinations.length === 0 ? (
          <div className="mt-12 flex flex-col items-center justify-center py-16 text-center">
            <MapPin className="h-12 w-12 text-muted-foreground/30" />
            <p className="mt-4 text-muted-foreground">No destinations available at the moment.</p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div
              ref={scrollRef}
              className="mt-12 flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide"
              style={{ scrollbarWidth: "none" }}
            >
              {destinations.map((dest, i) => (
                <motion.div
                  key={dest._id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                  whileHover={{ y: -8 }}
                  className="group min-w-[320px] max-w-[350px] snap-start overflow-hidden rounded-2xl border border-border/50 bg-card transition-shadow duration-300 hover:shadow-xl hover:shadow-primary/5"
                >
                  <Link href={`/places/${dest._id}`}>
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <Image
                        src={dest.images[0] || "/placeholder.svg"}
                        alt={dest.name}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      <Badge className={`absolute top-3 left-3 text-xs shadow-lg ${getCategoryColor(dest.category)}`}>
                        {dest.category}
                      </Badge>
                    </div>
                    <div className="p-5">
                      <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors duration-200">
                        {dest.name}
                      </h3>
                      <p className="mt-1 text-sm text-muted-foreground">{dest.location?.address}</p>
                      <div className="mt-4 flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                          <span className="text-sm font-semibold text-foreground">{dest.rating}</span>
                          <span className="text-xs text-muted-foreground">({dest.reviewCount})</span>
                        </div>
                        <span className="flex items-center gap-1 text-xs font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          Explore <ArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </section>
  )
}
