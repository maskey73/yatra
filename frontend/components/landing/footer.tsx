"use client"

import Link from "next/link"
import { Mountain, ChevronRight, Facebook, Instagram, Twitter, Youtube } from "lucide-react"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"

const columns = [
  {
    title: "About",
    links: [
      { label: "Our Story", href: "#" },
      { label: "Team", href: "#" },
      { label: "Careers", href: "#" },
    ],
  },
  {
    title: "Destinations",
    links: [
      { label: "Everest Region", href: "/destinations" },
      { label: "Annapurna Region", href: "/destinations" },
      { label: "Kathmandu Valley", href: "/destinations" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Guide Portal", href: "/login" },
      { label: "TAAN Verification", href: "#" },
      { label: "Travel Tips", href: "#" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help Center", href: "#" },
      { label: "Safety", href: "#" },
      { label: "Contact Us", href: "#" },
      { label: "FAQs", href: "#" },
    ],
  },
]

const socials = [
  { icon: Facebook, href: "#", label: "Facebook" },
  { icon: Instagram, href: "#", label: "Instagram" },
  { icon: Twitter, href: "#", label: "Twitter" },
  { icon: Youtube, href: "#", label: "YouTube" },
]

export function Footer() {
  return (
    <footer className="relative overflow-hidden">
      {/* CTA Section */}
      <div className="relative bg-gradient-to-br from-primary via-primary to-primary/90 py-20 lg:py-24">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_80%,rgba(0,0,0,0.1),transparent_50%)]" />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative mx-auto max-w-4xl px-4 text-center"
        >
          <h2 className="font-serif text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
            Ready to explore Nepal?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-white/80">
            Join thousands of travelers discovering hidden gems with verified local guides.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/register">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
              >
                <Button
                  size="lg"
                  className="group bg-white text-primary hover:bg-white/90 px-10 py-7 text-base font-semibold shadow-2xl"
                >
                  Start Your Journey
                  <ChevronRight className="ml-1 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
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
                  className="border-2 border-white/30 bg-transparent text-white hover:bg-white/10 px-10 py-7 text-base font-semibold"
                >
                  Browse Destinations
                </Button>
              </motion.div>
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Main Footer */}
      <div className="border-t border-border bg-foreground text-primary-foreground">
        <div className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
            {/* Brand */}
            <div className="lg:col-span-1">
              <Link href="/" className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
                  <Mountain className="h-5 w-5 text-primary-foreground" />
                </div>
                <span className="text-xl font-bold font-serif">Yatra</span>
              </Link>
              <p className="mt-4 text-sm leading-relaxed text-primary-foreground/60">
                Connecting travelers with verified local guides for authentic Nepal experiences.
              </p>

              {/* Social media links */}
              <div className="mt-6 flex items-center gap-3">
                {socials.map((social) => (
                  <motion.a
                    key={social.label}
                    href={social.href}
                    whileHover={{ scale: 1.15, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-foreground/10 text-primary-foreground/60 hover:bg-primary hover:text-primary-foreground transition-colors duration-300"
                    aria-label={social.label}
                  >
                    <social.icon className="h-4 w-4" />
                  </motion.a>
                ))}
              </div>
            </div>

            {/* Link columns */}
            {columns.map((col) => (
              <div key={col.title}>
                <h4 className="text-sm font-semibold uppercase tracking-wider text-primary-foreground/50">
                  {col.title}
                </h4>
                <ul className="mt-4 flex flex-col gap-3">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm text-primary-foreground/60 transition-colors hover:text-primary-foreground"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-primary-foreground/10 pt-8 sm:flex-row">
            <div className="flex items-center gap-2">
              <p className="text-xs text-primary-foreground/40">
                &copy; 2026 Yatra. All rights reserved.
              </p>
              <span className="text-xs text-primary-foreground/20">|</span>
              <span className="text-xs text-primary-foreground/40">Made with &hearts; in Nepal</span>
            </div>
            <div className="flex gap-6">
              <Link href="#" className="text-xs text-primary-foreground/40 hover:text-primary-foreground transition-colors">
                Privacy Policy
              </Link>
              <Link href="#" className="text-xs text-primary-foreground/40 hover:text-primary-foreground transition-colors">
                Terms of Service
              </Link>
              <Link href="#" className="text-xs text-primary-foreground/40 hover:text-primary-foreground transition-colors">
                Cookie Policy
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
