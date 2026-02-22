"use client"

import { BadgeCheck, Map, Waypoints, Headset, Lock, Landmark } from "lucide-react"
import { motion } from "framer-motion"

const features = [
  {
    icon: BadgeCheck,
    title: "Verified Local Guides",
    description: "All guides are TAAN-verified with background checks, ensuring safe and authentic experiences.",
    iconBg: "bg-emerald-500/10",
    iconColor: "text-emerald-600",
    accentColor: "from-emerald-500/60",
  },
  {
    icon: Map,
    title: "Personal Travel Map",
    description: "Create pins, mark visited places, and build your own interactive travel map of Nepal.",
    iconBg: "bg-blue-500/10",
    iconColor: "text-blue-600",
    accentColor: "from-blue-500/60",
  },
  {
    icon: Waypoints,
    title: "Curated Recommendations",
    description: "Get personalized destination suggestions based on your interests, budget, and fitness level.",
    iconBg: "bg-amber-500/10",
    iconColor: "text-amber-600",
    accentColor: "from-amber-500/60",
  },
  {
    icon: Headset,
    title: "24/7 Travel Support",
    description: "Round-the-clock assistance from our team, from booking queries to on-trail emergencies.",
    iconBg: "bg-violet-500/10",
    iconColor: "text-violet-600",
    accentColor: "from-violet-500/60",
  },
  {
    icon: Lock,
    title: "Secure Booking",
    description: "Book with confidence through our secure payment system with free cancellation options.",
    iconBg: "bg-primary/10",
    iconColor: "text-primary",
    accentColor: "from-primary/60",
  },
  {
    icon: Landmark,
    title: "Cultural Immersion",
    description: "Go beyond sightseeing with authentic local experiences, homestays, and cultural exchanges.",
    iconBg: "bg-teal-500/10",
    iconColor: "text-teal-600",
    accentColor: "from-teal-500/60",
  },
]

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1 },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" as const },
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
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              variants={cardVariants}
              whileHover={{ y: -6, transition: { duration: 0.3 } }}
              className="group relative overflow-hidden rounded-2xl border border-border/50 bg-card p-8 transition-all duration-300 hover:shadow-xl hover:shadow-primary/5"
            >
              {/* Animated top accent bar */}
              <div className={`absolute top-0 left-0 h-1 w-0 group-hover:w-full transition-all duration-500 bg-gradient-to-r ${feature.accentColor} to-transparent rounded-t-2xl`} />

              {/* Decorative dot pattern */}
              <div className="absolute top-4 right-4 grid grid-cols-3 gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                {[...Array(9)].map((_, i) => (
                  <div key={i} className="h-1 w-1 rounded-full bg-primary/10" />
                ))}
              </div>

              {/* Icon with ring on hover */}
              <motion.div
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ type: "spring", stiffness: 300 }}
                className={`flex h-14 w-14 items-center justify-center rounded-xl ${feature.iconBg} ring-0 group-hover:ring-2 group-hover:ring-offset-2 group-hover:ring-offset-card transition-all duration-300`}
              >
                <feature.icon className={`h-7 w-7 ${feature.iconColor}`} />
              </motion.div>

              <h3 className="mt-6 text-lg font-semibold text-foreground">{feature.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{feature.description}</p>

              {/* Watermark index number */}
              <span className="absolute bottom-4 right-6 text-6xl font-bold text-foreground/[0.03] font-serif select-none">
                {String(index + 1).padStart(2, "0")}
              </span>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
