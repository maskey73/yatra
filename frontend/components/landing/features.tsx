"use client"

import { CheckCircle, MapPin, Compass, PhoneCall, Shield, Users } from "lucide-react"
import { motion } from "framer-motion"

const features = [
  {
    icon: CheckCircle,
    title: "Verified Local Guides",
    description: "All guides are TAAN-verified with background checks, ensuring safe and authentic experiences.",
    iconBg: "bg-emerald-500/10",
    iconColor: "text-emerald-500",
    accentColor: "from-emerald-500/60",
  },
  {
    icon: MapPin,
    title: "Personal Travel Map",
    description: "Create pins, mark visited places, and build your own interactive travel map of Nepal.",
    iconBg: "bg-blue-500/10",
    iconColor: "text-blue-500",
    accentColor: "from-blue-500/60",
  },
  {
    icon: Compass,
    title: "Curated Recommendations",
    description: "Get personalized destination suggestions based on your interests, budget, and fitness level.",
    iconBg: "bg-amber-500/10",
    iconColor: "text-amber-500",
    accentColor: "from-amber-500/60",
  },
  {
    icon: PhoneCall,
    title: "24/7 Travel Support",
    description: "Round-the-clock assistance from our team, from booking queries to on-trail emergencies.",
    iconBg: "bg-rose-500/10",
    iconColor: "text-rose-500",
    accentColor: "from-rose-500/60",
  },
  {
    icon: Shield,
    title: "Secure Booking",
    description: "Book with confidence through our secure payment system with free cancellation options.",
    iconBg: "bg-emerald-500/10",
    iconColor: "text-emerald-500",
    accentColor: "from-emerald-500/60",
  },
  {
    icon: Users,
    title: "Cultural Immersion",
    description: "Go beyond sightseeing with authentic local experiences, homestays, and cultural exchanges.",
    iconBg: "bg-violet-500/10",
    iconColor: "text-violet-500",
    accentColor: "from-violet-500/60",
  },
]

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1 },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" as const },
  },
}

export function Features() {
  return (
    <section className="relative bg-background py-24 lg:py-32 overflow-hidden">
      {/* Subtle background accents */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(220,38,38,0.03),transparent_50%),radial-gradient(circle_at_70%_80%,rgba(220,38,38,0.03),transparent_50%)]" />

      <div className="relative mx-auto max-w-7xl px-4 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
            Why Yatra
          </span>
          <h2 className="mt-6 text-balance font-serif text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">
            Everything you need for the perfect trip
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            From finding verified guides to planning your itinerary, we make exploring Nepal effortless
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {features.map((feature) => (
            <motion.div
              key={feature.title}
              variants={cardVariants}
              className="group relative overflow-hidden rounded-2xl border border-border/50 bg-card p-8 transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
            >
              {/* Static top accent bar */}
              <div className={`absolute top-0 left-0 h-1 w-0 group-hover:w-full transition-all duration-300 bg-gradient-to-r ${feature.accentColor} to-transparent rounded-t-2xl`} />

              {/* Icon - CSS hover only, no spring */}
              <div
                className={`flex h-14 w-14 items-center justify-center rounded-xl ${feature.iconBg} transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}
              >
                <feature.icon className={`h-7 w-7 ${feature.iconColor}`} />
              </div>

              <h3 className="mt-6 text-lg font-semibold text-foreground">{feature.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
