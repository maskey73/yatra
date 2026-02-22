"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { ChevronRight, Play, MapPin } from "lucide-react"

const heroSlides = [
  {
    image: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=1920&q=80",
    title: "Discover the Roof of the World",
    subtitle: "Trek to Everest Base Camp with experienced Sherpa guides",
    location: "Everest Region, Nepal",
  },
  {
    image: "https://images.unsplash.com/photo-1605640840605-14ac1855827b?w=1920&q=80",
    title: "Ancient Temples & Living Culture",
    subtitle: "Explore centuries-old heritage in the Kathmandu Valley",
    location: "Kathmandu Valley, Nepal",
  },
  {
    image: "https://images.unsplash.com/photo-1528375020190-3001bb30b71d?w=1920&q=80",
    title: "Annapurna Awaits You",
    subtitle: "Experience breathtaking mountain trails and warm hospitality",
    location: "Annapurna Circuit, Nepal",
  },
  {
    image: "https://images.unsplash.com/photo-1526712318848-5f38e2740d44?w=1920&q=80",
    title: "Wildlife in the Terai Plains",
    subtitle: "Safari through Chitwan and spot one-horned rhinos",
    location: "Chitwan National Park, Nepal",
  },
  {
    image: "https://images.unsplash.com/photo-1605649487212-47bdab064df7?w=1920&q=80",
    title: "Serenity at Phewa Lake",
    subtitle: "Unwind in Pokhara, the gateway to the Himalayas",
    location: "Pokhara, Nepal",
  },
]

const stats = [
  { value: "46+", label: "Destinations" },
  { value: "50+", label: "Verified Guides" },
  { value: "1000+", label: "Happy Travelers" },
]

export function Hero() {
  const [current, setCurrent] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)

  const nextSlide = useCallback(() => {
    setCurrent((prev) => (prev + 1) % heroSlides.length)
  }, [])

  useEffect(() => {
    if (!isAutoPlaying) return
    const timer = setInterval(nextSlide, 5000)
    return () => clearInterval(timer)
  }, [isAutoPlaying, nextSlide])

  const slide = heroSlides[current]

  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden">
      {/* Animated background images */}
      <AnimatePresence mode="popLayout">
        <motion.div
          key={current}
          initial={{ scale: 1.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 1.05, opacity: 0 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          <Image
            src={slide.image}
            alt={slide.title}
            fill
            className="object-cover"
            priority={current === 0}
            sizes="100vw"
          />
        </motion.div>
      </AnimatePresence>

      {/* Multi-layer gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/70" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-black/40" />

      {/* Animated particles/dots */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute h-1 w-1 rounded-full bg-white/20"
            initial={{
              x: `${Math.random() * 100}%`,
              y: `${Math.random() * 100}%`,
              opacity: 0,
            }}
            animate={{
              y: [`${Math.random() * 100}%`, `${Math.random() * 100}%`],
              opacity: [0, 0.6, 0],
            }}
            transition={{
              duration: Math.random() * 8 + 6,
              repeat: Infinity,
              delay: Math.random() * 5,
              ease: "linear",
            }}
          />
        ))}
      </div>

      {/* Main Content */}
      <div className="relative z-10 mx-auto max-w-6xl px-4 text-center">
        {/* Location badge */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`loc-${current}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.5 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 backdrop-blur-md"
          >
            <MapPin className="h-3.5 w-3.5 text-red-400" />
            <span className="text-sm font-medium text-white/90">
              {slide.location}
            </span>
          </motion.div>
        </AnimatePresence>

        {/* Animated heading */}
        <AnimatePresence mode="wait">
          <motion.div key={`text-${current}`}>
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="text-balance font-serif text-4xl font-bold leading-tight text-white sm:text-5xl md:text-6xl lg:text-7xl"
            >
              {slide.title}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
              className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg md:text-xl"
            >
              {slide.subtitle}
            </motion.p>
          </motion.div>
        </AnimatePresence>

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
        >
          <Link href="/register">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <Button
                size="lg"
                className="group relative overflow-hidden bg-primary px-10 py-7 text-base font-semibold text-primary-foreground shadow-2xl shadow-primary/30 hover:shadow-primary/50 transition-shadow duration-300"
              >
                <span className="relative z-10 flex items-center gap-2">
                  Start Your Journey
                  <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-primary via-primary/80 to-primary"
                  initial={false}
                  whileHover={{ x: ["-100%", "0%"] }}
                  transition={{ duration: 0.4 }}
                />
              </Button>
            </motion.div>
          </Link>

          <Link href="/destinations">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <Button
                size="lg"
                variant="outline"
                className="group border-2 border-white/30 bg-white/5 px-10 py-7 text-base font-semibold text-white backdrop-blur-sm hover:bg-white/15 hover:border-white/50 transition-all duration-300"
              >
                <Play className="mr-2 h-4 w-4 transition-transform duration-300 group-hover:scale-110" />
                Explore Destinations
              </Button>
            </motion.div>
          </Link>
        </motion.div>

        {/* Stats bar */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="mt-16 mx-auto max-w-lg"
        >
          <div className="flex items-center justify-center gap-8 sm:gap-12 rounded-2xl border border-white/10 bg-white/5 px-8 py-5 backdrop-blur-md">
            {stats.map((stat, i) => (
              <div key={stat.label} className="flex items-center gap-3">
                {i > 0 && <div className="h-8 w-px bg-white/20 -ml-4 sm:-ml-6 mr-1" />}
                <div className="text-center">
                  <motion.p
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.9 + i * 0.15, type: "spring", stiffness: 200 }}
                    className="text-xl sm:text-2xl font-bold text-white"
                  >
                    {stat.value}
                  </motion.p>
                  <p className="text-xs text-white/60 mt-0.5">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Slide indicators */}
      <div className="absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 gap-2">
        {heroSlides.map((_, i) => (
          <button
            key={i}
            onClick={() => {
              setCurrent(i)
              setIsAutoPlaying(false)
              setTimeout(() => setIsAutoPlaying(true), 10000)
            }}
            className="group relative h-2 overflow-hidden rounded-full transition-all duration-500"
            style={{ width: i === current ? 32 : 8 }}
            aria-label={`Go to slide ${i + 1}`}
          >
            <span className="absolute inset-0 rounded-full bg-white/30" />
            {i === current && (
              <motion.span
                className="absolute inset-0 rounded-full bg-white"
                initial={{ scaleX: 0, transformOrigin: "left" }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 5, ease: "linear" }}
              />
            )}
          </button>
        ))}
      </div>

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
    </section>
  )
}
