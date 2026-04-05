import React from "react"
import type { Metadata, Viewport } from "next"
import { Manrope, Cormorant_Garamond } from "next/font/google"
import { ThemeProvider } from "@/components/theme-provider"
import { AuthProvider } from "@/context/AuthContext"
import { NotificationProvider } from "@/context/NotificationContext"
import { SocketProvider } from "@/context/SocketContext"
import { ErrorBoundary } from "@/components/error-boundary"
import { AuthEventHandler } from "@/components/AuthEventHandler"
import { Toaster } from "@/components/ui/sonner"

import "./globals.css"

const inter = Manrope({ subsets: ["latin"], variable: "--font-inter" })
const playfair = Cormorant_Garamond({ subsets: ["latin"], variable: "--font-playfair", weight: ["500", "600", "700"] })

export const metadata: Metadata = {
  title: "Yatra - Explore Nepal with Local Guides",
  description:
    "Connect with verified guides, discover hidden gems, and map your journey across the Himalayas. Your ultimate Nepal travel companion.",
}

export const viewport: Viewport = {
  themeColor: "#0D7C66",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`scroll-smooth ${inter.variable} ${playfair.variable}`}>
      <head>
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      </head>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <ErrorBoundary>
            <SocketProvider>
              <AuthProvider>
                <NotificationProvider>
                  <AuthEventHandler />
                  {children}
                  <Toaster />
                </NotificationProvider>
              </AuthProvider>
            </SocketProvider>
          </ErrorBoundary>
        </ThemeProvider>
      </body>
    </html>
  )
}
