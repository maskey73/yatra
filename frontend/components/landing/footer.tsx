"use client"

import Link from "next/link"
import { ChevronRight, Facebook, Instagram, Twitter, Youtube } from "lucide-react"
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
      <div className="relative bg-gradient-to-br from-primary via-secondary to-accent py-20 lg:py-24" style={{ background: 'linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--secondary)) 50%, hsl(var(--accent)) 100%)' }}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.15),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_80%,rgba(0,0,0,0.2),transparent_50%)]" />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative mx-auto max-w-4xl px-4 text-center"
        >
          <h2 className="font-[family-name:var(--font-playfair)] text-3xl font-bold text-white sm:text-4xl lg:text-5xl drop-shadow-lg">
            Ready to explore Nepal?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-white drop-shadow-md">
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
                  className="group bg-white text-slate-900 hover:bg-white/90 px-10 py-7 text-base font-semibold shadow-2xl"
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
      <div className="border-t border-slate-800 bg-slate-900 text-slate-100">
        <div className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
            {/* Brand */}
            <div className="lg:col-span-1">
              <Link href="/" className="flex items-center gap-3">
                <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 via-emerald-500 to-cyan-500 shadow-lg shadow-emerald-900/30">
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="h-5 w-5 text-white"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M4 17l4.5-6 3.5 4 2.8-3.6 5.2 5.6" />
                    <path d="M5 19h14" />
                    <circle cx="17" cy="6.5" r="1.8" fill="currentColor" stroke="none" />
                  </svg>
                </span>
                <span 
                  className="text-2xl font-bold text-white premium-heading"
                  style={{
                    letterSpacing: "0.02em"
                  }}
                >
                  Yatra
                </span>
              </Link>
              <p className="mt-4 text-sm leading-relaxed text-slate-400">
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
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800 text-slate-400 hover:bg-primary hover:text-white transition-colors duration-300"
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
                <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                  {col.title}
                </h4>
                <ul className="mt-4 flex flex-col gap-3">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm text-slate-400 transition-colors hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-8 sm:flex-row">
            <div className="flex items-center gap-2">
              <p className="text-xs text-slate-500">
                &copy; 2026 Yatra. All rights reserved.
              </p>
              <span className="text-xs text-slate-700">|</span>
              <span className="text-xs text-slate-500">Made with &hearts; in Nepal</span>
            </div>
            <div className="flex gap-6">
              <Link href="#" className="text-xs text-slate-500 hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link href="#" className="text-xs text-slate-500 hover:text-white transition-colors">
                Terms of Service
              </Link>
              <Link href="#" className="text-xs text-slate-500 hover:text-white transition-colors">
                Cookie Policy
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
